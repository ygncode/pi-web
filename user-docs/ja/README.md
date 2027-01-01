# pi-web を使い始める

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · **日本語** · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

pi-web は、オープンソースのコーディングエージェント [pi](https://pi.dev) のウェブインターフェースです。pi と同じコンピューターで動き、pi のセッションをブラウザに表示します。そのコンピューターやスマートフォンから、セッションを読んだり、続きを進めたり、新しく始めたりできます。

[![pi-web でメッセージを送ると、右側のパネルに回答の手順が 1 つずつ表示される](../assets/media/run-poster-dark.webp)](../assets/media/run-dark.mp4)

## インストール

**pi がまだない場合は、** [1 行で pi と pi-web をインストール](install.md)できます。[pi](https://pi.dev) がある場合は、ターミナルで次を実行してください。

```bash
pi install npm:@ygncode/pi-web@beta
```

これで pi-web がダウンロードされて起動し、以降はログインするたびに起動します。**npm 12 の場合は、** pi を起動して `/pi-web install` を一度入力してください。バージョンは `npm -v` で確認できます。[理由](install.md#with-npm-12) macOS、Linux、Windows で動作します。[その他のインストール方法](install.md)

## 開く

- **同じコンピューターの場合：** `http://127.0.0.1:31415` にアクセスするか、pi で `/web` と入力して今のセッションを開きます。pi-web にトークンを求められたら、pi で `/pi-web token` を実行すると表示されます。
- **スマートフォンの場合：** 両方の端末を [Tailscale](https://tailscale.com) に接続し、pi で `/remote` と入力してコードをスキャンします。[スマートフォンで pi を使う](phone.md)

まだセッションがない場合は、pi-web がプロジェクトフォルダーを尋ねて、そこで最初のセッションを開始します。ターミナルで開始したセッションは、すでに一覧に表示されています。

## pi-web でできること

| やりたいこと | 参照先 |
|---|---|
| ソファや電車で作業する | [スマートフォンで pi を使う](phone.md) |
| メッセージ、画像、コマンドを送る。pi の作業中に方針を変える | [pi とチャット](chat.md) |
| pi がしたことを手順ごとに確認する | [作業を追う](follow-work.md) |
| コミット前にコードを確認する、または説明してもらう | [変更をレビュー](review-changes.md) |
| プロジェクトのファイルを読んで編集する | [ファイルタブ](follow-work.md#look-through-the-files-of-a-project) |
| pi が作っているアプリを見る | [実行中のアプリをプレビュー](preview.md) |
| 自分でコマンドを入力する | [ターミナルを使う](browser-terminal.md) |
| セッションを検索、フォーク、アーカイブ、ダウンロードする | [セッションを管理](sessions.md) |
| 毎朝プロンプトを実行する | [スケジュール](schedules.md) |
| 1 つのページから複数のコンピューターの pi を使う | [複数のマシン](machines.md) |
| あるセッションから他のセッションを開始して確認する | [セッションで他を管理](manage-sessions.md) |
| ターミナルとブラウザを行き来する | [ターミナルとブラウザ](terminal.md) |
| コード以外のことも任せられるアシスタントを持つ | [パーソナルアシスタント](personal-assistant.md) |
| モデルを選ぶ、pi にツールを追加する | [モデルと MCP](models-and-mcp.md) |
| 見た目を自分好みにする | [テーマ、フォント、言語](customize.md) |
| pi に pi-web を操作してもらう | [pi-web-ctl](pi-web-ctl.md) |

## 知っておきたいこと

- **pi-web はベータ版です。** 仕様が変わったり、ときには不具合が起きたりします。うまく動かないときは、まず[トラブルシューティング](troubleshooting.md)を見てください。
- **コミュニティによるプロジェクトです。** pi の開発元が作ったものではありません。
- **あなたの pi-web を開ける人は誰でも、あなたのコンピューターでコマンドを実行できます。** pi にそれができるためです。アドレスを共有する前に[セキュリティ](security.md)を読んでください。
- **ネコがページを覆うことがあります。** 25 分たつと休憩を、23:00 には就寝を促します。時刻の変更やオフへの切り替えは、**設定 → ネコの門番** でできます。

## プロジェクトを支援する

pi-web は無料のオープンソースです。[GitHub のスター](https://github.com/ygncode/pi-web)、[スポンサー](https://github.com/sponsors/setkyar)、[コーヒー](https://buymeacoffee.com/setkyar)で支援できます。質問は [Telegram グループ](https://t.me/+NJvFOTTa0wNjNTc9)へ気軽にどうぞ。
