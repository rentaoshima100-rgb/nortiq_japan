'use strict';
// タイムカード集計（/tools/timecard）の計算の検査。期待値はすべて手計算。
//   node --test scripts/timecard-calc.test.js
const test = require('node:test');
const assert = require('node:assert');
const { parseTime, parseBreak, readShift, calcMonth, hhmm } = require('../assets/lp/tools/timecard-calc.js');

// 2026年12月は火曜はじまり。日曜は 6・13・20・27日、土曜は 5・12・19・26日
const DEC = { y: 2026, m: 12, hol: 0, std: 480, wage: 0 };
const s = (d, i, o, b = '60', n = '') => { const r = readShift(i, o, b, n); assert.ok(r.ok, `${d}日 ${i}-${o}: ${r.err}`); return { d, i: r.i, o: r.o, b: r.b, n: r.n }; };
const run = (list, opt = {}) => calcMonth({ ...DEC, ...opt }, list);
const show = (t) => ({ work: hhmm(t.work), regular: hhmm(t.regular), inner: hhmm(t.inner), over: hhmm(t.over), night: hhmm(t.night), hol: hhmm(t.hol), holn: hhmm(t.holn) });

test('時刻: コロンなし・全角・24時超・翌を読む', () => {
  const ok = { '900': 540, '0900': 540, '9': 540, '9:00': 540, '９：００': 540, '9.00': 540, '9時': 540, '9時半': 570, '9時30分': 570, '1800': 1080, '2530': 1530, '25:30': 1530, '翌1:00': 1500, '100': 60, ' 8:45 ': 525 };
  for (const [k, v] of Object.entries(ok)) assert.strictEqual(parseTime(k), v, k);
  assert.strictEqual(parseTime(''), null);
  for (const k of ['180', '9:5', '9.5', '1860', '4801', 'abc', '9-18', '12345']) assert.ok(Number.isNaN(parseTime(k)), k);
});

test('休憩: 分・時間:分・「1時間30分」を読む', () => {
  for (const [k, v] of Object.entries({ '60': 60, '０': 0, '45分': 45, '1:00': 60, '1時間': 60, '1時間30分': 90 })) assert.strictEqual(parseBreak(k), v, k);
  assert.strictEqual(parseBreak(''), null);
  assert.ok(Number.isNaN(parseBreak('なし')));
});

test('入力の不備を、どこが原因か分かる形で返す', () => {
  const err = (...a) => readShift(...a).err;
  assert.strictEqual(err('', '', '60'), 'empty');
  assert.strictEqual(err('', '18:00', '60'), 'in');
  assert.strictEqual(err('9:00', '', '60'), 'out');
  assert.strictEqual(err('99', '18:00', '60'), 'inBad');
  assert.strictEqual(err('9:00', '1860', '60'), 'outBad');
  assert.strictEqual(err('9:00', '18:00', ''), 'brk');
  assert.strictEqual(err('9:00', '9:00', '0'), 'same');
  assert.strictEqual(err('9:00', '9:30', '60'), 'brkLong');
  assert.strictEqual(err('9:00', '34:00', '60'), 'long');
});

test('「900」「1800」で入れても 8時間として数える', () => {
  assert.deepStrictEqual(show(run([s(1, '900', '1800'), s(2, '0900', '1800'), s(3, '9:00', '18:00')]).tot),
    { work: '24:00', regular: '24:00', inner: '0:00', over: '0:00', night: '0:00', hol: '0:00', holn: '0:00' });
});

test('日勤の残業: 9:00〜20:00 は法定外 2時間、9:00〜23:30 は深夜 1時間30分', () => {
  assert.deepStrictEqual(show(run([s(1, '9:00', '20:00'), s(2, '9:00', '23:30')]).tot),
    { work: '23:30', regular: '16:00', inner: '0:00', over: '7:30', night: '1:30', hol: '0:00', holn: '0:00' });
});

test('所定 7時間45分: 8時間までの 15分は法定内残業', () => {
  assert.deepStrictEqual(show(run([s(1, '8:30', '18:00')], { std: 465 }).tot),
    { work: '8:30', regular: '7:45', inner: '0:15', over: '0:30', night: '0:00', hol: '0:00', holn: '0:00' });
});

test('深夜の休憩を引く: 22:00〜7:00、休憩60分', () => {
  // 22:00〜5:00 は 7時間。深夜に 60分休めば 6時間
  assert.strictEqual(hhmm(run([s(1, '22:00', '7:00', '60', '60')]).tot.night), '6:00');
  assert.strictEqual(hhmm(run([s(1, '22:00', '7:00', '60', 'all')]).tot.night), '6:00');
  assert.strictEqual(hhmm(run([s(1, '22:00', '7:00', '60', '30')]).tot.night), '6:30');
  assert.strictEqual(hhmm(run([s(1, '22:00', '7:00', '60', '')]).tot.night), '7:00'); // 入力が無ければ引かない
  // 22:00〜5:30 の深夜以外は 30分しかない。60分の休憩のうち 30分は必ず深夜
  assert.strictEqual(hhmm(run([s(1, '22:00', '5:30', '60', '')]).tot.night), '6:30');
  // 深夜の休憩として、ありうる範囲。22:00〜5:00 なら 60分すべてが深夜に決まる
  const range = (...a) => { const r = readShift(...a); return [r.nMin, r.nMax]; };
  assert.deepStrictEqual(range('22:00', '7:00', '60', ''), [0, 60]);
  assert.deepStrictEqual(range('22:00', '5:00', '60', ''), [60, 60]);
  assert.deepStrictEqual(range('17:00', '22:30', '60', ''), [0, 30]);
  assert.deepStrictEqual(range('9:00', '18:00', '60', ''), [0, 0]);
});

test('法定休日は 0:00 で切る: 土22:00〜日7:00（日曜が法定休日）', () => {
  const t = run([s(5, '22:00', '7:00', '60', '60')]);
  // 土曜の分 2時間（深夜）／日曜の分 6時間（うち深夜 4時間。休憩は長い 0:00〜5:00 から引く）
  assert.deepStrictEqual(show(t.tot), { work: '8:00', regular: '2:00', inner: '0:00', over: '0:00', night: '2:00', hol: '6:00', holn: '4:00' });
  assert.strictEqual(t.rows[0].split, 'in');
});

test('法定休日は 0:00 で切る: 日22:00〜月7:00', () => {
  const t = run([s(6, '22:00', '7:00', '60', '60')]);
  // 日曜の分 2時間（深夜）だけが 35%。月曜の分 6時間（うち深夜 4時間）は通常の労働
  assert.deepStrictEqual(show(t.tot), { work: '8:00', regular: '6:00', inner: '0:00', over: '0:00', night: '4:00', hol: '2:00', holn: '2:00' });
  assert.strictEqual(t.rows[0].split, 'out');
});

test('法定休日から翌日に入った分は、翌日の 8時間に入れる', () => {
  // 日22:00〜月7:00 の月曜分 6時間 ＋ 月13:00〜18:00 の 5時間 ＝ 11時間 → 法定外 3時間（あとの勤務に付く）
  const t = run([s(6, '22:00', '7:00', '60', '60'), s(7, '13:00', '18:00', '0')]);
  assert.strictEqual(hhmm(t.tot.over), '3:00');
  assert.deepStrictEqual(t.rows.map((r) => hhmm(r.over)), ['0:00', '3:00']);
});

test('法定休日でない日をまたぐ勤務は、始まった日の1つの勤務として 8時間を数える', () => {
  // 金18:00〜土6:00、休憩60分 ＝ 11時間 → 法定外 3時間、深夜 7時間
  assert.deepStrictEqual(show(run([s(4, '18:00', '6:00')]).tot),
    { work: '11:00', regular: '8:00', inner: '0:00', over: '3:00', night: '7:00', hol: '0:00', holn: '0:00' });
});

test('週40時間: 月〜金 8時間＋土 5時間 → 土曜の 5時間が法定外', () => {
  const t = run([7, 8, 9, 10, 11].map((d) => s(d, '9:00', '18:00')).concat(s(12, '9:00', '15:00')));
  assert.strictEqual(hhmm(t.tot.over), '5:00');
  assert.strictEqual(hhmm(t.rows[5].over), '5:00');
});

test('日曜の労働は法定休日。8時間を超えても法定外には入れない', () => {
  assert.deepStrictEqual(show(run([s(6, '9:00', '20:00')]).tot),
    { work: '10:00', regular: '0:00', inner: '0:00', over: '0:00', night: '0:00', hol: '10:00', holn: '0:00' });
});

test('月60時間超と、割増込みの概算', () => {
  // 平日22日 × 9:00〜21:00（休憩60分）＝ 11時間 → 法定外 3時間×22日＝66時間、うち60時間超 6時間
  const wd = [1, 2, 3, 4, 7, 8, 9, 10, 11, 14, 15, 16, 17, 18, 21, 22, 23, 24, 25, 28, 29, 30];
  const t = run(wd.map((d) => s(d, '9:00', '21:00')), { wage: 1200 }).tot;
  assert.strictEqual(hhmm(t.work), '242:00'); assert.strictEqual(hhmm(t.over), '66:00'); assert.strictEqual(hhmm(t.over60), '6:00'); assert.strictEqual(hhmm(t.over25), '60:00');
  // (242 + 66×0.25 + 6×0.25) × 1,200 ＝ 260 × 1,200 ＝ 312,000
  assert.strictEqual(t.pay, 312000);
});

test('概算: 法定休日 35%・法定休日の深夜は 60%', () => {
  // 日18:00〜24:00、休憩なし ＝ 6時間、うち深夜 2時間 → (6 + 6×0.35 + 2×0.25) × 1,000 ＝ 8,600
  assert.strictEqual(run([s(6, '18:00', '24:00', '0')], { wage: 1000 }).tot.pay, 8600);
});

test('区分の合計は、いつも総労働時間と一致する', () => {
  let st = 7; const rnd = (n) => { st = (st + 0x6D2B79F5) | 0; let t = Math.imul(st ^ (st >>> 15), 1 | st); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) % n; }; // 毎回同じ並びの乱数
  for (let k = 0; k < 400; k++) {
    const list = [];
    for (let d = 1; d <= 31; d++) {
      if (rnd(3) === 0) continue;
      const i = rnd(96) * 15, len = 60 + rnd(60) * 15, b = Math.min(rnd(5) * 15, len - 15), r = readShift(hhmm(i), hhmm(i + len), String(b), String(rnd(b + 1)));
      if (r.ok) list.push({ d, i: r.i, o: r.o, b: r.b, n: r.n });
    }
    const t = run(list, { hol: rnd(7), std: 420 + rnd(5) * 15 });
    assert.strictEqual(t.tot.regular + t.tot.inner + t.tot.over + t.tot.hol, t.tot.work);
    assert.ok(t.tot.regular >= 0 && t.tot.inner >= 0 && t.tot.holn <= t.tot.hol && t.tot.night <= t.tot.work - t.tot.hol);
    assert.strictEqual(list.reduce((a, x) => a + x.o - x.i - x.b, 0), t.tot.work);
  }
});
