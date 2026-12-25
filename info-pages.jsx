// ============================================================
// Nortiq Labs — Additional pages (Works, Voice, Support,
// Pricing, Seminar, Diagnosis, QuickDiagnosis, Subsidy,
// Guidebook, Column, Company, Staff, Sitemap, and the
// works-category / feature / product detail pages)
// ============================================================

// ============================================================
// WORKS — index + category
// ============================================================
const WORKS_DATA = [
  { id: 1, tag: "クリニック", category: "clinic", title: "地域密着型クリニックのリニューアル (あおぞら Family Clinic)", stat: "問い合わせ 2.4×", services: ["Web制作", "AIチャットボット"], img: "assets/work-aozora-family.png" },
  { id: 2, tag: "クリニック", category: "clinic", title: "内科クリニックの予約サイト構築 (あおぞら内科クリニック)", stat: "予約 +83%", services: ["Web制作"], img: "assets/work-aozora-naika.png" },
  { id: 18, tag: "クリニック", category: "clinic", title: "皮膚科ブランドサイト × 集客連動 (AIRA CLINIC GINZA)", stat: "PV 2.7×", services: ["Web制作", "SEO"], img: "assets/hero-05.png" },
  { id: 19, tag: "クリニック", category: "clinic", title: "歯科医院の総合 LP 構築 (白藍 HAKURAN DENTAL)", stat: "予約 +110%", services: ["Web制作"], img: "assets/hero-04.png" },
  { id: 20, tag: "クリニック", category: "clinic", title: "美容外来のブランドサイト (クマ取り専門外来)", stat: "予約離脱 -42%", services: ["Web制作"], img: "assets/hero-06.png" },
  { id: 25, tag: "クリニック", category: "clinic", title: "クリニックグループのコーポレート (Tokyo Clinic Group)", stat: "応募 1.9×", services: ["Web制作", "採用"], img: "assets/work-tokyoclinic.png", demo: "/showcase/tokyoclinic" },
  { id: 3, tag: "不動産", category: "realty", title: "新時代の不動産投資ブランド構築 (PLEAST)", stat: "問合せ 3.2×", services: ["Web制作", "SEO"], img: "assets/work-pleast.png" },
  { id: 4, tag: "不動産", category: "realty", title: "投資物件専門サイト × 物件管理 (ESTIA PARTNERS)", stat: "反響 2.7×", services: ["Web制作", "DX"], img: "assets/work-estia.png", demo: "/showcase/estia" },
  { id: 23, tag: "不動産", category: "realty", title: "賃貸オーナー向け管理ポータル (オーナーズデスク)", stat: "工数 -45%", services: ["業務システム", "UI設計", "ロゴ・VI"], img: "assets/work-ownersdesk.png", demo: "/showcase/ownersdesk" },
  { id: 24, tag: "不動産", category: "realty", title: "売却査定LPの刷新 (うちいくら？)", stat: "査定依頼 +180%", services: ["LP制作", "LPO", "EFO"], img: "assets/work-uchiikura.png", demo: "/showcase/uchiikura" },
  { id: 26, tag: "不動産", category: "realty", title: "中古リノベ専門のブランドサイト (RENOVE STORY)", stat: "問合せ 2.1×", services: ["Web制作", "ブランディング"], img: "assets/work-renovestory.png", demo: "/showcase/renovestory" },
  { id: 27, tag: "不動産", category: "realty", title: "都心売買仲介の集客サイト (TOKYO HOMES AGENT)", stat: "反響 2.4×", services: ["Web制作", "SEO"], img: "assets/work-tokyohomes.png", demo: "/showcase/tokyohomes" },
  { id: 28, tag: "不動産", category: "realty", title: "テナント仲介のコーポレート (京町テナント商事)", stat: "成約 +33%", services: ["Web制作"], img: "assets/work-kyomachi.png", demo: "/showcase/kyomachi" },
  { id: 5, tag: "建築", category: "build", title: "大規模修繕・建物リニューアル (Renew Reuse Loop)", stat: "問合せ 2.6×", services: ["Web制作", "Recruit"], img: "assets/work-renewal.png" },
  { id: 6, tag: "建築", category: "build", title: "不断水水替工法のテクニカルサイト (RAKUYU-Z)", stat: "BtoB商談 +210%", services: ["Web制作"], img: "assets/work-rakuyu.png" },
  { id: 29, tag: "建築", category: "build", title: "注文住宅メーカーの集客サイト (木香の家)", stat: "資料請求 2.6×", services: ["Web制作", "ブランディング"], img: "assets/work-mokka.png", demo: "/showcase/mokka" },
  { id: 30, tag: "建築", category: "build", title: "設計事務所のポートフォリオ刷新 (ARAI ARCHITECTS)", stat: "問合せ 1.8×", services: ["Web制作"], img: "assets/work-araiarch.png", demo: "/showcase/araiarch" },
  { id: 31, tag: "建築", category: "build", title: "外構工事会社のローカルSEOサイト (グリーンゲート京都)", stat: "MEO 1位", services: ["Web制作", "MEO"], img: "assets/work-greengate.png", demo: "/showcase/greengate" },
  { id: 32, tag: "建築", category: "build", title: "建材メーカーの製品LP (THERMOX)", stat: "BtoB商談化 3.4×", services: ["LP制作", "技術資料"], img: "assets/work-thermox.png", demo: "/showcase/thermox" },
  { id: 7, tag: "人材", category: "hr", title: "外国人材組合 (Asia Exchange Cooperative) サイト", stat: null, services: ["Web制作", "AIチャットボット"], img: "assets/work-asia-exchange.png" },
  { id: 8, tag: "人材", category: "hr", title: "新卒採用ブランドサイト構築 (AXIA · NEW GRADUATES)", stat: "エントリー 2.1×", services: ["Web制作", "AIチャットボット"], img: "assets/hero-07.png" },
  { id: 21, tag: "人材", category: "hr", title: "中途採用 LP (AXIA · 挑め、想定の外へ)", stat: "応募 1.6×", services: ["Web制作", "LPO"], img: "assets/lpo-axia-recruit.png" },
  { id: 33, tag: "人材", category: "hr", title: "IT企業の中途採用LP (NEXTCODE · JOIN US)", stat: "応募単価 -38%", services: ["LP制作", "採用広報"], img: "assets/work-nextcode.png", demo: "/showcase/nextcode" },
  { id: 34, tag: "人材", category: "hr", title: "派遣会社の登録LP (ワークリンク関西)", stat: "登録 1.7×", services: ["LP制作", "EFO"], img: "assets/work-worklink.png", demo: "/showcase/worklink" },
  { id: 35, tag: "人材", category: "hr", title: "外国人材紹介の英日バイリンガル (BRIDGE WORKS JAPAN)", stat: "海外PV 4×", services: ["Web制作", "多言語"], img: "assets/work-bridgeworks.png", demo: "/showcase/bridgeworks" },
  { id: 36, tag: "人材", category: "hr", title: "業界特化型エージェント刷新 (メディキャリア)", stat: "成約 +44%", services: ["Web制作", "LPO"], img: "assets/work-medicareer.png", demo: "/showcase/medicareer" },
  { id: 9, tag: "小売", category: "retail", title: "京都のキッチンカー (panza) ブランドLP", stat: "SNS流入 4.6×", services: ["Web制作"], img: "assets/work-panza.png" },
  { id: 10, tag: "小売", category: "retail", title: "京都の骨董店 (TAKETORA) バイリンガルEC", stat: "海外PV 5.2×", services: ["Web制作", "EC"], img: "assets/work-taketora.png" },
  { id: 11, tag: "小売", category: "retail", title: "ゴルフリゾート (COCOPA) のブランドサイト", stat: "予約 1.9×", services: ["Web制作"], img: "assets/work-cocopa.png" },
  { id: 12, tag: "小売", category: "retail", title: "サブスク EC のリピート率改善 (Quiet Objects)", stat: "解約率 -32%", services: ["Web制作", "DX・ML"], img: "assets/work-quietobjects.png", demo: "/showcase/quietobjects" },
  { id: 22, tag: "小売", category: "retail", title: "中古フィギュア店の AI 在庫登録システム (TAKETORA)", stat: "AI同定 3層", services: ["iPadアプリ開発", "AI同定", "スマレジ連携"], img: "assets/work-taketora-ai.png" },
  { id: 13, tag: "インフラ", category: "infra", title: "RAKUYU-Z 工法協会 サイト", stat: "信頼度評価 +", services: ["Web制作"], img: "assets/work-rakuyu.png" },
  { id: 14, tag: "インフラ", category: "infra", title: "電力会社のサービスサイト刷新 (VOLTIO スマートエネルギー)", stat: "PV 2.1×", services: ["Web制作", "アクセス解析"], img: "assets/work-voltio.png", demo: "/showcase/voltio" },
  { id: 37, tag: "インフラ", category: "infra", title: "精密部品メーカーのコーポレート再構築 (京西精機)", stat: "PV 1.6×", services: ["Web制作", "採用"], img: "assets/work-kyosai.png", demo: "/showcase/kyosai" },
  { id: 38, tag: "インフラ", category: "infra", title: "コンサルファームのサービス紹介 (衿立パートナーズ)", stat: "DL +260%", services: ["Web制作", "ホワイトペーパー"], img: "assets/work-eritate.png", demo: "/showcase/eritate" },
  { id: 15, tag: "AI", category: "ai", title: "AIスタートアップのシード期 LP (Sable)", stat: "商談化率 4.2×", services: ["LP制作", "ロゴ・VI"], img: "assets/work-sable.png", demo: "/showcase/sable" },
  { id: 16, tag: "AI", category: "ai", title: "BtoB SaaS のサービスサイト (ATLAS ML Engine)", stat: "問合せ +210%", services: ["Web制作", "AIチャットボット"], img: "assets/work-atlas.png", demo: "/showcase/atlas" },
  { id: 17, tag: "AI", category: "ai", title: "ML エンジン PoC LP (AI ツール解説サービス)", stat: "デモ申込 5.6×", services: ["Web制作"], img: "assets/work-ai-toolpicks.jpg" },
];

// Expose for app.jsx so works-category pages can build ItemList JSON-LD from the
// same source of truth (avoids duplicating the project list in the SEO layer).
if (typeof window !== "undefined") window.NORTIQ_WORKS = WORKS_DATA;

const CATEGORY_LABELS = {
  clinic: "クリニック・医療",
  realty: "不動産",
  build: "建築・工務店",
  hr: "人材",
  retail: "小売 / EC",
  infra: "インフラ・製造",
  ai: "AIスタートアップ",
};

function WorksPage({ category, onNavigate, onContact }) {
  const items = category ? WORKS_DATA.filter(w => w.category === category) : WORKS_DATA;
  const label = category ? CATEGORY_LABELS[category] : null;
  const allCats = Object.keys(CATEGORY_LABELS);
  // 2026-11 刷新: ヒーローの文言・右のバナー・末尾CTAの一言は content-data.jsx の WORKS_HERO から引く。
  const pageKey = category || 'works';
  const hero = worksHeroProps(pageKey);
  return (
    <main className="page-fade wk-page">
      <Breadcrumb items={[
        { label: "トップ", id: "top" },
        { label: "制作実績", id: "works" },
        ...(label ? [{ label }] : []),
      ]} onNavigate={onNavigate}/>

      <PageHero
        eyebrow={category ? "WORKS / " + label.toUpperCase() : "WORKS"}
        title={hero ? hero.title : (category ? <>{label}の<br/>制作実績</> : <>制作実績の<br/>すべて。</>)}
        sub={hero ? hero.sub : undefined}
        lede={hero ? hero.lede : `${label}の業種で、Nortiq Labs が手がけた制作・支援実績を集約しました。`}
        badges={category
          ? ["業種: " + label, "全 " + items.length + " 件"]
          : [`全${NORTIQ_STATS.clients}社・${WORKS_DATA.length}件`, `業種 ${NORTIQ_STATS.industries} / LP 3 / 動画`, "オリジナルデザイン"]
        }
        onContact={onContact}
        ctaLabel={category ? "同業種の見積依頼" : "無料で相談する"}
        subCta="料金プランを見る"
        subCtaTo="pricing"
        nav={onNavigate}
        visual={hero ? hero.visual : undefined}
      />

      <WorksFacts/>

      {/* 一覧: 業種・目的の入口 / 業種別: よく伺うお悩み */}
      {category ? <WorksWorries pageKey={category} heading={label + 'のサイトで、'}/> : <WorksEntry onNavigate={onNavigate}/>}

      {/* 一覧では、深掘りの事例を先に見せる (件数より1件の深さ) */}
      {!category && <WorksCaseFeature pageKey="works" onNavigate={onNavigate}/>}

      {/* Works grid */}
      <section className="section-pad wk-grid-wrap" id="works-list">
        <div className="container">
          <header className="wk-grid-head fadein">
            <h2 className="wk-h2">{category ? `${label}の制作実績` : 'すべての制作実績'}<span className="wk-count">{items.length}件</span></h2>
            <nav className="wk-filter" aria-label="業種で絞り込む">
              <a className={`kw-pill ${!category ? 'active' : ''}`} {...navProps('works', onNavigate)} aria-current={!category ? 'page' : undefined}>すべて</a>
              {allCats.map(c => (
                <a
                  key={c}
                  className={`kw-pill ${category === c ? 'active' : ''}`}
                  {...navProps('works-' + c, onNavigate)}
                  aria-current={category === c ? 'page' : undefined}
                >
                  {CATEGORY_LABELS[c]}
                </a>
              ))}
            </nav>
          </header>
          <div className="grid-3">
            {items.map(w => (
              <a key={w.id} className={`card${w.demo ? ' card-link' : ''}`} style={{ padding: 0, overflow: 'hidden', cursor: w.demo ? 'pointer' : 'default' }}
                 onClick={w.demo ? (e) => { e.preventDefault(); openShowcase(w.demo, w.title); } : undefined}>
                <WorkShot work={w}/>
                <div style={{ padding: '18px 22px 20px' }}>
                  <div className="row" style={{ justifyContent: 'space-between', marginBottom: 12 }}>
                    <span className="tag">{w.tag}</span>
                    {w.stat && <span className="stat-pill">{w.stat}</span>}
                  </div>
                  <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0, marginBottom: 12, lineHeight: 1.6 }}>{w.title}</h3>
                  <div className="row-tight">
                    {w.services.map((s, i) => <span key={i} className="small text-mono" style={{ color: 'var(--text-3)' }}>· {s}</span>)}
                  </div>
                  {w.demo && <span className="work-cta">サイトをこの場で見る<Icon name="arrow-right" size={12}/></span>}
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 業種別では、一覧のあとに深掘りの事例 */}
      {category && <WorksCaseFeature pageKey={category} onNavigate={onNavigate}/>}

      {category
        ? (
          <IndustrySections category={category} onNavigate={onNavigate}>
            <WorksFlow/>
            <WorksPrice category={category} onNavigate={onNavigate}/>
          </IndustrySections>
        )
        : (
          <React.Fragment>
            <WorksFlow/>
            <WorksPrice onNavigate={onNavigate}/>
            <CDFaq title="よくある質問" items={worksIndexFaqs()}/>
          </React.Fragment>
        )}

      {/* Related categories (when in category view) */}
      {category && (
        <section className="section-pad-sm" style={{ borderTop: '1px solid var(--border)' }}>
          <div className="container">
            <h3 className="display-s" style={{ marginBottom: 24 }}>他の業種の実績も見る</h3>
            <div className="row" style={{ gap: 12, flexWrap: 'wrap' }}>
              {allCats.filter(c => c !== category).map(c => (
                <a key={c} className="kw-pill" {...navProps('works-' + c, onNavigate)}>
                  {CATEGORY_LABELS[c]} →
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      <WorksCta lead={hero ? hero.cta : '自社の業種に近い事例で、まずご相談ください。'} onContact={onContact} onNavigate={onNavigate}/>
    </main>
  );
}

// ============================================================
// VOICE (ご利用会社様の声)
// ============================================================
function VoicePage({ onNavigate, onContact }) {
  const voices = [
    { tag: "クリニック (東京)", name: "A.K.", role: "代表取締役・院長", size: "xl", q: "Web制作からの付き合いで、半年後にAIチャットボットも導入。ブログ更新の負担がなくなり、SEO流入が1.8倍になりました。「Webのプロが横にいる」感覚を、初めて持てた気がします。" },
    { tag: "中堅不動産 (大阪)", name: "T.M.", role: "経営企画", size: "md", q: "他社は『AIできます』止まりだが、Nortiqは実装の中身まで説明してくれて納得感があった。" },
    { tag: "工務店 (神奈川)", name: "S.W.", role: "代表取締役", size: "lg", q: "案件管理システム × ブランドサイトの統合で、現場の工数が38%減りました。何より、毎月の定例で改善が前に進むのが嬉しい。" },
    { tag: "人材 (東京)", name: "Y.N.", role: "事業責任者", size: "md", q: "採用LPの応募数が52%増。コピーライティングまで一緒に詰めてくれる伴走型は、ありがたいです。" },
    { tag: "AIスタートアップ (東京)", name: "K.H.", role: "Founder/CEO", size: "lg", q: "シードラウンドのタイミングでLPを発注。商談化率が4倍以上になり、調達後のリードタイム短縮に直結しました。技術系の会社にこそ、技術背景のあるWebチームが必要だと痛感。" },
    { tag: "セレクトショップ (福岡)", name: "M.O.", role: "EC事業責任者", size: "xl", q: "店舗とECの分断を埋めるサイト構築。CVR が1.8倍、EC流入も2倍に。データを見ながら毎週微調整できる体制になり、「ECは数字との対話だ」と社内で実感が広がりました。" },
    { tag: "歯科 (神奈川)", name: "H.K.", role: "院長", size: "md", q: "他社見積もりの半額で、しかも公開後の伴走まで含まれていて驚きました。" },
    { tag: "建材メーカー (愛知)", name: "R.S.", role: "営業推進部", size: "md", q: "BtoB の商談化率が3.4倍になり、展示会依存からの脱却が見えてきました。" },
  ];
  return (
    <main className="page-fade">
      <Breadcrumb items={[{ label: "トップ", id: "top" }, { label: "ご利用会社様の声" }]} onNavigate={onNavigate}/>
      <PageHero
        eyebrow="VOICE / ご利用会社様の声"
        title={<>長く付き合える、<br/>を裏付ける声。</>}
        lede="ご利用いただいている企業様の声を、何より大切にしています。日々いただくリアルなご意見が、私たちのサービスをかたちづくっています。"
        badges={[`累計${NORTIQ_STATS.clients}社の支援`, "全業種から声", "長期運用に伴走"]}
        onContact={onContact}
        subCta="制作実績を見る"
        subCtaTo="works"
        nav={onNavigate}
        watermark="VOICE"
        pageNo="VOICE"
      />

      <section className="section-pad">
        <div className="container">
          <div className="quote-wall">
            {voices.map((v, i) => (
              <article key={i} className={`quote-card q-${v.size} fadein`} data-delay={i * 80}>
                <span className="quote-tag">{v.tag}</span>
                <p className="quote-body">{v.q}</p>
                <div className="quote-meta">
                  <strong style={{ fontWeight: 700 }}>{v.name}</strong>
                  <span>·</span>
                  <span>{v.role}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <div className="stats-ribbon">
        <div className="container">
          <div className="stats-ribbon-inner">
            <div className="stats-ribbon-cell"><span className="num">{NORTIQ_STATS.clients}+</span><span className="lbl">支援企業数</span></div>
            <div className="stats-ribbon-cell"><span className="num">5</span><span className="lbl">チーム人数</span></div>
            <div className="stats-ribbon-cell"><span className="num">24h</span><span className="lbl">返信SLA</span></div>
          </div>
        </div>
      </div>

      <CTAStrip onContact={onContact} onNavigate={onNavigate} title="あなたの会社の声も、いつかここに。"/>
    </main>
  );
}

// ============================================================
// SUPPORT
// ============================================================
// 保守プランの件数の項目。/support のサポート範囲と /pricing の保守・運用の表が同じ項目名で出す。
// 件数そのものは content-data.jsx の NORTIQ_PRICING.maintenance.plans が持つ (field がそのキー)。
const MAINTENANCE_ITEMS = [
  { field: 'edits', label: 'テキスト・画像の差し替え' },
  { field: 'posts', label: '新着記事の投稿代行' },
  { field: 'banners', label: 'バナー画像の制作' },
];

function SupportPage({ onNavigate, onContact }) {
  // 保守プランの件数と月額は NORTIQ_PRICING.maintenance が唯一の出典 (/pricing の保守・運用と同じ値)。
  // プラン別の月額は未定なので、サービス全体の開始価格だけを出す (プラン別の金額を勝手に作らない)。
  const M = NORTIQ_PRICING.maintenance;
  // 「Light 月3件 / Standard 月8件 / Premium 無制限」の形。その項目を含まないプランは並べない。
  const byPlan = (field) => M.plans.filter((p) => p[field]).map((p) => p.name + ' ' + p[field]).join(' / ');
  const [itemEdits, itemPosts, itemBanners] = MAINTENANCE_ITEMS;
  return (
    <main className="page-fade">
      <Breadcrumb items={[{ label: "トップ", id: "top" }, { label: "サポート" }]} onNavigate={onNavigate}/>
      <PageHero
        eyebrow="SUPPORT / コンサル・運用サポート"
        title={<>作るだけじゃない、<br/>育てる伴走。</>}
        lede="担当者からの「月次アクセス報告」「オンライン定例」「活用勉強会」など、1社1社のWEB運用を3年・5年と並走支援します。"
        badges={["月次レポート", "保守プラン内で修正対応", "長期運用に伴走"]}
        onContact={onContact}
      />

      <section className="section-pad">
        <div className="container">
          <SectionHead
            eyebrow="STRUCTURE / サポート体制"
            title="毎月、4つのことを必ず実施します。"
            lede="どんなに小さな案件でも、運用体制は変わりません。"
          />
          <div className="grid-4">
            <div className="card"><div className="step-num" style={{ marginBottom: 16 }}>01</div><h3 style={{ fontSize: 19, fontWeight: 500, margin: 0, marginBottom: 12 }}>月次アクセス報告</h3><p className="body" style={{ fontSize: 14 }}>GA4 / GSC / 独自解析を統合したカスタムダッシュボードで、毎月の変化を可視化。</p></div>
            <div className="card"><div className="step-num" style={{ marginBottom: 16 }}>02</div><h3 style={{ fontSize: 19, fontWeight: 500, margin: 0, marginBottom: 12 }}>オンライン定例</h3><p className="body" style={{ fontSize: 14 }}>月1回のオンライン MTG で、改善施策をその場で決定します。</p></div>
            <div className="card"><div className="step-num" style={{ marginBottom: 16 }}>03</div><h3 style={{ fontSize: 19, fontWeight: 500, margin: 0, marginBottom: 12 }}>操作マニュアル整備</h3><p className="body" style={{ fontSize: 14 }}>WordPress / AI ツールの管理画面ごとに、画像付きの操作手順書をご提供します。</p></div>
            <div className="card"><div className="step-num" style={{ marginBottom: 16 }}>04</div><h3 style={{ fontSize: 19, fontWeight: 500, margin: 0, marginBottom: 12 }}>ヒートマップ解析</h3><p className="body" style={{ fontSize: 14 }}>どこで離脱するか、どこをクリックするか。データに基づくUI改善を提案。</p></div>
          </div>
        </div>
      </section>

      <section className="section-pad" style={{ background: 'var(--bg-2)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <SectionHead
            eyebrow="ALL INCLUDED / サポート範囲"
            title={<React.Fragment>契約期間中、追加費用なく<span className="nw">対応する範囲。</span></React.Fragment>}
            lede={<React.Fragment>保守プランは<strong style={{ color: 'var(--text)' }}>{priceMonthly(M.monthlyMin)}{priceTax()}</strong>。{M.plans.map((p) => p.name).join(' / ')} の金額は、対応範囲と頻度をうかがってお見積もりします。</React.Fragment>}
          />
          <div className="grid-3">
            {[
              { t: itemEdits.label, d: `保守プラン内で対応 (${byPlan(itemEdits.field)})` },
              { t: itemPosts.label, d: `保守プラン内 (${byPlan(itemPosts.field)})` },
              { t: itemBanners.label, d: M.plans.filter((p) => p.banners).map((p) => `${p.name} プランで${p.banners}含む`).join(' / ') },
              { t: "セキュリティパッチ適用", d: "WordPress / プラグイン自動更新" },
              { t: "サーバー監視・障害対応", d: "24/7 監視、SLA 99.9%" },
              { t: "メール・Slack 相談", d: NORTIQ_PRICING.consult.reply + 'に一次返信' },
            ].map((it, i) => (
              <div key={i} className="card" style={{ padding: '24px 26px' }}>
                <div className="row" style={{ marginBottom: 12 }}>
                  <span className="text-accent"><Icon name="check" size={16} stroke={2}/></span>
                </div>
                <h3 style={{ fontSize: 16, fontWeight: 500, margin: 0, marginBottom: 8 }}>{it.t}</h3>
                <p className="body" style={{ fontSize: 13, margin: 0 }}>{it.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ExtraContent blocks={SUPPORT_CONTENT} onNavigate={onNavigate}/>

      {/* 保守パッケージの下に置く月額サービス: ひと業務AI (/automation) と X運用の自動化 (/x-autopilot) への導線 */}
      <IndustryLpBanner only={['automation', 'xauto']}/>

      <CTAStrip onContact={onContact} onNavigate={onNavigate}/>
    </main>
  );
}

// ============================================================
// PRICING
// ============================================================
// 保守・運用のブロック。月額はサービス全体の開始価格だけ (プラン別の月額は未定なので作らない)。
// そのためプランごとのカードではなく、見出しの金額＋プラン別の件数の表にしてある。
// 金額の段は service-pages.jsx の PriceFigure で、上の料金表のカードと同じ見た目にする。
function MaintenancePricing() {
  const M = NORTIQ_PRICING.maintenance;
  // styles.css を触れないので media query が使えない。スマホ幅 (列が70px前後) でも「Standard」や件数が
  // 語の途中で折れないよう、左右の余白を詰め、プラン名は字間の広い .step-num を使わずに出す。
  const cell = { padding: '14px 6px', borderTop: '1px solid var(--border)', fontSize: 13, textAlign: 'center', color: 'var(--text-2)' };
  const head = { padding: '14px 6px', textAlign: 'center', background: 'var(--bg-2)', fontSize: 13, fontWeight: 700, color: 'var(--accent)' };
  const first = { paddingLeft: 16, paddingRight: 10, textAlign: 'left' };
  return (
    <div>
      <div className="stack-s" style={{ marginBottom: 24 }}>
        <PriceFigure label="月額" tax={NORTIQ_PRICING.tax} amount={priceNum(M.monthlyMin)} unit="万円〜"/>
        <p className="small" style={{ color: 'var(--text-3)' }}>Web制作の各プランに含まれるサポート期間のあとも、保守契約で継続できます。{M.plans.map((p) => p.name).join(' / ')} の金額は、対応範囲と頻度をうかがってお見積もりします。</p>
      </div>
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
          <thead>
            <tr>
              <th scope="col" style={{ ...head, ...first, width: '31%', fontSize: 12, fontWeight: 500, color: 'var(--text-3)' }}>プラン内の対応件数</th>
              {M.plans.map((p) => <th key={p.key} scope="col" style={head}>{p.name}</th>)}
            </tr>
          </thead>
          <tbody>
            {MAINTENANCE_ITEMS.map((it) => (
              <tr key={it.field}>
                <th scope="row" style={{ ...cell, ...first, fontWeight: 500, color: 'var(--text)' }}>{it.label}</th>
                {M.plans.map((p) => <td key={p.key} style={cell}>{p[it.field] || '—'}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// 業種特化LP (lp/service/* の静的LP) の料金への行。金額は NORTIQ_PRICING.lps (LP の料金表の写し) から出す。
// 静的LPは SPA のルートではないので、通常の <a href> で遷移させる (components.jsx の IndustryLpBanner と同じ)。
function PricingLpRows() {
  const lps = NORTIQ_PRICING.lps;
  return (
    <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
      {Object.keys(lps).map((k, i) => {
        const lp = lps[k];
        return (
          <a key={k} href={lp.href} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px 24px', padding: '24px 28px', borderTop: i > 0 ? '1px solid var(--border)' : undefined, textDecoration: 'none', color: 'inherit' }}>
            <div style={{ flex: '1 1 320px', minWidth: 0 }}>
              <div style={{ fontSize: 16, fontWeight: 500, color: 'var(--text)' }}>{lp.label}</div>
              <div className="small" style={{ marginTop: 6 }}>{lp.plans.map((p, j) => <React.Fragment key={p.key || j}>{j > 0 && ' / '}<span className="nw">{p.name + ' ' + priceFrom(p.min)}</span></React.Fragment>)}</div>{/* プランごとに .nw: スマホ幅で「Premium 120」と「万円〜」の間で折れていた。折れるのは「/」の位置だけにする */}
            </div>
            <div className="num" style={{ fontSize: 22, fontWeight: 700, color: 'var(--text)', letterSpacing: '-0.01em' }}>
              {priceFrom(lp.plans[0].min)}<span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-3)', fontFamily: 'var(--font-jp)', marginLeft: 2 }}>{priceTax()}</span>
            </div>
            <span className="btn btn-text">専用ページを見る<Icon name="arrow-right" size={13}/></span>
          </a>
        );
      })}
    </div>
  );
}

// ひと業務AI (lp/automation の静的LP) の料金の行。月額のみ・初期費用0円。金額は NORTIQ_PRICING.automation から出す。
function PricingAutomationRow() {
  const A = NORTIQ_PRICING.automation;
  return (
    <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
      <a href={A.href} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px 24px', padding: '24px 28px', textDecoration: 'none', color: 'inherit' }}>
        <div style={{ flex: '1 1 320px', minWidth: 0 }}>
          <div style={{ fontSize: 16, fontWeight: 500, color: 'var(--text)' }}>{A.label}</div>
          <div className="small" style={{ marginTop: 6 }}>{A.menus.map((m, j) => <React.Fragment key={m.key}>{j > 0 && ' / '}<span className="nw">{m.name + ' 月' + m.monthly + '万円'}</span></React.Fragment>)}</div>
          <div className="small" style={{ marginTop: 6 }}>初期費用0円。構築中は0円で、稼働を確認してから翌月1日に課金。最低{A.minMonths}ヶ月、以降は月単位。</div>
        </div>
        <div className="num" style={{ fontSize: 22, fontWeight: 700, color: 'var(--text)', letterSpacing: '-0.01em' }}>
          {priceMonthlyRange(A.monthlyMin, A.monthlyMax)}<span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-3)', fontFamily: 'var(--font-jp)', marginLeft: 2 }}>{priceTax()}</span>
        </div>
        <span className="btn btn-text">専用ページを見る<Icon name="arrow-right" size={13}/></span>
      </a>
    </div>
  );
}

function PricingPage({ onNavigate, onContact }) {
  // 金額・期間・プランの中身は content-data.jsx の NORTIQ_PRICING が唯一の出典。
  // 以前はここに各サービスページの短縮版を手書きしていて、項目が欠けていた (Light にお問い合わせフォームが
  // 無いように見える、など)。いまは /web・/chatbot・/dx と同じ rows を同じ PricingTable で描画する。
  // PricingTable / PriceFigure / ChatbotMonthlyNote は service-pages.jsx の定義 (描画時に参照する)。
  const P = NORTIQ_PRICING;
  // 2026-11 (Clarity の料金ページ: 18表示で申込みボタンのクリックは0、料金表の手前で半分が離脱):
  //  - 各プランに「このプランで相談する」を置く。押すと資料請求モーダルが「Web制作 / Standard プラン」の
  //    ように何の相談かを持って開き、届くメールにも同じ種別が載る。
  //  - ヒーローを低くして料金表を上げる (PageHero compact)。ヒーローに料金表へのジャンプと、概算見積ツール・LINE の入口を置く。
  const consult = (svc) => (row) => {
    const topic = svc.label + ' / ' + row.name + ' プラン';
    nqFunnel('plan_consult_click', { plan: topic });
    onContact(topic);
  };
  const blocks = [
    { key: 'web', title: P.web.label, to: P.web.route, link: '機能詳細を見る', body: <PricingTable rows={pricePlanRows('web')} onConsult={consult(P.web)}/> },
    { key: 'chatbot', title: P.chatbot.label, to: P.chatbot.route, link: '機能詳細を見る', body: <PricingTable rows={pricePlanRows('chatbot')} note={<ChatbotMonthlyNote/>} onConsult={consult(P.chatbot)}/> },
    { key: 'dx', title: P.dx.label, to: P.dx.route, link: '機能詳細を見る', body: <PricingTable rows={pricePlanRows('dx')} onConsult={consult(P.dx)}/> },
    { key: 'maintenance', title: P.maintenance.label, to: P.maintenance.route, link: 'サポート内容を見る', body: <MaintenancePricing/> },
    { key: 'automation', title: P.automation.label, short: 'ひと業務AI', body: <PricingAutomationRow/> },
    { key: 'lps', title: '業種特化のサイト制作', short: '業種特化', body: <PricingLpRows/> },
  ];
  return (
    <main className="page-fade">
      <Breadcrumb items={[{ label: "トップ", id: "top" }, { label: "料金プラン" }]} onNavigate={onNavigate}/>
      <PageHero
        eyebrow="PRICING / 料金プラン"
        title="ホームページ制作・AI導入の料金プラン"
        sub={<>透明な、段階投資。</>}
        lede={'サービスごとに3つのプランを用意。実際の費用はヒアリング後の見積でご提案しますが、目安レンジをすべて公開しています。' + P.taxNote + '。'}
        badges={["明朗会計", "補助金活用の相談可", "段階契約OK"]}
        onContact={onContact}
        /* 2つ目のボタンは無料診断 (2026-11 に概算見積から戻した。GA4 では無料診断が連絡先なしで一番使われている入口)。
           概算見積ツール (/tools/estimate。6問・連絡先不要) は、すぐ下の行の文字リンクに残す。 */
        subCta="いまのサイトを無料診断（登録不要）"
        subCtaTo="diagnostic"
        nav={onNavigate}
        /* 納品バナー 04 (3プランの料金カード)。画像内の金額は作成時点の NORTIQ_PRICING と同じ。料金を変えたら画像も作り直す。
           alt の金額は NORTIQ_PRICING から組み立てる (金額を手で書かない決まり)。 */
        visual={{ id: 'pricing-hero', base: 'assets/banners/04_pricing_1x1', alt: `Web制作の料金プランのイメージ: ${P.web.plans.map((p) => p.name + ' ' + priceFrom(p.min)).join('、')}（${P.taxNote}）。電卓を持った赤いマスコット` }}
        compact
      >
        {/* 料金表へのジャンプ (ページ内リンクなので JS が無くても同じ場所へ飛ぶ) と、料金の質問用の LINE */}
        <nav className="price-jump fadein" data-delay="450" aria-label="料金表へ移動">
          <span className="price-jump-label">料金表へ</span>
          {blocks.map((b) => <a key={b.key} href={'#price-' + b.key}>{b.short || b.title}</a>)}
        </nav>
        <p className="price-hero-line fadein" data-delay="500">
          <a className="price-estimate-link" href="/tools/estimate" onClick={() => nqFunnel('estimate_click', { location: 'pricing-hero' })}>1分で概算見積（連絡先不要）</a>
          <span className="price-hero-sep" aria-hidden="true">／</span>
          料金のご質問は <LineLink place="pricing-hero" variant="text">LINEで聞く</LineLink>
        </p>
      </PageHero>

      {blocks.map((block, i) => (
        <section key={block.key} id={'price-' + block.key} className={'section-pad' + (i === 0 ? ' price-first' : '')} style={{ scrollMarginTop: 80, borderTop: i > 0 ? '1px solid var(--border)' : undefined, background: i % 2 === 1 ? 'var(--bg-2)' : undefined, borderBottom: i % 2 === 1 ? '1px solid var(--border)' : undefined }}>
          <div className="container">
            <div className="row" style={{ marginBottom: 32, justifyContent: 'space-between', alignItems: 'flex-end' }}>
              <h2 className="display-m">{block.title}</h2>
              {block.to && <Button variant="text" to={block.to} nav={onNavigate}>{block.link}<Icon name="arrow-right" size={13}/></Button>}
            </div>
            {block.body}
          </div>
        </section>
      ))}

      <ExtraContent blocks={PRICING_EXTRA} onNavigate={onNavigate}/>

      {/* 納品バナー 09: 料金ページ下部の資料導線 (/guidebook) */}
      <GuidebookLead onNavigate={onNavigate}/>

      <CTAStrip onContact={onContact} onNavigate={onNavigate} title="プランの組み合わせ、ご相談ください。"/>
    </main>
  );
}

// ============================================================
// DIAGNOSIS (詳細無料診断)
// ============================================================
function DiagnosisPage({ onNavigate, onContact }) {
  return (
    <main className="page-fade">
      <Breadcrumb items={[{ label: "トップ", id: "top" }, { label: "無料診断", id: "diagnostic" }, { label: "サイト無料診断 (詳細)" }]} onNavigate={onNavigate}/>
      <PageHero
        eyebrow="DIAGNOSIS / サイト無料診断"
        title={<>現状の課題を、<br/>30項目で可視化。</>}
        lede="Nortiq 独自の30項目チェックリストで、現状の Web サイトを多面的に分析。診断レポート (PDF) を3営業日以内に無料でお送りします。"
        badges={["完全無料", "3営業日以内に納品", "30項目 / 8カテゴリー"]}
        onContact={() => onContact('diagnosis')}
        ctaLabel="診断を申し込む"
      />
      <section className="section-pad">
        <div className="container">
          <SectionHead eyebrow="CHECKLIST / 診断項目" title="診断する 8 つのカテゴリー" align="center"/>
          <div className="grid-4">
            {[
              { t: "ユーザビリティ", n: "5項目" },
              { t: "SEO 内部対策", n: "5項目" },
              { t: "Core Web Vitals", n: "3項目" },
              { t: "アクセシビリティ", n: "4項目" },
              { t: "コンバージョン設計", n: "4項目" },
              { t: "セキュリティ", n: "3項目" },
              { t: "ブランド一貫性", n: "3項目" },
              { t: "競合比較", n: "3項目" },
            ].map((it, i) => (
              <div key={i} className="card" style={{ textAlign: 'center', padding: 32 }}>
                <div className="num" style={{ fontSize: 32, fontWeight: 600, color: 'var(--accent)', marginBottom: 8 }}>{String(i + 1).padStart(2, '0')}</div>
                <h3 style={{ fontSize: 16, fontWeight: 500, margin: 0, marginBottom: 8 }}>{it.t}</h3>
                <p className="small text-mono" style={{ color: 'var(--text-3)' }}>{it.n}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="section-pad" style={{ background: 'var(--bg-2)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <SectionHead eyebrow="DELIVERABLE / 納品物" title="診断レポート (PDF・約30ページ)"/>
          <div className="grid-2" style={{ gap: 48, alignItems: 'center' }}>
            <Placeholder label="Report" caption="diagnosis-report.pdf" aspect="4/3"/>
            <div className="stack-m">
              <div className="row" style={{ gap: 12 }}><span className="text-accent"><Icon name="check" size={18} stroke={2}/></span><span style={{ fontSize: 15 }}>カテゴリー別スコア (10点満点)</span></div>
              <div className="row" style={{ gap: 12 }}><span className="text-accent"><Icon name="check" size={18} stroke={2}/></span><span style={{ fontSize: 15 }}>競合 3 社との比較</span></div>
              <div className="row" style={{ gap: 12 }}><span className="text-accent"><Icon name="check" size={18} stroke={2}/></span><span style={{ fontSize: 15 }}>優先度別の改善提案</span></div>
              <div className="row" style={{ gap: 12 }}><span className="text-accent"><Icon name="check" size={18} stroke={2}/></span><span style={{ fontSize: 15 }}>概算改善コスト</span></div>
              <div className="row" style={{ gap: 12 }}><span className="text-accent"><Icon name="check" size={18} stroke={2}/></span><span style={{ fontSize: 15 }}>30 分の無料レビュー MTG (オプション)</span></div>
            </div>
          </div>
        </div>
      </section>
      <CDCards title={DIAGNOSIS_CONTENT.categories.title} sub={DIAGNOSIS_CONTENT.categories.sub} items={DIAGNOSIS_CONTENT.categories.items}/>

      <CTAStrip onContact={() => onContact('diagnosis')} title="3営業日後、レポートが届きます。" sub="フォーム送信から3営業日以内に、診断レポート (PDF) をメールでお送りします。"/>
    </main>
  );
}

// ============================================================
// QUICK DIAGNOSIS (1分診断)
// ============================================================
function QuickDiagnosisPage({ onNavigate, onContact }) {
  const [step, setStep] = React.useState(0);
  const [answers, setAnswers] = React.useState({});
  const questions = [
    { id: 'industry', q: "業種を教えてください", options: ["クリニック・医療", "不動産", "建築・工務店", "人材", "小売 / EC", "AIスタートアップ", "その他"] },
    { id: 'team', q: "サイト運用の人数規模は?", options: ["専任なし (兼任のみ)", "1名", "2〜3名", "4名以上"] },
    { id: 'pain', q: "今いちばん困っていることは?", options: ["問い合わせが少ない", "ブログ更新が止まる", "デザインが古い", "AI活用したい", "DXを進めたい"] },
    { id: 'budget', q: "想定予算レンジは?", options: ["〜50万円", "50〜150万円", "150〜500万円", "500万円〜", "未定"] },
  ];
  const setAns = (val) => {
    setAnswers({ ...answers, [questions[step].id]: val });
    setTimeout(() => {
      if (step < questions.length - 1) setStep(step + 1);
      else setStep(questions.length);
    }, 200);
  };
  const reset = () => { setStep(0); setAnswers({}); };
  return (
    <main className="page-fade">
      <Breadcrumb items={[{ label: "トップ", id: "top" }, { label: "無料診断", id: "diagnostic" }, { label: "クイック診断" }]} onNavigate={onNavigate}/>
      <PageHero
        eyebrow="QUICK / クイック診断"
        title={<>1分で、<br/>次の一手がわかる。</>}
        lede="4つの質問に答えるだけ。Nortiq Labs が推奨するサービスプランを、その場でご提案します。"
        badges={["所要 1 分", "4 質問", "詳細診断にもつなげられます"]}
        onContact={onContact}
      />
      <section className="section-pad">
        <div className="container" style={{ maxWidth: 720 }}>
          {step < questions.length ? (
            <div className="card" style={{ padding: 48 }}>
              <div className="row" style={{ justifyContent: 'space-between', marginBottom: 32 }}>
                <span className="step-num">QUESTION / {String(step + 1).padStart(2, '0')} OF {String(questions.length).padStart(2, '0')}</span>
                <div style={{ flex: 1, marginLeft: 24, height: 4, background: 'var(--bg-2)', borderRadius: 2, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${((step + 1) / questions.length) * 100}%`, background: 'var(--accent)', transition: 'width 300ms' }}></div>
                </div>
              </div>
              <h3 className="display-s" style={{ marginBottom: 32 }}>{questions[step].q}</h3>
              <div className="stack-m">
                {questions[step].options.map((o) => (
                  <button key={o} onClick={() => setAns(o)} className="quick-opt">
                    {o}<Icon name="arrow-right" size={14}/>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="card" style={{ padding: 48, textAlign: 'center' }}>
              <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'color-mix(in srgb, var(--accent) 14%, transparent)', color: 'var(--accent)', display: 'grid', placeItems: 'center', margin: '0 auto 24px' }}>
                <Icon name="check" size={24} stroke={1.8}/>
              </div>
              <h3 className="display-s" style={{ marginBottom: 16 }}>診断結果</h3>
              <p className="lede" style={{ marginBottom: 24 }}>
                {answers.pain === "ブログ更新が止まる" ? "AIチャットボットの導入が最優先です。" :
                 answers.pain === "DXを進めたい" ? "DX・ML サービスのご提案が適しています。" :
                 "Web制作からの段階的なアプローチをおすすめします。"}
              </p>
              <div style={{ background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 24, marginBottom: 32, textAlign: 'left' }}>
                <p className="small text-mono" style={{ color: 'var(--text-3)', marginBottom: 12 }}>YOUR ANSWERS</p>
                {Object.entries(answers).map(([k, v]) => (
                  <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: 13 }}>
                    <span style={{ color: 'var(--text-3)' }}>{questions.find(q => q.id === k).q}</span>
                    <span style={{ color: 'var(--text)' }}>{v}</span>
                  </div>
                ))}
              </div>
              <div className="row" style={{ justifyContent: 'center', gap: 12 }}>
                <Button variant="primary" onClick={onContact} arrow>詳細相談する</Button>
                <Button variant="ghost" onClick={reset}>もう一度診断する</Button>
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

// ============================================================
// SUBSIDY (補助金活用相談)
// ============================================================
// 2026-12 更新: 以前は旧IT導入補助金の古い枠 (通常枠A/B・デジタル化基盤) を載せていたが、
// 当社は IT導入支援事業者に未登録で、下の「正直な前提」(SUBSIDY_CONTENT.honest) と食い違っていた。
// 当社の仕事 (HP制作・システム開発) で実際に使われやすい2制度を先に出す。
// 数字は公式の公募要領・ミラサポplusで確認したもの。公募回が変わったら必ず見直す。
function SubsidyPage({ onNavigate, onContact }) {
  return (
    <main className="page-fade">
      <Breadcrumb items={[{ label: "トップ", id: "top" }, { label: "補助金活用相談" }]} onNavigate={onNavigate}/>
      <PageHero
        eyebrow="SUBSIDY / 補助金を活用した Web・システム導入"
        title={<>補助金を活用した<br/>Web・システム導入のご相談。</>}
        lede="ホームページ制作なら小規模事業者持続化補助金、業務システム・AIの開発なら省力化投資補助金など、使える可能性のある制度をご案内します。"
        badges={["補助金活用のご相談", "見積書・仕様書の作成対応", "初回相談無料"]}
        onContact={() => onContact('subsidy')}
        ctaLabel="補助金の使い方を相談する"
      />
      <section className="section-pad">
        <div className="container">
          <SectionHead eyebrow="OVERVIEW / 使われやすい制度" title="当社の仕事で使われやすい2つの制度"/>
          <p className="lede" style={{ maxWidth: 820, margin: '0 auto 32px' }}>
            ホームページ制作とシステム開発で、実際に検討されることが多い国の制度です。補助上限・補助率は公募回ごとに変わるため、下記は2026年12月時点の公募要領・公式情報にもとづく目安です。
          </p>
          <div className="grid-2">
            <SubsidyCard
              tl="小規模事業者持続化補助金"
              amount="50"
              unit="万円 (通常枠の上限)"
              rate="2/3 補助"
              desc="ホームページ制作に使われやすい制度です。第20回の公募要領では、ウェブサイト関連費は補助金額で30万円が上限で、ウェブサイト関連費だけでは申請できません (チラシ・展示会など他の販路開拓の経費と一緒に申請します)。賃上げ・インボイスの特例で上限が上がります。"
            />
            <SubsidyCard
              tl="中小企業省力化投資補助金 (一般型)"
              amount="750〜"
              unit="万円 (従業員5名以下の上限)"
              rate="1/2 補助 (小規模事業者は 2/3)"
              desc="人手不足を補う設備・システムの導入向けです。カタログにない、オーダーメイドのシステムも対象になります。上限は従業員数で変わります。単純なコーポレートサイト制作は対象になりにくい制度です。"
            />
          </div>
          <p className="small" style={{ color: 'var(--text-3)', maxWidth: 820, margin: '24px auto 0', lineHeight: 1.8 }}>
            ※ 当社は IT導入支援事業者に未登録のため、「デジタル化・AI導入補助金」(旧IT導入補助金) の申請支援はできません。持続化補助金・省力化投資補助金では、申請に必要な見積書・仕様書の作成に対応します。採択は保証できず、発注・着手は交付決定のあとが原則です。最新の制度内容は必ず公募要領でご確認ください。
          </p>
          <p className="small" style={{ color: 'var(--text-3)', maxWidth: 820, margin: '8px auto 0', lineHeight: 1.8 }}>
            出典: <a href="https://r6.jizokukahojokin.info/" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)' }}>小規模事業者持続化補助金 (商工会議所地区) 公式サイト</a>
            ・<a href="https://mirasapo-plus.go.jp/hint/33912/" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)' }}>ミラサポplus「中小企業省力化投資補助金［一般型］」</a>
          </p>
        </div>
      </section>
      <SubsidySections onNavigate={onNavigate} onContact={onContact}/>

      <CTAStrip onContact={() => onContact('subsidy')} title="補助金を使った制作・開発について、相談しませんか。"/>
    </main>
  );
}

function SubsidyCard({ tl, amount, unit, rate, desc, featured }) {
  return (
    <div className={`card${featured ? '' : ''}`} style={featured ? { borderColor: 'var(--accent)', background: 'color-mix(in srgb, var(--accent) 5%, var(--surface))' } : {}}>
      <h3 style={{ fontSize: 20, fontWeight: 600, margin: 0, marginBottom: 16, letterSpacing: '-0.01em' }}>{tl}</h3>
      <div className="num" style={{ fontSize: 38, fontWeight: 600, color: 'var(--text)', letterSpacing: '-0.02em' }}>{amount}<sub style={{ fontSize: 14, color: 'var(--text-3)', marginLeft: 4, fontWeight: 500 }}>{unit}</sub></div>
      <div className="tag" style={{ marginTop: 12, marginBottom: 16, color: 'var(--accent)', borderColor: 'var(--accent)' }}>{rate}</div>
      <p className="body" style={{ fontSize: 13, margin: 0 }}>{desc}</p>
    </div>
  );
}

function ProcessStep({ title, desc, n }) {
  return (
    <li className="process-item">
      <div className="process-num text-mono">{n ? <span>STEP {n}</span> : null}</div>
      <div>
        <h3 style={{ fontSize: 19, fontWeight: 500, margin: 0, marginBottom: 8 }}>{title}</h3>
        <p className="body" style={{ fontSize: 14, margin: 0 }}>{desc}</p>
      </div>
    </li>
  );
}

// ============================================================
// GUIDEBOOK
// ============================================================
function GuidebookPage({ onNavigate, onContact }) {
  return (
    <main className="page-fade">
      <Breadcrumb items={[{ label: "トップ", id: "top" }, { label: "サービス紹介資料" }]} onNavigate={onNavigate}/>
      <PageHero
        eyebrow="SALES DECK / サービス紹介資料"
        title={<>成果につながる、<br/>コーポレートサイトを。</>}
        lede="Nortiq Labs のWeb制作サービスをまとめた営業資料 (PDF・全9ページ)。制作の進め方・実績・料金プラン・制作の流れまで、これ一冊でご確認いただけます。"
        badges={["全9ページ", "無料DL", "Web制作 / DX"]}
        onContact={onContact}
        ctaLabel="資料を無料DLする"
        visual={{ id: 'guidebook-hero', base: 'assets/banners/09_guidebook_1x1', alt: 'サービス紹介資料 (2026年版・PDF) の冊子とタブレット表示、資料を読む赤いマスコット。無料ダウンロード' }}
      />
      <section className="section-pad">
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 48, alignItems: 'flex-start' }}>
            <div className="guidebook-viewer">
              <iframe
                src="assets/Nortiq_Service_Deck.pdf#view=FitH"
                title="Nortiq Labs サービス紹介資料 (全9ページ)"
                loading="lazy"
              />
            </div>
            <div>
              <h3 className="display-s" style={{ marginBottom: 24 }}>掲載内容</h3>
              <ol style={{ paddingLeft: 16, lineHeight: 2.2, fontSize: 15 }}>
                <li>よくある課題 — 今のサイト、こんな状態になっていませんか</li>
                <li>制作サービス — 設計から公開、その後の運用まで</li>
                <li>制作実績・ポートフォリオ — 数字と事例</li>
                <li>料金プラン — {NORTIQ_PRICING.web.plans.map((p) => p.name).join(' / ')}</li>
                <li>制作の流れ — お問い合わせから最短で</li>
                <li>成果の声</li>
                <li>無料相談のご案内</li>
              </ol>
              <div className="row" style={{ marginTop: 32, gap: 16, flexWrap: 'wrap' }}>
                <a className="btn btn-primary btn-lg" href="assets/Nortiq_Service_Deck.pdf" download>
                  <Icon name="arrow-down" size={16}/>無料ダウンロード (PDF)
                </a>
                <a className="btn btn-ghost btn-lg" href="assets/Nortiq_Service_Deck.pdf" target="_blank" rel="noopener">
                  別タブで全文を読む<Icon name="arrow-right" size={14}/>
                </a>
              </div>
              <p className="small text-mono" style={{ color: 'var(--text-3)', marginTop: 16 }}>PDF · 全9ページ · 約3.4MB</p>
              {/* PDF はリポジトリの外で作る画像PDFで、サイトの料金表 (NORTIQ_PRICING) と同時には直せない。
                  金額の正は /pricing だと分かるよう、料金ページへの導線を置く。 */}
              <p className="small" style={{ color: 'var(--text-3)', marginTop: 8 }}>最新の料金は<a {...navProps('pricing', onNavigate)} style={{ color: 'var(--accent)', cursor: 'pointer' }}>料金プランのページ</a>でご確認いただけます（{NORTIQ_PRICING.taxNote}）。</p>
            </div>
          </div>
        </div>
      </section>
      <section className="section-pad" style={{ background: 'var(--bg-2)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <SectionHead eyebrow="SERVICE GUIDES / サービス別の資料" title="サービスごとの資料も、無料でご覧いただけます。" lede="検討中のサービスに合わせてお選びください。PDF をそのまま開くか、ダウンロードできます。"/>
          <div className="grid-3">
            {SALES_DECKS.map((d) => (
              <div key={d.file} className="card" style={{ display: 'flex', flexDirection: 'column' }}>
                <p className="small text-mono" style={{ color: 'var(--text-3)', marginBottom: 8 }}>{d.tag}</p>
                <h3 style={{ fontSize: 18, fontWeight: 600, margin: 0, marginBottom: 12, lineHeight: 1.5 }}>{d.title}</h3>
                <p className="small text-mono" style={{ color: 'var(--text-3)', margin: 0, marginBottom: 20 }}>PDF · 全{d.pages}ページ · 約{d.size}</p>
                <div className="row" style={{ marginTop: 'auto', gap: 12, flexWrap: 'wrap' }}>
                  <a className="btn btn-primary" href={'assets/decks/' + d.file} target="_blank" rel="noopener">資料を開く<Icon name="arrow-right" size={14}/></a>
                  <a className="btn btn-ghost" href={'assets/decks/' + d.file} download><Icon name="arrow-down" size={14}/>ダウンロード</a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <CDCards title={GUIDEBOOK_CONTENT.who.title} sub={GUIDEBOOK_CONTENT.who.sub} items={GUIDEBOOK_CONTENT.who.items}/>
      <CDSteps title={GUIDEBOOK_CONTENT.after.title} sub={GUIDEBOOK_CONTENT.after.sub} items={GUIDEBOOK_CONTENT.after.items}/>
      <CDFaq title="よくある質問" items={GUIDEBOOK_CONTENT.faqs}/>
      <CTAStrip onContact={onContact}/>
    </main>
  );
}

// ============================================================
// COLUMN (記事一覧)
// ============================================================
function ColumnPage({ onNavigate, onContact }) {
  const articles = listedArticles();
  const cats = ['すべて', ...Array.from(new Set(articles.map(a => a.category)))];
  // 2026-12: /column?cat=AI活用 で、そのカテゴリを選んだ状態で開く (記事ページのカテゴリのタグの行き先)。
  // 最初の描画は「すべて」にしておき、表示後に切り替える (プリレンダ済みHTMLと最初の描画を同じにするため)。
  const [cat, setCat] = React.useState('すべて');
  React.useEffect(() => {
    try {
      const q = new URLSearchParams(window.location.search).get('cat');
      if (q && cats.includes(q)) setCat(q);
    } catch (e) {}
  }, []);
  // 2026-12 (INP 対策): 一覧は300本を超える。カテゴリを押した瞬間はボタンの見た目だけを変え、一覧の描き直しは後に回す
  // (useDeferredValue)。カード群は useMemo でまとめ、カテゴリが変わらない再描画では描き直さない。
  const shownCat = React.useDeferredValue(cat);
  const shown = shownCat === 'すべて' ? articles : articles.filter(a => a.category === shownCat);
  const cards = React.useMemo(() => shown.map((a) => (
    <a key={a.slug} className="article-card" style={{ cursor: 'pointer' }} {...navProps('article-' + a.slug, onNavigate)}>
      <ArticleCover article={a}/>
      <div className="article-meta">
        <span style={{ color: 'var(--accent)' }}>{a.category}</span>
        <span className="article-meta-sep">·</span>
        <span>{a.date}</span>
        {a.updated && a.updated !== a.date && (
          <>
            <span className="article-meta-sep">·</span>
            <span>{a.updated} 更新</span>
          </>
        )}
        <span className="article-meta-sep">·</span>
        <span>{a.read} read</span>
      </div>
      <h3 className="article-title">{a.title}</h3>
    </a>
  )), [shownCat, articles.length]);
  return (
    <main className="page-fade">
      <Breadcrumb items={[{ label: "トップ", id: "top" }, { label: "コラム / 技術ブログ" }]} onNavigate={onNavigate}/>
      <PageHero
        eyebrow="COLUMN / コラム・技術ブログ"
        title={<>技術と DX の<br/>現場から。</>}
        lede="Nortiq Labs が執筆する、調査データに基づく技術ブログとコラム。AI・SEO・DX・業種別の実務知見をお届けします。"
        badges={["DX観察記", "技術解説", "業種別", "AI 活用"]}
        onContact={onContact}
        ctaLabel="新着メルマガを購読"
      />
      <section className="section-pad">
        <div className="container">
          <div className="row" style={{ marginBottom: 32, gap: 8, flexWrap: 'wrap' }}>
            {cats.map((c) => (
              <button key={c} className="kw-pill" aria-pressed={cat === c} onClick={() => setCat(c)} style={cat === c ? { borderColor: 'var(--accent)', color: 'var(--accent)', fontWeight: 700, boxShadow: 'inset 0 -2px 0 var(--accent)' } : {}}>{c}</button>
            ))}
          </div>
          <div className="grid-3" style={{ gap: 32 }}>
            {cards}
          </div>
        </div>
      </section>
      <CTAStrip onContact={onContact}/>
    </main>
  );
}

// ============================================================
// COMPANY (会社概要)
// ============================================================
// 2026-12: 並びを変え、欄を足した (docs/seo-clarity-2026-12.md)。
// Clarity (過去30日): /company は3番目に見られているページで、PC 27表示に41クリックと一番押されている。押されているのは
// 資料請求フォームの入力欄だった。広告LPでも、クリックの3分の1が「会社概要」「運営会社」。会社を確かめてから問い合わせる
// 流れなので、確かめたい順に並べ (基本情報 → 取引先 → 作ったもの → 沿革)、最後はボタンではなくフォームそのものを置く。
// 足した事実は、広告LP (/lp/system) の運営会社欄にすでに載せているものだけ。電話番号は本サイトに載せていない。
const COMPANY_CLIENTS = [
  { name: '京環メンテナンス株式会社', word: '京環メンテナンス' },
  { name: '亜細亜交流事業協同組合', logo: 'loop', w: 176, h: 180 },
  { name: '株式会社リフィナス', logo: 'refinas', w: 560, h: 160 },
  { name: 'アンティークショップ猛虎（Taketora）', logo: 'taketora', w: 181, h: 180 },
  { name: 'ゴールドキューブ株式会社', word: 'GOLD CUBE' },
  { name: '株式会社PLEAST', logo: 'pleast', w: 515, h: 110 },
  { name: 'COCOPA RESORT CLUB', logo: 'cocopa', w: 477, h: 120 },
  { name: 'RAKUYU-Z工法協会', logo: 'rakuyu', w: 649, h: 110 },
];
// 企業名は出さず、業種と作ったものだけを書く (広告LPと同じ)。
const COMPANY_BUILT = [
  ['運送業', '運送の受発注アプリ'],
  ['建設・工事', '材料の発注アラート・自動発注アプリ'],
  ['リユース店', 'AI在庫登録のiPadアプリ'],
  ['人材・キャリア', 'OB・OG訪問型のマッチングプラットフォーム'],
  ['協同組合', 'AI投稿アシスタント'],
  ['設備保守・小売', '電話の一次対応AI'],
  ['撮影・映像', 'DVD・Blu-ray販売の専用ECサイト'],
  ['フィットネスジム', '多店舗の店舗ページを出し分ける仕組み'],
];
function CompanyPage({ onNavigate, onContact }) {
  return (
    <main className="page-fade">
      <Breadcrumb items={[{ label: "トップ", id: "top" }, { label: "会社概要" }]} onNavigate={onNavigate}/>
      <PageHero
        eyebrow="COMPANY / 会社概要"
        title={<>Nortiq Labs、<br/>と申します。</>}
        lede="京都を拠点に、中小企業のホームページ制作、業務システム開発、AI 導入を行っています。"
        badges={["設立 2026年7月", "本社 京都市中京区", "全国オンライン対応"]}
        onContact={onContact}
        ctaLabel="お問い合わせ"
        subCta="チーム紹介"
        subCtaTo="staff"
        nav={onNavigate}
        watermark="ABOUT"
        pageNo="04"
        compact
      />

      <section className="section-pad">
        <div className="container">
          <div className="section-head">
            <h2 className="section-title fadein">基本情報</h2>
            <p className="section-sub fadein">OVERVIEW</p>
          </div>
          <dl className="company-table">
            {[
              ["商号", "NORTIQLAB株式会社（ブランド表記: Nortiq Labs／読み: ノーティックラボ）"],
              ["法人番号", "6130001082671"],
              ["設立", "2026年7月7日（2025年より個人事業として活動）"],
              ["所在地", "〒604-0012 京都府京都市中京区竪大恩寺町751 シュデン二条201"],
              ["資本金", "100 万円"],
              ["事業内容", "ホームページ制作 / 業務システム開発 / AI チャットボット開発 / 自社プロダクト開発"],
              ["体制", <>3名です。最初のご相談から開発、公開後の保守まで、開発者本人が対応します。
                <ul className="company-roles">
                  <li>代表：相談の窓口・要件定義・設計・開発・保守</li>
                  <li>データサイエンティスト：AIの組み込み、統計・機械学習のモデル</li>
                  <li>エンジニア：設計と実装、セキュリティ</li>
                </ul>
                <a className="company-inline-link" {...navProps('staff', onNavigate)}>チーム紹介を見る<Icon name="arrow-right" size={12}/></a></>],
              ["対応エリア", "京都を拠点に、全国のお客様にオンラインで対応しています。"],
              ["連絡の方法", "LINE、メール、オンライン会議。営業日24時間以内に最初の返信をします。"],
              ["インボイス", "適格請求書発行事業者の登録はありません"],
              ["お問い合わせ", <>このページ下部の<a className="company-inline-link" href="#company-contact">フォーム</a>、または info@nortiqlab.com</>],
            ].map(([k, v]) => (
              <div key={k} className="company-row">
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="section-pad" style={{ background: 'var(--bg-2)' }}>
        <div className="container">
          <div className="section-head">
            <h2 className="section-title fadein">ご依頼いただいた企業・団体</h2>
            <p className="section-sub fadein">CLIENTS（一部）</p>
          </div>
          <ul className="co-clients">
            {COMPANY_CLIENTS.map((c) => (
              <li key={c.name} className="co-client">
                <span className="co-client-logo">
                  {c.logo
                    ? <img src={'/assets/lp/system/logos/' + c.logo + '.png'} width={c.w} height={c.h} alt={c.name + 'のロゴ'} loading="lazy" decoding="async"/>
                    : <span className="co-client-word" aria-hidden="true">{c.word}</span>}
                </span>
                <span className="co-client-name">{c.name}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          <div className="section-head">
            <h2 className="section-title fadein">これまでに開発したもの</h2>
            <p className="section-sub fadein">WORKS</p>
          </div>
          <ul className="co-built">
            {COMPANY_BUILT.map(([tag, t]) => (
              <li key={t}><span className="co-built-tag">{tag}</span><span>{t}</span></li>
            ))}
          </ul>
          <div className="row" style={{ marginTop: 28, gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button variant="ghost" to={'works'} nav={onNavigate}><Icon name="grid" size={14}/>ホームページの制作実績を見る</Button>
            <a className="btn btn-ghost" href="/lp/system">業務システム開発のページを見る<Icon name="arrow-right" size={14}/></a>
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="section-pad" style={{ background: 'var(--bg-2)' }}>
        <div className="container">
          <div className="section-head">
            <h2 className="section-title fadein">沿革</h2>
            <p className="section-sub fadein">HISTORY</p>
          </div>
          <ol className="timeline" style={{ maxWidth: 900, margin: '0 auto' }}>
            <li className="timeline-item fadein">
              <div className="timeline-date">2025</div>
              <div className="timeline-content">
                <h3>事業開始</h3>
                <p>日本の中小企業向け DX 支援を専門に、京都で事業を開始。</p>
              </div>
            </li>
            <li className="timeline-item fadein" data-delay="80">
              <div className="timeline-date">2025</div>
              <div className="timeline-content">
                <h3>3 段階ファネル (Web → AI → DX) を確立</h3>
                <p>地域密着型クリニックのリニューアル等を起点に、Web 制作から AI・DX へ段階的に伴走する支援モデルを形成。</p>
              </div>
            </li>
            <li className="timeline-item fadein" data-delay="160">
              <div className="timeline-date">2025〜2026</div>
              <div className="timeline-content">
                <h3>ブログボット（AI投稿アシスタント）開発 / 業種横断で支援拡大</h3>
                <p>WordPress ブログ更新を AI で支援する内製プロダクトを開発。クリニック・不動産・建築・人材・小売・AIスタートアップ等、累計 {NORTIQ_STATS.clients} 社の制作・DX 支援を展開。</p>
              </div>
            </li>
            <li className="timeline-item fadein" data-delay="240">
              <div className="timeline-date">2026</div>
              <div className="timeline-content">
                <h3>自社プロダクトの研究開発を本格化</h3>
                <p>VetoNet (AI agent security) とテニスフォーム分析 SaaS の研究開発を進め、技術検証の成果を商用案件にフィードバック。</p>
              </div>
            </li>
            <li className="timeline-item fadein" data-delay="320">
              <div className="timeline-date">2026.07</div>
              <div className="timeline-content">
                <h3>NORTIQLAB株式会社 設立</h3>
                <p>法人化し、NORTIQLAB株式会社として京都市中京区に設立。</p>
              </div>
            </li>
          </ol>
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          <div className="section-head">
            <h2 className="section-title fadein">アクセス</h2>
            <p className="section-sub fadein">ACCESS</p>
          </div>
          <div style={{ textAlign: 'center' }}>
            <p className="body" style={{ marginBottom: 16 }}>
              〒604-0012 京都府京都市中京区竪大恩寺町751 シュデン二条201
            </p>
            <p className="small" style={{ color: 'var(--text-3)' }}>
              ご相談はオンラインで承ります。ご来社の際は事前にご連絡ください。
            </p>
          </div>
        </div>
      </section>

      {/* 2026-11: 会社概要は最後まで読まれている (Clarity: PC 14表示のうち64%が最下部まで)。信用を確かめた人の出口。
          2026-12: ボタン (モーダルを開く) ではなく、フォームそのものを置いた。入力はこのページで一番されている。 */}
      <section id="company-contact" className="section-pad" style={{ background: 'var(--bg-2)', scrollMarginTop: 80 }}>
        <div className="container" style={{ maxWidth: 920 }}>
          <div className="section-head">
            <h2 className="section-title fadein">ご相談・資料請求</h2>
            <p className="section-sub fadein">CONTACT</p>
            <p className="lede fadein" style={{ margin: '24px auto 0' }}>
              初回のご相談は無料です。営業日24時間以内に、開発者本人からご返信します。
            </p>
          </div>
          <BigInlineForm/>
          <div className="row" style={{ marginTop: 20, gap: 12, justifyContent: 'center', flexWrap: 'wrap', alignItems: 'center' }}>
            <span className="small" style={{ color: 'var(--text-2)' }}>入力が手間な方は</span>
            <LineLink place="company" variant="ghost">LINEで相談する</LineLink>
          </div>
        </div>
      </section>
    </main>
  );
}

// ============================================================
// STAFF
// ============================================================
function StaffPage({ onNavigate, onContact }) {
  const members = [
    { role: "Founder", name: "代表", desc: "日本の中小企業向け DX 支援を起業。事業全体と顧客並走の責任者。", tags: ["AI Engineering", "Full-stack", "JP / EN"] },
    { role: "CTO · Computer Scientist", name: "Takenosuke", desc: "計算理論・分散システムが専門。自社プロダクト VetoNet (AI Security) とテニスフォーム分析 SaaS の開発主担当 兼 CTO。", tags: ["Distributed", "Security", "Rust"], img: "assets/staff-cto.jpg" },
    { role: "Data Scientist", name: "Ashwin", desc: "AI のコア部分を担うデータサイエンティスト。統計モデリングと ML 実装のエキスパートとして、分析基盤の設計から実装までを牽引。", tags: ["Statistics", "ML Core", "MLOps"], img: "assets/staff-ds.jpg" },
  ];
  return (
    <main className="page-fade">
      <Breadcrumb items={[{ label: "トップ", id: "top" }, { label: "チーム / スタッフ" }]} onNavigate={onNavigate}/>
      <PageHero
        eyebrow="STAFF / チーム"
        title={<>専門家が、<br/>専門家として並走する。</>}
        lede="Founder / CTO・Computer Scientist / Data Scientist — 各領域のプロが、お客様1社にチーム編成で並走します。"
        badges={["オンライン中心", "全国対応"]}
        onContact={onContact}
      />
      <section className="section-pad">
        <div className="container">
          <div className="grid-3" style={{ gap: 24 }}>
            {members.map((m, i) => (
              <div key={i} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <Placeholder label={m.img ? "" : m.role.split(" · ")[0]} caption="" aspect="3/4" src={m.img} alt={`Nortiq Labs ${m.role} ${m.name}`}/>
                <div style={{ padding: 24 }}>
                  <p className="small text-mono" style={{ color: 'var(--text-3)', marginBottom: 4 }}>{m.role}</p>
                  <h3 style={{ fontSize: 19, fontWeight: 600, margin: 0, marginBottom: 12, letterSpacing: '-0.01em' }}>{m.name}</h3>
                  <p className="body" style={{ fontSize: 13, margin: 0, marginBottom: 16 }}>{m.desc}</p>
                  <div className="row-tight" style={{ gap: 8 }}>
                    {m.tags.map(t => <span key={t} className="tag" style={{ background: 'var(--bg-2)', fontSize: 10 }}>{t}</span>)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <CTAStrip onContact={onContact} onNavigate={onNavigate}/>
    </main>
  );
}

// ============================================================
// SITEMAP — full IA proof
// ============================================================
function SitemapPage({ onNavigate, onContact }) {
  return (
    <main className="page-fade">
      <Breadcrumb items={[{ label: "トップ", id: "top" }, { label: "サイトマップ" }]} onNavigate={onNavigate}/>
      <PageHero
        eyebrow="SITEMAP"
        title="サイトマップ"
        lede="Nortiq Labs サイト内の全ページをご案内します。"
        onContact={onContact}
      />
      <section className="section-pad">
        <div className="container">
          <div className="sitemap-grid">
            <SitemapCol heading="トップ" onNavigate={onNavigate} links={[{ id: 'top', label: 'トップ' }]}/>
            <SitemapCol heading="サービス" onNavigate={onNavigate} links={[
              { id: 'web', label: 'ホームページ制作' },
              { id: 'chatbot', label: 'AIチャットボット' },
              { id: 'phone-ai', label: '電話AI' },
              { id: 'dx', label: '業務システム・AI開発' },
              { id: 'lp-system', label: '業務システム開発の依頼・費用', href: '/lp/system' },
              { id: 'feature-lpo', label: 'LP制作 / LPO' },
              { id: 'feature-recruit', label: '採用専門サイト' },
              { id: 'feature-analytics', label: 'アクセス解析カスタム実装' },
            ]}/>
            <SitemapCol heading="自社プロダクト" onNavigate={onNavigate} links={[
              { id: 'product-vetonet', label: 'VetoNet (AI Security)' },
              { id: 'product-wpchat', label: 'ブログボット（AI投稿アシスタント）' },
              { id: 'product-tennis', label: 'Tennis フォームチェック' },
            ]}/>
            <SitemapCol heading="業種ソリューション" onNavigate={onNavigate} links={[
              { id: 'solution-clinic', label: 'クリニック・医療' },
              { id: 'solution-realty', label: '不動産' },
              { id: 'solution-build',  label: '建築・工務店' },
              { id: 'solution-hr',     label: '人材' },
              { id: 'solution-retail', label: '小売 / EC' },
            ]}/>
            <SitemapCol heading="特設ページ" onNavigate={onNavigate} links={[
              { id: 'lp-kanri-dantai', label: '監理団体・登録支援機関向け', href: '/service/kanri-dantai' },
              { id: 'lp-recruit-site', label: '建設・運送・介護の採用サイト', href: '/service/recruit-site' },
              { id: 'lp-security', label: '脆弱性診断・セキュリティ保守', href: '/security' },
              { id: 'lp-automation', label: 'ひと業務AI（1業務自動化サブスク）', href: '/automation' },
              { id: 'lp-x-autopilot', label: 'X運用の自動化（導入・保守）', href: '/x-autopilot' },
              { id: 'lp-tools', label: '無料ツール（概算見積・AI診断・手作業コスト・AIリスク診断・帳票読み取り）', href: '/tools' },
              { id: 'lp-tools-invoice', label: '請求書・見積書・納品書メーカー', href: '/tools/invoice' },
              { id: 'lp-tools-payment-match', label: '入金消し込み照合', href: '/tools/payment-match' },
              { id: 'lp-tools-timecard', label: 'タイムカード集計・残業時間計算表', href: '/tools/timecard' },
              { id: 'lp-tools-stocktake', label: '棚卸差異チェック', href: '/tools/stocktake' },
              { id: 'lp-tools-cover-letter', label: '送付状メーカー', href: '/tools/cover-letter' },
              { id: 'lp-tools-order-summary', label: '注文集計表・出荷指示書メーカー', href: '/tools/order-summary' },
              { id: 'lp-tools-address-list', label: '宛先リスト整形（送り状用CSV）', href: '/tools/address-list' },
              { id: 'lp-tools-list-dedupe', label: '名簿の重複チェック・表記ゆれ整形', href: '/tools/list-dedupe' },
              { id: 'lp-tools-booking-sheet', label: '予約表メーカー', href: '/tools/booking-sheet' },
              { id: 'lp-tools-daily-report', label: '作業日報メーカー', href: '/tools/daily-report' },
              { id: 'lp-tools-monthly-billing', label: '締め請求書メーカー', href: '/tools/monthly-billing' },
              { id: 'lp-tools-reorder-list', label: '発注リストメーカー', href: '/tools/reorder-list' },
              { id: 'lp-tools-price-list', label: '価格表メーカー（掛率・新旧価格表）', href: '/tools/price-list' },
              { id: 'lp-tools-shift-table', label: 'シフト表メーカー', href: '/tools/shift-table' },
              { id: 'lp-tools-work-days', label: '出面表メーカー（人工集計）', href: '/tools/work-days' },
              { id: 'lp-shindan-battery', label: '蓄電池の見積もり診断（ご家庭向け）', href: '/shindan/battery' },
              { id: 'lp-partner-energy', label: '蓄電池・太陽光 紹介パートナー募集', href: '/partner/energy' },
            ]}/>
            <SitemapCol heading="制作実績 (業種別)" onNavigate={onNavigate} links={[
              { id: 'works', label: '全実績一覧' },
              { id: 'works-clinic', label: 'クリニック・医療' },
              { id: 'works-realty', label: '不動産' },
              { id: 'works-build', label: '建築・工務店' },
              { id: 'works-hr', label: '人材' },
              { id: 'works-retail', label: '小売 / EC' },
              { id: 'works-infra', label: 'インフラ・製造' },
              { id: 'works-ai', label: 'AIスタートアップ' },
            ]}/>
            <SitemapCol heading="制作実績 (LP/動画)" onNavigate={onNavigate} links={[
              { id: 'works-lp-corp', label: 'コーポレートLP' },
              { id: 'works-lp-recruit', label: '採用LP' },
              { id: 'works-lp-ec', label: 'EC連動LP' },
              { id: 'works-video', label: '動画制作事例' },
            ]}/>
            <SitemapCol heading="サポート・コンサル" onNavigate={onNavigate} links={[
              { id: 'support', label: '運用サポート' },
              { id: 'voice', label: 'ご利用会社様の声' },
              { id: 'diagnostic', label: 'サイト無料診断 (URL入力)' },
              { id: 'quick-diagnosis', label: 'クイック診断 (1分)' },
            ]}/>
            <SitemapCol heading="メディア・コンテンツ" onNavigate={onNavigate} links={[
              { id: 'column',         label: 'コラム / 技術ブログ' },
              { id: 'news',           label: 'お知らせ' },
              { id: 'x-account',      label: 'X（旧Twitter）', href: 'https://x.com/RenDaichi147380' },
              { id: 'guidebook',      label: 'サービス紹介資料' },
              { id: 'subsidy',        label: '補助金活用相談' },
            ]}/>
            <SitemapCol heading="ご案内" onNavigate={onNavigate} links={[
              { id: 'pricing',  label: '料金プラン' },
              { id: 'company',  label: '会社概要' },
              { id: 'staff',    label: 'チーム / スタッフ' },
              { id: 'recruit',  label: '採用情報' },
              { id: 'sitemap',  label: 'サイトマップ' },
            ]}/>
            <SitemapCol heading="法務" onNavigate={onNavigate} links={[
              { id: 'privacy',          label: 'プライバシーポリシー' },
              { id: 'terms',            label: '利用規約' },
              { id: 'privacy-handling', label: '個人情報の取扱い' },
            ]}/>
          </div>
        </div>
      </section>
      <CTAStrip onContact={onContact}/>
    </main>
  );
}

function SitemapCol({ heading, links, onNavigate }) {
  return (
    <div>
      <h3 className="sitemap-h">{heading}</h3>
      <ul className="sitemap-list">
        {links.map(l => (
          <li key={l.id}>
            <a {...(l.href ? { href: l.href } : navProps(l.id, onNavigate))}>
              {l.label}<Icon name="arrow-right" size={11}/>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ============================================================
// Generic info page (for feature-* and product-* and works-lp-*)
// ============================================================
const GENERIC_PAGES = {
  'feature-cms':       { eyebrow: "FEATURE / CMS", title: "CMS / 記事更新システム", lede: "WordPress / MDX を、業務フローに最適化。AI 投稿ツールと連動した、現代的な記事更新フローを構築します。" },
  'feature-lpo':       { eyebrow: "FEATURE / LPO", title: "LP制作 / LPO", lede: "コンバージョン特化の LP 制作と、継続的な改善 (LPO) を一気通貫で。広告連動も得意領域です。" },
  'feature-recruit':   { eyebrow: "FEATURE / 採用", title: "採用専門サイト", lede: "応募の前に調べに来る求職者を逃さない採用サイト。職種別の募集ページから応募フォームまで。" },
  'feature-analytics': { eyebrow: "FEATURE / 解析", title: "アクセス解析カスタム実装", lede: "GA4 / GSC / 独自解析を統合し、経営判断に直結するダッシュボードをカスタム実装します。" },
  'product-vetonet':   { eyebrow: "PRODUCT / 研究開発", title: "VetoNet — AI Security", lede: "AI Agent の振る舞いを検証する研究開発プロダクト。Nortiq Labs の技術研究の柱。", badges: ["β preview", "Python / Rust", "AI Security"] },
  'product-wpchat':    { eyebrow: "PRODUCT / 主力", title: "ブログボット（AI投稿アシスタント）", lede: "WordPress ブログ更新が止まる、を解決。質問するだけで記事が書ける自社プロダクト。", badges: ["GA リリース", "TypeScript / Next.js", "OpenAI / Claude"] },
  'product-tennis':    { eyebrow: "PRODUCT / SaaS", title: "Tennis フォームチェック SaaS", lede: "Computer Vision を応用した、テニスフォーム分析 SaaS。一般ユーザー向けの自社プロダクト。", badges: ["Public beta", "MediaPipe", "FastAPI"] },
  'works-lp-corp':     { eyebrow: "WORKS / コーポレートLP", title: "コーポレートサイト 実績", lede: "上場準備・IRに耐える総合コーポレートサイトの制作実績を集約しました。" },
  'works-lp-recruit':  { eyebrow: "WORKS / 採用LP", title: "採用LP 実績", lede: "応募率を高める採用専門 LP の制作実績を集約しました。" },
  'works-lp-ec':       { eyebrow: "WORKS / EC連動", title: "EC連動LP 実績", lede: "実店舗 × オンラインを連動させる送客 LP の制作実績を集約しました。" },
  'works-video':       { eyebrow: "WORKS / 動画", title: "動画制作事例", lede: "Web 連動の動画制作・動画 SEO 案件の事例を集約しました。" },
};

function GenericPage({ pageId, onNavigate, onContact }) {
  const meta = GENERIC_PAGES[pageId] || { eyebrow: "PAGE", title: "Coming Soon", lede: "このページは近日公開予定です。" };
  return (
    <main className="page-fade">
      <Breadcrumb items={[{ label: "トップ", id: "top" }, { label: meta.title.replace(/<br\/>/g, '') }]} onNavigate={onNavigate}/>
      <PageHero
        eyebrow={meta.eyebrow}
        title={meta.title}
        lede={meta.lede}
        badges={meta.badges || ["近日 詳細追加"]}
        onContact={onContact}
      />
      <section className="section-pad">
        <div className="container">
          <SectionHead eyebrow="DETAIL" title="近日詳細を追加します。" lede="お急ぎの方は、お問い合わせフォームよりご連絡ください。"/>
          <div className="row" style={{ gap: 12 }}>
            <Button variant="primary" onClick={onContact} arrow>このサービスについて相談</Button>
            <Button variant="ghost" to={'top'} nav={onNavigate}>トップに戻る</Button>
          </div>
        </div>
      </section>
      <CTAStrip onContact={onContact}/>
    </main>
  );
}

Object.assign(window, {
  WorksPage, VoicePage, SupportPage, PricingPage,
  DiagnosisPage, QuickDiagnosisPage, SubsidyPage, GuidebookPage,
  ColumnPage, CompanyPage, StaffPage, SitemapPage, GenericPage,
});
