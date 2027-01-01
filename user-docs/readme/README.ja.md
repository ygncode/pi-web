<h1 align="center">pi-web</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dw/@ygncode/pi-web?label=downloads/wk&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · **日本語** · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

pi-web は、オープンソースのコーディングエージェント [pi](https://pi.dev) のためのウェブインターフェースです。お使いのコンピューター上で、pi と並んで動作します。pi のセッションを、ブラウザ、スマートフォン、別のコンピューターから閲覧、継続、開始できます。

<a href="https://ygncode.github.io/pi-web/">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../assets/media/run-readme-light.webp" />
    <img src="../assets/media/run-readme-dark.webp" width="100%" alt="pi-web でメッセージを送信すると、回答の各ステップが右側のパネルに 1 つずつ表示される" />
  </picture>
</a>

**[ウェブサイト](https://ygncode.github.io/pi-web/)** · **[ドキュメント](https://ygncode.github.io/pi-web/guide)** · **[Telegram グループ](https://t.me/+NJvFOTTa0wNjNTc9)**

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

[pi](https://pi.dev) がない場合は、インストールするかどうかを尋ねられます。pi-web はすぐに起動し、以降はログインのたびに起動します。

pi がすでにある場合は、`pi install npm:@ygncode/pi-web@beta` でも同じことができます。**npm 12 の場合は、** その後 pi を起動して `/pi-web install` を一度入力してください。バージョンは `npm -v` で確認できます。[理由](../en/install.md#with-npm-12)

`http://127.0.0.1:31415` を開くか、pi で `/web` と入力します。macOS、Linux、Windows で動作します。[その他のインストール方法](../en/install.md)

**スマートフォンで使う:** 両方のデバイスを [Tailscale](https://tailscale.com) に接続し、pi で `/remote` と入力して、コードを読み取ります。[手順の詳細](../en/phone.md)

> [!CAUTION]
> あなたの pi-web を開ける人は、あなたのコンピューターでコマンドを実行できます。デフォルトでは、そのコンピューター自体からしか開けません。この設定を変更する前に、[セキュリティについてお読みください](../en/security.md)。

## できること

- **[回答を最初に表示します。](../en/follow-work.md)** エージェントの 1 回の実行は 1 行にまとまります。開くと、すべてのコマンド、編集、思考を確認できます。
- **[スマートフォンで使えます。](../en/phone.md)** ホーム画面に追加すれば、どのマシンでも pi の作業が終わったときに通知を受け取れます。
- **[途中で方向を変えられます。](../en/chat.md)** pi の作業中に、次のメッセージをキューに入れたり、軌道修正したりできます。画像やファイルの追加、`!` を使ったコマンドの実行も可能です。
- **[コードをレビューします。](../en/review-changes.md)** 差分をファイルごとに読み、モデルに説明させることができます。行にコメントしてレビューを pi に送り、コミットしてプルリクエストを作成できます。プロジェクトの他のファイルは[チャットの横で](../en/follow-work.md#look-through-the-files-of-a-project)読めます。
- **[ターミナルがあります。](../en/browser-terminal.md)** スマートフォンからでも、セッションのフォルダーでシェルを開けます。
- **[アプリを表示します。](../en/preview.md)** コンピューター上の開発サーバーを、どのデバイスからでも開けます。
- **[コンピューターをつなぎます。](../en/machines.md)** すべてのマシンのセッションが、1 つのサイドバーにまとまります。
- **[1 つのセッションに他のセッションを管理させられます。](../en/manage-sessions.md)** 複数の仕事を任せると、仕事ごとにセッションを開始し、成果を確認して、あなたに報告します。
- **[スケジュールで実行します。](../en/schedules.md)** 毎朝、または cron 式に従ってプロンプトを送信できます。
- **[ターミナルとセッションを共有します。](../en/terminal.md)** 一方で始めて、もう一方で続けられます。
- **[pi からの指示で操作できます。](../en/pi-web-ctl.md)** 「~/blog でセッションを開始して」「ダークモードに切り替えて」と頼むだけです。
- **[好みの見た目にできます。](../en/customize.md)** 独自のテーマ、フォント、14 の言語に対応しています。

## スクリーンショット

一部の画像は以前のバージョンのもので、ページ上部に **Schedules** が表示されています。現在はセッションメニュー（**⋯**）の中にあります。

| すべてのマシンを 1 つのサイドバーに | pi が作成したファイル |
|---|---|
| ![1 つのサイドバーに並んだ 2 台のマシンのプロジェクト](../assets/media/machines-dark.webp) | ![pi が作成した HTML ページのプレビュー](../assets/media/artifacts-light.webp) |

![次回の実行予定が表示された 3 つのスケジュール](../assets/media/schedules-light.webp)

![スマートフォン上の pi-web: チャット、実行のステップ、プロジェクトの一覧](../assets/pi-web-mobile-screenshot.png)

## pi のコマンド

| コマンド | 内容 |
|---|---|
| `/web` | 現在のセッションをブラウザで開きます |
| `/remote` | スマートフォンで開くためのコードを表示します |
| `/pi-web` | 状態を表示します。`/pi-web help` でサブコマンド（start、stop、restart、install、update、uninstall、token など）の一覧を表示します |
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

- **pi** は各セッションを `~/.pi/agent/sessions/` 内のファイルに書き込みます。pi-web は同じファイルを読み込むため、ターミナルとブラウザには同じセッションが表示されます。
- ブラウザでチャットするセッションごとに、pi-web は **`pi --mode rpc`** プロセスを起動します。アイドル状態のプロセスは 10 分後に終了します。
- **Tailscale Serve** は、あなた自身のデバイスだけが開ける HTTPS アドレスを pi-web に割り当てます。

[アーキテクチャ](../../docs/architecture/README.md) · [設定](../en/configuration.md)

## ヘルプ

まずは[トラブルシューティング](../en/troubleshooting.md)をご覧ください。質問は [Telegram グループ](https://t.me/+NJvFOTTa0wNjNTc9)で受け付けています。[issue を作成する](https://github.com/ygncode/pi-web/issues)こともできます。

pi-web が役に立ったら、スターを付けていただくと他の人が見つけやすくなります。また、[スポンサー支援](https://github.com/sponsors/setkyar)や[コーヒー](https://buymeacoffee.com/setkyar)は、開発を続ける助けになります。

## 開発

pi-web はまだ初期段階です。コードを書く前に、[issue を作成してください](../../CONTRIBUTING.md)。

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

通常のインストールと同じサービス、ポート、トークン、データを使うため、Tailscale の URL はそのまま使えます。バージョンは開発ビルドとして表示され（例: `v0.0.1-beta.40-3-gabc1234`）、アプリ内のアップデーターは開発ビルドを変更しません。最初の `make dev-install` では、リリース版のバイナリが `~/.pi/agent/bin/pi-web.release` として保存されます。後で `pi install npm:@ygncode/pi-web@beta`（または `/pi-web update`）を実行すると、リリース版のバイナリに戻ります。自分のビルドに切り替え直すには、もう一度 `make dev-install` を実行してください。

## ライセンス

[MIT](../../LICENSE)。pi-web はコミュニティプロジェクトであり、pi とは提携関係にありません。
