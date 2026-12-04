/* Mini Games Hub - core. Games register with MiniHub.register({...}). */
(function () {
'use strict';
var Hub = window.MiniHub = { games: [], register: function (g) { Hub.games.push(g); } };

function h(tag, a) {
  var e = document.createElement(tag);
  if (a) for (var k in a) {
    var v = a[k];
    if (k === 'class') e.className = v;
    else if (k === 'style') e.style.cssText = v;
    else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v);
  }
  for (var i = 2; i < arguments.length; i++) add(e, arguments[i]);
  return e;
}
function add(e, c) {
  if (c == null || c === false) return;
  if (Array.isArray(c)) { c.forEach(function (x) { add(e, x); }); return; }
  e.appendChild(typeof c === 'object' ? c : document.createTextNode(String(c)));
}
Hub.h = h;

/* ---------- shared UI strings ---------- */
var UI = {
  title: { ar: 'صالة الألعاب', en: 'Game Room' },
  sub: { ar: 'اختار لعبة وابدأ', en: 'Pick a game and play' },
  settings: { ar: 'الإعدادات', en: 'Settings' },
  lang: { ar: 'اللغة', en: 'Language' },
  sound: { ar: 'الصوت', en: 'Sound' },
  vib: { ar: 'الاهتزاز', en: 'Vibration' },
  lite: { ar: 'وضع الجهاز الضعيف', en: 'Low-end mode' },
  liteHint: { ar: 'يقلل الحركة والتأثيرات عشان اللعب يبقى أسرع', en: 'Fewer effects so games run smoother' },
  close: { ar: 'تمام', en: 'Done' },
  back: { ar: 'رجوع', en: 'Back' },
  best: { ar: 'الأفضل', en: 'Best' },
  score: { ar: 'النتيجة', en: 'Score' },
  play: { ar: 'العب', en: 'Play' },
  again: { ar: 'العب تاني', en: 'Play again' },
  resume: { ar: 'كمّل', en: 'Resume' },
  paused: { ar: 'متوقفة مؤقتًا', en: 'Paused' },
  menu: { ar: 'القايمة', en: 'Menu' },
  reset: { ar: 'مسح كل التقدّم', en: 'Reset all progress' },
  resetSure: { ar: 'متأكد؟ دوس تاني للمسح', en: 'Sure? Tap again to erase' },
  resetDone: { ar: 'اتمسح', en: 'Erased' },
  on: { ar: 'شغّال', en: 'On' },
  off: { ar: 'مقفول', en: 'Off' },
  yes: { ar: 'أيوه', en: 'Yes' },
  no: { ar: 'لأ', en: 'No' },
  vsBot: { ar: 'ضد الكمبيوتر', en: 'Vs computer' },
  twoP: { ar: 'لاعبين اتنين', en: '2 players' },
  diff: { ar: 'المستوى', en: 'Difficulty' },
  easy: { ar: 'سهل', en: 'Easy' },
  medium: { ar: 'متوسط', en: 'Medium' },
  hard: { ar: 'صعب', en: 'Hard' },
  first: { ar: 'مين يبدأ؟', en: 'Who starts?' },
  me: { ar: 'أنا', en: 'Me' },
  bot: { ar: 'الكمبيوتر', en: 'Computer' },
  alt: { ar: 'بالتبادل', en: 'Alternate' },
  start: { ar: 'ابدأ', en: 'Start' },
  newGame: { ar: 'لعبة جديدة', en: 'New game' },
  mode: { ar: 'نوع اللعب', en: 'Mode' }
};
Hub.UI = UI;

/* ---------- sound ---------- */
var Snd = { ac: null, on: true };
Snd.unlock = function () {
  if (!Snd.ac) { try { var C = window.AudioContext || window.webkitAudioContext; if (C) Snd.ac = new C(); } catch (e) {} }
  if (Snd.ac && Snd.ac.state === 'suspended') { try { Snd.ac.resume(); } catch (e) {} }
};
var TONES = {
  click: [[620, .05, 'square', .05]],
  move: [[260, .03, 'square', .03]],
  rotate: [[420, .05, 'triangle', .06]],
  drop: [[140, .09, 'sawtooth', .07]],
  place: [[300, .07, 'triangle', .08], [450, .06, 'triangle', .06]],
  clear: [[520, .08, 'square', .07], [680, .08, 'square', .07], [880, .12, 'square', .07]],
  win: [[523, .12, 'triangle', .1], [659, .12, 'triangle', .1], [784, .12, 'triangle', .1], [1047, .25, 'triangle', .1]],
  lose: [[330, .18, 'sawtooth', .08], [247, .18, 'sawtooth', .08], [165, .35, 'sawtooth', .08]],
  coin: [[880, .06, 'square', .05], [1320, .1, 'square', .05]],
  pop: [[500, .04, 'sine', .08]],
  flag: [[700, .04, 'triangle', .07], [500, .05, 'triangle', .06]],
  boom: [[110, .4, 'sawtooth', .12], [70, .5, 'square', .1]],
  buy: [[400, .06, 'square', .06], [600, .06, 'square', .06], [800, .1, 'square', .06]],
  tap: [[760, .03, 'sine', .07]],
  error: [[180, .12, 'square', .06]],
  hit: [[120, .25, 'sawtooth', .12]],
  jump: [[360, .08, 'sine', .08], [520, .08, 'sine', .08]]
};
Snd.play = function (n) {
  if (!Snd.on) return;
  var t = TONES[n]; if (!t) return;
  Snd.unlock(); var ac = Snd.ac; if (!ac) return;
  var at = ac.currentTime;
  t.forEach(function (x) {
    try {
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = x[2]; o.frequency.value = x[0];
      g.gain.setValueAtTime(x[3], at); g.gain.exponentialRampToValueAtTime(0.0001, at + x[1]);
      o.connect(g); g.connect(ac.destination); o.start(at); o.stop(at + x[1] + .02);
      at += x[1] * .85;
    } catch (e) {}
  });
};
Hub.Snd = Snd;

/* ---------- helpers ---------- */
Hub.kname = function (k) {
  var m = { ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', ' ': 'Space', Escape: 'Esc', Enter: 'Enter', Shift: 'Shift', Backspace: '⌫' };
  return m[k] || (k.length === 1 ? k.toUpperCase() : k);
};
Hub.rng = function (seed) {
  var a = seed >>> 0;
  return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
};
Hub.fit = function (canvas, w, hh, lite) {
  var dpr = lite ? 1 : Math.min(window.devicePixelRatio || 1, 2.5);
  canvas.width = Math.round(w * dpr); canvas.height = Math.round(hh * dpr);
  canvas.style.width = w + 'px'; canvas.style.height = hh + 'px';
  var c = canvas.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); return c;
};
Hub.rrect = function (c, x, y, w, hh, r) {
  if (w <= 0 || hh <= 0) { c.beginPath(); return; }
  r = Math.max(0, Math.min(r, w / 2, hh / 2));
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + hh, r); c.arcTo(x + w, y + hh, x, y + hh, r);
  c.arcTo(x, y + hh, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
};
Hub.fmt = function (n) {
  if (!isFinite(n)) return '∞';
  if (n < 1000) return n < 10 && n % 1 ? n.toFixed(1) : String(Math.floor(n));
  var suf = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];
  var i = Math.min(suf.length - 1, Math.floor(Math.log10(n) / 3));
  var v = n / Math.pow(1000, i);
  return (v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2)) + suf[i];
};
Hub.fmtTime = function (s) { s = Math.floor(s); var m = Math.floor(s / 60); return m + ':' + (s % 60 < 10 ? '0' : '') + (s % 60); };

/* segmented mode picker used by Connect 4 / Tic Tac Toe */
Hub.modePicker = function (ctx, cfg, onStart) {
  var t = ctx.t, s = Object.assign({ mode: 'bot', diff: 'medium', first: 'me' }, cfg || {});
  var box = h('div', { class: 'mg-picker' });
  function seg(label, key, opts) {
    var row = h('div', { class: 'mg-seg-row' }, h('div', { class: 'mg-seg-label' }, t(label)));
    var seg = h('div', { class: 'mg-seg' });
    opts.forEach(function (o) {
      var b = h('button', { type: 'button', class: 'mg-seg-b' + (s[key] === o[0] ? ' on' : ''), onclick: function () { s[key] = o[0]; ctx.snd('click'); render(); } }, t(o[1]));
      seg.appendChild(b);
    });
    row.appendChild(seg); return row;
  }
  function render() {
    box.innerHTML = '';
    box.appendChild(seg(UI.mode, 'mode', [['bot', UI.vsBot], ['two', UI.twoP]]));
    if (s.mode === 'bot') {
      box.appendChild(seg(UI.diff, 'diff', [['easy', UI.easy], ['medium', UI.medium], ['hard', UI.hard]]));
      box.appendChild(seg(UI.first, 'first', [['me', UI.me], ['bot', UI.bot], ['alt', UI.alt]]));
    }
    box.appendChild(h('button', { type: 'button', class: 'mg-btn big', onclick: function () { ctx.snd('click'); onStart(s); } }, t(UI.start)));
  }
  render(); return box;
};

/* ---------- hub ---------- */
Hub.init = function (mount, opts) {
  opts = opts || {};
  var store = opts.storage;
  var data = (store && store.get('hub.v1')) || {};
  data.s = Object.assign({ lang: 'ar', sound: true, vib: true, lite: false }, data.s || {});
  data.g = data.g || {};
  var saveT = null;
  function flush() { clearTimeout(saveT); saveT = null; if (store) { try { store.set('hub.v1', data); } catch (e) {} } }
  function save() { clearTimeout(saveT); saveT = setTimeout(flush, 350); }
  Snd.on = data.s.sound;

  var root = h('div', { class: 'mg-root' });
  if (opts.standalone) root.classList.add('mg-standalone');
  if (opts.pc) root.classList.add('mg-pc');
  data.s.keys = data.s.keys || {};
  mount.innerHTML = ''; mount.appendChild(root);
  var cur = null; // {game, inst, ctx, cleanups}
  function rootFs(btn) {
    var fail = function () { if (btn) { btn.textContent = 'F11'; setTimeout(function () { btn.textContent = '⛶'; }, 2500); } };
    try { if (document.fullscreenElement) document.exitFullscreen(); else if (root.requestFullscreen) { var p = root.requestFullscreen(); if (p && p.catch) p.catch(fail); } else fail(); } catch (e) { fail(); }
  }
  function narrowChk() { root.classList.toggle('mg-narrow', root.clientWidth < 900); }
  if (opts.pc) { narrowChk(); if (window.ResizeObserver) new ResizeObserver(narrowChk).observe(root); else window.addEventListener('resize', narrowChk); }
  var ro = null;

  function lang() { return data.s.lang; }
  function t(o) { return o == null ? '' : typeof o === 'string' ? o : (o[lang()] || o.en || ''); }
  function applyDir() {
    root.setAttribute('dir', lang() === 'ar' ? 'rtl' : 'ltr');
    root.setAttribute('lang', lang());
    root.classList.toggle('mg-lite', !!data.s.lite);
  }

  function showMenu() {
    if (cur) closeGame();
    applyDir(); root.innerHTML = '';
    var top = h('div', { class: 'mg-menu-top' },
      h('div', { class: 'mg-brand' }, h('div', { class: 'mg-brand-ico' }, '🎮'), h('div', null, h('div', { class: 'mg-brand-t' }, t(UI.title)), h('div', { class: 'mg-brand-s' }, t(UI.sub)))),
      h('div', { class: 'mg-top-btns' }, opts.pc ? h('button', { type: 'button', class: 'mg-icon-btn mg-fs', title: lang() === 'ar' ? 'ملء الشاشة' : 'Fullscreen', onclick: function (e) { Snd.play('click'); rootFs(e.currentTarget); } }, '⛶') : null,
        h('button', { type: 'button', class: 'mg-icon-btn', 'aria-label': t(UI.settings), onclick: function () { Snd.unlock(); Snd.play('click'); showSettings(); } }, '⚙️')));
    var grid = h('div', { class: 'mg-grid' });
    Hub.games.forEach(function (g) {
      var d = data.g[g.id] || {};
      var st = g.stat ? g.stat(d, t) : '';
      var card = h('button', { type: 'button', class: 'mg-card', style: '--c1:' + g.color[0] + ';--c2:' + g.color[1], 'data-game': g.id, onclick: function () { Snd.unlock(); Snd.play('click'); openGame(g); } },
        h('div', { class: 'mg-card-ico' }, g.icon),
        h('div', { class: 'mg-card-name' }, t(g.name)),
        h('div', { class: 'mg-card-desc' }, t(g.desc)),
        st ? h('div', { class: 'mg-card-stat' }, st) : null);
      grid.appendChild(card);
    });
    root.appendChild(top); root.appendChild(grid);
    root.appendChild(h('div', { class: 'mg-foot' }, lang() === 'ar' ? 'التقدّم والأرقام القياسية بتتحفظ على نفس الجهاز' : 'Progress and high scores are saved on this device'));
  }

  function showSettings() {
    var ov = h('div', { class: 'mg-ov mg-ov-fixed' });
    function row(label, ctl, hint) { return h('div', { class: 'mg-set-row' }, h('div', null, h('div', { class: 'mg-set-l' }, t(label)), hint ? h('div', { class: 'mg-set-h' }, t(hint)) : null), ctl); }
    function toggle(key, after) {
      var b = h('button', { type: 'button', class: 'mg-toggle' + (data.s[key] ? ' on' : ''), role: 'switch', 'aria-checked': data.s[key] ? 'true' : 'false', onclick: function () {
        data.s[key] = !data.s[key]; b.classList.toggle('on', data.s[key]); b.setAttribute('aria-checked', data.s[key] ? 'true' : 'false');
        if (after) after(); Snd.play('click'); save();
      } }, h('i'));
      return b;
    }
    var resetBtn, armed = false;
    var panel = h('div', { class: 'mg-panel' },
      h('div', { class: 'mg-panel-t' }, '⚙️ ' + t(UI.settings)),
      row(UI.lang, h('div', { class: 'mg-seg small' },
        ['ar', 'en'].map(function (l) {
          return h('button', { type: 'button', class: 'mg-seg-b' + (lang() === l ? ' on' : ''), onclick: function () { data.s.lang = l; save(); ov.remove(); showMenu(); showSettings(); } }, l === 'ar' ? 'عربي' : 'English');
        }))),
      row(UI.sound, toggle('sound', function () { Snd.on = data.s.sound; })),
      row(UI.vib, toggle('vib')),
      row(UI.lite, toggle('lite', applyDir), UI.liteHint),
      opts.pc ? keysSection() : null,
      resetBtn = h('button', { type: 'button', class: 'mg-btn ghost danger', onclick: function () {
        if (!armed) { armed = true; resetBtn.textContent = t(UI.resetSure); setTimeout(function () { armed = false; resetBtn.textContent = t(UI.reset); }, 3000); return; }
        data.g = {}; flush(); resetBtn.textContent = t(UI.resetDone); armed = false; showMenu(); ov.remove();
      } }, t(UI.reset)),
      h('button', { type: 'button', class: 'mg-btn big', onclick: function () { Snd.play('click'); ov.remove(); } }, t(UI.close)));
    ov.appendChild(panel);
    ov.addEventListener('click', function (e) { if (e.target === ov) ov.remove(); });
    root.appendChild(ov);
  }

  function keysSection() {
    var box = h('div', { class: 'mg-bind' });
    var waiting = null;
    function render() {
      box.innerHTML = '';
      box.appendChild(h('div', { class: 'mg-set-l' }, '⌨ ' + (lang() === 'ar' ? 'تغيير المفاتيح' : 'Key bindings')));
      Hub.games.forEach(function (g) {
        if (!g.bind) return;
        box.appendChild(h('div', { class: 'mg-bind-g' }, g.icon + ' ' + t(g.name)));
        var cur = data.s.keys[g.id] || {};
        g.bind.actions.forEach(function (a) {
          var k = cur[a[0]] || g.bind.defaults[a[0]];
          var isW = waiting && waiting.g === g.id && waiting.a === a[0];
          var b = h('button', { type: 'button', class: 'mg-bind-b' + (isW ? ' wait' : ''), onclick: function () { waiting = { g: g.id, a: a[0] }; render(); } }, isW ? (lang() === 'ar' ? 'دوس زرار…' : 'Press a key…') : Hub.kname(k));
          box.appendChild(h('div', { class: 'mg-bind-r' }, h('span', null, t(a[1])), b));
        });
      });
      box.appendChild(h('button', { type: 'button', class: 'mg-btn ghost sm', onclick: function () { data.s.keys = {}; waiting = null; save(); render(); } }, lang() === 'ar' ? 'رجّع الافتراضي' : 'Reset keys'));
    }
    window.addEventListener('keydown', function onk(e) {
      if (!box.isConnected) { window.removeEventListener('keydown', onk, true); return; }
      if (!waiting) return;
      e.preventDefault(); e.stopPropagation();
      if (e.key !== 'Escape') { var gk = data.s.keys[waiting.g] = data.s.keys[waiting.g] || {}; gk[waiting.a] = e.key; save(); }
      waiting = null; render();
    }, true);
    render(); return box;
  }

  function openGame(g) {
    applyDir(); root.innerHTML = '';
    var cleanups = [];
    var bar = h('div', { class: 'mg-bar', style: '--c1:' + g.color[0] + ';--c2:' + g.color[1] });
    var backB = h('button', { type: 'button', class: 'mg-icon-btn', 'aria-label': t(UI.back), onclick: function () { Snd.play('click'); showMenu(); } }, lang() === 'ar' ? '➜' : '⬅');
    var title = h('div', { class: 'mg-bar-t' }, h('span', null, g.icon), ' ', t(g.name));
    var sndB = h('button', { type: 'button', class: 'mg-icon-btn', 'aria-label': t(UI.sound), onclick: function () { data.s.sound = !data.s.sound; Snd.on = data.s.sound; sndB.textContent = Snd.on ? '🔊' : '🔇'; Snd.play('click'); save(); } }, Snd.on ? '🔊' : '🔇');
    bar.appendChild(backB); bar.appendChild(title); bar.appendChild(sndB);
    var fsB = null;
    if (opts.pc) {
      fsB = h('button', { type: 'button', class: 'mg-icon-btn', 'aria-label': 'Fullscreen', title: lang() === 'ar' ? 'ملء الشاشة (F11)' : 'Fullscreen', onclick: function () { Snd.play('click'); toggleFs(); } }, '⛶');
      bar.insertBefore(fsB, sndB);
    }
    var body = h('div', { class: 'mg-body' });
    var aside = h('div', { class: 'mg-keys' });
    var pcwrap = h('div', { class: 'mg-pcwrap' }, body, opts.pc && g.keys ? aside : null);
    root.appendChild(bar); root.appendChild(pcwrap);
    data.g[g.id] = data.g[g.id] || {};
    var ctx = {
      body: body, h: h, t: t, lang: lang, lite: !!data.s.lite, standalone: !!opts.standalone,
      data: data.g[g.id], save: save, flush: flush, UI: UI, Hub: Hub, root: root,
      snd: function (n) { Snd.play(n); },
      vib: function (ms) { if (data.s.vib && navigator.vibrate) { try { navigator.vibrate(ms); } catch (e) {} } },
      pc: !!opts.pc,
      width: function () { return Math.max(260, Math.min(body.clientWidth || root.clientWidth || 360, opts.pc ? 1100 : 560)); },
      H: function () { var vh = (opts.standalone || document.fullscreenElement) ? window.innerHeight - 76 : Math.max(560, (window.screen && window.screen.availHeight || 900) - 260); return Math.max(420, vh); },
      keymap: function (defs) { var o = {}, sv = data.s.keys[g.id] || {}; for (var k in defs) o[k] = sv[k] || defs[k]; return o; },
      keyIs: function (e, key) { return String(e.key).toLowerCase() === String(key).toLowerCase(); },
      refreshKeys: function () { renderAside(); },
      on: function (tg, ev, fn, o) { tg.addEventListener(ev, fn, o); cleanups.push(function () { tg.removeEventListener(ev, fn, o); }); },
      raf: function (fn) { var id, run = true; (function loop(ts) { if (!run) return; fn(ts); id = requestAnimationFrame(loop); })(performance.now()); var stop = function () { run = false; cancelAnimationFrame(id); }; cleanups.push(stop); return stop; },
      every: function (fn, ms) { var id = setInterval(fn, ms); var stop = function () { clearInterval(id); }; cleanups.push(stop); return stop; },
      after: function (fn, ms) { var id = setTimeout(fn, ms); cleanups.push(function () { clearTimeout(id); }); return id; },
      overlay: function (o) {
        ctx.closeOverlay();
        var ov = h('div', { class: 'mg-ov' });
        var panel = h('div', { class: 'mg-panel' });
        if (o.title) panel.appendChild(h('div', { class: 'mg-panel-t' }, o.title));
        if (o.text) panel.appendChild(h('div', { class: 'mg-panel-x' }, o.text));
        if (o.node) panel.appendChild(o.node);
        (o.buttons || []).forEach(function (b) {
          panel.appendChild(h('button', { type: 'button', class: 'mg-btn ' + (b.cls || 'big'), onclick: function () { Snd.play('click'); if (b.close !== false) ctx.closeOverlay(); if (b.fn) b.fn(); } }, b.label));
        });
        ov.appendChild(panel); body.appendChild(ov); ctx._ov = ov;
        if (opts.pc) {
          var kh = function (e) { if (e.key === 'Enter' && ctx._ov === ov && e.target.tagName !== 'BUTTON') { var bb = ov.querySelector('.mg-btn.big'); if (bb) { e.preventDefault(); bb.click(); } } };
          window.addEventListener('keydown', kh); ov._rm = function () { window.removeEventListener('keydown', kh); }; cleanups.push(ov._rm);
        }
        return ov;
      },
      closeOverlay: function () { if (ctx._ov) { if (ctx._ov._rm) ctx._ov._rm(); ctx._ov.remove(); ctx._ov = null; } },
      toast: function (msg) {
        var el = h('div', { class: 'mg-toast' }, msg); body.appendChild(el);
        setTimeout(function () { el.classList.add('out'); }, 1300); setTimeout(function () { el.remove(); }, 1700);
      },
      exit: function () { showMenu(); }
    };
    ctx.setBest = function (key, val, higher) {
      var d = ctx.data, old = d[key];
      if (old == null || (higher !== false ? val > old : val < old)) { d[key] = val; save(); return true; }
      return false;
    };
    function renderAside() {
      if (!opts.pc || !g.keys) return;
      aside.innerHTML = '';
      aside.appendChild(h('div', { class: 'mg-keys-t' }, '⌨ ' + (lang() === 'ar' ? 'المفاتيح' : 'Controls')));
      var list = g.keys(ctx, lang());
      list.forEach(function (r) {
        aside.appendChild(h('div', { class: 'mg-key-row' }, h('div', { class: 'mg-key-k' }, r[0].split(' ').map(function (k) { return h('kbd', null, k); })), h('div', { class: 'mg-key-l' }, r[1])));
      });
    }
    function toggleFs() {
      try {
        if (document.fullscreenElement) { document.exitFullscreen(); }
        else if (root.requestFullscreen) { var p = root.requestFullscreen(); if (p && p.catch) p.catch(function () { ctx.toast(lang() === 'ar' ? 'المتصفح منع ملء الشاشة، جرّب F11' : 'Fullscreen blocked, try F11'); }); }
        else ctx.toast(lang() === 'ar' ? 'جرّب F11' : 'Try F11');
      } catch (e) { ctx.toast(lang() === 'ar' ? 'جرّب F11' : 'Try F11'); }
    }
    cur = { game: g, ctx: ctx, cleanups: cleanups, inst: null };
    try { cur.inst = g.create(ctx) || {}; }
    catch (e) { body.appendChild(h('div', { class: 'mg-panel' }, 'Error: ' + e.message)); if (window.console) console.error(e); }
    if (window.ResizeObserver && cur.inst && cur.inst.resize) {
      var last = 0;
      ro = new ResizeObserver(function () { var w = body.clientWidth; if (Math.abs(w - last) > 1) { last = w; try { cur.inst.resize(); } catch (e) {} } });
      ro.observe(body);
    }
    renderAside();
  }

  function closeGame() {
    if (!cur) return;
    try { if (cur.inst && cur.inst.destroy) cur.inst.destroy(); } catch (e) {}
    cur.cleanups.forEach(function (f) { try { f(); } catch (e) {} });
    if (ro) { ro.disconnect(); ro = null; }
    cur = null; flush();
  }

  function onVis() { if (document.hidden && cur && cur.inst && cur.inst.pause) { try { cur.inst.pause(); } catch (e) {} } }
  document.addEventListener('visibilitychange', onVis);
  var unlock = function () { Snd.unlock(); };
  root.addEventListener('pointerdown', unlock, { passive: true });

  showMenu();
  return {
    destroy: function () { closeGame(); flush(); document.removeEventListener('visibilitychange', onVis); root.remove(); },
    open: function (id) { var g = Hub.games.filter(function (x) { return x.id === id; })[0]; if (g) openGame(g); },
    menu: showMenu
  };
};
})();

(function () {
var Hub = MiniHub, H = Hub.h;
var S = {
  ar: { pause: 'إيقاف', hold: 'احتفاظ', next: 'الجاية', lines: 'صفوف', level: 'مستوى', over: 'خلصت اللعبة', newBest: 'رقم قياسي جديد! 🎉', hint: 'اسحب يمين/شمال للتحريك، دوسة للتدوير، اسحب لتحت بسرعة للنزول الكامل، واسحب لفوق للاحتفاظ.', kb: 'الكيبورد: الأسهم، مسافة = نزول كامل، C = احتفاظ، P = إيقاف' },
  en: { pause: 'Pause', hold: 'Hold', next: 'Next', lines: 'Lines', level: 'Level', over: 'Game over', newBest: 'New high score! 🎉', hint: 'Swipe left/right to move, tap to rotate, flick down to hard drop, swipe up to hold.', kb: 'Keyboard: arrows, Space = hard drop, C = hold, P = pause' }
};
var SH = {
  I: [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]], O: [[1, 1], [1, 1]], T: [[0, 1, 0], [1, 1, 1], [0, 0, 0]],
  S: [[0, 1, 1], [1, 1, 0], [0, 0, 0]], Z: [[1, 1, 0], [0, 1, 1], [0, 0, 0]], J: [[1, 0, 0], [1, 1, 1], [0, 0, 0]], L: [[0, 0, 1], [1, 1, 1], [0, 0, 0]]
};
var COL = { I: ['#67e8f9', '#0e90ad'], O: ['#fde047', '#c79a08'], T: ['#c4a1ff', '#7440d6'], S: ['#86efac', '#1c9a4b'], Z: ['#fda4af', '#cc3350'], J: ['#93c5fd', '#2c5fc7'], L: ['#fdba74', '#c95f12'] };
var KEYS = 'IOTSZJL';
function rot(m) { var n = m.length, r = []; for (var y = 0; y < n; y++) { r.push([]); for (var x = 0; x < n; x++) r[y].push(m[n - 1 - x][y]); } return r; }
function rotc(m) { return rot(rot(rot(m))); }

Hub.register({
  id: 'tetris', icon: '🧱', color: ['#7c3aed', '#2563eb'],
  bind: { actions: [['left', { ar: 'يسار', en: 'Move left' }], ['right', { ar: 'يمين', en: 'Move right' }], ['rotate', { ar: 'لف', en: 'Rotate' }], ['soft', { ar: 'نزول بطيء', en: 'Soft drop' }], ['hard', { ar: 'نزول كامل', en: 'Hard drop' }], ['hold', { ar: 'احتفاظ', en: 'Hold' }], ['pause', { ar: 'إيقاف', en: 'Pause' }]], defaults: { left: 'ArrowLeft', right: 'ArrowRight', rotate: 'ArrowUp', soft: 'ArrowDown', hard: ' ', hold: 'c', pause: 'p' } },
  keys: function (ctx, l) { var m = ctx.keymap(this.bind.defaults), K = Hub.kname, a = l === 'ar'; return [[K(m.left) + ' ' + K(m.right), a ? 'تحريك' : 'Move'], [K(m.rotate) + ' Z', a ? 'لف (يمين / شمال)' : 'Rotate (cw / ccw)'], [K(m.soft), a ? 'نزول بطيء' : 'Soft drop'], [K(m.hard), a ? 'نزول كامل' : 'Hard drop'], [K(m.hold) + ' Shift', a ? 'احتفاظ بالقطعة' : 'Hold piece'], [K(m.pause) + ' Esc', a ? 'إيقاف' : 'Pause'], ['🖱', a ? 'الأزرار على الشاشة بالماوس' : 'On-screen buttons work with the mouse']]; },
  name: { ar: 'تيتريس', en: 'Tetris' }, desc: { ar: 'نزّل الكتل وكمّل الصفوف', en: 'Drop blocks, clear lines' },
  stat: function (d, t) { return d.best ? '🏆 ' + d.best : ''; },
  create: function (ctx) {
    var t = function (k) { return S[ctx.lang()][k]; };
    var COLS = 10, ROWS = 20, cell = 24;
    var board, cur, hold, canHold, queue, bag, score, lines, level, over, paused, acc, lockT, lockResets, soft, flash, started;
    var statEls = {};
    function stat(k, label) { var b = H('b', null, '0'); statEls[k] = b; return H('div', { class: 'mg-stat' }, b, H('span', null, label)); }
    var hud = H('div', { class: 'mg-hud' }, stat('score', ctx.t(ctx.UI.score)), stat('best', ctx.t(ctx.UI.best)), stat('lines', t('lines')), stat('level', t('level')));
    var cv = H('canvas', { class: 'mg-cv' }), hcv = H('canvas', { class: 'mg-cv' }), ncv = H('canvas', { class: 'mg-cv' });
    var pauseB = H('button', { type: 'button', class: 'mg-cbtn', style: 'max-width:none;width:100%;height:44px;font-size:20px', 'aria-label': t('pause'), onclick: function () { doPause(); } }, '⏸');
    var side = H('div', { style: 'display:flex;flex-direction:column;gap:8px;align-items:center' },
      H('div', { class: 'mg-hint', style: 'margin:0' }, t('hold')), hcv, H('div', { class: 'mg-hint', style: 'margin:0' }, t('next')), ncv, pauseB);
    var row = H('div', { style: 'display:flex;gap:8px;direction:ltr;align-items:flex-start;justify-content:center' }, side, cv);
    var ctl = H('div', { class: 'mg-ctl', style: 'direction:ltr' });
    function repBtn(label, fn, rep) {
      var b = H('button', { type: 'button', class: 'mg-cbtn', 'aria-label': label.a }, label.t), to, iv;
      function stop() { clearTimeout(to); clearInterval(iv); b.classList.remove('down'); if (label.up) label.up(); }
      b.addEventListener('pointerdown', function (e) { e.preventDefault(); b.classList.add('down'); fn(); if (rep) { to = setTimeout(function () { iv = setInterval(fn, 55); }, 170); } });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { b.addEventListener(ev, stop); });
      return b;
    }
    ctl.appendChild(repBtn({ t: '◀', a: 'left' }, function () { mv(-1); }, true));
    ctl.appendChild(repBtn({ t: '▶', a: 'right' }, function () { mv(1); }, true));
    ctl.appendChild(repBtn({ t: '⟳', a: 'rotate' }, function () { rotate(1); }, false));
    ctl.appendChild(repBtn({ t: '▼', a: 'soft', up: function () { soft = false; } }, function () { soft = true; if (!(performance.now() - lastSoftT < 30)) { lastSoftT = performance.now(); } }, false));
    ctl.appendChild(repBtn({ t: '⤓', a: 'drop' }, function () { hardDrop(); }, false));
    ctl.appendChild(repBtn({ t: '📥', a: 'hold' }, function () { doHold(); }, false));
    var lastSoftT = 0;
    ctx.body.appendChild(hud); ctx.body.appendChild(row); ctx.body.appendChild(ctl);
    ctx.body.appendChild(H('div', { class: 'mg-hint' }, t('hint')));
    if (!ctx.standalone || true) ctx.body.appendChild(H('div', { class: 'mg-hint', style: 'margin-top:2px;opacity:.7' }, t('kb')));
    var c = null, hc = null, nc = null;

    function size() {
      var W = ctx.width() - 20;
      var cs = Math.floor(Math.min(W / (COLS + 3.9), ctx.pc ? (ctx.H() - 215) / ROWS : 30));
      if (ctx.standalone && !ctx.pc) cs = Math.min(cs, Math.floor((window.innerHeight - 330) / ROWS));
      cell = Math.max(14, cs);
      c = Hub.fit(cv, cell * COLS, cell * ROWS, ctx.lite);
      var sw = Math.round(cell * 3.4);
      hc = Hub.fit(hcv, sw, Math.round(cell * 2.4), ctx.lite);
      nc = Hub.fit(ncv, sw, Math.round(cell * 7.2), ctx.lite);
      pauseB.style.width = sw + 'px';
      draw();
    }
    function newBag() { var b = KEYS.split(''); for (var i = b.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = b[i]; b[i] = b[j]; b[j] = x; } return b; }
    function pull() { while (queue.length < 5) queue = queue.concat(newBag()); return queue.shift(); }
    function mk(k) { var m = SH[k].map(function (r) { return r.slice(); }); return { k: k, m: m, x: Math.floor((COLS - m.length) / 2), y: k === 'I' ? -1 : 0 }; }
    function hit(m, x, y) {
      for (var r = 0; r < m.length; r++) for (var q = 0; q < m.length; q++) if (m[r][q]) {
        var bx = x + q, by = y + r;
        if (bx < 0 || bx >= COLS || by >= ROWS) return true;
        if (by >= 0 && board[by][bx]) return true;
      }
      return false;
    }
    function reset() {
      board = []; for (var y = 0; y < ROWS; y++) board.push(new Array(COLS).fill(null));
      queue = []; hold = null; canHold = true; score = 0; lines = 0; level = 1; over = false; paused = false; acc = 0; lockT = 0; lockResets = 0; soft = false; flash = null; started = true;
      cur = mk(pull()); ui();
    }
    function ui() {
      statEls.score.textContent = score; statEls.best.textContent = Math.max(ctx.data.best || 0, score); statEls.lines.textContent = lines; statEls.level.textContent = level;
    }
    function spawn() {
      cur = mk(pull()); canHold = true; lockT = 0; lockResets = 0; acc = 0;
      if (hit(cur.m, cur.x, cur.y)) gameOver();
    }
    function mv(dx) {
      if (!cur || over || paused || flash) return false;
      if (!hit(cur.m, cur.x + dx, cur.y)) { cur.x += dx; ctx.snd('move'); touchLock(); draw(); return true; }
      return false;
    }
    function touchLock() { if (!hit(cur.m, cur.x, cur.y + 1) ) return; if (lockResets < 15) { lockT = 0; lockResets++; } }
    function rotate(dir) {
      if (!cur || over || paused || flash) return;
      var nm = dir > 0 ? rot(cur.m) : rotc(cur.m);
      var kicks = [[0, 0], [-1, 0], [1, 0], [0, -1], [-2, 0], [2, 0], [-1, -1], [1, -1]];
      for (var i = 0; i < kicks.length; i++) {
        if (!hit(nm, cur.x + kicks[i][0], cur.y + kicks[i][1])) { cur.m = nm; cur.x += kicks[i][0]; cur.y += kicks[i][1]; ctx.snd('rotate'); touchLock(); draw(); return; }
      }
    }
    function down() { if (!hit(cur.m, cur.x, cur.y + 1)) { cur.y++; return true; } return false; }
    function hardDrop() {
      if (!cur || over || paused || flash) return;
      var n = 0; while (down()) n++;
      score += n * 2; ctx.snd('drop'); ctx.vib(12); lockNow();
    }
    function doHold() {
      if (!cur || over || paused || flash || !canHold) return;
      var k = cur.k; if (hold) { cur = mk(hold); } else { cur = mk(pull()); }
      hold = k; canHold = false; lockT = 0; lockResets = 0; ctx.snd('rotate'); draw();
    }
    function lockNow() {
      for (var r = 0; r < cur.m.length; r++) for (var q = 0; q < cur.m.length; q++) if (cur.m[r][q]) {
        var by = cur.y + r; if (by < 0) { gameOver(); return; } board[by][cur.x + q] = cur.k;
      }
      var full = []; for (var y = 0; y < ROWS; y++) if (board[y].every(Boolean)) full.push(y);
      cur = null;
      if (full.length) {
        var pts = [0, 100, 300, 500, 800][full.length] * level; score += pts; lines += full.length;
        level = 1 + Math.floor(lines / 10); ctx.snd('clear'); ctx.vib(full.length > 2 ? [20, 30, 40] : 20);
        if (ctx.lite) { removeRows(full); spawn(); } else flash = { rows: full, t: 0 };
      } else spawn();
      ui(); draw();
    }
    function removeRows(rows) {
      rows.forEach(function (y) { board.splice(y, 1); });
      rows.forEach(function () { board.unshift(new Array(COLS).fill(null)); });
    }
    function gravity() { return Math.max(70, 900 - (level - 1) * 75); }
    function gameOver() {
      over = true; var nb = ctx.setBest('best', score); ctx.snd('lose'); ctx.vib(200); ui(); draw();
      ctx.overlay({ title: t('over'), text: ctx.t(ctx.UI.score) + ': ' + score + '\n' + (nb && score > 0 ? t('newBest') : ctx.t(ctx.UI.best) + ': ' + ctx.data.best),
        buttons: [{ label: ctx.t(ctx.UI.again), fn: function () { reset(); } }, { label: ctx.t(ctx.UI.menu), cls: 'ghost', fn: ctx.exit }] });
    }
    function doPause() {
      if (over || paused) return; paused = true; soft = false;
      ctx.overlay({ title: ctx.t(ctx.UI.paused), buttons: [{ label: ctx.t(ctx.UI.resume), fn: function () { paused = false; } }, { label: ctx.t(ctx.UI.again), cls: 'ghost', fn: function () { reset(); } }] });
    }
    function cellDraw(g, x, y, s, k, a) {
      var col = COL[k]; g.save(); g.globalAlpha = a == null ? 1 : a;
      var gr = g.createLinearGradient(x, y, x, y + s); gr.addColorStop(0, col[0]); gr.addColorStop(1, col[1]);
      g.fillStyle = gr; Hub.rrect(g, x + 1, y + 1, s - 2, s - 2, s * .2); g.fill();
      g.fillStyle = 'rgba(255,255,255,.28)'; Hub.rrect(g, x + 3, y + 3, s - 6, s * .28, s * .12); g.fill();
      g.restore();
    }
    function mini(g, w, hh, k, s) {
      g.clearRect(0, 0, w, hh);
      if (!k) return; var m = SH[k], n = m.length, minx = 9, maxx = 0, miny = 9, maxy = 0;
      for (var r = 0; r < n; r++) for (var q = 0; q < n; q++) if (m[r][q]) { minx = Math.min(minx, q); maxx = Math.max(maxx, q); miny = Math.min(miny, r); maxy = Math.max(maxy, r); }
      var ox = (w - (maxx - minx + 1) * s) / 2, oy = (hh - (maxy - miny + 1) * s) / 2;
      for (r = 0; r < n; r++) for (q = 0; q < n; q++) if (m[r][q]) cellDraw(g, ox + (q - minx) * s, oy + (r - miny) * s, s, k);
    }
    function draw() {
      if (!c) return;
      var W = cell * COLS, Hh = cell * ROWS;
      c.clearRect(0, 0, W, Hh);
      var bg = c.createLinearGradient(0, 0, 0, Hh); bg.addColorStop(0, '#10172c'); bg.addColorStop(1, '#0a0f1e');
      c.fillStyle = bg; Hub.rrect(c, 0, 0, W, Hh, 10); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.05)'; c.lineWidth = 1; c.beginPath();
      for (var x = 1; x < COLS; x++) { c.moveTo(x * cell, 0); c.lineTo(x * cell, Hh); }
      for (var y = 1; y < ROWS; y++) { c.moveTo(0, y * cell); c.lineTo(W, y * cell); }
      c.stroke();
      if (!board) return;
      for (y = 0; y < ROWS; y++) for (x = 0; x < COLS; x++) if (board[y][x]) cellDraw(c, x * cell, y * cell, cell, board[y][x]);
      if (cur && !over) {
        var gy = cur.y; while (!hit(cur.m, cur.x, gy + 1)) gy++;
        for (var r = 0; r < cur.m.length; r++) for (var q = 0; q < cur.m.length; q++) if (cur.m[r][q]) {
          if (gy + r >= 0) cellDraw(c, (cur.x + q) * cell, (gy + r) * cell, cell, cur.k, .22);
        }
        for (r = 0; r < cur.m.length; r++) for (q = 0; q < cur.m.length; q++) if (cur.m[r][q] && cur.y + r >= 0) cellDraw(c, (cur.x + q) * cell, (cur.y + r) * cell, cell, cur.k);
      }
      if (flash) {
        var a = 1 - flash.t / 200; c.fillStyle = 'rgba(255,255,255,' + (0.35 + 0.6 * Math.abs(Math.sin(flash.t / 30)) * a) + ')';
        flash.rows.forEach(function (ry) { c.fillRect(0, ry * cell, W, cell); });
      }
      mini(hc, hcv.clientWidth, hcv.clientHeight, hold, cell * .62);
      mini(nc, ncv.clientWidth, ncv.clientHeight, null, 1);
      for (var i = 0; i < 3; i++) {
        var k = queue[i]; if (!k) continue; var m = SH[k], n = m.length, s = cell * .62, minx = 9, maxx = 0, miny = 9, maxy = 0;
        for (r = 0; r < n; r++) for (q = 0; q < n; q++) if (m[r][q]) { minx = Math.min(minx, q); maxx = Math.max(maxx, q); miny = Math.min(miny, r); maxy = Math.max(maxy, r); }
        var ox = (ncv.clientWidth - (maxx - minx + 1) * s) / 2, oy = i * cell * 2.4 + (cell * 2.4 - (maxy - miny + 1) * s) / 2;
        for (r = 0; r < n; r++) for (q = 0; q < n; q++) if (m[r][q]) cellDraw(nc, ox + (q - minx) * s, oy + (r - miny) * s, s, k);
      }
    }
    // game loop
    var last = performance.now();
    ctx.raf(function (ts) {
      var dt = Math.min(60, ts - last); last = ts;
      if (!started || over || paused) return;
      if (flash) { flash.t += dt; if (flash.t >= 200) { removeRows(flash.rows); flash = null; spawn(); } draw(); return; }
      if (!cur) return;
      acc += dt;
      var gi = soft ? Math.min(gravity(), 45) : gravity();
      var moved = false;
      while (acc >= gi) {
        acc -= gi;
        if (down()) { moved = true; if (soft) { score++; ui(); } } else { acc = 0; break; }
      }
      if (hit(cur.m, cur.x, cur.y + 1)) { lockT += dt; if (lockT >= (soft ? 150 : 500)) { lockNow(); return; } } else lockT = 0;
      if (moved) draw();
      else if (lockT === 0 || true) draw();
    });
    // gestures on board
    var g = null;
    ctx.on(cv, 'pointerdown', function (e) { e.preventDefault(); cv.setPointerCapture && cv.setPointerCapture(e.pointerId); g = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now(), moved: false, ax: 0, soft: false }; });
    ctx.on(cv, 'pointermove', function (e) {
      if (!g) return; e.preventDefault();
      var dx = e.clientX - g.x, dy = e.clientY - g.y;
      if (Math.abs(e.clientX - g.sx) > 8 || Math.abs(e.clientY - g.sy) > 8) g.moved = true;
      if (Math.abs(dx) >= cell * .85) { var n = Math.trunc(dx / (cell * .85)); for (var i = 0; i < Math.abs(n); i++) mv(n > 0 ? 1 : -1); g.x += n * cell * .85; }
      if (dy >= cell * 1.1 && Math.abs(dy) > Math.abs(dx) * .6) { if (!over && !paused && cur && !flash && down()) { score++; ui(); lockT = 0; draw(); } g.y += cell * 1.1; g.soft = true; }
    });
    function end(e) {
      if (!g) return; var dt = performance.now() - g.t, dy = e.clientY - g.sy, dx = e.clientX - g.sx;
      if (!g.moved && dt < 300) rotate(1);
      else if (dy > cell * 2.5 && dy / Math.max(1, dt) > 0.7 && Math.abs(dx) < dy) hardDrop();
      else if (dy < -cell * 3 && Math.abs(dx) < Math.abs(dy) * .7) doHold();
      g = null;
    }
    ctx.on(cv, 'pointerup', end); ctx.on(cv, 'pointercancel', function () { g = null; });
    var KM = ctx.keymap(Hub.games.filter(function (x) { return x.id === 'tetris'; })[0].bind.defaults);
    ctx.on(window, 'keydown', function (e) {
      KM = ctx.keymap(Hub.games.filter(function (x) { return x.id === 'tetris'; })[0].bind.defaults);
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      var is = function (a) { return ctx.keyIs(e, KM[a]); }, k = e.key;
      if (is('left') || is('right') || is('soft') || is('rotate') || is('hard') || k === 'ArrowUp' || k === ' ') e.preventDefault();
      if (is('left')) mv(-1); else if (is('right')) mv(1); else if (is('rotate') || k === 'x' || k === 'X') rotate(1);
      else if (k === 'z' || k === 'Z') rotate(-1); else if (is('soft')) soft = true; else if (is('hard')) hardDrop();
      else if (is('hold') || k === 'Shift') doHold(); else if (is('pause') || k === 'Escape') doPause();
    });
    ctx.on(window, 'keyup', function (e) { if (ctx.keyIs(e, KM.soft)) soft = false; });
    reset(); size();
    return { resize: size, pause: doPause, destroy: function () {} };
  }
});
})();

(function () {
var Hub = MiniHub, H = Hub.h;
var S = {
  ar: { yourTurn: 'دورك 🔴', botThink: 'الكمبيوتر بيفكر…', youWin: 'كسبت! 🎉', botWin: 'الكمبيوتر كسب', draw: 'تعادل', red: 'دور الأحمر 🔴', yel: 'دور الأصفر 🟡', redW: 'الأحمر كسب! 🔴', yelW: 'الأصفر كسب! 🟡', undo: 'تراجع', setup: 'الإعدادات', you: 'أنت', cpu: 'الكمبيوتر', dr: 'تعادل', p1: 'الأحمر', p2: 'الأصفر', hint: 'دوس على العمود اللي عايز تنزّل فيه القرص. وصّل ٤ في صف.' },
  en: { yourTurn: 'Your turn 🔴', botThink: 'Computer is thinking…', youWin: 'You win! 🎉', botWin: 'Computer wins', draw: 'Draw', red: "Red's turn 🔴", yel: "Yellow's turn 🟡", redW: 'Red wins! 🔴', yelW: 'Yellow wins! 🟡', undo: 'Undo', setup: 'Setup', you: 'You', cpu: 'Computer', dr: 'Draws', p1: 'Red', p2: 'Yellow', hint: 'Tap a column to drop your disc. Connect 4 in a row.' }
};
var R = 6, C = 7;
function lines() {
  var L = [], r, c, k;
  for (r = 0; r < R; r++) for (c = 0; c < C; c++) {
    [[0, 1], [1, 0], [1, 1], [1, -1]].forEach(function (d) {
      var cells = [];
      for (k = 0; k < 4; k++) { var rr = r + d[0] * k, cc = c + d[1] * k; if (rr < 0 || rr >= R || cc < 0 || cc >= C) return; cells.push(rr * C + cc); }
      L.push(cells);
    });
  }
  return L;
}
var LINES = lines();
function winner(g) { for (var i = 0; i < LINES.length; i++) { var l = LINES[i], v = g[l[0]]; if (v && v === g[l[1]] && v === g[l[2]] && v === g[l[3]]) return { p: v, cells: l }; } return null; }
function dropRow(g, c) { for (var r = R - 1; r >= 0; r--) if (!g[r * C + c]) return r; return -1; }
var ORDER = [3, 2, 4, 1, 5, 0, 6];
function score(g, me) {
  var s = 0, op = 3 - me;
  for (var i = 0; i < LINES.length; i++) {
    var l = LINES[i], m = 0, o = 0;
    for (var k = 0; k < 4; k++) { var v = g[l[k]]; if (v === me) m++; else if (v === op) o++; }
    if (m && o) continue;
    if (m === 3) s += 50; else if (m === 2) s += 10; else if (m === 1) s += 1;
    if (o === 3) s -= 60; else if (o === 2) s -= 11;
  }
  for (var r = 0; r < R; r++) { var v2 = g[r * C + 3]; if (v2 === me) s += 6; else if (v2 === op) s -= 6; }
  return s;
}
function search(g, depth, a, b, turn, me, nodes) {
  var w = winner(g);
  if (w) return (w.p === me ? 1 : -1) * (100000 + depth);
  var any = false, best, c, r;
  if (depth === 0) return score(g, me);
  best = turn === me ? -Infinity : Infinity;
  for (var i = 0; i < 7; i++) {
    c = ORDER[i]; r = dropRow(g, c); if (r < 0) continue; any = true;
    g[r * C + c] = turn;
    var v = search(g, depth - 1, a, b, 3 - turn, me, nodes);
    g[r * C + c] = 0;
    if (turn === me) { if (v > best) best = v; if (best > a) a = best; } else { if (v < best) best = v; if (best < b) b = best; }
    if (a >= b) break;
  }
  return any ? best : 0;
}
function botMove(g, me, diff) {
  var legal = []; for (var c = 0; c < C; c++) if (dropRow(g, c) >= 0) legal.push(c);
  if (diff === 'easy' && Math.random() < .45) return legal[Math.floor(Math.random() * legal.length)];
  var depth = diff === 'easy' ? 2 : diff === 'medium' ? 4 : 7;
  var best = -Infinity, bc = [];
  for (var i = 0; i < 7; i++) {
    var cc = ORDER[i], r = dropRow(g, cc); if (r < 0) continue;
    g[r * C + cc] = me;
    var v = winner(g) ? 1e6 : search(g, depth - 1, -Infinity, Infinity, 3 - me, me);
    g[r * C + cc] = 0;
    if (v > best) { best = v; bc = [cc]; } else if (v === best) bc.push(cc);
  }
  return bc[Math.floor(Math.random() * bc.length)];
}

Hub.register({
  id: 'connect4', icon: '🔴', color: ['#2563eb', '#db2777'],
  keys: function (ctx, l) { var a = l === 'ar'; return [['1 - 7', a ? 'نزّل في العمود' : 'Drop in column'], ['← →', a ? 'حرّك المؤشر' : 'Move cursor'], ['Enter Space', a ? 'نزّل القرص' : 'Drop disc'], ['Z', a ? 'تراجع' : 'Undo'], ['R', a ? 'لعبة جديدة' : 'New game'], ['🖱', a ? 'دوس على العمود' : 'Click a column']]; },
  name: { ar: 'أربعة في صف', en: 'Connect 4' }, desc: { ar: 'ضد الكمبيوتر أو صاحبك', en: 'Vs computer or a friend' },
  stat: function (d, t) { return d.w ? '🏆 ' + d.w + ' ' + t({ ar: 'فوز', en: 'wins' }) : ''; },
  create: function (ctx) {
    var t = function (k) { return S[ctx.lang()][k]; };
    var cfg = ctx.data.cfg || { mode: 'bot', diff: 'medium', first: 'me' };
    var rec = ctx.data.rec = ctx.data.rec || { w: 0, l: 0, d: 0 };
    var g, turn, over, win, anim, hover = -1, moves, busy, round = 0, two = { a: 0, b: 0, d: 0 }, cs = 50, cv, c2d;
    var status = H('div', { class: 'mg-panel-t', style: 'font-size:19px;min-height:30px' });
    var score_ = H('div', { class: 'mg-hint', style: 'margin:0 0 6px' });
    cv = H('canvas', { class: 'mg-cv' });
    var ctl = H('div', { class: 'mg-row' },
      H('button', { type: 'button', class: 'mg-btn ghost sm', onclick: function () { undo(); } }, '↩ ' + t('undo')),
      H('button', { type: 'button', class: 'mg-btn ghost sm', onclick: function () { newRound(true); } }, '🔄 ' + ctx.t(ctx.UI.newGame)),
      H('button', { type: 'button', class: 'mg-btn ghost sm', onclick: function () { setup(); } }, '⚙ ' + t('setup')));
    ctx.body.appendChild(status); ctx.body.appendChild(score_); ctx.body.appendChild(cv); ctx.body.appendChild(ctl); ctx.body.appendChild(H('div', { class: 'mg-hint' }, t('hint')));
    function size() {
      cs = Math.floor(Math.min((ctx.width() - 20) / C, ctx.pc ? Math.min((ctx.H() - 200) / (R + 1), 120) : 62));
      c2d = Hub.fit(cv, cs * C, cs * (R + 1), ctx.lite);
    }
    function isBotTurn() { return cfg.mode === 'bot' && turn === 2; }
    function setup() {
      ctx.overlay({ title: ctx.t(ctx.UI.newGame), node: Hub.modePicker(ctx, cfg, function (s) { cfg = s; ctx.data.cfg = s; ctx.save(); ctx.closeOverlay(); round = 0; newRound(true); }) });
    }
    function newRound(fresh) {
      g = new Int8Array(R * C); over = false; win = null; anim = null; moves = []; busy = false;
      if (cfg.mode === 'bot') { turn = cfg.first === 'me' ? 1 : cfg.first === 'bot' ? 2 : (round % 2 === 0 ? 1 : 2); }
      else turn = round % 2 === 0 ? 1 : 2;
      round++; upd(); maybeBot();
    }
    function upd() {
      var s;
      if (over) { s = win ? (cfg.mode === 'bot' ? (win.p === 1 ? t('youWin') : t('botWin')) : (win.p === 1 ? t('redW') : t('yelW'))) : t('draw'); }
      else if (cfg.mode === 'bot') s = turn === 1 ? t('yourTurn') : t('botThink');
      else s = turn === 1 ? t('red') : t('yel');
      status.textContent = s;
      score_.textContent = cfg.mode === 'bot' ? t('you') + ' ' + rec.w + '  •  ' + t('dr') + ' ' + rec.d + '  •  ' + t('cpu') + ' ' + rec.l : t('p1') + ' ' + two.a + '  •  ' + t('dr') + ' ' + two.d + '  •  ' + t('p2') + ' ' + two.b;
    }
    function maybeBot() {
      if (over || !isBotTurn()) return;
      busy = true;
      setTimeout(function () {
        if (over || !isBotTurn() || ctx._dead) return;
        var col = botMove(Int8Array.from(g), 2, cfg.diff); busy = false; place(col, true);
      }, 450);
    }
    function place(col, byBot) {
      if (over || anim) return false;
      if (!byBot && (busy || isBotTurn())) return false;
      var r = dropRow(g, col); if (r < 0) { ctx.snd('error'); return false; }
      anim = { c: col, r: r, y: 0, v: 0, p: turn }; moves.push([r, col]); ctx.snd('move'); return true;
    }
    function landed() {
      var a = anim; anim = null; g[a.r * C + a.c] = a.p; ctx.snd('drop');
      var w = winner(g);
      if (w) { over = true; win = w; finish(w.p); }
      else if (!g.some(function (v) { return !v; })) { over = true; finish(0); }
      else { turn = 3 - turn; }
      upd(); maybeBot();
    }
    function finish(p) {
      if (cfg.mode === 'bot') { if (p === 1) rec.w++; else if (p === 2) rec.l++; else rec.d++; ctx.save(); }
      else { if (p === 1) two.a++; else if (p === 2) two.b++; else two.d++; }
      ctx.snd(p === 2 && cfg.mode === 'bot' ? 'lose' : p ? 'win' : 'click'); ctx.vib(p ? [30, 40, 60] : 20);
      ctx.after(function () {
        ctx.overlay({ title: status.textContent, node: H('div', { style: 'display:contents' }), buttons: [{ label: ctx.t(ctx.UI.again), fn: function () { newRound(); } }, { label: ctx.t(ctx.UI.menu), cls: 'ghost', fn: ctx.exit }] });
      }, 1100);
    }
    function undo() {
      if (anim || over || !moves.length) return;
      var n = cfg.mode === 'bot' ? (isBotTurn() ? 0 : 2) : 1; if (cfg.mode === 'bot' && moves.length < 2 && turn === 1 && cfg.first === 'bot') n = moves.length ? 1 : 0;
      if (cfg.mode === 'bot' && busy) return;
      while (n-- > 0 && moves.length) { var m = moves.pop(); g[m[0] * C + m[1]] = 0; turn = 3 - turn; }
      if (cfg.mode === 'bot' && turn === 2 && cfg.first === 'bot' && !moves.length) { /* bot moves again */ }
      upd(); maybeBot(); ctx.snd('click');
    }
    function colAt(e) { var rc = cv.getBoundingClientRect(); return Math.max(0, Math.min(C - 1, Math.floor((e.clientX - rc.left) / (rc.width / C)))); }
    ctx.on(cv, 'pointermove', function (e) { hover = colAt(e); });
    ctx.on(cv, 'pointerleave', function () { hover = -1; });
    ctx.on(cv, 'pointerdown', function (e) { e.preventDefault(); hover = colAt(e); place(hover, false); });
    ctx.on(window, 'keydown', function (e) {
      var k = e.key; if (e.ctrlKey || e.metaKey || e.altKey || ctx._ov) return;
      if (k >= '1' && k <= '7') { hover = +k - 1; place(hover, false); }
      else if (k === 'ArrowLeft') { hover = hover < 0 ? 3 : Math.max(0, hover - 1); e.preventDefault(); }
      else if (k === 'ArrowRight') { hover = hover < 0 ? 3 : Math.min(C - 1, hover + 1); e.preventDefault(); }
      else if (k === 'Enter' || k === ' ' || k === 'ArrowDown') { if (hover >= 0) place(hover, false); e.preventDefault(); }
      else if (k === 'z' || k === 'Z') undo(); else if (k === 'r' || k === 'R') newRound(true);
    });
    function disc(x, y, p, a) {
      var rr = cs * .4; c2d.save(); c2d.globalAlpha = a == null ? 1 : a;
      var col = p === 1 ? ['#ff8a8a', '#dc2626'] : ['#fde68a', '#eab308'];
      var gr = c2d.createRadialGradient(x - rr * .3, y - rr * .3, rr * .1, x, y, rr); gr.addColorStop(0, col[0]); gr.addColorStop(1, col[1]);
      c2d.fillStyle = gr; c2d.beginPath(); c2d.arc(x, y, rr, 0, 7); c2d.fill();
      c2d.strokeStyle = 'rgba(0,0,0,.25)'; c2d.lineWidth = 2; c2d.beginPath(); c2d.arc(x, y, rr * .68, 0, 7); c2d.stroke(); c2d.restore();
    }
    var tms = 0;
    ctx.raf(function (ts) {
      var dt = Math.min(40, ts - tms) / 16.7; tms = ts;
      if (anim) { anim.v += .9 * dt * cs / 50; anim.y += anim.v * dt; var ty = (anim.r + 1) * cs + cs / 2; if (anim.y >= ty - cs / 2 - cs / 2 + cs / 2) { /* handled below */ } }
      if (anim) { var target = (anim.r + 1) * cs + cs / 2, cy = cs / 2 + anim.y; if (cy >= target) { anim.y = target - cs / 2; draw(); landed(); return; } }
      draw(ts);
    });
    function draw(ts) {
      if (!c2d) return; var W = cs * C, Hh = cs * (R + 1);
      c2d.clearRect(0, 0, W, Hh);
      // discs behind the board
      for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) { var v = g && g[r * C + c]; if (v) disc(c * cs + cs / 2, (r + 1) * cs + cs / 2, v); }
      if (anim) disc(anim.c * cs + cs / 2, cs / 2 + anim.y, anim.p);
      else if (!over && hover >= 0 && !isBotTurn()) disc(hover * cs + cs / 2, cs / 2, turn, .55);
      // board
      c2d.save(); c2d.beginPath(); Hub.rrect(c2d, 0, cs, W, cs * R, 14);
      for (r = 0; r < R; r++) for (c = 0; c < C; c++) { c2d.moveTo(c * cs + cs / 2 + cs * .4, (r + 1) * cs + cs / 2); c2d.arc(c * cs + cs / 2, (r + 1) * cs + cs / 2, cs * .4, 0, Math.PI * 2, true); }
      var bg = c2d.createLinearGradient(0, cs, 0, Hh); bg.addColorStop(0, '#2f6bff'); bg.addColorStop(1, '#1a3fb3');
      c2d.fillStyle = bg; c2d.fill('evenodd'); c2d.restore();
      c2d.strokeStyle = 'rgba(255,255,255,.2)'; c2d.lineWidth = 2; Hub.rrect(c2d, 1, cs + 1, W - 2, cs * R - 2, 14); c2d.stroke();
      if (win) {
        var pulse = .5 + .5 * Math.sin((ts || 0) / 160);
        win.cells.forEach(function (i) {
          var x = (i % C) * cs + cs / 2, y = (Math.floor(i / C) + 1) * cs + cs / 2;
          c2d.strokeStyle = 'rgba(255,255,255,' + (.6 + .4 * pulse) + ')'; c2d.lineWidth = 4; c2d.beginPath(); c2d.arc(x, y, cs * .42, 0, 7); c2d.stroke();
        });
      }
    }
    size(); newRound(); if (!ctx.data.cfg) setup();
    return { resize: size, destroy: function () { ctx._dead = true; } };
  }
});

/* ---------------- Tic Tac Toe ---------------- */
var T = {
  ar: { you: 'دورك ✕', botThink: 'الكمبيوتر بيفكر…', xT: 'دور ✕', oT: 'دور ○', youWin: 'كسبت! 🎉', botWin: 'الكمبيوتر كسب', draw: 'تعادل', xW: '✕ كسب! 🎉', oW: '○ كسب! 🎉', hint: 'وصّل ٣ علامات في صف.', setup: 'الإعدادات', dr: 'تعادل', you_: 'أنت', cpu: 'الكمبيوتر' },
  en: { you: 'Your turn ✕', botThink: 'Computer is thinking…', xT: "✕'s turn", oT: "○'s turn", youWin: 'You win! 🎉', botWin: 'Computer wins', draw: 'Draw', xW: '✕ wins! 🎉', oW: '○ wins! 🎉', hint: 'Get 3 in a row.', setup: 'Setup', dr: 'Draws', you_: 'You', cpu: 'Computer' }
};
var TL = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
function tw(b) { for (var i = 0; i < 8; i++) { var l = TL[i]; if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[0]] === b[l[2]]) return { p: b[l[0]], l: l }; } return null; }
function mm(b, p, me) {
  var w = tw(b); if (w) return w.p === me ? 10 : -10;
  var best = p === me ? -99 : 99, any = false;
  for (var i = 0; i < 9; i++) if (!b[i]) { any = true; b[i] = p; var v = mm(b, 3 - p, me); b[i] = 0; if (p === me ? v > best : v < best) best = v; }
  if (!any) return 0;
  return best > 0 ? best - 1 : best < 0 ? best + 1 : 0;
}
function tbot(b, me, diff) {
  var empty = []; for (var i = 0; i < 9; i++) if (!b[i]) empty.push(i);
  if (diff === 'easy' && Math.random() < .6) return empty[Math.floor(Math.random() * empty.length)];
  if (diff === 'medium' && Math.random() < .25) return empty[Math.floor(Math.random() * empty.length)];
  var best = -99, bs = [];
  empty.forEach(function (i) { b[i] = me; var v = mm(b, 3 - me, me); b[i] = 0; if (v > best) { best = v; bs = [i]; } else if (v === best) bs.push(i); });
  return bs[Math.floor(Math.random() * bs.length)];
}
var XS = '<svg viewBox="0 0 100 100"><path class="mg-x" d="M24 24L76 76M76 24L24 76"/></svg>';
var OS = '<svg viewBox="0 0 100 100"><circle class="mg-o" cx="50" cy="50" r="27"/></svg>';
Hub.register({
  id: 'tictactoe', icon: '❌', color: ['#0891b2', '#7c3aed'],
  keys: function (ctx, l) { var a = l === 'ar'; return [['1 - 9', a ? 'اختار خانة (زي الأرقام على الكيبورد)' : 'Pick a cell (numpad layout)'], ['R', a ? 'لعبة جديدة' : 'New game'], ['🖱', a ? 'دوس على الخانة' : 'Click a cell']]; },
  name: { ar: 'إكس أو', en: 'Tic Tac Toe' }, desc: { ar: 'كلاسيك مع بوت ذكي', en: 'Classic with a smart bot' },
  stat: function (d, t) { return d.rec && d.rec.w ? '🏆 ' + d.rec.w + ' ' + t({ ar: 'فوز', en: 'wins' }) : ''; },
  create: function (ctx) {
    var t = function (k) { return T[ctx.lang()][k]; };
    var cfg = ctx.data.cfg || { mode: 'bot', diff: 'medium', first: 'me' };
    var rec = ctx.data.rec = ctx.data.rec || { w: 0, l: 0, d: 0 };
    var two = { a: 0, b: 0, d: 0 }, b, turn, over, round = 0, busy;
    var status = H('div', { class: 'mg-panel-t', style: 'font-size:19px;min-height:30px' });
    var score_ = H('div', { class: 'mg-hint', style: 'margin:0 0 10px' });
    var wrap = H('div', { class: 'mg-ttt', style: 'direction:ltr' });
    var cells = []; for (var i = 0; i < 9; i++) (function (i) { var cb = H('button', { type: 'button', class: 'mg-ttt-c', 'aria-label': 'cell ' + (i + 1), onclick: function () { tap(i); } }); cells.push(cb); wrap.appendChild(cb); })(i);
    var line = H('div', { class: 'mg-ttt-line' }); wrap.appendChild(line);
    var ctl = H('div', { class: 'mg-row', style: 'margin-top:14px' },
      H('button', { type: 'button', class: 'mg-btn ghost sm', onclick: function () { newRound(); } }, '🔄 ' + ctx.t(ctx.UI.newGame)),
      H('button', { type: 'button', class: 'mg-btn ghost sm', onclick: function () { setup(); } }, '⚙ ' + t('setup')));
    ctx.body.appendChild(status); ctx.body.appendChild(score_); ctx.body.appendChild(wrap); ctx.body.appendChild(ctl); ctx.body.appendChild(H('div', { class: 'mg-hint' }, t('hint')));
    function size() { var s = Math.floor(Math.min(ctx.width() - 24, ctx.pc ? Math.min(ctx.H() - 200, 640) : 360)); wrap.style.width = s + 'px'; wrap.style.height = s + 'px'; }
    function setup() { ctx.overlay({ title: ctx.t(ctx.UI.newGame), node: Hub.modePicker(ctx, cfg, function (s) { cfg = s; ctx.data.cfg = s; ctx.save(); ctx.closeOverlay(); round = 0; newRound(); }) }); }
    function botTurn() { return cfg.mode === 'bot' && turn === 2; }
    function newRound() {
      b = new Array(9).fill(0); over = false; busy = false; line.style.opacity = 0;
      cells.forEach(function (c) { c.innerHTML = ''; c.className = 'mg-ttt-c'; });
      if (cfg.mode === 'bot') turn = cfg.first === 'me' ? 1 : cfg.first === 'bot' ? 2 : (round % 2 === 0 ? 1 : 2); else turn = round % 2 === 0 ? 1 : 2;
      round++; upd(); maybeBot();
    }
    function upd(w) {
      var s;
      if (over) s = w ? (cfg.mode === 'bot' ? (w.p === 1 ? t('youWin') : t('botWin')) : (w.p === 1 ? t('xW') : t('oW'))) : t('draw');
      else if (cfg.mode === 'bot') s = turn === 1 ? t('you') : t('botThink'); else s = turn === 1 ? t('xT') : t('oT');
      status.textContent = s;
      score_.textContent = cfg.mode === 'bot' ? t('you_') + ' ' + rec.w + '  •  ' + t('dr') + ' ' + rec.d + '  •  ' + t('cpu') + ' ' + rec.l : '✕ ' + two.a + '  •  ' + t('dr') + ' ' + two.d + '  •  ○ ' + two.b;
    }
    function maybeBot() { if (over || !botTurn()) return; busy = true; ctx.after(function () { busy = false; if (!over && botTurn()) put(tbot(b.slice(), 2, cfg.diff)); }, 420); }
    function tap(i) { if (over || b[i] || busy || botTurn()) return; put(i); }
    function put(i) {
      b[i] = turn; cells[i].innerHTML = turn === 1 ? XS : OS; cells[i].classList.add('f', turn === 1 ? 'x' : 'o'); ctx.snd('pop'); ctx.vib(8);
      var w = tw(b);
      if (w) { over = true; showWin(w); upd(w); end(w.p); }
      else if (b.every(Boolean)) { over = true; upd(); end(0); }
      else { turn = 3 - turn; upd(); maybeBot(); }
    }
    function showWin(w) {
      w.l.forEach(function (i) { cells[i].classList.add('win'); });
      var a = w.l[0], z = w.l[2], s = wrap.clientWidth / 3;
      var ax = (a % 3) * s + s / 2, ay = Math.floor(a / 3) * s + s / 2, zx = (z % 3) * s + s / 2, zy = Math.floor(z / 3) * s + s / 2;
      var len = Math.hypot(zx - ax, zy - ay) + s * .5, ang = Math.atan2(zy - ay, zx - ax) * 180 / Math.PI, mx = (ax + zx) / 2, my = (ay + zy) / 2;
      line.style.cssText = 'width:' + len + 'px;left:' + (mx - len / 2) + 'px;top:' + (my - 3) + 'px;transform:rotate(' + ang + 'deg);opacity:1';
    }
    function end(p) {
      if (cfg.mode === 'bot') { if (p === 1) rec.w++; else if (p === 2) rec.l++; else rec.d++; ctx.save(); } else { if (p === 1) two.a++; else if (p === 2) two.b++; else two.d++; }
      ctx.snd(p === 2 && cfg.mode === 'bot' ? 'lose' : p ? 'win' : 'click');
      ctx.after(function () { ctx.overlay({ title: status.textContent, buttons: [{ label: ctx.t(ctx.UI.again), fn: newRound }, { label: ctx.t(ctx.UI.menu), cls: 'ghost', fn: ctx.exit }] }); }, 1000);
    }
    size(); newRound(); if (!ctx.data.cfg) setup();
    ctx.on(window, 'keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey || ctx._ov) return;
      var map = { 7: 0, 8: 1, 9: 2, 4: 3, 5: 4, 6: 5, 1: 6, 2: 7, 3: 8 };
      if (map[e.key] != null) tap(map[e.key]); else if (e.key === 'r' || e.key === 'R') newRound();
    });
    return { resize: size };
  }
});
})();

(function () {
var Hub = MiniHub, H = Hub.h;
var S = {
  ar: { over: 'مفيش مكان تاني!', newBest: 'رقم قياسي جديد! 🎉', combo: 'كومبو', hint: 'اسحب القطعة وسيبها على اللوحة. كمّل صف أو عمود كامل عشان يتمسح.', combos: 'متتالي' },
  en: { over: 'No more moves!', newBest: 'New high score! 🎉', combo: 'Combo', hint: 'Drag a piece onto the board. Fill a full row or column to clear it.', combos: 'streak' }
};
var BASE = [
  ['1'], ['11'], ['111'], ['1111'], ['11111'], ['11,11'], ['111,111,111'], ['111,111'],
  ['10,11'], ['111,100,100'], ['11,10,10'], ['111,010'], ['011,110'], ['110,011'], ['111,001'], ['10,10,11'], ['1']
];
var PIECES = [];
(function () {
  function parse(s) { return s.split(',').map(function (r) { return r.split('').map(Number); }); }
  function rot(m) { var h = m.length, w = m[0].length, r = []; for (var x = 0; x < w; x++) { r.push([]); for (var y = h - 1; y >= 0; y--) r[x].push(m[y][x]); } return r; }
  var seen = {};
  BASE.forEach(function (b, bi) {
    var m = parse(b[0]);
    for (var k = 0; k < 4; k++) {
      var key = JSON.stringify(m);
      if (!seen[key]) { seen[key] = 1; var n = 0; m.forEach(function (r) { r.forEach(function (v) { n += v; }); }); PIECES.push({ m: m, n: n, w: bi === 0 ? 1 : 1 }); }
      m = rot(m);
    }
  });
  PIECES.forEach(function (p, i) { p.i = i; p.col = i % 7; p.w = p.n === 1 ? .35 : p.n >= 8 ? .6 : 1; });
})();
var COLS = [['#fca5a5', '#dc2626'], ['#fdba74', '#ea580c'], ['#fde047', '#ca8a04'], ['#86efac', '#16a34a'], ['#67e8f9', '#0891b2'], ['#93c5fd', '#2563eb'], ['#d8b4fe', '#9333ea']];
var N = 8;

Hub.register({
  id: 'blast', icon: '💥', color: ['#f59e0b', '#e11d48'],
  keys: function (ctx, l) { var a = l === 'ar'; return [['1 2 3', a ? 'اختار القطعة' : 'Pick a piece'], ['← ↑ → ↓', a ? 'حرّك القطعة على اللوحة' : 'Move it on the board'], ['Enter Space', a ? 'حط القطعة' : 'Place it'], ['R', a ? 'لعبة جديدة' : 'New game'], ['🖱', a ? 'اسحب القطعة واتركها' : 'Drag a piece and drop it']]; },
  name: { ar: 'بلوك بلاست', en: 'Block Blast' }, desc: { ar: 'اسحب القطع وامسح الصفوف', en: 'Drag pieces, clear lines' },
  stat: function (d) { return d.best ? '🏆 ' + d.best : ''; },
  create: function (ctx) {
    var t = function (k) { return S[ctx.lang()][k]; };
    var bd, pcs, score, combo, over, bs = 40, anim = [], floats = [], drag = null, prev = null;
    var scoreEl = H('b', null, '0'), bestEl = H('b', null, '0'), comboEl = H('b', null, '0');
    var hud = H('div', { class: 'mg-hud' }, H('div', { class: 'mg-stat' }, scoreEl, H('span', null, ctx.t(ctx.UI.score))), H('div', { class: 'mg-stat' }, bestEl, H('span', null, ctx.t(ctx.UI.best))), H('div', { class: 'mg-stat' }, comboEl, H('span', null, t('combos'))));
    var cv = H('canvas', { class: 'mg-cv' });
    var tray = H('div', { class: 'mg-tray' });
    var slots = [0, 1, 2].map(function (i) { var cv2 = H('canvas', { class: 'mg-slot' }); var wrap = H('div', { class: 'mg-slot-w', 'data-slot': i }, cv2); tray.appendChild(wrap); return { wrap: wrap, cv: cv2 }; });
    var ctl = H('div', { class: 'mg-row' }, H('button', { type: 'button', class: 'mg-btn ghost sm', onclick: function () { reset(); } }, '🔄 ' + ctx.t(ctx.UI.newGame)));
    ctx.body.appendChild(hud); ctx.body.appendChild(cv); ctx.body.appendChild(tray); ctx.body.appendChild(ctl); ctx.body.appendChild(H('div', { class: 'mg-hint' }, t('hint')));
    var c = null, kb = null;
    function size() {
      var W = Math.min(ctx.width() - 20, ctx.pc ? Math.min((ctx.H() - 200) / 1.45, 640) : 400);
      if (ctx.standalone && !ctx.pc) W = Math.min(W, window.innerHeight - 330);
      bs = Math.floor(W / N); W = bs * N; c = Hub.fit(cv, W, W, ctx.lite);
      var ts = Math.floor(bs * .52);
      tray.style.width = W + 'px'; tray.style.height = (ts * 5 + 16) + 'px';
      slots.forEach(function (s) { s.ts = ts; s.cx = Hub.fit(s.cv, Math.floor(W / 3) - 8, ts * 5 + 8, ctx.lite); });
      drawSlots(); draw();
    }
    function randPiece() { var tot = 0; PIECES.forEach(function (p) { tot += p.w; }); var r = Math.random() * tot; for (var i = 0; i < PIECES.length; i++) { r -= PIECES[i].w; if (r <= 0) return PIECES[i]; } return PIECES[0]; }
    function fits(p, board) { for (var y = 0; y <= N - p.m.length; y++) for (var x = 0; x <= N - p.m[0].length; x++) if (canPlace(p, x, y, board)) return true; return false; }
    function canPlace(p, gx, gy, board) {
      if (gx < 0 || gy < 0 || gx + p.m[0].length > N || gy + p.m.length > N) return false;
      for (var y = 0; y < p.m.length; y++) for (var x = 0; x < p.m[0].length; x++) if (p.m[y][x] && board[(gy + y) * N + gx + x] > 0) return false;
      return true;
    }
    function deal() {
      for (var tries = 0; tries < 40; tries++) {
        pcs = [randPiece(), randPiece(), randPiece()];
        if (pcs.some(function (p) { return fits(p, bd); })) break;
      }
    }
    function reset() {
      bd = new Int8Array(N * N); score = 0; combo = 0; over = false; anim = []; floats = []; deal(); ctx.data.save = null; ui(); drawSlots(); draw(); ctx.closeOverlay();
    }
    function ui() { scoreEl.textContent = score; bestEl.textContent = Math.max(score, ctx.data.best || 0); comboEl.textContent = combo; }
    function persist() {
      ctx.data.save = { b: Array.from(bd).join(''), p: pcs.map(function (p) { return p ? p.i : -1; }), s: score, c: combo }; ctx.save();
    }
    function load() {
      var s = ctx.data.save; if (!s || !s.b || s.b.length !== N * N) return false;
      bd = Int8Array.from(s.b.split('').map(Number)); pcs = s.p.map(function (i) { return i >= 0 ? PIECES[i] : null; }); score = s.s || 0; combo = s.c || 0; over = false;
      if (pcs.every(function (p) { return !p; })) deal(); return true;
    }
    function drawCell(g, x, y, s, ci, a) {
      if (s < 7) return; var col = COLS[ci]; g.save(); g.globalAlpha = a == null ? 1 : a;
      var gr = g.createLinearGradient(x, y, x, y + s); gr.addColorStop(0, col[0]); gr.addColorStop(1, col[1]);
      g.fillStyle = gr; Hub.rrect(g, x + 1.5, y + 1.5, s - 3, s - 3, s * .22); g.fill();
      g.fillStyle = 'rgba(255,255,255,.3)'; Hub.rrect(g, x + 4, y + 4, s - 8, s * .26, s * .1); g.fill(); g.restore();
    }
    function drawPiece(g, p, ox, oy, s, a) { for (var y = 0; y < p.m.length; y++) for (var x = 0; x < p.m[0].length; x++) if (p.m[y][x]) drawCell(g, ox + x * s, oy + y * s, s, p.col, a); }
    function drawSlots() {
      slots.forEach(function (s, i) {
        if (!s.cx) return; var w = s.cv.clientWidth, hh = s.cv.clientHeight; s.cx.clearRect(0, 0, w, hh);
        s.wrap.classList.toggle('empty', !pcs || !pcs[i]);
        var p = pcs && pcs[i]; if (!p) return;
        var dim = !fits(p, bd); var sz = Math.min(s.ts, (w - 8) / p.m[0].length, (hh - 8) / p.m.length);
        drawPiece(s.cx, p, (w - p.m[0].length * sz) / 2, (hh - p.m.length * sz) / 2, sz, dim ? .35 : 1);
      });
    }
    function draw(ts) {
      if (!c) return; var W = bs * N; c.clearRect(0, 0, W, W);
      var bg = c.createLinearGradient(0, 0, 0, W); bg.addColorStop(0, '#141c36'); bg.addColorStop(1, '#0c1226');
      c.fillStyle = bg; Hub.rrect(c, 0, 0, W, W, 16); c.fill();
      for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
        c.fillStyle = ((x >> 1) + (y >> 1)) % 2 ? 'rgba(255,255,255,.07)' : 'rgba(255,255,255,.04)'; Hub.rrect(c, x * bs + 2, y * bs + 2, bs - 4, bs - 4, bs * .18); c.fill();
      }
      // preview lines
      if (prev && prev.ok) {
        c.fillStyle = 'rgba(255,255,255,.18)';
        prev.rows.forEach(function (r) { c.fillRect(0, r * bs, W, bs); }); prev.cols.forEach(function (q) { c.fillRect(q * bs, 0, bs, W); });
      }
      for (y = 0; y < N; y++) for (x = 0; x < N; x++) { var v = bd[y * N + x]; if (v > 0) drawCell(c, x * bs, y * bs, bs, v - 1); }
      var dp = drag ? drag.p : (kb ? pcs[kb.i] : null);
      if (prev && dp) {
        if (prev.ok) drawPiece(c, dp, prev.gx * bs, prev.gy * bs, bs, .8);
        else if (kb) { c.strokeStyle = 'rgba(251,113,133,.9)'; c.lineWidth = 3; c.strokeRect(prev.gx * bs + 2, prev.gy * bs + 2, dp.m[0].length * bs - 4, dp.m.length * bs - 4); }
      }
      anim = anim.filter(function (a) { return a.t < 1; });
      anim.forEach(function (a) {
        a.t += ctx.lite ? 1 : .07; var k = Math.min(1, a.t), s = bs * (1 - k * .9), o = (bs - s) / 2;
        drawCell(c, a.x * bs + o, a.y * bs + o, s, a.c, 1 - k * .6);
        c.fillStyle = 'rgba(255,255,255,' + (.8 * (1 - k)) + ')'; c.fillRect(a.x * bs + 3, a.y * bs + 3, bs - 6, bs - 6);
      });
      floats = floats.filter(function (f) { return f.t < 1; });
      floats.forEach(function (f) {
        f.t += .018; c.save(); c.globalAlpha = 1 - f.t; c.fillStyle = '#fff'; c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 4; c.font = '800 ' + Math.round(bs * .6) + 'px system-ui,sans-serif'; c.textAlign = 'center'; c.direction = 'ltr';
        c.strokeText(f.s, W / 2, W / 2 - f.t * bs * 1.5); c.fillText(f.s, W / 2, W / 2 - f.t * bs * 1.5); c.restore();
      });
    }
    ctx.raf(function (ts) { if (anim.length || floats.length || drag || kb) draw(ts); });
    function place(p, gx, gy, slot) {
      for (var y = 0; y < p.m.length; y++) for (var x = 0; x < p.m[0].length; x++) if (p.m[y][x]) bd[(gy + y) * N + gx + x] = p.col + 1;
      var gain = p.n; pcs[slot] = null; ctx.snd('place'); ctx.vib(10);
      var rows = [], cols = [];
      for (y = 0; y < N; y++) { var f = true; for (x = 0; x < N; x++) if (bd[y * N + x] <= 0) { f = false; break; } if (f) rows.push(y); }
      for (x = 0; x < N; x++) { f = true; for (y = 0; y < N; y++) if (bd[y * N + x] <= 0) { f = false; break; } if (f) cols.push(x); }
      var n = rows.length + cols.length;
      if (n) {
        combo++;
        var seen = {};
        rows.forEach(function (r) { for (var x = 0; x < N; x++) seen[r * N + x] = 1; });
        cols.forEach(function (q) { for (var y = 0; y < N; y++) seen[y * N + q] = 1; });
        Object.keys(seen).forEach(function (k) { var i = +k; anim.push({ x: i % N, y: Math.floor(i / N), c: bd[i] - 1, t: 0 }); bd[i] = 0; });
        var pts = n * 10 * n + (combo > 1 ? (combo - 1) * 10 : 0); gain += pts;
        floats.push({ s: '+' + pts + (combo > 1 ? '  x' + combo + ' ' + t('combo') : ''), t: 0 });
        ctx.snd('clear'); ctx.vib(n > 1 ? [20, 30, 30] : 25);
      } else combo = 0;
      score += gain;
      if (pcs.every(function (q) { return !q; })) deal();
      ui(); drawSlots(); draw();
      if (!pcs.some(function (q) { return q && fits(q, bd); })) { endGame(); } else persist();
    }
    function endGame() {
      over = true; ctx.data.save = null; var nb = ctx.setBest('best', score); ctx.snd('lose'); ctx.vib(180); ui(); ctx.save();
      ctx.after(function () {
        ctx.overlay({ title: t('over'), text: ctx.t(ctx.UI.score) + ': ' + score + '\n' + (nb && score > 0 ? t('newBest') : ctx.t(ctx.UI.best) + ': ' + ctx.data.best), buttons: [{ label: ctx.t(ctx.UI.again), fn: reset }, { label: ctx.t(ctx.UI.menu), cls: 'ghost', fn: ctx.exit }] });
      }, 600);
    }
    // drag
    tray.addEventListener('pointerdown', function (e) {
      if (over || drag) return; var w = e.target.closest('.mg-slot-w'); if (!w) return; var i = +w.getAttribute('data-slot'); var p = pcs[i]; if (!p) return;
      e.preventDefault();
      var fc = H('canvas', { class: 'mg-float' }); var fw = p.m[0].length * bs, fh = p.m.length * bs; var g2 = Hub.fit(fc, fw, fh, ctx.lite); drawPiece(g2, p, 0, 0, bs, .95);
      ctx.root.appendChild(fc);
      drag = { i: i, p: p, fc: fc, fw: fw, fh: fh, touch: e.pointerType !== 'mouse', id: e.pointerId }; w.classList.add('lift');
      try { tray.setPointerCapture(e.pointerId); } catch (er) {}
      move(e); ctx.snd('tap');
    });
    function move(e) {
      if (!drag) return; var rr = ctx.root.getBoundingClientRect();
      var left = e.clientX - drag.fw / 2, top = e.clientY - (drag.touch ? drag.fh + 46 : drag.fh / 2);
      drag.fc.style.left = (left - rr.left) + 'px'; drag.fc.style.top = (top - rr.top) + 'px';
      var br = cv.getBoundingClientRect(); var gx = Math.round((left - br.left) / bs), gy = Math.round((top - br.top) / bs);
      var ok = canPlace(drag.p, gx, gy, bd); prev = { ok: ok, gx: gx, gy: gy, rows: [], cols: [] };
      if (ok) {
        var tmp = Int8Array.from(bd); for (var y = 0; y < drag.p.m.length; y++) for (var x = 0; x < drag.p.m[0].length; x++) if (drag.p.m[y][x]) tmp[(gy + y) * N + gx + x] = 1;
        for (y = 0; y < N; y++) { var f = true; for (x = 0; x < N; x++) if (tmp[y * N + x] <= 0) f = false; if (f) prev.rows.push(y); }
        for (x = 0; x < N; x++) { f = true; for (y = 0; y < N; y++) if (tmp[y * N + x] <= 0) f = false; if (f) prev.cols.push(x); }
      }
    }
    tray.addEventListener('pointermove', function (e) { if (drag) { e.preventDefault(); move(e); } });
    function drop(e, cancel) {
      if (!drag) return; var d = drag; drag = null; d.fc.remove(); slots[d.i].wrap.classList.remove('lift');
      var pv = prev; prev = null;
      if (!cancel && pv && pv.ok) place(d.p, pv.gx, pv.gy, d.i); else { if (!cancel) ctx.snd('error'); draw(); }
    }
    tray.addEventListener('pointerup', function (e) { drop(e, false); });
    tray.addEventListener('pointercancel', function (e) { drop(e, true); });
    function calcPrev(p, gx, gy) {
      var ok = canPlace(p, gx, gy, bd), pv = { ok: ok, gx: gx, gy: gy, rows: [], cols: [] };
      if (ok) {
        var tmp = Int8Array.from(bd), x, y, f; for (y = 0; y < p.m.length; y++) for (x = 0; x < p.m[0].length; x++) if (p.m[y][x]) tmp[(gy + y) * N + gx + x] = 1;
        for (y = 0; y < N; y++) { f = true; for (x = 0; x < N; x++) if (tmp[y * N + x] <= 0) f = false; if (f) pv.rows.push(y); }
        for (x = 0; x < N; x++) { f = true; for (y = 0; y < N; y++) if (tmp[y * N + x] <= 0) f = false; if (f) pv.cols.push(x); }
      }
      return pv;
    }
    function kbUpdate() {
      slots.forEach(function (s, i) { s.wrap.classList.toggle('sel', !!kb && kb.i === i); });
      if (!kb) { prev = null; draw(); return; }
      var p = pcs[kb.i]; if (!p) { kb = null; prev = null; draw(); return; }
      kb.gx = Math.max(0, Math.min(N - p.m[0].length, kb.gx)); kb.gy = Math.max(0, Math.min(N - p.m.length, kb.gy));
      prev = calcPrev(p, kb.gx, kb.gy); draw();
    }
    function kbPick(i) { if (!pcs[i]) return; kb = { i: i, gx: kb ? kb.gx : 3, gy: kb ? kb.gy : 3 }; ctx.snd('tap'); kbUpdate(); }
    ctx.on(window, 'keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey || ctx._ov || over) return; var k = e.key;
      if (k === '1' || k === '2' || k === '3') kbPick(+k - 1);
      else if (k === 'r' || k === 'R') { reset(); kb = null; kbUpdate(); }
      else if (kb && /^Arrow/.test(k)) { e.preventDefault(); if (k === 'ArrowLeft') kb.gx--; else if (k === 'ArrowRight') kb.gx++; else if (k === 'ArrowUp') kb.gy--; else kb.gy++; ctx.snd('move'); kbUpdate(); }
      else if (kb && (k === 'Enter' || k === ' ')) {
        e.preventDefault(); if (!prev || !prev.ok) { ctx.snd('error'); return; }
        var i = kb.i, gx = kb.gx, gy = kb.gy; prev = null; place(pcs[i], gx, gy, i);
        var nx = [0, 1, 2].filter(function (q) { return pcs[q]; })[0]; if (over || nx == null) kb = null; else kb = { i: nx, gx: gx, gy: gy }; kbUpdate();
      }
    });
    if (!load()) { bd = new Int8Array(N * N); score = 0; combo = 0; over = false; deal(); }
    size(); ui();
    if (!pcs.some(function (q) { return q && fits(q, bd); })) reset();
    return { resize: size, destroy: function () { if (drag) { drag.fc.remove(); drag = null; } } };
  }
});
})();

(function () {
var Hub = MiniHub, H = Hub.h;
var S = {
  ar: { dig: '⛏ احفر', flag: '🚩 علّم', win: 'كسبت! 🎉', lose: 'انفجرت! 💥', time: 'الوقت', newBest: 'رقم قياسي جديد!', hint: 'دوسة = حفر. دوسة طويلة = علم. دوس على رقم متحفور عشان تفتح اللي حواليه لو العلامات مظبوطة.', easy: 'سهل', medium: 'متوسط', hard: 'صعب', retry: 'جرّب تاني' },
  en: { dig: '⛏ Dig', flag: '🚩 Flag', win: 'You win! 🎉', lose: 'Boom! 💥', time: 'Time', newBest: 'New best time!', hint: 'Tap to dig. Long-press to flag. Tap a revealed number to open its neighbours when flags match.', easy: 'Easy', medium: 'Medium', hard: 'Hard', retry: 'Try again' }
};
var LV = { easy: [9, 9, 10], medium: [12, 16, 30], hard: [14, 20, 55] };
var NC = ['', '#60a5fa', '#4ade80', '#f87171', '#a78bfa', '#fb923c', '#22d3ee', '#f472b6', '#e5e7eb'];

Hub.register({
  id: 'mines', icon: '💣', color: ['#475569', '#0f766e'],
  keys: function (ctx, l) { var a = l === 'ar'; return [['← ↑ → ↓', a ? 'حرّك المؤشر' : 'Move cursor'], ['Space Enter', a ? 'احفر / افتح الأرقام' : 'Dig / chord'], ['F', a ? 'علّم بعلم' : 'Flag'], ['1 2 3', a ? 'سهل / متوسط / صعب' : 'Easy / Medium / Hard'], ['R', a ? 'لعبة جديدة' : 'New game'], ['🖱', a ? 'يسار = حفر، يمين = علم' : 'Left = dig, right = flag']]; },
  name: { ar: 'كاسحة الألغام', en: 'Minesweeper' }, desc: { ar: 'افتح من غير ما تنفجر', en: 'Dig without blowing up' },
  stat: function (d, t) { var b = d.best && d.best.easy; return b ? '⏱ ' + b + t({ ar: ' ث', en: 's' }) : ''; },
  create: function (ctx) {
    var t = function (k) { return S[ctx.lang()][k]; };
    var lv = ctx.data.lv || 'easy', W, Hh, M, mines, rev, flg, num, over, first, timer, secs, flagMode = false, left;
    ctx.data.best = ctx.data.best || {}; var kc = -1;
    var segs = H('div', { class: 'mg-seg' });
    ['easy', 'medium', 'hard'].forEach(function (k) { segs.appendChild(H('button', { type: 'button', class: 'mg-seg-b', 'data-k': k, onclick: function () { lv = k; ctx.data.lv = k; ctx.save(); ctx.snd('click'); newGame(); } }, t(k))); });
    var mineEl = H('b', null, '0'), timeEl = H('b', null, '0'), face = H('button', { type: 'button', class: 'mg-face', onclick: function () { newGame(); ctx.snd('click'); } }, '🙂');
    var hud = H('div', { class: 'mg-hud', style: 'align-items:center' }, H('div', { class: 'mg-stat' }, mineEl, H('span', null, '💣')), face, H('div', { class: 'mg-stat' }, timeEl, H('span', null, '⏱')));
    var mode = H('div', { class: 'mg-seg', style: 'width:100%;max-width:340px;margin-top:10px;flex:none' },
      H('button', { type: 'button', class: 'mg-seg-b on', 'data-m': 'dig', onclick: function () { setMode(false); } }, t('dig')),
      H('button', { type: 'button', class: 'mg-seg-b', 'data-m': 'flag', onclick: function () { setMode(true); } }, t('flag')));
    var grid = H('div', { class: 'mg-mines' });
    ctx.body.appendChild(H('div', { style: 'width:100%;max-width:340px;margin-bottom:8px' }, segs));
    ctx.body.appendChild(hud); ctx.body.appendChild(grid); ctx.body.appendChild(mode); ctx.body.appendChild(H('div', { class: 'mg-hint' }, t('hint')));
    function setMode(f) { flagMode = f; [].forEach.call(mode.children, function (b) { b.classList.toggle('on', (b.getAttribute('data-m') === 'flag') === f); }); ctx.snd('click'); }
    function nb(i, fn) { var x = i % W, y = Math.floor(i / W); for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; var nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < W && ny < Hh) fn(ny * W + nx); } }
    var els = [], cs = 30;
    function newGame() {
      clearInterval(timer); timer = null; ctx.closeOverlay();
      var d = LV[lv]; W = d[0]; Hh = d[1]; M = d[2]; mines = new Uint8Array(W * Hh); rev = new Uint8Array(W * Hh); flg = new Uint8Array(W * Hh); num = new Uint8Array(W * Hh);
      over = false; first = true; secs = 0; left = M; face.textContent = '🙂'; timeEl.textContent = '0'; mineEl.textContent = M;
      [].forEach.call(segs.children, function (b) { b.classList.toggle('on', b.getAttribute('data-k') === lv); });
      build();
    }
    function build() {
      var avail = ctx.width() - 20; cs = Math.floor(Math.min(avail / W, ctx.pc ? (ctx.H() - 270) / Hh : 42));
      if (ctx.standalone && !ctx.pc) cs = Math.min(cs, Math.floor((window.innerHeight - 330) / Hh));
      cs = Math.max(18, Math.min(cs, 64));
      grid.innerHTML = ''; grid.style.gridTemplateColumns = 'repeat(' + W + ',' + cs + 'px)'; grid.style.fontSize = Math.round(cs * .55) + 'px';
      els = [];
      for (var i = 0; i < W * Hh; i++) { var e = H('div', { class: 'mg-mc', 'data-i': i, style: 'width:' + cs + 'px;height:' + cs + 'px' }); els.push(e); grid.appendChild(e); }
      for (i = 0; i < W * Hh; i++) paint(i);
    }
    function paint(i) {
      var e = els[i]; if (!e) return; var cl = 'mg-mc';
      if (rev[i]) {
        cl += ' open';
        if (mines[i]) { cl += ' mine'; e.textContent = '💣'; }
        else { e.textContent = num[i] ? num[i] : ''; e.style.color = NC[num[i]] || ''; }
      } else if (flg[i]) { e.textContent = '🚩'; cl += ' flag'; if (over && !mines[i]) { cl += ' wrong'; } }
      else { e.textContent = ''; }
      if (over && mines[i] && !rev[i] && !flg[i]) { e.textContent = '💣'; cl += ' show'; }
      if (i === kc) cl += ' kc';
      e.className = cl;
    }
    function placeMines(safe) {
      var ban = {}; ban[safe] = 1; nb(safe, function (j) { ban[j] = 1; });
      var cand = []; for (var i = 0; i < W * Hh; i++) if (!ban[i]) cand.push(i);
      for (i = cand.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = cand[i]; cand[i] = cand[j]; cand[j] = x; }
      for (i = 0; i < M; i++) mines[cand[i]] = 1;
      for (i = 0; i < W * Hh; i++) { var n = 0; nb(i, function (q) { n += mines[q]; }); num[i] = n; }
    }
    function reveal(i) {
      if (rev[i] || flg[i]) return;
      if (first) { first = false; placeMines(i); timer = setInterval(function () { secs++; timeEl.textContent = secs; }, 1000); }
      if (mines[i]) { lose(i); return; }
      var st = [i], opened = 0;
      while (st.length) {
        var k = st.pop(); if (rev[k] || flg[k]) continue; rev[k] = 1; opened++; paint(k);
        if (!num[k]) nb(k, function (q) { if (!rev[q] && !mines[q]) st.push(q); });
      }
      if (opened > 1) ctx.snd('clear'); else ctx.snd('pop');
      checkWin();
    }
    function checkWin() {
      for (var i = 0; i < W * Hh; i++) if (!mines[i] && !rev[i]) return;
      over = true; clearInterval(timer);
      for (i = 0; i < W * Hh; i++) if (mines[i] && !flg[i]) { flg[i] = 1; }
      mineEl.textContent = 0; face.textContent = '😎'; for (i = 0; i < W * Hh; i++) paint(i);
      var nb2 = ctx.data.best[lv] == null || secs < ctx.data.best[lv]; if (nb2) { ctx.data.best[lv] = secs; ctx.save(); }
      ctx.snd('win'); ctx.vib([30, 40, 60]);
      ctx.after(function () { ctx.overlay({ title: t('win'), text: t('time') + ': ' + secs + (ctx.lang() === 'ar' ? ' ث' : 's') + (nb2 ? '\n' + t('newBest') : '\n' + ctx.t(ctx.UI.best) + ': ' + ctx.data.best[lv]), buttons: [{ label: ctx.t(ctx.UI.again), fn: newGame }, { label: ctx.t(ctx.UI.menu), cls: 'ghost', fn: ctx.exit }] }); }, 700);
    }
    function lose(i) {
      over = true; clearInterval(timer); rev[i] = 1; face.textContent = '😵';
      for (var k = 0; k < W * Hh; k++) paint(k); els[i].classList.add('boom');
      ctx.snd('boom'); ctx.vib(300);
      ctx.after(function () { ctx.overlay({ title: t('lose'), buttons: [{ label: t('retry'), fn: newGame }, { label: ctx.t(ctx.UI.menu), cls: 'ghost', fn: ctx.exit }] }); }, 900);
    }
    function toggleFlag(i) {
      if (over || rev[i]) return;
      flg[i] = flg[i] ? 0 : 1; left += flg[i] ? -1 : 1; mineEl.textContent = left; paint(i); ctx.snd('flag'); ctx.vib(15);
    }
    function chord(i) {
      var f = 0; nb(i, function (q) { f += flg[q]; });
      if (f !== num[i]) return;
      nb(i, function (q) { if (!flg[q] && !rev[q] && !over) reveal(q); });
    }
    var lp = null, lpFired = false;
    ctx.on(grid, 'pointerdown', function (e) {
      var el = e.target.closest('.mg-mc'); if (!el || over || e.button === 2) return;
      var i = +el.getAttribute('data-i'); lpFired = false; clearTimeout(lp);
      lp = setTimeout(function () { lpFired = true; if (first) { first = true; } toggleFlag(i); }, 380);
      lp.i = i;
    });
    function up(e) {
      clearTimeout(lp); if (lpFired) { lpFired = false; return; }
      var el = e.target.closest && e.target.closest('.mg-mc'); if (!el || over) return;
      var i = +el.getAttribute('data-i');
      if (rev[i]) { if (num[i]) chord(i); return; }
      if (flagMode) { toggleFlag(i); return; }
      reveal(i);
    }
    ctx.on(grid, 'pointerup', up);
    ctx.on(grid, 'pointerleave', function () { clearTimeout(lp); });
    ctx.on(grid, 'pointercancel', function () { clearTimeout(lp); });
    ctx.on(grid, 'contextmenu', function (e) { e.preventDefault(); var el = e.target.closest('.mg-mc'); if (el) toggleFlag(+el.getAttribute('data-i')); });
    function kmove(n) { var o = kc; kc = n; if (o >= 0) paint(o); paint(kc); }
    ctx.on(window, 'keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey || ctx._ov) return; var k = e.key, x, y;
      if (/^Arrow/.test(k)) {
        e.preventDefault(); if (kc < 0) { kmove(Math.floor(Hh / 2) * W + Math.floor(W / 2)); return; }
        x = kc % W; y = Math.floor(kc / W); if (k === 'ArrowLeft') x = Math.max(0, x - 1); else if (k === 'ArrowRight') x = Math.min(W - 1, x + 1); else if (k === 'ArrowUp') y = Math.max(0, y - 1); else y = Math.min(Hh - 1, y + 1); kmove(y * W + x);
      } else if (k === ' ' || k === 'Enter') { e.preventDefault(); if (kc < 0 || over) return; if (rev[kc]) { if (num[kc]) chord(kc); } else reveal(kc); }
      else if (k === 'f' || k === 'F') { if (kc >= 0) toggleFlag(kc); }
      else if (k === 'r' || k === 'R') newGame();
      else if (k === '1' || k === '2' || k === '3') { lv = ['easy', 'medium', 'hard'][+k - 1]; ctx.data.lv = lv; ctx.save(); kc = -1; newGame(); }
    });
    newGame();
    return { resize: function () { build(); }, pause: function () {}, destroy: function () { clearInterval(timer); } };
  }
});
})();

(function () {
var Hub = MiniHub, H = Hub.h;
var S = {
  ar: { coins: 'جنيه', perSec: 'في الثانية', tap: 'دوس واكسب', buy: 'اشتري', upg: 'التحسينات', biz: 'المشاريع', each: 'كل واحد', owned: 'ملكك', bought: 'اتشترى', prestige: 'ابدأ من جديد بنجوم', pTxt: 'هتبدأ من الصفر وتاخد', pTxt2: 'نجمة، كل نجمة بتزوّد دخلك ١٠٪ للأبد.', pNone: 'اكسب أكتر عشان تفتح النجوم', stars: 'نجوم', welcome: 'أهلاً بيك تاني!', welcomeT: 'مشاريعك كسبت وانت بعيد:', ok: 'تمام', req: 'محتاج', x: 'مضاعف', hint: 'دوس على الزرار الكبير عشان تكسب، واشتري مشاريع تكسبلك لوحدها.', maxL: 'أقصى', confirm: 'تأكيد', cancel: 'إلغاء' },
  en: { coins: 'EGP', perSec: 'per second', tap: 'Tap to earn', buy: 'Buy', upg: 'Upgrades', biz: 'Businesses', each: 'each', owned: 'owned', bought: 'Bought', prestige: 'Restart for stars', pTxt: 'You restart from zero and get', pTxt2: 'stars. Each star gives +10% income forever.', pNone: 'Earn more to unlock stars', stars: 'stars', welcome: 'Welcome back!', welcomeT: 'Your businesses earned while you were away:', ok: 'Nice', req: 'Needs', x: 'Multiplier', hint: 'Tap the big button to earn, then buy businesses that earn for you.', maxL: 'Max', confirm: 'Confirm', cancel: 'Cancel' }
};
var BIZ = [
  { n: { ar: 'عربية فول', en: 'Fava cart' }, e: '🫘', cost: 15, inc: .6 },
  { n: { ar: 'كشري', en: 'Koshary stand' }, e: '🍚', cost: 150, inc: 5 },
  { n: { ar: 'كافيه', en: 'Café' }, e: '☕', cost: 1500, inc: 40 },
  { n: { ar: 'مخبز', en: 'Bakery' }, e: '🥖', cost: 18000, inc: 320 },
  { n: { ar: 'مطعم', en: 'Restaurant' }, e: '🍽️', cost: 220000, inc: 2600 },
  { n: { ar: 'مصنع', en: 'Factory' }, e: '🏭', cost: 3e6, inc: 22000 },
  { n: { ar: 'مول', en: 'Mall' }, e: '🏬', cost: 4.5e7, inc: 190000 },
  { n: { ar: 'شركة طيران', en: 'Airline' }, e: '✈️', cost: 8e8, inc: 1.8e6 },
  { n: { ar: 'شركة فضاء', en: 'Space co.' }, e: '🚀', cost: 2e10, inc: 2e7 }
];
var G = 1.15, MIL = [25, 50, 100, 200, 300, 400, 500];
var UPG = [
  { id: 't1', t: 'tap', x: 2, cost: 100, n: { ar: 'صوابع سريعة', en: 'Quick fingers' }, e: '👆' },
  { id: 't2', t: 'tap', x: 3, cost: 5000, n: { ar: 'إيد حديد', en: 'Iron hands' }, e: '✊' },
  { id: 't3', t: 'tap', x: 5, cost: 5e5, n: { ar: 'إيد ذهب', en: 'Golden touch' }, e: '🤲' },
  { id: 'g1', t: 'all', x: 2, cost: 2000, n: { ar: 'إعلانات', en: 'Advertising' }, e: '📣' },
  { id: 'g2', t: 'all', x: 2, cost: 2e5, n: { ar: 'تطبيق توصيل', en: 'Delivery app' }, e: '📱' },
  { id: 'g3', t: 'all', x: 3, cost: 2e7, n: { ar: 'فروع جديدة', en: 'New branches' }, e: '🏪' },
  { id: 'g4', t: 'all', x: 5, cost: 5e9, n: { ar: 'عالمي', en: 'Go global' }, e: '🌍' }
];
BIZ.forEach(function (b, i) { UPG.push({ id: 'b' + i, t: 'biz', i: i, x: 3, cost: b.cost * 400, need: 8, n: { ar: 'تطوير ' + b.n.ar, en: 'Upgrade ' + b.n.en.toLowerCase() }, e: b.e }); });

Hub.register({
  id: 'tycoon', icon: '🏪', color: ['#16a34a', '#ca8a04'],
  keys: function (ctx, l) { var a = l === 'ar'; return [['Space', a ? 'دوس واكسب' : 'Tap to earn'], ['1 - 9', a ? 'اشتري المشروع بالرقم' : 'Buy business by number'], ['B', a ? 'غيّر كمية الشراء' : 'Cycle buy amount'], ['U', a ? 'اشتري أرخص تحسين' : 'Buy cheapest upgrade'], ['🖱', a ? 'دوس على الزراير' : 'Click anything']]; },
  name: { ar: 'إمبراطورية الكشري', en: 'Idle Tycoon' }, desc: { ar: 'ابني مشاريعك وهي تكسب لوحدها', en: 'Build businesses that earn alone' },
  stat: function (d, t) { return d.tot ? '💰 ' + Hub.fmt(d.tot) : ''; },
  create: function (ctx) {
    var t = function (k) { return S[ctx.lang()][k]; };
    var d = ctx.data;
    if (!d.cnt) { d.c = 0; d.tot = 0; d.run = 0; d.cnt = BIZ.map(function () { return 0; }); d.up = []; d.stars = 0; d.last = Date.now(); }
    var buyMode = 1, ips = 0, tapV = 1;
    var coinsEl = H('div', { class: 'mg-t-coins' }), ipsEl = H('div', { class: 'mg-t-ips' });
    var tapBtn = H('button', { type: 'button', class: 'mg-t-tap', 'aria-label': t('tap') }, H('span', { class: 'mg-t-tap-e' }, '🍚'), H('span', { class: 'mg-t-tap-l' }, t('tap')));
    var tapWrap = H('div', { class: 'mg-t-tapwrap' }, tapBtn);
    var modeSeg = H('div', { class: 'mg-seg', style: 'width:100%' });
    [[1, 'x1'], [10, 'x10'], [100, 'x100'], [0, t('maxL')]].forEach(function (m) { modeSeg.appendChild(H('button', { type: 'button', class: 'mg-seg-b' + (m[0] === 1 ? ' on' : ''), 'data-m': m[0], onclick: function () { buyMode = m[0]; [].forEach.call(modeSeg.children, function (b) { b.classList.toggle('on', +b.getAttribute('data-m') === buyMode); }); ctx.snd('click'); refresh(); } }, m[1])); });
    var bizList = H('div', { class: 'mg-t-list' }), upgList = H('div', { class: 'mg-t-upgs' }), presBox = H('div', { class: 'mg-t-pres' });
    var wrap = H('div', { class: 'mg-t-wrap' },
      H('div', { class: 'mg-t-col' }, H('div', { class: 'mg-t-top' }, coinsEl, ipsEl), tapWrap, H('div', { class: 'mg-hint', style: 'margin:0 0 8px' }, t('hint')), H('div', { class: 'mg-t-h' }, '⭐ ' + t('upg')), upgList, presBox),
      H('div', { class: 'mg-t-col' }, H('div', { class: 'mg-t-h' }, '🏪 ' + t('biz')), modeSeg, bizList));
    ctx.body.appendChild(wrap); ctx.body.style.alignItems = 'stretch';
    var rows = [], upEls = {};
    function bizMult(i) { var m = 1, c = d.cnt[i]; MIL.forEach(function (x) { if (c >= x) m *= 2; }); UPG.forEach(function (u) { if (u.t === 'biz' && u.i === i && d.up.indexOf(u.id) >= 0) m *= u.x; }); return m; }
    function gMult() { var m = 1 + d.stars * .1; UPG.forEach(function (u) { if (u.t === 'all' && d.up.indexOf(u.id) >= 0) m *= u.x; }); return m; }
    function tMult() { var m = 1; UPG.forEach(function (u) { if (u.t === 'tap' && d.up.indexOf(u.id) >= 0) m *= u.x; }); return m; }
    function calc() { var g = gMult(); ips = 0; BIZ.forEach(function (b, i) { ips += b.inc * d.cnt[i] * bizMult(i) * g; }); tapV = (1 + ips * .04) * tMult() * (1 + d.stars * .1); }
    function costN(i, n) { var cur = BIZ[i].cost * Math.pow(G, d.cnt[i]); return cur * (Math.pow(G, n) - 1) / (G - 1); }
    function maxN(i) { var cur = BIZ[i].cost * Math.pow(G, d.cnt[i]); return Math.max(0, Math.floor(Math.log(1 + d.c * (G - 1) / cur) / Math.log(G))); }
    function nFor(i) { if (buyMode) return buyMode; return Math.max(1, maxN(i)); }
    function buildBiz() {
      bizList.innerHTML = ''; rows = [];
      BIZ.forEach(function (b, i) {
        var cntEl = H('span', { class: 'mg-t-cnt' }), incEl = H('div', { class: 'mg-t-inc' }), costEl = H('span'), nEl = H('span', { class: 'mg-t-n' });
        var btn = H('button', { type: 'button', class: 'mg-t-buy', onclick: function () { buy(i); } }, nEl, costEl);
        var row = H('div', { class: 'mg-t-row' }, H('div', { class: 'mg-t-ico' }, b.e), H('div', { class: 'mg-t-mid' }, H('div', { class: 'mg-t-name' }, ctx.t(b.n), ' ', cntEl), incEl), btn);
        bizList.appendChild(row); rows.push({ row: row, cnt: cntEl, inc: incEl, cost: costEl, n: nEl, btn: btn });
      });
    }
    function buy(i) {
      var n = nFor(i), cost = costN(i, n);
      if (d.c + 1e-9 < cost || n < 1) { ctx.snd('error'); return; }
      d.c -= cost; d.cnt[i] += n; ctx.snd('buy'); ctx.vib(10); calc(); refresh(); buildUpg(); ctx.save();
    }
    function buildUpg() {
      upgList.innerHTML = '';
      var av = UPG.filter(function (u) { return d.up.indexOf(u.id) < 0 && (!u.need || d.cnt[u.i] >= u.need); }).sort(function (a, b) { return a.cost - b.cost; }).slice(0, 4);
      upEls = {};
      if (!av.length) { upgList.appendChild(H('div', { class: 'mg-hint' }, '✔ ' + t('bought'))); return; }
      av.forEach(function (u) {
        var costEl = H('b'), b = H('button', { type: 'button', class: 'mg-t-up', onclick: function () { buyUp(u); } }, H('div', { class: 'mg-t-up-e' }, u.e), H('div', { class: 'mg-t-up-n' }, ctx.t(u.n)), H('div', { class: 'mg-t-up-x' }, '×' + u.x), costEl);
        upgList.appendChild(b); upEls[u.id] = { b: b, cost: costEl, u: u };
      });
    }
    function buyUp(u) { if (d.c < u.cost) { ctx.snd('error'); return; } d.c -= u.cost; d.up.push(u.id); ctx.snd('buy'); calc(); buildUpg(); refresh(); ctx.save(); }
    function starGain() { return Math.floor(Math.sqrt((d.run || 0) / 5e6)); }
    function buildPres() {
      presBox.innerHTML = ''; var g = starGain();
      presBox.appendChild(H('div', { class: 'mg-t-h' }, '🌟 ' + d.stars + ' ' + t('stars') + ' (+' + (d.stars * 10) + '%)'));
      if (g > 0) {
        var btn = H('button', { type: 'button', class: 'mg-btn big', onclick: function () {
          presBox.innerHTML = '';
          presBox.appendChild(H('div', { class: 'mg-panel-x' }, '🌟 ' + t('pTxt') + ' ' + g + ' ' + t('pTxt2')));
          presBox.appendChild(H('button', { type: 'button', class: 'mg-btn big', onclick: function () { d.stars += g; d.c = 0; d.run = 0; d.cnt = BIZ.map(function () { return 0; }); d.up = []; d.last = Date.now(); calc(); buildBiz(); buildUpg(); buildPres(); refresh(); ctx.save(); ctx.snd('win'); } }, t('confirm')));
          presBox.appendChild(H('button', { type: 'button', class: 'mg-btn big ghost', onclick: function () { buildPres(); } }, t('cancel')));
        } }, '🌟 ' + t('prestige') + ' (+' + g + ')');
        presBox.appendChild(btn);
      }
      else presBox.appendChild(H('div', { class: 'mg-hint' }, t('pNone')));
    }
    function refresh() {
      coinsEl.textContent = '💰 ' + Hub.fmt(d.c) + ' ' + t('coins'); ipsEl.textContent = '+' + Hub.fmt(ips) + ' ' + t('perSec');
      BIZ.forEach(function (b, i) {
        var r = rows[i], n = nFor(i), cost = costN(i, n), ok = d.c >= cost - 1e-9;
        r.cnt.textContent = '×' + d.cnt[i]; r.n.textContent = n > 1 ? 'x' + n : t('buy'); r.cost.textContent = Hub.fmt(cost);
        r.btn.classList.toggle('ok', ok); r.row.classList.toggle('locked', d.cnt[i] === 0 && d.c < b.cost * .5 && i > 0 && d.cnt[i - 1] === 0);
        var m = bizMult(i) * gMult(); r.inc.textContent = '\u2066' + (d.cnt[i] ? '+' + Hub.fmt(b.inc * d.cnt[i] * m) + '/s' : Hub.fmt(b.inc * m) + '/s ' + t('each')) + '\u2069';
      });
      Object.keys(upEls).forEach(function (k) { var e = upEls[k]; e.cost.textContent = Hub.fmt(e.u.cost); e.b.classList.toggle('ok', d.c >= e.u.cost); });
    }
    function earn(x) { d.c += x; d.tot += x; d.run = (d.run || 0) + x; }
    tapBtn.addEventListener('pointerdown', function (e) {
      e.preventDefault(); earn(tapV); ctx.snd('tap'); ctx.vib(5);
      var f = H('div', { class: 'mg-t-float' }, '+' + Hub.fmt(tapV)); var r = tapWrap.getBoundingClientRect();
      f.style.left = (e.clientX - r.left) + 'px'; f.style.top = (e.clientY - r.top - 20) + 'px'; tapWrap.appendChild(f); setTimeout(function () { f.remove(); }, 800);
      tapBtn.classList.remove('hit'); void tapBtn.offsetWidth; tapBtn.classList.add('hit'); refresh();
    });
    tapBtn.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); earn(tapV); refresh(); } });
    ctx.on(window, 'keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey || ctx._ov) return; var k = e.key;
      if ((k === ' ' || k === 'Enter') && e.target !== tapBtn) { e.preventDefault(); earn(tapV); ctx.snd('tap'); tapBtn.classList.remove('hit'); void tapBtn.offsetWidth; tapBtn.classList.add('hit'); refresh(); }
      else if (k >= '1' && k <= '9') buy(+k - 1);
      else if (k === 'b' || k === 'B') { var ms = [1, 10, 100, 0]; buyMode = ms[(ms.indexOf(buyMode) + 1) % 4]; [].forEach.call(modeSeg.children, function (b) { b.classList.toggle('on', +b.getAttribute('data-m') === buyMode); }); ctx.snd('click'); refresh(); }
      else if (k === 'u' || k === 'U') { var ks = Object.keys(upEls).map(function (q) { return upEls[q].u; }).filter(function (u) { return d.c >= u.cost; }).sort(function (a, b) { return a.cost - b.cost; }); if (ks[0]) buyUp(ks[0]); else ctx.snd('error'); }
    });
    // offline earnings
    calc();
    var away = Math.min((Date.now() - (d.last || Date.now())) / 1000, 4 * 3600);
    buildBiz(); buildUpg(); buildPres(); refresh();
    if (away > 60 && ips > 0) {
      var gain = ips * away * .5; earn(gain); refresh();
      ctx.overlay({ title: '👋 ' + t('welcome'), text: t('welcomeT') + '\n💰 ' + Hub.fmt(gain), buttons: [{ label: t('ok') }] });
    }
    var lastT = performance.now(), sv = 0, lastSg = starGain();
    ctx.every(function () {
      var n = performance.now(), dt = Math.min(2, (n - lastT) / 1000); lastT = n;
      earn(ips * dt); d.last = Date.now(); refresh(); sv += dt; if (sv > 4) { sv = 0; ctx.save(); }
      var sg = starGain(); if (sg !== lastSg) { lastSg = sg; buildPres(); }
    }, 100);
    return { destroy: function () { d.last = Date.now(); ctx.flush(); } };
  }
});
})();

(function () {
var Hub = MiniHub, H = Hub.h;
var S = {
  ar: { level: 'مستوى', levels: 'المستويات', restart: 'من الأول', hint: 'تلميح', flow: 'مليان', moves: 'حركات', solved: 'برافو! 🎉', next: 'المستوى الجاي', perfect: 'كمّلت كل الخانات!', fillMore: 'جرّب تملى كل الخانات عشان ٣ نجوم', usedHint: 'استخدمت تلميح', how: 'وصّل كل لونين زي بعض بخط. الخطوط ما تتقاطعش. املى كل الخانات عشان ٣ نجوم.', done: 'خلصت', pack: 'الحجم' },
  en: { level: 'Level', levels: 'Levels', restart: 'Restart', hint: 'Hint', flow: 'Filled', moves: 'Moves', solved: 'Solved! 🎉', next: 'Next level', perfect: 'Every cell filled!', fillMore: 'Fill every cell for 3 stars', usedHint: 'You used a hint', how: 'Connect matching colors with a line. Lines cannot cross. Fill every cell for 3 stars.', done: 'done', pack: 'Size' }
};
var SIZES = [5, 6, 7, 8, 9], PER = 30;
var COLORS = ['#ef4444', '#22c55e', '#3b82f6', '#facc15', '#fb923c', '#22d3ee', '#e879f9', '#a3e635', '#8b5cf6', '#f472b6'];

function gen(n, level) {
  var rnd = Hub.rng(n * 7919 + level * 104729 + 17), N = n * n, i, path = [];
  for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) path.push(y * n + (y % 2 ? n - 1 - x : x));
  var idx = new Array(N); function reidx() { for (var k = 0; k < N; k++) idx[path[k]] = k; } reidx();
  var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (var it = 0; it < N * 60; it++) {
    var atEnd = rnd() < .5, head = atEnd ? path[N - 1] : path[0], hx = head % n, hy = Math.floor(head / n);
    var d = dirs[Math.floor(rnd() * 4)], nx = hx + d[0], ny = hy + d[1]; if (nx < 0 || ny < 0 || nx >= n || ny >= n) continue;
    var nb = ny * n + nx, j = idx[nb];
    if (atEnd) { if (j === N - 2) continue; path = path.slice(0, j + 1).concat(path.slice(j + 1).reverse()); }
    else { if (j === 1) continue; path = path.slice(0, j).reverse().concat(path.slice(j)); }
    reidx();
  }
  var kmin = n - 1, kmax = Math.min(10, n + 1);
  var k = Math.min(kmax, kmin + Math.floor(level / 12) + (rnd() < .3 ? 1 : 0)); k = Math.max(3, Math.min(k, Math.floor(N / 4)));
  var lens = []; for (i = 0; i < k; i++) lens.push(3); var rest = N - 3 * k; while (rest-- > 0) lens[Math.floor(rnd() * k)]++;
  var segs = [], p = 0; lens.forEach(function (L) { segs.push(path.slice(p, p + L)); p += L; });
  // shuffle color assignment
  var order = COLORS.map(function (_, q) { return q; }).slice(0, 10); for (i = order.length - 1; i > 0; i--) { var jj = Math.floor(rnd() * (i + 1)); var tt = order[i]; order[i] = order[jj]; order[jj] = tt; }
  return { n: n, segs: segs, col: segs.map(function (_, q) { return COLORS[order[q % 10]]; }) };
}

Hub.register({
  id: 'flow', icon: '🌈', color: ['#ec4899', '#6366f1'],
  keys: function (ctx, l) { var a = l === 'ar'; return [['🖱', a ? 'اسحب من نقطة للتانية' : 'Drag dot to dot'], ['H', a ? 'تلميح' : 'Hint'], ['R', a ? 'من الأول' : 'Restart'], ['N', a ? 'المستوى الجاي' : 'Next level'], ['L', a ? 'قايمة المستويات' : 'Levels']]; },
  name: { ar: 'فلو', en: 'Flow Free' }, desc: { ar: 'وصّل الألوان من غير تقاطع', en: 'Connect colors, no crossing' },
  stat: function (d, t) { var n = 0; var p = d.p || {}; Object.keys(p).forEach(function (k) { p[k].split('').forEach(function (c) { if (c !== '0') n++; }); }); return n ? '⭐ ' + n + ' ' + t({ ar: 'مستوى', en: 'solved' }) : ''; },
  create: function (ctx) {
    var t = function (k) { return S[ctx.lang()][k]; };
    var d = ctx.data; d.p = d.p || {}; d.sz = d.sz || 5;
    var root = H('div', { style: 'width:100%;display:flex;flex-direction:column;align-items:center' });
    ctx.body.appendChild(root);
    var st = null, c = null, cv = null, cs = 40, ui = {};
    function prog(n) { var s = d.p[n] || ''; while (s.length < PER) s += '0'; return s; }
    function stars(n, l) { return +prog(n)[l - 1] || 0; }
    function setStars(n, l, v) { var s = prog(n).split(''); if (v > +s[l - 1]) { s[l - 1] = String(v); d.p[n] = s.join(''); ctx.save(); } }
    function menu() {
      root.innerHTML = ''; st = null;
      root.appendChild(H('div', { class: 'mg-hint', style: 'margin:0 0 8px' }, t('how')));
      var tabs = H('div', { class: 'mg-seg', style: 'width:100%;max-width:360px' });
      SIZES.forEach(function (n) {
        var done = prog(n).split('').filter(function (x) { return x !== '0'; }).length;
        tabs.appendChild(H('button', { type: 'button', class: 'mg-seg-b' + (d.sz === n ? ' on' : ''), style: 'padding:6px 2px;font-size:13px', onclick: function () { d.sz = n; ctx.save(); ctx.snd('click'); menu(); } }, n + '×' + n, H('div', { style: 'font-size:10px;opacity:.7' }, done + '/' + PER)));
      });
      root.appendChild(tabs);
      var grid = H('div', { class: 'mg-flow-lv' });
      for (var l = 1; l <= PER; l++) (function (l) {
        var s = stars(d.sz, l);
        grid.appendChild(H('button', { type: 'button', class: 'mg-flow-b' + (s ? ' done' : ''), onclick: function () { ctx.snd('click'); start(d.sz, l); } }, H('b', null, l), H('span', null, s ? '⭐'.repeat(s) : '·')));
      })(l);
      root.appendChild(grid);
    }
    function start(n, l) {
      var g = gen(n, l);
      st = { n: n, l: l, g: g, paths: g.segs.map(function () { return []; }), dotAt: {}, owner: new Array(n * n).fill(-1), moves: 0, hints: 0, done: false, drag: null, dirty: false };
      g.segs.forEach(function (s, i) { st.dotAt[s[0]] = i; st.dotAt[s[s.length - 1]] = i; });
      root.innerHTML = '';
      var title = H('div', { class: 'mg-panel-t', style: 'font-size:18px' }, t('level') + ' ' + l + '  •  ' + n + '×' + n);
      ui.moves = H('b', null, '0'); ui.flow = H('b', null, '0%'); ui.pipes = H('b', null, '0/' + g.segs.length);
      var hud = H('div', { class: 'mg-hud', style: 'margin:6px 0' },
        H('div', { class: 'mg-stat' }, ui.pipes, H('span', null, '🔗')), H('div', { class: 'mg-stat' }, ui.moves, H('span', null, t('moves'))), H('div', { class: 'mg-stat' }, ui.flow, H('span', null, t('flow'))));
      cv = H('canvas', { class: 'mg-cv' });
      var ctl = H('div', { class: 'mg-row', style: 'margin-top:12px' },
        H('button', { type: 'button', class: 'mg-btn ghost sm', onclick: function () { ctx.snd('click'); menu(); } }, '☰ ' + t('levels')),
        H('button', { type: 'button', class: 'mg-btn ghost sm', onclick: function () { ctx.snd('click'); start(n, l); } }, '↺ ' + t('restart')),
        H('button', { type: 'button', class: 'mg-btn ghost sm', onclick: function () { hint(); } }, '💡 ' + t('hint')));
      root.appendChild(title); root.appendChild(hud); root.appendChild(cv); root.appendChild(ctl);
      layout(); bind();
    }
    function layout() {
      if (!st) return; var W = Math.min(ctx.width() - 20, ctx.pc ? Math.min(ctx.H() - 250, 720) : 440);
      if (ctx.standalone && !ctx.pc) W = Math.min(W, window.innerHeight - 300);
      cs = Math.floor(W / st.n); c = Hub.fit(cv, cs * st.n, cs * st.n, ctx.lite); draw();
    }
    function rebuildOwner() { st.owner.fill(-1); st.paths.forEach(function (p, i) { p.forEach(function (cell) { st.owner[cell] = i; }); }); }
    function complete(i) { var p = st.paths[i]; return p.length > 1 && st.dotAt[p[p.length - 1]] === i && p[p.length - 1] !== p[0]; }
    function cellAt(e) { var r = cv.getBoundingClientRect(); var x = Math.floor((e.clientX - r.left) / (r.width / st.n)), y = Math.floor((e.clientY - r.top) / (r.height / st.n)); if (x < 0 || y < 0 || x >= st.n || y >= st.n) return -1; return y * st.n + x; }
    function adj(a, b) { var n = st.n, ax = a % n, ay = Math.floor(a / n), bx = b % n, by = Math.floor(b / n); return Math.abs(ax - bx) + Math.abs(ay - by) === 1; }
    function extend(i, y) {
      var p = st.paths[i], head = p[p.length - 1];
      if (y === head) return false;
      var inP = p.indexOf(y);
      if (inP >= 0) { st.paths[i] = p.slice(0, inP + 1); return true; }
      if (complete(i)) return false;
      if (!adj(head, y)) return false;
      if (st.dotAt[y] !== undefined && st.dotAt[y] !== i) return false;
      var o = st.owner[y];
      if (o >= 0 && o !== i) { var q = st.paths[o], k = q.indexOf(y); st.paths[o] = q.slice(0, k); if (st.paths[o].length === 1 && st.dotAt[st.paths[o][0]] === o) st.paths[o] = st.paths[o]; }
      st.paths[i].push(y); return true;
    }
    function bind() {
      cv.addEventListener('pointerdown', function (e) {
        if (st.done) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (er) {}
        var x = cellAt(e); if (x < 0) return; var i;
        if (st.dotAt[x] !== undefined) { i = st.dotAt[x]; var old = st.paths[i]; if (old.length && old[0] !== x && old[old.length - 1] === x) { st.paths[i] = old.slice().reverse(); } else if (old[0] !== x) { st.paths[i] = [x]; } else { st.paths[i] = [x]; } }
        else if (st.owner[x] >= 0) { i = st.owner[x]; var p = st.paths[i]; st.paths[i] = p.slice(0, p.indexOf(x) + 1); }
        else return;
        st.drag = { i: i }; st.dirty = true; rebuildOwner(); ctx.snd('tap'); draw();
      });
      cv.addEventListener('pointermove', function (e) {
        if (!st.drag || st.done) return; e.preventDefault(); var y = cellAt(e); if (y < 0) return; var i = st.drag.i, guard = 0;
        // walk toward target one cell at a time
        while (guard++ < 12) {
          var p = st.paths[i], head = p[p.length - 1]; if (head === y) break;
          var n = st.n, hx = head % n, hy = Math.floor(head / n), yx = y % n, yy = Math.floor(y / n), nxt;
          if (st.paths[i].indexOf(y) >= 0) { extend(i, y); rebuildOwner(); break; }
          if (Math.abs(yx - hx) >= Math.abs(yy - hy)) nxt = hy * n + hx + (yx > hx ? 1 : -1); else nxt = (hy + (yy > hy ? 1 : -1)) * n + hx;
          if (!extend(i, nxt)) break; rebuildOwner();
        }
        stats(); draw(); checkWin();
      });
      var up = function () { if (!st || !st.drag) return; st.drag = null; if (st.dirty) { st.moves++; st.dirty = false; } stats(); draw(); checkWin(); };
      cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    }
    function stats() {
      var n = st.n, cov = 0, comp = 0; st.owner.forEach(function (o) { if (o >= 0) cov++; }); st.paths.forEach(function (_, i) { if (complete(i)) comp++; });
      ui.moves.textContent = st.moves; ui.flow.textContent = Math.round(cov / (n * n) * 100) + '%'; ui.pipes.textContent = comp + '/' + st.g.segs.length; return { cov: cov, comp: comp };
    }
    function checkWin() {
      if (st.done) return; var s = stats(); if (s.comp !== st.g.segs.length) return;
      st.done = true; st.drag = null; if (st.dirty) { st.moves++; st.dirty = false; stats(); }
      var full = s.cov === st.n * st.n, star = st.hints ? 1 : full ? 3 : 2; setStars(st.n, st.l, star);
      ctx.snd('win'); ctx.vib([30, 40, 60]); draw();
      var msg = star === 3 ? t('perfect') : st.hints ? t('usedHint') : t('fillMore');
      ctx.after(function () {
        var btns = []; if (st.l < PER) btns.push({ label: t('next'), fn: function () { start(st.n, st.l + 1); } });
        else btns.push({ label: t('levels'), fn: menu });
        btns.push({ label: t('restart'), cls: 'ghost', fn: function () { start(st.n, st.l); } }); btns.push({ label: t('levels'), cls: 'ghost', fn: menu });
        ctx.overlay({ title: t('solved'), text: '⭐'.repeat(star) + '☆'.repeat(3 - star) + '\n' + msg + '\n' + t('moves') + ': ' + st.moves, buttons: btns });
      }, 500);
    }
    function hint() {
      if (!st || st.done) return;
      var i = -1; for (var k = 0; k < st.g.segs.length; k++) { var sol = st.g.segs[k]; var p = st.paths[k]; var same = p.length === sol.length && p.every(function (v, q) { return v === sol[q]; }); var rv = p.length === sol.length && p.every(function (v, q) { return v === sol[sol.length - 1 - q]; }); if (!(same || rv)) { i = k; break; } }
      if (i < 0) return; st.hints++;
      var sol2 = st.g.segs[i]; st.paths[i] = sol2.slice(); sol2.forEach(function (cell) { for (var j = 0; j < st.paths.length; j++) if (j !== i) { var q = st.paths[j].indexOf(cell); if (q >= 0) st.paths[j] = st.paths[j].slice(0, q); } });
      rebuildOwner(); st.moves++; ctx.snd('place'); stats(); draw(); checkWin();
    }
    function draw() {
      if (!c || !st) return; var n = st.n, W = cs * n;
      c.clearRect(0, 0, W, W); c.fillStyle = '#0d1326'; Hub.rrect(c, 0, 0, W, W, 14); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.1)'; c.lineWidth = 1; c.beginPath();
      for (var k = 0; k <= n; k++) { c.moveTo(k * cs, 0); c.lineTo(k * cs, W); c.moveTo(0, k * cs); c.lineTo(W, k * cs); } c.stroke();
      st.paths.forEach(function (p, i) {
        if (!p.length) return; var col = COLORS.indexOf(st.g.col[i]) >= 0 ? st.g.col[i] : '#fff';
        c.fillStyle = col + '30'; p.forEach(function (cell) { c.fillRect((cell % n) * cs + 1, Math.floor(cell / n) * cs + 1, cs - 2, cs - 2); });
        if (p.length > 1) {
          c.strokeStyle = col; c.lineWidth = cs * .34; c.lineCap = 'round'; c.lineJoin = 'round';
          if (!ctx.lite && complete(i)) { c.shadowColor = col; c.shadowBlur = 10; }
          c.beginPath(); p.forEach(function (cell, q) { var x = (cell % n) * cs + cs / 2, y = Math.floor(cell / n) * cs + cs / 2; if (q) c.lineTo(x, y); else c.moveTo(x, y); }); c.stroke(); c.shadowBlur = 0;
        }
      });
      st.g.segs.forEach(function (s, i) {
        var col = st.g.col[i]; [s[0], s[s.length - 1]].forEach(function (cell) {
          var x = (cell % n) * cs + cs / 2, y = Math.floor(cell / n) * cs + cs / 2;
          c.fillStyle = col; c.beginPath(); c.arc(x, y, cs * .3, 0, 7); c.fill();
          c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(x - cs * .08, y - cs * .09, cs * .1, 0, 7); c.fill();
          if (complete(i)) { c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, cs * .3, 0, 7); c.stroke(); }
        });
      });
    }
    ctx.on(window, 'keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey || !st) return; var k = e.key.toLowerCase();
      if (k === 'h') hint(); else if (k === 'r') { ctx.closeOverlay(); start(st.n, st.l); } else if (k === 'l') { ctx.closeOverlay(); menu(); }
      else if (k === 'n' && st.done && st.l < PER) { ctx.closeOverlay(); start(st.n, st.l + 1); }
    });
    if (window.__MG_DEBUG) window.__flowSt = function () { return st; };
    menu();
    return { resize: layout, destroy: function () {} };
  }
});
})();

(function () {
var Hub = MiniHub, H = Hub.h;
var S = {
  ar: { tapStart: 'دوس عشان تبدأ', how: 'دوس يمين أو شمال عشان تغيّر الحارة، ودوس في النص (أو اسحب لفوق) عشان تنط من فوق الحواجز الصفرا. اجمع العملات وخد الدرع 🛡️', over: 'اتصدمت! 💥', coins: 'عملات', dist: 'مسافة', newBest: 'رقم قياسي جديد! 🎉', best: 'الأفضل', hintBar: 'ط = نط • ← → = حارة', pause: 'إيقاف' },
  en: { tapStart: 'Tap to start', how: 'Tap left or right to switch lanes. Tap the middle (or swipe up) to jump the yellow barriers. Grab coins and shields 🛡️', over: 'Crashed! 💥', coins: 'Coins', dist: 'Distance', newBest: 'New high score! 🎉', best: 'Best', hintBar: '↑/Space = jump • ← → = lane', pause: 'Pause' }
};
Hub.register({
  id: 'dash', icon: '⚡', color: ['#06b6d4', '#8b5cf6'],
  bind: { actions: [['left', { ar: 'حارة شمال', en: 'Lane left' }], ['right', { ar: 'حارة يمين', en: 'Lane right' }], ['jump', { ar: 'نط', en: 'Jump' }], ['pause', { ar: 'إيقاف', en: 'Pause' }]], defaults: { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', pause: 'p' } },
  keys: function (ctx, l) { var m = ctx.keymap(this.bind.defaults), K = Hub.kname, a = l === 'ar'; return [[K(m.left) + ' ' + K(m.right), a ? 'غيّر الحارة (A / D كمان)' : 'Switch lane (A / D too)'], [K(m.jump) + ' Space W', a ? 'نط' : 'Jump'], [K(m.pause) + ' Esc', a ? 'إيقاف' : 'Pause'], ['Enter', a ? 'ابدأ' : 'Start'], ['🖱', a ? 'دوس يمين / شمال / النص' : 'Click left / right / middle']]; },
  name: { ar: 'تاب تاب داش', en: 'Tap Tap Dash' }, desc: { ar: 'اجري، غيّر الحارة وانط', en: 'Run, switch lanes, jump' },
  stat: function (d) { return d.best ? '🏆 ' + d.best : ''; },
  create: function (ctx) {
    var t = function (k) { return S[ctx.lang()][k]; };
    var W = 360, Hh = 520, hy, py, cv, c;
    var scoreEl = H('b', null, '0'), bestEl = H('b', null, '0'), coinEl = H('b', null, '0');
    var hud = H('div', { class: 'mg-hud' }, H('div', { class: 'mg-stat' }, scoreEl, H('span', null, ctx.t(ctx.UI.score))), H('div', { class: 'mg-stat' }, bestEl, H('span', null, t('best'))), H('div', { class: 'mg-stat' }, coinEl, H('span', null, '🪙')));
    cv = H('canvas', { class: 'mg-cv', style: 'touch-action:none' });
    ctx.body.appendChild(hud); ctx.body.appendChild(cv); ctx.body.appendChild(H('div', { class: 'mg-hint' }, t('hintBar')));
    var Z = 46, K = .2;
    function sc(z) { return 1 / (1 + z * K); }
    var smin = sc(Z);
    function yOf(z) { return hy + (py - hy) * (sc(z) - smin) / (1 - smin); }
    var state = 'ready', objs, parts, time, speed, dist, coins, lane, px, jumpT, shield, nextRow, lastFree, off, shake, flash, score;
    function size() {
      if (ctx.pc) { W = Math.min(ctx.width() - 20, 980); Hh = Math.max(380, Math.min(ctx.H() - 160, Math.round(W * .6))); }
      else { W = Math.min(ctx.width() - 20, 420); Hh = Math.round(W * 1.5);
      if (ctx.standalone) Hh = Math.max(380, Math.min(Hh, window.innerHeight - 190)); }
      c = Hub.fit(cv, W, Hh, ctx.lite); hy = Hh * .2; py = Hh * .8; draw();
    }
    function laneW() { return ctx.pc ? Math.min(W * .27, Hh * .4) : W * .27; }
    function xOf(z, l) { return W / 2 + (l - 1) * laneW() * sc(z); }
    function reset() {
      objs = []; parts = []; time = 0; speed = 15; dist = 0; coins = 0; lane = 1; px = 1; jumpT = -1; shield = false; nextRow = 24; lastFree = 1; off = 0; shake = 0; flash = 0; score = 0;
      scoreEl.textContent = 0; coinEl.textContent = 0; bestEl.textContent = ctx.data.best || 0;
    }
    function spawnRow(z) {
      var r = Math.random();
      var free = lastFree; var q = Math.random(); if (q < .38) free = Math.max(0, Math.min(2, lastFree + (Math.random() < .5 ? -1 : 1))); else if (q < .45) free = Math.floor(Math.random() * 3);
      if (Math.abs(free - lastFree) > 1) free = 1;
      lastFree = free;
      var nb = 1 + (time > 12 && Math.random() < .5 ? 1 : 0);
      var others = [0, 1, 2].filter(function (l) { return l !== free; });
      if (nb === 1) others = [others[Math.floor(Math.random() * 2)]];
      others.forEach(function (l) { objs.push({ t: Math.random() < .35 ? 'bar' : 'block', l: l, z: z }); });
      if (r < .55) { var n = 3 + Math.floor(Math.random() * 3); for (var i = 0; i < n; i++) objs.push({ t: 'coin', l: free, z: z + 3 + i * 2.2 }); }
      else if (r < .6) objs.push({ t: 'shield', l: free, z: z + 4 });
    }
    function dashStart() { reset(); state = 'run'; ctx.closeOverlay(); ctx.snd('click'); }
    function showStart() {
      state = 'ready'; reset();
      ctx.overlay({ title: '⚡ ' + ctx.t({ ar: 'تاب تاب داش', en: 'Tap Tap Dash' }), text: t('how'), buttons: [{ label: t('tapStart'), fn: dashStart }] });
    }
    function go(dir) { if (state !== 'run') return; var nl = Math.max(0, Math.min(2, lane + dir)); if (nl !== lane) { lane = nl; ctx.snd('move'); ctx.vib(6); } }
    function jump() { if (state !== 'run' || jumpT >= 0) return; jumpT = 0; ctx.snd('jump'); }
    var g = null;
    ctx.on(cv, 'pointerdown', function (e) { e.preventDefault(); cv.setPointerCapture && cv.setPointerCapture(e.pointerId); g = { x: e.clientX, y: e.clientY, acted: false }; });
    ctx.on(cv, 'pointermove', function (e) {
      if (!g || g.acted) return; var dx = e.clientX - g.x, dy = e.clientY - g.y;
      if (dy < -26 && Math.abs(dy) > Math.abs(dx)) { jump(); g.acted = true; } else if (Math.abs(dx) > 28) { go(dx > 0 ? 1 : -1); g.acted = true; }
    });
    ctx.on(cv, 'pointerup', function (e) {
      if (!g) return; var acted = g.acted; g = null; if (acted || state !== 'run') return;
      var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
      if (x < .36) go(-1); else if (x > .64) go(1); else jump();
    });
    ctx.on(cv, 'pointercancel', function () { g = null; });
    ctx.on(window, 'keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      var KM = ctx.keymap(Hub.games.filter(function (x) { return x.id === 'dash'; })[0].bind.defaults), is = function (a) { return ctx.keyIs(e, KM[a]); }, k = e.key;
      if (is('left') || is('right') || is('jump') || k === ' ' || k === 'ArrowUp') e.preventDefault();
      if (state === 'ready' && (k === ' ' || k === 'Enter')) { dashStart(); return; }
      if (is('left') || k === 'a' || k === 'A') go(-1); else if (is('right') || k === 'd' || k === 'D') go(1);
      else if (is('jump') || k === ' ' || k === 'w' || k === 'W') jump(); else if (is('pause') || k === 'Escape') pause();
    });
    function pause() {
      if (state !== 'run') return; state = 'paused';
      ctx.overlay({ title: ctx.t(ctx.UI.paused), buttons: [{ label: ctx.t(ctx.UI.resume), fn: function () { state = 'run'; last = performance.now(); } }, { label: ctx.t(ctx.UI.again), cls: 'ghost', fn: function () { dashStart(); } }] });
    }
    function burst(x, y, col, n) { if (ctx.lite) n = Math.ceil(n / 3); for (var i = 0; i < n; i++) parts.push({ x: x, y: y, vx: (Math.random() - .5) * 240, vy: (Math.random() - .8) * 240, l: 1, c: col }); }
    function crash() {
      state = 'over'; shake = 1; ctx.snd('hit'); ctx.vib(250); var sx = px, X = xOf(0, sx); burst(X, py, '#fb7185', 28);
      var nb = ctx.setBest('best', score); ctx.save(); bestEl.textContent = ctx.data.best;
      ctx.after(function () { ctx.overlay({ title: t('over'), text: ctx.t(ctx.UI.score) + ': ' + score + '\n🪙 ' + coins + '   •   ' + (nb && score > 0 ? t('newBest') : t('best') + ': ' + ctx.data.best), buttons: [{ label: ctx.t(ctx.UI.again), fn: dashStart }, { label: ctx.t(ctx.UI.menu), cls: 'ghost', fn: ctx.exit }] }); }, 700);
    }
    function step(dt) {
      time += dt; speed = 15 + Math.min(17, time * .2); dist += speed * dt; off = (off + speed * dt) % 8;
      px += (lane - px) * Math.min(1, dt * 16);
      if (jumpT >= 0) { jumpT += dt; if (jumpT > .62) jumpT = -1; }
      nextRow -= speed * dt; if (nextRow <= 0) { spawnRow(Z); nextRow = Math.max(8, speed * .56) ; }
      objs.forEach(function (o) { o.z -= speed * dt; });
      var air = jumpT >= 0 && jumpT > .08 && jumpT < .54;
      for (var i = objs.length - 1; i >= 0; i--) {
        var o = objs[i];
        if (o.z < -2) { objs.splice(i, 1); continue; }
        if (Math.abs(o.z) < (o.t === 'coin' ? 1.1 : .9) && Math.abs(px - o.l) < .5) {
          if (o.t === 'coin') { coins++; ctx.snd('coin'); burst(xOf(0, o.l), py - 20, '#fde047', 6); objs.splice(i, 1); coinEl.textContent = coins; }
          else if (o.t === 'shield') { shield = true; ctx.snd('win'); burst(xOf(0, o.l), py - 20, '#60a5fa', 10); objs.splice(i, 1); }
          else if (o.t === 'bar' && air) { /* jumped over */ }
          else { if (shield) { shield = false; flash = 1; ctx.snd('hit'); ctx.vib(60); burst(xOf(0, o.l), py - 20, '#60a5fa', 16); objs.splice(i, 1); } else { crash(); return; } }
        }
      }
      score = Math.floor(dist / 4) + coins * 5; scoreEl.textContent = score;
    }
    function draw() {
      if (!c) return;
      var sx = 0, sy = 0; if (shake > 0) { sx = (Math.random() - .5) * 12 * shake; sy = (Math.random() - .5) * 12 * shake; shake = Math.max(0, shake - .04); }
      c.save(); c.translate(sx, sy); c.clearRect(-20, -20, W + 40, Hh + 40);
      var sky = c.createLinearGradient(0, 0, 0, hy + 30); sky.addColorStop(0, '#0b1030'); sky.addColorStop(1, '#5b21b6'); c.fillStyle = sky; c.fillRect(-20, -20, W + 40, hy + 50);
      c.fillStyle = '#fb7185'; c.beginPath(); c.arc(W / 2, hy - 6, W * .13, Math.PI, 0); c.fill();
      c.fillStyle = '#0a0e22'; c.fillRect(-20, hy, W + 40, Hh);
      // track
      var tl = xOf(Z, -.5) , tr = xOf(Z, 2.5), bl = xOf(-1.2, -.5), br = xOf(-1.2, 2.5), yb = yOf(-1.2);
      var tg = c.createLinearGradient(0, hy, 0, Hh); tg.addColorStop(0, '#1e1b4b'); tg.addColorStop(1, '#312e81');
      c.fillStyle = tg; c.beginPath(); c.moveTo(tl, hy); c.lineTo(tr, hy); c.lineTo(br, yb); c.lineTo(bl, yb); c.closePath(); c.fill();
      // stripes
      for (var z = -8 + (8 - off % 8); z < Z; z += 8) { var z0 = z - off % 8 * 0; }
      for (var k = 0; k < 8; k++) {
        var zz = k * 6 - (off % 6 === off ? off : off % 6) ; zz = ((k * 6 - (dist % 6)) + 60) % 60 - 4;
        if (zz < -1 || zz > Z) continue; var yy = yOf(zz), x1 = xOf(zz, -.5), x2 = xOf(zz, 2.5), th = Math.max(2, yOf(zz - 1) - yy);
        c.fillStyle = 'rgba(255,255,255,.06)'; c.fillRect(x1, yy - th * .5, x2 - x1, th * .5 + 1);
      }
      c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 2;
      [.5, 1.5].forEach(function (l) { c.beginPath(); c.moveTo(xOf(Z, l), hy); c.lineTo(xOf(-1.2, l), yb); c.stroke(); });
      c.strokeStyle = '#22d3ee'; c.lineWidth = 3; if (!ctx.lite) { c.shadowColor = '#22d3ee'; c.shadowBlur = 12; }
      c.beginPath(); c.moveTo(tl, hy); c.lineTo(bl, yb); c.moveTo(tr, hy); c.lineTo(br, yb); c.stroke(); c.shadowBlur = 0;
      // objects far to near
      var list = (objs || []).slice().sort(function (a, b) { return b.z - a.z; });
      list.forEach(function (o) { if (o.z > Z || o.z < -1.9) return; drawObj(o); });
      drawPlayer();
      parts = (parts || []).filter(function (p) { return p.l > 0; });
      parts.forEach(function (p) { p.x += p.vx * .016; p.y += p.vy * .016; p.vy += 9; p.l -= .03; c.globalAlpha = Math.max(0, p.l); c.fillStyle = p.c; c.fillRect(p.x - 3, p.y - 3, 6, 6); c.globalAlpha = 1; });
      if (flash > 0) { c.fillStyle = 'rgba(96,165,250,' + flash * .35 + ')'; c.fillRect(-20, -20, W + 40, Hh + 40); flash = Math.max(0, flash - .05); }
      c.restore();
    }
    function drawObj(o) {
      var s = sc(o.z), x = xOf(o.z, o.l), y = yOf(o.z), u = laneW() * .72 * s, fade = Math.min(1, (Z - o.z) / 8);
      c.save(); c.globalAlpha = fade;
      if (o.t === 'block') {
        c.fillStyle = '#e11d48'; Hub.rrect(c, x - u / 2, y - u, u, u, u * .12); c.fill();
        c.fillStyle = '#fb7185'; c.beginPath(); c.moveTo(x - u / 2, y - u); c.lineTo(x + u / 2, y - u); c.lineTo(x + u * .4, y - u * 1.18); c.lineTo(x - u * .4, y - u * 1.18); c.closePath(); c.fill();
        c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x - u * .35, y - u * .85, u * .7, u * .12);
      } else if (o.t === 'bar') {
        var bh = u * .34, bw = u * 1.25; c.fillStyle = '#facc15'; Hub.rrect(c, x - bw / 2, y - bh, bw, bh, bh * .3); c.fill();
        c.fillStyle = '#1f2937'; for (var i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(x + i * bw * .2 - bw * .06, y); c.lineTo(x + i * bw * .2 + bw * .04, y - bh); c.lineTo(x + i * bw * .2 + bw * .1, y - bh); c.lineTo(x + i * bw * .2, y); c.fill(); }
      } else if (o.t === 'coin') {
        var r = u * .24, wob = Math.abs(Math.cos(o.z * .5 + (time || 0) * 5)) * .7 + .3;
        c.fillStyle = '#fbbf24'; c.beginPath(); c.ellipse(x, y - u * .5, r * wob, r, 0, 0, 7); c.fill(); c.strokeStyle = '#fef3c7'; c.lineWidth = Math.max(1, r * .18); c.stroke();
      } else {
        var r2 = u * .3; c.fillStyle = 'rgba(96,165,250,.35)'; c.strokeStyle = '#60a5fa'; c.lineWidth = Math.max(2, r2 * .2);
        c.beginPath(); c.arc(x, y - u * .55, r2, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.font = '700 ' + Math.round(r2 * 1.2) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🛡', x, y - u * .55);
      }
      c.restore();
    }
    function drawPlayer() {
      var x = xOf(0, px), y = py, u = laneW() * .72, jh = 0;
      if (jumpT >= 0) { var q = jumpT / .62; jh = Math.sin(q * Math.PI) * u * .9; }
      c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(x, y + 2, u * .32 * (1 - jh / (u * 2)), u * .1, 0, 0, 7); c.fill();
      var cy = y - u * .42 - jh, r = u * .34;
      if (state !== 'over') {
        if (!ctx.lite) { c.shadowColor = '#22d3ee'; c.shadowBlur = 16; }
        var tr = c.createLinearGradient(x, cy, x, cy + u * 1.4); tr.addColorStop(0, 'rgba(34,211,238,.5)'); tr.addColorStop(1, 'rgba(34,211,238,0)'); c.fillStyle = tr; c.beginPath(); c.moveTo(x - r * .6, cy); c.lineTo(x + r * .6, cy); c.lineTo(x, cy + u * 1.4); c.fill();
        var gr = c.createRadialGradient(x - r * .3, cy - r * .3, r * .1, x, cy, r); gr.addColorStop(0, '#fff'); gr.addColorStop(.4, '#67e8f9'); gr.addColorStop(1, '#0891b2'); c.fillStyle = gr; c.beginPath(); c.arc(x, cy, r, 0, 7); c.fill(); c.shadowBlur = 0;
        c.fillStyle = '#0f172a'; c.beginPath(); c.arc(x - r * .32, cy - r * .05, r * .13, 0, 7); c.arc(x + r * .32, cy - r * .05, r * .13, 0, 7); c.fill();
        if (shield) { c.strokeStyle = 'rgba(96,165,250,.9)'; c.lineWidth = 3; c.beginPath(); c.arc(x, cy, r * 1.45, 0, 7); c.stroke(); c.fillStyle = 'rgba(96,165,250,.15)'; c.fill(); }
      }
    }
    var last = performance.now();
    ctx.raf(function (ts) {
      var dt = Math.min(.05, (ts - last) / 1000); last = ts;
      if (state === 'run') step(dt); else if (parts && parts.length) { }
      draw();
    });
    reset(); size(); showStart();
    return { resize: size, pause: pause, destroy: function () {} };
  }
});
})();

window.MiniHubApp={init:function(m,o){return window.MiniHub.init(m,o);}};
