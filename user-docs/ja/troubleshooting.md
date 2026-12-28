# よくある問題の対処

まず pi で次のコマンドを実行してください。pi-web が実行中かどうかと、そのアドレスを確認できます。

```text
/pi-web status
```

ログに原因が書かれていることがよくあります。

| システム | ログ |
|---|---|
| macOS | `/tmp/pi-web.error.log` と `/tmp/pi-web.log` |
| Linux | `journalctl --user -u pi-web.service -n 50` |
| Windows | なし。ターミナルで `~/.pi/agent/bin/pi-web.exe` を起動すると、メッセージが表示されます |

## ページが開かない

- **pi-web が実行中でない:** `/pi-web start` と入力してください。
- **「sessions directory not found」:** このコンピューターでは、pi がまだセッションを保存していません。`pi` を起動してメッセージを送ってから、もう一度 pi-web を起動してください。
- **別のプログラムがポート 31415 を使っている:** [ポートを変更](configuration.md#change-the-port)してください。

## トークンを求められる

pi で `/pi-web token` と入力し、表示された内容を入力してください。インストーラーは、ほかのデバイスから接続できるようにトークンを作成します。

## ネコがページを覆っている

これは休憩と睡眠を促す「ネコの門番」です。pi は作業を続けています。オフにしたり時間を変えたりするには、**設定 → ネコの門番** を開いてください。ネコが覆うのはセッションだけなので、`http://127.0.0.1:31415/settings?section=catGatekeeper` を直接開くこともできます。次のコマンドでもオフにできます。

```bash
~/.pi/agent/bin/pi-web-ctl settings set cat off
```

## スマートフォンからアドレスを開けない

1. 両方のデバイスで、Tailscale がオンになっていて接続されていますか？
2. コンピューターのターミナルで `tailscale serve status` を実行してください。ポート 31415 が表示されていますか？ 表示されていない場合は、pi で `/pi-web restart` と入力してから、もう一度確認してください。`/pi-web status` に表示されるアドレスだけでは、実際に動作する証拠にはなりません。
3. それでもつながらない場合は、[Tailscale の設定](https://login.tailscale.com/admin/dns)で MagicDNS と HTTPS が有効になっているか確認してください。
4. Linux では、`sudo tailscale set --operator=$USER` を一度実行してから、pi-web を再起動してください。
5. コンピューターはスリープしていませんか？

## 通知が届かない

- **設定 → 通知** はオンですか？ ブラウザーで通知を許可しましたか？
- スマートフォンでは、Tailscale の HTTPS アドレスが必要です。iPhone や iPad では、pi-web をホーム画面に追加する必要もあります。
- pi-web を見ている間は、音が鳴るだけで通知は表示されません。

## モデルが表示されない

ターミナルの pi では使えるのに pi-web では使えない場合、そのモデルの認証情報が `~/.zshrc` や `~/.bashrc` の変数として設定されている可能性があります。ログイン時に起動する pi-web は、これらのファイルを読み込みません。その変数を `~/.config/pi-web/env` にも書いてください。例:

```text
CLAUDE_CODE_OAUTH_TOKEN=your-token-here
```

そのあと、pi で `/pi-web restart` と入力してください。pi-web が開始した実行はすべて停止します。あとで変数を変更するときは、両方の場所で変更してください。

## セッションを読めるのに書き込めない

そのセッションのフォルダーがなくなっているため、pi はそこで作業できません。フォルダーをもう一度作成すると、セッションを続けられます。

## セッションが見つからない

- そのプロジェクトが非表示になっているかもしれません。**プロジェクトを管理** を開いて、フィルターを確認してください。
- サイドバーの下にある **アーカイブ** にある可能性があります。
- セッションを別の場所に保存している場合は、[Environment file](configuration.md#environment-file) を参照してください。

## 3つ目のタブが読み込まれない

`http://127.0.0.1` では、ブラウザーが同時に開ける接続数が少なく、各タブがいくつかの接続を保持します。タブを1つ閉じるか、この制限のない Tailscale の HTTPS アドレスを使ってください。

## インストール後に pi-web がない、または古い

pi は「Installed」と表示するのに pi-web がない、またはアップデート後も古いバージョンのままです。npm 12 は、承認するまでパッケージのインストーラーを実行しません。ターミナルで pi を起動して、次のように入力してください。

```text
/pi-web install
```

このコマンドが不明と表示される場合、お使いのパッケージは beta.48 以前です。[代わりにこれらのコマンドを使ってください](install.md#with-npm-12)

## アップデートが「this pi-web runs from」で失敗する

pi-web がアップデートできるのは、pi パッケージに含まれていたプログラムだけです。お使いのものは別の方法でインストールされています。たとえば、pi なしでインストールするスクリプトを使った場合です。同じ方法でアップデートしてください。[スクリプトをもう一度実行します](install.md#install-without-the-pi-package)。

## インストールが ENOTEMPTY で失敗する

npm が前回の試行で残したフォルダーがあります。削除してから、もう一度インストールしてください。

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

## そのほかの問題

[AI に調べてもらう](llm-debug.md)、[Telegram グループ](https://t.me/+NJvFOTTa0wNjNTc9)で質問する、または [issue を作成](https://github.com/ygncode/pi-web/issues)してください。issue には、バージョン（`/pi-web version`）、お使いのシステム、ログの該当行を書いてください。
