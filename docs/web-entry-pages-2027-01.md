# 京都・リニューアルの専用ページ 2027-01

2027-01-02。「京都のホームページ制作」と「ホームページリニューアル」で探している人に見せるページが、サイトに無かった
（リニューアルは広告LPの `/lp/renewal` だけで、`noindex`）。検索に出すページを1枚ずつ足し、本サイトからリンクした。

| ページ | ソース | 役割 |
|---|---|---|
| `/service/kyoto` | `lp/service/kyoto/index.html` | 京都の会社向け。契約の前にトップページ案を無料で見せること、京都のサイト 1,949件の調査、補助金、料金、訪問 |
| `/service/renewal` | `lp/service/renewal/index.html` | 今のサイトがある会社向け。引き継ぐもの、部分修正か作り直しかの目安、切り替えの手順、料金 |

- 広告LP `/lp/renewal` は `noindex` のまま残す（広告の着地先。フォームの `data-lp` は `renewal`。新しいページは `renewal-service`）。
- 見た目は `assets/lp/common/lp.css` の上に `assets/lp/web-service/web.css` を重ねる。絵（SVG）も `assets/lp/web-service/` にある。
- 改行は HTML に書いた `<wbr>`・`.kp`・`.nb` で決めている。文を直したら、320〜1920px で改行を見直す。

## 本サイトからのリンク

- `/web` の最初の画面のすぐ下（`service-pages.jsx` の `WebEntryLinks`、`styles.css` の末尾の `.web-entry`）
- フッターの「サービス」（`components.jsx`）、サイトマップのページ（`info-pages.jsx`）
- `data/catalog-pages.json`（次ページ提案の一覧。`suggestable: false`）。`sitemap.xml` には build.js が自動で載せる

## 直す必要が出るもの

- **Web制作の料金・期間を変えたとき**: 2ページの料金表・JSON-LD・title・説明文。`npm run pricing:check` が
  `NORTIQ_PRICING.web` と照合する（`pricing-check.js` の `WEB_PLAN_PAGES`）。
- **補助金の受付が変わったとき**: 「補助金」の表。小規模事業者持続化補助金は第20回（2026-12-15 締め切り）の条件で書いてある。
  京都市のプロジェクトは令和8年度、南丹市は例として載せている。
- **調査の数字**: 出典は `/article-website-survey-53813-companies`。記事の数字を直したら2ページも直す。

## 確認したこと

- `node build.js`（不備0）、`npm run pricing:check`（失敗0）、`npm test`（261件成功・失敗0。外部に接続する3件は以前から中断）。
- 実ブラウザで 320・390・768・1024・1366・1440・1920px: 横はみ出しなし、JS エラーなし、画像の欠けなし。
- フォームは、応答を模して入力エラーと送信後の画面まで確かめた（実際の送信はしていない）。
