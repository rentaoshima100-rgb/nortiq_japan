/* Nortiq Labs — サービスLP共通スクリプト
 * FAQ開閉 / H1差し替え / GA4イベント / フォーム送信 (/api/contact → Resend)
 * 本体サイト (components.jsx の sendInquiry / nqTrack) と同じ規約で動く。
 */
(function () {
  'use strict';

  var body = document.body;
  var LP = body.dataset.lp || '';

  // ---------- GA4 (gtag は build.js が <head> に注入。無い環境では何もしない) ----------
  function track(name, params, convKey) {
    try {
      if (typeof window.gtag !== 'function') return;
      var p = Object.assign({ lp: LP }, params || {});
      window.gtag('event', name, p);
      var target = convKey && window.NORTIQ_CONV ? window.NORTIQ_CONV[convKey] : null;
      if (target) window.gtag('event', 'conversion', { send_to: target });
    } catch (_) { /* analytics must never throw into the UI */ }
  }

  // ---------- H1 A/B: ?h1=b / ?h1=c で代替案を表示 (判断用。本番はHTMLを書き換えて確定) ----------
  var h1 = document.querySelector('[data-h1-variants]');
  var v = new URLSearchParams(location.search).get('h1');
  if (h1 && v && h1.dataset['h1' + v.toUpperCase()]) {
    h1.innerHTML = h1.dataset['h1' + v.toUpperCase()];
  }

  // ---------- FAQ アコーディオン (初期状態は1問目のみ開く。構造化データは全問出力済み) ----------
  document.querySelectorAll('.faq__item').forEach(function (item) {
    var btn = item.querySelector('.faq__q');
    var panel = item.querySelector('.faq__a');
    if (!btn || !panel) return;
    btn.addEventListener('click', function () {
      var open = item.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  // ---------- CTA クリック計測 ----------
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-ga]');
    if (el) track(el.dataset.ga, { location: el.dataset.gaLocation || '' });
  });

  // ---------- 次ページ提案 (nq) のセッションログ ----------
  // 本体サイト (nq-suggest.jsx の NQ) が sessionStorage['nq_s'] に持つ閲覧履歴へ、このLPの1件を
  // 同じ形式 {u,t,sc,dw} で追記する。LPはフルリロードで開くので、ここで書かないと履歴からLPが抜け、
  // 「カードを押してLPを読んだか」(nq_engaged) も本体側で判定できない。
  // キーが既に在るときだけ動く (= 本体側で session_log が有効で、セッションが始まっている)。
  // 無ければ何も読み書きしない。LP着地のセッションをここから始めることもしない (IDの発行は本体側だけ)。
  var nqGoalContact = function () {}; // フォーム送達時に呼ぶ。nq のセッションが在るときだけ、下で中身を入れる
  (function () {
    var KEY = 'nq_s';
    var MAX_PAGES = 30; // nq-suggest.jsx の保持上限と同じ
    try {
      if (!window.sessionStorage.getItem(KEY)) return;
    } catch (_) { return; }

    var path = location.pathname.replace(/\/+$/, '') || '/';
    var entry = null;   // いま追記している1件 (t で同定する)
    var since = document.hidden ? 0 : Date.now();
    var dwMs = 0;
    var sc = 0;

    function load() {
      try {
        var s = JSON.parse(window.sessionStorage.getItem(KEY) || 'null');
        return s && /^r_[a-z0-9]{6,16}$/.test(String(s.sid || '')) && Array.isArray(s.pages) ? s : null;
      } catch (_) { return null; }
    }
    // 毎回読み直してから書く。別タブの本体サイトが同じキーを更新していても、履歴を巻き戻さない。
    function write(push) {
      try {
        var s = load();
        if (!s) return;
        if (push) {
          entry = { u: path, t: Date.now(), sc: 0, dw: 0 };
          s.pages.push(entry);
          if (s.pages.length > MAX_PAGES) s.pages = s.pages.slice(-MAX_PAGES);
        } else if (entry) {
          for (var i = s.pages.length - 1; i >= 0; i--) {
            if (s.pages[i].u === entry.u && s.pages[i].t === entry.t) {
              s.pages[i].sc = sc;
              s.pages[i].dw = Math.round(dwMs / 1000);
              break;
            }
          }
        }
        window.sessionStorage.setItem(KEY, JSON.stringify(s));
      } catch (_) { /* 容量超過など。履歴が1件欠けるだけで、LPの動作には影響しない */ }
    }
    function tick() {
      if (!since) return;
      var now = Date.now();
      dwMs += now - since;
      since = now;
    }

    write(true);
    if (!entry) return;

    // フォームの送達 = ゴール到達 (設計書10章の nq_goal)。本体サイトの NQ.goal('contact') と同じ扱いにする。
    // 提案カードの行き先として最優先のLPで成約しても goal が残らないと、KPI にも学習の成果信号にも入らない。
    // 本体の nq-config.json はここから読めないので、送ってよいかは本体が nq_s に控えたフラグに従う
    // (ga = GA4 / ev = /api/nq-event)。控えが無い・0 なら送らない。設定で止めたら LP 側も止まる。
    // 送るのは決定ID・種別・パスだけ。フォームの入力値は渡さない。
    nqGoalContact = function () {
      try {
        var s = load();
        if (!s) return;
        var goals = Array.isArray(s.goals) ? s.goals : [];
        if (goals.indexOf('contact') >= 0) return; // goal 種別ごとに1セッション1回 (本体と同じ)
        goals.push('contact');
        s.goals = goals;
        // 読み直した全体をそのまま書き戻す (知らないフィールドを落とさない)。書けなくても送信は続ける。
        try { window.sessionStorage.setItem(KEY, JSON.stringify(s)); } catch (_) {}
        var did = typeof s.did === 'string' ? s.did : null;
        if (s.ga === 1) track('nq_goal', { decision_id: did, goal: 'contact' });
        if (s.ev === 1 && window.navigator && typeof window.navigator.sendBeacon === 'function') {
          // 本体と同じく文字列ボディ (text/plain) の sendBeacon。完了表示の直後に離脱されても落ちにくい。
          window.navigator.sendBeacon('/api/nq-event', JSON.stringify({
            session_id: s.sid, decision_id: did, type: 'goal', goal: 'contact', page_url: path
          }));
        }
      } catch (_) { /* 計測の失敗でフォームの完了表示を止めない */ }
    };

    var ticking = false;
    function measure() {
      ticking = false;
      var y = window.scrollY || window.pageYOffset || 0;
      if (y <= 0) return; // 実際に読み進めた分だけ数える
      var h = document.documentElement;
      var max = h.scrollHeight - h.clientHeight;
      var pct = max > 0 ? Math.round(Math.max(0, Math.min(100, (y / max) * 100))) : 100;
      if (pct > sc) sc = pct;
    }
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      if (window.requestAnimationFrame) window.requestAnimationFrame(measure); else setTimeout(measure, 100);
    }, { passive: true });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { tick(); since = 0; write(false); } else { since = Date.now(); }
    });
    window.addEventListener('pagehide', function () { tick(); write(false); });
    // bfcache から戻ったときは、新しいページ表示として1件足す (本体側の pageshow と同じ扱い)
    window.addEventListener('pageshow', function (e) {
      if (!e.persisted) return;
      dwMs = 0; sc = 0; since = document.hidden ? 0 : Date.now();
      write(true);
    });
  })();

  // ---------- フォーム送信 ----------
  var form = document.getElementById('contact-form');
  if (!form) return;

  var submitBtn = form.querySelector('button[type="submit"]');
  var status = document.getElementById('form-status');
  var done = document.getElementById('form-done');
  var submitLabel = submitBtn ? submitBtn.textContent : '';

  function setStatus(msg, kind) {
    if (!status) return;
    status.textContent = msg || '';
    status.className = 'form__status' + (kind ? ' form__status--' + kind : '');
    status.hidden = !msg;
  }

  function fieldError(el, msg) {
    var field = el.closest('.field') || el.closest('.consent');
    if (field) field.classList.toggle('is-invalid', !!msg);
    if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
  }

  // 未入力の項目の名前 (エラー文に並べる)。囲みの aria-label → label[for] の文字 → 同意のチェック の順で探す。
  function itemName(el) {
    var group = el.closest('[data-required-group]');
    if (group && group.getAttribute('aria-label')) return group.getAttribute('aria-label').replace(/[（(]必須[）)]/g, '').trim();
    if (el.id) {
      var lab = form.querySelector('label[for="' + el.id + '"]');
      // ラベルの中の「必須」バッジ (span) を除いた、先頭の文字だけを取る
      if (lab && lab.childNodes[0] && lab.childNodes[0].nodeType === 3 && lab.childNodes[0].textContent.trim()) return lab.childNodes[0].textContent.trim();
    }
    if (el.name === 'consent') return '個人情報の取り扱いへの同意';
    return el.dataset.label || el.getAttribute('aria-label') || '';
  }

  // いま未入力として示している項目 ({ box: 赤枠を付けた囲み, el: フォーカス先, name })。
  // 入力で解消されたら一覧から外し、エラー文も書き換える (直したのに文が残って迷わせない)。
  var missing = [];

  function showMissing() {
    missing = missing.filter(function (m) { return m.box.classList.contains('is-invalid'); });
    if (!missing.length) { setStatus('', ''); return; }
    var names = [];
    missing.forEach(function (m) { if (m.name && names.indexOf(m.name) < 0) names.push(m.name); });
    setStatus('未入力の項目があります' + (names.length ? '（' + names.join('、') + '）' : '') + '。赤枠の項目をご確認ください。', 'error');
  }

  // 未入力の項目まで移動する。チェックボックスやラジオは focus() だけでは画面が動かない端末がある (iOS Safari)。
  function goToMissing() {
    var m = missing[0];
    if (!m) return;
    try { m.box.scrollIntoView({ block: 'center' }); } catch (_) { m.box.scrollIntoView(); }
    try { m.el.focus({ preventScroll: true }); } catch (_) { m.el.focus(); }
  }

  function validate() {
    missing = [];
    form.querySelectorAll('[required]').forEach(function (el) {
      var bad = el.type === 'checkbox' ? !el.checked : !el.value.trim();
      if (!bad && el.type === 'email') bad = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim());
      fieldError(el, bad ? 'required' : '');
      if (bad) missing.push({ box: el.closest('.field') || el.closest('.consent') || el, el: el, name: itemName(el) });
    });
    // 複数選択 (checkbox 群) と単一選択 (radio 群) の必須は、入力ごとの required では表せない
    // (checkbox に required を付けると「全部にチェック」の意味になる)。囲みの .field に
    // data-required-group を置き、その中のどれか1つがチェックされていれば OK とする (lp/partner/energy)。
    form.querySelectorAll('[data-required-group]').forEach(function (group) {
      var inputs = group.querySelectorAll('input[type="checkbox"],input[type="radio"]');
      var any = false;
      inputs.forEach(function (i) { if (i.checked) any = true; });
      group.classList.toggle('is-invalid', !any);
      if (!any && inputs[0]) missing.push({ box: group, el: inputs[0], name: itemName(inputs[0]) });
    });
    // ページの上から順に並べる (required の項目と選択の群が混ざっていても、最初の未入力へ移動する)
    missing.sort(function (a, b) {
      return (a.box.compareDocumentPosition(b.box) & Node.DOCUMENT_POSITION_FOLLOWING) ? -1 : 1;
    });
    return missing.length === 0;
  }

  // ---------- 入力の一時保存 (form に data-persist があるLPだけ) ----------
  // Clarity (2026-11-09、/partner/energy・スマホ): 「個人情報の取扱い」を開いて戻るとページが読み直され、
  // 全項目を最初から入れ直していた。入力をこのタブの sessionStorage に控え、読み直されても元に戻す。
  // 控えるのは目に見える入力欄だけ (hidden とハニーポットは対象外)。送信が届いたら消す。タブを閉じても消える。
  var DRAFT_KEY = 'nq_form_draft:' + location.pathname.replace(/\/+$/, '');
  var persist = form.hasAttribute('data-persist');
  function draftFields() {
    var out = [];
    form.querySelectorAll('input,select,textarea').forEach(function (el) {
      if (!el.name || el.name === 'website') return;
      if (el.type === 'hidden' || el.type === 'password' || el.type === 'file' || el.type === 'submit') return;
      out.push(el);
    });
    return out;
  }
  function saveDraft() {
    if (!persist) return;
    try {
      var data = draftFields().map(function (el) {
        return (el.type === 'checkbox' || el.type === 'radio') ? { n: el.name, v: el.value, c: el.checked } : { n: el.name, t: String(el.value || '').slice(0, 2000) };
      });
      window.sessionStorage.setItem(DRAFT_KEY, JSON.stringify(data));
    } catch (_) { /* 保存できない環境 (プライベートブラウズの制限など) では、従来どおり動く */ }
  }
  function clearDraft() {
    try { window.sessionStorage.removeItem(DRAFT_KEY); } catch (_) {}
  }
  function restoreDraft() {
    if (!persist) return;
    try {
      var data = JSON.parse(window.sessionStorage.getItem(DRAFT_KEY) || 'null');
      if (!Array.isArray(data)) return;
      var fields = draftFields();
      data.forEach(function (d) {
        if (!d || typeof d.n !== 'string') return;
        fields.forEach(function (el) {
          if (el.name !== d.n) return;
          if (el.type === 'checkbox' || el.type === 'radio') {
            if (el.value === d.v) el.checked = !!d.c;
          } else if (typeof d.t === 'string' && !el.value) {
            el.value = d.t; // すでに値がある欄 (ブラウザが自分で戻した場合) は上書きしない
          }
        });
      });
    } catch (_) {}
  }
  restoreDraft();

  form.querySelectorAll('input,select,textarea').forEach(function (el) {
    var onEdit = function () {
      fieldError(el, '');
      if (missing.length) showMissing();
      saveDraft();
    };
    el.addEventListener('input', onEdit);
    el.addEventListener('change', onEdit);
  });

  // エラー文を押したら、未入力の項目へ移動する (Clarity の録画で、エラー文そのものが2回押されていた)
  if (status) {
    status.addEventListener('click', function () { if (missing.length) goToMissing(); });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate()) {
      showMissing();
      goToMissing();
      track('form_invalid', { missing: missing.length });
      return;
    }
    missing = [];
    var fd = new FormData(form);
    var topicSel = form.querySelector('[name="topic"]');
    var timingSel = form.querySelector('[name="timing"]');
    // select はラベル文字列、hidden/text はそのままの値を返す
    var label = function (sel) {
      if (!sel) return '';
      if (!sel.options) return String(sel.value || '');
      if (sel.selectedIndex < 0 || !sel.value) return '';
      return sel.options[sel.selectedIndex].text;
    };

    // api/contact.js が読むキーに合わせる (company / name / email / phone / siteUrl / message / kind)
    var payload = {
      kind: LP || 'lp',
      lp: location.pathname,
      company: String(fd.get('company') || '').trim(),
      name: String(fd.get('name') || '').trim(),
      email: String(fd.get('email') || '').trim(),
      phone: String(fd.get('tel') || '').trim(),
      siteUrl: String(fd.get('siteUrl') || '').trim(),
      topic: label(topicSel),
      timing: label(timingSel),
      message: String(fd.get('note') || '').trim(),
      industry: label(form.querySelector('[name="industry"]')),
      jobs: String(fd.get('jobs') || '').trim(),
      // 紹介パートナー募集LP (lp/partner/energy) の項目。他のLPでは空のまま送られ、api/contact.js が空欄を落とす
      companyType: label(form.querySelector('[name="type"]')),
      areas: fd.getAll('area').map(function (v) { return String(v); }),
      retrofit: String(fd.get('retrofit') || ''),
      preferredTime: String(fd.get('preferredTime') || '').trim(),
      hp: String(fd.get('website') || ''), // honeypot: 人は空のまま
      t: Math.round(window.performance && performance.now ? performance.now() : 0) // ページを開いてからのミリ秒 (3秒未満はボット扱い)
    };
    // data-label を持つ項目は「ラベル: 値」の文字列で extra[] に入れる (api/contact.js が表の行にする)。
    // LP ごとに api のキーを増やさずに済む (lp/shindan/battery の診断の回答など)。
    // radio / checkbox は同じ name の群で1行 (選んだラベルの文字列)、select は表示文字列、hidden / text は値。
    var extra = [];
    var seen = {};
    form.querySelectorAll('[data-label]').forEach(function (el) {
      var name = el.name || el.id;
      if (!name || seen[name]) return;
      seen[name] = true;
      var val = '';
      if (el.type === 'radio' || el.type === 'checkbox') {
        var vals = [];
        form.querySelectorAll('[name="' + name + '"]').forEach(function (i) {
          if (!i.checked) return;
          var lab = i.closest('label');
          vals.push(lab ? lab.textContent.trim() : i.value);
        });
        val = vals.join(' / ');
      } else if (el.options) {
        val = label(el);
      } else {
        val = String(el.value || '').trim();
      }
      if (val) extra.push(String(el.dataset.label).slice(0, 30) + ': ' + val.slice(0, 68));
    });
    if (extra.length) payload.extra = extra.slice(0, 20);

    setStatus('', '');
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = '送信中…'; }
    track('form_submit', { topic: payload.topic });

    fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(function (res) {
      if (!res.ok) {
        return res.json().catch(function () { return {}; }).then(function (j) {
          throw new Error(j.error || ('HTTP ' + res.status));
        });
      }
      return res.json().catch(function () { return {}; });
    }).then(function (out) {
      // 文面から営業と判定された送信 (api/contact.js が sales: true を返す) は、
      // 広告のコンバージョン・generate_lead・次ページ提案のゴールに数えない (完了表示はふつうに出す)
      var isSales = !!(out && out.sales);
      if (!isSales) nqGoalContact(); // 次ページ提案 (nq) のゴール。nq のセッションが無ければ何もしない
      clearDraft(); // 届いたので、控えていた入力を消す
      // 広告LP (form に data-thanks がある /lp/renewal, /lp/system) は、送達後にサンクスページへ移る。
      // コンバージョン (Google広告・拡張コンバージョン) と GA4 generate_lead はサンクスページだけで送る
      // (assets/lp/ads/thanks.js)。ここで送ると二重に数えるので送らない。
      // 拡張コンバージョン用のメール・電話は、このタブの sessionStorage に一時保存し、サンクスページで読んだら消す。
      var thanks = form.getAttribute('data-thanks');
      if (thanks) {
        if (isSales) { location.assign(thanks); return; } // nq_lead を置かないので、サンクスページはコンバージョンを送らない
        try {
          var digits = String(payload.phone || '').replace(/[^0-9]/g, '');
          window.sessionStorage.setItem('nq_lead', JSON.stringify({
            email: payload.email.toLowerCase(),
            phone: digits ? '+81' + digits.replace(/^0/, '') : undefined,
            id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
            lp: LP
          }));
        } catch (_) { /* 保存できなくても移動はする (サンクスページはコンバージョンを送らないだけ) */ }
        location.assign(thanks);
        return;
      }
      // 送達 → GA4 generate_lead (+ Google Ads コンバージョン。本体と同じ key event)
      if (!isSales) track('generate_lead', { lead_type: 'contact', currency: 'JPY', form_kind: payload.kind }, 'contact');
      form.hidden = true;
      if (done) { done.hidden = false; done.setAttribute('tabindex', '-1'); done.focus(); }
      try { history.replaceState(null, '', location.pathname + location.search + '#contact-done'); } catch (_) {}
    }).catch(function (err) {
      setStatus('送信に失敗しました（' + (err && err.message ? err.message : 'network') + '）。お手数ですが info@nortiqlab.com まで直接ご連絡ください。', 'error');
      track('form_error', { reason: err && err.message ? err.message : 'unknown' });
    }).finally(function () {
      if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = submitLabel; }
    });
  });
})();
