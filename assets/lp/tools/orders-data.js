/* これまでの受注内容（/tools/estimate で使う）。
 * - 社名・担当者名・実際の請求額は書かない（このリポジトリは公開）。
 * - fee は「掲載してよい」と確認できている費用帯だけ。未確認のものは null（画面では「金額は掲載していません」）。
 * - cats / sc は、概算ツールのどの種類・規模に近いか（結果画面の「近い内容の受注」と「この条件で概算する」に使う）。
 * - 当社が作ったデモ画面（/dx#demo-screens）は受注ではないので、ここには入れない。
 */
window.NORTIQ_ORDERS = [
  { id: 'o01', cats: ['sys'], sc: 'l', ind: '運送業', made: '運送の受発注アプリ', size: '26画面', term: '段階に分けて開発', link: '', fee: '50〜150万円' },
  { id: 'o02', cats: ['sys', 'auto'], sc: 'l', ind: '建設・工事', made: '材料の発注アラート・自動発注', size: '約10画面', term: '約2か月半', link: '', fee: '80〜200万円' },
  { id: 'o03', cats: ['sys'], sc: 'l', ind: 'リユース店', made: '写真で商品を登録する在庫管理iPadアプリ', size: '18画面', term: '', link: 'POSレジ（スマレジ）・AIの画像認識・ラベルプリンター', fee: '50万円〜（保守は月額で別）' },
  { id: 'o04', cats: ['sys'], sc: 'l', ind: '人材・キャリア', made: 'OB・OG訪問のマッチングサービス', size: '19画面・権限5種', term: '', link: '', fee: null },
  { id: 'o05', cats: ['sys', 'auto'], sc: 'm', ind: '協同組合', made: 'サイトの記事投稿を手伝うAI投稿アシスタント', size: '7画面', term: '2026年12月末に納品予定', link: 'サイトの投稿機能・文章生成AI', fee: null },
  { id: 'o06', cats: ['chat'], sc: 'm', ind: '設備保守・小売', made: '電話の一次対応AI', size: '', term: '約1か月', link: '電話', fee: null },
  { id: 'o07', cats: ['sys'], sc: 'm', ind: '撮影・映像', made: 'DVD・Blu-rayを販売するECサイト（スクラッチ開発）', size: '', term: '', link: 'オンライン決済', fee: 'スクラッチのEC 50万円〜' },
  { id: 'o08', cats: ['web'], sc: 'l', ind: 'フィットネスジム（38店舗）', made: '店舗ページの出し分けと検索対策（多店舗テンプレート）', size: '38店舗分', term: '', link: '', fee: null },
  { id: 'o09', cats: ['sys'], sc: 'm', ind: '工法協会', made: '工法を立体で見せる3Dビューア', size: '', term: '約2か月', link: '', fee: null },
  { id: 'o10', cats: ['sys'], sc: 's', ind: '検証・計測', made: 'FeliCaの読み取り時間を計測するiPhoneアプリ', size: '', term: '約2週間', link: 'FeliCa（NFC）', fee: null },
  { id: 'o11', cats: ['sys', 'auto'], sc: 's', ind: '業務ツール', made: 'スプレッドシート・Excel・Accessの自動化', size: '', term: '1〜3週間', link: '', fee: '5〜30万円' },
  { id: 'o12', cats: ['web'], sc: 'm', ind: '建築会社（大規模修繕）', made: 'コーポレートサイトのリニューアル（事業内容・施工実績・採用）', size: '', term: '', link: '公開後は月額の保守・運用', fee: null },
  { id: 'o13', cats: ['web'], sc: 'm', ind: '協同組合（外国人材の受入れ支援）', made: 'コーポレートサイトの全面リニューアル', size: '', term: '', link: '公開後は月額の保守・運用', fee: null },
  { id: 'o14', cats: ['web'], sc: null, ind: 'アンティークショップ', made: '英語・日本語のバイリンガルECサイト', size: '', term: '', link: '', fee: null },
  { id: 'o15', cats: ['web'], sc: 's', ind: '不動産', made: 'LPの3言語対応（翻訳機能の追加）', size: '', term: '', link: '', fee: null },
  { id: 'o16', cats: ['web'], sc: null, ind: '心理支援室', made: 'ホームページ制作（WordPress）', size: '', term: '', link: '外部の予約サービス', fee: null },
  { id: 'o17', cats: ['web'], sc: 's', ind: '企業（業種は掲載していません）', made: 'コーポレートサイト制作', size: '', term: '', link: '', fee: null },
  { id: 'o18', cats: ['web'], sc: 's', ind: '企業（業種は掲載していません）', made: 'コーポレートサイト制作', size: '', term: '', link: '', fee: null },
  { id: 'o19', cats: ['other'], sc: null, ind: 'リユース店', made: 'マーケティング運用', size: '', term: '', link: '', fee: null }
];
