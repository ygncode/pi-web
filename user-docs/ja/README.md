# pi-web を始める

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · **日本語** · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

pi-web は、オープンソースのコーディングエージェント [pi](https://pi.dev) の Web インターフェースです。お使いのコンピューター上で pi と並んで動作し、pi のセッションをブラウザに表示します。そのコンピューターからでもスマートフォンからでも、セッションを読んだり、続けたり、新しく始めたりできます。

[![pi-web でメッセージを送信すると、回答のステップが右側のパネルに 1 つずつ表示される](../assets/media/run-poster-dark.webp)](../assets/media/run-dark.mp4)

## インストール

先に [pi](https://pi.dev) が必要です。次に、ターミナルで以下を実行します。

```bash
pi install npm:@ygncode/pi-web@beta
```

これで pi-web がダウンロードされて起動し、以後はログインするたびに自動で起動します。**npm 12 の場合は、**pi を起動して `/pi-web install` を 1 回入力してください。バージョンは `npm -v` で確認できます。[理由](install.md#with-npm-12) macOS、Linux、Windows で動作します。[その他のインストール方法](install.md)

## 開く

- **同じコンピューターの場合:** `http://127.0.0.1:31415` を開くか、pi で `/web` と入力して現在のセッションを開きます。pi-web にトークンを求められたら、pi で `/pi-web token` と入力すると表示されます。
- **スマートフォンの場合:** 両方のデバイスを [Tailscale](https://tailscale.com) に接続し、pi で `/remote` と入力して、表示されたコードを読み取ります。[スマートフォンで pi を使う](phone.md)

まだセッションがない場合は、pi-web がプロジェクトフォルダーをたずね、そこで最初のセッションを開始します。ターミナルで始めたセッションは、すでに一覧に表示されています。

## pi-web でできること

| やりたいこと | 読むページ |
|---|---|
| ソファや電車の中から作業する | [スマートフォンで pi を使う](phone.md) |
| メッセージ、画像、コマンドを送る、または pi の作業中に方針を変える | [pi とチャット](chat.md) |
| pi が行ったことをステップごとに確認する | [作業を追う](follow-work.md) |
| コミット前にコードを確認する、または説明してもらう | [変更をレビュー](review-changes.md) |
| プロジェクトのファイルを読んで編集する | [ファイルタブ](follow-work.md#look-through-the-files-of-a-project) |
| pi が作っているアプリを見る | [実行中のアプリをプレビュー](preview.md) |
| 自分でコマンドを入力する | [ターミナルを使う](browser-terminal.md) |
| セッションを検索、フォーク、アーカイブ、ダウンロードする | [セッションを管理](sessions.md) |
| 毎朝プロンプトを実行する | [スケジュール](schedules.md) |
| 複数のコンピューターの pi を 1 つのページから使う | [複数のマシン](machines.md) |
| 1 つのセッションに他のセッションの開始と確認を任せる | [セッションで他を管理](manage-sessions.md) |
| ターミナルとブラウザを行き来する | [ターミナルとブラウザ](terminal.md) |
| コード以外のことも頼めるアシスタントを持つ | [パーソナルアシスタント](personal-assistant.md) |
| モデルを選ぶ、または pi が使えるツールを増やす | [モデルと MCP サーバー](models-and-mcp.md) |
| 自分好みの見た目にする | [テーマ、フォント、言語](customize.md) |
| pi に pi-web の操作を任せる | [pi-web-ctl](pi-web-ctl.md) |

## 知っておきたいこと

- **このガイドの一部の画像は、以前のバージョンのものです。**画像ではまだ **スケジュール** がページ上部に表示されていますが、現在はセッションメニュー(**⋯**)にあります。また、[ターミナル](browser-terminal.md)用の新しいボタンが追加されています。
- **pi-web はベータ版です。**仕様が変わることも、動かなくなることもあります。うまく動かないときは、まず[トラブルシューティング](troubleshooting.md)をご覧ください。
- **コミュニティによるプロジェクトです。**pi の開発元が作っているものではありません。
- **あなたの pi-web を開ける人は誰でも、あなたのコンピューターでコマンドを実行できます。**pi にそれができるためです。アドレスを共有する前に、必ず[セキュリティ](security.md)を読んでください。
- **ネコがページを覆うことがあります。**25 分たつと休憩を、23:00 になると寝るように促します。時刻の変更やオフへの切り替えは、**設定 → ネコの門番** でできます。

## プロジェクトを支援する

pi-web は無料のオープンソースソフトウェアです。[GitHub でのスター](https://github.com/ygncode/pi-web)、[スポンサー](https://github.com/sponsors/setkyar)、[コーヒー 1 杯分の寄付](https://buymeacoffee.com/setkyar)で支援していただけます。質問は [Telegram グループ](https://t.me/+NJvFOTTa0wNjNTc9)でお気軽にどうぞ。
