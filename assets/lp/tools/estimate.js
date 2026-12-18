/* /tools/estimate — 概算見積 (6問・連絡先なし) → そのまま相談・発注の申込みまで
 * 単価表 CATS は公開価格 (Web 30/60/120万〜, AI 10/25/50万〜, お試し開発 30万〜, 本実装 150万〜, 運用 月3万〜) に合わせる。
 * sys (業務システム・アプリ) の幅は、掲載してよい受注の費用帯 (orders-data.js の fee) とも合わせてある。変えたら pricing-check も見る。
 * 受注内容の一覧は window.NORTIQ_ORDERS (orders-data.js)。社名と実際の請求額はどこにも出さない。
 */
(function () {
  'use strict';
  var T = window.NTOOLS, $ = T.$, fmt = T.fmt;
  var ORDERS = window.NORTIQ_ORDERS || [];

  var CATS = {
    sys: {
      label: '業務システム・アプリ開発（受発注・在庫・予約・マッチング・EC）', short: '業務システム開発',
      intro: '自社の業務に合わせて作る。小さく試してから本実装に進めます',
      scaleQ: 'どのくらいの大きさを考えていますか？', scaleHelp: '画面の数で選んでください。分からなければ「10〜30画面」が、これまでの受注でいちばん多い大きさです。',
      scales: [
        { id: 's', t: '小さなツール・自動化', s: 'Excel・スプレッドシート・Accessの自動化、計測用の小さなアプリ', base: [5, 30], weeks: [1, 3], plan: '小さな自動化' },
        { id: 'm', t: '10画面まで', s: '1つの業務だけを先に作る', base: [30, 100], weeks: [4, 8], plan: 'お試し開発' },
        { id: 'l', t: '10〜30画面', s: '受発注・在庫・マッチングなど、ひとまとまり', base: [60, 180], weeks: [8, 12], plan: 'お試し開発〜本実装' },
        { id: 'xl', t: '30画面以上', s: '複数の部門・拠点で使う', base: [150, 400], weeks: [12, 24], plan: '本実装' }],
      methodQ: '今はどうやって回していますか？', methodHelp: '画面の設計とデータの移し替えの手間が変わります。',
      methods: [
        { id: 'paper', t: '紙・電話・FAX', s: '入力のところから作る', k: [0.08, 0.15] },
        { id: 'excel', t: 'Excel・スプレッドシート・Access', s: '今の表をもとに設計できる', k: [0, 0] },
        { id: 'saas', t: '今のシステムを作り直したい', s: 'データの移し替えが必要', k: [0.10, 0.20] },
        { id: 'line', t: 'LINE・メールでやり取り', s: '受付の流れから整理する', k: [0.03, 0.08] }],
      integQ: 'つなぎたいもの・入れたい機能はありますか？', integHelp: '複数選べます。なければ「なし」を。',
      integs: [
        { id: 'pos', t: 'POSレジ（スマレジ等）', s: '商品・在庫の登録をレジとそろえる', add: [10, 25] },
        { id: 'pay', t: 'オンライン決済', s: 'カード決済・入金の確認', add: [8, 20] },
        { id: 'acct', t: '会計・販売管理ソフト', s: '請求・売上データの出し入れ', add: [10, 20] },
        { id: 'line', t: 'LINE・メール通知', s: '受付・期限のお知らせ', add: [5, 10] },
        { id: 'ai', t: 'AI（画像の判定・読み取り・文章づくり）', s: '写真や帳票から自動で入力', add: [15, 40] },
        { id: 'app', t: 'スマホ・iPadアプリ', s: '現場や店頭で使う', add: [15, 40] },
        { id: 'none', t: 'なし', s: 'まずは画面とデータだけ', add: [0, 0] }],
      breakdown: [['要件整理・画面設計', .15], ['開発', .55], ['テスト・動作確認', .20], ['導入・操作説明・引き継ぎ', .10]],
      up: ['画面の数や、権限（見られる人・操作できる人）の種類が増える', 'つなぎ先にAPIがない、または制限がある', '今のデータの移し替え・整形が多い'],
      minimum: ['1つの業務だけを数画面で作る「お試し開発」', '30万円〜・4〜8週間。使ってみてから本実装に進むか決められます。Excel・スプレッドシートの自動化だけなら5万円〜'],
      monthly: '公開後の運用・保守は月3万円〜。任意です。',
      sample: '運送の受発注アプリ、写真で登録する在庫管理iPadアプリ、DVD・Blu-ray販売ECなど', demo: '/dx'
    },
    auto: {
      label: '業務自動化（FAX・電話注文の入力、請求書、在庫）', short: '業務自動化',
      intro: '転記・照合・請求などの手作業を減らす。FAXはそのままで構いません',
      scaleQ: '自動化したい業務はいくつありますか？', scaleHelp: '例：FAX注文の転記、請求書づくり、入金の消し込み、在庫の突き合わせ、日報の整理。',
      scales: [
        { id: 's', t: '1業務', s: 'まず1つ試したい', base: [25, 50], weeks: [3, 5], plan: 'AI活用スタンダード' },
        { id: 'm', t: '2〜3業務', s: '部署内の流れをまとめて', base: [50, 120], weeks: [5, 8], plan: 'AI活用プレミアム〜お試し開発' },
        { id: 'l', t: '4業務以上', s: '会社全体の業務を見直す', base: [120, 250], weeks: [8, 12], plan: 'お試し開発〜本実装' }],
      methodQ: '今はどうやって処理していますか？', methodHelp: '読み取りや連携の難しさが変わります。',
      methods: [
        { id: 'paper', t: '紙・FAX・手書き', s: '読み取り（AI-OCR）が必要', k: [0.15, 0.25] },
        { id: 'excel', t: 'Excel・スプレッドシート', s: 'データはある', k: [0, 0] },
        { id: 'saas', t: 'kintone・freee等のSaaS', s: 'API連携が中心', k: [0.08, 0.12] },
        { id: 'line', t: 'LINE・メールで受けている', s: '受信の自動化から', k: [0.08, 0.12] }],
      integQ: 'つなぎたいソフトはありますか？', integHelp: '複数選べます。',
      integs: [
        { id: 'acct', t: '会計ソフト（freee・マネーフォワード）', s: '仕訳・請求の連携', add: [8, 15] },
        { id: 'sales', t: '販売管理・在庫システム', s: '受注データの出し入れ', add: [10, 20] },
        { id: 'line', t: 'LINE', s: '通知・受付', add: [5, 10] },
        { id: 'none', t: 'なし', s: 'Excelに入れば十分', add: [0, 0] }],
      breakdown: [['要件整理・現状の棚卸し', .15], ['開発（AI読み取り・連携）', .55], ['テスト・精度調整', .20], ['導入・操作説明・引き継ぎ', .10]],
      up: ['帳票の種類が想定より多い（手書き・書式がバラバラ）', 'つなぎ先にAPIがない、または制限がある', '承認の流れが複雑で、例外処理が多い'],
      minimum: ['1業務だけ（例：FAX注文書を読み取ってExcelに転記）', '10万円〜。効果を見てから次の業務へ広げられます'],
      monthly: '初期費用0円・月額1.2万円〜で使う「ひと業務AI」もあります（/automation）。',
      sample: '在庫管理アプリ（小売）、経費精算の写真自動登録など', demo: '/tools/document-demo'
    },
    web: {
      label: 'ホームページ制作・リニューアル', short: 'ホームページ',
      intro: '新規・リニューアル・採用サイト・EC',
      scaleQ: 'ページ数はどれくらいですか？', scaleHelp: '会社案内・サービス・実績・お問い合わせ…で数えてください。迷ったら少なめで大丈夫です。',
      scales: [
        { id: 's', t: '1〜5ページ', s: '会社案内・LP・小規模', base: [30, 55], weeks: [4, 5], plan: 'ライト' },
        { id: 'm', t: '6〜15ページ', s: '一般的なコーポレートサイト', base: [60, 110], weeks: [6, 8], plan: 'スタンダード' },
        { id: 'l', t: '16ページ以上', s: '採用サイト・多拠点・多言語', base: [120, 200], weeks: [8, 12], plan: 'プレミアム' }],
      methodQ: '今、会社の情報はどこにありますか？', methodHelp: '原稿づくりの手間が変わります。',
      methods: [
        { id: 'paper', t: '紙のパンフ・FAX中心', s: '原稿のデジタル化から', k: [0.05, 0.08] },
        { id: 'excel', t: 'Word・Excel・PDF', s: '原稿は手元にある', k: [0, 0] },
        { id: 'saas', t: '既存サイトあり（Wix・ペライチ・WordPress等）', s: '移行と整理が必要', k: [0.05, 0.10] },
        { id: 'line', t: 'LINE・SNSだけ', s: 'サイトはまだない', k: [0, 0.03] }],
      integQ: 'つなぎたい仕組みはありますか？', integHelp: '複数選べます。なければ「なし」を。',
      integs: [
        { id: 'resv', t: '予約・来店受付', s: '予約システム連携', add: [8, 15] },
        { id: 'line', t: 'LINE公式アカウント', s: '友だち追加・通知', add: [3, 8] },
        { id: 'ai', t: '問い合わせの一次返信AI', s: '24時間の自動応答', add: [10, 25] },
        { id: 'none', t: 'なし', s: 'まずはサイトだけ', add: [0, 0] }],
      breakdown: [['要件整理・構成案', .15], ['デザイン', .30], ['実装・コーディング', .40], ['テスト・公開・引き継ぎ', .15]],
      up: ['原稿や写真が揃っていない（ライティング・撮影が追加になります）', '制作途中でページ数が増える', '予約・多言語・会員機能など、後から機能が増える'],
      minimum: ['トップページ＋お問い合わせの2ページ構成', '30万円〜・約4週間。あとからページを足せます'],
      monthly: '公開後の保守（SSL更新・バックアップ・月2回の修正）は月2万円〜。任意です。',
      sample: 'ゴルフリゾート、工法協会、美容クリニックのサイトなど', demo: '/works'
    },
    chat: {
      label: 'AIチャット・問い合わせ対応', short: '問い合わせ対応AI',
      intro: 'サイト・LINEでの一次対応を24時間に',
      scaleQ: 'どこまで任せたいですか？', scaleHelp: '範囲が広いほど、つなぐ仕組みが増えます。',
      scales: [
        { id: 's', t: 'よくある質問に答える', s: '営業時間・料金・アクセスなど', base: [10, 25], weeks: [2, 3], plan: 'AI活用ライト' },
        { id: 'm', t: '予約・受付まで', s: '日程候補の提示・仮予約', base: [25, 50], weeks: [3, 5], plan: 'AI活用スタンダード' },
        { id: 'l', t: '社内データを見て答える', s: '在庫・納期・見積の目安まで', base: [50, 100], weeks: [5, 8], plan: 'AI活用プレミアム' }],
      methodQ: '今の問い合わせ対応は？', methodHelp: '答えの元になる情報の整い方が変わります。',
      methods: [
        { id: 'paper', t: '電話が中心', s: 'よくある質問を書き起こすところから', k: [0.05, 0.10] },
        { id: 'excel', t: 'メール・フォーム', s: '過去の回答が残っている', k: [0, 0] },
        { id: 'saas', t: 'LINE公式アカウント', s: 'LINE上で返す', k: [0.03, 0.08] },
        { id: 'line', t: '対応しきれていない', s: '取りこぼしを減らしたい', k: [0, 0.05] }],
      integQ: 'つなぎたい仕組みはありますか？', integHelp: '複数選べます。',
      integs: [
        { id: 'resv', t: '予約システム', s: '空き枠の確認・仮予約', add: [10, 20] },
        { id: 'line', t: 'LINE', s: 'LINEで会話', add: [5, 10] },
        { id: 'doc', t: '社内資料・FAQ', s: 'PDF・マニュアルを読ませる', add: [5, 15] },
        { id: 'none', t: 'なし', s: 'サイトに置くだけ', add: [0, 0] }],
      breakdown: [['回答データの整理', .25], ['AI設定・画面の組み込み', .45], ['テスト・回答精度の調整', .20], ['公開・運用ルールの説明', .10]],
      up: ['回答に使う資料が整っていない（整理から始める）', '予約システムなど、つなぎ先の仕様が複雑', '多言語で対応したい'],
      minimum: ['よくある質問だけに答えるチャット', '10万円〜・約2週間'],
      monthly: '月額はAI利用料（実費）＋管理費2万円。利用が少ない月はその分だけ下がります。',
      sample: '協同組合サイトのAIチャットボットなど', demo: '/chatbot'
    },
    sec: {
      label: '社内AIのセキュリティ・利用ルール', short: 'AIセキュリティ',
      intro: '社内のChatGPT利用のルールと入力チェック',
      scaleQ: 'AIを使う人数は？', scaleHelp: '部署をまたぐほど、ルールと設定の手間が増えます。',
      scales: [
        { id: 's', t: '〜10人', s: '1部署・小規模', base: [10, 25], weeks: [2, 3], plan: 'ルール策定' },
        { id: 'm', t: '11〜30人', s: '複数部署', base: [25, 60], weeks: [3, 5], plan: 'ルール＋入力チェック' },
        { id: 'l', t: '31人以上', s: '全社', base: [60, 120], weeks: [5, 8], plan: '全社導入' }],
      methodQ: '今のAI利用はどんな状態ですか？', methodHelp: '現状把握の手間が変わります。',
      methods: [
        { id: 'paper', t: '各自が個人アカウントで使っている', s: '何を入力しているか不明', k: [0.05, 0.10] },
        { id: 'excel', t: '会社でChatGPT等を契約済み', s: '使う人は決まっている', k: [0, 0] },
        { id: 'saas', t: '禁止している', s: '安全に解禁したい', k: [0, 0.05] },
        { id: 'line', t: '把握できていない', s: 'まず現状を知りたい', k: [0.05, 0.10] }],
      integQ: '合わせて整えたいものはありますか？', integHelp: '複数選べます。',
      integs: [
        { id: 'chat', t: 'Slack・Teamsでの利用', s: '社内チャットからのAI利用', add: [5, 10] },
        { id: 'rule', t: '既存の情報セキュリティ規程', s: '整合を取る', add: [3, 8] },
        { id: 'ws', t: 'Microsoft 365・Google Workspace', s: '管理設定', add: [5, 10] },
        { id: 'none', t: 'なし', s: 'AI利用ルールだけ', add: [0, 0] }],
      breakdown: [['現状調査・リスクの洗い出し', .25], ['利用ルール・ガイドライン作成', .30], ['入力チェック・管理設定', .30], ['説明会・引き継ぎ', .15]],
      up: ['使っているAIツールの種類が多い', '部署ごとに運用ルールが違う', '個人情報・取引先情報の扱いに法令対応が絡む'],
      minimum: ['AI利用ルール（ガイドライン）の策定だけ', '10万円〜・約2週間。雛形ではなく自社の業務に合わせます'],
      monthly: '入力内容を自動でチェックし続ける月額の監視サービスは、規模により相談。',
      sample: '生成AIの利用ルール策定、入力チェックの仕組み（VetoNet）など', demo: '/tools/ai-risk'
    }
  };
  var URG = [
    { id: 'fast', t: '1か月以内', s: '特急。順番を優先します', k: 0.15 },
    { id: 'q', t: '3か月くらい', s: '通常のペース', k: 0 },
    { id: 'tbd', t: '未定', s: 'まず金額を知りたい', k: 0 }];
  var BUD = [
    { id: 'b30', t: '〜30万円', s: '小さく始めたい', cap: 30 },
    { id: 'b100', t: '〜100万円', s: 'ひとまとまり任せたい', cap: 100 },
    { id: 'monthly', t: '月額で払いたい', s: '初期費用を抑えたい', cap: null },
    { id: 'unknown', t: '分からない', s: '相場を知りたい', cap: null }];
  var STEP_LABELS = ['作りたいもの', '規模', '今のやり方', '連携', '急ぎ度', '予算感'];

  var state = { step: 0, cat: null, scale: null, method: null, integs: [], urg: null, bud: null };

  // ?c=auto&s=s&m=paper&i=acct,line&u=q&b=b30 で復元 (ai-fit からの引き継ぎ・共有用)
  (function restore() {
    var p = new URLSearchParams(location.search);
    if (!p.get('c') || !CATS[p.get('c')]) return;
    state.cat = p.get('c');
    var c = CATS[state.cat];
    if (c.scales.some(function (x) { return x.id === p.get('s'); })) state.scale = p.get('s');
    if (c.methods.some(function (x) { return x.id === p.get('m'); })) state.method = p.get('m');
    var ii = String(p.get('i') || '').split(',').filter(function (x) { return c.integs.some(function (y) { return y.id === x; }); });
    if (ii.length) state.integs = ii;
    if (URG.some(function (x) { return x.id === p.get('u'); })) state.urg = p.get('u');
    if (BUD.some(function (x) { return x.id === p.get('b'); })) state.bud = p.get('b');
    state.step = [state.cat, state.scale, state.method, state.integs.length, state.urg, state.bud].findIndex(function (v) { return !v; });
    if (state.step < 0) state.step = 6;
  })();

  // 2026-12: 実用ツールの結果画面から来たとき (?from=stocktake など。tools-common.js の SYSTEMIZE)、
  // どこから続いているかと、最初の3問が入っていることを一言で伝える。知らない from は何も出さない。
  (function fromTool() {
    var key = new URLSearchParams(location.search).get('from');
    var z = key && T.SYSTEMIZE && Object.prototype.hasOwnProperty.call(T.SYSTEMIZE, key) ? T.SYSTEMIZE[key] : null;
    var stepper = $('#stepper');
    if (!z || !stepper || !state.cat) return;
    var note = document.createElement('p');
    note.className = 'est-from';
    note.innerHTML = '<b>「' + T.esc(z.name) + '」の続きです。</b>' + T.esc(z.what) + 'を自社用の仕組みにする場合の概算を出します。最初の3問（作りたいもの・規模・今のやり方）は、いまの作業に合わせて入れてあります。上の項目を押すと変えられます。';
    stepper.parentNode.insertBefore(note, stepper);
    T.track('estimate_from_tool', { tool: key });
  })();

  function answered(i) { return !![state.cat, state.scale, state.method, state.integs.length > 0, state.urg, state.bud][i]; }

  function renderStepper() {
    var el = $('#stepper'); el.innerHTML = '';
    STEP_LABELS.forEach(function (l, i) {
      var b = document.createElement('button'); b.type = 'button';
      var done = answered(i);
      b.className = (done && i !== state.step ? 'done ' : '') + (i === state.step ? 'cur' : '');
      b.innerHTML = '<span class="seg"></span><span class="lbl">' + (i + 1) + '. ' + l + '</span>';
      b.setAttribute('aria-label', '質問' + (i + 1) + ' ' + l + (done ? '（回答済み）' : ''));
      b.disabled = !(i <= state.step || done);
      b.addEventListener('click', function () { state.step = i; showQuestion(); });
      el.appendChild(b);
    });
  }

  function showQuestion() {
    $('#result').hidden = true; $('#branch').hidden = true; $('#qcard').hidden = false; $('#stepper').hidden = false;
    renderStepper();
    var c = state.cat ? CATS[state.cat] : null;
    var card = $('#qcard'); card.innerHTML = '';
    var q, help, opts, multi = false, key;
    switch (state.step) {
      case 0: q = '作りたいのはどれですか？'; help = '1つ選んでください。あとで変えられます。';
        opts = Object.keys(CATS).map(function (id) { return { id: id, t: CATS[id].label, s: CATS[id].intro }; })
          .concat([{ id: 'undecided', t: 'まだ分からない', s: '何から手を付けるべきか知りたい' }]); key = 'cat'; break;
      case 1: q = c.scaleQ; help = c.scaleHelp; opts = c.scales; key = 'scale'; break;
      case 2: q = c.methodQ; help = c.methodHelp; opts = c.methods; key = 'method'; break;
      case 3: q = c.integQ; help = c.integHelp; opts = c.integs; key = 'integs'; multi = true; break;
      case 4: q = 'いつ頃までに必要ですか？'; help = '1か月以内は特急扱いで15%上乗せになります。'; opts = URG; key = 'urg'; break;
      case 5: q = '予算の感覚はありますか？'; help = '金額は変わりません。結果の見せ方を合わせるためだけに使います。'; opts = BUD; key = 'bud'; break;
      default: showResult(); return;
    }
    card.innerHTML = '<div class="qnum">Question ' + (state.step + 1) + ' / 6</div><h2 class="q">' + q + '</h2><p class="qhelp">' + help + '</p><div class="opts" id="opts" role="group"></div>' +
      '<div class="tool-nav"><button type="button" class="btn btn--ghost" id="back" ' + (state.step === 0 ? 'disabled' : '') + '>← 戻る</button><button type="button" class="btn btn--primary btn--sm" id="next" ' + (multi ? '' : 'hidden') + '>次へ →</button></div>' +
      (state.step === 0 ? presetsHtml() + '<p class="tool-sample">試しに見るなら <a href="#" id="sampleLink">サンプル（食品卸・FAX注文の転記を自動化）の結果</a></p>' : '');
    var wrap = $('#opts');
    opts.forEach(function (o) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'opt'; b.id = 'opt-' + key + '-' + o.id;
      if (multi) b.dataset.multi = '1';
      var sel = multi ? state.integs.indexOf(o.id) >= 0 : state[key] === o.id;
      b.setAttribute('aria-pressed', sel ? 'true' : 'false');
      b.innerHTML = '<span class="t">' + T.esc(o.t) + '</span><span class="s">' + T.esc(o.s || '') + '</span>';
      b.addEventListener('click', function () {
        if (multi) {
          if (o.id === 'none') state.integs = ['none'];
          else {
            state.integs = state.integs.filter(function (x) { return x !== 'none'; });
            var at = state.integs.indexOf(o.id);
            if (at >= 0) state.integs.splice(at, 1); else state.integs.push(o.id);
          }
          wrap.querySelectorAll('.opt').forEach(function (x) { x.setAttribute('aria-pressed', state.integs.indexOf(x.id.split('-').pop()) >= 0 ? 'true' : 'false'); });
          $('#next').disabled = state.integs.length === 0;
          return;
        }
        if (key === 'cat') {
          if (o.id === 'undecided') { showBranch(); return; }
          if (state.cat !== o.id) { state.scale = null; state.method = null; state.integs = []; }
        }
        state[key] = o.id;
        T.track('tool_step', { kind: 'estimate', step: state.step + 1, value: o.id });
        if (state.step < 5) { state.step++; showQuestion(); } else showResult();
      });
      wrap.appendChild(b);
    });
    if (multi) $('#next').disabled = state.integs.length === 0;
    $('#back').addEventListener('click', function () { if (state.step > 0) { state.step--; showQuestion(); } });
    var nx = $('#next'); if (nx && !nx.hidden) nx.addEventListener('click', function () { state.step++; showQuestion(); });
    card.querySelectorAll('.preset').forEach(function (b) { b.addEventListener('click', function () { startFromOrder(b.dataset.order); }); });
    renderLive('q');
    var sl = $('#sampleLink'); if (sl) sl.addEventListener('click', function (e) { e.preventDefault(); state = { step: 6, cat: 'auto', scale: 's', method: 'paper', integs: ['sales'], urg: 'q', bud: 'b30' }; showResult(); });
  }

  function showBranch() {
    $('#qcard').hidden = true; $('#result').hidden = true;
    var b = $('#branch'); b.hidden = false;
    b.innerHTML = '<div class="qnum">まだ決まっていなくて大丈夫です</div><h2 class="q">「何から手を付けるか」で止まっている会社がいちばん多いです</h2>' +
      '<p class="qhelp">業種と困っている業務を選ぶだけの30秒診断で、AIが効く業務の上位5つと費用の目安を出します。</p>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn btn--primary btn--sm" href="/tools/ai-fit">「AIで何ができる？」30秒診断へ →</a><button type="button" class="btn btn--sm" style="border-color:var(--text)" id="branchBack">やっぱり自分で選ぶ</button></div>' +
      '<p class="tool-sample">目安だけ先に知りたい場合：<b>業務システム 30万円〜（お試し開発）</b>／<b>ホームページ 30万円〜</b>／<b>業務自動化 10万円〜（1業務）</b>／<b>問い合わせAI 10万円〜</b>／<b>AI利用ルール 10万円〜</b>（税別）</p>';
    $('#branchBack').addEventListener('click', showQuestion);
    renderLive('none');
  }


  // ---------- これまでの受注内容 ----------
  var ORDER_CATS = [['all', 'すべて'], ['sys', '業務システム・アプリ'], ['web', 'ホームページ・EC'], ['auto', '業務自動化'], ['chat', '問い合わせ対応AI'], ['other', 'その他']];
  function catShort(id) { return id === 'other' ? 'その他' : (CATS[id] ? CATS[id].short : id); }
  function orderCard(o, withBtn) {
    var canEst = o.cats[0] !== 'other';
    var rows = [['業種', o.ind], ['規模', o.size], ['期間', o.term], ['連携・機能', o.link]].filter(function (x) { return x[1]; });
    return '<article class="ord"><p class="ord__kind">' + o.cats.map(function (c) { return '<span>' + T.esc(catShort(c)) + '</span>'; }).join('') + '</p>' +
      '<h3 class="ord__t">' + T.esc(o.made) + '</h3>' +
      '<dl class="ord__dl">' + rows.map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + T.esc(x[1]) + '</dd></div>'; }).join('') +
      '<div><dt>費用の目安</dt><dd>' + (o.fee ? '<b>' + T.esc(o.fee) + '</b>（税別）' : '金額は掲載していません') + '</dd></div></dl>' +
      (withBtn && canEst ? '<button type="button" class="ord__go" data-order="' + o.id + '">この内容に近い条件で概算する →</button>' : '') + '</article>';
  }
  // 結果に近い受注: 同じ種類 → 同じ規模を先に。最大3件
  function nearOrders(cat, scale) {
    return ORDERS.filter(function (o) { return o.cats.indexOf(cat) >= 0; })
      .map(function (o, i) { return { o: o, k: (o.sc === scale ? 0 : 1) * 100 + (o.cats[0] === cat ? 0 : 1) * 10 + (o.fee ? 0 : 1), i: i }; })
      .sort(function (a, b) { return a.k - b.k || a.i - b.i; }).slice(0, 3).map(function (x) { return x.o; });
  }
  var orderFilter = 'all';
  function renderOrders() {
    var box = $('#orders'); if (!box || !ORDERS.length) return;
    var list = ORDERS.filter(function (o) { return orderFilter === 'all' || o.cats.indexOf(orderFilter) >= 0; });
    var withFee = ORDERS.filter(function (o) { return o.fee; }).length;
    box.innerHTML = '<div class="ord-filter" role="group" aria-label="種類でしぼる">' + ORDER_CATS.map(function (c) {
      var n = c[0] === 'all' ? ORDERS.length : ORDERS.filter(function (o) { return o.cats.indexOf(c[0]) >= 0; }).length;
      return n ? '<button type="button" data-f="' + c[0] + '" aria-pressed="' + (orderFilter === c[0] ? 'true' : 'false') + '">' + c[1] + '<small>' + n + '件</small></button>' : '';
    }).join('') + '</div>' +
      '<p class="ord-count">' + list.length + '件を表示（全' + ORDERS.length + '件。うち費用の目安を掲載しているもの ' + withFee + '件）</p>' +
      '<div class="ord-grid">' + list.map(function (o) { return orderCard(o, true); }).join('') + '</div>';
    box.querySelectorAll('.ord-filter button').forEach(function (b) {
      b.addEventListener('click', function () { orderFilter = b.dataset.f; renderOrders(); T.track('tool_orders_filter', { kind: 'estimate', value: orderFilter }); });
    });
    box.querySelectorAll('.ord__go').forEach(function (b) { b.addEventListener('click', function () { startFromOrder(b.dataset.order); }); });
  }
  function startFromOrder(id) {
    var o = ORDERS.filter(function (x) { return x.id === id; })[0]; if (!o) return;
    var cat = o.cats[0]; if (!CATS[cat]) return;
    state = { step: o.sc ? 2 : 1, cat: cat, scale: o.sc || null, method: null, integs: [], urg: null, bud: null, from: o.id };
    showQuestion();
    T.track('tool_from_order', { kind: 'estimate', order: o.id });
    $('#stepper').scrollIntoView({ block: 'start', behavior: 'smooth' });
  }

  // ---------- この内容で進める (相談・正式見積・発注の申込み) ----------
  var MODES = [
    { id: 'consult', t: 'まず30分相談する（無料）', s: '内容を聞いてから決めたい', btn: '30分の無料相談を申し込む', get: '相談の日程のご案内', next: '30分のオンライン相談の日程を、メールでご案内します。' },
    { id: 'quote', t: '正式な見積書をもらう', s: 'この条件で金額を確定させたい', btn: '正式な見積書を依頼する', get: '見積書（PDF）', next: '足りない点だけメールで確認し、正式な見積書（PDF）をお送りします。' },
    { id: 'order', t: 'この内容で発注に進む', s: '見積書と契約書を確認して、問題なければ発注する', btn: '発注の手続きを始める', get: '見積書と契約書の案', next: '正式な見積書と契約書の案をお送りします。内容をご確認いただいてからのご契約です。' }];
  function proceedHtml() {
    return '<div class="res-title" id="proceed"><h2>この内容で進める</h2><p class="sub">この申込みだけでは契約になりません。見積書と契約書をご確認いただいてからの発注です</p></div>' +
      '<div class="proceed">' +
      '<ol class="proceed__flow">' + [['この画面で申込み', '約1分'], ['30分のオンライン相談', '無料'], ['正式な見積書', 'PDFでお送りします'], ['ご契約', '契約書を取り交わします'], ['着手金のお支払い', '原則50%・銀行振込'], ['開発・制作を開始', '残りは納品時']]
        .map(function (x, i) { return '<li><span class="n">' + (i + 1) + '</span><b>' + x[0] + '</b><em>' + x[1] + '</em></li>'; }).join('') + '</ol>' +
      '<form id="proceed-form" novalidate>' +
      '<fieldset class="proceed__mode"><legend>どこまで進めますか？</legend>' + MODES.map(function (m, i) {
        return '<label class="proceed__opt"><input type="radio" name="mode" value="' + m.id + '"' + (i === 0 ? ' checked' : '') + '><span><b>' + m.t + '</b><em>' + m.s + '</em><small>次に届くもの：' + m.get + '</small></span></label>'; }).join('') + '</fieldset>' +
      '<div class="proceed__fields">' +
      '<label><span>会社名<i>必須</i></span><input type="text" name="company" autocomplete="organization" required></label>' +
      '<label><span>お名前<i>必須</i></span><input type="text" name="name" autocomplete="name" required></label>' +
      '<label><span>メールアドレス<i>必須</i></span><input type="email" name="email" autocomplete="email" inputmode="email" required></label>' +
      '<label><span>電話番号<i class="opt-i">任意</i></span><input type="tel" name="phone" autocomplete="tel" inputmode="tel"></label>' +
      '<label class="full"><span>伝えておきたいこと<i class="opt-i">任意</i></span><textarea name="note" rows="3" placeholder="例：今はExcelで管理している／4月から使いたい／社内は5人で使う"></textarea></label>' +
      '</div>' +
      '<label class="proceed__check"><input type="checkbox" name="subsidy"><span>補助金を使うことを考えている<em>交付が決まる前に契約・発注した費用は、原則として対象外になります。契約の前に段取りをご案内します。</em></span></label>' +
      '<label class="proceed__check"><input type="checkbox" name="consent" required><span><a href="/privacy-handling" target="_blank" rel="noopener">個人情報の取り扱い</a>に同意します</span></label>' +
      '<input type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">' +
      '<div class="proceed__act"><button type="submit" class="btn btn--primary">' + MODES[0].btn + '</button><span>営業日なら24時間以内にメールでご連絡します。営業電話はしません。</span></div>' +
      '<p class="proceed__no">※営業・売り込みのご連絡は、このフォームではお受けしていません。</p>' +
      '<div class="msg" id="proceed-msg" role="status" hidden></div></form>' +
      '<div class="proceed__done" id="proceed-done" tabindex="-1" hidden></div></div>';
  }
  function bindProceed(ctx) {
    var form = $('#proceed-form'), msg = $('#proceed-msg'), done = $('#proceed-done'), btn = form.querySelector('button[type="submit"]');
    function mode() { var v = form.querySelector('input[name="mode"]:checked').value; return MODES.filter(function (m) { return m.id === v; })[0]; }
    form.querySelectorAll('input[name="mode"]').forEach(function (r) { r.addEventListener('change', function () { btn.textContent = mode().btn; }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form.elements, m = mode();
      var v = { company: f.company.value.trim(), name: f.name.value.trim(), email: f.email.value.trim(), phone: f.phone.value.trim(), note: f.note.value.trim() };
      var miss = [];
      if (!v.company) miss.push('会社名'); if (!v.name) miss.push('お名前'); if (!v.email) miss.push('メールアドレス');
      msg.hidden = false; msg.className = 'msg';
      if (miss.length) { msg.textContent = '未入力の項目があります（' + miss.join('・') + '）。'; msg.classList.add('err'); return; }
      if (!T.validEmail(v.email)) { msg.textContent = 'メールアドレスの形式を確認してください。'; msg.classList.add('err'); return; }
      if (!f.consent.checked) { msg.textContent = '「個人情報の取り扱い」への同意にチェックを入れてください。'; msg.classList.add('err'); return; }
      msg.textContent = '送信しています…'; btn.disabled = true;
      T.send({ kind: 'tools-estimate-order', company: v.company, name: v.name, email: v.email, phone: v.phone, message: v.note, hp: f.website.value,
        extra: [['進め方', m.t], ['補助金', f.subsidy.checked ? '利用を考えている' : '指定なし']].concat(ctx.extra).map(function (p) { return p[0] + ': ' + p[1]; }) })
        .then(function () {
          form.hidden = true; done.hidden = false;
          var lb = $('#livebar'); if (lb) { lb.hidden = true; document.body.classList.remove('has-estbar'); }
          var go = document.querySelector('.est-live__go'); if (go) go.remove();
          done.innerHTML = '<p class="proceed__ok"><span aria-hidden="true">✓</span>受け付けました</p>' +
            '<p>' + T.esc(m.next) + '営業日なら24時間以内に、info@nortiqlab.com からご連絡します。</p>' +
            '<dl class="ord__dl"><div><dt>進め方</dt><dd>' + T.esc(m.t) + '</dd></div><div><dt>対象</dt><dd>' + T.esc(ctx.cond) + '</dd></div><div><dt>概算</dt><dd>' + T.esc(ctx.range) + '（税別・目安）</dd></div></dl>' +
            '<p class="proceed__fine">届かない場合は、迷惑メールのフォルダをご確認のうえ、info@nortiqlab.com までご連絡ください。</p>';
          done.focus();
          T.track('tool_order_request', { kind: 'estimate', mode: m.id, cat: state.cat });
        })
        .catch(function () { msg.textContent = '送信に失敗しました。info@nortiqlab.com まで直接ご連絡ください。'; msg.classList.add('err'); btn.disabled = false; });
    });
  }

  // ---------- いまの概算 (答えるたびに更新。PCは右に固定、スマホは下の帯) ----------
  function pick(list, id) { return list.filter(function (x) { return x.id === id; })[0]; }
  function partial() {
    if (!state.cat) return null;
    var c = CATS[state.cat], sc = pick(c.scales, state.scale), me = pick(c.methods, state.method), ur = pick(URG, state.urg);
    var lo, hi, w0, w1;
    if (sc) { lo = sc.base[0]; hi = sc.base[1]; w0 = sc.weeks[0]; w1 = sc.weeks[1]; }
    else {
      lo = Math.min.apply(null, c.scales.map(function (x) { return x.base[0]; })); hi = Math.max.apply(null, c.scales.map(function (x) { return x.base[1]; }));
      w0 = Math.min.apply(null, c.scales.map(function (x) { return x.weeks[0]; })); w1 = Math.max.apply(null, c.scales.map(function (x) { return x.weeks[1]; }));
    }
    var integs = c.integs.filter(function (i) { return state.integs.indexOf(i.id) >= 0 && i.id !== 'none'; });
    var mLo = sc && me ? lo * me.k[0] : 0, mHi = sc && me ? hi * me.k[1] : 0;
    var aLo = integs.reduce(function (a, i) { return a + i.add[0]; }, 0), aHi = integs.reduce(function (a, i) { return a + i.add[1]; }, 0);
    var k = ur ? ur.k : 0;
    if (sc) { w0 += integs.length ? 1 : 0; w1 += (integs.length ? 2 : 0) + (me && me.k[1] >= 0.15 ? 1 : 0); }
    return { lo: round5((lo + mLo + aLo) * (1 + k)), hi: round5((hi + mHi + aHi) * (1 + k)), w0: w0, w1: w1 };
  }
  function answerLabels() {
    var c = state.cat ? CATS[state.cat] : null;
    return [c ? c.short : '', c && state.scale ? pick(c.scales, state.scale).t : '', c && state.method ? pick(c.methods, state.method).t : '',
      c && state.integs.length ? c.integs.filter(function (i) { return state.integs.indexOf(i.id) >= 0; }).map(function (i) { return i.t; }).join('・') : '',
      state.urg ? pick(URG, state.urg).t : '', state.bud ? pick(BUD, state.bud).t : ''];
  }
  var barObserver = null;
  function renderLive(mode) {
    var box = $('#live'), bar = $('#livebar'); if (!box || !bar) return;
    if (barObserver) { barObserver.disconnect(); barObserver = null; }
    var p = mode === 'none' ? null : partial();
    var big = p ? fmt(p.lo) + '<small>万</small>〜' + fmt(p.hi) + '<small>万円</small>' : '';
    var labels = answerLabels(), left = labels.filter(function (x) { return !x; }).length;
    if (mode === 'r') {
      box.innerHTML = '<p class="est-live__k">概算の結果</p><p class="est-live__big">' + big + '</p><p class="est-live__sub">期間 ' + p.w0 + '〜' + p.w1 + '週間／税別の目安</p>' +
        '<a class="btn btn--primary est-live__go" href="#proceed">この内容で進める</a>' +
        '<p class="est-live__note">申込み → 30分の相談 → 見積書 → ご契約の順です。申込みだけでは契約になりません。</p>' +
        '<ul class="est-live__list">' + STEP_LABELS.map(function (l, i) { return '<li class="is-done"><span class="k">' + l + '</span><b>' + T.esc(labels[i]) + '</b></li>'; }).join('') + '</ul>' +
        '<button type="button" class="est-live__edit" id="liveEdit">← 条件を変える</button>';
      $('#liveEdit').addEventListener('click', function () { state.step = 0; showQuestion(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
      bar.innerHTML = '<div class="est-bar__n"><span>概算（税別）</span><b>' + big + '</b></div><a class="btn btn--primary btn--sm" href="#proceed">この内容で進める</a>';
      bar.hidden = false;
      var target = document.querySelector('.proceed');
      if (target && 'IntersectionObserver' in window) {
        barObserver = new IntersectionObserver(function (es) { bar.classList.toggle('is-off', es[0].isIntersecting); }, { threshold: 0.05 });
        barObserver.observe(target);
      }
    } else {
      box.innerHTML = '<p class="est-live__k">いまの概算</p>' +
        (p ? '<p class="est-live__big">' + big + '</p><p class="est-live__sub">期間 ' + p.w0 + '〜' + p.w1 + '週間／税別の目安</p>'
           : '<p class="est-live__empty">質問に答えると、ここに金額の幅が出ます。</p>') +
        '<ul class="est-live__list">' + STEP_LABELS.map(function (l, i) { return '<li class="' + (labels[i] ? 'is-done' : '') + '"><span class="k">' + l + '</span><b>' + (labels[i] ? T.esc(labels[i]) : 'まだ選んでいません') + '</b></li>'; }).join('') + '</ul>' +
        (p && left ? '<p class="est-live__note">あと' + left + '問で、内訳と期間まで出ます。</p>' : '');
      bar.classList.remove('is-off');
      bar.innerHTML = p ? '<div class="est-bar__n"><span>いまの概算（税別）</span><b>' + big + '</b></div><span class="est-bar__left">あと' + left + '問</span>' : '';
      bar.hidden = !p;
    }
    document.body.classList.toggle('has-estbar', !bar.hidden);
  }
  // 最初の質問の下に出す「よくある依頼から始める」(費用の目安を掲載している受注)
  function presetsHtml() {
    var list = ORDERS.filter(function (o) { return o.fee && CATS[o.cats[0]]; });
    if (!list.length) return '';
    return '<div class="presets"><p class="presets__h"><b>よくある依頼から始める</b><span>これまでの受注と同じ種類・大きさで概算します</span></p><div class="presets__grid">' +
      list.map(function (o) {
        return '<button type="button" class="preset" data-order="' + o.id + '"><span class="preset__t">' + T.esc(o.made) + '</span>' +
          '<span class="preset__m">' + T.esc([o.ind, o.size || o.term].filter(Boolean).join('・')) + '</span>' +
          '<span class="preset__fee">' + T.esc(o.fee) + '</span><span class="preset__go">この内容で概算する →</span></button>';
      }).join('') + '</div></div>';
  }
  function orderRow(o) {
    return '<li><div class="ord-rows__main"><b>' + T.esc(o.made) + '</b><span>' + T.esc([o.ind, o.size, o.term, o.link].filter(Boolean).join('／')) + '</span></div>' +
      '<div class="ord-rows__fee">' + (o.fee ? '<b>' + T.esc(o.fee) + '</b><small>税別</small>' : '<small>金額は掲載していません</small>') + '</div></li>';
  }

  function round5(n) { return Math.round(n / 5) * 5; }
  function calc() {
    var c = CATS[state.cat];
    var sc = c.scales.filter(function (s) { return s.id === state.scale; })[0];
    var me = c.methods.filter(function (m) { return m.id === state.method; })[0];
    var ur = URG.filter(function (u) { return u.id === state.urg; })[0];
    var bd = BUD.filter(function (b) { return b.id === state.bud; })[0];
    var integs = c.integs.filter(function (i) { return state.integs.indexOf(i.id) >= 0 && i.id !== 'none'; });
    var addLo = integs.reduce(function (a, i) { return a + i.add[0]; }, 0), addHi = integs.reduce(function (a, i) { return a + i.add[1]; }, 0);
    var baseLo = sc.base[0], baseHi = sc.base[1];
    var methLo = baseLo * me.k[0], methHi = baseHi * me.k[1];
    var urgLo = (baseLo + methLo + addLo) * ur.k, urgHi = (baseHi + methHi + addHi) * ur.k;
    var lo = round5(baseLo + methLo + addLo + urgLo), hi = round5(baseHi + methHi + addHi + urgHi);
    var wk = [sc.weeks[0] + (integs.length ? 1 : 0), sc.weeks[1] + (integs.length ? 2 : 0) + (me.k[1] >= 0.15 ? 1 : 0)];
    return { c: c, sc: sc, me: me, ur: ur, bd: bd, integs: integs, baseLo: baseLo, baseHi: baseHi, methLo: methLo, methHi: methHi, urgLo: urgLo, urgHi: urgHi, lo: lo, hi: hi, wk: wk };
  }

  function showResult() {
    $('#qcard').hidden = true; $('#branch').hidden = true; $('#stepper').hidden = true;
    var r = calc(); var el = $('#result'); el.hidden = false;
    var d = T.today();
    var condText = r.c.short + '（' + r.sc.t + '／' + r.me.t + (r.integs.length ? '／' + r.integs.map(function (i) { return i.t; }).join('・') : '') + (r.ur.id === 'fast' ? '／特急' : '') + '）';
    var rows = [];
    r.c.breakdown.forEach(function (b) { rows.push({ n: b[0], lo: round5(r.baseLo * b[1]), hi: round5(r.baseHi * b[1]) }); });
    if (r.methLo || r.methHi) rows.push({ n: '現状対応の調整', e: r.me.s, lo: round5(r.methLo), hi: round5(r.methHi) });
    r.integs.forEach(function (i) { rows.push({ n: '連携：' + i.t, e: i.s, lo: i.add[0], hi: i.add[1] }); });
    if (r.ur.k) rows.push({ n: '特急対応（+15%）', e: '1か月以内の納品', lo: round5(r.urgLo), hi: round5(r.urgHi) });
    var maxHi = Math.max.apply(null, rows.map(function (x) { return x.hi; }).concat([1]));
    var budgetNote;
    if (r.bd.cap !== null && r.lo > r.bd.cap) budgetNote = '<div class="note-red"><b>ご予算（' + r.bd.t + '）に収めるなら</b>下の「小さく始めるなら」の形が現実的です。範囲を絞れば、先に効果の出る部分だけを' + r.bd.t + '以内で進められます。</div>';
    else if (r.bd.cap !== null) budgetNote = '<div class="note-red"><b>ご予算（' + r.bd.t + '）の範囲内です</b>下限〜上限のどこに落ち着くかは、上振れ条件に当てはまるかで決まります。</div>';
    else if (r.bd.id === 'monthly') budgetNote = '<div class="note-red"><b>月額で払いたい場合</b>' + r.c.monthly + '</div>';
    else budgetNote = '<div class="note-red"><b>相場の感覚として</b>同じ内容を制作会社に頼むと、見積りは10万〜300万円超まで幅があります。この概算は「AIで作る分、人件費を乗せない」前提の金額です。</div>';

    var near = nearOrders(state.cat, state.scale);
    var share = location.pathname + '?c=' + state.cat + '&s=' + state.scale + '&m=' + state.method + '&i=' + state.integs.join(',') + '&u=' + state.urg + '&b=' + state.bud;
    try { history.replaceState(null, '', share); } catch (_) {}

    el.innerHTML =
      '<div class="res-title"><h2>概算の結果</h2><p class="sub">' + d + '　税別・目安　No. ' + state.cat.toUpperCase() + '-' + r.sc.id.toUpperCase() + '</p></div>' +
      '<div class="res-stats">' +
      '<div class="res-stat"><div class="big">' + fmt(r.lo) + '<small>万</small>〜' + fmt(r.hi) + '<small>万円</small></div><div class="lab">概算金額</div></div>' +
      '<div class="res-stat"><div class="big">' + r.wk[0] + '〜' + r.wk[1] + '<small>週間</small></div><div class="lab">ご契約から稼働まで</div></div>' +
      '<div class="res-stat"><div class="big txt">' + T.esc(r.sc.plan) + '</div><div class="lab">プラン目安</div></div></div>' +
      '<div class="sheet"><div class="sheet-head"><span class="k">Estimate Sheet</span><span class="d">' + d + '</span></div>' +
      '<div class="conds">対象：<b>' + T.esc(condText) + '</b>' + (state.cat === 'auto' && state.method === 'paper' ? '<br><span style="color:var(--text)">今のFAX・紙はそのままで構いません。届いた帳票をAIが読み取って入力する部分だけを自動化します。</span>' : '') + '</div>' +
      '<div class="section-h">内訳</div><div class="rows">' +
      rows.map(function (x) { return '<div class="row"><div class="n">' + T.esc(x.n) + (x.e ? '<em>' + T.esc(x.e) + '</em>' : '') + '</div><div class="v">' + (x.lo === x.hi ? fmt(x.hi) : fmt(x.lo) + '〜' + fmt(x.hi)) + '<small>万</small></div><div class="bar" aria-hidden="true"><i style="width:' + Math.max(4, Math.round(x.hi / maxHi * 100)) + '%"></i></div></div>'; }).join('') +
      '<div class="row"><div class="n"><b>合計</b></div><div class="v">' + fmt(r.lo) + '〜' + fmt(r.hi) + '<small>万円</small></div></div></div>' +
      '<div class="section-h">この金額が上振れする3つの条件</div><ul class="list">' + r.c.up.map(function (u, i) { return '<li><span class="m">0' + (i + 1) + '</span><span>' + T.esc(u) + '</span></li>'; }).join('') + '</ul>' +
      '<div class="min"><b>小さく始めるなら：' + T.esc(r.c.minimum[0]) + '</b>' + T.esc(r.c.minimum[1]) + '</div>' + budgetNote + '</div>' +
      (near.length ? '<div class="res-title"><h2>近い内容の受注</h2><p class="sub">これまでに実際に受注した内容です（社名は掲載していません）</p></div>' +
        '<ul class="ord-rows">' + near.map(orderRow).join('') + '</ul>' +
        '<p class="ord-more"><a href="#orders-title">受注内容をすべて見る（' + ORDERS.length + '件）</a></p>' : '') +
      proceedHtml() +
      '<div class="res-title"><h2>ほかにできること</h2><p class="sub">どれを選んでも営業電話はしません</p></div>' +
      '<div class="ctas" id="ctas"></div>' +
      '<div class="again"><button type="button" class="btn btn--ghost" id="editBtn">← 条件を変える</button><span>実績：' + T.esc(r.c.sample) + '。<a href="' + r.c.demo + '">関連ページを見る</a></span></div>';

    var memo = ['【概算見積メモ】Nortiq Labs（nortiqlab.com）　' + d, '対象：' + condText,
      '概算金額：' + fmt(r.lo) + '〜' + fmt(r.hi) + '万円（税別）　期間：' + r.wk[0] + '〜' + r.wk[1] + '週間', 'プラン目安：' + r.sc.plan, '',
      '■ 内訳'].concat(rows.map(function (x) { return '・' + x.n + '：' + (x.lo === x.hi ? fmt(x.hi) : fmt(x.lo) + '〜' + fmt(x.hi)) + '万円'; }))
      .concat(['', '■ 上振れする条件']).concat(r.c.up.map(function (u, i) { return (i + 1) + '. ' + u; }))
      .concat(['', '■ 小さく始めるなら：' + r.c.minimum[0] + '（' + r.c.minimum[1] + '）', '■ 月額について：' + r.c.monthly, '',
        '※ 連絡先の入力なしで出した目安です。正式見積りは内容確認のうえ作成し、概算を超える場合は理由を先にお伝えします。',
        'この結果のURL：https://nortiqlab.com' + share]).join('\n');

    var extra = [['対象', condText], ['概算', fmt(r.lo) + '〜' + fmt(r.hi) + '万円'], ['期間', r.wk[0] + '〜' + r.wk[1] + '週間'], ['予算感', r.bd.t]]
      .concat(near.length ? [['近い受注', near.map(function (o) { return o.made; }).join('／').slice(0, 90)]] : [])
      .concat([['結果URL', share]]);
    T.renderCtas($('#ctas'), {
      memo: memo, kind: 'tools-estimate', memoLabel: '見積メモをコピー',
      hideQuote: true, lineUrl: T.LINE_URL,
      extraFields: extra
    });
    bindProceed({ extra: extra, cond: condText, range: fmt(r.lo) + '〜' + fmt(r.hi) + '万円' });
    renderLive('r');
    $('#editBtn').addEventListener('click', function () { state.step = 0; showQuestion(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
    T.track('tool_result', { kind: 'estimate', cat: state.cat, lo: r.lo, hi: r.hi });
    el.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }

  renderOrders();
  if (state.step >= 6) showResult(); else showQuestion();
})();
