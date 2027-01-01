# オプション、変数、ファイル

ほとんどの項目は設定ページで設定します。このページでは、設定ページ以外で設定するものをまとめています。

## コマンドライン

```bash
~/.pi/agent/bin/pi-web [options]
```

| Option | Default | What it does |
|---|---|---|
| `-p PORT` | `31415` | 待ち受けるポート |
| `-host ADDRESS` | `127.0.0.1` | 待ち受けるアドレス。このコンピューター以外を指定する場合はトークンが必要です |
| `-o` | | ブラウザーを開きます |
| `-headless` | | Web ページを配信せず、[別の pi-web](machines.md#turn-off-the-pages-of-a-machine) が必要とするものだけを提供します |
| `-insecure` | | トークンなしで別のアドレスを許可します。**危険**なので、テスト専用です。IP アドレスと[このコンピューターの名前](remote-access.md#your-local-network)でのみ使えます |
| `-version` | | バージョンを表示します |

同時に実行できる pi-web は 1 つだけです。`-host` を指定すると、pi-web は Tailscale をセットアップしません。

[プレビュー](preview.md)は 31420 から 31519 までのポートを使います。pi-web に別のポートを指定した場合は、そのポートの 5 つ上の番号から始まります。

### ポートを変更する

ログイン時に起動する pi-web のポートは、pi-web を起動するファイルに書かれています。

**Linux:** `systemctl --user edit pi-web.service` を実行し、次の行を入力して保存します。その後、pi で `/pi-web restart` と入力します。

```ini
[Service]
ExecStart=
ExecStart=%h/.pi/agent/bin/pi-web -p 31500
```

**macOS:** `~/Library/LaunchAgents/com.pi-web.plist` の `31415` を書き換えてから、`/pi-web restart` と入力します。新しくインストールすると元に戻ります。

**Windows:** これを変更する設定はまだありません。

## 環境ファイル

pi-web はログイン時に起動するときに `~/.config/pi-web/env` を読み込み、変数を pi に渡します。[ターミナル](browser-terminal.md)にも渡されますが、トークンは除きます。各行は `export` を付けずに `NAME=value` の形式で書きます。

```text
PI_WEB_TOKEN=your-token
PI_WEB_HEADLESS=1
CLAUDE_CODE_OAUTH_TOKEN=your-provider-token
```

変更したら、pi で `/pi-web restart` と入力します。macOS や Linux で手動で起動した pi-web は、このファイルを読み込みません。起動元のターミナルの変数が使われます。

| Variable | What it does |
|---|---|
| `PI_WEB_TOKEN` | アクセストークン。これがないと、pi-web はこのコンピューター上でしか応答せず、Tailscale やプロキシー経由のアクセスは拒否します |
| `PI_WEB_HEADLESS` | `1` にすると `-headless` と同じです |
| `PI_CODING_AGENT_DIR` | `~/.pi/agent` 以外を使う場合の、pi のデータの保存先 |
| `PATH` | `pi`、`git`、`gh` や、pi の拡張機能に必要なプログラムを探す場所。インストーラーは、その時点の値を保存します。beta.64 以降、pi-web は `~/.local/bin` も探し、Windows では `%APPDATA%\npm` も探します |

pi-web は、pi のデータフォルダー内の `sessions` フォルダーでセッションを探します。`PI_CODING_AGENT_SESSION_DIR` や `--session-dir` でセッションだけを移動した場合、pi-web はセッションを見つけられません。

インストーラーでは、`PI_WEB_INSTALL_DIR` でプログラムのインストール先フォルダーを指定します。

## ファイル

| Path | What is in it |
|---|---|
| `~/.pi/agent/sessions/` | セッション。pi が書き込み、pi-web が名前とラベルを追加します |
| `~/.pi/agent/archives/` | アーカイブしたセッション |
| `~/.pi/agent/pi-web.sqlite` | 設定、スケジュール、メモ、注釈、キューに入れたメッセージ |
| `~/.pi/agent/pi-web/themes/` | 自分のテーマ |
| `~/.pi/agent/pi-web/machines.json` | 他のマシンとそのトークン |
| `~/.pi/agent/pi-web/session-key` | ブラウザーのサインイン状態を保つ鍵。これがなくなると、すべてのブラウザーで再度サインインが必要です |
| `~/.pi/agent/pi-web/remote.json` | このコンピューターを接続した場合の、[piremotecontrol ウェブサイト](remote-access.md#the-piremotecontrol-website)用の鍵。秘密にしてください |
| `~/.pi/agent/pi-web/previews.json` | [プレビュー](preview.md) |
| `~/.pi/agent/pi-web/pi-web-state.json` | 実行中の pi-web のポートとアドレス |
| `~/.pi/agent/bin/pi-web` | プログラム本体 |
| `~/.config/pi-web/env` | 上記の変数 |

バックアップするには、`~/.pi/agent` と `~/.config/pi-web` をコピーします。トークンや認証情報が含まれているので、コピーは安全に保管してください。

## 上限

| What | Limit |
|---|---|
| 画像 1 枚 | 10 MB |
| 画像を含むメッセージ 1 件 | 32 MB |
| 1 つのセッションのキューで待機中の画像 | 約 48 MB |
| ブラウザーに保持される未送信メッセージ | 新しいものから 50 件、最長 30 日間 |
| 同時に開けるターミナル | 8 |
| [ファイルタブ](follow-work.md#look-through-the-files-of-a-project)で扱うファイル 1 つ | テキスト 1 MB |
| [差分の説明](review-changes.md#ask-for-an-explanation)のリクエスト 1 回 | 約 24 KB |
| セッションのアイドル状態の pi プロセス | 10 分後に終了し、次のメッセージで再び起動します |
