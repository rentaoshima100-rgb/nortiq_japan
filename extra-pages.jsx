// ============================================================
// Nortiq Labs — Extra pages
// Legal (3) / News / Recruit / Industry Solutions (5) /
// Detail templates: Work / Article / Seminar
// ============================================================

// ============================================================
// LEGAL — Privacy / Terms / Privacy-Handling
// ============================================================
const LEGAL_DATA = {
  privacy: {
    title: "プライバシーポリシー",
    subtitle: "Privacy Policy",
    // LegalPage はこの値を「制定日 / 改定日: 」(ヒーロー) と「制定: 」(末尾) の両方に前置きする。
    // 「制定: 2026年4月1日 制定 / …」と読まれないよう、制定日を先頭に置き改定日は括弧で添える。
    updated: "2026年4月1日（2026年11月29日 改定）",
    sections: [
      { h: "1. 基本方針", b: "NORTIQLAB株式会社 (以下「当社」) は、お客様の個人情報の重要性を認識し、関係法令およびガイドラインを遵守して、適切な取得・利用・管理を行います。" },
      { h: "2. 個人情報の定義", b: "本ポリシーにおける「個人情報」とは、個人情報の保護に関する法律 (個人情報保護法) に定める個人情報をいいます。生存する個人に関する情報であって、特定の個人を識別できるものを指します。" },
      { h: "3. 個人情報の取得", b: "当社は、適法かつ公正な手段によって、必要な範囲内で個人情報を取得します。お問い合わせフォーム・資料請求フォーム等を通じて取得します。" },
      { h: "4. 利用目的", b: "取得した個人情報は、お問い合わせへの回答 / 資料・メルマガの送付 / 当社サービスのご案内 / 統計分析 / 採用選考 を目的として利用します。" },
      { h: "5. 第三者提供", b: "法令に基づく場合、人の生命・身体・財産の保護のため必要な場合、お客様の同意がある場合を除き、個人情報を第三者に提供しません。" },
      { h: "6. 安全管理措置", b: "個人情報への不正アクセス、紛失、改ざん、漏えい等を防止するため、適切な安全管理措置 (技術的・組織的・物理的・人的) を講じます。" },
      { h: "7. 開示・訂正・削除", b: "ご本人から個人情報の開示・訂正・削除のご請求があった場合、合理的な範囲で速やかに対応します。ご請求は本ポリシー末尾の連絡先までお願いします。" },
      // 8〜10 は次ページ提案 (nq) の導入に伴う 2026-09-22 改定。文案と実装との照合は docs/nq/privacy-policy-draft.md
      { h: "8. Cookie およびアクセス解析ツールの利用", b: "当社サイトでは、サービス向上のため Cookie を使用します。また、サイトの利用状況を把握するために、Google LLC が提供するアクセス解析ツール「Google アナリティクス 4」を利用しています。Google アナリティクス 4 は Cookie を使用して、閲覧したページ、滞在時間、流入元、端末やブラウザの種類などの情報を収集します。これらの情報に、氏名やメールアドレスなど個人を特定する情報は含まれません。収集された情報は Google 社のプライバシーポリシーに基づいて管理されます。ブラウザの設定で Cookie の受け入れを拒否すること、および Google 社が提供する「Google アナリティクス オプトアウト アドオン」により収集を無効にすることが可能です。あわせて、サイトの使いやすさを改善するため、Microsoft Corporation が提供する「Microsoft Clarity」を利用しています。Clarity は Cookie 等を用いて、ページ内のクリック・スクロール・画面の遷移などの操作をヒートマップおよびセッション再生の形で記録します。入力欄に入力された内容はマスクされ、氏名やメールアドレスなど個人を特定する情報は記録されません。収集された情報は Microsoft 社のプライバシーステートメントに基づいて管理されます。" },
      { h: "9. ブラウザの保存領域 (Web Storage) の利用", b: "当社サイトでは、ご案内するページを選ぶために、お使いのブラウザの保存領域 (Web Storage) に次の情報を保存します。(1) 1回のご訪問の間だけ保持する情報 (sessionStorage): ご訪問ごとに無作為に生成する識別子、そのご訪問で閲覧した当社サイト内のページとおおよその閲覧の深さ、表示したご案内とその操作の記録。これらはブラウザのタブを閉じると消去されます。(2) 再訪であることを示す目印 (localStorage): 以前に当社サイトを訪れたことがあるかどうかを示す値のみで、識別子は保存しません。いずれの情報からも、当社が特定の個人を識別することはできません。ブラウザの設定でサイトデータの保存を無効にした場合、この機能は動作せず、標準の内容が表示されます。" },
      { h: "10. 閲覧行動の要約を用いたページ表示の最適化", b: "当社サイトでは、閲覧行動の要約をもとに、記事やサービスページの中でご案内するページやボタンの文言を選んで表示することがあります。要約に含まれるのは、閲覧したページの題名と種類、どの程度読み進めたか、流入元の種類 (検索・SNS など)、初回のご訪問か再訪か、端末の種類 (スマートフォン・PC) です。表示される文章はすべて当社があらかじめ用意し確認したもので、AI がその場で文章を作成することはありません。この要約の分類には、米国の事業者が提供する AI の API を利用しており、要約は同事業者のサーバーに送信されます。送信するのは上記の要約のみで、氏名、メールアドレス、IP アドレス、お問い合わせフォームの入力内容など、個人を特定できる情報は送信しません。分類の結果と、ご案内の表示・クリックの記録は、個人を特定しない形で保存し、サイトの改善と統計分析に利用します。記録は 13ヶ月を過ぎた時点で削除し、以後は月ごとの集計値のみを保持します。本機能は、採用選考その他の個人に対する審査や評価には利用しません。" },
      { h: "11. 営業のご案内メールと閲覧の記録", b: "当社は、ホームページで公表されている事業者の連絡先宛に、当社サービスのご案内をお送りすることがあります。ご案内の中のリンクには送信ごとの識別子を付けており、リンクが開かれたことと、当社サイトで閲覧されたページを記録します。記録は、送信先の事業者様への追加のご案内（1回まで）と、ご案内の改善に利用します。ご案内が不要な場合は、メール内の配信停止のURLからいつでも停止でき、停止後はお送りしません。" },
      // 12 は Google広告の計測 (広告用LP /lp/renewal・/lp/system と /thanks) に伴う 2026-11-29 追加。電気通信事業法の外部送信規律への対応。
      { h: "12. 外部の事業者への情報の送信", b: "当社サイトでは、次の事業者のサービスを利用しており、これに伴ってお使いのブラウザから各事業者へ情報が送信されます。(1) Google LLC「Google 広告」: 送信される情報は、閲覧したページのURL、広告のクリックを識別する番号、Cookie 等の識別子、端末・ブラウザの情報です。広告経由でお問い合わせいただいた場合は、入力されたメールアドレスと電話番号を、送信前にブラウザで読み取れない形 (ハッシュ値) に変換して送ります。利用目的は、広告の効果測定と配信の改善です。(2) Google LLC「Google アナリティクス 4」: 送信される情報は、閲覧したページ、滞在時間、流入元、端末・ブラウザの情報、Cookie 等の識別子です。利用目的は、サイトの利用状況の把握と改善です。(3) Microsoft Corporation「Microsoft Clarity」: 送信される情報は、ページ内のクリック・スクロール・画面の遷移などの操作、端末・ブラウザの情報、Cookie 等の識別子です (入力欄の内容は送信されません)。利用目的は、サイトの使いやすさの改善です。各事業者での情報の取り扱いは、それぞれのプライバシーポリシーをご確認ください。Google 広告のパーソナライズは Google の「広告設定」から、Google アナリティクスは「Google アナリティクス オプトアウト アドオン」から無効にできます。" },
      { h: "13. お問い合わせ", b: "個人情報の取り扱いに関するお問い合わせは、当サイトのお問い合わせフォーム、または郵送（〒604-0012 京都府京都市中京区竪大恩寺町751 シュデン二条201 NORTIQLAB株式会社 個人情報保護管理者宛）にてお願いいたします。" },
    ],
  },
  terms: {
    title: "利用規約",
    subtitle: "Terms of Service",
    updated: "2026年4月1日（2026年11月2日 改定）",
    sections: [
      { h: "第1条 (適用)", b: "本利用規約 (以下「本規約」) は、NORTIQLAB株式会社 (以下「当社」) が提供するすべてのサービス (以下「本サービス」) の利用条件を定めるものです。利用者は本サービスを利用することにより、本規約に同意したものとみなされます。" },
      { h: "第2条 (定義)", b: "「利用者」とは本サービスを利用する個人または法人を指します。「コンテンツ」とは、当社が本サービスを通じて提供する文章・画像・動画・音声・データ・プログラム等の総称を指します。" },
      { h: "第3条 (利用契約の成立)", b: "本サービスの利用契約は、利用者が当社所定の方法で申込を行い、当社がこれを承諾した時点で成立します。" },
      { h: "第4条 (利用者の義務)", b: "利用者は、本サービスの利用にあたり、関係法令および本規約を遵守するものとし、第三者の権利を侵害してはなりません。" },
      { h: "第5条 (禁止事項)", b: "法令違反行為 / 当社または第三者の権利侵害 / 本サービスの運営妨害 / 虚偽情報の登録 / リバースエンジニアリングを禁止します。" },
      { h: "第6条 (知的財産権)", b: "本サービスに関する知的財産権は、当社または正当な権利を有する第三者に帰属します。利用者は、これらを当社の事前の書面による承諾なく利用してはなりません。" },
      { h: "第7条 (免責事項)", b: "当社は、本サービスの完全性・正確性・有用性等について、明示・黙示を問わず一切保証しません。利用者は自己の責任において本サービスを利用するものとします。" },
      { h: "第8条 (規約の変更)", b: "当社は、利用者への事前通知なく、本規約を変更することができます。変更後の規約は、当社サイトに掲載した時点で効力を生じます。" },
      { h: "第9条 (準拠法・管轄裁判所)", b: "本規約の解釈にあたっては、日本法を準拠法とします。本サービスに関して紛争が生じた場合、東京地方裁判所を第一審の専属的合意管轄裁判所とします。" },
    ],
  },
  'privacy-handling': {
    title: "個人情報の取扱い",
    subtitle: "Handling of Personal Information",
    updated: "2026年10月28日（2026年11月2日 改定）",
    sections: [
      { h: "1. 個人情報の利用目的", b: "お問い合わせフォーム等を通じて取得する個人情報は、以下の目的でのみ利用いたします。お問い合わせへの回答 / 資料の送付 / 当社サービスのご案内 / 採用選考 / 蓄電池の見積もり診断でご希望いただいた場合の施工店のご紹介と診断結果の送付。" },
      { h: "2. 第三者への提供", b: "ご本人の同意がある場合、または法令に基づく場合を除き、個人情報を第三者に提供することはありません。蓄電池の見積もり診断で施工店からの連絡をご希望いただいた場合は、同意のうえで、お名前・連絡先・診断の回答を紹介先の施工店1社に提供します。紹介先には、紹介の目的以外に利用しないことを求めています。" },
      { h: "3. 個人情報の委託", b: "業務遂行に必要な範囲で、個人情報の取り扱いを業務委託先に委託することがあります。その際は、適切な監督を行います。" },
      { h: "4. 安全管理措置", b: "個人情報の漏えい・滅失・毀損の防止その他の安全管理のため、適切な措置を講じます。" },
      { h: "5. 開示等の請求", b: "ご本人から個人情報の開示・訂正・削除等のご請求があった場合、合理的な範囲ですみやかに対応いたします。" },
      { h: "6. お問い合わせ窓口", b: "個人情報の取扱いに関するお問い合わせは、当サイトのお問い合わせフォーム、または郵送（〒604-0012 京都府京都市中京区竪大恩寺町751 シュデン二条201 NORTIQLAB株式会社 個人情報保護管理者宛）にてお願いいたします。" },
    ],
  },
};

function LegalPage({ pageId, onNavigate, onContact }) {
  const data = LEGAL_DATA[pageId] || LEGAL_DATA.privacy;
  return (
    <main className="page-fade">
      <Breadcrumb items={[{ label: "トップ", id: "top" }, { label: data.title }]} onNavigate={onNavigate}/>
      <PageHero
        eyebrow={`LEGAL / ${data.subtitle.toUpperCase()}`}
        title={data.title}
        lede={`制定日 / 改定日: ${data.updated}`}
        onContact={onContact}
        ctaLabel="お問い合わせ"
        subCta="サイトマップを見る"
        subCtaTo="sitemap"
        nav={onNavigate}
      />
      <section className="section-pad">
        <div className="container" style={{ maxWidth: 880 }}>
          <ol className="legal-list">
            {data.sections.map((s, i) => (
              <li key={i} className="fadein" data-delay={i * 50}>
                <h3>{s.h}</h3>
                <p>{s.b}</p>
              </li>
            ))}
          </ol>
          <div className="legal-meta">
            <p>制定: {data.updated}</p>
            <p>NORTIQLAB株式会社（ブランド表記: Nortiq Labs）</p>
          </div>
        </div>
      </section>
      <section className="section-pad-sm" style={{ background: 'var(--bg-2)' }}>
        <div className="container" style={{ maxWidth: 880, textAlign: 'center' }}>
          <h3 className="display-s" style={{ marginBottom: 24 }}>その他の法務文書</h3>
          <div className="row" style={{ justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
            {Object.entries(LEGAL_DATA).filter(([k]) => k !== pageId).map(([k, v]) => (
              <Button key={k} variant="ghost" to={k} nav={onNavigate}>{v.title}<Icon name="arrow-right" size={14}/></Button>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

// ============================================================
// NEWS (お知らせ)
// ============================================================
// X の投稿・記事は /api/x-news から自動で入る (X に出すと、最大1時間ほどで「X」として並ぶ)。
// 下の手書きの行に xId を付けておくと、自動で取れた同じ投稿と二重にならない。
function NewsPage({ onNavigate, onContact }) {
  const [xItems, setXItems] = React.useState([]);
  React.useEffect(() => {
    let alive = true;
    fetch('/api/x-news')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (alive && d && Array.isArray(d.items)) setXItems(d.items); })
      .catch(() => { /* 取れないときは手書きのお知らせだけを出す */ });
    return () => { alive = false; };
  }, []);
  const written = [
    { date: "2026.11.04", cat: "X",            title: "制作会社と連絡が取れない会社へ｜PHP騒動のあと、自社サイトで30分で確かめること", xId: "2117837727689539807", url: "https://x.com/RenDaichi147380/status/2117837727689539807" },
    { date: "2026.05.18", cat: "リリース",     title: "WP AIチャットボット v2.4 をリリース。多言語生成・SEO構造化データ強化など。" },
    { date: "2026.04.12", cat: "リリース",     title: "VetoNet β を、特定のお客様向けに先行公開しました。" },
    { date: "2026.03.28", cat: "リリース",     title: "WP AIチャットボット、Anthropic Claude API 対応。" },
  ];
  const fetchedIds = new Set(xItems.map((x) => x.id));
  const news = xItems
    .map((x) => ({ date: x.date, cat: 'X', title: x.title, url: x.url }))
    .concat(written.filter((n) => !n.xId || !fetchedIds.has(n.xId)))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const cats = ["すべて", "リリース", "プレス", "X"];
  const [tab, setTab] = React.useState(0);
  const filtered = tab === 0 ? news : news.filter(n => n.cat === cats[tab]);
  return (
    <main className="page-fade">
      <Breadcrumb items={[{ label: "トップ", id: "top" }, { label: "お知らせ" }]} onNavigate={onNavigate}/>
      <PageHero
        eyebrow="NEWS / お知らせ"
        title={<>Nortiq Labs<br/>からのお知らせ。</>}
        lede="プロダクトリリース・プレスリリース・X（旧Twitter）での発信など、Nortiq Labs からの最新情報をお届けします。"
        badges={["リリース情報", "プレス", "不定期更新"]}
        onContact={onContact}
      />
      <section className="section-pad">
        <div className="container">
          <div style={{ marginBottom: 20 }}><XLink place="news">X（旧Twitter）でも配信しています</XLink></div>
          <div className="row" style={{ marginBottom: 24, gap: 8, flexWrap: 'wrap' }}>
            {cats.map((c, i) => (
              <button key={c} className="kw-pill" onClick={() => setTab(i)} style={i === tab ? { background: 'var(--accent)', color: '#fff', borderColor: 'var(--accent)' } : {}}>{c}</button>
            ))}
          </div>
          <div className="content-list">
            {filtered.length === 0 && (
              <div className="content-row content-row-static"><span className="content-title">現在、お知らせはありません。</span></div>
            )}
            {filtered.map((n, i) => n.url ? (
              <a key={n.url} className="content-row content-row-x" href={n.url} target="_blank" rel="noopener"
                 onClick={() => nqFunnel('x_click', { location: 'news_item' })}>
                <span className="content-date">{n.date}</span>
                <span className="content-tag-pill">{n.cat}</span>
                <span className="content-title">{n.title}</span>
                <span className="content-x-more">Xで読む</span>
              </a>
            ) : (
              // 詳細ページが無いのでリンクにしない。以前は href の無い <a> に矢印と hover が付いていて、押せそうで押せなかった
              <div key={i} className="content-row content-row-static">
                <span className="content-date">{n.date}</span>
                <span className="content-tag-pill">{n.cat}</span>
                <span className="content-title">{n.title}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
      <RedCTAStrip onContact={onContact} onNavigate={onNavigate} title={<>Nortiq Labs に、まずはお気軽にお問い合わせください。</>}/>
    </main>
  );
}

// ============================================================
// RECRUIT (採用情報)
// ============================================================
function RecruitPage({ onNavigate, onContact }) {
  return (
    <main className="page-fade">
      <Breadcrumb items={[{ label: "トップ", id: "top" }, { label: "採用情報" }]} onNavigate={onNavigate}/>
      <PageHero
        eyebrow="RECRUIT / 採用情報"
        title="採用情報"
        lede="現在、採用の募集は行っていません。"
        onContact={onContact}
        ctaLabel="お問い合わせ"
        subCta="会社概要"
        subCtaTo="company"
        nav={onNavigate}
      />
      <section className="section-pad">
        <div className="container" style={{ maxWidth: 880, textAlign: 'center' }}>
          <p className="body">募集を始めるときは、このページでお知らせします。協業のご相談は、お問い合わせフォームから承ります。</p>
        </div>
      </section>
      <RedCTAStrip onContact={onContact} onNavigate={onNavigate}/>
    </main>
  );
}

// ============================================================
// INDUSTRY SOLUTIONS (業種別パッケージ)
// ============================================================
// パッケージの費用は content-data.jsx の NORTIQ_PRICING.solutions が唯一の出典 (キーは下の
// SOLUTION_DATA と同じ)。以前はここに手書きの文字列があり、数字と単位の間のスペースや「+」の
// 全角・半角が data/*.json や meta と食い違っていた。書式は priceInitPlusMonthly が決める
// (初期費用のレンジ＋月額のレンジ)。app.jsx の業種ソリューションの meta も同じデータから作る。
// extra-pages.jsx は content-data.jsx より後に読み込まれるので、モジュール直下で参照できる。
const solutionPrice = (key) => priceInitPlusMonthly(NORTIQ_PRICING.solutions[key]);
const SOLUTION_DATA = {
  clinic: {
    label: "クリニック・医療",
    title: <>クリニック・医療<br/>DXパッケージ。</>,
    lede: "Web集客 / オンライン予約 / AIチャットボット / 患者管理データ分析を、医療業界の規制を踏まえて一気通貫で導入します。薬機法・医療広告ガイドライン準拠の運用設計が強みです。",
    badges: ["医療広告ガイドライン対応", "薬機法チェック", "予約システム連動", "オンライン診療対応"],
    pains: [
      "ホームページが古く、若年層が来てくれない",
      "電話予約だけで、若手スタッフの負担が大きい",
      "院長ブログが書けず、SEOで競合に負ける",
      "問い合わせの一次受付に人手をかけられない",
    ],
    solutions: [
      { t: "Web制作", d: "予約導線を組み込んだクリニックLP。Core Web Vitals Good 標準担保。" },
      { t: "オンライン予約連動", d: "Reserva / EPARK 等の予約システムをHPに自然に組み込み。" },
      { t: "AIチャットボット", d: "院長監修のもと、患者向け FAQ ボットを24時間稼働。" },
      { t: "ブログAI投稿", d: "薬機法フィルター付きの AI 投稿ツールで月4本の SEO 記事を自動生成。" },
    ],
    cases: [
      { tag: "内科", t: "あおぞら内科クリニックの予約サイト構築", stat: "予約 +83%", img: "assets/work-aozora-naika.png" },
      { tag: "皮膚科", t: "皮膚科ブランドサイト × 集客連動 (AIRA CLINIC GINZA)", stat: "PV 2.7×", img: "assets/hero-05.png" },
      { tag: "歯科", t: "歯科医院の総合 LP 構築 (白藍 HAKURAN DENTAL)", stat: "予約 +110%", img: "assets/hero-04.png" },
      { tag: "グループ", t: "クリニックグループのコーポレート (Tokyo Clinic Group)", stat: "応募 1.9×", img: "assets/work-tokyoclinic.png", demo: "/showcase/tokyoclinic" },
    ],
    price: solutionPrice('clinic'),
  },
  realty: {
    label: "不動産",
    title: <>不動産業の<br/>集客 × 管理パッケージ。</>,
    lede: "売買・賃貸・売却査定・投資物件を、それぞれの導線で最適化したWebサイトと、物件管理データを連動した集客・追客の仕組みを構築します。",
    badges: ["売買 / 賃貸 / 売却 / 投資 対応", "物件データ連携", "ポータルサイト連動", "宅建業法対応"],
    pains: [
      "ポータル経由でしか反響が来ない",
      "物件情報の更新が大変で、サイトが古い",
      "売却査定の問い合わせが少ない",
      "オーナー向け / 借主向けの導線が混ざっている",
    ],
    solutions: [
      { t: "Web制作", d: "売買・賃貸・売却ごとに最適化された LP。動的物件表示にも対応。" },
      { t: "物件管理連携", d: "既存の物件管理システム (ATBB / レインズ等) と自動連携。" },
      { t: "売却査定LP", d: "AI価格査定を組み込んだ査定LP、リスティング広告と連動。" },
      { t: "オーナー向け管理ポータル", d: "賃貸オーナー向けの管理状況可視化ポータルを別立てで構築。" },
    ],
    cases: [
      { tag: "売買", t: "都心売買仲介の集客サイト (TOKYO HOMES AGENT)", stat: "反響 2.4×", img: "assets/work-tokyohomes.png", demo: "/showcase/tokyohomes" },
      { tag: "売却", t: "売却査定LPの刷新 (うちいくら？)", stat: "査定依頼 +180%", img: "assets/work-uchiikura.png", demo: "/showcase/uchiikura" },
      { tag: "賃貸", t: "賃貸オーナー向け管理ポータル (オーナーズデスク)", stat: "工数 -45%", img: "assets/work-ownersdesk.png", demo: "/showcase/ownersdesk" },
      { tag: "投資", t: "投資物件専門サイト × 物件管理 (ESTIA PARTNERS)", stat: "反響 2.7×", img: "assets/work-estia.png", demo: "/showcase/estia" },
    ],
    price: solutionPrice('realty'),
  },
  build: {
    label: "建築・工務店",
    title: <>建築・工務店の<br/>ブランド × 案件管理パッケージ。</>,
    lede: "ブランドサイト構築 + 案件管理 + 施工事例の蓄積 + 顧客リテンションを一体化したパッケージ。注文住宅・リフォーム・工務店の業務全体を見据えた DX 設計です。",
    badges: ["施工事例DB", "案件管理連動", "図面ビューア", "OB顧客追客"],
    pains: [
      "施工事例が紙ベースで、Webに活かせていない",
      "見積もり依頼の管理が Excel で限界",
      "OB 顧客からの紹介・追加工事の機会を逃している",
      "ブログ更新が止まり、SEO で工務店比較サイトに負ける",
    ],
    solutions: [
      { t: "Web制作", d: "施工事例DBを軸にしたブランドサイト。地域 SEO 対応。" },
      { t: "案件管理連動", d: "見積もり依頼 → 営業 → 施工 → アフターを1画面で管理。" },
      { t: "OB顧客追客", d: "メルマガ + LINE で OB 顧客とつながり続ける仕組み。" },
      { t: "AI記事投稿", d: "建築用語ベースの SEO 記事を AI 投稿ツールで自動生成。" },
    ],
    cases: [
      { tag: "注文住宅", t: "注文住宅メーカーの集客サイト (木香の家)", stat: "資料請求 2.6×", img: "assets/work-mokka.png", demo: "/showcase/mokka" },
      { tag: "リフォーム", t: "大規模修繕・建物リニューアル (Renew Reuse Loop)", stat: "問合せ 2.6×", img: "assets/work-renewal.png" },
      { tag: "設計事務所", t: "設計事務所のポートフォリオ刷新 (ARAI ARCHITECTS)", stat: "問合せ 1.8×", img: "assets/work-araiarch.png", demo: "/showcase/araiarch" },
      { tag: "外構", t: "外構工事会社のローカルSEOサイト (グリーンゲート京都)", stat: "MEO 1位", img: "assets/work-greengate.png", demo: "/showcase/greengate" },
    ],
    price: solutionPrice('build'),
  },
  hr: {
    label: "人材",
    title: <>人材業界の<br/>マッチング × 集客パッケージ。</>,
    lede: "求職者集客 / 求人企業集客 / マッチング体験を、業界特化型に最適化。新卒・中途・派遣・業界エージェント・外国人材まで、人材ビジネスのバーティカルに対応します。",
    badges: ["新卒 / 中途 / 派遣 / エージェント", "ATS連携", "応募率 +52%(平均)", "バイリンガル対応"],
    pains: [
      "求人広告コストが上昇、自社流入を増やしたい",
      "応募者の質より量の状態を脱したい",
      "登録から面談までの離脱率が高い",
      "業界特化型へのリブランドを検討中",
    ],
    solutions: [
      { t: "求職者向け LP", d: "ターゲットペルソナごとに3〜5本の LP をリスティング連動で運用。" },
      { t: "求人企業向け サービスサイト", d: "BtoB 商談化を意識した、信頼性と差別化を打ち出すサイト。" },
      { t: "ATS連携", d: "HERP / Greenhouse / Workday 等の ATS と自動連携。" },
      { t: "AI記事投稿", d: "キャリア論・業界動向・転職ノウハウを AI 投稿ツールで継続発信。" },
    ],
    cases: [
      { tag: "中途", t: "IT企業の中途採用LP (NEXTCODE · JOIN US)", stat: "応募単価 -38%", img: "assets/work-nextcode.png", demo: "/showcase/nextcode" },
      { tag: "新卒", t: "新卒採用ブランドサイト構築 (AXIA · NEW GRADUATES)", stat: "エントリー 2.1×", img: "assets/hero-07.png" },
      { tag: "外国人材", t: "外国人材紹介の英日バイリンガル (BRIDGE WORKS JAPAN)", stat: "海外PV 4×", img: "assets/work-bridgeworks.png", demo: "/showcase/bridgeworks" },
      { tag: "エージェント", t: "業界特化型エージェント刷新 (メディキャリア)", stat: "成約 +44%", img: "assets/work-medicareer.png", demo: "/showcase/medicareer" },
    ],
    price: solutionPrice('hr'),
  },
  retail: {
    label: "小売 / EC",
    title: <>小売・EC の<br/>OMOパッケージ。</>,
    lede: "実店舗とオンラインを連動させる OMO 戦略。EC サイト構築・送客 LP・店舗在庫連動・購買データ分析を一体化したパッケージです。",
    badges: ["EC連動LP", "実店舗送客", "Shopify / 独自 EC", "BI ダッシュボード"],
    pains: [
      "EC と実店舗の顧客データが分断されている",
      "EC の CVR が業界平均より低い",
      "リピート率が下がっている",
      "在庫データを EC に反映する手作業が限界",
    ],
    solutions: [
      { t: "EC構築 (Shopify / 独自)", d: "Shopify Plus を中心に、必要に応じて独自 EC をフルカスタム実装。" },
      { t: "実店舗 × EC連動", d: "店舗在庫を EC に自動反映、店舗受取・店舗試着予約も組み込み。" },
      { t: "顧客データ統合", d: "POS + EC + メルマガを統合した顧客 DB、LTV分析を可能に。" },
      { t: "AI 商品レコメンド", d: "購買履歴ベースのレコメンドエンジンをサイトに実装。" },
    ],
    cases: [
      { tag: "越境EC", t: "京都の骨董店 (TAKETORA) バイリンガルEC", stat: "海外PV 5.2×", img: "assets/work-taketora.png" },
      { tag: "サブスク", t: "サブスク EC のリピート率改善 (Quiet Objects)", stat: "解約率 -32%", img: "assets/work-quietobjects.png", demo: "/showcase/quietobjects" },
      { tag: "AI在庫", t: "中古フィギュア店の AI 在庫登録システム (TAKETORA)", stat: "AI同定 3層", img: "assets/work-taketora-ai.png" },
      { tag: "ブランド", t: "ゴルフリゾート (COCOPA) のブランドサイト", stat: "予約 1.9×", img: "assets/work-cocopa.png" },
    ],
    price: solutionPrice('retail'),
  },
};

function SolutionPage({ pageId, onNavigate, onContact }) {
  const key = pageId.replace('solution-', '');
  const m = SOLUTION_DATA[key];
  if (!m) return <main className="page-fade"><div className="container section-pad">業種が見つかりません</div></main>;
  return (
    <main className="page-fade">
      <Breadcrumb items={[{ label: "トップ", id: "top" }, { label: "業種別ソリューション" }, { label: m.label }]} onNavigate={onNavigate}/>
      <PageHero
        eyebrow={`SOLUTION / ${m.label.toUpperCase()}`}
        title={m.title}
        lede={m.lede}
        badges={m.badges}
        onContact={onContact}
      />

      <section className="section-pad">
        <div className="container">
          <div className="section-head">
            <h2 className="section-title fadein">こんな課題、ありませんか</h2>
            <p className="section-sub fadein">PROBLEMS</p>
          </div>
          <div className="pain-grid">
            {m.pains.map((p, i) => (
              <div key={i} className="pain-item fadein" data-delay={i * 80}>
                <div className="pain-mark">PAIN — {String(i + 1).padStart(2, '0')}</div>
                <h3 style={{ fontSize: 17, fontWeight: 700, margin: 0, marginTop: 4, lineHeight: 1.6 }}>{p}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad" style={{ background: 'var(--bg-2)' }}>
        <div className="container">
          <div className="section-head">
            <h2 className="section-title fadein">パッケージ内容</h2>
            <p className="section-sub fadein">PACKAGE</p>
            <p className="lede fadein" style={{ margin: '20px auto 0' }}>
              下記すべて、または必要なものだけを選んで導入できます。<br/>
              <span className="highlight">{m.price}{priceTax()}</span>
            </p>
          </div>
          <div className="grid-2" style={{ gap: 16 }}>
            {m.solutions.map((s, i) => (
              <div key={i} className="card fadein" data-delay={i * 100}>
                <div className="row" style={{ marginBottom: 16 }}>
                  <span className="step-num">/ {String(i + 1).padStart(2, '0')}</span>
                  <span className="text-accent"><Icon name="check" size={18} stroke={2}/></span>
                </div>
                <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 12 }}>{s.t}</h3>
                <p className="body" style={{ fontSize: 14, margin: 0 }}>{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          <div className="section-head">
            <h2 className="section-title fadein">{m.label}の制作実績</h2>
            <p className="section-sub fadein">CASES</p>
          </div>
          <div className="grid-cases">
            {m.cases.map((c, i) => (
              <a key={i} className={`card fadein${c.demo ? ' card-link' : ''}`} data-delay={i * 100} style={{ padding: 0, overflow: 'hidden', cursor: c.demo ? 'pointer' : 'default' }}
                 onClick={c.demo ? (e) => { e.preventDefault(); openShowcase(c.demo, c.t); } : undefined}>
                <WorkShot work={{ img: c.img, title: c.t, tag: c.tag }}/>
                <div style={{ padding: '18px 22px 20px' }}>
                  <div className="row" style={{ justifyContent: 'space-between', marginBottom: 12 }}>
                    <span className="tag">{c.tag}</span>
                    <span className="stat-pill">{c.stat}</span>
                  </div>
                  <h3 style={{ fontSize: 15, fontWeight: 700, margin: 0, lineHeight: 1.6 }}>{c.t}</h3>
                  {c.demo && <span className="work-cta">サイトをこの場で見る<Icon name="arrow-right" size={12}/></span>}
                </div>
              </a>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: 32 }}>
            <Button variant="ghost" to={'works-' + key} nav={onNavigate}>{m.label}の実績をすべて見る<Icon name="arrow-right" size={14}/></Button>
          </div>
        </div>
      </section>

      <SolutionExtra pageId={pageId} onNavigate={onNavigate}/>

      <section className="section-pad-sm" style={{ background: 'var(--bg-2)' }}>
        <div className="container">
          <h3 className="display-s" style={{ textAlign: 'center', marginBottom: 24 }}>他の業種ソリューション</h3>
          <div className="row" style={{ justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
            {Object.entries(SOLUTION_DATA).filter(([k]) => k !== key).map(([k, v]) => (
              <Button key={k} variant="ghost" size="sm" to={'solution-' + k} nav={onNavigate}>{v.label}<Icon name="arrow-right" size={13}/></Button>
            ))}
          </div>
        </div>
      </section>

      <RedCTAStrip onContact={onContact} onNavigate={onNavigate}/>
    </main>
  );
}

// ============================================================
// WORK DETAIL — individual case study page
// ============================================================
function WorkDetailPage({ onNavigate, onContact }) {
  return (
    <main className="page-fade">
      <Breadcrumb items={[
        { label: "トップ", id: "top" },
        { label: "制作実績", id: "works" },
        { label: "クリニック", id: "works-clinic" },
        { label: "地域密着型クリニックのリニューアル" },
      ]} onNavigate={onNavigate}/>

      <section style={{ paddingTop: 'clamp(48px, 7vw, 90px)', paddingBottom: 'clamp(40px, 6vw, 72px)' }}>
        <div className="container">
          <div className="row" style={{ marginBottom: 16, gap: 8 }}>
            <span className="tag tag-on-accent">クリニック</span>
            <span className="tag">Web制作</span>
            <span className="tag">AIチャットボット</span>
            <span className="tag">SEO</span>
            <span className="small num text-accent" style={{ fontWeight: 700, marginLeft: 'auto' }}>問い合わせ 2.4×</span>
          </div>
          <h1 className="display-xl fadein" style={{ marginBottom: 24 }}>地域密着型クリニックの<br/>集客リニューアル</h1>
          <p className="lede fadein" style={{ marginBottom: 32, maxWidth: 800 }}>
            東京・武蔵野市の内科クリニック。10年以上前に作られたサイトをリニューアルし、Web集客 → オンライン予約 → ブログ運用までを一気通貫で構築。半年で問い合わせを 2.4 倍にしました。
          </p>
          <Placeholder label="Hero shot" caption="case-clinic-hero.png" aspect="16/9"/>
        </div>
      </section>

      <section className="section-pad" style={{ background: 'var(--bg-2)' }}>
        <div className="container">
          <div className="grid-4" style={{ gap: 1, background: 'var(--border)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
            {[
              { l: "業種",       v: "クリニック・医療" },
              { l: "規模",       v: "少数精鋭チーム + 業務委託" },
              { l: "制作期間",   v: "10 週間" },
              { l: "公開後の運用", v: "継続中" },
              { l: "予算",       v: "中規模 (Standard プラン)" },
              { l: "技術選定",   v: "WordPress + 予約システム連携" },
              { l: "公開時期",   v: "2025年" },
              { l: "対応領域",   v: "Web / AIチャットボット / SEO" },
            ].map((s, i) => (
              <div key={i} style={{ background: '#fff', padding: '20px 24px' }}>
                <div className="small text-3" style={{ marginBottom: 4 }}>{s.l}</div>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{s.v}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 64, alignItems: 'flex-start' }}>
            <div>
              <div className="eyebrow eyebrow-accent" style={{ marginBottom: 16 }}>CHALLENGE</div>
              <h2 className="section-title" style={{ paddingBottom: 0 }}>抱えていた課題</h2>
            </div>
            <div className="stack-m">
              <p className="body">
                10年以上前に制作したサイトのまま運用が止まっており、スマホ対応もできていない状態でした。Google 検索からの流入はほぼゼロ、新規患者の獲得チャネルが口コミだけに偏っていました。
              </p>
              <ul style={{ paddingLeft: 16, lineHeight: 2.1 }}>
                <li>スマホで予約までたどり着けないレイアウト</li>
                <li>ブログを更新する余裕がスタッフになく、SEO 順位が後退</li>
                <li>問い合わせのうち、診療時間外の電話が多く、機会損失が発生</li>
                <li>院長としては「Web のプロが横にいる感覚」を求めていた</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad" style={{ background: 'var(--bg-2)' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 64, alignItems: 'flex-start' }}>
            <div>
              <div className="eyebrow eyebrow-accent" style={{ marginBottom: 16 }}>APPROACH</div>
              <h2 className="section-title" style={{ paddingBottom: 0 }}>Nortiq のアプローチ</h2>
            </div>
            <div className="stack-m">
              <p className="body">
                「公開して終わり」にしない設計で、3 フェーズに分けて段階的に導入しました。
              </p>
              <ol style={{ paddingLeft: 0, listStyle: 'none', margin: 0 }}>
                {[
                  { t: "Phase 1: Web リニューアル", d: "予約導線を意識したクリニック LP を WordPress + Reserva 連携で構築。スマホ最適化と Core Web Vitals Good を担保。" },
                  { t: "Phase 2: AIチャットボット導入", d: "公開3ヶ月後にブログボット（AI投稿アシスタント）を導入。月4本の SEO 記事を院長監修で自動生成。" },
                  { t: "Phase 3: 運用最適化", d: "月次レビューで離脱地点を分析、フォーム設計の改善を繰り返しました。" },
                ].map((p, i) => (
                  <li key={i} style={{ padding: '20px 0', borderBottom: '1px dashed var(--border)' }}>
                    <div className="step-num" style={{ marginBottom: 8 }}>PHASE / 0{i + 1}</div>
                    <h3 style={{ fontSize: 17, fontWeight: 700, margin: 0, marginBottom: 8 }}>{p.t}</h3>
                    <p className="body" style={{ fontSize: 14, margin: 0 }}>{p.d}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          <div className="section-head">
            <h2 className="section-title fadein">数値で見る成果</h2>
            <p className="section-sub fadein">RESULTS · 半年後</p>
          </div>
          <StatGrid stats={[
            { num: "2.4", unit: "×",  label: "問い合わせ数",        sub: "月15件 → 月36件" },
            { num: "+180", unit: "%", label: "オンライン予約",       sub: "月28件 → 月78件" },
            { num: "1.8", unit: "×",  label: "SEO オーガニック流入", sub: "6ヶ月後の月間比較" },
            { num: "-72", unit: "%",  label: "ブログ更新の工数",     sub: "週3h → 週50分" },
          ]}/>
        </div>
      </section>

      <section className="section-pad" style={{ background: 'var(--bg-2)' }}>
        <div className="container">
          <div style={{ maxWidth: 780, margin: '0 auto' }}>
            <div className="card" style={{ padding: 48 }}>
              <div className="eyebrow eyebrow-accent" style={{ marginBottom: 16 }}>VOICE / クライアント様の声</div>
              <blockquote style={{ margin: 0, fontSize: 19, lineHeight: 1.9, color: 'var(--text)', marginBottom: 16 }}>
                <span style={{ color: 'var(--accent)', fontWeight: 900, fontSize: 28, marginRight: 4 }}>“</span>
                Web制作からの付き合いで、半年後にAIチャットボットも導入。ブログ更新の負担がなくなり、SEO流入が1.8倍になりました。「Webのプロが横にいる」感覚を、初めて持てた気がします。
                <span style={{ color: 'var(--accent)', fontWeight: 900, fontSize: 28, marginLeft: 4 }}>”</span>
              </blockquote>
              <div className="row" style={{ gap: 16 }}>
                <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'var(--bg-2)', border: '1px solid var(--border)', display: 'grid', placeItems: 'center', color: 'var(--text-3)', fontSize: 12, fontFamily: 'var(--font-mono)' }}>A.K.</div>
                <div>
                  <strong style={{ fontSize: 14 }}>A.K. 様</strong>
                  <div className="small">代表取締役・院長 / クリニック (東京)</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          <div className="section-head">
            <h2 className="section-title fadein">関連する制作実績</h2>
            <p className="section-sub fadein">RELATED CASES</p>
          </div>
          <div className="grid-3">
            {[
              { tag: "クリニック", t: "内科クリニックの予約サイト構築", stat: "予約 +83%" },
              { tag: "クリニック", t: "皮膚科ブランドサイト × 集客連動", stat: "PV 2.7×" },
              { tag: "クリニック", t: "歯科医院の総合 LP 構築", stat: "予約 +110%" },
            ].map((c, i) => (
              <a key={i} className="card card-link fadein" data-delay={i * 100} style={{ padding: 0, overflow: 'hidden' }}>
                <Placeholder label={c.tag} caption="related case" aspect="16/10"/>
                <div style={{ padding: '20px 22px 22px' }}>
                  <div className="row" style={{ justifyContent: 'space-between', marginBottom: 12 }}>
                    <span className="tag">{c.tag}</span>
                    <span className="small text-mono text-accent" style={{ fontWeight: 700 }}>{c.stat}</span>
                  </div>
                  <h3 style={{ fontSize: 15, fontWeight: 700, margin: 0, lineHeight: 1.55 }}>{c.t}</h3>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>


      <RedCTAStrip onContact={onContact} onNavigate={onNavigate} title={<>同業種で、似た課題を解決しませんか。</>}/>
    </main>
  );
}

// ============================================================
// ARTICLE DETAIL — individual blog post page (markdown-rendered)
// ============================================================
function ArticleDetailPage({ onNavigate, onContact, slug }) {
  const store = (typeof window !== 'undefined' && window.NORTIQ_ARTICLES) || {};
  const article = store[slug] || Object.values(store)[0];
  const html = useArticleHtml(article ? article.slug : slug);
  const bodyRef = React.useRef(null);

  React.useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [slug]);

  // 次ページ提案 (nq): 本文が DOM に入ってから、本文コンテナをストアへ渡す。
  // T1 (本文の25%通過) と読了率は、この要素の高さを基準に測る。本文は遅れて届くことがある
  // (コラム一覧からの SPA 遷移) ので、html が入った時点で呼び直す。
  React.useEffect(() => {
    if (html && article && bodyRef.current && window.NQ) window.NQ.articleReady(article.slug, bodyRef.current);
  }, [html, slug]);

  // 本文に build.js が入れた案内 (.article-topic-cta) の表示・クリックを、他のバナーと同じイベントで送る。
  React.useEffect(() => {
    const el = html && bodyRef.current ? bodyRef.current.querySelector('[data-banner]') : null;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const id = el.getAttribute('data-banner');
    const onClick = (e) => { if (e.target.closest('a')) trackBannerClick(id); };
    const io = new IntersectionObserver((entries) => {
      if (entries.some((x) => x.isIntersecting)) { nqTrack('banner_view', { banner_id: id, page_path: location.pathname }); io.disconnect(); }
    }, { threshold: 0.5 });
    io.observe(el);
    el.addEventListener('click', onClick);
    return () => { io.disconnect(); el.removeEventListener('click', onClick); };
  }, [html, slug]);

  // BlogPosting JSON-LD is emitted centrally by the route SEO layer (app.jsx →
  // routeLd/pageLd, id="route-ld"), which also references the Organization (#org)
  // and adds a BreadcrumbList. Kept in one place to avoid duplicate BlogPosting.

  if (!article) {
    return (
      <main className="page-fade">
        <Breadcrumb items={[{ label: "トップ", id: "top" }, { label: "コラム", id: "column" }]} onNavigate={onNavigate}/>
        <section className="section-pad"><div className="container"><p className="lede">記事が見つかりませんでした。</p></div></section>
      </main>
    );
  }

  const related = listedArticles().filter((a) => a.slug !== article.slug).slice(0, 3);

  // 次ページ提案 (nq) の slot-mid。差し込む位置は build.js が決め、本文HTMLに <!--nq-slot-mid--> を
  // 1つだけ入れてある。ここではその位置で本文を2つに分け、間にスロットを置く。
  // マーカーが無い記事 (2,000字未満・該当する見出しが無い・古いキャッシュの本文) は従来どおり1塊で描く。
  const NQ_MID = '<!--nq-slot-mid-->';
  const midAt = html ? html.indexOf(NQ_MID) : -1;
  const nqData = (typeof window !== 'undefined' && window.NORTIQ_NQ) || {};

  return (
    <main className="page-fade">
      <Breadcrumb items={[
        { label: "トップ", id: "top" },
        { label: "コラム", id: "column" },
        { label: article.title },
      ]} onNavigate={onNavigate}/>

      <article>
        <header style={{ paddingTop: 'clamp(48px, 7vw, 90px)', paddingBottom: 32 }}>
          <div className="container" style={{ maxWidth: 820 }}>
            <div className="row" style={{ gap: 12, marginBottom: 24, color: 'var(--text-3)', fontSize: 13, flexWrap: 'wrap' }}>
              {/* 2026-12: カテゴリと著者名をリンクにした。Clarity (過去30日) で、いちばん読まれている記事の「反応のないクリック」
                  12件のうち5件がこの行だった (タグに見えるのに押せない)。カテゴリはコラム一覧のそのカテゴリへ、著者名は会社概要へ。 */}
              <a className="tag article-cat-link" href={'/column?cat=' + encodeURIComponent(article.category)} style={{ color: 'var(--accent-text)', borderColor: 'var(--accent)' }}>{article.category}</a>
              <span className="num">{article.date}</span>
              {article.updated && article.updated !== article.date && (
                <>
                  <span>·</span>
                  <span className="num">{article.updated} 更新</span>
                </>
              )}
              <span>·</span>
              <span>{article.read} read</span>
              <span>·</span>
              <a className="article-author-link" {...navProps('company', onNavigate)}>Nortiq Labs</a>
            </div>
            <h1 className="display-l fadein" style={{ marginBottom: 8 }}>{article.title}</h1>
          </div>
        </header>

        {article.img && !/blog-default\.png$/.test(String(article.img)) ? (
          <div className="container" style={{ maxWidth: 880, marginBottom: 8 }}>
            <Picture src={article.img} alt={article.title} className="article-hero-img"/>
          </div>
        ) : (
          <div className="container" style={{ maxWidth: 880, marginBottom: 8 }}>
            <ArticleCover article={article} aspect="21/9"/>
          </div>
        )}

        <div className="container" style={{ maxWidth: 780, marginTop: 24, marginBottom: 64 }}>
          {!html ? (
            <div className="article-prose article-body"><p className="lede">本文を読み込んでいます…</p></div>
          ) : midAt < 0 ? (
            <div ref={bodyRef} className="article-prose article-body" dangerouslySetInnerHTML={{ __html: html }}/>
          ) : (
            // 前半・後半ともクラスは article-prose article-body のまま (build-prerender.js が最初の
            // .article-body の文字数を待つ。styles.css も「スロットの直後の .article-body」で h2 の上線を外す)。
            // 外側の div は余白も枠も持たないので、スロットが null のときは前後の margin が相殺され、
            // 分けない場合と同じ見た目になる。
            <div ref={bodyRef}>
              <div className="article-prose article-body" dangerouslySetInnerHTML={{ __html: html.slice(0, midAt) }}/>
              <NqSlotMount slot="slot-mid" defaultBlock={article.nq_block} onNavigate={onNavigate} onContact={onContact}/>
              <div className="article-prose article-body" dangerouslySetInnerHTML={{ __html: html.slice(midAt + NQ_MID.length) }}/>
            </div>
          )}
          {article.supervised && (
            <div style={{ marginTop: 32, padding: '16px 20px', background: 'var(--bg-2)', borderRadius: 10, fontSize: 13, color: 'var(--text-3)', lineHeight: 1.8 }}>
              <div>監修: NORTIQLAB株式会社 代表（AIエンジニア）</div>
              <div>本記事はAIを活用して制作しています</div>
            </div>
          )}
          {/* slot-end: 本文と監修表記 (本文の帰属情報) の後、既存の「関連記事」の前。本文が届いてから出す */}
          {html && <NqSlotMount slot="slot-end" defaultBlock={nqData.end_default} onNavigate={onNavigate} onContact={onContact}/>}
        </div>

        {related.length > 0 && (
          <section className="section-pad" style={{ background: 'var(--bg-2)' }}>
            <div className="container" style={{ maxWidth: 880 }}>
              <h2 className="display-s" style={{ marginBottom: 24 }}>関連記事</h2>
              <div className="grid-3">
                {related.map((a) => (
                  <a key={a.slug} className="article-card fadein" style={{ cursor: 'pointer' }} {...navProps('article-' + a.slug, onNavigate)}>
                    <ArticleCover article={a}/>
                    <div className="article-meta">
                      <span style={{ color: 'var(--accent)' }}>{a.category}</span>
                      <span className="article-meta-sep">·</span>
                      <span>{a.updated || a.date}{a.updated && a.updated !== a.date ? ' 更新' : ''}</span>
                    </div>
                    <h3 className="article-title">{a.title}</h3>
                  </a>
                ))}
              </div>
            </div>
          </section>
        )}
      </article>

      <RedCTAStrip onContact={onContact} onNavigate={onNavigate} title={<>こうした観点をベースに、<br/>貴社の DX を一緒に考えませんか。</>}/>
    </main>
  );
}

// ============================================================
// DIAGNOSTIC LANDING PAGE — NORTIQLAB サイト診断ツール
// (LP spec v1.0 / navy-blue theme, scoped .diag-page)
// URL 入力 → その場でスコア表示 (判定は api/diagnose.js と api/_lib/diagnose-core.js)。
// 全ての指摘と詳細レポートは、結果のすぐ下の 2 項目のフォームで受け付ける。
// ============================================================
function diagBarColor(score) {
  if (score >= 75) return '#1c7a4d';
  if (score >= 60) return 'var(--warn)';
  return 'var(--accent)';
}

// 点数の区分。色だけで伝えない (緑と赤の見分けがつきにくい人にも分かるよう、記号と言葉を必ず添える)。
function diagLevel(score) {
  if (score >= 90) return { key: 'good', mark: '◎', label: '良好' };
  if (score >= 75) return { key: 'ok', mark: '○', label: 'おおむね良好' };
  if (score >= 60) return { key: 'warn', mark: '△', label: '要注意' };
  return { key: 'bad', mark: '×', label: '要改善' };
}

const DIAG_ORDER = ['technicalSEO', 'onPageSEO', 'security', 'speed', 'aiVisibility', 'brokenLinks'];
// 診断で見る項目の最大数。api/_lib/diagnose-core.js の MAX_CHECKS と同じ (テストが実数と突き合わせている)。
const DIAG_MAX_CHECKS = 58;

// 届くメールに添える診断結果の要約 (担当者が、訪問者の見た結果を見ながら詳細レポートを書ける)。
function diagSummaryText(data) {
  const ov = data.overall || {};
  const cats = data.categories || {};
  const lines = ['【無料診断の結果】', 'URL: ' + data.url, '総合: ' + ov.score + ' / 100 (ランク ' + ov.rank + ')', ''];
  DIAG_ORDER.filter((k) => cats[k]).forEach((k) => {
    const c = cats[k];
    lines.push('■ ' + (c.jp || c.label) + ': ' + c.score + ' 点');
    (c.issues || []).forEach((x) => lines.push('  - ' + x));
  });
  return lines.join('\n').slice(0, 6000);
}

// 診断結果。2026-11:
//  - 6 領域 (セキュリティの外形チェックと、表示速度の簡易チェックを追加)。
//  - 以前は「詳細レポートを受け取る」を押すと資料請求のモーダルが開き、診断した URL も結果も引き継がれなかった
//    (GA4 では 90 日で診断の実行 5 回に対し、そこからの問い合わせは 0 件)。結果のすぐ下に 2 項目のフォームを置き、
//    送信するとその場で全ての指摘が開く。届くメールには診断した URL と結果の要約が載る。
function DiagResult({ data, onReset }) {
  const cats = data.categories || {};
  const keys = DIAG_ORDER.filter((k) => cats[k]);
  const ov = data.overall || { score: 0, rank: '-', summary: '' };
  const lf = useLeadForm('diagnostic-report', '無料診断の詳細レポート', () => ({ siteUrl: data.url, message: diagSummaryText(data) }));
  const { form, errors, stage, formRef, onChange, submit } = lf;
  const unlocked = stage === 'done';
  const hidden = keys.reduce((n, k) => n + Math.max(((cats[k].issues || []).length) - 1, 0), 0);
  const total = keys.reduce((n, k) => n + (cats[k].issues || []).length, 0);

  // 「ほか n 件を見る」: 結果のすぐ下のフォームへ移動する。2026-12 まではただの文字 (span) で、丸い枠がボタンに見えるのに
  // 押しても何も起きなかった。Clarity の録画 (12/21) で、Google から来て診断した人がここを2回押し、そのまま離れていた。
  const lockedRef = React.useRef(null);
  const [asked, setAsked] = React.useState(null); // 押された領域 { name, rest }
  const goUnlock = (name, rest) => {
    setAsked({ name, rest });
    nqFunnel('diagnosis_more_click', { category: name });
    const box = lockedRef.current;
    if (!box) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    box.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    // PC では会社名の欄へフォーカスも移す。スマホはキーボードが開いて説明が隠れるので、枠へ移すだけにする。
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const el = coarse ? box : box.querySelector('[data-field="company"]');
    if (el) el.focus({ preventScroll: true });
  };

  React.useEffect(() => {
    if (unlocked) nqFunnel('diagnosis_unlock', { score: ov.score });
  }, [unlocked]);

  return (
    <div className="diag-result" data-diag-result={unlocked ? 'full' : 'summary'}>
      <div className="diag-result-head">
        <div className="diag-gauge" style={{ '--g': `${ov.score}` }} role="img" aria-label={`総合スコア ${ov.score} 点 (100 点満点)`}>
          <span className="diag-gauge-val">{ov.score}<small>/100</small></span>
        </div>
        <div className="diag-result-meta">
          <div className="diag-result-rank">ランク <strong>{ov.rank}</strong></div>
          <p className="diag-result-url">{data.url}</p>
          <p className="diag-result-summary">{ov.summary}</p>
          <p className="diag-result-count">{data.checks || DIAG_MAX_CHECKS} 項目を確認し、{total} 件の指摘が見つかりました。</p>
        </div>
      </div>
      <div className="diag-cats">
        {keys.map((k) => {
          const c = cats[k];
          const lv = diagLevel(c.score);
          const issues = c.issues || [];
          const rest = issues.length - 1;
          return (
            <div key={k} className={`diag-cat diag-cat-${lv.key}`} data-cat={k}>
              <div className="diag-cat-top">
                <span className="diag-cat-name">{c.icon} {c.jp || c.label}</span>
                <span className="diag-cat-right">
                  <span className={`diag-level diag-level-${lv.key}`}>{lv.mark} {lv.label}</span>
                  <span className="diag-cat-score" style={{ color: diagBarColor(c.score) }}>{c.score}</span>
                </span>
              </div>
              <div className="diag-cat-bar"><span style={{ width: `${c.score}%`, background: diagBarColor(c.score) }}/></div>
              {issues.length === 0 ? (
                <p className="diag-cat-issue diag-cat-fine">✓ {c.topIssue}</p>
              ) : unlocked ? (
                <ul className="diag-cat-issues">{issues.map((x, i) => <li key={i}>{x}</li>)}</ul>
              ) : (
                <p className="diag-cat-issue diag-cat-top-issue">
                  <span>⚠ {issues[0]}</span>
                  {rest > 0 && (
                    <button type="button" className="diag-cat-more" onClick={() => goUnlock(c.jp || c.label, rest)}>
                      ほか {rest} 件を見る<span aria-hidden="true">↓</span>
                    </button>
                  )}
                </p>
              )}
            </div>
          );
        })}
      </div>
      {data.limits && <p className="diag-limits">{data.limits}</p>}

      {unlocked ? (
        <div className="diag-locked diag-unlocked" role="status">
          <p className="diag-locked-title">✓ 送信が完了しました。すべての指摘を上に表示しています。</p>
          <p className="diag-unlocked-text">
            優先順位と直し方をまとめた詳細レポートは、担当者が内容を確認してメールでお届けします (無料)。
            営業日 24 時間以内にご連絡します。
          </p>
          <div className="diag-unlocked-actions">
            <LineLink place="diagnostic-done" variant="ghost">LINEで結果について聞く</LineLink>
            {onReset && <button type="button" className="diag-link-btn" onClick={onReset}>別のサイトを診断する</button>}
          </div>
        </div>
      ) : (
        <div className="diag-locked" ref={lockedRef} tabIndex={-1}>
          {/* 押した領域の名前を受けて、何をすると見られるのかを先に言う */}
          <p className="diag-locked-asked" role="status">
            {asked && <>「{asked.name}」の<span className="diag-keep">ほか {asked.rest} 件は、</span>会社名とメールアドレスを送ると、<span className="diag-keep">この画面にすぐ表示します。</span></>}
          </p>
          <p className="diag-locked-title">
            {hidden > 0 ? <>🔒 残り {hidden} 件の指摘と、直し方を受け取る</> : <>🔒 直し方をまとめた詳細レポートを受け取る</>}
          </p>
          <ul className="diag-locked-list">
            {hidden > 0 && <li>送信するとすぐ、この画面にすべての指摘を表示</li>}
            <li>優先順位つきの改善プランをメールでお届け (無料)</li>
            <li>NORTIQLAB の担当者が、あなたのサイトに合わせて解説</li>
          </ul>
          <form className="diag-lead-form" onSubmit={submit} noValidate ref={formRef}>
            <div className="field">
              <label htmlFor="diag-company">貴社名<span className="req">必須</span></label>
              <input id="diag-company" data-field="company" type="text" value={form.company} onChange={onChange('company')} placeholder="株式会社○○ (屋号でも可)" autoComplete="organization" aria-invalid={errors.company ? 'true' : undefined}/>
              {errors.company && <div className="err">{errors.company}</div>}
            </div>
            <div className="field">
              <label htmlFor="diag-email">メールアドレス<span className="req">必須</span></label>
              <input id="diag-email" data-field="email" type="email" value={form.email} onChange={onChange('email')} placeholder="you@example.com" autoComplete="email" aria-invalid={errors.email ? 'true' : undefined}/>
              {errors.email && <div className="err">{errors.email}</div>}
            </div>
            <div className="field field-check">
              <input type="checkbox" id="diag-agree" data-field="agree" checked={form.agree} onChange={onChange('agree')} style={{ marginTop: 2 }}/>
              <label htmlFor="diag-agree" style={{ cursor: 'pointer' }}>
                <a href="/privacy-handling" target="_blank" rel="noopener noreferrer">個人情報の取り扱い</a>に同意します<span className="req">必須</span>
                {errors.agree && <div className="err">{errors.agree}</div>}
              </label>
            </div>
            {stage === 'error' && <p className="diag-error" role="alert">送信に失敗しました。時間をおいてもう一度お試しいただくか、LINE でご連絡ください。</p>}
            <button className="diag-btn" type="submit" disabled={stage === 'sending'}>
              {stage === 'sending' ? '送信しています…' : (hidden > 0 ? 'すべての指摘を見る' : '詳細レポートを受け取る')} <Icon name="arrow-right" size={16}/>
            </button>
          </form>
          <p className="diag-microcopy">入力は2項目です。診断した URL と結果は自動で添えられます。</p>
          <p className="diag-locked-alt">
            入力が手間な方は <LineLink place="diagnostic-result" variant="text">LINEで相談する</LineLink>
            {onReset && <><span className="diag-alt-sep"> ・ </span><button type="button" className="diag-link-btn" onClick={onReset}>別のサイトを診断する</button></>}
          </p>
        </div>
      )}
    </div>
  );
}

const DIAG_STEPS = [
  'サイトへ接続しています',
  'テクニカルSEO（HTTPS・robots.txt・構造化データ）を解析',
  'オンページSEO（タイトル・見出し・メタ情報）を解析',
  'セキュリティ設定（通信の暗号化・ヘッダー・古い部品）を確認',
  '表示速度とリンク切れをチェック',
  'AI可視性（生成AIからの参照しやすさ）を評価',
  '総合スコアを計算',
];

function DiagProgress() {
  const [active, setActive] = React.useState(0);
  React.useEffect(() => {
    const id = setInterval(() => {
      setActive((a) => (a < DIAG_STEPS.length - 1 ? a + 1 : a));
    }, 1000);
    return () => clearInterval(id);
  }, []);
  const pct = Math.round(((active + 1) / DIAG_STEPS.length) * 100);
  return (
    <div className="diag-progress">
      <div className="diag-progress-head">
        <span className="diag-spinner" aria-hidden="true"></span>
        <div>
          <p className="diag-progress-title">サイトを解析しています…</p>
          <p className="diag-progress-sub">通常 10〜30 秒ほどで完了します。</p>
        </div>
      </div>
      <div className="diag-progress-bar"><span style={{ width: `${pct}%` }}/></div>
      <ol className="diag-steps">
        {DIAG_STEPS.map((s, i) => (
          <li key={i} className={i < active ? 'is-done' : i === active ? 'is-active' : 'is-wait'}>
            <span className="diag-step-mark">{i < active ? '✓' : ''}</span>
            <span className="diag-step-label">{s}</span>
          </li>
        ))}
      </ol>
      <div className="diag-warn" role="alert">
        <strong>⚠ このまま画面を開いたままお待ちください。</strong>
        解析が完了するまで、ページの再読み込み・タブの移動・ブラウザを閉じる操作は行わないでください。途中で離れると結果を取得できない場合があります。
      </div>
    </div>
  );
}

// 診断 API のエラーコード → 訪問者に見せる文 (以前はコードをそのまま出していた)
const DIAG_ERRORS = {
  url_required: 'URL を入力してください。',
  invalid_url: 'URL の形式が正しくないようです。例: https://example.com',
  unsupported_protocol: 'http:// または https:// で始まる URL を入力してください。',
  blocked_host: 'この URL は診断できません。公開されているサイトの URL を入力してください。',
  site_refused: 'このサイトは自動のアクセスを受け付けていないため、診断できませんでした。',
  not_html: 'この URL はページではないようです (PDF や画像など)。サイトのトップページの URL でお試しください。',
  fetch_failed: 'サイトに接続できませんでした。URL をご確認のうえ、もう一度お試しください。',
  forbidden: 'この画面からの診断だけを受け付けています。ページを読み込み直してお試しください。',
};

// autoStart: トップのヒーローなど (DiagQuickEntry) から URL を受け取っていたら、開いてすぐ診断を始める。
// ページに 2 つ置くので (冒頭と末尾)、受け取るのは冒頭の 1 つだけにする。
function DiagUrlForm({ buttonLabel = "無料で診断する", dark = false, onContact, autoStart = false }) {
  const [url, setUrl] = React.useState('');
  const [status, setStatus] = React.useState('idle'); // idle | loading | done | error
  const [result, setResult] = React.useState(null);
  const [errMsg, setErrMsg] = React.useState('');

  const normalize = (v) => (/^https?:\/\//i.test(v) ? v : `https://${v}`);

  const sendLead = () => {
    if (typeof onContact === 'function') onContact('diagnostic');
  };

  const run = async (raw) => {
    const v = String(raw || '').trim();
    if (!v) return;
    setStatus('loading');
    setErrMsg('');
    // Keep the progress checklist on screen long enough to read, even if the
    // API responds (or fails) almost instantly.
    const startedAt = Date.now();
    const MIN_MS = 4200;
    const settle = async (fn) => {
      const wait = MIN_MS - (Date.now() - startedAt);
      if (wait > 0) await new Promise((r) => setTimeout(r, wait));
      fn();
    };
    try {
      const res = await fetch('/api/diagnose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: normalize(v) }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `HTTP ${res.status}`);
      }
      const data = await res.json();
      // Diagnosis delivered → GA4 generate_lead (key event for Google Ads).
      // Fires once per successful submission; the form unmounts during loading
      // so a single submit can't re-fire. Guarded so analytics never breaks UI.
      // 注意: lead_type='diagnosis' は「診断を実行した」で、連絡先はまだ受け取っていない。
      // 連絡先つきの問い合わせは、結果のフォーム (lead_type='contact', form_kind='diagnostic-report') で数える。
      if (typeof window !== 'undefined' && typeof window.nqTrack === 'function') {
        window.nqTrack('generate_lead', { lead_type: 'diagnosis', currency: 'JPY' }, 'diagnostic');
      }
      const ov = data.overall || {};
      const cats = data.categories || {};
      const weakest = Object.keys(cats).sort((a, b) => cats[a].score - cats[b].score)[0] || '';
      nqFunnel('diagnosis_result', { score: ov.score, rank: ov.rank, weakest, security_score: cats.security ? cats.security.score : undefined });
      await settle(() => { setResult(data); setStatus('done'); });
    } catch (err) {
      const code = String(err.message || err);
      nqFunnel('diagnosis_error', { code: code.slice(0, 40) });
      await settle(() => { setErrMsg(DIAG_ERRORS[code] || 'サイトを診断できませんでした。URL をご確認のうえ、もう一度お試しください。'); setStatus('error'); });
    }
  };

  const submit = (e) => { e.preventDefault(); run(url); };
  const reset = () => { setResult(null); setUrl(''); setStatus('idle'); };

  React.useEffect(() => {
    if (!autoStart) return;
    let handed = '';
    try { handed = sessionStorage.getItem(DIAG_HANDOFF_KEY) || ''; sessionStorage.removeItem(DIAG_HANDOFF_KEY); } catch (_) { /* 使えない環境では何もしない */ }
    if (!handed || window.__NORTIQ_PRERENDER__) return;
    setUrl(handed);
    run(handed);
  }, []);

  if (status === 'loading') {
    return <DiagProgress/>;
  }

  if (status === 'done' && result) {
    return <DiagResult data={result} onReset={reset}/>;
  }

  return (
    <>
      <form className="diag-form" onSubmit={submit} noValidate>
        <input
          className="diag-input"
          type="text"
          inputMode="url"
          autoCapitalize="none"
          spellCheck={false}
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://your-site.com"
          aria-label="診断するサイトのURL"
        />
        <button className="diag-btn" type="submit">{buttonLabel} <Icon name="arrow-right" size={16}/></button>
      </form>
      <ul className="diag-trust">
        <li>その場で結果表示</li>
        <li>登録不要</li>
        <li>6領域・最大{DIAG_MAX_CHECKS}項目</li>
      </ul>
      {status === 'error' && (
        <p className="diag-error" role="alert">
          {errMsg}
          <br/>解決しない場合は <a href="#" onClick={(e) => { e.preventDefault(); sendLead(); }}>こちらから直接ご相談</a> いただけます。
        </p>
      )}
      {!dark && status !== 'error' && <p className="diag-microcopy">※ 診断結果はその場で無料表示。公開されているページを1回開いて分かる範囲を確認します。</p>}
    </>
  );
}

function DiagnosticLPPage({ onNavigate, onContact }) {
  const pains = [
    { ico: "❓", q: "「SEOが悪い」と言われるけど、具体的に何が問題か分からない", a: `最大${DIAG_MAX_CHECKS}項目を診断し、具体的な課題を可視化` },
    { ico: "🔧", q: "改善ポイントが多すぎて、何から手をつければいいか優先度が分からない", a: "改善インパクトの高い順に優先順位を提案" },
    { ico: "🤖", q: "ChatGPTやGeminiで検索しても、自社サイトが出てこない", a: "AI可視性を独自指標でスコア化・対策提示" },
    { ico: "🛡", q: "古いシステムのまま放置していて、セキュリティが心配", a: "通信の暗号化・ヘッダー設定・古い部品を外形チェック" },
    { ico: "⚔️", q: "競合と比べて、何が劣っているのかが把握できない", a: "競合サイトとの比較は詳細レポートで" },
  ];
  // その場で結果が出る 6 領域。項目は api/_lib/diagnose-core.js が実際に見ているものだけを書く
  // (以前は Core Web Vitals・画像リンク切れ・競合の自動検出など、この診断が見ていない項目も並んでいた)。
  const feats = [
    { ico: "🔧", name: "Technical SEO", jp: "サイトの土台をチェック", items: ["HTTPS / スマホ対応 (viewport)", "robots.txt / sitemap.xml", "noindex・canonical の誤設定", "構造化データ (JSON-LD)"] },
    { ico: "📝", name: "On-Page SEO", jp: "ページ単位の最適化を診断", items: ["title タグ", "メタディスクリプション", "見出し構造 (h1 / h2)", "画像 alt / OGP"] },
    { ico: "🛡", name: "Security", jp: "脆弱性につながる設定を外形チェック", tag: "NEW", items: ["通信の暗号化 (HTTPS / HSTS)", "セキュリティヘッダー・Cookie の属性", "サポート切れの PHP・古い WordPress / jQuery", "混在コンテンツ・版の露出・鍵の漏れ"] },
    { ico: "⚡", name: "Speed", jp: "表示速度の簡易チェック", tag: "NEW", items: ["サーバーの応答時間", "HTML の重さ・圧縮", "描画を止めるスクリプト", "画像の遅延読み込み・軽い形式"] },
    { ico: "🤖", name: "AI Visibility", jp: "AI検索時代の指標", items: ["AIクローラーの許可 (robots.txt)", "構造化データ・運営者情報", "記事の著者・更新日 (E-E-A-T)", "llms.txt・引用されやすい構造"] },
    { ico: "🔗", name: "Broken Links", jp: "リンク切れを検出", items: ["サイト内のリンク", "外部サイトへのリンク", "転送 (リダイレクト) の回数", "ボット拒否と本当の切れを区別"] },
  ];
  const steps = [
    { n: "STEP 1", ico: "🌐", t: "URLを入力", d: "診断したいサイトのURLを入力フォームに貼り付けて、ボタンを押すだけ。", time: "5秒" },
    { n: "STEP 2", ico: "⚡", t: "自動診断", d: "NORTIQLAB の診断エンジンが、6領域を並列で確認します。", time: "約10〜30秒" },
    { n: "STEP 3", ico: "📊", t: "レポートを確認", d: "総合スコアと領域ごとの主な課題をその場で表示。全ての指摘と直し方は、2項目の入力でお届け。", time: "即時" },
  ];
  const whys = [
    { t: "専門家による解説付き", d: "ただの数値羅列ではありません。NORTIQLAB認定エンジニアが、あなたのサイトに特化した改善提案を添えてお届けします。" },
    { t: "AI検索時代に対応した独自指標", d: "従来のSEOツールが見逃す「AIに引用されやすい構造」を独自評価。ChatGPT・Claude・Gemini・Perplexity 全てに対応した可視性スコアを算出します。" },
    { t: "改善まで一気通貫サポート", d: "診断だけで終わらせません。ご希望に応じて、NORTIQLAB が改善実装まで責任を持って支援。診断 → 提案 → 実装 → 効果測定まで一気通貫で。" },
  ];
  const stats = [
    { v: "無料", l: "サイト診断・サマリーレポート" },
    { v: "登録不要", l: "URLを入れるだけ" },
    { v: "6領域", l: "テクニカル / オンページ / セキュリティ / 表示速度 / AI可視性 / リンク" },
  ];
  const quotes = [
    { p: "AI可視性スコアが衝撃でした。自社サイトがChatGPTで一切引用されない理由が初めて分かり、改善後は問い合わせが2倍に。", c: "田中様 — EC事業 マーケ部長" },
    { p: "競合との比較レポートが秀逸。経営層への説明にもそのまま使え、施策の優先順位がクリアになりました。", c: "鈴木様 — SaaS事業 CMO" },
    { p: "60秒で診断が終わるのに、内容は他の有料ツール以上。NORTIQLAB さんのサポート体制も心強かったです。", c: "佐藤様 — 製造業 経営者" },
  ];
  const faqs = [
    { q: "本当に無料ですか?", a: "はい、サイト診断とサマリーレポートは完全無料です。詳細レポート・改善提案も無料でメール送付します。会員登録も不要です。" },
    { q: "個人情報の入力が必要ですか?", a: "URL入力だけで診断は実行できます。全ての指摘と詳細レポートを受け取る際にのみ、貴社名とメールアドレスをいただきます。" },
    { q: "診断結果はどれくらいの精度ですか?", a: `公開されているページを実際に1回開き、HTML と応答の内容から最大${DIAG_MAX_CHECKS}項目を機械的に確認します。その場の診断は「設定の抜け・誤り」を見つけるためのもので、Core Web Vitals の実測や、複数ページにまたがる調査は詳細レポートで行います。` },
    { q: "セキュリティは何を調べていますか? 攻撃のようなことはしませんか?", a: "ふつうのブラウザがページを開いたときに受け取る情報だけを見ます。通信の暗号化 (HTTPS / HSTS)、セキュリティヘッダー、Cookie の属性、暗号化されていない部品の読み込み、サポートが終了した PHP や古い WordPress・jQuery、ソフトの版の露出などです。管理画面を探す、パスワードを試す、といった攻撃にあたる操作は行いません。侵入テストではないので、ログイン後の画面やサーバー内部の問題は対象外です。本格的な脆弱性診断は、サイトの所有を確認したうえで別途承ります。" },
    { q: "どんなサイトでも診断できますか?", a: "HTTPS / HTTP の公開ウェブサイトであれば診断可能です。ログインが必要なページや、JavaScriptで動的生成される一部のSPAは部分的に対応となります。" },
    { q: "競合の自動検出はどうやっていますか?", a: "サイトの内容 (タイトル・キーワード・カテゴリ) から類似性の高いサイトを自動抽出します。任意の競合URLを手動で指定することも可能です。" },
    { q: "診断結果は保存されますか?", a: "レポートは90日間保存されます。共有URL機能で社内チームと共有することも可能です。" },
    { q: "改善を依頼するといくらかかりますか?", a: "サイト規模・改善範囲によって変動します。診断後のご相談時に、無料でお見積もりをご提示します。" },
    { q: "個人情報はどう扱われますか?", a: "プライバシーポリシーに基づき厳重に管理します。第三者への提供は行いません。" },
  ];
  return (
    <main className="page-fade diag-page">
      {/* Hero */}
      <section className="diag-hero">
        <div className="diag-wrap">
          {/* 納品バナー 08: 960px 以上は見出しの横 (CSS grid の2列目)、それ未満は URL 入力欄の上 */}
          <div className="diag-hero-inner diag-hero-has-visual">
            <span className="diag-badge">完全無料・登録不要</span>
            <h1 className="diag-h1">URLを入れるだけで、<br/>サイトの<span className="hl">「本当の課題」</span><span className="nw">が見える。</span></h1>
            <p className="diag-hero-sub">SEO・セキュリティ・表示速度・AI可視性を、その場で採点。直し方は NORTIQLAB の担当者がお届けします。</p>
            <TrackedBanner id="diagnostic-hero" className="diag-hero-visual">
              <BannerImg
                base="assets/banners/08_diagnostic_1x1" widths={[600, 1200]} sizes="(max-width: 959px) 300px, 400px"
                width={1200} height={1200} eager
                alt="ホームページ無料診断の結果イメージ: 総合スコア 72/100、SEO・表示速度・AI可視性・競合比較の4項目にチェック。URLを入れるだけ・登録不要"
              />
            </TrackedBanner>
            <DiagUrlForm onContact={onContact} autoStart/>
            <p className="diag-social"><strong>登録不要</strong> ・ URLを入れるだけ ・ <strong>その場で結果表示</strong></p>
          </div>
        </div>
      </section>

      {/* Pain points */}
      <section className="diag-section">
        <div className="diag-wrap">
          <div className="diag-head">
            <p className="diag-eyebrow">Pain Points</p>
            <h2 className="diag-h2">あなたのサイト、こんな状態になっていませんか?</h2>
          </div>
          <div className="diag-pain-grid">
            {pains.map((p, i) => (
              <div key={i} className="diag-pain-card fadein" data-delay={i * 60}>
                <div className="diag-pain-ico">{p.ico}</div>
                <p className="diag-pain-q">{p.q}</p>
                <p className="diag-pain-a">{p.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6 features */}
      <section className="diag-section alt">
        <div className="diag-wrap">
          <div className="diag-head">
            <p className="diag-eyebrow">Features</p>
            <h2 className="diag-h2">6つの観点で、サイトを徹底解剖</h2>
            <p className="diag-lead">検索エンジン向けの基本から、セキュリティの設定、AI検索時代の新しい評価軸まで。最大{DIAG_MAX_CHECKS}項目をその場で確認します。</p>
          </div>
          <div className="diag-feat-grid">
            {feats.map((f, i) => (
              <div key={i} className={`diag-feat-card fadein${f.tag ? ' new' : ''}`} data-delay={i * 50}>
                <div className="diag-feat-ico">{f.ico}</div>
                {f.tag && <span className="diag-feat-tag">★ {f.tag}</span>}
                <div className="diag-feat-name">{f.name}</div>
                <div className="diag-feat-jp">{f.jp}</div>
                <ul className="diag-feat-list">{f.items.map((it, j) => <li key={j}>{it}</li>)}</ul>
              </div>
            ))}
          </div>
          <p className="diag-feat-note">競合サイトとの比較と、Core Web Vitals の実測は、詳細レポートでお届けします。</p>
          <div style={{ textAlign: 'center', marginTop: 32 }}>
            <a className="diag-btn ghost" href="#diag-top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>今すぐ無料診断を試す <Icon name="arrow-right" size={16}/></a>
          </div>
        </div>
      </section>

      {/* 3 steps */}
      <section className="diag-section">
        <div className="diag-wrap">
          <div className="diag-head">
            <p className="diag-eyebrow">How It Works</p>
            <h2 className="diag-h2">URLを入れて待つだけ。3ステップで完了。</h2>
          </div>
          <div className="diag-steps">
            {steps.map((s, i) => (
              <div key={i} className="diag-step fadein" data-delay={i * 80}>
                <div className="diag-step-n">{s.n}</div>
                <div className="diag-step-ico">{s.ico}</div>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
                <span className="diag-step-time">所要 {s.time}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why us */}
      <section className="diag-section alt">
        <div className="diag-wrap">
          <div className="diag-head">
            <p className="diag-eyebrow">Why Us</p>
            <h2 className="diag-h2">なぜ、NORTIQLABなのか。</h2>
          </div>
          <div className="diag-why">
            {whys.map((w, i) => (
              <div key={i} className="diag-why-row fadein" data-delay={i * 70}>
                <div className="diag-why-num">{i + 1}</div>
                <div>
                  <h3>{w.t}</h3>
                  <p>{w.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Social proof */}
      <section className="diag-section">
        <div className="diag-wrap">
          <div className="diag-head">
            <p className="diag-eyebrow">Social Proof</p>
            <h2 className="diag-h2">多くの企業様にご活用いただいています</h2>
          </div>
          <div className="diag-stats">
            {stats.map((s, i) => (
              <div key={i} className="diag-stat fadein" data-delay={i * 60}>
                <div className="diag-stat-v">{s.v}</div>
                <div className="diag-stat-l">{s.l}</div>
              </div>
            ))}
          </div>
          <div className="diag-quotes">
            {quotes.map((qt, i) => (
              <figure key={i} className="diag-quote fadein" data-delay={i * 60}>
                <p>「{qt.p}」</p>
                <cite>― {qt.c}</cite>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="diag-section alt">
        <div className="diag-wrap" style={{ maxWidth: 820 }}>
          <div className="diag-head">
            <p className="diag-eyebrow">FAQ</p>
            <h2 className="diag-h2">よくあるご質問</h2>
          </div>
          <FAQ items={faqs}/>
        </div>
      </section>

      {/* Final CTA */}
      <section className="diag-final">
        <div className="diag-wrap">
          <h2>まずは、あなたのサイトを<br/>無料で診断してみませんか?</h2>
          <DiagUrlForm dark onContact={onContact}/>
        </div>
      </section>
    </main>
  );
}

Object.assign(window, {
  LegalPage, NewsPage, RecruitPage, SolutionPage,
  WorkDetailPage, ArticleDetailPage,
  DiagnosticLPPage,
  SOLUTION_DATA, LEGAL_DATA,
});
