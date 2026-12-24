# インストールと使い方

## 機能

### リモートコントロール

- テキストや画像の添付ファイルを使って、ブラウザから任意のセッションを続行
- 実行中の応答に対してフォローアップで軌道修正するか、完了時に送信するメッセージをキューに入れる
- プロンプトテンプレートとスキル用の `/` パレット、プロジェクト内のファイルとフォルダー用の `@` オートコンプリート
- Web UI から直接、任意のプロジェクトパスに対して新しいセッションを開始
- ブラウザ内でのモデル切り替えと思考レベルのセレクター（セッションごと）
- セッションごとのワーカー状態（idle / running / error）とクラッシュ時の自動復旧
- 複数のセッションを並行実行 — 1 つで作業を開始し、別のセッションのストリームを眺める
- タイマーでプロンプトを実行するスケジュール（`/schedules`）、各実行は新しいセッションで行う
- セッションの隣で手早く質問できるフローティングの btw サイドチャット
- 未コミットの git diff をレビューし、行にコメントを付け、レビューを pi に送信
- 安全な LAN 公開のための `PI_WEB_TOKEN` — 明示的な非ループバックバインドではデフォルトで必須

### セッションを読む

- プロジェクトごとにセッションを閲覧し、名前で検索し、メッセージツリー全体をナビゲート
- サイドバーからセッションの名前を変更し、セッションやプロジェクト全体をアーカイブまたは削除
- セッションタイトルの自動生成
- エージェントが書き込んだファイルや大きなコードブロック用の Artifacts タブ。同じサイドバーにノートと注釈
- pi の実行中にライブで段階的に更新（fsnotify 経由、レイテンシは ~ms）
- アクティブなセッションを追尾するフォローモード
- 個々のメッセージへのディープリンク
- セッションごとのトークン、コスト、モデル使用量
- 応答の準備ができたときのサウンド、ブラウザ、（HTTPS 経由の）プッシュ通知
- セッションを JSONL としてダウンロード
- 静的なスナップショットをシークレットの GitHub Gist として共有
- セッションを開く、リモート QR、セッション同期、サーバーとそのトークンを管理するための `/web`、`/remote`、`/refresh`、`/pi-web`（`status`、`version`、`path`、`token`、`set-token`、`start`、`stop`、`restart`、`remote`、`update`）pi コマンド
- セッションが自然言語で pi-web を操作できる `/skill:pi-web`（`pi-web-ctl`）：セッションの作成・名前変更・メッセージ送信、プロジェクトの追加、スケジュール、プロジェクトのスクラッチパッド、設定の管理

## 要件

- [Go](https://go.dev) 1.25+（ソースからビルドする場合のみ）
- ブラウザチャット/モデル切り替え用に `PATH` 上の `pi`
- 任意：共有用の `gh`
- Windows の場合：pi はシェルツールに bash シェルを必要とする — [Git for Windows](https://git-scm.com/download/win) で十分（pi の Windows ドキュメントを参照）

## インストール

### Pi パッケージ（推奨）

```bash
pi install npm:@ygncode/pi-web@beta
```

この 1 つのコマンドで以下を行う：
- pi のパッケージディレクトリに npm の pi パッケージをインストール
- パッケージの `postinstall` スクリプト（`install.sh`、Windows では `install.ps1`）を実行
- パッケージのバージョンとプラットフォームに一致する pi-web バイナリを GitHub Releases からダウンロード
- `~/.pi/agent/bin/pi-web`（Windows では `pi-web.exe`）にインストール
- ログイン時の自動起動を設定（macOS では launchd、Linux では systemd、Windows では Run キーのランチャー）
- `/web`、`/remote`、`/refresh`、`/pi-web` の pi コマンドを登録（`/pi-web help` でサブコマンドを表示、`token` や `set-token` を含む）

セッションの自動タイトル付けは pi-web に組み込まれています（拡張機能ではありません）。`/settings` ページで設定します。デフォルトで有効で、pi-web は無料の組み込み単語ヒューリスティック（AI 不使用）を使ってセッションに自動で名前を付け、新しいメッセージごとにタイトルを付け直します。セッションごとに 1 回だけタイトル付けするように切り替えたり、ヒューリスティックの代わりにモデルを選んでよりスマートなタイトルを書かせたりできます。

Linux では、自動起動は `~/.config/systemd/user/pi-web.service` のユーザー systemd サービスとして設定されます。インストーラーはその `ExecStart` を実際にインストールされたバイナリのパスに書き換えます。実行時に Tailscale が利用可能な場合、pi-web は Tailscale Serve HTTPS で localhost サーバーを公開します。ユーザー systemd が利用できない場合は、`~/.pi/agent/bin/pi-web -o` で手動で実行してください。

特定のプロジェクトのみにインストールする場合（`.pi/settings.json` 経由でチームと共有）：

```bash
pi install -l npm:@ygncode/pi-web@beta
```

その後 pi を再起動するか `/reload` を実行し、`/web`、`/pi-web`、`/remote`、`/refresh` を使用します。アクセストークンは `/pi-web token` と `/pi-web set-token` で管理します。

`@ygncode/pi-web` の名前変更中に npm が `ENOTEMPTY` で中止される場合は、npm の古い隠しバックアップディレクトリを削除して、beta チャネルを再インストールしてください：

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### クイックインストール（ビルドツール不要）

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows（PowerShell）：

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

最新の pi-web バイナリをダウンロードし、`/usr/local/bin`（Windows では `~/.pi/agent/bin`）にインストールして、ログイン時の自動起動を設定します。Go、Node、pi は不要です。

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

次に、`PATH` に移動します：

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

フロントエンドバンドルは `web/assets_embed.go` によって埋め込まれるため、`go build` の前に `web/dist` が存在する必要があります。`make build` は両方の手順を順番に実行します。手動でビルドする場合は、`go build ./cmd/pi-web` の前に `npm --prefix web install && npm --prefix web run build` を実行してください。

### インストール済みインスタンスと並行して開発する

インストール済みインスタンスをポート `31415` で実行したまま、ソースチェックアウトを開発モードで起動します：

```bash
make dev
```

`http://127.0.0.1:31416` を開きます。`make dev` は内部の `PI_WEB_DEV=1` 開発環境を設定するため、ソースチェックアウトはインストール済みインスタンスとセッション、設定、SQLite データを共有しながら、別個の開発用ランタイムロックと状態ファイルを保持します。通常のインストール済みインスタンスおよび手動起動インスタンスは変更されず、元の単一インスタンス動作を維持します。

重複した自律作業を防ぐため、開発モードではスケジュールループ、チャットキューのドレーナー、自動タイトル付け、プッシュ通知は実行されません。開発 UI からの直接リクエストは引き続き機能します。同じチャットセッションを両方のインスタンスから同時に操作しないでください。各プロセスは独自の RPC ワーカーマネージャーを持っています。

`make dev` には Go のホットリロード用に [Air](https://github.com/air-verse/air) が必要です：

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` は開発用ハーネスの配管であり、サポートされている本番のマルチインスタンスモードではありません。

## アンインストール

```bash
pi remove npm:@ygncode/pi-web@beta
```

これによりパッケージの `preuninstall` スクリプト（`uninstall.sh`、Windows では `uninstall.ps1`）が実行され、実行中のインスタンスを停止して以下を削除します：

- pi-web バイナリ（`~/.pi/agent/bin/pi-web`、スタンドアロンインストールでは `/usr/local/bin/pi-web`）
- バージョンファイル（`~/.pi/agent/pi-web-version`）
- ランタイム状態ファイル（`~/.pi/agent/pi-web/pi-web-state.json`）
- 自動起動設定（macOS では launchd plist、Linux では systemd ユーザーサービス、Windows では Run キーのエントリ + ランチャースクリプト）

データは保持されるため、後で再インストールすると前回の続きから再開できます：`~/.pi/agent/pi-web.sqlite`、`~/.pi/agent/sessions/` 配下のセッションファイル、`~/.config/pi-web/env`（`PI_WEB_TOKEN` を含む）。完全にまっさらにしたい場合はこれらを手動で削除してください。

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

デフォルトでは、pi-web は `127.0.0.1` にバインドします。Tailscale が MagicDNS で実行中**かつ `PI_WEB_TOKEN` が設定されている**場合、pi-web は `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` も実行し、HTTPS の tailnet URL を出力します。トークンがない場合、pi-web はループバックのみにとどまり Tailscale Serve をスキップするため、tailnet のピアは認証なしでエージェントに到達できません。明示的な非ループバックバインドでも `PI_WEB_TOKEN` の設定が必要です。ローカルテスト用に上書きするには `--insecure` を渡します。

## リモートアクセス

pi-web をローカルで待ち受けさせたまま、tailnet 上のスマートフォンやノート PC から、出力された Tailscale HTTPS URL を使用します。

macOS では、Tailscale をインストールして対話的に開き、管理者プロンプトを承認してサインインします。その後 `/pi-web restart` を実行し、続いて `/remote` を実行します。

Linux では、pi-web をインストール/実行する前にユーザーが Tailscale を管理できるようにしてください。そうしないと `tailscale serve` に sudo が必要になったり、自動起動が失敗したりする可能性があります：

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> デフォルトでは、pi-web は `PI_WEB_TOKEN` が設定されていない限り非ループバックアドレスへのバインドを拒否します — そうしないと、バインドされたアドレスに到達できる誰もがセッションを閲覧し、pi に指示を送信できてしまいます。ローカルネットワークでのテスト用にこのガードを上書きするには、`--insecure` を渡してください。**Tailscale や、あなたのマシンの外部から到達可能なアドレスでは `--insecure` を使用しないでください。**
>
> クライアントはトークンを `Authorization: Bearer <token>` ヘッダー、`X-Pi-Token` ヘッダー、または一度だけ `?token=<token>`（あるいはログインプロンプト）経由で渡せます。トークンがクエリ文字列経由で届いた場合、pi-web は `pi_token` Cookie を設定し、トークンを取り除いた同じ URL にリダイレクトするため、アドレスバーやブラウザ履歴にトークンが残りません。スクリプトや自動化ではヘッダー形式を優先してください。

## ブラウザチャット

セッションページを開き、下部のコンポーザーを使ってそのセッションをそのまま続行します。

- `Enter` で送信、`Shift+Enter` で改行を挿入
- 画像をコンポーザーに直接貼り付けるか、添付ボタンで選択
- モデルピッカーと思考レベルセレクターはコンポーザーツールバーにあり — 変更は基盤の pi ワーカーに即座に適用される
- pi が作業中は、`Enter` で現在の応答を軌道修正し、Queue ボタンは実行が終わるまでメッセージを保持する
- メッセージの先頭で `/` を入力するとプロンプトテンプレートとスキル、どこでも `@` を入力するとファイルまたはフォルダーのパス
- 各アクティブセッションには専用の `pi --mode rpc` ワーカーが割り当てられるため、異なるセッションが互いにブロックし合うことはない

## セッションの共有

セッションページでセッションのアクションメニューを開き、**共有**を選択してシークレット GitHub Gist を作成します。

要件：
- `gh` がインストールされていること
- `gh auth login` が完了していること

共有すると以下が返ります：
- シークレット gist の URL
- `https://pi.dev/session/#<gistId>` のプレビュー URL

共有された gist はスナップショットであり、ライブ更新されません。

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

> サービスを起動時（ログイン前）に開始するには、代わりにシステムサービスを使用します：
> `init/pi-web.service` を `/etc/systemd/system/` にコピーし、`sudo systemctl` を使用します。

### Windows

インストーラーは管理者権限なしでこれを自動設定します：`HKCU\Software\Microsoft\Windows\CurrentVersion\Run` 配下の `pi-web` エントリがログイン時に `~/.config/pi-web/pi-web-start.vbs` を起動し、このスクリプトが `~/.config/pi-web/env`（`PI_WEB_TOKEN`、`PATH`、...）を読み込んだ後、バイナリを非表示（コンソールウィンドウなし）で起動します。

手動で管理するには：

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Windows にはサービスの監視がありません。pi-web がクラッシュすると次のログインまで停止したままになります（他のプラットフォームでは launchd/systemd が自動的に再起動します）。
