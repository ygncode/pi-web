# pi-web をインストールする

1行のコマンドで、足りないもの（pi、pi-web、pi 内の pi-web コマンド）がインストールされます。pi をインストールする前には確認があります。また、pi 自体のインストーラーが Node.js を導入することもあります。

macOS と Linux では、ターミナルで実行します。

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows では、PowerShell で実行します。管理者としては実行しないでください。

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

終わったら `http://127.0.0.1:31415` を開きます。このコンピューターで pi を初めて使う場合は、最初に一度だけモデルの設定が必要です。新しいターミナルを開いて `pi` を実行し、`/login` と入力してプロバイダーを選んでください。

- 入れたばかりの Linux に `curl` がない場合は、先にインストールしてください。例: `sudo apt install curl`
- Windows では、Git for Windows のインストールも提案されます。pi がシェルコマンドを実行するのに必要です。
- **Windows の beta.64 では、** pi-web が動いていても、インストーラーの最後に「is installed, but it does not answer yet」と表示されることがあります。上のアドレスを開いて確認してください。次のリリースで修正されます。
- Linux、macOS（Apple silicon）、Windows Server 2025、ARM 版 Windows 11 のまっさらなテスト用コンピューターで動作を確認しています。Windows 10 と、管理者権限のない Windows では試していません。

### pi からインストールする

すでに pi がある場合は、どの OS でも同じ手順です。

```bash
pi install npm:@ygncode/pi-web@beta
```

終わったら `http://127.0.0.1:31415` を開くか、pi で `/web` と入力します。

### npm 12 の場合

`npm -v` でバージョンを確認してください。npm 12 では、`pi install` のあとにもう1つ手順があります。ターミナルで pi を起動して、次のコマンドを一度だけ入力してください。

```text
/pi-web install
```

npm 12 は、許可しない限りパッケージのインストーラーを実行しません。そのため pi に「Installed」と表示されても、pi-web のプログラムはまだ入っていません。その場合は、pi の起動時に知らせてくれます。

**アップデート:** beta.49 以降からのアップデートなら、更新ボタンや `/pi-web update` のほかに必要な操作はありません。次の場合は、古いプログラムが残ったままになります。

- beta.48 以前からアップデートした場合
- `pi update` または `pi install` を実行した場合

その場合は、pi を起動し直して `/pi-web install` と入力してください。pi-web が再起動し、pi-web が開始した実行は停止するため、先に確認があります。

`/pi-web install` が認識されない場合、パッケージは beta.48 以前です。次のコマンドでプログラムをインストールできます。

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

`-l` を付けてインストールした場合は、代わりにプロジェクトの `.pi/npm` フォルダーで実行してください。

この手順は Linux でのみテストしています。

## 必要なもの

- **[pi](https://pi.dev)** バージョン 0.80.5 以降。モデルプロバイダーにログインしている必要があります。新しいコンピューター向けの1行コマンドでインストールできます。
- **macOS、Linux、Windows** のいずれか。プロセッサーは Intel/AMD または ARM です。
- **Windows の場合**、pi が使う bash シェル。たとえば [Git for Windows](https://git-scm.com/download/win) のものを使います。
- **任意:** ほかのデバイスから pi-web を開くための [Tailscale](https://tailscale.com) と、プルリクエストを確認・作成するための GitHub CLI `gh`。

## コマンドが行うこと

npm 12 の場合、最初の3項目は [`/pi-web install`](#with-npm-12) を実行したあとに行われます。

- お使いのコンピューター向けの pi-web プログラムを `~/.pi/agent/bin` にダウンロードします。
- アクセストークンがまだなければ、`~/.config/pi-web/env` に作成します。
- pi-web を起動し、以後はログインのたびに起動するようにします。
- pi に `/web`、`/remote`、`/refresh`、`/pi-web` コマンドを追加します。すでに開いている pi では、`/reload` を実行すると使えるようになります。

### 1つのプロジェクト向けにインストールする

`-l` を付けると、pi は現在のプロジェクトの `.pi/settings.json` にパッケージを記録します。そのプロジェクトを使うほかの人にもインストールされます。

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## pi パッケージなしのインストール

2027年1月の初めまで、新しいコンピューター向けの1行コマンドはプログラムだけをインストールしていました。場所は `/usr/local/bin`（Windows では `~/.pi/agent/bin`）で、pi 内のコマンドは含まれませんでした。現在は、プログラムを `~/.pi/agent/bin` に置き、pi パッケージも追加します。プログラムだけになるのは、pi がなく、かつ pi のインストールを許可しなかった場合に限られます。

pi-web が `/usr/local/bin` にある場合、[同じ1行コマンド](#install-pi-web)はその場所でアップデートします。pi 内のコマンドは追加されません。追加するには、何も実行されていない状態になるまで待ち、プログラムを削除してから、[1行コマンド](#install-pi-web)をもう一度実行してください。

```bash
sudo rm -f /usr/local/bin/pi-web /usr/local/bin/pi-web-ctl ~/.pi/agent/bin/pi-web
```

以後、pi-web は `~/.pi/agent/bin` から起動します。セッション、設定、トークンはそのまま残ります。古いプログラムがある状態で `pi install` を実行した場合も、同じ手順を行ってください。そうしないとプログラムが2つになり、1行コマンドは古いほうしかアップデートしません。

## プログラムを自分でダウンロードする

[GitHub の各リリース](https://github.com/ygncode/pi-web/releases)には、次のファイルがあります。

| コンピューター | ファイル |
|---|---|
| Apple silicon 搭載の Mac | `pi-web-darwin-arm64` |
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

`-o` を付けるとブラウザーが開きます。この方法で起動した pi-web は、次回のログイン時に自動では起動しません。[ログイン時の起動](#start-at-login)を参照してください。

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

pi-web は6時間ごとに新しいバージョンを確認します。新しいバージョンがあると、セッションメニュー（**⋯**）の**バージョン**に表示され、更新して再起動するボタンが使えます。pi の `/pi-web update` でも同じことができますが、事前の確認はありません。

**npm 12 の場合、** beta.48 以前からのアップデートでは古いプログラムがそのまま残ります。[対処方法](#with-npm-12)

この方法が使えるのは、pi 経由でインストールした pi-web です。[pi パッケージなしのスクリプト](#install-without-the-pi-package)を使った場合は、そのスクリプトをもう一度実行してください。プログラムを自分でダウンロードまたはビルドした場合は、同じ作業をもう一度行ってください。

アップデートすると pi-web が再起動します。その際、pi-web が開始した実行は停止し、開いている[ターミナル](browser-terminal.md)は終了します。ただし、[Linux では動き続けます](#on-linux-sessions-go-on-while-pi-web-restarts)。セッション自体は保持されます。pi がバックグラウンドで起動したプログラムも終了することがあります。ボタンを押す前に、実行とターミナルがいくつあるか、pi-web が把握しているバックグラウンドジョブがいくつあるかがウィンドウに表示されます。その間に新しい実行やターミナルが始まった場合、pi-web は再起動せず、もう一度確認します。

macOS や Linux で pi-web を手動で起動した場合、アップデート後は自分で起動するまで停止したままになることがあります。その場合はウィンドウに警告が表示されます。

**バージョン**で更新されるのは、別のマシンのセッションを表示しているときでも、常に自分が開いた pi-web です。複数のマシンがある場合は、**設定 → マシン**からすべてをアップデートしてください。[仕組み](machines.md#update-pi-web-on-your-machines) piremotecontrol の Web サイトに接続したコンピューターは、[そのサイトからアップデート](remote-access.md#update-pi-web-from-the-website)することもできます。

### Linux では pi-web の再起動中もセッションが続く

beta.64 以降では、pi-web が再起動、アップデート、クラッシュしても、実行中の回答、ツール呼び出し、`!` コマンドは続きます。セッションのバックグラウンドジョブも同様です。復帰後は、ページに再び表示されます。そのためには、インストーラーが設定するとおり、pi-web が systemd サービスとして動いている必要があります。[ターミナルも同様です](browser-terminal.md#on-linux-shells-go-on-while-pi-web-restarts)。

- beta.64 へのアップデート自体では、実行中のセッションは停止します。アップデートを行うのが古いバージョンだからです。beta.63 で開いたターミナルは動き続けます。
- アップデート前のウィンドウには、終了するものだけが表示されます。
- `/pi-web stop` とアンインストールは、すべてを終了します。pi-web が10分間停止したままの場合や、コンピューターを再起動した場合も、すべて終了します。
- 古いバージョンを手動でインストールする前に、`/pi-web stop` を入力してください。そうしないと、2つの pi が1つのセッションで作業することがあります。

macOS、Windows、手動で起動した pi-web では、pi-web が終了するとすべて終了します。

### 自動的に更新

pi-web は夜間に自分でアップデートします。この機能は、オフにしない限り**オン**で、コンピューターごとに設定します。オフにするには、**設定 → マシン → 自動的に更新**を使うか、`pi-web-ctl server auto-update off` を実行します。一度オフにすると、オフのままになります。

**初回のアップデートの前にはお知らせがあります。** pi-web に一度だけ通知が表示され、そこのボタンでオフにできます。初回のアップデートは、通知を見てから24時間以上あとに行われます。誰も pi-web を開いていないコンピューターは、自動ではアップデートされません。

アップデートされるのは、次の条件をすべて満たす場合だけです。

- そのコンピューターの時刻で 02:00 から 05:00 の間で、コンピューターの電源が入っている。
- 30分間、何も動いていない（セッション、ターミナル、pi-web が把握しているバックグラウンドジョブのいずれもない）。まもなく実行予定の[スケジュール](schedules.md)もない。
- 新しいバージョンの公開から12時間が経過している。その間に不具合が見つかった場合、こちらで公開を取り下げることができます。

次に pi-web を開くと、現在のバージョン、または何が失敗したかが一度だけ表示されます。新しいバージョンが起動しない場合は古いバージョンに戻り、pi-web がそのバージョンを自分で再び試すことはありません。ネットワークがないなどの理由でインストールできない場合、pi-web が試すのは最大で3晩です。毎回コンピューターで何かが動き始める場合も同じです。

この機能は、Windows、手動で起動した pi-web、pi の設定で pi-web を特定のバージョンに固定している場合、pi が npm 以外のパッケージマネージャーを使っている場合には利用できません。その理由はスイッチの箇所に表示されます。

## ログイン時の起動

インストーラーが次のように設定します。

| OS | 起動方法 |
|---|---|
| macOS | launchd、`~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | systemd ユーザーサービス、`~/.config/systemd/user/pi-web.service` |
| Windows | レジストリの Run キーのエントリ。pi-web をウィンドウなしで起動します |

macOS と Linux では、クラッシュ後も自動で再起動します。Windows では再起動しません。3つの OS すべてで、pi-web が動いていなければ、pi の新しいセッションが pi-web を起動します。

`/pi-web start`、`/pi-web stop`、`/pi-web restart` は3つの OS すべてで使えます。停止すると、次にログインするか pi を起動し直すまで、pi-web は停止したままです。Linux では systemd も使えます。

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

Linux のユーザーサービスは、ログインしたときに起動します。サーバーなどで OS の起動時から pi-web を動かすには、ログインしていなくてもサービスが動くように許可してください。

```bash
sudo loginctl enable-linger $USER
```

## ほかのマシンを使う

1つの pi-web から、ほかのコンピューターの pi セッションを表示して続けることができます。詳しくは別のページ、[複数のマシン](machines.md)を参照してください。

## アンインストール

ターミナルの pi で次のコマンドを入力します。

```text
/pi-web uninstall
```

最初に確認があります。そのあと、pi-web、pi-web が開始した実行、開いているターミナルを停止し、プログラム、ログイン時の起動設定、pi パッケージを削除します。終わったら pi を再起動してください。pi-web のコマンドも消えます。

- beta.64 以降では、pi-web のターミナルからもアンインストールできます。そのターミナルは最後の手順で終了します。Linux の beta.63 では、別のターミナルを使ってください。pi-web のターミナルからだと、アンインストールが途中で止まります。
- `pi remove` だけでは pi-web は動き続けます。npm がパッケージ自身のアンインストールスクリプトを実行しなくなったためです。
- Tailscale を使っていた場合は、アドレスも削除してください: `tailscale serve --https=31415 off`
- [piremotecontrol の Web サイト](remote-access.md#the-piremotecontrol-website)を使っていた場合、アンインストールすると、このコンピューターにあるそのキーも削除されます。このコンピューターの別の pi-web がキーを使っている可能性がある場合はキーが残り、アンインストーラーがキーの場所と削除方法を表示します。Web サイトの**設定 → マシン**でも、コンピューターを削除してください。

### beta.48 以前の場合

これらのバージョンには `/pi-web uninstall` がありません。自分でアンインストールスクリプトを実行してから、パッケージを削除してください。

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

### pi パッケージなしの場合

macOS や Linux で [pi パッケージなしでインストールした](#install-without-the-pi-package)場合は、次のコマンドを実行してください。

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/uninstall.sh | bash
```

### データ

どの方法でも、データは残ります。`~/.pi/agent/sessions` のセッション、データベース `~/.pi/agent/pi-web.sqlite`、`~/.config/pi-web/env` のトークンです。不要になった場合は、手動で削除してください。
