# インストールと使い方

## 機能

### リモート操作

- ブラウザから、テキストや画像を添付してどのセッションでも続行できます
- 実行中の応答を追加の指示で誘導したり、応答の完了後に送信するメッセージをキューに入れたりできます
- プロンプトテンプレートとスキル用の `/` パレット、プロジェクト内のファイルやフォルダ用の `@` オートコンプリート
- Web UI から直接、任意のプロジェクトパスに対して新しいセッションを開始できます
- セッションごとに、ブラウザ上でモデルと思考レベルを切り替えられます
- セッションごとのワーカー状態（アイドル / 実行中 / エラー）を表示し、クラッシュ時は自動で復旧します
- 複数のセッションを並行して実行できます。あるセッションで作業を始め、別のセッションの出力を見守れます
- タイマーでプロンプトを実行するスケジュール（`/schedules`）。実行のたびに新しいセッションが作られます
- セッションの横でちょっとした質問ができる、フローティング表示の btw サイドチャット
- コミットしていない git の差分を確認し、行にコメントを付けて、レビューを pi に送信できます
- LAN に安全に公開するための `PI_WEB_TOKEN`。ループバック以外を明示的にバインドする場合は、デフォルトで必須です

### セッションの閲覧

- プロジェクトごとのセッション閲覧、名前での検索、メッセージツリー全体の移動
- サイドバーから、セッション名の変更や、セッションまたはプロジェクト全体のアーカイブ・削除ができます
- セッションタイトルの自動生成
- エージェントが書き出したファイルや大きめのコードブロックをまとめる Artifacts タブ。同じサイドバーにメモと注釈もあります
- アクティビティ表示：ひと続きの思考とツール呼び出しはチャット内で 1 行にまとめられ、クリックすると各ステップを確認できます。**設定 → セッション表示** でオフにできます
- pi の実行中もリアルタイムで差分更新します（fsnotify を使用、遅延は数 ms 程度）
- アクティブなセッションを追尾するフォローモード
- 個々のメッセージへのディープリンク
- セッションごとのトークン数、コスト、モデル使用状況
- 応答の準備ができたときの通知音、ブラウザ通知、（HTTPS 経由の場合は）プッシュ通知
- セッションを JSONL 形式でダウンロード
- pi コマンド `/web`、`/remote`、`/refresh`、`/pi-web`（`status`、`version`、`path`、`token`、`set-token`、`start`、`stop`、`restart`、`remote`、`update`）で、セッションを開く、リモート接続用の QR を表示する、セッションを同期する、サーバーとトークンを管理するといった操作ができます
- `/skill:pi-web`（`pi-web-ctl`）を使うと、セッションから自然言語で pi-web を操作できます。セッションの作成、名前変更、メッセージ送信、プロジェクトの追加、スケジュール、プロジェクトのスクラッチパッド、設定の管理が可能です

## 要件

- [Go](https://go.dev) 1.25 以上（ソースからビルドする場合のみ）
- ブラウザでのチャットとモデル切り替えには、`PATH` 上に `pi` が必要です
- 任意：プルリクエストを表示して開くための `gh`
- Windows の場合：pi のシェルツールには bash シェルが必要です。[Git for Windows](https://git-scm.com/download/win) があれば十分です（pi の Windows 向けドキュメントを参照）

## インストール

### Pi パッケージ（推奨）

```bash
pi install npm:@ygncode/pi-web@beta
```

このコマンド 1 つで、次の処理が行われます。
- npm の pi パッケージを pi のパッケージディレクトリにインストールする
- パッケージの `postinstall` スクリプト（`install.sh`、Windows では `install.ps1`）を実行する
- パッケージのバージョンとプラットフォームに対応する pi-web バイナリを GitHub Releases からダウンロードする
- バイナリを `~/.pi/agent/bin/pi-web`（Windows では `pi-web.exe`）にインストールする
- ログイン時の自動起動を設定する（macOS では launchd、Linux では systemd、Windows では Run キーのランチャー）
- pi コマンド `/web`、`/remote`、`/refresh`、`/pi-web` を登録する（`token` や `set-token` などのサブコマンドは `/pi-web help` で確認できます）

セッションの自動タイトル付けは（拡張機能ではなく）pi-web に組み込まれており、`/settings` ページで設定します。デフォルトで有効です。pi-web は無料の組み込み単語ヒューリスティック（AI は使いません）でセッションに自動で名前を付け、新しいメッセージが届くたびにタイトルを付け直します。セッションごとに一度だけタイトルを付ける設定に変更したり、ヒューリスティックの代わりに、より気の利いたタイトルを書くモデルを選んだりすることもできます。

Linux では、自動起動は `~/.config/systemd/user/pi-web.service` の systemd ユーザーサービスとして設定されます。インストーラーは、その `ExecStart` を実際にインストールされたバイナリのパスに書き換えます。実行時に Tailscale が利用できる場合、pi-web は localhost のサーバーを Tailscale Serve の HTTPS で公開します。systemd のユーザーサービスが使えない場合は、`~/.pi/agent/bin/pi-web -o` で手動実行してください。

特定のプロジェクトにのみインストールする場合（`.pi/settings.json` を通じてチームと共有されます）：

```bash
pi install -l npm:@ygncode/pi-web@beta
```

その後、pi を再起動する（または `/reload` を実行する）と、`/web`、`/pi-web`、`/remote`、`/refresh` が使えるようになります。アクセストークンは `/pi-web token` と `/pi-web set-token` で管理します。

`@ygncode/pi-web` の名前変更中に npm が `ENOTEMPTY` で中断した場合は、npm が残した古い隠しバックアップディレクトリを削除してから、beta チャンネルを再インストールしてください。

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### クイックインストール（ビルドツール不要）

macOS / Linux：

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows（PowerShell）：

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

最新の pi-web バイナリをダウンロードして `/usr/local/bin`（Windows では `~/.pi/agent/bin`）にインストールし、ログイン時の自動起動を設定します。Go、Node、pi は不要です。

### バイナリをダウンロード

ビルド済みバイナリは、各 [GitHub Release](https://github.com/ygncode/pi-web/releases) に添付されています。

```bash
# macOS (Apple Silicon)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-darwin-arm64
chmod +x pi-web

# macOS (Intel)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-darwin-amd64
chmod +x pi-web

# Linux (amd64)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-linux-amd64
chmod +x pi-web

# Linux (arm64)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-linux-arm64
chmod +x pi-web
```

```powershell
# Windows (x64)
irm -OutFile pi-web.exe https://github.com/ygncode/pi-web/releases/latest/download/pi-web-windows-amd64.exe

# Windows (ARM64)
irm -OutFile pi-web.exe https://github.com/ygncode/pi-web/releases/latest/download/pi-web-windows-arm64.exe
```

次に、PATH の通った場所に移動します。

```bash
cp pi-web ~/.pi/agent/bin/
# or system-wide:
sudo cp pi-web /usr/local/bin/
```

### ソースからビルド

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build   # builds the Vite bundle, then embeds it into the Go binary

# optional: put it on PATH
cp pi-web ~/.pi/agent/bin/
```

フロントエンドのバンドルは `web/assets_embed.go` によって埋め込まれるため、`go build` の前に `web/dist` が存在している必要があります。`make build` は両方の手順を順番に実行します。手動でビルドする場合は、`go build ./cmd/pi-web` の前に `npm --prefix web install && npm --prefix web run build` を実行してください。

### インストール済みインスタンスと並行して開発する

インストール済みのインスタンスをポート `31415` で動かしたまま、ソースのチェックアウトを開発モードで起動します。

```bash
make dev
```

`http://127.0.0.1:31416` を開いてください。`make dev` は内部の開発環境変数 `PI_WEB_DEV=1` を設定します。これにより、ソースのチェックアウトは、開発用のランタイムロックと状態ファイルを別に持ちながら、セッション、設定、SQLite データをインストール済みインスタンスと共有します。通常のインストール版や手動で起動したインスタンスには影響がなく、従来どおり単一インスタンスとして動作します。

自律的な処理が重複しないように、開発モードではスケジュールのループ、チャットキューの処理、自動タイトル付け、プッシュ通知は実行されません。開発用 UI からの直接のリクエストは通常どおり動作します。同じチャットセッションを両方のインスタンスから同時に操作しないでください。各プロセスはそれぞれ独自の RPC ワーカーマネージャーを持っています。

`make dev` で Go のホットリロードを行うには、[Air](https://github.com/air-verse/air) が必要です。

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` は開発ハーネス用の内部的な仕組みであり、本番環境向けのマルチインスタンスモードとしてはサポートされていません。

## アンインストール

```bash
pi remove npm:@ygncode/pi-web@beta
```

このコマンドはパッケージの `preuninstall` スクリプト（`uninstall.sh`、Windows では `uninstall.ps1`）を実行します。スクリプトは実行中のインスタンスを停止し、次のものを削除します。

- pi-web バイナリ（`~/.pi/agent/bin/pi-web`、スタンドアロンインストールの場合は `/usr/local/bin/pi-web`）
- バージョンファイル（`~/.pi/agent/pi-web-version`）
- ランタイム状態ファイル（`~/.pi/agent/pi-web/pi-web-state.json`）
- 自動起動の設定（macOS では launchd の plist、Linux では systemd ユーザーサービス、Windows では Run キーのエントリとランチャースクリプト）

後で再インストールしたときに続きから使えるように、データは保持されます。対象は `~/.pi/agent/pi-web.sqlite`、`~/.pi/agent/sessions/` 配下のセッションファイル、`~/.config/pi-web/env`（`PI_WEB_TOKEN` を含む）です。まっさらな状態にしたい場合は、手動で削除してください。

## 使い方

```bash
# Start on the default port (31415)
pi-web

# Start and open a browser
pi-web -o

# Custom port
pi-web -p 8080

# Override bind host (loopback is unauthenticated by default)
pi-web --host 127.0.0.1

# Non-loopback bind requires a token — pi-web refuses to start otherwise
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web --host 192.168.1.50
```

デフォルトでは、pi-web は `127.0.0.1` にバインドします。Tailscale が MagicDNS 有効で動作しており、**かつ `PI_WEB_TOKEN` が設定されている**場合、pi-web は `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` も実行し、tailnet の HTTPS URL を表示します。トークンがない場合、pi-web はループバックのみで待ち受けて Tailscale Serve を使わないため、tailnet 上の他の端末が認証なしでエージェントにアクセスすることはできません。ループバック以外を明示的にバインドする場合も `PI_WEB_TOKEN` の設定が必要です。ローカルでのテスト用に制限を回避するには、`--insecure` を指定してください。

## リモートアクセス

pi-web をローカルで待ち受けたままにして、表示された Tailscale の HTTPS URL に、tailnet 上のスマートフォンやノート PC からアクセスします。

macOS では、Tailscale をインストールして画面上で開き、管理者権限の確認を承認してサインインします。その後、`/pi-web restart` を実行し、続けて `/remote` を実行してください。

Linux では、pi-web をインストールまたは実行する前に、自分のユーザーが Tailscale を管理できるようにしてください。そうしないと、`tailscale serve` に sudo が必要になり、自動起動が失敗することがあります。

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> デフォルトでは、`PI_WEB_TOKEN` が設定されていない限り、pi-web はループバック以外のアドレスへのバインドを拒否します。設定がないと、バインドしたアドレスに到達できる人なら誰でも、セッションを閲覧して pi に指示を送れてしまうためです。ローカルネットワークでのテストのためにこの保護を無効にするには、`--insecure` を指定します。**Tailscale や、マシンの外部から到達できるアドレスでは `--insecure` を使わないでください。**
>
> クライアントは、`Authorization: Bearer <token>` ヘッダーまたは `X-Pi-Token` ヘッダーでトークンを渡すか、`?token=<token>`（またはログイン画面）で一度だけ渡すことができます。クエリ文字列でトークンを受け取ると、pi-web は `pi_token` Cookie を設定し、トークンを取り除いた同じ URL にリダイレクトします。そのため、トークンがアドレスバーやブラウザの履歴に残ることはありません。スクリプトや自動化では、ヘッダーで渡す方法をおすすめします。

## ほかのマシンを使う

1 つの pi-web から、デスクトップ PC やホームサーバーなど、ほかのマシンにある pi セッションを表示して続行できます。あるマシンで pi-web を開くと、Tailscale 経由でほかのマシンに接続します。セッション、リポジトリ、ツール、モデルのログイン情報は、各マシンがそれぞれ保持します。

> **セキュリティ：** この pi-web を使える人は誰でも、追加したすべてのマシンでコマンドを実行できます。自分が所有するマシンだけを追加し、両方のトークンを秘密にして、追加するマシンそのものと同じくらい信頼できる pi-web に追加してください。アクセスは一方向です。追加されたマシンから、こちらのマシンを使うことはできません。

**追加する各マシンで行うこと：**

1. pi をインストールし、モデルプロバイダーにログインします。
2. Tailscale をインストールし、同じ tailnet に参加します。
3. pi-web をインストールします。**設定 → マシン** があるバージョンである必要があります。
4. pi の中で `/pi-web status` を実行して URL を、`/pi-web token` を実行してトークンを確認します。`remote:` の URL を使い、`?token=` とそれ以降は除いてください。`https://machine.tailnet.ts.net:31415` のような形式になります。

**pi-web を開くマシンで行うこと：**

1. このマシンにもトークンが設定されていることを確認します。トークンがないと、pi-web はマシンの追加を拒否します。`/pi-web token` で何も表示されない場合は、`/pi-web set-token <token>` で設定してから `/pi-web restart` を実行してください。再起動すると、実行中のセッションは停止します。
2. **設定 → マシン** を開き、**マシンを追加** を選びます。
3. 相手のマシンの Tailscale URL とトークンを入力し、**接続をテスト** を選んでから保存します。

ヘッダーにマシンのボタンが表示されます。初期状態は **すべてのマシン** で、すべてを 1 か所にまとめて表示します。

- サイドバーには、すべてのマシンのプロジェクトとセッションが、マシンごとにグループ化されて表示されます。
- **プロジェクトを管理** の **マシン** メニューで、変更対象のマシンを選べます。
- 検索（`⌘K`）では、文字を入力するとすべてのマシンのセッションが検索されます。

メッセージ入力欄の下のバーには、そのセッションのマシンの CPU とメモリの使用量が表示されます。**設定 → セッション表示** でオフにできます。

マシンを 1 台ずつ表示するには、ヘッダーのボタンからマシンを選びます。選択内容はこのブラウザに記憶されます。

各セッションはそれぞれのマシン上で実行され、どのマシンかはメッセージ入力欄に表示されます。セッションのファイル、git、メモ、モデル、MCP サーバーはそのマシンのものであり、スケジュールも同様です。テーマ、フォント、言語、サウンドは、すべてのマシンで共通です。異なるマシンのセッションを別々のタブで開くこともできます。複数のセッションタブを同時に開いたままにするには、Tailscale の HTTPS URL を使ってください。`http://127.0.0.1` 経由では、3 つ目のタブの読み込みが止まることがあります。

### 複数マシンの設定

開いている pi-web の **設定** で、すべてのマシンを管理できます。

- **全マシン共通の設定：** テーマ、フォント、言語、サウンド、通知、セッションの表示内容。一度変更すれば、すべてのマシンのセッションに適用されます。
- **マシンごとの設定：** デフォルトモデル、MCP サーバー、スケジュール、セッションタイトル、その他いくつかのオプション。セクションの上部でマシンを選んでから、設定を変更してください。**スケジュール** には、すべてのマシンがまとめて表示されます。

**スケジュール** ページには、すべてのマシンのスケジュールが一覧表示されます。各スケジュールは、それが属するマシンで、そのマシンの pi-web が実行中の場合にのみ実行されます。

オフラインのマシンの設定は変更できません。ほかのマシンは引き続き利用できます。

### マシンの状態

| 状態 | 対処方法 |
|---|---|
| 準備完了 | 対処は不要です |
| オフライン | ほかのマシンは引き続き利用できます。そのマシンの電源が入っていて、Tailscale に接続され、pi-web が実行されていることを確認してください |
| トークンが拒否されました | そのマシンのトークンが変更されています。マシンを編集して、新しいトークンを入力してください |
| pi-web の更新が必要です | ここから更新してください（下記参照） |
| pi に使用可能なモデルがありません | そのマシンの pi で、モデルプロバイダーにログインしてください |

### 各マシンの pi-web を更新する

**設定 → マシン** には、今使っているマシンを含む、すべてのマシンのバージョンが表示されます。**更新を確認** で新しいリリースを確認できます。**更新** は 1 台のマシンを更新し、**すべて更新** は更新が必要なすべてのマシンを更新します。更新中はページを閉じてもかまいません。

- 各マシンでは、更新後に pi-web が再起動します。**これにより、そのマシンで pi-web が実行しているセッションは停止します。** 確認の前に、その数が表示されます。再起動前にそのマシンで別のセッションが開始された場合、pi-web は再起動しません。そのマシンは古いバージョンで動作し続けるため、後でもう一度更新してください。再起動直前の数秒間に送ったメッセージは失われる可能性があるので、更新中のマシンでは作業を始めないでください。
- **すべて更新** は、ほかのマシンを先に更新し、今使っているマシンを最後に更新します。いずれかが失敗するとそこで停止し、何が問題だったかを表示します。
- 電源が切れているマシン、トークンが拒否されるマシン、開発ビルドを実行しているマシンは対象外です。
- あるマシンで pi-web を手動で起動した場合、更新後にそれを自動で起動し直すものはありません。その場合、pi-web は更新をインストールしてから、そのマシンで再起動するよう求めます。beta.45 以前のバージョンはこれを検出できません。pi-web はそのまま停止するため、手動で起動し直す必要があります。

「すべてのマシンの pi-web を更新して」のように、pi に頼むこともできます。

マシンを削除しても一覧から外れるだけで、そのマシンのセッションはそのまま残ります。ノート PC を紛失した場合などにアクセス権を取り消すには、そのノート PC に追加していたマシンの `PI_WEB_TOKEN` を変更し、それぞれのマシンで pi-web を再起動してください。

入力したトークンは `~/.pi/agent/pi-web/machines.json` に保存され、自分のユーザーだけが読み取れます。

### ヘッドレス：独自の Web ページを持たないマシン

あるマシンを別の pi-web 経由でしか使わない場合は、そのマシン自体の Web ページを無効にできます。これをヘッドレスモードと呼びます。pi-web 自体は同じもので、セッション、スケジュール、設定は以前と同じように動作しますが、そのマシンを追加した pi-web からしか利用できません。マシン自身のアドレスでは、ページもログインフォームも表示されません。

先にそのマシンをメインの pi-web に追加し、状態が **準備完了** であることを確認してください。

**有効にする。** ページを表示させたくないマシンで、次の手順を行います。

1. `~/.config/pi-web/env` に次の行を追加します。

   ```
   PI_WEB_HEADLESS=1
   ```

2. pi で `/pi-web restart` を実行します。そのマシンで実行中のセッションは停止します。

**無効にする。** 上の行を削除してから、もう一度 `/pi-web restart` を実行します。

pi-web を手動で起動する場合は、代わりに `pi-web --headless` を使ってください。ヘッドレスモードにはトークンが必要です。トークンがないと pi-web は起動しません。

> マシンがヘッドレスで、メインの pi-web が停止している間は、ブラウザからそのマシンにアクセスできません。そのマシンのターミナルでは、引き続き pi を使えます。

## ブラウザチャット

セッションページを開き、下部の入力欄を使うと、そのセッションをそのまま続けられます。

- `Enter` で送信、`Shift+Enter` で改行します
- 画像は入力欄に直接貼り付けるか、添付ボタンで選択できます
- モデル選択と思考レベルの切り替えは入力欄のツールバーにあり、変更は対応する pi ワーカーに即座に反映されます
- pi の処理中は、`Enter` で実行が終わるまでメッセージをキューに入れ、`Ctrl+Enter`（または `⌘Enter`）で現在の応答を誘導します。スマートフォンでは、メッセージをキューに入れてから、その行の矢印をタップして誘導します。停止ボタンで実行をキャンセルできます
- メッセージの先頭で `/` を入力するとプロンプトテンプレートとスキルが、任意の位置で `@` を入力するとファイルやフォルダのパスが補完できます
- アクティブな各セッションには専用の `pi --mode rpc` ワーカーが割り当てられるため、異なるセッションが互いをブロックすることはありません

## ログイン時の自動起動

### macOS

```bash
cp init/com.pi-web.plist ~/Library/LaunchAgents/
launchctl load ~/Library/LaunchAgents/com.pi-web.plist
```

### Linux (systemd)

```bash
# Install the systemd user service
mkdir -p ~/.config/systemd/user
cp init/pi-web.service ~/.config/systemd/user/

# Optional: set your PI_WEB_TOKEN for non-loopback binds
# (or use /pi-web set-token <token> from inside pi)
mkdir -p ~/.config/pi-web
echo 'PI_WEB_TOKEN=your-token-here' > ~/.config/pi-web/env

# Enable and start
systemctl --user daemon-reload
systemctl --user enable --now pi-web.service

# Check status
systemctl --user status pi-web.service

# View logs
journalctl --user -u pi-web.service -f
```

> ログイン前のシステム起動時にサービスを開始するには、代わりにシステムサービスを使ってください。`init/pi-web.service` を `/etc/systemd/system/` にコピーし、`sudo systemctl` を使います。

### Windows

インストーラーが、管理者権限なしでこの設定を自動的に行います。`HKCU\Software\Microsoft\Windows\CurrentVersion\Run` の `pi-web` エントリがログイン時に `~/.config/pi-web/pi-web-start.vbs` を起動し、このスクリプトが `~/.config/pi-web/env`（`PI_WEB_TOKEN`、`PATH` など）を読み込んだ後、バイナリを非表示で（コンソールウィンドウなしで）起動します。

手動で管理する場合：

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Windows にはサービスの監視機能がありません。pi-web がクラッシュすると、次のログインまで停止したままになります（ほかのプラットフォームでは launchd / systemd が自動的に再起動します）。

## トラブルシューティング

### プロバイダーがターミナルでは動作するのに、pi-web にはそのモデルが表示されない

そのプロバイダーは、`~/.zshrc` や `~/.bashrc` で設定した変数からログイン情報を取得していると考えられます。ログイン時に起動する pi-web は、これらのファイルを読み込みません。その変数を `~/.config/pi-web/env` にも記述してください。

たとえば、Claude Code が `CLAUDE_CODE_OAUTH_TOKEN` でログインしている場合：

1. `~/.config/pi-web/env` に次の行を追加します。`export` も引用符も付けないでください。

   ```
   CLAUDE_CODE_OAUTH_TOKEN=your-token-here
   ```

2. pi で `/pi-web restart` を実行します。pi-web が実行中のセッションは停止します。

これで、モデル選択にモデルが表示されます。後でトークンを変更した場合は、このファイルの内容も変更して、もう一度再起動してください。

macOS では、beta.45 より新しいバージョンが必要です。macOS や Linux で pi-web を手動で起動する場合、このファイルは読み込まれず、起動元のターミナルの変数が使われます。
