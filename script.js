/* ============================================================
   亭林小学 · 2025届学生名录
   数据内嵌于本网页（无需服务器、无需联网、无外部依赖）
   数据格式："姓名|班级"，来源为 data/亭林小学/ 下的 350 个 txt 文件
   ============================================================ */

/* 内嵌数据：姓名|班级，共 350 条（349 条含班级信息，1 条为空） */
const RAW_DATA = [
  "丁心悦|十班", "乔笑笑|十班", "于浩然|九班", "付婉轩|九班", "付文凯|三班", "付毅果|四班",
  "任子瑜|六班", "何伟浩|十班", "何子杨|一班", "何易辰|一班", "何梓宥|二班", "何毅|四班",
  "何骏晨|九班", "余佳琦|五班", "余少涵|十班", "余艳|九班", "兰芷涵|五班", "冯证安|三班",
  "凌逸凡|八班", "刘一诺|三班", "刘俊豪|七班", "刘凯恩|三班", "刘子轩|六班", "刘宸熙|五班",
  "刘念念|四班", "刘晨博|六班", "刘泊瀚|十班", "刘浩然|五班", "刘浩轩|八班", "刘玉轩|五班",
  "刘禹辰|六班", "刘艺彤|四班", "刘语晨|二班", "刘金晶|十班", "刘雅馨|六班", "刘雨晨|十班",
  "卓鸿宇|八班", "占金洋|二班", "卢家乐|九班", "卢恩祺|七班", "卢菩宇|七班", "卫芷琪|四班",
  "史媛馨|一班", "史心远|四班", "史昊翔|五班", "史秀邈|九班", "史轩语|四班", "叶新|十班",
  "叶诗琪|八班", "叶雯萱|六班", "吕明暄|六班", "吕璟涵|十班", "吴一凡|二班", "吴一樊|六班",
  "吴倩妮|一班", "吴天悦|六班", "吴峻熙|五班", "吴桐宇|四班", "吴煜祺|八班", "吴美佳|八班",
  "吴逸晨|八班", "吴雨帆|九班", "周夏苒|五班", "周子昱|一班", "周宏康|五班", "周晨浩|九班",
  "周月彤|六班", "周泽雨|三班", "周灵乐|三班", "周越|九班", "唐安妮|九班", "唐春航|七班",
  "唐晨曦|十班", "夏俊辉|七班", "姚博轩|七班", "姚语暄|八班", "姚雨辰|七班", "姜芷涵|五班",
  "孙永雪|二班", "孙玮琪|四班", "孟晟瑞|六班", "宋依伊|四班", "宋梦哲|一班", "宋清茹|六班",
  "宋贺霖|五班", "尚斯琦|五班", "屠辰阳|二班", "崔骋|一班", "左宇芯|八班", "庄承宁|十班",
  "庄霆轩|七班", "应子懿|五班", "张一寒|三班", "张乐芊|七班", "张乐轩|四班", "张亦桐|九班",
  "张嘉鸣|九班", "张埕喆|六班", "张宇喆|五班", "张宇彤|一班", "张宇晨|六班", "张宸熙|七班",
  "张文聪|三班", "张智恒|六班", "张智美|八班", "张梦琪|九班", "张欣语|五班", "张正勋|二班",
  "张毅|八班", "张涵博|九班", "张瑾歆|六班", "张皓轩|六班", "张睿泽|一班", "张紫瑶|九班",
  "张继河|二班", "张芯妍|九班", "张诗涵|三班", "张诗玥|四班", "张轩|一班", "张逸宸|八班",
  "张雨欣|八班", "张静怡|八班", "张骏毅|八班", "张骏涵|八班", "彭星瑶|七班", "彭梓乐|五班",
  "彭毅阳|八班", "彭逸腾|六班", "徐子墨|二班", "徐梓露|八班", "徐梦怡|三班", "文若冰|三班",
  "施丹琪|六班", "施灵萱|六班", "曹浩然|四班", "曹鑫潼|七班", "曹雨涵|四班", "曾旭语|八班",
  "曾轶凡|五班", "曾静|九班", "末子睿|四班", "朱子驹|一班", "朱宁|七班", "朱方圆|一班",
  "朱梦琪|九班", "朱舒涵|三班", "朱辰逸|十班", "朱雨晴|五班", "李佳成|三班", "李可馨|一班",
  "李善祖|六班", "李尹恩|十班", "李思琦|八班", "李明豪|七班", "李晨曦|二班", "李析锘|八班",
  "李梦露|七班", "李棋|八班", "李毅博|二班", "李沐子|五班", "李浩宇|三班", "李海滢|六班",
  "李若熙|七班", "李茂|七班", "李萱|五班", "李萱萱|五班", "李赫凡|九班", "李逸阳|十班",
  "李金玲|四班", "李靖宁|一班", "杜岳|一班", "杜明哲|九班", "杜温蒂|三班", "杨小强|三班",
  "杨希瑶|七班", "杨康|三班", "杨志轩|三班", "杨思宸|二班", "杨思辰|七班", "杨敬轩|十班",
  "杨梓轩|八班", "杨璋怡|十班", "杨耀|五班", "杨芯蕊|六班", "杨语杉|二班", "杨静|九班",
  "林睿|三班", "林睿瑶|五班", "林雅蓉|五班", "梅凌晨|二班", "段易辛|三班", "汪梓翔|七班",
  "汪紫勋|七班", "沈俊杰|九班", "沈奕凡|二班", "沈子妍|九班", "沈宸宇|八班", "洪陆晟轩|六班",
  "温梓鑫|二班", "潘俊杰|七班", "潘天佑|四班", "潘宇轩|十班", "潘想|六班", "潘欣辰|七班",
  "潘禹婉|一班", "牧伊冉|二班", "王嘉豪|五班", "王子昕|七班", "王子翊|四班", "王弘扬|七班",
  "王星宇|八班", "王星羽|一班", "王晓辉|六班", "王梓宇|三班", "王梓睿|一班", "王梓萱|十班",
  "王欣依|七班", "王浩林|一班", "王海燊|十班", "王润杰|十班", "王烁辰|九班", "王瑾|一班",
  "王舒畅|六班", "王艺辰|二班", "王艺钧|六班", "王苇宸|一班", "王诗程|三班", "王语晴|一班",
  "王远航|六班", "王骏|一班", "田吉|九班", "田浩宇|四班", "田玉垚|六班", "田诗瑜|二班",
  "申颖罄|十班", "白灵|四班", "皇佳欣|五班", "盛俊勇|三班", "盛俊杰|三班", "盛夏|五班",
  "盛斯敏|十班", "盛汐媛|一班", "盛添欣|三班", "盛艺萱|八班", "盛若轩|十班", "程建皓|十班",
  "章慧雅|八班", "章梓豪|八班", "管恬恬|七班", "管雨轩|六班", "罗启炫|二班", "罗昕|一班",
  "罗舒雅|五班", "罗铭志|十班", "翟宇哲|六班", "聂星|二班", "肖伊晨|七班", "肖紫阳|一班",
  "胡俊墨|八班", "胡俊涵|二班", "胡启恩|四班", "胡希畅|三班", "胡梓尧|七班", "胡航曦|一班",
  "范艺芯|七班", "葛茹雅|四班", "葛默凡|五班", "蒋彤彤|七班", "蒋思琦|二班", "蒋骏杰|九班",
  "蔡安然|七班", "蔡熙妍|九班", "蔡诗艺|五班", "蔡豪宇|四班", "薛岱钰|九班", "许思哲|八班",
  "许睿涵|六班", "许诺|十班", "谢晓菲|九班", "谭越|四班", "谷俊妍|三班", "贾智宸|三班",
  "贾鑫磊|四班", "赖语馨|二班", "赵一伊|八班", "赵奕秋|五班", "赵姝皓|六班", "赵宇轩|六班",
  "赵美嘉|四班", "邓茹萱|二班", "邬子夕|二班", "邵武|五班", "郁婉婷|九班", "郑宇涵|八班",
  "郭嘉美|九班", "郭雅婷|八班", "郭雅轩|五班", "金博雅|三班", "金紫馨|四班", "金采薇|十班",
  "金银萱|三班", "金雨嫣|二班", "钟一阳|十班", "钟语涵|一班", "钟铭康|五班", "钱宇轩|七班",
  "钱思琦|二班", "闻栩言|八班", "阮浩天|九班", "阮诗洁|四班", "阮辰筱|十班", "陆一一|九班",
  "陆予彤|二班", "陆文琪|三班", "陆晗|四班", "陆睿颉|二班", "陆芯妍|", "陆蔡欣|一班",
  "陈一辰|四班", "陈俊哲|四班", "陈君哲|二班", "陈哲欣|五班", "陈子恒|三班", "陈延硕|四班",
  "陈怡|二班", "陈梓月|十班", "陈梓萱|三班", "陈浩宇|四班", "陈鑫宇|二班", "陈雨婷|七班",
  "陈飞宇|六班", "陈骞羽|九班", "陶季然|四班", "陶帆一|十班", "韩一祎|八班", "韩瑞凌|二班",
  "项珑萱|二班", "顾宇晨|七班", "顾思涵|三班", "颜锦尚|四班", "马欣怡|三班", "高梓晴|七班",
  "高益博|一班", "高若曦|一班", "魏浩岚|九班", "黄嘉俊|四班", "黄梓晨|一班", "黄梓轩|一班",
  "黄迎馨|一班", "黎佳宇|八班"
];

/* ===== 常量与派生数据 ===== */
const CLASS_ORDER = ['一班', '二班', '三班', '四班', '五班', '六班', '七班', '八班', '九班', '十班'];
const NO_CLASS = '未标注';

const STUDENTS = RAW_DATA.map(function (raw, i) {
  const parts = raw.split('|');
  const name = parts[0];
  const cls = parts[1] || NO_CLASS;
  return {
    id: i + 1,
    name: name,
    cls: cls,
    surname: name.charAt(0),
    given: name.slice(1),
    length: name.length
  };
});

function tally(arr, key) {
  const m = {};
  arr.forEach(function (x) { const k = key(x); m[k] = (m[k] || 0) + 1; });
  return m;
}
const CLASS_COUNT = tally(STUDENTS, function (s) { return s.cls; });
const SURNAME_COUNT = tally(STUDENTS, function (s) { return s.surname; });
const CHAR_COUNT = {};
STUDENTS.forEach(function (s) {
  s.given.split('').forEach(function (ch) { CHAR_COUNT[ch] = (CHAR_COUNT[ch] || 0) + 1; });
});
const CLASS_LIST = CLASS_ORDER.filter(function (c) { return CLASS_COUNT[c]; })
  .concat(CLASS_COUNT[NO_CLASS] ? [NO_CLASS] : []);
const SURNAMES = Object.keys(SURNAME_COUNT).sort(function (a, b) {
  return SURNAME_COUNT[b] - SURNAME_COUNT[a] || a.localeCompare(b, 'zh-CN');
});
const TOP_CHARS = Object.keys(CHAR_COUNT)
  .sort(function (a, b) { return CHAR_COUNT[b] - CHAR_COUNT[a] || a.localeCompare(b, 'zh-CN'); })
  .slice(0, 24);

/* ===== 状态 ===== */
const state = { q: '', cls: '', surname: '', sort: 'default', view: 'grid', result: [], modalIndex: -1 };

/* ===== 工具 ===== */
const $ = function (id) { return document.getElementById(id); };
function esc(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function escRe(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
function colorOf(name) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 360;
  return 'hsl(' + h + ', 55%, 52%)';
}
function terms() { return state.q.trim().toLowerCase().split(/\s+/).filter(Boolean); }
function highlight(name, ts) {
  let out = esc(name);
  if (!ts.length) return out;
  const re = new RegExp('(' + ts.map(escRe).join('|') + ')', 'gi');
  return out.replace(re, '<mark>$1</mark>');
}
let toastTimer;
function toast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { t.classList.remove('show'); }, 1900);
}
function store(key, val) {
  try { if (val === undefined) return localStorage.getItem(key); localStorage.setItem(key, val); }
  catch (e) { return null; }
}

/* ===== 初始化静态区域 ===== */
function renderStats() {
  const realClasses = CLASS_ORDER.filter(function (c) { return CLASS_COUNT[c]; }).length;
  $('statTotal').textContent = STUDENTS.length;
  $('statClass').textContent = realClasses;
  $('statSurname').textContent = SURNAMES.length;
  $('statAvg').textContent = (STUDENTS.length / realClasses).toFixed(1);
}

function renderChips() {
  const all = '<button class="chip' + (state.cls === '' ? ' active' : '') + '" data-cls="" type="button">全部<b>' + STUDENTS.length + '</b></button>';
  $('classChips').innerHTML = all + CLASS_LIST.map(function (c) {
    return '<button class="chip' + (state.cls === c ? ' active' : '') + '" data-cls="' + esc(c) + '" type="button">' +
      esc(c) + '<b>' + CLASS_COUNT[c] + '</b></button>';
  }).join('');
}

function renderSurnameOptions() {
  $('surnameSelect').innerHTML = '<option value="">全部姓氏</option>' + SURNAMES.map(function (s) {
    return '<option value="' + esc(s) + '">' + esc(s) + '（' + SURNAME_COUNT[s] + '人）</option>';
  }).join('');
  $('surnameSelect').value = state.surname;
}

function renderCharts() {
  const max = Math.max.apply(null, CLASS_LIST.map(function (c) { return CLASS_COUNT[c]; }));
  $('classChart').innerHTML = CLASS_LIST.map(function (c) {
    const h = Math.round(CLASS_COUNT[c] / max * 100);
    return '<div class="bar-item' + (state.cls === c ? ' active' : '') + '" data-cls="' + esc(c) + '" title="' + esc(c) + '：' + CLASS_COUNT[c] + ' 人">' +
      '<div class="bar-value">' + CLASS_COUNT[c] + '</div>' +
      '<div class="bar-track"><div class="bar-fill" style="height:' + h + '%"></div></div>' +
      '<div class="bar-label">' + esc(c) + '</div></div>';
  }).join('');

  const topS = SURNAMES.slice(0, 10);
  const smax = SURNAME_COUNT[topS[0]];
  $('surnameChart').innerHTML = topS.map(function (s, i) {
    return '<div class="rank-row' + (state.surname === s ? ' active' : '') + '" data-surname="' + esc(s) + '" title="筛选姓 ' + esc(s) + ' 的同学">' +
      '<span class="rank-name">' + (i + 1) + '. ' + esc(s) + '</span>' +
      '<span class="rank-track"><span class="rank-fill" style="width:' + Math.round(SURNAME_COUNT[s] / smax * 100) + '%"></span></span>' +
      '<span class="rank-num">' + SURNAME_COUNT[s] + '</span></div>';
  }).join('');

  const cmax = CHAR_COUNT[TOP_CHARS[0]];
  $('charCloud').innerHTML = TOP_CHARS.map(function (ch) {
    const size = 13 + Math.round(CHAR_COUNT[ch] / cmax * 9);
    return '<button class="char-item" data-char="' + esc(ch) + '" style="font-size:' + size + 'px" title="名字含「' + esc(ch) + '」共 ' + CHAR_COUNT[ch] + ' 人">' +
      esc(ch) + '<sup>' + CHAR_COUNT[ch] + '</sup></button>';
  }).join('');
}

/* ===== 查询与渲染 ===== */
function getResult() {
  const ts = terms();
  let list = STUDENTS.filter(function (s) {
    if (state.cls && s.cls !== state.cls) return false;
    if (state.surname && s.surname !== state.surname) return false;
    if (!ts.length) return true;
    const hay = (s.name + ' ' + s.cls + ' ' + s.surname + ' ' + s.given).toLowerCase();
    return ts.every(function (t) { return hay.indexOf(t) !== -1; });
  });
  if (state.sort === 'name') {
    list = list.slice().sort(function (a, b) { return a.name.localeCompare(b.name, 'zh-CN') || a.id - b.id; });
  } else if (state.sort === 'class') {
    list = list.slice().sort(function (a, b) {
      const ai = CLASS_ORDER.indexOf(a.cls), bi = CLASS_ORDER.indexOf(b.cls);
      return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi) || a.name.localeCompare(b.name, 'zh-CN');
    });
  } else if (state.sort === 'surname') {
    list = list.slice().sort(function (a, b) {
      return SURNAME_COUNT[b.surname] - SURNAME_COUNT[a.surname] || a.name.localeCompare(b.name, 'zh-CN');
    });
  }
  return list;
}

function renderGrid() {
  const list = state.result;
  const ts = terms();
  $('resultCount').textContent = '共 ' + list.length + ' 人';
  $('grid').className = 'grid' + (state.view === 'list' ? ' list-view' : '');
  $('grid').innerHTML = list.map(function (s) {
    return '<div class="card" data-id="' + s.id + '" title="点击查看 ' + esc(s.name) + ' 的详情">' +
      '<div class="avatar" style="background:' + colorOf(s.name) + '">' + esc(s.surname) + '</div>' +
      '<div class="card-body"><div class="card-name">' + highlight(s.name, ts) + '</div>' +
      '<div class="card-meta">' + esc(s.cls) + ' · ' + s.length + ' 字姓名</div></div></div>';
  }).join('');
  $('empty').hidden = list.length !== 0;
}

function apply(opts) {
  opts = opts || {};
  state.result = getResult();
  renderGrid();
  if (opts.charts !== false) { renderChips(); renderCharts(); }
  $('clearSearch').hidden = !state.q;
}

function resetAll() {
  state.q = ''; state.cls = ''; state.surname = ''; state.sort = 'default';
  $('searchInput').value = '';
  $('sortSelect').value = 'default';
  renderSurnameOptions();
  apply();
  toast('已重置全部筛选条件');
}

/* ===== 详情弹窗 ===== */
function openModal(id) {
  const s = STUDENTS[id - 1];
  if (!s) return;
  const idx = state.result.findIndex(function (x) { return x.id === s.id; });
  state.modalIndex = idx;
  $('modalAvatar').textContent = s.surname;
  $('modalAvatar').style.background = colorOf(s.name);
  $('modalName').textContent = s.name;
  $('modalClass').textContent = '亭林小学 · ' + s.cls + ' · 名录第 ' + s.id + ' 位';

  const mates = STUDENTS.filter(function (x) { return x.cls === s.cls && x.id !== s.id; });
  const sameSurname = STUDENTS.filter(function (x) { return x.surname === s.surname; }).length;
  const cells = [
    ['姓氏', s.surname + ' 姓'], ['名字', s.given || '（单字名）'],
    ['所在班级', s.cls], ['姓名长度', s.length + ' 字'],
    ['同班人数', (mates.length + 1) + ' 人'], ['同姓人数', sameSurname + ' 人']
  ];
  $('modalInfo').innerHTML = cells.map(function (c) {
    return '<div class="info-cell"><div class="k">' + esc(c[0]) + '</div><div class="v">' + esc(c[1]) + '</div></div>';
  }).join('');
  $('mateCount').textContent = '（' + mates.length + ' 人，点击可跳转）';
  $('modalMates').innerHTML = mates.length
    ? mates.slice(0, 60).map(function (m) {
      return '<span class="mate" data-id="' + m.id + '">' + esc(m.name) + '</span>';
    }).join('') + (mates.length > 60 ? '<span class="mate">…其余 ' + (mates.length - 60) + ' 人</span>' : '')
    : '<span class="mate">暂无其他同班记录</span>';
  $('prevBtn').disabled = idx < 1;
  $('nextBtn').disabled = idx < 0 || idx >= state.result.length - 1;
  $('modal').hidden = false;
}
function closeModal() { $('modal').hidden = true; state.modalIndex = -1; }
function stepModal(delta) {
  if (state.modalIndex < 0) return;
  const target = state.result[state.modalIndex + delta];
  if (target) openModal(target.id);
}

/* ===== 导出（本地 Blob 下载） ===== */
function exportCSV() {
  if (!state.result.length) { toast('当前没有可导出的结果'); return; }
  const rows = [['序号', '姓名', '姓氏', '名字', '班级']].concat(
    state.result.map(function (s) { return [s.id, s.name, s.surname, s.given, s.cls]; })
  );
  const csv = '\ufeff' + rows.map(function (r) {
    return r.map(function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(',');
  }).join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = '亭林小学名录_查询结果_' + state.result.length + '人.csv';
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  toast('已导出 ' + state.result.length + ' 条记录');
}

/* ===== 事件 ===== */
$('searchInput').addEventListener('input', function () { state.q = this.value; apply({ charts: false }); });
$('clearSearch').addEventListener('click', function () {
  state.q = ''; $('searchInput').value = ''; apply({ charts: false }); $('searchInput').focus();
});
$('classChips').addEventListener('click', function (e) {
  const b = e.target.closest('[data-cls]'); if (!b) return;
  const c = b.getAttribute('data-cls');
  state.cls = (state.cls === c) ? '' : c;
  apply();
});
$('classChart').addEventListener('click', function (e) {
  const b = e.target.closest('[data-cls]'); if (!b) return;
  const c = b.getAttribute('data-cls');
  state.cls = (state.cls === c) ? '' : c;
  apply();
});
$('surnameChart').addEventListener('click', function (e) {
  const r = e.target.closest('[data-surname]'); if (!r) return;
  const s = r.getAttribute('data-surname');
  state.surname = (state.surname === s) ? '' : s;
  renderSurnameOptions(); apply();
});
$('charCloud').addEventListener('click', function (e) {
  const b = e.target.closest('[data-char]'); if (!b) return;
  state.q = b.getAttribute('data-char');
  state.cls = ''; state.surname = '';
  $('searchInput').value = state.q;
  renderSurnameOptions(); apply();
  toast('已筛选名字含「' + state.q + '」的同学');
});
$('surnameSelect').addEventListener('change', function () { state.surname = this.value; apply(); });
$('sortSelect').addEventListener('change', function () { state.sort = this.value; apply({ charts: false }); });
$('resetBtn').addEventListener('click', resetAll);
$('emptyReset').addEventListener('click', resetAll);
$('exportBtn').addEventListener('click', exportCSV);
document.querySelectorAll('.view-btn').forEach(function (btn) {
  btn.addEventListener('click', function () {
    state.view = btn.dataset.view;
    document.querySelectorAll('.view-btn').forEach(function (b) { b.classList.toggle('active', b === btn); });
    renderGrid();
  });
});

$('grid').addEventListener('click', function (e) {
  const c = e.target.closest('[data-id]'); if (c) openModal(Number(c.getAttribute('data-id')));
});
$('modalMates').addEventListener('click', function (e) {
  const m = e.target.closest('[data-id]'); if (m) openModal(Number(m.getAttribute('data-id')));
});
$('modal').addEventListener('click', function (e) { if (e.target.hasAttribute('data-close')) closeModal(); });
$('prevBtn').addEventListener('click', function () { stepModal(-1); });
$('nextBtn').addEventListener('click', function () { stepModal(1); });

document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') { if (!$('modal').hidden) closeModal(); else if (document.activeElement === $('searchInput')) { state.q = ''; $('searchInput').value = ''; apply({ charts: false }); } }
  if (e.key === '/' && document.activeElement !== $('searchInput') && $('modal').hidden) { e.preventDefault(); $('searchInput').focus(); }
  if (!$('modal').hidden && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) stepModal(e.key === 'ArrowRight' ? 1 : -1);
});

/* 主题（偏好写入 localStorage，file:// 下受限时静默降级） */
function setTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  $('themeBtn').textContent = t === 'dark' ? '浅色' : '深色';
}
setTheme(store('tinglin-theme') === 'dark' ? 'dark' : 'light');
$('themeBtn').addEventListener('click', function () {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  setTheme(next); store('tinglin-theme', next);
});

/* ===== 启动 ===== */
renderStats();
renderSurnameOptions();
apply();
