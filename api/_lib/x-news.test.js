const test = require('node:test');
const assert = require('node:assert');
const handler = require('../x-news');

const { toItem, headline } = handler;

test('toItem: X記事は記事タイトルを使い、日付は日本時間にする', () => {
  assert.deepStrictEqual(
    toItem({ id: '2117837727689539807', created_at: '2026-11-03T20:00:00.000Z', text: 'https://t.co/abc', article: { title: '制作会社と連絡が取れない会社へ' } }),
    { id: '2117837727689539807', date: '2026.11.04', kind: '記事', title: '制作会社と連絡が取れない会社へ', url: 'https://x.com/RenDaichi147380/status/2117837727689539807' },
  );
});

test('headline: URLとタグだけの行を飛ばし、最初の文を短くする', () => {
  assert.strictEqual(headline('#AI #DX\nhttps://t.co/x\n\nA &amp; B を試した #検証\n2行目'), 'A & B を試した');
  assert.strictEqual(Array.from(headline('あ'.repeat(100))).length, 61);
  assert.strictEqual(headline('https://t.co/x 👇'), '');
});

test('toItem: 見出しにできない投稿・形式の違うデータは捨てる', () => {
  for (const p of [null, {}, { id: 'x', created_at: '2026-11-03T20:00:00Z', text: 'a' }, { id: '1', text: 'a' }, { id: '1', created_at: '2026-11-03T20:00:00Z', text: 'https://t.co/x' }]) {
    assert.strictEqual(toItem(p), null);
  }
});

function call({ method = 'GET', url = '/api/x-news' } = {}) {
  return new Promise((resolve) => {
    const out = { headers: {} };
    const res = {
      setHeader(k, v) { out.headers[k] = v; },
      status(code) { out.code = code; return this; },
      json(body) { out.body = body; resolve(out); },
      end() { resolve(out); },
    };
    handler({ method, url }, res);
  });
}

test('handler: トークンが無ければ空・クエリ付きは拒否・取得失敗でも空で返す', async () => {
  const saved = { token: process.env.X_BEARER_TOKEN, fetch: global.fetch, err: console.error };
  try {
    delete process.env.X_BEARER_TOKEN;
    global.fetch = async () => { throw new Error('呼ばれないはず'); };
    assert.deepStrictEqual((await call()).body, { items: [] });
    assert.strictEqual((await call({ url: '/api/x-news?a=1' })).code, 400);
    assert.strictEqual((await call({ method: 'POST' })).code, 405);

    process.env.X_BEARER_TOKEN = 'test-token';
    console.error = () => {};
    global.fetch = async () => ({ ok: false, status: 429 });
    assert.deepStrictEqual((await call()).body, { items: [] });

    const urls = [];
    global.fetch = async (u) => {
      urls.push(u);
      return { ok: true, json: async () => (u.includes('/by/username/')
        ? { data: { id: '123' } }
        : { data: [{ id: '9', created_at: '2026-12-16T01:00:00Z', text: '新しい投稿です' }] }) };
    };
    const r = await call();
    assert.strictEqual(r.body.items[0].title, '新しい投稿です');
    assert.match(r.headers['Cache-Control'], /s-maxage=3600/);
    assert.match(urls[1], /\/users\/123\/tweets\?.*exclude=replies%2Cretweets/);
  } finally {
    if (saved.token === undefined) delete process.env.X_BEARER_TOKEN; else process.env.X_BEARER_TOKEN = saved.token;
    global.fetch = saved.fetch; console.error = saved.err;
  }
});
