/* FlowBoard - 图文连线板
 * 纯静态脚本：无外部依赖、无构建步骤，可直接用于 GitHub Pages。
 * 功能：文本框项目、连线与线上备注、选中编辑、分层自动排版（含失效检测）。
 */
(() => {
  'use strict';

  const WORLD_W = 6000;
  const WORLD_H = 4000;
  const STORAGE_KEY = 'flowboard.v1';
  const SVGNS = 'http://www.w3.org/2000/svg';
  const $ = (s) => document.querySelector(s);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const f = (v) => Math.round(v * 10) / 10;

  const el = {
    viewport: $('#viewport'), world: $('#world'), edgeGroup: $('#edgeGroup'),
    nodeLayer: $('#nodeLayer'), labelLayer: $('#labelLayer'), measureBox: $('#measureBox'),
    btnAdd: $('#btnAdd'), btnLink: $('#btnLink'), btnLayout: $('#btnLayout'),
    btnDirection: $('#btnDirection'), btnFit: $('#btnFit'),
    btnZoomIn: $('#btnZoomIn'), btnZoomOut: $('#btnZoomOut'),
    btnExport: $('#btnExport'), btnImport: $('#btnImport'), btnClear: $('#btnClear'),
    failBanner: $('#failBanner'), failReason: $('#failReason'), btnCloseFail: $('#btnCloseFail'),
    modeHint: $('#modeHint'), emptyHint: $('#emptyHint'),
    newText: $('#newText'), btnAddConfirm: $('#btnAddConfirm'),
    selectionEmpty: $('#selectionEmpty'), nodeEditor: $('#nodeEditor'), edgeEditor: $('#edgeEditor'),
    nodeText: $('#nodeText'), nodeEditorId: $('#nodeEditorId'), edgeEditorId: $('#edgeEditorId'),
    edgeNote: $('#edgeNote'), edgeDash: $('#edgeDash'), edgeEditorRoute: $('#edgeEditorRoute'),
    btnNodeLink: $('#btnNodeLink'), btnNodeDelete: $('#btnNodeDelete'),
    btnEdgeReverse: $('#btnEdgeReverse'), btnEdgeDelete: $('#btnEdgeDelete'),
    statNodes: $('#statNodes'), statEdges: $('#statEdges'), statNotes: $('#statNotes'),
    statusText: $('#statusText'), statusDirection: $('#statusDirection'), statusZoom: $('#statusZoom'),
    toast: $('#toast'), fileInput: $('#fileInput')
  };

  const state = {
    nodes: [], edges: [], direction: 'TB',
    seqNode: 0, seqEdge: 0,
    pan: { x: 60, y: 40 }, scale: 1,
    selection: null, linkMode: false, linkFrom: null,
    drag: null, labelSize: new Map(), geometryQueued: false
  };

  /* ============ 基础工具 ============ */
  const nodeById = (id) => state.nodes.find((n) => n.id === id) || null;
  const edgeById = (id) => state.edges.find((e) => e.id === id) || null;
  const rectOf = (n, pad = 0) => ({ x: n.x - pad, y: n.y - pad, w: n.w + pad * 2, h: n.h + pad * 2 });
  const center = (r) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });

  function intersects(a, b, pad = 0) {
    return !(a.x + a.w + pad <= b.x || b.x + b.w + pad <= a.x ||
             a.y + a.h + pad <= b.y || b.y + b.h + pad <= a.y);
  }
  const pointIn = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

  let toastTimer = null;
  function toast(msg, kind) {
    el.toast.textContent = msg;
    el.toast.className = 'toast' + (kind ? ' ' + kind : '');
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.toast.hidden = true; }, 2600);
  }
  function setStatus(msg, isError) {
    el.statusText.textContent = msg;
    el.statusText.classList.toggle('error', !!isError);
  }
  function setModeHint(text) {
    el.modeHint.textContent = text || '';
    el.modeHint.hidden = !text;
  }
  function showFail(reason) {
    el.failReason.textContent = (reason || '排版约束无法满足') + '；已保留原有布局。';
    el.failBanner.hidden = false;
    setStatus('自动排版失效：' + (reason || '约束无法满足'), true);
    toast('自动排版失效：' + (reason || '约束无法满足'), 'error');
  }
  function clearFail() {
    el.failBanner.hidden = true;
    setStatus('就绪');
  }

  function toWorld(cx, cy) {
    const r = el.viewport.getBoundingClientRect();
    return { x: (cx - r.left - state.pan.x) / state.scale, y: (cy - r.top - state.pan.y) / state.scale };
  }
  function applyTransform() {
    el.world.style.transform = `translate(${f(state.pan.x)}px, ${f(state.pan.y)}px) scale(${state.scale})`;
    el.viewport.style.backgroundSize = `${f(24 * state.scale)}px ${f(24 * state.scale)}px`;
    el.viewport.style.backgroundPosition = `${f(state.pan.x)}px ${f(state.pan.y)}px`;
    el.statusZoom.textContent = `缩放：${Math.round(state.scale * 100)}%`;
  }

  /* ============ 序列化 ============ */
  function serialize() {
    return {
      version: 1, direction: state.direction,
      seqNode: state.seqNode, seqEdge: state.seqEdge,
      pan: state.pan, scale: state.scale,
      nodes: state.nodes.map((n) => ({ id: n.id, index: n.index, text: n.text, x: f(n.x), y: f(n.y) })),
      edges: state.edges.map((e) => ({ id: e.id, from: e.from, to: e.to, note: e.note, dash: !!e.dash }))
    };
  }
  let saveTimer = null;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(serialize())); } catch (err) { /* 忽略隐私模式 */ }
    }, 180);
  }
  function applyData(data) {
    const map = new Map();
    const nodes = [];
    let i = 1;
    for (const n of (data && Array.isArray(data.nodes) ? data.nodes : [])) {
      if (!n || typeof n.text !== 'string') continue;
      const id = 'n' + i;
      map.set(String(n.id), id);
      nodes.push({ id, index: i, text: n.text.slice(0, 800),
        x: clamp(Number(n.x) || 0, 0, WORLD_W - 20), y: clamp(Number(n.y) || 0, 0, WORLD_H - 20),
        w: 160, h: 72 });
      i++;
    }
    const edges = [];
    let j = 1;
    for (const e of (data && Array.isArray(data.edges) ? data.edges : [])) {
      const from = map.get(String(e && e.from));
      const to = map.get(String(e && e.to));
      if (!from || !to) continue;
      edges.push({ id: 'e' + j, from, to, note: String((e && e.note) || '').slice(0, 300), dash: !!(e && e.dash) });
      j++;
    }
    state.nodes = nodes; state.edges = edges;
    state.seqNode = nodes.length; state.seqEdge = edges.length;
    state.direction = data && data.direction === 'LR' ? 'LR' : 'TB';
    state.scale = clamp(Number(data && data.scale) || 1, 0.35, 2);
    state.pan = { x: Number(data && data.pan && data.pan.x) || 60, y: Number(data && data.pan && data.pan.y) || 40 };
    state.selection = null; state.linkMode = false; state.linkFrom = null;
  }

  /* ============ 几何：路径候选 / 采样 / 避让 ============ */
  function cubicPoints(p0, p1, p2, p3, n) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      pts.push({
        x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
        y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y
      });
    }
    return pts;
  }
  function polyCandidate(arr) {
    const segs = [];
    let total = 0;
    for (let k = 1; k < arr.length; k++) {
      const d = Math.hypot(arr[k].x - arr[k - 1].x, arr[k].y - arr[k - 1].y);
      segs.push(d); total += d;
    }
    const pts = [];
    const n = 30;
    for (let s = 0; s <= n; s++) {
      let target = (total || 1) * s / n, acc = 0, placed = false;
      for (let k = 0; k < segs.length; k++) {
        if (acc + segs[k] >= target || k === segs.length - 1) {
          const r = segs[k] ? clamp((target - acc) / segs[k], 0, 1) : 0;
          pts.push({ x: arr[k].x + (arr[k + 1].x - arr[k].x) * r, y: arr[k].y + (arr[k + 1].y - arr[k].y) * r });
          placed = true; break;
        }
        acc += segs[k];
      }
      if (!placed) pts.push(arr[arr.length - 1]);
    }
    return { d: 'M ' + arr.map((p) => `${f(p.x)} ${f(p.y)}`).join(' L '), pts, len: total, cost: 0.06 };
  }
  function sampleAt(pts, t) {
    if (!pts || !pts.length) return { x: 0, y: 0 };
    if (pts.length === 1) return pts[0];
    let total = 0;
    const segs = [];
    for (let i = 1; i < pts.length; i++) {
      const d = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
      segs.push(d); total += d;
    }
    let target = total * clamp(t, 0, 1), acc = 0;
    for (let i = 0; i < segs.length; i++) {
      if (acc + segs[i] >= target) {
        const r = segs[i] ? (target - acc) / segs[i] : 0;
        return { x: pts[i].x + (pts[i + 1].x - pts[i].x) * r, y: pts[i].y + (pts[i + 1].y - pts[i].y) * r };
      }
      acc += segs[i];
    }
    return pts[pts.length - 1];
  }
  function anchors(a, b, dir) {
    const ac = center(a), bc = center(b);
    if (dir === 'TB') {
      const dy = bc.y - ac.y, threshold = (a.h + b.h) / 2 * 0.55;
      if (dy > threshold) return [{ x: ac.x, y: a.y + a.h }, { x: bc.x, y: b.y }];
      if (dy < -threshold) return [{ x: ac.x, y: a.y }, { x: bc.x, y: b.y + b.h }];
      const right = bc.x >= ac.x;
      return [{ x: right ? a.x + a.w : a.x, y: ac.y }, { x: right ? b.x : b.x + b.w, y: bc.y }];
    }
    const dx = bc.x - ac.x, threshold = (a.w + b.w) / 2 * 0.55;
    if (dx > threshold) return [{ x: a.x + a.w, y: ac.y }, { x: b.x, y: bc.y }];
    if (dx < -threshold) return [{ x: a.x, y: ac.y }, { x: b.x + b.w, y: bc.y }];
    const down = bc.y >= ac.y;
    return [{ x: ac.x, y: down ? a.y + a.h : a.y }, { x: bc.x, y: down ? b.y : b.y + b.h }];
  }
  function buildCandidates(p1, p2, a, b, dir) {
    const out = [];
    const dx = p2.x - p1.x, dy = p2.y - p1.y;
    const len = Math.hypot(dx, dy) || 1;
    const perp = { x: -dy / len, y: dx / len };
    const bulges = [0, 0.16, -0.16, 0.32, -0.32, 0.55, -0.55, 0.85, -0.85, 1.2, -1.2, 1.7, -1.7];
    for (const k of bulges) {
      const off = k * Math.max(60, Math.min(240, len * 0.55));
      const c1 = { x: p1.x + dx / 3 + perp.x * off, y: p1.y + dy / 3 + perp.y * off };
      const c2 = { x: p1.x + 2 * dx / 3 + perp.x * off, y: p1.y + 2 * dy / 3 + perp.y * off };
      out.push({
        d: `M ${f(p1.x)} ${f(p1.y)} C ${f(c1.x)} ${f(c1.y)}, ${f(c2.x)} ${f(c2.y)}, ${f(p2.x)} ${f(p2.y)}`,
        pts: cubicPoints(p1, c1, c2, p2, 30), len, cost: Math.abs(k) * 0.02
      });
    }
    // 中间通道的折线
    for (const t of [0.5, 0.35, 0.65]) {
      if (dir === 'TB') {
        const my = p1.y + dy * t;
        out.push(polyCandidate([p1, { x: p1.x, y: my }, { x: p2.x, y: my }, p2]));
      } else {
        const mx = p1.x + dx * t;
        out.push(polyCandidate([p1, { x: mx, y: p1.y }, { x: mx, y: p2.y }, p2]));
      }
    }
    // 外侧绕行（回边 / 同层连线）
    for (const k of [0, 1, 2]) {
      const gap = 46 + k * 32;
      if (dir === 'TB') {
        const top = Math.min(a.y, b.y) - gap;
        const bot = Math.max(a.y + a.h, b.y + b.h) + gap;
        out.push(polyCandidate([p1, { x: p1.x, y: top }, { x: p2.x, y: top }, p2]));
        out.push(polyCandidate([p1, { x: p1.x, y: bot }, { x: p2.x, y: bot }, p2]));
      } else {
        const left = Math.min(a.x, b.x) - gap;
        const right = Math.max(a.x + a.w, b.x + b.w) + gap;
        out.push(polyCandidate([p1, { x: left, y: p1.y }, { x: left, y: p2.y }, p2]));
        out.push(polyCandidate([p1, { x: right, y: p1.y }, { x: right, y: p2.y }, p2]));
      }
    }
    return out;
  }
  function pathPenalty(cand, nodes, a, b) {
    let crosses = 0;
    for (let i = 2; i < cand.pts.length - 2; i++) {
      const p = cand.pts[i];
      for (const n of nodes) {
        const r = (n === a || n === b) ? rectOf(n, -6) : rectOf(n, 6);
        if (pointIn(p, r)) { crosses++; break; }
      }
    }
    return crosses * 12 + cand.len / 2000 + cand.cost;
  }
  function findLabelPos(pts, sz, nodes, placed) {
    const ts = [0.5, 0.44, 0.56, 0.38, 0.62, 0.32, 0.68, 0.25, 0.75, 0.18, 0.82, 0.12, 0.88];
    const ox = sz.w / 2 + 18, oy = sz.h / 2 + 16;
    const offs = [[0, 0], [0, -oy], [0, oy], [-ox, 0], [ox, 0],
                  [0, -oy * 2], [0, oy * 2], [-ox, -oy], [ox, -oy], [-ox, oy], [ox, oy]];
    for (const t of ts) {
      for (const o of offs) {
        const p = sampleAt(pts, t);
        const r = { x: p.x - sz.w / 2 + o[0], y: p.y - sz.h / 2 + o[1], w: sz.w, h: sz.h };
        if (r.x < 4 || r.y < 4 || r.x + r.w > WORLD_W - 4 || r.y + r.h > WORLD_H - 4) continue;
        let bad = false;
        for (const n of nodes) { if (intersects(r, rectOf(n, 8))) { bad = true; break; } }
        if (!bad) for (const q of placed) { if (intersects(r, q, 8)) { bad = true; break; } }
        if (!bad) return r;
      }
    }
    return null;
  }

  /* 为当前（或临时）坐标计算所有连线路径与备注位置 */
  function geometryFor(nodes, edges, dir, strict) {
    const byId = new Map(nodes.map((n) => [n.id, n]));
    for (const e of edges) {
      const a = byId.get(e.from), b = byId.get(e.to);
      if (!a || !b) return { ok: false, reason: '连线引用了不存在的项目' };
      const [p1, p2] = anchors(a, b, dir);
      let best = null, bestScore = Infinity;
      for (const c of buildCandidates(p1, p2, a, b, dir)) {
        const s = pathPenalty(c, nodes, a, b);
        if (s < bestScore) { bestScore = s; best = c; }
      }
      e._path = best.d;
      e._pts = best.pts;
      e._cross = bestScore >= 12;
    }
    const placed = [];
    for (const e of edges) {
      const sz = state.labelSize.get(e.id);
      if (!sz) { e._label = null; e._labelWarn = false; continue; }
      const p = findLabelPos(e._pts, sz, nodes, placed);
      if (!p) {
        if (strict) return { ok: false, reason: `无法为备注「${e.note.slice(0, 10)}」找到不被遮挡的位置` };
        const m = sampleAt(e._pts, 0.5);
        e._label = { x: m.x - sz.w / 2, y: m.y - sz.h / 2, w: sz.w, h: sz.h };
        e._labelWarn = true;
      } else {
        e._label = p; e._labelWarn = false; placed.push(p);
      }
    }
    return { ok: true };
  }

  /* ============ 自动排版：破环 → 分层 → 重心排序 → 坐标 → 校验 ============ */
  function layoutComponent(list, edges, dir) {
    if (!list.length) return { ok: true, width: 0, height: 0 };
    if (list.length === 1) {
      const n = list[0]; n.x = 0; n.y = 0;
      return { ok: true, width: n.w, height: n.h };
    }
    // 1. DFS 找回去掉回边，构造 DAG
    const outs = new Map(list.map((n) => [n.id, []]));
    for (const e of edges) if (outs.has(e.from)) outs.get(e.from).push(e);
    const color = new Map(), back = new Set();
    function dfs(v) {
      color.set(v, 1);
      for (const e of outs.get(v) || []) {
        if (e.from === e.to) { back.add(e.id); continue; }
        const c = color.get(e.to) || 0;
        if (c === 1) back.add(e.id);
        else if (c === 0) dfs(e.to);
      }
      color.set(v, 2);
    }
    for (const n of list) if (!color.get(n.id)) dfs(n.id);
    const dag = edges.filter((e) => !back.has(e.id));

    // 2. Kahn 拓扑 + 最长路径分层
    const indeg = new Map(list.map((n) => [n.id, 0]));
    const dagOut = new Map(list.map((n) => [n.id, []]));
    const layer = new Map(list.map((n) => [n.id, 0]));
    for (const e of dag) { indeg.set(e.to, indeg.get(e.to) + 1); dagOut.get(e.from).push(e.to); }
    const queue = list.filter((n) => indeg.get(n.id) === 0).map((n) => n.id);
    let seen = 0;
    while (queue.length) {
      const v = queue.shift(); seen++;
      for (const w of dagOut.get(v)) {
        layer.set(w, Math.max(layer.get(w), layer.get(v) + 1));
        indeg.set(w, indeg.get(w) - 1);
        if (indeg.get(w) === 0) queue.push(w);
      }
    }
    if (seen !== list.length) return { ok: false, reason: '图中存在无法拆解的循环依赖' };

    const layerCount = Math.max(...layer.values()) + 1;
    const layers = Array.from({ length: layerCount }, () => []);
    for (const n of list) layers[layer.get(n.id)].push(n);
    for (const L of layers) L.sort((a, b) => a.index - b.index);

    // 3. 重心法减少交叉
    const pos = new Map();
    const refresh = () => layers.forEach((L) => L.forEach((n, i) => pos.set(n.id, i)));
    for (let iter = 0; iter < 8; iter++) {
      refresh();
      const down = iter % 2 === 0;
      const idx = Array.from({ length: layers.length }, (_, i) => i);
      const order = down ? idx.slice(1) : idx.slice(0, -1).reverse();
      for (const li of order) {
        const L = layers[li], ref = layers[down ? li - 1 : li + 1];
        const refSet = new Set(ref.map((n) => n.id));
        const bc = new Map();
        for (const n of L) {
          const vals = [];
          for (const e of edges) {
            const other = down ? (e.to === n.id ? e.from : null) : (e.from === n.id ? e.to : null);
            if (other !== null && refSet.has(other) && pos.has(other)) vals.push(pos.get(other));
          }
          bc.set(n.id, vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : pos.get(n.id));
        }
        L.sort((a, b) => bc.get(a.id) - bc.get(b.id) || a.index - b.index);
      }
    }

    // 4. 坐标分配：层内留足间距，层间留足备注高度/宽度
    const gapMain = 56;
    let maxNoteH = 0, maxNoteW = 0;
    for (const e of edges) {
      const sz = state.labelSize.get(e.id);
      if (sz) { maxNoteH = Math.max(maxNoteH, sz.h); maxNoteW = Math.max(maxNoteW, sz.w); }
    }
    const gapLayer = Math.max(120, (dir === 'TB' ? maxNoteH : maxNoteW) + 64);
    if (dir === 'TB') {
      const widths = layers.map((L) => L.reduce((s, n) => s + n.w, 0) + gapMain * (L.length - 1));
      const totalW = Math.max(...widths);
      let y = 0;
      layers.forEach((L, li) => {
        let x = (totalW - widths[li]) / 2;
        const h = Math.max(...L.map((n) => n.h));
        for (const n of L) { n.x = x; n.y = y + (h - n.h) / 2; x += n.w + gapMain; }
        y += h + gapLayer;
      });
      return { ok: true, width: totalW, height: y - gapLayer };
    }
    const heights = layers.map((L) => L.reduce((s, n) => s + n.h, 0) + gapMain * (L.length - 1));
    const totalH = Math.max(...heights);
    let x = 0;
    layers.forEach((L, li) => {
      let y = (totalH - heights[li]) / 2;
      const w = Math.max(...L.map((n) => n.w));
      for (const n of L) { n.x = x + (w - n.w) / 2; n.y = y; y += n.h + gapMain; }
      x += w + gapLayer;
    });
    return { ok: true, width: x - gapLayer, height: totalH };
  }
  function hasOverlap(nodes) {
    for (let i = 0; i < nodes.length; i++)
      for (let j = i + 1; j < nodes.length; j++)
        if (intersects(rectOf(nodes[i], 10), rectOf(nodes[j], 10))) return true;
    return false;
  }
  function resolveOverlaps(nodes) {
    for (let round = 0; round < 24; round++) {
      let moved = false;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i], b = nodes[j];
          if (!intersects(rectOf(a, 10), rectOf(b, 10))) continue;
          if (state.direction === 'TB') {
            const dy = center(a).y - center(b).y;
            const s = Math.sign(dy) || 1;
            const push = Math.max(24, (a.h + b.h) / 2 + 20 - Math.abs(dy)) / 2;
            a.y += s * push; b.y -= s * push;
          } else {
            const dx = center(a).x - center(b).x;
            const s = Math.sign(dx) || 1;
            const push = Math.max(24, (a.w + b.w) / 2 + 20 - Math.abs(dx)) / 2;
            a.x += s * push; b.x -= s * push;
          }
          moved = true;
        }
      }
      if (!moved) return true;
    }
    return !hasOverlap(nodes);
  }
  function computeLayout() {
    const t0 = performance.now();
    const nodes = state.nodes.map((n) => ({ ...n }));
    const edges = state.edges.map((e) => ({ ...e }));
    if (!nodes.length) return { ok: false, reason: '画布为空，没有可排版的项目', empty: true };
    const known = new Set(nodes.map((n) => n.id));
    for (const e of edges) {
      if (!known.has(e.from) || !known.has(e.to)) return { ok: false, reason: '连线引用了不存在的项目' };
    }
    for (const n of nodes) if (!(n.w > 0) || !(n.h > 0)) return { ok: false, reason: '无法测量项目尺寸' };

    // 弱连通分量
    const parent = new Map(nodes.map((n) => [n.id, n.id]));
    const find = (v) => { while (parent.get(v) !== v) { parent.set(v, parent.get(parent.get(v))); v = parent.get(v); } return v; };
    for (const e of edges) { const a = find(e.from), b = find(e.to); if (a !== b) parent.set(a, b); }
    const groups = new Map();
    for (const n of nodes) { const r = find(n.id); if (!groups.has(r)) groups.set(r, []); groups.get(r).push(n); }
    const comps = [...groups.values()].sort((a, b) => Math.min(...a.map((n) => n.index)) - Math.min(...b.map((n) => n.index)));

    const placed = [];
    for (const comp of comps) {
      if (performance.now() - t0 > 2000) return { ok: false, reason: '排版计算超时' };
      const ids = new Set(comp.map((n) => n.id));
      const ce = edges.filter((e) => ids.has(e.from) && ids.has(e.to));
      const r = layoutComponent(comp, ce, state.direction);
      if (!r.ok) return r;
      placed.push({ nodes: comp, width: r.width, height: r.height });
    }
    // 分量依次堆叠，互不重合
    const gapComp = 170;
    if (state.direction === 'TB') {
      const maxW = Math.max(...placed.map((c) => c.width));
      let cursor = 80;
      for (const c of placed) {
        const ox = 80 + (maxW - c.width) / 2;
        for (const n of c.nodes) { n.x += ox; n.y += cursor; }
        cursor += c.height + gapComp;
      }
    } else {
      const maxH = Math.max(...placed.map((c) => c.height));
      let cursor = 80;
      for (const c of placed) {
        const oy = 80 + (maxH - c.height) / 2;
        for (const n of c.nodes) { n.x += cursor; n.y += oy; }
        cursor += c.width + gapComp;
      }
    }
    if (!resolveOverlaps(nodes)) return { ok: false, reason: '无法消除项目之间的重叠' };
    if (performance.now() - t0 > 2000) return { ok: false, reason: '排版计算超时' };

    // 连线路径与备注避让（严格模式：找不到位置即判定排版失效）
    const g = geometryFor(nodes, edges, state.direction, true);
    if (!g.ok) return g;

    // 最终约束校验：项目互不重合、备注不被遮挡、坐标有效且在画布内
    if (hasOverlap(nodes)) return { ok: false, reason: '无法消除项目之间的重叠' };
    const labels = edges.filter((e) => e._label).map((e) => e._label);
    for (const r of labels) {
      for (const n of nodes) if (intersects(r, rectOf(n, 6))) return { ok: false, reason: '线上备注与项目发生遮挡' };
    }
    for (let i = 0; i < labels.length; i++)
      for (let j = i + 1; j < labels.length; j++)
        if (intersects(labels[i], labels[j], 6)) return { ok: false, reason: '线上备注之间发生遮挡' };
    const xs = nodes.map((n) => n.x), ys = nodes.map((n) => n.y);
    const minX = Math.min(...xs), minY = Math.min(...ys);
    const maxX = Math.max(...nodes.map((n) => n.x + n.w)), maxY = Math.max(...nodes.map((n) => n.y + n.h));
    if (![minX, minY, maxX, maxY].every(Number.isFinite)) return { ok: false, reason: '排版坐标计算异常' };
    if (minX < 0 || minY < 0 || maxX > WORLD_W || maxY > WORLD_H) {
      const dx = minX < 0 ? -minX + 20 : (maxX > WORLD_W ? WORLD_W - maxX - 20 : 0);
      const dy = minY < 0 ? -minY + 20 : (maxY > WORLD_H ? WORLD_H - maxY - 20 : 0);
      for (const n of nodes) { n.x += dx; n.y += dy; }
      if (nodes.some((n) => n.x < 0 || n.y < 0 || n.x + n.w > WORLD_W || n.y + n.h > WORLD_H))
        return { ok: false, reason: '排版结果超出画布范围' };
      const g2 = geometryFor(nodes, edges, state.direction, true);
      if (!g2.ok) return g2;
    }
    if (performance.now() - t0 > 2000) return { ok: false, reason: '排版计算超时' };
    return { ok: true, nodes, edges };
  }

  /* ============ 渲染 ============ */
  function measureNodes() {
    for (const n of state.nodes) {
      const d = el.nodeLayer.querySelector(`[data-id="${n.id}"]`);
      if (d) { n.w = d.offsetWidth; n.h = d.offsetHeight; }
    }
  }
  function measureLabels() {
    state.labelSize.clear();
    el.measureBox.replaceChildren();
    for (const e of state.edges) {
      if (!e.note || !e.note.trim()) continue;
      const d = document.createElement('div');
      d.className = 'edge-label';
      d.textContent = e.note;
      el.measureBox.append(d);
      state.labelSize.set(e.id, { w: d.offsetWidth, h: d.offsetHeight });
    }
    el.measureBox.replaceChildren();
  }
  function renderNodes() {
    el.nodeLayer.replaceChildren();
    for (const n of state.nodes) {
      const d = document.createElement('div');
      d.className = 'node';
      if (state.selection && state.selection.type === 'node' && state.selection.id === n.id) d.classList.add('selected');
      if (state.linkFrom === n.id) d.classList.add('link-source');
      if (state.drag && state.drag.type === 'node' && state.drag.id === n.id) d.classList.add('dragging');
      d.dataset.id = n.id;
      d.style.left = `${f(n.x)}px`;
      d.style.top = `${f(n.y)}px`;
      const tag = document.createElement('span');
      tag.className = 'node-tag';
      tag.textContent = `项目 ${String(n.index).padStart(2, '0')}`;
      const txt = document.createElement('div');
      txt.className = 'node-text';
      txt.textContent = n.text;
      d.append(tag, txt);
      el.nodeLayer.append(d);
    }
    measureNodes();
  }
  function renderEdges() {
    el.edgeGroup.replaceChildren();
    for (const e of state.edges) {
      if (!e._path) continue;
      const selected = state.selection && state.selection.type === 'edge' && state.selection.id === e.id;
      const g = document.createElementNS(SVGNS, 'g');
      g.setAttribute('class', 'edge-group' + (selected ? ' selected' : '') + (e.dash ? ' dashed' : ''));
      g.dataset.id = e.id;
      const line = document.createElementNS(SVGNS, 'path');
      line.setAttribute('class', 'edge-line');
      line.setAttribute('d', e._path);
      line.setAttribute('marker-end', selected ? 'url(#arrowSelected)' : 'url(#arrow)');
      const hit = document.createElementNS(SVGNS, 'path');
      hit.setAttribute('class', 'edge-hit');
      hit.setAttribute('d', e._path);
      g.append(line, hit);
      el.edgeGroup.append(g);
    }
  }
  function renderLabels() {
    el.labelLayer.replaceChildren();
    for (const e of state.edges) {
      const sz = state.labelSize.get(e.id);
      if (!sz || !e._label) continue;
      const selected = state.selection && state.selection.type === 'edge' && state.selection.id === e.id;
      const d = document.createElement('div');
      d.className = 'edge-label' + (selected ? ' selected' : '') + (e._labelWarn ? ' label-warn' : '');
      d.dataset.id = e.id;
      d.textContent = e.note;
      d.style.left = `${f(e._label.x)}px`;
      d.style.top = `${f(e._label.y)}px`;
      el.labelLayer.append(d);
    }
  }
  function refreshGeometry(strict) {
    measureNodes();
    measureLabels();
    const g = geometryFor(state.nodes, state.edges, state.direction, !!strict);
    if (!g.ok) { showFail(g.reason); return; }
    renderEdges();
    renderLabels();
    if (state.edges.some((e) => e._labelWarn))
      setStatus('部分备注与其他元素重合，建议点击「自动排版」重新布局', true);
  }
  function queueGeometry() {
    if (state.geometryQueued) return;
    state.geometryQueued = true;
    requestAnimationFrame(() => { state.geometryQueued = false; refreshGeometry(); });
  }
  function updateInspector(populate) {
    const sel = state.selection;
    const n = sel && sel.type === 'node' ? nodeById(sel.id) : null;
    const e = sel && sel.type === 'edge' ? edgeById(sel.id) : null;
    el.selectionEmpty.hidden = !!(n || e);
    el.nodeEditor.hidden = !n;
    el.edgeEditor.hidden = !e;
    if (populate) {
      if (n) { el.nodeText.value = n.text; el.nodeEditorId.textContent = n.id; }
      if (e) {
        el.edgeNote.value = e.note;
        el.edgeDash.checked = !!e.dash;
        el.edgeEditorId.textContent = e.id;
        const a = nodeById(e.from), b = nodeById(e.to);
        el.edgeEditorRoute.textContent = `${a ? a.text.split('\n')[0].slice(0, 14) : '?'} → ${b ? b.text.split('\n')[0].slice(0, 14) : '?'}`;
      }
    }
  }
  function renderChrome() {
    el.statNodes.textContent = state.nodes.length;
    el.statEdges.textContent = state.edges.length;
    el.statNotes.textContent = state.edges.filter((x) => x.note && x.note.trim()).length;
    el.emptyHint.hidden = state.nodes.length > 0;
    el.btnLink.classList.toggle('active', state.linkMode);
    el.viewport.classList.toggle('link-mode', state.linkMode);
    el.btnDirection.textContent = state.direction === 'TB' ? '↓ 从上到下' : '→ 从左到右';
    el.statusDirection.textContent = '方向：' + (state.direction === 'TB' ? '从上到下' : '从左到右');
    if (state.linkMode) setModeHint(state.linkFrom ? '已选起点：请点击终点项目（Esc 退出）' : '连线模式：请点击起点项目（Esc 退出）');
    else setModeHint('');
    applyTransform();
  }
  function render() {
    renderNodes();
    refreshGeometry();
    updateInspector(false);
    renderChrome();
  }

  /* ============ 视图操作 ============ */
  function bounds() {
    const rs = state.nodes.map((n) => rectOf(n));
    for (const e of state.edges) if (e._label) rs.push(e._label);
    if (!rs.length) return null;
    const x = Math.min(...rs.map((r) => r.x)), y = Math.min(...rs.map((r) => r.y));
    return { x, y, w: Math.max(...rs.map((r) => r.x + r.w)) - x, h: Math.max(...rs.map((r) => r.y + r.h)) - y };
  }
  function fitView() {
    const b = bounds();
    const r = el.viewport.getBoundingClientRect();
    if (!b || !r.width || !r.height) { state.pan = { x: 60, y: 40 }; state.scale = 1; applyTransform(); return; }
    state.scale = clamp(Math.min(r.width / (b.w + 160), r.height / (b.h + 160)), 0.35, 1.4);
    state.pan.x = (r.width - b.w * state.scale) / 2 - b.x * state.scale;
    state.pan.y = (r.height - b.h * state.scale) / 2 - b.y * state.scale;
    applyTransform();
  }
  function zoomBy(factor, cx, cy) {
    const r = el.viewport.getBoundingClientRect();
    const px = cx === undefined ? r.left + r.width / 2 : cx;
    const py = cy === undefined ? r.top + r.height / 2 : cy;
    const w = toWorld(px, py);
    state.scale = clamp(state.scale * factor, 0.35, 2);
    state.pan.x = px - r.left - w.x * state.scale;
    state.pan.y = py - r.top - w.y * state.scale;
    applyTransform();
    save();
  }

  /* ============ 业务动作 ============ */
  function select(type, id) {
    state.selection = type ? { type, id } : null;
    updateInspector(true);
    renderNodes();
    renderEdges();
    renderLabels();
  }
  function findFreeSpot(w, h, p) {
    for (let k = 0; k < 60; k++) {
      const cand = { x: clamp(p.x + (k % 5) * 36, 4, WORLD_W - w - 4),
                     y: clamp(p.y + Math.floor(k / 5) * (h + 26), 4, WORLD_H - h - 4), w, h };
      if (state.nodes.every((n) => !intersects(cand, rectOf(n, 14)))) return { x: cand.x, y: cand.y };
    }
    return { x: clamp(p.x, 4, WORLD_W - w - 4), y: clamp(p.y, 4, WORLD_H - h - 4) };
  }
  function pushAwayFromOthers(n) {
    for (let k = 0; k < 40; k++) {
      const hit = state.nodes.find((o) => o !== n && intersects(rectOf(n, 10), rectOf(o, 10)));
      if (!hit) return;
      n.y = clamp(n.y + hit.h + 26, 0, WORLD_H - n.h - 4);
      if (n.y + n.h > WORLD_H - 4) n.x = clamp(n.x + hit.w + 30, 0, WORLD_W - n.w - 4);
    }
  }
  function addNode(text) {
    const r = el.viewport.getBoundingClientRect();
    const c = toWorld(r.left + r.width / 2 - 90, r.top + r.height / 2 - 40);
    const spot = findFreeSpot(190, 80, c);
    const n = { id: 'n' + (++state.seqNode), index: state.seqNode,
      text: text.slice(0, 800), x: spot.x, y: spot.y, w: 190, h: 80 };
    state.nodes.push(n);
    render();
    pushAwayFromOthers(n);
    el.nodeLayer.querySelector(`[data-id="${n.id}"]`).style.left = `${f(n.x)}px`;
    el.nodeLayer.querySelector(`[data-id="${n.id}"]`).style.top = `${f(n.y)}px`;
    select('node', n.id);
    save();
    toast('已添加项目', 'success');
  }
  function addFromPanel() {
    const text = el.newText.value.trim();
    if (!text) { toast('请先输入一段文本', 'error'); el.newText.focus(); return; }
    el.newText.value = '';
    addNode(text);
    el.newText.focus();
  }
  function addEdge(from, to) {
    const e = { id: 'e' + (++state.seqEdge), from, to, note: '', dash: false };
    state.edges.push(e);
    refreshGeometry();
    renderChrome();
    save();
    return e;
  }
  function deleteSelection() {
    const sel = state.selection;
    if (!sel) return;
    if (sel.type === 'node') {
      state.nodes = state.nodes.filter((n) => n.id !== sel.id);
      state.edges = state.edges.filter((e) => e.from !== sel.id && e.to !== sel.id);
    } else {
      state.edges = state.edges.filter((e) => e.id !== sel.id);
    }
    state.selection = null;
    render();
    save();
    toast('已删除', 'success');
  }
  function toggleLinkMode(force) {
    state.linkMode = force === undefined ? !state.linkMode : !!force;
    state.linkFrom = null;
    renderNodes();
    renderChrome();
    setStatus(state.linkMode ? '连线模式：点击起点项目，再点击终点项目' : '就绪');
  }
  function handleLinkClick(id) {
    if (!state.linkFrom) {
      state.linkFrom = id;
      renderNodes();
      renderChrome();
      return;
    }
    const from = state.linkFrom;
    state.linkFrom = null;
    if (from === id) { toast('起点和终点不能是同一个项目', 'error'); renderNodes(); renderChrome(); return; }
    if (state.edges.some((e) => (e.from === from && e.to === id) || (e.from === id && e.to === from))) {
      toast('这两个项目之间已有连线', 'error');
      toggleLinkMode(false);
      return;
    }
    const e = addEdge(from, id);
    toggleLinkMode(false);
    select('edge', e.id);
    toast('连线已创建，可在右侧填写备注', 'success');
    el.edgeNote.focus();
  }
  function autoLayout(silent) {
    clearFail();
    const r = computeLayout();
    if (!r.ok) {
      if (r.empty) { toast('画布为空，无需自动排版'); return; }
      showFail(r.reason);
      return;
    }
    state.nodes = r.nodes;
    state.edges = r.edges;
    for (const e of state.edges) {
      delete e._path; delete e._pts; delete e._label; delete e._labelWarn; delete e._cross;
    }
    render();
    fitView();
    save();
    if (!silent) { toast('自动排版完成：项目互不重合，备注未被遮挡', 'success'); setStatus('自动排版完成'); }
  }

  /* ============ 事件绑定 ============ */
  el.btnAdd.addEventListener('click', () => el.newText.focus());
  el.btnAddConfirm.addEventListener('click', addFromPanel);
  el.btnLink.addEventListener('click', () => toggleLinkMode());
  el.btnLayout.addEventListener('click', () => autoLayout());
  el.btnDirection.addEventListener('click', () => {
    state.direction = state.direction === 'TB' ? 'LR' : 'TB';
    renderChrome();
    autoLayout(true);
    toast('已切换为' + (state.direction === 'TB' ? '从上到下' : '从左到右') + '并重新排版');
  });
  el.btnFit.addEventListener('click', fitView);
  el.btnZoomIn.addEventListener('click', () => zoomBy(1.15));
  el.btnZoomOut.addEventListener('click', () => zoomBy(1 / 1.15));
  el.btnCloseFail.addEventListener('click', clearFail);

  el.btnExport.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(serialize(), null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'flowboard.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast('已导出 flowboard.json', 'success');
  });
  el.btnImport.addEventListener('click', () => el.fileInput.click());
  el.fileInput.addEventListener('change', () => {
    const file = el.fileInput.files && el.fileInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        applyData(JSON.parse(String(reader.result)));
        clearFail();
        render();
        save();
        toast('导入成功', 'success');
      } catch (err) { toast('导入失败：文件不是有效的 JSON', 'error'); }
      el.fileInput.value = '';
    };
    reader.readAsText(file);
  });
  el.btnClear.addEventListener('click', () => {
    if (!state.nodes.length && !state.edges.length) return;
    if (!window.confirm('确定清空画布上的所有项目和连线吗？')) return;
    state.nodes = []; state.edges = [];
    state.seqNode = 0; state.seqEdge = 0; state.selection = null;
    toggleLinkMode(false);
    clearFail();
    render();
    save();
    toast('画布已清空');
  });

  el.nodeText.addEventListener('input', () => {
    const n = state.selection && nodeById(state.selection.id);
    if (!n) return;
    n.text = el.nodeText.value.slice(0, 800);
    renderNodes();
    refreshGeometry();
    renderChrome();
    save();
  });
  el.edgeNote.addEventListener('input', () => {
    const e = state.selection && edgeById(state.selection.id);
    if (!e) return;
    e.note = el.edgeNote.value.slice(0, 300);
    refreshGeometry();
    renderChrome();
    save();
  });
  el.edgeDash.addEventListener('change', () => {
    const e = state.selection && edgeById(state.selection.id);
    if (!e) return;
    e.dash = el.edgeDash.checked;
    renderEdges();
    save();
  });
  el.btnNodeLink.addEventListener('click', () => {
    const n = state.selection && nodeById(state.selection.id);
    if (!n) return;
    toggleLinkMode(true);
    state.linkFrom = n.id;
    renderNodes();
    renderChrome();
  });
  el.btnNodeDelete.addEventListener('click', deleteSelection);
  el.btnEdgeDelete.addEventListener('click', deleteSelection);
  el.btnEdgeReverse.addEventListener('click', () => {
    const e = state.selection && edgeById(state.selection.id);
    if (!e) return;
    const t = e.from; e.from = e.to; e.to = t;
    refreshGeometry();
    updateInspector(true);
    save();
    toast('已交换连线方向');
  });

  el.viewport.addEventListener('pointerdown', (ev) => {
    if (ev.button !== 0) return;
    const nodeEl = ev.target.closest('.node');
    const labelEl = ev.target.closest('.edge-label');
    const hitEl = ev.target.closest('.edge-hit');
    if (state.linkMode) {
      if (nodeEl) handleLinkClick(nodeEl.dataset.id);
      return;
    }
    if (nodeEl) {
      select('node', nodeEl.dataset.id);
      const n = nodeById(nodeEl.dataset.id);
      const w = toWorld(ev.clientX, ev.clientY);
      state.drag = { type: 'node', id: n.id, dx: w.x - n.x, dy: w.y - n.y };
      nodeEl.classList.add('dragging');
      ev.preventDefault();
    } else if (labelEl || hitEl) {
      // 交给 click 处理选中，避免拖拽误判
    } else {
      state.drag = { type: 'pan', sx: ev.clientX, sy: ev.clientY, px: state.pan.x, py: state.pan.y };
      el.viewport.classList.add('panning');
      select(null);
    }
  });
  window.addEventListener('pointermove', (ev) => {
    if (!state.drag) return;
    if (state.drag.type === 'pan') {
      state.pan.x = state.drag.px + ev.clientX - state.drag.sx;
      state.pan.y = state.drag.py + ev.clientY - state.drag.sy;
      applyTransform();
    } else {
      const n = nodeById(state.drag.id);
      if (!n) return;
      const w = toWorld(ev.clientX, ev.clientY);
      n.x = clamp(w.x - state.drag.dx, 0, WORLD_W - n.w);
      n.y = clamp(w.y - state.drag.dy, 0, WORLD_H - n.h);
      const d = el.nodeLayer.querySelector(`[data-id="${n.id}"]`);
      if (d) { d.style.left = `${f(n.x)}px`; d.style.top = `${f(n.y)}px`; }
      queueGeometry();
    }
  });
  window.addEventListener('pointerup', () => {
    if (!state.drag) return;
    const wasNode = state.drag.type === 'node';
    state.drag = null;
    el.viewport.classList.remove('panning');
    el.nodeLayer.querySelectorAll('.dragging').forEach((d) => d.classList.remove('dragging'));
    if (wasNode) { refreshGeometry(); save(); }
    else save();
  });
  el.edgeGroup.addEventListener('click', (ev) => {
    const g = ev.target.closest('.edge-group');
    if (g) select('edge', g.dataset.id);
  });
  el.labelLayer.addEventListener('click', (ev) => {
    const d = ev.target.closest('.edge-label');
    if (d) { select('edge', d.dataset.id); el.edgeNote.focus(); }
  });
  el.nodeLayer.addEventListener('dblclick', (ev) => {
    const d = ev.target.closest('.node');
    if (!d) return;
    select('node', d.dataset.id);
    el.nodeText.focus();
    el.nodeText.select();
  });
  el.viewport.addEventListener('dblclick', (ev) => {
    if (!ev.target.closest('.node') && !ev.target.closest('.edge-label') && !ev.target.closest('.edge-hit')) el.newText.focus();
  });
  el.viewport.addEventListener('wheel', (ev) => {
    ev.preventDefault();
    zoomBy(ev.deltaY < 0 ? 1.1 : 1 / 1.1, ev.clientX, ev.clientY);
  }, { passive: false });

  document.addEventListener('keydown', (ev) => {
    const typing = /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName);
    if (ev.key === 'Escape') { toggleLinkMode(false); select(null); return; }
    if ((ev.ctrlKey || ev.metaKey) && ev.key === 'Enter') { ev.preventDefault(); addFromPanel(); return; }
    if (typing) return;
    if (ev.key === 'Delete' || ev.key === 'Backspace') { ev.preventDefault(); deleteSelection(); return; }
    const k = ev.key.toLowerCase();
    if (k === 'l') toggleLinkMode();
    else if (k === 'a') autoLayout();
    else if (ev.key === 'Enter' && state.selection && state.selection.type === 'edge') el.edgeNote.focus();
  });
  window.addEventListener('resize', applyTransform);

  /* ============ 初始化 ============ */
  function sampleData() {
    return {
      direction: 'TB', scale: 1, pan: { x: 60, y: 40 },
      nodes: [
        { id: 'n1', text: '需求收集\n输入一段文本，创建一个带边框的项目', x: 0, y: 0 },
        { id: 'n2', text: '连接项目\n用线把多个框连接起来', x: 0, y: 0 },
        { id: 'n3', text: '线上备注\n点击连线后即可编辑备注内容', x: 0, y: 0 },
        { id: 'n4', text: '自动排版\n项目不重合，备注不遮挡', x: 0, y: 0 }
      ],
      edges: [
        { id: 'e1', from: 'n1', to: 'n2', note: '提交文本', dash: false },
        { id: 'e2', from: 'n2', to: 'n3', note: '建立连线', dash: false },
        { id: 'e3', from: 'n2', to: 'n4', note: '一键排版', dash: false },
        { id: 'e4', from: 'n3', to: 'n4', note: '备注显示在线上', dash: true }
      ]
    };
  }
  let loaded = null;
  try { loaded = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); } catch (err) { loaded = null; }
  applyData(loaded || sampleData());
  render();
  if (!loaded) autoLayout(true);
  fitView();
  setStatus('就绪 · 数据自动保存在本机浏览器');
})();
