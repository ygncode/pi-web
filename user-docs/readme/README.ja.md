<h1 align="center">pi-web</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dw/@ygncode/pi-web?label=downloads/wk&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · **日本語** · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

pi-web は、オープンソースのコーディングエージェント [pi](https://pi.dev) のための Web インターフェースです。お使いのコンピューター上で pi と並んで動作します。ブラウザーやスマートフォン、あるいは別のコンピューターから pi セッションを閲覧、継続、開始できます。

<a href="https://ygncode.github.io/pi-web/">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../assets/media/run-readme-light.webp" />
    <img src="../assets/media/run-readme-dark.webp" width="100%" alt="A message is sent in pi-web, and the steps of the answer appear one by one in a panel on the right" />
  </picture>
</a>

**[ウェブサイト](https://ygncode.github.io/pi-web/)** · **[ドキュメント](https://ygncode.github.io/pi-web/guide)** · **[Telegram グループ](https://t.me/+NJvFOTTa0wNjNTc9)**

> [!WARNING]
> pi-web は **beta** 版です。仕様が変更されたり、動作しなくなったりすることがあります。

## インストール

[pi](https://pi.dev) が必要です。次に以下を実行します：

```bash
pi install npm:@ygncode/pi-web@beta
```

pi-web が起動し、以降はログインのたびに自動起動します。**npm 12 を使用している場合は、** pi を起動して `/pi-web install` を一度入力してください。バージョンは `npm -v` で確認できます。[理由](../en/install.md#with-npm-12)

`http://127.0.0.1:31415` を開くか、pi で `/web` と入力します。macOS、Linux、Windows で動作します。[その他のインストール方法](../en/install.md)

**スマートフォンで使う場合：** 両方のデバイスを [Tailscale](https://tailscale.com) に接続し、pi で `/remote` と入力してコードをスキャンします。[手順を見る](../en/phone.md)

> [!CAUTION]
> pi-web を開ける人は誰でも、お使いのコンピューター上でコマンドを実行できます。デフォルトではコンピューター自身からのみアクセス可能です。この設定を変更する前に、[セキュリティについてお読みください](../en/security.md)。

## できること

- **[答えを最初に表示。](../en/follow-work.md)** エージェントの各実行が1行で表示されます。開くと、すべてのコマンド、編集、思考を確認できます。
- **[スマートフォンで動作。](../en/phone.md)** ホーム画面に追加すると、pi の処理が完了したときに通知を受け取れます。
- **[途中で方針を変更可能。](../en/chat.md)** pi の作業中に次のメッセージをキューに入れたり、方向修正したりできます。画像、ファイル、コマンドも追加できます。
- **[コードをレビュー。](../en/review-changes.md)** 差分の各行にコメントを付けて pi にレビューを送信し、そのままコミットしてプルリクエストを作成できます。
- **[複数のコンピューターを接続。](../en/machines.md)** すべてのマシンのセッションを1つのサイドバーにまとめて表示します。
- **[1つのセッションで他のセッションを管理。](../en/manage-sessions.md)** 複数のタスクを渡すと、それぞれにセッションを開始し、作業を確認して報告してくれます。
- **[スケジュール実行。](../en/schedules.md)** 毎朝、あるいは cron 式でプロンプトを自動送信できます。
- **[ターミナルとセッションを共有。](../en/terminal.md)** どちらで開始しても、もう一方で続きを行えます。
- **[pi からの指示を受け付け。](../en/pi-web-ctl.md)** 「~/blog でセッションを開始して」「ダークモードに切り替えて」と頼むだけです。
- **[好みの見た目にカスタマイズ。](../en/customize.md)** 独自のテーマ、フォント、14言語に対応しています。

## スクリーンショット

| 変更内容をレビュー | すべてのマシンを1つのサイドバーに |
|---|---|
| ![並べて表示された2つの変更ファイルと、行に付けられたコメント](../assets/media/diff-dark.webp) | ![2台のマシンのプロジェクトが1つのサイドバーに並んだ画面](../assets/media/machines-dark.webp) |
| **スケジュール** | **pi が作成したファイル** |
| ![次回実行時刻が表示された3つのスケジュール](../assets/media/schedules-light.webp) | ![pi が作成した HTML ページのプレビュー](../assets/media/artifacts-light.webp) |

![スマートフォン上の pi-web：チャット、実行ステップ、プロジェクト一覧](../assets/pi-web-mobile-screenshot.png)

## pi 内のコマンド

| コマンド | 機能 |
|---|---|
| `/web` | 現在のセッションをブラウザーで開きます |
| `/remote` | スマートフォンで開くためのコードを表示します |
| `/pi-web` | ステータスを表示します。`/pi-web help` でサブコマンド一覧（start、stop、restart、install、update、uninstall、token など）を表示します |
| `/refresh` | ブラウザーからのメッセージをターミナルセッションに読み込みます |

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

- **pi** は各セッションを `~/.pi/agent/sessions/` 内のファイルに書き込みます。pi-web も同じファイルを読み込むため、ターミナルとブラウザーで同じセッションが表示されます。
- ブラウザーでチャットするセッションごとに、pi-web は **`pi --mode rpc`** プロセスを起動します。アイドル状態のプロセスは10分後に終了します。
- **Tailscale Serve** により、自分のデバイスからしか開けない HTTPS アドレスが pi-web に割り当てられます。

[アーキテクチャ](../../docs/architecture/README.md) · [設定](../en/configuration.md)

## ヘルプ

まずは [トラブルシューティング](../en/troubleshooting.md) をご覧ください。[Telegram グループ](https://t.me/+NJvFOTTa0wNjNTc9) で質問するか、[Issue を作成](https://github.com/ygncode/pi-web/issues) してください。

pi-web が役に立ったら、スターを付けていただくと他の人にも見つけてもらいやすくなります。また、[スポンサー](https://github.com/sponsors/setkyar) や [コーヒーの差し入れ](https://buymeacoffee.com/setkyar) は開発を続ける力になります。

## 開発

pi-web はまだ初期段階にあります。コードを書く前に [Issue を作成](../../CONTRIBUTING.md) してください。

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### 独自ビルドを実行する

リリース前の最新コードを使いたい場合は、このチェックアウトのビルドをメインの pi-web として実行できます：

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

通常のインストールと同じサービス、ポート、トークン、データを使用するため、Tailscale の URL もそのまま機能します。バージョンは開発ビルドとして表示され（例：`v0.0.1-beta.40-3-gabc1234`）、アプリ内アップデーターは開発ビルドを上書きしません。初回の `make dev-install` 時に、リリース版バイナリは `~/.pi/agent/bin/pi-web.release` として保存されます。後から `pi install npm:@ygncode/pi-web@beta`（または `/pi-web update`）を実行するとリリース版バイナリに戻ります。再度自分のビルドに切り替えるには、もう一度 `make dev-install` を実行してください。

## ライセンス

[MIT](../../LICENSE)。pi-web はコミュニティプロジェクトであり、pi とは提携していません。
