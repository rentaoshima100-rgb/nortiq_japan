/* Nortiq Labs — サンクスページ (/thanks) のコンバージョン送信
 * 設計書「Google広告用LP・計測 設計書（Nortiq）」4章 4 の実装。
 *
 * フォームの送達後に lp.js が sessionStorage['nq_lead'] を書いてから、このページへ移る。
 * 控えが無い (= フォームを通らない直接アクセス・再読み込み) ときは何も送らない。
 * 送るもの:
 *   - Google広告「問い合わせフォーム送信（広告タグ）」… window.NORTIQ_CONV.contact (build.js の GADS_ID / GADS_LABEL_CONTACT)
 *     拡張コンバージョン用に user_data (メール・電話。gtag がハッシュ化して送る) と transaction_id (二重計上の防止)
 *   - GA4 generate_lead (観察用。入札には使わない)
 * GADS_ID が空のあいだは NORTIQ_CONV.contact が null なので、GA4 だけが送られる。
 */
(function () {
  'use strict';
  var d = null;
  try { d = JSON.parse(window.sessionStorage.getItem('nq_lead') || 'null'); } catch (_) {}
  if (!d || !d.email) return;
  try { window.sessionStorage.removeItem('nq_lead'); } catch (_) {}

  // 次に起きることの案内に、選んだLPの名前を出す (任意)
  var lpName = { renewal: 'ホームページリニューアル', system: 'システム開発' }[d.lp];
  var slot = document.getElementById('thanks-topic');
  if (slot && lpName) { slot.textContent = '「' + lpName + '」のご相談として受け付けました。'; slot.hidden = false; }

  try {
    if (typeof window.gtag !== 'function') return;
    var ud = { email: d.email };
    if (d.phone) ud.phone_number = d.phone;
    window.gtag('set', 'user_data', ud);
    var target = window.NORTIQ_CONV && window.NORTIQ_CONV.contact;
    if (target) window.gtag('event', 'conversion', { send_to: target, transaction_id: d.id });
    window.gtag('event', 'generate_lead', { lead_type: 'contact', currency: 'JPY', form_kind: d.lp || 'lp', lp: d.lp || '' });
  } catch (_) { /* 計測の失敗で画面を止めない */ }
})();
