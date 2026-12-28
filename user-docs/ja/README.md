# pi-web をはじめる

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · **日本語** · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

pi-web は、オープンソースのコーディングエージェント [pi](https://pi.dev) 用のウェブインターフェースです。お使いのコンピューター上で pi と並んで動作し、pi のセッションをブラウザーに表示します。セッションを読んだり、続けたり、新しく始めたりできます。そのコンピューターからでも、スマートフォンからでも使えます。

[![pi-web でメッセージを送ると、回答の手順が右側のパネルに一つずつ表示される](../assets/media/run-poster-dark.webp)](../assets/media/run-dark.mp4)

## インストール

まず [pi](https://pi.dev) が必要です。そのうえで、ターミナルで次のコマンドを実行します。

```bash
pi install npm:@ygncode/pi-web@beta
```

これで pi-web がダウンロードされて起動し、ログインするたびに自動で再び起動します。**npm 12 の場合は、** pi を起動して `/pi-web install` と一度入力してください。バージョンは `npm -v` で確認できます。[理由](install.md#with-npm-12) macOS、Linux、Windows で使えます。[ほかのインストール方法](install.md)

## 開く

- **同じコンピューターで:** `http://127.0.0.1:31415` にアクセスします。pi で `/web` と入力すると、いま開いているセッションが開きます。pi-web がトークンを求めてきたら、pi で `/pi-web token` と入力すると表示されます。
- **スマートフォンで:** 両方のデバイスを [Tailscale](https://tailscale.com) に接続し、pi で `/remote` と入力して、表示されたコードをスキャンします。[スマートフォンで pi を使う](phone.md)

まだセッションがない場合、pi-web はプロジェクトフォルダーを尋ね、そこで最初のセッションを開始します。ターミナルで開始したセッションは、最初から一覧に表示されます。

## pi-web でできること

| やりたいこと | 参照先 |
|---|---|
| ソファや電車の中で作業する | [スマートフォンで pi を使う](phone.md) |
| メッセージ、画像、コマンドを送る。pi の作業中に方針を変える | [pi とチャット](chat.md) |
| pi が何をしたかを、手順ごとに見る | [作業を追う](follow-work.md) |
| コミットする前にコードを確認する | [変更をレビュー](review-changes.md) |
| セッションを探す、フォークする、アーカイブする、ダウンロードする | [セッションを管理](sessions.md) |
| 毎朝プロンプトを実行する | [スケジュール](schedules.md) |
| 複数のコンピューターの pi を一つのページから使う | [複数のマシン](machines.md) |
| 一つのセッションから、ほかのセッションを開始したり確認したりする | [セッションで他を管理](manage-sessions.md) |
| ターミナルとブラウザーを行き来する | [ターミナルとブラウザー](terminal.md) |
| コード以外にも使えるアシスタントを持つ | [パーソナルアシスタント](personal-assistant.md) |
| モデルを選ぶ。pi に使えるツールを増やす | [モデルと MCP](models-and-mcp.md) |
| 自分好みの見た目にする | [テーマとフォント](customize.md) |
| pi に pi-web を操作させる | [pi-web-ctl](pi-web-ctl.md) |

## 知っておくこと

- **pi-web はベータ版です。** 仕様が変わったり、動かなくなったりすることがあります。うまく動かないときは、まず[トラブルシューティング](troubleshooting.md)を見てください。
- **コミュニティのプロジェクトです。** pi の開発元が作ったものではありません。
- **pi-web を開ける人は、あなたのコンピューターでコマンドを実行できます。** pi にそれができるためです。アドレスを共有する前に、[セキュリティ](security.md)を読んでください。
- **ネコが画面を覆うことがあります。** 25 分たつと休憩を、23:00 になると就寝を促します。時間の変更やオフへの切り替えは、**設定 → ネコの門番**でできます。

## プロジェクトを応援する

pi-web は無料のオープンソースです。[GitHub のスター](https://github.com/ygncode/pi-web)、[スポンサー](https://github.com/sponsors/setkyar)、[コーヒー](https://buymeacoffee.com/setkyar)で応援できます。質問は [Telegram グループ](https://t.me/+NJvFOTTa0wNjNTc9)でいつでも歓迎です。
