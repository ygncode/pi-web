# インストールと使い方

## 機能

### リモートコントロール

- ブラウザからテキストや画像の添付ファイル付きで任意のセッションを続行
- Web UI から直接、任意のプロジェクトパスに対して新しいセッションを開始
- セッションごとにブラウザ内でモデルを切り替え、思考レベルを選択
- セッションごとのワーカー状態（アイドル / 実行中 / エラー）とクラッシュ時の自動復旧
- 複数のセッションを並列実行 — 1 つで作業を開始しながら、別のストリームを監視
- LAN への安全な公開のための `PI_WEB_TOKEN` — 明示的な非ループバックバインドではデフォルトで必須

### セッションの閲覧

- フィルター、検索、完全なブランチナビゲーションでプロジェクト全体のセッションを閲覧
- pi の実行中もライブの差分更新（fsnotify 経由、約 ms 単位のレイテンシー）
- 実行中のセッションを追跡するフォローモード
- 個々のメッセージへのディープリンク
- セッションを JSONL としてダウンロード
- 静的スナップショットをシークレット GitHub Gist として共有
- セッションのオープン、リモート QR、セッション同期、トークン管理のための pi 拡張機能 `/web`、`/remote`、`/refresh`、`/pi-web token`、`/pi-web set-token`
- `/skill:pi-web`（`pi-web-ctl`）により、セッションから自然言語で pi-web を操作可能：セッションの作成・リネーム・メッセージ送信、プロジェクトの追加、スケジュール・プロジェクトスクラッチパッド・設定の管理

## 要件

- [Go](https://go.dev) 1.25+（ソースからのビルド時のみ）
- ブラウザでのチャットやモデル切り替えには `pi` が `PATH` 上にあること
- オプション：共有には `gh`
- Windows の場合：pi はシェルツールに bash シェルを必要とします — [Git for Windows](https://git-scm.com/download/win) で十分です（pi の Windows 向けドキュメントを参照）

## インストール

### Pi パッケージ（推奨）

```bash
pi install npm:@ygncode/pi-web@beta
```

この 1 コマンドで以下を実行します：
- pi のパッケージディレクトリに npm の pi パッケージをインストール
- パッケージの `postinstall` スクリプト（`install.sh`、Windows では `install.ps1`）を実行
- パッケージのバージョンとプラットフォームに一致する pi-web バイナリを GitHub Releases からダウンロード
- `~/.pi/agent/bin/pi-web`（Windows では `pi-web.exe`）にインストール
- ログイン時の自動起動を設定（macOS は launchd、Linux は systemd、Windows は Run キーのランチャー）
- `/web`、`/remote`、`/refresh`、`/pi-web token`、`/pi-web set-token` の pi コマンドを登録

セッションの自動タイトル付けは pi-web 本体に組み込まれており（拡張機能ではない）、`/settings` ページで設定します。デフォルトで有効です：pi-web は無料の組み込み単語ヒューリスティック（AI 不使用）でセッションに自動で名前を付け、新しいメッセージごとにタイトルを付け直します。セッションごとに 1 回だけタイトル付けする方式に切り替えたり、ヒューリスティックの代わりにモデルを選んでより賢いタイトルを書かせたりもできます。

Linux では、自動起動は `~/.config/systemd/user/pi-web.service` のユーザー systemd サービスとして設定されます。インストーラーはその `ExecStart` を実際のインストール済みバイナリのパスに書き換えます。実行時に Tailscale が利用可能なら、pi-web は localhost サーバーを Tailscale Serve HTTPS で公開します。ユーザー systemd が利用できない場合は、`~/.pi/agent/bin/pi-web -o` で手動実行してください。

特定のプロジェクトのみにインストールする場合（`.pi/settings.json` 経由でチームと共有）：

```bash
pi install -l npm:@ygncode/pi-web@beta
```

その後 pi を再起動するか `/reload` を実行し、`/web`、`/pi-web`、`/remote`、`/refresh` を使用します。アクセストークンは `/pi-web token` と `/pi-web set-token` で管理できます。

`@ygncode/pi-web` のリネーム中に npm が `ENOTEMPTY` で中断した場合は、npm の古い隠しバックアップディレクトリを削除して、ベータチャンネルを再インストールしてください：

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

これは最新の pi-web バイナリをダウンロードして `/usr/local/bin`（Windows では `~/.pi/agent/bin`）にインストールし、ログイン時の自動起動を設定します。Go、Node、pi はいずれも不要です。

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

次に PATH の通った場所へ移動します：

```bash
cp pi-web ~/.pi/agent/bin/
# or system-wide:
sudo cp pi-web /usr/local/bin/
```

### ソースからのビルド

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build   # builds the Vite bundle, then embeds it into the Go binary

# optional: put it on PATH
cp pi-web ~/.pi/agent/bin/
```

フロントエンドのバンドルは `web/assets_embed.go` で埋め込まれるため、`go build` の前に `web/dist` が存在している必要があります。`make build` は両方の手順を順番に実行します。手動でビルドする場合は、`go build ./cmd/pi-web` の前に `npm --prefix web install && npm --prefix web run build` を実行してください。

### インストール済みインスタンスと併用して開発する

インストール済みのインスタンスをポート `31415` で動かしたまま、ソースチェックアウトを開発モードで起動します：

```bash
make dev
```

`http://127.0.0.1:31416` を開きます。`make dev` は内部の `PI_WEB_DEV=1` 開発環境を設定するため、ソースチェックアウトはインストール済みインスタンスとセッション・設定・SQLite データを共有しつつ、独立した開発用ランタイムロックと状態ファイルを保持します。通常のインストール済みインスタンスや手動起動インスタンスは変更されず、元の単一インスタンス動作を維持します。

自律的な処理の重複を防ぐため、開発モードではスケジュールループ、チャットキューの排出、自動タイトル付け、プッシュ通知は実行されません。開発用 UI から直接行うリクエストは引き続き動作します。同じチャットセッションを両方のインスタンスから同時に操作しないでください。各プロセスは独自の RPC ワーカーマネージャーを持っています。

`make dev` には Go のホットリロード用に [Air](https://github.com/air-verse/air) が必要です：

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` は開発用ハーネスの仕組みであり、サポートされる本番用のマルチインスタンスモードではありません。

## アンインストール

```bash
pi remove npm:@ygncode/pi-web@beta
```

これはパッケージの `preuninstall` スクリプト（`uninstall.sh`、Windows では `uninstall.ps1`）を実行し、実行中のインスタンスを停止して以下を削除します：

- pi-web バイナリ（`~/.pi/agent/bin/pi-web`、スタンドアロンインストールの場合は `/usr/local/bin/pi-web`）
- バージョンファイル（`~/.pi/agent/pi-web-version`）
- ランタイム状態ファイル（`~/.pi/agent/pi-web/pi-web-state.json`）
- 自動起動の設定（macOS は launchd plist、Linux は systemd ユーザーサービス、Windows は Run キーのエントリーとランチャースクリプト）

データは保持されるため、後で再インストールすれば続きから再開できます：
`~/.pi/agent/pi-web.sqlite`、`~/.pi/agent/sessions/` 配下のセッションファイル、および `~/.config/pi-web/env`（`PI_WEB_TOKEN` を含む）。まっさらな状態にしたい場合は、これらを手動で削除してください。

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

デフォルトでは、pi-web は `127.0.0.1` にバインドします。Tailscale が MagicDNS 付きで動作しており、**かつ `PI_WEB_TOKEN` が設定されている場合**、pi-web は `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` も実行し、HTTPS の tailnet URL を表示します。トークンがなければ、pi-web はループバック専用のまま Tailscale Serve をスキップするため、tailnet のピアは認証なしでエージェントに到達できません。明示的な非ループバックバインドでも `PI_WEB_TOKEN` の設定が必要です。ローカルでのテスト時は `--insecure` を渡して上書きしてください。

## リモートアクセス

pi-web をローカルで待ち受けたまま、表示された Tailscale HTTPS URL を tailnet 上のスマートフォンやラップトップから使用します。

macOS では、Tailscale を対話的にインストールして開き、管理者プロンプトを承認してサインインします。その後 `/pi-web restart` を実行し、続いて `/remote` を実行します。

Linux では、pi-web をインストール・実行する前に Tailscale を管理できるようユーザーを許可してください。そうしないと `tailscale serve` に sudo が必要になったり、自動起動が失敗することがあります：

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> デフォルトでは、pi-web は `PI_WEB_TOKEN` が設定されていない限り非ループバックアドレスへのバインドを拒否します — そうでなければバインド先のアドレスに到達できる誰もがセッションを閲覧し、pi に指示を送れてしまうからです。ローカルネットワークでのテストのためにこのガードを上書きするには `--insecure` を渡してください。**Tailscale 上や、ご自身のマシン外から到達可能なアドレスでは `--insecure` を使用しないでください。**
>
> クライアントは、`Authorization: Bearer <token>` ヘッダー、`X-Pi-Token` ヘッダー、または `?token=<token>` による 1 回限りの指定（あるいはログインプロンプト）でトークンを渡せます。クエリ文字列でトークンが渡された場合、pi-web は `pi_token` Cookie を設定し、トークンを除去した同じ URL にリダイレクトするため、アドレスバーやブラウザの履歴にトークンが残りません。スクリプトや自動化ではヘッダー形式を推奨します。

## ブラウザチャット

セッションページを開き、下部のコンポーザーでそのセッションをそのまま続行します。

- `Enter` で送信、`Shift+Enter` で改行
- 画像をコンポーザーにドラッグ＆ドロップ、または直接貼り付け
- モデルピッカーと思考レベルセレクターはヘッダーにあります — 変更は基盤の pi ワーカーに即座に反映されます
- アクティブな各セッションには専用の `pi --mode rpc` ワーカーが割り当てられるため、別のセッション同士が互いをブロックしません

## セッションの共有

セッションページの **Share** をクリックすると、シークレット GitHub Gist を作成します。

要件：
- `gh` がインストールされていること
- `gh auth login` が完了していること

共有すると以下が返されます：
- シークレット gist の URL
- `https://pi.dev/session/#<gistId>` のプレビュー URL

共有された gist はスナップショットであり、ライブでは更新されません。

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

> サービスを起動時（ログイン前）に開始するには、代わりにシステムサービスを使用してください：
> `init/pi-web.service` を `/etc/systemd/system/` にコピーし、`sudo systemctl` を使用します。

### Windows

インストーラーは管理者権限なしで自動的にこれを設定します：
`HKCU\Software\Microsoft\Windows\CurrentVersion\Run` 配下の `pi-web` エントリーがログイン時に `~/.config/pi-web/pi-web-start.vbs` を起動し、これが `~/.config/pi-web/env`（`PI_WEB_TOKEN`、`PATH`、...）を読み込んだ後、コンソールウィンドウなしでバイナリを非表示で起動します。

手動で管理するには：

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Windows にはサービスの監視機能はありません：pi-web がクラッシュすると、次回のログインまで停止したままになります（他のプラットフォームでは launchd/systemd が自動的に再起動します）。
