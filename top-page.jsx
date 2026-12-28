// ============================================================
// Nortiq Labs — Top page (matches Nortiq IA spec section order)
// ============================================================

// Descriptive alt text for the hero marquee + reason-card images, keyed by
// filename, so the alt matches the actual image (real work screenshots).
const IMG_ALT = {
  'work-asia-exchange': '外国人材組合 Asia Exchange Cooperative サイトの制作実績',
  'work-pleast': '不動産投資ブランド PLEAST サイトの制作実績',
  'work-renewal': '建物リニューアル・大規模修繕サイトの制作実績',
  'work-rakuyu': 'RAKUYU-Z 工法協会サイトの制作実績',
  'work-cocopa': 'ゴルフリゾート COCOPA サイトの制作実績',
  'work-taketora': '京都の骨董店 TAKETORA 越境ECサイトの制作実績',
  'work-panza': '京都のキッチンカー panza ブランドLPの制作実績',
  'work-aozora-family': 'あおぞら Family Clinic サイトの制作実績',
  'work-aozora-naika': 'あおぞら内科クリニック予約サイトの制作実績',
};
function altFor(src) {
  const m = String(src || '').match(/([^/]+)\.(png|jpe?g|webp)$/i);
  return (m && IMG_ALT[m[1]]) || 'Nortiq Labs の制作実績イメージ';
}

function TopPage({ onNavigate, onContact }) {
  useFadeIn();
  useCardSpotlight();
  useMagnetic();
  // STEP カードと数字帯の開始価格。金額は content-data.jsx の NORTIQ_PRICING が唯一の出典で、
  // /pricing・各サービスページと同じ書式 (priceFrom) にそろえる。以前は円単位 (¥) の手書きで、
  // チャットボットの金額が初期費用なのか月額なのかも読み取れなかった。
  // ラベルは料金表と同じもの (pricePlanRows の label) を使う。DX は入口が PoC なのでプラン名を出す。
  const stepPrice = (key) => {
    const row = pricePlanRows(key)[0];
    return { price: priceFrom(NORTIQ_PRICING[key].plans[0].min), priceLabel: key === 'dx' ? row.name : row.label };
  };
  // ファーストビューの案。既定は HERO_DEFAULT。?hero=a1|a2|a3|a|old で切り替える (プリレンダと食い違わないよう、読むのは描画後)。
  const [heroVariant, setHeroVariant] = React.useState(HERO_DEFAULT);
  React.useEffect(() => {
    try {
      const v = new URLSearchParams(window.location.search).get('hero');
      if (v && HERO_VARIANTS.includes(v)) setHeroVariant(v);
    } catch (_) { /* 読めなければ既定のまま */ }
  }, []);
  return (
    <main className="page-fade">

      {/* =========== HERO (2026-12-28 整理) ===========
          最初の画面に押せるものが 11 個 (サービスのタグ5・相談/実績/会社概要・診断・資料請求・無料ツール) 並び、
          すべて同じ赤い枠で、どれが主役か分からなくなっていた。その下にも黒い数字の帯と業種のタグの帯が流れていた。
          最初の画面は「何の会社か (見出し)・いくらから (リード)・次の一歩 (相談/実績の2つ)」だけにし、
          サービス・業種・無料ツールは文字のリンクにまとめて下の帯へ移した。
          中央にまとめる案 (A) を作り込んだ3つ (a1 ギャラリー / a2 実績の棚 / a3 黒地) を ?hero= で切り替えて確認する。?hero=a は前回の A (確認用の切り替えは本番ドメインでは出さない)。
          ?hero=old は整理前の表示 (比較用)。 */}
      <TopHero variant={heroVariant} onNavigate={onNavigate} onContact={onContact} stepPrice={stepPrice}/>
      {heroVariant !== 'old' && <TopQuickBand onNavigate={onNavigate} onContact={onContact}/>}
      <HeroPreviewSwitch current={heroVariant}/>

      {/* =========== 導入実績 (Case Study) =========== */}
      <section className="section-pad" style={{ background: 'var(--bg-2)' }}>
        <div className="container">
          <div className="section-head">
            <h2 className="section-title fadein">導入実績</h2>
            <p className="section-sub fadein">CASE STUDY</p>
          </div>
          <div className="case-slider">
            {[
              // to: カードの行き先 (その実績が載っている業種別の実績ページ。info-pages.jsx の WORKS_DATA の category と合わせる)。
              { tag: "外国人材組合", title: "高い技術と安全性、組合の総合刷新", q: "Webのプロが横にいる感覚を、初めて持てました。", author: "理事 A.K.", img: "assets/work-asia-exchange.png", to: 'works-hr', more: "人材業界の実績を見る" },
              { tag: "歯科クリニック", title: "歯科医院の総合 LP 構築 (白藍 HAKURAN DENTAL)", q: "他社見積もりの半額で、しかも公開後の伴走まで含まれていて驚きました。", author: "院長 H.K.", img: "assets/hero-04.png", to: 'works-clinic', more: "クリニックの実績を見る" },
              // お客様の声 (/voice) に対応する発言が無い実績は、声を作らずに制作内容だけを書く。
              { tag: "ゴルフリゾート", title: "ゴルフリゾート (COCOPA) のブランドサイト", note: "ゴルフリゾートの世界観を、写真を中心に伝えるブランドサイトを制作しました。", img: "assets/work-cocopa.png", to: 'works-retail', more: "小売・ECの実績を見る" },
            ].map((c, i) => (
              /* 2026-11: カード全体をリンクにした。Clarity (過去14日・PC) でトップのクリックが一番多かったのは
                 この導入実績の画像 (5回) だったが、リンクではなく何も起きなかった。 */
              <a key={i} className="case-card case-card-link fadein" data-delay={i * 150}
                 {...navProps(c.to, (id) => { nqFunnel('case_click', { case_to: id }); onNavigate(id); })}>
                <div className="shot-frame">
                  <Placeholder label={c.tag} caption="case study" aspect="16/10" src={c.img} alt={`${c.title}の導入実績`} fit/>
                </div>
                <div className="case-card-body">
                  <div className="row" style={{ justifyContent: 'flex-end', marginBottom: 16 }}>
                    <span className="small text-mono" style={{ color: 'var(--text-3)' }}>CASE / {String(i+1).padStart(2,'0')}</span>
                  </div>
                  <h3 style={{ fontSize: 18, fontWeight: 700, lineHeight: 1.55, margin: 0, marginBottom: 16 }}>{c.title}</h3>
                  {c.q
                    ? <React.Fragment>
                        <blockquote className="case-quote">「{c.q}」</blockquote>
                        <p className="small">― {c.author}</p>
                      </React.Fragment>
                    : <p className="body" style={{ fontSize: 14, lineHeight: 1.9, margin: 0 }}>{c.note}</p>}
                  <span className="case-card-more">{c.more}<Icon name="arrow-right" size={12}/></span>
                </div>
              </a>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: 48 }}>
            <Button variant="ghost" to={'works'} nav={onNavigate}>他の実績を見る<Icon name="arrow-right" size={14}/></Button>
          </div>
        </div>
      </section>

      {/* 2026-11 トップの短縮 (Clarity 過去30日・PC 127表示: 最初の1画面で26%、上から20%までで半分が離脱。最後まで見るのは15%)。
          ・サービスと開始価格 (ホームページ機能) を導入実績のすぐ下へ上げた (以前は 7,500px 付近で、ほとんど見られていなかった)。
          ・業種特化LPの帯 (約1,270px) を企業様の声の下へ下げた。
          ・ほかの場所と重なる 補助金/資料/ブログボットのカード・キーワードタグ・タグクラウド・「作るだけじゃない」・
            Nortiq コンテンツ (固定の5行)・PICK UP を外した (行き先はヘッダー・Inside・えらばれる理由・最新コラムに残っている)。 */}
      {/* =========== サービスと料金の目安 (Feature 3 cards) ===========
          見出しは以前「ホームページ機能」だったが、中身は3サービスと開始価格なので、何が書いてあるかが分かる見出しにした。 */}
      <section className="section-pad">
        <div className="container">
          <div className="section-head">
            <h2 className="section-title fadein">サービスと料金の目安</h2>
            <p className="section-sub fadein">SERVICE &amp; PRICE</p>
          </div>
          <div className="feature-trio">
            <FeatureTrioCard
              vertical="STEP 01"
              label="入口"
              titlePrefix="Web"
              titleSuffix="制作"
              sub="機能・サービス一覧"
              desc="集客と問い合わせ獲得を前提とした現代的なWebサイト。WordPress / Next.js から最適選定。"
              {...stepPrice('web')}
              to={'web'} nav={onNavigate}
              delay={0}
            />
            <FeatureTrioCard
              vertical="STEP 02"
              label="主力"
              titlePrefix="AI"
              titleSuffix="チャットボット"
              sub="機能・サービス一覧"
              desc="質問するだけで記事が書ける投稿ツール。WordPress 更新が止まる、を解決。"
              {...stepPrice('chatbot')}
              featured
              to={'chatbot'} nav={onNavigate}
              delay={150}
            />
            <FeatureTrioCard
              vertical="STEP 03"
              label="本格"
              titlePrefix="DX"
              titleSuffix="・ML"
              sub="機能・サービス一覧"
              desc="ML 実装 / 業務自動化 / データ分析基盤 / 生成AI業務組み込み。"
              {...stepPrice('dx')}
              to={'dx'} nav={onNavigate}
              delay={300}
            />
          </div>
          <div className="row" style={{ justifyContent: 'center', marginTop: 32, gap: 16 }}>
            {/* 料金を見た人の次の一歩は、連絡先なしで金額が出る概算見積を主にする (資料請求はすぐ下のバナーにある)。 */}
            <Button variant="ghost" to={'pricing'} nav={onNavigate}>料金プランをくわしく見る<Icon name="arrow-right" size={14}/></Button>
            <a className="btn btn-primary" href="/tools/estimate" onClick={() => nqFunnel('estimate_click', { location: 'top-service-price' })}>1分で概算見積（連絡先不要）<Icon name="arrow-right" size={14}/></a>
          </div>
        </div>
      </section>

      {/* =========== 納品バナー 01/02 (無料モックアップ → 資料請求): 導入実績・サービスと料金の下 ===========
          PC 4:1 / 767px 以下は 4:5。クリックは他の CTA と同じくモーダル、JS が無い環境では #request
          (ページ下部のフォーム) へ。表示・クリックは banner_id=top-hero で GA4 に送る。 */}
      <section className="top-banner-section">
        <div className="container">
          <TrackedBanner id="top-hero" tag="a" className="top-banner fadein" href="#request" onClick={(e) => { if (onContact) { e.preventDefault(); onContact('web'); } }}>
            <BannerImg
              base="assets/banners/01_top_hero_pc_4x1" widths={[1400, 2400]} sizes="(max-width: 1232px) calc(100vw - 32px), 1200px"
              width={2400} height={595}
              mobile={{ base: 'assets/banners/02_top_hero_sp_4x5', width: 1080, height: 1341, widths: [780, 1080], sizes: 'calc(100vw - 32px)' }}
              alt="ホームページ制作、まずは無料モックアップから。契約前に、御社サイトの完成イメージをお見せします。無料で相談する。初回相談無料・営業日24時間以内に返信・制作・支援実績30社+"
            />
          </TrackedBanner>
        </div>
      </section>

      {/* =========== えらばれる理由 (6つの強み) =========== */}
      <section className="section-pad section-stripe" style={{ background: 'var(--bg-2)' }}>
        <div className="container">
          <div className="section-head">
            <h2 className="section-title fadein">えらばれる理由</h2>
            <p className="section-sub fadein">STRONG · 6 POINTS</p>
            <p className="lede fadein" style={{ margin: '24px auto 0' }}>
              中小企業の DX を、20年遅れの常識ではなく米国基準で。<br/>
              Nortiq Labs が選ばれる 6 つの理由をご紹介します。
            </p>
          </div>
          <div className="reasons-grid">
            <ReasonCard num="01" emphasis="WEBサイトで他社と差別化" title="オリジナルデザイン" desc="テンプレ流用ではなく、業種・ブランドに合わせて毎回ゼロから設計。Core Web Vitals Good を標準担保。" link="制作実績一覧へ" delay={0} to={'works'} nav={onNavigate} src="assets/hero-01.png"/>
            <ReasonCard num="02" emphasis="担当者が直接" title="コンサル・運用サポート" desc="月次アクセスレポート + オンライン定例 + 改善 MTG。「公開して終わり」を絶対にしない運用体制。" link="サポートについて詳しく見る" delay={150} to={'support'} nav={onNavigate} src="assets/hero-03.png"/>
            <ReasonCard num="03" emphasis="ホームページで" title="契約率を高める顧客管理" desc="ヒーロー / CTA配置 / フォーム設計まで、コンバージョン視点で構造化します。" link="機能サービス一覧へ" delay={300} to={'web'} nav={onNavigate} src="assets/hero-08.png"/>
            <ReasonCard num="04" emphasis="業種別の専門コンテンツ" title="無料で利用可能" desc="医療・不動産・建築など、業種ごとに最適化された記事構成テンプレを無料提供。" link="制作実績一覧へ" delay={450} to={'works'} nav={onNavigate} src="assets/work-asia-exchange.png"/>
            <ReasonCard num="05" emphasis="保守プラン内なら" title="公開後の修正にも対応" desc="軽微修正・テキスト変更は契約中の保守プランで対応可。プラン内回数を超える大規模変更は別途お見積もりさせていただきます。" link="HPサポートについて" delay={600} to={'support'} nav={onNavigate} src="assets/work-aozora-family.png"/>
            <ReasonCard num="06" emphasis="更新コンテンツで" title="独自のSEO強化を図る" desc="AI 投稿ツール + SEO 内部対策 + 業界キーワード設計を一体運用します。" link="SEO対策について" delay={750} to={'chatbot'} nav={onNavigate} src="assets/pdf/loop-ai-07.png"/>
          </div>
        </div>
      </section>

      {/* =========== BENTO: Inside Nortiq Labs =========== */}
      <section className="section-pad inside-dark" style={{ position: 'relative' }}>
        <ParticleNet/>
        <span className="section-no">SECTION / 04 — INSIDE</span>
        <div className="container">
          <div className="section-head">
            <h2 className="section-title fadein">Inside Nortiq Labs</h2>
            <p className="section-sub fadein">なぜ私たちが「世界水準」と言えるのか</p>
            <p className="lede fadein" style={{ margin: '24px auto 0' }}>
              実績数字 / 自社プロダクト / チーム / 運用体制 ─ 6つの角度から、Nortiq Labs の中身を開示します。
            </p>
          </div>
          <div className="bento">
            <a className="bento-cell bento-1 fadein" {...navProps('voice', onNavigate)}>
              <p className="bento-eyebrow">CLIENTS / 03</p>
              <div className="bento-num"><Counter to={30} suffix="+" className=""/></div>
              <h3 style={{ fontSize: 28, fontWeight: 900, lineHeight: 1.3, marginBottom: 12 }}>
                {NORTIQ_STATS.clients} 社の<br/>制作・DX 支援実績。
              </h3>
              <p>クリニック・不動産・建築・人材・小売・インフラ・AIスタートアップまで、業種横断で {NORTIQ_STATS.clients} 社の制作・DX を支援しています。</p>
              <span className="bento-cta">実績を見る <Icon name="arrow-right" size={14}/></span>
            </a>
            <a className="bento-cell bento-2 fadein" data-delay="80" {...navProps('product-vetonet', onNavigate)}>
              <p className="bento-eyebrow">RESEARCH</p>
              <h3>VetoNet</h3>
              <p>生成 AI の出力を、誰がどう検証するか。「検証レイヤ」を設計する社内研究プロダクト。設計思想と Architecture をホワイトペーパで順次公開予定。</p>
              <span className="bento-cta">研究を見る <Icon name="arrow-right" size={14}/></span>
            </a>
            <a className="bento-cell bento-3 fadein" data-delay="160" {...navProps('staff', onNavigate)}>
              <p className="bento-eyebrow">TEAM</p>
              <h3 style={{ fontSize: 22 }}>開発者と直接話せます</h3>
              <p>窓口を挟まず、開発担当者とやり取りできます。納品時にはソースコードと成果物の権利をお渡しします。</p>
            </a>
            <a className="bento-cell bento-4 fadein" data-delay="240" {...navProps('product-wpchat', onNavigate)}>
              <p className="bento-eyebrow">PRODUCT · 主力</p>
              <h3 style={{ color: 'var(--video-accent)' }}>ブログボット</h3>
              <p>WordPress ブログ更新が止まる、を解決する内製プロダクト。月の運用工数を <strong style={{ color: 'var(--video-accent)' }}>1/10</strong> に。</p>
              <span className="bento-cta" style={{ color: 'var(--video-accent)' }}>製品詳細 <Icon name="arrow-right" size={14}/></span>
            </a>
            <a className="bento-cell bento-5 fadein" data-delay="320" {...navProps('subsidy', onNavigate)}>
              <p className="bento-eyebrow">SUBSIDY · 2026</p>
              <h3 style={{ fontSize: 22 }}>補助金を活用した <span style={{ color: 'var(--accent)' }}>DX導入</span>のご相談。</h3>
              <p>IT導入補助金などの活用を視野に、DX投資の進め方をご相談いただけます。（申請サポートは登録準備中）</p>
              <span className="bento-cta">補助金詳細 <Icon name="arrow-right" size={14}/></span>
            </a>
            <a className="bento-cell bento-6 fadein" data-delay="400" {...navProps('support', onNavigate)}>
              <p className="bento-eyebrow">SUPPORT</p>
              <div className="bento-num" style={{ fontSize: 42, color: '#fff' }}>24<sub style={{ fontSize: 14, color: 'rgba(255,255,255,0.65)' }}>h以内</sub></div>
              <p style={{ color: 'rgba(255,255,255,0.85)' }}>営業日 24 時間以内に一次返信します。</p>
            </a>
          </div>
        </div>
      </section>

      {/* =========== Red CTA Strip =========== */}
      <RedCTAStrip onContact={onContact} onNavigate={onNavigate}/>

      {/* =========== 制作実績ギャラリー (タブ式) =========== */}
      <GalleryTabs onNavigate={onNavigate}/>

      {/* =========== 企業様の声 =========== */}
      <section className="section-pad">
        <div className="container">
          <div className="section-head">
            <h2 className="section-title fadein">実際にご利用いただいている企業様の声</h2>
            <p className="section-sub fadein">VOICE</p>
            <p className="lede fadein" style={{ margin: '24px auto 0' }}>
              Nortiq Labs では、<span className="highlight">ご利用いただいている企業様の声を何より大切</span>にしています。<br/>
              日々いただくリアルなご意見をもとに、サービスを磨き続けています。
            </p>
          </div>
          <div className="voice-bubbles">
            <VoiceBubble
              tag="クリニック (東京)"
              quote="Web制作からの付き合いで、半年後にAIチャットボットも導入。ブログ更新の負担がなくなり、SEO流入が1.8倍になりました。「Webのプロが横にいる」感覚を、初めて持てた気がします。"
              name="A.K."
              role="代表取締役・院長"
              src="assets/voice-clinic-ak.png"
              delay={0}
            />
            <VoiceBubble
              tag="中堅不動産 (大阪)"
              quote="他社は『AIできます』止まりだが、Nortiqは実装の中身まで説明してくれて納得感があった。判断材料がきちんと揃う、貴重なパートナーです。"
              name="T.M."
              role="経営企画"
              src="assets/voice-realty-tm.png"
              reversed
              delay={200}
            />
          </div>
          <div className="row" style={{ justifyContent: 'center', marginTop: 48, gap: 16 }}>
            <Button variant="ghost" to={'voice'} nav={onNavigate}>クライアント様からの声<Icon name="arrow-right" size={14}/></Button>
          </div>
        </div>
      </section>

      {/* =========== 業種特化LP (監理団体・登録支援機関) への導線 =========== */}
      <IndustryLpBanner heading="業種別・目的別の専用サービス"/>

      {/* =========== 最新コラム (個別記事への内部リンク導線) =========== */}
      {(() => {
        const arts = listedArticles().slice(0, 3);
        if (!arts.length) return null;
        return (
          <section className="section-pad-sm">
            <div className="container">
              <div className="row" style={{ marginBottom: 32, justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <div>
                  {/* 2026-12: h3 → h2。記事の題 (h3) と同じ階層で、しかも「企業様の声」(h2) の下に入っていた */}
                  <h2 className="display-s">最新コラム</h2>
                  <p className="section-sub" style={{ marginTop: 4 }}>COLUMN / 技術ブログ</p>
                </div>
                <Button variant="ghost" to={'column'} nav={onNavigate}>すべての記事<Icon name="arrow-right" size={14}/></Button>
              </div>
              <div className="grid-3" style={{ gap: 32 }}>
                {arts.map((a) => (
                  <a key={a.slug} className="article-card" style={{ cursor: 'pointer' }} {...navProps('article-' + a.slug, onNavigate)}>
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
        );
      })()}

      {/* =========== 大型インライン資料請求フォーム ===========
          id="request": ヒーローバナー・共通CTA帯の JS 無し時の飛び先 (/#request)。app.jsx が着地時のハッシュを見て
          ここまでスクロールする。 */}
      <section id="request" className="section-pad" style={{ background: 'var(--bg-2)', scrollMarginTop: 80 }}>
        <div className="container" style={{ maxWidth: 920 }}>
          <div className="section-head">
            <h2 className="section-title fadein">まずは無料で資料請求</h2>
            <p className="section-sub fadein">FREE REQUEST</p>
            <p className="lede fadein" style={{ margin: '24px auto 0' }}>
              Nortiq Labs だからこそのノウハウと、Web/AI/DX 各機能に関する資料をお送りします。
            </p>
          </div>
          {/* LINE 友だち追加バナー (2026-11): フォームの前に「LINE でも相談できる」入口を置く。
              公式アカウント NORTIQ LAB (@498ynxrl)。友だち追加すると、トークで届く質問にボタンで答えるだけで相談できる。
              PC 21:9 (11) / 767px 以下は 1:1 (12)。表示・クリックは banner_id=line-request で GA4 に送る。 */}
          <TrackedBanner id="line-request" tag="a" className="line-banner fadein" href={LINE_URL} target="_blank" rel="noopener" onClick={() => nqFunnel('line_click', { location: 'top-request-banner' })}>
            <BannerImg
              base="assets/banners/11_line_pc_21x9" widths={[1400, 2400]} sizes="(max-width: 952px) calc(100vw - 32px), 920px"
              width={2400} height={1029}
              mobile={{ base: 'assets/banners/12_line_sp_1x1', width: 1080, height: 1080, widths: [780, 1080], sizes: 'calc(100vw - 32px)' }}
              alt="LINEで、かんたん無料相談。トークで届く質問に、ボタンで答えるだけ。友だち追加する"
            />
          </TrackedBanner>
          {/* 2026-12: フォームのすぐ上に運営会社の要点を置く (components.jsx の CompanyStrip の注記) */}
          <CompanyStrip onNavigate={onNavigate}/>
          <BigInlineForm/>
        </div>
      </section>

    </main>
  );
}

// ============================================================
// Hero (2026-12-28)
// ============================================================
const HERO_VARIANTS = ['a1', 'a2', 'a3', 'a', 'old'];
const HERO_DEFAULT = 'a1';

// 背景・実績パネルの「作品の壁」に流す実績スクリーンショット (オーナーの指示で残している)
const HERO_WALL = [
  ["assets/hero-01.png", "assets/work-asia-exchange.png", "assets/hero-02.png", "assets/work-pleast.png", "assets/hero-03.png", "assets/work-renewal.png", "assets/hero-04.png", "assets/work-rakuyu.png"],
  ["assets/work-cocopa.png", "assets/hero-05.png", "assets/work-pleast.png", "assets/hero-06.png", "assets/work-asia-exchange.png", "assets/hero-07.png", "assets/work-renewal.png", "assets/hero-08.png"],
  ["assets/hero-02.png", "assets/work-rakuyu.png", "assets/hero-04.png", "assets/work-cocopa.png", "assets/hero-06.png", "assets/work-taketora.png", "assets/hero-08.png", "assets/work-pleast.png"],
  ["assets/work-panza.png", "assets/hero-01.png", "assets/work-asia-exchange.png", "assets/hero-03.png", "assets/work-cocopa.png", "assets/hero-05.png", "assets/work-renewal.png", "assets/hero-07.png"],
];
function HeroWall() {
  return (
    <div className="main-bg" aria-hidden="true">
      {HERO_WALL.map((imgs, i) => (
        <VScrollCol key={i} direction={i % 2 ? 'up' : 'down'} eagerCount={i < 2 ? 4 : 0} images={imgs}/>
      ))}
    </div>
  );
}

const HERO_SERVICES = [
  ["ホームページ制作", { to: 'web' }], ["業務システム開発", { href: '/lp/system' }], ["AIチャットボット", { to: 'chatbot' }],
  ["電話AI", { to: 'phone-ai' }], ["業務自動化", { href: '/automation' }],
];
function heroLinkProps(l, onNavigate) {
  return l.href ? { href: l.href } : navProps(l.to, onNavigate);
}

// H1 は「このページが何のページか」を検索エンジンとAIクローラに伝える枠。title と主題をそろえる (京都・ホームページ制作・システム開発・AI)。
function HeroTitle() {
  return (
    <h1 className="main-title">
      <span className="reveal-line"><span>京都の<span className="accent">ホームページ制作</span>・</span></span>
      <span className="reveal-line"><span>業務システム開発・AI導入。</span></span>
    </h1>
  );
}
// 金額は NORTIQ_PRICING から出す (料金表・各サービスページと同じ数字になる)
function HeroLead({ stepPrice }) {
  return (
    <p className="main-lead fadein" data-delay="150">
      <span className="nb">ホームページ制作は{stepPrice('web').price}、</span><span className="nb">業務システムは{stepPrice('dx').priceLabel}{stepPrice('dx').price}{priceTax()}。</span>
      <span className="main-lead-2">ご相談から開発・保守まで、開発者本人が対応します。</span>
    </p>
  );
}
// 次の一歩は2つだけ: 相談 (主) と 制作実績 (Clarity で一番押されていた行き先)。
function HeroCta({ onNavigate, onContact }) {
  return (
    <React.Fragment>
      <div className="hx-cta fadein" data-delay="200">
        <Button variant="primary" size="lg" onClick={() => onContact('top-hero')} arrow>無料で相談する</Button>
        <Button variant="ghost" size="lg" to={'works'} nav={onNavigate}>制作実績を見る</Button>
      </div>
      <p className="hx-note fadein" data-delay="250"><span className="nb">「こんなものは作れる？」の段階から、</span><span className="nb">無料でご相談いただけます。</span></p>
    </React.Fragment>
  );
}
// 実績の数字と運営会社。箱にせず1行の文字にする (押せる物と見分けがつくように)。会社概要は Clarity で押されていたので文字リンクで残す。
function HeroProof({ onNavigate }) {
  return (
    <ul className="hx-proof fadein" data-delay="300">
      <li><b>{NORTIQ_STATS.clients}社+</b>制作・支援実績</li>
      <li><b>24h</b>以内に一次返信<small>（営業日）</small></li>
      <li><b>{NORTIQ_STATS.industries}業種</b>に対応</li>
      <li className="hx-proof-co"><a {...navProps('company', onNavigate)}>運営会社：NORTIQLAB株式会社（京都市中京区）<Icon name="arrow-right" size={11}/></a></li>
    </ul>
  );
}
function HeroServiceLinks({ onNavigate }) {
  return (
    <nav className="hx-svc fadein" data-delay="180" aria-label="サービス">
      <span className="hx-svc-label">サービス</span>
      <ul>
        {HERO_SERVICES.map(([label, l]) => (
          <li key={label}><a {...heroLinkProps(l, onNavigate)}>{label}</a></li>
        ))}
      </ul>
    </nav>
  );
}

// 実績の棚・ギャラリーに出す実績 (キャプションは制作実績ページの題に合わせる。題の分からない画像は出さない)
const HERO_WORKS = [
  { src: 'assets/work-asia-exchange.png', cap: '外国人材の協同組合' },
  { src: 'assets/hero-04.png', cap: '歯科クリニック' },
  { src: 'assets/work-cocopa.png', cap: 'ゴルフリゾート' },
  { src: 'assets/hero-07.png', cap: '新卒採用サイト' },
  { src: 'assets/work-pleast.png', cap: '不動産投資ブランド' },
  { src: 'assets/hero-05.png', cap: '皮膚科クリニック' },
  { src: 'assets/work-taketora.png', cap: '骨董店の越境EC' },
  { src: 'assets/work-rakuyu.png', cap: '工法協会の技術サイト' },
  { src: 'assets/hero-06.png', cap: '美容外来' },
  { src: 'assets/work-renewal.png', cap: '大規模修繕・リニューアル' },
  { src: 'assets/work-panza.png', cap: 'キッチンカー' },
];
function HeroShot({ src, eager }) {
  const webp = src.replace(/\.(png|jpe?g)$/i, '.webp');
  const small = src.replace(/\.(png|jpe?g)$/i, '-480.webp');
  return (
    <picture>
      <source type="image/webp" srcSet={`${small} 480w, ${webp} 1600w`} sizes="320px"/>
      <img src={src} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" width="480" height="300"/>
    </picture>
  );
}
// 横に流れる実績の棚 (A2 はヒーローの下端、A1 はスマホでだけ使う)
function HeroShelf({ onNavigate, compact }) {
  const items = [...HERO_WORKS, ...HERO_WORKS];
  return (
    <div className={`hx-shelf${compact ? ' hx-shelf-compact' : ''}`}>
      {!compact && (
        <div className="hx-shelf-head">
          <span>実際に制作したサイト</span>
          <a {...navProps('works', onNavigate)}>制作実績をすべて見る<Icon name="arrow-right" size={12}/></a>
        </div>
      )}
      <div className="hx-shelf-rail" aria-hidden="true">
        <ul className="hx-shelf-track">
          {items.map((w, i) => (
            <li key={i} className="hx-card">
              <span className="hx-card-bar"><i></i><i></i><i></i></span>
              <span className="hx-card-img"><HeroShot src={w.src} eager={i < 5}/></span>
              {!compact && <span className="hx-card-cap">{w.cap}</span>}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// 作り込んだ A の文字まわり (A1〜A3 で共通)。金額は太字で目に入るようにする。
function HeroCopyV2({ onNavigate, onContact, stepPrice }) {
  const web = stepPrice('web'); const dx = stepPrice('dx');
  return (
    <div className="hx-copy2">
      <p className="main-catch fadein">日本のDX、世界水準で巻き返す。</p>
      <HeroTitle/>
      <p className="main-lead fadein" data-delay="150">
        <span className="nb">ホームページ制作は<b>{web.price}</b>、</span><span className="nb">業務システムは{dx.priceLabel}<b>{dx.price}</b>{priceTax()}。</span>
        <span className="main-lead-2">ご相談から開発・保守まで、開発者本人が対応します。</span>
      </p>
      <HeroServiceLinks onNavigate={onNavigate}/>
      <div className="hx-cta fadein" data-delay="200">
        <Button variant="primary" size="lg" onClick={() => onContact('top-hero')} arrow>無料で相談する</Button>
        <Button variant="ghost" size="lg" to={'works'} nav={onNavigate} className="btn btn-ghost btn-lg hx-btn-ink">制作実績を見る</Button>
      </div>
      <p className="hx-note fadein" data-delay="250"><span className="nb">「こんなものは作れる？」の段階から、</span><span className="nb">無料でご相談いただけます。</span></p>
      <div className="hx-stats fadein" data-delay="300">
        <dl>
          <div><dt>制作・支援実績</dt><dd>{NORTIQ_STATS.clients}<small>社+</small></dd></div>
          <div><dt>一次返信（営業日）</dt><dd>24<small>時間以内</small></dd></div>
          <div><dt>対応業種</dt><dd>{NORTIQ_STATS.industries}<small>業種</small></dd></div>
        </dl>
        <a className="hx-stats-co" {...navProps('company', onNavigate)}>運営会社：NORTIQLAB株式会社（京都市中京区）<Icon name="arrow-right" size={11}/></a>
      </div>
    </div>
  );
}

function TopHero({ variant, onNavigate, onContact, stepPrice }) {
  if (variant === 'old') return <HeroOld onNavigate={onNavigate} onContact={onContact} stepPrice={stepPrice}/>;
  const copy = <HeroCopyV2 onNavigate={onNavigate} onContact={onContact} stepPrice={stepPrice}/>;

  // A1 ギャラリー: 左右に実際の制作サイトをはっきり流し、真ん中は白い紙面にする
  // (以前は背景いっぱいに 30% の濃さでぼかして敷いていたため、灰色のもやに見えていた)
  if (variant === 'a1') {
    return (
      <section className="main-wrap hero-v3 hx hx-v2 hx-a1">
        <div className="hx-side hx-side-l" aria-hidden="true">
          <VScrollCol direction="down" eagerCount={8} images={HERO_WALL[0]}/>
          <VScrollCol direction="up" eagerCount={8} images={HERO_WALL[1]}/>
        </div>
        <div className="hx-side hx-side-r" aria-hidden="true">
          <VScrollCol direction="up" eagerCount={8} images={HERO_WALL[2]}/>
          <VScrollCol direction="down" eagerCount={8} images={HERO_WALL[3]}/>
        </div>
        <div className="main-inner">{copy}</div>
        <div className="hx-only-sp"><HeroShelf onNavigate={onNavigate} compact/></div>
      </section>
    );
  }
  // A2 実績の棚: 白い紙面の下端に、実際の制作サイトを題つきで横に流す (最初の画面の下に「続き」が見える)
  if (variant === 'a2') {
    return (
      <section className="main-wrap hero-v3 hx hx-v2 hx-a2">
        <div className="main-inner">{copy}</div>
        <HeroShelf onNavigate={onNavigate}/>
      </section>
    );
  }
  // A3 黒地: 黒い紙面に白の見出し。背景の作品の壁は白黒にして奥へ下げる
  if (variant === 'a3') {
    return (
      <section className="main-wrap hero-v3 hx hx-v2 hx-a3">
        <HeroWall/>
        <div className="main-inner">{copy}</div>
      </section>
    );
  }

  // A (前回の案): 中央にまとめる
  return (
    <section className="main-wrap hero-v3 hx hx-a">
      <HeroWall/>
      <div className="main-inner">
        <p className="main-catch fadein">日本のDX、世界水準で巻き返す。</p>
        <HeroTitle/>
        <HeroLead stepPrice={stepPrice}/>
        <HeroServiceLinks onNavigate={onNavigate}/>
        <HeroCta onNavigate={onNavigate} onContact={onContact}/>
        <HeroProof onNavigate={onNavigate}/>
      </div>
    </section>
  );
}

// ヒーローのすぐ下の帯。以前の「黒い数字の帯 (英語ラベル・ヒーローと同じ数字)」と「流れる業種タグの帯」の2本を、
// 止まった文字リンクの1本にまとめた。業種のタグは Clarity で押されていたので行き先 (業種別の実績) は残す。
// 無料診断・概算見積・資料請求はヒーローから外し、ここに置く。
function TopQuickBand({ onNavigate, onContact }) {
  const industries = [
    ["クリニック", 'works-clinic'], ["不動産", 'works-realty'], ["建築・工務店", 'works-build'], ["人材", 'works-hr'],
    ["小売・EC", 'works-retail'], ["インフラ・製造", 'works-infra'], ["AIスタートアップ", 'works-ai'],
  ];
  return (
    <div className="hx-band">
      <div className="container hx-band-in">
        <div className="hx-band-group">
          <p className="hx-band-label">業種から実績を見る</p>
          <ul>
            {industries.map(([t, to]) => <li key={t}><a {...navProps(to, onNavigate)}>{t}</a></li>)}
          </ul>
        </div>
        <div className="hx-band-group hx-band-free">
          <p className="hx-band-label">無料で使える</p>
          <ul>
            <li><a {...navProps('diagnostic', onNavigate)}>サイト無料診断</a></li>
            <li><a href="/tools/estimate" onClick={() => nqFunnel('estimate_click', { location: 'top-band' })}>1分で概算見積</a></li>
            <li><button type="button" onClick={() => onContact('top-band')}>資料請求</button></li>
          </ul>
        </div>
      </div>
    </div>
  );
}

// 確認用の案の切り替え。本番ドメイン (nortiqlab.com) では出さない。
function HeroPreviewSwitch({ current }) {
  const [on, setOn] = React.useState(false);
  React.useEffect(() => {
    try { setOn(!/(^|\.)nortiqlab\.com$/.test(window.location.hostname)); } catch (_) { /* 出さない */ }
  }, []);
  if (!on) return null;
  const items = [['old', '整理前'], ['a', 'A（前回）'], ['a1', 'A1 ギャラリー'], ['a2', 'A2 実績の棚'], ['a3', 'A3 黒地']];
  return (
    <div className="hx-switch" role="navigation" aria-label="デザイン案の切り替え (確認用)">
      <span className="hx-switch-label">確認用</span>
      {items.map(([k, label]) => (
        <a key={k} href={`/?hero=${k}`} aria-current={current === k ? 'true' : undefined}
           onClick={(e) => { e.preventDefault(); window.location.assign(`/?hero=${k}`); }}>{label}</a>
      ))}
    </div>
  );
}

// 整理前のファーストビュー (比較用。案が決まったら消す)
function HeroOld({ onNavigate, onContact, stepPrice }) {
  return (
    <React.Fragment>
      {/* =========== HERO: 4-col vertical scroll bg (実績の壁) + H1 + 3 medals ===========
          背景の「作品の壁」は 2026-10 に一度バナーへ置き換えたが、オーナーの指示で元に戻した。
          納品バナー 01/02 は「導入実績」の直下 (.top-banner-section)。
          壁の画像は VScrollCol が 480px 幅の WebP を srcset で優先し、最初に見える数枚だけ eager にする
          (以前は 1600px 幅 × 64 枚が全部 lazy で、LCP がその中の 1 枚になり 12 秒を超えていた)。 */}
      <section className="main-wrap hero-v3">
        <span className="geo-blob b1"></span>
        <span className="geo-blob b2"></span>
        <span className="geo-blob b3"></span>
        <div className="main-wordmark-bg" aria-hidden="true">NORTIQ LABS</div>

        <div className="main-bg" aria-hidden="true">
          <VScrollCol direction="down" eagerCount={4} images={["assets/hero-01.png", "assets/work-asia-exchange.png", "assets/hero-02.png", "assets/work-pleast.png", "assets/hero-03.png", "assets/work-renewal.png", "assets/hero-04.png", "assets/work-rakuyu.png"]}/>
          <VScrollCol direction="up"   eagerCount={4} images={["assets/work-cocopa.png", "assets/hero-05.png", "assets/work-pleast.png", "assets/hero-06.png", "assets/work-asia-exchange.png", "assets/hero-07.png", "assets/work-renewal.png", "assets/hero-08.png"]}/>
          <VScrollCol direction="down" images={["assets/hero-02.png", "assets/work-rakuyu.png", "assets/hero-04.png", "assets/work-cocopa.png", "assets/hero-06.png", "assets/work-taketora.png", "assets/hero-08.png", "assets/work-pleast.png"]}/>
          <VScrollCol direction="up"   images={["assets/work-panza.png", "assets/hero-01.png", "assets/work-asia-exchange.png", "assets/hero-03.png", "assets/work-cocopa.png", "assets/hero-05.png", "assets/work-renewal.png", "assets/hero-07.png"]}/>
        </div>

        <div className="main-inner">
          {/* 2026-12: 最初の画面を組み直した (docs/seo-clarity-2026-12.md)。
              Clarity (過去30日・PC 56表示): 62.5% が最初の画面からほとんどスクロールせずに離れ、無料診断・資料請求・
              メールでお問合せのクリックは0件。押されていたのはメニューの「制作実績」「会社概要」だった。
              以前の最初の画面は、大きな見出しとキャッチコピーとタグ (押せない) と診断の入力欄で埋まり、金額も実績の数字も
              相談のボタンも画面の外にあった。
               - キャッチコピーは見出しの上の1行に移し、見出しの下は「いくらから・だれが対応するか」の文にした。
               - タグは各サービスのページへのリンクにした (ボタンに見えるのに押せなかった)。
               - 相談・制作実績・会社概要のボタンと、実績の数字3つを、診断の入力欄より上に置いた。
               - 無料診断と資料請求はその下に残す。 */}
          <p className="main-catch fadein">日本のDX、世界水準で巻き返す。</p>

          {/* H1 は「このページが何のページか」を検索エンジンとAIクローラに伝える枠。title と主題をそろえる
              (京都・ホームページ制作・システム開発・AI)。2026-12 に「業務システム開発」を入れた。 */}
          <h1 className="main-title">
            <span className="reveal-line"><span>京都の<span className="accent">ホームページ制作</span>・</span></span>
            <span className="reveal-line"><span>業務システム開発・AI導入。</span></span>
          </h1>
          {/* 金額は NORTIQ_PRICING から出す (料金表・各サービスページと同じ数字になる) */}
          <p className="main-lead fadein" data-delay="150">
            <span className="nb">ホームページ制作は{stepPrice('web').price}、</span><span className="nb">業務システムは{stepPrice('dx').priceLabel}{stepPrice('dx').price}{priceTax()}。</span>
            <span className="main-lead-2">ご相談から開発・保守まで、開発者本人が対応します。</span>
          </p>

          <ul className="main-box fadein" data-delay="200">
            {[
              ["ホームページ制作", { to: 'web' }], ["業務システム開発", { href: '/lp/system' }], ["AIチャットボット", { to: 'chatbot' }],
              ["電話AI", { to: 'phone-ai' }], ["業務自動化", { href: '/automation' }],
            ].map(([label, l]) => (
              <li key={label}>
                <a {...(l.href ? { href: l.href } : navProps(l.to, onNavigate))}>{label}<Icon name="arrow-right" size={11}/></a>
              </li>
            ))}
          </ul>

          <div className="main-cta-row main-cta-main fadein" data-delay="250">
            <Button variant="primary" size="lg" onClick={() => onContact('top-hero')} arrow>無料で相談する</Button>
            <Button variant="ghost" size="lg" to={'works'} nav={onNavigate}><Icon name="grid" size={14}/>制作実績を見る</Button>
            <Button variant="ghost" size="lg" to={'company'} nav={onNavigate}>会社概要を見る</Button>
          </div>

          <ul className="main-medaru fadein" data-delay="300">
            <li className="medaru">
              <div className="num"><Counter to={NORTIQ_STATS.clients} suffix="" className="" animate={false}/><sup>社+</sup></div>
              <div className="lbl">制作・支援実績</div>
            </li>
            <li className="medaru">
              <div className="num"><Counter to={24} suffix="" className="" animate={false}/><sup>h</sup></div>
              <div className="lbl">営業日の一次返信</div>
            </li>
            <li className="medaru">
              <div className="num"><Counter to={NORTIQ_STATS.industries} suffix="" className="" animate={false}/><sup>業種</sup></div>
              <div className="lbl">対応業種</div>
            </li>
          </ul>

          {/* 無料診断 (2026-11 にヒーローの主役にした入口)。連絡先なしで結果が出る。URL を入れて押すと /diagnostic がその URL の診断を始める。
              2026-12: 相談・実績・会社概要のボタンの下へ移した (上の注記)。 */}
          <div className="main-diag fadein" data-delay="350">
            <DiagQuickEntry place="top-hero" onNavigate={onNavigate}/>
          </div>
          <div className="main-cta-row main-cta-sub fadein" data-delay="400">
            <Button variant="ghost" size="lg" onClick={onContact} arrow>無料で資料請求する</Button>
            <a className="btn btn-ghost btn-lg" href="/tools"><Icon name="arrow-right" size={14}/>無料ツール（概算見積・AI診断）</a>
          </div>

        </div>
      </section>

      {/* =========== Mix marquee (stats + values) =========== */}
      <MixMarquee items={[
        { num: `${NORTIQ_STATS.clients}+`, text: "Companies Supported" },
        { num: "2025", text: "Since" },
        { num: "24h", text: "Response SLA" },
        { num: priceFrom(NORTIQ_PRICING.web.plans[0].min), text: `Web 制作 開始価格${priceTax()}` },
        { num: String(NORTIQ_STATS.industries), text: "業種カバー" },
        { num: "3", text: "段階的 DX ファネル" },
        { num: "0", text: "AI 重大インシデント" },
      ]}/>

      {/* =========== FC strip =================
          2026-11: 業種のタグをリンクにした。Clarity では「▸ 小売」などが押されていたが、ただの文字で何も起きなかった。
          その業種の実績ページへ、専用の実績ページが無い業種は実績一覧へ送る。
          帯は同じ並びを2回描いて流しているので、2回目は読み上げとキーボード操作から外す。 */}
      <div className="fc-strip">
        <div className="fc-strip-track">
          {[...Array(2)].map((_, dup) => (
            <React.Fragment key={dup}>
              {[
                ["クリニック", 'works-clinic'], ["不動産", 'works-realty'], ["建築", 'works-build'], ["工務店", 'works-build'],
                ["人材", 'works-hr'], ["小売", 'works-retail'], ["AIスタートアップ", 'works-ai'], ["士業", 'works'],
                ["教育", 'works'], ["インフラ", 'works-infra'], ["製造", 'works-infra'], ["NPO/自治体", 'works'],
              ].map(([t, to]) => (
                <a key={t + dup} className="fc-cell" {...navProps(to, onNavigate)}
                   {...(dup ? { 'aria-hidden': 'true', tabIndex: -1 } : {})}>▸ {t}</a>
              ))}
            </React.Fragment>
          ))}
        </div>
      </div>

    </React.Fragment>
  );
}

// ============================================================
// Sub-components
// ============================================================

// ヒーロー背景の「作品の壁」(1列)。装飾なので alt は空 (親の .main-bg が aria-hidden)。
// 2026-10: 表示幅は 1 列あたり 300px 前後なので、build.js の optimizeImages が作る 480px 幅の WebP を
// srcset で優先する (元の 1600px 幅だと 1 枚 60〜140KB、計 1MB 超をファーストビューで読んでいた)。
// eagerCount: 最初から見えている枚数 (4 枚) だけ eager で先に読み、残りは lazy。1〜2 列目にだけ渡す
// (3〜4 列目は 1024px 以下で非表示なので、eager にすると見えない画像まで読む)。
function VScrollCol({ direction, images, eagerCount = 0 }) {
  const items = [...images, ...images];
  const webp = (src) => src.replace(/\.(png|jpe?g)$/i, '.webp');
  const small = (src) => src.replace(/\.(png|jpe?g)$/i, '-480.webp');
  return (
    <div className={`main-col ${direction === 'up' ? 'main-col-rev' : ''}`}>
      <div className="main-col-track">
        {items.map((src, i) => (
          <div key={i} className="main-col-img">
            <picture>
              <source type="image/webp" srcSet={`${small(src)} 480w, ${webp(src)} 1600w`} sizes="(max-width: 1024px) 60vw, 30vw"/>
              <img src={src} alt="" loading={i < eagerCount ? 'eager' : 'lazy'} decoding="async"/>
            </picture>
          </div>
        ))}
      </div>
    </div>
  );
}

// to (ルートID) + nav が渡ればカード全体を実リンクにする。カード型UIの遷移を
// onClick だけで実装すると、クローラからは行き先の無いブロックにしか見えない。
function ReasonCard({ num, emphasis, title, desc, link, onClick, delay, src, to, nav }) {
  const Tag = to && nav ? 'a' : 'article';
  const linkProps = to && nav ? navProps(to, nav) : { onClick };
  return (
    <Tag className="reason-card fadein" {...linkProps} data-delay={delay}>
      <div className="row" style={{ justifyContent: 'space-between', marginBottom: 16 }}>
        <span className="reason-num">{num}</span>
        <Icon name="arrow-right" size={14}/>
      </div>
      <Placeholder label={title} caption={`reason / ${num}`} aspect="16/10" src={src} alt={altFor(src)} fit/>
      <div style={{ padding: '20px 0 0' }}>
        <p className="reason-emphasis">{emphasis}</p>
        <h3 className="reason-title">{title}</h3>
        <p className="reason-desc">{desc}</p>
        <span className="reason-link">{link}<Icon name="arrow-right" size={12}/></span>
      </div>
    </Tag>
  );
}

function WorkCard({ tag, title, stat, services, src }) {
  return (
    <div className="card card-link" style={{ padding: 0, overflow: 'hidden' }}>
      <Placeholder label="" caption="" aspect="16/10" src={src} alt={`${title}の制作実績`} fit/>
      <div style={{ padding: '20px 24px 24px' }}>
        <div className="row" style={{ justifyContent: 'space-between', marginBottom: 12 }}>
          <span className="tag">{tag}</span>
          <span className="small text-mono text-accent" style={{ fontWeight: 700 }}>{stat}</span>
        </div>
        <h3 style={{ fontSize: 17, fontWeight: 700, margin: 0, lineHeight: 1.5, marginBottom: 12 }}>{title}</h3>
        <div className="row-tight">
          {(services || []).map((s, i) => (
            <span key={i} className="small text-mono" style={{ color: 'var(--text-3)' }}>· {s}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

// priceLabel は金額の種類 (初期費用 / PoC)。金額の前に小さく出して、月額と読み違えないようにする。
// 税の表記は全カード共通なので、ここで priceTax() を金額の後ろに付ける。
// (styles.css に専用のクラスが無いので inline style。数字は .feature-trio-price の大きさのまま)
function FeatureTrioCard({ vertical, titlePrefix, titleSuffix, sub, desc, price, priceLabel, featured, onClick, delay, to, nav }) {
  const priceSmall = { fontSize: 12, fontWeight: 500, color: 'var(--text-3)', fontFamily: 'var(--font-jp)' };
  const Tag = to && nav ? 'a' : 'article';
  const linkProps = to && nav ? navProps(to, nav) : { onClick };
  return (
    <Tag className={`feature-trio-card fadein${featured ? ' featured' : ''}`} {...linkProps} data-delay={delay}>
      <div className="row" style={{ marginBottom: 16 }}>
        <span className="step-num">{vertical}</span>
      </div>
      <div className="feature-trio-title">
        <h3><span className="accent-block">{titlePrefix}</span>{titleSuffix}</h3>
        <p>{sub}</p>
      </div>
      <p className="body" style={{ fontSize: 13, marginTop: 16, marginBottom: 24, lineHeight: 1.9 }}>{desc}</p>
      <div className="feature-trio-price">
        {priceLabel && <span style={{ ...priceSmall, marginRight: 4 }}>{priceLabel} </span>}
        {price}
        <span style={priceSmall}>{priceTax()}</span>
      </div>
      <div className="feature-trio-cta">機能一覧を見る<Icon name="arrow-right" size={14}/></div>
    </Tag>
  );
}

function GalleryTabs({ onNavigate }) {
  const tabs2 = ["不動産", "クリニック", "建築", "人材", "コーポレート", "AI・DX"];
  const [tab, setTab] = React.useState(0);
  const data = [
    [
      { tag: "不動産", t: "投資物件専門サイト × 物件管理 (ESTIA PARTNERS)", stat: "反響 2.7×", route: 'works-realty', img: "assets/work-estia.png", demo: "/showcase/estia" },
      { tag: "不動産", t: "賃貸オーナー向け管理ポータル (オーナーズデスク)", stat: "工数 -45%", route: 'works-realty', img: "assets/work-ownersdesk.png", demo: "/showcase/ownersdesk" },
      { tag: "不動産", t: "売却査定LPの刷新 (うちいくら？)", stat: "査定依頼 +180%", route: 'works-realty', img: "assets/work-uchiikura.png", demo: "/showcase/uchiikura" },
      { tag: "不動産", t: "中古リノベ専門のブランドサイト (RENOVE STORY)", stat: "問合せ 2.1×", route: 'works-realty', img: "assets/work-renovestory.png", demo: "/showcase/renovestory" },
      { tag: "不動産", t: "都心売買仲介の集客サイト (TOKYO HOMES AGENT)", stat: "反響 2.4×", route: 'works-realty', img: "assets/work-tokyohomes.png", demo: "/showcase/tokyohomes" },
      { tag: "不動産", t: "新時代の不動産投資ブランド構築 (PLEAST)", stat: "問合せ 3.2×", route: 'works-realty', img: "assets/work-pleast.png" },
    ],
    [
      { tag: "クリニック", t: "地域密着型クリニックのリニューアル (あおぞら Family Clinic)", stat: "問い合わせ 2.4×", route: 'works-clinic', img: "assets/work-aozora-family.png" },
      { tag: "クリニック", t: "内科クリニックの予約サイト構築 (あおぞら内科クリニック)", stat: "予約 +83%", route: 'works-clinic', img: "assets/work-aozora-naika.png" },
      { tag: "クリニック", t: "クリニックグループのコーポレート (Tokyo Clinic Group)", stat: "応募 1.9×", route: 'works-clinic', img: "assets/work-tokyoclinic.png", demo: "/showcase/tokyoclinic" },
      { tag: "クリニック", t: "皮膚科ブランドサイト × 集客連動 (AIRA CLINIC GINZA)", stat: "PV 2.7×", route: 'works-clinic', img: "assets/hero-05.png" },
      { tag: "クリニック", t: "歯科医院の総合 LP 構築 (白藍 HAKURAN DENTAL)", stat: "予約 +110%", route: 'works-clinic', img: "assets/hero-04.png" },
      { tag: "クリニック", t: "美容外来のブランドサイト (クマ取り専門外来)", stat: "予約離脱 -42%", route: 'works-clinic', img: "assets/hero-06.png" },
    ],
    [
      { tag: "建築", t: "大規模修繕・建物リニューアル (Renew Reuse Loop)", stat: "問合せ 2.6×", route: 'works-build', img: "assets/work-renewal.png" },
      { tag: "建築", t: "不断水水替工法 RAKUYU-Z テクニカルサイト", stat: "BtoB商談 +210%", route: 'works-build', img: "assets/work-rakuyu.png" },
      { tag: "建築", t: "注文住宅メーカーの集客サイト (木香の家)", stat: "資料請求 2.6×", route: 'works-build', img: "assets/work-mokka.png", demo: "/showcase/mokka" },
      { tag: "建築", t: "設計事務所のポートフォリオ刷新 (ARAI ARCHITECTS)", stat: "問合せ 1.8×", route: 'works-build', img: "assets/work-araiarch.png", demo: "/showcase/araiarch" },
      { tag: "建築", t: "外構工事会社のローカルSEO (グリーンゲート京都)", stat: "MEO 1位", route: 'works-build', img: "assets/work-greengate.png", demo: "/showcase/greengate" },
      { tag: "建築", t: "建材メーカーの製品LP (THERMOX)", stat: "BtoB商談化 3.4×", route: 'works-build', img: "assets/work-thermox.png", demo: "/showcase/thermox" },
    ],
    [
      { tag: "人材", t: "外国人材組合の総合ブランドサイト", stat: null, route: 'works-hr', img: "assets/work-asia-exchange.png" },
      { tag: "人材", t: "新卒採用ブランドサイト構築 (AXIA · NEW GRADUATES)", stat: "エントリー 2.1×", route: 'works-hr', img: "assets/hero-07.png" },
      { tag: "人材", t: "IT企業の中途採用LP (NEXTCODE · JOIN US)", stat: "応募単価 -38%", route: 'works-hr', img: "assets/work-nextcode.png", demo: "/showcase/nextcode" },
      { tag: "人材", t: "派遣会社の登録LP (ワークリンク関西)", stat: "登録 1.7×", route: 'works-hr', img: "assets/work-worklink.png", demo: "/showcase/worklink" },
      { tag: "人材", t: "外国人材紹介の英日バイリンガル (BRIDGE WORKS JAPAN)", stat: "海外PV 4×", route: 'works-hr', img: "assets/work-bridgeworks.png", demo: "/showcase/bridgeworks" },
      { tag: "人材", t: "業界特化型エージェント刷新 (メディキャリア)", stat: "成約 +44%", route: 'works-hr', img: "assets/work-medicareer.png", demo: "/showcase/medicareer" },
    ],
    [
      { tag: "コーポレート", t: "ゴルフリゾート (COCOPA) のブランドサイト", stat: "予約 1.9×", route: 'works-lp-corp', img: "assets/work-cocopa.png" },
      { tag: "コーポレート", t: "京都のキッチンカー (panza) ブランドLP", stat: "SNS流入 4.6×", route: 'works-lp-corp', img: "assets/work-panza.png" },
      { tag: "コーポレート", t: "京都の骨董店 (TAKETORA) バイリンガルEC", stat: "海外PV 5.2×", route: 'works-lp-corp', img: "assets/work-taketora.png" },
      { tag: "コーポレート", t: "テナント仲介のコーポレート (京町テナント商事)", stat: "成約 +33%", route: 'works-realty', img: "assets/work-kyomachi.png", demo: "/showcase/kyomachi" },
      { tag: "コーポレート", t: "精密部品メーカーの再構築 (京西精機)", stat: "PV 1.6×", route: 'works-infra', img: "assets/work-kyosai.png", demo: "/showcase/kyosai" },
      { tag: "コーポレート", t: "コンサルファームのサービス紹介 (衿立パートナーズ)", stat: "DL +260%", route: 'works-infra', img: "assets/work-eritate.png", demo: "/showcase/eritate" },
    ],
    [
      { tag: "DX・アプリ", t: "中古フィギュア店の AI 在庫登録システム (TAKETORA)", stat: "AI同定 3層", route: 'works-retail' },
      { tag: "自社プロダクト", t: "ブログボット — AI投稿アシスタント", stat: "運用工数 1/10", route: 'product-wpchat', img: "assets/blog-blog-bot.png" },
      { tag: "研究開発", t: "VetoNet — AI エージェント検証レイヤ", stat: "白書公開予定", route: 'product-vetonet', img: "assets/vetonet-dashboard.png" },
      { tag: "AI", t: "AIスタートアップのシード期 LP (Sable)", stat: "商談化率 4.2×", route: 'works-ai', img: "assets/work-sable.png", demo: "/showcase/sable" },
      { tag: "AI", t: "BtoB SaaS のサービスサイト (ATLAS ML Engine)", stat: "問合せ +210%", route: 'works-ai', img: "assets/work-atlas.png", demo: "/showcase/atlas" },
      { tag: "小売", t: "サブスク EC のリピート率改善 (Quiet Objects)", stat: "解約率 -32%", route: 'works-retail', img: "assets/work-quietobjects.png", demo: "/showcase/quietobjects" },
    ],
  ];
  return (
    <section className="section-pad">
      <div className="container">
        <div className="section-head">
          <h2 className="section-title fadein">制作実績</h2>
          <p className="section-sub fadein">PRODUCTION RESULTS</p>
          <p className="lede fadein" style={{ margin: '24px auto 0' }}>
            これまで{NORTIQ_STATS.clients}社のWEB戦略・運用支援実績をもとに、地域密着の中小企業を中心に幅広くサポートしています。<br/>
            ホームページ制作だけでなく、SEO・広告運用・反響分析・コンテンツ改善まで一貫対応。
          </p>
        </div>
        <div className="gallery-tabs fadein">
          {tabs2.map((t, i) => (
            <button key={t} className={`gallery-tab${tab === i ? ' active' : ''}`} onClick={() => setTab(i)}>{t}</button>
          ))}
        </div>
        <div className="grid-3 top-gallery-grid" style={{ marginTop: 32 }}>
          {data[tab].slice(0, 6).map((w, i) => (
            <a key={i} className="card card-link fadein" data-delay={i * 80} style={{ padding: 0, overflow: 'hidden', cursor: 'pointer' }}
               {...(w.demo ? { href: w.demo, onClick: (e) => { e.preventDefault(); openShowcase(w.demo, w.t); } } : navProps(w.route, onNavigate))}>
              <WorkShot work={{ img: w.img, title: w.t, tag: w.tag }}/>
              <div style={{ padding: '18px 22px 20px' }}>
                <div className="row" style={{ justifyContent: 'space-between', marginBottom: 12 }}>
                  <span className="tag">{w.tag}</span>
                  {w.stat && <span className="stat-pill">{w.stat}</span>}
                </div>
                <h3 style={{ fontSize: 15, fontWeight: 700, margin: 0, lineHeight: 1.6 }}>{w.t}</h3>
                <span className="work-cta">{w.demo ? 'サイトをこの場で見る' : '実績の詳細を見る'}<Icon name="arrow-right" size={12}/></span>
              </div>
            </a>
          ))}
        </div>
        <div style={{ textAlign: 'center', marginTop: 48 }}>
          <Button variant="ghost" to={'works'} nav={onNavigate}>全実績一覧を見る<Icon name="arrow-right" size={14}/></Button>
        </div>
      </div>
    </section>
  );
}

function VoiceBubble({ tag, quote, name, role, reversed, delay, src }) {
  return (
    <figure className={`voice-bubble fadein${reversed ? ' reversed' : ''}`} data-delay={delay}>
      <div className="voice-avatar">
        <Placeholder label={src ? "" : tag} caption="" aspect="1/1" src={src} alt={`${name}（${role}）`} fit/>
      </div>
      <div className="voice-content">
        <blockquote>{quote}</blockquote>
        <figcaption>
          <strong>{name}</strong>
          <span style={{ color: 'var(--text-3)' }}>· {role}</span>
        </figcaption>
      </div>
    </figure>
  );
}


Object.assign(window, { TopPage });
