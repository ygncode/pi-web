<h1 align="center">pi-web (Remote Control Your Pi)</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dt/@ygncode/pi-web?label=downloads&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · **日本語** · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

<div align="center">

[pi](https://pi.dev) コーディングエージェントを、ネットワーク内のどこからでも、あるいは Tailscale 経由のリモートから、スマートフォン・タブレット・ラップトップで操作できます。

フル PWA なので、インストールすればどのデバイスでもネイティブアプリのように使えます。自分専用の AI ワークスペースだと思ってください — Claude の Cowork のようですが、異なるモデルに対応 — モデルをまたいでチャットし、スマートフォンからコードを書き、あるいはお使いのマシン上で動く[パーソナルアシスタント](user-docs/en/personal-assistant.md)にすることもできます。

自分好みにカスタマイズしましょう：テーマやフォントを切り替え、自分の言語で使えます — pi-web には複数の言語が同梱されており、独自の言語を追加することもできます。今後さらに機能が追加されますが、肥大化はしません。不要なものは設定でオフにできます。

</div>

> [!WARNING]
> pi-web は現在 **beta** です。仕様は変わり、壊れることもあります！

> [!TIP]
> 初めてですか？ **[ユーザーガイドを読む →](user-docs/en/README.md)** で機能の全体像、インストール手順、ヒントをご覧ください。([他の言語 →](../README.md))

## スクリーンショット

<div align="center">
  <img src="../assets/pi-web-desktop-screenshot.png" alt="Desktop" width="90%" /><br />
  <em>デスクトップ</em>
  <br /><br />
  <img src="../assets/pi-web-mobile-screenshot.png" alt="Mobile" width="90%" /><br />
  <em>モバイル</em>
</div>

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

- **pi** は動作中、会話 JSONL を `~/.pi/agent/sessions/` に書き込みます。
- **pi-web** はそれらのファイルを読み込み、ブラウザで表示し、SSE でライブ更新をストリームする Go サーバーです。
- **pi --mode rpc** ワーカーはブラウザから開始されたチャットを処理します — セッションごとに1つ、10分のアイドル後に解放されます。
- **fsnotify** はセッションディレクトリを監視するので、新しい出力があったときブラウザがミリ秒以内にリロードされます。
- **Tailscale Serve** は localhost サーバーを tailnet 上の HTTPS エンドポイントとして公開します。

## インストール

```bash
pi install npm:@ygncode/pi-web@beta
```

これだけです — 対応するバイナリをダウンロードし、自動起動を設定し、`/web`、`/pi-web`、`/remote`、`/refresh` コマンドを登録します。

インストールしたら、ブラウザで `http://127.0.0.1:31415` を開きます。pi から `/web` を使うと、現在のセッションをブラウザですぐに開けます。マシン上で Tailscale が動いていれば、pi-web は自動的に tailnet 上に HTTPS エンドポイントを公開します — pi から `/remote` を使うと、tailnet 上の任意のデバイス用の QR コードと URL を取得できます。

> **macOS でのリモートアクセス：** Tailscale を対話的にインストール・起動し、管理者プロンプトを承認してサインインします。次に `/pi-web restart` を実行し、続いて `/remote` を実行します。

手動インストール、バイナリのダウンロード、ソースからのビルドについては [user-docs/install.md](user-docs/en/install.md) を参照してください。

## Pi 連携

`pi install npm:@ygncode/pi-web@beta` の後、以下が使えるようになります：

| コマンド | 内容 |
|---------|------|
| `/web` | 現在のセッションをブラウザで開く（SSH 対応：ブラウザをスキップし URL のみ表示） |
| `/pi-web` | ステータス、バージョン、バイナリパスを表示；サーバーの起動/停止/再起動；アクセストークンの表示/設定；更新（`/pi-web help` でサブコマンド一覧を表示） |
| `/remote` | Tailscale 経由のリモートアクセス用 QR コードと URL を表示 |
| `/refresh` | リモートのブラウザから書き込まれた新しいメッセージをターミナルセッションに取り込む |

セッションの**自動タイトル付け**は pi-web 自体に組み込まれており、`/settings` ページで設定します。**デフォルトでオン**で、セッションに自動で名前を付けます。次のように選べます：

- **タイトルを付けるタイミング** — セッションごとに1回、または新しいメッセージごと（デフォルト）。
- **タイトル用モデル** — デフォルトでは無料で即時の**組み込み単語ヒューリスティック（AI 不使用）**、またはより賢いモデル生成タイトルのためにモデル（例：小型/高速なもの）を選択。

パッケージは pi-web バイナリを `~/.pi/agent/bin/pi-web` にインストールし、ログイン時の自動起動も設定します。

## ログイン時の自動起動

`pi install npm:@ygncode/pi-web@beta` コマンドが自動で設定します：

| OS | 仕組み |
|----|--------|
| macOS | `~/Library/LaunchAgents/com.pi-web.plist` の launchd plist |
| Linux | `~/.config/systemd/user/pi-web.service` の systemd ユーザーサービス |
| Windows | `~/.config/pi-web/` の隠しスターターを起動する `HKCU` Run キーエントリ |

リモートアクセス用のトークンを設定するには、`~/.config/pi-web/env` を作成します：

```
PI_WEB_TOKEN=your-token-here
```

詳細（手動セットアップ、カスタムポート、非ループバックバインド）は [user-docs/install.md](user-docs/en/install.md) を参照してください。

## 開発

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### 自分のビルドを実行する

リリース前の最新コードを使うには、このチェックアウトのビルドをメインの pi-web として実行します：

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

通常のインストールと同じサービス、ポート、トークン、データを使うので、Tailscale URL はそのまま使えます。バージョンは開発ビルドとして表示され（例：`v0.0.1-beta.40-3-gabc1234`）、アプリ内アップデーターは開発ビルドに手を付けません。最初の `make dev-install` はリリースバイナリを `~/.pi/agent/bin/pi-web.release` として保持します。後で `pi install npm:@ygncode/pi-web@beta`（または `/pi-web update`）を実行するとリリースバイナリに戻ります。再び自分のビルドに戻すには `make dev-install` をもう一度実行します。
