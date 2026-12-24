# インストールと使い方

## 機能

### リモート操作

- テキストや画像を添付して、任意のセッションをブラウザから継続
- 実行中の応答をフォローアップで軌道修正(ステア)したり、完了後に送信するメッセージをキューに追加したりできます
- プロンプトテンプレートとスキル用の `/` パレット、プロジェクト内のファイルとフォルダー用の `@` オートコンプリート
- Web UI から直接、任意のプロジェクトパスに対して新しいセッションを開始
- セッションごとに、ブラウザ内でのモデル切り替えと思考レベルの選択
- セッションごとのワーカーステータス(アイドル / 実行中 / エラー)と、クラッシュ時の自動復旧
- 複数セッションの並列実行 — 一方で作業を開始し、別のセッションのストリームを見守れます
- タイマーでプロンプトを実行するスケジュール(`/schedules`)。実行ごとに新しいセッションを使用
- セッションの横でちょっとした質問ができる、フローティング表示の btw サイドチャット
- 未コミットの git diff をレビューし、行にコメントを付けて、レビューを pi に送信
- LAN に安全に公開するための `PI_WEB_TOKEN` — ループバック以外への明示的なバインドではデフォルトで必須

### セッションの閲覧

- プロジェクト別にセッションを閲覧し、名前で検索し、メッセージツリー全体をナビゲート
- サイドバーから、セッションの名前変更や、セッションまたはプロジェクト全体のアーカイブと削除
- セッションタイトルの自動生成
- エージェントが書き込んだファイルや大きめのコードブロックを表示するアーティファクトタブ。ノートと注釈も同じサイドバーに表示
- pi の実行中もライブで差分更新(fsnotify 経由、約数ミリ秒の遅延)
- アクティブなセッションを追尾するフォローモード
- 個々のメッセージへのディープリンク
- セッションごとのトークン、コスト、モデルの使用状況
- 応答の準備ができたときのサウンド通知、ブラウザ通知、(HTTPS 経由の場合)プッシュ通知
- セッションを JSONL としてダウンロード
- 静的スナップショットをシークレット GitHub Gist として共有
- セッションを開く、リモート QR、セッション同期、サーバーとそのトークンの管理を行うための pi コマンド `/web`、`/remote`、`/refresh`、`/pi-web`(`status`、`version`、`path`、`token`、`set-token`、`start`、`stop`、`restart`、`remote`、`update`)
- セッションから自然言語で pi-web を操作できる `/skill:pi-web`(`pi-web-ctl`): セッションの作成、名前変更、メッセージ送信、プロジェクトの追加、スケジュール、プロジェクトのスクラッチパッド、設定の管理

## 要件

- [Go](https://go.dev) 1.25+(ソースからビルドする場合のみ)
- ブラウザチャットとモデル切り替えには、`PATH` 上に `pi` が必要
- 任意: 共有用の `gh`
- Windows の場合: pi のシェルツールには bash シェルが必要です — [Git for Windows](https://git-scm.com/download/win) で十分です(pi の Windows 向けドキュメントを参照)

## インストール

### Pi パッケージ(推奨)

```bash
pi install npm:@ygncode/pi-web@beta
```

このコマンド 1 つで次の処理が行われます:
- npm の pi パッケージを pi のパッケージディレクトリ配下にインストール
- パッケージの `postinstall` スクリプト(`install.sh`、Windows では `install.ps1`)を実行
- パッケージのバージョンとプラットフォームに合った pi-web バイナリを GitHub Releases からダウンロード
- `~/.pi/agent/bin/pi-web`(Windows では `pi-web.exe`)にインストール
- ログイン時の自動起動を設定(macOS では launchd、Linux では systemd、Windows では Run キーのランチャー)
- pi コマンド `/web`、`/remote`、`/refresh`、`/pi-web` を登録(`token` や `set-token` を含むサブコマンドは `/pi-web help` で確認できます)

セッションの自動タイトル付けは(拡張機能ではなく)pi-web に組み込まれており、`/settings` ページで設定します。デフォルトで有効です。pi-web は無料の組み込み単語ヒューリスティック(AI 不使用)でセッションに自動的に名前を付け、新しいメッセージのたびにタイトルを付け直します。タイトル付けをセッションごとに 1 回だけにしたり、ヒューリスティックの代わりにモデルを選んでより賢いタイトルを書かせたりすることもできます。

Linux では、自動起動は `~/.config/systemd/user/pi-web.service` のユーザー systemd サービスとして設定されます。インストーラーは、その `ExecStart` を実際にインストールされたバイナリのパスに書き換えます。実行時に Tailscale が利用可能であれば、pi-web は Tailscale Serve HTTPS で localhost サーバーを公開します。ユーザー systemd が利用できない場合は、`~/.pi/agent/bin/pi-web -o` で手動で実行してください。

特定のプロジェクトにのみインストールする場合(`.pi/settings.json` を通じてチームと共有):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

その後、pi を再起動(または `/reload` を実行)し、`/web`、`/pi-web`、`/remote`、`/refresh` を使用します。アクセストークンは `/pi-web token` と `/pi-web set-token` で管理します。

`@ygncode/pi-web` の名前変更中に npm が `ENOTEMPTY` で中断する場合は、npm の古い隠しバックアップディレクトリを削除し、beta チャンネルを再インストールしてください:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### クイックインストール(ビルドツール不要)

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows(PowerShell):

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

最新の pi-web バイナリをダウンロードして `/usr/local/bin`(Windows では `~/.pi/agent/bin`)にインストールし、ログイン時の自動起動を設定します。Go、Node、pi は不要です。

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

その後、PATH の通った場所に移動します:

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

フロントエンドバンドルは `web/assets_embed.go` によって埋め込まれるため、`go build` の前に
`web/dist` が存在している必要があります。`make build` は両方のステップを順番に実行します。手動でビルドする場合は、
`go build ./cmd/pi-web` の前に `npm --prefix web install && npm --prefix web run build` を
実行してください。

### インストール済みインスタンスと並行して開発する

インストール済みインスタンスをポート `31415` で実行したまま、ソースの
チェックアウトを開発モードで起動します:

```bash
make dev
```

`http://127.0.0.1:31416` を開きます。`make dev` は内部用の開発環境変数 `PI_WEB_DEV=1` を
設定します。これにより、ソースのチェックアウトは、開発用に別のランタイムロックと状態ファイルを
保持しながら、セッション、設定、SQLite データをインストール済みインスタンスと共有します。
通常のインストール済みインスタンスや手動で起動したインスタンスは変更されず、
従来の単一インスタンスの動作を維持します。

自律的な作業の重複を防ぐため、開発モードではスケジュールループ、チャットキューの
ドレイン処理、自動タイトル付け、プッシュ通知は実行されません。開発用 UI から行った
直接のリクエストは引き続き機能します。同じチャットセッションを両方のインスタンスから
同時に操作しないでください。各プロセスは独自の RPC ワーカーマネージャーを
持っています。

`make dev` で Go のホットリロードを行うには [Air](https://github.com/air-verse/air) が必要です:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` は開発ハーネス用の内部的な仕組みであり、サポート対象の本番向け
マルチインスタンスモードではありません。

## アンインストール

```bash
pi remove npm:@ygncode/pi-web@beta
```

これによりパッケージの `preuninstall` スクリプト(`uninstall.sh`、Windows では `uninstall.ps1`)が
実行され、実行中のインスタンスを停止して以下を削除します:

- pi-web バイナリ(`~/.pi/agent/bin/pi-web`、スタンドアロンインストールの場合は `/usr/local/bin/pi-web`)
- バージョンファイル(`~/.pi/agent/pi-web-version`)
- ランタイム状態ファイル(`~/.pi/agent/pi-web/pi-web-state.json`)
- 自動起動の設定(macOS では launchd plist、Linux では systemd ユーザーサービス、Windows では Run キーのエントリとランチャースクリプト)

後で再インストールしたときに中断したところから再開できるよう、データは保持されます:
`~/.pi/agent/pi-web.sqlite`、`~/.pi/agent/sessions/` 配下のセッションファイル、
および `~/.config/pi-web/env`(`PI_WEB_TOKEN` を含む)。完全にまっさらな状態にしたい場合は、これらを手動で削除してください。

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

デフォルトでは、pi-web は `127.0.0.1` にバインドします。Tailscale が MagicDNS 有効で実行されており、**かつ `PI_WEB_TOKEN` が設定されている**場合、pi-web は `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` も実行し、HTTPS の tailnet URL を表示します。トークンがない場合、pi-web はループバック専用のままで Tailscale Serve をスキップするため、tailnet のピアが認証なしでエージェントに到達することはできません。ループバック以外への明示的なバインドでも `PI_WEB_TOKEN` の設定が必要です。ローカルテスト用にこれを無効にするには `--insecure` を渡します。

## リモートアクセス

pi-web はローカルで待ち受けたままにし、tailnet 上のスマートフォンやノート PC から、表示された Tailscale HTTPS URL を使用します。

macOS では、Tailscale を対話的にインストールして開き、管理者プロンプトを承認してサインインします。その後 `/pi-web restart` を実行し、続けて `/remote` を実行します。

Linux では、pi-web をインストールまたは実行する前に、自分のユーザーに Tailscale の管理を許可してください。そうしないと、`tailscale serve` に sudo が必要になり、自動起動が失敗することがあります:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> デフォルトでは、`PI_WEB_TOKEN` が設定されていない限り、pi-web はループバック以外のアドレスへのバインドを拒否します — そうしないと、バインドされたアドレスに到達できる人なら誰でもセッションを閲覧し、pi に指示を送信できてしまうためです。ローカルネットワークでのテスト用にこの保護を無効にするには、`--insecure` を渡します。**Tailscale や、自分のマシンの外部から到達可能なアドレスでは `--insecure` を使用しないでください。**
>
> クライアントは、`Authorization: Bearer <token>` ヘッダー、`X-Pi-Token` ヘッダー、または 1 回限りの `?token=<token>`(もしくはログインプロンプト)でトークンを渡せます。トークンがクエリ文字列で届いた場合、pi-web は `pi_token` Cookie を設定し、トークンを取り除いた同じ URL にリダイレクトするため、アドレスバーやブラウザの履歴にトークンが残りません。スクリプトや自動化ではヘッダー形式を推奨します。

## ブラウザチャット

セッションページを開き、下部のコンポーザーを使ってそのセッションをそのまま継続します。

- `Enter` で送信、`Shift+Enter` で改行を挿入
- 画像をコンポーザーに直接貼り付けるか、添付ボタンで選択
- モデルピッカーと思考レベルセレクターはコンポーザーのツールバーにあります — 変更は基盤の pi ワーカーに即座に適用されます
- pi の作業中は、`Enter` でメッセージを実行終了までキューに入れ、`Ctrl+Enter`(または `⌘Enter`)で現在の応答をステアします。スマートフォンでは、メッセージをキューに入れてから、その行の矢印をタップするとステアできます。停止ボタンで実行をキャンセルします
- メッセージの先頭で `/` を入力するとプロンプトテンプレートとスキル、任意の位置で `@` を入力するとファイルまたはフォルダーのパスを指定できます
- アクティブな各セッションには専用の `pi --mode rpc` ワーカーが割り当てられるため、異なるセッションが互いをブロックすることはありません

## セッションの共有

セッションページでセッションアクションメニューを開き、**共有**を選択すると、シークレット GitHub Gist が作成されます。

要件:
- `gh` がインストール済みであること
- `gh auth login` が完了していること

共有すると以下が返されます:
- シークレット Gist の URL
- `https://pi.dev/session/#<gistId>` のプレビュー URL

共有された Gist はスナップショットであり、ライブ更新されません。

## ログイン時の自動起動

### macOS

```bash
cp init/com.pi-web.plist ~/Library/LaunchAgents/
launchctl load ~/Library/LaunchAgents/com.pi-web.plist
```

### Linux(systemd)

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

> サービスを起動時(ログイン前)に開始するには、代わりにシステムサービスを使用します:
> `init/pi-web.service` を `/etc/systemd/system/` にコピーし、`sudo systemctl` を使用してください。

### Windows

インストーラーは管理者権限を必要とせず、これを自動的に設定します。
`HKCU\Software\Microsoft\Windows\CurrentVersion\Run` 配下の `pi-web` エントリが、
ログイン時に `~/.config/pi-web/pi-web-start.vbs` を起動します。このスクリプトは
`~/.config/pi-web/env`(`PI_WEB_TOKEN`、`PATH` など)を読み込んだ後、バイナリを
非表示(コンソールウィンドウなし)で起動します。

手動で管理するには:

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Windows ではサービスの監視は行われません。pi-web がクラッシュした場合、次回のログインまで
停止したままになります(他のプラットフォームでは launchd/systemd が自動的に
再起動します)。
