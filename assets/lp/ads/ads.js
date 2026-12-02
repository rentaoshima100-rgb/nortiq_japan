/* Nortiq Labs — Google広告用LP (/lp/renewal, /lp/system) の計測補助
 * 設計書「Google広告用LP・計測 設計書（Nortiq）」4章 2 の実装。
 *
 * 広告から来た人が別のページを見てから問い合わせても、クリックID (gclid / gbraid / wbraid) と
 * utm が消えないように、このブラウザの localStorage に90日間保存する。
 * フォームの hidden 項目 (name が同じもの) に入れ、lp.js が data-label 付きの項目として
 * extra[] で /api/contact に送る (問い合わせ通知メールの表と、スプレッドシート「Nortiq 問い合わせ台帳」に残る。
 * 台帳に商談化・成約の日を書くと、Google広告のデータマネージャーが毎日読んで広告に戻す)。
 * 自分のアクセス (?nq_internal=1 を開いた端末) でも保存はする (テスト送信で隠し項目を確かめるため)。
 */
(function () {
  'use strict';
  // nq_kw / nq_mt は Google広告のキャンペーンの「最終ページURLのサフィックス」(nq_kw={keyword}&nq_mt={matchtype}) で付く。
  // 問い合わせ台帳の「キーワード」に入れて、どの検索語句の広告から来た問い合わせかを見るため (2026-12)
  var KEYS = ['gclid', 'gbraid', 'wbraid', 'utm_source', 'utm_campaign', 'utm_term', 'nq_kw', 'nq_mt'];
  var MAX_AGE = 90 * 24 * 60 * 60 * 1000;
  var params;
  try { params = new URLSearchParams(location.search); } catch (_) { return; }

  try {
    KEYS.forEach(function (k) {
      var v = params.get(k);
      if (v) window.localStorage.setItem('nq_' + k, JSON.stringify({ v: String(v).slice(0, 200), t: Date.now() }));
    });
  } catch (_) { /* 保存できない環境では、このページを開いたときの値だけ使う */ }

  function read(k) {
    var now = params.get(k);
    if (now) return String(now).slice(0, 200);
    try {
      var o = JSON.parse(window.localStorage.getItem('nq_' + k) || 'null');
      return o && Date.now() - o.t < MAX_AGE ? String(o.v || '') : '';
    } catch (_) { return ''; }
  }

  function fill() {
    KEYS.forEach(function (k) {
      document.querySelectorAll('input[name="' + k + '"]').forEach(function (el) { el.value = read(k); });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fill); else fill();

  // 「LINEで相談する」など、連絡方法を決めて押すボタン (data-contactvia="line")。
  // フォームの「ご希望の連絡方法」を合わせてからフォームへ移る。
  // LP-B の「LINEで相談する」は 2026-11-30 から LINE公式アカウント (@498ynxrl) への直リンクにしたので、今この属性を使うボタンは無い。
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-contactvia]');
    if (!el) return;
    var sel = document.querySelector('select[name="contactVia"]');
    if (sel) sel.value = el.getAttribute('data-contactvia');
  });
})();

/* 控えめな表示アニメーション: data-reveal の要素が画面に入ったら is-in を付ける */
(function () {
  'use strict';
  window.__nqReveal = true;
  var els = document.querySelectorAll("[data-reveal]");
  if (!els.length) return;
  if (!('IntersectionObserver' in window)) { els.forEach(function (el) { el.classList.add('is-in'); }); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  els.forEach(function (el) { io.observe(el); });
})();
