<h1 align="center">pi-web (Remote Control Your Pi)</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dt/@ygncode/pi-web?label=downloads&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · **日本語** · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

---
<div align="center">

スマホ、タブレット、ノートパソコンから [pi](https://pi.dev) コーディングエージェントを操作できます。ネットワーク上のどこからでも、または Tailscale 経由でリモートからでも。

完全な PWA なので、任意のデバイスにインストールしてネイティブアプリのように使えます。いわば自分専用の AI ワークスペースです。Claude の Cowork のようなものですが、さまざまなモデルに対応しています。モデルをまたいでチャットしたり、スマホからコードを書いたり、あるいは自分のマシン上で動く[パーソナルアシスタント](user-docs/en/personal-assistant.md)に仕立てることもできます。

自分好みにカスタマイズできます。テーマやフォントを切り替えたり、自分の言語で使ったり。pi-web は複数の言語を同梱しており、独自の言語を追加することもできます。今後も機能は増えていきますが、肥大化はしません。不要な機能はすべて設定でオフにできます。

</div>

> [!WARNING]
> pi-web は現在 **beta** です。今後、変更や破壊的変更が発生します。

> [!TIP]
> 初めての方へ: 機能の全体像、インストール手順、ヒントを網羅した**[ユーザーガイドを読む →](user-docs/en/README.md)**。([その他の言語 →](../README.md))

## スクリーンショット

<div align="center">
  <img src="../assets/pi-web-desktop-screenshot.png" alt="Desktop" width="90%" /><br />
  <em>デスクトップ</em>
  <br /><br />
  <img src="../assets/pi-web-mobile-screenshot.png" alt="Mobile" width="90%" /><br />
  <em>モバイル</em>
</div>

## 全体の仕組み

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

- **pi** は作業中、会話の JSONL を `~/.pi/agent/sessions/` に書き込みます。
- **pi-web** はそれらのファイルを読み取り、ブラウザで表示し、SSE 経由でライブ更新をストリーミングする Go サーバーです。
- **pi --mode rpc** ワーカーがブラウザ起点のチャットを処理します。セッションごとに 1 つで、10 分間アイドル状態が続くと終了します。
- **fsnotify** は sessions ディレクトリを監視し、新しい出力から数ミリ秒以内にブラウザを再読み込みさせます。
- **Tailscale Serve** は localhost のサーバーを、tailnet 上の HTTPS エンドポイントとして公開します。

## インストール

```bash
pi install npm:@ygncode/pi-web@beta
```

これだけです。対応するバイナリをダウンロードし、自動起動を設定し、`/web`、`/pi-web`、`/remote`、`/refresh` の各コマンドを登録します。

インストール後、ブラウザで `http://127.0.0.1:31415` を開いてください。pi から `/web` を使うと、現在のセッションをブラウザですぐに開けます。マシンで Tailscale が動作している場合、pi-web は自動的に tailnet 上に HTTPS エンドポイントを公開します。pi から `/remote` を使うと、tailnet 上の任意のデバイス向けの QR コードと URL を取得できます。

> **macOS のリモートアクセス:** Tailscale を対話的にインストールして開き、管理者プロンプトを承認して、サインインします。その後 `/pi-web restart` を実行し、続けて `/remote` を実行します。

手動インストール、バイナリのダウンロード、ソースからのビルドについては、[user-docs/install.md](user-docs/en/install.md) を参照してください。

## Pi 連携

`pi install npm:@ygncode/pi-web@beta` を実行すると、次のコマンドが使えるようになります。

| コマンド | 機能 |
|---------|--------------|
| `/web` | 現在のセッションをブラウザで開く（SSH 対応: ブラウザを開かず URL のみ表示） |
| `/pi-web` | ステータス、バージョンの表示、サーバーの起動/停止/再起動、更新 |
| `/remote` | Tailscale 経由のリモートアクセス用の QR コードと URL を表示 |
| `/refresh` | リモートのブラウザから書き込まれた新しいメッセージをターミナルセッションに取り込む |

セッションの**自動タイトル付け**は pi-web 自体に組み込まれており、`/settings` ページで設定できます。**デフォルトでオン**になっており、セッションに自動的に名前を付けます。選択できる項目:

- **タイトルを付けるタイミング** — セッションごとに 1 回、または新しいメッセージごと（デフォルト）。
- **タイトル用モデル** — デフォルトは無料で即時に動作する**組み込みの単語ヒューリスティック（AI なし）**。より賢いモデル生成のタイトルにしたい場合は、モデル（例: 小型・高速なもの）を選択します。

また、このパッケージは pi-web バイナリを `~/.pi/agent/bin/pi-web` にインストールし、ログイン時の自動起動を設定します。

## ログイン時の自動起動

`pi install npm:@ygncode/pi-web@beta` コマンドは、これを自動的に設定します。

| OS | 仕組み |
|----|-----------|
| macOS | `~/Library/LaunchAgents/com.pi-web.plist` の launchd plist |
| Linux | `~/.config/systemd/user/pi-web.service` の systemd ユーザーサービス |
| Windows | `~/.config/pi-web/` 内の隠しスターターを起動する `HKCU` Run キーエントリ |

リモートアクセス用のトークンを設定するには、`~/.config/pi-web/env` を作成します。

```
PI_WEB_TOKEN=your-token-here
```

詳細（手動セットアップ、カスタムポート、非ループバックバインド）については、[user-docs/install.md](user-docs/en/install.md) を参照してください。

## 開発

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

通常のインストールと同じサービス、ポート、トークン、データを使用するため、Tailscale の URL はそのまま機能し続けます。バージョンは dev ビルドとして表示され（例: `v0.0.1-beta.40-3-gabc1234`）、アプリ内アップデーターは dev ビルドには手を付けません。最初の `make dev-install` では、リリースバイナリが `~/.pi/agent/bin/pi-web.release` として保持されます。後で `pi install npm:@ygncode/pi-web@beta`（または `/pi-web update`）を実行するとリリースバイナリに戻ります。自分のビルドに戻すには、もう一度 `make dev-install` を実行します。
