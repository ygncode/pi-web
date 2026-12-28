# AI にインストールを直してもらう

pi-web が動かないときは、そのコンピューター上の pi や他のコーディングエージェントに調べてもらうと、原因がわかることがよくあります。次のメッセージを送ってください。

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

pi のように、そのコンピューターでコマンドを実行できるエージェントである必要があります。チャットサイトでは推測しかできません。

## エージェント向けメモ

ユーザーは `pi install npm:@ygncode/pi-web@beta` で pi-web をインストールしています。このコマンドは [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh) を、Windows では [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1) を実行します。何が問題で、どう対処したいかをユーザーに伝え、何かを変更する前に同意を得てください。`PI_WEB_TOKEN` をはじめ、環境ファイル内の変数の値は絶対に出力しないでください。

**正常なインストールに揃っているもの**

- プログラム本体: `~/.pi/agent/bin/pi-web`。pi を使わずにインストールした場合は `/usr/local/bin/pi-web`。`pi-web -version` でバージョンを確認できます。
- 実行中の状態ファイル: `~/.pi/agent/pi-web/pi-web-state.json`。ポート、プロセス ID、Tailscale のアドレスが書かれています。
- `http://127.0.0.1:31415` からの応答。HTTP 401 なら問題ありません。トークンが設定されているという意味です。
- `~/.pi/agent/sessions` フォルダー。pi がこれを作成するまで、pi-web はエラーで終了します。
- 環境ファイル `~/.config/pi-web/env`。`PI_WEB_TOKEN` と、`pi` を含む `PATH` が設定されています。

**起動の仕組み**

| システム | 起動方法 | ログ |
|---|---|---|
| macOS | launchd、[com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | systemd のユーザーサービス、[pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | Run キー、`~/.config/pi-web/pi-web-start.vbs` | なし |

**確認する順番**

1. プロセスは動いていますか。ログの最後の数行には何が出ていますか。
2. ポートを使っているのは pi-web ですか。それとも別のプログラムですか。
3. サービスは `pi` を見つけられますか。環境ファイルの `PATH` を `command -v pi` の結果と比べてください。
4. 他のデバイスからだけ接続できない場合: `tailscale status` は正常ですか。`tailscale serve status` にポートは表示されますか。`https://login.tailscale.com/admin/dns` で MagicDNS と HTTPS は有効になっていますか。Linux では、`tailscale serve` に `sudo tailscale set --operator=$USER` が必要な場合があります。
5. モデルが表示されない場合: そのログイン情報は、シェル自体の設定ファイルにしかない変数ではありませんか。その場合は、環境ファイルにも設定する必要があります。

pi-web を再起動すると、pi-web が開始した実行は停止します。自分がその 1 つである場合は、代わりに `/pi-web restart` で再起動するようユーザーに伝えてください。

解決方法は[トラブルシューティング](troubleshooting.md)、すべてのパスは[オプション、変数、ファイル](configuration.md)を参照してください。
