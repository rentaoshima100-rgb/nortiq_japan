// Build script: pre-compile JSX, minify, copy assets, emit dist/index.html
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const babel = require('@babel/core');
const { minify } = require('terser');
const { marked } = require('marked');
const sharp = require('sharp');
const csso = require('csso');

const ROOT = __dirname;

// Web フォント。styles.css の @import から <head> の <link> に移した (2026-10)。
// Noto Serif JP は未使用、Noto Sans JP 600 は 700 で代用 (ウェイト1本ぶんのフォント取得を減らす)。
// 変えたら 404.html と lp-qs-build.js (あれば) も同じ URL を見る。
const FONTS_URL = 'https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;700;900&family=Space+Grotesk:wght@400;500;600;700&display=swap';
// 描画をブロックせずに読む定石: preconnect で接続だけ先に張り、media="print" で読み込んで onload で all に切り替える。
// display=swap なので、フォント到着前は代替フォントで描画し、到着後に入れ替わる (従来と同じ挙動)。
// build-prerender.js は、スナップショットに残る media="all" を print に戻す (restoreAsyncFontLink)。
const FONTS_HEAD = `
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="preload" as="style" href="${FONTS_URL}">
  <link rel="stylesheet" href="${FONTS_URL}" media="print" onload="this.media='all'">
  <noscript><link rel="stylesheet" href="${FONTS_URL}"></noscript>`;

// Content-Security-Policy (2026-10-27)。静的配信なので nonce は使えず、インラインスクリプト (gtag の stub・
// Clarity のローダ・404 のイベント送信) は SHA-256 ハッシュで許可する。ハッシュは HTML を書き出す直前に
// その HTML 自身の <script> から計算するので、文言を変えてもここを触る必要はない。
// ヘッダではなく <meta http-equiv> で出す理由: Vercel の vercel.json は静的な値しか書けず、ハッシュと
// ずれると全スクリプトが止まるため。frame-ancestors は meta では効かないので X-Frame-Options (vercel.json) で代用。
// 外部先は GA4 (googletagmanager / google-analytics / analytics.google)、Clarity (clarity.ms / c.bing.com)、
// Google Fonts、Google 広告 (googleadservices.com / googleads.g.doubleclick.net / td.doubleclick.net。GADS_ID 設定済み 2026-11-29)。
// style-src の 'unsafe-inline' は React の style 属性 (全ページ) のため。script には使わない。
const CSP_ONLOAD_HANDLER = "this.media='all'"; // FONTS_HEAD の onload 属性。'unsafe-hashes' で許可する
function sha256b64(s) { return "'sha256-" + crypto.createHash('sha256').update(s, 'utf8').digest('base64') + "'"; }
function cspFor(html) {
  const hashes = new Set();
  const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(html))) {
    const attrs = m[1] || '';
    if (/\ssrc=/i.test(attrs)) continue;                          // 外部スクリプトは 'self' / ホストで許可
    if (/type=["'](application\/(ld\+)?json)["']/i.test(attrs)) continue; // JSON-LD は実行されないので対象外
    if (m[2].trim()) hashes.add(sha256b64(m[2]));
  }
  const scriptSrc = ["'self'", ...hashes, "'unsafe-hashes'", sha256b64(CSP_ONLOAD_HANDLER),
    'https://www.googletagmanager.com', 'https://www.googleadservices.com', 'https://googleads.g.doubleclick.net',
    'https://www.clarity.ms', 'https://scripts.clarity.ms'];
  return [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "form-action 'self'",
    "frame-src 'self' https://td.doubleclick.net https://www.googletagmanager.com",
    'script-src ' + scriptSrc.join(' '),
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' data: https://fonts.gstatic.com",
    "img-src 'self' data: blob: https:",
    "media-src 'self' blob:",
    "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.google.com https://*.google.co.jp https://*.doubleclick.net https://www.googleadservices.com https://*.clarity.ms https://c.bing.com",
    'upgrade-insecure-requests',
  ].join('; ');
}
// <meta charset> の直後 (= インラインスクリプトより前) に入れる。meta の CSP はそれ以降の要素にしか効かない。
function withCsp(html) {
  if (/http-equiv="Content-Security-Policy"/i.test(html)) return html;
  const tag = `<meta http-equiv="Content-Security-Policy" content="${cspFor(html)}">`;
  if (/<meta charset=["'][^"']+["']\s*\/?>/i.test(html)) return html.replace(/(<meta charset=["'][^"']+["']\s*\/?>)/i, `$1\n${tag}`);
  return html.replace(/<head([^>]*)>/i, `<head$1>\n${tag}`);
}
const DIST = path.join(ROOT, 'dist');

// 実績・体制の数字は content-data.jsx の NORTIQ_STATS を唯一の出典にする。
// (build-prerender.js が build.js の BLOG を正規表現で読むのと同じ方式)
// ここを別に持つと、FAQ・Organizationスキーマとページ本文の数字がまた食い違う。
const NORTIQ_STATS = (() => {
  const src = fs.readFileSync(path.join(ROOT, 'content-data.jsx'), 'utf8');
  const start = src.indexOf('const NORTIQ_STATS');
  const pick = (k) => {
    const i = start < 0 ? -1 : src.indexOf(k + ':', start);
    const v = i < 0 ? NaN : parseInt(src.slice(i + k.length + 1).trim(), 10);
    if (!Number.isFinite(v)) throw new Error('content-data.jsx の NORTIQ_STATS.' + k + ' を読み取れません');
    return v;
  };
  return { clients: pick('clients'), industries: pick('industries') };
})();

// JSX files in load order (matches the script tags in Nortiq Labs.html)
const JSX_FILES = [
  'tweaks-panel.jsx',
  'components.jsx',
  // 次ページ提案 (nq)。NQ / NqSlot をグローバル名で公開し、後ろのページ群と components.jsx の
  // NqSlotMount から参照される。自分は navProps (components.jsx) と ROUTES (app.jsx) を実行時に使う。
  'nq-suggest.jsx',
  'content-data.jsx',
  'top-page.jsx',
  'service-pages.jsx',
  'info-pages.jsx',
  'detail-pages.jsx',
  'extra-pages.jsx',
  'app.jsx',
];

// Organization schema の sameAs (エンティティ対策: nortiq.ai 等との誤帰属防止)。
// 自社が管理するプロファイルのURLだけを入れる (他社サイトの紹介ページ等は入れない)。
//
// TODO(人間): 下記のコメントを外し、実際のURLに差し替える。
//   作成していないものは行ごと消してよい (空文字や仮URLは入れない)。
//   NAP表記はすべてのプロファイルで「Nortiq Labs（ノーティックラボ/京都）」に統一する。
const ORG_SAME_AS = [
  // 'https://www.google.com/maps/place/?cid=<GBPのCID>',   // Googleビジネスプロフィール
  // 'https://www.linkedin.com/company/<ページ名>',          // LinkedIn 会社ページ
  'https://x.com/RenDaichi147380',                         // X (旧Twitter)。components.jsx の X_URL とそろえる
  // 'https://www.wantedly.com/companies/<会社ID>',          // Wantedly
  // 'https://github.com/<組織名>',                           // GitHub Organization
];

// Blog articles — markdown source in content/blog/ + display metadata.
// Order = newest first (drives the column list).
// supervised: true → 記事ページに監修表記 (承認済みAI活用記事のみ。パイプラインが付与)
// desc → meta description / og:description / BlogPosting.description に使う。
//        未指定の記事は app.jsx の SEO_DESC か自動生成の定型文にフォールバックする
const BLOG = [
  { slug: 'timecard-overtime-calculation-rounding', category: '技術', date: '2026.12.18', read: '7 min', title: 'タイムカード集計のやり方｜残業時間の計算と端数処理', img: 'assets/blog-default.png', desc: 'タイムカードの集計は、実働時間を法定内・時間外・深夜・休日に分け、区分ごとに月の合計を出します。毎日の残業を15分や30分で切り捨てる集計は労働基準法違反です。認められている端数処理と計算の手順を、厚生労働省の資料に沿って解説します。', supervised: true },
  { slug: 'inventory-stocktake-variance-causes', category: '技術', date: '2026.12.18', read: '7 min', title: '棚卸差異の原因と計算方法｜帳簿と実地が合わないときの確かめ方', img: 'assets/blog-default.png', desc: '棚卸差異は、帳簿の在庫数と実際に数えた在庫数の差です。差異数と差異率の計算方法、単位の取り違え・品番の取り違え・計上の時期のずれなど6つの原因の見分け方、数え直しの前に記録から確かめる順番をまとめます。', supervised: true },
  { slug: 'truck-waiting-time-record-requirements', category: '技術', date: '2026.12.18', read: '9 min', title: '荷待ち・荷役の記録を電子化する要件', img: 'assets/blog-default.png', desc: '荷待ちは荷主都合で30分以上、荷役は合計1時間以上が記録対象です。記録項目と保存期間、荷主別の集計を外注の要件にどう書くか、既存のデジタコで足りる範囲はどこまでかを、発注側が判断できる形でまとめます。', supervised: true },
  { slug: 'ai-content-disclosure-google-guidance', category: 'AI活用', date: '2026.11.30', read: '9 min', title: 'AI生成記事にAI利用の明示は必要か｜Google方針', img: 'assets/blog-default.png', desc: 'AI生成記事にAI利用の明示は必要かを、Google公式の記述から整理します。一律の義務はなく、判断の基準は読者の期待です。表示する場所と文面の決め方、公開前に人が確認する範囲まで、中小企業の実務に沿って説明します。', supervised: true },
  { slug: 'contact-conversion-tracking-requirements', category: 'Web制作', date: '2026.11.27', read: '9 min', title: 'ホームページの問い合わせ計測｜発注で決める6項目', img: 'assets/blog-default.png', desc: 'フォームを作ってもらうだけでは問い合わせの件数は残りません。問い合わせ完了のイベントは自動送信されないためです。要件に書く6項目、保持期間の設定、納品物として受け取る一覧表と動作確認の記録を解説します。', supervised: true },
  { slug: 'requirements-definition-phased-contract', category: '技術', date: '2026.11.27', read: '10 min', title: '要件定義だけ先に発注して本開発を止める契約', img: 'assets/blog-default.png', desc: '要件定義だけの発注は可能です。工程ごとに契約を分ければ、本開発は別の契約として判断できます。前工程の対価と成果物の扱い、要件定義書の点検期限、準委任と請負の選び方を、国の公式モデル契約の記述に沿って解説します。', supervised: true },
  { slug: 'care-record-duplicate-entry-requirements', category: '技術', date: '2026.11.27', read: '10 min', title: '介護記録の二重入力が残る原因と外注要件7項目', img: 'assets/blog-default.png', desc: '介護記録の二重入力が残る原因は、ソフトの有無ではなく入力の場所にあります。記録の経路を洗い出す手順、ケアプラン連携の前提、保存年限の確認、発注で決める7項目を、公的な出典つきでまとめました。', supervised: true },
  { slug: 'site-move-recrawl-timeline', category: 'Web制作', date: '2026.11.26', read: '10 min', title: 'リニューアル公開後の再クロール｜待つ期間と操作', img: 'assets/blog-default.png', desc: 'リニューアル公開後にXMLサイトマップを送り直す必要があるかを、URLが変わる移転と変わらない移転に分けて整理します。クロールの反映にかかる期間、リダイレクトの保持期間、経過と異常の見分け方をGoogle公式の記述に沿って解説します。', supervised: true },
  { slug: 'system-encryption-requirements', category: '技術', date: '2026.11.26', read: '10 min', title: '業務システム外注の暗号化要件｜保存時と通信時', img: 'assets/blog-default.png', desc: '業務システムを外注するときの暗号化要件を、保存時と通信時に分けて整理します。暗号化する層の選び方、通信の4経路、鍵の管理者の決め方、要件定義書への書き方の例と確認方法まで、発注側の判断材料として解説します。', supervised: true },
  { slug: 'responsive-retrofit-or-rebuild', category: 'Web制作', date: '2026.11.26', read: '10 min', title: 'ホームページのスマホ対応｜後付けと作り直しの判断', img: 'assets/blog-default.png', desc: 'ホームページのスマホ対応を後付けで済ませられるか、作り直しが必要かを構成別に整理します。Googleが挙げる3構成の見分け方、モバイル側のCore Web Vitalsで測る判断基準、見積もり前に制作会社へ渡す資料まで解説します。', supervised: true },
  { slug: 'overseas-cloud-personal-data', category: '技術', date: '2026.11.26', read: '10 min', title: '国外クラウドの個人データ｜同意の要否と確認項目', img: 'assets/blog-default.png', desc: '業務システムの外注で顧客データが国外のクラウドに保存される場合、本人の同意が必要かを個人情報保護委員会のFAQから整理します。取り扱わないと言える2要件、同意が不要な3つの例外、所在国の公表義務まで解説します。', supervised: true },
  { slug: 'privacy-policy-required-items', category: 'Web制作', date: '2026.11.26', read: '9 min', title: 'プライバシーポリシーの記載事項｜法第32条の4項目と窓口', img: 'assets/blog-default.png', desc: 'プライバシーポリシーの記載事項を、個人情報保護法第32条第1項の4号と施行令第10条の3項目から整理します。利用目的の粒度、開示請求の窓口と手数料、安全管理措置をどこまで公表するかの線引きまで解説します。', supervised: true },
  { slug: 'retail-paper-ledger-phone-statistics', category: '技術', date: '2026.11.25', read: '7 min', title: '小売業の39.0%が口頭と電話と帳簿中心｜公的データ', img: 'assets/blog-default.png', desc: '東京商工会議所の2026年調査では、小売業で口頭と電話と帳簿が中心と回答した割合は39.0%で業種別最多でした。全体24.3%との差と業種別の一覧、顧客記録を仕組みに移すと義務になる措置の項目を整理します。', supervised: true },
  { slug: 'contact-form-spam-filter-blocking-inquiries', category: 'Web制作', date: '2026.11.25', read: '9 min', title: '問い合わせフォームが届かない｜スパム対策の切り分け', img: 'assets/blog-default.png', desc: 'スパム対策を入れた後に問い合わせが届かなくなったとき、弾かれているのか通知メールが来ていないのかを切り分ける手順を解説します。reCAPTCHAの既定のしきい値0.5の意味と、制作会社への依頼文に入れる5項目も示します。', supervised: true },
  { slug: 'https-migration-search-console-property', category: 'Web制作', date: '2026.11.25', read: '11 min', title: '常時SSL化後のSearch Console｜追加の要否', img: 'assets/blog-default.png', desc: '常時SSL化の後、Search Consoleでアドレス変更ツールを使うのか、プロパティを追加するのかを整理しました。Google公式の記述では、HTTPからHTTPSの移行でツールは不要ですが、プロトコルごとの追加は必要です。', supervised: true },
  { slug: 'subsidy-website-post-completion-obligations', category: 'Web制作', date: '2026.11.25', read: '10 min', title: '補助金のホームページ｜公開後の報告と処分制限の期限', img: 'assets/blog-default.png', desc: '補助金でホームページを作った後に残る、効果報告と書類保管と財産処分の制限を整理しました。小規模事業者持続化補助金は事業実施期間終了日の翌月から1年間、デジタル化・AI導入補助金2026は3年度目まで報告が続きます。公募要領の原文で確認しています。', supervised: true },
  { slug: 'internal-document-ai-scope-permissions', category: 'AI活用', date: '2026.11.25', read: '10 min', title: '社内文書を参照するAIの外注｜参照範囲と権限の決め方', img: 'assets/blog-default.png', desc: '社内の規程やマニュアルを参照するAIを外注するとき、参照範囲と閲覧権限をどう決めるかを解説します。発注書に書く要件7項目、文書の権限と揃える方法、機械学習に利用されないことの確認手順を、個人情報保護委員会の注意喚起に沿って整理しました。', supervised: true },
  { slug: 'website-maintenance-backup-requirements', category: 'Web制作', date: '2026.11.25', read: '8 min', title: 'ホームページ保守の復旧時間とバックアップの決め方', img: 'assets/blog-default.png', desc: 'ホームページの保守でバックアップと復旧時間をどこまで契約に書くかを解説します。警察庁の資料にある復旧期間と費用の数値をもとに、対象の範囲や保管先を含む6項目の決め方、見積書の確認箇所、復元テストの依頼の仕方を扱います。', supervised: true },
  { slug: 'php-8-2-end-of-support-upgrade-request', category: 'Web制作', date: '2026.11.25', read: '11 min', title: 'PHP 8.2サポート終了2026年12月の対応5手順', img: 'assets/blog-default.png', desc: 'PHP 8.2のサポートは2026年12月31日に終了します。PHP公式とWordPress公式の記載をもとに、上げる先の版の選び方、制作会社への依頼の5ステップ、見積書で確認する項目、切り替え後に自社で点検する箇所を解説します。', supervised: true },
  { slug: 'unauthorized-access-statistics-target-sites', category: 'Web制作', date: '2026.11.23', read: '8 min', title: '自社サイトの会員ページが狙われる割合30.6%', img: 'assets/blog-default.png', desc: '令和8年3月公表の公的統計から、不正アクセスで使われたサービスの内訳を整理しました。最多は社員・会員用等の専用サイトで122件30.6%です。手口の内訳と前年比、国が挙げる措置5項目まで解説します。', supervised: true },
  { slug: 'subsidy-payment-method-website', category: 'Web制作', date: '2026.11.23', read: '11 min', title: '補助金の支払方法｜制作費は現金で払える？', img: 'assets/blog-default.png', desc: '補助金でホームページ制作費を払うときの支払方法を、公募要領と補助事業の手引きの原文から整理しました。現金払いが認められる1取引で税抜10万円以下という例外、相殺と手形が対象外になる理由、カード払いの条件、実績報告で必要な証憑までを制度別に解説します。', supervised: true },
  { slug: 'contact-form-spam-prevention', category: 'Web制作', date: '2026.11.23', read: '9 min', title: 'フォームのスパム対策｜IPAの対策項目と要件', img: 'assets/blog-default.png', desc: 'フォームに届くスパムと、フォームが他人への送信に悪用される問題は別です。IPAの根本的解決3項目と保険的対策、reCAPTCHA v3の既定しきい値0.5、発注時に決める4項目を公式資料で整理します。', supervised: true },
  { slug: 'customer-testimonial-interview-cost', category: 'Web制作', date: '2026.11.23', read: '11 min', title: 'お客様の声の取材と撮影｜分担と費用の決め方', img: 'assets/blog-default.png', desc: 'お客様の声のページで、取材と撮影と原稿を制作会社と自社のどちらが担うかを整理しました。見積もりのどの項目に費用が乗るか、追加費用になりやすい4つの要因、同意と表示の責任の所在も解説します。', supervised: true },
  { slug: 'business-system-data-return-clause', category: '技術', date: '2026.11.23', read: '10 min', title: '業務システム外注、契約終了時のデータ返却条項', img: 'assets/blog-default.png', desc: '業務システムの外注先との契約が終わるとき、自社のデータを使える形で返してもらうための条項を整理します。返却する形式の指定、消去の期限と報告、電子帳簿保存法の保存要件との関係、契約の終わり方による違いを解説します。', supervised: true },
  { slug: 'care-software-migration-data-export-requirements', category: '技術', date: '2026.11.23', read: '9 min', title: '介護ソフトの乗り換え｜記録を持ち出す前の確認項目', img: 'assets/blog-default.png', desc: '介護ソフトを乗り換えるとき記録を持ち出せるかは、現行ソフトの書き出し機能で決まります。国の標準仕様が対象にしている範囲、CSVで決める5項目、保存年限から見た移行範囲を出典つきで整理します。', supervised: true },
  { slug: 'tokyo-sme-website-adoption-rate', category: 'Web制作', date: '2026.11.23', read: '10 min', title: '東京都の中小企業のホームページ開設率と事業所規模', img: 'assets/blog-default.png', desc: 'よく引用されるホームページ開設率9割は、従業員100人以上の企業6,040社を対象とした数値です。東京都の民営事業所628,239事業所との重ね方、稟議の資料で使うときに併記する4点を出典つきで整理しました。', supervised: true },
  { slug: 'ssl-certificate-expiry-renewal', category: 'Web制作', date: '2026.11.23', read: '9 min', title: 'SSL証明書の期限切れ｜誰が更新するかの確認', img: 'assets/blog-default.png', desc: 'SSL証明書の期限が切れるとHTTPSが成立せず、サイトの入口が止まります。Let\'s Encryptは90日で60日ごとの更新を推奨。有効期間が47日へ短縮される公式スケジュールと、更新の担当の決め方を整理します。', supervised: true },
  { slug: 'website-access-log-retention-requirements', category: 'Web制作', date: '2026.11.23', read: '8 min', title: 'アクセスログの保存期間｜公的な参考値は1年以上', img: 'assets/blog-default.png', desc: 'ホームページのアクセスログの保存期間について、JPCERT/CCが示す1年以上という参考値と、ログ量と費用から決める2段階の手順を整理します。発注や保守契約に書く4項目と、今のサーバ設定の確認手順も示します。', supervised: true },
  { slug: 'business-system-manual-training-scope', category: '技術', date: '2026.11.23', read: '7 min', title: '業務システム外注｜マニュアルと研修の範囲', img: 'assets/blog-default.png', desc: '業務システムを外注したとき、操作マニュアルの作成と社内研修がどこまで開発会社の範囲に入るかを整理します。国の補助制度の経費区分をもとにした費用の目安、マニュアルの作る分担、発注前に決める3項目を示します。', supervised: true },
  { slug: 'ai-agent-operation-permissions', category: 'AI活用', date: '2026.11.23', read: '10 min', title: 'AIエージェントの操作権限｜外注前に決める6項目', img: 'assets/blog-default.png', desc: 'AIエージェントに業務システムを触らせる前に決める項目を、権限の範囲、連携先の限定、操作記録、人の承認、個人情報、責任分担の6つに整理しました。既存システムの制約でつまずく箇所も解説します。', supervised: true },
  { slug: 'outsourced-ai-article-acceptance-check', category: 'AI活用', date: '2026.11.23', read: '9 min', title: '外注AI記事の検収｜受け入れ前の確認8項目', img: 'assets/blog-default.png', desc: '外注した記事がAIで書かれていた場合に、発注側が受け入れるか差し戻すかを判断する確認項目をまとめます。Google公式の記述をもとに、本文以外に確認する4か所と、検収で使える8項目のチェックリストを示します。', supervised: true },
  { slug: 'generative-ai-customer-data-input-report', category: 'AI活用', date: '2026.11.23', read: '9 min', title: '生成AIに顧客情報を入力した時の報告義務と手順', img: 'assets/blog-default.png', desc: '生成AIに顧客情報を入力してしまった時の対応手順をまとめます。個人情報保護委員会が示す報告対象事態の4類型と、速報と確報の期限から逆算した社内の動き方、再発を防ぐために決める5項目まで、出典つきで整理します。', supervised: true },
  { slug: 'ai-search-citation-tracking-frequency', category: 'AI活用', date: '2026.11.23', read: '10 min', title: 'AI検索の定点観測｜自社の引用を記録する頻度', img: 'assets/blog-default.png', desc: 'AI検索の定点観測は、記録を週次、比較を月次に分けるのが現実的です。公式レポートで数えられるのは表示回数のみで、クエリは追えません。記録に残す5項目と、数値が落ちたときの切り分けの順番も示します。', supervised: true },
  { slug: 'admin-two-factor-authentication', category: 'Web制作', date: '2026.11.23', read: '10 min', title: '管理画面の二要素認証｜国の統計と発注の要件', img: 'assets/blog-default.png', desc: '令和7年の不正アクセス行為の認知件数は7,190件で前年比約34.2%増。不正利用が最多のサービスは社員・会員用等の専用サイトです。管理画面の二要素認証を入れる根拠と、発注時に決める4項目を整理します。', supervised: true },
  { slug: 'php-end-of-life-migration', category: 'Web制作', date: '2026.11.23', read: '9 min', title: 'PHPサポート終了の影響と移行の判断｜期限一覧', img: 'assets/blog-default.png', desc: 'PHPのサポートが終了すると新たな脆弱性が修正されなくなります。8.2は2026年12月31日、8.1は2025年12月31日に終了。公式の期限一覧と、移行するかどうかの判断、費用の決まり方を整理します。', supervised: true },
  { slug: 'software-escrow-vendor-bankruptcy-handover', category: '技術', date: '2026.11.22', read: '9 min', title: '開発会社の廃業に備える業務システムの引き継ぎ準備', img: 'assets/blog-default.png', desc: '開発会社が廃業した業務システムを別の会社へ引き継ぐための準備をまとめます。著作権の特掲、納品物に入れる書類、ソフトウェア・エスクロウ制度の仕組みと手数料の実額まで、出典つきで整理します。', supervised: true },
  { slug: 'page-speed-bounce-evidence', category: 'Web制作', date: '2026.11.22', read: '9 min', title: '表示速度3秒で離脱は本当か｜根拠と確認方法', img: 'assets/blog-default.png', desc: '「表示に3秒以上かかると53%が離脱する」という数字の出典をGoogleの原典の脚注まで遡って確認し、現行の公式しきい値であるLCP2.5秒以内との違い、Search ConsoleとGA4での確認手順を整理します。', supervised: true },
  { slug: 'domain-expiry-risk-management', category: 'Web制作', date: '2026.11.22', read: '9 min', title: 'ドメイン期限切れの影響｜第三者が取れるまで', img: 'assets/blog-default.png', desc: 'ドメインの有効期限が切れるとサイトと自社ドメインのメールが止まります。汎用JPドメイン名では廃止状態が1カ月、登録回復期間は20日まで。第三者に取られるまでの期間と管理の決め方を整理します。', supervised: true },
  { slug: 'construction-company-ga4-inquiry-metrics', category: 'Web制作', date: '2026.11.22', read: '10 min', title: '建設会社のGA4｜問い合わせを確認する指標', img: 'assets/blog-default.png', desc: '建設会社の自社サイトで、問い合わせが来ているかをGA4のどこで見るのかを整理します。推奨イベントgenerate_leadの確認手順、データの保持期間の注意点、施工実績と採用で分けて数える方法まで解説します。', supervised: true },
  { slug: 'system-development-defect-liability-period', category: '技術', date: '2026.11.22', read: '8 min', title: 'システム開発の契約不適合責任｜通知期間の決め方', img: 'assets/blog-default.png', desc: '契約不適合責任の通知期間は、起算日と長さの2つで決まります。検収との役割の違い、契約書に書く4要素、不具合が見つかったときの5ステップ、保守契約との分け方を発注側の視点で解説します。', supervised: true },
  { slug: 'site-renewal-rollback-dns', category: 'Web制作', date: '2026.11.22', read: '10 min', title: 'リニューアル公開当日の切り戻し｜判断とDNS反映', img: 'assets/blog-default.png', desc: 'リニューアルを公開した当日に不具合が出たとき、元に戻すかをどう判断するかを整理します。アドレス変更ツールのキャンセルの3段階と180日の期限、DNSのTTLが反映時間を決める仕組みを解説します。', supervised: true },
  { slug: 'staging-environment-access-restrictions', category: 'Web制作', date: '2026.11.22', read: '8 min', title: 'ステージング環境の制限｜発注で書く3つの要件', img: 'assets/blog-default.png', desc: 'ホームページ制作の検証環境を第三者に見られないようにするため、Basic認証とIP制限のどちらを指定するかを整理します。RFCが示すHTTPSとの併用の前提、noindexの条件、発注書に書く3項目を示します。', supervised: true },
  { slug: 'oss-license-check-for-outsourced-system', category: '技術', date: '2026.11.22', read: '11 min', title: 'システム開発外注のOSSライセンス確認手順5つ', img: 'assets/blog-default.png', desc: '納品物のOSS一覧は、名称・バージョン・ライセンス種別の3項目で求めます。公開義務が生じる条件、契約での責任分担、納品後の更新の決め方を、IPAと中小企業庁の資料をもとに解説します。', supervised: true },
  { slug: 'construction-admin-work-survey', category: '技術', date: '2026.11.22', read: '9 min', title: '建設業の事務作業時間と手戻りの割合｜2026年調査データ', img: 'assets/blog-default.png', desc: '建設業の事務作業は1日2時間以上が54.4%、月1回以上の手戻りは46.7%でした。二重入力の割合を役職別に示し、出典と対象者数つきで解説します。', supervised: true },
  { slug: 'scanner-storage-paper-disposal-timing', category: 'AI活用', date: '2026.11.22', read: '10 min', title: 'スキャナ保存で紙の原本はいつ廃棄できる？要件を解説', img: 'assets/blog-default.png', desc: 'スキャンした紙の注文書や請求書をいつ廃棄できるかを、国税庁の一問一答 (令和8年7月) から整理します。最低限の同等確認と入力期間 (おおむね7営業日、最長2か月)、解像度200dpiと検索機能の3要件、社内手順の決め方まで示します。', supervised: true },
  { slug: 'renewal-analytics-handover-spec', category: 'Web制作', date: '2026.11.22', read: '8 min', title: 'リニューアルの計測引き継ぎ｜発注で指定する項目', img: 'assets/blog-default.png', desc: 'ホームページのリニューアルで計測が途切れないよう、発注時に指定する項目を整理します。タグの設置範囲、コンバージョンの定義、権限の扱い、公開前に書き出すデータの期限、公開後の比較の制約まで解説します。', supervised: true },
  { slug: 'wordpress-update-status-check', category: 'Web制作', date: '2026.11.22', read: '8 min', title: 'WordPressの更新漏れ｜確認する3つの数字', img: 'assets/blog-default.png', desc: '自社のWordPressの更新が止まっていないかを、管理画面のバージョンとPHPのバージョン、更新があるプラグインの数の3点で確認する手順を示します。保守を誰がやるかを発注時に決める4項目も扱います。', supervised: true },
  { slug: 'bulk-email-consent-requirements', category: '技術', date: '2026.11.22', read: '9 min', title: '案内メール一斉配信の外注｜特定電子メール法の要件', img: 'assets/blog-default.png', desc: '案内メールの一斉配信を外注するときに決める要件を、特定電子メール法に沿って整理します。同意の取り方と記録の保存期間 (1ヶ月・1年・3年)、メールに表示する5項目、配信停止の受付と自動反映まで、要件書に書く7項目を示します。', supervised: true },
  { slug: 'website-incident-response-plan', category: 'Web制作', date: '2026.11.22', read: '9 min', title: 'サイトのインシデント｜初動と報告期限の決め方', img: 'assets/blog-default.png', desc: 'サイトの改ざんや情報漏えいが起きたとき、何から手を打ち、いつまでに誰へ報告するのかを公的な手引きに沿って説明します。発注の段階で連絡先の表とログ保存期間を決めておく手順まで扱います。', supervised: true },
  { slug: 'retail-customer-record-system-requirements', category: '技術', date: '2026.11.22', read: '9 min', title: '小売業の来店予約と顧客記録｜外注前に決める要件', img: 'assets/blog-default.png', desc: '小売業の来店予約や取り置きの記録を紙の台帳から仕組みに移すとき、外注前に決める5点を整理します。依頼の単位と記録する4項目、期限の持たせ方、個人情報保護法で義務になる安全管理措置、検収で操作して確認する項目まで解説します。', supervised: true },
  { slug: 'construction-business-records-retention', category: '技術', date: '2026.11.22', read: '11 min', title: '建設業の営業に関する図書｜10年保存と電子化の要件', img: 'assets/blog-default.png', desc: '建設業の営業に関する図書は、引渡しから10年間の保存が必要です。施行規則第26条第5項の対象5号と立場ごとの保存範囲、電磁的記録のまま保存してよい3つの条件、保存の仕組みを外注するときに決める要件を条文で整理します。', supervised: true },
  { slug: 'always-on-ssl-migration', category: 'Web制作', date: '2026.11.22', read: '9 min', title: '常時SSL未対応の影響｜対応に必要な作業と判断', img: 'assets/blog-default.png', desc: '自社サイトがhttpのままだと、WordPressの動作環境を満たさずフォームの送信内容も暗号化されません。順位への効果はGoogleの記述で1%未満。対応に必要な作業と発注時に決める4項目を整理します。', supervised: true },
  { slug: 'employee-photo-name-consent-website', category: 'Web制作', date: '2026.11.22', read: '10 min', title: '従業員の写真と実名の掲載｜同意と退職後の扱い', img: 'assets/blog-default.png', desc: '社員の顔写真や実名を自社サイトに載せるときの同意の取り方を整理します。同意書に書く4つの項目、退職した社員の掲載をいつまで続けてよいか、削除を求められたときの手順、棚卸しで見る場所まで解説します。', supervised: true },
  { slug: 'remove-indexed-staging-site', category: 'Web制作', date: '2026.11.22', read: '10 min', title: 'テスト環境のインデックス削除｜約6か月の期限', img: 'assets/blog-default.png', desc: '公開前のテスト環境が検索結果に出たときの消し方を、Google公式の記載から整理します。非表示ツールの約6か月という期限、恒久的に外す3つの方法、robots.txtとnoindexを併用すると効かない理由を解説します。', supervised: true },
  { slug: 'search-console-period-comparison', category: 'Web制作', date: '2026.11.22', read: '7 min', title: 'Search Consoleの期間比較｜前後の順位の見方', img: 'assets/blog-default.png', desc: 'Search Consoleで変更前と変更後の期間を並べて比べる手順を、公式ヘルプの仕様にそって解説します。比較は一度に1つ、データの保持期間は16か月という制約と、平均掲載順位の読み方、集計単位の違いまで整理します。', supervised: true },
  { slug: 'sme-ai-adoption-rate-survey-gap', category: 'AI活用', date: '2026.11.22', read: '9 min', title: '中小企業のAI導入率｜2割と8割が並ぶ理由', img: 'assets/blog-default.png', desc: '中小企業のAI導入率として2割と8割の両方が示される理由を、公的調査の母集団と設問から整理します。中小機構の実態調査の20.4%と総務省の情報通信白書の86.4%の違い、引き算できない理由、社内説明での併記の型を解説します。', supervised: true },
  { slug: 'careplan-data-linkage-outsourcing-requirements', category: '技術', date: '2026.11.22', read: '10 min', title: 'ケアプランデータ連携の外注要件｜様式コードと文字コード', img: 'assets/blog-default.png', desc: 'ケアプランデータ連携の標準仕様で決まっている様式種類コードと文字コードを整理し、発注書に転記する5項目をまとめました。5.0版でJSONとUTF-8に変わった点、ライセンス料と改修費の切り分けも解説します。', supervised: true },
  { slug: 'system-development-payment-deadline', category: '技術', date: '2026.11.22', read: '7 min', title: 'システム開発の支払期日｜検収後60日の数え方', img: 'assets/blog-default.png', desc: 'システム開発を外注するときの支払期日は、検収の完了日ではなく納品物を受領した日から60日以内です。取適法の規定をもとに、受領日の定義、締め日と支払日の決め方、手形が使えなくなった後の支払手段までを手順で整理します。', supervised: true },
  { slug: 'old-domain-retention-period-after-renewal', category: 'Web制作', date: '2026.11.22', read: '12 min', title: '旧ドメインの更新はいつまで？維持期間は1年以上', img: 'assets/blog-default.png', desc: 'ドメインを変えてリニューアルした後、旧ドメインの更新をいつまで続けるかを整理します。Googleは301リダイレクトの保持と旧ドメインの維持をいずれも1年以上としています。やめた場合の影響と確認項目も示します。', supervised: true },
  { slug: 'system-design-document-review-scope', category: '技術', date: '2026.11.22', read: '7 min', title: 'システム開発外注の設計書｜発注側が見る5観点', img: 'assets/blog-default.png', desc: '外注した開発の設計書を、発注側としてどこまで読むべきかを解説します。技術の妥当性はベンダの領域とし、業務の流れ、項目と区分、権限、連携先、例外処理の5観点に絞る方法と、点検の期限と返し方の手順を整理します。', supervised: true },
  { slug: 'subsidy-performance-report-documents', category: 'Web制作', date: '2026.11.22', read: '12 min', title: 'ホームページ補助金の実績報告｜書類と保存5年', img: 'assets/blog-default.png', desc: '補助金でホームページを作った後の実績報告を整理します。提出物は実績報告書と関係書類等の2種類、期限は終了日から30日と提出期限の早い方、帳簿と証拠書類は年度終了後5年間の保存です。公募要領の原文で確認します。', supervised: true },
  { slug: 'dental-clinic-web-reservation-requirements', category: '技術', date: '2026.11.22', read: '12 min', title: '歯科医院のWeb予約と定期検診案内｜外注前に決める要件', img: 'assets/blog-default.png', desc: '歯科医院がWeb予約と定期検診の案内送信を外注するときに決める要件を、予約枠の持ち方、送信条件、同意の取得と記録、受信拒否の受付の順に整理します。特定電子メール法の条文と厚生労働省のガイドラインを根拠に示します。', supervised: true },
  { slug: 'csv-integration-spec-checklist', category: '技術', date: '2026.11.22', read: '10 min', title: 'CSV連携で発注前に決める6項目', img: 'assets/blog-default.png', desc: 'システム連携のCSVを外注する前に決める6項目を解説します。文字コード、BOM、改行コード、空欄の意味の決め方を、デジタル庁と厚生労働省の公的仕様で確認します。決めずに発注した場合の手戻りも整理します。', supervised: true },
  { slug: 'face-recognition-camera-signage-requirements', category: '技術', date: '2026.11.22', read: '12 min', title: '顔識別カメラの掲示と通知｜発注前に決める要件', img: 'assets/blog-default.png', desc: '顔識別機能付きカメラを店舗に導入するとき、掲示と通知のどこまでが法律上の義務かを条項ごとに整理します。施設内の掲示事項4項目、Webサイトに載せる範囲、運用を外注する場合の運用主体と問合せ先の決め方まで、発注前に決める要件を解説します。', supervised: true },
  { slug: 'website-renewal-launch-schedule', category: 'Web制作', date: '2026.11.22', read: '11 min', title: 'ホームページリニューアル｜公開日から逆算する手順', img: 'assets/blog-default.png', desc: 'ホームページリニューアルの公開日から逆算する段取りをまとめます。ドメイン移管の認証コードの35日、DNSのTTLを下げる時期、公開後のリダイレクトの維持期間まで、公式資料の期限を基に説明します。', supervised: true },
  { slug: 'subsidy-grant-decision-before-order', category: 'Web制作', date: '2026.11.21', read: '9 min', title: '補助金の交付決定前に発注してよい？着手の時期', img: 'assets/blog-default.png', desc: '補助金を使うホームページ制作で、発注してよいのは交付決定の後です。交付決定前の契約、発注、支払いが対象外になる根拠を事務局資料から整理し、待機中に進められる準備と例外の有無を解説します。', supervised: true },
  { slug: 'staging-environment-noindex-requirements', category: 'Web制作', date: '2026.11.21', read: '12 min', title: 'テスト環境を検索に出さない｜noindexの指示5項目', img: 'assets/blog-default.png', desc: '公開前のテスト環境を検索結果に出さないための要件を整理します。noindexはmetaタグとHTTPヘッダの2通りで、robots.txtでは指定できません。併用すると効かない理由と、公開時に外す手順をGoogle公式の記載で示します。', supervised: true },
  { slug: 'website-tampering-detection-requirements', category: 'Web制作', date: '2026.11.21', read: '9 min', title: 'ホームページ改ざんの検知｜発注時に書く監視の要件', img: 'assets/blog-default.png', desc: 'ホームページの改ざんに気づく仕組みを発注時の要件として書く方法をまとめました。監視すべき4つの対象、通知の宛先と時間の決め方、保守契約への書き分け、年額費用の内訳まで解説します。', supervised: true },
  { slug: 'block-generative-ai-training-settings', category: 'AI活用', date: '2026.11.21', read: '11 min', title: '生成AIの学習を拒否する設定｜発注前の判断', img: 'assets/blog-default.png', desc: '自社サイトの記事を生成AIの学習や引用に使わせたくないとき、どの設定で止まり何が止まらないのかを公式仕様で整理します。Google-ExtendedとGPTBotの対象範囲、検索流入への影響、制作会社への頼み方と反映までの期間を解説します。', supervised: true },
  { slug: 'web-agency-closure-domain-recovery', category: 'Web制作', date: '2026.11.21', read: '9 min', title: '制作会社が廃業｜ドメインとデータの取り戻し方', img: 'assets/blog-default.png', desc: '制作会社が廃業した、連絡が取れないときに、ドメインとサイトのデータを取り戻す手順を解説します。名義の調べ方、著作権の条文で確認する点、取り戻せない場合の作り直しまで整理しました。', supervised: true },
  { slug: 'system-development-progress-review-minutes', category: '技術', date: '2026.11.21', read: '10 min', title: 'システム開発外注の進捗確認｜議事録の決め方', img: 'assets/blog-default.png', desc: 'システム開発を外注している間、発注側が進捗をどう確認し、議事録をどう残すかを解説します。IPAモデル契約書の条文にもとづき、連絡協議会で協議する5項目、議事録の必須3点、点検期限の決め方を整理します。', supervised: true },
  { slug: 'cms-migration-scope-and-cost', category: 'Web制作', date: '2026.11.21', read: '9 min', title: 'CMS乗り換えのデータ移行｜範囲と費用の決まり方', img: 'assets/blog-default.png', desc: 'CMSを乗り換えるリニューアルで、記事や画像をどこまで移行できるかと、移行費用の決まり方を解説します。見積書で分ける項目、URLを変える場合の作業、自社と制作会社の分担まで整理しました。', supervised: true },
  { slug: 'generative-ai-policy-adoption-rate', category: 'AI活用', date: '2026.11.21', read: '8 min', title: '生成AI活用方針の策定率68.9%｜中小は58.1%', img: 'assets/blog-default.png', desc: '総務省の令和8年版情報通信白書をもとに、生成AI活用方針の策定状況を整理します。日本全体68.9%、大企業74.0%、中小企業58.1%という数値と、「組織的な取組はない」27.0%という差、方針に書く項目を解説します。', supervised: true },
  { slug: 'scs-security-evaluation-preparation', category: 'Web制作', date: '2026.11.21', read: '9 min', title: 'SCS評価制度の準備｜★3の登録料と着手する順番', img: 'assets/blog-default.png', desc: 'SCS評価制度の登録希望組織の受付開始は2027年3月以降の予定で、★3の登録料は10,000円です。★3と★4の評価方法の違いと、受付開始までにSECURITY ACTIONから着手する順番を解説します。', supervised: true },
  { slug: 'security-checklist-response-preparation', category: 'Web制作', date: '2026.11.21', read: '10 min', title: 'セキュリティチェックシートの回答準備｜25項目で揃える', img: 'assets/blog-default.png', desc: '取引先から届いたセキュリティチェックシートに、IPAの自社診断25項目を根拠として答える手順をまとめました。問われやすい4項目、回答台帳の作り方、未実施の項目の書き方まで解説します。', supervised: true },
  { slug: 'search-ranking-drop-google-update-check', category: 'Web制作', date: '2026.11.21', read: '12 min', title: '検索順位が下がったのはアップデートか｜公式記録で確認', img: 'assets/blog-default.png', desc: 'サイトを変えていないのに検索順位が下がったとき、Googleのアップデートが原因かを確かめる手順を解説します。Search Status Dashboardで更新の開始日と所要期間を確認し、下落幅ごとの対応と待つ期間の目安まで整理します。', supervised: true },
  { slug: 'contact-form-data-storage-permissions', category: 'Web制作', date: '2026.11.21', read: '7 min', title: '問い合わせフォームの保存先と権限の決め方', img: 'assets/blog-default.png', desc: 'ホームページの問い合わせフォームに届いた内容がどこに保存され、誰が見られるのかを解説します。CMS、外部サービス、メールという3つの保存先の見分け方と、発注時に決める保存期間、閲覧権限、削除の方法までまとめます。', supervised: true },
  { slug: 'kaigo-technology-settlement-support-subsidy', category: '技術', date: '2026.11.21', read: '11 min', title: '介護テクノロジー定着支援事業｜導入済みも対象か', img: 'assets/blog-default.png', desc: 'すでに介護記録システムを導入した事業所が、介護テクノロジー定着支援事業の補助を使えるのかを整理します。導入支援事業との違い、職員数別の補助基準額、都道府県と年度で異なる補助率、自県の要綱の調べ方と申請の流れまで解説します。', supervised: true },
  { slug: 'google-update-rollout-wait-period', category: 'Web制作', date: '2026.11.21', read: '9 min', title: 'スパムアップデートの展開期間と待つ日数', img: 'assets/blog-default.png', desc: 'スパムアップデートの展開期間は2026年の実績で19時間30分から13日16時間でした。順位の変動を何日待って判断するか、待っている間に書き出す数字、待った後の比較の取り方を解説します。', supervised: true },
  { slug: 'website-production-contract-checklist', category: 'Web制作', date: '2026.11.21', read: '9 min', title: 'ホームページ制作の業務委託契約書｜確認6項目', img: 'assets/blog-default.png', desc: 'ホームページ制作の業務委託契約書を、成果物の範囲、著作権、検収、支払、公開後の責任、再委託と秘密保持の順に確認する手順をまとめました。条項ごとの判断基準と、修正を依頼するときの伝え方まで解説します。', supervised: true },
  { slug: 'kaigo-software-subsidy-limit', category: '技術', date: '2026.11.21', read: '11 min', title: '介護ソフト補助金の上限額｜職員数と都道府県で変わる補助率', img: 'assets/blog-default.png', desc: '介護ソフトの補助金の上限額を、職員数別の基準額と都道府県ごとの補助率から整理します。1法人あたりの上限、障害福祉分野との補助率の違い、交付決定前に発注できない点まで、県の公式資料を出典に解説します。', supervised: true },
  { slug: 'subsidy-multiple-quotes-requirements', category: 'Web制作', date: '2026.11.21', read: '8 min', title: '補助金の相見積もりは必要？制度ごとの要件', img: 'assets/blog-default.png', desc: '補助金の相見積もりが必要かどうかは制度で異なります。デジタル化・AI導入補助金2026通常枠の公募要領と小規模事業者持続化補助金のガイドブックの記載から、2者以上が必要な金額と見積書の内訳、提出の時期を整理しました。', supervised: true },
  { slug: 'careplan-data-linkage-license-fee', category: '技術', date: '2026.11.21', read: '9 min', title: 'ケアプランデータ連携の利用料と利用開始の手続き', img: 'assets/blog-default.png', desc: 'ケアプランデータ連携システムの利用料は1事業所番号あたり年額21,000円 (税込) です。課金の単位、申込日起算の有効期限と更新、利用開始までの7工程、介護ソフトの対応確認までを国保中央会の資料にもとづいて解説します。', supervised: true },
  { slug: 'acceptance-test-production-data-pseudonymization', category: '技術', date: '2026.11.21', read: '11 min', title: '受入テストの本番データ｜仮名加工の要件と手順', img: 'assets/blog-default.png', desc: '受入テストに本番データを使えるかの線引きと、仮名加工情報に加工して外注先へ渡す要件を、個人情報保護委員会の資料にもとづき整理します。削除すべき3つの対象と加工後も残る義務、契約に書く項目まで解説します。', supervised: true },
  { slug: 'system-development-acceptance-period', category: '技術', date: '2026.11.21', read: '12 min', title: 'システム開発の検収期間は何日？日数の決め方', img: 'assets/blog-default.png', desc: 'システム開発の検収期間は、日数を定めた法令がなく契約で決めます。確認工数からの逆算、支払期日が受領日から60日以内という枠、契約不適合の通知期間が不適合を知った時から1年である点を、条文の原文で整理します。', supervised: true },
  { slug: 'construction-photo-drawing-archive-requirements', category: '技術', date: '2026.11.21', read: '10 min', title: '建設業の工事写真と図面｜10年保存と検索の外注要件', img: 'assets/blog-default.png', desc: '工事資料の保存期間は営業に関する図書が10年、帳簿等が5年です。この区分を前提に、保管と検索の仕組みを外注するときの要件、移行対象の絞り方、導入後に紙が残らない分担の決め方を解説します。', supervised: true },
  { slug: 'ai-outsourcing-accuracy-drop-retraining', category: 'AI活用', date: '2026.11.21', read: '10 min', title: 'AI開発の外注｜納品後に精度が下がるときの再学習', img: 'assets/blog-default.png', desc: '外注したAIの精度が落ちてきたとき、再学習を誰がどの費用でやるのかを解説します。経済産業省の契約ガイドラインが定める追加学習段階と、産総研の品質ガイドラインが示す更新形態をもとに、発注前に決める6項目を整理します。', supervised: true },
  { slug: 'website-post-launch-revision-scope', category: 'Web制作', date: '2026.11.21', read: '8 min', title: 'ホームページ公開後の修正｜無償の範囲の決め方', img: 'assets/blog-default.png', desc: 'ホームページを公開した後の文字の直しや写真の差し替えを、どこまで無償で頼めるかを解説します。無償と有償は契約の記載で決まるため、対象の作業、回数または時間、依頼の方法、対応までの日数、範囲外の単価の5項目の決め方を整理します。', supervised: true },
  { slug: 'clinic-two-factor-authentication-requirements', category: '技術', date: '2026.11.21', read: '9 min', title: '診療所の二要素認証｜外注の要件5項目と責任分界', img: 'assets/blog-default.png', desc: '二要素認証の適用時期は厚生労働省のガイドラインの該当する版で確認します。診療所の発注では対象システム、認証の方式、設定を変更できる人、ログの範囲を要件に書きます。委託先の過失でも責任は医療機関に残ります。', supervised: true },
  { slug: 'generative-ai-customer-data-input-rules', category: 'AI活用', date: '2026.11.21', read: '11 min', title: '生成AIに顧客情報を入力してよいか｜社内ルールの決め方', img: 'assets/blog-default.png', desc: '生成AIに顧客情報を入力してよいかは、個人情報保護委員会の注意喚起が示す2点で判断します。利用目的の範囲内かの確認と、学習に利用しないことの確認です。社内ルールに書く5項目と、入力した場合の報告の期限まで整理します。', supervised: true },
  { slug: 'website-admin-account-handover', category: 'Web制作', date: '2026.11.21', read: '8 min', title: 'ホームページ管理アカウントの棚卸｜退職時の手順', img: 'assets/blog-default.png', desc: '担当者の交代や退職でホームページの管理アカウントをどう整理するかを、国が示すアクセス管理者の措置から解説します。5系統の洗い出し、付与と削除の順番、Search Consoleの所有権トークンの削除まで扱います。', supervised: true },
  { slug: 'interim-deliverable-review-period', category: '技術', date: '2026.11.21', read: '9 min', title: '中間資料の点検期間｜黙っていると承認扱いになる', img: 'assets/blog-default.png', desc: 'システム開発の外注で、中間資料を点検期間内に確認しないと承認したものとみなされます。モデル契約書の条文をもとに、みなし承認の効果、点検期間の日数の決め方、承認を留保するときの書面の書き方を解説します。', supervised: true },
  { slug: 'unused-subdomain-dns-cleanup', category: 'Web制作', date: '2026.11.21', read: '10 min', title: '使わないサブドメインの閉じ方｜DNSの消す順番', img: 'assets/blog-default.png', desc: 'リニューアルで使わなくなったサブドメインを閉じる手順を整理します。消し忘れたDNSレコードが第三者に使われる仕組み、デジタル庁のガイドラインが挙げるレコードの種類、TTLで決まる反映までの時間を解説します。', supervised: true },
  { slug: 'member-login-security-requirements', category: 'Web制作', date: '2026.11.21', read: '10 min', title: '会員ログイン機能の発注｜不正アクセス対策の要件', img: 'assets/blog-default.png', desc: '会員向けや社員向けのログイン機能を発注するとき、不正アクセス対策として何を要件に書くかを整理します。公的統計が示す狙われ方、国が示すアクセス管理者の措置5項目、二要素認証とパスキーの選び方を解説します。', supervised: true },
  { slug: 'old-site-data-deletion-timing', category: 'Web制作', date: '2026.11.21', read: '9 min', title: '旧サイトのデータはいつ消す？保存期間の決め方', img: 'assets/blog-default.png', desc: 'ホームページのリニューアル後、旧サイトのデータをいつ削除してよいかを整理します。帳簿書類の保存期間と個人データの消去の努力義務で判断する方法、リダイレクトの維持期間との違い、サーバ解約前の手順を解説します。', supervised: true },
  { slug: 'contact-form-email-not-delivered-spf', category: 'Web制作', date: '2026.11.20', read: '9 min', title: '問い合わせフォームの通知メールが届かない原因と設定', img: 'assets/blog-default.png', desc: 'フォームからの通知メールが届かない、または迷惑メールに入るときの直し方です。Googleが2024年2月1日から求める要件、SPFとDKIMとDMARCの役割、設定の手順、ヘッダでの確認方法を順に解説します。', supervised: true },
  { slug: 'security-declaration-gbizid-steps', category: 'Web制作', date: '2026.11.20', read: '5 min', title: '取引先にセキュリティ宣言を求められたときの手順', img: 'assets/blog-default.png', desc: '取引先からセキュリティ対策の宣言を求められたとき、二つ星で用意するもの、GビズIDの準備、自社サイトでの基本方針の公開、取引先への回答の揃え方を順に整理します。宣言後に先に効く対策も公的統計から示します。', supervised: true },
  { slug: 'internal-knowledge-search-ai-scope', category: 'AI活用', date: '2026.11.20', read: '8 min', title: '社内ナレッジ検索AIの外注｜参照範囲の決め方', img: 'assets/blog-default.png', desc: '参照させる文書に個人情報が含まれるかで、確認すべきことが変わります。利用目的の範囲内かの確認、機械学習に利用しないことの確認、最小権限の設計、漏えい時の報告期限まで、出典つきでまとめました。', supervised: true },
  { slug: 'clinic-system-outsourcing-responsibility', category: '技術', date: '2026.11.20', read: '10 min', title: '診療所のシステム外注｜委託先との責任分界の決め方', img: 'assets/blog-default.png', desc: '委託先の管理も医療機関の管理責任に含まれます。責任分界を法律上の範囲と運用上の範囲に分ける考え方、契約書と手順書の書き分け、JIS Q 15001とJIS Q 27001の位置づけ、令和9年度の二要素認証までまとめました。', supervised: true },
  { slug: 'ssl-certificate-validity-47-days', category: 'Web制作', date: '2026.11.20', read: '7 min', title: 'SSL証明書の有効期間47日短縮｜いつ何をする', img: 'assets/blog-default.png', desc: '「SSL証明書が47日になる」のは2029年3月からです。2026年11月時点の上限は200日で、次の変更は2027年3月です。御社がいま確認すべき3点と、自動更新へ移す手順を解説します。', supervised: true },
  { slug: 'subsidy-training-manual-service-cost', category: '技術', date: '2026.11.20', read: '7 min', title: '補助金でマニュアルと研修は対象？役務の上限200万円', img: 'assets/blog-default.png', desc: '業務システムの導入にかかるマニュアル作成と導入研修は、デジタル化・AI導入補助金2026の役務として補助の対象です。役務3カテゴリの区分、200万円の上限、交通費と宿泊費が対象外になる点、見積書の分け方を公募要領の記載で整理しました。', supervised: true },
  { slug: 'full-renewal-vs-partial-update-seo', category: 'Web制作', date: '2026.11.20', read: '11 min', title: '全面リニューアルと部分改修はどちらを選ぶ？検索への影響', img: 'assets/blog-default.png', desc: '全面リニューアルと部分改修の違いは、規模ではなくURLが変わるかどうかで決まります。URLが変わる場合の反映期間とリダイレクトの維持、変わらない場合のDNSのTTLとクロール率を、Google公式の記述をもとに比べます。', supervised: true },
  { slug: 'site-renewal-launch-during-core-update', category: 'Web制作', date: '2026.11.20', read: '12 min', title: 'サイトリニューアル公開はずらすべき？展開中の判断基準', img: 'assets/blog-default.png', desc: 'コアアップデートの展開中にリニューアルを公開すると、順位の変動の原因が切り分けられなくなります。公開日をずらす判断基準と、ずらせない場合に公開前に残しておく記録を、Google公式の記述をもとに解説します。', supervised: true },
  { slug: 'care-plan-data-linkage-version-5', category: '技術', date: '2026.11.17', read: '6 min', title: 'ケアプランデータ連携5.0版｜旧版との違いと改修', img: 'assets/blog-default.png', desc: 'ケアプランデータ連携の5.0版は令和8年8月の版で、すでに公開されています。旧版との違いはデータ形式と文字コードです。連携システムを使っている場合と自社でファイルを扱う場合に分けて、必要な対応を解説します。', supervised: true },
  { slug: 'care-record-electronic-storage', category: '技術', date: '2026.11.16', read: '9 min', title: '介護記録は電子のみで保存可｜根拠と保存年限', img: 'assets/blog-default.png', desc: '介護記録を紙に印刷せず電子だけで保存してよいかを、平成11年厚生省令第37号の条文で確認します。保存年限の起算日、条例で5年に延長される例、紙をやめる4段階の手順を整理します。', supervised: true },
  { slug: 'ai-development-model-data-rights', category: 'AI活用', date: '2026.11.09', read: '7 min', title: 'AI開発の外注｜学習データとモデルの権利', img: 'assets/blog-default.png', desc: '学習済みモデルの帰属を一律に定めた公的資料はありません。契約で決める事項です。対象を学習用データセット、学習済みモデル、追加学習後のモデル、推論の結果に分け、発注前に確認する項目と条項の書き方を解説します。', supervised: true },
  { slug: 'ai-search-incorrect-company-info', category: 'AI活用', date: '2026.11.06', read: '9 min', title: 'AI検索に自社の誤情報｜確認と直し方の手順', img: 'assets/blog-default.png', desc: 'AI検索の回答に自社の古い情報や誤った説明が出るときの確認と対処をまとめました。表示の記録、出どころの切り分け、自社サイトとナレッジパネルで直せる範囲、表示を制限する手段、再クロールの期間と確認方法まで解説します。', supervised: true },
  { slug: 'chatbot-personal-data-requirements', category: 'AI活用', date: '2026.11.06', read: '10 min', title: 'AIチャットボットの個人情報｜発注で決める5項目', img: 'assets/blog-default.png', desc: 'AIチャットボットに利用者が氏名や連絡先を入力したときの扱いを、発注前に決める手順をまとめました。入力の渡り先の確認、学習に使われないことの確認と記録、漏えい時の報告義務から逆算した保存期間と閲覧権限の決め方を解説します。', supervised: true },
  { slug: 'ai-article-writing-workload-measured', category: 'AI活用', date: '2026.11.06', read: '9 min', title: 'AI記事作成ツールの工数を実測｜外注と比較', img: 'assets/blog-default.png', desc: 'AIで記事を作る運用に残る人の作業時間を、当社ツールの実運用で計測した結果 (1記事あたり平均5分、13記事) で示します。残る工程の内訳と、記事制作を外注する場合との比べ方も解説します。', supervised: true },
  { slug: 'system-development-contract-termination', category: '技術', date: '2026.11.06', read: '9 min', title: 'システム開発を途中で中止｜精算と成果物の扱い', img: 'assets/blog-default.png', desc: 'システム開発を途中で中止したときの精算は、請負なら注文者が受ける利益の割合、準委任なら履行の割合が基準です。民法と著作権法の条文をもとに、支払いの範囲と成果物の引き渡しを解説します。', supervised: true },
  { slug: 'chatbot-human-handoff-requirements', category: 'AI活用', date: '2026.11.05', read: '10 min', title: 'AIチャットボットの有人引き継ぎ｜発注要件', img: 'assets/blog-default.png', desc: 'AIチャットボットが答えられない質問を人に引き継ぐ仕組みを、外注時にどこまで要件にするかを解説します。引き継ぐ条件の決め方、担当者へ渡す情報、対応時間外の扱い、要件書に書く6項目、検収で確認する動きまでをまとめました。', supervised: true },
  { slug: 'trucking-working-hours-system-requirements', category: '技術', date: '2026.11.05', read: '9 min', title: '運送業の拘束時間集計｜外注前に決める要件', img: 'assets/blog-default.png', desc: '改善基準告示の拘束時間を集計する仕組みを外注するときの要件を解説します。年・月・始業起点24時間・2日平均・2週平均という判定の単位と上限値、現場から取る記録の項目、超過を事前に知らせる閾値、要件書に書く6項目までをまとめました。', supervised: true },
  { slug: 'website-defacement-recovery-cost', category: 'Web制作', date: '2026.11.05', read: '9 min', title: 'ホームページ改ざんの復旧期間と費用の目安', img: 'assets/blog-default.png', desc: 'ホームページが改ざんされたときの復旧期間と費用を、警察庁の公表資料をもとに整理しました。発覚直後の5手順、調査と復旧と再発防止の費用区分、保守契約に含まれる作業と別請求になる作業の線引きまでを2026年10月時点の情報で解説します。', supervised: true },
  { slug: 'website-maintenance-cost-breakdown', category: 'Web制作', date: '2026.11.05', read: '9 min', title: 'ホームページ公開後の維持費｜年間の内訳と相場', img: 'assets/blog-default.png', desc: 'ホームページ公開後の維持費を、固定費・更新費・保守費・変動費の4区分で解説します。年間の内訳、月額保守の相場、削ってよい費目と削らない費目、公開後の不具合修正が有償になる境目までを2026年10月時点の情報でまとめました。', supervised: true },
  { slug: 'system-development-spec-change-cost', category: '技術', date: '2026.11.05', read: '10 min', title: 'システム開発の仕様変更｜追加費用を書面で決める7項目', img: 'assets/blog-default.png', desc: 'システム開発の途中で仕様変更を依頼するとき、追加費用と納期を書面で決める7項目を整理します。2026年1月1日施行の取適法で変わった書面の扱い、禁止行為、支払期日の60日という上限、記録の残し方まで、発注側の手順として解説します。', supervised: true },
  { slug: 'recruitment-site-job-posting-requirements', category: 'Web制作', date: '2026.11.05', read: '8 min', title: '採用サイトの募集要項に書く項目｜明示事項と青少年雇用情報', img: 'assets/blog-default.png', desc: '採用サイトの制作を外注する前に、募集要項のどの項目を自社で決めるかを整理します。明示事項と青少年雇用情報の項目表の作り方、数値の更新の分担、実装でつまずきやすい点までまとめました。', supervised: true },
  { slug: 'acceptance-test-failure-rework-payment', category: '技術', date: '2026.11.04', read: '9 min', title: 'システム開発の検収で不合格｜やり直しと支払', img: 'assets/blog-default.png', desc: '検収で不合格にしたとき、やり直しはどこまで求められ、支払を止めてよいのかを公的資料から整理します。受領拒否と返品が禁止行為である理由、やり直し費用の負担区分、通知の期限までを順に解説します。', supervised: true },
  { slug: 'domain-transfer-lock-release', category: 'Web制作', date: '2026.11.04', read: '9 min', title: 'ドメイン移管ができない原因とロックの解除', img: 'assets/blog-default.png', desc: 'リニューアルで制作会社を変えるとき、ドメインの移管が止まる原因は指定事業者変更ロックと認証コードの未取得です。解除の依頼先、認証コードの35日の有効期限、WHOISでの状態の確認方法をまとめました。', supervised: true },
  { slug: 'site-reputation-policy-region-scope', category: 'Web制作', date: '2026.11.04', read: '7 min', title: 'サイト評判ポリシーの適用地域の違いと確認', img: 'assets/blog-default.png', desc: '海外向けのページを持つサイトで、サイト評判の不正使用ポリシーがどう適用されるかを整理します。分岐の基準は検索の地域であり、第三者のコンテンツを自社ドメインに置いているかが論点です。確認の手順も載せています。', supervised: true },
  { slug: 'supplier-inventory-lookup-scope', category: '技術', date: '2026.11.04', read: '7 min', title: '取引先への在庫照会、公開範囲の決め方', img: 'assets/blog-default.png', desc: '取引先に在庫を見せる仕組みの公開範囲を整理します。数量の粒度の選び方、商品と入荷予定と価格の扱い、取引先ごとの出し分け、権限の持たせ方、注文の記録の保存要件まで、外注前に決める項目をまとめました。', supervised: true },
  { slug: 'rice-traceability-record-system-requirements', category: '技術', date: '2026.11.04', read: '9 min', title: '米トレーサビリティ法｜取引記録の外注要件', img: 'assets/blog-default.png', desc: '米トレーサビリティ法で求められる取引記録の作成と保存を、システムの発注要件に落とし込む手順をまとめます。対象事業者と対象品目、記録する6項目、原則3年などの保存期間の区分、横断検索と追跡の要件、見積もり前に決める3点を解説します。', supervised: true },
  { slug: 'system-development-schedule-validity', category: '技術', date: '2026.11.04', read: '9 min', title: 'システム開発の工期｜妥当性を確かめる3つの数字', img: 'assets/blog-default.png', desc: '提示された開発期間が妥当かを、発注側が検算する手順をまとめます。規模の数量、前提とした体制、工程ごとの期間配分の3つを受け取る方法と、IPAの公的データを物差しに使う考え方、テストと受入が削られていないかの確認点を解説します。', supervised: true },
  { slug: 'ai-chatbot-disclosure-requirements', category: 'AI活用', date: '2026.11.04', read: '9 min', title: 'AIチャットボットのAI利用の明示｜発注時の要件', img: 'assets/blog-default.png', desc: 'AIであることを示す場所は、入口のボタン、会話の開始時、回答の末尾の3か所です。書く内容の4要素、誤回答に備えた契約との役割分担、公開前の確認の手順を発注側の視点で解説します。', supervised: true },
  { slug: 'recruitment-site-quotation-breakdown', category: 'Web制作', date: '2026.11.03', read: '8 min', title: '採用サイトの見積もり内訳｜撮影と取材の費用', img: 'assets/blog-default.png', desc: '採用サイトを外注するときの見積もりを、初期費用、月額、オプション、従量の4区分に分けて整理します。撮影と社員インタビューで金額が動く条件、募集要項の制度上の掲載項目、見積書で確認する7点を解説します。', supervised: true },
  { slug: 'pre-launch-website-inspection-client-side', category: 'Web制作', date: '2026.11.03', read: '10 min', title: 'ホームページ公開前に発注側が試す動作確認', img: 'assets/blog-default.png', desc: '制作会社から納品されたホームページを公開する前に、発注側が自分で試せる確認を整理します。フォームの送受信、電話番号のリンク、スマートフォンでの表示、外し忘れると困る設定、不具合が見つかった場合の扱いまで解説します。', supervised: true },
  { slug: 'non-functional-requirements-grade-levels', category: '技術', date: '2026.11.03', read: '9 min', title: '非機能要求グレードの6大項目とレベルの決め方', img: 'assets/blog-default.png', desc: 'IPAの非機能要求グレードの6大項目とレベルを、発注側がどう決めるかを整理します。業務が止まったときの影響から水準を選ぶ方法、項目の優先順位の付け方、性能を実績の件数で決める考え方、担当者の体制から運用の水準を決める方法を解説します。', supervised: true },
  { slug: 'quasi-mandate-onsite-instruction-line', category: '技術', date: '2026.11.03', read: '10 min', title: '準委任の常駐｜発注側が出せる指示の線引き', img: 'assets/blog-default.png', desc: '準委任で常駐している開発者に、発注側はどこまで指示を出せるのかを整理します。37号告示の条文と厚生労働省の疑義応答集の記述から、出せる助言と出せない指示の違い、依頼の窓口の作り方までを解説します。', supervised: true },
  { slug: 'llms-txt-necessity-for-smb', category: 'AI活用', date: '2026.11.03', read: '10 min', title: 'llms.txt対応は必要か｜公式記述と費用判断', img: 'assets/blog-default.png', desc: 'llms.txt対応は必要かを、Google検索セントラルの記述とllms.txt仕様の状況から判断します。見積もりで分けて確認する項目と、設置した場合の更新の担当まで、中小企業の実務に沿って整理します。', supervised: true },
  { slug: 'system-development-payment-method-restrictions', category: '技術', date: '2026.11.03', read: '8 min', title: 'システム開発外注の支払｜手形禁止と取適法の制限', img: 'assets/blog-default.png', desc: 'システム開発の委託代金に手形は使えません。2026年1月1日施行の取適法で禁止されました。電子記録債権やファクタリングを使う条件、契約の支払条項を見直す4つのステップを公的資料をもとに解説します。', supervised: true },
  { slug: 'clinic-phone-ai-answering-requirements', category: 'AI活用', date: '2026.11.03', read: '11 min', title: 'クリニックの電話自動応答｜外注前に決める要件', img: 'assets/blog-default.png', desc: 'クリニックで電話の一次応対を自動化する仕組みを外注する前に決める要件を整理します。受ける用件の範囲、誤案内の責任の分担、通話と音声の保存、合格ラインの決め方を、厚生労働省と個人情報保護委員会の資料にもとづいて説明します。', supervised: true },
  { slug: 'website-production-payment-terms', category: 'Web制作', date: '2026.11.03', read: '9 min', title: 'ホームページ制作費の支払条件｜着手金と支払期日の決め方', img: 'assets/blog-default.png', desc: 'ホームページ制作費の支払条件を、着手金の割合ではなく支払期日から決める手順をまとめました。取適法で定まる60日の上限と起点の数え方、手形や振込手数料の制限、補助金を使う場合の支払方法と交付決定の時期まで解説します。', supervised: true },
  { slug: 'website-handover-self-update', category: 'Web制作', date: '2026.11.02', read: '8 min', title: 'ホームページ外注、自社更新の引き渡し範囲', img: 'assets/blog-default.png', desc: 'ホームページを外注して公開後に自社で更新するために、何を引き渡してもらうかをまとめます。管理画面のアカウント、操作マニュアル、使い方の説明、更新範囲の取り決めと、見積もりへの入れ方を解説します。', supervised: true },
  { slug: 'website-renewal-phased-launch', category: 'Web制作', date: '2026.11.02', read: '10 min', title: 'リニューアルの分割公開と一括公開の判断基準', img: 'assets/blog-default.png', desc: 'ホームページリニューアルを一度に公開するか分割して公開するかの判断基準をまとめます。規模による推奨の違い、最初に出す区分の選び方、区分の間に空ける期間を公式資料に基づいて説明します。', supervised: true },
  { slug: 'system-development-deliverables-scope', category: '技術', date: '2026.11.02', read: '9 min', title: 'システム開発の納品物、契約で求める書類の決め方', img: 'assets/blog-default.png', desc: 'システム開発を外注するとき、納品物に含める書類の決め方をまとめます。設計書や運用手順書をどこまで求めるか、発注書への書き方、検収や著作権との関係を条文と公的資料に沿って説明します。', supervised: true },
  { slug: 'system-development-delivery-delay', category: '技術', date: '2026.11.02', read: '9 min', title: 'システム開発の納期遅延、求められる4つの手段', img: 'assets/blog-default.png', desc: '外注したシステムの納期が遅れたときに、発注側が何を根拠に何を求められるのかを整理します。やり直しと減額と損害賠償と解除の使い分け、通知の期限、遅延損害金を契約に書く4項目を条文つきで説明します。', supervised: true },
  { slug: 'website-maintenance-cost-subsidy', category: 'Web制作', date: '2026.11.02', read: '9 min', title: 'ホームページの保守費は補助金の対象か', img: 'assets/blog-default.png', desc: 'ホームページの公開後に毎年かかる保守費やサーバ費が補助金の対象になるのかを、公募要領の費目から整理します。クラウド利用費の年数の上限、対象外になりやすい費用、見積書での分け方を基準日つきで説明します。', supervised: true },
  { slug: 'acceptance-test-data-privacy', category: '技術', date: '2026.11.02', read: '9 min', title: '受入テストのテストデータ、本番データの扱い', img: 'assets/blog-default.png', desc: '外注したシステムの受入テストで、テストデータを誰が用意するのかと、本番の顧客データを渡してよいのかを整理します。委託に伴う提供の扱い、委託先の監督の3つの措置、使わない場合の加工の基準と順番を説明します。', supervised: true },
  { slug: 'outsourcing-generative-ai-contract', category: 'AI活用', date: '2026.11.02', read: '10 min', title: '外注先の生成AI利用、契約で決める4項目', img: 'assets/blog-default.png', desc: '制作や開発を外注するとき、委託先の生成AI利用をどう取り決めるかを解説します。開示、入力してよい情報、成果物の権利、責任の分担の4項目と、禁止する場合の書き方を公的資料に沿って整理します。', supervised: true },
  { slug: 'website-copyright-ownership', category: 'Web制作', date: '2026.11.02', read: '7 min', title: 'ホームページの著作権は誰のもの｜帰属の確認手順', img: 'assets/blog-default.png', desc: '制作費を払ってもホームページの著作権が自社に移らない理由を、著作権法の条文で整理します。第15条の職務著作がどこまで及ぶか、下請けのフリーランスが作った部分は誰のものか、契約書で確認する3点を解説します。', supervised: true },
  { slug: 'customer-testimonial-consent-scope', category: 'Web制作', date: '2026.11.02', read: '10 min', title: 'お客様の声の掲載｜同意の範囲と実名・写真の線引き', img: 'assets/blog-default.png', desc: 'お客様の声を自社サイトに載せるときの同意の取り方を解説します。社名・実名・顔写真のどこまでを同意の対象にするか、同意書に書く4項目、回答の抜き出し方で景品表示法上の扱いが変わる点を、公的資料にもとづいて整理します。', supervised: true },
  { slug: 'ecommerce-payment-privacy-requirements', category: 'Web制作', date: '2026.10.19', read: '11 min', title: 'ECサイト外注で決める決済と顧客情報の要件', img: 'assets/blog-default.png', desc: 'ECサイトの構築を外注する前に、決済と顧客情報について決めておく要件を整理します。カード情報を自社で持たない構成の考え方、決済代行との分担、漏えい時の報告期限から逆算した連絡体制の決め方を、公的資料をもとに説明します。', supervised: true },
  { slug: 'ai-ocr-order-form-accuracy-requirements', category: 'AI活用', date: '2026.10.13', read: '10 min', title: 'AI-OCR注文書の読み取り要件｜200dpi等の法令基準', img: 'assets/blog-default.png', desc: '紙とFAXの注文書をAIで読み取る仕組みの外注要件を整理します。国税庁の一問一答にもとづく解像度200dpi相当以上などの法令の水準と、項目ごとの正答率の合格ラインの決め方、人の確認を残す工程を解説します。', supervised: true },
  { slug: 'renewal-deleted-pages-404-410', category: 'Web制作', date: '2026.10.12', read: '10 min', title: 'サイトリニューアルで削除するページ｜404と410の指示', img: 'assets/blog-default.png', desc: 'サイトリニューアルで無くすページは、内容を引き継ぐ新ページがあればリダイレクト、なければ404または410で削除します。制作会社へ渡す指示書の列と、公開後に確かめる順序まで解説します。', supervised: true },
  { slug: 'construction-cost-management-requirements', category: '技術', date: '2026.10.12', read: '9 min', title: '建設業の原価管理システム｜実行予算の外注要件7項目', img: 'assets/blog-default.png', desc: '建設業の原価管理システムを外注する前に決めることを、実行予算の粒度、実績の入力元、差異を見る頻度、法定要件、既存システムとの分担の順に整理します。建設業法と施行令の定めも要件に落とし込みます。', supervised: true },
  { slug: 'website-vulnerability-report-statistics', category: 'Web制作', date: '2026.10.12', read: '9 min', title: 'ホームページの脆弱性届出は累計13,599件｜IPA統計', img: 'assets/blog-default.png', desc: 'ホームページの脆弱性は、IPAの窓口に累計13,599件が届出されています。届出全体20,315件の約7割です。直近四半期の65件、修正完了の累計8,956件まで、公表値と出典を添えて整理します。', supervised: true },
  { slug: 'sme-no-it-staff-ratio-statistics', category: '技術', date: '2026.10.12', read: '9 min', title: '中小企業のシステム担当者不在は27.5%｜規模別の統計', img: 'assets/blog-default.png', desc: '社内にシステム担当者がいない中小企業は全体で27.5%、従業員10人から29人では48.2%です。kubellとノークリサーチ、東京商工会議所の調査から、規模別の不在率と専任・兼任の推移を出典つきで整理します。', supervised: true },
  { slug: 'jizokuka-subsidy-website-cost-limit', category: 'Web制作', date: '2026.10.12', read: '9 min', title: '小規模事業者持続化補助金 ウェブサイト関連費の上限は30万円', img: 'assets/blog-default.png', desc: '小規模事業者持続化補助金のウェブサイト関連費は、第20回公募の公募要領で補助金交付申請額の上限が30万円 (税込) と定められています。ホームページ制作費の対象と対象外、単独申請の禁止、見積もりの要件を整理します。', supervised: true },
  { slug: 'order-digitalization-rate-statistics', category: '技術', date: '2026.10.11', read: '10 min', title: '受発注の電子化率｜中小企業の公的データ', img: 'assets/blog-default.png', desc: '中小企業の受発注の電子化がどこまで進んでいるかを、中小企業庁と国税庁の公的資料の数字で整理します。IT利用の割合と導入率の違い、出典と年次の添え方、自社の取引先の対応状況を件数で数える手順まで示します。', supervised: true },
  { slug: 'fax-order-form-ai-ocr-outsourcing', category: 'AI活用', date: '2026.10.11', read: '9 min', title: 'FAX注文書のAI読み取り外注｜精度の確認手順', img: 'assets/blog-default.png', desc: '紙やFAXで届く注文書をAIで読み取る仕組みの外注について、自社の注文書30枚で精度を測る手順、項目単位での測り方、人が確認する工程の置き場所、要件書に書く項目を、国税庁と中小企業庁の資料をもとに整理します。', supervised: true },
  { slug: 'homepage-content-photo-preparation', category: 'Web制作', date: '2026.10.11', read: '9 min', title: 'ホームページ制作の原稿と写真｜分担の決め方', img: 'assets/blog-default.png', desc: 'ホームページ制作で原稿と写真をどこまで自社で用意するかを、見積もりを取る前に決める手順です。分担表の作り方、自社しか出せない情報の見分け方、費目への現れ方、補助金の制約まで順に整理します。', supervised: true },
  { slug: 'kaigo-ict-subsidy-standard-amount', category: '技術', date: '2026.10.10', read: '12 min', title: '介護ICT補助金の補助基準額｜職員数と都道府県の差', img: 'assets/blog-default.png', desc: '介護ソフトのICT補助金が職員数ごとにいくらまで出るか、都道府県で補助率がどう違うかを6県の実施要綱から整理しました。常勤換算での職員数の数え方、定着促進費用の上積み、対象外経費も解説します。', supervised: true },
  { slug: 'homepage-renewal-full-or-partial', category: 'Web制作', date: '2026.10.10', read: '11 min', title: 'ホームページリニューアルは全面か部分改修か｜判断基準', img: 'assets/blog-default.png', desc: 'ホームページリニューアルを全面にするか部分改修にとどめるかを、URLを変えるかどうかで切り分ける方法を解説します。Google公式の記述をもとに、判断の5手順と確認事項までまとめます。', supervised: true },
  { slug: 'cms-editor-customization-requirements', category: 'Web制作', date: '2026.10.09', read: '9 min', title: 'CMSの編集画面をカスタマイズする外注の要件', img: 'assets/blog-default.png', desc: 'CMSの編集画面をカスタマイズして外注するときの要件の決め方を解説します。変えやすい部分と手間が大きい部分、専用のブロックで作れること、要件の表の書き方、費用が増えやすい要素を整理します。', supervised: true },
  { slug: 'change-domain-on-renewal-decision', category: 'Web制作', date: '2026.10.09', read: '10 min', title: 'ホームページリニューアルでドメインを変えるか', img: 'assets/blog-default.png', desc: 'ホームページリニューアルでドメインを変えるべきかを、5つの質問で判断できる形に整理します。変えた場合の検索での変動と反映の期間、必要な作業、変えない場合に残る制約をGoogle公式の記載に沿って解説します。', supervised: true },
  { slug: 'article-author-supervisor-attribution', category: 'Web制作', date: '2026.10.09', read: '8 min', title: '記事制作の外注、著者と監修の表記の決め方', img: 'assets/blog-default.png', desc: '記事制作を外注するとき、著者名を自社名と担当者名と外注先の書き手のどれにするかの決め方を解説します。監修と名乗れる人の線引き、表記の型、公開前の確認と委託契約に入れる項目まで示します。', supervised: true },
  { slug: 'access-control-audit-log-requirements', category: '技術', date: '2026.10.09', read: '9 min', title: '業務システム外注のアクセス権限と操作ログの要件', img: 'assets/blog-default.png', desc: '顧客データを扱う業務システムを外注するとき、アクセス権限と操作ログをどこまで要件に書くかを解説します。役割と操作の対応表の作り方、記録する4項目、保存期間の決め方を公的資料に沿って整理します。', supervised: true },
  { slug: 'old-server-cancellation-after-renewal', category: 'Web制作', date: '2026.10.09', read: '10 min', title: 'ホームページリニューアル後に旧サーバを解約する時期', img: 'assets/blog-default.png', desc: 'ホームページリニューアル後に旧サーバをいつ解約してよいかを、転送の保持期間と保存期間の根拠から整理します。解約前に取り出すデータ5つと、止める順序、確認のチェックリストも示します。', supervised: true },
  { slug: 'generative-ai-concerns-policy-statistics', category: 'AI活用', date: '2026.10.08', read: '8 min', title: '生成AI導入の懸念と方針策定率の統計', img: 'assets/blog-default.png', desc: '総務省の令和7年版情報通信白書をもとに、生成AI導入の懸念事項の内訳と活用方針の策定率を整理します。情報漏えいの懸念は27.6パーセント、方針を定めた中小企業は約34パーセントで、何から手を付けるかも解説します。', supervised: true },
  { slug: 'ai-camera-video-data-location-check', category: '技術', date: '2026.10.08', read: '9 min', title: 'AIカメラの映像データ保存先、確認の手順', img: 'assets/blog-default.png', desc: 'AIカメラの映像や特徴量データがどこに保存され誰が触れるのかを確かめる手順を解説します。公開文書の見る場所、国外保存で増える確認、契約の文言だけでは足りない理由、外注先に伝える要件の5項目をまとめました。', supervised: true },
  { slug: 'sme-common-edi-implementation-guide', category: '技術', date: '2026.10.08', read: '8 min', title: '中小企業共通EDIの導入、取引先との進め方', img: 'assets/blog-default.png', desc: '中小企業共通EDIで電話とFAXの受発注を置き換える手順を解説します。取引先の件数の数え方、標準の中身と項目数、既存の基幹システムを残せる条件、電子化後の保存の義務、使える支援制度までを順にまとめました。', supervised: true },
  { slug: 'business-system-availability-requirements', category: '技術', date: '2026.10.08', read: '9 min', title: '業務システム外注、稼働率と復旧要件の決め方', img: 'assets/blog-default.png', desc: '業務システムを外注するときの稼働率、RTO、RPO、運用時間の決め方を手順で解説します。IPAの非機能要求グレードの使い方と、自治体の非機能要件に書かれた記載例をもとに、発注書へ数値で落とす流れと確認すべき5項目をまとめました。', supervised: true },
  { slug: 'haccp-record-system-requirements', category: '技術', date: '2026.10.08', read: '8 min', title: '食品製造のHACCP記録システム、外注の要件', img: 'assets/blog-default.png', desc: '食品製造の衛生管理記録をシステムにするとき、何を残し、どの期間保存し、外注先に何を要件として伝えるかを手順で解説します。入力者と修正履歴の確認、見積もりの内訳、ロット追跡との切り分けまでまとめました。', supervised: true },
  { slug: 'generative-ai-internal-usage-policy', category: 'AI活用', date: '2026.10.07', read: '7 min', title: '中小企業の生成AI利用ルール｜1日で作る7項目', img: 'assets/blog-default.png', desc: '生成AIの社内ルールは、使ってよいツールより先に入力してよい情報の線引きから決めます。情報を3区分に分ける手順、A4で1枚に収める7項目の雛形、決めた後の運用と見直しの頻度を、中小企業向けに整理しました。', supervised: true },
  { slug: 'construction-contract-electronic-requirements', category: '技術', date: '2026.10.07', read: '8 min', title: '建設工事の請負契約を電子契約にする要件と手順', img: 'assets/blog-default.png', desc: '工事の請負契約書は建設業法第19条第3項により電子契約で締結できます。相手方の承諾の取り方、見読性・原本性・本人性という3つの技術的基準、電子契約サービスの型の選び方を、中小の建設会社向けに手順で整理しました。', supervised: true },
  { slug: 'ai-chatbot-liability-contract-clauses', category: 'AI活用', date: '2026.10.07', read: '8 min', title: 'AIチャットボット誤回答の責任を契約書に書く5条項', img: 'assets/blog-default.png', desc: 'AIチャットボットの誤回答の責任は、契約書の書き方で決まります。誤回答の定義、検知と報告、是正の期限、損害の範囲、追加学習の扱いという5条項の決め方を、国のガイドラインを根拠に発注者の立場から整理しました。', supervised: true },
  { slug: 'source-code-assignment-fee-negotiation', category: '技術', date: '2026.10.06', read: '9 min', title: 'ソースコード譲渡の追加費用｜見積もりの交渉手順', img: 'assets/blog-default.png', desc: 'ソースコードの譲渡費用は何に対する対価なのかを解説します。見積書を初期費用・月額・オプション・従量課金に分けて読む方法と、発注前に確認する契約の5項目を示します (2026年10月時点)。', supervised: true },
  { slug: 'source-code-transfer-cost-contract', category: '技術', date: '2026.10.05', read: '11 min', title: 'ソースコード譲渡の費用と契約｜改変できる条件', img: 'assets/blog-default.png', desc: 'ソースコードの譲渡費用は、見積書のどの行に現れるのかを解説します。著作権法第27条と第28条の特掲がなければ改変の権利は残る点、譲渡と利用許諾で費用と自由度がどう変わるか、金額を左右する4つの要因を条文の出典つきで整理します。', supervised: true },
  { slug: 'chatbot-inquiries-not-decreasing', category: 'AI活用', date: '2026.10.04', read: '8 min', title: 'AIチャットボットで問い合わせが減らない原因', img: 'assets/blog-default.png', desc: 'AIチャットボットを導入しても問い合わせが減らない原因を、設置場所、回答範囲、運用の3つに切り分けて解説します。回答ログの見方、件数の多い質問から直す手順、導入前と同じ条件で効果を測る方法まで整理します。', supervised: true },
  { slug: 'ai-search-outsourcing-checklist', category: 'AI活用', date: '2026.10.04', read: '9 min', title: 'AI検索対策の外注｜制作会社への確認項目5つ', img: 'assets/blog-default.png', desc: 'AI検索対策を制作会社や記事制作の外注先に依頼するとき、発注側が確認する5項目を整理します。Google公式が求める条件、引用を制御する4種類の指定、生成AI記事のファクトチェックの担当、第三者コンテンツの取り決めまで解説します。', supervised: true },
  { slug: 'subsidy-spec-change-after-approval', category: 'Web制作', date: '2026.10.03', read: '11 min', title: '補助金の交付決定後に仕様を変える｜確認手順', img: 'assets/blog-default.png', desc: '補助金の交付決定を受けた後にサイトの仕様を変えたい場合の確認手順をまとめました。公募要領が定める事業実施の順序、補助対象外となる経費、実施期間、ITツールを減らす場合の辞退の扱いを整理しています。', supervised: true },
  { slug: 'website-backup-recovery-requirements', category: 'Web制作', date: '2026.10.03', read: '9 min', title: 'リニューアルのバックアップ要件｜発注時の5項目', img: 'assets/blog-default.png', desc: 'リニューアルの発注時に決めるバックアップの要件を5項目に整理しました。復旧地点と復旧時間の決め方、見積書への書き方、引き渡し前の復旧試験の手順を、警察庁の復旧期間の統計とIPAの枠組みに沿って解説します。', supervised: true },
  { slug: 'copyright-assignment-website-renewal', category: 'Web制作', date: '2026.10.03', read: '10 min', title: 'ホームページ著作権の譲渡｜改変できる契約の確認手順', img: 'assets/blog-default.png', desc: 'ホームページの著作権を譲渡する契約で、第27条と第28条の特掲が無いと改変の権利が留保されたと推定されます。契約書のどこを見るか、不足していた場合に覚書で補う手順を、著作権法の条文原文に沿って整理しました。', supervised: true },
  { slug: 'outsourcing-data-breach-reporting', category: '技術', date: '2026.10.03', read: '10 min', title: '外注先で個人データが漏れたら｜報告の役割分担', img: 'assets/blog-default.png', desc: '外注先の環境で個人データが漏れた場合、個人情報保護委員会への報告と本人への通知を行うのは委託元です。根拠となる条文、速報と確報の期限、契約に書く5項目、最初の24時間の手順を整理しました。', supervised: true },
  { slug: 'kaigo-ict-subsidy-record-system', category: '技術', date: '2026.10.01', read: '8 min', title: '介護記録システムの補助金｜対象経費と申請の流れ', img: 'assets/blog-default.png', desc: '紙とExcelの介護記録をシステムに移すときに使える補助制度を整理します。介護テクノロジー導入支援事業 (旧ICT導入支援事業) の対象経費、補助率4分の3の要件、補助上限、申請の流れと締切の確認先までまとめました。', supervised: true },
  { slug: 'clinic-reservation-web-questionnaire-requirements', category: '技術', date: '2026.10.01', read: '8 min', title: '診療所の予約とWeb問診｜外注前に決める要件', img: 'assets/blog-default.png', desc: '電話予約と紙の問診票をWebに移すときに外注前に決める要件をまとめます。予約の枠の作り方、問診項目の絞り方、電子カルテへ渡す3つの方法、個人情報保護法の条文を要件に落とす手順、再委託と保守の確認項目まで整理します。', supervised: true },
  { slug: 'digital-ai-subsidy-business-system', category: '技術', date: '2026.10.01', read: '8 min', title: 'デジタル化・AI導入補助金で業務システムは対象？', img: 'assets/blog-default.png', desc: 'デジタル化・AI導入補助金 (旧IT導入補助金) で業務システムの開発費が対象になるかを、中小企業庁と公式サイトの記載から整理します。対象経費の区分、補助率と補助額、申請の順番、交付決定前の契約が対象外になる理由までまとめました。', supervised: true },
  { slug: 'ai-chatbot-wrong-answer-responsibility', category: 'AI活用', date: '2026.10.01', read: '7 min', title: 'AIチャットボットの誤回答｜責任分担と運用体制', img: 'assets/blog-default.png', desc: 'AIチャットボットが誤った回答をしたときの責任は、契約での合意で決まります。公的ガイドラインが決めていることと決めていないこと、契約に落とす4項目、誤回答を見つける運用体制と対応手順を実装者の視点で整理します。', supervised: true },
  { slug: 'website-domain-server-contract-ownership', category: 'Web制作', date: '2026.09.30', read: '10 min', title: 'ホームページ制作 契約名義とサーバ権限の決め方', img: 'assets/blog-default.png', desc: 'ホームページ制作の発注前に決めるドメインとサーバの契約名義、管理画面の権限、解約と移管の手順を解説します。解析ツールとサーチコンソールの所有者の決め方、RFPと契約書への書き方の例も掲載しています。', supervised: true },
  { slug: 'logistics-efficiency-act-shipper-recording-requirements', category: '技術', date: '2026.09.30', read: '10 min', title: '物流効率化法 荷主の記録と報告の要件', img: 'assets/blog-default.png', desc: '物流効率化法で荷主に求められる荷待ち時間等の把握と報告に向けて、記録の仕組みを外注するときの要件を解説します。特定事業者の判断基準、記録する4つの時刻、集計と修正履歴、非機能要件の決め方までまとめました。', supervised: true },
  { slug: 'ai-development-outsourcing-accuracy-criteria', category: 'AI活用', date: '2026.09.30', read: '9 min', title: 'AI開発の外注 精度の合格ラインの決め方', img: 'assets/blog-default.png', desc: 'AI開発を外注するとき、精度の合格ラインを発注側としてどう決めるかを解説します。業務の許容範囲から逆算する手順、見逃しと誤検知を分けて置く理由、PoCの結果で確定させる進め方、検収で確認する成果物までまとめました。', supervised: true },
  { slug: 'construction-estimate-contract-invoice-requirements', category: '技術', date: '2026.09.30', read: '10 min', title: '建設業の見積と請求をつなぐ外注要件', img: 'assets/blog-default.png', desc: '建設業で見積から契約、請求へ同じ数値を打ち直す作業をなくす方法を解説します。見積明細の粒度の決め方、変更契約と出来高の持たせ方、電子化したときの保存要件、外注前に自社で準備する5つのことをまとめました。', supervised: true },
  { slug: 'multilingual-website-cost-requirements', category: 'Web制作', date: '2026.09.29', read: '9 min', title: 'ホームページの多言語対応、費用の内訳と要件', img: 'assets/blog-default.png', desc: 'ホームページの多言語対応では、翻訳と実装のどちらが制作費に含まれるかで見積もりが変わります。費用を初期費用、月額、オプション、従量課金の4区分に分け、見積もり前に決める要件7項目を解説します。', supervised: true },
  { slug: 'search-console-generative-ai-report', category: 'AI活用', date: '2026.09.29', read: '9 min', title: 'Search Consoleの生成AIレポートの見方と限界', img: 'assets/blog-default.png', desc: 'Search Consoleの生成AIパフォーマンスレポートは、AIによる概要とAIモードでの表示回数を確認できます。見られる5項目と、クエリやクリックが見られない理由、数字を施策の判断に使う手順を解説します。', supervised: true },
  { slug: 'ai-development-poc-contract-phases', category: 'AI活用', date: '2026.09.29', read: '10 min', title: 'AI開発の外注、PoCと本開発を分ける契約の決め方', img: 'assets/blog-default.png', desc: 'AI開発の外注では、PoCと本開発を分けて契約するのが原則です。経済産業省が示す4段階をもとに、段階ごとの契約の型、成果物、費用の決め方と、本開発へ進む判断の基準を解説します。', supervised: true },
  { slug: 'order-data-electronic-storage-requirements', category: '技術', date: '2026.09.29', read: '9 min', title: '受発注の電子化、電子帳簿保存法の保存要件', img: 'assets/blog-default.png', desc: '受発注をメールやWebに切り替えると、注文書や注文請書に電子保存の義務がかかります。国税庁が示す3つのルールと改ざん防止の4つの措置、検索要件が不要になる売上高の条件を中小企業向けに整理しました。', supervised: true },
  { slug: 'wholesale-inventory-stocktaking-requirements', category: 'Web制作', date: '2026.09.28', read: '8 min', title: '卸売業の在庫と棚卸｜外注前に決める要件', img: 'assets/blog-default.png', desc: '卸売業で在庫と棚卸の記録をシステムに移すとき、外注前に決める要件を整理します。在庫を数える単位と増減の時点、記録に持たせる8項目、棚卸差異の扱い、既存の仕組みとの情報源の切り分け方を解説します。', supervised: true },
  { slug: 'website-renewal-accessibility-requirements', category: 'Web制作', date: '2026.09.28', read: '8 min', title: 'リニューアルのアクセシビリティ要件5項目の決め方', img: 'assets/blog-default.png', desc: 'ホームページリニューアルでアクセシビリティをどこまで要件に入れるかを整理します。仕様書に書ける5項目と書き方、受け入れ時の確認方法、新規作成分と既存改修分を分けた費用の見積もり方を中小企業の発注担当者向けに解説します。', supervised: true },
  { slug: 'trucking-roll-call-record-digitization-requirements', category: '技術', date: '2026.09.28', read: '8 min', title: '運送業の点呼記録簿を電子化｜外注前の要件', img: 'assets/blog-default.png', desc: '運送業で点呼記録簿を電子化するとき、外注前に決める要件を整理します。法定の記載事項と1年の保存期間、改善基準告示の上限に沿った1日と1か月と1年の集計、監査時の検索条件、用意する資料の3点を解説します。', supervised: true },
  { slug: 'system-development-subcontracting-check-requirements', category: '技術', date: '2026.09.28', read: '8 min', title: 'システム開発の再委託｜契約で確認する4項目', img: 'assets/blog-default.png', desc: 'システム開発を外注した先が開発の一部を別会社に再委託する場合、発注側が確認すべき点を整理します。体制図と見積書からの確認方法、契約に書く4項目、2026年1月施行の取適法で変わった適用基準と支払条件を解説します。', supervised: true },
  { slug: 'manufacturing-lot-inspection-record-requirements', category: '技術', date: '2026.09.28', read: '9 min', title: '製造業のロット検品記録｜外注前に決める6項目', img: 'assets/blog-default.png', desc: '製造業でロット番号から検品履歴と使用材料をたどる仕組みを外注する前に決める要件を整理します。記録に持たせる6項目、法令で定まる保存期間、現場が入力し続けられる画面の作り方、制作会社に渡す資料の3点を具体的に解説します。', supervised: true },
  { slug: 'excel-legacy-migration-outsourcing', category: '技術', date: '2026.09.27', read: '12 min', title: '属人化したExcelを業務システムへ引き継ぐ手順', img: 'assets/blog-default.png', desc: 'Excelの属人化は、マクロの解読より先に入力と出力の記録から着手します。記録する4種類、解読を発注するときの範囲の指定、見積もりが膨らまないための対象外の決め方を、所要時間つきで解説します。', supervised: true },
  { slug: 'site-renewal-ranking-drop-diagnosis', category: 'Web制作', date: '2026.09.27', read: '12 min', title: 'リニューアル後に順位が下がった原因の切り分け手順', img: 'assets/blog-default.png', desc: 'リニューアル後の順位低下は、公開日と低下開始日、Googleが公表する更新の開始日を並べると原因が絞れます。URL検査ツールとインデックスの確認手順、待つべき症状と直すべき症状の線引きを示します。', supervised: true },
  { slug: 'website-launch-switchover-rollback', category: 'Web制作', date: '2026.09.27', read: '12 min', title: 'リニューアル公開当日の切り替え手順と切り戻し', img: 'assets/blog-default.png', desc: '公開の切り替えは、公開前の確認、クロール拒否の解除、DNSの切り替え、公開後の確認の4段で進めます。DNS方式ではTTLの時間だけ新旧が混在するため、戻すまでの時間も方式で変わります。', supervised: true },
  { slug: 'website-vulnerability-contract-maintenance-scope', category: 'Web制作', date: '2026.09.26', read: '9 min', title: 'ホームページ公開後の脆弱性｜契約と保守の責任範囲', img: 'assets/blog-default.png', desc: '脆弱性を指摘されたら、影響範囲の記録とログの保全を先に行い、契約書の検収日と期間制限を確認します。契約不適合責任と保守契約の境目、費用負担が変わる原因の区分、対応の3段階を具体的に示します。', supervised: true },
  { slug: 'care-life-data-submission-requirements', category: '技術', date: '2026.09.26', read: '11 min', title: '介護のLIFEデータ提出｜CSV連携仕様と外注要件', img: 'assets/blog-default.png', desc: 'LIFEへのデータ提出に対応する記録システムを外注するとき、要件に書くのは対応する様式の範囲、CSV仕様の版、取込エラーを直せる画面の3点です。厚生労働省の仕様書が定める形式と、つまずきやすい箇所を具体的に示します。', supervised: true },
  { slug: 'construction-invoice-job-cost-requirements', category: '技術', date: '2026.09.26', read: '11 min', title: '建設業の請求書受領を電子化｜外注前に決める要件', img: 'assets/blog-default.png', desc: '請求書の受領を電子化するとき、建設業が外注前に決めることは工事番号の体系、原価科目への割り当て、会計ソフトへ渡すデータ形式の3点です。電子帳簿保存法の保存要件と、実装でつまずきやすい箇所も具体的に示します。', supervised: true },
  { slug: 'system-outsourcing-personal-data-supervision', category: '技術', date: '2026.09.26', read: '9 min', title: 'システム外注の個人情報｜委託先監督と契約の書き方', img: 'assets/blog-default.png', desc: '委託先の監督は契約書に条項を入れるだけでは足りません。取扱いの範囲、再委託、保管場所、事故時の報告、終了時の削除の5項目を契約に書き、確認の頻度と方法を決めて記録に残すまでの手順を具体的に示します。', supervised: true },
  { slug: 'truck-dock-booking-system-requirements', category: '技術', date: '2026.09.25', read: '10 min', title: 'トラック予約受付システム｜外注前に決める要件', img: 'assets/blog-default.png', desc: 'トラック予約受付システムを外注する前に決める要件をまとめました。予約の単位と枠の決め方、物流効率化法が求める記録、運送会社側の業務記録との関係、提案の比較観点を公的資料の出典つきで解説します。', supervised: true },
  { slug: 'homepage-renewal-internal-approval-roi', category: 'Web制作', date: '2026.09.25', read: '8 min', title: 'ホームページリニューアルの稟議｜使える数字', img: 'assets/blog-default.png', desc: 'ホームページリニューアルの社内稟議で使える数字をまとめました。総務省の開設率、Core Web Vitalsの公式基準、補助金の補助率をもとに、費用対効果の説明と決裁者の質問への備え方を解説します。', supervised: true },
  { slug: 'home-care-record-app-outsourcing-requirements', category: '技術', date: '2026.09.25', read: '9 min', title: '訪問介護の記録アプリ外注｜決める要件7項目', img: 'assets/blog-default.png', desc: '訪問介護の記録アプリを外注する前に決める要件を7項目で整理します。既存の介護ソフトとの接続範囲、LIFEへのCSV連携、端末と委託先の安全管理、自治体のICT導入支援事業の条件まで、公的資料を根拠に解説します。', supervised: true },
  { slug: 'website-copyright-material-usage', category: 'Web制作', date: '2026.09.24', read: '9 min', title: 'ホームページ制作の著作権｜写真素材の利用範囲と契約', img: 'assets/blog-default.png', desc: 'ホームページ制作で納品されたデザインや写真を、他の用途に使ってよいかを解説します。著作権法第61条第2項の特掲要件、契約書で確認する3つの条項、素材の出どころによる違いまで整理します。', supervised: true },
  { slug: 'ai-search-traffic-measurement', category: 'AI活用', date: '2026.09.24', read: '10 min', title: 'AI検索の流入を計測する方法｜GA4と参照元の確認', img: 'assets/blog-default.png', desc: 'AI検索からの流入を、Search ConsoleとGoogleアナリティクス4で確認する手順を解説します。生成AIパフォーマンスレポートの5項目、chatgpt.comなどの参照元表記、データ保持期間の設定までまとめます。', supervised: true },
  { slug: 'business-system-maintenance-outsourcing', category: '技術', date: '2026.09.24', read: '10 min', title: '業務システム外注｜担当者がいない場合の運用保守', img: 'assets/blog-default.png', desc: '業務システムを外注したあと、運用と保守を誰が担うかを整理します。システム担当者がいない中小企業は3割弱です。委託と社内の線引き、準委任と請負の使い分け、保守費用の見積もりで確認する5点まで解説します。', supervised: true },
  { slug: 'truck-dispatch-daily-report-system', category: '技術', date: '2026.09.24', read: '12 min', title: '運送業の配車・運行日報システム｜外注前に決める要件', img: 'assets/blog-default.png', desc: '運送業の配車・運行日報システムを外注する前に決める要件を整理します。荷待時間の業務記録は2025年4月1日から全車両が対象です。運行記録計と点呼記録の保存期間、拘束時間の集計、機器連携の確認点まで解説します。', supervised: true },
  { slug: 'construction-site-document-sharing', category: '技術', date: '2026.09.24', read: '9 min', title: '建設現場の写真・書類共有｜外注前に決める要件', img: 'assets/blog-default.png', desc: '建設現場の写真や書類を外出先から探せるようにするための要件を解説します。施工管理アプリ導入後もExcel運用が62.5%残る実態を踏まえ、探し方からの逆算、既存ツールとの役割分担、要件の書き方までまとめます。', supervised: true },
  { slug: 'tokyo-homepage-production-companies', category: 'Web制作', date: '2026.09.24', read: '7 min', title: '東京都のホームページ制作会社一覧｜掲載基準と選び方', img: 'assets/blog-default.png', desc: '東京都でホームページ制作を依頼できる会社を、公式サイトで確認できた事実だけで一覧にしました。掲載基準、対応エリアと得意分野の見方、見積もりの比べ方までまとめています。', supervised: true },
  { slug: 'website-security-requirements-rfq', category: 'Web制作', date: '2026.09.24', read: '11 min', title: 'ホームページ制作の発注でセキュリティ要件を書面化する手順', img: 'assets/blog-default.png', desc: 'ホームページ制作を発注するとき、セキュリティ要件を見積書と仕様書のどこにどう書かせるかを整理します。IPAの公的基準を指定する方法、相見積もりの比較軸、保守契約での責任範囲の決め方まで、発注前に確認する項目を解説します。', supervised: true },
  { slug: 'construction-management-excel-duplication', category: '技術', date: '2026.09.24', read: '9 min', title: '施工管理システム導入後もExcelが残る原因と要件の直し方', img: 'assets/blog-default.png', desc: '施工管理システムの導入後もExcel台帳が残る原因を、調査結果から整理します。情報の正の決め方、要件として書き直す3点、改修と乗り換えの判断の目安までを手順と表で解説します。', supervised: true },
  { slug: 'manufacturing-paperless-field-forms', category: '技術', date: '2026.09.24', read: '8 min', title: '製造業の現場帳票ペーパーレスが進まない原因と外注手順', img: 'assets/blog-default.png', desc: '製造業の現場帳票のペーパーレスが進まない原因を、着手率と完了率の調査から整理します。どの帳票から着手するかの基準、外注前に自社で決める3点、見積もりで確認する項目を手順で解説します。', supervised: true },
  { slug: 'website-renewal-baseline-metrics', category: 'Web制作', date: '2026.09.24', read: '8 min', title: 'ホームページリニューアル前に記録する指標と保持期間', img: 'assets/blog-default.png', desc: 'ホームページのリニューアル前に記録しておく指標を、検索の実績、アクセス、表示速度、ページ一覧の4つに整理します。Search Consoleは最長16か月という保持期間の上限と、記録の手順も解説します。', supervised: true },
  { slug: 'non-functional-requirements-performance-guide', category: '技術', date: '2026.09.24', read: '8 min', title: 'システム開発の非機能要件、性能の決め方と発注手順', img: 'assets/blog-default.png', desc: 'システム開発の非機能要件をどう決めるかを、IPA非機能要求グレードの6大項目に沿って整理します。応答速度や同時利用者数の書き方、測定条件の揃え方、決めた水準を検収条件として契約書に落とすまでの手順を解説します。', supervised: true },
  { slug: 'back-button-hijacking-spam-policy-guide', category: 'AI活用', date: '2026.09.24', read: '5 min', title: 'バックボタンハイジャック対策｜Google新ポリシー', img: 'assets/blog-default.png', desc: 'Googleが新設したバックボタンハイジャックのスパムポリシーについて、該当する実装の確認手順と修正方法を解説します。', supervised: true },
  { slug: 'website-renewal-maintenance-structure-guide', category: 'Web制作', date: '2026.09.24', read: '5 min', title: 'リニューアル後の運用体制と保守契約の決め方', img: 'assets/blog-default.png', desc: 'サイトリニューアル後、誰が更新作業や保守を担当するかを決める手順と、保守契約の範囲の決め方を解説します。体制未整備のリスクも紹介します。', supervised: true },
  { slug: 'site-migration-without-email-downtime', category: 'Web制作', date: '2026.09.24', read: '8 min', title: 'サイト移転でメールを止めない｜リニューアルの手続き', img: 'assets/blog-default.png', desc: 'ホームページのリニューアルでサーバを移すとき、社内のメールを止めないための手順をまとめました。契約先の洗い出し、切替の順序、ドメインの指定事業者変更、制作会社との分担、旧サーバの解約時期まで解説します。', supervised: true },
  { slug: 'outsource-vs-inhouse-vs-package-comparison', category: '技術', date: '2026.09.24', read: '6 min', title: '業務システムの外注・内製・パッケージ比較｜中小企業の選び方', img: 'assets/blog-default.png', desc: '業務システムを外注・内製・パッケージのどれで進めるべきか、費用・運用負荷・向く企業規模の4軸で比較します。企業タイプ別のおすすめも紹介します。', supervised: true },
  { slug: 'system-development-source-code-copyright', category: '技術', date: '2026.09.24', read: '8 min', title: 'システム開発の外注｜ソースコード著作権の決め方', img: 'assets/blog-default.png', desc: '外注したシステムのソースコードの著作権について、契約で何を決めるかを整理しました。著作権法第27条と第28条の特掲、既存部品やオープンソースの扱い、IPAのモデル取引・契約書の使い方、納品物の範囲まで解説します。', supervised: true },
  { slug: 'core-system-data-integration-outsourcing', category: '技術', date: '2026.09.23', read: '8 min', title: '基幹システムのデータ連携、外注前に決める発注手順', img: 'assets/blog-default.png', desc: '基幹システムのデータ連携を外注する前に決めることを解説します。読み取りと書き込みの可否など相手の仕様の確認方法、API連携やファイル連携など4つの方式の選び方、件数の見積もり、責任範囲の決め方までをまとめました。', supervised: true },
  { slug: 'llmo-tool-japanese-support', category: 'AI活用', date: '2026.09.23', read: '9 min', title: 'LLMOツールの日本語対応｜中小企業の選び方', img: 'assets/blog-default.png', desc: 'LLMOツールの日本語対応を確かめる3つの観点と、自社で測る場合との比較をまとめました。Googleの公式説明をもとに、llms.txtや構造化データの扱い、契約前に確認する項目まで、中小企業の判断に必要な材料を整理します。', supervised: true },
  { slug: 'review-structured-data-fake-review-policy', category: 'Web制作', date: '2026.09.23', read: '5 min', title: 'レビュー構造化データの偽レビュー対応方法', img: 'assets/blog-default.png', desc: 'Googleのレビュー構造化データガイドライン改定で禁止された偽レビュー・インセンティブ非開示レビューへの具体的な対応方法を手順で解説します。', supervised: true },
  { slug: 'website-renewal-content-audit', category: 'Web制作', date: '2026.09.23', read: '8 min', title: 'サイトリニューアルのページ棚卸し、残す基準の作り方', img: 'assets/blog-default.png', desc: 'サイトリニューアル前の既存ページの棚卸しについて、残す、統合する、削除するをどの数字で判断するかを解説します。一覧に入れる項目、表示回数やクリック数の読み方、削除したページのURLの行き先の決め方までをまとめました。', supervised: true },
  { slug: 'construction-daily-report-outsourcing-requirements', category: '技術', date: '2026.09.23', read: '9 min', title: '建設業の作業日報をデジタル化｜外注前に決める要件', img: 'assets/blog-default.png', desc: '建設業の作業日報をデジタル化する前に、自社で決めておく要件を整理します。入力項目と集計の単位、給与計算や会計への渡し方、現場で使われるためのオフライン入力の条件まで、外注の見積もりがそろう形で解説します。', supervised: true },
  { slug: 'ai-chatbot-acceptance-criteria', category: 'AI活用', date: '2026.09.22', read: '8 min', title: 'AIチャットボット外注の検収、受け入れ基準の決め方', img: 'assets/blog-default.png', desc: 'AIチャットボットを外注する際の検収条件の決め方を解説します。確率的に動作する回答精度をどう合格基準にするか、質問を業務影響で分けた水準の決め方、精度以外の確認軸、不合格時の再評価と改修の範囲までをまとめました。', supervised: true },
  { slug: 'japan-ai-usage-rate-low', category: 'AI活用', date: '2026.09.22', read: '5 min', title: '日本の生成AI個人利用率が低い理由｜国際比較データ', img: 'assets/blog-default.png', desc: '日本の生成AI個人利用率は26.7%で、米国68.8%・中国81.2%と比べて低水準です。低い理由と企業の活用実態、中小企業が取るべき一歩を解説します。', supervised: true },
  { slug: 'system-development-acceptance-criteria-contract', category: '技術', date: '2026.09.22', read: '5 min', title: 'システム開発 検収条件の決め方｜契約書の書き方', img: 'assets/blog-default.png', desc: 'システム開発の契約書に検収条件をどう書けばよいか解説します。検収基準・方法・期間・不合格時対応の4項目と、契約不適合責任の通知期限の定め方をIPAのモデル契約書に基づいて紹介します。', supervised: true },
  { slug: 'proposal-quote-contradiction-check', category: '技術', date: '2026.09.22', read: '5 min', title: '提案書・見積もりの矛盾チェック方法｜システム開発', img: 'assets/blog-default.png', desc: '複数社のシステム開発提案書・見積もりをどう比較すれば矛盾に気づけるか解説します。RFPでの前提統一、AIを使ったチェック方法、請負と準委任の算出根拠の違いまで整理しました。', supervised: true },
  { slug: 'pos-integration-single-source-of-truth', category: '技術', date: '2026.09.22', read: '5 min', title: 'POS連携システム設計で情報源を一元化する方法', img: 'assets/blog-default.png', desc: 'POSレジと連携するシステムを設計する際、どちらの情報を正とすべきかを実装経験をもとに解説します。設計手順とつまずきやすい点もあわせて紹介します。', supervised: true },
  { slug: 'disability-welfare-financial-report', category: '技術', date: '2026.09.22', read: '8 min', title: '障害福祉の経営情報報告｜期限と未報告減算の要点', img: 'assets/blog-default.png', desc: '経営情報の報告は毎会計年度終了後3か月以内が原則で、最初の報告には経過措置の期限があります。障害福祉の事業所が揃える資料、報告項目、情報公表未報告減算の考え方を手順で解説します。', supervised: true },
  { slug: 'website-renewal-site-reputation-policy', category: 'Web制作', date: '2026.09.21', read: '5 min', title: 'ホームページリニューアルとGoogleサイト評判ポリシー対応', img: 'assets/blog-default.png', desc: 'ホームページリニューアル時に関わるGoogleのサイト評判の不正使用ポリシーについて、2026年8月の改定内容と確認すべき手順を実装者視点で解説します。', supervised: true },
  { slug: 'kaigo-productivity-committee-records', category: '技術', date: '2026.09.21', read: '9 min', title: '介護の生産性向上委員会、記録と共有の仕組み化手順', img: 'assets/blog-default.png', desc: '介護の生産性向上委員会は2027年度から義務になります。3か月に1回以上の開催をどう記録し、現場へどう共有するかを、議事録の項目設計から外注範囲の切り分けまで手順で解説します。', supervised: true },
  { slug: 'website-project-delay-causes', category: 'Web制作', date: '2026.09.21', read: '8 min', title: 'ホームページ制作の納期は、なぜ延びるのか', img: 'assets/blog-default.png', desc: 'ホームページ制作の納期が延びる原因は、原稿の確定、写真の手配、社内の確認という発注者側の3か所に集まります。着手前に何をどこまで揃えればよいかを、所要時間つきの手順で解説します。', supervised: true },
  { slug: 'website-renewal-agency-handover', category: 'Web制作', date: '2026.09.21', read: '9 min', title: '制作会社を変えるリニューアル、引き継ぐもの一覧', img: 'assets/blog-default.png', desc: 'リニューアルで制作会社を変えるときに前の会社から受け取るものを6つに整理しました。ドメイン名の移管、Search Consoleの権限、原稿と画像の原本、制作物の権利まで、着手の順番つきで解説します。', supervised: true },
  { slug: 'fax-order-entry-digitization', category: '技術', date: '2026.09.21', read: '8 min', title: '受発注の電話・FAX脱却｜外注前に決める手順', img: 'assets/blog-default.png', desc: '電話とFAXで届く注文の打ち直しをなくす進め方をまとめました。取引先の運用を変えるかどうかの方針、発注前に決める6項目、電子帳簿保存法の要件、外注先への3つの確認を解説します。', supervised: true },
  { slug: 'customer-reviews-stealth-marketing-rules', category: 'Web制作', date: '2026.09.21', read: '8 min', title: '自社サイトの口コミ掲載とステマ規制の注意点', img: 'assets/blog-default.png', desc: '自社サイトにお客様の声を載せる際の注意点を整理しました。ステマ規制が対象とするもの、謝礼や依頼を伴う声の表示のしかた、文章を編集する線引き、レビューの構造化データの扱いまでを解説します。', supervised: true },
  { slug: 'website-renewal-acceptance-checklist', category: 'Web制作', date: '2026.09.21', read: '8 min', title: 'ホームページリニューアルの検収項目と通知期限', img: 'assets/blog-default.png', desc: 'ホームページリニューアルの検収について、表示・動作・内容・計測の4区分の確認項目、契約の範囲と追加費用の線引き、検収後に不具合を伝える期限の確認方法を、作業の順番に沿って解説します。', supervised: true },
  { slug: 'supply-chain-security-assessment-scheme', category: 'Web制作', date: '2026.09.21', read: '9 min', title: '取引先が求めるセキュリティ評価制度の段階と手続き', img: 'assets/blog-default.png', desc: '取引先から求められるセキュリティ対策の確認について、経済産業省のSCS評価制度の目的と評価の段階、申請受付の開始時期、いまから着手できるSECURITY ACTIONの要件を公表資料に沿って整理しました。', supervised: true },
  { slug: 'womens-advancement-act-disclosure', category: 'Web制作', date: '2026.09.21', read: '10 min', title: '女性活躍推進法の情報公表を自社サイトに載せる手順', img: 'assets/blog-default.png', desc: '女性活躍推進法の情報公表について、対象となる企業規模、公表する項目と数値の3区分、自社サイトへの掲載手順、公表の期限と毎年の更新の回し方を、厚生労働省の公表資料をもとに整理しました。', supervised: true },
  { slug: 'website-renewal-unexpected-additional-cost', category: 'Web制作', date: '2026.09.17', read: '5 min', title: 'サイトリニューアル 追加費用が発生する原因と対策', img: 'assets/blog-default.png', desc: 'サイトリニューアルで想定外の追加費用が発生する原因を解説します。契約範囲・素材準備・補助金の対象範囲など、契約前に確認すべきポイントを整理しました。', supervised: true },
  { slug: 'website-security-measures-new-business-impact', category: 'Web制作', date: '2026.09.17', read: '5 min', title: 'ホームページのセキュリティ対策は新規取引に効くか', img: 'assets/blog-default.png', desc: 'ホームページのセキュリティ対策が新規取引につながるか、IPA調査と経済産業省の新制度をもとに解説します。今から始められる対策も紹介します。', supervised: true },
  { slug: 'sme-generative-ai-adoption-rate-comparison', category: 'AI活用', date: '2026.09.17', read: '5 min', title: '中小企業の生成AI活用率｜大企業との差を統計で解説', img: 'assets/blog-default.png', desc: '中小企業と大企業の生成AI活用率の差を、総務省や日経BP総合研究所などの統計データをもとに解説します。今からできる対策も紹介します。', supervised: true },
  { slug: 'ai-development-outsourcing-design-review-guide', category: 'AI活用', date: '2026.09.17', read: '5 min', title: 'AI開発の外注先、設計レビュー体制の見極め方', img: 'assets/blog-default.png', desc: 'AI開発を外注する際、委託先の設計レビュー体制が十分かをどう見極めればよいかを解説します。政府ガイドラインや業界基準をもとにした確認ポイントも紹介します。', supervised: true },
  { slug: 'system-development-agile-contract-guide', category: '技術', date: '2026.09.17', read: '5 min', title: 'システム開発のアジャイル契約、モデル契約書の注意点', img: 'assets/blog-default.png', desc: 'システム開発をアジャイル型で発注する際の契約書について、請負契約との違いとIPAのアジャイル開発版モデル契約書で注意すべき条項を解説します。', supervised: true },
  { slug: 'system-development-fp-estimate-validity', category: '技術', date: '2026.09.17', read: '7 min', title: 'システム開発の見積書、FP見積もりの妥当性を判断する方法', img: 'assets/blog-default.png', desc: 'システム開発の見積書でFP（ファンクションポイント）見積もりが妥当か、IPAの公的統計と比較して判断する具体的な手順を解説します。交渉時に使える公的な基準値も紹介します。', supervised: true },
  { slug: 'competitive-quotes-subcontract-antitrust-law', category: 'Web制作', date: '2026.09.17', read: '5 min', title: '相見積もりの注意点、下請法・独占禁止法の基本', img: 'assets/blog-default.png', desc: '複数社から相見積もりを取ること自体は問題ありません。下請法・独占禁止法上どのような行為が問題になるのか、実務上の進め方とあわせて解説します。', supervised: true },
  { slug: 'system-development-outsourcing-contract-types', category: '技術', date: '2026.09.14', read: '5 min', title: 'システム開発外注｜準委任と請負の違い・選び方', img: 'assets/blog-default.png', desc: 'システム開発の外注で準委任と請負のどちらを選ぶべきか、法的な違いと判断基準、契約時の注意点を中小企業向けに解説します。', supervised: true },
  { slug: 'website-renewal-no-inhouse-staff', category: 'Web制作', date: '2026.09.11', read: '5 min', title: 'ホームページリニューアル｜社内担当者がいない場合の進め方', img: 'assets/blog-default.png', desc: '社内にWeb担当者がいないままホームページリニューアルを進める方法を解説。自社で決めるべき項目、発注先の選び方、手戻りを防ぐ確認タイミングまで紹介します。', supervised: true },
  { slug: 'website-renewal-kpi-metrics', category: 'Web制作', date: '2026.09.11', read: '5 min', title: 'ホームページリニューアルの効果測定｜見るべきKPI指標', img: 'assets/blog-default.png', desc: 'ホームページリニューアルの効果測定で見るべきKPIを解説。Core Web VitalsのLCP・INP・CLSの基準値とSearch Consoleの指標、比較手順まで紹介します。', supervised: true },
  { slug: 'ai-review-requirements-document', category: '技術', date: '2026.09.11', read: '5 min', title: '要件定義書のAIレビューで精度を上げる方法', img: 'assets/blog-default.png', desc: '要件定義書や設計書の抜け漏れをAIに指摘させて精度を上げる方法を解説。反証を繰り返す具体的な手順と、人によるレビューとの役割分担まで紹介します。', supervised: true },
  { slug: 'ipa-security-guideline-smb', category: 'Web制作', date: '2026.09.11', read: '5 min', title: 'IPA情報セキュリティ対策ガイドライン第4.0版を解説', img: 'assets/blog-default.png', desc: 'IPA情報セキュリティ対策ガイドライン第4.0版で何が変わったか、確認すべき項目と改訂の背景を、経済産業省の統計も交えて解説します。', supervised: true },
  { slug: 'website-absence-risk-smb', category: 'Web制作', date: '2026.09.11', read: '5 min', title: 'ホームページが無い会社のリスクと必要性', img: 'assets/blog-default.png', desc: '自社にホームページが無いことは珍しいのか、総務省調査に基づく開設率の実態と、具体的なリスク、今すぐ持つべきかの判断基準を解説します。', supervised: true },
  { slug: 'ai-content-google-spam-update', category: 'AI活用', date: '2026.09.11', read: '6 min', title: 'AI生成記事のGoogleスパムアップデート対策', img: 'assets/blog-default.png', desc: 'AI生成記事はGoogleの2026年8月スパムアップデートやサイト評判の不正使用ポリシーの対象になるか、線引きと確認手順、監修表記の示し方まで実装者の視点で解説します。', supervised: true },
  { slug: 'image-data-structuring-model-selection', category: 'AI活用', date: '2026.09.11', read: '5 min', title: 'AI画像データの構造化抽出、モデル選定方法', img: 'assets/blog-default.png', desc: '画像データをAIで構造化抽出する際のモデル選定方法を解説します。CLIP・生成VLM・物体検出の特徴と、当社が人道支援プロジェクトで実際に比較した実例、失敗しやすいポイントを紹介します。', supervised: true },
  { slug: 'data-migration-record-count-scale', category: '技術', date: '2026.09.09', read: '5 min', title: 'システム開発の大量データ移行、140万件の実務例', img: 'assets/blog-default.png', desc: 'システム開発の大量データ移行で処理できるレコード件数の実務規模を、当社が140万件超を処理した実例とIPA・経済産業省の統計から解説します。外注時の確認ポイントも紹介します。', supervised: true },
  { slug: 'sme-cyber-attack-statistics', category: 'Web制作', date: '2026.09.04', updated: '2026.11.05', read: '8 min', title: '中小企業のサイバー攻撃被害割合｜警察庁・IPA統計', img: 'assets/blog-default.png', desc: '警察庁・IPA・経済産業省の公的統計から、中小企業がサイバー攻撃・ランサムウエアの被害を受ける割合や業種別の実態を数値で解説します。セキュリティ投資の根拠探しに。', supervised: true },
  { slug: 'homepage-renewal-security-cost', category: 'Web制作', date: '2026.09.04', read: '9 min', title: 'ホームページリニューアル時のセキュリティ対策費用はいくら?', img: 'assets/blog-default.png', desc: 'ホームページリニューアル時にセキュリティ対策を追加する場合の費用相場や、後回しにした際の具体的なリスク、費用対効果を解説。中小企業の予算計画に必要な情報をまとめました。', supervised: true },
  { slug: 'pos-system-outsourcing-specification-checklist', category: '技術', date: '2026.09.03', read: '12 min', title: '社内システム外注失敗を防ぐ。POSレジ連携の仕様確認5つのステップ', img: 'assets/blog-default.png', desc: 'POSレジ既存システムとの連携を前提に外注発注する際、仕様確認でどの情報をいつ誰から取得すべきか。追加費用・納期遅延を防ぐためのドキュメント整理と確認先の役割分担を解説します。', supervised: true },
  { slug: 'homepage-security-measures-sme', category: 'Web制作', date: '2026.09.02', read: '11 min', title: 'ホームページ制作時のセキュリティ対策|中小企業が知るべき必要性と実態', img: 'assets/blog-default.png', desc: '中小企業がサイバー攻撃の標的となる実態をデータで解説。ホームページ制作時に必要なセキュリティ対策の理由と具体的な実装方法をまとめました。社内稟議の資料としても活用できます。', supervised: true },
  { slug: 'cheap-homepage-pitfalls-checklist', category: 'Web制作', date: '2026.09.02', read: '10 min', title: '格安ホームページ制作の注意点｜失敗事例と適正価格の見分け方', img: 'assets/blog-default.png', desc: '格安ホームページ制作の失敗事例、適正価格の目安、発注前チェックリストを徹底解説。品質を保ちながら費用を抑える現実的な方法も紹介します。', supervised: true },
  { slug: 'system-outsourcing-rfp-requirements-guide', category: '技術', date: '2026.09.01', read: '12 min', title: '中小企業がシステム外注する前に決めるべき要件定義の進め方', img: 'assets/blog-default.png', desc: '社内システムを外注するときの要件定義・RFP作成手順を解説。中小企業でIT担当者がいなくても実践できるポイントと、発注後の失敗を防ぐための事前準備を具体化します。', supervised: true },
  { slug: 'homepage-estimate-reading-guide', category: 'Web制作', date: '2026.09.01', read: '12 min', title: 'ホームページ見積書の見方｜5つの項目チェックと相見積比較法', img: 'assets/blog-default.png', desc: 'ホームページ見積書の見方を完全ガイド。デザイン・コーディング・CMS・保守費用の相場判定、不当な高額項目の見抜き方、相見積の比較方法を解説します。', supervised: true },
  { slug: 'homepage-core-web-vitals-guide', category: 'Web制作', date: '2026.09.01', read: '12 min', title: 'ホームページ制作でCore Web Vitals対応、中小企業向け5ステップ', img: 'assets/blog-default.png', desc: '自社のホームページがCore Web Vitals（LCP・CLS等）の基準を満たしているか確認する方法と、不合格時の優先順位付き改善ステップを解説。中小企業向けです。', supervised: true },
  { slug: 'llm-guardrail-monthly-cost-sme-guide', category: 'AI活用', date: '2026.08.21', read: '10 min', title: '中小企業向けLLMガードレール導入コスト：現実的な選択肢', img: 'assets/blog-default.png', desc: 'LLMガードレール導入にかかるOpenAI・Azure別の月額費用を解説。コンテンツセーフティ等の追加機能コスト、中小企業の予算で実現可能な構成を掲載。', supervised: true },
  { slug: 'rfp-template-web-design', category: 'Web制作', date: '2026.08.20', read: '12 min', title: 'Web制作のRFP作り方｜記載項目・テンプレート付き', img: 'assets/blog-default.png', desc: 'Web制作のRFP（提案依頼書）の作り方を解説。必須記載項目、構成、すぐに使えるテンプレートを掲載。複数社から比較可能な提案を引き出すコツも紹介します。', supervised: true },
  { slug: 'site-renewal-process-guide', category: 'Web制作', date: '2026.08.19', read: '12 min', title: 'サイトリニューアルの進め方｜5つのフェーズと成功チェックリスト', img: 'assets/blog-default.png', desc: 'サイトリニューアルの進め方を着手から公開まで5つのフェーズで解説。各段階での役割分担、判断基準、失敗防止チェックリストを網羅し、プロジェクト成功に必要な全手順をご紹介します。', supervised: true },
  { slug: 'llm-guardrail-inhouse-vs-cloud-api', category: 'AI活用', date: '2026.08.17', read: '12 min', title: 'LLMガードレール自社構築 vs クラウドAPI、中小企業向け費用比較', img: 'assets/blog-default.png', desc: 'LLMガードレールの自社構築とクラウドAPI利用について、中小企業向けに費用・工数・精度を実例で比較。エンジニア数や予算別の最適な選択肢を解説します。', supervised: true },
  { slug: 'llm-guardrail-bypass-cases', category: 'AI活用', date: '2026.08.17', read: '12 min', title: 'LLMガードレール突破の実例5選｜バイパス手法と対策', img: 'assets/blog-default.png', desc: 'LLMガードレールが実際に突破された事例5選を解説。ソーシャルエンジニアリングなどの根本原因と、自社チャットボット・社内システムの脆弱性診断方法を紹介します。', supervised: true },
  { slug: 'wordpress-vs-nextjs-comparison', category: 'Web制作', date: '2026.08.16', read: '11 min', title: 'WordPress と Next.js（静的生成）を比較｜表示速度・SEO・保守で選ぶ', img: 'assets/blog-default.png', desc: 'WordPressとNext.js静的生成を表示速度・SEO・保守・更新のしやすさで比較。中小企業がどちらを選ぶべきかの判断基準を、実際に両方を運用した経験から解説します。', supervised: true },
  { slug: 'system-development-company-selection', category: '技術', date: '2026.08.16', read: '10 min', title: 'システム開発会社の選び方｜失敗しない比較チェックリスト', img: 'assets/blog-default.png', desc: 'システム開発の発注先選定で確認すべき11項目を解説。見積の読み方、相見積もりの取り方、ベンダーロックインの回避まで、発注前に押さえる比較軸をまとめました。', supervised: true },
  { slug: 'excel-to-system-migration-guide', category: '技術', date: '2026.08.16', read: '11 min', title: 'Excel管理からの脱却｜業務システム化で解決できる課題と進め方', img: 'assets/blog-default.png', desc: '脱Excelの判断基準と進め方を解説。どこまでExcelに残し、どこからシステム化すべきかの線引き、既製サービスとの使い分け、費用の目安まで具体的にまとめました。', supervised: true },
  { slug: 'llmo-cited-by-ai-search-implementation', category: 'SEO', date: '2026.08.16', read: '10 min', title: 'AI検索に引用される会社サイトの作り方｜LLMO対策の実装手順', img: 'assets/blog-default.png', desc: 'AI検索（AI Overviews）に引用されるための実装手順を7項目で解説。結論の配置、一次情報リンク、構造化データなど、明日から自社サイトに適用できる形でまとめています。', supervised: true },
  { slug: 'jizokuka-subsidy-website-2026', category: 'Web制作', date: '2026.08.16', read: '9 min', title: '小規模事業者持続化補助金でホームページ制作｜第20回の要件と注意点', img: 'assets/blog-default.png', desc: '小規模事業者持続化補助金 第20回でホームページ制作に使える条件を解説。ウェブサイト関連費の上限30万円・単独申請不可の変更点、申請の流れ、採択率まで一次情報付きで整理しました。', supervised: true },
  { slug: 'recruit-site-cost-guide', category: 'Web制作', date: '2026.08.16', read: '9 min', title: '採用サイト制作の費用相場｜応募が集まる構成と作り方', img: 'assets/blog-default.png', desc: '採用サイト制作の費用を構成別に解説。求人媒体では伝えられない要素、JobPosting構造化データ、職業安定法の的確表示義務まで、応募につながる作り方をまとめました。', supervised: true },
  { slug: 'lp-production-cost-guide', category: 'Web制作', date: '2026.08.16', read: '8 min', title: 'ランディングページ（LP）制作の費用相場と成果を出す作り方', img: 'assets/blog-default.png', desc: 'LP制作費用の相場を構成別に解説。成果が出るLPの構成、フォーム最適化（EFO）、公開後に見るべき指標と改善の順序まで具体的にまとめました。', supervised: true },
  { slug: 'crm-build-vs-package-comparison', category: '技術', date: '2026.08.16', read: '10 min', title: '顧客管理システム（CRM）は自社開発かパッケージか｜費用と選び方', img: 'assets/blog-default.png', desc: 'CRM導入で自社開発とパッケージ（SaaS）のどちらを選ぶべきかを費用・期間で比較。パッケージで足りるケースと開発が必要になる条件を具体的に整理しました。', supervised: true },
  { slug: 'reservation-system-development-cost', category: '技術', date: '2026.08.16', read: '10 min', title: '予約システムの開発費用と作り方｜既製サービスとの違い', img: 'assets/blog-default.png', desc: '予約システムの開発費用を構成別に解説。既製サービスで足りる条件と開発が必要になる条件、ダブルブッキング対策など設計上の論点を業種別の注意点付きでまとめました。', supervised: true },
  { slug: 'legacy-system-replacement-guide', category: '技術', date: '2026.08.16', read: '11 min', title: '基幹システムの刷新・再構築｜レガシー脱却の進め方と費用', img: 'assets/blog-default.png', desc: '基幹システム刷新の進め方を解説。一括移行を避けるストラングラー方式の手順、刷新を急ぐべきサイン、費用の目安、現行踏襲の落とし穴までまとめました。', supervised: true },
  { slug: 'corporate-site-rfp-guide', category: 'Web制作', date: '2026.08.16', read: '9 min', title: 'コーポレートサイトリニューアルのRFP作成ガイド｜提案依頼書の書き方', img: 'assets/blog-default.png', desc: 'リニューアルのRFP（提案依頼書）に書くべき8項目を解説。決まっていることと決まっていないことの分け方、よくある失敗、適切な相見積もり社数までまとめました。', supervised: true },
  { slug: 'subsidy-for-business-system-dx', category: 'DX 観察記', date: '2026.08.16', read: '10 min', title: '補助金を使った業務システム・DX導入の進め方｜申請前に押さえる要点', img: 'assets/blog-default.png', desc: '業務システム・DX導入に使える補助金制度の選び方と申請前の確認事項を解説。交付決定前の発注不可、後払いの資金繰り、対象外経費など実務上の要点をまとめました。', supervised: true },
  { slug: 'website-system-maintenance-cost', category: 'Web制作', date: '2026.08.16', read: '9 min', title: 'ホームページ・システムの保守運用費用の相場｜月額いくらが適正か', img: 'assets/blog-default.png', desc: '保守運用費用の相場を構成別に解説。保守に含まれる内容を4分類で整理し、契約前に確認すべき7項目、費用を抑える方法までまとめました。', supervised: true },
  { slug: 'internal-system-outsourcing-requirements-checklist', category: '技術', date: '2026.08.16', read: '7 min', title: '社内システム外注の要件定義チェックリスト｜失敗を防ぐ7項目', img: 'assets/blog-default.png', desc: '社内システム外注時の要件定義で決めるべき項目を網羅的に解説。発注前の抜け漏れを防ぐチェックリスト付き。中小企業が実施すべき確認手順を具体的に紹介します。', supervised: true },
  { slug: 'in-house-system-cloud-migration-cost-guide', category: '技術', date: '2026.08.14', read: '12 min', title: '社内システムクラウド移行の失敗を防ぐ、発注ステップガイド', img: 'assets/blog-default.png', desc: '社内システムの外注開発とクラウド移行を同時検討する場合の費用感、判断基準、失敗しない発注ステップをわかりやすく解説。オンプレミス継続との比較も。', supervised: true },
  { slug: 'homepage-renewal-failure-causes-sme', category: 'Web制作', date: '2026.08.10', read: '10 min', title: 'ホームページリニューアル失敗の原因と対策｜中小企業向け事前チェック表', img: 'assets/blog-default.png', desc: '中小企業がホームページリニューアルで失敗する原因を、アクセス減・問い合わせ低下・費用超過など実例から解説。発注前チェックと対処法も紹介します。', supervised: true },
  { slug: 'llm-guardrail-evaluation-metrics', category: 'AI活用', date: '2026.08.10', read: '12 min', title: 'LLMガードレール評価の精度測定｜4つの指標と実装手順', img: 'assets/blog-default.png', desc: '自社LLMガードレールの有害出力検出精度を定量評価する方法を解説。精度・再現率・F1スコアなど4つの指標と測定手順、公的基準の活用法を実装ガイド付きで紹介します。', supervised: true },
  { slug: 'ios17-nfc-felica-system-code-limit', category: '技術', date: '2026.08.09', read: '11 min', title: 'iOS 17 FeliCa検出失敗の対策：システムコード上限値を把握する', img: 'assets/blog-default.png', desc: 'iOS 17でNFC FeliCaの読取が不安定になる原因は Info.plist へのシステムコード登録上限にあります。上限値の具体的な数値と超過時の挙動、安定読取のための実装修正方法を解説します。', supervised: true },
  { slug: 'llm-guardrails-3-layer-architecture', category: 'AI活用', date: '2026.08.08', read: '12 min', title: 'LLM安全対策の3層ガードレール｜NeMo・OWASPに基づく実装手順', img: 'assets/blog-default.png', desc: 'LLMアプリの安全対策を入力・処理・出力の3層で実装する手順を解説。NeMo Guardrails・OWASPガイドラインに基づき、検出漏れや過検知を防ぐ設計方法を具体例で紹介します。', supervised: true },
  { slug: 'ios-nfc-felica-detection-time-comparison', category: '技術', date: '2026.08.08', read: '12 min', title: 'iOS16～18のFeliCa検出時間を実測比較', img: 'assets/blog-default.png', desc: 'iOS16～18でFeliCa検出時間にどの程度の差があるのか実測で検証。Info.plistのシステムコード登録数が検出速度に与える影響と、iOS17の上限約148個の実装制約を詳しく解説します。', supervised: true },
  { slug: 'homepage-renewal-timing-guide', category: 'Web制作', date: '2026.08.07', read: '12 min', title: 'ホームページリニューアルは今が時期？中小企業向け診断ガイド', img: 'assets/blog-default.png', desc: '中小企業のホームページリニューアルタイミングについて、今動くべき5つの判断基準と、先延ばしのリスク、実行の最初のステップを解説します。', supervised: true },
  { slug: 'core-nfc-felica-system-code-limit', category: '技術', date: '2026.08.07', read: '12 min', title: 'iOS Core NFC FeliCaシステムコード上限数を版別に解説', img: 'assets/blog-default.png', desc: 'iOS 16/17/18/26版別に、Core NFCで登録可能なFeliCaシステムコード上限数を実測値付きで解説。検出時間への影響と設計指針を実装者向けにまとめています。', supervised: true },
  { slug: 'homepage-renewal-subsidy-guide', category: 'Web制作', date: '2026.08.07', read: '7 min', title: 'ホームページリニューアルの補助金｜2027年の公募に向けた準備と2026年度の内容', img: 'assets/blog-default.png', desc: 'ホームページリニューアルに使える補助金の、2026年12月時点の状況です。2026年度の受付は終了し、2027年の公募日程は未公表です。2026年の公募がいつ動いたか、公募の前にできる準備、2026年度の補助率・上限額・対象経費をまとめます。', supervised: true, updated: '2026.12.18' },
  { slug: 'homepage-renewal-subsidy-cost-calculation', category: 'Web制作', date: '2026.08.07', read: '8 min', title: 'ホームページリニューアル費用の実質負担額|補助金で最大75%圧縮', img: 'assets/blog-default.png', desc: 'ホームページリニューアル費用の相場と補助金を組み合わせた実質負担額を具体的に解説。IT導入補助金など公的支援の補助率・上限額、申請要件、対象判定まで網羅。', supervised: true },
  { slug: 'homepage-production-cost-sme', category: 'Web制作', date: '2026.08.06', read: '10 min', title: 'ホームページ制作費用｜中小企業の予算別相場と補助金活用', img: 'assets/blog-default.png', desc: '中小企業向けホームページ制作費用の相場を予算帯別に解説。10万〜500万円の価格帯ごとに得られる機能・サービスを比較し、費用を抑えるポイントと補助金活用法を紹介します。', supervised: true },
  { slug: 'homepage-renewal-cost-guide', category: 'Web制作', date: '2026.08.05', read: '12 min', title: 'ホームページリニューアル費用|見積もり内訳と補助金', img: 'assets/blog-default.png', desc: '中小企業向けホームページリニューアルの費用相場を規模・内容別に解説。見積もりの妥当性判断に必要な内訳と変動要因、補助金活用方法までを網羅しています。', supervised: true },
  { slug: 'llm-overfitting-detection-prevention', category: 'AI活用', date: '2026.08.05', read: '12 min', title: 'LLM攻撃検出の機械学習モデル、過学習を防ぐ3つのステップ', img: 'assets/blog-default.png', desc: 'LLM攻撃検出用の機械学習分類器で過学習が発生しやすいステップを特定し、評価指標を用いた検出・防止方法を実装者視点で解説します。', supervised: true },
  { slug: 'ai-chatbot-industry-suitability', category: 'AI活用', date: '2026.08.05', read: '12 min', title: 'AIチャットボット業種別活用ガイド｜中小企業の導入判断', img: 'assets/blog-default.png', desc: '中小企業が本当にAIチャットボットを導入すべきかを業種別に判定。導入効果が出やすい業務パターンと失敗しやすい条件を比較し、予算・運用体制の現実を踏まえた検討基準を解説します。', supervised: true },
  { slug: 'homepage-renewal-cost-by-industry', category: 'Web制作', date: '2026.08.05', read: '10 min', title: 'ホームページリニューアル費用相場｜業種別の価格帯と決定要因', img: 'assets/blog-default.png', desc: 'ホームページリニューアルの費用相場を業種別に徹底解説。製造業・士業・飲食・小売など主要業種の価格帯と、費用を左右する要因をまとめました。予算決定の根拠づけにご活用ください。', supervised: true },
  { slug: 'in-house-system-outsourcing-cost', category: '技術', date: '2026.08.05', read: '11 min', title: '社内システム外注費用の相場と工数単価の見方｜失敗しない発注ガイド', img: 'assets/blog-default.png', desc: '社内システム外注の費用相場を機能・規模別に解説。見積書の工程・工数・単価の読み方から、中小企業の予算でも実現可能な開発範囲までをまとめました。', supervised: true },
  { slug: 'it-subsidy-homepage-eligibility-guide', category: 'Web制作', date: '2026.08.04', read: '8 min', title: 'IT導入補助金でホームページ制作は対象？補助率・申請方法を解説', img: 'assets/blog-default.png', desc: 'ホームページ制作・リニューアルがIT導入補助金の対象か、補助率・上限額・申請枠の種類を実例付きで解説。自社が対象事業者か確認する方法も紹介します。', supervised: true },
  { slug: 'llm-guardrail-jailbreak-defense', category: 'AI活用', date: '2026.08.03', read: '12 min', title: 'LLMガードレール破られる原因と実装可能な3つの対策', img: 'assets/blog-default.png', desc: 'LLMのガードレールがプロンプトインジェクション、ジェイルブレイクで突破される原因の構造と、実務で実装できる3つの防御対策を解説します。失敗事例から自社構成の穴を発見できます。', supervised: true },
  { slug: 'cms-comparison-wordpress-small-business', category: 'Web制作', date: '2026.08.02', read: '9 min', title: 'WordPress他CMSを徹底比較｜失敗しない選び方5つのポイント', img: 'assets/blog-default.png', desc: 'WordPress・Wix・Squarespace・Jimdo等の主要CMSを機能・費用・保守性で横並び比較。中小企業の規模・業種に合ったCMS選定基準と導入後のリスク管理を解説します。', supervised: true },
  { slug: 'ai-seo-article-quality-check', category: 'AI活用', date: '2026.07.31', read: '10 min', title: '生成AI記事のSEO品質管理｜公開前チェック5ステップ', img: 'assets/blog-default.png', desc: 'AI生成記事がGoogleで評価されない理由を解説。品質チェックの5ステップと、人手とAIの効果的な組み合わせ方で、工数を増やさずSEO品質を担保する運用方法を紹介します。', supervised: true },
  { slug: 'ios-nfc-felica-slow-fix', category: '技術', date: '2026.07.31', read: '9 min', title: 'iOS NFC FeliCa読み取りが遅い原因と解決法｜Info.plist設定ガイド', img: 'assets/blog-default.png', desc: 'iOSアプリのFeliCa読み取り遅延・タイムアウトの根本原因を解説。Info.plistのsystemCodes設定手順と、iOS 16/17/18での挙動差を含むハウツーガイドです。', supervised: true },
  { slug: 'homepage-renewal-timing-checklist', category: 'Web制作', date: '2026.07.31', read: '11 min', title: 'ホームページリニューアルはいつ？見極め方を診断フロー付きで解説', img: 'assets/blog-default.png', desc: 'ホームページリニューアルのタイミングを5つのチェックリストで自己診断。客観的な判断基準と優先度、後回しにした場合のリスクを分かりやすく解説します。', supervised: true },
  { slug: 'system-development-outsourcing-cost-guide', category: '技術', date: '2026.07.31', read: '12 min', title: '社内システム開発の外注費用相場｜中小企業向け3つの選択肢', img: 'assets/blog-default.png', desc: '社内システムを外注開発する際の費用相場、スクラッチ・パッケージカスタマイズ・SaaS活用の3つの選択肢ごとのコスト比較、中小企業向けの発注先選定ポイントを解説します。', supervised: true },
  { slug: 'homepage-renewal-case-study-by-industry', category: 'Web制作', date: '2026.07.31', read: '12 min', title: 'ホームページリニューアル事例3業種別｜課題解決と成果を公開', img: 'assets/blog-default.png', desc: '製造業・士業・飲食3業種のホームページリニューアル事例を紹介。各企業の課題解決方法、得られた成果、実際の費用と工期をまとめました。業種別の設計ポイントも解説します。', supervised: true },
  { slug: 'homepage-renewal-301-redirect-guide', category: 'Web制作', date: '2026.07.28', read: '12 min', title: 'URL移行で検索順位を下げない301リダイレクト完全ガイド', img: 'assets/blog-default.png', desc: 'ホームページリニューアル時の301リダイレクト設定手順を解説。URL移行で検索評価を引き継ぎ、順位下落を防ぐ具体的な方法と、よくある設定ミスの確認リストを紹介します。', supervised: true },
  { slug: 'blog-bot',                       category: 'AI活用',      date: '2026.07.23', read: '9 min', title: 'ブログボットとは？AIで記事を作成・投稿する仕組みと選び方【2026年版】',           img: 'assets/blog-blog-bot.png', supervised: true, updated: '2026.08.01'},
  { slug: 'web-production-cost-guide',      category: 'Web制作',     date: '2026.07.17', read: '7 min', title: '【2026年最新】中小企業のホームページ制作費用の相場は？失敗しない発注ガイド',      img: 'assets/blog-web-production-cost-guide.png' },
  { slug: 'website-renewal-guide',          category: 'Web制作',     date: '2026.07.15', read: '6 min', title: '失敗しないホームページリニューアルの進め方 — タイミングの見極めと発注チェックリスト', img: 'assets/blog-website-renewal-guide.png', supervised: true, updated: '2026.08.05'},
  { slug: 'website-not-converting',         category: 'Web制作',     date: '2026.07.13', read: '6 min', title: 'ホームページを作ったのに集客できない — 中小企業がやるべき5つの改善',             img: 'assets/blog-website-not-converting.png' },
  { slug: 'llmo-basics-for-smb',            category: 'SEO',         date: '2026.07.11', read: '6 min', title: 'AI検索でアクセスは減る？中小企業がいま始めるべきLLMO対策の基本',                img: 'assets/blog-llmo-basics-for-smb.png', supervised: true, updated: '2026.08.01'},
  { slug: 'google-business-profile-meo',    category: 'SEO',         date: '2026.07.09', read: '6 min', title: '広告費0円から始める集客術 — Googleビジネスプロフィールで地域のお客様を増やす',    img: 'assets/blog-google-business-profile-meo.png', supervised: true, updated: '2026.08.01'},
  { slug: 'listing-ads-cpc-roi',            category: 'マーケティング', date: '2026.07.07', read: '6 min', title: 'リスティング広告のCPCが高すぎる？費用対効果を上げる5つの見直し',                img: 'assets/blog-listing-ads-cpc-roi.png' },
  { slug: 'page-speed-conversion',          category: '技術',        date: '2026.07.04', read: '6 min', title: 'サイトが「遅い」だけで損してる — 表示速度の改善で問い合わせが増える理由',        img: 'assets/blog-page-speed-conversion.png' },
  { slug: 'ai-chatbot-introduction',        category: 'AI活用',      date: '2026.07.02', read: '6 min', title: '問い合わせ対応の負担を減らす — 中小企業のAIチャットボット導入ステップと費用',      img: 'assets/blog-ai-chatbot-introduction.png' },
  { slug: 'smb-dx-first-step',              category: 'DX 観察記',   date: '2026.06.30', read: '7 min', title: '中小企業のDXは何から始める？AI活用の「最初の一歩」と補助金の使い方',             img: 'assets/blog-smb-dx-first-step.png' },
  { slug: 'subsidy-2026-digital-ai',        category: 'DX 観察記',   date: '2026.06.29', read: '6 min', title: 'IT導入補助金は2026年から名称変更 — ホームページ・AIツールは補助金の対象になる？', img: 'assets/blog-subsidy-2026-digital-ai.png' },
  { slug: 'website-launch-1month',          category: 'Web制作',     date: '2026.06.27', read: '6 min', title: 'Webサイトを「最短1ヶ月」でローンチする — 速さと丁寧さは両立できる',            img: 'assets/blog-website-launch-1month.png', supervised: true, updated: '2026.07.31'},
  { slug: 'aio-llmo-reality-check',         category: 'SEO',         date: '2026.06.23', read: '7 min', title: 'AIO・LLMO対策に踊らされる前に — 日本人はまだAI検索をほとんど使っていない',     img: 'assets/blog-aio-llmo-reality-check.png' },
  { slug: 'multi-ai-parallel-productivity', category: 'AI活用',      date: '2026.06.18', read: '6 min', title: 'AIは「複数同時に使う」から効率化できる — 毎日AIに触れる私たちだからわかること', img: 'assets/blog-multi-ai-parallel-productivity.png', supervised: true, updated: '2026.12.18', desc: '複数のAIを同時に使う方法は3つあります。別々の仕事を並べて任せる、同じ質問を投げて答えを比べる、1つの画面で切り替えて使う。タブだけで始める3ウィンドウ構成、使い分けの例、費用と情報の扱いの注意点、当社の実測値まで解説します。'},
  { slug: 'ai-literacy-mindset-shift',      category: 'AI活用',      date: '2026.06.13', read: '6 min', title: 'AIの使い方を教えるのは、想像以上に難しい — 必要なのは「思考の転換」',          img: 'assets/blog-ai-literacy-mindset-shift.png', supervised: true, updated: '2026.08.05'},
  { slug: 'btob-web-marketing',             category: 'マーケティング', date: '2026.06.04', read: '6 min', title: 'Web集客はまだまだ熱い — 特にBtoBでは最も効率の良い武器',                       img: 'assets/blog-btob-web-marketing.png' },
  { slug: 'office-work-automation',         category: 'AI活用',      date: '2026.05.30', read: '6 min', title: 'AIを使わない＝無駄な労働 — 事務作業の多くは、もう自動化できる',                img: 'assets/blog-office-work-automation.png' },
  { slug: 'benchmark-competitor-success',   category: 'マーケティング', date: '2026.05.26', read: '6 min', title: 'うまくいっている施策を真似れば、Web集客はどんなサービスでも成功する',          img: 'assets/blog-benchmark-competitor-success.png' },
  { slug: 'how-to-choose-web-agency',       category: 'Web制作',     date: '2026.05.16', read: '6 min', title: '制作会社の選び方 — 「安かろう悪かろう」の罠を避ける',                          img: 'assets/blog-how-to-choose-web-agency.png' },
  { slug: 'japan-dx',        category: 'DX 観察記', date: '2026.05.12', read: '8 min',  title: 'なぜ日本のDXはアメリカに2〜3年遅れているのか',          img: 'assets/blog-japan-dx.png' },
  { slug: 'vetonet',         category: '技術',       date: '2026.04.28', read: '12 min', title: 'VetoNet 開発の裏側 — AI agent security とは何か',        img: 'assets/blog-vetonet.png' },
  { slug: 'wordpress-stall', category: 'AI活用',     date: '2026.03.30', updated: '2026.09.01', read: '7 min',  title: 'WordPress 更新が止まる本当の理由とその解決',            img: 'assets/blog-wordpress-stall.png' },
  { slug: 'core-web-vitals', category: '技術',       date: '2026.03.18', read: '10 min', title: 'Core Web Vitals の「Good」を現実的に取得する',           img: 'assets/blog-core-web-vitals.png' },
  { slug: 'clinic-web',      category: '業種別',     date: '2026.03.05', read: '8 min',  title: 'クリニックのWeb集客 2026年版 完全ガイド',                img: 'assets/blog-clinic-web.png' },
  { slug: 'ai-poc',          category: 'DX 観察記', date: '2026.02.22', read: '9 min',  title: 'PoCで終わるAI案件と、本実装まで進むAI案件の違い',        img: 'assets/blog-ai-poc.png' },
  { slug: 'realty-lp',       category: '業種別',     date: '2026.02.10', read: '6 min',  title: '不動産売却査定LPで反響を獲得する7つの必須要素',          img: 'assets/blog-realty-lp.png' },
  // date は 2026.01.28 から修正。本文が扱うのは2026年4月公開のモデルまでで、
  // 調査時点も2026年5月のため、公開日が本文より前という矛盾が出ていた。
  // title も「比較ドシエ」という内部用語をやめ、title / H1 / BlogPosting headline を揃えた。
  { slug: 'claude-vs-gpt',   category: 'AI活用',     date: '2026.05.21', updated: '2026.09.01', read: '11 min', title: 'Claude vs GPT 業務利用の比較｜複数AIの同時活用・使い分け', img: 'assets/blog-claude-vs-gpt.png' },
];

// 公開前チェック — 記事本文に「執筆者向けの指示書」が残ったまま公開されるのを止める。
//
// 実際に /article-claude-vs-gpt と /article-wordpress-stall が、記事ではなく
// 社内リサーチ・ドシエ (構成案 / 記事タイトル候補 / コピー設計の提案 / 執筆時の注意) の
// まま公開されていた。読者には「これから記事を書く人向けの指示書」が見えている状態で、
// AI記事生成を商材にしている会社のオウンドメディアとしては営業上の実害が大きい。
//
// 判定は「読者向け本文には絶対に出てこない語」だけに絞る。
// Key Findings / Recommendations / Caveats という見出し自体は、出典の限界を明示する
// 読者向けセクションとして正しく使っている記事があるため、それ単体では弾かない。
const DRAFT_SCAFFOLDING = [
  '記事執筆時',
  '記事の構成案',
  '記事タイトル候補',
  '推奨ストーリーライン',
  '記事LPコピー設計',
  '記事LP導線に沿った',
  '記事に組み込める',
  '執筆時の参照用',
];
// 語句の一致だけでは拾えない下書きの痕跡 (2026-11: sme-cyber-attack-statistics に実際に出ていた)。
// 生成パイプラインの指示文 (<primary_info> や執筆担当者への注記) と、埋められなかった {verified_xxx}。
// コードブロックの中は対象外 (llm-guardrails-3-layer-architecture はプロンプトの例として {verified_kb_chunks} を書いている)。
const DRAFT_SCAFFOLDING_PATTERNS = [
  [/執筆担当者/, '執筆担当者'],
  [/<\/?primary_info\b/, '<primary_info>'],
  [/[{]verified_[a-z_]+[}]/, '{verified_...}'],
  [/一次情報の確認が完了次第/, '一次情報の確認が完了次第'],
];
function stripFencedCode(md) {
  return md.replace(/^(```|~~~)[^\n]*\n[\s\S]*?^\1[ \t]*$/gm, '');
}
function assertNoDraftScaffolding(entry, md) {
  const prose = stripFencedCode(md);
  const hits = DRAFT_SCAFFOLDING.filter((phrase) => md.includes(phrase))
    .concat(DRAFT_SCAFFOLDING_PATTERNS.filter(([re]) => re.test(prose)).map(([, label]) => label));
  if (!hits.length) return;
  const where = 'content/blog/' + entry.slug + '.md';
  if (entry.noindex) {
    console.warn('  ! ' + where + ': 下書きの痕跡 [' + hits.join(', ') + '] — noindex 中');
    return;
  }
  throw new Error(
    where + ' に執筆者向けの下書きが残っています: ' + hits.join(', ')
    + " — 読者向けの本文に書き直すか、BLOG エントリに noindex: true を付けて公開を止めてください。"
  );
}

// 記事の md に生の JSX コンポーネントが混ざることがある (生成パイプラインの出力)。marked は素通しするので、
// <Cta .../> がコードのまま画面に出たり (2026-11 llm-guardrail-inhouse-vs-cloud-api)、<Card> でタグの開閉が
// 崩れて slot-mid が入らなくなる。コードブロックの外だけ、読者向けの引用ブロックに直す。
// 知らない大文字タグは直しようがないので警告だけ出す。
function articleQuote(lines) {
  return lines.map((l) => (l.trim() ? '> ' + l : '>')).join('\n') + '\n';
}
function normalizeArticleComponents(entry, md) {
  const parts = md.split(/(^(?:```|~~~)[^\n]*\n[\s\S]*?^(?:```|~~~)[ \t]*$)/m);
  const prop = (attrs, name) => { const m = attrs.match(new RegExp(name + '="([^"]*)"')); return m ? m[1] : ''; };
  const link = (attrs, name) => {
    const m = attrs.match(new RegExp(name + '=\\{\\{\\s*href:\\s*"([^"]+)",\\s*label:\\s*"([^"]+)"\\s*\\}\\}'));
    return m ? '[' + m[2] + '](' + m[1] + ')' : '';
  };
  return parts.map((part, i) => {
    if (i % 2) return part; // コードブロック
    let out = part
      .replace(/^<Cta\b([\s\S]*?)\/>[ \t]*$/gm, (_, attrs) => {
        const lines = [];
        if (prop(attrs, 'heading')) lines.push('**' + prop(attrs, 'heading') + '**', '');
        if (prop(attrs, 'body')) lines.push(prop(attrs, 'body'), '');
        lines.push([link(attrs, 'primaryLink'), link(attrs, 'secondaryLink')].filter(Boolean).join(' / '));
        return articleQuote(lines);
      })
      .replace(/^<(Callout|Card)\b[^>]*>[ \t]*\r?\n([\s\S]*?)^<\/\1>[ \t]*$/gm, (_, __, inner) => articleQuote(inner.trim().split(/\r?\n/)));
    const unknown = out.match(/^<[A-Z][A-Za-z]*\b/gm);
    if (unknown) console.warn('  ! content/blog/' + entry.slug + '.md: 変換できないコンポーネント ' + unknown.join(', ') + ' — 画面に文字のまま出ます');
    return out;
  }).join('');
}

// marked (CommonMark) は「**約70%**に」のように、閉じる ** の前が記号で後ろが日本語だと太字と見なさず、
// ** をそのまま文字で出す。日本語の本文では頻繁に起きるので、変換後に残った ** だけを太字に直す。
// コードの中は触らない。
function fixUnparsedStrong(html) {
  // 中にリンクやコードがあってもよい。段落・表のセル・見出しをまたぐものは対象にしない
  return html.replace(/<(pre|code)\b[\s\S]*?<\/\1>|\*\*((?:(?!<\/?(?:p|li|td|th|h[1-6]|blockquote)\b)[^\n*])+?)\*\*/g,
    (m, tag, inner) => (tag ? m : '<strong>' + inner + '</strong>'));
}

// 記事本文のレイアウト事故を公開前に知らせる (2026-09 レイアウト監査)。
// CSS 側 (.article-body a の overflow-wrap / th,td の min-width) で表示は破綻しなく
// なったが、元のフォーマットを直したほうが読みやすいので警告だけ出す。
// 裸URLは375pxで最大 +320px はみ出していた原因、表は4カラムを超えると
// SPで各カラムが潰れて1文字ずつ縦積みになる。
function warnArticleLayoutRisks(entry, md) {
  const where = 'content/blog/' + entry.slug + '.md';
  const body = md.replace(/`[^`]*`/g, '');   // コードスパンは対象外
  const bare = (body.match(/(^|[^(\[])https?:[/][/][^\s)<>|`」）]+/g) || []).length;
  if (bare) {
    console.warn('  ! ' + where + ': 裸のURL ' + bare + '件 — [表示名](URL) 形式にすると折り返せる');
  }
  const cols = (md.match(/^[|].*[|]$/gm) || []).map((row) => row.split('|').length - 2);
  const widest = cols.length ? Math.max.apply(null, cols) : 0;
  if (widest > 4) {
    console.warn('  ! ' + where + ': 表の最大カラム数 ' + widest + ' — SPでは4カラム以内を推奨');
  }
}

// 次ページ提案 (nq) のビルド側 — 取り決めは docs/nq/implementation-contract.md の3章。
//
// 入力は data/*.json (人が書く)。BLOG は外部の公開ワーカが書き換えるので、記事の拡張メタは
// BLOG に足さず data/catalog-articles.json に置いてある。出力は3つ。
//   window.NORTIQ_NQ        app.bundle.js の先頭。承認済みの文言だけを入れる (承認がキルスイッチ)
//   NORTIQ_ARTICLES[slug]   est_read_sec / nq_block / related を足す。本文HTMLには slot-mid のマーカーを入れる
//   api/_data/catalog.json  /api/suggest が URL から title・type・タグ・audience・related を引き直すための表
//
// 記事のメタ (audience・related) の取り決めは docs/nq/decisions-2026-09-21.md の3章と5章。
// 記事を理由にビルドを落とさないこと。記事は人がいない時間にも自動公開され、main への push は
// そのまま本番デプロイになる。データの不備は warn にとどめ、NQ_STRICT=1 のときだけ
// 「人が書くファイルの不備」を throw に上げる (記事に由来するものは NQ_STRICT でも warn のまま)。
const NQ_MID_MARKER = '<!--nq-slot-mid-->'; // extra-pages.jsx の ArticleDetailPage が、この文字列で本文を2つに分ける
const NQ_MID_MIN_CHARS = 2000;              // これより短い記事は slot-mid と slot-end が同じ画面に入るので出さない
const NQ_MID_FROM = 0.40;                   // 本文のこの地点より前には置かない (設計書12章 J2)
const NQ_MID_TO = 0.70;
const NQ_MID_AIM = 0.55;
const NQ_END_DEFAULT = 'sg-guidebook';      // slot-end のデフォルト (資料ダウンロードのカード)

// 記事の audience (だれに向けて書かれた記事か)。列挙値で、api/_lib/state.js が着地ページ・閲覧履歴の記事に
// 「対象」として Jev に渡す。ページやカードの audience (catalog-pages.json / blocks.json) は関連度の
// 質問文で、名前は同じでも役割が違う。
// 記事の need は状態に渡さなくなった (Jev がタグをそのまま答え、技術記事を読んだだけの人に
// 「AI導入」のニーズが付いたため)。代わりに、この audience で「発注側の人か、作る側の人か」を伝える。
const NQ_ARTICLE_AUDIENCES = ['発注側向け', '制作側・技術者向け', '求職者向け'];
// audience が無い記事の仮置き。制作側向けと誤ると事業者から提案カードが消えるが、逆の誤りは技術者に
// カードが1枚出るだけなので、安全な側 (発注側向け) に倒す。仮置きした記事は warn で知らせる。
const NQ_ARTICLE_AUDIENCE_DEFAULT = '発注側向け';
// 関連記事の候補数 (設計書13章「記事が増えても回る設計」)。記事ごとにビルド時に結び付けておき、
// 実行時は questions.js がこの中からだけ Jev に関連度を聞き、rules.js が3本を選ぶ。
// 記事が 1,000 本になっても、1回の判定で Jev に渡す質問数 (最大37) は増えない。
const NQ_RELATED_MAX = 12;

// 画面に出すフィールドと字数上限。ここに無いキー (approved_by など内部用) は配信物に入れない。
// 字数は全角半角とも1字 ([...str].length)。
const NQ_COPY_LIMITS = {
  suggest: { eyebrow: 16, title: 28, body: 60, cta: 10 },
  reassure: { answer: 40, note: 60, cta: 16 },
  cta: { text: 22, button: 10 },
  related: { eyebrow: 16 },
};
const NQ_COPY_REQUIRED = { suggest: ['title'], reassure: ['answer'], cta: ['text', 'button'], related: [] };
const NQ_VARIANT_NAMES = {
  suggest: ['default', 'cost', 'schedule', 'trust', 'ai_quality', 'scope'],
  reassure: ['default'],
  cta: ['weak', 'strong'],
  related: ['default'],
};
const NQ_ID_PREFIX = { suggest: 'sg-', reassure: 'rs-', cta: 'ct-', related: 'rl-' };
// slot-next を出してよいページ群 (nq-suggest.jsx の NEXT_TYPES と同じ)
const NQ_NEXT_TYPES = ['service', 'feature', 'solution', 'works', 'trust'];
// 設計書11章の「使わない表現」。docs/nq/copy-sources.md 4章で 0 件を確認した語だけを入れる。
// 「最適」はリンク先のサービス説明 (最適化) として使っているので入れない。
const NQ_BANNED = /必ず|No[.]?\s*1|今だけ|残りわずか|[0-9０-９]\s*(?:倍|×|%|％)|あなた|ご覧になっ|ご訪問|他社|保証/;
const NQ_NEGATION = /でない|ではない|じゃない|以外/;

const nqOwn = (o, k) => !!o && typeof o === 'object' && Object.prototype.hasOwnProperty.call(o, k);
// 中身の入った文字列か。文字列以外は「空」として扱う。String() で丸めると approved_by: false / 0 が
// "false" / "0" になって承認済みに化ける (承認はキルスイッチなので、読めない値は未承認に倒す)。
// api/_lib/data.js の filled() と同じ条件にしてある。
const nqFilled = (s) => typeof s === 'string' && s.trim() !== '';
const nqBaseVariant = (block) => (block && block.kind === 'cta' ? 'weak' : 'default');

function loadNqData() {
  const problems = [];
  const read = (name) => {
    try {
      // メモ帳などで保存すると先頭に BOM が付き、JSON.parse が落ちる
      return JSON.parse(fs.readFileSync(path.join(ROOT, 'data', name), 'utf8').replace(/^\uFEFF/, ''));
    } catch (e) {
      problems.push('data/' + name + ': 読み込めません (' + e.message + ') — このファイルに依る提案は出なくなります。JSON の書式を確認してください。');
      return null;
    }
  };
  const blocksFile = read('blocks.json');
  const pagesFile = read('catalog-pages.json');
  const articlesFile = read('catalog-articles.json');
  const labels = read('nq-labels.json') || {};
  const rules = read('nq-rules.json') || {};
  const config = read('nq-config.json') || {};

  // どのファイルも先頭に "_comment" を持つ。読むキーを決め打ちにして、それ以外は無視する。
  const blocks = blocksFile && Array.isArray(blocksFile.blocks) ? blocksFile.blocks.filter((b) => b && typeof b === 'object') : [];
  const blockById = {};
  for (const b of blocks) {
    if (typeof b.block_id === 'string' && !nqOwn(blockById, b.block_id)) blockById[b.block_id] = b;
  }
  const pages = pagesFile && Array.isArray(pagesFile.pages)
    ? pagesFile.pages.filter((p) => p && typeof p === 'object' && typeof p.url === 'string') : [];
  const articles = {
    category_defaults: (articlesFile && articlesFile.category_defaults) || {},
    overrides: (articlesFile && articlesFile.overrides) || {},
  };

  // 未承認の文言を入れるのはローカルの見た目確認だけ。Vercel と CI では変数が立っていても無視する
  // (env の設定ミス1つで、承認前の下書きが本番に出るのを防ぐ)。
  const wantsUnapproved = process.env.NQ_INCLUDE_UNAPPROVED === '1';
  const onHosted = !!(process.env.VERCEL || process.env.CI);
  if (wantsUnapproved && onHosted) {
    console.warn('  ! NQ_INCLUDE_UNAPPROVED=1 は Vercel / CI では無視します (ローカル確認専用)。承認済みの文言だけを配信します。');
  }
  const includeUnapproved = wantsUnapproved && !onHosted;

  const nq = { problems, blocks, blockById, pages, articles, labels, rules, config, includeUnapproved };
  nq.delivered = nqDeliveredBlocks(nq);
  return nq;
}

// 配信してよい文言だけを残した blocks。条件は api/_lib/data.js の deliverable() と同じにしてある
// (サーバが「ブラウザの持っていないブロック」を返さないようにするため、片方だけ変えないこと)。
//   - variant の承認 = variant 自身 / by_industry の業種 / ブロックのどれかに approved_by が入っている
//   - 基準の文言 (default。cta は weak) が未承認なら、ブロックごと (業種版ごと) 落とす
function nqDeliveredBlocks(nq) {
  const out = {};
  for (const id of Object.keys(nq.blockById)) {
    const b = nq.blockById[id];
    const fields = NQ_COPY_LIMITS[b.kind];
    if (!fields) continue;
    const base = nqBaseVariant(b);
    const pick = (variants, entry) => {
      const vs = {};
      for (const name of Object.keys(variants || {})) {
        const v = variants[name];
        if (!v || typeof v !== 'object') continue;
        const ok = nq.includeUnapproved || nqFilled(v.approved_by) || nqFilled(entry && entry.approved_by) || nqFilled(b.approved_by);
        if (!ok) continue;
        const copy = {};
        for (const f of Object.keys(fields)) if (typeof v[f] === 'string') copy[f] = v[f];
        vs[name] = copy;
      }
      return vs;
    };
    const hasTop = Object.keys(b.variants || {}).length > 0;
    const top = pick(b.variants, null);
    if (hasTop && !top[base]) continue;
    const by = {};
    for (const label of Object.keys(b.by_industry || {})) {
      const entry = b.by_industry[label];
      if (!entry || typeof entry !== 'object') continue;
      const vs = pick(entry.variants, entry);
      if (vs[base]) by[label] = { target_url: entry.target_url || null, variants: vs };
    }
    // sg-solution のようにトップレベルが空のブロックは、業種版が1つも残らなければ入れない
    if (!hasTop && !Object.keys(by).length) continue;
    out[id] = { kind: b.kind, target_url: b.target_url || null, action: b.action || null, selectable: b.selectable === true, variants: top };
    if (Object.keys(by).length) out[id].by_industry = by;
  }
  return out;
}

// 記事・ページの既定ブロックを、クライアントに渡す参照 ('ID' または 'ID@業種') に直す。
// クライアントは記事やページの業種を知らないので、業種で行き先が変わるブロック
// (sg-solution / sg-works) はここで業種まで決めてから渡す。
//   - industry の先頭の業種が配信物の by_industry に在る → 'ID@業種'
//   - 無いが、トップレベルに行き先と文言がある (sg-works → /works) → 'ID'
//   - どちらも無い (sg-solution は業種が決まらないと行き先が無い) → null。呼び出し側が次の候補へ落とす
function resolveNqRef(nq, blockId, industries) {
  const src = nqOwn(nq.blockById, blockId) ? nq.blockById[blockId] : null;
  if (!src) return { ref: null, why: 'unknown' };
  if (!src.by_industry || typeof src.by_industry !== 'object') return { ref: blockId };
  const ind = Array.isArray(industries) && industries.length ? industries[0] : null;
  const live = nqOwn(nq.delivered, blockId) ? nq.delivered[blockId] : null;
  if (ind && live && nqOwn(live.by_industry, ind)) return { ref: blockId + '@' + ind };
  if (src.target_url && Object.keys(src.variants || {}).length > 0) return { ref: blockId };
  if (!ind) return { ref: null, why: 'no-industry' };
  // 業種版が在るのに引けないのは承認待ち。データの不備ではないので警告にしない
  return { ref: null, why: nqOwn(src.by_industry, ind) ? 'unapproved' : 'no-industry-version' };
}

// 記事の拡張メタ。解決順は overrides → category_defaults[category] → category_defaults["*"]。
// 自動公開された記事は overrides に無く、カテゴリも未知でありうる。そのときは "*" で動かす。
// audience は overrides → カテゴリ既定 (未知のカテゴリなら "*") の順で、列挙にある値だけを採る。
// どちらにも無ければ仮置き (audience_placeholder: true。assertNq がまとめて warn する)。
// パイプライン側 (nortiq-pipeline) や eval/tag-articles.js が overrides に書けば、次のビルドから仮置きが外れる。
function nqArticleMeta(nq, a) {
  const defs = nq.articles.category_defaults;
  const ov = nqOwn(nq.articles.overrides, a.slug) && nq.articles.overrides[a.slug] && typeof nq.articles.overrides[a.slug] === 'object'
    ? nq.articles.overrides[a.slug] : {};
  const knownCategory = nqOwn(defs, a.category) && !!defs[a.category] && a.category !== '*';
  const cat = knownCategory ? defs[a.category] : null;
  const star = (nqOwn(defs, '*') && defs['*']) || {};
  const base = cat || star;
  const industry = Array.isArray(ov.industry) ? ov.industry : (Array.isArray(base.industry) ? base.industry : []);
  const need = Array.isArray(ov.need) ? ov.need : (Array.isArray(base.need) ? base.need : []);
  const audienceOf = (o) => (o && NQ_ARTICLE_AUDIENCES.indexOf(o.audience) >= 0 ? o.audience : null);
  const audience = audienceOf(ov) || audienceOf(base);
  let ref = null;
  const skipped = [];
  for (const [from, id] of [['overrides', ov.block_id], ['category_defaults', cat && cat.block_id], ['*', star.block_id]]) {
    if (typeof id !== 'string' || !id) continue;
    const r = resolveNqRef(nq, id, industry);
    if (r.ref) { ref = r.ref; break; }
    skipped.push({ from, id, why: r.why });
  }
  return {
    nq_block: ref, industry, need, knownCategory, skipped, mid_before_h2: ov.mid_before_h2,
    audience: audience || NQ_ARTICLE_AUDIENCE_DEFAULT, audience_placeholder: !audience,
  };
}

// 2026-12: 関連記事の候補の先頭に「同じ話題」の段を足した (docs/blog-exits-2026-12.md)。
// それまでの先頭は「同カテゴリの新着」で、Web制作・技術・AI活用の3カテゴリに記事の95%が入るため、
// 介護記録の記事にも契約の記事にも同じ新着が並んでいた。Search Console (9/17〜12/16) では記事が89本→334本に
// 増えてもクリックは1.4倍で、記事どうしを話題でつなぐ内部リンクがほぼ無かった (本文中の記事→記事リンクは全体で139本)。
// 近さは、題 (重み3)・説明文・見出しに出る語の重なりで測る (TF-IDF の余弦)。日本語は分かち書きできないので
// 文字2つ組、英数字は単語のまま。外部のサービスもモデルも使わないので、同じ入力なら同じ並びになる。
const NQ_TOPIC_MAX = 6;        // 話題の近さで先頭に置く本数
const NQ_TOPIC_MIN_SIM = 0.10; // これ未満は「同じ話題」と見なさない (実記事で確かめた値。下げると無関係な記事が混ざる)
function nqTopicTerms(text) {
  const s = String(text || '').normalize('NFKC').toLowerCase();
  const out = [];
  const re = /[a-z0-9]+|[\u3040-\u30ff\u3400-\u9fff々ー]+/g;
  let m;
  while ((m = re.exec(s))) {
    const t = m[0];
    if (/^[a-z0-9]+$/.test(t)) { if (t.length >= 2 && !/^\d+$/.test(t)) out.push(t); continue; }
    for (let i = 0; i < t.length - 1; i++) out.push(t.slice(i, i + 2));
  }
  return out;
}
// items は { slug, title, desc, heads, noindex }。戻り値は slug → 近い順の slug[] (最大 NQ_TOPIC_MAX 本)。
function nqTopicNeighbors(items) {
  const docs = items.map((a) => {
    const tf = new Map();
    const add = (text, w) => { for (const t of nqTopicTerms(text)) tf.set(t, (tf.get(t) || 0) + w); };
    add(a.title, 3); add(a.desc, 1); add(a.heads, 1);
    return tf;
  });
  const df = new Map();
  for (const tf of docs) for (const t of tf.keys()) df.set(t, (df.get(t) || 0) + 1);
  const N = docs.length;
  const vecs = docs.map((tf) => {
    const v = new Map();
    let n2 = 0;
    for (const [t, c] of tf) {
      const d = df.get(t);
      if (d < 2 || d > N * 0.25) continue; // 1本にしか出ない語は結び付けに使えず、4本に1本以上出る語は話題を分けない
      const w = (1 + Math.log(c)) * Math.log(N / d);
      v.set(t, w);
      n2 += w * w;
    }
    const n = Math.sqrt(n2) || 1;
    for (const [t, w] of v) v.set(t, w / n);
    return v;
  });
  const post = new Map();
  vecs.forEach((v, i) => { for (const [t, w] of v) { if (!post.has(t)) post.set(t, []); post.get(t).push([i, w]); } });
  const out = {};
  vecs.forEach((v, i) => {
    const score = new Map();
    for (const [t, w] of v) for (const [j, w2] of post.get(t)) if (j !== i) score.set(j, (score.get(j) || 0) + w * w2);
    out[items[i].slug] = Array.from(score.entries())
      .filter(([j, sc]) => sc >= NQ_TOPIC_MIN_SIM && !items[j].noindex)
      .sort((x, y) => y[1] - x[1] || x[0] - y[0])
      .slice(0, NQ_TOPIC_MAX)
      .map(([j]) => items[j].slug);
  });
  return out;
}

// 関連記事の候補。記事ごとに最大 NQ_RELATED_MAX 本の slug を、決定的な並びで結び付ける。
//   同じ話題 (topical。近い順) → 同カテゴリ → 同 need (1語でも共通) → 同業種 (同上) → 残り。2段目以降は新着順 (date の降順。同日は BLOG の並び)
// 自分自身と noindex の記事は入れない (noindex は一覧にも出さない記事。components.jsx の listedArticles() と同じ扱い)。
// 実行時は、questions.js がこの並びの各記事に関連度を聞き、rules.js が高い順に3本 (足りなければ先頭から) を選ぶ。
// クライアント (nq-suggest.jsx) は判定が無いとき、先頭3本を既読を除いて出す。旧の「同カテゴリの新着順」と
// 同じ並びが先頭に来るので、判定が無い場面の見た目は変わらない。
// items は BLOG の並びで { slug, category, date, noindex, need, industry }。戻り値は slug → slug[]。
function nqRelatedSlugs(items, topical) {
  const known = new Set(items.filter((a) => !a.noindex).map((a) => a.slug));
  const pool = items
    .map((a, i) => ({ a, i }))
    .filter((x) => !x.a.noindex)
    .sort((x, y) => String(y.a.date || '').localeCompare(String(x.a.date || '')) || x.i - y.i)
    .map((x) => x.a);
  const shares = (xs, ys) => xs.some((w) => ys.indexOf(w) >= 0);
  const out = {};
  for (const cur of items) {
    const picked = [];
    // 同じ話題の段。topical が無い (準備に失敗した) ときは、これまでどおりカテゴリの段から始まる
    for (const slug of ((topical && topical[cur.slug]) || [])) {
      if (picked.length >= NQ_RELATED_MAX) break;
      if (slug !== cur.slug && known.has(slug) && picked.indexOf(slug) < 0) picked.push(slug);
    }
    const tiers = [
      (a) => a.category === cur.category,
      (a) => shares(a.need, cur.need),
      (a) => shares(a.industry, cur.industry),
      () => true,
    ];
    for (const ok of tiers) {
      for (const a of pool) {
        if (picked.length >= NQ_RELATED_MAX) break;
        if (a.slug !== cur.slug && picked.indexOf(a.slug) < 0 && ok(a)) picked.push(a.slug);
      }
    }
    out[cur.slug] = picked;
  }
  return out;
}

// タグ・実体参照・空白を除いた文字数 (est_read_sec と slot-mid の位置決めに使う)
function nqTextLength(html) {
  return html.replace(/<[^>]+>/g, '').replace(/&(?:[a-zA-Z]+|#[0-9]+|#x[0-9a-fA-F]+);/g, '').replace(/\s+/g, '').length;
}

// 本文HTMLの「一番外側にある h2 / h3」の位置を集める。
// 引用 (> ## ...)・リスト・表の中の見出しの前で本文を割ると、前半に閉じていない <blockquote> が残り、
// 後半は閉じタグから始まる。実際に llmo-cited-by-ai-search-implementation は引用の中に h2 を持つ。
// タグの開閉をスタックで追い、何も開いていない位置の見出しだけを候補にする
// (<pre> の中身は marked が &lt; に直すので、タグとしては現れない)。
// 開閉の名前が合わない本文は null を返し、どこにも入れない。実例は llm-guardrail-inhouse-vs-cloud-api で、
// md に生の <Card> が書いてあり、marked の出力が <Card>…<p>…</Card></p> と互い違いになる。ブラウザは
// この </Card> を無視して残りの本文を全部 <card> の中に入れるので、数の上では閉じていても外側ではない。
const NQ_VOID_TAGS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
function nqTopLevelHeadings(html) {
  const found = [];
  const open = [];
  const re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][a-zA-Z0-9-]*)\b[^>]*?(\/?)>/g;
  let m;
  while ((m = re.exec(html))) {
    if (!m[2]) continue; // コメント
    const tag = m[2].toLowerCase();
    if (NQ_VOID_TAGS.has(tag) || m[3]) continue;
    if (m[1]) {
      if (open.pop() !== tag) return null;
      continue;
    }
    if (!open.length && (tag === 'h2' || tag === 'h3')) found.push({ tag, at: m.index });
    open.push(tag);
  }
  return open.length ? null : found;
}

// slot-mid のマーカーを1つだけ入れる。戻り値の how は入れた根拠、why は入れなかった理由。
//   1. overrides の mid_before_h2 (設計書12章 J2 が決めた位置。「一番外側の h2 のうち n 番目 (1始まり) の直前」)。
//      本文の 40% より前を指していたら使わない (記事を25%読んだ時点で判定するので、間に合わなくなる)
//   2. 本文の 40〜70% にある h2 のうち、55% に最も近いもの (同じ近さなら後ろ)
//   3. 該当する h2 が無ければ、同じ規則で h3
function insertNqMidMarker(html, chars, wantH2, where) {
  if (chars < NQ_MID_MIN_CHARS) {
    if (wantH2 != null) {
      console.warn('  ! data/catalog-articles.json の overrides.' + where + ': mid_before_h2 は使いません (本文が ' + chars + '字で、'
        + NQ_MID_MIN_CHARS + '字未満の記事には slot-mid を出さない)');
    }
    return { html, why: 'short' };
  }
  const heads = nqTopLevelHeadings(html);
  if (!heads) return { html, why: 'broken' };
  const ratio = (h) => nqTextLength(html.slice(0, h.at)) / chars;
  const put = (h, how) => ({ html: html.slice(0, h.at) + NQ_MID_MARKER + html.slice(h.at), how, ratio: ratio(h) });

  if (wantH2 != null) {
    const h2s = heads.filter((h) => h.tag === 'h2');
    const h = Number.isInteger(wantH2) && wantH2 >= 1 ? h2s[wantH2 - 1] : null;
    if (h && ratio(h) >= NQ_MID_FROM) return put(h, 'override');
    console.warn('  ! data/catalog-articles.json の overrides.' + where + ': mid_before_h2=' + JSON.stringify(wantH2) + ' は使えません ('
      + (h ? '本文の ' + Math.round(ratio(h) * 100) + '% 地点で、40% より前' : '一番外側の h2 は ' + h2s.length + ' 個')
      + ') — 既定の位置 (40〜70% で 55% に最も近い見出し) に入れます');
  }
  for (const tag of ['h2', 'h3']) {
    let best = null;
    for (const h of heads) {
      if (h.tag !== tag) continue;
      const r = ratio(h);
      if (r < NQ_MID_FROM || r > NQ_MID_TO) continue;
      if (!best || Math.abs(r - NQ_MID_AIM) <= Math.abs(best.r - NQ_MID_AIM)) best = { h, r };
    }
    if (best) return put(best.h, tag);
  }
  return { html, why: 'no-heading' };
}

// /api/suggest 用の catalog。クライアントは URL と列挙値しか送らないので、Jev に渡す title・type・
// タグはサーバがこの表から引き直す。固定ページの audience (関連度の質問文) / summary / block_id など
// 内部用の項目は入れない。記事には audience (列挙値。state.js が「対象」として渡す) と related
// (関連記事の候補 slug。questions.js がこの中からだけ関連度を聞く) を入れる。need は状態に渡さなくなったが、
// J1・J3・レポートが使うので残す。
function buildNqCatalog(nq, articles) {
  const pages = {};
  const list = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []);
  for (const p of nq.pages) {
    pages[p.url] = { title: String(p.title || ''), type: String(p.type || 'other'), industry: list(p.industry), need: list(p.need) };
  }
  for (const a of BLOG) {
    if (!articles[a.slug]) continue; // md が無く、ページとして存在しない
    const m = nqArticleMeta(nq, a);
    pages['/article-' + a.slug] = {
      title: a.title, type: 'article', topic: a.category, industry: list(m.industry), need: list(m.need),
      audience: m.audience, related: list(articles[a.slug].related),
    };
  }
  return { pages };
}

// app.bundle.js の先頭に入れる配信物。形は nq-suggest.jsx と取り決めてある (コントラクト 3.2)。
function buildNqClientData(nq) {
  const flag = (k) => nq.config[k] === true;
  const num = (k) => (typeof nq.rules[k] === 'number' ? nq.rules[k] : undefined);
  const pages = {};
  for (const p of nq.pages) {
    const next = typeof p.default_next === 'string' && p.default_next ? resolveNqRef(nq, p.default_next, p.industry).ref : null;
    pages[p.url.length > 1 ? p.url.replace(/\/+$/, '') : p.url] = { type: String(p.type || 'other'), next };
  }
  const out = {
    config: { enabled: flag('enabled'), ga_events: flag('ga_events'), session_log: flag('session_log'), api: flag('api'), events_api: flag('events_api') },
    rules: {
      client_timeout_ms: num('client_timeout_ms'),
      max_calls_per_session: num('max_calls_per_session'),
      max_shows_per_block: num('max_shows_per_block'),
      history_pages: num('history_pages'),
    },
    blocks: nq.delivered,
    pages,
    end_default: NQ_END_DEFAULT,
  };
  // 未承認の文言が入った bundle の印。build-prerender.js が bundle の1行目でこれを見て、スナップショットを
  // 撮らずに止まる (prerendered/ はコミットされて本番に重ねられ、Vercel / CI のガードを通らないため)。
  // 承認済みのみのビルドには何も足さない — 足すと bundle の中身が変わり、本番の ver が無意味に変わる。
  if (nq.includeUnapproved) out.unapproved = true;
  return out;
}

// nq のデータの検証。初回リリースはすべて warn (NQ_STRICT=1 で throw に上がる)。
// 記事に由来するもの (未知のカテゴリ・BLOG に無い slug) は、NQ_STRICT でも warn のままにする。
// 公開ワーカが記事を足したり統合で消したりするたびに、本番ビルドが落ちるのを避けるため。
function assertNq(nq, fixedRoutes, lpRoutes) {
  const bad = nq.problems.slice(); // 人が書くファイルの不備
  const soft = [];                 // 記事に由来するもの
  const count = (s) => [...String(s)].length;
  const labelSet = (k) => (nq.labels[k] && nq.labels[k].criteria ? new Set(Object.keys(nq.labels[k].criteria)) : null);
  const industries = labelSet('industry');
  const needs = labelSet('need');
  const pageTypes = nq.labels.page_type_labels ? new Set(Object.keys(nq.labels.page_type_labels)) : null;
  const pageUrls = new Set(nq.pages.map((p) => p.url));
  // 記事 audience の列挙は build.js (NQ_ARTICLE_AUDIENCES) と data/nq-labels.json (article_audience.criteria) の2か所に在る。
  // 食い違うと、ここの検査を通った値を api/_lib/data.js の articleAudience() が列挙外として落とし、記事の「対象」が
  // 黙って Jev に渡らなくなる。人が書くファイルの不備なので bad。
  const audienceLabels = labelSet('article_audience');
  if (audienceLabels) {
    const inLabels = [...audienceLabels].sort().join(' / ');
    const inBuild = NQ_ARTICLE_AUDIENCES.slice().sort().join(' / ');
    if (inLabels !== inBuild) {
      bad.push('data/nq-labels.json の article_audience.criteria (' + inLabels + ') が build.js の NQ_ARTICLE_AUDIENCES (' + inBuild
        + ') と食い違っています — どちらかにそろえてください (記事の「対象」が Jev に渡らなくなります)。');
    }
  }
  // ファイルごと読めなかったとき (上の problems で報告済み) に、相手側の全件を「無い」と言わないための目印
  const haveBlocks = nq.blocks.length > 0;
  const havePages = nq.pages.length > 0;
  const checkTags = (where, obj) => {
    for (const [key, set] of [['industry', industries], ['need', needs]]) {
      if (obj[key] == null) continue;
      if (!Array.isArray(obj[key])) { bad.push(where + ': ' + key + ' は配列で書いてください。'); continue; }
      if (!set) continue;
      for (const w of obj[key]) {
        if (!set.has(w)) bad.push(where + ': ' + key + ' の「' + w + '」は data/nq-labels.json に無い語です — ラベルと同じ表記にそろえてください。');
      }
    }
  };

  // ---- data/blocks.json ----
  const B = 'data/blocks.json の ';
  const seen = new Set();
  for (const b of nq.blocks) {
    const id = typeof b.block_id === 'string' ? b.block_id : '';
    if (!id) { bad.push(B + '(block_id なし): block_id を入れてください。'); continue; }
    if (seen.has(id)) { bad.push(B + id + ': block_id が重複しています — 後ろの定義は使われません。どちらかを消してください。'); continue; }
    seen.add(id);
    const limits = NQ_COPY_LIMITS[b.kind];
    if (!limits) { bad.push(B + id + ': kind "' + b.kind + '" は使えません — suggest / reassure / cta / related のどれかにしてください (このブロックは配信されません)。'); continue; }
    if (id.indexOf(NQ_ID_PREFIX[b.kind]) !== 0) {
      bad.push(B + id + ': kind:' + b.kind + ' のブロックは block_id を ' + NQ_ID_PREFIX[b.kind] + ' で始めてください。');
    }
    if (nqFilled(b.audience) && NQ_NEGATION.test(b.audience)) {
      bad.push(B + id + ': audience に否定形が入っています — Jev は指示を文字どおりに読むので、「〜な人向け」の肯定文に書き直してください。');
    }
    if (b.selectable === true && !nqFilled(b.audience)) {
      bad.push(B + id + ': selectable:true なのに audience が空です — Jev への関連度の質問文が作れません。');
    }
    // only_visitor_types: このカードを候補にしてよい訪問者タイプ (任意・サーバ専用。api/_lib/recommend.js が読む)。
    // 綴りがラベルと1字でも違うと、そのカードはだれにも出なくなる。エラーも出ないので、ここで知らせる。
    if (b.only_visitor_types != null) {
      const types = labelSet('visitor_type');
      if (!Array.isArray(b.only_visitor_types) || !b.only_visitor_types.length || b.only_visitor_types.some((w) => typeof w !== 'string')) {
        bad.push(B + id + ': only_visitor_types は文字列の配列 (1つ以上) で書いてください — 制限しないなら項目ごと消します。');
      } else if (types) {
        for (const w of b.only_visitor_types) {
          if (!types.has(w)) bad.push(B + id + ': only_visitor_types の「' + w + '」は data/nq-labels.json の visitor_type に無い語です — このままだと、このカードはだれにも出ません。');
        }
      }
    }
    const base = nqBaseVariant(b);
    // 承認欄は文字列だけ。false / 0 などは nqFilled が未承認に倒すが、黙って落とすと書いた人が
    // 気付けないので知らせる (null と "" は「未承認」の書き方として通す)。
    const checkApproval = (where, o) => {
      if (!o || typeof o !== 'object') return;
      if (o.approved_by != null && typeof o.approved_by !== 'string') {
        bad.push(where + ': approved_by は文字列で書いてください (未承認は "")。' + JSON.stringify(o.approved_by) + ' は未承認として扱います。');
      }
      if (o.approved_at != null && typeof o.approved_at !== 'string') {
        bad.push(where + ': approved_at は文字列 (例 "2026-10-01") で書いてください (未承認は "")。');
      }
    };
    checkApproval(B + id, b);
    const checkTarget = (where, url) => {
      if (url != null && havePages && !pageUrls.has(url)) bad.push(where + ': target_url "' + url + '" が data/catalog-pages.json にありません — URL を直すか、catalog-pages.json にページを足してください。');
    };
    const checkVariants = (where, variants) => {
      const names = Object.keys(variants || {});
      if (!nqOwn(variants, base)) bad.push(where + ': variants.' + base + ' がありません — 基準の文言が無いと配信されません。');
      if (b.kind === 'suggest' && names.filter((n) => n !== 'default').length > 3) {
        bad.push(where + ': default 以外の variant は3つまでです (' + names.join(' / ') + ')。');
      }
      for (const name of names) {
        if (NQ_VARIANT_NAMES[b.kind].indexOf(name) < 0) {
          bad.push(where + ': variants.' + name + ' は kind:' + b.kind + ' で使えない名前です — 使えるのは ' + NQ_VARIANT_NAMES[b.kind].join(' / ') + '。');
        }
        const v = variants[name] || {};
        checkApproval(where + ': variants.' + name, v);
        for (const f of Object.keys(limits)) {
          const at = where + ': variants.' + name + '.' + f;
          if (v[f] == null || v[f] === '') {
            if (NQ_COPY_REQUIRED[b.kind].indexOf(f) >= 0) bad.push(at + ' が空です — この文言が無いと表示が成り立ちません。');
            continue;
          }
          if (typeof v[f] !== 'string') { bad.push(at + ' は文字列で書いてください。'); continue; }
          if (count(v[f]) > limits[f]) bad.push(at + ' が' + limits[f] + '字を超えています (' + count(v[f]) + '字) — 文言を短くしてください。');
          if (NQ_BANNED.test(v[f])) bad.push(at + ' に、使わない表現 (設計書11章) が入っています: 「' + v[f].match(NQ_BANNED)[0] + '」');
          if ((f === 'cta' || f === 'button') && /[→➔»>＞]/.test(v[f])) bad.push(at + ' に矢印が入っています — 矢印は表示側が付けます。');
        }
      }
    };
    const hasTop = Object.keys(b.variants || {}).length > 0;
    const hasBy = Object.keys(b.by_industry || {}).length > 0;
    if (hasTop || !hasBy) {
      checkVariants(B + id, b.variants);
      if (b.target_url == null && b.kind !== 'related' && b.action !== 'contact') {
        bad.push(B + id + ': target_url がありません — 行き先の無いブロックは描画されません。');
      }
    }
    checkTarget(B + id, b.target_url);
    for (const label of Object.keys(b.by_industry || {})) {
      const where = B + id + ' の by_industry.' + label;
      const entry = b.by_industry[label] || {};
      if (industries && !industries.has(label)) bad.push(where + ': data/nq-labels.json の industry に無い語です — ラベルと同じ表記にそろえてください。');
      if (!nqFilled(entry.target_url)) bad.push(where + ': target_url がありません。');
      checkApproval(where, entry);
      checkTarget(where, entry.target_url);
      checkVariants(where, entry.variants);
    }
  }
  if (haveBlocks && !nqOwn(nq.blockById, NQ_END_DEFAULT)) {
    bad.push(B + NQ_END_DEFAULT + ': slot-end のデフォルトに使うブロックがありません — 記事末尾のカードが出なくなります。');
  }

  // ---- data/catalog-pages.json ----
  const P = 'data/catalog-pages.json の ';
  const blockKnown = (id) => !haveBlocks || nqOwn(nq.blockById, id);
  const dupUrl = new Set();
  for (const p of nq.pages) {
    const where = P + p.url;
    if (dupUrl.has(p.url)) bad.push(where + ': url が重複しています。');
    dupUrl.add(p.url);
    if (pageTypes && !pageTypes.has(p.type)) bad.push(where + ': type "' + p.type + '" は data/nq-labels.json の page_type_labels に無い値です。');
    checkTags(where, p);
    if (p.summary != null && count(p.summary) > 60) bad.push(where + ': summary が60字を超えています (' + count(p.summary) + '字)。');
    if (p.suggestable === true && !nqFilled(p.audience)) bad.push(where + ': suggestable:true なのに audience が空です — 「〜な人向け」の肯定文を1文入れてください。');
    if (nqFilled(p.audience) && NQ_NEGATION.test(p.audience)) bad.push(where + ': audience に否定形が入っています — 肯定文に書き直してください。');
    if (p.block_id != null && !blockKnown(p.block_id)) bad.push(where + ': block_id "' + p.block_id + '" が data/blocks.json にありません。');
    if (haveBlocks && (p.suggestable === true) !== (p.block_id != null && blockKnown(p.block_id))) {
      bad.push(where + ': suggestable と block_id が食い違っています — suggestable:true は「このページを勧めるブロックが blocks.json に在る」ページだけです。');
    }
    if (p.default_next != null && haveBlocks) {
      const nb = nqOwn(nq.blockById, p.default_next) ? nq.blockById[p.default_next] : null;
      if (!nb) {
        bad.push(where + ': default_next "' + p.default_next + '" が data/blocks.json にありません。');
      } else {
        if (NQ_NEXT_TYPES.indexOf(p.type) < 0) bad.push(where + ': default_next を持てるのは type が ' + NQ_NEXT_TYPES.join(' / ') + ' のページだけです (このページでは表示されません)。');
        if (nb.selectable !== true) bad.push(where + ': default_next "' + p.default_next + '" は selectable:false のブロックです。');
        const ind = Array.isArray(p.industry) && p.industry.length ? p.industry[0] : null;
        const entry = ind && nqOwn(nb.by_industry, ind) ? nb.by_industry[ind] : null;
        const to = (entry && entry.target_url) || nb.target_url || null;
        if (to === p.url) bad.push(where + ': default_next "' + p.default_next + '" の行き先がこのページ自身です。');
        if (!to) bad.push(where + ': default_next "' + p.default_next + '" は、このページの industry では行き先が決まりません (業種版が無い) — 何も表示されません。');
      }
    }
  }
  if (nq.pages.length && fixedRoutes) {
    const must = fixedRoutes.map((id) => (id === 'top' ? '/' : '/' + id))
      .concat(['/sitemap', '/quick-diagnosis'], (lpRoutes || []).map((r) => '/' + r));
    for (const url of must) {
      if (!pageUrls.has(url)) bad.push(P + url + ': ページが載っていません — build.js の SITEMAP_ROUTES にページを足したら、ここにも1件足してください。');
    }
    const known = new Set(must);
    for (const p of nq.pages) {
      if (!known.has(p.url)) bad.push(P + p.url + ': build.js のルート一覧 (SITEMAP_ROUTES と、noindex でない lp/) に無い URL です — 消したページなら、ここからも消してください。');
    }
  }

  // ---- data/catalog-articles.json ----
  const A = 'data/catalog-articles.json の ';
  const defs = nq.articles.category_defaults;
  if (!nqOwn(defs, '*')) bad.push(A + 'category_defaults: "*" (どのカテゴリにも当たらない記事の既定) がありません。');
  const checkArticleEntry = (where, e) => {
    if (!e || typeof e !== 'object') { bad.push(where + ': オブジェクトで書いてください。'); return; }
    if (e.block_id != null && !blockKnown(e.block_id)) bad.push(where + ': block_id "' + e.block_id + '" が data/blocks.json にありません — この指定は無視して次の既定に落とします。');
    checkTags(where, e);
    if (e.summary != null && count(e.summary) > 60) bad.push(where + ': summary が60字を超えています (' + count(e.summary) + '字)。');
    if (e.mid_before_h2 != null && !(Number.isInteger(e.mid_before_h2) && e.mid_before_h2 >= 1)) {
      bad.push(where + ': mid_before_h2 は1以上の整数 (本文の n 番目の h2) で書いてください。');
    }
    // 列挙外の audience は state.js が「対象」として Jev にそのまま渡してしまうので、ここで止める
    // (書いた人の不備なので bad。値は無視して次の既定か仮置きに落ちる)。
    if (e.audience != null && NQ_ARTICLE_AUDIENCES.indexOf(e.audience) < 0) {
      bad.push(where + ': audience ' + JSON.stringify(e.audience) + ' は使えません — ' + NQ_ARTICLE_AUDIENCES.join(' / ')
        + ' のどれかにしてください (この指定は無視して次の既定に落とします)。');
    }
  };
  for (const c of Object.keys(defs)) checkArticleEntry(A + 'category_defaults.' + c, defs[c]);
  const slugs = new Set(BLOG.map((a) => a.slug));
  for (const slug of Object.keys(nq.articles.overrides)) {
    checkArticleEntry(A + 'overrides.' + slug, nq.articles.overrides[slug]);
    if (!slugs.has(slug)) soft.push(A + 'overrides.' + slug + ': build.js の BLOG に無い slug です — 統合・削除した記事なら、この行も消してください。');
  }
  const unknownCats = {};
  const audiencePlaceholder = [];
  for (const a of BLOG) {
    const m = nqArticleMeta(nq, a);
    if (!m.knownCategory) (unknownCats[a.category] = unknownCats[a.category] || []).push(a.slug);
    if (m.audience_placeholder) audiencePlaceholder.push(a.slug);
    // 業種が決まらずに既定へ落ちた記事のうち、overrides に人が書いたものだけ知らせる。
    // カテゴリ既定が sg-solution (業種別) で industry が空の記事が "*" に落ちるのは取り決めどおりで、
    // 自動公開のたびに警告が増えるだけになる。承認待ち (unapproved) と、上で報告済みの unknown も数えない。
    const fell = m.skipped.filter((s) => s.why === 'no-industry' || s.why === 'no-industry-version');
    if (fell.length && nqOwn(nq.articles.overrides, a.slug)) {
      soft.push(A + 'overrides.' + a.slug + ': ' + fell[0].id + ' は industry の先頭の業種で行き先を決めますが、'
        + (fell[0].why === 'no-industry' ? 'industry が空です' : '「' + m.industry[0] + '」の業種版がありません')
        + ' — ' + (m.nq_block || '(なし)') + ' に落としました。');
    }
  }
  for (const c of Object.keys(unknownCats)) {
    soft.push(A + 'category_defaults: カテゴリ「' + c + '」の既定がありません (' + unknownCats[c].length + '本: ' + unknownCats[c].slice(0, 3).join(', ')
      + (unknownCats[c].length > 3 ? ' ほか' : '') + ') — "*" の既定で動かしています。カテゴリを足すなら category_defaults に1行足してください。');
  }
  // audience の仮置きは記事1本ごとに出さず、まとめて1行にする (自動公開のたびに未設定の記事が増えるため)。
  // 記事に由来するので NQ_STRICT でも warn のまま。仮置きは安全な側 (発注側向け) なので公開は止めない。
  if (audiencePlaceholder.length) {
    soft.push(A + 'audience が無い記事 ' + audiencePlaceholder.length + '本を「' + NQ_ARTICLE_AUDIENCE_DEFAULT + '」で仮置きしています ('
      + audiencePlaceholder.slice(0, 3).join(', ') + (audiencePlaceholder.length > 3 ? ' ほか' : '')
      + ') — overrides か category_defaults に audience (' + NQ_ARTICLE_AUDIENCES.join(' / ') + ') を書くか、eval/tag-articles.js で付けてください。');
  }

  for (const msg of soft.concat(bad)) console.warn('  ! ' + msg);
  if (bad.length && process.env.NQ_STRICT === '1') {
    throw new Error('次ページ提案 (nq) のデータに ' + bad.length + ' 件の不備があります (NQ_STRICT=1) — 上の「!」の行を直してください。'
      + ' 1件目: ' + bad[0]);
  }
  return { bad: bad.length, soft: soft.length };
}

marked.setOptions({ gfm: true, breaks: false, headerIds: false, mangle: false });

function buildArticles(nq) {
  const out = {};
  const mid = { override: 0, h2: 0, h3: 0, short: 0, 'no-heading': 0, broken: 0 };
  const nqMetaBySlug = {}; // 関連記事の候補 (need / industry で結び付ける) に使う
  const headsBySlug = {};  // 同上 (話題の近さを見出しでも測る)
  for (const a of BLOG) {
    const mdPath = path.join(ROOT, 'content', 'blog', a.slug + '.md');
    if (!fs.existsSync(mdPath)) { console.warn(`  ! missing ${a.slug}.md`); continue; }
    let md = fs.readFileSync(mdPath, 'utf8');
    assertNoDraftScaffolding(a, md);
    warnArticleLayoutRisks(a, md);
    // Drop the leading H1 (we render title/meta from the manifest in the page header).
    // Tolerate CRLF line endings — on Windows checkouts (core.autocrlf=true) the
    // markdown is \r\n, and `.` doesn't match \r, so a plain \n+ would never match
    // and the H1 would leak into the body (duplicate heading).
    md = md.replace(/^\s*#\s+.+(?:\r?\n)+/, '');
    md = normalizeArticleComponents(a, md);
    headsBySlug[a.slug] = (md.match(/^#{2,3}[ \t]+.+$/gm) || []).map((h) => h.replace(/^#+[ \t]+/, '')).join(' ');
    const parsed = fixUnparsedStrong(marked.parse(md));
    // 次ページ提案 (nq) 用。est_read_sec は「じっくり読んだか」の判定に使う推定読了秒数 (本文文字数÷10)。
    // 表示用の read ('5 min') とは合わない値なので、混ぜて使わないこと。
    // nq_block は slot-mid のデフォルトの提案ブロック ('ID' または 'ID@業種')。
    const chars = nqTextLength(parsed);
    let nqBlock = null;
    let html = parsed;
    try {
      const nqMeta = nqArticleMeta(nq, a);
      nqMetaBySlug[a.slug] = nqMeta;
      const placed = insertNqMidMarker(parsed, chars, nqMeta.mid_before_h2, a.slug);
      mid[placed.how || placed.why]++;
      if (placed.why === 'broken') {
        console.warn('  ! content/blog/' + a.slug + '.md: 本文HTMLのタグの開閉が合いません (md に生のHTML/JSXが残っている可能性) — slot-mid は入れません');
      }
      nqBlock = nqMeta.nq_block;
      html = placed.html;
    } catch (e) {
      // 提案が出ないだけで記事は読める。自動公開された記事1本のために本番ビルドを落とさない
      console.warn('  ! content/blog/' + a.slug + '.md: 次ページ提案 (nq) の準備に失敗しました (' + e.message + ') — この記事は提案なしで出します');
    }
    // updated は改修 (refit) で本文を書き換えたときにパイプラインが入れる更新日。
    // date は初出の公開日で改修しても変えないため、鮮度は updated 側で伝える。
    html = insertTopicCta(html, a);
    out[a.slug] = { slug: a.slug, title: a.title, category: a.category, date: a.date, updated: a.updated || '', read: a.read, img: a.img, supervised: !!a.supervised, desc: a.desc || '', noindex: !!a.noindex, est_read_sec: Math.round(chars / 10), nq_block: nqBlock, html };
  }
  const placedCount = mid.override + mid.h2 + mid.h3;
  const skippedCount = mid.short + mid['no-heading'] + mid.broken;
  console.log('  → slot-mid: ' + placedCount + '本に挿入 (h2 ' + mid.h2 + ' / h3 ' + mid.h3 + ' / mid_before_h2 指定 ' + mid.override + ') / '
    + skippedCount + '本は無し (' + NQ_MID_MIN_CHARS + '字未満 ' + mid.short + ' / 40〜70%に見出しなし ' + mid['no-heading']
    + ' / HTMLの開閉が不整合 ' + mid.broken + ')');

  // 関連記事の候補 (related)。全記事が出そろってから結び付ける (md の無い記事は候補にも入れない)。
  // nq の準備に失敗した記事はタグ無しとして扱い、カテゴリと新着順だけで結び付ける。
  // 既存のフィールドは変えず、related を後ろに足すだけ (articles.js の形は extra-pages.jsx などが読む)。
  const relItems = BLOG.filter((a) => out[a.slug]).map((a) => {
    const m = nqMetaBySlug[a.slug] || {};
    return { slug: a.slug, category: a.category, date: a.date, noindex: !!a.noindex, need: m.need || [], industry: m.industry || [],
      title: a.title, desc: a.desc || '', heads: headsBySlug[a.slug] || '' };
  });
  // 話題の近さの計算は記事の文面に依存する。失敗しても関連記事が旧来の並びに戻るだけなので、ビルドは止めない
  let topical = null;
  try { topical = nqTopicNeighbors(relItems); }
  catch (e) { console.warn('  ! 関連記事: 話題の近さを計算できませんでした (' + e.message + ') — カテゴリと新着順で結び付けます'); }
  const related = nqRelatedSlugs(relItems, topical);
  let relatedTotal = 0;
  for (const slug of Object.keys(out)) {
    out[slug].related = related[slug] || [];
    relatedTotal += out[slug].related.length;
  }
  console.log('  → 本文の案内: ' + (Object.keys(topicCtaCounts).sort().map((k) => k.replace(/^article-|-cta$/g, '') + ' ' + topicCtaCounts[k]).join(' / ') || 'なし'));
  const n = Object.keys(out).length;
  console.log('  → related: ' + n + '本の記事に関連記事の候補を最大 ' + NQ_RELATED_MAX + '本ずつ (平均 '
    + (n ? (relatedTotal / n).toFixed(1) : '0') + '本)');
  if (topical) {
    const tc = Object.keys(out).map((slug) => (topical[slug] || []).length);
    console.log('  → related: うち同じ話題の記事は平均 ' + (tc.reduce((x, y) => x + y, 0) / (tc.length || 1)).toFixed(1)
      + '本 (0本の記事 ' + tc.filter((c) => c === 0).length + ')');
  }
  return out;
}

// セキュリティの記事は読者の関心と /security の内容が直接つながるのに、案内が本文の後半にしか無かった。
// Clarity (2026-10〜11): 「中小企業のサイバー攻撃被害割合」はPCの半数近くが本文の25%までに離脱し、
// 本文77%の位置の案内に届くのは約15%、案内のクリックは26表示で0。
// md ではなくここで入れるのは、パイプラインの改稿 (refit) で本文が書き換わっても案内が残るようにするため。
// 全記事には入れない (slot-mid を本文の40%より前に置かないのは設計上の決定で、これはテーマが合う記事だけの例外)。
const SECURITY_ARTICLE_SLUGS = new Set([
  'sme-cyber-attack-statistics',
  'website-vulnerability-contract-maintenance-scope',
  'website-vulnerability-report-statistics',
  'homepage-security-measures-sme',
  'homepage-renewal-security-cost',
  'website-security-measures-new-business-impact',
  'website-security-requirements-rfq',
  'supply-chain-security-assessment-scheme',
  'ipa-security-guideline-smb',
]);
const SECURITY_ARTICLE_CTA = '<aside class="article-topic-cta" data-banner="article-security-cta">'
  + '<p class="article-topic-cta__title">自社サイトの弱点、外から確認できます</p>'
  + '<p class="article-topic-cta__body">無料のセキュリティ外形チェックから始められます。毎日の脆弱性診断と、見つけた弱点の修正・再診断までを月額でお任せいただけます。</p>'
  + '<a class="article-topic-cta__link" href="/security">脆弱性診断・セキュリティ保守を見る →</a>'
  + '</aside>';
// 2026-11: ホームページそのものがテーマの記事 (Web制作・SEO・マーケティング) には、無料診断の案内を同じ位置に入れる。
// GA4 (90日): 記事は着地の約4割を占めるのに、記事から問い合わせ・診断に進んだ記録が無い。
// 記事を読んでいる人にとって「自分のサイトはどうか」をその場で確かめられる入口で、連絡先は要らない。
// AI活用・DX・技術などの記事には入れない (テーマが合う記事だけ、という方針は変えない)。セキュリティの記事は上の案内を優先する。
const DIAGNOSTIC_ARTICLE_CATEGORIES = new Set(['Web制作', 'SEO', 'マーケティング']);
const DIAGNOSTIC_ARTICLE_CTA = '<aside class="article-topic-cta" data-banner="article-diagnostic-cta">'
  + '<p class="article-topic-cta__title">あなたのホームページは、いま何点ですか？</p>'
  + '<p class="article-topic-cta__body">URLを入れるだけで、SEO・セキュリティ設定・表示速度・AI対応をその場で採点します。登録は不要、無料です。</p>'
  + '<a class="article-topic-cta__link" href="/diagnostic">ホームページを無料診断する →</a>'
  + '</aside>';
// 2026-12: 記事の話題ごとに、案内の行き先を分けた (docs/blog-exits-2026-12.md)。
// GA4 (12/4〜12/17): 記事に着地した検索流入 75 セッションから、問い合わせは 0 件。
// 本文リンクは無料診断 468本・資料 259本・料金 203本に集まり、/dx へは 0本だった。
// 検収・見積・契約の記事を読んでいる人にホームページの採点を勧めても、用が合わない。
// 題に出る語で話題を見分け、その人がいま持っている用に合う入口を1つだけ出す (上から順に、最初に合ったもの)。
// 題で見分けるのは、記事が人のいない時間に自動公開されても行き先が決まるようにするため (slug の一覧は保守されない)。
const articleCta = (id, title, body, href, label) => '<aside class="article-topic-cta" data-banner="' + id + '">'
  + '<p class="article-topic-cta__title">' + title + '</p>'
  + '<p class="article-topic-cta__body">' + body + '</p>'
  + '<a class="article-topic-cta__link" href="' + href + '">' + label + ' →</a>'
  + '</aside>';
// 無料ツールがそのまま答えになる話題。ツールの中身は docs/tools-2026-11.md の表と合わせてある。
const TOOL_ARTICLE_CTAS = [
  { re: /(在庫|実地|帳簿|商品).*棚卸|棚卸.*(差異|在庫|実査|表)/, id: 'stocktake',
    title: '帳簿と実地の数を貼るだけで、差異表が出ます',
    body: '棚卸差異チェックは無料・登録不要です。品番ごとの差異と金額、棚卸表（A4・CSV）までその場で作れます。', label: '棚卸差異チェックを使う' },
  { re: /タイムカード|勤怠|残業時間/, id: 'timecard',
    title: '出退勤の時刻を貼るだけで、残業時間まで集計できます',
    body: 'タイムカード集計は無料・登録不要です。法定内・時間外・深夜・休日の区分で集計し、A4とCSVで出せます。', label: 'タイムカード集計を使う' },
  { re: /日報/, id: 'daily-report',
    title: '今日の日報を、その場で作れます',
    body: '作業日報メーカーは無料・登録不要です。実働時間の計算つきのA4日報と、LINE・メール用の文面が出ます。', label: '作業日報メーカーを使う' },
  { re: /シフト表|シフト管理/, id: 'shift-table',
    title: '1週間のシフト表を、その場で作れます',
    body: 'シフト表メーカーは無料・登録不要です。人別の時間と、人数が足りない日まで確かめられます。', label: 'シフト表メーカーを使う' },
  { re: /出面/, id: 'work-days',
    title: '1か月の出面表を、その場で作れます',
    body: '出面表メーカーは無料・登録不要です。現場別の人工の集計まで、A4とCSVで出せます。', label: '出面表メーカーを使う' },
  { re: /消し込み|消込/, id: 'payment-match',
    title: '請求と入金の一覧を貼るだけで、照合表が出ます',
    body: '入金消し込み照合は無料・登録不要です。未入金と金額違いを洗い出し、確認用の文面まで作れます。', label: '入金消し込み照合を使う' },
  { re: /(生成AI|AI).*(社内ルール|利用ルール|顧客情報を入力|入力してよいか)/, id: 'ai-risk',
    title: '自社のAI利用ルール、12問で雛形まで出せます',
    body: '社内AI利用リスク診断は無料・連絡先不要です。答えに合わせた利用ルールの雛形が、その場で手に入ります。', label: 'AI利用リスク診断を使う' },
  { re: /二重入力|転記|手作業|属人化したExcel|Excel管理/, id: 'manual-cost',
    title: 'その手作業に、年間いくらかかっているか',
    body: '手作業コスト計算機は無料・連絡先不要です。回数と時間を入れると、年間の人件費と、自動化した場合の目安が出ます。', label: '手作業コスト計算機を使う' },
];
// いま困っている人 (改ざん・証明書切れ・ドメイン失効・更新の停止)。行き先はスポット復旧の窓口。
const RESCUE_ARTICLE_RE = /改ざん|復旧|乗っ取り|証明書.*(期限|切れ)|期限切れ|ドメイン.*(失効|廃止)|サポート終了|WordPress.*(更新漏れ|止ま)|表示されない|届かない/;
const RESCUE_ARTICLE_CTA = articleCta('article-rescue-cta',
  'いま、表示や更新で困っている場合',
  '改ざん・証明書切れ・ドメインの失効・更新の停止など、他社が作ったサイトでも状況の確認からお受けします。作業の内容と金額は、着手の前にお伝えします。',
  '/rescue', 'サイトのスポット復旧を相談する');
// 他社の見積書や契約書案を手に持っている人。行き先は見積・契約のセカンドオピニオン (無料)。
const SECOND_OPINION_ARTICLE_RE = /見積|検収|契約|提案書|相見積|納期|遅延|仕様変更|追加費用|著作権|ソースコード|準委任|請負|契約不適合|瑕疵|発注書|RFP|要件定義/;
const SECOND_OPINION_ARTICLE_CTA = articleCta('article-second-opinion-cta',
  '手元の見積書・契約書案を、第三者の目で確認できます',
  '他社から受け取った見積書・提案書・契約書案を送っていただければ、範囲と工数の妥当性、あとから費用が増えやすい箇所を無料でコメントします。',
  '/second-opinion', '見積・契約のセカンドオピニオン（無料）');
const SUBSIDY_ARTICLE_RE = /補助金|助成金/;
const SUBSIDY_ARTICLE_CTA = articleCta('article-subsidy-cta',
  '補助金を使う前提で、相談できます',
  '対象になりそうな制度と経費の範囲を、発注の前に一緒に確認します。採択を保証するものではありません。',
  '/subsidy', '補助金の活用について見る');
const ESTIMATE_ARTICLE_RE = /費用|相場|料金|いくら|予算|維持費/;
const ESTIMATE_ARTICLE_CTA = articleCta('article-estimate-cta',
  '自社の場合の概算を、1分で出せます',
  '6つの質問に答えると、費用の幅・内訳・期間の目安がその場で出ます。連絡先の入力は要りません。',
  '/tools/estimate', '概算見積ツールを使う');
// 業務システムの記事 (技術・DX 観察記) で、上のどれにも当たらないもの。
const DX_ARTICLE_CATEGORIES = new Set(['技術', 'DX 観察記']);
const DX_ARTICLE_CTA = articleCta('article-dx-cta',
  '要件が固まる前の段階から、相談できます',
  '「こんなものは作れる？」という段階で構いません。1つの業務だけを数画面で作るお試し開発から始められます。',
  '/dx', '業務システム・AI開発を見る');
function topicCtaFor(article) {
  if (article.noindex) return '';
  if (SECURITY_ARTICLE_SLUGS.has(article.slug)) return SECURITY_ARTICLE_CTA;
  const title = String(article.title || '');
  for (const t of TOOL_ARTICLE_CTAS) {
    if (t.re.test(title)) return articleCta('article-tool-cta-' + t.id, t.title, t.body, '/tools/' + t.id, t.label);
  }
  if (RESCUE_ARTICLE_RE.test(title)) return RESCUE_ARTICLE_CTA;
  if (SUBSIDY_ARTICLE_RE.test(title)) return SUBSIDY_ARTICLE_CTA;
  if (SECOND_OPINION_ARTICLE_RE.test(title)) return SECOND_OPINION_ARTICLE_CTA;
  if (ESTIMATE_ARTICLE_RE.test(title)) return ESTIMATE_ARTICLE_CTA;
  if (DIAGNOSTIC_ARTICLE_CATEGORIES.has(article.category)) return DIAGNOSTIC_ARTICLE_CTA;
  if (DX_ARTICLE_CATEGORIES.has(article.category)) return DX_ARTICLE_CTA;
  return '';
}
// 2つ目の見出しの直前 (本文の冒頭を読んだ位置) に入れる。見出しが足りない記事には入れない。
const topicCtaCounts = {};
function insertTopicCta(html, article) {
  const cta = topicCtaFor(article);
  if (!cta) return html;
  const bid = (/data-banner="([^"]+)"/.exec(cta) || [])[1] || '?';
  topicCtaCounts[bid] = (topicCtaCounts[bid] || 0) + 1;
  const heads = nqTopLevelHeadings(html);
  if (!heads || heads.length < 2) return html;
  const at = heads[1].at;
  return html.slice(0, at) + cta + html.slice(at);
}

function rmrf(p) {
  if (!fs.existsSync(p)) return;
  // Empty the directory's contents instead of removing the directory itself —
  // on Windows the working directory may be locked while a static-file server
  // process holds an inode handle, but its children can usually still be deleted.
  if (fs.statSync(p).isDirectory()) {
    for (const entry of fs.readdirSync(p)) {
      const child = path.join(p, entry);
      try {
        fs.rmSync(child, { recursive: true, force: true });
      } catch {
        /* ignore — best effort */
      }
    }
  } else {
    fs.rmSync(p, { force: true });
  }
}

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

// Small UI icons we never want to resize/recompress (kept pixel-perfect & tiny).
const ICON_SKIP = new Set(['nortiq-fav.png', 'nortiq-icon.png', 'nortiq-mark.png']);
const RASTER_EXT = new Set(['.png', '.jpg', '.jpeg']);

// Recursively collect raster image paths under dir, skipping the vendor/ JS folder.
function collectRasterImages(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'vendor') continue; // vendor/ holds JS, not images
      collectRasterImages(full, acc);
    } else if (RASTER_EXT.has(path.extname(entry.name).toLowerCase())) {
      acc.push(full);
    }
  }
  return acc;
}

function rasterBytes(files) {
  let total = 0;
  for (const f of files) {
    try { total += fs.statSync(f).size; } catch { /* ignore */ }
  }
  return total;
}

function humanBytes(n) {
  if (n >= 1024 * 1024) return (n / (1024 * 1024)).toFixed(1) + 'MB';
  if (n >= 1024) return (n / 1024).toFixed(1) + 'KB';
  return n + 'B';
}

// Walk dist/assets, downscale oversized rasters to <=1600px wide, and re-encode
// PNG/JPEG in place — only keeping the result when it actually saves bytes.
async function optimizeImages(assetsDir) {
  if (!fs.existsSync(assetsDir)) return;
  const files = collectRasterImages(assetsDir);
  const before = rasterBytes(files);
  for (const file of files) {
    const base = path.basename(file);
    if (ICON_SKIP.has(base)) continue;
    // assets/banners/ (2026-10 納品のバナー) と、静的LPの納品画像 (assets/lp/<lp>/banners, figures) は触らない。
    // WebP は納品のまま、srcset 用の縮小版と JPEG のフォールバックはリポジトリに入れてある
    // (再生成が要るなら docs/site-refresh-2026-10.md)。ここで 1600px に縮めたり WebP を作り直すと、
    // PC の 1400px 幅 (2倍密度) で文字入りのバナー・説明図がぼやける。
    if (file.split(path.sep).some((seg) => seg === 'banners' || seg === 'figures')) continue;
    const ext = path.extname(file).toLowerCase();
    try {
      // Read into a Buffer first — sharp can't reliably read & overwrite the
      // same path within one pipeline.
      const buffer = fs.readFileSync(file);
      const original = buffer.length;
      const meta = await sharp(buffer).metadata();
      const oversized = !!(meta.width && meta.width > 1600);
      const sized = (p) => (oversized ? p.resize({ width: 1600, withoutEnlargement: true }) : p);
      // Re-encode the same format in place (only when it saves bytes).
      let pipeline = sized(sharp(buffer));
      pipeline = ext === '.png'
        ? pipeline.png({ compressionLevel: 9, palette: true, quality: 80 })
        : pipeline.jpeg({ quality: 80, mozjpeg: true });
      const out = await pipeline.toBuffer();
      if (out.length < original) {
        fs.writeFileSync(file, out);
      }
      // Emit a WebP sibling for <picture> progressive enhancement.
      const webpBuf = await sized(sharp(buffer)).webp({ quality: 78 }).toBuffer();
      fs.writeFileSync(file.replace(/\.(png|jpe?g)$/i, '.webp'), webpBuf);
      // 480px 幅の WebP も出す (srcset 用)。トップのヒーロー背景「作品の壁」は 1 列 300px 前後の表示なので、
      // 1600px 幅 (60〜140KB) ではなくこちら (10〜20KB) を読む (top-page.jsx VScrollCol)。
      if (meta.width && meta.width >= 960) {
        const smallBuf = await sharp(buffer).resize({ width: 480, withoutEnlargement: true }).webp({ quality: 78 }).toBuffer();
        fs.writeFileSync(file.replace(/\.(png|jpe?g)$/i, '-480.webp'), smallBuf);
      }
    } catch (e) {
      console.warn(`  ! image opt skipped ${path.relative(assetsDir, file)}: ${e.message}`);
    }
  }
  const after = rasterBytes(files);
  console.log(`  → image opt: ${humanBytes(before)} -> ${humanBytes(after)}`);
}

async function compileJsx(file) {
  const src = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const out = babel.transformSync(src, {
    filename: file,
    presets: [['@babel/preset-react', { runtime: 'classic' }]],
    babelrc: false,
    configFile: false,
    sourceType: 'script',
  });
  return out.code;
}

async function build() {
  console.log('• cleaning dist/');
  fs.mkdirSync(DIST, { recursive: true });
  rmrf(DIST);

  console.log('• compiling JSX → JS');
  const compiled = [];
  for (const f of JSX_FILES) {
    const code = await compileJsx(f);
    compiled.push({ file: f.replace(/\.jsx$/, '.js'), code, name: f });
    console.log(`  - ${f} → ${f.replace(/\.jsx$/, '.js')}`);
  }

  console.log('• bundling into single app.bundle.js');
  // Concatenate so we ship a single minified bundle instead of 8 separate files.
  // Each module is wrapped in an IIFE-equivalent block; since the originals were
  // already loaded as plain <script> tags at top level, we keep that semantic.
  const bundleSrc = compiled
    .map(({ name, code }) => `/* ===== ${name} ===== */\n${code}`)
    .join('\n\n');

  console.log('• minifying bundle');
  // mangle は既定 (toplevel: false) のままにすること。各 JSX は同じグローバルスコープを共有し、
  // NQ / NqSlot / ROUTES / navProps などをファイルをまたいでトップレベルの名前で参照している。
  const minified = await minify(bundleSrc, {
    compress: { passes: 2 },
    mangle: true,
    format: { comments: false },
  });
  if (minified.error) throw minified.error;

  // 次ページ提案 (nq) の配信物を bundle の先頭に入れる。別ファイルにしないのは、ver のハッシュ
  // (app.bundle.js / articles.js / styles.css) に自動で入り、文言や承認を変えたときに
  // 「prerendered/ が古い」の警告が働くようにするため。terser を通さず JSON のまま置くので、
  // 何が配信されているかを bundle の1行目で確かめられる。
  console.log('• loading data/*.json (次ページ提案)');
  const nq = loadNqData();
  const nqClient = buildNqClientData(nq);
  const nqBlockCount = Object.keys(nqClient.blocks).length;
  console.log(`  → window.NORTIQ_NQ: 配信ブロック ${nqBlockCount}/${nq.blocks.length} (${nq.includeUnapproved ? '未承認を含む' : '承認済みのみ'}) / ページ ${Object.keys(nqClient.pages).length}`);
  if (nq.includeUnapproved) {
    console.warn('');
    console.warn('  !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!');
    console.warn('  !! NQ_INCLUDE_UNAPPROVED=1 — 未承認の文言を bundle に入れています (ローカル確認専用)。');
    console.warn('  !! この dist/ をデプロイしないこと。確認が済んだら、変数なしで node build.js をやり直す。');
    console.warn('  !! npm run build:full / node build-prerender.js を実行しないこと (未承認の文言が prerendered/ に焼き込まれる)。');
    console.warn('  !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!');
    console.warn('');
  }
  const bundleCode = 'window.NORTIQ_NQ=' + JSON.stringify(nqClient) + ';\n' + minified.code;

  fs.writeFileSync(path.join(DIST, 'app.bundle.js'), bundleCode, 'utf8');
  const sizeKB = (Buffer.byteLength(bundleCode, 'utf8') / 1024).toFixed(1);
  console.log(`  → dist/app.bundle.js (${sizeKB} KB)`);

  console.log('• rendering blog articles (markdown → html)');
  const articles = buildArticles(nq);
  // 記事本文 (html) は articles.js から外し、1記事1ファイルに分割する。
  // 以前は全73本の本文を1つの articles.js (1.5MB) に固めてトップページを含む
  // 全ページで読み込んでいた。記事1本を読むために他72本の本文が付いてくる状態。
  // articles.js にはメタデータだけを残す (ルート登録・記事一覧・関連記事・
  // meta description / JSON-LD は全てメタデータだけで足りる)。
  // related (関連記事の候補、1記事あたり最大12本) も本文ファイルへ移す。使うのは記事ページだけなのに、
  // 全ページで読む articles.js の4割を占めていた (219本で約97KB)。
  const meta = {};
  const bodies = {};
  const relatedBySlug = {};
  for (const [slug, a] of Object.entries(articles)) {
    const { html, related, ...rest } = a;
    meta[slug] = rest;
    bodies[slug] = html;
    relatedBySlug[slug] = related || [];
  }
  const articlesJs = 'window.NORTIQ_ARTICLES = ' + JSON.stringify(meta) + ';';
  fs.writeFileSync(path.join(DIST, 'articles.js'), articlesJs, 'utf8');
  // Also drop a copy at project root so the Babel dev HTML can load it.
  fs.writeFileSync(path.join(ROOT, 'articles.js'), articlesJs, 'utf8');
  const BODIES_DIR = path.join(DIST, 'articles');
  fs.mkdirSync(BODIES_DIR, { recursive: true });
  let bodyBytes = 0;
  for (const [slug, html] of Object.entries(bodies)) {
    const js = '(window.NORTIQ_ARTICLE_HTML=window.NORTIQ_ARTICLE_HTML||{})['
      + JSON.stringify(slug) + ']=' + JSON.stringify(html) + ';'
      + '(window.NORTIQ_ARTICLE_RELATED=window.NORTIQ_ARTICLE_RELATED||{})['
      + JSON.stringify(slug) + ']=' + JSON.stringify(relatedBySlug[slug]) + ';';
    fs.writeFileSync(path.join(BODIES_DIR, slug + '.js'), js, 'utf8');
    bodyBytes += Buffer.byteLength(js, 'utf8');
  }
  console.log(`  → dist/articles.js (${Object.keys(meta).length} articles, メタのみ ${(Buffer.byteLength(articlesJs, 'utf8') / 1024).toFixed(1)} KB)`);
  console.log(`  → dist/articles/*.js (本文 ${Object.keys(bodies).length} ファイル, 計 ${(bodyBytes / 1024).toFixed(1)} KB)`);

  // /api/suggest が require する catalog。dist/ ではなく api/_data/ に出す (Function は dist/ を読めない。
  // アンダースコア始まりのディレクトリは Vercel の Function にならない)。生成物なので .gitignore 済み。
  // dist/ に出さないのは、公開URLで中身を読めるようにしないため。
  const nqCatalog = buildNqCatalog(nq, articles);
  const NQ_API_DATA = path.join(ROOT, 'api', '_data');
  fs.mkdirSync(NQ_API_DATA, { recursive: true });
  fs.writeFileSync(path.join(NQ_API_DATA, 'catalog.json'), JSON.stringify(nqCatalog), 'utf8');
  console.log(`  → api/_data/catalog.json (${Object.keys(nqCatalog.pages).length} ページ: 記事 ${Object.keys(articles).length} + 固定ページ・LP ${nq.pages.length})`);

  console.log('• copying styles.css (minified)');
  // csso で空白・コメントだけ落とす (restructure: false — 宣言の並べ替えはしない。カスケードの順序が変わると
  // 見た目が変わりうる)。約 165KB → 125KB。Vercel が brotli 圧縮したあとでも転送量が数 KB 減り、
  // ブラウザの解析が速くなる。ソースの styles.css はそのまま (読みやすさ優先)。
  {
    const raw = fs.readFileSync(path.join(ROOT, 'styles.css'), 'utf8');
    let css = raw;
    try {
      css = csso.minify(raw, { restructure: false, comments: false }).css;
    } catch (e) {
      console.warn('  ! css minify skipped: ' + e.message);
    }
    fs.writeFileSync(path.join(DIST, 'styles.css'), css, 'utf8');
    console.log(`  → dist/styles.css (${(raw.length / 1024).toFixed(1)} KB → ${(css.length / 1024).toFixed(1)} KB)`);
  }

  console.log('• copying assets/');
  copyDir(path.join(ROOT, 'assets'), path.join(DIST, 'assets'));

  // showcase/ — 実績ショーケースサイト (自己完結の静的HTML群)。
  // 同一ドメイン (/showcase/<name>/) で配信し、実績カードのサイト内モーダルから
  // iframe 表示する。本体と検索上で競合しないよう、HTML には noindex を注入する。
  const SHOWCASE = path.join(ROOT, 'showcase');
  if (fs.existsSync(SHOWCASE)) {
    const dest = path.join(DIST, 'showcase');
    copyDir(SHOWCASE, dest);
    const injectNoindex = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, entry.name);
        if (entry.isDirectory()) { injectNoindex(p); continue; }
        if (!/\.html?$/i.test(entry.name)) continue;
        let html = fs.readFileSync(p, 'utf8');
        if (!/name=["']robots["']/i.test(html)) {
          html = html.replace(/<head([^>]*)>/i, '<head$1>\n<meta name="robots" content="noindex, nofollow">');
          fs.writeFileSync(p, html);
        }
      }
    };
    injectNoindex(dest);
    console.log('• copied showcase/ (noindex injected)');
  }

  console.log('• optimizing dist/assets images');
  await optimizeImages(path.join(DIST, 'assets'));

  // Dedicated 1200x630 Open Graph / Twitter share image.
  try {
    await sharp(path.join(ROOT, 'assets', 'nortiq-hero-bg.png'))
      .resize(1200, 630, { fit: 'cover', position: 'centre' })
      .png({ quality: 82 })
      .toFile(path.join(DIST, 'assets', 'og-image.png'));
  } catch (e) {
    console.warn('  ! og-image generation skipped: ' + e.message);
  }

  console.log('• emitting dist/index.html');
  // Cache-busting version token — appended to local asset URLs so each deploy
  // forces browsers to fetch fresh files instead of serving a stale bundle.
  // アセットのキャッシュバスター。
  // 以前は Date.now() だったため、内容が同じでもビルドのたびに値が変わり、
  // プリレンダ済みHTML (ローカル/CIのビルド時に生成) とデプロイ時に生成される
  // app.html とで ?v= が食い違っていた。実害として、静的HTMLとReact描画で
  // 実績数字が違う (27社+ → 30社+ に切り替わる) 状態が本番で発生していた。
  // 内容から導出すれば、同じ内容のビルドは必ず同じ値になる。
  const ver = (() => {
    const h = crypto.createHash('sha256');
    for (const f of ['app.bundle.js', 'articles.js', 'styles.css']) {
      h.update(fs.readFileSync(path.join(DIST, f)));
    }
    return h.digest('hex').slice(0, 10);
  })();
  const SITE = 'https://nortiqlab.com';
  // 2026-12: 「システム開発」を入れた。それまで <head> (title・description・構造化データ) に「システム開発」が1語も無く、
  // 本文でもメニューの中だけだった (docs/seo-clarity-2026-12.md)。app.jsx の ROUTES.top.title / DEFAULT_DESC と同じ文にする。
  const TITLE = '京都のWeb制作・システム開発・AI導入｜Nortiq Labs';
  const DESC = '京都のWeb制作・業務システム開発・AI導入の会社です。オリジナルデザインのホームページ制作、予約・在庫・受発注などの業務システム開発、AIチャットボット導入・DX支援まで、全国にオンラインで対応。初回相談無料・営業日24時間以内に返信します。';
  const OG_IMAGE = SITE + '/assets/og-image.png';
  // twitter:site は ORG_SAME_AS の X のURLから作る (アカウントを変えたら両方が変わる)。X のURLが無ければ出さない。
  const TWITTER_SITE = (() => { const u = ORG_SAME_AS.find((x) => /^https:\/\/(x|twitter)\.com\/[A-Za-z0-9_]+$/.test(x)); return u ? '@' + u.split('/').pop() : ''; })();

  // --- Analytics & conversion tracking ----------------------------------------
  // Paste your real IDs here, then rebuild. Until they are filled in, NO tag is
  // emitted — the build ships clean (no requests to a non-existent property, no
  // console noise). Format check is strict so a half-filled placeholder stays off.
  //   GA4_ID                Google Analytics 4 measurement ID   → "G-XXXXXXXXXX"
  //   GADS_ID               Google Ads conversion ID            → "AW-XXXXXXXXXX"
  //   GADS_LABEL_CONTACT    Ads conversion label — 問い合わせフォーム送信
  //   GADS_LABEL_DIAGNOSTIC Ads conversion label — 無料診断 CTA クリック
  const GA4_ID = 'G-EYTD1TWR7T';
  const GADS_ID = 'AW-18196602845';
  const GADS_LABEL_CONTACT = '5xS_CISo9MEdEN2_6ORD'; // 問い合わせフォーム送信（広告タグ） 2026-11-29 作成
  const GADS_LABEL_DIAGNOSTIC = '';
  const looksReal = (v, re) => typeof v === 'string' && re.test(v) && !/X{4,}/.test(v);
  const GA4_ON = looksReal(GA4_ID, /^G-[A-Z0-9]{6,}$/);
  const GADS_ON = looksReal(GADS_ID, /^AW-[0-9]{6,}$/);
  const sendTo = (label) => (GADS_ON && label && !/X{4,}/.test(label)) ? `'${GADS_ID}/${label}'` : 'null';
  const loaderId = GA4_ON ? GA4_ID : (GADS_ON ? GADS_ID : '');
  // gtag.js 本体 (約190KB) は DOMContentLoaded 後に読む (2026-10)。
  // <head> で async にしていたときは、モバイルで React の起動 (defer) と gtag の初期化が同じ主スレッドを
  // 取り合い、操作可能になるのが遅れていた (Lighthouse: サードパーティのブロック 約0.9秒)。
  // defer のスクリプトは DOMContentLoaded より前に実行されるので、gtag はその後になる。
  // dataLayer と gtag() は先に用意するので、読み込み前の gtag('config') / イベントは失われない
  // (gtag.js が来た時点でまとめて送られる。page_view は 1〜2秒遅れて計測される)。
  // Microsoft Clarity (ヒートマップ・セッション録画。GA4 連携済み)。PR #18 (feat/clarity-conv-banners) から取り込み。
  //   CLARITY_ID  Clarity プロジェクトID (設定 > 概要)。空にすればタグを出さない。
  // gtag と同じく全ページ共通の <head> (index.html / app.html / 静的LP / 404) に入る。本体は、訪問者の最初の操作
  // (スクロール・タップ・キー入力) か、読み込み完了の6秒後の早いほうで読む (2026-11-30。広告LPの表示直後に主スレッドを
  // 取り合わせないため。操作せず6秒以内に離れた訪問は録画されない。訪問数は GA4 で見る)。
  // clarity() の呼び出しはキューに積まれるので読み込み前でも失われない。
  // プリレンダ時は build-prerender.js が clarity.ms への通信を止める (訪問者ではないため)。
  const CLARITY_ID = 'z2wvw7aod2';
  const CLARITY_ON = looksReal(CLARITY_ID, /^[a-z0-9]{8,}$/);
  // 自分のアクセスの除外。Clarity の IP 除外は回線が変わると効かない (スマホ・日米の移動)。
  // 自分の端末で一度 https://nortiqlab.com/?nq_internal=1 を開くと、そのブラウザでは以後 GA4 と Clarity を読まない。
  // 解除は ?nq_internal=0。外部の訪問者には何も保存しない (パラメータ付きで開いたときだけ書く)。
  // 2つ目のスクリプトは、営業メールのリンク (utm_source=outbound) から来た人の訪問の記録 (api/outbound-visit.js)。
  // 開いただけのリンクスキャナを数えないよう、操作があったときか20秒表示されたときに1回だけ送る。自分のアクセスは送らない。
  // 開いて3秒以内の操作は数えない（スキャナは開いた直後にスクロールする。2026-11-20 に Clarity で1秒の記録を確認）。
  // 日本国外からの訪問は api/outbound-visit.js が suspect にする。
  const internalHead = `
  <script>
    (function(){try{var q=location.search;
      if(/[?&]nq_internal=1(&|$)/.test(q))localStorage.setItem('nq_internal','1');
      if(/[?&]nq_internal=0(&|$)/.test(q))localStorage.removeItem('nq_internal');
      window.__NQ_INTERNAL__=localStorage.getItem('nq_internal')==='1';}catch(e){}})();
    (function(){try{if(window.__NQ_INTERNAL__)return;var p=new URLSearchParams(location.search),id=p.get('utm_content');
      if(p.get('utm_source')!=='outbound'||!/^[0-9a-f]{8}$/.test(id||''))return;
      var sent=false,t0=Date.now(),ev=['scroll','pointerdown','keydown'];
      function send(){if(sent)return;sent=true;ev.forEach(function(e){removeEventListener(e,on,true)});
        navigator.sendBeacon('/api/outbound-visit',JSON.stringify({id:id,path:location.pathname}));}
      function on(){if(Date.now()-t0>=3000)send();}
      ev.forEach(function(e){addEventListener(e,on,{capture:true,passive:true})});
      setTimeout(function(){if(document.visibilityState==='visible')send();},20000);}catch(e){}})();
  </script>`;
  const clarityHead = CLARITY_ON ? `
  <!-- Microsoft Clarity — heatmaps & session recordings (本体は、最初の操作か、読み込み完了の6秒後に読む) -->
  <script>
    (function(c,l,a,r,i){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
    if(c.__NQ_INTERNAL__)return;
    var done=false,ev=['pointerdown','keydown','scroll','touchstart'];
    function go(){if(done)return;done=true;ev.forEach(function(e){c.removeEventListener(e,go,true)});
      var t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;l.head.appendChild(t);}
    function arm(){setTimeout(go,6000);}
    ev.forEach(function(e){c.addEventListener(e,go,{capture:true,passive:true})});
    if(l.readyState==='complete'){arm();}else{c.addEventListener('load',arm);}})(window, document, "clarity", "script", "${CLARITY_ID}");
  </script>` : '';
  const analyticsHead = internalHead + (loaderId ? `
  <!-- Google tag (gtag.js) — GA4 + Google Ads conversion tracking (本体は DOMContentLoaded 後に読む) -->
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());${GA4_ON ? `\n    gtag('config', '${GA4_ID}');` : ''}${GADS_ON ? `\n    gtag('config', '${GADS_ID}', { allow_enhanced_conversions: true });` : ''}
    window.NORTIQ_CONV = { contact: ${sendTo(GADS_LABEL_CONTACT)}, diagnostic: ${sendTo(GADS_LABEL_DIAGNOSTIC)} };
    (function(){if(window.__NQ_INTERNAL__)return;var s=document.createElement('script');s.async=true;s.fetchPriority='low';s.src='https://www.googletagmanager.com/gtag/js?id=${loaderId}';
      // 表示を先に済ませる (Clarity 2026-12-13: /lp/system のスマホで表示に3〜4秒)。最初の操作か、読み込み完了の1.5秒後の早い方で読む。
      // 計測の命令は dataLayer に積まれているので、読んだ時点でまとめて送られる。
      var done=false,ev=['pointerdown','keydown','scroll','touchstart'];
      function go(){if(done)return;done=true;ev.forEach(function(e){window.removeEventListener(e,go,true)});document.head.appendChild(s);}
      ev.forEach(function(e){window.addEventListener(e,go,{capture:true,passive:true})});
      // サンクスページはコンバージョンを送るページなので、待たずに読む (すぐ閉じられても送れるように)
      if(location.pathname.indexOf('/thanks')===0){if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',go);}else{go();}}
      else if(document.readyState==='complete'){setTimeout(go,1500);}else{window.addEventListener('load',function(){setTimeout(go,1500)});}})();
  </script>` : `
  <!-- Analytics off: set GA4_ID / GADS_ID (+ conversion labels) in build.js to emit gtag.js. -->`) + clarityHead;

  const FAQ_QA = [
    { q: 'Nortiq Labs はどんな会社ですか？', a: `京都を拠点に、中小企業向けのホームページ制作、業務システム開発、AI導入を行う会社です。登記上の商号は NORTIQLAB株式会社です。これまで${NORTIQ_STATS.clients}社の制作・支援実績があります（2025年に京都で事業を開始、2026年7月に法人設立）。` },
    { q: 'Web制作の費用はどれくらいですか？', a: 'オリジナルデザインのWeb制作は30万円から承っています。ページ数・機能・要件に応じてお見積もりし、公開後の運用・改善まで伴走します。' },
    { q: 'AIチャットボットは導入できますか？', a: 'はい。WordPress連携のAI投稿アシスタントをはじめ、問い合わせ対応やブログ更新を自動化するAIチャットボットの導入を、実装の中身まで説明しながら支援します。' },
    { q: '補助金は活用できますか？', a: 'IT導入補助金などの活用を視野に入れた DX 投資のご相談を承っています。なお、補助金申請の手続きサポート（登録 IT 導入支援事業者としての対応）は現在準備中です。' },
    { q: '対応している業種は？', a: `クリニック・医療、不動産、建築・工務店、人材、小売/EC、インフラ・製造、AIスタートアップなど、${NORTIQ_STATS.industries}業種以上の制作・支援実績があります。` },
    { q: '制作後のサポートはありますか？', a: '公開して終わりにはせず、運用・改善まで継続して伴走します。お問い合わせには営業日24時間以内にご返信します。' },
    { q: '全国対応していますか？', a: 'はい。オンラインを中心に、全国のお客様に対応しています。' },
  ];
  const ORG_ADDRESS = { '@type': 'PostalAddress', addressCountry: 'JP', postalCode: '604-0012', addressRegion: '京都府', addressLocality: '京都市中京区', streetAddress: '竪大恩寺町751 シュデン二条201' };
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization', '@id': SITE + '/#org', name: 'Nortiq Labs', legalName: 'NORTIQLAB株式会社', url: SITE + '/',
        logo: SITE + '/assets/nortiq-mark.png', image: OG_IMAGE, description: DESC,
        foundingDate: '2026-07-07', email: 'info@nortiqlab.com',
        identifier: { '@type': 'PropertyValue', propertyID: '法人番号', value: '6130001082671' },
        address: ORG_ADDRESS,
        areaServed: { '@type': 'Country', name: 'Japan' },
        alternateName: ['ノーティックラボ', '株式会社ノーティックラボ', 'NORTIQLAB'],
        ...(ORG_SAME_AS.length ? { sameAs: ORG_SAME_AS } : {}),
        knowsAbout: ['Web制作', '業務システム開発', 'AIチャットボット', 'DX', '機械学習', 'SEO', 'LP制作 / LPO', '業務自動化', 'データ分析'],
      },
      { '@type': 'WebSite', '@id': SITE + '/#website', name: 'Nortiq Labs', url: SITE + '/', publisher: { '@id': SITE + '/#org' }, inLanguage: 'ja' },
      // ProfessionalService は LocalBusiness の一種で、Google は name と address を必須にしている。以前は address も image も
      // @id も無かった (2026-12)。電話番号は本サイトに載せていないので入れない (載せているのは広告LPの運営会社欄だけ)。
      {
        '@type': 'ProfessionalService', '@id': SITE + '/#service', name: 'Nortiq Labs', url: SITE + '/',
        image: OG_IMAGE, logo: SITE + '/assets/nortiq-mark.png', description: DESC, email: 'info@nortiqlab.com',
        address: ORG_ADDRESS, areaServed: { '@type': 'Country', name: 'Japan' },
        priceRange: 'Web制作 30万円〜 / 業務システムのお試し開発 30万円〜（税別）',
        serviceType: ['ホームページ制作', '業務システム開発', 'AIチャットボット導入', 'DX・ML実装', '補助金活用のDX導入相談'],
        parentOrganization: { '@id': SITE + '/#org' },
      },
      // FAQPage は出力しない。Googleは2026年6月にFAQリッチリザルトを廃止したため、
      // マークアップしても表示上の利得が無く、ペイロードが増えるだけになる。
      // FAQ自体は本文に残す (AI検索=LLMOと網羅性のため)。
      // Organization / WebSite / ProfessionalService / BreadcrumbList は維持する。
    ],
  }).replace(/</g, '\\u003c');
  // Production-mode React (smaller, faster) — no Babel runtime in the browser.
  const html = `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">${analyticsHead}
  <title>${TITLE}</title>
  <meta name="description" content="${DESC}">
  <link rel="canonical" href="${SITE}/">
  <link rel="icon" href="assets/nortiq-fav.png" type="image/png">
  <link rel="apple-touch-icon" href="assets/nortiq-icon.png">
  <meta name="theme-color" content="#E60012">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Nortiq Labs">
  <!-- 記事ルートでは app.jsx が og:type を article に変え、下の2つに日付を入れる。
       setMetaContent は既存要素しか書き換えないため、空のまま置いておく必要がある -->
  <meta property="article:published_time" content="">
  <meta property="article:modified_time" content="">
  <meta property="og:title" content="${TITLE}">
  <meta property="og:description" content="${DESC}">
  <meta property="og:url" content="${SITE}/">
  <meta property="og:image" content="${OG_IMAGE}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Nortiq Labs｜京都のWeb制作・システム開発・AI導入">
  <meta property="og:locale" content="ja_JP">
  <meta name="twitter:card" content="summary_large_image">
${TWITTER_SITE ? `  <meta name="twitter:site" content="${TWITTER_SITE}">\n` : ''}  <meta name="twitter:title" content="${TITLE}">
  <meta name="twitter:description" content="${DESC}">
  <meta name="twitter:image" content="${OG_IMAGE}">
  <link rel="stylesheet" href="styles.css?v=${ver}">${FONTS_HEAD}
  <script type="application/ld+json">${jsonLd}</script>
  <!-- defer: この2本 (計約139KB) は head にあって描画をブロックしていた。
       ページの初期表示はプリレンダ済みHTMLで完結するのでJSを待つ必要がない。
       defer は文書順に実行されるため react → react-dom → articles.js →
       app.bundle.js の順序は保たれる。 -->
  <script src="assets/vendor/react.production.min.js?v=${ver}" defer></script>
  <script src="assets/vendor/react-dom.production.min.js?v=${ver}" defer></script>
</head>
<body>
  <div id="app"></div>
  <script src="articles.js?v=${ver}" defer></script>
  <script src="app.bundle.js?v=${ver}" defer></script>
</body>
</html>
`;
  fs.writeFileSync(path.join(DIST, 'index.html'), withCsp(html), 'utf8');
  // Clean SPA shell kept as the rewrite fallback target, so routes that are NOT
  // pre-rendered don't inherit the (pre-rendered) home's body content. The
  // prerendered overlay below overwrites index.html but never app.html.
  // Strip the home canonical so non-prerendered routes don't appear to
  // canonicalize to "/" in raw HTML — the client adds the correct one per route.
  const SPA_SHELL = withCsp(html).replace(/\s*<link rel="canonical"[^>]*>/, '');
  fs.writeFileSync(path.join(DIST, 'app.html'), SPA_SHELL, 'utf8');

  // lp/ — 静的なサービスLP (Reactアプリの外で完結する自己完結HTML)。
  // lp/<route>/index.html を dist/<route>/index.html に配置する。
  //   {{ANALYTICS}} → 本体と同じ gtag スニペット (GA4 / Google Ads / NORTIQ_CONV)
  //   {{V}}         → LPアセット (assets/lp/**) の内容ハッシュ。/assets/ は immutable
  //                    キャッシュなので、css/js を更新したら ?v= が変わって再取得される。
  // sitemap には LP_ROUTES として載せる。
  const LP_DIR = path.join(ROOT, 'lp');
  const LP_ROUTES = [];
  if (fs.existsSync(LP_DIR)) {
    const lpAssetsDir = path.join(ROOT, 'assets', 'lp');
    const lpVer = (() => {
      const h = crypto.createHash('sha256');
      const walk = (dir) => {
        if (!fs.existsSync(dir)) return;
        for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
          const p = path.join(dir, e.name);
          if (e.isDirectory()) walk(p);
          else if (/.(css|js)$/i.test(e.name)) { h.update(path.relative(ROOT, p)); h.update(fs.readFileSync(p)); }
        }
      };
      walk(lpAssetsDir);
      return h.digest('hex').slice(0, 10);
    })();
    const walkLp = (dir) => {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) { walkLp(p); continue; }
        const rel = path.relative(LP_DIR, p).split(path.sep).join('/');
        const dest = path.join(DIST, rel);
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        if (!/.html?$/i.test(e.name)) { fs.copyFileSync(p, dest); continue; }
        const html = fs.readFileSync(p, 'utf8')
          .replace(/{{ANALYTICS}}/g, analyticsHead.trim())
          .replace(/{{V}}/g, lpVer);
        fs.writeFileSync(dest, withCsp(html), 'utf8');
        if (e.name === 'index.html' && !/name=["']robots["'][^>]*noindex/i.test(html)) {
          LP_ROUTES.push(path.posix.dirname(rel));
        }
      }
    };
    walkLp(LP_DIR);
    console.log(`• copied lp/ → dist/ (${LP_ROUTES.length} page(s), assets ?v=${lpVer})`);
  }

  console.log('• emitting robots.txt + sitemap.xml');
  fs.writeFileSync(path.join(DIST, 'robots.txt'),
    `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`, 'utf8');
  const SITEMAP_ROUTES = [
    'top', 'web', 'chatbot', 'phone-ai', 'dx', 'works', 'voice', 'support', 'pricing',
    // /diagnosis は /diagnostic に統合し301 (検索意図が同一で共食いしていた)
    'subsidy', 'guidebook', 'column', 'company', 'staff', 'recruit',
    'news', 'diagnostic', 'product-vetonet', 'product-wpchat', 'product-tennis',
    'feature-cms', 'feature-lpo', 'feature-recruit', 'feature-analytics',
    'works-clinic', 'works-realty', 'works-build', 'works-hr', 'works-retail',
    'works-infra', 'works-ai', 'solution-clinic', 'solution-realty',
    'solution-build', 'solution-hr', 'solution-retail',
    'works-lp-corp', 'works-lp-recruit', 'works-lp-ec', 'works-video',
    'privacy', 'terms', 'privacy-handling',
    // 静的サービスLP (lp/ 配下。上のコピー処理で収集)
    ...LP_ROUTES,
    // /sitemap は meta robots が noindex。noindex のURLを sitemap.xml に載せると
    // 「登録したのに除外されました」という矛盾したシグナルになるため出さない。
    // /quick-diagnosis も同様 (ツールページなので noindex 運用)。
    ...BLOG.filter((b) => !b.noindex).map((b) => 'article-' + b.slug),
  ];
  // lastmod は記事だけに出す。
  //
  // 以前は全URLにビルド実行日を入れていたため、記事を1本も触っていなくても毎ビルドで
  // 全URLの lastmod が今日になっていた。lastmod が一貫して不正確なサイトでは
  // Google はこの値自体を無視するので、「既存記事を改修して鮮度を回復する」という
  // 運用の更新シグナルが届かなくなる。
  // 記事は updated (改修日) を優先し、無ければ date (初出日) を使う。
  // 固定ページは正確な更新日を持たないため lastmod を出さない (嘘の日付を書かない)。
  // changefreq / priority は Google が利用しないため出力しない。
  const articleLastmod = new Map(
    BLOG.map((b) => ['article-' + b.slug, String(b.updated || b.date).replace(/\./g, '-')]),
  );
  const sitemapUrls = SITEMAP_ROUTES.map((id) => {
    const loc = id === 'top' ? `${SITE}/` : `${SITE}/${id}`;
    const lastmod = articleLastmod.get(id);
    return `  <url><loc>${loc}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`;
  }).join('\n');
  fs.writeFileSync(path.join(DIST, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n`
    + `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`
    + sitemapUrls + '\n'
    + `</urlset>\n`, 'utf8');

  // 次ページ提案 (nq) のデータ検証。固定ルートと LP の一覧がここで確定するので、この位置で呼ぶ
  // (ページを足したのに data/catalog-pages.json へ足し忘れた、を拾うため)。
  console.log('• checking data/*.json (次ページ提案)');
  const nqFixedRoutes = SITEMAP_ROUTES.filter((id) => LP_ROUTES.indexOf(id) < 0 && id.indexOf('article-') !== 0);
  const nqChecked = assertNq(nq, nqFixedRoutes, LP_ROUTES);
  console.log(`  → 不備 ${nqChecked.bad} 件 / 記事まわりの注意 ${nqChecked.soft} 件` + (nqChecked.bad ? ' (NQ_STRICT=1 でビルドを止められる)' : ''));

  // IndexNow検証キー: リポジトリ直下の indexnow-key.txt (キー文字列1行) があれば
  // dist/<key>.txt を配置する (新記事公開時のBing系への通知に使用。送信はパイプライン側)
  const indexnowKeyPath = path.join(ROOT, 'indexnow-key.txt');
  if (fs.existsSync(indexnowKeyPath)) {
    const indexnowKey = fs.readFileSync(indexnowKeyPath, 'utf8').trim();
    if (indexnowKey) {
      fs.writeFileSync(path.join(DIST, indexnowKey + '.txt'), indexnowKey, 'utf8');
      console.log('• emitting IndexNow key file');
    }
  }

  console.log('• emitting 404.html');
  fs.writeFileSync(path.join(DIST, '404.html'), withCsp(`<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">${analyticsHead}
<meta name="robots" content="noindex, follow">
<title>ページが見つかりません (404) — Nortiq Labs</title>
<link rel="icon" href="/assets/nortiq-fav.png">
<link rel="stylesheet" href="/styles.css">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONTS_URL}">
<style>
  .nf-wrap{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:40px 20px;font-family:'Noto Sans JP',system-ui,sans-serif;background:#fff;color:#1a1a1a}
  .nf-box{max-width:560px;text-align:center}
  .nf-code{font-size:64px;font-weight:800;letter-spacing:.05em;margin:0;color:hsl(354,92%,45%)}
  .nf-title{font-size:22px;font-weight:700;margin:12px 0 8px}
  .nf-lede{font-size:15px;line-height:1.8;color:#555;margin:0 0 28px}
  .nf-links{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}
  .nf-links a{display:inline-block;padding:12px 22px;border-radius:10px;text-decoration:none;font-weight:700;font-size:14px}
  .nf-primary{background:hsl(354,92%,45%);color:#fff}
  .nf-ghost{border:1px solid #ddd;color:#1a1a1a}
</style>
</head>
<body>
<div class="nf-wrap"><div class="nf-box">
  <p class="nf-code">404</p>
  <h1 class="nf-title">お探しのページが見つかりませんでした</h1>
  <p class="nf-lede">URL が変更されたか、削除された可能性があります。下記からお探しの情報にお進みください。</p>
  <div class="nf-links">
    <a class="nf-primary" href="/">トップへ戻る</a>
    <a class="nf-ghost" href="/works">制作実績を見る</a>
    <a class="nf-ghost" href="/diagnostic">無料サイト診断</a>
  </div>
</div></div>
<script>
  // The page_view for this hit lands under the 404 URL, which alone doesn't say
  // where the dead link came from. This event carries the broken path + referrer
  // so GA4 can list which links to fix.
  try {
    if (typeof gtag === 'function') {
      gtag('event', 'page_not_found', {
        broken_path: location.pathname + location.search,
        referrer: document.referrer || '(direct)',
      });
    }
  } catch (e) {}
</script>
</body>
</html>
`), 'utf8');

  // Overlay committed pre-rendered route snapshots onto dist/ (if present).
  // Chromium can't run in the Vercel build container, so snapshots are generated
  // by CI (.github/workflows/prerender.yml) and committed to prerendered/; here we
  // just copy them in. Skipped automatically when prerendered/ is absent → pure SPA.
  // ローカルで再生成してコミットしない (docs/nq/implementation-contract.md 0章5)。
  const PRERENDERED = path.join(ROOT, 'prerendered');
  if (fs.existsSync(PRERENDERED)) {
    let pages = 0;
    const overlay = (src, dest) => {
      for (const e of fs.readdirSync(src, { withFileTypes: true })) {
        if (e.name === 'README.md') continue;
        const s = path.join(src, e.name);
        const d = path.join(dest, e.name);
        if (e.isDirectory()) { fs.mkdirSync(d, { recursive: true }); overlay(s, d); }
        else { fs.copyFileSync(s, d); if (e.name === 'index.html') pages++; }
      }
    };
    overlay(PRERENDERED, DIST);
    console.log(`• overlaid prerendered/ → dist/ (${pages} page(s))`);
    // ver は内容から導出しているので、スナップショット側の ?v= が今回のビルドと
    // 食い違う = prerendered/ が古い。古いまま配信すると、クローラとJS無効環境には
    // 前回の内容が、ブラウザには今回の内容が届く (中身が食い違う) 状態になる。
    const snapshot = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
    const snapVer = (snapshot.match(/styles[.]css[?]v=([a-z0-9]+)/) || [])[1];
    // 未承認モード (NQ_INCLUDE_UNAPPROVED=1) では bundle の中身が変わるので ver は必ず食い違う。
    // ここで「古い」と言うと、未承認の文言が入った dist から再生成する方向へ人を誘導してしまうので出さない。
    if (snapVer && snapVer !== ver && !nq.includeUnapproved) {
      console.warn(`  ! prerendered/ が古い (snapshot ?v=${snapVer} / build ?v=${ver})`);
      console.warn('    main に push すると CI (prerender.yml) が再生成します。ローカルで再生成してコミットしないでください。');
    }
  } else {
    console.log('• prerendered/ absent — serving pure SPA shell');
  }

  // Fallback for articles that have no prerendered snapshot yet.
  //
  // Article URLs are served as real files (the blanket /article-(.*) rewrite was
  // removed because it returned 200 for any made-up slug, i.e. a soft 404).
  // But a freshly published article has no snapshot until the prerender workflow
  // runs and Vercel rebuilds, so it hard-404s for several minutes — and forever
  // if that workflow ever fails. Emit the SPA shell for those, so the article is
  // at least reachable and renders client-side. Only slugs that really exist in
  // BLOG get one, so unknown /article-xxx still 404s as it should.
  let fallbacks = 0;
  for (const slug of Object.keys(articles)) {
    const dir = path.join(DIST, 'article-' + slug);
    if (fs.existsSync(path.join(dir, 'index.html'))) continue;
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), SPA_SHELL, 'utf8');
    fallbacks++;
  }
  if (fallbacks) {
    console.log(`• ${fallbacks} article(s) without a prerender snapshot → SPA shell fallback`);
  }

  console.log('\n✓ build complete → dist/');
}

build().catch((e) => {
  console.error('\n✗ build failed:', e.message);
  process.exit(1);
});
