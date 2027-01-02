/* /tools/timecard — タイムカード集計・残業時間計算表（画面）
 * 計算と、その根拠・決めごとは timecard-calc.js。変形労働時間制・フレックスには対応しない。
 *
 * 入れ方: カレンダーで働いた日を選ぶ → いつもの時刻を1回入れる（選んだ日すべてに入る）→ 違う日だけ直す。
 *   日ごとの記録には「いつもと違う項目」だけを持つ。いつもの時刻を変えても、直した項目は残る。
 * 保存: 入力はサーバーには送らない。この端末の localStorage（KEY）にだけ自動で保存する。氏名は保存しない。
 *   無料ツールは業務データを localStorage に置かない決まりだが、1か月分を途中から続けられるよう、このツールだけ例外にしている
 *   （docs/tools-2026-11.md の変更履歴 2027-01-02）。消すボタンを必ず画面に出すこと。
 */
(function () {
  'use strict';
  var T = window.NTOOLS, C = window.NTIMECARD, $ = T.$, esc = T.esc, fmt = T.fmt, hhmm = C.hhmm;
  var KIND = 'tools-timecard', KEY = 'nq_timecard_v1', DOW = '日月火水木金土', KEYS = ['i', 'o', 'b', 'n'];
  var ERR = {
    empty: '時刻が入っていません。', in: '出勤が入っていません。', out: '退勤が入っていません。',
    inBad: '出勤が読めません。例：900、9:00', outBad: '退勤が読めません。例：1800、18:00',
    brk: '休憩が入っていません。無い日は 0 を入れてください。', brkBad: '休憩が読めません。分の数字で入れてください。',
    same: '出勤と退勤が同じ時刻です。', long: '勤務が24時間を超えています。', brkLong: '休憩が勤務時間より長いです。'
  };
  var now = null; // いまの集計（sync のたびに入れ替わる）
  var rowsEl = $('#rows'), calEl = $('#cal'), noteEl = $('#note'), resEl = $('#result'), bi = $('#bi'), bo = $('#bo');

  // 押すものの文字は、作り直さずその場で書き換える。欄から出た拍子に描き直しが入っても、押したことが消えないようにするため
  // （Safari は、押し始めた場所の文字が作り直されると click を出さない）
  function setText(el, t) { var n = el.firstChild; if (n && n.nodeType === 3 && !n.nextSibling) { if (n.data !== t) n.data = t; } else el.textContent = t; }
  // 欄を出たときの描き直しは、押している指（ボタン）が離れてからにする。知らせの行が出て位置がずれると、押し始めた物と離した所が食い違い、押したことにならない
  var pressing = false, waiting = false;
  function later() { if (pressing) waiting = true; else setTimeout(sync, 0); }
  document.addEventListener('pointerdown', function () { pressing = true; }, true);
  ['pointerup', 'pointercancel'].forEach(function (t) { document.addEventListener(t, function () { pressing = false; if (waiting) { waiting = false; setTimeout(sync, 0); } }, true); });
  // ボタンを押したら、打ちかけの欄を先に取り込む。iPhone では、ボタンを押しても欄から出ないことがある
  document.addEventListener('click', function (e) {
    var el = document.activeElement; if (el && el.matches && el.matches('.est-main input') && e.target !== el && e.target.closest('button')) el.blur();
  }, true);

  // ---------- 入力の記録（月ごと） ----------
  // months['2026-12'] = { base:{i,o,b,n}, std, hol, wage, days:{ '5':{ on:1, o:'20:00' } } }
  var store = { v: 1, ym: '', months: {} }, canSave = true, saveTimer = 0, undo = null, asked = false;
  function pad(n) { return String(n).padStart(2, '0'); }
  function ymOf(y, m) { var d = new Date(y, m - 1, 1); return d.getFullYear() + '-' + pad(d.getMonth() + 1); }
  function str(x) { return typeof x === 'string' || typeof x === 'number' ? String(x).slice(0, 8) : ''; }
  function cleanMonth(m) {
    m = m || {}; var b = m.base || {}, out = { base: {}, std: str(m.std) || '480', hol: /^[0-6]$/.test(m.hol) ? String(m.hol) : '0', wage: str(m.wage), days: {} };
    KEYS.forEach(function (k) { out.base[k] = str(b[k]); });
    Object.keys(m.days || {}).forEach(function (d) {
      var x = m.days[d]; if (!/^([1-9]|[12]\d|3[01])$/.test(d) || !x) return;
      var y = out.days[d] = { on: x.on ? 1 : 0 }; KEYS.forEach(function (k) { if (x[k] != null) y[k] = str(x[k]); });
    });
    return out;
  }
  function picked(m) { return m ? Object.keys(m.days).filter(function (d) { return m.days[d].on; }).map(Number).sort(function (a, b) { return a - b; }) : []; }
  function load() {
    try {
      var j = JSON.parse(window.localStorage.getItem(KEY) || 'null'); if (!j || j.v !== 1 || !j.months) return;
      Object.keys(j.months).forEach(function (k) { if (/^\d{4}-(0[1-9]|1[0-2])$/.test(k)) store.months[k] = cleanMonth(j.months[k]); });
      if (store.months[j.ym]) store.ym = j.ym;
    } catch (_) { /* 読めない保存は使わない */ }
  }
  function saveNow() {
    clearTimeout(saveTimer); saveTimer = 0;
    var keep = {}; Object.keys(store.months).forEach(function (k) { var m = store.months[k]; if (picked(m).length || (k === store.ym && (m.base.i || m.base.o || m.base.b))) keep[k] = m; });
    try {
      if (Object.keys(keep).length) window.localStorage.setItem(KEY, JSON.stringify({ v: 1, ym: store.ym, months: keep })); else window.localStorage.removeItem(KEY);
    } catch (_) { canSave = false; }
    if (!canSave) $('#saved').textContent = 'このブラウザでは自動保存が使えません。集計が終わったら、印刷かCSVで残してください。';
  }
  function save() { clearTimeout(saveTimer); saveTimer = setTimeout(saveNow, 250); }
  window.addEventListener('pagehide', function () { if (saveTimer) saveNow(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden && saveTimer) saveNow(); });

  function cur() { return store.months[store.ym]; }
  var born = ''; // 開いただけの月の中身。このままの月は、ほかの月へ移るときに捨てる
  function open(ym) {
    var p = cur() || store.months[Object.keys(store.months).sort().pop()];
    if (cur() && store.ym !== ym && JSON.stringify(cur()) === born) delete store.months[store.ym];
    born = '';
    if (!store.months[ym]) { store.months[ym] = cleanMonth(p ? { base: p.base, std: p.std, hol: p.hol, wage: p.wage } : null); born = JSON.stringify(store.months[ym]); } // 新しい月は、いつもの時刻と決まりを引き継ぐ
    store.ym = ym;
  }
  function Y() { return Number(store.ym.slice(0, 4)); }
  function M() { return Number(store.ym.slice(5)); }
  function dow(d) { return new Date(Y(), M() - 1, d).getDay(); }
  function lastDay() { return new Date(Y(), M(), 0).getDate(); }
  function val(d, k) { var x = cur().days[d]; return x && x[k] != null ? x[k] : cur().base[k]; }
  function isOwn(d) { var x = cur().days[d] || {}; return KEYS.some(function (k) { return x[k] != null; }); }
  function setDay(d, k, v) { var x = cur().days[d]; if (!x) return; if (v === cur().base[k]) delete x[k]; else x[k] = v; }
  function pick(d, on) { var x = cur().days[d]; if (x) x.on = on ? 1 : 0; else if (on) cur().days[d] = { on: 1 }; }

  // 欄の文字を、そろえた形にする（読めないものは、そのまま残して知らせる）
  function normTime(s) { var t = C.parseTime(s); return t === null ? '' : isNaN(t) ? String(s).trim().slice(0, 8) : hhmm(t); }
  function normBreak(s) { var t = C.parseBreak(s); return t === null ? '' : isNaN(t) ? String(s).trim().slice(0, 8) : String(t); }
  function norm(k, s) { return k === 'i' || k === 'o' ? normTime(s) : normBreak(s); }
  // 打っている途中で計算してよい形か。「180」は「1800」の途中かもしれないので待つ
  function done(k, s) { var t = String(s).normalize('NFKC').trim(); return k === 'i' || k === 'o' ? /^(\d{4}|[5-9]\d{2}|\d{1,2}:\d{2})$/.test(t) && !isNaN(C.parseTime(t)) : /^\d{1,3}$/.test(t); }

  function compute() {
    var m = cur(), list = [], bad = [], by = {};
    picked(m).forEach(function (d) {
      if (d > lastDay()) return;
      var r = C.readShift(val(d, 'i'), val(d, 'o'), val(d, 'b'), val(d, 'n')); r.d = d; by[d] = r; (r.ok ? list : bad).push(r);
    });
    var c = C.calcMonth({ y: Y(), m: M(), hol: Number(m.hol), std: Number(m.std) || 480, wage: wageOf(m) }, list);
    c.rows.forEach(function (r) { by[r.d].r = r; });
    c.by = by; c.bad = bad; c.n = list.length + bad.length; c.wage = wageOf(m);
    return c;
  }
  function blank(r) { return /^(empty|in|out|brk)$/.test(r.err); }
  function badWord(list) { return list.every(blank) ? '未入力' : '要確認'; } // 空なだけなら未入力、読めないものが混ざれば要確認
  function wageOf(m) { var w = T.num(m.wage); return w > 0 ? Math.round(w) : 0; }

  // ---------- 選択肢のボタンと「ほか」の欄 ----------
  // o: { items: function → [[値, 文字]], get, set, ph, unit, aria, show(値)→欄の文字, read(欄の文字)→値 }
  function choices(box, o) {
    var other = false, wrap = T.el('span', 'tc-other'), input;
    wrap.innerHTML = '<input type="text" inputmode="numeric" maxlength="6" autocomplete="off">' + (o.unit ? '<span>' + esc(o.unit) + '</span>' : '');
    input = wrap.firstChild; input.placeholder = o.ph; input.setAttribute('aria-label', o.aria);
    function isOther() { var v = o.get(); return other || (v !== '' && !o.items().some(function (x) { return x[0] === v; })); }
    function paint() {
      var v = o.get(), ot = isOther(), list = o.items().concat([['*', 'ほか']]);
      if (box.children.length !== list.length + 1) {
        box.innerHTML = list.map(function (x) { return '<button type="button" data-v="' + esc(x[0]) + '"></button>'; }).join(''); box.appendChild(wrap);
      }
      list.forEach(function (x, k) { var b = box.children[k]; setText(b, x[1]); b.setAttribute('aria-pressed', x[0] === '*' ? ot : !ot && x[0] === v); });
      wrap.hidden = !ot; if (document.activeElement !== input) input.value = ot ? o.show(v) : '';
    }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.v === '*') { other = true; paint(); input.focus(); return; }
      other = false; o.set(b.dataset.v); sync();
    });
    input.addEventListener('input', function () { var v = o.read(input.value); if (v !== null) { o.set(v); sync(); } });
    input.addEventListener('blur', function () { var v = o.read(input.value, true); if (v !== null) o.set(v); input.value = o.show(o.get()); later(); });
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') input.blur(); });
    return paint;
  }
  var baseNow = null; // いつもの時刻を読んだ結果
  function minutes(s) { var b = C.parseBreak(s); return b === null || isNaN(b) ? null : String(b); }
  var paintBrk = choices($('#brk'), {
    items: function () { return [['0', 'なし'], ['45', '45分'], ['60', '60分']]; }, ph: '例：90', unit: '分', aria: '休憩（分）',
    get: function () { return cur().base.b; }, set: function (v) { cur().base.b = v; step('time'); }, show: function (v) { return v; }, read: minutes
  });
  var paintNbrk = choices($('#nbrk'), {
    items: function () { return [['0', 'なし'], ['all', '全部（' + cur().base.b + '分）']]; }, ph: '例：30', unit: '分', aria: '22時から5時にとった休憩（分）',
    get: function () { return cur().base.n; }, set: function (v) { cur().base.n = v; }, show: function (v) { return baseNow && baseNow.ok && v !== '' ? String(baseNow.n) : ''; }, read: minutes
  });
  var paintStd = choices($('#std'), {
    items: function () { return [['480', '8時間'], ['465', '7時間45分'], ['450', '7時間30分'], ['420', '7時間']]; }, ph: '例：6:30', unit: '', aria: '1日の所定労働時間（時間:分）',
    get: function () { return cur().std; }, set: function (v) { cur().std = v; $('#stdmsg').hidden = true; }, show: function (v) { return hhmm(Number(v)); },
    read: function (s, leaving) { // 「630」「6:30」「6.5」のどれでも 6時間30分。範囲の外の知らせは、欄を出るときだけ出す
      var t = String(s).normalize('NFKC').trim(), v = /^\d\.\d+$/.test(t) ? Math.round(Number(t) * 60) : C.parseTime(t), ng = v !== null && !(v >= 60 && v <= 480);
      if (ng && leaving) { $('#stdmsg').hidden = false; $('#stdmsg').textContent = '1〜8時間の間で入れてください。'; } return v === null || ng ? null : String(v);
    }
  });

  // ---------- カレンダー ----------
  var today = new Date(), thisYm = ymOf(today.getFullYear(), today.getMonth() + 1), prevYm = ymOf(today.getFullYear(), today.getMonth());
  function renderCal() {
    var hol = Number(cur().hol), first = dow(1), last = lastDay(), title = Y() + '年' + M() + '月';
    $('#months').innerHTML = [[prevYm, '先月'], [thisYm, '今月']].map(function (x) { return '<button type="button" data-ym="' + x[0] + '" aria-pressed="' + (x[0] === store.ym) + '">' + x[1] + '（' + Number(x[0].slice(5)) + '月）</button>'; }).join('');
    var h = '<div class="cal__bar"><button type="button" class="cal__nav" data-go="-1" aria-label="前の月">‹</button><b>' + title + '</b><button type="button" class="cal__nav" data-go="1" aria-label="次の月">›</button></div><div class="cal__grid cal__dow">';
    for (var w = 0; w < 7; w++) h += '<button type="button" data-w="' + w + '"' + (w === hol ? ' class="hol"' : '') + '><span>' + DOW.charAt(w) + '<span class="sr">曜日をまとめて選ぶ</span></span>' + (w === hol ? '<small>法休</small>' : '') + '</button>';
    h += '</div><div class="cal__grid" id="days" role="group" aria-label="' + title + 'の働いた日">';
    for (var k = 0; k < first; k++) h += '<span></span>';
    for (var d = 1; d <= last; d++) h += '<button type="button" class="cal__d' + (dow(d) === hol ? ' hol' : '') + '" data-d="' + d + '" aria-pressed="false" tabindex="' + (d === 1 ? 0 : -1) + '"><b>' + d + '<span class="sr">日 ' + DOW.charAt(dow(d)) + '曜日' + (dow(d) === hol ? ' 法定休日' : '') + '</span></b><small></small></button>';
    calEl.innerHTML = h + '</div>';
  }
  function paintCal(c) {
    calEl.querySelectorAll('.cal__d').forEach(function (b) {
      var d = Number(b.dataset.d), r = c.by[d], ng = !!r && !r.ok && (c.rows.length > 0 || !blank(r)), t = r && r.ok ? hhmm(r.r.work) : ng ? badWord([r]) : '';
      b.setAttribute('aria-pressed', r ? 'true' : 'false'); setText(b.lastChild, t); b.classList.toggle('is-ng', ng);
    });
    calEl.querySelectorAll('.cal__dow button').forEach(function (b) { b.setAttribute('aria-pressed', column(Number(b.dataset.w)).every(function (d) { return c.by[d]; }) ? 'true' : 'false'); });
  }
  function column(w) { var out = []; for (var d = 1; d <= lastDay(); d++) if (dow(d) === w) out.push(d); return out; }
  function toMonth(ym) { open(ym); rebuild(); }

  $('#months').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { toMonth(b.dataset.ym); var n = $('#months [data-ym="' + store.ym + '"]'); if (n) n.focus({ preventScroll: true }); } });
  calEl.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.go) { var go = b.dataset.go; toMonth(ymOf(Y(), M() + Number(go))); calEl.querySelector('[data-go="' + go + '"]').focus({ preventScroll: true }); return; }
    if (b.dataset.w) { var ds = column(Number(b.dataset.w)), all = ds.every(function (d) { return (cur().days[d] || {}).on; }); ds.forEach(function (d) { pick(d, !all); }); } else {
      var d = Number(b.dataset.d); pick(d, !(cur().days[d] || {}).on); roam(b);
    }
    step('days'); renderRows(); sync();
  });
  // カレンダーの中は矢印キーで動く（Tab は1回で抜けられるようにする）
  function roam(b) { calEl.querySelectorAll('.cal__d').forEach(function (x) { x.tabIndex = x === b ? 0 : -1; }); }
  calEl.addEventListener('keydown', function (e) {
    var mv = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key], b = e.target.closest('.cal__d'); if (!mv || !b) return;
    var n = calEl.querySelector('.cal__d[data-d="' + (Number(b.dataset.d) + mv) + '"]'); e.preventDefault(); if (n) { roam(n); n.focus(); }
  });
  $('#weekdays').addEventListener('click', function () { for (var d = 1; d <= lastDay(); d++) if (dow(d) % 6 && dow(d) !== Number(cur().hol)) pick(d, 1); step('days'); renderRows(); sync(); });
  $('#none').addEventListener('click', function () {
    var n = picked(cur()).length; if (!n) return;
    stash(n + '日の選択をはずしました。'); picked(cur()).forEach(function (d) { pick(d, 0); }); renderRows(); sync();
  });

  // ---------- いつもの時刻 ----------
  [bi, bo].forEach(function (el) {
    var k = el.dataset.base;
    function take() { var v = norm(k, el.value); if (v !== cur().base[k]) { cur().base[k] = v; step('time'); } }
    el.addEventListener('input', function () { if (done(k, el.value)) { take(); sync(); } });
    el.addEventListener('blur', function () { take(); el.value = cur().base[k]; later(); }); // change を待たず、欄を出たら必ず取り込む
    el.addEventListener('keydown', function (e) { if (e.key !== 'Enter') return; e.preventDefault(); if (k === 'i') bo.focus(); else bo.blur(); });
  });
  // 欄に入ったら中身を全部選び、消さずにそのまま打ち直せるようにする。もう一度押すか矢印で動けば、途中から直せる。
  // スマホでは選んだ状態が外れることがあるので、そのときは最初の1文字で中身を入れ替える。
  // （beforeinput の中で value を書き換えて続きをブラウザに任せると、Safari では打った1文字目が消える。必ず preventDefault して自分で入れる）
  var fresh = null;
  function allPicked(el) { return el.selectionStart === 0 && el.selectionEnd === el.value.length; }
  document.addEventListener('focusin', function (e) {
    var el = e.target, v = el.value; fresh = null; if (!el.matches || !el.matches('.tc-time input, .tc-row input, .tc-other input')) return;
    fresh = el; setTimeout(function () { if (fresh === el && el.value === v) el.setSelectionRange(0, v.length); }, 0);
  });
  document.addEventListener('beforeinput', function (e) {
    var el = fresh; fresh = null;
    if (!el || e.target !== el || e.inputType !== 'insertText' || !e.data || e.isComposing || !e.cancelable || allPicked(el)) return;
    e.preventDefault(); el.value = e.data; el.setSelectionRange(e.data.length, e.data.length); el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  document.addEventListener('pointerdown', function (e) { if (e.target === document.activeElement) fresh = null; });
  document.addEventListener('keydown', function (e) { if (/^(Arrow(Left|Right)|Home|End)$/.test(e.key)) fresh = null; });

  // ---------- 日ごとの表 ----------
  function renderRows() {
    var ds = picked(cur()).filter(function (d) { return d <= lastDay(); });
    $('#rowhead').hidden = !ds.length; $('#rowempty').hidden = !!ds.length;
    rowsEl.innerHTML = ds.map(function (d) {
      var f = function (k, label, ph) { return '<input type="text" inputmode="numeric" enterkeyhint="next" data-k="' + k + '" maxlength="8" autocomplete="off" placeholder="' + ph + '" aria-label="' + d + '日の' + label + '" aria-describedby="m' + d + '">'; };
      return '<div class="tc-row' + (dow(d) === Number(cur().hol) ? ' hol' : '') + '" data-d="' + d + '"><div class="d"><b>' + d + '(' + DOW.charAt(dow(d)) + ')</b><small></small></div>' + f('i', '出勤', '出勤') + f('o', '退勤', '退勤') + f('b', '休憩（分）', '休憩') +
        '<button type="button" class="tc-link tc-back" aria-label="' + d + '日をいつもの時刻に戻す" hidden>戻す</button>' +
        '<div class="tc-sub" hidden><p class="tc-msg" id="m' + d + '" hidden></p><button type="button" class="tc-link tc-del" hidden>この日をはずす</button><p class="tc-info" hidden></p><label class="tc-n" hidden>22時〜5時の休憩 ' + f('n', '22時から5時にとった休憩（分）', '0') + ' 分</label></div></div>';
    }).join('');
  }
  // 欄に出す文字。深夜の休憩は、その勤務でありうる範囲に収めた分を出す
  function shown(d, k) { if (k !== 'n') return val(d, k); var r = now && now.by[d], v = val(d, 'n'); return v === '' ? '' : r && r.ok ? String(r.n) : v === 'all' ? val(d, 'b') : v; }
  function paintRows(c) {
    var base = cur().base;
    rowsEl.querySelectorAll('.tc-row').forEach(function (row) {
      var d = Number(row.dataset.d), r = c.by[d], x = cur().days[d] || {}, active = row.contains(document.activeElement); if (!r) return;
      var sm = row.querySelector('.d small'); sm.textContent = r.ok ? '計 ' + hhmm(r.r.work) : '';
      row.querySelector('.tc-back').hidden = !(isOwn(d) && (base.i || base.o));
      // 不備の知らせ。まだ何も入れていない行には、集計表を見ようとするまで出さない（休憩をまだ選んでいないことは Step 2 で知らせる）
      var show = !r.ok && !active && (r.err === 'empty' ? x.i === '' || x.o === '' || (asked && c.rows.length > 0) : r.err !== 'brk' || x.b === '');
      row.querySelectorAll('input').forEach(function (el) {
        var k = el.dataset.k, v = shown(d, k); if (k === 'n' && r.ok) el.placeholder = String(r.n);
        if (el !== document.activeElement && el.value !== v) el.value = v;
        el.classList.toggle('is-own', x[k] != null && base[k] !== '');
        el.setAttribute('aria-invalid', show && ({ i: /^in|same|long/, o: /^out|same|long/, b: /^brk/ }[k] || /$^/).test(r.err) ? 'true' : 'false');
      });
      var msg = row.querySelector('.tc-msg'); msg.hidden = !show; msg.textContent = show ? ERR[r.err] : '';
      row.querySelector('.tc-del').hidden = !(show && r.err === 'empty');
      var info = []; if (r.ok && isOwn(d) && r.rolled) info.push('翌日の' + hhmm(r.o % 1440) + 'までとして計算');
      if (r.ok && r.r.split) info.push(r.r.split === 'in' ? '0時からは法定休日' : '0時までが法定休日');
      var inf = row.querySelector('.tc-info'); inf.hidden = !info.length; inf.textContent = info.join('。') + (info.length ? '。' : '');
      var nb = !!(r.ok && r.nMin < r.nMax && (x.i != null || x.o != null || x.b != null || x.n != null)); row.querySelector('.tc-n').hidden = !nb;
      row.querySelector('.tc-sub').hidden = !show && !info.length && !nb;
    });
  }
  function commit(el) {
    var d = Number(el.closest('.tc-row').dataset.d), k = el.dataset.k, v = norm(k, el.value);
    if (!cur().days[d] || el.value === shown(d, k)) return; // 触っていなければ、いつもの時刻に付いていくまま
    if (v !== val(d, k)) { setDay(d, k, v); step('fix'); }
  }
  rowsEl.addEventListener('input', function (e) { var el = e.target; if (done(el.dataset.k, el.value)) { commit(el); sync(); } });
  rowsEl.addEventListener('focusout', function (e) { if (e.target.dataset.k) commit(e.target); later(); }); // 知らせは、次の欄へ移り終えてから出す
  rowsEl.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; var d = Number(b.closest('.tc-row').dataset.d), x = cur().days[d];
    if (b.classList.contains('tc-back')) { KEYS.forEach(function (k) { delete x[k]; }); sync(); if (!e.detail) b.closest('.tc-row').querySelector('input').focus(); } // キーボードで押したときだけ欄へ。指だとスマホのキーボードが開くため
    if (b.classList.contains('tc-del')) { KEYS.forEach(function (k) { delete x[k]; }); pick(d, 0); renderRows(); sync(); }
  });
  // Enter: 出勤 → 退勤 → 次の日の出勤。上下の矢印: 同じ列の前後の日
  rowsEl.addEventListener('keydown', function (e) {
    var el = e.target, row = el.closest('.tc-row'), k = el.dataset.k, to = null; if (!k) return;
    if (e.key === 'Enter') to = k === 'i' ? row.querySelector('[data-k="o"]') : row.nextElementSibling && row.nextElementSibling.querySelector('[data-k="i"]');
    else if (e.key === 'ArrowDown') to = row.nextElementSibling && row.nextElementSibling.querySelector('[data-k="' + k + '"]');
    else if (e.key === 'ArrowUp') to = row.previousElementSibling && row.previousElementSibling.querySelector('[data-k="' + k + '"]');
    else return;
    e.preventDefault(); if (to) to.focus(); else if (e.key === 'Enter') el.blur();
  });

  // ---------- 会社の決まり ----------
  $('#holiday').addEventListener('change', function () { cur().hol = this.value; renderCal(); renderRows(); sync(); });
  $('#wage').addEventListener('input', function () { cur().wage = this.value.trim().slice(0, 8); sync(); });
  $('#name').addEventListener('input', function () { sync(); });

  // ---------- やり直し・消去 ----------
  // 消したことは画面の下に重ねて知らせる（ページの途中に差し込むと、カレンダーの位置が動いて押し間違える）。次に何か入れるまで出しておく
  var toast = $('#toast');
  function stash(text) {
    var name = $('#name').value; undo = JSON.stringify(store); noteEl.hidden = true;
    toast.innerHTML = '<span>' + esc(text) + '</span><button type="button">元に戻す</button>'; toast.hidden = false;
    toast.querySelector('button').addEventListener('click', function () { if (undo) { store = JSON.parse(undo); born = ''; $('#name').value = name; forget(); rebuild(); } });
  }
  function forget() { undo = null; toast.hidden = true; }
  function clearMonth() {
    var b = cur().base; if (!picked(cur()).length && !b.i && !b.o && !b.b) return;
    stash(Y() + '年' + M() + '月の入力を消しました。'); store.months[store.ym] = cleanMonth(null); born = JSON.stringify(cur()); asked = false; $('#name').value = ''; rebuild(); saveNow(); // 氏名も空にする。次の人の表に、前の人の氏名が残らないように
  }
  $('#clear').addEventListener('click', clearMonth);
  $('#clearall').addEventListener('click', function () { stash('保存していたすべての月の入力を消しました。'); var ym = store.ym; store.months = {}; open(ym); asked = false; $('#name').value = ''; rebuild(); saveNow(); });

  // ---------- いまの合計（PCは右、スマホは下の帯） ----------
  // 次にすることを1つだけ返す: [ボタンの文字, 押したときの動き]
  function nextStep(c) {
    var b = cur().base;
    if (!c.n) return null;
    if (c.rows.length) return ['集計表を見る', openResult];
    if (b.b === '' && noBreak(c)) return ['休憩を選ぶ', function () { toTime($('#brk button')); }];
    if (!b.i || !b.o) return ['時刻を入れる', function () { toTime(b.i ? bo : bi); }];
    return ['時刻を直す', function () { goFix(now); }];
  }
  // 下の帯に隠れないよう、Step 2 を画面の上にそろえてから欄に入る
  function toTime(el) { $('#step-time').scrollIntoView({ behavior: 'smooth', block: 'start' }); el.focus({ preventScroll: true }); }
  function noBreak(c) { return c.bad.some(function (r) { return r.err === 'brk'; }); }
  function goFix(c) {
    var r = c.bad[0]; if (!r) return; var row = rowsEl.querySelector('.tc-row[data-d="' + r.d + '"]'), k = /^out/.test(r.err) ? 'o' : /^brk/.test(r.err) ? 'b' : 'i';
    row.querySelector('[data-k="' + k + '"]').focus({ preventScroll: true }); row.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  function badDays(c) { return c.bad.map(function (r) { return r.d + '日'; }).join('・'); }
  // 右の箱と下の帯のボタンは作り直さず、文字だけ書き換える。時刻を打った直後に押すと、欄を出た時点で描き直しが入り、作り直すと押したことが消えるため
  var barEl = $('#livebar'), goNext = null;
  function paintLive(c) {
    var t = c.tot, head = M() + '月の合計', nx = nextStep(c), has = c.rows.length > 0, ng = has && c.bad.length > 0;
    var wait = !nx ? '' : nx[0] === '休憩を選ぶ' ? '休憩を選ぶと合計が出ます。' : '時刻を入れると合計が出ます。';
    goNext = nx && nx[1];
    $('#live-head').textContent = head;
    $('#live-sum').innerHTML = has ? '<p class="est-live__big">' + hhmm(t.work) + '</p><p class="est-live__sub">' + t.days + '日分</p><dl class="tc-live">' +
      [['法定外', t.over], ['深夜', t.night + t.holn], ['法定休日', t.hol]].map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + hhmm(x[1]) + '</dd></div>'; }).join('') + (c.wage ? '<div><dt>概算</dt><dd>¥' + fmt(t.pay) + '</dd></div>' : '') + '</dl>'
      : '<p class="est-live__empty">' + (c.n ? c.n + '日を選びました。' + wait : 'カレンダーで働いた日を選ぶと、ここに合計が出ます。') + '</p>';
    $('#live-ng').hidden = !ng; if (ng) { $('#live-ng .tag').textContent = badWord(c.bad); $('#live-days').textContent = badDays(c) + 'は合計に入っていません。'; }
    barEl.querySelector('span').textContent = has ? head + '（' + t.days + '日分' + (ng ? '・' + badWord(c.bad) + c.bad.length + '日' : '') + '）' : c.n + '日を選びました';
    barEl.querySelector('b').textContent = has ? hhmm(t.work) : ''; barEl.querySelector('em').textContent = has ? '法定外 ' + hhmm(t.over) + '　深夜 ' + hhmm(t.night + t.holn) : wait;
    document.querySelectorAll('[data-next]').forEach(function (b) { b.hidden = !nx; if (nx) setText(b, nx[0]); });
    barEl.hidden = !nx; document.body.classList.toggle('has-estbar', !!nx);
  }
  document.querySelectorAll('[data-next]').forEach(function (b) { b.addEventListener('click', function () { if (goNext) goNext(); }); });
  function backToFix() { asked = true; goFix(sync()); }
  $('#live-fix').addEventListener('click', backToFix);
  var sayTimer = 0;
  function say(c) { clearTimeout(sayTimer); sayTimer = setTimeout(function () { $('#say').textContent = c.rows.length ? M() + '月の合計 ' + hhmm(c.tot.work) + '、' + c.tot.days + '日分' + (c.bad.length ? '。' + badWord(c.bad) + ' ' + c.bad.length + '日' : '') : ''; }, 1200); }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { barEl.classList.toggle('is-off', es[0].isIntersecting); }).observe(resEl);

  // ---------- 集計表 ----------
  var memo = '', fields = [], csv = [];
  function renderResult(c) {
    var t = c.tot, m = cur(), hol = Number(m.hol), name = $('#name').value.trim();
    resEl.hidden = !c.rows.length; if (!c.rows.length) return;
    if (!$('#res-body')) {
      resEl.innerHTML = '<div class="res-title" id="res-title"></div><div class="tc-miss" id="res-miss" hidden><span class="tag tag--warn">要確認</span><p></p><button type="button" class="btn btn--outline btn--sm" id="fix">直しに戻る</button></div><div class="res-stats" id="res-stats"></div>' +
        '<div class="doc-actions"><button type="button" class="btn btn--primary btn--sm" id="print">集計表を印刷・PDF保存</button><button type="button" class="btn btn--outline btn--sm" id="csv">日別をCSVで保存</button><button type="button" class="btn btn--outline btn--sm" id="copy">集計をコピー</button></div>' +
        '<div id="res-body"></div><div class="again">ほかのツール：<a href="/tools/shift-table">シフト表メーカー</a><a href="/tools/daily-report">作業日報メーカー</a><a href="/tools/invoice">請求書・見積書メーカー</a><a href="/tools/stocktake">棚卸差異チェック</a></div><div class="ctas" id="ctas"></div>';
      T.renderCtas($('#ctas'), { memo: function () { sync(); return memo; }, extraFields: function () { return fields; }, kind: KIND, memoLabel: '集計をコピー', shareTitle: '集計結果を給与計算担当に渡す', shareDesc: '区分ごとの時間の一覧です。給与ソフトへの入力や社労士への連絡にそのまま使えます。',
        quoteTitle: '打刻から集計までを自動にする相談', quoteDesc: 'スマホ打刻や既存のタイムレコーダーのデータを毎月自動で集計し、給与ソフト用のCSVまで出す仕組みを月額で組みます。', quoteBtn: '相談を依頼する →', askExamples: '「紙のタイムカードを写真で取り込める？」「変形労働時間制でも集計できる？」', lineUrl: T.LINE_URL });
      // 時刻を打ってすぐ押しても、打った内容が入るように、先に集計し直す
      $('#print').addEventListener('click', function () { sync(); T.track('tool_print', { kind: KIND }); window.print(); });
      $('#csv').addEventListener('click', function () { sync(); T.saveCsv('勤怠集計_' + store.ym + '.csv', csv, 'utf8'); T.track('tool_download', { kind: KIND }); });
      $('#copy').addEventListener('click', function () { sync(); T.copyText(memo, $('#copy')); });
      $('#fix').addEventListener('click', backToFix);
    }
    var title = Y() + '年' + M() + '月 勤怠集計表' + (name ? '（' + name + '）' : ''), stdT = Number(m.std) % 60 ? hhmm(Number(m.std)) : Number(m.std) / 60 + '時間';
    var miss = c.bad.length ? badDays(c) + 'は、時刻か休憩が入っていないか読めないため、集計に入っていません。' : '';
    var sumRows = [['出勤日数', t.days + '日'], ['総労働時間', hhmm(t.work)], ['所定内', hhmm(t.regular)], ['法定内残業（8時間まで・割増なし）', hhmm(t.inner)], ['法定外（25%）', hhmm(t.over25)], ['うち月60時間超（50%）', hhmm(t.over60)], ['深夜（22〜5時・＋25%）', hhmm(t.night)], ['法定休日（35%）', hhmm(t.hol)], ['法定休日の深夜（＋25%）', hhmm(t.holn)]];
    var z = function (x) { return x ? hhmm(x) : ''; }, out = function (r) { return r.ok && r.rolled ? '翌' + hhmm(r.o % 1440) : ''; };
    var dayRows = '', csvRows = [];
    for (var d = 1; d <= c.last; d++) {
      var w = dow(d), x = c.by[d], r = x && x.r, h = w === hol;
      dayRows += '<tr' + (h ? ' class="hol"' : '') + '><td class="st">' + d + '(' + DOW.charAt(w) + ')' + (h ? '法休' : '') + '</td><td>' + esc(x ? val(d, 'i') : '') + '</td><td>' + esc(x ? out(x) || val(d, 'o') : '') + '</td><td class="num">' + (r ? r.b : '') + '</td><td class="num">' + (r ? hhmm(r.work) : x ? badWord([x]) : '') + '</td><td class="num">' + (r ? z(r.over) : '') + '</td><td class="num">' + (r ? z(r.night) : '') + '</td><td class="num">' + (r ? z(r.hol) + (r.holn ? '<br><small>うち深夜 ' + hhmm(r.holn) + '</small>' : '') : '') + '</td></tr>';
      csvRows.push([d, DOW.charAt(w), h ? '法定休日' : '', x ? val(d, 'i') : '', x ? val(d, 'o') : '', r ? r.b : '', r ? r.work : x ? badWord([x]) : 0, r ? r.inner : 0, r ? r.over : 0, r ? r.night : 0, r ? r.hol : 0, r ? r.holn : 0]);
    }
    var head = '<tr><th>日</th><th>出勤</th><th>退勤</th><th>休憩</th><th>労働</th><th>法定外</th><th>深夜</th><th>休日</th></tr>';
    $('#res-title').innerHTML = '<h2><span class="nb">' + Y() + '年' + M() + '月</span> <span class="nb">勤怠集計表</span>' + (name ? '<span class="tc-name">（' + esc(name) + '）</span>' : '') + '</h2><p class="sub">所定 ' + stdT + '／日・法定休日 ' + DOW.charAt(hol) + '曜・週の起算は月曜</p>';
    $('#res-miss').hidden = !miss; $('#res-miss p').textContent = miss;
    $('#res-stats').innerHTML = '<div class="res-stat"><div class="big">' + hhmm(t.work) + '</div><div class="lab">総労働時間<br>' + t.days + '日分</div></div>' +
      '<div class="res-stat"><div class="big">' + hhmm(t.over) + '</div><div class="lab">法定外労働<br>' + (c.wage ? '深夜&nbsp;' + hhmm(t.night + t.holn) + '・<wbr>休日&nbsp;' + hhmm(t.hol) : '<span class="kp">1日8時間・<wbr>週40時間を<wbr>超えた分</span>') + '</div></div>' +
      '<div class="res-stat"><div class="big">' + (c.wage ? '¥' + fmt(t.pay) : hhmm(t.night + t.holn)) + '</div><div class="lab">' + (c.wage ? '割増込みの概算<br>時給 ' + fmt(c.wage) + '円' : '深夜労働<br>法定休日の<wbr>労働&nbsp;' + hhmm(t.hol)) + '</div></div>';
    $('#res-body').innerHTML =
      '<div class="sheet"><div class="sheet-head"><span class="k">Summary</span><span class="d">' + esc(title) + '</span></div><div class="rows">' +
      sumRows.map(function (s) { return '<div class="row"><span class="n">' + esc(s[0]) + '</span><span class="v">' + esc(s[1]) + '</span></div>'; }).join('') + '</div>' +
      '<div class="section-h">日別</div><div class="tbl tbl--wide tc-tbl" role="region" aria-label="日別の表" tabindex="0"><table><thead>' + head + '</thead><tbody>' + dayRows + '</tbody></table><div class="tbl-hint">← 横にスクロールできます →</div></div>' +
      '<div class="note-red"><b>確定前に確認</b>週40時間の判定は月の初日からの週で数えるため、前月末から続く週は実際より少なく出ることがあります。変形労働時間制・フレックス・固定残業代には対応していません。</div></div>' +
      '<div class="doc-wrap tc-print"><div class="doc print-target" id="doc"><h2 class="doc-title">勤怠集計表</h2><p class="doc-meta">' + esc(title) + '　作成日：' + T.today() + '</p>' +
      '<table class="doc-sum" style="margin-left:0;width:100%"><tbody>' + sumRows.map(function (s) { return '<tr><th>' + esc(s[0]) + '</th><td class="num">' + esc(s[1]) + '</td></tr>'; }).join('') + (c.wage ? '<tr><th>割増込みの概算（時給 ' + fmt(c.wage) + '円）</th><td class="num">¥' + fmt(t.pay) + '</td></tr>' : '') + '</tbody></table>' + (miss ? '<p style="font-size:11px"><b>※ ' + miss + '</b></p>' : '') +
      '<table><thead>' + head + '</thead><tbody>' + dayRows + '</tbody></table><p style="font-size:11px">法定外＝1日8時間超と週40時間超（労基法32条・37条）。深夜＝22時〜5時。法定休日＝' + DOW.charAt(hol) + '曜（0時〜24時）。時間は分単位・丸めなし。</p></div></div>';
    csv = [['日', '曜日', '区分', '出勤', '退勤', '休憩(分)', '労働(分)', '法定内残業(分)', '法定外(分)', '深夜(分)', '法定休日(分)', '法定休日の深夜(分)']].concat(csvRows,
      [[], ['合計', '', '', '', '', '', t.work, t.inner, t.over, t.night, t.hol, t.holn], ['うち60時間超(分)', '', '', '', '', '', '', '', t.over60, '', '', '']]);
    memo = ['【' + title + '】' + T.today()].concat(sumRows.map(function (s) { return s[0] + '：' + s[1]; })).concat(c.wage ? ['割増込みの概算：' + fmt(t.pay) + '円（時給 ' + fmt(c.wage) + '円）'] : [], miss ? ['※ ' + miss] : [], ['', '※ 法定外＝1日8h超・週40h超。深夜22〜5時。法定休日 ' + DOW.charAt(hol) + '曜。分単位・丸めなし。変形労働時間制は未対応。']).join('\n');
    fields = [['対象月', store.ym], ['総労働', hhmm(t.work)], ['法定外', hhmm(t.over)]];
  }
  function openResult() {
    asked = true; var c = sync(), msg = $('#runmsg'), nx = nextStep(c);
    msg.hidden = !!c.rows.length;
    if (!c.rows.length) { msg.textContent = !c.n ? 'Step\u00a01のカレンダーで、働いた日を選んでください。' : nx[0] === '休憩を選ぶ' ? 'Step\u00a02で休憩を選んでください。無い場合は「なし」です。' : 'Step\u00a02で出勤と退勤を入れてください。'; return; }
    T.track('tool_result', { kind: KIND });
    resEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  $('#run').addEventListener('click', openResult);

  // ---------- まとめて描き直す ----------
  var steps = {};
  function step(name) { if (undo) forget(); if (!steps[name]) { steps[name] = 1; T.track('tool_step', { kind: KIND, step: name }); } } // どこまで進んだか。1回の表示につき1度だけ
  function sync() {
    var c = now = compute(), b = cur().base, s = C.readShift(b.i, b.o, b.b, b.n), act = document.activeElement;
    if (act !== bi) bi.value = b.i; if (act !== bo) bo.value = b.o;
    paintBrk(); paintStd();
    var bad = !s.ok && act !== bi && act !== bo && /Bad$|same|long|brkLong/.test(s.err), roll = s.ok && s.rolled, msg = $('#bmsg');
    msg.classList.toggle('is-info', !bad); msg.textContent = bad ? ERR[s.err] : roll ? '翌日の' + hhmm(s.o % 1440) + 'までとして計算します。' : '「900」「1800」のように、数字だけで入ります。';
    [bi, bo].forEach(function (el) { el.setAttribute('aria-invalid', bad && !/^brk/.test(s.err) ? 'true' : 'false'); });
    var ask = b.b === '' && !!(b.i && b.o || noBreak(c) || asked); $('#brkmsg').hidden = !ask; $('#brkmsg').textContent = ask ? '休憩を1つ選んでください。無い場合は「なし」です。' : '';
    var nb = !!(s.ok && s.nMin < s.nMax); baseNow = s; $('#nbrk-box').hidden = !nb; if (nb) paintNbrk();
    $('#basehint').hidden = !!(b.i && b.o);
    $('#clearall').hidden = Object.keys(store.months).filter(function (k) { return k !== store.ym && picked(store.months[k]).length; }).length === 0;
    if (c.rows.length) $('#runmsg').hidden = true;
    paintCal(c); paintRows(c); paintLive(c); renderResult(c); say(c); save();
    return c;
  }
  function rebuild() {
    $('#holiday').value = cur().hol; $('#wage').value = cur().wage; $('#stdmsg').hidden = true;
    renderCal(); renderRows(); sync();
  }

  load();
  var had = store.ym, n0 = picked(store.months[had]).length;
  if (!(n0 && (had === thisYm || had === prevYm))) { had = ''; open(today.getDate() <= 15 ? prevYm : thisYm); } // 月の前半は先月、後半は今月から
  rebuild();
  if (had) {
    noteEl.innerHTML = '<span>前回の続きです（' + M() + '月・' + n0 + '日分）。</span><button type="button" class="tc-link">空にして始める</button>'; noteEl.hidden = false;
    noteEl.querySelector('button').addEventListener('click', clearMonth);
  }
})();
