# AI にインストールの問題を直してもらう

pi-web が動かないときは、そのコンピューター上の pi や別のコーディングエージェントが原因を見つけられることがよくあります。次のメッセージを渡してください。

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

pi 自体のように、そのコンピューターでコマンドを実行できるエージェントでなければなりません。チャットサイトでは推測しかできません。

## エージェント向けのメモ

ユーザーは `pi install npm:@ygncode/pi-web@beta` で pi-web をインストールしています。このコマンドは [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh) を、Windows では [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1) を実行しますが、**npm 12 では実行しません**(下記参照)。何が問題で、どう対処したいのかをユーザーに伝え、同意を得るまでは何も変更しないでください。`PI_WEB_TOKEN` の値や、環境ファイルにあるその他の変数の値は、決して出力しないでください。

**正常なインストールに備わっているもの**

- プログラム: `~/.pi/agent/bin/pi-web`。pi なしでインストールした場合は `/usr/local/bin/pi-web`。`pi-web -version` でバージョンが表示されます。
- 実行中の状態ファイル: `~/.pi/agent/pi-web/pi-web-state.json`。ポート、プロセス ID、Tailscale のアドレスが入っています。
- `http://127.0.0.1:31415` からの応答。HTTP 401 は問題ありません。トークンが設定されているという意味です。Tailscale のアドレスで HTTP 403 と "runs without a token" が返る場合は、`PI_WEB_TOKEN` がありません。
- フォルダー `~/.pi/agent/sessions`。beta.60 以降の pi-web は、このフォルダーがなければ作成します。それより古いバージョンは、pi がフォルダーを作成するまでエラーで終了します。`PI_CODING_AGENT_DIR` が設定されている場合、そのフォルダーは存在していなければなりません。pi-web はこれを作成せず、フォルダー名を示すエラーを出して終了します。
- 環境ファイル `~/.config/pi-web/env`。`PI_WEB_TOKEN` と、`pi` を含む `PATH` が入っています。

**npm 12 で、プログラムがない、または古い場合**

`npm -v` を確認してください。npm 12 は、ユーザーが承認するまでパッケージのインストーラーを実行しません。それでも pi は "Installed" と表示します。ターミナルの pi で `/pi-web install` と入力するよう、ユーザーに頼んでください。このコマンドは beta.49 以降で使えます。ブラウザーのセッションでは何も行わず、古いプログラムを置き換える前には確認を求めます。

beta.48 以前のパッケージでは、次のコマンドでそのバージョンを承認し、インストーラーを実行します。

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

pi-web が実行中の場合、これらのコマンドは pi-web を再起動します。`pi install -l` でインストールした場合は、プロジェクトの `.pi/npm` フォルダーを使ってください。ここに書いた内容はすべて、Linux でのみテストしています。

**起動方法**

| システム | 起動元 | ログ |
|---|---|---|
| macOS | launchd、[com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | systemd ユーザーサービス、[pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | レジストリの Run キー、`~/.config/pi-web/pi-web-start.vbs` | なし |

**確認事項(この順番で)**

1. プログラムは存在し、パッケージと同じバージョンですか。そうでなければ、npm 12 かどうかを確認してください。
2. プロセスは実行中ですか。ログの最後の数行には何と書かれていますか。
3. そのポートを使っているのは pi-web ですか、それとも別のプログラムですか。
4. サービスは `pi` を見つけられますか。環境ファイルの `PATH` と `command -v pi` の結果を比べてください。
5. ほかのデバイスだけが接続できない場合: `tailscale status` は動作しますか。`tailscale serve status` にそのポートは表示されますか。`https://login.tailscale.com/admin/dns` で MagicDNS と HTTPS は有効になっていますか。Linux では、`tailscale serve` に `sudo tailscale set --operator=$USER` が必要な場合があります。
6. モデルが表示されない場合: その認証情報は、シェル自体の設定ファイルにしかない変数ではありませんか。その場合は、環境ファイルにも書く必要があります。

pi-web を再起動すると、pi-web が開始した実行は停止します。あなた自身がその実行の 1 つである場合は、自分で再起動せず、`/pi-web restart` で再起動するようユーザーに伝えてください。

解決方法は[よくある問題を解決する](troubleshooting.md)に、すべてのパスは[オプション、変数、ファイル](configuration.md)にあります。
