# 採用サイト2ページの書き換え (2026-12)

対象は `/feature-recruit` (detail-pages.jsx の `FeatureRecruitPage`) と `/service/recruit-site` (lp/service/recruit-site/index.html)。
タイトルタグとURLは変えていない (閲覧が伸びている入口を動かさないため)。

## 書き換えの考え方

- 「何を作るか」の列挙をやめ、求職者が応募までに離れる4か所 (見つからない／仕事が想像できない／条件が信用できない／応募が面倒) ごとに、作るものと公開後に見る数字を書く。
- 数字と制度は、出典と時点を必ず添える。リンク先は官公庁・調査主体・サービス提供元の一次情報だけにする。
- できないこと (応募数は保証しない、待遇は変えられない、媒体はすぐやめない、Indeed には自動では載らない) を先に書く。
- 自社の成果の数字は、案件・期間・比べた対象を示せるものだけを載せる。

## 外したもの・直したもの

| 箇所 | 以前の記述 | 対応 |
| --- | --- | --- |
| /feature-recruit ヒーロー | 応募率 +52% (平均) | 根拠 (案件・期間・比べた対象) をページに示せないため外した。示せる場合は badges に戻す |
| /feature-recruit | 構造化データで Indeed・Googleしごと検索から流入 | 構造化データで対象になるのは Googleしごと検索。Indeed は 2025年7月から直接投稿と求人情報連携が標準。書き分けた |
| /feature-recruit | HERP / Greenhouse / Workday と連携 | 連携実績を確認できていないため外した |
| /feature-recruit | 代表＋主要ポジション3名の撮影・取材代行、写真ディレクション込 | LPの料金表 (取材はオンライン可、カメラマン手配は実費) に合わせた |
| /service/recruit-site 理由03 | サイト上の場所をタップして修正依頼、before/after が記録される | 修正依頼の仕組みの提供状況を確認できていないため「LINEで直したい箇所を送る」に替えた。提供している場合はこの段落とモックを戻す |
| /service/recruit-site 業種別の表 | 2024年問題への対応 | 改善基準告示の数字と並べて実績を書く、に替えた |
| assets/lp/recruit-site/recruit.css | スマホで資料ブロックが 12px はみ出す | `.dl` の列を `minmax(0,1fr)` にした |

「LINE応募・30秒」と補助金のFAQは、確認が取れていないので以前のまま残している。

## 出典 (2026年12月7日に内容を確認)

| 使っている数字・内容 | 出典 |
| --- | --- |
| 有効求人倍率 (2026年10月): 全職業1.09、建設躯体工事8.55、介護サービス3.96、自動車運転2.56、一般事務0.30 | 厚生労働省「一般職業紹介状況（令和8年10月分）」参考統計表・職業別・常用（パート含む） https://www.mhlw.go.jp/content/11602000/001771927.pdf |
| 応募前に採用ページを確認: 新卒76.3%・中途78.8%、見つからなかった中途22.9%、情報不足で見送り約2割、中途が知りたいこと (働き方の実態46.6%、一緒に働く人43.2%) | 株式会社GIG「AI時代の採用コミュニケーション実態調査2026」(2026年7〜8月・236人・業種を限定しない) https://giginc.co.jp/blog/news/ai-recruiting-communication-survey-2026 |
| JobPosting の必須5項目、1求人1ページ、ページ表示との一致、終了した求人の扱い | Google 検索セントラル https://developers.google.com/search/docs/advanced/structured-data/job-posting?hl=ja |
| 虚偽・誤解を生じさせる表示の禁止、正確かつ最新に保つ義務 (2022年10月) | 厚生労働省 https://www.mhlw.go.jp/content/001250189.pdf |
| 変更の範囲・更新の基準の明示 (2024年4月) | 厚生労働省 https://www.mhlw.go.jp/content/001114110.pdf |
| Indeed の掲載方式 (2025年7月1日から直接投稿と求人情報連携が標準) | Indeed https://jp.indeed.com/news/releases/indeed-apply |
| 改善基準告示 (拘束 年3,300時間・月284時間・1日13時間 上限15時間、休息 継続11時間基本・9時間下限、連続運転4時間) | 厚生労働省 https://www.mhlw.go.jp/content/001492702.pdf |
| トラック運送業の労働時間 (全産業より約2割長い)・賃金 (5〜15%低い) | 国土交通省の行政報告 (JILPT 労働政策フォーラム 2026年5月) https://www.jil.go.jp/event/ro_forum/20260529/houkoku/03-gov-report-sashida.html |
| 建設業の就業者 (55歳以上36.6%、29歳以下11.9%)、労務費に関する基準の勧告 (2025年12月2日) | 国土交通省資料 (2026年4月22日) https://www5.cao.go.jp/keizai-shimon/kaigi/special/reform/wg6/2026/0422shiryou1-1.pdf |
| 介護: 離職率12.4%・採用率14.6%・不足感65.8%、辞めた理由1位 人間関係27.3% (うち指導や言動・パワハラ45.8%)、選んだ理由1位 通勤に便利51.8% | 介護労働安定センター「令和7年度介護労働実態調査」(2026年7月29日公表) https://www.kaigo-center.or.jp/content/files/shibu/kagoshima/contents/R7press.pdf |
| 処遇改善加算の拡充 (2026年6月。月1.0万円相当、上乗せで介護職員は最大月1.9万円相当) | 厚生労働省 (大臣折衝事項の報告・2025年12月26日) https://www.mhlw.go.jp/content/12300000/001623468.pdf |

改善基準告示の数字はリーフレットから読んでいる。公開前に告示の原文と突き合わせること。

## 数字を更新するとき

有効求人倍率は毎月変わる。次の3か所を同時に直し、「何年何月分」と出典のURLも変える。

1. detail-pages.jsx の `RECRUIT_MARKET`
2. lp/service/recruit-site/index.html の `<ul class="stats">` と、その下の出典の行
3. このファイルの出典の表

LPに制度の金額 (処遇改善加算の「月1万円相当」など) を書くときは、pricing-check.js の `ALLOW` に理由つきで足す。

## 確認

- `node pricing-check.js` — この変更による失敗なし (data/catalog-pages.json:756 の「1か月」は以前からの失敗で、この変更とは別)
- `npm test` — 変更前と同じ結果
- `node build.js` — 不備0件
- PC 1440px とスマホ 390px で2ページの全体を撮って目で確認。横スクロールなし
- prerendered/ は触っていない。main への push で CI (prerender.yml) が再生成する
