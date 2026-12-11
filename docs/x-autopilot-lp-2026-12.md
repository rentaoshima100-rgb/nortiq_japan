# X運用の自動化（導入・保守）LP（/x-autopilot）— 2026-12-11

中小企業向けに「AIが下書き → 人が承認 → 決めた時刻に公式APIで投稿」の仕組みを導入し、月額で保守するサービスの静的LP。

## 1. 置き場所と URL

| 項目 | 値 |
|---|---|
| URL | `https://nortiqlab.com/x-autopilot` |
| HTML | `lp/x-autopilot/index.html`（build.js が `dist/x-autopilot/index.html` に配置） |
| CSS | `assets/lp/common/lp.css` + `assets/lp/x-autopilot/x-autopilot.css`（ページ固有の JS なし。フォームと FAQ は `lp.js`） |
| 画像 | バナー画像なし。FV は承認画面を HTML/CSS で描いたイメージ（「サンプルです」と注記） |
| OG 画像 | `assets/og/x-autopilot.png`（1200×630） |
| 次ページ提案の台帳 | `data/catalog-pages.json` に1件（type service、need AI導入・チャットボット、`suggestable:false`） |
| 本体からの導線 | メガメニュー「特設ページ (NEW)」・フッター「特設ページ」（components.jsx）、/sitemap（info-pages.jsx）。同日追加：トップと /web の LP カード（`INDUSTRY_LPS` の key `xauto`、金額は出さない固定文）、/dx と /support の帯（`IndustryLpBanner only={['automation', 'xauto']}`、2枚並び） |

フォームは `/api/contact`、kind=`x-autopilot`。項目：会社名・お名前・メール・電話（任意）・Xのアカウント（任意）・今の投稿の頻度・希望の連絡手段・サイトURL（任意）・自由記入（任意）。自動返信メールは未設定（`api/contact.js` の `AUTOREPLY` に無い）。

## 2. 料金（2026-12-11 に仮決め。本人の確認待ち）

- 初期費用 10万円〜、月額保守 3万円〜（税別）。保守は最低6ヶ月（運用保守パッケージと同じ条件を仮置き）
- 根拠：人が書くX運用代行は中小企業向けで月5万〜10万円が中心、予約投稿ツールは月数千円。そのあいだに置いた
- `NORTIQ_PRICING`（content-data.jsx）と /pricing には載せていない。金額を変えるときは LP 本文・数字バー・JSON-LD の Offer・title/description・OG 画像・catalog-pages.json の summary をそろえて直す

## 3. 書いていること・書いていないこと

- X のルール（ブラウザの自動操作・自動いいね・自動フォロー・自動返信/DM・重複投稿の禁止）は X ヘルプセンター「自動化ルール」を 2026-12-11 に確認
- X API の単価（投稿 0.015ドル、URL入り 0.20ドル）は docs.x.com の料金表を 2026-12-11 に確認。月10〜30ドルの目安は当社試算
- 書いていない：自社開発という表現、導入実績・成果の数字、フォロワーや問い合わせの増加の約束、凍結されないという保証
- 仕組みの本体は自社開発ではない。**他社へ導入する前に、持ち主から提供・再販の許諾を書面で取ること**

## 4. 検証（2026-12-11、ローカル dist）

- 1440px / 390px：横はみ出しなし、console エラーなし、フォントは Noto Sans JP で描画
- 空送信で未入力の案内、必須を埋めて送信（/api/contact は差し替え）で kind・topic・extra を確認、完了表示
- `node build.js`：データの不備 0 件。`node pricing-check.js`：失敗 0 件

## 5. 公開後に本人が確認すること

- [ ] 仕組みの持ち主からの許諾（上記）
- [ ] 料金（初期10万円〜／月額3万円〜）と最低契約期間（6ヶ月）
- [ ] 導入先の環境（お客様の Windows PC に入れる前提で書いた）と、AI の有料プランの案内内容
- [ ] 自動返信メールを付けるか（`api/contact.js` の `AUTOREPLY` に `x-autopilot` を足す）
- [ ] GA4 で `generate_lead`（form_kind=x-autopilot）をコンバージョンに
