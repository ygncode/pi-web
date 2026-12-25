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

[pi](https://pi.dev) コーディングエージェントを、スマートフォン、タブレット、ノートパソコンから操作できます。同じネットワーク内ならどこからでも、Tailscale 経由ならリモートからでも使えます。

完全な PWA なので、どのデバイスにもインストールしてネイティブアプリのように使えます。自分専用の AI ワークスペースと考えてください。Claude の Cowork に似ていますが、さまざまなモデルを使えます。複数のモデルとチャットしたり、スマートフォンからコーディングしたり、自分のマシン上で動く[パーソナルアシスタント](user-docs/en/personal-assistant.md)にしたりできます。

自分好みにカスタマイズしましょう。テーマやフォントを切り替えたり、自分の言語で使ったりできます。pi-web には複数の言語が同梱されており、独自の言語を追加することもできます。今後もさらに機能が増える予定ですが、肥大化することはありません。不要なものはすべて設定でオフにできます。

</div>

> [!WARNING]
> pi-web は現在 **beta** 版です。仕様の変更や不具合が発生することがあります！

> [!TIP]
> 初めての方は、**[ユーザーガイドを読む →](user-docs/en/README.md)** から機能の全体像、インストール手順、ヒントをご覧ください。（[他の言語 →](../README.md)）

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

- **pi** は動作しながら、会話の JSONL を `~/.pi/agent/sessions/` に書き込みます。
- **pi-web** は Go 製のサーバーで、これらのファイルを読み込んでブラウザに表示し、SSE でライブ更新を配信します。
- **pi --mode rpc** ワーカーは、ブラウザから開始されたチャットを処理します。セッションごとに 1 つ起動し、10 分間アイドル状態が続くと終了します。
- **fsnotify** はセッションディレクトリを監視し、新しい出力から数ミリ秒以内にブラウザをリロードさせます。
- **Tailscale Serve** は、localhost のサーバーを tailnet 上の HTTPS エンドポイントとして公開します。

## インストール

```bash
pi install npm:@ygncode/pi-web@beta
```

これだけです。環境に合ったバイナリのダウンロード、自動起動の設定、`/web`、`/pi-web`、`/remote`、`/refresh` コマンドの登録が行われます。

インストールが完了したら、ブラウザで `http://127.0.0.1:31415` を開きます。pi からは、`/web` を使うと現在のセッションをすぐにブラウザで開けます。マシンで Tailscale が動作している場合、pi-web は tailnet 上に HTTPS エンドポイントを自動的に公開します。pi から `/remote` を使うと、tailnet 上の任意のデバイスで使える QR コードと URL を取得できます。

> **macOS のリモートアクセス:** Tailscale を対話操作でインストールして開き、管理者プロンプトを承認してサインインします。その後、`/pi-web restart` を実行し、続けて `/remote` を実行します。

手動インストール、バイナリのダウンロード、ソースからのビルドについては、[user-docs/install.md](user-docs/en/install.md) を参照してください。

## 複数のマシン

1 つの pi-web から、Tailscale 経由で他のマシンの pi セッションも使えます。**設定 → マシン**で追加し、ヘッダーから切り替えます。[設定方法](user-docs/en/install.md#use-your-other-machines)を参照してください。

> [!WARNING]
> pi-web を使える人は誰でも、その pi-web に追加されたすべてのマシンでコマンドを実行できます。

## pi との連携

`pi install npm:@ygncode/pi-web@beta` を実行すると、次のコマンドが使えるようになります。

| コマンド | 機能 |
|---------|--------------|
| `/web` | 現在のセッションをブラウザで開く（SSH を検出した場合はブラウザを開かず、URL のみを表示） |
| `/pi-web` | ステータス、バージョン、バイナリのパスを表示、サーバーを起動/停止/再起動、アクセストークンを表示または設定、更新（`/pi-web help` でサブコマンドを一覧表示） |
| `/remote` | Tailscale 経由のリモートアクセス用の QR コードと URL を表示 |
| `/refresh` | リモートのブラウザから書き込まれた新しいメッセージをターミナルのセッションに取り込む |

セッションの**自動タイトル付け**は pi-web 本体に組み込まれており、`/settings` ページで設定します。**デフォルトで有効**になっており、セッションに自動で名前を付けます。次の項目を選択できます。

- **タイトルを付けるタイミング** — セッションごとに 1 回、または新しいメッセージのたび（デフォルト）。
- **タイトル用モデル** — デフォルトは、無料で即座に動作する**組み込みの単語ヒューリスティック（AI 不使用）**です。モデル（小型で高速なものなど）を選ぶと、より賢いタイトルをモデルが作成します。

このパッケージは、pi-web のバイナリを `~/.pi/agent/bin/pi-web` にインストールし、ログイン時の自動起動も設定します。

## ログイン時の自動起動

`pi install npm:@ygncode/pi-web@beta` コマンドを実行すると、自動的に設定されます。

| OS | 仕組み |
|----|-----------|
| macOS | `~/Library/LaunchAgents/com.pi-web.plist` の launchd plist |
| Linux | `~/.config/systemd/user/pi-web.service` の systemd ユーザーサービス |
| Windows | `~/.config/pi-web/` にある非表示のスターターを起動する `HKCU` の Run キーエントリ |

リモートアクセス用のトークンを設定するには、`~/.config/pi-web/env` を作成します。

```
PI_WEB_TOKEN=your-token-here
```

詳細（手動セットアップ、カスタムポート、ループバック以外へのバインド）については、[user-docs/install.md](user-docs/en/install.md) を参照してください。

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

通常のインストールと同じサービス、ポート、トークン、データを使うため、Tailscale の URL はそのまま使えます。バージョンは開発ビルドとして表示され（例: `v0.0.1-beta.40-3-gabc1234`）、アプリ内アップデーターは開発ビルドを更新しません。最初の `make dev-install` では、リリース版のバイナリが `~/.pi/agent/bin/pi-web.release` として保存されます。その後 `pi install npm:@ygncode/pi-web@beta`（または `/pi-web update`）を実行すると、リリース版のバイナリに戻ります。自分のビルドに切り替えるには、`make dev-install` をもう一度実行してください。
