# インストールと使い方

## 機能

### リモートコントロール

- ブラウザからテキストや画像添付で既存のセッションを続けられます
- 実行中の応答にフォローアップで介入したり、終了後に送るメッセージをキューに入れたりできます
- プロンプトテンプレートとスキル用の `/` パレット、プロジェクト内のファイルやフォルダ用の `@` オートコンプリート
- ウェブ UI から、任意のプロジェクトパスに対して新しいセッションをすぐに開始
- セッションごとのブラウザ内モデル切り替えと思考レベル選択
- セッションごとのワーカーステータス（idle / running / error）とクラッシュ時の自動復旧
- 複数のセッションを並行実行 — 1 つで作業を開始し、別のストリームを眺められます
- タイマーでプロンプトを実行するスケジュール（`/schedules`）、各実行は新しいセッションで
- セッションの隣で素早く質問できるフローティング btw サイドチャット
- 未コミットの git diff をレビューし、行にコメントしてレビューを pi に送信
- LAN への安全な公開のための `PI_WEB_TOKEN` — 明示的な非ループバックバインドでは常に必須

### セッションを読む

- プロジェクト別にセッションを閲覧し、名前で検索し、メッセージツリー全体を移動
- サイドバーからセッションの名前変更、セッションまたはプロジェクト全体のアーカイブや削除
- セッションタイトルの自動生成
- エージェントが書き出したファイルや大きめのコードブロック用のアーティファクトタブ、同じサイドバーにノートと注釈
- pi の実行中もライブで増分更新（fsnotify 経由、数 ms のレイテンシ）
- アクティブなセッションを追うフォローモード
- 個々のメッセージへのディープリンク
- セッションごとのトークン、コスト、モデル使用量
- 応答が完了した際のサウンド、ブラウザ、（HTTPS では）プッシュ通知
- セッションを JSONL としてダウンロード
- 静的スナップショットを秘密の GitHub Gist として共有
- セッションを開く、リモート QR、セッション同期、サーバーとトークンの管理のための `/web`、`/remote`、`/refresh`、`/pi-web`（`status`、`version`、`path`、`token`、`set-token`、`start`、`stop`、`restart`、`remote`、`update`）pi コマンド
- セッションが自然言語でスケジュール、プロジェクトのスクラッチパッド、設定を管理できる `/skill:pi-web-schedule`、`/skill:pi-web-notes`、`/skill:pi-web-settings`（`pi-web-ctl`）

## 必要条件

- [Go](https://go.dev) 1.25+（ソースからのビルド時のみ）
- ブラウザチャット／モデル切り替えには `PATH` 上に `pi` が必要
- 任意: 共有機能用に `gh`
- Windows の場合: pi のシェルツールには bash シェルが必要 — [Git for Windows](https://git-scm.com/download/win) で十分です（pi の Windows ドキュメントを参照）

## インストール

### Pi パッケージ（推奨）

```bash
pi install npm:@ygncode/pi-web@beta
```

この 1 コマンドで次を行います:
- npm の pi パッケージを pi のパッケージディレクトリにインストール
- パッケージの `postinstall` スクリプトを実行（`install.sh`、Windows では `install.ps1`）
- パッケージのバージョンとプラットフォームに合う pi-web バイナリを GitHub Releases からダウンロード
- `~/.pi/agent/bin/pi-web`（Windows では `pi-web.exe`）にインストール
- ログイン時の自動起動を設定（macOS は launchd、Linux は systemd、Windows は Run キーのランチャー）
- `/web`、`/remote`、`/refresh`、`/pi-web` の pi コマンドを登録（サブコマンドは `/pi-web help` を実行、`token` や `set-token` を含む）

セッションの自動タイトル生成は pi-web 本体に組み込まれています（拡張機能ではありません）。`/settings` ページで設定します。デフォルトで有効で、pi-web は内蔵の無料の単語ヒューリスティック（AI 不使用）でセッションに自動で名前を付け、新しいメッセージごとに再命名します。セッションごとに 1 回だけの命名に切り替えたり、ヒューリスティックの代わりにモデルを選んでより賢いタイトルを付けたりできます。

Linux では、自動起動は `~/.config/systemd/user/pi-web.service` のユーザー systemd サービスとして設定されます。インストーラーは `ExecStart` を実際にインストールされたバイナリのパスに書き換えます。実行時に Tailscale が利用可能であれば、pi-web は localhost サーバーを Tailscale Serve HTTPS で公開します。ユーザー systemd が利用できない場合は、`~/.pi/agent/bin/pi-web -o` で手動で実行してください。

特定のプロジェクトだけにインストールする場合（`.pi/settings.json` でチームと共有）:

```bash
pi install -l npm:@ygncode/pi-web@beta
```

その後 pi を再起動するか `/reload` を実行し、`/web`、`/pi-web`、`/remote`、`/refresh` を使ってください。アクセストークンは `/pi-web token` と `/pi-web set-token` で管理します。

`@ygncode/pi-web` の名前変更中に npm が `ENOTEMPTY` で中断した場合は、npm が残した隠しバックアップディレクトリを削除して beta チャンネルを再インストールしてください:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### クイックインストール（ビルドツール不要）

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows（PowerShell）:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

これは最新の pi-web バイナリをダウンロードして `/usr/local/bin`（Windows では `~/.pi/agent/bin`）にインストールし、ログイン時の自動起動を設定します。Go、Node、pi は不要です。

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

その後 PATH に移動します:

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
`web/dist` が存在している必要があります。`make build` は両方の手順を順番に実行します。
手動でビルドする場合は、`go build ./cmd/pi-web` の前に
`npm --prefix web install && npm --prefix web run build` を実行してください。

### インストール済みインスタンスと並行して開発

インストール済みのインスタンスをポート `31415` で動かしたまま、
ソースチェックアウトを開発モードで起動します:

```bash
make dev
```

`http://127.0.0.1:31416` を開きます。`make dev` は内部の `PI_WEB_DEV=1`
開発環境を設定するため、ソースチェックアウトはインストール済みインスタンスと
セッション、設定、SQLite データを共有しつつ、別の開発用ランタイムロックと
状態ファイルを保持します。通常のインストール済みインスタンスと手動起動インスタンスは
変更されず、元の単一インスタンス動作を保ちます。

自律的な重複作業を防ぐため、開発モードではスケジュールループ、
チャットキューのドレイナー、自動タイトル生成、プッシュ通知は実行されません。
開発 UI からの直接リクエストは引き続き動作します。同じチャットセッションを
両方のインスタンスから同時に操作しないでください。各プロセスは独自の RPC ワーカー
マネージャーを持ちます。

`make dev` は Go のホットリロードに [Air](https://github.com/air-verse/air) が必要です:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` は開発用のハーネス設定であり、サポートされる本番の
マルチインスタンスモードではありません。

## アンインストール

```bash
pi remove npm:@ygncode/pi-web@beta
```

パッケージの `preuninstall` スクリプト（`uninstall.sh`、Windows では
`uninstall.ps1`）が実行され、実行中のインスタンスを停止したうえで次を削除します:

- pi-web バイナリ（`~/.pi/agent/bin/pi-web`、スタンドアロンインストールの場合は `/usr/local/bin/pi-web`）
- バージョンファイル（`~/.pi/agent/pi-web-version`）
- ランタイム状態ファイル（`~/.pi/agent/pi-web/pi-web-state.json`）
- 自動起動設定（macOS は launchd plist、Linux は systemd ユーザーサービス、Windows は Run キーのエントリとランチャースクリプト）

データは保持されるので、後で再インストールすれば続きから再開できます:
`~/.pi/agent/pi-web.sqlite`、`~/.pi/agent/sessions/` 配下のセッションファイル、
`~/.config/pi-web/env`（`PI_WEB_TOKEN` を含む）。まっさらな状態にしたい場合は
これらを手動で削除してください。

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

デフォルトで pi-web は `127.0.0.1` にバインドします。Tailscale が MagicDNS で動作していて
**`PI_WEB_TOKEN` が設定されている**場合、pi-web は
`tailscale serve --bg --https=<port> http://127.0.0.1:<port>` も実行し、
HTTPS の tailnet URL を表示します。トークンがなければ、pi-web はループバックのみで動作し
Tailscale Serve をスキップするので、tailnet のピアは認証なしでエージェントに到達できません。
明示的な非ループバックバインドでも `PI_WEB_TOKEN` の設定が必要です。ローカルテスト用に
上書きするには `--insecure` を渡してください。

## リモートアクセス

pi-web をローカルで待ち受けたままにし、表示された Tailscale HTTPS URL を
tailnet 上のスマホやラップトップから使います。

macOS では、Tailscale を対話的にインストールして開き、管理者プロンプトを承認し、
サインインします。その後 `/pi-web restart` を実行し、続けて `/remote` を実行します。

Linux では、インストール／実行の前にユーザーが Tailscale を管理できるようにしてください。
そうしないと `tailscale serve` に sudo が必要になったり、自動起動が失敗したりします:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> デフォルトで pi-web は `PI_WEB_TOKEN` が設定されていない限り非ループバックアドレスへの
> バインドを拒否します。そうしないと、バインド先アドレスに到達できる誰もが
> セッションを閲覧し、pi に指示を送れてしまうからです。ローカルネットワークでのテスト用に
> このガードを上書きするには `--insecure` を渡してください。**Tailscale 上や、
> マシンの外から到達可能なアドレスで `--insecure` を使わないでください。**
>
> クライアントは `Authorization: Bearer <token>` ヘッダー、`X-Pi-Token` ヘッダー、
> または 1 回限りの `?token=<token>`（もしくはログインプロンプト）でトークンを渡せます。
> クエリ文字列でトークンが渡された場合、pi-web は `pi_token` Cookie を設定し、
> トークンを除いた同じ URL にリダイレクトするので、アドレスバーやブラウザ履歴に
> トークンが残りません。スクリプトや自動化ではヘッダー形式を推奨します。

## ブラウザチャット

セッションページを開き、下部のコンポーザーでそのセッションそのものを続けられます。

- `Enter` で送信、`Shift+Enter` で改行を挿入
- 画像をコンポーザーに直接貼り付けるか、添付ボタンで選択
- モデルピッカーと思考レベル選択はコンポーザーツールバーにあり、変更は背後の pi ワーカーに即時反映されます
- pi が作業中は `Enter` で現在の応答に介入し、Queue ボタンは実行終了までメッセージを保持します
- メッセージの先頭で `/` を入力するとプロンプトテンプレートとスキル、任意の位置で `@` を入力するとファイルやフォルダのパス
- アクティブなセッションごとに専用の `pi --mode rpc` ワーカーが割り当てられるので、異なるセッションが互いをブロックしません

## セッションの共有

セッションページでセッション操作メニューを開き、**Share** を選ぶと秘密の GitHub Gist が作成されます。

必要条件:
- `gh` がインストールされていること
- `gh auth login` が完了していること

共有すると次が返されます:
- 秘密の gist URL
- `https://pi.dev/session/#<gistId>` のプレビュー URL

共有された gist はスナップショットであり、ライブ更新はされません。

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

> サービスをブート時に（ログイン前に）起動するには、代わりにシステムサービスを使ってください:
> `init/pi-web.service` を `/etc/systemd/system/` にコピーし、`sudo systemctl` を使います。

### Windows

インストーラーが管理者権限なしで自動的に設定します:
`HKCU\Software\Microsoft\Windows\CurrentVersion\Run` の下の `pi-web` エントリが
ログイン時に `~/.config/pi-web/pi-web-start.vbs` を起動し、これが
`~/.config/pi-web/env`（`PI_WEB_TOKEN`、`PATH` など）を読み込んだ後に
バイナリを非表示で（コンソールウィンドウなしで）起動します。

手動で管理するには:

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Windows にはサービスの監視がありません。pi-web がクラッシュすると、次のログインまで
停止したままです（他のプラットフォームでは launchd/systemd が自動的に再起動します）。
