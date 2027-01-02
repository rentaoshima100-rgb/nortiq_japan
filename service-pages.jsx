// ============================================================
// Nortiq Labs — Service Pages (Web制作 / AIチャットボット / DX・ML)
// ============================================================

// ---------------- Shared sub-components ----------------
// PageHero is imported from components.jsx (global). Local definition removed.

function PainList({ items }) {
  return (
    <div className="pain-grid">
      {items.map((it, i) => (
        <div key={i} className="pain-item">
          <div className="pain-mark">PAIN — {String(i + 1).padStart(2, '0')}</div>
          <h3 style={{ fontSize: 19, fontWeight: 500, margin: 0, marginTop: 4, lineHeight: 1.5 }}>{it.title}</h3>
          {it.desc && <p className="body" style={{ fontSize: 14, marginTop: 4 }}>{it.desc}</p>}
        </div>
      ))}
    </div>
  );
}

function FeatureList({ items }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1, background: 'var(--border)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
      {items.map((it, i) => (
        <div key={i} style={{ background: 'var(--bg)', padding: 32 }}>
          <div className="row" style={{ marginBottom: 16, justifyContent: 'space-between' }}>
            <span className="step-num">/ {String(i + 1).padStart(2, '0')}</span>
            <span style={{ color: 'var(--accent)' }}><Icon name="check" size={18} stroke={1.8}/></span>
          </div>
          <h3 className="display-s" style={{ fontSize: 22, marginBottom: 12 }}>{it.title}</h3>
          <p className="body" style={{ fontSize: 14 }}>{it.desc}</p>
        </div>
      ))}
    </div>
  );
}

// 金額の段 (ラベル → 大きい数字 → 目安レンジ)。PricingTable のカードと、/pricing の保守・運用の
// 見出し金額 (info-pages.jsx) が同じ見た目になるよう、1つにまとめてある。
//  - label / tax: 数字の上に小さく「初期費用（税別）」「月額（税別）」。月額プランの unit も「万円〜」に
//    そろえたので (「万円/月〜」は廃止)、このラベルが無いと DX の運用が月額だと読み取れない。
//  - range: 数字の直下に「目安 …」(DX の上限つきレンジ)。空なら出さない。
// styles.css は触らない決まりなので、足した部分は inline style。.stack-s の子として置く前提なので
// margin は付けない (inline の margin は .stack-s の間隔を打ち消してしまう)。
function PriceFigure({ label, tax, amount, unit, range }) {
  return (
    <React.Fragment>
      {(label || tax) && (
        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-3)', letterSpacing: '0.04em' }}>
          {label}{tax ? `（${tax}）` : ''}
        </div>
      )}
      <div className="price-amount num">{amount}{unit && <sub>{unit}</sub>}</div>
      {range && <div className="small" style={{ color: 'var(--text-2)', fontWeight: 500 }}>{range}</div>}
    </React.Fragment>
  );
}

// 料金表。rows は content-data.jsx の pricePlanRows() で作る。/web・/chatbot・/dx と /pricing が同じ rows を
// 渡すので、どのページでも金額・期間・プランの中身が一致する (以前は /pricing が短縮版を別に手書きしていた)。
//  - 期間・ページ数・サポート月数は、pricePlanRows が features の行として差し込んでくる。
//  - featuredIndex を渡さなければ row.recommended の行を強調する。強調しない表は -1 を渡す。
//  - amount の無い行 (保守・運用。プラン別の月額が未定) は金額の段を出さない。
//  - note は表の下の注記 (AIチャットボットの月額など)。
// 以前あった r.from の <sup> は styles.css にスタイルが無く大きく出てしまうので、label に置き換えた。
//  - onConsult(row) を渡すと、各カードの下に「このプランで相談する」を出す (2026-11、/pricing 用)。
//    Clarity では料金表に入った人はほぼ最後まで読むのに、表の中に次の一歩が無く、プランの説明文が押されていた。
function PricingTable({ rows, featuredIndex, note, onConsult }) {
  const recommended = rows.findIndex((r) => r.recommended);
  const featured = featuredIndex != null ? featuredIndex : (recommended >= 0 ? recommended : 1);
  return (
    <React.Fragment>
      <div className="price-grid">
        {rows.map((r, i) => (
          <div key={r.key || i} className={`price-card ${i === featured ? 'featured' : ''}`}>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <span className="step-num">{r.plan}</span>
              {i === featured && <span className="tag" style={{ color: 'var(--accent-text)', borderColor: 'var(--accent)' }}>RECOMMENDED</span>}
            </div>
            {(r.amount != null || r.tagline) && (
              <div className="stack-s">
                {r.amount != null && <PriceFigure label={r.label} tax={r.tax} amount={r.amount} unit={r.unit} range={r.range}/>}
                {r.tagline && <p className="small" style={{ color: 'var(--text-3)' }}>{r.tagline}</p>}
              </div>
            )}
            <ul className="price-features">
              {r.features.map((f, j) => (
                <li key={j}>
                  <span className="check"><Icon name="check" size={14} stroke={1.8}/></span>
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            {onConsult && (
              <div className="price-card-cta">
                <Button variant={i === featured ? 'primary' : 'ghost'} onClick={() => onConsult(r)}>このプランで相談する<Icon name="arrow-right" size={13}/></Button>
              </div>
            )}
          </div>
        ))}
      </div>
      {note && (
        <div style={{ marginTop: 32, padding: 24, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', textAlign: 'center' }}>
          <p className="body" style={{ fontSize: 14, margin: 0 }}>{note}</p>
        </div>
      )}
    </React.Fragment>
  );
}

// AIチャットボットの月額の注記。/chatbot と /pricing (info-pages.jsx) が表の下に同じ文を出す。
// カードの大きい数字は初期 (構築) 費用で、継続の月額はサービス全体の開始価格だけが決まっている。
// プラン別の月額は未定なので、ここで勝手に作らない。
function ChatbotMonthlyNote() {
  const c = NORTIQ_PRICING.chatbot;
  return (
    <React.Fragment>
      カードの金額は導入時の初期費用です。継続利用は<span className="text-accent" style={{ fontWeight: 500 }}>{priceMonthly(c.monthlyMin)}{priceTax()}</span>。{c.monthlyNote}。
    </React.Fragment>
  );
}

// 京都・リニューアルの専用ページ (lp/service/kyoto・lp/service/renewal) への入口。2026年10〜12月は「京都」と
// 「リニューアル」の検索に出るページがサイトに無かったので、2027-01 に足した。静的ページなので通常の <a href> で
// 遷移させる。絵はリンク先の1枚目と同じファイル (読み込み済みになり、リンク先が早く出る)。切り取りは styles.css。
function WebEntryLinks() {
  const items = [
    { key: 'kyoto', href: '/service/kyoto', img: '/assets/lp/web-service/kyoto-town.svg', w: 1600, h: 1020,
      title: '京都のホームページ制作', desc: '契約の前に、トップページ案を無料でお見せします。京都の会社のサイト1,949件を調べた結果も載せています。' },
    { key: 'renewal', href: '/service/renewal', img: '/assets/lp/web-service/move.svg', w: 1960, h: 590,
      title: 'ホームページリニューアル', desc: <>検索の評価やメールなど、作り直す前に残すものを決めます。<span className="nw">部分修正で</span>足りるかどうかも分かります。</> },
  ];
  return (
    <section className="section-pad-sm web-entry" aria-labelledby="web-entry-title">
      <div className="container">
        <h2 className="display-s" id="web-entry-title"><span className="nw">京都で作る方、</span><span className="nw">今のサイトを作り直す方へ</span></h2>
        <div className="web-entry-grid">
          {items.map((x) => (
            <a key={x.key} className={'web-entry-item web-entry-' + x.key} href={x.href}>
              <div className="web-entry-pic"><img src={x.img} width={x.w} height={x.h} alt=""/></div>
              <div className="web-entry-body">
                <h3>{x.title}<Icon name="arrow-right" size={18}/></h3>
                <p>{x.desc}</p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

// ============================================================
// 1) Web 制作
// ============================================================
function WebPage({ onNavigate, onContact }) {
  // 金額・制作期間・サポート月数・保守の月額は content-data.jsx の NORTIQ_PRICING が唯一の出典。
  // バッジ・PROCESS・料金表・FAQ を同じデータから作るので、ページ内で数字が食い違わない。
  const P = NORTIQ_PRICING;
  const plans = P.web.plans;
  const consultTime = P.consult.minutes[0] + '〜' + P.consult.minutes[1] + '分';
  // 「Light 1ヶ月・Standard 3ヶ月・Premium 6ヶ月」
  const supportByPlan = plans.map((p) => p.name + ' ' + p.supportMonths + 'ヶ月').join('・');
  // 月次レビュー会が付く最初のプラン (それより上のプランにも付く)。
  const reviewFrom = plans.find((p) => p.monthlyReview);
  return (
    <main className="page-fade">
      <PageHero
        eyebrow="STEP 01 / WEB 制作"
        title="集客できるホームページ制作"
        sub={<>ただ作るだけのサイトは、もう作りません。</>}
        watermark="WEB"
        pageNo="01"
        lede="集客と問い合わせ獲得を前提に設計する Web 制作。WordPress / 静的サイト / Next.js を、目的に合わせて適切に選びます。"
        badges={["WordPress", "Next.js", "WCAG 2.1 AA", "Core Web Vitals Good", priceFrom(plans[0].min) + priceTax()]}
        onContact={() => onContact('web')}
        subCta="制作実績を見る"
        subCtaTo="works"
        nav={onNavigate}
        visual={{ id: 'web-hero', base: 'assets/banners/05_web_1x1', alt: '集客できるホームページ制作のイメージ: 担当者とサイト画面、お問い合わせ数の推移グラフ。オリジナルデザイン・スマホ最適化・SEO内部対策' }}
      />

      {/* 京都・リニューアルの専用ページへの入口 */}
      <WebEntryLinks/>

      {/* PAINS */}
      <section className="section-pad-sm">
        <div className="container">
          <div className="eyebrow" style={{ marginBottom: 16 }}>PROBLEMS / こんな課題ありませんか</div>
          <h2 className="display-m" style={{ marginBottom: 48, maxWidth: 880 }}>
            「作っただけ」のサイトで止まっていませんか?
          </h2>
          <PainList items={[
            { title: "問い合わせが、来ない", desc: "ヒーローに何を載せるか・どこに CTA を置くかが設計されていないと、訪問者は迷って離脱します。" },
            { title: "ブログの更新が、止まる", desc: "WordPress を導入したが結局誰も更新できない、結果 SEO 流入も伸びない。" },
            { title: "デザインが、古臭い", desc: "5〜10年前のテンプレートのまま。スマホで見づらく、競合と比較した時に見劣りします。" },
            { title: "公開後、何も伸びない", desc: "運用設計がなく、Google Analytics を見ても何を改善すべきか判断できない。" },
          ]}/>
        </div>
      </section>

      {/* FEATURES */}
      <section className="section-pad" style={{ background: 'var(--bg-2)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <SectionHead
            eyebrow="FEATURES / Nortiq Labs の Web 制作"
            title={<React.Fragment>ただの Web 制作会社では、<span className="nw">ありません。</span></React.Fragment>}
            lede="3 段階ファネルを設計に組み込みつつ、Web 制作単体の発注も歓迎しています。"
          />
          <FeatureList items={[
            { title: "段階的 DX 視野での設計", desc: "「公開して終わり」ではなく、AIチャットボット / DX 実装への接続を最初から見据えた構造で設計します。" },
            { title: "WordPress と Next.js、両方プロ", desc: "更新性重視なら WordPress、パフォーマンス・拡張性重視なら Next.js。プロジェクトに合わせて選定。" },
            { title: "集客導線の組み込み", desc: "ヒアリングでターゲットと検索キーワードを言語化し、コンテンツ構成 / 内部リンク / SEO までを一気通貫設計。" },
            { title: "Core Web Vitals Good 全域", desc: "LCP 1.5s 以下を標準目標として実装。フッターにスコアバッジを表示するレベルで、技術的に妥協しません。" },
            { title: "アクセシビリティ WCAG 2.1 AA", desc: "業界標準準拠。コンプライアンス重視の企業の選定基準もクリアします。" },
            { title: "バイリンガル対応可", desc: "必要に応じて日本語 × 英語の二言語サイトも構築。英語のコピーライティングにも対応します。" },
          ]}/>
        </div>
      </section>

      {/* PROCESS */}
      <section className="section-pad">
        <div className="container">
          <SectionHead
            eyebrow="PROCESS / 制作プロセス"
            title="6 ステップで、確実に。"
          />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.3fr', gap: 64, alignItems: 'flex-start' }}>
            <ol className="process-list" style={{ counterReset: 'step' }}>
              <ProcessStep title="ヒアリング" desc={`現状の課題、ターゲット、目標。${consultTime}の${P.consult.format} MTG。`}/>
              <ProcessStep title="情報設計・ワイヤフレーム" desc="サイトマップ、ページ別ワイヤ、コピーの方向性をドキュメントで提示。"/>
              <ProcessStep title="デザイン" desc="ヒーロー含む主要ページの hi-fi デザイン。レビュー2回まで含む。"/>
              <ProcessStep title="開発・実装" desc="WordPress または Next.js での実装。ステージング環境でのレビューを並行。"/>
              <ProcessStep title="公開・移行" desc="DNS 切替、旧 URL からの 301 リダイレクト、GA4 / GSC 設定。"/>
              {/* サポート期間と月次レビュー会はプランで違う。以前は全プラン共通で3ヶ月・月次レビューつきと読める文だった。 */}
              <ProcessStep title="運用・改善" desc={`公開後のサポート期間中（${supportByPlan}）に改善施策を実行。${reviewFrom ? reviewFrom.name + ' 以上は月次レビュー会つき。' : ''}`}/>
            </ol>
            <div style={{ position: 'sticky', top: 100 }}>
              <Placeholder label="Process Diagram" caption="6 steps · web build" aspect="4/5" src="assets/process-6steps.png" fit/>
            </div>
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section className="section-pad" style={{ background: 'var(--bg-2)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <SectionHead
            eyebrow="PRICING / Web 制作の料金"
            title="3 つのプラン、明朗会計。"
            lede={P.taxNote + '。目安の金額で、実際の費用はヒアリング後にご提案します。'}
            align="center"
          />
          <PricingTable rows={pricePlanRows('web')}/>
        </div>
      </section>

      {/* WORKS */}
      <section className="section-pad">
        <div className="container">
          <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 48 }}>
            <div>
              <div className="eyebrow" style={{ marginBottom: 16 }}>WORKS / Web 制作の実績</div>
              <h2 className="display-m">業種を超えて、つくってきました。</h2>
            </div>
            <Button variant="text">すべての実績を見る<Icon name="arrow-right" size={13}/></Button>
          </div>
          <div className="grid-3">
            <WorkCard tag="クリニック" title="地域密着型クリニックのリニューアル" stat="問い合わせ 2.4×" services={["Web制作", "AIチャットボット"]} src="assets/hero-05.png"/>
            <WorkCard tag="不動産" title="都内不動産仲介の集客サイト構築" stat="月間PV 3.1×" services={["Web制作", "SEO"]} src="assets/work-pleast.png"/>
            <WorkCard tag="AI スタートアップ" title="シードラウンド時の Tech 企業 LP" stat="商談化率 4.2×" services={["Web制作"]} src="assets/hero-08.png"/>
          </div>
        </div>
      </section>

      {/* 業種特化LP (監理団体・登録支援機関) への導線 */}
      <IndustryLpBanner/>

      {/* NEXT STEP */}
      <section className="section-pad" style={{ background: 'var(--bg-2)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48, alignItems: 'center' }}>
            <div>
              <div className="eyebrow eyebrow-accent" style={{ marginBottom: 16 }}>NEXT STEP / 段階的に</div>
              <h2 className="display-m" style={{ marginBottom: 16 }}>
                サイト公開後、AIチャットボットで<br/>さらに効率化できます。
              </h2>
              <p className="lede">
                Web 制作の段階で AIチャットボット導入を見据えた構造にしておけば、後から組み込む時のコストを大幅に下げられます。
              </p>
              <div style={{ marginTop: 32 }}>
                <Button variant="ghost" to={'chatbot'} nav={onNavigate}>STEP 02 を見る<Icon name="arrow-right" size={14}/></Button>
              </div>
            </div>
            <Placeholder label="Funnel · 02" caption="AI 投稿アシスタント (next step)" aspect="4/3" src="assets/pdf/loop-ai-04.png" fit/>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section-pad">
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 64, alignItems: 'flex-start' }}>
            <div>
              <div className="eyebrow" style={{ marginBottom: 16 }}>FAQ / よくある質問</div>
              <h2 className="display-m">不安は、先に解消。</h2>
            </div>
            <FAQ items={[
              { q: "納期はどのくらいですか?", a: plans.map((p, i) => p.name + (i === 0 ? ' プランで' : ' で') + pricePeriod(p)).join('、') + 'を目安にしています。コンテンツの準備状況によって変動します。' },
              { q: "WordPress と Next.js、どちらを選べばいいですか?", a: "ブログ更新を社内で頻繁に行いたい場合は WordPress、更新頻度よりパフォーマンスや拡張性を重視する場合は Next.js を推奨します。初回ヒアリングで一緒に決定します。" },
              { q: "ロゴやデザインの素材がないのですが?", a: "ブランドガイドラインから一緒に整える形でも対応可能です。必要に応じてデザイナーをアサインします。" },
              { q: "公開後のサポート範囲は?", a: plans.map((p) => p.name + ' は' + p.supportMonths + 'ヶ月').join('、') + 'のサポートを含みます。それ以降は月次の保守契約（' + priceMonthly(P.maintenance.monthlyMin) + '・' + P.tax + '）で継続可能です。' },
              { q: "契約形態は?", a: "請負契約が基本ですが、長期の改善伴走をご希望の場合は準委任契約 (月額) もご相談いただけます。" },
              { q: "助成金・補助金は使えますか?", a: "IT導入補助金などの活用を視野に入れた DX 投資のご相談を承っています。なお、補助金申請の手続きサポート（登録 IT 導入支援事業者としての対応）は現在準備中です。" },
            ]}/>
          </div>
        </div>
      </section>

      <CTAStrip onContact={() => onContact('web')} onNavigate={onNavigate} />
    </main>
  );
}

function ProcessStep({ title, desc }) {
  return (
    <li className="process-item">
      <div className="process-num text-mono"></div>
      <div>
        <h3 style={{ fontSize: 19, fontWeight: 500, margin: 0, marginBottom: 8 }}>{title}</h3>
        <p className="body" style={{ fontSize: 14, margin: 0 }}>{desc}</p>
      </div>
    </li>
  );
}

// ============================================================
// 2) AIチャットボット
// ============================================================
function ChatbotPage({ onNavigate, onContact }) {
  // カードの金額は初期 (構築) 費用、継続は月額。どちらも content-data.jsx の NORTIQ_PRICING から出す。
  const P = NORTIQ_PRICING;
  const monthlyFrom = priceMonthly(P.chatbot.monthlyMin);
  return (
    <main className="page-fade">
      <PageHero
        eyebrow="STEP 02 / AIチャットボット"
        title="AIチャットボット導入・開発"
        sub={<>WordPress のブログ更新が止まる、を解決します。</>}
        watermark="AI"
        pageNo="02"
        lede="質問するだけで記事が書ける、Nortiq Labs 内製の AIチャットボット 投稿ツール。SEO 流入を止めないための、現実解です。"
        badges={["自社プロダクト", "WordPress 連携", "OpenAI / Claude", '初期費用' + priceFrom(P.chatbot.plans[0].min) + priceTax()]}
        onContact={() => onContact('chatbot')}
        subCta="製品詳細を見る"
        subCtaTo="product-wpchat"
        nav={onNavigate}
        visual={{ id: 'chatbot-hero', base: 'assets/banners/06_chatbot_1x1', alt: 'AIチャットボットのイメージ: 「今週のブログ記事を書いて」と頼むと「できました！」と記事が仕上がる。質問するだけで記事が書ける' }}
      />

      {/* SPIRAL OF DECLINE */}
      <section className="section-pad-sm">
        <div className="container">
          <div className="eyebrow" style={{ marginBottom: 16 }}>THE SPIRAL / 衰退の連鎖</div>
          <h2 className="display-m" style={{ marginBottom: 48, maxWidth: 880 }}>
            ブログが止まると、問い合わせも止まります。
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, alignItems: 'stretch' }}>
            {[
              { n: "01", t: "ブログ更新の停止", d: "リソース不足 / ネタ切れ / 担当者の退職" },
              { n: "02", t: "SEO 流入の低下", d: "新規記事ゼロ → 検索順位が徐々に後退" },
              { n: "03", t: "サイトへの訪問が減る", d: "競合のメディアに、検索流入を奪われる" },
              { n: "04", t: "問い合わせが、来なくなる", d: "気付いた頃には、再起動コストが高い" },
            ].map((it, i) => (
              <div key={i} style={{
                padding: 24,
                background: i === 3 ? 'var(--surface)' : 'var(--bg-2)',
                border: '1px solid var(--border)',
                borderColor: i === 3 ? 'var(--accent)' : 'var(--border)',
                borderRadius: 'var(--radius-lg)',
                position: 'relative',
              }}>
                <div className="step-num" style={{ marginBottom: 16 }}>{it.n}</div>
                <h3 style={{ fontSize: 17, fontWeight: 500, margin: 0, marginBottom: 8, color: i === 3 ? 'var(--accent)' : 'var(--text)' }}>{it.t}</h3>
                <p className="small" style={{ color: 'var(--text-2)' }}>{it.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SOLUTION */}
      <section className="section-pad" style={{ background: 'var(--bg-2)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: 64, alignItems: 'center' }}>
            <div>
              <div className="eyebrow eyebrow-accent" style={{ marginBottom: 16 }}>SOLUTION / 解決策</div>
              <h2 className="display-m" style={{ marginBottom: 24 }}>
                質問するだけで、<br/>記事が書けます。
              </h2>
              <p className="lede" style={{ marginBottom: 24 }}>
                AIチャットボットに質問しながら骨子を作り、本文展開、WordPress 投稿までを自動化。<span style={{ color: 'var(--text)' }}>月 2 本のブログ運用が、月 1 時間で回せます。</span>
              </p>
              <div className="stack-m" style={{ marginBottom: 32 }}>
                <SolutionBullet n="01" title="質問するだけで骨子作成" desc="チャット形式で要点をヒアリングし、見出し構造を提案"/>
                <SolutionBullet n="02" title="本文展開 + 画像生成" desc="プロンプトに沿って本文を肉付け、必要に応じて画像生成も"/>
                <SolutionBullet n="03" title="WordPress に直接投稿" desc="ドラフト or 公開を選択、SEO メタ情報も自動生成"/>
              </div>
              <Button variant="primary" onClick={() => onContact('chatbot')} arrow>導入の相談をする</Button>
            </div>
            <div className="stack-m">
              <Placeholder label="Desktop UI" caption="A · Notion-style (PC)" aspect="4/3" src="assets/chatbot-ui-desktop.png" fit/>
              <Placeholder label="Mobile UI" caption="C · iPhone" aspect="4/5" src="assets/chatbot-ui-mobile.png" fit/>
            </div>
          </div>
        </div>
      </section>

      {/* RESULTS */}
      <section className="section-pad">
        <div className="container">
          <SectionHead
            eyebrow="RESULTS / 導入による効果"
            title="数字で見る、導入後の変化。"
            lede="既存顧客 (Web 制作 → AIチャットボット 追加導入のお客様) の平均値です。"
          />
          <div className="grid-4" style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', gap: 1, background: 'var(--border)' }}>
            <ResultStat num="6.2" unit="×" label="投稿頻度" sub="月平均 0.5本 → 3.1本"/>
            <ResultStat num="-87" unit="%" label="記事1本の工数" sub="平均 4.2h → 0.5h"/>
            <ResultStat num="1.8" unit="×" label="月間オーガニック流入" sub="6ヶ月後の比較"/>
            <ResultStat num="14" unit="位" label="平均順位の上昇幅" sub="主要キーワード"/>
          </div>
        </div>
      </section>

      {/* CASE STUDY */}
      <section className="section-pad" style={{ background: 'var(--bg-2)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 64, alignItems: 'flex-start' }}>
            <div>
              <div className="eyebrow" style={{ marginBottom: 16 }}>CASE / 導入事例</div>
              <h2 className="display-m" style={{ marginBottom: 24 }}>
                Web 制作後、半年で <span className="text-accent">AIチャットボット</span> も導入されたお客様
              </h2>
              <p className="lede" style={{ marginBottom: 24 }}>
                クリニック (東京・院長 50代) のケース。Web 制作のリニューアルから半年運用した後、ブログ更新が完全に止まっていることに気付き AIチャットボットを追加導入。
              </p>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 16, marginTop: 24 }}>
                <CaseLine label="導入前のブログ更新" before="3ヶ月で 0 本" after="月 4 本"/>
                <CaseLine label="記事 1 本の工数" before="3〜5 時間" after="20 分"/>
                <CaseLine label="オンライン予約数" before="月 28 件" after="月 51 件"/>
              </ul>
              <div style={{ marginTop: 32 }}>
                <Button variant="text">事例の詳細を見る<Icon name="arrow-right" size={13}/></Button>
              </div>
            </div>
            <Placeholder label="" caption="" aspect="3/4" src="assets/case-clinic-doctor.png" fit/>
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section className="section-pad">
        <div className="container">
          <SectionHead
            eyebrow="PRICING / 料金プラン"
            title="初期費用と月額を、分けて明示します。"
            lede={P.taxNote + '。目安の金額で、実際の費用はヒアリング後にご提案します。'}
            align="center"
          />
          {/* 以前の見出しは従量制と読めたが、料金は初期費用＋月額の月次契約 (下の FAQ と同じ条件)。 */}
          <PricingTable rows={pricePlanRows('chatbot')} note={<ChatbotMonthlyNote/>}/>
        </div>
      </section>

      {/* TECH UNDER THE HOOD */}
      <section className="section-pad" style={{ background: 'var(--bg-2)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 64, alignItems: 'flex-start' }}>
            <div>
              <div className="eyebrow" style={{ marginBottom: 16 }}>UNDER THE HOOD / 技術的な裏側</div>
              <h2 className="display-m" style={{ marginBottom: 24 }}>
                「ChatGPT を使うだけ」<br/>では、ありません。
              </h2>
              <p className="lede" style={{ marginBottom: 24 }}>
                独自の RAG パイプライン + Fine-tuning + 出力検証レイヤー で、業界特化の出力品質を担保しています。
              </p>
              <p className="body" style={{ marginBottom: 24 }}>
                Nortiq Labs 内製の AIチャットボットは、単純な API ラッパーではなく、業種別のプロンプト最適化と社内ナレッジ統合をフレームワーク化しています。<br/>
                技術的詳細はブログで公開しています。
              </p>
              <Button variant="text">技術ブログを読む<Icon name="arrow-right" size={13}/></Button>
            </div>
            <div className="stack-m">
              <div className="card" style={{ padding: 24, background: 'var(--bg)' }}>
                <div className="eyebrow" style={{ marginBottom: 16 }}>STACK</div>
                <div className="row-tight" style={{ gap: 8 }}>
                  {["TypeScript", "Next.js", "OpenAI", "Anthropic Claude", "Pinecone", "LangChain", "WordPress REST API", "Vercel"].map(s => (
                    <span key={s} className="tag" style={{ background: 'var(--surface)' }}>{s}</span>
                  ))}
                </div>
              </div>
              <div className="card" style={{ padding: 24, background: 'var(--bg)' }}>
                <div className="eyebrow" style={{ marginBottom: 16 }}>SECURITY</div>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <li className="body" style={{ fontSize: 14, display: 'flex', gap: 12 }}>
                    <span className="text-accent" style={{ marginTop: 4 }}><Icon name="check" size={13} stroke={2}/></span>
                    顧客データは学習に使用しない契約 (OpenAI / Anthropic 経由)
                  </li>
                  <li className="body" style={{ fontSize: 14, display: 'flex', gap: 12 }}>
                    <span className="text-accent" style={{ marginTop: 4 }}><Icon name="check" size={13} stroke={2}/></span>
                    全データを国内データセンター (AWS Tokyo) で処理
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section-pad">
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 64, alignItems: 'flex-start' }}>
            <div>
              <div className="eyebrow" style={{ marginBottom: 16 }}>FAQ / よくある質問</div>
              <h2 className="display-m">気になる点を、先に。</h2>
            </div>
            <FAQ items={[
              { q: "AI が書いた記事だと SEO ペナルティになりませんか?", a: "Google は『AI 生成かどうか』ではなく『コンテンツの質』で評価する旨を明示しています。当ツールは事実情報の検証ステップと、業界特化の専門性チェックを経て公開する設計のため、適切に運用すればペナルティリスクはありません。" },
              { q: "業界固有の専門用語に対応できますか?", a: "はい。導入時に業界の知識ベース (社内ドキュメント・既存記事) を読み込ませる Fine-tuning フェーズがあります。クリニック・不動産・建築・人材など、すでに複数業種で運用実績があります。" },
              { q: "WordPress 以外の CMS でも使えますか?", a: "Premium プランで他 CMS (Shopify / Wix / Webflow / Headless CMS) との連携にも対応可能です。" },
              { q: "AI が間違った情報を書いたら、誰が責任を持ちますか?", a: "公開前の人間のレビューを必須としており、出力検証レイヤーで明らかな事実誤認は自動検出します。最終的な記事の責任は運用者にありますが、レビューに要する時間を最小化する仕組みを提供しています。" },
              { q: "解約・契約条件は?", a: '導入時に初期費用をいただき、その後は月次契約（' + monthlyFrom + '・' + P.tax + '）です。解約は1ヶ月前通知で、導入後の縛り期間はありません。' },
            ]}/>
          </div>
        </div>
      </section>

      <CTAStrip onContact={() => onContact('chatbot')} onNavigate={onNavigate} />
    </main>
  );
}

// ============================================================
// 2.5) 電話AI (/phone-ai) — 2026-11
// ============================================================
// 構成と見た目は /chatbot に合わせている。バナーは assets/banners/13 (ヒーロー 1:1) と 14 (中段 21:9)。
// 料金は個別見積り (NORTIQ_PRICING に電話AIの金額はまだ無い)。金額が決まったら content-data.jsx に足して
// PricingTable に差し替える。実績の写真 2 枚は AI で作成したイメージなので、実写が届いたら差し替える。
const PHONE_AI_ICONS = {
  clock:    <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  globe:    <><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18a14 14 0 0 1 0-18z"/></>,
  repeat:   <><path d="M4 12a8 8 0 0 1 13.7-5.7L20 8"/><path d="M20 4v4h-4"/><path d="M9 12l2 2l4-4"/><path d="M20 12a8 8 0 0 1-8 8"/></>,
  message:  <><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M9 11h6"/><path d="M9 14h4"/></>,
  forward:  <><path d="M5 4h4l2 5l-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/><path d="M15 4h5v5"/><path d="M20 4l-6 6"/></>,
  record:   <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6"/><path d="M9 17h6"/></>,
  bell:     <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></>,
};
function PhoneAiIcon({ name, size = 26 }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {PHONE_AI_ICONS[name]}
    </svg>
  );
}

function PhoneAiCase({ id, no, tag, client, title, industry, product, img, alt, reverse }) {
  return (
    <article id={id} className={'phone-ai-case' + (reverse ? ' is-reverse' : '')}>
      <div className="phone-ai-case-photo">
        <Picture src={img} alt={alt}/>
        <span className="phone-ai-note">AIで作成したイメージ</span>
      </div>
      <div className="phone-ai-case-body">
        <div className="phone-ai-case-meta">
          <span className="step-num">CASE / {no}</span>
          <span className="tag">{tag}</span>
        </div>
        <p className="phone-ai-case-client">{client}</p>
        <h3 className="phone-ai-case-title">{title}</h3>
        <dl className="phone-ai-dl">
          <div><dt>業種</dt><dd>{industry}</dd></div>
          <div><dt>導入したもの</dt><dd><strong>{product}</strong></dd></div>
        </dl>
      </div>
    </article>
  );
}

function PhoneAiPage({ onNavigate, onContact }) {
  const contact = () => onContact('phone-ai');
  return (
    <main className="page-fade">
      <PageHero
        eyebrow="AI PHONE / 電話AI"
        title="電話AI導入・開発"
        sub={<>出られなかった電話を、<br/>AIが受けます。</>}
        lede="営業時間外、接客中、外国語。出られない電話の一次対応をAIが引き受け、用件の要約を担当者へ届けます。業種に合わせて一から組む、Nortiq Labs の電話応対AIです。"
        badges={["日本語・英語に対応", "24時間受付", "要約をLINE・メールへ通知", "担当者への転送"]}
        onContact={contact}
        ctaLabel="導入の相談をする"
        subCta="導入実績を見る"
        subCtaHref="#phone-ai-cases"
        nav={onNavigate}
        visual={{ id: 'phone-ai-hero', base: 'assets/banners/13_phone_ai_1x1', alt: '電話AIのイメージ: 「もしもし、予約できますか？」という電話に、ヘッドセットを付けたマスコットが「はい、承ります！」と応える。電話の一次対応を、AIにおまかせ' }}
      />

      {/* THE MISSED CALL */}
      <section className="section-pad-sm">
        <div className="container">
          <div className="eyebrow" style={{ marginBottom: 16 }}>THE MISSED CALL / 取りこぼしの連鎖</div>
          <h2 className="display-m" style={{ marginBottom: 48, maxWidth: 880 }}>
            電話に出られないと、仕事も逃げていきます。
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, alignItems: 'stretch' }}>
            {[
              { n: "01", t: "営業時間外に鳴る", d: "夜間、定休日、昼休み。留守番電話に用件を残す人は多くありません" },
              { n: "02", t: "手が離せない", d: "接客中、現場での作業中、運転中。出たくても出られない時間があります" },
              { n: "03", t: "外国語でかかってくる", d: "聞き取れないまま、用件が分からずに切れてしまいます" },
              { n: "04", t: "折り返した頃には、他社へ", d: "かけ直しても、もうつながりません。逃した電話は数字に残りません" },
            ].map((it, i) => (
              <div key={i} style={{
                padding: 24,
                background: i === 3 ? 'var(--surface)' : 'var(--bg-2)',
                border: '1px solid var(--border)',
                borderColor: i === 3 ? 'var(--accent)' : 'var(--border)',
                borderRadius: 'var(--radius-lg)',
                position: 'relative',
              }}>
                <div className="step-num" style={{ marginBottom: 16 }}>{it.n}</div>
                <h3 style={{ fontSize: 17, fontWeight: 500, margin: 0, marginBottom: 8, color: i === 3 ? 'var(--accent)' : 'var(--text)' }}>{it.t}</h3>
                <p className="small" style={{ color: 'var(--text-2)' }}>{it.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SOLUTION */}
      <section className="section-pad" style={{ background: 'var(--bg-2)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: 64, alignItems: 'center' }}>
            <div>
              <div className="eyebrow eyebrow-accent" style={{ marginBottom: 16 }}>SOLUTION / 解決策</div>
              <h2 className="display-m" style={{ marginBottom: 24 }}>
                最初に出るのは、<br/>AIです。
              </h2>
              <p className="lede" style={{ marginBottom: 24 }}>
                かかってきた電話にAIが出て、用件を聞き取り、担当者へ引き継ぎます。<span style={{ color: 'var(--text)' }}>人が出るのは、人でなければ進まない電話だけになります。</span>
              </p>
              <div className="stack-m" style={{ marginBottom: 32 }}>
                <SolutionBullet n="01" title="AIが電話に出る" desc="話された言語を聞き分け、日本語か英語で応対します"/>
                <SolutionBullet n="02" title="用件を聞き取り、復唱して確かめる" desc="お名前、日時、人数などの聞き違いを、その場で防ぎます"/>
                <SolutionBullet n="03" title="要約を届ける。急ぎは人へつなぐ" desc="日本語の要約をLINEやメールへ。AIで足りない電話は担当者へ転送します"/>
              </div>
              <Button variant="primary" onClick={contact} arrow>導入の相談をする</Button>
            </div>
            <div className="phone-ai-log" role="img" aria-label="通話ログの画面イメージ。英語でかかってきた在庫の問い合わせにAIが応対し、名前のつづりを復唱で確かめたあと、日本語の要約を担当者へ通知している">
              <div className="phone-ai-log-head">
                <span className="phone-ai-log-chip">Call log</span>
                <span>着信 14:02 ／ 言語：英語（自動で判別）</span>
              </div>
              <div className="phone-ai-log-talk">
                <div className="phone-ai-say is-caller"><span>お客様</span><p>Hello, do you have any vintage Japanese toys in stock?</p></div>
                <div className="phone-ai-say is-ai"><span>AI</span><p>Thank you for calling. I’ll take your request and our staff will get back to you. May I have your name?</p></div>
                <div className="phone-ai-say is-caller"><span>お客様</span><p>It’s Emma. E-M-M-A.</p></div>
                <div className="phone-ai-say is-ai"><span>AI</span><p>Thank you, Emma. E, M, M, A — is that correct?</p></div>
              </div>
              <div className="phone-ai-notify">
                <div className="phone-ai-notify-head"><PhoneAiIcon name="bell" size={16}/>担当者への通知（日本語の要約）</div>
                <dl className="phone-ai-dl is-compact">
                  <div><dt>用件</dt><dd>在庫の問い合わせ（ヴィンテージ玩具）</dd></div>
                  <div><dt>言語</dt><dd>英語</dd></div>
                  <div><dt>お名前</dt><dd>Emma（つづりを確認済み）</dd></div>
                  <div><dt>次の対応</dt><dd>スタッフから折り返し</dd></div>
                </dl>
              </div>
              <p className="phone-ai-log-foot">画面イメージです。会話の内容はサンプルです。</p>
            </div>
          </div>
        </div>
      </section>

      {/* 中段バナー (14)。クリックは他の CTA と同じく相談モーダル。JS が無い環境には /#request へのリンクとして見える */}
      <section className="phone-ai-band-wrap fadein" aria-label="電話AIのご相談">
        <div className="container">
          <TrackedBanner id="phone-ai-band" tag="a" className="cta-band phone-ai-band" href="/#request" onClick={(e) => { e.preventDefault(); contact(); }}>
            <BannerImg
              base="assets/banners/14_phone_ai_band_21x9" widths={[1400, 2400]} sizes="(max-width: 1232px) calc(100vw - 32px), 1200px"
              width={2400} height={1029}
              alt="鳴りっぱなしの電話を、AIが受けます。営業時間外も、外国語の電話も。まずはご相談ください。導入の相談をする"
            />
          </TrackedBanner>
        </div>
      </section>

      {/* CASE */}
      <section className="section-pad" id="phone-ai-cases">
        <div className="container">
          <div className="eyebrow" style={{ marginBottom: 16 }}>CASE / 導入実績</div>
          <h2 className="display-m" style={{ marginBottom: 16, maxWidth: 880 }}>
            京都の現場で、<span className="text-accent">もう動いています。</span>
          </h2>
          <p className="lede" style={{ marginBottom: 56 }}>
            観光地のアンティークショップと、インフラを守る設備会社。業種の違う2社で、AIが最初の応対を担っています。
          </p>
          <PhoneAiCase
            id="phone-ai-case-retail"
            no="01" tag="小売・インバウンド"
            client="Antique shop Taketora 様（京都・東山）"
            title={<>海外のお客様からの電話に、<br/>AIが応対。</>}
            industry="アンティークショップ"
            product="外国人電話対応AI"
            img="assets/phone-ai-case-retail.jpg"
            alt="京都・東山のアンティークショップの店内。店主がカウンターで商品を包み、海外からのお客様が棚の器を手に取っている（AIで作成したイメージ）"
          />
          <PhoneAiCase
            reverse
            id="phone-ai-case-infra"
            no="02" tag="インフラ・設備メンテナンス"
            client="京環メンテナンス株式会社 様（京都市）"
            title={<>お問合せの一次受付を、<br/>AIに。</>}
            industry="設備メンテナンス"
            product="お問合せ対応AI"
            img="assets/phone-ai-case-infra.jpg"
            alt="京都の住宅街で、作業服とヘルメット姿の作業員2人がマンホールの点検をしている。1人がスマートフォンで通知を確認している（AIで作成したイメージ）"
          />
        </div>
      </section>

      {/* FEATURES */}
      <section className="section-pad" style={{ background: 'var(--bg-2)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <SectionHead eyebrow="FEATURES / できること" title="電話口で、ここまで任せられます。"/>
          <div className="phone-ai-features">
            {[
              { i: 'clock',   t: '24時間の一次受付', d: '夜間も定休日も、最初の1コールからAIが出ます' },
              { i: 'globe',   t: '日本語と英語での応対', d: '話し始めた言語に合わせて、そのまま会話を続けます' },
              { i: 'repeat',  t: '復唱による聞き違いの防止', d: '名前のつづり、日付、人数は、必ず声に出して確かめます' },
              { i: 'message', t: '要約をLINE・メールへ', d: '通話が終わると、用件を日本語でまとめて担当者へ届けます' },
              { i: 'forward', t: '担当者への転送', d: '急ぎの用件や、AIでは答えられない内容は人へつなぎます' },
              { i: 'record',  t: '録音と文字起こし', d: '通話は記録に残り、あとから内容を確かめられます' },
            ].map((f) => (
              <div key={f.i}>
                <span className="text-accent" style={{ display: 'flex' }}><PhoneAiIcon name={f.i}/></span>
                <h3>{f.t}</h3>
                <p>{f.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING (個別見積り) */}
      <section className="section-pad">
        <div className="container">
          <SectionHead
            eyebrow="PRICING / 料金"
            title="料金は、個別にお見積りします。"
            lede="電話の件数、応対する内容、対応する言語によって構成が変わります。ヒアリングのあと、初期費用と月額を分けてご提示します。"
            align="center"
          />
          <div className="phone-ai-quote">
            <ul>
              <li><span className="text-accent"><Icon name="check" size={14} stroke={2}/></span>初回のご相談は無料です</li>
              <li><span className="text-accent"><Icon name="check" size={14} stroke={2}/></span>初期費用と月額を、分けてお見積りします</li>
              <li><span className="text-accent"><Icon name="check" size={14} stroke={2}/></span>営業日24時間以内に、担当者からご返信します</li>
            </ul>
            <Button variant="primary" size="lg" onClick={contact} arrow>導入の相談をする</Button>
          </div>
        </div>
      </section>

      {/* FLOW */}
      <section className="section-pad" style={{ background: 'var(--bg-2)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: 64, alignItems: 'flex-start' }}>
            <div>
              <div className="eyebrow" style={{ marginBottom: 16 }}>FLOW / 導入の流れ</div>
              <h2 className="display-m" style={{ marginBottom: 20 }}>いまの電話を、<br/>止めずに始めます。</h2>
              <p className="lede">どんな電話が、いつ、どれくらいかかってくるか。そこを伺うところから始め、テスト通話で応対を確かめてから本番に切り替えます。</p>
            </div>
            <ol className="phone-ai-flow">
              {[
                { t: 'ヒアリング', d: 'よくある用件、時間帯、言語、いまの受け方を伺います。初回のご相談は無料です' },
                { t: '応対シナリオの設計', d: 'AIが答える範囲と、人へつなぐ条件を決めます。通知先もここで決めます' },
                { t: 'テスト通話', d: '実際に電話をかけて、聞き取りと受け答えを一緒に確かめます' },
                { t: '本番への切り替えと見直し', d: '運用を始めたあとも、通話の記録をもとに応対を直していきます' },
              ].map((s, i) => (
                <li key={i}>
                  <span className="num">{'0' + (i + 1)}</span>
                  <div><h3>{s.t}</h3><p>{s.d}</p></div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section-pad">
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 64, alignItems: 'flex-start' }}>
            <div>
              <div className="eyebrow" style={{ marginBottom: 16 }}>FAQ / よくある質問</div>
              <h2 className="display-m">導入前に、よく聞かれること。</h2>
            </div>
            <FAQ items={[
              { q: "電話の相手には、AIだと伝えますか?", a: "はい。通話の最初に、AIが応対していることと、通話を録音することをお伝えします。" },
              { q: "AIが答えられない用件は、どうなりますか?", a: "無理に答えさせません。担当者へ転送するか、用件の要約をお送りして折り返しにつなげます。" },
              { q: "対応できる言語は?", a: "日本語と英語に対応しています。そのほかの言語はご相談ください。" },
              { q: "費用はどのくらいですか?", a: "電話の件数や応対する内容で変わるため、ヒアリングのあとに初期費用と月額を分けてお見積りします。初回のご相談は無料です。" },
            ]}/>
          </div>
        </div>
      </section>

      <CTAStrip onContact={contact} onNavigate={onNavigate} />
    </main>
  );
}

function SolutionBullet({ n, title, desc }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '40px 1fr', gap: 16, alignItems: 'flex-start' }}>
      <div className="num" style={{ fontSize: 14, color: 'var(--accent)', fontWeight: 600, paddingTop: 2 }}>{n}</div>
      <div>
        <div style={{ fontSize: 16, fontWeight: 500, marginBottom: 4 }}>{title}</div>
        <p className="body" style={{ fontSize: 14, margin: 0 }}>{desc}</p>
      </div>
    </div>
  );
}

function ResultStat({ num, unit, label, sub }) {
  return (
    <div style={{ background: 'var(--bg)', padding: '36px 32px' }}>
      <div className="num" style={{ fontSize: 56, fontWeight: 600, color: 'var(--text)', letterSpacing: '-0.03em', lineHeight: 1 }}>
        {num}<span style={{ fontSize: 24, color: 'var(--accent)', marginLeft: 4 }}>{unit}</span>
      </div>
      <div style={{ marginTop: 16, fontSize: 15, fontWeight: 500 }}>{label}</div>
      <div className="small text-mono" style={{ color: 'var(--text-3)', marginTop: 4 }}>{sub}</div>
    </div>
  );
}

function CaseLine({ label, before, after }) {
  return (
    <li style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr auto 1fr', gap: 16, padding: '16px 0', borderBottom: '1px solid var(--border)', alignItems: 'center' }}>
      <span className="small" style={{ color: 'var(--text-3)' }}>{label}</span>
      <span className="num" style={{ color: 'var(--text-3)', textDecoration: 'line-through', fontSize: 14 }}>{before}</span>
      <span className="text-accent" style={{ display: 'flex' }}><Icon name="arrow-right" size={14}/></span>
      <span className="num" style={{ color: 'var(--text)', fontSize: 15, fontWeight: 500 }}>{after}</span>
    </li>
  );
}

// ============================================================
// 3) DX・ML
// ============================================================
function DXPage({ onNavigate, onContact }) {
  // 金額・期間は content-data.jsx の NORTIQ_PRICING が唯一の出典。フェーズカード (上限つきレンジ) と
  // 料金表 (開始価格＋目安レンジ) を同じデータから作る。
  // 無料なのは初回相談だけで、PoC から先は有料。以前はこのページの3か所で、PoC まで無料と読める
  // 書き方をしていた (大見出し・他社比較の表・PROCESS の注記)。
  const P = NORTIQ_PRICING;
  const [poc, impl, ops] = P.dx.plans;
  const hearing = P.dx.hearing;
  const pocFrom = priceFrom(poc.min);
  return (
    <main className="page-fade">
      <PageHero
        eyebrow="STEP 03 / DX · ML"
        title="DX・機械学習の実装支援"
        sub={<>データを、本当の経営判断に変える。</>}
        watermark="DX"
        pageNo="03"
        lede="ML 実装 / 業務自動化 / データ分析基盤 / 生成 AI 業務組み込み。Engineer × Data Scientist × Computer Scientist チームで本格 DX を伴走。"
        badges={["Python", "PyTorch / TF", "AWS / GCP", "MLOps", poc.name + ' ' + pocFrom + priceTax()]}
        onContact={() => onContact('dx')}
        subCta="料金プランを見る"
        subCtaTo="pricing"
        nav={onNavigate}
        visual={{ id: 'dx-hero', base: 'assets/banners/07_dx_1x1', alt: 'DX・機械学習の実装支援のイメージ: 担当者と KPI ダッシュボード (グラフ・業務フロー)。業務自動化・データ分析・ML実装' }}
      />

      {/* WHY STAGED */}
      <section className="section-pad" style={{ background: 'var(--bg-2)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: 64, alignItems: 'center' }}>
            <div>
              <div className="eyebrow eyebrow-accent" style={{ marginBottom: 16 }}>VS AI 開発専業会社</div>
              <h2 className="display-m">
                <span className="text-accent">小さく始めて</span>、<br/>検証ごとに判断できます。
              </h2>
            </div>
            <div className="stack-m">
              <p className="lede">
                AI 開発専業会社は PoC で数百万、本開発で数千万のレンジ。中小企業には心理的・予算的ハードルが高い領域です。
              </p>
              <p className="body">
                Nortiq Labs は Web 制作 {priceFrom(P.web.plans[0].min)}という低い入口から始められます。AIチャットボット導入 → DX/ML と段階展開し、検証しながら投資配分を決められるのが本質的な強みです。DX・ML も初回相談は無料で、{poc.name} は{pocFrom}の小さな検証から始められます。
              </p>
              <div style={{ marginTop: 24, padding: 24, background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)' }}>
                <ComparisonRow label="最初の開発の費用" them="200〜500万円" us={<React.Fragment>{pocFrom}<span className="nw">（初回相談は無料）</span></React.Fragment>}/>
                <ComparisonRow label="本実装までの期間" them="6〜12ヶ月" us="検証ごとに段階リリース"/>
                <ComparisonRow label="撤退時の損失" them="数百万 (実装済み投資)" us="段階契約のため最小化"/>
                <ComparisonRow label="伴走範囲" them="ML 実装のみ" us="Web / Chatbot / DX 全域" last/>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* COVERAGE */}
      <section className="section-pad">
        <div className="container">
          <SectionHead
            eyebrow="COVERAGE / 対応領域"
            title="技術領域、明示します。"
            lede="守秘範囲では具体名を出せないものもありますが、対応技術の解像度を明示することで「ChatGPT を使ってるだけ」の会社と差別化します。"
          />
          <div className="grid-3" style={{ gap: 0, border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
            <CoverageCard
              icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3"><circle cx="12" cy="12" r="3"/><circle cx="3" cy="12" r="2"/><circle cx="21" cy="12" r="2"/><circle cx="12" cy="3" r="2"/><circle cx="12" cy="21" r="2"/><path d="M9 9L5 5M19 5l-4 4M9 15l-4 4M19 19l-4-4"/></svg>}
              title="ML 実装"
              desc="分類・回帰・予測・推薦システム・異常検知。要件定義からお試し開発、本実装、運用まで。"
              tags={["scikit-learn", "PyTorch", "XGBoost", "TensorFlow"]}
            />
            <CoverageCard
              icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>}
              title="業務自動化"
              desc="LLM + ワークフローエンジンで、定型業務を自動化。RPA の進化形として位置付け。"
              tags={["LangChain", "n8n", "Zapier", "OpenAI Functions"]}
            />
            <CoverageCard
              icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3"><path d="M3 12h4l3-9 4 18 3-9h4"/></svg>}
              title="データ分析基盤"
              desc="DWH 構築、ETL パイプライン、BI ダッシュボード。データドリブン経営の足場。"
              tags={["BigQuery", "dbt", "Airbyte", "Metabase"]}
            />
            <CoverageCard
              icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3"><path d="M12 2v6m0 8v6M2 12h6m8 0h6M5 5l4 4M15 15l4 4M5 19l4-4M15 9l4-4"/></svg>}
              title="生成 AI 業務組み込み"
              desc="GPT / Claude / Gemini を、社内業務の中核に組み込む。RAG / Fine-tuning の選定から。"
              tags={["OpenAI", "Anthropic", "Pinecone", "Weaviate"]}
            />
            <CoverageCard
              icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></svg>}
              title="Computer Vision"
              desc="画像認識・物体検知・OCR。写真や動画、書類の画像から、必要な情報を読み取る。"
              tags={["MediaPipe", "YOLO", "OpenCV", "PyTorch Vision"]}
            />
            <CoverageCard
              icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>}
              title="MLOps / Security"
              desc="モデルの本番運用、監視、再学習。AI agent security の研究 (VetoNet) の知見を応用。"
              tags={["MLflow", "Kubeflow", "Sentry", "GCP Vertex"]}
            />
          </div>
        </div>
      </section>

      {/* PROCESS */}
      <section className="section-pad" style={{ background: 'var(--bg-2)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <SectionHead
            eyebrow="PROCESS / 導入プロセス"
            title="検証して、判断して、進める。"
            lede={'一括契約ではなく、フェーズごとに検証して GO/NO-GO 判断ができる構造にしています。金額は目安です' + priceTax() + '。'}
          />
          <div className="grid-4">
            {/* 01 は「初回相談の所要時間」と「そのあとの整理にかかる期間」を分けて書く (以前は期間だけで、相談が何分なのか分からなかった)。期間は .nw でまとめる (カードの幅だと「1〜」と「2週間」の間で折れていた)。 */}
            <PhaseCard n="01" name="Hearing" duration={pricePeriod(hearing)} cost="無料" desc={<React.Fragment>初回相談（無料・{hearing.minutes}分）のあと、<span className="nw">{pricePeriod(hearing)}</span>で課題の言語化、データの棚卸し、対象業務の特定まで行います。</React.Fragment>}/>
            <PhaseCard n="02" name={poc.en} duration={pricePeriod(poc)} cost={priceRange(poc.min, poc.max)} desc="技術検証、フィージビリティ確認。終了時に GO/NO-GO 判断。"/>
            <PhaseCard n="03" name={impl.en} duration={pricePeriod(impl)} cost={priceRange(impl.min, impl.max)} desc="本実装。アジャイル開発でマイルストーンごとにリリース。"/>
            <PhaseCard n="04" name={ops.en} duration="継続" cost={priceMonthlyRange(ops.min, ops.max)} desc="運用・監視・改善。MLOps による継続的な性能向上。"/>
          </div>
          <div style={{ marginTop: 32, padding: 24, background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', textAlign: 'center' }}>
            <p className="body" style={{ fontSize: 14 }}>
              <span className="text-accent" style={{ fontWeight: 500 }}>初回相談は無料</span>。{poc.name}（{pocFrom}）から先は有料ですが、フェーズごとの契約なので、検証結果を見てから次へ進むかを判断できます。<span className="phrase" style={{ color: 'var(--text)' }}>この段階性が、Nortiq Labs の最大の強みです。</span>
            </p>
          </div>
        </div>
      </section>

      {/* DEMO SCREENS — /lp/system#examples と同じ10画面。納品実績ではなく当社が作ったデモなので、見出しと各カードでそう書く */}
      <section className="section-pad" id="demo-screens">
        <div className="container">
          <SectionHead
            eyebrow="DEMO / 業種別のデモ画面"
            title="ほかの業種なら、こう作れます。"
            lede="ここに並べたのは納品した実績ではなく、当社が作ったデモ画面です。業種ごとによくある困りごとに合わせて、どんな画面になるかをお見せします。名前や数字はすべて見本です。"
          />
          <div className="demo-grid">
            {[
            ['demo01', '製造・金属加工', '工程の進み具合が見えるボード'],
            ['demo02', '飲食（複数店舗）', '明日の仕込み量と発注を出す仕組み'],
            ['demo03', '歯科・クリニック', '定期検診の案内を自動で送る仕組み'],
            ['demo04', '不動産管理', '入居者からの修繕依頼をまとめるボード'],
            ['demo05', '訪問介護', '訪問の予定と、話して作る記録'],
            ['demo06', '農園・直売', '注文と出荷をまとめる手帳'],
            ['demo07', '旅館・宿泊', '客室の清掃と点検の進み具合'],
            ['demo08', '学習塾', '欠席の連絡と振替をまとめる帳面'],
            ['demo09', '税理士事務所', '顧問先から資料を集める仕組み'],
            ['demo10', '食品卸', 'FAXやLINEの注文を読み取る受注入力']
            ].map(([id, ind, title]) => (
              <a key={id} className="demo-card" href={'/lp/system#examples'}>
                <img src={'/assets/lp/system/demos/' + id + '-640.webp?v=2'} width="640" height="400" alt={title + 'のデモ画面'} loading="lazy" decoding="async"/>
                <span className="demo-card-tag">{ind}</span>
                <span className="demo-card-title">{title}</span>
                <span className="demo-card-note">デモ画面</span>
              </a>
            ))}
          </div>
          <p className="small" style={{ marginTop: 20, color: 'var(--text-3)' }}>ここにない業種や業務でも、今のやり方を聞かせていただければ、同じように画面の案をお出しします。</p>
        </div>
      </section>

      {/* TEAM */}
      <section className="section-pad">
        <div className="container">
          <SectionHead
            eyebrow="TEAM / 担当チーム"
            title="技術背景を、隠しません。"
            lede="AI・Web の実装を担う技術チーム。Engineer / Data Scientist / Computer Scientist の三職能が連携します。"
          />
          <div className="grid-3">
            <TeamCard role="Founder" name="代表" desc="日本の中小企業向け DX 支援を起業。" tags={["AI Engineering", "Full-stack", "JP / EN"]}/>
            <TeamCard role="Data Scientist" name="D.S." desc="AI のコア部分を担う。統計モデリング・ML 実装のエキスパート。" tags={["Statistics", "ML Core", "MLOps"]} src="assets/staff-ds.jpg"/>
            <TeamCard role="CTO · Computer Scientist" name="C.S." desc="計算理論・分散システム。VetoNet の開発主担当 兼 CTO。" tags={["Distributed", "Security", "Rust"]} src="assets/staff-cto.jpg"/>
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section className="section-pad" style={{ background: 'var(--bg-2)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <SectionHead
            eyebrow="PRICING / 料金目安"
            title="個別見積、ただし透明に。"
            lede={'プロジェクトの内容によりレンジが広いため、目安として記載します。' + P.taxNote + '。'}
            align="center"
          />
          <PricingTable rows={pricePlanRows('dx')}/>
        </div>
      </section>

      {/* 一括請負の手前の入口: ひと業務AI (/automation) と X運用の自動化 (/x-autopilot) への導線 */}
      <IndustryLpBanner only={['automation', 'xauto']}/>

      <CTAStrip onContact={() => onContact('dx')} onNavigate={onNavigate} title="まずは初回ヒアリング (無料) から。"/>
    </main>
  );
}

function ComparisonRow({ label, them, us, last }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1fr', gap: 16, padding: '14px 0', borderBottom: last ? 'none' : '1px solid var(--border)' }}>
      <span className="small" style={{ color: 'var(--text-3)' }}>{label}</span>
      <span className="small" style={{ color: 'var(--text-3)', textDecoration: 'line-through' }}>{them}</span>
      <span style={{ fontSize: 13, color: 'var(--text)', fontWeight: 500 }}>{us}</span>
    </div>
  );
}

function CoverageCard({ icon, title, desc, tags }) {
  return (
    <div style={{ background: 'var(--bg)', padding: 32, borderRight: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
      <div style={{ color: 'var(--accent)', marginBottom: 16 }}>{icon}</div>
      <h3 style={{ fontSize: 19, fontWeight: 500, margin: 0, marginBottom: 12 }}>{title}</h3>
      <p className="body" style={{ fontSize: 14, marginBottom: 16 }}>{desc}</p>
      <div className="row-tight">
        {tags.map(t => <span key={t} className="tag" style={{ background: 'var(--surface)' }}>{t}</span>)}
      </div>
    </div>
  );
}

function PhaseCard({ n, name, duration, cost, desc }) {
  return (
    <div className="card">
      <div className="row" style={{ justifyContent: 'space-between', marginBottom: 16 }}>
        <span className="step-num">{n}</span>
        <span className="tag">{duration}</span>
      </div>
      <h3 style={{ fontSize: 22, fontWeight: 600, margin: 0, marginBottom: 8, letterSpacing: '-0.01em' }}>{name}</h3>
      <div className="num" style={{ fontSize: 17, fontWeight: 500, color: 'var(--accent)', marginBottom: 16 }}>{cost}</div>
      <p className="body" style={{ fontSize: 13, margin: 0 }}>{desc}</p>
    </div>
  );
}

function TeamCard({ role, name, desc, tags, src }) {
  return (
    <div className="card">
      <Placeholder label={src ? "" : role.split(' · ')[0]} caption="" aspect="4/5" src={src} alt={`Nortiq Labs ${role} ${name}`}/>
      <div style={{ marginTop: 24 }}>
        <p className="small text-mono" style={{ color: 'var(--text-3)', marginBottom: 8 }}>{role}</p>
        <h3 style={{ fontSize: 20, fontWeight: 600, margin: 0, marginBottom: 12, letterSpacing: '-0.01em' }}>{name}</h3>
        <p className="body" style={{ fontSize: 14, marginBottom: 16 }}>{desc}</p>
        <div className="row-tight">
          {tags.map(t => <span key={t} className="tag" style={{ background: 'var(--bg-2)' }}>{t}</span>)}
        </div>
      </div>
    </div>
  );
}

// Export
// PricingTable / PriceFigure / ChatbotMonthlyNote は /pricing (info-pages.jsx) も使う。
Object.assign(window, { WebPage, ChatbotPage, PhoneAiPage, DXPage, PricingTable, PriceFigure, ChatbotMonthlyNote });
