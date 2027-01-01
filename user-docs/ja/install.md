# pi-web をインストールする

いちばん手早いのは、pi からインストールする方法です。

```bash
pi install npm:@ygncode/pi-web@beta
```

そのあと `http://127.0.0.1:31415` を開くか、pi で `/web` と入力します。

### npm 12 の場合

バージョンは `npm -v` で確認できます。npm 12 では、もう 1 つ手順が必要です。ターミナルで pi を起動し、次を一度だけ入力してください。

```text
/pi-web install
```

npm 12 は、ユーザーが許可するまでパッケージのインストーラーを実行しません。そのため、pi に「Installed」と表示されても、pi-web のプログラムはまだ入っていません。その場合は、pi の起動時に通知が出ます。

**アップデート:** beta.49 以降からのアップデートでは、アップデートボタンでも `/pi-web update` でも追加の手順は不要です。次の場合は、古いプログラムが残ったままになります。

- beta.48 以前からアップデートしたとき
- `pi update` または `pi install` を実行したとき

その場合は、pi を起動し直して、もう一度 `/pi-web install` と入力してください。pi-web が再起動し、pi-web が開始した実行も停止するため、先に確認が表示されます。

`/pi-web install` が不明なコマンドと表示される場合、パッケージは beta.48 以前です。次のコマンドでプログラムをインストールできます。

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

`-l` を付けてインストールした場合は、代わりにプロジェクトの `.pi/npm` フォルダーを使ってください。

この手順は Linux でのみテストしています。

## 必要なもの

- **[pi](https://pi.dev)** バージョン 0.80.5 以降。モデルプロバイダーにログイン済みであること。
- **macOS、Linux、Windows のいずれか**。プロセッサーは Intel/AMD または ARM。
- **Windows の場合**は、pi が使う bash シェル。たとえば [Git for Windows](https://git-scm.com/download/win) に含まれるもの。
- **任意:** ほかのデバイスで pi-web を開くための [Tailscale](https://tailscale.com) と、プルリクエストを表示・作成するための GitHub CLI `gh`。

## コマンドが行うこと

npm 12 では、最初の 3 つは [`/pi-web install`](#with-npm-12) を実行したあとに初めて行われます。

- お使いのコンピューター用の pi-web プログラムを `~/.pi/agent/bin` にダウンロードします。
- `~/.config/pi-web/env` にアクセストークンを作成します。すでにある場合は作成しません。
- pi-web を起動し、以後ログインのたびに起動します。
- pi にコマンド `/web`、`/remote`、`/refresh`、`/pi-web` を追加します。すでに開いている pi では、`/reload` を実行すると使えるようになります。

### 1 つのプロジェクトにインストールする

`-l` を付けると、pi は現在のプロジェクトの `.pi/settings.json` にパッケージを記録します。これで、そのプロジェクトを使うほかの人にもパッケージが入ります。

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## pi パッケージなしでインストールする

この方法では、プログラムのインストールと、ログイン時に起動する設定だけを行います。pi のコマンドと `pi-web-ctl` は含まれません。

macOS と Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows(PowerShell):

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
| Linux、Intel または AMD | `pi-web-linux-amd64` |
| Linux、ARM | `pi-web-linux-arm64` |
| Windows、Intel または AMD | `pi-web-windows-amd64.exe` |
| Windows、ARM | `pi-web-windows-arm64.exe` |

macOS と Linux では、ファイルに実行権限を付けて起動します。

```bash
chmod +x pi-web-linux-amd64
./pi-web-linux-amd64 -o
```

`-o` を付けるとブラウザーが開きます。この方法で起動した pi-web は、次のログイン時に自動では起動しません。[ログイン時に起動する](#start-at-login)をご覧ください。

## ソースからビルドする

[Go](https://go.dev) 1.26 以降と Node.js が必要です。

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

`go build` だけでなく、必ず `make build` を使ってください。先に Web ページがビルドされ、プログラムに組み込まれます。インストール済みのものの代わりに自分のビルドを動かすには、[自分のビルドを動かす](https://github.com/ygncode/pi-web#run-your-own-build)をご覧ください。

## アップデート

pi-web は 6 時間ごとに新しいバージョンを確認します。新しいバージョンがあると、セッションメニュー(**⋯**)の**バージョン**に表示され、アップデートして再起動するボタンが出ます。pi で `/pi-web update` を実行しても同じことができますが、こちらは事前の確認がありません。

**npm 12 の場合、**beta.48 以前からアップデートすると、古いプログラムが残ったままになります。[対処方法](#with-npm-12)

この方法は、pi からインストールした pi-web で使えます。[pi パッケージなしのスクリプト](#install-without-the-pi-package)を使った場合は、スクリプトをもう一度実行してください。プログラムを自分でダウンロードまたはビルドした場合は、その作業をもう一度行ってください。

アップデートすると pi-web が再起動します。このとき、pi-web が開始した実行は停止し、開いている[ターミナル](browser-terminal.md)は終了します。セッション自体は残ります。pi がバックグラウンドで起動したプログラムも終了することがあります。ボタンを押す前に、実行とターミナルの数、および pi-web が把握しているバックグラウンドジョブの数がウィンドウに表示されます。その間に新しい実行やターミナルが始まった場合、pi-web は再起動せず、もう一度確認します。

macOS または Linux で pi-web を手動で起動した場合、アップデート後は、もう一度起動するまで停止したままになることがあります。その場合はウィンドウに警告が表示されます。

**バージョン**でアップデートされるのは、常に、いま開いている pi-web です。別のマシンのセッションを見ているときも同じです。マシンが複数ある場合は、**設定 → マシン**からすべてをアップデートしてください。[詳しい仕組み](machines.md#update-pi-web-on-your-machines) piremotecontrol のウェブサイトに接続したコンピューターは、[ウェブサイトからアップデート](remote-access.md#update-pi-web-from-the-website)することもできます。

### 自動的に更新

pi-web は、夜間に自動でアップデートすることもできます。この機能は、オンにするまでは**オフ**です。設定はコンピューターごとに、**設定 → マシン → 自動的に更新**、または `pi-web-ctl server auto-update on` で行います。

アップデートは、次の条件をすべて満たすときにだけ行われます。

- そのコンピューターの時刻が 02:00 から 05:00 の間で、電源が入っている。
- 30 分間、何も動いていない。セッションも、ターミナルも、pi-web が把握しているバックグラウンドジョブも対象です。まもなく始まる[スケジュール](schedules.md)もないことが条件です。
- 新しいバージョンの公開から 12 時間たっている。その間に不具合が見つかれば、公開を取り下げることができます。

次に pi-web を開くと、現在のバージョン、または何が問題だったかが一度だけ表示されます。新しいバージョンが起動しない場合は古いバージョンに戻り、pi-web が自動でそのバージョンをもう一度試すことはありません。ネットワークがないなどの理由でインストールできない場合、pi-web が試すのは最大で 3 晩までです。毎回コンピューターで何かが動き始めてしまう場合も同じです。

次の場合、この機能は使えません。Windows の場合、pi-web を手動で起動した場合、pi の設定で pi-web のバージョンが固定されている場合、pi が npm 以外のパッケージマネージャーを使っている場合です。そのときは、ページに理由が表示されます。

## ログイン時に起動する

インストーラーが次のように設定します。

| システム | 起動方法 |
|---|---|
| macOS | launchd、`~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | systemd ユーザーサービス、`~/.config/systemd/user/pi-web.service` |
| Windows | レジストリの Run キーのエントリ。ウィンドウを出さずに pi-web を起動します |

macOS と Linux では、クラッシュしたあとも自動で起動し直します。Windows では起動し直しません。どのシステムでも、pi-web が動いていなければ、pi の新しいセッションを始めたときに起動します。

`/pi-web start`、`/pi-web stop`、`/pi-web restart` は 3 つのシステムすべてで使えます。停止すると、次にログインするか、pi をもう一度起動するまで、pi-web は停止したままです。Linux では systemd も使えます。

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

Linux のユーザーサービスは、ログインしたときに起動します。サーバーなどで、コンピューターの起動時から pi-web を動かしておくには、ログインしていなくても自分のサービスが動くように許可します。

```bash
sudo loginctl enable-linger $USER
```

## ほかのマシンを使う

1 つの pi-web で、ほかのコンピューターにある pi のセッションを表示し、続けることができます。詳しくは専用のページ、[複数のマシン](machines.md)をご覧ください。

## アンインストール

ターミナルで pi を開き、次を入力します。

```text
/pi-web uninstall
```

先に確認が表示されます。そのあと、pi-web と pi-web が開始した実行を停止し、プログラム、ログイン時に起動する設定、pi パッケージを削除します。pi-web のコマンドも消えるように、終わったら pi を再起動してください。

- `pi remove` だけでは、pi-web は動き続けます。npm がパッケージ自身のアンインストールスクリプトを実行しなくなったためです。
- Tailscale を使っていた場合は、アドレスも削除してください: `tailscale serve --https=31415 off`
- [piremotecontrol のウェブサイト](remote-access.md#the-piremotecontrol-website)を使っていた場合は、アンインストールすると、このコンピューターにあるそのキーも削除されます。このコンピューターの別の pi-web がそのキーを使っている可能性がある場合、キーは残り、保存場所と削除方法がアンインストーラーに表示されます。ウェブサイトの**設定 → マシン**でも、このコンピューターを削除してください。

### beta.48 以前の場合

これらのバージョンには `/pi-web uninstall` がありません。付属のアンインストールスクリプトを自分で実行し、そのあとパッケージを削除してください。

macOS と Linux:

```bash
PI_WEB_INSTALL_DIR=~/.pi/agent/bin bash ~/.pi/agent/npm/node_modules/@ygncode/pi-web/uninstall.sh
pi remove npm:@ygncode/pi-web@beta
```

Windows(PowerShell):

```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\.pi\agent\npm\node_modules\@ygncode\pi-web\uninstall.ps1"
pi remove npm:@ygncode/pi-web@beta
```

### pi パッケージなしの場合

macOS または Linux で [pi パッケージなしでインストールした](#install-without-the-pi-package)場合は、次を実行します。

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/uninstall.sh | bash
```

### データについて

どの方法でも、データは残ります。`~/.pi/agent/sessions` のセッション、データベース `~/.pi/agent/pi-web.sqlite`、`~/.config/pi-web/env` のトークンです。不要になったら、手動で削除してください。
