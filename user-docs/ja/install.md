# インストールと使い方

## 機能

### リモート操作

- テキストや画像の添付を使って、ブラウザから任意のセッションを継続
- 実行中の応答をフォローアップで軌道修正、または完了時に送信するメッセージをキューに追加
- プロンプトテンプレートとスキル用の `/` パレット、プロジェクト内のファイルとフォルダの `@` オートコンプリート
- Web UI から直接、任意のプロジェクトパスを指定して新しいセッションを開始
- セッションごとのブラウザ内モデル切り替えと思考レベルセレクター
- セッションごとのワーカー状態表示（待機中 / 実行中 / エラー）と、クラッシュ時の自動復旧
- 複数のセッションを並行して実行 — 一方で作業を始めて、別のセッションのストリーミングを確認
- タイマーでプロンプトを実行するスケジュール（`/schedules`）。実行のたびに新しいセッションを作成
- セッションの横でちょっとした質問ができる、フローティング表示の btw サイドチャット
- コミットされていない git diff をレビューし、行にコメントして、レビュー結果を pi に送信
- LAN に安全に公開するための `PI_WEB_TOKEN` — ループバック以外を明示的にバインドする場合はデフォルトで必須

### セッションの閲覧

- プロジェクトごとのセッション閲覧、名前による検索、メッセージツリー全体のナビゲーション
- サイドバーからセッション名の変更、セッションやプロジェクト全体のアーカイブ・削除
- セッションタイトルの自動生成
- エージェントが書き出したファイルや大きめのコードブロックを表示する Artifacts タブ。同じサイドバーでメモと注釈も利用可能
- pi の実行中もリアルタイムで差分更新（fsnotify を使用、遅延は数 ms 程度）
- アクティブなセッションを追尾するフォローモード
- 個々のメッセージへのディープリンク
- セッションごとのトークン数、コスト、モデル使用状況
- 応答の準備ができたときのサウンド通知、ブラウザ通知、（HTTPS 経由では）プッシュ通知
- セッションを JSONL としてダウンロード
- セッションを開く、リモート用 QR の表示、セッションの同期、サーバーとそのトークンの管理を行う pi コマンド `/web`、`/remote`、`/refresh`、`/pi-web`（`status`、`version`、`path`、`token`、`set-token`、`start`、`stop`、`restart`、`remote`、`update`）
- `/skill:pi-web`（`pi-web-ctl`）により、セッションから自然言語で pi-web を操作可能：セッションの作成・名前変更・メッセージ送信、プロジェクトの追加、スケジュール・プロジェクトのスクラッチパッド・設定の管理

## 要件

- [Go](https://go.dev) 1.25+（ソースからビルドする場合のみ）
- ブラウザでのチャットやモデル切り替えには、`PATH` 上に `pi` が必要
- 任意：プルリクエストの表示と作成には `gh`
- Windows の場合：pi のシェルツールには bash シェルが必要 — [Git for Windows](https://git-scm.com/download/win) で十分です（pi の Windows 向けドキュメントを参照）

## インストール

### pi パッケージ（推奨）

```bash
pi install npm:@ygncode/pi-web@beta
```

このコマンド 1 つで次の処理が行われます：
- npm の pi パッケージを pi のパッケージディレクトリにインストール
- パッケージの `postinstall` スクリプト（`install.sh`、Windows では `install.ps1`）を実行
- パッケージのバージョンとプラットフォームに対応する pi-web バイナリを GitHub Releases からダウンロード
- `~/.pi/agent/bin/pi-web`（Windows では `pi-web.exe`）にインストール
- ログイン時の自動起動を設定（macOS は launchd、Linux は systemd、Windows は Run キーのランチャー）
- pi コマンド `/web`、`/remote`、`/refresh`、`/pi-web` を登録（`token` や `set-token` などのサブコマンドは `/pi-web help` で確認できます）

セッションの自動タイトル付けは（拡張機能ではなく）pi-web に組み込まれており、`/settings` ページで設定します。デフォルトで有効です。pi-web は無料の組み込みの単語ヒューリスティック（AI 不使用）でセッションに自動で名前を付け、新しいメッセージのたびにタイトルを更新します。タイトル付けをセッションごとに 1 回だけにしたり、ヒューリスティックの代わりにモデルを選んでより賢いタイトルを生成させたりすることもできます。

Linux では、自動起動は `~/.config/systemd/user/pi-web.service` の systemd ユーザーサービスとして設定されます。インストーラーは `ExecStart` を実際にインストールされたバイナリのパスに書き換えます。実行時に Tailscale が利用できる場合、pi-web は Tailscale Serve の HTTPS で localhost のサーバーを公開します。ユーザー systemd が利用できない場合は、`~/.pi/agent/bin/pi-web -o` で手動実行してください。

特定のプロジェクトにのみインストールする場合（`.pi/settings.json` を通じてチームと共有されます）：

```bash
pi install -l npm:@ygncode/pi-web@beta
```

その後、pi を再起動し（または `/reload` を実行し）、`/web`、`/pi-web`、`/remote`、`/refresh` を使用します。アクセストークンは `/pi-web token` と `/pi-web set-token` で管理します。

`@ygncode/pi-web` のリネーム中に npm が `ENOTEMPTY` で中断する場合は、npm が残した古い隠しバックアップディレクトリを削除してから、beta チャンネルを再インストールしてください：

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

### バイナリのダウンロード

ビルド済みバイナリは各 [GitHub Release](https://github.com/ygncode/pi-web/releases) に添付されています。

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

次に、PATH の通った場所に移動します：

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

フロントエンドのバンドルは `web/assets_embed.go` によって埋め込まれるため、`go build` の前に
`web/dist` が存在している必要があります。`make build` は両方の手順を順番に実行します。手動で
ビルドする場合は、`go build ./cmd/pi-web` の前に
`npm --prefix web install && npm --prefix web run build` を実行してください。

### インストール済みインスタンスと並行して開発する

インストール済みのインスタンスをポート `31415` で実行したまま、ソースの
チェックアウトを開発モードで起動します：

```bash
make dev
```

`http://127.0.0.1:31416` を開きます。`make dev` は内部の開発用環境変数
`PI_WEB_DEV=1` を設定するため、ソースのチェックアウトはセッション、設定、
SQLite データをインストール済みインスタンスと共有しつつ、開発用の
ランタイムロックと状態ファイルは別々に保持します。通常のインストール版や手動で起動した
インスタンスには変更がなく、従来どおり単一インスタンスとして動作します。

自律的な処理の重複を防ぐため、開発モードではスケジュールループ、チャットキューの
送信処理、自動タイトル付け、プッシュ通知は実行されません。開発用 UI から直接行う
リクエストは通常どおり動作します。同じチャットセッションを両方のインスタンスから
同時に操作しないでください。各プロセスはそれぞれ独自の RPC ワーカーマネージャーを
持っています。

`make dev` には、Go のホットリロード用に [Air](https://github.com/air-verse/air) が必要です：

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` は開発用ハーネスの内部的な仕組みであり、本番環境向けのマルチインスタンス
モードとしてはサポートされていません。

## アンインストール

```bash
pi remove npm:@ygncode/pi-web@beta
```

パッケージの `preuninstall` スクリプト（`uninstall.sh`、Windows では `uninstall.ps1`）が
実行され、実行中のインスタンスを停止して次のものを削除します：

- pi-web バイナリ（`~/.pi/agent/bin/pi-web`、スタンドアロンインストールの場合は `/usr/local/bin/pi-web`）
- バージョンファイル（`~/.pi/agent/pi-web-version`）
- ランタイム状態ファイル（`~/.pi/agent/pi-web/pi-web-state.json`）
- 自動起動の設定（macOS は launchd の plist、Linux は systemd ユーザーサービス、Windows は Run キーのエントリとランチャースクリプト）

後で再インストールしたときに続きから使えるように、データは保持されます：
`~/.pi/agent/pi-web.sqlite`、`~/.pi/agent/sessions/` 以下のセッションファイル、
および `~/.config/pi-web/env`（`PI_WEB_TOKEN` を含む）。完全にまっさらな状態にしたい場合は、手動で削除してください。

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

デフォルトでは、pi-web は `127.0.0.1` にバインドします。MagicDNS を有効にした Tailscale が実行中で、**かつ `PI_WEB_TOKEN` が設定されている**場合、pi-web は `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` も実行し、HTTPS の tailnet URL を表示します。トークンがない場合、pi-web はループバックのみで待ち受けて Tailscale Serve をスキップするため、tailnet 上の他の端末が認証なしでエージェントにアクセスすることはできません。ループバック以外を明示的にバインドする場合も `PI_WEB_TOKEN` の設定が必須です。ローカルでのテストでこれを回避するには `--insecure` を指定します。

## リモートアクセス

pi-web をローカルで待ち受けさせたまま、tailnet 上のスマートフォンやノート PC から、表示された Tailscale の HTTPS URL にアクセスします。

macOS では、Tailscale をインストールして対話的に開き、管理者権限のプロンプトを承認してサインインします。その後、`/pi-web restart` を実行し、続けて `/remote` を実行します。

Linux では、pi-web をインストールまたは実行する前に、自分のユーザーが Tailscale を管理できるようにしてください。そうしないと `tailscale serve` に sudo が必要になり、自動起動が失敗する可能性があります：

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> デフォルトでは、pi-web は `PI_WEB_TOKEN` が設定されていない限り、ループバック以外のアドレスへのバインドを拒否します。そうしないと、バインドしたアドレスに到達できる人なら誰でもセッションを閲覧し、pi に指示を送れてしまうためです。ローカルネットワークでのテストでこの保護を無効にするには `--insecure` を指定します。**Tailscale 上や、マシンの外部から到達できるアドレスでは `--insecure` を使わないでください。**
>
> クライアントは、`Authorization: Bearer <token>` ヘッダー、`X-Pi-Token` ヘッダー、または一度だけ `?token=<token>`（もしくはログインプロンプト）でトークンを渡せます。クエリ文字列でトークンを受け取ると、pi-web は `pi_token` Cookie を設定し、トークンを取り除いた同じ URL にリダイレクトするため、アドレスバーやブラウザ履歴にトークンが残りません。スクリプトや自動化では、ヘッダーを使う方法を推奨します。

## 他のマシンを使う

1 つの pi-web から、デスクトップや自宅サーバーなど、他のマシンの pi セッションを表示して継続できます。いずれか 1 台のマシンで pi-web を開くと、Tailscale 経由で他のマシンに接続します。各マシンは、それぞれのセッション、リポジトリ、ツール、モデルのログイン情報を保持します。

> **セキュリティ：** この pi-web を使える人は、追加したすべてのマシンでコマンドを実行できます。自分が所有するマシンだけを追加し、両方のトークンを秘密にして、そのマシン自体と同じくらい信頼できる pi-web にのみ追加してください。アクセスは一方向です。追加されたマシンからこのマシンを使うことはできません。

**追加する各マシンで：**

1. pi をインストールし、モデルプロバイダーにログインします。
2. Tailscale をインストールし、同じ tailnet に参加します。
3. pi-web をインストールします。**設定 → マシン**があるバージョンが必要です。
4. pi 内で `/pi-web status` を実行して URL を、`/pi-web token` を実行してトークンを確認します。`remote:` の URL を使い、`?token=` 以降はすべて除いてください。`https://machine.tailnet.ts.net:31415` のような形式になります。

**pi-web を開くマシンで：**

1. こちらのマシンにもトークンがあることを確認します。トークンがないと、pi-web はマシンの追加を拒否します。`/pi-web token` で何も表示されない場合は、`/pi-web set-token <token>` で設定してから `/pi-web restart` を実行します。再起動すると、実行中のセッションは停止します。
2. **設定 → マシン**を開き、**マシンを追加**を選びます。
3. Tailscale の URL と相手のマシンのトークンを入力し、**接続をテスト**を選んでから保存します。

ヘッダーにマシンボタンが表示されます。初期状態は**すべてのマシン**で、すべてが 1 か所に表示されます：

- サイドバーには、すべてのマシンのプロジェクトとセッションがマシンごとにまとめて表示されます。
- **プロジェクトを管理**には、変更対象のマシンを選ぶ**マシン**メニューがあります。
- 検索（`⌘K`）は、入力を始めるとすべてのマシンのセッションを検索します。

メッセージ入力欄の下のバーには、そのセッションのマシンの CPU とメモリの使用量が表示されます。**設定 → セッション表示**でオフにできます。

1 台ずつ表示するには、ヘッダーのボタンからマシンを選びます。pi-web は、選択内容をこのブラウザに記憶します。

各セッションはそれぞれのマシン上で実行され、メッセージ入力欄にどのマシンかが表示されます。セッションのファイル、git、メモ、モデル、MCP サーバーはそのマシンのものであり、スケジュールも同様です。テーマ、フォント、言語、サウンドはすべてのマシンで共通です。異なるマシンのセッションを別々のタブで開くこともできます。複数のセッションタブを同時に開いたままにするには、Tailscale の HTTPS URL を使ってください。`http://127.0.0.1` 経由では、3 つ目のタブが読み込まれなくなることがあります。

### 複数マシンの設定

開いている pi-web の**設定**で、すべてのマシンを管理します。

- **全マシン共通の設定：** テーマ、フォント、言語、サウンド、通知、セッションの表示項目。一度変更すれば、すべてのマシンのセッションに適用されます。
- **マシンごとの設定：** デフォルトモデル、MCP サーバー、スケジュール、セッションタイトル、その他いくつかのオプション。セクション上部でマシンを選んでから設定を変更します。**スケジュール**にはすべてのマシンが一度に表示されます。

**スケジュール**ページには、すべてのマシンのスケジュールが一覧表示されます。各スケジュールは所属するマシンで実行され、そのマシンで pi-web が動作している間のみ実行されます。

オフラインのマシンの設定は変更できません。他のマシンは引き続き動作します。

### マシンの状態

| 状態 | 対処方法 |
|---|---|
| 準備完了 | 対処不要 |
| オフライン | 他のマシンは引き続き動作します。そのマシンの電源が入っていて、Tailscale に接続され、pi-web が実行中であることを確認してください |
| トークンが拒否されました | トークンが変更されています。マシンを編集して新しいトークンを入力してください |
| pi-web の更新が必要 | ここから更新してください（下記参照） |
| pi に使用可能なモデルがありません | そのマシンの pi でモデルプロバイダーにログインしてください |

### 各マシンの pi-web を更新する

**設定 → マシン**には、今使っているマシンを含むすべてのマシンのバージョンが表示されます。**更新を確認**は新しいリリースを確認します。**更新**は 1 台のマシンを、**すべて更新**は更新が必要なすべてのマシンを更新します。更新中はページを閉じてもかまいません。

- 更新後、各マシンで pi-web が再起動します。**これにより、そのマシンで pi-web が実行中のセッションは停止します**。確認する前に、pi-web がその件数を表示します。再起動前にそのマシンで別のセッションが開始された場合、pi-web は再起動しません。そのマシンは古いバージョンのまま動作し続け、後でもう一度更新できます。ただし、再起動の直前の数秒間に送信したメッセージは失われる可能性があるため、更新中のマシンでは作業を始めないでください。
- **すべて更新**は、先に他のマシンを更新し、今使っているマシンを最後に更新します。いずれかが失敗するとそこで停止し、問題の内容を表示します。
- 電源が切れているマシン、トークンを拒否するマシン、開発ビルドを実行しているマシンは対象外です。
- あるマシンで pi-web を手動で起動した場合、更新後に自動で再起動する手段がありません。この場合、pi-web は更新をインストールし、そのマシンで再起動するよう求めます。バージョン beta.45 以前はこれを検出できないため、pi-web はそのまま停止します。もう一度起動してください。

「すべてのマシンの pi-web を更新して」のように pi に頼むこともできます。

マシンを削除しても一覧から外れるだけで、そのセッションは元の場所に残ります。ノート PC を紛失した場合などにアクセスを取り消すには、そのノート PC に追加していた各マシンで `PI_WEB_TOKEN` を変更し、それぞれの pi-web を再起動してください。

入力したトークンは `~/.pi/agent/pi-web/machines.json` に保存され、自分のユーザーだけが読み取れます。

### ヘッドレス：独自の Web ページを持たないマシン

あるマシンを別の pi-web 経由でしか使わない場合は、そのマシン自身の Web ページを無効にできます。これをヘッドレスモードと呼びます。pi-web 自体は同じで、セッション、スケジュール、設定はこれまでどおり動作しますが、そのマシンを追加した pi-web からのみ利用できます。マシン自身のアドレスでは、ページもログインフォームも表示されません。

先にそのマシンをメインの pi-web に追加し、状態が**準備完了**であることを確認してください。

**有効にする。** ページを表示させないマシンで次の操作を行います：

1. `~/.config/pi-web/env` に次の行を追加します：

   ```
   PI_WEB_HEADLESS=1
   ```

2. pi で `/pi-web restart` を実行します。そのマシンで実行中のセッションは停止します。

**無効にする。** その行を削除してから、もう一度 `/pi-web restart` を実行します。

pi-web を手動で起動する場合は、代わりに `pi-web --headless` を使います。ヘッドレスモードにはトークンが必要で、トークンがないと pi-web は起動しません。

> マシンがヘッドレスで、メインの pi-web が停止している間は、ブラウザからそのマシンにアクセスできません。そのマシンのターミナルで pi を使うことは引き続き可能です。

## ブラウザチャット

セッションページを開き、下部の入力欄を使って、そのセッションをそのまま継続できます。

- `Enter` で送信、`Shift+Enter` で改行
- 画像を入力欄に直接貼り付けるか、添付ボタンで選択
- モデルピッカーと思考レベルセレクターは入力欄のツールバーにあります。変更は基盤の pi ワーカーに即座に反映されます
- pi の実行中は、`Enter` でメッセージを実行終了までキューに追加し、`Ctrl+Enter`（または `⌘Enter`）で現在の応答を軌道修正します。スマートフォンでは、メッセージをキューに追加してから、その行の矢印をタップすると軌道修正できます。停止ボタンは実行をキャンセルします
- メッセージの先頭で `/` を入力するとプロンプトテンプレートとスキル、任意の位置で `@` を入力するとファイルやフォルダのパスを指定できます
- アクティブな各セッションには専用の `pi --mode rpc` ワーカーが割り当てられるため、異なるセッション同士が互いをブロックすることはありません

## ログイン時の自動起動

### macOS

```bash
cp init/com.pi-web.plist ~/Library/LaunchAgents/
launchctl load ~/Library/LaunchAgents/com.pi-web.plist
```

### Linux（systemd）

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

> ログイン前の起動時点でサービスを開始するには、代わりにシステムサービスを使います：
> `init/pi-web.service` を `/etc/systemd/system/` にコピーし、`sudo systemctl` を使用してください。

### Windows

インストーラーが管理者権限なしで自動的に設定します。
`HKCU\Software\Microsoft\Windows\CurrentVersion\Run` の下の `pi-web` エントリが、
ログイン時に `~/.config/pi-web/pi-web-start.vbs` を起動します。このスクリプトは
`~/.config/pi-web/env`（`PI_WEB_TOKEN`、`PATH` など）を読み込んだ後、バイナリを
非表示で（コンソールウィンドウなしで）起動します。

手動で管理するには：

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Windows にはサービス監視の仕組みがありません。pi-web がクラッシュすると、次にログインするまで
停止したままになります（他のプラットフォームでは launchd や systemd が自動的に
再起動します）。

## トラブルシューティング

### プロバイダーがターミナルでは動作するのに、pi-web ではそのモデルが表示されない

そのプロバイダーは、`~/.zshrc` または `~/.bashrc` で設定した変数からログイン情報を取得している可能性があります。ログイン時に起動する pi-web は、これらのファイルを読み込みません。その変数を `~/.config/pi-web/env` にも記述してください。

たとえば、Claude Code が `CLAUDE_CODE_OAUTH_TOKEN` でログインしている場合は、次のようにします。

1. `~/.config/pi-web/env` に次の行を追加します。`export` や引用符は付けないでください。

   ```
   CLAUDE_CODE_OAUTH_TOKEN=your-token-here
   ```

2. pi で `/pi-web restart` を実行します。これにより、pi-web が実行中のセッションは停止します。

その後、モデルピッカーにモデルが表示されます。後でトークンを変更した場合は、このファイルの値も変更し、もう一度再起動してください。

macOS では、beta.45 より新しいバージョンが必要です。macOS または Linux で pi-web を手動で起動した場合、このファイルは読み込まれず、起動元のターミナルの変数が使用されます。
