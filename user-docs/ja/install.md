# pi-web のインストール

いちばん簡単な方法は pi を使うことです。

```bash
pi install npm:@ygncode/pi-web@beta
```

そのあと `http://127.0.0.1:31415` を開くか、pi で `/web` と入力します。

### npm 12 の場合

`npm -v` でバージョンを確認してください。npm 12 では、もう 1 つ手順が必要です。ターミナルで pi を起動し、次のコマンドを 1 回だけ入力します。

```text
/pi-web install
```

npm 12 は、ユーザーが許可するまでパッケージのインストーラーを実行しません。そのため、pi には「Installed」と表示されても、pi-web のプログラムはまだ入っていません。pi は起動時にそのことを知らせます。

**アップデート:** beta.49 以降では、更新ボタンと `/pi-web update` だけで更新でき、追加の操作は不要です。次の場合は、古いプログラムが残ったままになります。

- beta.48 以前からのアップデート
- `pi update` または `pi install`

その場合は、pi をもう一度起動して `/pi-web install` と入力してください。pi-web を再起動し、pi-web が開始した実行を停止するため、先に確認が表示されます。

`/pi-web install` が不明なコマンドと表示される場合は、パッケージが beta.48 以前です。次のコマンドでプログラムをインストールできます。

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

`-l` を付けてインストールした場合は、代わりにプロジェクトの `.pi/npm` フォルダーで実行してください。

動作を確認しているのは Linux のみです。

## 必要なもの

- **[pi](https://pi.dev)**: バージョン 0.80.5 以降で、モデルプロバイダーにログインしていること。
- **macOS、Linux、または Windows**: Intel/AMD または ARM プロセッサー。
- **Windows の場合**: pi 用の bash シェル。たとえば [Git for Windows](https://git-scm.com/download/win) のものを使えます。
- **任意:** 他のデバイスで pi-web を開くための [Tailscale](https://tailscale.com)、プルリクエストを表示・開くための GitHub CLI の `gh`。

## コマンドで行われること

npm 12 では、最初の 3 つは [`/pi-web install`](#with-npm-12) を実行したあとにのみ行われます。

- お使いのコンピューター向けの pi-web プログラムを `~/.pi/agent/bin` にダウンロードします。
- アクセス用のトークンを `~/.config/pi-web/env` に作成します。すでにある場合は作成しません。
- pi-web を起動し、ログインのたびに再び起動します。
- pi に `/web`、`/remote`、`/refresh`、`/pi-web` のコマンドを追加します。すでに開いている pi では、`/reload` を実行するとこれらを使えます。

### 1 つのプロジェクトにインストールする

`-l` を付けると、pi は現在のプロジェクトの `.pi/settings.json` にパッケージを記録します。これにより、そのプロジェクトを使う他の人にも同じパッケージが入ります。

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## pi パッケージを使わずにインストールする

この方法では、プログラムのインストールとログイン時の起動だけを行います。pi のコマンドと `pi-web-ctl` は含まれません。

macOS と Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows(PowerShell):

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

インストール先は `/usr/local/bin` です。Windows では `~/.pi/agent/bin` です。

> pi-web は、pi が書き出したセッションを読み込みます。このコンピューターで pi を一度も使ったことがない場合は、pi を一度起動してメッセージを送ってください。それまでは、pi-web は `sessions directory not found` と表示して停止します。

## プログラムを自分でダウンロードする

GitHub の各[リリース](https://github.com/ygncode/pi-web/releases)には、次のファイルがあります。

| コンピューター | ファイル |
|---|---|
| Apple シリコンの Mac | `pi-web-darwin-arm64` |
| Intel の Mac | `pi-web-darwin-amd64` |
| Linux(Intel または AMD) | `pi-web-linux-amd64` |
| Linux(ARM) | `pi-web-linux-arm64` |
| Windows(Intel または AMD) | `pi-web-windows-amd64.exe` |
| Windows(ARM) | `pi-web-windows-arm64.exe` |

macOS と Linux では、ファイルに実行権限を付けてから起動します。

```bash
chmod +x pi-web-linux-amd64
./pi-web-linux-amd64 -o
```

`-o` はブラウザーを開くオプションです。この方法で起動した pi-web は、ログイン時には自動で起動しません。[ログイン時に起動する](#start-at-login)を参照してください。

## ソースからビルドする

[Go](https://go.dev) 1.25 以降と Node.js が必要です。

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

`go build` だけでなく、必ず `make build` を使ってください。先に Web ページがビルドされ、プログラムに組み込まれるためです。インストール済みのものの代わりに自分でビルドしたものを実行するには、[自分のビルドを実行する](https://github.com/ygncode/pi-web#run-your-own-build)を参照してください。

## アップデート

pi-web は 6 時間ごとに新しいバージョンを確認します。新しいバージョンがあると、セッションメニュー(**⋯**)の**バージョン**に表示され、更新して再起動するボタンも出ます。スマートフォンでは **設定 → マシン** を使います。pi では `/pi-web update` で同じことができます。

**npm 12 の場合:** beta.48 以前からアップデートすると、古いプログラムが残ったままになります。[対処方法](#with-npm-12)

この方法は、pi 経由でインストールした pi-web に使えます。[pi パッケージを使わないスクリプト](#install-without-the-pi-package)でインストールした場合は、そのスクリプトをもう一度実行してください。プログラムを自分でダウンロードまたはビルドした場合は、その作業をやり直してください。

アップデートすると pi-web が再起動します。pi-web が開始した実行は停止しますが、セッション自体は残ります。

複数のマシンがある場合は、**設定 → マシン** からすべてをアップデートできます。[詳しくはこちら](machines.md#update-pi-web-on-your-machines)

## ログイン時に起動する

インストーラーが次のように設定します。

| システム | 起動方法 |
|---|---|
| macOS | launchd、`~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | systemd ユーザーサービス、`~/.config/systemd/user/pi-web.service` |
| Windows | レジストリの Run キーのエントリ。ウィンドウを表示せずに pi-web を起動します |

macOS と Linux では、クラッシュしたあとも自動で再び起動します。Windows では再起動しません。3 つのどれでも、pi-web が起動していなければ、新しい pi セッションの開始時に pi-web が起動します。

`/pi-web start`、`/pi-web stop`、`/pi-web restart` は 3 つのどれでも使えます。停止したあとは、次にログインするか、pi を再び起動するまで、pi-web は停止したままです。Linux では systemd も使えます。

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

Linux のユーザーサービスは、ログイン時に起動します。サーバーなどで、起動時から pi-web を動かしたい場合は、ログインしなくてもサービスが動くように許可してください。

```bash
sudo loginctl enable-linger $USER
```

## 他のマシンを使う

1 つの pi-web で、他のコンピューターにある pi のセッションを表示し、続きを行えます。これについては専用のページがあります。[複数のマシン](machines.md)を参照してください。

## アンインストール

ターミナルで pi を開き、次のコマンドを入力します。

```text
/pi-web uninstall
```

先に確認が表示されます。そのあと、pi-web と pi-web が開始した実行を停止し、プログラム、ログイン時の起動設定、pi パッケージを削除します。pi-web のコマンドも使えなくなるように、そのあと pi を再起動してください。

- `pi remove` だけでは pi-web は動いたままです。npm は、パッケージ自身のアンインストールスクリプトをもう実行しないためです。
- Tailscale を使っていた場合は、アドレスの公開設定も削除してください。`tailscale serve --https=31415 off`

### beta.48 以前の場合

これらのバージョンには `/pi-web uninstall` がありません。付属のアンインストールスクリプトを自分で実行してから、パッケージを削除してください。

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

### pi パッケージを使わなかった場合

macOS または Linux で[pi パッケージを使わずにインストールした](#install-without-the-pi-package)場合は、次のコマンドを実行してください。

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/uninstall.sh | bash
```

### データについて

どの場合でも、データは残ります。`~/.pi/agent/sessions` のセッション、データベースの `~/.pi/agent/pi-web.sqlite`、`~/.config/pi-web/env` のトークンです。不要な場合は、手作業で削除してください。
