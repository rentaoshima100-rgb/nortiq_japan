// Vercel serverless function — delivers contact-form inquiries by email via Resend.
//
// POST /api/contact  { company, name, email, phone, message, kind, ... }
//   -> { ok: true, id }
// 必須は email と、name か company のどちらか。
//
// Requires env RESEND_API_KEY. Optional env:
//   CONTACT_TO   (default rdaichi27@gmail.com)
//   CONTACT_FROM (default "Nortiq Labs <onboarding@resend.dev>")
//   AUTOREPLY_FROM (default "Nortiq Labs <info@nortiqlab.com>") 自動返信メールの差出人。Resend でドメイン認証済みであること
//   AUTOREPLY_OFF  ("1" で自動返信を止める)
//   LEDGER_URL / LEDGER_SECRET  問い合わせ台帳 (Apps Script のウェブアプリ) の送り先と合言葉。無ければ台帳には書かない
// The API key is read from the environment and must NEVER be committed.

const esc = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const arr = (a) => (Array.isArray(a) ? a.join(' / ') : (a == null ? '' : String(a)));


// --- 自動返信 (2026-11-29) -------------------------------------------------------------
// 広告LP (/lp/renewal, /lp/system) から送った人に、受付の確認メールを返す。
// - 差出人は nortiqlab.com (Resend でドメイン認証済みであること)。認証前・送信失敗のときは何もしない
//   (社内への通知メールとフォームの完了は、自動返信の成否に左右されない)。
// - 本文に入力内容は入れない。他人のアドレスを入れて送信されても、任意の文面を届ける手段にならないようにするため。
// - 返信先は info@nortiqlab.com。お客様がそのまま返信すれば Zoho の受信箱に届く。
const AUTOREPLY = {
  renewal: {
    topic: 'ホームページリニューアルのご相談',
    next: '今のサイトを拝見したうえで、無料のトップページ案とお見積りをお送りさせて頂きます。',
  },
  system: {
    topic: '業務システム開発のご相談',
    next: '30分のオンライン相談の日程をご案内させて頂きます。',
  },
};
const AUTOREPLY_SIGN = [
  '株式会社ノーティックラボ（登記上の商号：NORTIQLAB株式会社）',
  '〒604-0012 京都府京都市中京区竪大恩寺町751 シュデン二条201',
  '電話：080-1455-0832',
  'メール：info@nortiqlab.com',
  'https://nortiqlab.com/',
];
function autoReplyMail(kind) {
  const t = AUTOREPLY[kind];
  if (!t) return null;
  const paras = [
    'お問い合わせ頂き、誠にありがとうございます。',
    '株式会社ノーティックラボです。',
    `${t.topic}を受け付けさせて頂きました。`,
    '営業日24時間以内（土日祝を除く）に、担当より info@nortiqlab.com からご連絡させて頂きます。',
    t.next,
    '尚、追加でお伝え頂くことがございましたら、このメールにそのままご返信ください。',
    'このメールにお心当たりのない場合は、お手数ですが破棄をお願いいたします。',
    '引き続きよろしくお願いいたします。',
  ];
  const text = paras.join('\n\n') + '\n\n' + AUTOREPLY_SIGN.join('\n') + '\n';
  const html = '<div style="font-family:-apple-system,\'Segoe UI\',\'Hiragino Sans\',\'Yu Gothic\',sans-serif;color:#111;font-size:15px;line-height:1.9;max-width:620px">'
    + paras.map((p) => `<p style="margin:0 0 16px">${esc(p)}</p>`).join('')
    + '<hr style="margin:24px 0 16px;border:none;border-top:1px solid #ddd">'
    + `<p style="margin:0;font-size:13px;color:#555;line-height:1.8">${AUTOREPLY_SIGN.map(esc).join('<br>')}</p>`
    + '</div>';
  return { subject: '【Nortiq Labs】お問い合わせを受け付けました', text, html };
}
async function sendAutoReply(apiKey, to, kind) {
  if (process.env.AUTOREPLY_OFF === '1') return 'off';
  const mail = autoReplyMail(kind);
  if (!mail) return 'skip';
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.AUTOREPLY_FROM || 'Nortiq Labs <info@nortiqlab.com>',
        to,
        reply_to: 'info@nortiqlab.com',
        subject: mail.subject,
        html: mail.html,
        text: mail.text,
      }),
      signal: AbortSignal.timeout(6000),
    });
    return r.ok ? 'sent' : 'failed_' + r.status;
  } catch (_) {
    return 'error';
  }
}

// --- 問い合わせ台帳 (2026-12-02) ---------------------------------------------------------
// 届いた問い合わせを Google スプレッドシート「Nortiq 問い合わせ台帳」に1行ずつ追記する。
// 送り先は台帳に付けた Apps Script のウェブアプリ。台帳に商談化・成約の日を書くと、
// Google広告のデータマネージャーがそれを読んでコンバージョン「商談化」「成約」に戻す。
// - LEDGER_URL / LEDGER_SECRET (Vercel の環境変数) が無ければ何もしない。このリポジトリは公開なので、どちらもコードに書かない。
// - 失敗してもフォームは完了扱いのまま (通知メールは届いている)。
function ledgerFields(body, { kind, name, email }) {
  const ex = {};
  (Array.isArray(body.extra) ? body.extra : []).forEach((s) => {
    const i = String(s).indexOf(': ');
    if (i > 0) ex[String(s).slice(0, i)] = String(s).slice(i + 2);
  });
  const s = (v) => (v == null ? '' : String(v));
  return {
    kind,
    lp: s(body.lp || body.page || ex.lp),
    company: s(body.company),
    name,
    email,
    phone: s(body.phone),
    budget: s(ex['ご予算・ご希望の時期'] || body.timing),
    contactVia: s(ex['ご希望の連絡方法']),
    message: s(body.message),
    gclid: s(ex.gclid),
    gbraid: s(ex.gbraid),
    wbraid: s(ex.wbraid),
    utm_source: s(ex.utm_source),
    utm_campaign: s(ex.utm_campaign),
    keyword: s(ex['キーワード'] || ex.utm_term),
  };
}
async function appendLedger(fields) {
  const url = process.env.LEDGER_URL;
  const secret = process.env.LEDGER_SECRET;
  if (!url || !secret) return 'off';
  try {
    // Apps Script のウェブアプリは 302 で結果のURLへ移すので、リダイレクトを追う
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret, fields }),
      redirect: 'follow',
      signal: AbortSignal.timeout(8000),
    });
    const t = await r.text().catch(() => '');
    return /"ok"\s*:\s*true/.test(t) ? 'ok' : 'failed';
  } catch (_) {
    return 'error';
  }
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.status(405).json({ error: 'method_not_allowed' }); return; }

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
  if (!body || typeof body !== 'object') body = {};

  // 入力の長さに上限を置く (2026-10)。以前は無制限で、巨大な本文をそのままメールにして送れた。
  // 本文は 10,000 文字、それ以外の項目は 500 文字、配列は 20 件 × 100 文字まで (フォームの入力はどれもこの範囲)。
  for (const k of Object.keys(body)) {
    const v = body[k];
    if (typeof v === 'string') body[k] = v.slice(0, k === 'message' ? 10000 : 500);
    else if (Array.isArray(v)) body[k] = v.slice(0, 20).map((x) => String(x == null ? '' : x).slice(0, 100));
    else if (v != null && typeof v === 'object') body[k] = '';
  }

  // Honeypot (LP の非表示フィールド)。埋まっていたらボット扱いで送らずに成功を返す。
  if (String(body.hp || '').trim()) { res.status(200).json({ ok: true, id: null }); return; }

  // 必須はメールアドレスと、ご担当者名か貴社名のどちらか (2026-11)。資料請求フォームを「貴社名とメール」だけに
  // 軽くしたので、担当者名は空で届くことがある。LP のフォームは今も両方を必須で送ってくる。
  const name = String(body.name || '').trim();
  const company = String(body.company || '').trim();
  const email = String(body.email || '').trim();
  if ((!name && !company) || !email) { res.status(400).json({ error: 'name_email_required' }); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { res.status(400).json({ error: 'invalid_email' }); return; }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) { res.status(500).json({ error: 'email_not_configured' }); return; }

  const to = process.env.CONTACT_TO || 'rdaichi27@gmail.com';
  const from = process.env.CONTACT_FROM || 'Nortiq Labs <onboarding@resend.dev>';
  const kind = String(body.kind || 'main');

  const rows = [
    ['貴社名', body.company],
    ['ご担当者名', name],
    ['メールアドレス', email],
    ['電話番号', body.phone],
    // 紹介パートナー募集LP (/partner/energy) の項目。他のフォームは送らないので空欄で落ちる
    ['会社の種類', body.companyType],
    ['施工できるエリア', arr(body.areas)],
    ['蓄電池の後付け', body.retrofit],
    ['ご希望の日時', body.preferredTime],
    // LP のフォームが data-label で付けた項目 (lp.js が「ラベル: 値」の文字列にして extra[] で送る。
    // 上の長さ制限で 20 件 × 100 文字まで)。見積もり診断 (/shindan/battery) の回答と結果など
    ...(Array.isArray(body.extra) ? body.extra.map((s) => {
      const i = String(s).indexOf(': ');
      return i > 0 ? [String(s).slice(0, i), String(s).slice(i + 2)] : ['項目', String(s)];
    }) : []),
    ['所在地', body.address],
    ['カテゴリ', arr(body.categories)],
    ['お問い合わせ', arr(body.inqTypes)],
    ['きっかけ', arr(body.reasons)],
    ['流入元', body.source],
    ['最寄り駅', body.station],
    ['サイトURL', body.siteUrl],
    ['ご相談内容（種別）', body.topic],
    ['ご希望の時期', body.timing],
    ['業種', body.industry],
    ['募集職種', body.jobs],
    ['流入LP', body.lp],
    // 本体サイトのフォームが送る、資料請求されたページのパス (例 /pricing)
    ['送信元ページ', body.page],
  ].filter(([, v]) => v != null && String(v).trim() !== '');

  const tableRows = rows.map(([k, v]) =>
    `<tr><th style="text-align:left;padding:7px 14px;background:#f5f5f7;white-space:nowrap;vertical-align:top;border:1px solid #eee">${esc(k)}</th>`
    + `<td style="padding:7px 14px;border:1px solid #eee">${esc(v)}</td></tr>`
  ).join('');
  const msgHtml = esc(body.message || '(記入なし)').replace(/\n/g, '<br>');

  const subject = `【お問い合わせ】${(body.company || name)} 様 (${kind})`;
  const html = `
    <div style="font-family:-apple-system,'Segoe UI',sans-serif;color:#111;max-width:660px">
      <h2 style="font-size:18px;margin:0 0 16px">サイトからの新規お問い合わせ</h2>
      <table style="border-collapse:collapse;font-size:14px;width:100%">${tableRows}</table>
      <h3 style="font-size:15px;margin:22px 0 8px">ご相談内容</h3>
      <p style="font-size:14px;line-height:1.8;margin:0">${msgHtml}</p>
      <hr style="margin:22px 0;border:none;border-top:1px solid #eee">
      <p style="font-size:12px;color:#888;margin:0">フォーム種別: ${esc(kind)} ／ 送信: ${new Date().toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo' })}</p>
    </div>`;
  const text = rows.map(([k, v]) => `${k}: ${v}`).join('\n')
    + `\n\nご相談内容:\n${body.message || '(記入なし)'}\n\nフォーム種別: ${kind}`;

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to, reply_to: email, subject, html, text }),
    });
    if (!r.ok) {
      const detail = await r.text().catch(() => '');
      res.status(502).json({ error: 'send_failed', detail: String(detail).slice(0, 400) });
      return;
    }
    const data = await r.json().catch(() => ({}));
    // 社内への通知が届いたあとで、お客様へ受付の確認メールを送る。失敗してもフォームは完了扱いのまま。
    // 台帳への追記も同時に行う (待ち時間を足さないため並べて実行)。台帳の成否は応答に含めない
    const [autoReply, ledger] = await Promise.all([
      sendAutoReply(apiKey, email, kind),
      appendLedger(ledgerFields(body, { kind, name, email })),
    ]);
    if (ledger !== 'ok' && ledger !== 'off') console.warn('[contact] ledger append', ledger);
    const out = { ok: true, id: data.id || null };
    if (autoReply !== 'skip' && autoReply !== 'off') out.autoReply = autoReply; // 対象外のフォームは従来の応答のまま
    res.status(200).json(out);
  } catch (e) {
    res.status(502).json({ error: 'send_exception', detail: String((e && e.message) || e) });
  }
};
module.exports.autoReplyMail = autoReplyMail;
module.exports.ledgerFields = ledgerFields;
