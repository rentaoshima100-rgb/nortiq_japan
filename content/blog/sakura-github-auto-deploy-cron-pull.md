# さくらのサーバーにGitHubから自動で公開できないときの直し方

**この記事の要点**

1. GitHub ActionsからFTPやSSHでつながらないときは、さくらの「国外IPアドレスフィルター」が原因の可能性があります。初めから有効で、GitHubのサーバーは海外にあるためです。
2. フィルターを切らなくても公開できます。GitHubから送るのをやめ、さくらの側から1時間に1回取りに行く形に変えます。
3. サーバーのパスワードをGitHubに登録する必要もなくなります。

---

## 起きること

GitHubの `main` に変更を入れたら、さくらのレンタルサーバに自動で公開したい。そう考えてGitHub ActionsでFTPやSSHの設定をすると、接続のところで止まります。

パスワードも、アドレスも合っています。自分のパソコンからは、同じ設定でつながります。GitHubからだけつながりません。

## 原因は、海外からの接続を止める設定

さくらのレンタルサーバには、海外からの不正なアクセスを防ぐ「国外IPアドレスフィルター」があります。初めの設定で有効になっていて、FTPやSSHも対象です。さくらのサポートページでも、GitHubのような海外のサービスからつながらないときの原因として説明されています（出典: [さくらのサポート情報「海外サービス（GitHub.com等）からアクセスできない場合」](https://help.sakura.ad.jp/rs/2260/)）。

サーバーのコントロールパネルで「セキュリティ」→「国外IPアドレスフィルター」を開くと、有効かどうかが分かります。

## 直し方は3つある

| 方法 | よい点 | 困る点 |
|---|---|---|
| フィルターを無効にする | すぐ終わる | 海外からの不正アクセスを防げなくなる |
| 自分のパソコンから公開する | 設定を変えなくていい | 自動にならない |
| サーバーから取りに行く | フィルターは有効のまま、自動になる | 最大1時間待つ |

「許可リストにGitHubのアドレスを入れる」という方法も思いつきますが、さくらの説明では、許可リストが効くのはウェブのアクセスだけです（出典: [さくらのサポート情報「国外IPアドレスをフィルター設定したい」](https://help.sakura.ad.jp/rs/2234/)）。FTPやSSHには使えません。

当社が作業したのは、お客さんのサーバーでした。守るための設定を、こちらの都合で切るわけにはいきません。そこで3つめを選びました。

## しくみ

1. `main` に変更が入ると、GitHub Actionsがサイトを組み立てる
2. できたファイルを、公開用のブランチ（ここでは `sakura-live`）に置く
3. さくらのサーバーが、1時間に1回そのブランチを見に行く
4. 新しい版があれば、取ってきて中身を確かめ、公開フォルダに上書きする

止められていたのは「海外から入ってくる」接続です。サーバーのほうから外へ取りに行く分には、止まりません。

**この方法は、リポジトリが公開（Public）になっていることが前提です。** 非公開だと、鍵なしではファイルを取れません。パスワードやAPIキーをリポジトリに入れていないことも、必ず確かめてください。

## 手順1：GitHubの側

`.github/workflows/deploy-sakura.yml` を作ります。組み立てた結果が `dist` フォルダに出る場合の例です。

```yaml
name: Deploy to Sakura
on:
  push:
    branches: [main]
permissions:
  contents: write
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm ci
      - run: npm run build
      - name: 公開用のブランチに置く
        working-directory: dist
        run: |
          echo "${GITHUB_SHA::7}" > version.txt
          find . -type f ! -name MANIFEST \
            | LC_ALL=C sort | xargs cksum > MANIFEST
          git init -q -b sakura-live
          git config user.name "github-actions[bot]"
          git config user.email "bot@users.noreply.github.com"
          git add -A -f
          git commit -q -m "build ${GITHUB_SHA::7}"
          git push -q --force \
            "https://x-access-token:${{ github.token }}@github.com/${{ github.repository }}.git" \
            sakura-live
```

`version.txt` は「いまどの版か」の印、`MANIFEST` は「全部のファイルがそろっているか」を確かめる一覧です。

## 手順2：さくらの側に置くスクリプト

`pull.sh` という名前で保存します。最初の `REPO` を自分のものに変えてください。

```sh
#!/bin/sh
set -u
PATH=/usr/local/bin:/usr/bin:/bin; export PATH
REPO=your-name/your-repo      # 自分のリポジトリに変える
BRANCH=sakura-live
WWW="$HOME/www"               # 公開フォルダ
WORK="$HOME/deploy"           # 作業用（公開フォルダの外）
mkdir -p "$WORK"
log() { echo "$(date '+%Y-%m-%d %H:%M') $*" >> "$WORK/log.txt"; }
stop() { log "中止: $*"; exit 1; }

mkdir "$WORK/lock" 2>/dev/null || exit 0
trap 'rm -rf "$WORK/tmp"; rmdir "$WORK/lock"' EXIT
rm -rf "$WORK/tmp"; mkdir -p "$WORK/tmp/new"

# 新しい版がなければ、何もせずに終わる
curl -fsSL -o "$WORK/tmp/v" \
  "https://raw.githubusercontent.com/$REPO/$BRANCH/version.txt" \
  || stop "版の番号を取れません"
cmp -s "$WORK/tmp/v" "$WORK/current.txt" && exit 0

# 取ってきて、広げる
curl -fsSL -o "$WORK/tmp/site.tar.gz" \
  "https://codeload.github.com/$REPO/tar.gz/refs/heads/$BRANCH" \
  || stop "ファイルを取れません"
tar -xzf "$WORK/tmp/site.tar.gz" -C "$WORK/tmp/new" \
  --strip-components 1 || stop "広げられません"

# 中身がそろっているか確かめる
NEW="$WORK/tmp/new"
[ -s "$NEW/index.html" ] || stop "index.html がありません"
[ -s "$NEW/MANIFEST" ] || stop "MANIFEST がありません"
(cd "$NEW" && find . -type f ! -name MANIFEST \
  | LC_ALL=C sort | xargs cksum) > "$WORK/tmp/check"
cmp -s "$WORK/tmp/check" "$NEW/MANIFEST" || stop "中身が一致しません"
rm -f "$NEW/MANIFEST"

# 上書きする（サーバーにだけあるファイルは消さない）
cp -R "$NEW/." "$WWW/" || stop "書き込めません"
cp "$WORK/tmp/v" "$WORK/current.txt"
log "反映しました: $(head -1 "$WORK/current.txt")"
```

ファイル名に空白があると、確かめるところで止まります。画像の名前に空白を使っている場合は、先に直してください。

大事なのは、**1つでもおかしければ、何も変えずに終わる**ことです。取っている途中で通信が切れても、半分だけ新しいサイトにはなりません。壊れたファイルを渡して、サイトが変わらないことを確かめてあります。

### 置く場所

公開フォルダ（`www`）の外に置くのが安全です。ファイルマネージャーの都合で `www` の中に置く場合は、外から見えないようにします。`www/_deploy/` に置いたなら、`.htaccess` に次の2行を足します。

```
RewriteEngine On
RewriteRule ^_deploy(/|$) - [F,L]
```

足したら、ブラウザで `https://自分のドメイン/_deploy/pull.sh` を開き、403になることを確かめます。

## 手順3：CRONを登録する

コントロールパネルの「スクリプト設定」→「CRON設定」で、スケジュールを追加します。

- 実行コマンド：`/bin/sh /home/アカウント名/deploy-tool/pull.sh`（置いた場所に合わせる）
- 月、日、時：`*`
- 分：`6` など、好きな1つの数字

これで、毎時6分に1回動きます。今回の環境では、これより短い間隔にはできませんでした。CRONが使えるのはスタンダード以上のプランで、設定できる数は10個までです（出典: [さくらのサポート情報「CRONを設定したい」](https://help.sakura.ad.jp/rs/2242/)）。

なお、SSHから `crontab` コマンドで登録する方法は使えなくなると、さくらから案内が出ています（出典: [さくらのお知らせ](https://help.sakura.ad.jp/notification/n-2707/)）。コントロールパネルから登録してください。

## 手順4：動いたか確かめる

1. 小さな変更を `main` に入れる
2. GitHubの「Actions」が緑になるのを待つ
3. 次の「毎時6分」を過ぎたら、`https://自分のドメイン/version.txt` を開く
4. 出てきた7文字が、GitHubの最新のコミットと同じなら成功

同じでなければ、`deploy/log.txt` を見ます。「中止」の行に理由が残っています。

## 使い始めてからの注意

- **`main` に入れたものは、そのまま本番に出ます。** 確認前の変更は、別のブランチに置きます。
- **リポジトリを非公開にすると、止まります。** 止まってもサイトは前の版のまま動くので、気づきにくいです。
- **消したファイルは、サーバーに残ります。** 上の例は、追加と上書きだけをします。ほかのフォルダを巻きこんで消す事故を防ぐためです。
- **1時間待てないときは、** 手元で組み立てたファイルを、ファイルマネージャーで上げます。

## よくある質問

**フィルターを一時的に切って、公開したら戻す方法はどうですか？**
毎回手で切り替えることになり、戻し忘れが起きます。自動で公開したいなら、向いていません。

**エックスサーバーなど、ほかのサーバーでも同じですか？**
海外からのSSHを制限しているサーバーはほかにもあります。設定の名前と対象が違うので、使っている会社のヘルプで「国外IP」を調べてください。

**WordPressのサイトでも使えますか？**
この方法は、組み立てたファイルを置くだけのサイト（静的サイト）向けです。WordPressの投稿や設定はデータベースに入っているので、この形では運べません。

---

スクリプトは、実際の案件で使ったものを短くして、手元で動きを確かめたものです。使う前に、公開フォルダの控えを必ず取ってください。この記事は、当社の作業記録をもとにAIを使って作成しています。

## あわせて読みたい

- [リニューアル公開当日の切り戻し｜判断とDNS反映](/article-site-renewal-rollback-dns)
- [ステージング環境の制限｜発注で書く3つの要件](/article-staging-environment-access-restrictions)
- [ホームページ保守の復旧時間とバックアップの決め方](/article-website-maintenance-backup-requirements)
