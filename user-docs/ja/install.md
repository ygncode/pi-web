# pi-web をインストールする

1行のコマンドで、足りないもの（pi、pi-web、pi 用の pi-web コマンド）がインストールされます。pi をインストールする前には確認があります。また、pi 自体のインストーラーが Node.js も入れることがあります。

macOS と Linux では、ターミナルで実行します。

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows では、管理者ではない PowerShell で実行します。

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

続いて `http://127.0.0.1:31415` を開きます。このコンピューターで pi を初めて使う場合は、最初に一度だけモデルの設定が必要です。新しいターミナルを開いて `pi` を実行し、`/login` と入力してプロバイダーを選んでください。

- 入れたばかりの Linux に `curl` がない場合は、先にインストールしてください（例: `sudo apt install curl`）。
- Windows では、Git for Windows のインストールも提案されます。pi がシェルコマンドを実行するのに必要です。
- Linux、macOS（Apple silicon）、Windows Server 2025、ARM 版 Windows 11 のまっさらなテスト用コンピューターで試しています。Windows 10 と、管理者権限のない Windows では試していません。

### pi からインストールする

すでに pi がある場合は、どの OS でも同じです。

```bash
pi install npm:@ygncode/pi-web@beta
```

続いて `http://127.0.0.1:31415` を開くか、pi で `/web` と入力します。

### npm 12 の場合

`npm -v` でバージョンを確認してください。npm 12 では、`pi install` のあとにもう1手順必要です。ターミナルで pi を起動し、次を一度だけ入力します。

```text
/pi-web install
```

npm 12 は、ユーザーが承認するまでパッケージのインストーラーを実行しません。そのため、pi に「Installed」と表示されても、pi-web のプログラムはまだ入っていません。その場合は、pi の起動時に知らせてくれます。

**アップデート:** beta.49 以降からであれば、更新ボタンや `/pi-web update` に追加の手順は要りません。次の場合は、古いプログラムが残ったままになります。

- beta.48 以前から更新した場合
- `pi update` または `pi install` を使った場合

その場合は、pi を起動し直して `/pi-web install` と入力してください。pi-web が再起動し、pi-web が開始した実行は停止するため、先に確認があります。

`/pi-web install` が認識されない場合、パッケージは beta.48 以前です。次のコマンドでプログラムをインストールします。

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

`-l` を付けてインストールした場合は、代わりにプロジェクトの `.pi/npm` フォルダーを使ってください。

この手順は Linux でのみテストしています。

## 必要なもの

- **[pi](https://pi.dev)** バージョン 0.80.5 以降。モデルプロバイダーにログインしている必要があります。新しいコンピューター向けの1行コマンドでインストールできます。
- **macOS、Linux、Windows のいずれか**。プロセッサーは Intel/AMD または ARM です。
- **Windows の場合**は、pi が使う bash シェル（例: [Git for Windows](https://git-scm.com/download/win) のもの）。
- **任意:** ほかのデバイスから pi-web を開くための [Tailscale](https://tailscale.com) と、プルリクエストを確認・作成するための GitHub CLI `gh`。

## コマンドが行うこと

npm 12 の場合、最初の3項目は [`/pi-web install`](#with-npm-12) を実行してから行われます。

- お使いのコンピューター用の pi-web プログラムを `~/.pi/agent/bin` にダウンロードします。
- アクセス用のトークンがまだなければ、`~/.config/pi-web/env` に作成します。
- pi-web を起動し、以後はログインのたびに起動します。
- pi に `/web`、`/remote`、`/refresh`、`/pi-web` の各コマンドを追加します。すでに開いている pi では、`/reload` を実行すると使えるようになります。

### 1つのプロジェクトにインストールする

`-l` を付けると、pi は現在のプロジェクトの `.pi/settings.json` にパッケージを記録します。これで、そのプロジェクトを使うほかの人にもパッケージが入ります。

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## pi パッケージなしでインストールした場合

2027年1月初めまで、新しいコンピューター向けの1行コマンドはプログラムだけをインストールしていました。場所は `/usr/local/bin`、Windows では `~/.pi/agent/bin` です。pi 用のコマンドは含まれていませんでした。現在は、プログラムを `~/.pi/agent/bin` に入れ、pi パッケージも追加します。プログラムだけになるのは、pi がなく、かつ pi のインストールを許可しなかった場合に限られます。

pi-web が `/usr/local/bin` にある場合、[同じ1行コマンド](#install-pi-web)を実行すると、その場所で更新されますが、pi 用のコマンドは追加されません。コマンドを追加するには、何も実行されていない状態になるまで待ってからプログラムを削除し、[1行コマンド](#install-pi-web)をもう一度実行してください。

```bash
sudo rm -f /usr/local/bin/pi-web /usr/local/bin/pi-web-ctl ~/.pi/agent/bin/pi-web
```

以後、pi-web は `~/.pi/agent/bin` から起動します。セッション、設定、トークンはそのまま残ります。古いプログラムがあるまま `pi install` を実行した場合も、同じようにしてください。そうしないとプログラムが2つになり、1行コマンドでは古いほうしか更新されません。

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

`-o` を付けるとブラウザーが開きます。この方法で起動した pi-web は、次のログイン時には自動で起動しません。[ログイン時の起動](#start-at-login)を参照してください。

## ソースからビルドする

[Go](https://go.dev) 1.26 以降と Node.js が必要です。

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

`go build` だけでなく、`make build` を使ってください。先に Web ページがビルドされ、プログラムに組み込まれます。インストール済みのものの代わりに自分のビルドを動かすには、[自分のビルドを実行する](https://github.com/ygncode/pi-web#run-your-own-build)を参照してください。

## 更新

pi-web は6時間ごとに新しいバージョンを確認します。新しいバージョンがあると、セッションメニュー（**⋯**）の **バージョン** に表示され、更新して再起動するボタンが現れます。pi では `/pi-web update` で同じことができますが、事前の確認はありません。

**npm 12 の場合、** beta.48 以前から更新すると、古いプログラムが残ったままになります。[対処方法](#with-npm-12)

この方法が使えるのは、pi を通じてインストールした pi-web です。[pi パッケージなしのスクリプト](#install-without-the-pi-package)を使った場合は、スクリプトをもう一度実行してください。プログラムを自分でダウンロードまたはビルドした場合は、同じ作業をもう一度行ってください。

更新すると pi-web が再起動します。そのため、pi-web が開始した実行は停止し、開いている[ターミナル](browser-terminal.md)は終了します。ただし、[Linux](#on-linux-sessions-go-on-while-pi-web-restarts) と [Mac](#on-a-mac-they-go-on-too) では、動き続けることがあります。セッション自体は保持されます。pi がバックグラウンドで起動したプログラムも終了することがあります。ボタンを押す前に、実行とターミナルの数、そして pi-web が把握しているバックグラウンドジョブの数がウィンドウに表示されます。その間に新しい実行やターミナルが始まった場合、pi-web は再起動せず、もう一度確認します。

macOS や Linux で pi-web を手動で起動した場合、更新後は自分で起動し直すまで停止したままになることがあります。その場合はウィンドウに警告が出ます。

**バージョン** から更新されるのは、常に自分が開いている pi-web です。別のマシンのセッションを表示しているときも同じです。複数のマシンがある場合は、**設定 → マシン** からすべて更新できます。[仕組み](machines.md#update-pi-web-on-your-machines) piremotecontrol のウェブサイトに接続したコンピューターは、[そのサイトから更新する](remote-access.md#update-pi-web-from-the-website)こともできます。

### Linux では、pi-web の再起動中もセッションが続く

beta.64 以降では、pi-web が再起動、更新、クラッシュしても、生成中の回答、ツール呼び出し、`!` コマンドは動き続けます。セッションのバックグラウンドジョブも同様です。pi-web が戻ると、ページに再び表示されます。これには、インストーラーの設定どおり、pi-web が systemd サービスとして動いている必要があります。[ターミナルも同じです](browser-terminal.md#on-linux-shells-go-on-while-pi-web-restarts)。

- beta.64 への更新そのものでは、実行中のセッションはまだ停止します。更新を行うのが古いバージョンだからです。beta.63 で開いたターミナルは動き続けます。
- 更新前のウィンドウに表示されるのは、終了するものだけです。
- `/pi-web stop` とアンインストールでは、すべて終了します。pi-web が10分間戻らない場合と、コンピューターを再起動した場合も終了します。
- 手動で古いバージョンをインストールする前に、`/pi-web stop` と入力してください。そうしないと、2つの pi が1つのセッションを同時に扱うことがあります。

Windows と、手動で起動した pi-web では、pi-web と一緒にすべて終了します。

### Mac でも続く

beta.65 以降では、Mac でも、pi-web が再起動、更新、クラッシュする間、実行中のセッションと開いているターミナルが動き続けます。上記の10分間、`/pi-web stop`、アンインストール、古いバージョンに関する点は、Mac でも同じです。

- **beta.65 への更新そのものでは、一度だけ終了します。** 対象は事前にウィンドウに表示されます。
- **一部のフォルダーは対象外です:** デスクトップ、書類、ダウンロード、iCloud Drive、その他のクラウドのフォルダー、別のディスクにあるものは、これまでどおり pi-web と一緒に終了します。macOS はこれらのフォルダーを保護しており、pi-web に与えた権限が、pi-web なしで動き続けるものには適用されない可能性があるためです。何が終了するかは、更新前のウィンドウに表示されます。
- ほかのフォルダーのセッションが、再起動後にこうしたフォルダー内のものを開くと、macOS が拒否するか、許可を求めることがあります。
- その間に Mac がスリープする場合や、実際に macOS がその権限を求めてくる場合は、試していません。

### 自動的に更新

pi-web は夜間に自分で更新します。オフにしない限り、この機能は **オン** です。設定はコンピューターごとで、**設定 → マシン → 自動的に更新**、または `pi-web-ctl server auto-update off` で切り替えます。一度オフにすると、オフのままになります。

**最初の更新の前にはお知らせがあります。** pi-web に通知が一度表示され、そこのボタンからオフにできます。最初の更新は、通知を見てから24時間以上たった後です。誰も pi-web を開かないコンピューターは、自動更新されません。

更新されるのは、次の条件がすべて満たされたときだけです。

- そのコンピューターの時刻が 02:00 から 05:00 の間で、電源が入っている。
- 30分間、何も動いていない。セッション、ターミナル、pi-web が把握しているバックグラウンドジョブのいずれもない状態です。まもなく実行される[スケジュール](schedules.md)もないことが条件です。
- 新しいバージョンの公開から12時間たっている。この間に不具合が見つかった場合、私たちはそのバージョンを取り下げることができます。

次に pi-web を開くと、現在のバージョン、または何が問題だったかが一度だけ表示されます。新しいバージョンが起動しない場合は古いバージョンに戻り、pi-web はそのバージョンを自動では再試行しません。ネットワークがないなどの理由でインストールできない場合、pi-web が試すのは最大3晩です。そのたびにコンピューターで何かが動き始める場合も同じです。

Windows の場合、pi-web を手動で起動した場合、pi の設定で pi-web のバージョンを固定している場合、pi が npm 以外のパッケージマネージャーを使っている場合は、この機能は使えません。その理由はスイッチのところに表示されます。

## ログイン時の起動

インストーラーが次のように設定します。

| OS | 起動方法 |
|---|---|
| macOS | launchd、`~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | systemd ユーザーサービス、`~/.config/systemd/user/pi-web.service` |
| Windows | レジストリの Run キーの項目。pi-web をウィンドウなしで起動します |

macOS と Linux では、クラッシュ後も自動で起動し直します。Windows では起動し直しません。3つの OS すべてで、pi-web が動いていなければ、新しい pi セッションが起動します。

`/pi-web start`、`/pi-web stop`、`/pi-web restart` は3つの OS すべてで使えます。停止すると、次にログインするか、pi を起動し直すまで、pi-web は停止したままです。Linux では systemd も使えます。

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

Linux のユーザーサービスは、ログインしたときに起動します。サーバーなどで、コンピューターの起動時から pi-web を動かすには、ログインしていなくてもサービスを実行できるようにします。

```bash
sudo loginctl enable-linger $USER
```

## ほかのマシンを使う

1つの pi-web で、ほかのコンピューターにある pi のセッションを表示して続けることができます。詳しくは専用のページ [複数のマシン](machines.md) を参照してください。

## アンインストール

ターミナルの pi で、次を入力します。

```text
/pi-web uninstall
```

最初に確認があります。その後、pi-web、pi-web が開始した実行、開いているターミナルを停止し、プログラム、ログイン時の起動設定、pi パッケージを削除します。終わったら pi を再起動してください。pi-web のコマンドも消えます。

- beta.64 以降では、pi-web のターミナルからも実行できます。そのターミナルは最後の手順で終了します。Linux の beta.63 では、別のターミナルを使ってください。pi-web のターミナルから実行すると、アンインストールが途中で止まります。
- `pi remove` だけでは pi-web は動いたままになります。npm がパッケージ独自のアンインストールスクリプトを実行しなくなったためです。
- Tailscale を使っていた場合は、`tailscale serve --https=31415 off` でアドレスも削除してください。
- [piremotecontrol のウェブサイト](remote-access.md#the-piremotecontrol-website)を使っていた場合、アンインストールするとこのコンピューターにあるそのキーが削除されます。このコンピューターの別の pi-web がキーを使っている可能性がある場合はキーが残り、アンインストーラーがその場所と削除方法を表示します。ウェブサイトの **設定 → マシン** でも、このコンピューターを削除してください。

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

### pi パッケージがない場合

macOS または Linux で [pi パッケージなしでインストールした](#install-without-the-pi-package)場合は、次を実行してください。

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/uninstall.sh | bash
```

### データ

どの方法でも、データは残ります。`~/.pi/agent/sessions` のセッション、データベース `~/.pi/agent/pi-web.sqlite`、`~/.config/pi-web/env` のトークンです。不要になった場合は、手動で削除してください。
