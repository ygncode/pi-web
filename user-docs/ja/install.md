# pi-web をインストールする

いちばん手軽なのは、pi を使う方法です。

```bash
pi install npm:@ygncode/pi-web@beta
```

そのあと `http://127.0.0.1:31415` を開くか、pi で `/web` と入力します。

### npm 12 の場合

`npm -v` でバージョンを確認してください。npm 12 では手順が 1 つ増えます。ターミナルで pi を起動し、次のコマンドを一度だけ入力します。

```text
/pi-web install
```

npm 12 は、ユーザーが承認するまでパッケージのインストーラーを実行しません。そのため、pi に「Installed」と表示されても、pi-web のプログラムはまだ入っていません。その場合は、pi の起動時に知らせが出ます。

**アップデート:** beta.49 以降では、アップデートボタンと `/pi-web update` を使えば追加の操作は不要です。次の場合は、古いプログラムが残ったままになります。

- beta.48 以前からアップデートしたとき
- `pi update` または `pi install` を実行したとき

その場合は pi を起動し直して、`/pi-web install` と入力してください。このコマンドは pi-web を再起動し、pi-web が開始した実行を停止するので、先に確認を求めます。

`/pi-web install` が認識されない場合、パッケージは beta.48 以前です。次のコマンドでプログラムをインストールできます。

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

`-l` を付けてインストールした場合は、代わりにプロジェクトの `.pi/npm` フォルダーを使ってください。

この手順は Linux でのみ動作を確認しています。

## 必要なもの

- **[pi](https://pi.dev)** のバージョン 0.80.5 以降。モデルプロバイダーにログインしている必要があります。
- **macOS、Linux、Windows** のいずれか。プロセッサは Intel/AMD または ARM です。
- **Windows の場合**は、pi が使う bash シェル。たとえば [Git for Windows](https://git-scm.com/download/win) のものが使えます。
- **任意:** ほかのデバイスから pi-web を開くための [Tailscale](https://tailscale.com) と、プルリクエストを表示・作成するための GitHub CLI `gh`。

## コマンドで行われること

npm 12 では、最初の 3 つは [`/pi-web install`](#with-npm-12) を実行してはじめて行われます。

- お使いのコンピューター用の pi-web プログラムを `~/.pi/agent/bin` にダウンロードします。
- `~/.config/pi-web/env` にアクセストークンを作成します。すでにある場合は作成しません。
- pi-web を起動し、以後はログインのたびに起動するようにします。
- pi に `/web`、`/remote`、`/refresh`、`/pi-web` の各コマンドを追加します。すでに開いている pi では、`/reload` を実行すると使えるようになります。

### 1 つのプロジェクト用にインストールする

`-l` を付けると、pi は現在のプロジェクトの `.pi/settings.json` にパッケージを記録します。これで、そのプロジェクトを使うほかの人にもパッケージが入ります。

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## pi パッケージを使わずにインストールする

この方法では、プログラムをインストールし、ログイン時に起動するように設定するだけです。pi のコマンドと `pi-web-ctl` は含まれません。

macOS と Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows（PowerShell）:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

インストール先は `/usr/local/bin` です。Windows では `~/.pi/agent/bin` になります。

## プログラムを自分でダウンロードする

[GitHub の各リリース](https://github.com/ygncode/pi-web/releases)には、次のファイルがあります。

| コンピューター | ファイル |
|---|---|
| Apple シリコン搭載の Mac | `pi-web-darwin-arm64` |
| Intel 搭載の Mac | `pi-web-darwin-amd64` |
| Linux（Intel または AMD） | `pi-web-linux-amd64` |
| Linux（ARM） | `pi-web-linux-arm64` |
| Windows（Intel または AMD） | `pi-web-windows-amd64.exe` |
| Windows（ARM） | `pi-web-windows-arm64.exe` |

macOS と Linux では、ファイルに実行権限を付けて起動します。

```bash
chmod +x pi-web-linux-amd64
./pi-web-linux-amd64 -o
```

`-o` を付けるとブラウザが開きます。この方法で起動した pi-web は、次のログイン時には自動で起動しません。[ログイン時に起動する](#start-at-login)を参照してください。

## ソースからビルドする

[Go](https://go.dev) 1.26 以降と Node.js が必要です。

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

`go build` だけではなく、`make build` を使ってください。先に Web ページがビルドされ、プログラムに組み込まれます。インストール済みのものの代わりに自分のビルドを動かすには、[自分のビルドを実行する](https://github.com/ygncode/pi-web#run-your-own-build)を参照してください。

## アップデート

pi-web は 6 時間ごとに新しいバージョンを確認します。新しいバージョンがあると、セッションメニュー（**⋯**）の**バージョン**に表示され、アップデートして再起動するボタンが出ます。pi では `/pi-web update` で同じことができますが、こちらは事前の確認がありません。

**npm 12 の場合、** beta.48 以前からアップデートすると、古いプログラムが残ったままになります。[対処方法](#with-npm-12)

この方法は、pi を使ってインストールした pi-web で使えます。[pi パッケージを使わないスクリプト](#install-without-the-pi-package)を使った場合は、スクリプトをもう一度実行してください。プログラムを自分でダウンロードまたはビルドした場合は、同じ作業をもう一度行ってください。

アップデートすると pi-web は再起動します。その際、pi-web が開始した実行は停止し、開いている[ターミナル](browser-terminal.md)は終了します。ただし、[Linux では動き続けます](#on-linux-sessions-go-on-while-pi-web-restarts)。セッション自体は残ります。pi がバックグラウンドで起動したプログラムも終了することがあります。ボタンを押す前に、実行とターミナルがいくつあるか、また pi-web が把握しているバックグラウンドジョブがいくつあるかがウィンドウに表示されます。その間に新しい実行やターミナルが始まった場合、pi-web は再起動せず、もう一度確認を求めます。

macOS や Linux で pi-web を手動で起動した場合、アップデート後は自分で起動し直すまで停止したままになることがあります。その場合はウィンドウに警告が出ます。

**バージョン**からアップデートされるのは、常に自分が開いた pi-web です。別のマシンのセッションを見ているときも同じです。マシンが複数ある場合は、**設定 → マシン**からすべてアップデートできます。[仕組み](machines.md#update-pi-web-on-your-machines) piremotecontrol のウェブサイトに接続したコンピューターは、[そのサイトからアップデートする](remote-access.md#update-pi-web-from-the-website)こともできます。

### Linux では pi-web の再起動中もセッションが続く

beta.64 以降では、pi-web が再起動、アップデート、クラッシュしても、生成中の回答、ツール呼び出し、`!` コマンドは動き続けます。セッションのバックグラウンドジョブも同様です。復帰後は、ページに再び表示されます。そのためには、インストーラーの設定どおり、pi-web が systemd サービスとして動いている必要があります。[ターミナルも同じです](browser-terminal.md#on-linux-shells-go-on-while-pi-web-restarts)。

- beta.64 へのアップデートそのものでは、実行中のセッションは停止します。アップデートを行うのが古いバージョンだからです。beta.63 で開いたターミナルは動き続けます。
- アップデート前のウィンドウには、終了するものだけが表示されます。
- `/pi-web stop` とアンインストールでは、すべて終了します。pi-web が 10 分間戻らない場合や、コンピューターを再起動した場合も終了します。
- 古いバージョンを手動でインストールするときは、先に `/pi-web stop` と入力してください。そうしないと、1 つのセッションで 2 つの pi が動くことがあります。

macOS、Windows、および手動で起動した pi-web では、pi-web と一緒にすべて終了します。

### 自動的に更新

pi-web は夜間に自動でアップデートします。オフにしない限り、この機能は**オン**です。設定はコンピューターごとで、**設定 → マシン → 自動的に更新**か、`pi-web-ctl server auto-update off` で切り替えます。一度オフにすると、オフのままになります。

**最初のアップデートの前には、お知らせがあります。** pi-web に通知が一度だけ表示され、そこにあるボタンでオフにできます。最初のアップデートは、通知を見てから 24 時間以上たったあとに行われます。誰も pi-web を開かないコンピューターでは、自動アップデートは行われません。

アップデートするのは、次の条件がすべてそろったときだけです。

- そのコンピューターの時刻が 02:00 から 05:00 の間で、電源が入っている。
- 30 分間、何も動いていない。セッションも、ターミナルも、pi-web が把握しているバックグラウンドジョブもない状態です。まもなく実行される[スケジュール](schedules.md)もないことが必要です。
- 新しいバージョンの公開から 12 時間たっている。その間に不具合が見つかれば、私たちは公開を取り下げることができます。

次に pi-web を開くと、現在のバージョン、または何が失敗したかが一度だけ表示されます。新しいバージョンが起動しない場合は古いバージョンに戻り、pi-web はそのバージョンを自動では二度と試しません。ネットワークがないなどの理由でインストールできない場合、pi-web が試すのは最大 3 晩までです。毎回、コンピューターで何かが動き始める場合も同じです。

Windows の場合、pi-web を手動で起動した場合、pi の設定で pi-web を特定のバージョンに固定している場合、pi が npm 以外のパッケージマネージャーを使っている場合は、この機能は使えません。理由はスイッチのところに表示されます。

## ログイン時に起動する

インストーラーが次のように設定します。

| システム | 起動の仕組み |
|---|---|
| macOS | launchd、`~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | systemd ユーザーサービス、`~/.config/systemd/user/pi-web.service` |
| Windows | レジストリの Run キーへの登録。pi-web をウィンドウなしで起動します |

macOS と Linux では、クラッシュしたあとも自動で起動し直します。Windows では起動し直しません。どの OS でも、pi-web が動いていなければ、新しい pi セッションが起動します。

`/pi-web start`、`/pi-web stop`、`/pi-web restart` は、3 つの OS すべてで使えます。停止すると、次にログインするか pi を起動し直すまで、pi-web は停止したままです。Linux では systemd も使えます。

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

Linux のユーザーサービスは、ログインしたときに起動します。サーバーなどで、コンピューターの起動時から pi-web を動かしたい場合は、ログインしていなくてもサービスが動くように許可してください。

```bash
sudo loginctl enable-linger $USER
```

## ほかのマシンを使う

1 つの pi-web で、ほかのコンピューターにある pi セッションを表示し、続きを進めることができます。詳しくは専用ページの[複数のマシン](machines.md)を参照してください。

## アンインストール

ターミナルの pi で、次のように入力します。

```text
/pi-web uninstall
```

まず確認を求められます。そのあと、pi-web、pi-web が開始した実行、開いているターミナルを停止し、プログラム、ログイン時の起動設定、pi パッケージを削除します。終わったら pi を再起動してください。pi-web のコマンドも消えます。

- beta.64 以降では、pi-web のターミナルからもアンインストールできます。そのターミナルは最後の手順で終了します。Linux の beta.63 では、別のターミナルを使ってください。pi-web のターミナルから実行すると、アンインストールが途中で止まります。
- `pi remove` だけでは pi-web は動いたままです。npm がパッケージ自体のアンインストールスクリプトを実行しなくなったためです。
- Tailscale を使っていた場合は、`tailscale serve --https=31415 off` でアドレスも削除してください。
- [piremotecontrol のウェブサイト](remote-access.md#the-piremotecontrol-website)を使っていた場合、アンインストールするとこのコンピューター上のキーが削除されます。このコンピューターの別の pi-web がそのキーを使っている可能性がある場合、キーは残り、アンインストーラーが場所と削除方法を表示します。ウェブサイト側でも、**設定 → マシン**からこのコンピューターを削除してください。

### beta.48 以前の場合

これらのバージョンには `/pi-web uninstall` がありません。アンインストールスクリプトを自分で実行してから、パッケージを削除してください。

macOS と Linux:

```bash
PI_WEB_INSTALL_DIR=~/.pi/agent/bin bash ~/.pi/agent/npm/node_modules/@ygncode/pi-web/uninstall.sh
pi remove npm:@ygncode/pi-web@beta
```

Windows（PowerShell）:

```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\.pi\agent\npm\node_modules\@ygncode\pi-web\uninstall.ps1"
pi remove npm:@ygncode/pi-web@beta
```

### pi パッケージを使っていない場合

macOS や Linux で [pi パッケージを使わずにインストールした](#install-without-the-pi-package)場合は、次を実行します。

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/uninstall.sh | bash
```

### データ

どの方法でも、データは残ります。`~/.pi/agent/sessions` のセッション、データベース `~/.pi/agent/pi-web.sqlite`、`~/.config/pi-web/env` のトークンです。不要になったら手動で削除してください。
