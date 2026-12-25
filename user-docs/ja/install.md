# インストールと使い方

## 機能

### リモート操作

- テキストや画像を添付して、ブラウザから任意のセッションを継続
- 実行中の応答をフォローアップで軌道修正したり、完了後に送信するメッセージをキューに追加したりできます
- プロンプトテンプレートとスキル用の `/` パレット、プロジェクト内のファイルとフォルダ用の `@` オートコンプリート
- Web UI から、任意のプロジェクトパスに対して新しいセッションを直接開始
- セッションごとに、ブラウザ内でのモデル切り替えと思考レベルの選択
- セッションごとのワーカーステータス(アイドル / 実行中 / エラー)と、クラッシュ時の自動復旧
- 複数のセッションを並列実行 — 1 つで作業を開始しつつ、別のセッションのストリームを確認
- タイマーでプロンプトを実行するスケジュール(`/schedules`)。実行ごとに新しいセッションを使用
- セッションの横でちょっとした質問ができる、フローティングの btw サイドチャット
- 未コミットの git diff をレビューし、行にコメントを付けて、レビューを pi に送信
- LAN に安全に公開するための `PI_WEB_TOKEN` — ループバック以外への明示的なバインドではデフォルトで必須

### セッションの閲覧

- プロジェクト別にセッションを閲覧し、名前で検索し、メッセージツリー全体を移動
- サイドバーから、セッションの名前変更や、セッションまたはプロジェクト全体のアーカイブと削除
- セッションタイトルの自動生成
- エージェントが書き込んだファイルや大きめのコードブロック用のアーティファクトタブ。メモと注釈も同じサイドバーに表示
- pi の実行中もライブで差分更新(fsnotify 経由、遅延は約数ミリ秒)
- アクティブなセッションを追跡するフォローモード
- 個々のメッセージへのディープリンク
- セッションごとのトークン、コスト、モデルの使用状況
- 応答の準備ができたときのサウンド通知、ブラウザ通知、(HTTPS 経由の)プッシュ通知
- セッションを JSONL としてダウンロード
- セッションを開く、リモート用 QR の表示、セッションの同期、サーバーとそのトークンの管理を行う pi コマンド `/web`、`/remote`、`/refresh`、`/pi-web`(`status`、`version`、`path`、`token`、`set-token`、`start`、`stop`、`restart`、`remote`、`update`)
- `/skill:pi-web`(`pi-web-ctl`)により、セッションから自然言語で pi-web を操作可能: セッションの作成、名前変更、メッセージ送信、プロジェクトの追加、スケジュール、プロジェクトのスクラッチパッド、設定の管理

## 要件

- [Go](https://go.dev) 1.25 以上(ソースからビルドする場合のみ)
- ブラウザでのチャットやモデル切り替えには、`PATH` 上に `pi` が必要
- 任意: プルリクエストの表示と作成用の `gh`
- Windows の場合: pi のシェルツールには bash シェルが必要です — [Git for Windows](https://git-scm.com/download/win) で十分です(pi の Windows 向けドキュメントを参照)

## インストール

### Pi パッケージ(推奨)

```bash
pi install npm:@ygncode/pi-web@beta
```

この 1 つのコマンドで、次の処理が行われます。
- npm の pi パッケージを pi のパッケージディレクトリにインストール
- パッケージの `postinstall` スクリプト(`install.sh`、Windows では `install.ps1`)を実行
- パッケージのバージョンとプラットフォームに合った pi-web バイナリを GitHub Releases からダウンロード
- `~/.pi/agent/bin/pi-web`(Windows では `pi-web.exe`)にインストール
- ログイン時の自動起動を設定(macOS では launchd、Linux では systemd、Windows では Run キーのランチャー)
- pi コマンド `/web`、`/remote`、`/refresh`、`/pi-web` を登録(`token` や `set-token` などのサブコマンドは `/pi-web help` で確認できます)

セッションの自動タイトル付けは(拡張機能ではなく)pi-web に組み込まれており、`/settings` ページで設定します。デフォルトで有効です。pi-web は無料の組み込み単語ヒューリスティック(AI 不使用)でセッションに自動的に名前を付け、新しいメッセージのたびにタイトルを付け直します。セッションごとに 1 回だけタイトルを付ける設定に切り替えたり、ヒューリスティックの代わりに、より賢いタイトルを書くモデルを選択したりすることもできます。

Linux では、自動起動は `~/.config/systemd/user/pi-web.service` のユーザー systemd サービスとして設定されます。インストーラーは、その `ExecStart` を実際にインストールされたバイナリのパスに書き換えます。実行時に Tailscale が利用可能な場合、pi-web は Tailscale Serve の HTTPS で localhost サーバーを公開します。ユーザー systemd が利用できない場合は、`~/.pi/agent/bin/pi-web -o` で手動で実行してください。

特定のプロジェクトにのみインストールするには(`.pi/settings.json` を通じてチームと共有されます):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

その後、pi を再起動(または `/reload` を実行)し、`/web`、`/pi-web`、`/remote`、`/refresh` を使用します。アクセストークンは `/pi-web token` と `/pi-web set-token` で管理します。

`@ygncode/pi-web` の名前変更中に npm が `ENOTEMPTY` で中断した場合は、npm の古い隠しバックアップディレクトリを削除し、beta チャンネルを再インストールしてください。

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

フロントエンドバンドルは `web/assets_embed.go` によって埋め込まれるため、`go build` の前に
`web/dist` が存在している必要があります。`make build` は両方の手順を順番に実行します。手動でビルドする場合は、
`go build ./cmd/pi-web` の前に `npm --prefix web install && npm --prefix web run build` を
実行してください。

### インストール済みインスタンスと並行して開発する

インストール済みのインスタンスをポート `31415` で実行したまま、ソースの
チェックアウトを開発モードで起動します。

```bash
make dev
```

`http://127.0.0.1:31416` を開きます。`make dev` は内部用の開発環境変数 `PI_WEB_DEV=1` を
設定します。これにより、ソースのチェックアウトは、セッション、設定、
SQLite データをインストール済みのインスタンスと共有しつつ、開発用の
ランタイムロックと状態ファイルは別に保持します。通常のインストール済みインスタンスや手動で起動したインスタンスは
変更されず、従来の単一インスタンスの動作を維持します。

自律的な処理の重複を防ぐため、開発モードでは、スケジュールループ、
チャットキューの送出処理、自動タイトル付け、プッシュ通知は実行されません。開発用 UI から
直接行ったリクエストは引き続き機能します。同じチャットセッションを両方の
インスタンスから同時に操作しないでください。各プロセスは独自の RPC ワーカー
マネージャーを持っています。

`make dev` で Go のホットリロードを行うには、[Air](https://github.com/air-verse/air) が必要です。

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` は開発ハーネス用の内部的な仕組みであり、本番環境でサポートされる
マルチインスタンスモードではありません。

## アンインストール

```bash
pi remove npm:@ygncode/pi-web@beta
```

パッケージの `preuninstall` スクリプト(`uninstall.sh`、Windows では `uninstall.ps1`)が
実行され、実行中のインスタンスを停止して、次のものを削除します。

- pi-web バイナリ(`~/.pi/agent/bin/pi-web`、スタンドアロンインストールの場合は `/usr/local/bin/pi-web`)
- バージョンファイル(`~/.pi/agent/pi-web-version`)
- ランタイム状態ファイル(`~/.pi/agent/pi-web/pi-web-state.json`)
- 自動起動の設定(macOS では launchd plist、Linux では systemd ユーザーサービス、Windows では Run キーのエントリとランチャースクリプト)

データは保持されるため、後で再インストールすると中断したところから再開できます。
保持されるのは、`~/.pi/agent/pi-web.sqlite`、`~/.pi/agent/sessions/` 以下のセッションファイル、
および `~/.config/pi-web/env`(`PI_WEB_TOKEN` を含む)です。まっさらな状態にしたい場合は、これらを手動で削除してください。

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

デフォルトでは、pi-web は `127.0.0.1` にバインドします。Tailscale が MagicDNS 有効で実行されており、**かつ `PI_WEB_TOKEN` が設定されている**場合、pi-web は `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` も実行し、HTTPS の tailnet URL を表示します。トークンがない場合、pi-web はループバックのみにとどまり、Tailscale Serve をスキップするため、tailnet のピアが認証なしでエージェントにアクセスすることはできません。ループバック以外への明示的なバインドでも `PI_WEB_TOKEN` の設定が必要です。ローカルでのテスト用にこれを無効にするには、`--insecure` を渡します。

## リモートアクセス

pi-web はローカルで待ち受けたままにし、tailnet 上のスマートフォンやノートパソコンから、表示された Tailscale の HTTPS URL を使用します。

macOS では、Tailscale を対話的にインストールして開き、管理者プロンプトを承認してサインインします。その後、`/pi-web restart` を実行し、続けて `/remote` を実行します。

Linux では、pi-web をインストールまたは実行する前に、自分のユーザーに Tailscale の管理を許可してください。許可しないと、`tailscale serve` に sudo が必要になり、自動起動が失敗することがあります。

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> デフォルトでは、`PI_WEB_TOKEN` が設定されていない限り、pi-web はループバック以外のアドレスへのバインドを拒否します。そうしなければ、バインドされたアドレスにアクセスできる誰もが、セッションを閲覧し、pi に指示を送信できてしまうためです。ローカルネットワークでのテスト用にこの保護を無効にするには、`--insecure` を渡します。**Tailscale や、自分のマシンの外部からアクセスできるアドレスでは `--insecure` を使用しないでください。**
>
> クライアントは、`Authorization: Bearer <token>` ヘッダー、`X-Pi-Token` ヘッダー、または 1 回限りの `?token=<token>`(もしくはログインプロンプト)でトークンを渡せます。トークンがクエリ文字列で届いた場合、pi-web は `pi_token` Cookie を設定し、トークンを取り除いた同じ URL にリダイレクトするため、アドレスバーやブラウザの履歴にトークンが残りません。スクリプトや自動化では、ヘッダー形式を推奨します。

## 他のマシンを使う

1 つの pi-web で、デスクトップとホームサーバーなど、他のマシン上の pi セッションを表示し、継続できます。1 台のマシンで pi-web を開くと、Tailscale 経由で他のマシンに接続します。セッション、リポジトリ、ツール、モデルのログインは、それぞれのマシンが独自に保持します。

> **セキュリティ:** この pi-web を使用できる人は誰でも、追加したすべてのマシンでコマンドを実行できます。自分が所有するマシンのみを追加し、両方のトークンを秘密に保ち、マシン自体と同じくらい信頼できる pi-web にのみ追加してください。アクセスは一方向です。追加したマシンからこのマシンを使用することはできません。

**追加したい各マシンで:**

1. pi をインストールし、モデルプロバイダーにログインします。
2. Tailscale をインストールし、同じ tailnet に参加します。
3. pi-web をインストールします。**設定 → マシン**があるバージョンである必要があります。
4. pi の中から、`/pi-web status` で URL を、`/pi-web token` でトークンを確認します。`remote:` の URL を使用し、`?token=` 以降はすべて省いてください。`https://machine.tailnet.ts.net:31415` のような形式になります。

**pi-web を開くマシンで:**

1. こちらにもトークンが設定されていることを確認します。トークンがない場合、pi-web はマシンの追加を拒否します。`/pi-web token` で何も表示されない場合は、`/pi-web set-token <token>` で設定してから、`/pi-web restart` を実行します。再起動すると、実行中のセッションはすべて停止します。
2. **設定 → マシン**を開き、**マシンを追加**を選択します。
3. Tailscale の URL ともう一方のマシンのトークンを入力し、**接続をテスト**を選択してから保存します。

ヘッダーにマシンボタンが表示されるようになります。最初は**すべてのマシン**になっており、すべてを 1 か所に表示します。

- サイドバーには、すべてのマシンのプロジェクトとセッションがマシンごとにグループ化されて表示されます。
- **プロジェクトを管理**には、変更対象のマシンを選択する**マシン**メニューがあります。
- 検索(`⌘K`)では、入力を始めると、すべてのマシンのセッションが見つかります。

メッセージボックスの下のバーには、セッションのマシンが使用している CPU とメモリの量が表示されます。**設定 → セッション表示**でオフにできます。

一度に 1 台のマシンだけを表示するには、ヘッダーのボタンから選択します。pi-web はこのブラウザでの選択を記憶します。

各セッションは引き続きそれぞれのマシンで実行され、メッセージボックスにどのマシンかが表示されます。セッションのファイル、git、メモ、モデル、MCP サーバーはそのマシンに属し、そこから開くスケジュールも同様です。テーマ、フォント、言語、サウンドは、すべてのマシンで同じままです。異なるマシンのセッションを別々のタブで開くことができます。複数のセッションタブを同時に開いておくには、Tailscale の HTTPS URL を使用してください。`http://127.0.0.1` 経由では、3 つ目のタブの読み込みが止まることがあります。

| ステータス | 対処方法 |
|---|---|
| 準備完了 | 何もする必要はありません |
| オフライン | 他のマシンは引き続き動作します。そのマシンの電源が入っていて、Tailscale に接続され、pi-web が実行されていることを確認してください |
| トークンが拒否されました | トークンが変更されています。マシンを編集して新しいトークンを入力してください |
| pi-web の更新が必要 | そのマシンの pi-web を更新してください |
| pi に使用可能なモデルがありません | そのマシンの pi でモデルプロバイダーにログインしてください |

マシンを削除しても、リストから外れるだけで、セッションは元の場所に残ります。ノートパソコンを紛失した場合など、アクセスを取り消すには、そのマシンに追加されていた各マシンで `PI_WEB_TOKEN` を変更し、それぞれで pi-web を再起動してください。

入力したトークンは `~/.pi/agent/pi-web/machines.json` に保存され、自分のユーザーのみが読み取れます。

## ブラウザチャット

セッションページを開き、下部のコンポーザーを使って、そのセッションをそのまま継続します。

- `Enter` で送信、`Shift+Enter` で改行を挿入
- 画像をコンポーザーに直接貼り付けるか、添付ボタンで選択
- モデルピッカーと思考レベルセレクターはコンポーザーのツールバーにあり、変更は基盤となる pi ワーカーに即座に適用されます
- pi の作業中は、`Enter` で実行が終わるまでメッセージをキューに入れ、`Ctrl+Enter`(または `⌘Enter`)で現在の応答を軌道修正します。スマートフォンでは、メッセージをキューに入れ、その行の矢印をタップすると軌道修正できます。停止ボタンで実行をキャンセルします
- メッセージの先頭で `/` を入力するとプロンプトテンプレートとスキル、任意の場所で `@` を入力するとファイルまたはフォルダのパスを指定できます
- アクティブな各セッションには専用の `pi --mode rpc` ワーカーが割り当てられるため、異なるセッションが互いをブロックすることはありません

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

> サービスを(ログイン前の)ブート時に起動するには、代わりにシステムサービスを使用します。
> `init/pi-web.service` を `/etc/systemd/system/` にコピーし、`sudo systemctl` を使用してください。

### Windows

インストーラーがこれを自動的に設定し、管理者権限は必要ありません。
`HKCU\Software\Microsoft\Windows\CurrentVersion\Run` の下の `pi-web` エントリが、
ログイン時に `~/.config/pi-web/pi-web-start.vbs` を起動します。このスクリプトは、`~/.config/pi-web/env`
(`PI_WEB_TOKEN`、`PATH` など)を読み込んだ後、バイナリを非表示で
(コンソールウィンドウなしで)起動します。

手動で管理するには:

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Windows ではサービスの監視は行われません。pi-web がクラッシュした場合、次回の
ログインまで停止したままになります(他のプラットフォームでは launchd/systemd が
自動的に再起動します)。
