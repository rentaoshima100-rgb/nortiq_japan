// ============================================================
// Nortiq Labs — Shared components
// Aligned to Nortiq IA spec: white base, Noto Sans JP,
// red #e60012 accent, mega menu, side tab form, SP bottom nav,
// fadein-on-scroll, 5-color hashtags, big 12-field form
// ============================================================

// Full IA
const NAV_MEGA = [
  { id: 'top', label: 'トップ', simple: true },
  {
    id: 'features',
    label: 'サービス',
    columns: [
      { heading: 'サービス一覧', links: [
        { id: 'web',     label: 'ホームページ制作' },
        { id: 'chatbot', label: 'AIチャットボット' },
        { id: 'phone-ai', label: '電話AI' },
        { id: 'dx',      label: '業務システム・AI開発' },
        // 2026-12-18: /lp/system を検索に出すことにしたので、本サイトからリンクする (どこからもリンクされないページは拾われにくい)
        { id: 'lp-system', label: 'システム開発の依頼・費用', href: '/lp/system' },
      ]},
      { heading: '技術領域', links: [
        { id: 'feature-lpo',       label: 'LP制作 / LPO' },
        { id: 'feature-recruit',   label: '採用専門サイト' },
        { id: 'feature-analytics', label: 'アクセス解析カスタム実装' },
        { id: 'feature-cms',       label: 'CMS / 記事更新システム' },
      ]},
      { heading: '自社プロダクト', links: [
        { id: 'product-vetonet',  label: 'VetoNet (AI Security)' },
        { id: 'product-wpchat',   label: 'ブログボット（AI投稿アシスタント）' },
      ]},
    ],
  },
  {
    id: 'works',
    label: '制作実績',
    columns: [
      { heading: '業種から探す', links: [
        { id: 'works-clinic',  label: 'クリニック・医療' },
        { id: 'works-realty',  label: '不動産' },
        { id: 'works-build',   label: '建築・工務店' },
        { id: 'works-hr',      label: '人材' },
        { id: 'works-retail',  label: '小売 / EC' },
        { id: 'works-infra',   label: 'インフラ・製造' },
        { id: 'works-ai',      label: 'AIスタートアップ' },
      ]},
      { heading: '強化LP別', links: [
        { id: 'works-lp-corp',    label: 'コーポレートサイト' },
        { id: 'works-lp-recruit', label: '採用LP' },
        { id: 'works-lp-ec',      label: 'EC連動LP' },
      ]},
      { heading: '実績まとめ', links: [
        { id: 'works',         label: '全実績一覧' },
      ]},
    ],
  },
  {
    id: 'solution',
    label: '業種ソリューション',
    columns: [
      { heading: '業種別パッケージ', links: [
        { id: 'solution-clinic', label: 'クリニック・医療 DXパッケージ' },
        { id: 'solution-realty', label: '不動産 集客×管理パッケージ' },
        { id: 'solution-build',  label: '建築 ブランド×案件管理' },
        { id: 'solution-hr',     label: '人材 マッチング×集客' },
        { id: 'solution-retail', label: '小売・EC OMOパッケージ' },
      ]},
      { heading: '特設ページ (NEW)', links: [
        // 静的LP (lp/ 配下)。SPA ルートではないので href で通常遷移させる
        { id: 'lp-kanri-dantai', label: '監理団体・登録支援機関向け', href: '/service/kanri-dantai' },
        { id: 'lp-recruit-site', label: '建設・運送・介護の採用サイト', href: '/service/recruit-site' },
        { id: 'lp-security', label: '脆弱性診断・セキュリティ保守', href: '/security' },
        { id: 'lp-automation', label: 'ひと業務AI（1業務自動化サブスク）', href: '/automation' },
        { id: 'lp-x-autopilot', label: 'X運用の自動化（AI下書き・承認制の定時投稿）', href: '/x-autopilot' },
        { id: 'lp-tools', label: '無料ツール（概算見積・診断・計算機）', href: '/tools' },
        { id: 'lp-tools-invoice', label: '請求書・見積書メーカー（インボイス対応）', href: '/tools/invoice' },
        { id: 'lp-tools-payment', label: '入金消し込み照合・タイムカード集計', href: '/tools/payment-match' },
        { id: 'lp-tools-order', label: '注文集計・出荷指示書／送り状の宛先整形', href: '/tools/order-summary' },
        { id: 'lp-tools-booking', label: '予約表メーカー・作業日報メーカー', href: '/tools/booking-sheet' },
        { id: 'lp-tools-billing', label: '締め請求書・発注リスト・価格表メーカー', href: '/tools/monthly-billing' },
        { id: 'lp-tools-shift', label: 'シフト表メーカー・出面表メーカー', href: '/tools/shift-table' },
      ]},
    ],
  },
  { id: 'voice',     label: 'ご利用会社様の声' },
  { id: 'support',   label: 'サポート' },
  { id: 'pricing',   label: '料金プラン' },
  {
    id: 'contents',
    label: 'コンテンツ',
    columns: [
      { heading: 'メディア', links: [
        { id: 'column',  label: 'コラム / 技術ブログ' },
        { id: 'news',    label: 'お知らせ' },
        { id: 'guidebook', label: 'サービス紹介資料' },
        { id: 'subsidy',   label: '補助金活用相談' },
      ]},
    ],
  },
  { id: 'diagnostic', label: '無料診断' },
  // 静的ツール群 (lp/tools 配下)。SPA ルートではないので href で通常遷移
  { id: 'lp-tools', label: '無料ツール', href: '/tools' },
];

const PREFECTURES = [
  '北海道','青森県','栃木県','群馬県','茨城県','埼玉県','千葉県','東京都',
  '神奈川県','新潟県','長野県','静岡県','愛知県','岐阜県','三重県','京都府',
  '大阪府','兵庫県','岡山県','広島県','福岡県','宮城県','岩手県','山形県',
];

// -------------------- Analytics (GA4 + Google Ads) --------------------
// Fail-safe wrapper around gtag. No-ops when gtag.js isn't loaded (local dev,
// or before IDs are configured in build.js), so analytics can never break the
// UI. `convKey` looks up a Google Ads send_to target from window.NORTIQ_CONV
// (defined by the gtag snippet in <head>).
function nqTrack(eventName, params, convKey) {
  try {
    if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
    // プリレンダ (Playwright) は訪問者ではない。ここで止めないと、スナップショットを作り直すたびに
    // nq_shown などが GA4 に流れ、次ページ提案のベースラインが汚れる。
    if (window.__NORTIQ_PRERENDER__) return;
    window.gtag('event', eventName, params || {});
    const target = convKey && window.NORTIQ_CONV ? window.NORTIQ_CONV[convKey] : null;
    if (target) window.gtag('event', 'conversion', { send_to: target });
  } catch (_) { /* analytics must never throw into the UI */ }
}
if (typeof window !== 'undefined') window.nqTrack = nqTrack;

// This is a single-page app: after the first load, navigation is pushState, so
// gtag.js never sees a document load and sends no further page_view. Without
// this, GA4 would only ever record the page a session landed on. The initial
// page_view still comes from gtag('config') in <head> — App fires this one only
// for route changes, so each view is counted exactly once.
function nqPageView(params) {
  try {
    if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
    window.gtag('event', 'page_view', params || {});
  } catch (_) { /* analytics must never throw into the UI */ }
}
if (typeof window !== 'undefined') window.nqPageView = nqPageView;

// -------------------- 途中の行動の計測 (2026-11) --------------------
// 送信数だけでは件数が少なすぎて施策の効果が読めない (Clarity 過去14日: フォーム送信4件)。
// 送信の手前の行動 (フォームを開いた・入力を始めた・LINE を押した・プランの相談ボタンを押した) を
// GA4 のイベントと Clarity のカスタムイベントの両方に送る。Clarity 側はイベント名で録画を絞り込める。
// イベント名: form_open / form_start / line_click / plan_consult_click / deck_open / estimate_click / case_click
function nqFunnel(eventName, params) {
  nqTrack(eventName, Object.assign({ page_path: typeof location !== 'undefined' ? location.pathname : '' }, params || {}));
  try {
    if (typeof window === 'undefined' || window.__NORTIQ_PRERENDER__ || window.__NQ_INTERNAL__) return;
    if (typeof window.clarity === 'function') window.clarity('event', eventName);
  } catch (_) { /* 計測の失敗で UI を止めない */ }
}
if (typeof window !== 'undefined') window.nqFunnel = nqFunnel;

// -------------------- LINE 公式アカウント --------------------
// 公式アカウント NORTIQ LAB (@498ynxrl)。友だち追加すると、トークで届く質問にボタンで答えるだけで相談できる。
// フォームより軽い入口として、フォームの手前・送信後・スマホの下部ナビ・各ページ末尾に置く (LineLink)。
// PC で開くと LINE の QR コードのページになる (スマホで読み取って追加)。
const LINE_URL = 'https://line.me/R/ti/p/@498ynxrl';

// place は置き場所の名前 (GA4 の line_click.location に入る。場所ごとの押され方を比べるため必ず渡す)。
// variant: 'solid' (緑地のボタン) / 'ghost' (白地・緑枠) / 'text' (文中のリンク)。
function LineLink({ place, variant = 'solid', size, children, className = '', style }) {
  const cls = variant === 'text'
    ? ('line-text-link ' + className).trim()
    : ['btn', 'btn-line', variant === 'ghost' && 'btn-line-ghost', size === 'lg' && 'btn-lg', size === 'sm' && 'btn-sm', className].filter(Boolean).join(' ');
  return (
    <a className={cls} style={style} href={LINE_URL} target="_blank" rel="noopener"
       data-line={place} onClick={() => nqFunnel('line_click', { location: place })}>
      <Icon name="chat" size={variant === 'text' ? 13 : 15} stroke={1.8}/>{children || 'LINEで相談する'}
    </a>
  );
}

// -------------------- X (旧Twitter) --------------------
// 会社の発信に使っているアカウント。URL を変えるときは build.js の ORG_SAME_AS と api/x-news.js の USERNAME もそろえる。
const X_URL = 'https://x.com/RenDaichi147380';
function XLink({ place, children }) {
  return (
    <a className="x-link" href={X_URL} target="_blank" rel="noopener" data-x={place}
       onClick={() => nqFunnel('x_click', { location: place })}>
      <span className="x-link-mark" aria-hidden="true">X</span>
      <span>{children || 'X（旧Twitter）でも配信しています'}</span>
      <Icon name="arrow-right" size={13}/>
    </a>
  );
}

// -------------------- Contact delivery --------------------
// All inquiry forms POST to the serverless function, which
// sends a real email via Resend (no mail-client dependency). Throws on failure
// so callers can show an error state.
// 営業・ボット対策 (2026-12): フォームの隠し項目 (name="website"、人には見えない) の値と、
// ページを開いてからの経過ミリ秒 t を添える。api/contact.js が、隠し項目が埋まっている送信と 3 秒未満の送信を落とす。
function honeypotValue() {
  try {
    return Array.from(document.querySelectorAll('input[name="website"]')).map((el) => el.value || '').join('').trim();
  } catch (_) { return ''; }
}
function HoneypotField() {
  return (
    <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, overflow: 'hidden' }}>
      <label>Website<input name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue=""/></label>
    </div>
  );
}
function NoSalesNote() {
  return <p className="small" style={{ color: 'var(--text-3)', margin: '10px 0 0' }}>※営業・売り込みのご連絡は、このフォームではお受けしていません。</p>;
}

async function sendInquiry(form, kind = 'main') {
  const res = await fetch('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...form, kind, hp: honeypotValue(), t: Math.round(performance.now()) }),
  });
  if (!res.ok) {
    const e = await res.json().catch(() => ({}));
    throw new Error(e.error || `HTTP ${res.status}`);
  }
  const out = await res.json().catch(() => ({ ok: true }));
  // 文面から営業と判定された送信 (api/contact.js が sales: true を返す) は、
  // 広告のコンバージョン・generate_lead・次ページ提案のゴールに数えない。
  if (out && out.sales) return out;
  // Lead delivered → GA4 generate_lead (the single key event Google Ads
  // optimizes on) + Google Ads conversion. lead_type='contact' covers every
  // inquiry-form placement; form_kind keeps the placement for GA4 analysis.
  nqTrack('generate_lead', { lead_type: 'contact', currency: 'JPY', form_kind: kind }, 'contact');
  // 次ページ提案 (nq) のゴール。渡すのは種別だけで、フォームの入力内容は渡さない。
  // NQ (nq-suggest.jsx) はこのファイルより後に読み込まれるので、呼ぶ時点の window から引く。
  if (window.NQ) window.NQ.goal('contact');
  return out;
}

// -------------------- Icons --------------------
function Icon({ name, size = 16, stroke = 1.4 }) {
  const s = { width: size, height: size, fill: 'none', stroke: 'currentColor', strokeWidth: stroke, strokeLinecap: 'round', strokeLinejoin: 'round' };
  switch (name) {
    case 'arrow-right':    return (<svg viewBox="0 0 24 24" {...s} className="arrow"><path d="M5 12h14M13 5l7 7-7 7"/></svg>);
    case 'arrow-down':     return (<svg viewBox="0 0 24 24" {...s}><path d="M6 9l6 6 6-6"/></svg>);
    case 'check':          return (<svg viewBox="0 0 24 24" {...s}><path d="M5 12l5 5L20 7"/></svg>);
    case 'close':          return (<svg viewBox="0 0 24 24" {...s}><path d="M6 6l12 12M6 18L18 6"/></svg>);
    case 'phone':          return (<svg viewBox="0 0 24 24" {...s}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>);
    case 'mail':           return (<svg viewBox="0 0 24 24" {...s}><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><path d="M22 6l-10 7L2 6"/></svg>);
    case 'doc':            return (<svg viewBox="0 0 24 24" {...s}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/></svg>);
    case 'home':           return (<svg viewBox="0 0 24 24" {...s}><path d="M3 11l9-8 9 8M5 10v10h14V10"/></svg>);
    case 'grid':           return (<svg viewBox="0 0 24 24" {...s}><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>);
    case 'yen':            return (<svg viewBox="0 0 24 24" {...s}><path d="M4 4l8 11 8-11M7 13h10M7 17h10"/></svg>);
    case 'menu':           return (<svg viewBox="0 0 24 24" {...s}><path d="M4 7h16M4 12h16M4 17h16"/></svg>);
    case 'chat':           return (<svg viewBox="0 0 24 24" {...s}><path d="M21 11.5a8.5 8.5 0 0 1-12.3 7.6L3 21l1.9-5.7A8.5 8.5 0 1 1 21 11.5z"/></svg>);
    case 'search':         return (<svg viewBox="0 0 24 24" {...s}><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/></svg>);
    default: return null;
  }
}

// -------------------- Button --------------------
// to (ルートID) + nav (ルートハンドラ) を渡すと <button> ではなく実際の <a href> を出す。
// クローラは button の onClick を辿れないため、ページ遷移するCTAを button で実装すると
// 記事が集めた評価がサービス・料金・実績ページへ一切流れない (内部リンクが存在しない状態)。
// モーダルを開くだけのCTAは遷移先URLが無いので onClick のまま (button が正しい)。
function Button({ variant = 'primary', size = 'md', children, onClick, arrow = false, type, to, nav, ...rest }) {
  const cls = ['btn', `btn-${variant}`, size === 'sm' && 'btn-sm', size === 'lg' && 'btn-lg'].filter(Boolean).join(' ');
  const inner = (<>{children}{arrow && <Icon name="arrow-right" size={14}/>}</>);
  if (to && nav) {
    return <a className={cls} {...navProps(to, nav)} {...rest}>{inner}</a>;
  }
  return (
    <button className={cls} onClick={onClick} type={type || 'button'} {...rest}>{inner}</button>
  );
}

// -------------------- Article store --------------------
// サイト内の記事一覧 (コラム一覧 / 最新コラム / 関連記事 / カテゴリ関連) は必ずこれを通す。
// noindex 指定の記事 (下書きへ戻した記事) を一覧から確実に外すため。
function listedArticles() {
  const store = (typeof window !== 'undefined' && window.NORTIQ_ARTICLES) || {};
  return Object.values(store).filter((a) => !a.noindex);
}

// 記事本文 (html) は articles.js から切り離し、1記事1ファイル (/articles/<slug>.js) で配る。
// - プリレンダ済みの記事ページには、この loader が挿した <script defer> がそのまま
//   焼き込まれているため、初回表示では app.bundle.js より先に本文が読み込まれる
//   (React が描画する時点で既に手元にあるので、本文が一瞬消えることはない)。
// - コラム一覧などからのSPA遷移では、ここで動的に読み込む。
function useArticleHtml(slug) {
  const read = React.useCallback(() => {
    if (typeof window === 'undefined' || !window.NORTIQ_ARTICLE_HTML) return null;
    return window.NORTIQ_ARTICLE_HTML[slug] || null;
  }, [slug]);
  const [html, setHtml] = React.useState(read);
  React.useEffect(() => {
    const cached = read();
    setHtml(cached);
    if (cached) return;
    const sel = 'script[data-article="' + slug + '"]';
    let el = document.querySelector(sel);
    if (!el) {
      el = document.createElement('script');
      el.src = '/articles/' + slug + '.js';
      // async=false + defer で、プリレンダのスナップショットに defer 付きで残り、
      // 実際のページ読み込みでは文書順 (= app.bundle.js より前) に実行される。
      el.async = false;
      el.defer = true;
      el.setAttribute('data-article', slug);
      document.head.appendChild(el);
    }
    const done = () => setHtml(read());
    el.addEventListener('load', done);
    return () => el.removeEventListener('load', done);
  }, [slug, read]);
  return html;
}

// -------------------- useFadeIn hook --------------------
// スクロールに合わせたフェードイン。
// 「初期状態は表示、まだ画面に入っていない要素だけを隠す」方向で動かす。
// 以前は CSS 側の初期値が opacity: 0 で、is-in が付くまで何も見えなかったため、
// ハイドレーションが遅い端末や IntersectionObserver が発火しない環境では
// セクションが白紙のまま残っていた (プリレンダ済みHTMLは見えているのに、
// React が描画し直した瞬間に消える)。
function useFadeIn() {
  React.useEffect(() => {
    const reveal = (el) => { el.classList.remove('fx-pending'); el.classList.add('is-in'); };
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          const delay = parseInt(e.target.dataset.delay) || 0;
          setTimeout(() => reveal(e.target), delay);
          observer.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });
    // ビューポート高が取れない環境 (0 が返る) では演出を諦めて全て表示する。
    const vh = window.innerHeight || document.documentElement.clientHeight || 0;
    document.querySelectorAll('.fadein, .fadein-l, .fadein-r').forEach(el => {
      if (el.classList.contains('is-in')) return;
      if (!vh || el.getBoundingClientRect().top < vh) { reveal(el); return; }
      el.classList.add('fx-pending');
      observer.observe(el);
    });
    return () => observer.disconnect();
  });
}

// -------------------- Mega Menu Nav --------------------
function Nav({ current, onNavigate, onContact, onSideForm }) {
  const [openMega, setOpenMega] = React.useState(null);
  const [drawer, setDrawer] = React.useState(false);
  const [expandedSection, setExpandedSection] = React.useState(null);
  const timer = React.useRef();

  const enter = (id) => {
    clearTimeout(timer.current);
    setOpenMega(id);
  };
  const leave = () => {
    timer.current = setTimeout(() => setOpenMega(null), 120);
  };

  React.useEffect(() => {
    document.body.style.overflow = drawer ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [drawer]);

  const navTo = (id) => {
    onNavigate(id);
    setDrawer(false);
    setOpenMega(null);
  };

  return (
    <header className="nav" role="banner">
      <div className="nav-inner">
        <a className="nav-logo" {...navProps('top', navTo)} style={{ cursor: 'pointer' }}>
          <span className="nav-logo-mark"></span>
          <span className="wordmark">
            <span className="wordmark-main">NORTIQ</span>
            <span className="wordmark-sub">LABS</span>
          </span>
        </a>

        <nav className="nav-links" aria-label="メインナビゲーション">
          {NAV_MEGA.map(item => {
            const hasMega = !!item.columns;
            return (
              <div
                key={item.id}
                className="nav-link-wrap"
                onMouseEnter={() => hasMega && enter(item.id)}
                onMouseLeave={() => hasMega && leave()}
                onBlur={(e) => { if (hasMega && !e.currentTarget.contains(e.relatedTarget)) leave(); }}
                onKeyDown={(e) => { if (e.key === 'Escape') setOpenMega(null); }}
              >
                {/* 2026-10: 開閉トリガーは <button>。href の無い <a> はキーボードで到達できず、
                    Lighthouse (SEO) も「クロールできないリンク」として全ページで減点していた。
                    パネルは常に DOM に置いて hidden で畳む (クローラと JS 無効環境にもメニューのリンクが見える)。 */}
                {hasMega ? (
                  <button
                    type="button"
                    className="nav-link"
                    aria-current={current === item.id ? 'page' : undefined}
                    aria-haspopup="true"
                    aria-expanded={openMega === item.id ? 'true' : 'false'}
                    onClick={() => (openMega === item.id ? setOpenMega(null) : enter(item.id))}
                  >
                    {item.label}
                    <Icon name="arrow-down" size={11}/>
                  </button>
                ) : (
                  <a
                    className="nav-link"
                    aria-current={current === item.id ? 'page' : undefined}
                    {...(item.href ? { href: item.href } : navProps(item.id, onNavigate))}
                  >
                    {item.label}
                  </a>
                )}
                {hasMega && (
                  <div className="megamenu" hidden={openMega !== item.id} onMouseEnter={() => enter(item.id)} onMouseLeave={leave}>
                    <div className="megamenu-inner">
                      {item.columns.map((col, ci) => (
                        <div key={ci} className="megamenu-col">
                          {/* 2026-12: 見出しタグ (h4) をやめた。メニューは全ページで h1 より前に出るため、ページの見出しの並びが
                              h4 から始まっていた。見た目は .menu-head で同じ。 */}
                          <p className="menu-head">{col.heading}</p>
                          <ul>
                            {col.links.map(lk => (
                              <li key={lk.id}>
                                <a {...(lk.href ? { href: lk.href } : navProps(lk.id, navTo))}>
                                  {lk.label}
                                  {lk.badge && <span className="tag tag-on-accent" style={{ marginLeft: 8, fontSize: 10, padding: '1px 7px' }}>{lk.badge}</span>}
                                  <Icon name="arrow-right" size={11}/>
                                </a>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="nav-cta-wrap">
          <Button variant="primary" size="sm" onClick={onContact}>
            <Icon name="mail" size={13}/>メールでお問合せ
          </Button>
          <button
            className={`hamburger${drawer ? ' open' : ''}`}
            aria-label="メニューを開く"
            aria-expanded={drawer}
            onClick={() => setDrawer(!drawer)}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      <div className={`nav-drawer${drawer ? ' open' : ''}`} onClick={(e) => e.target === e.currentTarget && setDrawer(false)}>
        <div className="nav-drawer-panel">
          <div className="nav-drawer-head">
            <span className="nav-logo" style={{ fontSize: 18 }}>
              <span className="nav-logo-mark" aria-hidden="true"></span>
              <span className="wordmark">
                <span className="wordmark-main">NORTIQ</span>
                <span className="wordmark-sub">LABS</span>
              </span>
            </span>
            <button className="drawer-close" onClick={() => setDrawer(false)} aria-label="閉じる">
              <Icon name="close" size={20}/>
            </button>
          </div>
          <nav className="nav-drawer-body">
            {NAV_MEGA.map(item => {
              const hasSubs = !!item.columns;
              const exp = expandedSection === item.id;
              if (!hasSubs) {
                return (
                  <a key={item.id} className="drawer-item" {...(item.href ? { href: item.href } : navProps(item.id, navTo))}>
                    <span>{item.label}</span>
                    <Icon name="arrow-right" size={14}/>
                  </a>
                );
              }
              return (
                <div key={item.id} className={`drawer-group${exp ? ' open' : ''}`}>
                  <button className="drawer-item drawer-group-head" onClick={() => setExpandedSection(exp ? null : item.id)}>
                    <span>{item.label}</span>
                    <Icon name="arrow-down" size={14}/>
                  </button>
                  <div className="drawer-group-body">
                    {item.columns.map((col, ci) => (
                      <div key={ci} className="drawer-subgroup">
                        <p className="menu-head">{col.heading}</p>
                        {col.links.map(lk => (
                          <a key={lk.id} className="drawer-sub-item" {...(lk.href ? { href: lk.href } : navProps(lk.id, navTo))}>
                            <span>{lk.label}</span>
                            <Icon name="arrow-right" size={12}/>
                          </a>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </nav>
          <div className="nav-drawer-foot">
            <Button variant="primary" size="lg" onClick={() => { onContact(); setDrawer(false); }} style={{ width: '100%' }}>
              <Icon name="mail" size={14}/>資料請求・お問い合わせ
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}

// -------------------- 業種特化LP バナー (/service/kanri-dantai) --------------------
// 静的LP (lp/ 配下) への導線。SPA ルートではないため通常の <a href> で遷移させる。
// desc は関数にしてある。金額と期間は content-data.jsx の NORTIQ_PRICING.lps (LPの料金表の写し) から
// 作るが、components.jsx は content-data.jsx より先に読み込まれるので、モジュール直下では
// NORTIQ_PRICING が未定義になる。IndustryLpBanner の描画時に呼べば参照できる。
// 金額と期間を並べるときは、同じプラン (最安のライト = plans[0]) の金額と期間の組にする。以前の
// 採用サイトの文は、ライトの金額にスタンダードの期間を組み合わせていた。
// (コメントにも金額の数字を書かない。pricing-check.js の生リテラル検査に掛かるため)
const INDUSTRY_LPS = [
  {
    key: 'kanri', href: '/service/kanri-dantai', tag: 'NEW / 2027年4月 育成就労制度 対応', eyebrow: 'INDUSTRY LP / 監理団体・登録支援機関向け',
    title: <>制度が変わる前に、<span className="text-accent">伝わるサイト</span>へ。<br/>監理団体・登録支援機関の制度対応サイト制作</>,
    desc: (lp) => `育成就労・特定技能の制度解説20本、19分野の公式表記チェック、多言語・AIチャットボット、制度改正への追従更新まで。${priceFrom(lp.plans[0].min)}${priceTax()}。`,
  },
  {
    key: 'recruit', href: '/service/recruit-site', tag: 'NEW / 求人記事が毎週増える', eyebrow: 'INDUSTRY LP / 建設・運送・介護の採用サイト',
    title: <>現場の写真1枚から、<span className="text-accent">応募が来る</span>採用サイトを。<br/>建設・運送・介護に絞った採用サイト制作</>,
    desc: (lp) => `職種別ページ、先輩の声、Googleしごと検索（JobPosting）対応、毎週増える求人記事。${priceFrom(lp.plans[0].min)}${priceTax()}・最短${pricePeriod(lp.plans[0])}で公開。35項目の設計チェックリストつき。`,
  },
  // lp/security は料金表が NORTIQ_PRICING に無いので desc は固定文。
  // 蓄電池の2本 (lp/shindan/battery・lp/partner/energy) は事業者向けの導線に混ぜない。/sitemap と sitemap.xml には残す。
  {
    key: 'security', href: '/security', tag: 'NEW / 毎日の脆弱性診断', eyebrow: 'SERVICE LP / 脆弱性診断・セキュリティ保守',
    title: <>攻撃者より先に、<span className="text-accent">毎日見つけて、直す。</span><br/>中小企業のWebサイト・ECのセキュリティ保守</>,
    desc: () => '定番の診断ツール×オープンモデル×人の確認で毎日点検し、見つけた弱点は修正・再診断まで月額で。無料のセキュリティ外形チェックから始められます。',
  },
  // lp/tools は無料ツール群 (概算見積・AI診断・手作業コスト・AIリスク診断・帳票読み取り)。金額は出さない。
  {
    key: 'tools', href: '/tools', tag: 'FREE / 連絡先なし・営業電話なし', eyebrow: 'FREE TOOLS / 概算見積・診断・計算機',
    title: <>うちの場合はいくら？<span className="text-accent">1分で概算。</span><br/>AIで何ができる？手作業に年いくら？を自分で確かめる5つのツール</>,
    desc: () => '6問で金額の幅と内訳が出る概算見積、業種別のAI診断、FAX転記・請求書・消し込みの年間コスト計算、社内AI利用リスク診断とルール雛形、FAX注文書の読み取りデモ。結果まで連絡先は不要。',
  },
  // lp/automation は月額のみ。金額は NORTIQ_PRICING.automation から組む (描画時に参照)。
  {
    key: 'automation', href: '/automation', tag: 'NEW / 初期費用0円・動いてから課金', eyebrow: 'SERVICE LP / ひと業務AI（1業務自動化サブスク）',
    title: <>1つの業務だけ、<span className="text-accent">AIに任せる。</span><br/>問い合わせ返信・見積書・サイト更新・Googleマップ運用から1つ</>,
    desc: () => { const A = NORTIQ_PRICING.automation; return `AIが下書きし、人が承認する運用を${priceMonthlyRange(A.monthlyMin, A.monthlyMax)}${priceTax()}で。構築中は0円、稼働を確認してから翌月1日に課金。最低${A.minMonths}ヶ月、以降は月単位。30秒の業務診断つき。`; },
  },  // lp/x-autopilot は料金が NORTIQ_PRICING に無い (2026-12 仮決め)。金額は出さず desc は固定文。
  {
    key: 'xauto', href: '/x-autopilot', tag: 'NEW / 承認した投稿だけが出る', eyebrow: 'SERVICE LP / X運用の自動化（導入・保守）',
    title: <>Xの投稿は、AIが下書き。<span className="text-accent">担当者は承認するだけ。</span><br/>中小企業のX運用を、公式APIの定時投稿まで</>,
    desc: () => '投稿案と長文記事の下書き、決めた時刻の投稿、数字の振り返りまでを仕組みに。いいね・フォローの自動化やブラウザの自動操作は行いません。導入から月額の保守まで、無料相談から始められます。',
  },
];
function IndustryLpBanner({ only, heading }) {
  // only は key 1つ、または key の配列 (並べたい順)。
  const items = !only ? INDUSTRY_LPS
    : Array.isArray(only) ? only.map((k) => INDUSTRY_LPS.find((x) => x.key === k)).filter(Boolean)
    : INDUSTRY_LPS.filter((x) => x.key === only);
  const lps = NORTIQ_PRICING.lps;
  return (
    <section className="section-pad-sm">
      <div className="container">
        {/* heading: このカード群の題 (h2)。トップでは直前の h2「企業様の声」の下にカードの h3 が入ってしまうので題を付ける */}
        {heading && <h2 className="display-s industry-lp-heading">{heading}</h2>}
        <div className={'industry-lp-grid' + (items.length === 1 ? ' industry-lp-grid-1' : items.length === 2 || items.length === 4 || items.length === 5 ? ' industry-lp-grid-4' : '')}>
          {items.map((x) => (
            <a key={x.key} className="promo-card fadein industry-lp-banner" href={x.href} style={{ minHeight: 0, textDecoration: 'none' }}>
              <div className="promo-tag">{x.tag}</div>
              <p className="promo-eyebrow" style={{ marginBottom: 8 }}>{x.eyebrow}</p>
              <h3 style={{ fontSize: 'clamp(19px, 1.7vw, 23px)', fontWeight: 700, lineHeight: 1.45, margin: 0, color: 'var(--text)' }}>{x.title}</h3>
              <p className="promo-desc" style={{ marginTop: 10, flex: 1 }}>{x.desc(lps[x.key])}</p>
              <span className="btn btn-primary" style={{ alignSelf: 'flex-start', marginTop: 20 }}>専用ページを見る<Icon name="arrow-right" size={14}/></span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
if (typeof window !== 'undefined') window.IndustryLpBanner = IndustryLpBanner;

// -------------------- 運営会社の要点 (CompanyStrip) --------------------
// 2026-12: 問い合わせフォームのすぐ上に置く、会社の基本情報の帯。Clarity (過去30日) では、広告LPのクリックの3分の1が
// 「会社概要」「運営会社」で、フォームの入力が一番多いのは /company だった (会社を確かめてから問い合わせる)。
// 中身は /company の基本情報と同じ事実だけ (ここだけの数字を作らない)。電話番号は本サイトに載せていないので入れない。
function CompanyStrip({ onNavigate }) {
  return (
    <aside className="company-strip" aria-label="運営会社">
      <p className="company-strip-head">運営会社</p>
      <dl className="company-strip-list">
        <div><dt>会社名</dt><dd>NORTIQLAB株式会社<small>（Nortiq Labs／ノーティックラボ）</small></dd></div>
        <div><dt>所在地</dt><dd>京都府京都市中京区</dd></div>
        <div><dt>設立</dt><dd>2026年7月<small>（2025年より個人事業として活動）</small></dd></div>
        <div><dt>法人番号</dt><dd className="num">6130001082671</dd></div>
      </dl>
      <a className="company-strip-more" {...navProps('company', onNavigate)}>会社概要を見る<Icon name="arrow-right" size={12}/></a>
    </aside>
  );
}
if (typeof window !== 'undefined') window.CompanyStrip = CompanyStrip;

// -------------------- Picture (WebP + raster fallback) --------------------
// Serves an optimized .webp (generated at build time) with the original PNG/JPEG
// as fallback. `picture { display: contents }` keeps layout identical to a bare img.
// loading は既定で lazy (2026-10)。トップでは画面外の一覧カードの画像 18 枚が eager で、ファーストビューの
// 画像 (LCP) と帯域を取り合っていた。ファーストビューに置く画像だけ loading="eager" を渡す (DetailHero の製品ビジュアル等)。
function Picture({ src, alt = '', className, loading = 'lazy', style }) {
  const webp = typeof src === 'string' && /\.(png|jpe?g)$/i.test(src)
    ? src.replace(/\.(png|jpe?g)$/i, '.webp') : null;
  const img = <img src={src} alt={alt} className={className} loading={loading} decoding="async" style={style}/>;
  return webp ? (<picture><source srcSet={webp} type="image/webp"/>{img}</picture>) : img;
}

// -------------------- Banner tracking (banner_view / banner_click → GA4) --------------------
// PR #18 (feat/clarity-conv-banners) の ConvBanner と同じイベント名・パラメータ。50% 以上見えたときに 1 回
// banner_view、クリックで banner_click を banner_id / page_path 付きで送る (nqTrack 経由。プリレンダ中は送らない)。
// GA4 側は「管理 → カスタム定義 → イベントスコープ」に banner_id を登録すると、探索レポートで
// どのバナーが見られ・押され・資料請求につながったかを Clarity のヒートマップと突き合わせられる。
function useBannerView(ref, id) {
  React.useEffect(() => {
    const el = ref.current;
    if (!el || !id || typeof IntersectionObserver === 'undefined') return undefined;
    let seen = false;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (seen || !e.isIntersecting) return;
        seen = true;
        nqTrack('banner_view', { banner_id: id, page_path: location.pathname });
        io.disconnect();
      });
    }, { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, [id]);
}
function trackBannerClick(id) {
  nqTrack('banner_click', { banner_id: id, page_path: location.pathname });
}
// 計測付きの入れ物。tag は 'a' か 'div'。onClick は計測の後に呼ぶ (navProps の onClick もここに渡す)。
function TrackedBanner({ id, tag = 'div', onClick, children, ...rest }) {
  const ref = React.useRef(null);
  useBannerView(ref, id);
  const Tag = tag;
  const handle = (e) => { trackBannerClick(id); if (onClick) onClick(e); };
  return <Tag ref={ref} data-banner={id} onClick={handle} {...rest}>{children}</Tag>;
}

// -------------------- Banner image (assets/banners/*, 2026-10 納品の9点) --------------------
// WebP を優先し、JPEG をフォールバックにする。widths は用意してある幅 (例 [1400, 2400])。
// 最大幅のファイルは "<base>.webp" (納品のまま)、それ以外は "<base>-<幅>.webp" (sharp で縮小)。
// 画像に文字が入っているので、alt には画像内の文言をそのまま入れる (SEO・読み上げ)。
// mobile を渡すと 767px 以下でその画像に切り替える (トップのファーストビュー 4:1 ↔ 4:5)。
// width/height は <source> にも付ける: 縦横比が違う画像に切り替わる前にブラウザが正しい高さを確保できる。
// eager は LCP 候補 (ファーストビュー) にだけ使う。遅延読込にすると LCP が数秒遅れる。
function BannerImg({ base, alt, width, height, widths, sizes, eager = false, className, mobile }) {
  const maxW = Math.max(...widths);
  const file = (w) => (w === maxW ? `${base}.webp` : `${base}-${w}.webp`);
  const srcSet = widths.map((w) => `${file(w)} ${w}w`).join(', ');
  const extra = eager ? { fetchpriority: 'high' } : { loading: 'lazy' };
  // mobile.widths があれば SP 用も srcset にする (例 [780, 1080]: 2倍密度の 390px 端末は 780 で足りる)。
  const mobileSrcSet = mobile
    ? (mobile.widths
      ? mobile.widths.map((w) => `${w === Math.max(...mobile.widths) ? mobile.base + '.webp' : mobile.base + '-' + w + '.webp'} ${w}w`).join(', ')
      : `${mobile.base}.webp`)
    : null;
  return (
    <picture className={className}>
      {mobile && <source media="(max-width: 767px)" type="image/webp" srcSet={mobileSrcSet} sizes={mobile.widths ? (mobile.sizes || '100vw') : undefined} width={mobile.width} height={mobile.height}/>}
      {mobile && <source media="(max-width: 767px)" srcSet={`${mobile.base}.jpg`} width={mobile.width} height={mobile.height}/>}
      <source type="image/webp" srcSet={srcSet} sizes={sizes} width={width} height={height}/>
      <img src={`${base}.jpg`} alt={alt} width={width} height={height} decoding="async" {...extra}/>
    </picture>
  );
}

// -------------------- Placeholder image --------------------
function Placeholder({ label = "Image", caption, aspect = "16/9", height, children, src, fit = false, alt, loading }) {
  const style = {
    aspectRatio: height ? undefined : aspect,
    height: height || undefined,
    width: '100%',
  };
  if (src) {
    return (
      <div className={`ph ph-image${fit ? ' ph-fit' : ''}`} style={style}>
        <Picture src={src} alt={alt !== undefined ? alt : (label || '')} loading={loading}/>
        {label && <span className="ph-label" style={{ background: 'rgba(255,255,255,0.92)' }}>{label}</span>}
        {caption && <div className="ph-caption" style={{ color: '#fff', textShadow: '0 1px 3px rgba(0,0,0,0.6)' }}>{caption}</div>}
      </div>
    );
  }
  return (
    <div className="ph" style={style}>
      <span className="ph-label">{label}</span>
      <div className="ph-icon">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3">
          <rect x="3" y="5" width="18" height="14" rx="2"/>
          <circle cx="9" cy="11" r="1.5"/>
          <path d="M3 16l5-5 5 5 3-3 5 5"/>
        </svg>
      </div>
      {caption && <div className="ph-caption">{caption}</div>}
      {children}
    </div>
  );
}

// -------------------- FAQ --------------------
function FAQ({ items }) {
  const [open, setOpen] = React.useState(0);
  return (
    <div>
      {items.map((it, i) => (
        <div key={i} className={`faq-item${open === i ? ' open' : ''}`}>
          <button className="faq-q" onClick={() => setOpen(open === i ? -1 : i)}>
            <span>{it.q}</span>
            <span className="faq-icon"></span>
          </button>
          <div className="faq-a">
            <div className="faq-a-inner">{it.a}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

// -------------------- Footer (5-column rich) --------------------
function Footer({ onNavigate, onContact }) {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="nav-logo" style={{ marginBottom: 16 }}>
              <span className="nav-logo-mark"></span>
              <span className="wordmark">
                <span className="wordmark-main">NORTIQ</span>
                <span className="wordmark-sub">LABS</span>
              </span>
            </div>
            <p className="body" style={{ fontSize: 13, maxWidth: 320, marginBottom: 24 }}>
              日本のDX、世界水準で巻き返す。<br/>
              Web制作からAI・DX実装まで。
            </p>
            <div className="row" style={{ gap: 10, flexWrap: 'wrap' }}>
              <Button variant="primary" size="sm" onClick={onContact}>
                <Icon name="mail" size={13}/>資料請求はこちら
              </Button>
              <LineLink place="footer" variant="ghost" size="sm">LINEで相談する</LineLink>
            </div>
            <div style={{ marginTop: 16 }}><XLink place="footer"/></div>
          </div>

          {/* 2026-12: 列の題は見出しタグ (h3) をやめて p にした。フッターは全ページの最後の h2 の下に入るため、
              そのページの見出しの下にメニューの題が8個ぶら下がっていた。見た目は .footer-head で同じ。 */}
          <div className="footer-col">
            <p className="footer-head">制作実績</p>
            <ul>
              <li><a {...navProps('works', onNavigate)}>全実績一覧</a></li>
              <li><a {...navProps('works-clinic', onNavigate)}>クリニック・医療</a></li>
              <li><a {...navProps('works-realty', onNavigate)}>不動産</a></li>
              <li><a {...navProps('works-build', onNavigate)}>建築・工務店</a></li>
              <li><a {...navProps('works-hr', onNavigate)}>人材</a></li>
              <li><a {...navProps('works-retail', onNavigate)}>小売 / EC</a></li>
              <li><a {...navProps('works-infra', onNavigate)}>インフラ・製造</a></li>
              <li><a {...navProps('works-ai', onNavigate)}>AIスタートアップ</a></li>
              <li><a {...navProps('works-lp-corp', onNavigate)}>コーポレートLP</a></li>
              <li><a {...navProps('works-lp-recruit', onNavigate)}>採用LP</a></li>
              <li><a {...navProps('works-lp-ec', onNavigate)}>EC連動LP</a></li>
              <li><a {...navProps('works-video', onNavigate)}>動画制作事例</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <p className="footer-head">サービス</p>
            <ul>
              <li><a {...navProps('web', onNavigate)}>ホームページ制作</a></li>
              {/* 2027-01: 検索から入るための静的ページ (lp/service/*)。SPA ルートではないので href で通常遷移させる */}
              <li><a href="/service/kyoto">京都のホームページ制作</a></li>
              <li><a href="/service/renewal">ホームページリニューアル</a></li>
              <li><a {...navProps('chatbot', onNavigate)}>AIチャットボット</a></li>
              <li><a {...navProps('phone-ai', onNavigate)}>電話AI</a></li>
              <li><a {...navProps('dx', onNavigate)}>業務システム・AI開発</a></li>
              <li><a href="/lp/system">業務システム開発の依頼・費用</a></li>
              <li><a {...navProps('feature-lpo', onNavigate)}>LP制作 / LPO</a></li>
              <li><a {...navProps('feature-recruit', onNavigate)}>採用専門サイト</a></li>
              <li><a {...navProps('feature-analytics', onNavigate)}>アクセス解析</a></li>
            </ul>
            <p className="footer-head" style={{ marginTop: 24 }}>自社プロダクト</p>
            <ul>
              <li><a {...navProps('product-vetonet', onNavigate)}>VetoNet</a></li>
              <li><a {...navProps('product-wpchat', onNavigate)}>ブログボット（AI投稿アシスタント）</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <p className="footer-head">サポート・コンサル</p>
            <ul>
              <li><a {...navProps('support', onNavigate)}>運用サポート</a></li>
              <li><a {...navProps('voice', onNavigate)}>ご利用会社様の声</a></li>
              <li><a {...navProps('diagnostic', onNavigate)}>サイト無料診断 (URL入力)</a></li>
              <li><a {...navProps('column', onNavigate)}>技術ブログ / コラム</a></li>
              <li><a {...navProps('news', onNavigate)}>お知らせ</a></li>
              <li><a {...navProps('subsidy', onNavigate)}>補助金活用相談</a></li>
              <li><a {...navProps('guidebook', onNavigate)}>サービス紹介資料</a></li>
            </ul>
            <p className="footer-head" style={{ marginTop: 24 }}>業種別ソリューション</p>
            <ul>
              <li><a {...navProps('solution-clinic', onNavigate)}>クリニック・医療</a></li>
              <li><a {...navProps('solution-realty', onNavigate)}>不動産</a></li>
              <li><a {...navProps('solution-build', onNavigate)}>建築・工務店</a></li>
              <li><a {...navProps('solution-hr', onNavigate)}>人材</a></li>
              <li><a {...navProps('solution-retail', onNavigate)}>小売 / EC</a></li>
              <li><a href="/service/kanri-dantai">監理団体・登録支援機関</a></li>
              <li><a href="/service/recruit-site">建設・運送・介護 採用サイト</a></li>
            </ul>
            <p className="footer-head" style={{ marginTop: 24 }}>特設ページ</p>
            <ul>
              <li><a href="/security">脆弱性診断・セキュリティ保守</a></li>
              <li><a href="/automation">ひと業務AI（1業務自動化サブスク）</a></li>
              <li><a href="/x-autopilot">X運用の自動化（導入・保守）</a></li>
              <li><a href="/tools">無料ツール（概算見積・診断・計算機）</a></li>
              <li><a href="/tools/invoice">請求書・見積書メーカー</a></li>
              <li><a href="/tools/payment-match">入金消し込み照合</a></li>
              <li><a href="/tools/timecard">タイムカード集計</a></li>
              <li><a href="/tools/order-summary">注文集計・出荷指示書</a></li>
              <li><a href="/tools/address-list">宛先リスト整形（送り状用CSV）</a></li>
              <li><a href="/tools/list-dedupe">名簿の重複チェック</a></li>
              <li><a href="/tools/booking-sheet">予約表メーカー</a></li>
              <li><a href="/tools/daily-report">作業日報メーカー</a></li>
              <li><a href="/tools/monthly-billing">締め請求書メーカー</a></li>
              <li><a href="/tools/reorder-list">発注リストメーカー</a></li>
              <li><a href="/tools/price-list">価格表メーカー</a></li>
              <li><a href="/tools/shift-table">シフト表メーカー</a></li>
              <li><a href="/tools/work-days">出面表メーカー</a></li>
            </ul>
            <p className="footer-head" style={{ marginTop: 24 }}>会社</p>
            <ul>
              <li><a {...navProps('company', onNavigate)}>会社概要</a></li>
              <li><a {...navProps('staff', onNavigate)}>チーム / スタッフ</a></li>
              <li><a {...navProps('pricing', onNavigate)}>料金プラン</a></li>
              <li><a {...navProps('sitemap', onNavigate)}>サイトマップ</a></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 NORTIQLAB株式会社 All rights reserved.</span>
          <div className="row" style={{ gap: 24 }}>
            <a {...navProps('privacy', onNavigate)} style={{ color: 'var(--text-3)' }}>プライバシーポリシー</a>
            <a {...navProps('terms', onNavigate)} style={{ color: 'var(--text-3)' }}>利用規約</a>
            <a {...navProps('privacy-handling', onNavigate)} style={{ color: 'var(--text-3)' }}>個人情報の取扱い</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

// -------------------- Contact Modal / 資料請求フォーム --------------------
const CATEGORY_OPTIONS = ["Web制作", "AIチャットボット", "DX・ML", "業務自動化", "LP制作", "採用サイト"];
const INQ_TYPE_OPTIONS = ["新規HP制作", "HPリニューアル", "AIチャットボット導入", "DX・ML 実装", "業務自動化", "リスティング広告", "コンサルティング"];
const REASON_OPTIONS = ["HPが無い", "問い合わせを増やしたい", "サービス資料がほしい", "無料診断", "デザインを改善したい", "SEOを上げたい", "AI活用したい", "業務効率化したい", "補助金活用を相談したい"];
const SOURCE_OPTIONS = ["Google検索", "Yahoo検索", "AIチャット (ChatGPT/Claude/Gemini等)", "ご紹介", "メール", "DMチラシ", "SNS (X/LinkedIn)", "以前から知っていた", "その他"];

// 資料請求フォーム (モーダル / トップ下部のインライン) — 2026-11 に軽量化。
// Clarity (2026-10〜11): PCトップの資料請求ボタンは4回押されて送信0件。必須が6項目 (電話番号を含む)、
// トップ下部のフォームは住所も必須で、資料を見たいだけの人には重かった。
//  - 必須は「貴社名」「メールアドレス」と同意だけ。ご相談内容は任意の1欄。
//  - 担当者名・電話番号・カテゴリーなどは「詳しく伝える (任意)」に畳む (LeadFormMore)。住所・最寄り駅は外した。
//  - 未入力で送信したら、その項目まで移動してフォーカスする (どこが足りないか探させない)。
//  - 送信後は資料 (PDF) をその場で開ける (LeadFormDone)。入力が手間な人には LINE を案内する。
//  - 途中の行動は nqFunnel で form_open / form_start を送る。
const LEAD_FORM_INITIAL = {
  company: '', name: '', email: '', phone: '',
  categories: [], inqTypes: [], reasons: [],
  source: '', siteUrl: '', message: '',
  agree: false,
};
const LEAD_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// kind: フォームの置き場所 (GA4 の form_kind とメールの件名に出る)。topic: 開いた入口が渡す相談の種別
// (例「Web制作 / Standard プラン」)。メールでは「ご相談内容（種別）」の行になる。
// extra: 送信時に足す項目を返す関数 (任意)。無料診断の結果フォームが、診断した URL と結果の要約を添えるのに使う。
function useLeadForm(kind, topic, extra) {
  const [form, setForm] = React.useState(LEAD_FORM_INITIAL);
  const [errors, setErrors] = React.useState({});
  const [stage, setStage] = React.useState('form'); // form | sending | done | error
  const started = React.useRef(false);
  const formRef = React.useRef(null);
  const touch = () => {
    if (started.current) return;
    started.current = true;
    nqFunnel('form_start', { form_kind: kind });
  };
  const onChange = (k) => (e) => {
    const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    touch();
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((er) => (er[k] ? { ...er, [k]: undefined } : er));
  };
  const toggleMulti = (key, val) => {
    touch();
    setForm((f) => ({ ...f, [key]: f[key].includes(val) ? f[key].filter((x) => x !== val) : [...f[key], val] }));
  };
  const reset = () => {
    setForm(LEAD_FORM_INITIAL);
    setErrors({});
    setStage('form');
    started.current = false;
  };
  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (!form.company.trim()) er.company = '貴社名を入力してください';
    if (!form.email.trim()) er.email = 'メールアドレスを入力してください';
    else if (!LEAD_EMAIL_RE.test(form.email.trim())) er.email = 'メールアドレスの形式が正しくありません';
    if (!form.agree) er.agree = '個人情報の取り扱いに同意してください';
    setErrors(er);
    const firstKey = ['company', 'email', 'agree'].find((k) => er[k]);
    if (firstKey) {
      const el = formRef.current && formRef.current.querySelector('[data-field="' + firstKey + '"]');
      if (el) {
        el.scrollIntoView({ block: 'center' });
        el.focus({ preventScroll: true });
      }
      return;
    }
    setStage('sending');
    try {
      // topic は文字列だけ送る。送信元のページも添える (どのページで資料請求されたかがメールで分かる)。
      const more = typeof extra === 'function' ? (extra(form) || {}) : {};
      await sendInquiry({ ...form, ...more, topic: typeof topic === 'string' ? topic : '', page: location.pathname }, kind);
      setStage('done');
    } catch (err) {
      setStage('error');
    }
  };
  return { form, errors, stage, formRef, onChange, toggleMulti, submit, reset };
}

// 「詳しく伝える (任意)」— 畳んである任意項目。モーダルとインラインフォームで同じものを使う。
function LeadFormMore({ lf, idp }) {
  const { form, onChange, toggleMulti } = lf;
  const group = (key, options) => (
    <div className="cb-group">
      {options.map((o) => (
        <label key={o} className={form[key].includes(o) ? 'checked' : ''}>
          <input type="checkbox" checked={form[key].includes(o)} onChange={() => toggleMulti(key, o)}/>
          {o}
        </label>
      ))}
    </div>
  );
  return (
    <details className="lead-more">
      <summary>
        <span className="lead-more-title">詳しく伝える</span><span className="any">任意</span>
        <span className="lead-more-hint">ご担当者名・電話番号・ご相談の種類など</span>
      </summary>
      <div className="lead-more-body">
        <div className="field">
          <label htmlFor={idp + '-name'}>ご担当者名</label>
          <input id={idp + '-name'} type="text" value={form.name} onChange={onChange('name')} placeholder="山田 太郎" autoComplete="name"/>
        </div>
        <div className="field">
          <label htmlFor={idp + '-phone'}>電話番号</label>
          <input id={idp + '-phone'} type="tel" value={form.phone} onChange={onChange('phone')} placeholder="03-XXXX-XXXX" autoComplete="tel"/>
        </div>
        <div className="field">
          <label>カテゴリー</label>
          {group('categories', CATEGORY_OPTIONS)}
        </div>
        <div className="field">
          <label>お問い合わせ内容</label>
          {group('inqTypes', INQ_TYPE_OPTIONS)}
        </div>
        <div className="field">
          <label>いまの状況</label>
          {group('reasons', REASON_OPTIONS)}
        </div>
        <div className="field">
          <label htmlFor={idp + '-source'}>本サイトを知ったきっかけ</label>
          <select id={idp + '-source'} value={form.source} onChange={onChange('source')}>
            <option value="">選択してください</option>
            {SOURCE_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor={idp + '-url'}>サイトURL</label>
          <input id={idp + '-url'} type="text" value={form.siteUrl} onChange={onChange('siteUrl')} placeholder="https://" inputMode="url"/>
        </div>
      </div>
    </details>
  );
}

// 無料診断の入口 (URL を入れて /diagnostic へ)。2026-11。
// GA4 (90日): 無料診断のページは開いた人のうち診断を実行する割合が高いのに、そこへ行く導線がナビと帯だけだった。
// トップのヒーローなどに置き、URL を入れて押すと診断ページがその URL の診断をすぐ始める (DiagUrlForm の autoStart)。
// URL はタブの sessionStorage で渡す (クエリに載せると、訪問者のサイト名がアクセス解析と履歴に残る)。
const DIAG_HANDOFF_KEY = 'nq_diag_url';
function DiagQuickEntry({ place, onNavigate, title = 'いまのホームページを診断', sub = 'SEO・セキュリティ・表示速度・AI対応をまとめて採点', label = '無料で診断する' }) {
  const [url, setUrl] = React.useState('');
  const go = (e) => {
    e.preventDefault();
    const v = url.trim();
    try {
      if (v) sessionStorage.setItem(DIAG_HANDOFF_KEY, v.slice(0, 500));
      else sessionStorage.removeItem(DIAG_HANDOFF_KEY);
    } catch (_) { /* 保存できない環境では、診断ページで入力してもらう */ }
    nqFunnel('diag_entry_submit', { location: place, with_url: v ? 'yes' : 'no' });
    onNavigate('diagnostic');
  };
  const id = 'diag-entry-' + place;
  return (
    <form className="diag-entry" onSubmit={go} noValidate data-diag-entry={place}>
      <label className="diag-entry-label" htmlFor={id}>
        <span className="diag-entry-free">無料</span>{title}
        <span className="diag-entry-sub">{sub}</span>
      </label>
      <div className="diag-entry-row">
        <input id={id} type="text" inputMode="url" autoComplete="url" autoCapitalize="none" spellCheck={false}
               value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://your-site.com"/>
        <button className="btn btn-primary btn-lg" type="submit">{label}<Icon name="arrow-right" size={14}/></button>
      </div>
      <p className="diag-entry-note">URLを入れるだけ・登録不要・その場で結果を表示</p>
    </form>
  );
}

// 送信後の表示。資料 (PDF) をその場で開けるようにし、続きの相談先として LINE を置く。
// place は置き場所の名前 (deck_open / line_click の location に入る)。
function LeadFormDone({ place, onClose }) {
  return (
    <div className="lead-done" role="status">
      <div className="lead-done-icon"><Icon name="check" size={24} stroke={2}/></div>
      <h3 className="display-s">送信が完了しました</h3>
      <p className="body">
        お問い合わせありがとうございます。営業日 24 時間以内に担当者よりご返信します。<br/>
        サービス紹介資料は、いますぐご覧いただけます。
      </p>
      <div className="lead-done-actions">
        <a className="btn btn-primary btn-lg" href="assets/Nortiq_Service_Deck.pdf" target="_blank" rel="noopener"
           onClick={() => nqFunnel('deck_open', { location: place })}>
          <Icon name="doc" size={15}/>サービス紹介資料を開く (PDF)
        </a>
        <LineLink place={place + '-done'} variant="ghost" size="lg">LINEで続きを相談する</LineLink>
      </div>
      <p className="small lead-done-more"><a href="/guidebook">サービス別の資料も見る</a></p>
      {onClose && <Button variant="ghost" size="sm" onClick={onClose}>閉じる</Button>}
    </div>
  );
}

function ContactModal({ open, onClose, defaultCategory = '' }) {
  // defaultCategory は開いた入口が渡す相談の種別。ページ内のボタンは onClick={onContact} で開くため、
  // 以前はクリックイベントがここまで届いて categories に入り、送信データを作る JSON.stringify が失敗していた
  // (全項目を入れても「送信に失敗しました」になり、問い合わせが届かない)。文字列以外は種別として扱わない。
  const topic = typeof defaultCategory === 'string' ? defaultCategory : '';
  const lf = useLeadForm('modal', topic);
  const { form, errors, stage, formRef, onChange, submit, reset } = lf;

  React.useEffect(() => {
    if (!open) return;
    reset();
    nqFunnel('form_open', { form_kind: 'modal', topic });
  }, [open, topic]);

  React.useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape' && open) onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  // 種別が日本語のラベル (料金表の「このプランで相談する」など) のときだけ、何について開いたかを見せる。
  const topicLabel = /[^\x00-\x7F]/.test(topic) ? topic : '';

  return (
    <div className={`modal-backdrop${open ? ' open' : ''}`} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label="資料請求・お問い合わせ">
        <button className="modal-close" onClick={onClose} aria-label="閉じる"><Icon name="close" size={16}/></button>

        {stage === 'done' ? (
          <LeadFormDone place="modal" onClose={onClose}/>
        ) : (
          <>
            <div style={{ marginBottom: 24 }}>
              <div className="eyebrow eyebrow-accent" style={{ marginBottom: 12 }}>CONTACT</div>
              <h3 className="display-s" style={{ marginBottom: 8 }}>資料請求・お問い合わせ</h3>
              <p className="small">入力は2項目です。送信後すぐに資料 (PDF) をご覧いただけます。初回相談は無料です。</p>
              {topicLabel && <p className="lead-topic"><span>ご相談</span>{topicLabel}</p>}
            </div>

            <form onSubmit={submit} noValidate ref={formRef}>
              <HoneypotField/>
              <div className="field">
                <label htmlFor="modal-company">貴社名<span className="req">必須</span></label>
                <input id="modal-company" data-field="company" type="text" value={form.company} onChange={onChange('company')} placeholder="株式会社○○ (屋号でも可)" autoComplete="organization" aria-invalid={errors.company ? 'true' : undefined}/>
                {errors.company && <div className="err">{errors.company}</div>}
              </div>
              <div className="field">
                <label htmlFor="modal-email">メールアドレス<span className="req">必須</span></label>
                <input id="modal-email" data-field="email" type="email" value={form.email} onChange={onChange('email')} placeholder="you@example.com" autoComplete="email" aria-invalid={errors.email ? 'true' : undefined}/>
                {errors.email && <div className="err">{errors.email}</div>}
              </div>
              <div className="field">
                <label htmlFor="modal-message">ご相談内容<span className="any">任意</span></label>
                <textarea id="modal-message" value={form.message} onChange={onChange('message')} placeholder="資料だけほしい、費用感を知りたい、など一言でも大丈夫です。" style={{ minHeight: 84 }}></textarea>
              </div>
              <LeadFormMore lf={lf} idp="modal"/>
              <div className="field field-check">
                <input type="checkbox" id="agree" data-field="agree" checked={form.agree} onChange={onChange('agree')} style={{ marginTop: 2 }}/>
                <label htmlFor="agree" style={{ cursor: 'pointer' }}>
                  <a href="/privacy-handling" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)', textDecoration: 'underline' }}>個人情報の取り扱い</a>に同意します<span className="req">必須</span>
                  {errors.agree && <div className="err">{errors.agree}</div>}
                </label>
              </div>
              {stage === 'error' && (
                <p className="err lead-send-error" role="alert">
                  送信に失敗しました。通信状況をご確認のうえ、もう一度お試しください。入力内容は残っています。
                </p>
              )}
              <div style={{ marginTop: 8, textAlign: 'center' }}>
                <Button variant="primary" size="lg" type="submit" disabled={stage === 'sending'}>
                  {stage === 'sending' ? '送信中…' : '同意して送信する'}
                  {stage !== 'sending' && <Icon name="arrow-right" size={14}/>}
                </Button>
              </div>
              <NoSalesNote/>
            </form>

            {/* 入力が手間な人の入口。Clarity ではボタンは押されるのに送信まで行かなかった */}
            <div className="lead-alt">
              <p className="lead-alt-label">入力が手間な方は</p>
              <LineLink place="modal" variant="ghost">LINEで相談する</LineLink>
              <p className="small lead-alt-note">友だち追加して、届く質問にボタンで答えるだけです。</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// -------------------- トップ下部のインライン資料請求フォーム (table style) --------------------
function BigInlineForm() {
  const lf = useLeadForm('full-page');
  const { form, errors, stage, formRef, onChange, submit } = lf;

  if (stage === 'done') {
    return (
      <div className="big-form-wrap">
        <LeadFormDone place="inline"/>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="big-form-wrap" ref={formRef}>
      <HoneypotField/>
      <p className="lede" style={{ fontSize: 14 }}>
        入力は2項目です。送信後すぐに資料 (PDF) をご覧いただけます。
      </p>
      <table className="big-form-table">
        <tbody>
          <tr>
            <th><label htmlFor="big-company">貴社名</label><span className="req">必須</span></th>
            <td>
              <input id="big-company" data-field="company" type="text" value={form.company} onChange={onChange('company')} placeholder="株式会社○○ (屋号でも可)" autoComplete="organization" aria-invalid={errors.company ? 'true' : undefined}/>
              {errors.company && <div className="err">{errors.company}</div>}
            </td>
          </tr>
          <tr>
            <th><label htmlFor="big-email">メールアドレス</label><span className="req">必須</span></th>
            <td>
              <input id="big-email" data-field="email" type="email" value={form.email} onChange={onChange('email')} placeholder="you@example.com" autoComplete="email" aria-invalid={errors.email ? 'true' : undefined}/>
              {errors.email && <div className="err">{errors.email}</div>}
            </td>
          </tr>
          <tr>
            <th><label htmlFor="big-message">ご相談内容</label><span className="any">任意</span></th>
            <td>
              <textarea id="big-message" value={form.message} onChange={onChange('message')} placeholder="資料だけほしい、費用感を知りたい、など一言でも大丈夫です。" style={{ minHeight: 90 }}/>
            </td>
          </tr>
        </tbody>
      </table>
      <LeadFormMore lf={lf} idp="big"/>
      <div className="big-form-note">
        ※<a href="/privacy-handling" target="_blank" rel="noopener noreferrer">個人情報の取扱</a>への同意の上、送信してください。 ただし個人情報の利用目的はお問合せ者情報に限ります。
      </div>
      <div className="field field-check" style={{ justifyContent: 'center', marginTop: 16 }}>
        <input type="checkbox" id="big-agree" data-field="agree" checked={form.agree} onChange={onChange('agree')} style={{ marginTop: 2 }}/>
        <label htmlFor="big-agree" style={{ cursor: 'pointer' }}>
          個人情報の取り扱いに同意します<span className="req">必須</span>
          {errors.agree && <div className="err">{errors.agree}</div>}
        </label>
      </div>
      {stage === 'error' && (
        <p className="err lead-send-error" role="alert" style={{ textAlign: 'center' }}>
          送信に失敗しました。通信状況をご確認のうえ、もう一度お試しください。入力内容は残っています。
        </p>
      )}
      <div className="big-form-submit">
        <Button variant="primary" size="lg" type="submit" disabled={stage === 'sending'}>
          {stage === 'sending' ? '送信中…' : <>同意して送信する<Icon name="arrow-right" size={14}/></>}
        </Button>
      </div>
      <NoSalesNote/>
    </form>
  );
}

// -------------------- Side Tab Form (compact) --------------------
function SideTabForm() {
  const [open, setOpen] = React.useState(false);
  const [form, setForm] = React.useState({ company: '', name: '', email: '', phone: '', message: '', agree: false });
  const [done, setDone] = React.useState(false);
  const [sending, setSending] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const onChange = (k) => (e) => {
    const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm({ ...form, [k]: v });
  };
  const submit = async (e) => {
    e.preventDefault();
    if (!form.company || !form.name || !form.email || !form.agree) return;
    setSending(true);
    setFailed(false);
    try {
      await sendInquiry(form, 'side-tab');
      setDone(true);
    } catch (err) {
      setFailed(true);
    } finally {
      setSending(false);
    }
  };
  return (
    <>
      {!open && (
        <div className="side-tab">
          <button className="side-tab-btn" onClick={() => setOpen(true)}>資料請求</button>
          <button type="button" className="side-tab-btn side-tab-btn-tel" onClick={() => setOpen(true)} style={{ writingMode: 'vertical-rl', textOrientation: 'upright', padding: '16px 12px', border: 'none', cursor: 'pointer' }}>無料相談</button>
        </div>
      )}
      <div className={`side-form-panel${open ? ' open' : ''}`}>
        <div className="side-form-head">
          <button className="side-form-close" onClick={() => setOpen(false)}><Icon name="close" size={16}/></button>
          <h3>無料相談 実施中</h3>
          <p>お気軽にご記入ください。営業日24h以内にご返信します。</p>
        </div>
        <div className="side-form-body">
          {done ? (
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--accent-soft)', color: 'var(--accent)', display: 'grid', placeItems: 'center', margin: '0 auto 20px' }}>
                <Icon name="check" size={24} stroke={2}/>
              </div>
              <h3 className="display-s" style={{ marginBottom: 8 }}>送信が完了しました</h3>
              <p className="small" style={{ marginBottom: 8 }}>お問い合わせありがとうございます。営業日24h以内にご返信します。</p>
              <Button variant="ghost" size="sm" onClick={() => { setDone(false); setOpen(false); }} style={{ marginTop: 24 }}>閉じる</Button>
            </div>
          ) : (
            <form onSubmit={submit}>
              <HoneypotField/>
              <div className="field">
                <label>貴社名<span className="req">必須</span></label>
                <input type="text" value={form.company} onChange={onChange('company')} required/>
              </div>
              <div className="field">
                <label>ご担当者名<span className="req">必須</span></label>
                <input type="text" value={form.name} onChange={onChange('name')} required/>
              </div>
              <div className="field">
                <label>メールアドレス<span className="req">必須</span></label>
                <input type="email" value={form.email} onChange={onChange('email')} required/>
              </div>
              <div className="field">
                <label>電話番号</label>
                <input type="tel" value={form.phone} onChange={onChange('phone')}/>
              </div>
              <div className="field">
                <label>ご相談内容</label>
                <textarea value={form.message} onChange={onChange('message')} placeholder="現状の課題やご希望を自由にご記入ください"/>
              </div>
              <div className="field field-check">
                <input type="checkbox" id="side-agree" checked={form.agree} onChange={onChange('agree')} style={{ marginTop: 2 }} required/>
                <label htmlFor="side-agree" style={{ cursor: 'pointer' }}>
                  <a href="/privacy-handling" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)' }}>個人情報の取り扱い</a>に同意します
                </label>
              </div>
              {failed && (
                <p className="err" style={{ marginBottom: 12 }}>
                  送信に失敗しました。時間をおいて再度お試しください。
                </p>
              )}
              <Button variant="primary" size="lg" type="submit" style={{ width: '100%' }} disabled={sending}>
                {sending ? '送信中…' : <>送信する<Icon name="arrow-right" size={14}/></>}
              </Button>
              <NoSalesNote/>
            </form>
          )}
        </div>
      </div>
    </>
  );
}

// -------------------- SP Bottom Nav (fixed 5-icon) --------------------
// 2026-11: 先頭の「トップ」を「LINE相談」に替えた。Clarity (過去14日) のスマホのトップでは、申込みにつながる
// ボタンのタップが 0 で、タップは移動 (メニューの開閉・トップ) に使われていた。トップへはヘッダーのロゴと
// メニューから戻れる。LINE はスマホで一番軽い相談の入口なので、どのページでも1タップで届く場所に置く。
function SPBottomNav({ onNavigate, onContact }) {
  return (
    <nav className="sp-bottom-nav" aria-label="モバイル下部ナビ">
      <ul>
        <li>
          <a className="sp-bottom-line" href={LINE_URL} target="_blank" rel="noopener" data-line="sp-nav"
             onClick={() => nqFunnel('line_click', { location: 'sp-nav' })}>
            <span className="icn"><Icon name="chat" size={20} stroke={1.8}/></span>
            <span>LINE相談</span>
          </a>
        </li>
        <li>
          <a {...navProps('works', onNavigate)}>
            <span className="icn"><Icon name="grid" size={20}/></span>
            <span>制作実績</span>
          </a>
        </li>
        <li>
          <a {...navProps('pricing', onNavigate)}>
            <span className="icn"><Icon name="yen" size={20}/></span>
            <span>料金</span>
          </a>
        </li>
        <li>
          {/* href を持たない <a> はリンクではない。モーダルを開くだけなので button で出す */}
          <button type="button" onClick={onContact}>
            <span className="icn"><Icon name="mail" size={20}/></span>
            <span>資料請求</span>
          </button>
        </li>
        <li>
          <a {...navProps('sitemap', onNavigate)}>
            <span className="icn"><Icon name="menu" size={20}/></span>
            <span>メニュー</span>
          </a>
        </li>
      </ul>
    </nav>
  );
}

// -------------------- Section header --------------------
function SectionHead({ eyebrow, title, lede, align = 'center', en }) {
  return (
    <header style={{
      marginBottom: 48,
      textAlign: align,
      maxWidth: align === 'center' ? 760 : undefined,
      marginLeft: align === 'center' ? 'auto' : 0,
      marginRight: align === 'center' ? 'auto' : 0,
    }} className="fadein">
      {eyebrow && <div className="eyebrow" style={{ marginBottom: 16 }}>{eyebrow}</div>}
      <h2 className="section-title">{title}</h2>
      {en && <p className="section-sub">{en}</p>}
      {lede && <p className="lede" style={{ marginTop: 24, marginLeft: align === 'center' ? 'auto' : 0, marginRight: align === 'center' ? 'auto' : 0 }}>{lede}</p>}
    </header>
  );
}

// -------------------- 次ページ提案 (nq) の差し込み口 --------------------
// 実体の NqSlot は nq-suggest.jsx (このファイルの直後に読み込まれる) にある。描画の時点の window から
// 引き、無ければ何も描かない。読み込み順が崩れた HTML (古い開発用シェルなど) でも、
// 提案カードが出ないだけでページごと落ちることはない。
function NqSlotMount(props) {
  const Slot = typeof window !== 'undefined' ? window.NqSlot : null;
  return Slot ? <Slot {...props}/> : null;
}

// -------------------- Red CTA Strip (between-section accent band) --------------------
// 赤帯そのものは固定。その直前に slot-next (次に読む1枚) を置く。slot-next が中身を持つのは
// 中間ページ (サービス・機能・業種・実績・信頼) だけで、記事・トップ・承認前は null になり何も出ない。
// band: 帯の画像を差し替える (実績ページ用 WORKS_CTA_BAND など)。{ id, className, base, width, height, widths, mobile, alt }
// lead: 帯の上に置く、そのページ向けの一言 (h2)。
function RedCTAStrip({ onContact, onNavigate, title, band, lead }) {
  return (
    <>
      <NqSlotMount slot="slot-next" onNavigate={onNavigate} onContact={onContact}/>
      {/* 2026-10: 定型文のときは納品バナー 03 (資料請求の帯。PC 4:1 / 767px 以下は PR #18 の SP 版 4:5) を出す。
          クリックは他の CTA と同じく資料請求モーダル。JS が無い環境とクローラには /#request (トップの
          インラインフォーム) へのリンクとして見える。title 付き (採用・お知らせ等、文言を変えているページ) は
          従来の赤帯 (下) のまま。表示・クリックは banner_id=cta-band で GA4 に送る。 */}
      {!title && (
        <section className="cta-band-wrap fadein" aria-label="資料請求のご案内">
          <div className="container">
            {lead && <h2 className="cta-band-lead">{lead}</h2>}
            <TrackedBanner id={band ? band.id : 'cta-band'} tag="a" className={'cta-band' + (band && band.className ? ' ' + band.className : '')} href="/#request" onClick={(e) => { if (onContact) { e.preventDefault(); onContact(); } }}>
              <BannerImg
                base={band ? band.base : 'assets/banners/03_cta_band_4x1'} widths={band ? band.widths : [1400, 2400]} sizes="(max-width: 1232px) calc(100vw - 32px), 1200px"
                width={band ? band.width : 2400} height={band ? band.height : 595}
                mobile={band ? band.mobile : { base: 'assets/banners/10_cta_band_sp_4x5', width: 1080, height: 1341, widths: [780, 1080], sizes: 'calc(100vw - 32px)' }}
                alt={band ? band.alt : 'Web制作・AI・DXの資料を、無料でお届けします。初回相談無料。営業日24時間以内に担当者からご返信します。資料請求（無料）'}
              />
            </TrackedBanner>
            {/* 2026-11: 資料請求の帯の下に、LINE と無料診断を並べる (ほぼ全ページの末尾に出る) */}
            <p className="cta-band-links">
              <LineLink place="cta-band" variant="ghost">LINEで相談する</LineLink>
              <a {...(onNavigate ? navProps('diagnostic', onNavigate) : { href: '/diagnostic' })}>ホームページ無料診断もあります <Icon name="arrow-right" size={12}/></a>
            </p>
          </div>
        </section>
      )}
      {title && (
      <section className="t_inq_wrap fadein">
        <div className="container">
          {/* br だけだとSPで3行になり、br を消すだけだと「AI運用まずは無料で」と
              2つのフレーズが繋がってしまう。フレーズ単位の .phrase で分ける。 */}
          <h2>{title || (<><span className="phrase">オリジナルデザインのWeb制作 × AI運用</span>{' '}<span className="phrase">まずは無料で資料請求</span></>)}</h2>
          <div className="t_inq_btns">
            <Button onClick={onContact}><Icon name="mail" size={14}/>資料請求はこちら</Button>
            <LineLink place="cta-strip" className="btn-line-on-red">LINEで相談する</LineLink>
            <Button to="diagnostic" nav={onNavigate}><Icon name="search" size={14}/>ホームページ無料診断</Button>
          </div>
          <p className="t_inq_time">営業日 24時間以内に担当者よりご返信します。</p>
        </div>
      </section>
      )}
    </>
  );
}

// Backwards-compat alias (must be a real top-level function so JSX resolves it as an identifier)
function CTAStrip(props) { return React.createElement(RedCTAStrip, props); }

// -------------------- Page Hero (subpages) — upgraded with watermark + decorative bar --------------------
// sub: H1 に検索キーワードを入れたうえで、従来のキャッチコピーを直下に大きく残すための枠。
// subCta は subCtaTo (遷移先ルートID) + nav が揃ったときだけ描画する。
// 以前は onClick も href も無い <Button> を全サブページに出しており、押しても何も起きない
// ボタンが常設されていた (クローラから見ればリンクが無い)。
// visual: { base, alt } を渡すと、ヒーロー右半分 (以前は空白) に 1:1 の納品バナー (assets/banners/04-07, 09) を出す。
// 767px 以下では見出し・ボタンの下に中央寄せ (最大 420px)。
// compact: ヒーローを低くして本題を上げる (2026-11、料金ページ用)。見出し・余白・右の画像を小さくし、
//   767px 以下では画像とバッジを出さない。
// subCtaHref: 2つ目のボタンの行き先が SPA のルートではない静的ページ (/tools/* など) のとき。通常の <a href> で遷移する。
//   onSubCta はそのクリックの計測用。
// children: ボタンの行の下に置く追加の導線 (料金ページの料金表へのジャンプなど)。
function PageHero({ eyebrow, title, sub, lede, badges, onContact, ctaLabel = "資料請求はこちら", subCta = "デモを見る", subCtaTo, subCtaHref, onSubCta, nav, watermark, pageNo, visual, compact = false, children }) {
  return (
    <section className={`page-hero${visual ? ' page-hero-has-visual' : ''}${compact ? ' page-hero-compact' : ''}`}>
      <div className="page-hero-deco">
        {watermark && <div className="page-hero-watermark">{watermark}</div>}
        <div className="page-hero-band"></div>
        {pageNo && <div className="page-hero-no">/ {pageNo}</div>}
      </div>
      <div className="container" style={{ position: 'relative', zIndex: 2 }}>
        <div className="page-hero-grid">
        <div className="page-hero-text" style={{ maxWidth: 1100 }}>
          {eyebrow && (
            <div className="main-eyebrow fadein" style={{ marginBottom: 24 }}>
              {eyebrow}
            </div>
          )}
          <h1 className="display-xl fadein" data-delay="100" style={{ marginBottom: sub ? 12 : 28 }}>{title}</h1>
          {sub && <p className="display-l fadein" data-delay="150" style={{ marginBottom: 24 }}>{sub}</p>}
          {lede && <p className="lede fadein" data-delay="200" style={{ marginBottom: 32, maxWidth: 720 }}>{lede}</p>}
          {badges && (
            <div className="row page-hero-badges fadein" data-delay="300" style={{ marginBottom: 32 }}>
              {badges.map((b, i) => <span key={i} className="tag">{b}</span>)}
            </div>
          )}
          <div className="row page-hero-cta fadein" data-delay="400" style={{ gap: 16 }}>
            <Button variant="primary" size="lg" onClick={onContact} arrow>{ctaLabel}</Button>
            {subCtaHref ? (
              <a className="btn btn-ghost btn-lg" href={subCtaHref} onClick={onSubCta}>{subCta}<Icon name="arrow-right" size={14}/></a>
            ) : subCtaTo && nav && (
              <Button variant="ghost" size="lg" to={subCtaTo} nav={nav}>{subCta}<Icon name="arrow-right" size={14}/></Button>
            )}
          </div>
          {children}
        </div>
        {visual && (
          <TrackedBanner id={visual.id || 'page-hero'} className="page-hero-visual">
            <BannerImg
              base={visual.base} widths={[600, 1200]} sizes="(max-width: 767px) 420px, (max-width: 1024px) 38vw, 520px"
              width={1200} height={1200} eager alt={visual.alt}
            />
          </TrackedBanner>
        )}
        </div>
      </div>
    </section>
  );
}

// 料金ページ下部などに置く資料導線 (納品バナー 09)。/guidebook へのリンクカード。
function GuidebookLead({ onNavigate }) {
  return (
    <section className="section-pad-sm" style={{ background: 'var(--bg-2)', borderTop: '1px solid var(--border)' }}>
      <div className="container">
        <TrackedBanner id="guide-lead" tag="a" className="guide-lead fadein" {...(onNavigate ? navProps('guidebook', onNavigate) : { href: '/guidebook' })}>
          <div className="guide-lead-visual">
            <BannerImg
              base="assets/banners/09_guidebook_1x1" widths={[600, 1200]} sizes="(max-width: 767px) 160px, 200px"
              width={1200} height={1200}
              alt="サービス紹介資料（PDF・全9ページ）の表紙と、資料を案内する赤いマスコット"
            />
          </div>
          <div className="guide-lead-body">
            <p className="eyebrow eyebrow-accent" style={{ marginBottom: 10 }}>SALES DECK / 無料ダウンロード</p>
            <h2 className="display-s" style={{ margin: '0 0 10px' }}>料金の目安と制作の流れを、資料でまとめて確認する。</h2>
            <p className="small" style={{ margin: '0 0 18px', color: 'var(--text-2)' }}>Web制作サービス紹介資料 (PDF・全9ページ)。制作の進め方・実績・料金プラン・制作の流れを一冊に。</p>
            <span className="btn btn-primary">資料を無料ダウンロード <Icon name="arrow-right" size={14}/></span>
          </div>
        </TrackedBanner>
      </div>
    </section>
  );
}

// -------------------- Breadcrumb --------------------
function Breadcrumb({ items, onNavigate }) {
  return (
    <nav aria-label="Breadcrumb" style={{ padding: '14px 0', borderBottom: '1px solid var(--border)', background: 'var(--bg-2)' }}>
      <div className="container">
        <ol className="row-tight" style={{ listStyle: 'none', padding: 0, margin: 0, fontSize: 12, color: 'var(--text-3)' }}>
          {items.map((it, i) => (
            <li key={i} className="row-tight" style={{ gap: 8 }}>
              {i > 0 && <span style={{ color: 'var(--text-4)' }}>›</span>}
              {it.id ? (
                <a {...navProps(it.id, onNavigate)} style={{ cursor: 'pointer', color: 'var(--text-2)' }}>{it.label}</a>
              ) : (
                <span style={{ color: 'var(--text)' }}>{it.label}</span>
              )}
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
}

// -------------------- Scroll progress bar --------------------
function ScrollProgress() {
  const [pct, setPct] = React.useState(0);
  React.useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setPct(max > 0 ? (h.scrollTop / max) * 100 : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return <div className="scroll-progress" style={{ width: `${pct}%` }}/>;
}

// -------------------- Animated counter (counts up when in view) --------------------
function Counter({ to, duration = 1400, suffix = '', prefix = '', decimals = 0, className = "counter", animate = true }) {
  const ref = React.useRef(null);
  // 初期値は最終値にする。以前は 0 から始めていたため、JSを実行しないクローラと
  // プリレンダのスナップショットには「0」が焼き込まれ、実績数が「0+ 社」と読まれていた。
  const [val, setVal] = React.useState(to);
  React.useEffect(() => {
    if (!ref.current) return;
    // プリレンダ (build-prerender.js) では演出しない。
    // カウントアップ途中の数字がそのまま静的HTMLに保存されるのを防ぐ。
    if (typeof window !== 'undefined' && window.__NORTIQ_PRERENDER__) return;
    // ファーストビューの数字は演出しない (animate={false})。起動直後の1.4秒、毎フレーム React の描き直しと
    // レイアウトが走り、操作の受付が遅れる。最初から見えている数字が0から数え直される違和感も無くなる。
    if (!animate) return;
    let raf;
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          const start = performance.now();
          const step = (t) => {
            const p = Math.min(1, (t - start) / duration);
            // ease out cubic
            const eased = 1 - Math.pow(1 - p, 3);
            setVal(to * eased);
            if (p < 1) raf = requestAnimationFrame(step);
          };
          raf = requestAnimationFrame(step);
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.4 });
    obs.observe(ref.current);
    return () => { obs.disconnect(); if (raf) cancelAnimationFrame(raf); };
  }, [to, duration]);
  const display = decimals > 0 ? val.toFixed(decimals) : Math.floor(val).toLocaleString();
  return <span ref={ref} className={className}>{prefix}{display}{suffix}</span>;
}

// -------------------- Sticky CTA hint --------------------
// 次ページ提案 (nq) の slot-bar を兼ねる。既定の見た目と文言はそのままで、ストア (window.NQ) が
// 強い CTA (ct-* の strong) を決めたときだけ、文言とボタンを差し替える。
//  - 初回描画は必ず既定の文言 (プリレンダのスナップショットにも既定が焼き込まれる)
//  - 一度画面に出したら、そのページでは中身を変えない (markSeen で固定する)
//  - 閉じた状態は NQ 側でセッション中保持する (フルリロードをまたぐのは session_log が有効なときだけ)
//  - SP には出ない (styles.css が 1024px 以下で display:none)。計測もストア側で PC に限っている
function StickyCTA({ onContact, onNavigate, threshold = 600 }) {
  const [show, setShow] = React.useState(false);
  const [dismissed, setDismissed] = React.useState(false);
  const [bar, setBar] = React.useState(null); // 差し替え後の中身。null = 既定
  const barRef = React.useRef(null);
  React.useEffect(() => {
    if (dismissed) return;
    const onScroll = () => setShow(window.scrollY > threshold);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [threshold, dismissed]);

  // StickyCTA は App の直下にあり、ページ遷移でも作り直されない。決定はページ表示ごとに
  // ストア側で捨てられるので、購読して追従する (遷移すると既定に戻る)。
  React.useEffect(() => {
    const nq = window.NQ;
    if (!nq || nq.inert) return;
    if (nq.barDismissed()) { setDismissed(true); return; }
    const sync = () => {
      const r = nq.resolve(nq.get('slot-bar'));
      const next = r && r.kind === 'cta' && r.variant === 'strong' ? r : null;
      barRef.current = next;
      setBar(next);
    };
    sync();
    return nq.subscribe(sync);
  }, []);

  // 画面に出た時点の中身で固定し、表示を数える (ページ表示ごとに1回。重複はストアが弾く)。
  React.useEffect(() => {
    const nq = window.NQ;
    if (!show || dismissed || !nq || nq.inert) return;
    const cur = barRef.current;
    const info = cur
      ? { block_id: cur.block_id, variant: cur.variant, is_default: false }
      : { block_id: null, variant: null, is_default: true };
    nq.markSeen('slot-bar', cur);
    nq.shown('slot-bar', info);
  }, [show, dismissed]);

  if (dismissed) return null;

  const onMain = () => {
    const cur = barRef.current;
    const nq = window.NQ;
    if (!cur) {
      if (nq) nq.click('slot-bar', { block_id: null, variant: null, is_default: true });
      onContact();
      return;
    }
    const target = cur.action === 'contact' ? null : cur.target_url;
    if (nq) nq.click('slot-bar', { block_id: cur.block_id, variant: cur.variant, is_default: false }, target);
    if (!target) { onContact(); return; }
    // ROUTES / idFromPath は app.jsx (このファイルより後) にある。SPA のルートなら画面内で遷移し、
    // /service/* などの静的ページは通常遷移させる。
    const id = typeof idFromPath === 'function' ? idFromPath(target) : null;
    if (id && typeof onNavigate === 'function' && typeof ROUTES !== 'undefined' && ROUTES[id]) onNavigate(id);
    else window.location.href = target;
  };
  const onClose = () => {
    if (window.NQ) window.NQ.dismissBar(); // 閉じた状態の保持と nq_dismiss
    setDismissed(true);
  };

  return (
    <div className={`sticky-cta${show ? ' show' : ''}`} role="region" aria-label="ご相談の案内"
         data-block={bar ? bar.block_id : undefined} data-variant={bar ? bar.variant : undefined}>
      <span className="pulse"></span>
      <span>{bar ? bar.copy.text : '初回相談無料 · 営業日24h以内にご返信'}</span>
      <button onClick={onMain}>{bar ? bar.copy.button + ' →' : '資料請求 →'}</button>
      <button className="sticky-cta-close" onClick={onClose} aria-label="閉じる">
        <Icon name="close" size={12}/>
      </button>
    </div>
  );
}

// -------------------- Mixed marquee (stats + words) --------------------
function MixMarquee({ items }) {
  const all = [...items, ...items];
  return (
    <div className="mix-marquee">
      <div className="mix-marquee-track">
        {all.map((it, i) => (
          <span key={i} className="mix-marquee-item">
            {it.num && <span className="num">{it.num}</span>}
            <span>{it.text}</span>
            <span className="dot"></span>
          </span>
        ))}
      </div>
    </div>
  );
}

// -------------------- Tag cloud (weighted) --------------------
// to (ルートID) + nav があれば各タグを href 付きのリンクにする (トップでは全タグが /column へ)。
function TagCloud({ tags, onTagClick, to, nav }) {
  return (
    <div className="tagcloud">
      {tags.map((t, i) => (
        to && nav
          ? <a key={i} className={`w${t.w || 3}`} {...navProps(to, nav)}>{t.label}</a>
          : <button key={i} type="button" className={`w${t.w || 3}`} onClick={() => onTagClick && onTagClick(t.label)}>{t.label}</button>
      ))}
    </div>
  );
}

// -------------------- Card hover spotlight (mouse-follow gradient) --------------------
function useCardSpotlight() {
  React.useEffect(() => {
    const sel = '.card, .case-card, .pickup-card, .feature-trio-card, .support-card, .promo-card';
    // 主要カードだけポインタ追従の3Dチルト。全カードに掛けると品位が落ちる
    const tiltSel = '.case-card, .reason-card, .promo-card, .pickup-card';
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = window.matchMedia('(pointer: fine)').matches;
    const onMove = (e) => {
      const el = e.target.closest(`${sel}, .reason-card`);
      if (!el) return;
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      el.style.setProperty('--mx', `${x}px`);
      el.style.setProperty('--my', `${y}px`);
      if (!reduced && fine && el.matches(tiltSel)) {
        const px = x / r.width - 0.5;
        const py = y / r.height - 0.5;
        el.style.transform =
          `perspective(760px) rotateX(${(-py * 6).toFixed(2)}deg) rotateY(${(px * 8).toFixed(2)}deg) translateY(-4px)`;
      }
    };
    const onOut = (e) => {
      const el = e.target.closest(tiltSel);
      if (el && !(e.relatedTarget && el.contains(e.relatedTarget))) el.style.transform = '';
    };
    document.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseout', onOut, { passive: true });
    return () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseout', onOut);
    };
  }, []);
}
// -------------------- Article cover (designed fallback for blog-default.png) --------------------
// 既定サムネイル (真っ白な blog-default.png) は「画像切れ」に見えるため、
// カテゴリ色×タイトル組版のカバーを HTML/CSS で描画する。実画像の記事はそのまま表示。
const ARTICLE_COVER_TONES = {
  'Web制作': 'red',
  'AI活用': 'blue',
  '技術': 'ink',
  'SEO': 'green',
  'DX 観察記': 'gold',
  'DX観察記': 'gold',
  'マーケティング': 'orange',
  'DX・アプリ': 'red',
  '自社プロダクト': 'blue',
  '研究開発': 'ink',
};
function ArticleCover({ article, aspect = '16/10', brand = 'NORTIQ LABS · COLUMN' }) {
  const isDefault = !article.img || /blog-default\.png$/.test(String(article.img));
  if (!isDefault) {
    return <Placeholder label="" caption="" aspect={aspect} src={article.img} alt={article.title} fit/>;
  }
  const tone = ARTICLE_COVER_TONES[article.category] || 'ink';
  const shortTitle = String(article.title).split(/[｜|：]/)[0];
  return (
    <div className={`article-cover tone-${tone}`} style={{ aspectRatio: aspect.replace('/', ' / ') }} role="img" aria-label={article.title}>
      <span className="article-cover-cat">{article.category}</span>
      <span className="article-cover-title">{shortTitle}</span>
      <span className="article-cover-brand">{brand}</span>
    </div>
  );
}

// -------------------- Work shot (browser-framed screenshot / designed cover) --------------------
// 実績カードの画像部。スクショはブラウザ額装 (.shot-frame)、スクショの無い
// アプリ・システム案件は ArticleCover と同系のデザイン済みカバーで描画する。
function WorkShot({ work }) {
  return (
    <div className="shot-frame">
      {work.img
        ? <Placeholder label="" caption="" aspect="16/10" src={work.img} alt={`${work.title}の制作実績`} fit/>
        : <ArticleCover article={{ img: null, category: work.tag, title: work.title }} aspect="16/10" brand="NORTIQ LABS · WORKS"/>}
    </div>
  );
}

// -------------------- Particle network background (Canvas 2D) --------------------
// ダークセクション用。画面外では描画を完全停止し、reduced-motion では描かない。
function ParticleNet({ density = 55, link = 110 }) {
  const ref = React.useRef(null);
  React.useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = canvas.getContext('2d');
    let pts = [], W = 0, H = 0, running = false, raf = 0;
    const resize = () => {
      const r = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const seed = () => {
      pts = Array.from({ length: density }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
      }));
    };
    const tick = () => {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        a.x += a.vx; a.y += a.vy;
        if (a.x < 0 || a.x > W) a.vx *= -1;
        if (a.y < 0 || a.y > H) a.vy *= -1;
        for (let j = i + 1; j < pts.length; j++) {
          const b = pts[j];
          const dx = a.x - b.x, dy = a.y - b.y, d = dx * dx + dy * dy;
          if (d < link * link) {
            ctx.strokeStyle = `rgba(230,0,18,${0.16 * (1 - d / (link * link))})`;
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        ctx.fillStyle = 'rgba(255,255,255,0.32)';
        ctx.beginPath(); ctx.arc(a.x, a.y, 1.4, 0, 6.283); ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    resize(); seed();
    const onResize = () => { resize(); seed(); };
    window.addEventListener('resize', onResize, { passive: true });
    const obs = new IntersectionObserver((entries) => {
      const vis = entries[0].isIntersecting;
      if (vis && !running) { running = true; tick(); }
      if (!vis && running) { running = false; cancelAnimationFrame(raf); }
    }, { threshold: 0.05 });
    obs.observe(canvas);
    return () => { obs.disconnect(); window.removeEventListener('resize', onResize); cancelAnimationFrame(raf); };
  }, [density, link]);
  return <canvas ref={ref} className="particle-net" aria-hidden="true"/>;
}

// -------------------- Magnetic CTA (pointer-follow, fine pointers only) --------------------
function useMagnetic() {
  React.useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    const RADIUS = 90;
    const onMove = (e) => {
      document.querySelectorAll('.btn-magnet').forEach((el) => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        if (Math.hypot(dx, dy) < RADIUS + Math.max(r.width, r.height) / 2) {
          el.style.transform = `translate(${dx * 0.18}px, ${dy * 0.18}px)`;
          el.style.transition = 'transform 80ms linear';
        } else if (el.style.transform) {
          el.style.transform = '';
          el.style.transition = 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)';
        }
      });
    };
    document.addEventListener('pointermove', onMove, { passive: true });
    return () => document.removeEventListener('pointermove', onMove);
  }, []);
}

// to (ルートID) + nav を渡すと href 付きの本物のリンクになる (href の無い <a> はクローラにはリンクに見えず、
// キーボードでも到達できない)。onClick だけのときは <button>。
function HashTag({ children, color = 'blue', big = false, onClick, to, nav }) {
  const cls = `kw-pill c-${color}${big ? ' big' : ''}`;
  if (to && nav) {
    return (
      <a className={cls} {...navProps(to, nav)}>
        <span className="tag-mark">#</span>{children}
      </a>
    );
  }
  return (
    <button type="button" className={cls} onClick={onClick}>
      <span className="tag-mark">#</span>{children}
    </button>
  );
}

Object.assign(window, {
  Icon, Button, Nav, Footer, Placeholder, FAQ, ContactModal,
  BigInlineForm, SideTabForm, SPBottomNav,
  SectionHead, NqSlotMount, RedCTAStrip, PageHero, Breadcrumb, HashTag,
  CTAStrip: RedCTAStrip,
  ScrollProgress, Counter, StickyCTA, MixMarquee, TagCloud,
  useCardSpotlight,
  useFadeIn,
  useMagnetic,
  ParticleNet,
  ArticleCover,
  WorkShot,
  NAV_MEGA, PREFECTURES,
  CATEGORY_OPTIONS, INQ_TYPE_OPTIONS, REASON_OPTIONS, SOURCE_OPTIONS,
  LINE_URL, LineLink, X_URL, XLink, nqFunnel, LeadFormDone, useLeadForm, DiagQuickEntry, DIAG_HANDOFF_KEY,
});
