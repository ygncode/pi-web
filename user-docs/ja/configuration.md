# オプション、変数、ファイル

ほとんどの項目は Settings ページで設定します。このページでは、それ以外の場所で設定するものをまとめています。

## コマンドライン

```bash
~/.pi/agent/bin/pi-web [options]
```

| オプション | デフォルト | 内容 |
|---|---|---|
| `-p PORT` | `31415` | 待ち受けるポート |
| `-host ADDRESS` | `127.0.0.1` | 待ち受けるアドレス。このコンピューター以外を指定する場合はトークンが必要です |
| `-o` | | ブラウザーを開きます |
| `-headless` | | Web ページは配信せず、[別の pi-web](machines.md#turn-off-the-pages-of-a-machine) が必要とするものだけを提供します |
| `-insecure` | | トークンなしで別のアドレスを許可します。**危険**なので、テスト専用です |
| `-version` | | バージョンを表示します |

同時に実行できる pi-web は 1 つだけです。`-host` を指定した場合、pi-web は Tailscale を設定しません。

### ポートを変更する

ログイン時に起動する pi-web のポートは、起動用のファイルに書かれています。

**Linux:** `systemctl --user edit pi-web.service` を実行し、次の行を入力して保存します。そのあと、pi で `/pi-web restart` と入力します。

```ini
[Service]
ExecStart=
ExecStart=%h/.pi/agent/bin/pi-web -p 31500
```

**macOS:** `~/Library/LaunchAgents/com.pi-web.plist` の `31415` を書き換えてから、`/pi-web restart` と入力します。再インストールすると元に戻ります。

**Windows:** この設定はまだありません。

## 環境ファイル

pi-web はログイン時に起動するときに `~/.config/pi-web/env` を読み込み、その変数を pi に引き継ぎます。各行は `export` を付けずに `NAME=value` の形で書きます。

```text
PI_WEB_TOKEN=your-token
PI_WEB_HEADLESS=1
CLAUDE_CODE_OAUTH_TOKEN=your-provider-token
```

変更したら、pi で `/pi-web restart` と入力します。macOS や Linux で手動で起動した pi-web は、このファイルを読み込みません。起動元のターミナルの変数が使われます。

| 変数 | 内容 |
|---|---|
| `PI_WEB_TOKEN` | アクセストークン。これがないと、pi-web はこのコンピューターからのアクセスにしか応答しません |
| `PI_WEB_HEADLESS` | `1` にすると `-headless` と同じになります |
| `PI_CODING_AGENT_DIR` | pi のデータの保存先。`~/.pi/agent` 以外の場合に指定します |
| `PATH` | `pi`、`git`、`gh` を探す場所。インストーラーが、インストール時の値を保存します |

pi-web は、pi のデータフォルダー内の `sessions` フォルダーでセッションを探します。`PI_CODING_AGENT_SESSION_DIR` や `--session-dir` でセッションだけを移動した場合、pi-web はそれを見つけられません。

インストーラーでは、`PI_WEB_INSTALL_DIR` でプログラムのインストール先フォルダーを指定できます。

## ファイル

| パス | 中身 |
|---|---|
| `~/.pi/agent/sessions/` | セッション。pi が書き込み、pi-web が名前とラベルを追加します |
| `~/.pi/agent/archives/` | アーカイブしたセッション |
| `~/.pi/agent/pi-web.sqlite` | 設定、スケジュール、ノート、注釈、キュー内のメッセージ |
| `~/.pi/agent/pi-web/themes/` | 自分のテーマ |
| `~/.pi/agent/pi-web/machines.json` | 他のマシンとそのトークン |
| `~/.pi/agent/pi-web/pi-web-state.json` | 実行中の pi-web のポートとアドレス |
| `~/.pi/agent/bin/pi-web` | プログラム本体 |
| `~/.config/pi-web/env` | 上記の変数 |

バックアップするには、`~/.pi/agent` と `~/.config/pi-web` をコピーします。トークンやログイン情報が含まれるので、コピーは安全な場所に保管してください。

## 上限

| 対象 | 上限 |
|---|---|
| 画像 1 枚 | 10 MB |
| 画像を含むメッセージ 1 件 | 32 MB |
| 1 つのセッションのキューで待機中の画像 | 約 48 MB |
| セッションのアイドル状態の pi プロセス | 10 分後に終了し、次のメッセージで再び起動します |
