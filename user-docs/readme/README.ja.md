<h1 align="center">pi-web</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dw/@ygncode/pi-web?label=downloads/wk&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · **日本語** · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

pi-web は、オープンソースのコーディングエージェント [pi](https://pi.dev) の Web インターフェースです。pi と同じコンピュータ上で動作します。pi のセッションを、ブラウザ、スマートフォン、別のコンピュータから読み、続きを進め、新しく開始できます。

<a href="https://ygncode.github.io/pi-web/">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../assets/media/run-readme-light.webp" />
    <img src="../assets/media/run-readme-dark.webp" width="100%" alt="pi-web でメッセージを送ると、回答のステップが右側のパネルに 1 つずつ表示される" />
  </picture>
</a>

**[Web サイト](https://ygncode.github.io/pi-web/)** · **[ドキュメント](https://ygncode.github.io/pi-web/guide)** · **[Telegram グループ](https://t.me/+NJvFOTTa0wNjNTc9)**

> [!WARNING]
> pi-web は **beta** 版です。仕様は変わることがあり、ときには壊れることもあります。

## インストール

macOS と Linux では、ターミナルで次を実行します。

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows では、PowerShell で次を実行します。

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

[pi](https://pi.dev) がない場合は、インストールするかどうかを確認されます。pi-web は起動し、以後はログインのたびに自動で起動します。

pi がすでにある場合は、`pi install npm:@ygncode/pi-web@beta` でも同じことができます。**npm 12 の場合は、** その後 pi を起動して `/pi-web install` を一度入力してください。バージョンは `npm -v` で確認できます。[理由](../en/install.md#with-npm-12)

`http://127.0.0.1:31415` を開くか、pi で `/web` と入力します。macOS、Linux、Windows で動作します。[その他のインストール方法](../en/install.md)

**スマートフォンで使う場合:** 両方のデバイスを [Tailscale](https://tailscale.com) に接続し、pi で `/remote` と入力してコードを読み取ります。[手順の詳細](../en/phone.md)

> [!CAUTION]
> あなたの pi-web を開ける人は誰でも、あなたのコンピュータ上でコマンドを実行できます。デフォルトでは、そのコンピュータ自体からしか開けません。この設定を変更する前に、[セキュリティについての説明](../en/security.md)をお読みください。

## できること

- **[まず回答を表示。](../en/follow-work.md)** エージェントの作業は、1 回の実行が 1 行にまとまります。開くと、すべてのコマンド、編集、思考を確認できます。
- **[スマートフォンで使える。](../en/phone.md)** ホーム画面に追加すれば、どのマシンでも pi の作業が終わったときに通知を受け取れます。
- **[途中で方向を変えられる。](../en/chat.md)** pi の作業中に、次のメッセージをキューに入れたり、指示を追加して軌道修正したりできます。画像やファイルを追加したり、`!` でコマンドを実行したりすることもできます。
- **[コードをレビュー。](../en/review-changes.md)** 差分をファイルごとに読み、モデルに解説させることができます。行にコメントを付けてレビューを pi に送り、その後コミットしてプルリクエストを作成できます。プロジェクトの他のファイルは[チャットの横](../en/follow-work.md#look-through-the-files-of-a-project)で読めます。
- **[ターミナルを搭載。](../en/browser-terminal.md)** セッションのフォルダでシェルを開けます。スマートフォンからも使えます。
- **[アプリを表示。](../en/preview.md)** コンピュータ上の開発サーバーを、どのデバイスからでも開けます。
- **[コンピュータ同士を接続。](../en/machines.md)** すべてのマシンのセッションが 1 つのサイドバーに並びます。
- **[1 つのセッションに他のセッションを管理させる。](../en/manage-sessions.md)** 複数の仕事を任せると、それぞれにセッションを開始し、作業を確認して報告してくれます。
- **[スケジュール実行。](../en/schedules.md)** 毎朝、または cron 式に従ってプロンプトを送れます。
- **[ターミナルとセッションを共有。](../en/terminal.md)** 片方で始めて、もう片方で続けられます。
- **[pi からの指示で操作。](../en/pi-web-ctl.md)** 「~/blog でセッションを開始して」「ダークモードに切り替えて」と頼むだけです。
- **[好みの見た目に。](../en/customize.md)** 独自のテーマ、フォント、14 の言語に対応しています。

## スクリーンショット

| すべてのマシンを 1 つのサイドバーに | pi が作成したファイル |
|---|---|
| ![1 つのサイドバーに表示された 2 台のマシンのプロジェクト](../assets/media/machines-dark.webp) | ![pi が作成した HTML ページのプレビュー](../assets/media/artifacts-light.webp) |

![次回の実行予定が表示された 3 つのスケジュール](../assets/media/schedules-light.webp)

![スマートフォンの pi-web: チャット、実行のステップ、プロジェクトの一覧](../assets/pi-web-mobile-screenshot.png)

## pi のコマンド

| コマンド | 機能 |
|---|---|
| `/web` | 現在のセッションをブラウザで開きます |
| `/remote` | スマートフォンで開くためのコードを表示します |
| `/pi-web` | 状態を表示します。`/pi-web help` でサブコマンド (start、stop、restart、install、update、uninstall、token など) を一覧表示します |
| `/refresh` | ブラウザからのメッセージをターミナルのセッションに読み込みます |

## 仕組み

```
 pi (terminal)                 Browser (phone / tablet / laptop)
      │                                │
      │  writes JSONL                  │  HTTP + SSE
      ▼                                ▼
 ~/.pi/agent/sessions/  ←───  pi-web (Go HTTP server)
                                      │
                    ┌─────────────────┼─────────────────┐
                    │                 │                 │
              pi --mode rpc      fsnotify         tailscale serve
            (per‑session       (live reload)      (remote HTTPS
             chat worker)                           via MagicDNS)
```

- **pi** は各セッションを `~/.pi/agent/sessions/` 内のファイルに書き込みます。pi-web は同じファイルを読むため、ターミナルとブラウザには同じセッションが表示されます。
- ブラウザでチャットするセッションごとに、pi-web は **`pi --mode rpc`** プロセスを起動します。アイドル状態のプロセスは 10 分後に終了します。
- **Tailscale Serve** により、pi-web には自分のデバイスだけが開ける HTTPS アドレスが割り当てられます。

[アーキテクチャ](../../docs/architecture/README.md) · [設定](../en/configuration.md)

## ヘルプ

まずは[トラブルシューティング](../en/troubleshooting.md)をご覧ください。質問は [Telegram グループ](https://t.me/+NJvFOTTa0wNjNTc9)へ、または [issue を作成](https://github.com/ygncode/pi-web/issues)してください。

pi-web が役に立ったら、スターを付けていただくと他の人が見つけやすくなります。また、[スポンサー](https://github.com/sponsors/setkyar)や[コーヒー 1 杯](https://buymeacoffee.com/setkyar)の支援は、開発を続ける助けになります。

## 開発

pi-web はまだ初期段階です。コードを書く前に、[issue を作成](../../CONTRIBUTING.md)してください。

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### 自分のビルドを実行する

リリース前の最新コードを使うには、このチェックアウトのビルドをメインの pi-web として実行します。

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

通常のインストールと同じサービス、ポート、トークン、データを使うため、Tailscale の URL はそのまま使えます。バージョンは開発ビルドとして表示され (例: `v0.0.1-beta.40-3-gabc1234`)、アプリ内アップデーターは開発ビルドを更新しません。最初の `make dev-install` で、リリース版のバイナリは `~/.pi/agent/bin/pi-web.release` として保存されます。後で `pi install npm:@ygncode/pi-web@beta` (または `/pi-web update`) を実行すると、リリース版のバイナリに戻ります。自分のビルドに切り替え直すには、`make dev-install` をもう一度実行してください。

## ライセンス

[MIT](../../LICENSE)。pi-web はコミュニティプロジェクトであり、pi とは提携関係にありません。
