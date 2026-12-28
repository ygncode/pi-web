# AI にインストールを直してもらう

pi-web が動かないときは、そのコンピューター上の pi や別のコーディングエージェントが原因を突き止められることがよくあります。次のメッセージを渡してください:

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

そのコンピューターでコマンドを実行できるエージェント（pi 自身など）である必要があります。チャットの Web サイトでは推測しかできません。

## エージェント向けの注意事項

ユーザーは `pi install npm:@ygncode/pi-web@beta` で pi-web をインストールしています。これは [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh) を実行します。Windows では [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1) です。何が問題で、どう対処したいのかをユーザーに伝え、同意を得るまでは何も変更しないでください。`PI_WEB_TOKEN` や環境ファイル内のほかの変数の値は、絶対に出力しないでください。

**正常なインストールにあるもの**

- プログラム: `~/.pi/agent/bin/pi-web`。pi なしでインストールした場合は `/usr/local/bin/pi-web`。`pi-web -version` でバージョンを表示できます。
- 実行中の状態ファイル: `~/.pi/agent/pi-web/pi-web-state.json`。ポート、プロセス ID、Tailscale のアドレスが入っています。
- `http://127.0.0.1:31415` からの応答。HTTP 401 は問題ありません。トークンが設定されているという意味です。
- フォルダー `~/.pi/agent/sessions`。pi がこれを作成するまで、pi-web はエラーで終了します。
- 環境ファイル `~/.config/pi-web/env`。`PI_WEB_TOKEN` と、`pi` を含む `PATH` が入っています。

**起動の仕組み**

| システム | 起動するもの | ログ |
|---|---|---|
| macOS | launchd、[com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | systemd ユーザーサービス、[pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | Run キー、`~/.config/pi-web/pi-web-start.vbs` | なし |

**確認項目（この順番で）**

1. プロセスは実行中ですか。ログの最後の数行には何が出ていますか。
2. ポートを使っているのは pi-web ですか、それとも別のプログラムですか。
3. サービスから `pi` が見つかりますか。環境ファイルの `PATH` を `command -v pi` の結果と比べてください。
4. ほかのデバイスからだけ接続できない場合: `tailscale status` は正常に動きますか。`tailscale serve status` にそのポートが表示されますか。`https://login.tailscale.com/admin/dns` で MagicDNS と HTTPS が有効になっていますか。Linux では、`tailscale serve` に `sudo tailscale set --operator=$USER` が必要になることがあります。
5. モデルが表示されない場合: そのログイン情報は、シェル独自の設定ファイルにしかない変数ではありませんか。その場合は、環境ファイルにも書く必要があります。

pi-web を再起動すると、pi-web が開始した実行は停止します。あなた自身がその実行の 1 つである場合は、再起動せず、代わりに `/pi-web restart` で再起動するようユーザーに伝えてください。

解決方法は[よくある問題を解決する](troubleshooting.md)に、すべてのパスは[オプション、変数、ファイル](configuration.md)にあります。
