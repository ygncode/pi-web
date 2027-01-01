# AI にインストールを直してもらう

pi-web が動かないときは、そのコンピューター上の pi や別のコーディングエージェントが原因を突き止められることがよくあります。次のメッセージを送ってください。

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

そのコンピューターでコマンドを実行できるエージェントである必要があります。pi 自体もその一つです。チャットの Web サイトでは推測しかできません。

## エージェント向けのメモ

ユーザーは `pi install npm:@ygncode/pi-web@beta` で pi-web をインストールしています。これは [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh) を実行します（Windows では [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1)）。ただし、**npm 12 では実行されません**。下記を参照してください。何が問題で、それに対して何をしたいのかをユーザーに伝え、同意を得るまでは何も変更しないでください。`PI_WEB_TOKEN` や、環境ファイル内のその他の変数の値は、絶対に出力しないでください。

**正常なインストールにあるもの**

- プログラム: `~/.pi/agent/bin/pi-web`。2027 年 1 月より前にインストールスクリプトが配置した場合は `/usr/local/bin/pi-web` です。`pi-web -version` でバージョンが表示されます。
- 実行中に存在する状態ファイル: `~/.pi/agent/pi-web/pi-web-state.json`。ポート、プロセス ID、Tailscale のアドレスが入っています。
- `http://127.0.0.1:31415` の応答。HTTP 401 は正常で、トークンが設定されていることを示します。Tailscale のアドレスで「runs without a token」を含む HTTP 403 が返る場合は、`PI_WEB_TOKEN` がありません。
- フォルダー `~/.pi/agent/sessions`。beta.60 以降の pi-web は、なければ作成します。それより古いバージョンは、pi がこのフォルダーを作成するまでエラーで終了します。`PI_CODING_AGENT_DIR` が設定されている場合は、そのフォルダーが存在している必要があります。pi-web はそれを作成せず、フォルダー名を示すエラーを出して終了します。
- 環境ファイル `~/.config/pi-web/env`。`PI_WEB_TOKEN` と、`pi` を含む `PATH` が入っています。

**npm 12 では、プログラムがないか古いままになる**

`npm -v` を確認してください。npm 12 は、ユーザーが承認するまでパッケージのインストーラーを実行しません。それでも pi は「Installed」と表示します。ターミナルの pi で `/pi-web install` と入力するよう、ユーザーに依頼してください。このコマンドは beta.49 以降で使えます。ブラウザーのセッションでは何も起こりません。古いプログラムを置き換える前には確認を求めます。

パッケージが beta.48 以前の場合は、次のコマンドでそのバージョンを承認し、インストーラーを実行します。

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

pi-web が実行中の場合、これらのコマンドは pi-web を再起動します。`pi install -l` でインストールした場合は、プロジェクトの `.pi/npm` フォルダーを使ってください。以上はすべて Linux でのみテストされています。

**起動のしくみ**

| システム | 起動するもの | ログ |
|---|---|---|
| macOS | launchd、[com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | systemd ユーザーサービス、[pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | レジストリの Run キー、`~/.config/pi-web/pi-web-start.vbs` | なし |

**確認する内容（この順に）**

1. プログラムは存在し、バージョンはパッケージと一致していますか。そうでなければ、npm 12 かどうかを確認してください。
2. プロセスは実行中ですか。ログの最後の数行には何が出ていますか。
3. ポートを使っているのは pi-web ですか、それとも別のプログラムですか。
4. サービスは `pi` を見つけられますか。環境ファイルの `PATH` と `command -v pi` の結果を比べてください。
5. 他のデバイスからだけ接続できない場合: `tailscale status` は正常に動きますか。`tailscale serve status` にポートが表示されますか。`https://login.tailscale.com/admin/dns` で MagicDNS と HTTPS は有効になっていますか。Linux では、`tailscale serve` に `sudo tailscale set --operator=$USER` が必要な場合があります。
6. モデルが表示されない場合: そのモデルの認証情報は、シェル独自の設定ファイルにしかない変数ですか。その場合は、環境ファイルにも設定する必要があります。

pi-web を再起動すると、pi-web が開始した実行は停止します。あなた自身がその実行の一つである場合は、代わりに `/pi-web restart` で再起動するようユーザーに伝えてください。

解決方法は[よくある問題を解決する](troubleshooting.md)に、すべてのパスは[オプション、変数、ファイル](configuration.md)に載っています。
