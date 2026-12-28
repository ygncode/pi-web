# オプション、変数、ファイル

ほとんどの項目は設定ページで設定します。このページでは、それ以外の場所で設定するものをまとめています。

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

同時に実行できる pi-web は 1 つだけです。`-host` を指定すると、pi-web は Tailscale をセットアップしません。

### ポートを変更する

ログイン時に起動する pi-web のポートは、それを起動するファイルに書かれています。

**Linux:** `systemctl --user edit pi-web.service` を実行し、次の行を入力して保存します。その後、pi で `/pi-web restart` と入力します。

```ini
[Service]
ExecStart=
ExecStart=%h/.pi/agent/bin/pi-web -p 31500
```

**macOS:** `~/Library/LaunchAgents/com.pi-web.plist` の `31415` を変更してから、`/pi-web restart` と入力します。再インストールすると元に戻ります。

**Windows:** これを変更する設定はまだありません。

## 環境ファイル

pi-web はログイン時の起動で `~/.config/pi-web/env` を読み込み、その変数を pi に渡します。各行は `export` を付けずに `NAME=value` の形式で書きます。

```text
PI_WEB_TOKEN=your-token
PI_WEB_HEADLESS=1
CLAUDE_CODE_OAUTH_TOKEN=your-provider-token
```

変更した後は、pi で `/pi-web restart` と入力します。macOS や Linux で手動で起動した pi-web は、このファイルを読み込みません。起動したターミナルの変数が使われます。

| 変数 | 内容 |
|---|---|
| `PI_WEB_TOKEN` | アクセストークン。これがないと、pi-web はこのコンピューターからのアクセスにしか応答しません |
| `PI_WEB_HEADLESS` | `1` は `-headless` と同じです |
| `PI_CODING_AGENT_DIR` | pi のデータの保存場所（`~/.pi/agent` でない場合） |
| `PATH` | `pi`、`git`、`gh` を探す場所。インストーラーがインストール時の値を保存します |

pi-web は、pi のデータフォルダー内の `sessions` フォルダーでセッションを探します。`PI_CODING_AGENT_SESSION_DIR` や `--session-dir` でセッションだけを移動した場合、pi-web はセッションを見つけられません。

インストーラーでは、`PI_WEB_INSTALL_DIR` でプログラムのインストール先フォルダーを指定します。

## ファイル

| パス | 中身 |
|---|---|
| `~/.pi/agent/sessions/` | セッション。pi が書き込み、pi-web が名前とラベルを追加します |
| `~/.pi/agent/archives/` | アーカイブしたセッション |
| `~/.pi/agent/pi-web.sqlite` | 設定、スケジュール、メモ、注釈、キューに入ったメッセージ |
| `~/.pi/agent/pi-web/themes/` | 自分のテーマ |
| `~/.pi/agent/pi-web/machines.json` | 他のマシンとそのトークン |
| `~/.pi/agent/pi-web/pi-web-state.json` | 実行中の pi-web のポートとアドレス |
| `~/.pi/agent/bin/pi-web` | プログラム本体 |
| `~/.config/pi-web/env` | 上記の変数 |

バックアップするには、`~/.pi/agent` と `~/.config/pi-web` をコピーします。トークンやログイン情報が含まれるので、コピーは安全に保管してください。

## 制限

| 対象 | 上限 |
|---|---|
| 画像 1 枚 | 10 MB |
| 画像を含むメッセージ 1 件 | 32 MB |
| 1 つのセッションのキューで待機している画像 | 約 48 MB |
| セッションのアイドル状態の pi プロセス | 10 分後に終了し、次のメッセージで再び起動します |
