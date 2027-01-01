# pi-web を使い始める

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · **日本語** · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

pi-web は、オープンソースのコーディングエージェント [pi](https://pi.dev) の Web インターフェースです。お使いのコンピューターで pi と一緒に動き、pi のセッションをブラウザーに表示します。そのコンピューターからもスマートフォンからも、セッションを読んだり、続きを進めたり、新しく始めたりできます。

[![pi-web でメッセージを送ると、回答のステップが右側のパネルに 1 つずつ表示される](../assets/media/run-poster-dark.webp)](../assets/media/run-dark.mp4)

## インストール

まず [pi](https://pi.dev) が必要です。そのうえで、ターミナルで次を実行します。

```bash
pi install npm:@ygncode/pi-web@beta
```

これで pi-web がダウンロードされて起動し、以降はログインするたびに起動します。**npm 12 の場合は、** pi を起動して `/pi-web install` を 1 回入力してください。バージョンは `npm -v` で確認できます。[理由](install.md#with-npm-12) macOS、Linux、Windows で動作します。[その他のインストール方法](install.md)

## 開く

- **同じコンピューターで使う場合:** `http://127.0.0.1:31415` にアクセスするか、pi で `/web` と入力すると、今いるセッションが開きます。pi-web にトークンを求められたら、pi で `/pi-web token` を実行すると表示されます。
- **スマートフォンで使う場合:** 両方のデバイスを [Tailscale](https://tailscale.com) に接続し、pi で `/remote` と入力して、コードを読み取ります。[スマートフォンで pi を使う](phone.md)

まだセッションがない場合は、pi-web がプロジェクトフォルダーを尋ねて、そこで最初のセッションを開始します。ターミナルで始めたセッションは、最初から一覧に表示されます。

## pi-web でできること

| やりたいこと | 参照先 |
|---|---|
| ソファや電車で作業する | [スマートフォンで pi を使う](phone.md) |
| メッセージ、画像、コマンドを送る。pi の作業中に方針を変える | [pi とチャット](chat.md) |
| pi が何をしたかをステップごとに確認する | [作業を追う](follow-work.md) |
| コミット前にコードを確認する、または説明してもらう | [変更をレビュー](review-changes.md) |
| プロジェクトのファイルを読んで編集する | [ファイルタブ](follow-work.md#look-through-the-files-of-a-project) |
| pi が作っているアプリを見る | [実行中のアプリをプレビュー](preview.md) |
| 自分でコマンドを入力する | [ターミナルを使う](browser-terminal.md) |
| セッションを探す、フォークする、アーカイブする、ダウンロードする | [セッションを管理](sessions.md) |
| 毎朝プロンプトを実行する | [スケジュール](schedules.md) |
| 複数のコンピューターの pi を 1 つのページから使う | [複数のマシン](machines.md) |
| あるセッションから他のセッションを開始して確認させる | [セッションで他を管理](manage-sessions.md) |
| ターミナルとブラウザーを行き来する | [ターミナルとブラウザ](terminal.md) |
| コード以外のことも任せられるアシスタントを持つ | [パーソナルアシスタント](personal-assistant.md) |
| モデルを選ぶ、または pi にツールを追加する | [モデルと MCP](models-and-mcp.md) |
| 見た目を自分好みにする | [テーマとフォント](customize.md) |
| pi に pi-web を操作させる | [pi-web-ctl](pi-web-ctl.md) |

## 知っておくとよいこと

- **pi-web はベータ版です。** 仕様が変わることがあり、ときには不具合も起きます。うまく動かないときは、まず[トラブルシューティング](troubleshooting.md)を確認してください。
- **コミュニティプロジェクトです。** pi の開発元が作っているものではありません。
- **あなたの pi-web を開ける人は、誰でもあなたのコンピューターでコマンドを実行できます。** pi にそれができるためです。アドレスを共有する前に、[セキュリティ](security.md)を読んでください。
- **ネコがページを覆うことがあります。** 25 分たつと休憩を、23:00 には睡眠を促します。時刻の変更やオフへの切り替えは、**設定 → ネコの門番** でできます。

## プロジェクトを支援する

pi-web は無料のオープンソースです。[GitHub のスター](https://github.com/ygncode/pi-web)、[スポンサー](https://github.com/sponsors/setkyar)、[コーヒーの差し入れ](https://buymeacoffee.com/setkyar)で支援できます。質問は [Telegram グループ](https://t.me/+NJvFOTTa0wNjNTc9)でお気軽にどうぞ。
