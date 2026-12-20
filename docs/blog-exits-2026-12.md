# 記事の出口と関連記事の作り直し 2026-12

2026-12-18。自動ブログ投稿のPVと問い合わせを増やすための変更の記録。
数字は Search Console（2026-09-17〜12-16）、GA4（2026-12-04〜12-17、コネクタの無料枠で上位100行）、このリポジトリ（main、12-18）から。

## 1. 何が起きていたか

| | 9/17〜10/16 | 11/17〜12/16 |
|---|---|---|
| 公開済みの記事数（期末） | 192本 | 334本 |
| 検索クリック（30日） | 106 | 151 |
| 表示回数（30日） | 4,352 | 5,986 |

- 記事は 9/16 の89本から3.8倍、クリックは1.4倍。
- 3か月の全クリック365のうち73が、6月の記事1本（`multi-ai-parallel-productivity`）。
- 記事に着地した検索流入（2週間で75セッション）からの問い合わせは0件。問い合わせ5件はトップ・会社概要・/web 始まり。
- 外部リンクはサイト全体で9本（4サイト）。記事へのリンクは0。
- インデックスは385ページ登録済みで、問題なし。
- 本文リンクの行き先は /diagnostic 468本・/guidebook 259本・/pricing 203本。/dx へは0本。
- 記事ページ下の「関連記事」は、全記事で同じ「最新3本」だった。
- 無料ツール約20本は、公開1か月半で表示860・クリック17。

詰まっていたのは本数ではなく、①狙う語に検索がない ②検索のある語では圏外（被リンク不足）③記事の先が読者の用に合っていない、の3つ。

## 2. 関連記事を「同じ話題」にした（build.js、extra-pages.jsx）

- `nqTopicNeighbors()`：題（重み3）・説明文・見出しの語の重なり（TF-IDF の余弦）で、記事ごとに近い記事を最大6本選ぶ。日本語は文字2つ組、英数字は単語のまま。外部のサービスもモデルも使わない。
- `nqRelatedSlugs()` の先頭に、この「同じ話題」の段を足した。2段目以降（同カテゴリ → 同 need → 同業種 → 残り）は変えていない。次ページ提案（nq）が受け取る候補も同じ並びになる。
- 記事ページ下の「関連記事」は `NORTIQ_ARTICLE_RELATED[slug]` の先頭3本を出す。3本に満たない記事と、本文より先に描く場面は新着で埋める。
- ビルドのログに「うち同じ話題の記事は平均 5.3本（0本の記事 1）」と出る。
- しきい値 `NQ_TOPIC_MIN_SIM = 0.10` は実記事で確かめた値。下げると無関係な記事が混ざる。

## 3. 記事の話題ごとに、案内の行き先を分けた（build.js の `topicCtaFor`）

題に出る語で話題を見分け、2つ目の見出しの直前に案内を1つだけ入れる。上から順に、最初に合ったもの。

| 順 | 見分け方 | 行き先 | `data-banner` | 本数（12-19） |
|---|---|---|---|---|
| 1 | セキュリティの記事（slug の一覧。以前から） | /security | `article-security-cta` | 9 |
| 2 | 無料ツールが答えになる話題（棚卸・タイムカード・日報・シフト表・出面・消し込み・AI利用ルール・手作業） | /tools/◯◯ | `article-tool-cta-<id>` | 11 |
| 3 | 改ざん・復旧・証明書切れ・期限切れ・サポート終了・届かない | /rescue | `article-rescue-cta` | 12 |
| 4 | 補助金・助成金 | /subsidy | `article-subsidy-cta` | 22 |
| 5 | 見積・検収・契約・提案書・納期・仕様変更・著作権・ソースコード・RFP・要件定義 | /second-opinion | `article-second-opinion-cta` | 44 |
| 6 | 費用・相場・料金・予算・維持費 | /tools/estimate | `article-estimate-cta` | 19 |
| 7 | Web制作・SEO・マーケティングのカテゴリ（以前から） | /diagnostic | `article-diagnostic-cta` | 91 |
| 8 | 技術・DX 観察記のカテゴリ | /dx | `article-dx-cta` | 75 |

- 題で見分けるのは、自動公開された記事でも行き先が決まるようにするため。
- 表示とクリックは、これまでのバナーと同じイベント（`banner_view`・`banner_click`）に `banner_id` で入る。
- 案内の文面に金額は入れていない（`pricing-check.js` の対象を増やさないため）。

## 4. 受け皿を2つ作った（lp/second-opinion、lp/rescue、assets/lp/consult/consult.css）

どちらも lp.css の上に載る静的LP。`data-lp` がフォーム種別になる。

- **/second-opinion 見積書・契約書案のセカンドオピニオン（無料）**
  他社の見積書・提案書・契約書案を読み、範囲と工数の妥当性、あとから費用が増えやすい箇所をコメントする。
  フォームにファイルは付けられないので、受付メールへの返信で資料を受け取る（`api/contact.js` の `AUTOREPLY['second-opinion']`）。
  契約書の法的な判断はしない、と明記している。
- **/rescue ホームページのスポット復旧**
  改ざん・表示不能・証明書切れ・ドメイン失効・更新の停止・フォーム不達。外から見える範囲の確認は無料、作業は個別見積り。
  即日の復旧は約束しない、ログイン情報はフォームに書かせない、と明記している。
- 料金・件数・納期の数字は置いていない（決まっていないため）。決まったら足す。
- `data/catalog-pages.json` に2ページを登録（`suggestable: false`）。

## 5. 無料ツールから概算見積へ（assets/lp/tools/tools-common.js、estimate.js、tools.css）

- 実用ツール14本の結果画面に、箱を1つ足した：「この作業を、毎回貼り付けずに済ませる」→ `/tools/estimate?c=…&s=…&m=…&from=<ツール>`。
- 概算見積は最初の3問（作りたいもの・規模・今のやり方）が入った状態で開き、どのツールの続きかを一言出す。
- 対応表は `tools-common.js` の `SYSTEMIZE`。ツールを足したら、ここにも1行足す（無くても箱が出ないだけで壊れない）。
- 計測：`tool_systemize_click`（ツール側）、`estimate_from_tool`（概算見積側）。

## 6. 記事

- **統合（7本を301で寄せた。vercel.json）**
  | 消した記事 | 寄せ先 |
  |---|---|
  | home-care-record-app-requirements | home-care-record-app-outsourcing-requirements |
  | generative-ai-customer-data-rules | generative-ai-customer-data-input-rules |
  | customer-testimonial-consent-guide | customer-testimonial-consent-scope |
  | customer-testimonial-consent-guide-2 | customer-testimonial-consent-scope |
  | women-empowerment-act-disclosure-website | womens-advancement-act-disclosure |
  | llm-guardrail-evaluation-method | llm-guardrail-evaluation-metrics |
  | system-development-change-request-cost | system-development-spec-change-cost |

  寄せ先は、Search Console の表示・クリックが多い側（無い組は公開が早い側）。本文の合体はしていない。
  BLOG・content/blog・build-prerender.js の一覧・catalog-articles.json から外した。
- **新規2本（無料ツールの検索語に向けた記事）**
  `timecard-overtime-calculation-rounding`、`inventory-stocktake-variance-causes`。どちらも本文の案内はツールへ向く。
- **更新2本（URLはそのまま）**
  `multi-ai-parallel-productivity`：検索語（複数のAIを同時に使う／まとめて使える）に合わせて、冒頭に「方法は3つ」を足した。
  `homepage-renewal-subsidy-guide`：2026年12月時点の状況（2026年度の受付は終了、2027年の日程は未公表）と、公募の前の準備を冒頭に足した。題も変えた。

## 7. やっていないこと・確認が要ること

- **パイプラインのDB**：統合で消した7本は、パイプライン（nortiq-pipeline）のDBでは `published` のまま。改稿（refit）がこの slug を選ぶと記事が戻るおそれがあるので、本番に出すときに `retired` へ変える。
- **FeliCa の2本**（`ios17-nfc-felica-system-code-limit`・`core-nfc-felica-system-code-limit`）は同じ検索語で4.4位に並んでいるが、実測の記事なので本文を読み比べてから統合する。今回は触っていない。
- **`multi-ai-parallel-productivity` の「5名・累計20社」**は、サイトのほかの表記と合っていない。直していない。
- **制作クレジット（被リンク）**：クライアントのサイトに手を入れる作業なので、していない。進めるときの決めごとは次のとおり。
  - Google のスパムに関するポリシーは、リンクスパムの例に「多数のサイトのフッターやテンプレートに埋め込まれて広く配布されるリンク」を挙げている。全ページのフッターに同じリンクを並べる形は取らない。
  - 載せるのは1サイトにつき1ページ（会社概要、または「サイトをリニューアルしました」のお知らせ）。リンクの文字は社名のまま（「ホームページ制作 京都」のような語は入れない）。リンク先はトップ。
  - 全ページのフッターにしか置けないサイトでは `rel="nofollow"` を付ける（順位への効果はなく、紹介の入口としてだけ働く）。
  - 掲載と引き換えの値引き・相互リンクはしない。先方の了承を取ってから、こちらで作業する。
  - 載せる1行：`<a href="https://nortiqlab.com/">サイト制作：Nortiq Labs</a>`
- **/second-opinion・/rescue のOG画像**は共通の画像のまま。
- 実機の iPhone での確認、実際のメール送信（Resend）の確認。

## 8. 確認したこと

- `node build.js`（不備0件）、`npm test`（失敗0。打ち切り3件は main でも同じで、今回の変更とは無関係）。
- 実ブラウザ（Chromium、PC 1440×900 とスマホ 390×844）：/second-opinion と /rescue の全体、新規・更新した記事4本の横スクロールなし、記事の案内の行き先、関連記事の中身、ツール → 概算見積の引き継ぎ（知らない `from` では何も出ないこと）。

## 9. 効果の見方

- Search Console：`/tools/*` と新規2本の表示・クリック、統合した寄せ先の順位。
- GA4：`banner_click` を `banner_id` 別に（`article-second-opinion-cta` など）、`tool_systemize_click`、`estimate_from_tool`、`generate_lead` の `form_kind`（`second-opinion`・`rescue`）。
- 目安の時期：内部リンクと統合の反映は数週間、新規記事は1〜3か月。
