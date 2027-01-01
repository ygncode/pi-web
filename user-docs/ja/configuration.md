# オプション、変数、ファイル

ほとんどの設定は設定ページで行います。このページでは、それ以外の場所で設定するものをまとめています。

## コマンドライン

```bash
~/.pi/agent/bin/pi-web [options]
```

| オプション | デフォルト | 内容 |
|---|---|---|
| `-p PORT` | `31415` | 待ち受けるポート |
| `-host ADDRESS` | `127.0.0.1` | 待ち受けるアドレス。このコンピューター以外を指定する場合はトークンが必要です |
| `-o` | | ブラウザーを開きます |
| `-headless` | | Web ページを配信せず、[別の pi-web](machines.md#turn-off-the-pages-of-a-machine) に必要なものだけを提供します |
| `-insecure` | | トークンなしで別のアドレスを使えるようにします。**危険**です。テスト専用です。IP アドレスと[このコンピューターの名前](remote-access.md#your-local-network)でのみ機能します |
| `-version` | | バージョンを表示します |

同時に実行できる pi-web は 1 つだけです。`-host` を付けると、pi-web は Tailscale を設定しません。

[プレビュー](preview.md)は 31420 から 31519 までのポートを使います。pi-web のポートを変えた場合は、その 5 つ上の番号から始まります。

### ポートを変更する

ログイン時に起動する pi-web のポートは、pi-web を起動するファイルに書かれています。

**Linux:** `systemctl --user edit pi-web.service` を実行し、次の行を入力して保存します。その後、pi で `/pi-web restart` と入力します。

```ini
[Service]
ExecStart=
ExecStart=%h/.pi/agent/bin/pi-web -p 31500
```

**macOS:** `~/Library/LaunchAgents/com.pi-web.plist` の `31415` を変更してから、`/pi-web restart` と入力します。新しくインストールすると元に戻ります。

**Windows:** この設定はまだありません。

## 環境ファイル

pi-web はログイン時に起動すると `~/.config/pi-web/env` を読み込み、変数を pi に渡します。[ターミナル](browser-terminal.md)にも、トークンを除いて同じ変数が渡されます。各行は `NAME=value` の形式で、`export` は付けません。

```text
PI_WEB_TOKEN=your-token
PI_WEB_HEADLESS=1
CLAUDE_CODE_OAUTH_TOKEN=your-provider-token
```

変更したら、pi で `/pi-web restart` と入力します。macOS や Linux で手動で起動した pi-web は、このファイルを読み込みません。起動元のターミナルの変数を使います。

| 変数 | 内容 |
|---|---|
| `PI_WEB_TOKEN` | アクセストークン。これがないと、pi-web はこのコンピューターからのアクセスにだけ応答し、Tailscale やプロキシ経由のアクセスを拒否します |
| `PI_WEB_HEADLESS` | `1` にすると `-headless` と同じ動作になります |
| `PI_CODING_AGENT_DIR` | pi のデータの保存場所（`~/.pi/agent` 以外の場合） |
| `PATH` | `pi`、`git`、`gh` を探す場所。インストール時の値をインストーラーが保存します |

pi-web は、pi のデータフォルダー内の `sessions` フォルダーでセッションを探します。`PI_CODING_AGENT_SESSION_DIR` や `--session-dir` でセッションだけを移動した場合、pi-web はそれらを見つけられません。

インストーラーでは、`PI_WEB_INSTALL_DIR` でプログラムのインストール先フォルダーを指定できます。

## ファイル

| パス | 内容 |
|---|---|
| `~/.pi/agent/sessions/` | セッション。pi が書き込み、pi-web が名前とラベルを追加します |
| `~/.pi/agent/archives/` | アーカイブしたセッション |
| `~/.pi/agent/pi-web.sqlite` | 設定、スケジュール、メモ、注釈、キュー内のメッセージ |
| `~/.pi/agent/pi-web/themes/` | 自分で追加したテーマ |
| `~/.pi/agent/pi-web/machines.json` | ほかのマシンとそのトークン |
| `~/.pi/agent/pi-web/session-key` | ブラウザーのサインイン状態を保つキー。これがなくなると、すべてのブラウザーで再度サインインが必要です |
| `~/.pi/agent/pi-web/remote.json` | このコンピューターを接続した場合の、[piremotecontrol の Web サイト](remote-access.md#the-piremotecontrol-website)用のキー。他人に知られないようにしてください |
| `~/.pi/agent/pi-web/previews.json` | 自分の[プレビュー](preview.md) |
| `~/.pi/agent/pi-web/pi-web-state.json` | 実行中の pi-web のポートとアドレス |
| `~/.pi/agent/bin/pi-web` | プログラム本体 |
| `~/.config/pi-web/env` | 上記の変数 |

バックアップするには、`~/.pi/agent` と `~/.config/pi-web` をコピーします。トークンとログイン情報が含まれているため、コピーは安全に保管してください。

## 制限

| 対象 | 上限 |
|---|---|
| 画像 1 枚 | 10 MB |
| 画像を含むメッセージ 1 件 | 32 MB |
| 1 つのセッションのキューで待機中の画像 | 約 48 MB |
| ブラウザーに保存される未送信メッセージ | 新しいものから 50 件、最長 30 日間 |
| 同時に開けるターミナル | 8 |
| [ファイルタブ](follow-work.md#look-through-the-files-of-a-project)で開くファイル 1 つ | テキスト 1 MB |
| [差分の説明](review-changes.md#ask-for-an-explanation)のリクエスト 1 回 | 約 24 KB |
| セッションのアイドル状態の pi プロセス | 10 分後に終了し、次のメッセージで再び起動します |
