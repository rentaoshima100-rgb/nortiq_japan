// api/contact.js の入力チェックと、メールに載る行のテスト。Resend への送信は fetch を差し替えて止める。
const test = require('node:test');
const assert = require('node:assert');

const handler = require('../contact.js');

function mockRes() {
  return {
    statusCode: 0, body: null, headers: {},
    setHeader(k, v) { this.headers[k] = v; },
    status(c) { this.statusCode = c; return this; },
    json(b) { this.body = b; return this; },
  };
}

// 1回の呼び出しを実行し、Resend に渡した内容 (sent) と応答 (res) を返す。
async function call(body, { method = 'POST', key = 'test-key' } = {}) {
  const prevFetch = global.fetch;
  const prevKey = process.env.RESEND_API_KEY;
  let sent = null;
  global.fetch = async (url, opts) => {
    sent = { url, payload: JSON.parse(opts.body) };
    return { ok: true, json: async () => ({ id: 'email_1' }) };
  };
  if (key) process.env.RESEND_API_KEY = key; else delete process.env.RESEND_API_KEY;
  const res = mockRes();
  try {
    await handler({ method, body }, res);
  } finally {
    global.fetch = prevFetch;
    if (prevKey === undefined) delete process.env.RESEND_API_KEY; else process.env.RESEND_API_KEY = prevKey;
  }
  return { res, sent };
}

test('貴社名とメールだけ (担当者名なし) で送れる', async () => {
  const { res, sent } = await call({ company: 'テスト株式会社', email: 'a@example.com', kind: 'modal' });
  assert.strictEqual(res.statusCode, 200);
  assert.deepStrictEqual(res.body, { ok: true, id: 'email_1' });
  assert.match(sent.payload.subject, /テスト株式会社 様 \(modal\)/);
  assert.strictEqual(sent.payload.reply_to, 'a@example.com');
  assert.ok(!sent.payload.text.includes('ご担当者名'), '空の担当者名は行にしない');
});

test('担当者名とメールだけ (貴社名なし) でも送れる (LP の従来どおり)', async () => {
  const { res, sent } = await call({ name: '山田', email: 'a@example.com' });
  assert.strictEqual(res.statusCode, 200);
  assert.match(sent.payload.subject, /山田 様/);
});

test('貴社名も担当者名も無ければ 400', async () => {
  const { res, sent } = await call({ email: 'a@example.com' });
  assert.strictEqual(res.statusCode, 400);
  assert.strictEqual(res.body.error, 'name_email_required');
  assert.strictEqual(sent, null);
});

test('メールが無い・形式が違うと 400', async () => {
  assert.strictEqual((await call({ company: 'A社' })).res.statusCode, 400);
  const bad = await call({ company: 'A社', email: 'not-an-email' });
  assert.strictEqual(bad.res.statusCode, 400);
  assert.strictEqual(bad.res.body.error, 'invalid_email');
});

test('相談の種別と送信元ページがメールに載る', async () => {
  const { sent } = await call({ company: 'A社', email: 'a@example.com', topic: 'Web制作 / Standard プラン', page: '/pricing' });
  assert.ok(sent.payload.text.includes('ご相談内容（種別）: Web制作 / Standard プラン'));
  assert.ok(sent.payload.text.includes('送信元ページ: /pricing'));
});

test('オブジェクトが紛れ込んだ項目は空にして送る (文字列と配列だけを通す)', async () => {
  const { res, sent } = await call({ company: 'A社', email: 'a@example.com', categories: [{ a: 1 }], topic: { type: 'click' } });
  assert.strictEqual(res.statusCode, 200);
  assert.ok(!sent.payload.text.includes('ご相談内容（種別）'));
});

test('ハニーポットが埋まっていたら送らずに成功を返す', async () => {
  const { res, sent } = await call({ company: 'A社', email: 'a@example.com', hp: 'bot' });
  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(sent, null);
});

test('POST 以外は 405、API キーが無ければ 500', async () => {
  assert.strictEqual((await call({}, { method: 'GET' })).res.statusCode, 405);
  assert.strictEqual((await call({ company: 'A社', email: 'a@example.com' }, { key: '' })).res.statusCode, 500);
});

// --- 自動返信 (広告LP: kind = renewal / system) ---
async function callAll(body, { failAutoReply = false, env = {} } = {}) {
  const prevFetch = global.fetch;
  const prev = { RESEND_API_KEY: process.env.RESEND_API_KEY, AUTOREPLY_OFF: process.env.AUTOREPLY_OFF };
  const sent = [];
  global.fetch = async (url, opts) => {
    const payload = JSON.parse(opts.body);
    sent.push(payload);
    if (failAutoReply && sent.length === 2) return { ok: false, status: 403, text: async () => 'domain not verified' };
    return { ok: true, json: async () => ({ id: 'email_' + sent.length }) };
  };
  process.env.RESEND_API_KEY = 'test-key';
  Object.assign(process.env, env);
  const res = mockRes();
  try {
    await handler({ method: 'POST', body }, res);
  } finally {
    global.fetch = prevFetch;
    for (const k of Object.keys(prev)) { if (prev[k] === undefined) delete process.env[k]; else process.env[k] = prev[k]; }
  }
  return { res, sent };
}

test('広告LP (renewal / system) は、通知のあとにお客様へ自動返信を送る', async () => {
  for (const kind of ['renewal', 'system']) {
    const { res, sent } = await callAll({ company: 'テスト株式会社', name: '山田', email: 'a@example.com', kind, message: '秘密の相談内容' });
    assert.strictEqual(res.statusCode, 200);
    assert.strictEqual(res.body.autoReply, 'sent');
    assert.strictEqual(sent.length, 2);
    assert.strictEqual(sent[1].to, 'a@example.com');
    assert.match(sent[1].from, /info@nortiqlab\.com/);
    assert.strictEqual(sent[1].reply_to, 'info@nortiqlab.com');
    // 入力内容は自動返信に入れない (他人のアドレス宛てに任意の文面を届ける手段にしない)
    assert.ok(!sent[1].text.includes('秘密の相談内容') && !sent[1].html.includes('秘密の相談内容'));
    assert.ok(!sent[1].text.includes('テスト株式会社') && !sent[1].text.includes('山田'));
  }
});

test('自動返信が失敗しても、フォームは完了扱いのまま (通知は届いている)', async () => {
  const { res, sent } = await callAll({ name: '山田', email: 'a@example.com', kind: 'renewal' }, { failAutoReply: true });
  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(res.body.ok, true);
  assert.strictEqual(res.body.autoReply, 'failed_403');
  assert.strictEqual(sent.length, 2);
});

test('広告LP以外のフォームと AUTOREPLY_OFF=1 では自動返信を送らない', async () => {
  const a = await callAll({ name: '山田', email: 'a@example.com', kind: 'modal' });
  assert.strictEqual(a.sent.length, 1);
  assert.deepStrictEqual(a.res.body, { ok: true, id: 'email_1' });
  const b = await callAll({ name: '山田', email: 'a@example.com', kind: 'renewal' }, { env: { AUTOREPLY_OFF: '1' } });
  assert.strictEqual(b.sent.length, 1);
  assert.deepStrictEqual(b.res.body, { ok: true, id: 'email_1' });
});

// --- 問い合わせ台帳 (Apps Script のウェブアプリへ1行追記) ---
test('LEDGER_URL があると、通知のあとに台帳へクリックIDとキーワード付きで1行送る', async () => {
  const prevFetch = global.fetch;
  const keys = ['RESEND_API_KEY', 'LEDGER_URL', 'LEDGER_SECRET', 'AUTOREPLY_OFF'];
  const prev = Object.fromEntries(keys.map((k) => [k, process.env[k]]));
  const calls = [];
  global.fetch = async (url, opts) => {
    calls.push({ url, payload: JSON.parse(opts.body) });
    if (String(url).startsWith('https://script.example/')) return { ok: true, text: async () => '{"ok":true}' };
    return { ok: true, json: async () => ({ id: 'email_' + calls.length }) };
  };
  Object.assign(process.env, { RESEND_API_KEY: 'k', LEDGER_URL: 'https://script.example/exec', LEDGER_SECRET: 's3cret', AUTOREPLY_OFF: '1' });
  const res = mockRes();
  try {
    await handler({ method: 'POST', body: {
      kind: 'system', lp: '/lp/system/', company: 'テスト株式会社', name: '山田', email: 'a@example.com', message: '予約の仕組み',
      extra: ['gclid: Cj0KCQ_test', 'キーワード: システム開発 依頼', 'ご希望の連絡方法: メール', 'ご予算・ご希望の時期: まだ決めていない'],
    } }, res);
  } finally {
    global.fetch = prevFetch;
    for (const k of keys) { if (prev[k] === undefined) delete process.env[k]; else process.env[k] = prev[k]; }
  }
  assert.strictEqual(res.statusCode, 200);
  assert.deepStrictEqual(res.body, { ok: true, id: 'email_1' }); // 台帳の成否は応答に出さない
  const ledger = calls.find((c) => c.url === 'https://script.example/exec');
  assert.ok(ledger, '台帳に送っていない');
  assert.strictEqual(ledger.payload.secret, 's3cret');
  assert.strictEqual(ledger.payload.fields.gclid, 'Cj0KCQ_test');
  assert.strictEqual(ledger.payload.fields.keyword, 'システム開発 依頼');
  assert.strictEqual(ledger.payload.fields.contactVia, 'メール');
  assert.strictEqual(ledger.payload.fields.email, 'a@example.com');
  assert.strictEqual(ledger.payload.fields.lp, '/lp/system/');
});

test('台帳への送信が失敗しても、フォームは完了扱いのまま', async () => {
  const prevFetch = global.fetch;
  const keys = ['RESEND_API_KEY', 'LEDGER_URL', 'LEDGER_SECRET'];
  const prev = Object.fromEntries(keys.map((k) => [k, process.env[k]]));
  global.fetch = async (url) => {
    if (String(url).startsWith('https://script.example/')) throw new Error('timeout');
    return { ok: true, json: async () => ({ id: 'email_1' }) };
  };
  Object.assign(process.env, { RESEND_API_KEY: 'k', LEDGER_URL: 'https://script.example/exec', LEDGER_SECRET: 's' });
  const res = mockRes();
  const warn = console.warn; console.warn = () => {};
  try {
    await handler({ method: 'POST', body: { name: '山田', email: 'a@example.com', kind: 'modal' } }, res);
  } finally {
    global.fetch = prevFetch; console.warn = warn;
    for (const k of keys) { if (prev[k] === undefined) delete process.env[k]; else process.env[k] = prev[k]; }
  }
  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(res.body.ok, true);
});

// --- 営業の自動判定 (2026-12-11) ---
const SALES_MSG = '株式会社サンプル\nご担当者様\n\n突然のご連絡失礼いたします。\n弊社は問い合わせフォームを使った営業で、アポイント獲得を代行しています。\n日程はこちら https://timerex.net/s/sample\n\n配信停止はこちら https://example.com/unsubscribe';
const REAL_MSG = '京都で整骨院をしています。予約の電話が多いので、ネット予約と問診票をまとめたシステムを作れないか相談したいです。補助金が使えるなら使いたいです。';

test('営業の文面は件名が【営業】になり、自動返信・台帳を送らず sales: true を返す', async () => {
  const prevFetch = global.fetch;
  const prevKey = process.env.RESEND_API_KEY;
  const calls = [];
  global.fetch = async (url, opts) => { calls.push({ url, payload: JSON.parse(opts.body) }); return { ok: true, json: async () => ({ id: 'email_1' }), text: async () => '' }; };
  process.env.RESEND_API_KEY = 'test-key';
  const res = mockRes();
  try {
    await handler({ method: 'POST', body: { company: '株式会社サンプル', name: '見本', email: 'a@example.com', message: SALES_MSG, kind: 'system' } }, res);
  } finally {
    global.fetch = prevFetch;
    if (prevKey === undefined) delete process.env.RESEND_API_KEY; else process.env.RESEND_API_KEY = prevKey;
  }
  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(res.body.sales, true);
  assert.strictEqual(calls.length, 1); // 社内通知だけ (自動返信なし)
  assert.match(calls[0].payload.subject, /^【営業】/);
});

test('ふつうの相談は【お問い合わせ】のまま', async () => {
  const { res, sent } = await call({ company: '見本整骨院', email: 'a@example.com', message: REAL_MSG, kind: 'modal' });
  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(res.body.sales, undefined);
  assert.match(sent.payload.subject, /^【お問い合わせ】/);
});

test('紹介パートナー募集のフォームは営業判定をしない', () => {
  assert.strictEqual(handler.salesScore({ message: SALES_MSG }, 'partner-energy'), 0);
  assert.ok(handler.salesScore({ message: SALES_MSG }, 'modal') >= 3);
});

test('開いてから3秒未満の送信は送らずに成功を返す', async () => {
  const { res, sent } = await call({ company: 'a', email: 'a@example.com', message: 'x', t: 800 });
  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(sent, null);
});

test('概算見積からの申込みには受付の確認メールを返し、営業扱いにしない', async () => {
  const mail = handler.autoReplyMail('tools-estimate-order');
  assert.ok(mail && /概算見積からのお申込み/.test(mail.text));
  const { res, sent } = await callAll({
    company: '見本運送株式会社', name: '見本 太郎', email: 'a@example.com', kind: 'tools-estimate-order',
    message: '今はExcelで配車を管理しています。',
    extra: ['進め方: この内容で発注に進む', '補助金: 利用を考えている', '対象: 業務システム開発（10〜30画面／Excel・スプレッドシート・Access）', '概算: 80〜230万円', '結果URL: /tools/estimate?c=sys&s=l&m=excel&i=line,app&u=q&b=unknown'],
  });
  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(res.body.sales, undefined);
  assert.strictEqual(sent.length, 2); // 社内通知 + 受付の確認メール
  assert.match(sent[0].subject, /^【お問い合わせ】/);
});
