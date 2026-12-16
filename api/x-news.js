// Vercel serverless function — 自社の X (@RenDaichi147380) の新しい投稿・記事を、お知らせページ (/news) 用に返す。
//
// GET /api/x-news -> 200 { items: [{ id, date: 'YYYY.MM.DD', kind: '記事' | '投稿', title, url }] }
//
// X の公式 API v2 (GET /2/users/{id}/tweets) だけを使う。返信とリポストは除き、新しい順に最大 MAX_ITEMS 件。
// env: X_BEARER_TOKEN (必須。X の開発者コンソールで発行する読み取り用トークン)。
//      無ければ items は空で返し、お知らせページは手書きの分だけを表示する (エラーにはしない)。
// 料金: 読み取りは従量課金 (投稿 0.005ドル/件、ユーザー 0.010ドル/回。同じものは1日1回だけ課金。2026-12 に docs.x.com で確認)。
//       CDN に1時間置くので、サイトの表示回数が増えても X への問い合わせは増えない。

const USERNAME = 'RenDaichi147380';
const API = 'https://api.x.com/2';
const FETCH_COUNT = 10;
const MAX_ITEMS = 10;
const TITLE_MAX = 60;

let cachedUserId = null;

function decodeEntities(s) {
  return s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
}

function clip(s) {
  const chars = Array.from(s);
  return chars.length > TITLE_MAX ? chars.slice(0, TITLE_MAX).join('') + '…' : s;
}

// 投稿文から見出しにする1行を取り出す。URL とハッシュタグだけの行は飛ばす
function headline(text) {
  const lines = decodeEntities(String(text || ''))
    .replace(/https?:\/\/\S+/g, '')
    .split(/\r?\n/)
    .map((l) => l.replace(/[#＃][^\s#＃]+/g, '').replace(/\s+/g, ' ').trim())
    .filter((l) => /[\p{L}\p{N}]/u.test(l));
  return clip(lines[0] || '');
}

function jstDate(iso) {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return null;
  return new Date(t + 9 * 3600 * 1000).toISOString().slice(0, 10).replace(/-/g, '.');
}

function toItem(post) {
  if (!post || !/^\d{1,19}$/.test(String(post.id || ''))) return null;
  const date = jstDate(post.created_at);
  if (!date) return null;
  const articleTitle = post.article && typeof post.article.title === 'string' ? post.article.title.trim() : '';
  const full = (post.note_tweet && post.note_tweet.text) || post.text;
  const title = articleTitle ? clip(articleTitle) : headline(full);
  if (!title) return null;
  return {
    id: String(post.id),
    date,
    kind: post.article ? '記事' : '投稿',
    title,
    url: `https://x.com/${USERNAME}/status/${post.id}`,
  };
}

async function xGet(path, token) {
  const r = await fetch(API + path, {
    headers: { Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(5000),
  });
  if (!r.ok) throw new Error('http ' + r.status);
  return r.json();
}

async function loadItems(token) {
  if (!cachedUserId) {
    const u = await xGet(`/users/by/username/${USERNAME}`, token);
    const id = u && u.data && String(u.data.id || '');
    if (!/^\d{1,19}$/.test(id || '')) throw new Error('user not found');
    cachedUserId = id;
  }
  const q = new URLSearchParams({
    max_results: String(FETCH_COUNT),
    exclude: 'replies,retweets',
    'tweet.fields': 'created_at,article,note_tweet',
  });
  const body = await xGet(`/users/${cachedUserId}/tweets?${q}`, token);
  return (Array.isArray(body.data) ? body.data : []).map(toItem).filter(Boolean).slice(0, MAX_ITEMS);
}

module.exports = async (req, res) => {
  if (req.method !== 'GET') { res.setHeader('Cache-Control', 'no-store'); res.status(405).end(); return; }
  // クエリ違いで CDN のキャッシュを外され、X への問い合わせ (=課金) が増えるのを防ぐ
  if (String(req.url || '').includes('?')) { res.setHeader('Cache-Control', 'no-store'); res.status(400).end(); return; }

  const token = process.env.X_BEARER_TOKEN;
  if (!token) {
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300');
    res.status(200).json({ items: [] });
    return;
  }
  try {
    const items = await loadItems(token);
    res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400');
    res.status(200).json({ items });
  } catch (e) {
    // トークンや応答の中身はログに出さない
    console.error('[x-news] failed', String((e && e.message) || 'error').slice(0, 80));
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300');
    res.status(200).json({ items: [] });
  }
};

module.exports.toItem = toItem;
module.exports.headline = headline;
