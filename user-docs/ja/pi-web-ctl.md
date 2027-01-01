# pi から pi-web を操作する

pi はあなたの代わりに pi-web を操作できます。どのセッションでも、やりたいことをそのまま伝えてください。

- 「~/blog でセッションを開始して、今週の記事の下書きを頼んで。」
- 「シンガポール時間の午前 2 時にバックアップを確認するスケジュールを追加して。」
- 「このセッションの名前を『受信トレイの整理』に変えて。」
- 「全部のマシンで今何が実行中？」
- 「各マシンの負荷はどれくらい？」
- 「これをノートに書いておいて。」

これは、[pi パッケージ](install.md)に付属するスキルによって動作します。pi が自分からスキルを使わないときは、メッセージの先頭に `/skill:pi-web` を付けてください。

## コマンドラインツール

このスキルは `pi-web-ctl` を使います。自分のスクリプトからも使えます。Python 3 と、実行中の pi-web が必要です。ツールは `~/.pi/agent/bin` にあります。pi はこの場所を知っていますが、ターミナルからは見つからないことがあります。次の行を実行してこのターミナルにフォルダーを追加するか、`~/.bashrc` または `~/.zshrc` に書いてください。

```bash
export PATH="$HOME/.pi/agent/bin:$PATH"
```

続いて、次を実行します。

```bash
pi-web-ctl --help
pi-web-ctl session --help
pi-web-ctl session send --help
```

ヘルプに別の記載がある場合を除き、出力は JSON です。

### セッション

```bash
pi-web-ctl session list --limit 5
pi-web-ctl session new --project ~/code/blog --message "Draft this week's post"
pi-web-ctl session send "blog post" --message "Make it shorter" --wait
pi-web-ctl session read "blog post" --last 4
```

セッションは、タイトルまたはその一部、ID または ID の先頭の数文字で指定できます。pi の中からは `current` でも指定できます。複数のセッションが一致した場合は、候補の一覧が表示されるので、そこから選びます。

セッション同士の連携や、1 つのセッションで他のセッションを管理する方法は、別のページで説明しています: [セッションで他を管理](manage-sessions.md)。

`--wait` は、回答を待ってから表示します。`--queue` は、現在の実行が終わった時点でメッセージを送信します。

### スケジュール

```bash
pi-web-ctl schedule create --name "Morning brief" --daily --hour 7 --timezone Europe/Berlin \
  --project ~/assistant --instructions "Read tasks.md and tell me what matters today."
pi-web-ctl schedule run "Morning brief"
pi-web-ctl schedule runs "Morning brief"
```

### 設定、テーマ、ノート

```bash
pi-web-ctl settings get
pi-web-ctl settings set theme nord
pi-web-ctl theme add forest --file forest.css --use
pi-web-ctl notes append --text "Ask Sam about the logo"
```

### 他のマシン

[他のマシン](machines.md)でコマンドを実行するには、`--machine NAME` を付けます。`--machine all` は `session list` と `project list` で使えます。

```bash
pi-web-ctl machine list
pi-web-ctl session list --machine homelab
pi-web-ctl project list --machine all
pi-web-ctl machine usage all
```

`machine usage` は、CPU、メモリ、ディスクの空き容量を表示します。マシンの名前か `all` を指定してください。名前を省略すると、このコンピューターが対象になります。

## 実行前に確認が必要な操作

セッション、プロジェクト、テーマの削除、マシンの登録解除、pi-web の更新と再起動には `--yes` が必要です。スケジュールとコメントの削除には必要ありません。`--machine` を付けた場合、そのマシンで実行中のセッションや開いているターミナルがあると、更新は拒否されます。このとき該当するものが一覧表示されるので、セッションの停止には `--stop-sessions`、ターミナルの終了には `--end-terminals` を付けて、それぞれ同意します。スキルは pi に対し、あなたがまさにその操作に同意した後にだけ `--yes` を使うよう指示しています。

それでも pi は、自分のツールで可能なことは何でも実行できます。`--yes` が防ぐのは操作ミスであり、あなたのコンピューターにアクセスできる人からは保護できません。

## その他のエンドポイント

`pi-web-ctl api` は、あなたのトークンを使って HTTP API を直接呼び出します。

```bash
pi-web-ctl api GET /api/version
```

[エンドポイントの一覧](https://github.com/ygncode/pi-web/blob/main/docs/architecture/backend.md#http-handler-map)は、開発者向けドキュメントの一部です。内容はバージョンによって変わることがあります。
