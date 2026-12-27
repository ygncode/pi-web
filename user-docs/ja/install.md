# インストールと使い方

## 機能

### リモートコントロール

- テキストや画像を添付して、任意のセッションをブラウザから継続
- 実行中の応答にフォローアップを送って軌道修正したり、完了後に送信するメッセージをキューに追加したりできます
- プロンプトテンプレートとスキル用の `/` パレット、プロジェクト内のファイルとフォルダー用の `@` オートコンプリート
- Web UI から直接、任意のプロジェクトパスに対して新しいセッションを開始
- セッションごとに、ブラウザ内でモデルの切り替えと思考レベルの選択が可能
- セッションごとのワーカーステータス(アイドル / 実行中 / エラー)と、クラッシュ時の自動復旧
- 複数のセッションを並列実行 — 1 つで作業を開始しながら、別のセッションのストリームを確認
- タイマーでプロンプトを実行するスケジュール(`/schedules`)。実行のたびに新しいセッションを使用
- セッションの横でちょっとした質問ができる、フローティングの btw サイドチャット
- 未コミットの git diff をレビューし、行にコメントを付けて、レビューを pi に送信
- LAN に安全に公開するための `PI_WEB_TOKEN` — ループバック以外への明示的なバインドではデフォルトで必須

### セッションの閲覧

- プロジェクト別にセッションを閲覧し、名前で検索し、メッセージツリー全体を移動
- サイドバーから、セッションの名前変更や、セッションまたはプロジェクト全体のアーカイブと削除が可能
- セッションタイトルの自動生成
- エージェントが書き込んだファイルや大きめのコードブロックを表示するアーティファクトタブ。ノートと注釈も同じサイドバーに表示
- pi の実行中もライブで差分更新(fsnotify を使用、遅延は約数ミリ秒)
- アクティブなセッションを追跡するフォローモード
- 個々のメッセージへのディープリンク
- セッションごとのトークン、コスト、モデルの使用状況
- 応答の準備ができたときのサウンド通知、ブラウザ通知、(HTTPS 経由の場合)プッシュ通知
- セッションを JSONL としてダウンロード
- セッションを開く、リモート QR、セッションの同期、サーバーとそのトークンの管理を行う pi コマンド `/web`、`/remote`、`/refresh`、`/pi-web`(`status`、`version`、`path`、`token`、`set-token`、`start`、`stop`、`restart`、`remote`、`update`)
- セッションから自然言語で pi-web を操作できる `/skill:pi-web`(`pi-web-ctl`): セッションの作成、名前変更、メッセージ送信、プロジェクトの追加、スケジュール、プロジェクトのスクラッチパッド、設定の管理

## 要件

- [Go](https://go.dev) 1.25+(ソースからビルドする場合のみ)
- ブラウザでのチャットとモデル切り替えには、`PATH` 上に `pi` が必要
- 任意: プルリクエストを表示したり開いたりするための `gh`
- Windows の場合: pi のシェルツールには bash シェルが必要です — [Git for Windows](https://git-scm.com/download/win) で十分です(pi の Windows ドキュメントを参照)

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

セッションの自動タイトル付けは(拡張機能ではなく)pi-web に組み込まれており、`/settings` ページで設定します。デフォルトで有効になっており、pi-web は無料の組み込み単語ヒューリスティック(AI 不使用)を使ってセッションに自動で名前を付け、新しいメッセージのたびにタイトルを付け直します。セッションごとに 1 回だけタイトルを付けるように切り替えたり、ヒューリスティックの代わりに、より賢いタイトルを書くモデルを選んだりすることもできます。

Linux では、自動起動は `~/.config/systemd/user/pi-web.service` にユーザー systemd サービスとして設定されます。インストーラーは、その `ExecStart` を実際にインストールされたバイナリのパスに書き換えます。実行時に Tailscale が利用できる場合、pi-web は Tailscale Serve HTTPS で localhost サーバーを公開します。ユーザー systemd が利用できない場合は、`~/.pi/agent/bin/pi-web -o` で手動で実行してください。

特定のプロジェクトにのみインストールする場合(`.pi/settings.json` を通じてチームと共有):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

その後、pi を再起動(または `/reload` を実行)し、`/web`、`/pi-web`、`/remote`、`/refresh` を使用します。アクセストークンは `/pi-web token` と `/pi-web set-token` で管理します。

`@ygncode/pi-web` の名前変更中に npm が `ENOTEMPTY` で中断する場合は、npm の古い隠しバックアップディレクトリを削除し、beta チャンネルを再インストールしてください。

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

その後、PATH の通った場所に移動します。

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
`web/dist` が存在している必要があります。`make build` は両方の手順を順番に実行します。手動でビルドする場合は、
`go build ./cmd/pi-web` の前に `npm --prefix web install && npm --prefix web run build` を
実行してください。

### インストール済みインスタンスと並行して開発する

インストール済みインスタンスをポート `31415` で実行したまま、ソースの
チェックアウトを開発モードで起動します。

```bash
make dev
```

`http://127.0.0.1:31416` を開きます。`make dev` は内部用の開発環境変数 `PI_WEB_DEV=1` を
設定します。これにより、ソースのチェックアウトは、開発用のランタイムロックと状態ファイルを
別々に保ちながら、セッション、設定、SQLite データをインストール済みインスタンスと共有します。
通常のインストール済みインスタンスや手動で起動したインスタンスには変更がなく、
従来どおりの単一インスタンス動作を維持します。

自律的な処理の重複を防ぐため、開発モードではスケジュールループ、チャットキューの
排出処理、自動タイトル付け、プッシュ通知は実行されません。開発用 UI から直接行った
リクエストは引き続き機能します。同じチャットセッションを両方のインスタンスから同時に
操作しないでください。各プロセスはそれぞれ独自の RPC ワーカーマネージャーを
持っています。

`make dev` で Go のホットリロードを行うには [Air](https://github.com/air-verse/air) が必要です。

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` は開発用ハーネスの内部的な仕組みであり、本番環境でサポートされる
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
- 自動起動の設定(macOS では launchd の plist、Linux では systemd ユーザーサービス、Windows では Run キーのエントリとランチャースクリプト)

データは保持されるため、後で再インストールすると中断したところから再開できます。
保持されるのは、`~/.pi/agent/pi-web.sqlite`、`~/.pi/agent/sessions/` 以下のセッションファイル、
`~/.config/pi-web/env`(`PI_WEB_TOKEN` を含む)です。完全にまっさらな状態にしたい場合は、これらを手動で削除してください。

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

デフォルトでは、pi-web は `127.0.0.1` にバインドします。Tailscale が MagicDNS 有効で実行中であり、**かつ `PI_WEB_TOKEN` が設定されている**場合、pi-web は `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` も実行し、HTTPS の tailnet URL を表示します。トークンがない場合、pi-web はループバック専用のままで Tailscale Serve をスキップするため、tailnet のピアが認証なしでエージェントにアクセスすることはできません。ループバック以外への明示的なバインドにも `PI_WEB_TOKEN` の設定が必要です。ローカルでのテストのためにこれを無効にするには、`--insecure` を渡してください。

## リモートアクセス

pi-web はローカルで待ち受けたままにし、表示された Tailscale HTTPS URL を tailnet 上のスマートフォンやノートパソコンから使用します。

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

> デフォルトでは、`PI_WEB_TOKEN` が設定されていない限り、pi-web はループバック以外のアドレスへのバインドを拒否します。そうしなければ、バインドしたアドレスに到達できる誰もがセッションを閲覧し、pi に指示を送信できてしまうためです。ローカルネットワークでのテストのためにこの保護を無効にするには、`--insecure` を渡します。**Tailscale や、自分のマシンの外部から到達可能なアドレスでは `--insecure` を使用しないでください。**
>
> クライアントは、`Authorization: Bearer <token>` ヘッダーや `X-Pi-Token` ヘッダーで、または `?token=<token>`(もしくはログインプロンプト)で 1 回だけトークンを渡せます。トークンがクエリ文字列で届いた場合、pi-web は `pi_token` Cookie を設定し、トークンを取り除いた同じ URL にリダイレクトするため、アドレスバーやブラウザの履歴にトークンが残りません。スクリプトや自動化では、ヘッダー形式を推奨します。

## 他のマシンを使う

1 つの pi-web で、デスクトップとホームサーバーなど、他のマシンにある pi セッションを表示して継続できます。1 台のマシンで pi-web を開くと、Tailscale 経由で他のマシンに接続します。セッション、リポジトリ、ツール、モデルのログインは、各マシンがそれぞれ保持します。

> **セキュリティ:** この pi-web を使える人は誰でも、追加したすべてのマシンでコマンドを実行できます。自分が所有するマシンだけを追加し、両方のトークンを秘密に保ち、マシン自体と同じくらい信頼できる pi-web にのみ追加してください。アクセスは一方向です。追加したマシンから、こちらのマシンを使うことはできません。

**追加したい各マシンで:**

1. pi をインストールし、モデルプロバイダーにログインします。
2. Tailscale をインストールし、同じ tailnet に参加します。
3. pi-web をインストールします。**設定 → マシン** があるバージョンでなければなりません。
4. pi の中から、`/pi-web status` で URL を、`/pi-web token` でトークンを確認します。`remote:` の URL を使用し、`?token=` 以降はすべて省いてください。`https://machine.tailnet.ts.net:31415` のような形式になります。

**pi-web を開くマシンで:**

1. こちらにもトークンがあることを確認します。トークンがないと、pi-web はマシンの追加を拒否します。`/pi-web token` で何も表示されない場合は、`/pi-web set-token <token>` で設定してから `/pi-web restart` を実行します。再起動すると、実行中のセッションはすべて停止します。
2. **設定 → マシン** を開き、**マシンを追加** を選択します。
3. Tailscale URL と相手のマシンのトークンを入力し、**接続をテスト** を選択してから保存します。

ヘッダーにマシンボタンが表示されるようになります。最初は、すべてを 1 か所に表示する **すべてのマシン** が選択されています。

- サイドバーには、すべてのマシンのプロジェクトとセッションがマシンごとにグループ化されて表示されます。
- **プロジェクトを管理** には、変更対象のマシンを選ぶ **マシン** メニューがあります。
- 検索(`⌘K`)では、入力を始めるとすべてのマシンのセッションが見つかります。

メッセージボックスの下のバーには、セッションのマシンが使用している CPU とメモリの量が表示されます。**設定 → セッション表示** でオフにできます。

一度に 1 台のマシンだけを表示するには、ヘッダーのボタンから選択します。pi-web はこのブラウザでの選択を記憶します。

各セッションは引き続きそれぞれのマシンで実行され、どのマシンかはメッセージボックスに表示されます。セッションのファイル、git、ノート、モデル、MCP サーバーはそのマシンに属し、スケジュールも同様です。テーマ、フォント、言語、サウンドは、すべてのマシンで共通です。異なるマシンのセッションを別々のタブで開くこともできます。複数のセッションタブを同時に開いておくには、Tailscale HTTPS URL を使用してください。`http://127.0.0.1` 経由では、3 つ目のタブの読み込みが止まることがあります。

### 複数マシンの設定

開いている pi-web の **設定** で、すべてのマシンを管理します。

- **すべてのマシンで共通:** テーマ、フォント、言語、サウンド、通知、セッションの表示内容。一度変更すると、すべてのマシンのセッションに適用されます。
- **マシンごとに個別:** デフォルトモデル、MCP サーバー、スケジュール、セッションタイトル、その他いくつかのオプション。セクションの上部でマシンを選択してから、設定を変更します。**スケジュール** には、すべてのマシンが一度に表示されます。

**スケジュール** ページには、すべてのマシンのスケジュールが一覧表示されます。各スケジュールは、それが属するマシンで、そのマシンの pi-web が実行中の間だけ実行されます。

オフラインのマシンの設定は変更できません。他のマシンは引き続き動作します。

### マシンのステータス

| ステータス | 対処方法 |
|---|---|
| 準備完了 | 何もする必要はありません |
| オフライン | 他のマシンは引き続き動作します。そのマシンの電源が入っていて、Tailscale に接続され、pi-web が実行中であることを確認してください |
| トークンが拒否されました | トークンが変更されています。マシンを編集して新しいトークンを入力してください |
| pi-web の更新が必要 | そのマシンの pi-web を更新してください |
| pi に使用可能なモデルがありません | そのマシンの pi でモデルプロバイダーにログインしてください |

マシンを削除しても一覧から外れるだけで、そのセッションは元の場所に残ります。ノートパソコンを紛失した場合など、アクセスを取り消すには、そこに追加されていた各マシンで `PI_WEB_TOKEN` を変更し、それぞれの pi-web を再起動してください。

入力したトークンは `~/.pi/agent/pi-web/machines.json` に保存され、自分のユーザーだけが読み取れます。

### ヘッドレス: 独自の Web ページを持たないマシン

別の pi-web を通じてのみ使用するマシンでは、そのマシン自身の Web ページをオフにできます。これをヘッドレスモードと呼びます。pi-web 自体は同じもので、セッション、スケジュール、設定はこれまでどおり機能しますが、利用できるのはそのマシンを追加した pi-web からのみです。マシン自身のアドレスには、ページもログインフォームも表示されません。

まずメインの pi-web にそのマシンを追加し、ステータスが **準備完了** であることを確認してください。

**オンにする。** ページを表示させないマシンで:

1. `~/.config/pi-web/env` に次の行を追加します。

   ```
   PI_WEB_HEADLESS=1
   ```

2. pi で `/pi-web restart` を実行します。そのマシンで実行中のセッションは停止します。

**オフにする。** その行を削除し、もう一度 `/pi-web restart` を実行します。

pi-web を手動で起動する場合は、代わりに `pi-web --headless` を使用します。ヘッドレスモードにはトークンが必要で、トークンがないと pi-web は起動しません。

> マシンがヘッドレスで、メインの pi-web が停止している間は、ブラウザからそのマシンにアクセスできません。そのマシンのターミナルで pi を使うことは引き続き可能です。

## ブラウザチャット

セッションページを開き、下部のコンポーザーを使ってそのセッションをそのまま継続します。

- `Enter` で送信、`Shift+Enter` で改行を挿入
- 画像をコンポーザーに直接貼り付けるか、添付ボタンで選択
- モデルピッカーと思考レベルのセレクターはコンポーザーのツールバーにあり、変更は基盤となる pi ワーカーに即座に適用されます
- pi の作業中は、`Enter` で実行が終わるまでメッセージをキューに入れ、`Ctrl+Enter`(または `⌘Enter`)で現在の応答を軌道修正します。スマートフォンでは、メッセージをキューに入れ、その行の矢印をタップすると軌道修正できます。停止ボタンで実行をキャンセルします
- メッセージの先頭で `/` を入力するとプロンプトテンプレートとスキルを、任意の位置で `@` を入力するとファイルやフォルダーのパスを指定できます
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

> (ログイン前の)ブート時にサービスを起動するには、代わりにシステムサービスを使用します。
> `init/pi-web.service` を `/etc/systemd/system/` にコピーし、`sudo systemctl` を使用してください。

### Windows

インストーラーは、管理者権限を必要とせずにこれを自動的に設定します。
`HKCU\Software\Microsoft\Windows\CurrentVersion\Run` 以下の `pi-web` エントリが、
ログイン時に `~/.config/pi-web/pi-web-start.vbs` を起動します。このスクリプトは
`~/.config/pi-web/env`(`PI_WEB_TOKEN`、`PATH` など)を読み込んだ後、バイナリを
非表示で(コンソールウィンドウなしで)起動します。

手動で管理するには:

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Windows ではサービスの監視は行われません。pi-web がクラッシュすると、次のログインまで
停止したままになります(他のプラットフォームでは launchd/systemd が自動的に
再起動します)。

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
