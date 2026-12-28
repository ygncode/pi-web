# AI にインストールの不具合を直してもらう

pi-web が動作しないときは、そのコンピューター上の pi や別のコーディングエージェントが原因を突き止められることがよくあります。次のメッセージを渡してください。

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

そのコンピューター上でコマンドを実行できるエージェントが必要です。pi 自身などが該当します。チャット用の Web サイトでは推測しかできません。

## エージェント向けの注意

ユーザーは `pi install npm:@ygncode/pi-web@beta` で pi-web をインストールしました。このコマンドは [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh) を実行します。Windows では [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1) です。ただし **npm 12 では実行されません**。詳しくは下記を参照してください。何が問題で、どう対処したいかをユーザーに伝え、同意を得てから変更してください。`PI_WEB_TOKEN` の値や、環境ファイル内のほかの変数の値は、絶対に出力しないでください。

**正常なインストールの状態**

- プログラム: `~/.pi/agent/bin/pi-web`。pi なしでインストールした場合は `/usr/local/bin/pi-web` です。`pi-web -version` でバージョンを表示できます。
- 実行中の状態ファイル: `~/.pi/agent/pi-web/pi-web-state.json`。ポート、プロセス ID、Tailscale アドレスが入っています。
- `http://127.0.0.1:31415` からの応答。HTTP 401 は問題ありません。トークンが設定されているという意味です。
- フォルダー `~/.pi/agent/sessions`。pi がこれを作成するまで、pi-web はエラーで終了します。
- 環境ファイル `~/.config/pi-web/env`。`PI_WEB_TOKEN` と、`pi` を含む `PATH` が入っています。

**npm 12 でプログラムが見つからない、または古い場合**

`npm -v` を確認してください。npm 12 は、ユーザーが承認するまでパッケージのインストーラーを実行しません。pi には「Installed」と表示されますが、実行されていません。ユーザーに、ターミナルの pi で `/pi-web install` と入力してもらってください。beta.49 以降で使えます。ブラウザーのセッションでは何も起こりません。古いプログラムを置き換える前には確認を求めます。

beta.48 以前のパッケージでは、次のコマンドでそのバージョンを承認し、インストーラーを実行できます。

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

pi-web が実行中であれば、これらのコマンドで再起動されます。`pi install -l` でインストールした場合は、プロジェクトの `.pi/npm` フォルダーを使ってください。以上はすべて Linux でのみ検証しています。

**起動のしくみ**

| システム | 起動元 | ログ |
|---|---|---|
| macOS | launchd、[com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | systemd ユーザーサービス、[pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | Run キー（Windows レジストリ）、`~/.config/pi-web/pi-web-start.vbs` | なし |

**確認の順序**

1. プログラムはあるか。パッケージと同じバージョンか。違う場合は npm 12 かどうかを確認する。
2. プロセスは実行中か。ログの最後の数行には何があるか。
3. そのポートを使っているのは pi-web か、別のプログラムか。
4. サービスは `pi` を見つけられるか。環境ファイルの `PATH` と `command -v pi` の結果を比べる。
5. ほかのデバイスからだけ接続できない場合: `tailscale status` は動作するか。`tailscale serve status` にそのポートは表示されるか。`https://login.tailscale.com/admin/dns` で MagicDNS と HTTPS は有効か。Linux では、`tailscale serve` に `sudo tailscale set --operator=$USER` が必要な場合がある。
6. モデルが見つからない場合: そのモデルの認証情報（キーやトークン）が、シェル自身の設定ファイルにしかない変数になっていないか。その場合は、環境ファイルにも書く必要がある。

pi-web を再起動すると、pi-web が開始した実行はすべて停止します。あなた自身がその実行の一つである場合は、代わりに `/pi-web restart` で再起動するようユーザーに伝えてください。

解決方法は[よくある問題の解決](troubleshooting.md)に、すべてのパスは[オプション、変数、ファイル](configuration.md)にあります。
