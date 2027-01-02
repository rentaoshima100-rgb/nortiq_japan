/* /tools/timecard の計算。画面には触らない（scripts/timecard-calc.test.js からも読む）。
 *
 * 区分の根拠
 *   労働基準法32条: 1日8時間・週40時間。37条: 法定外25%・月60時間超50%・深夜（22時〜5時）25%・法定休日35%。
 *   法定休日は暦日の 0:00〜24:00（昭23.4.5 基発535号、平6.5.31 基発331号）。日をまたぐ勤務は 0:00 で切り、法定休日に入る分だけを 35% にする。
 *   それ以外で日をまたぐ勤務は、始まった日の1つの勤務として 8時間を数える（昭63.1.1 基発1号）。
 * 決めごと（ページの「集計のルール」にも書く）
 *   - 法定休日から翌日に入った分は、翌日の労働時間として 8時間・週40時間に入れる（翌日に別の勤務があれば合わせて数える）。
 *   - 深夜にとった休憩は、入力された分だけ深夜時間から引く。深夜以外に収まらない休憩は、入力が無くても深夜から引く。
 *   - 0時の前と後のどちらで休憩したかは入力させない。長いほうの時間帯から引く（区分が変わるのは法定休日をまたぐ勤務だけ）。
 *   - 週の起算は月曜。丸めない。
 */
(function (root) {
  'use strict';
  var DAY = 1440, DAY_MAX = 480, WEEK_MAX = 2400;
  // 0:00 から 48:00 までを、日付と深夜の境目で切る: [始まり, 終わり, 翌日か, 深夜か]
  var ZONES = [[0, 300, 0, 1], [300, 1320, 0, 0], [1320, 1440, 0, 1], [1440, 1740, 1, 1], [1740, 2760, 1, 0], [2760, 2880, 1, 1]];

  function pad(n) { return String(n).padStart(2, '0'); }
  function hhmm(min) { var m = Math.round(min); return Math.floor(m / 60) + ':' + pad(m % 60); }

  // 時刻 → 分。「900」「0900」「9」「9:00」「９：００」「9.00」「9時半」「9時30分」「25:30」「翌1:00」を読む。
  // 空なら null、読めなければ NaN
  function parseTime(s) {
    var t = String(s == null ? '' : s).normalize('NFKC').replace(/\s+/g, '');
    if (!t) return null;
    var next = /^翌日?/.test(t); if (next) t = t.replace(/^翌日?/, '');
    var m = t.match(/^(\d{1,2})[:;.](\d{2})$/) || t.match(/^(\d{1,2})時(\d{1,2})分?$/) || t.match(/^(\d{1,2})(\d{2})$/) || t.match(/^(\d{1,2})時?$/);
    var half = t.match(/^(\d{1,2})時半$/); if (half) m = [t, half[1], '30'];
    if (!m) return NaN;
    var h = Number(m[1]), mi = Number(m[2] || 0);
    if (mi > 59) return NaN;
    var v = h * 60 + mi;
    if (next && v < DAY) v += DAY;
    return v > 2 * DAY ? NaN : v;
  }
  // 休憩 → 分。「60」「1:00」「60分」「1時間」を読む。空なら null、読めなければ NaN
  function parseBreak(s) {
    var t = String(s == null ? '' : s).normalize('NFKC').replace(/\s+/g, '');
    if (!t) return null;
    var m = t.match(/^(\d{1,3})分?$/); if (m) return Number(m[1]);
    m = t.match(/^(\d{1,2}):([0-5]\d)$/); if (m) return Number(m[1]) * 60 + Number(m[2]);
    m = t.match(/^(\d{1,2})時間(?:(\d{1,2})分)?$/); if (m) return Number(m[1]) * 60 + Number(m[2] || 0);
    return NaN;
  }

  function zonesOf(i, o) {
    var out = [];
    ZONES.forEach(function (z) { var a = Math.max(i, z[0]), b = Math.min(o, z[1]); if (b > a) out.push({ next: z[2], night: z[3], len: b - a }); });
    return out;
  }
  function sum(list, f) { return list.reduce(function (a, x) { return a + f(x); }, 0); }

  // 1日分の入力（文字のまま）→ { ok, i, o, b, n, nMin, nMax, night } か { err }
  //  err: empty（出勤も退勤も空） / in / out（片方が空） / inBad / outBad（読めない） / brk（休憩が空） / brkBad / same / long / brkLong
  //  n は深夜にとった休憩。'all' は「休憩の全部」。nMin〜nMax は、その勤務でありうる範囲（同じなら聞くまでもなく決まる）
  function readShift(si, so, sb, sn) {
    var i = parseTime(si), o = parseTime(so), b = parseBreak(sb);
    if (i === null && o === null) return { err: 'empty' };
    if (i !== null && (isNaN(i) || i >= 1800)) return { err: 'inBad' };
    if (o !== null && isNaN(o)) return { err: 'outBad' };
    if (i === null) return { err: 'in' };
    if (o === null) return { err: 'out' };
    if (i === o) return { err: 'same' };
    var typed = o; if (o < i) o += DAY;
    if (o - i > DAY || o > 2 * DAY) return { err: 'long' };
    if (b === null) return { err: 'brk', i: i, o: o };
    if (isNaN(b)) return { err: 'brkBad' };
    if (b >= o - i) return { err: 'brkLong' };
    var night = sum(zonesOf(i, o), function (z) { return z.night ? z.len : 0; });
    var n = sn === 'all' ? b : parseBreak(sn);
    var least = Math.max(0, b - (o - i - night)), most = Math.min(b, night); // 深夜以外に収まらない分は必ず深夜
    return { ok: true, i: i, o: o, b: b, night: night, n: Math.min(most, Math.max(least, n > 0 ? n : 0)), nMin: least, nMax: most, rolled: typed < i };
  }

  // 休憩を、長い時間帯から順に引く（同じ長さなら早いほうから）
  function takeBreak(list, min) {
    list.slice().sort(function (a, b) { return b.len - a.len; }).forEach(function (z) { var t = Math.min(z.len, min); z.len -= t; min -= t; });
  }

  // 1か月の集計。opt: { y, m, hol(0=日〜6=土), std(所定・分), wage }, list: [{ d, i, o, b, n }]
  function calcMonth(opt, list) {
    var first = new Date(opt.y, opt.m - 1, 1).getDay(), last = new Date(opt.y, opt.m, 0).getDate();
    var dow = function (d) { return (first + d - 1) % 7; };
    var byDay = {}; // 8時間を数える日 → その日に入る労働（早い順）
    var rows = list.slice().sort(function (a, b) { return a.d - b.d; }).map(function (s) {
      var zs = zonesOf(s.i, s.o), n = Math.min(s.n || 0, s.b);
      takeBreak(zs.filter(function (z) { return z.night; }), n);
      takeBreak(zs.filter(function (z) { return !z.night; }), s.b - n);
      var r = { d: s.d, i: s.i, o: s.o, b: s.b, n: n, work: 0, night: 0, hol: 0, holn: 0, over: 0, inner: 0, split: '' };
      var isHol = zs.map(function (z) { return dow(s.d + z.next) === opt.hol; });
      var touches = isHol.indexOf(true) >= 0, own = 0, carry = 0;
      if (touches && isHol.indexOf(false) >= 0) r.split = isHol[0] ? 'out' : 'in'; // out: 法定休日から翌日へ / in: 前日から法定休日へ
      zs.forEach(function (z, k) {
        r.work += z.len;
        if (isHol[k]) { r.hol += z.len; if (z.night) r.holn += z.len; return; }
        if (z.night) r.night += z.len;
        if (touches && z.next) carry += z.len; else own += z.len;
      });
      if (own) (byDay[s.d] = byDay[s.d] || []).push({ r: r, len: own });
      if (carry) (byDay[s.d + 1] = byDay[s.d + 1] || []).push({ r: r, len: carry });
      return r;
    });
    // 1日8時間 → 週40時間（月曜起算。法定休日の分は入れない）。法定外は、その日のあとの方の勤務から付ける
    var week = {}, offset = (first + 6) % 7;
    Object.keys(byDay).map(Number).sort(function (a, b) { return a - b; }).forEach(function (d) {
      var parts = byDay[d], total = sum(parts, function (p) { return p.len; }), within = Math.min(total, DAY_MAX);
      var wk = Math.floor((d + offset - 1) / 7), before = week[wk] || 0, after = week[wk] = before + within;
      var wover = after > WEEK_MAX ? after - Math.max(WEEK_MAX, before) : 0;
      var over = total - within + wover, inner = Math.max(0, within - opt.std - wover);
      for (var k = parts.length - 1; k >= 0; k--) {
        var p = parts[k], t = Math.min(p.len, over), u = Math.min(p.len - t, inner);
        p.r.over += t; over -= t; p.r.inner += u; inner -= u;
      }
    });
    var tot = { days: 0, work: 0, over: 0, night: 0, hol: 0, holn: 0, inner: 0 };
    rows.forEach(function (r) { tot.days++; ['work', 'over', 'night', 'hol', 'holn', 'inner'].forEach(function (k) { tot[k] += r[k]; }); });
    tot.over60 = Math.max(0, tot.over - 3600); tot.over25 = tot.over - tot.over60;
    tot.regular = tot.work - tot.inner - tot.over - tot.hol;
    var w = Math.max(0, Number(opt.wage) || 0);
    // 小数の誤差で1円ずれないよう、100倍の整数のまま足してから割る
    tot.pay = Math.round((tot.work * 100 + tot.over * 25 + tot.over60 * 25 + tot.night * 25 + tot.hol * 35 + tot.holn * 25) * w / 6000);
    return { rows: rows, tot: tot, last: last, dow: dow };
  }

  var api = { parseTime: parseTime, parseBreak: parseBreak, readShift: readShift, calcMonth: calcMonth, hhmm: hhmm };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.NTIMECARD = api;
})(typeof window !== 'undefined' ? window : this);
