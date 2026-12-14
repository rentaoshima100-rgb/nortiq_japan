/* /lp/system の料金のすぐ下にある短い申込み (#quick-form)。2026-12
 * Clarity (12/7〜12/13): 「費用」の広告で来た人は #price に着き、料金を読んでそこで帰っていた。
 * スマホでは、ページ一番下のフォームまで届いた人がいなかった。
 * ここでは送信の仕組みを2つ持たない。入力を下の #contact-form に写し、同じ送信処理
 * (assets/lp/common/lp.js: 検証・ボット判定・広告の計測・サンクスページへの移動) に任せる。 */
(function () {
  'use strict';
  var q = document.getElementById('quick-form');
  var main = document.getElementById('contact-form');
  if (!q || !main) return;
  var qStatus = document.getElementById('quick-status');
  var mStatus = document.getElementById('form-status');
  var qBtn = q.querySelector('button[type="submit"]');
  var qLabel = qBtn ? qBtn.textContent : '';

  function setStatus(msg, kind) {
    if (!qStatus) return;
    qStatus.textContent = msg || '';
    qStatus.className = 'form__status' + (kind ? ' form__status--' + kind : '');
    qStatus.hidden = !msg;
  }

  function mark(el, bad) {
    var box = el.closest('.field') || el.closest('.consent');
    if (box) box.classList.toggle('is-invalid', bad);
    if (bad) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
  }

  // 入力し直したら赤枠を外す
  q.addEventListener('input', function (e) {
    var el = e.target;
    if (el && el.getAttribute('aria-invalid')) mark(el, false);
  });
  q.addEventListener('change', function (e) {
    var el = e.target;
    if (el && el.type === 'checkbox' && el.checked) mark(el, false);
  });

  var NAMES = { company: '会社名', name: 'お名前', email: 'メールアドレス', consent: '個人情報の取り扱いへの同意' };

  q.addEventListener('submit', function (e) {
    e.preventDefault();
    var missing = [];
    q.querySelectorAll('[required]').forEach(function (el) {
      var bad = el.type === 'checkbox' ? !el.checked : !el.value.trim();
      if (!bad && el.type === 'email') bad = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim());
      mark(el, bad);
      if (bad) missing.push(el);
    });
    if (missing.length) {
      setStatus('未入力の項目があります（' + missing.map(function (el) { return NAMES[el.name] || ''; }).join('、') + '）。赤枠の項目をご確認ください。', 'error');
      try { missing[0].focus(); } catch (_) {}
      return;
    }

    // 下のフォームに写す (同じ name の項目へ)
    ['company', 'name', 'email', 'note'].forEach(function (n) {
      var from = q.querySelector('[name="' + n + '"]');
      var to = main.querySelector('[name="' + n + '"]');
      if (from && to) to.value = from.value.trim();
    });
    var consent = main.querySelector('[name="consent"]');
    if (consent) consent.checked = true;
    var entry = main.querySelector('[name="entry"]');
    if (entry) entry.value = '料金の下の短いフォーム';

    setStatus('送信しています…', '');
    if (qBtn) { qBtn.disabled = true; qBtn.textContent = '送信中…'; }

    // 下のフォームの結果 (エラー文) をこちらにも出す。成功時は lp.js がサンクスページへ移動する。
    if (mStatus && 'MutationObserver' in window) {
      var mo = new MutationObserver(function () {
        if (!mStatus.hidden && mStatus.textContent) {
          setStatus(mStatus.textContent, 'error');
          if (qBtn) { qBtn.disabled = false; qBtn.textContent = qLabel; }
          mo.disconnect();
        }
      });
      mo.observe(mStatus, { attributes: true, childList: true, characterData: true, subtree: true });
    }

    if (typeof main.requestSubmit === 'function') main.requestSubmit();
    else main.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
  });
})();
