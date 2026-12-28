# pi に pi-web を操作させる

pi は、あなたの代わりに pi-web を使えます。どのセッションでも、やってほしいことを伝えるだけです。

- 「~/blog でセッションを開始して、今週の記事の下書きを頼んで。」
- 「シンガポール時間の午前2時に、バックアップを確認するスケジュールを追加して。」
- 「このセッションの名前を inbox triage に変えて。」
- 「全部のマシンで今何が動いてる？」
- 「これをノートに書いておいて。」

これは [pi パッケージ](install.md)に含まれるスキルで実現しています。pi が自分からこのスキルを使わない場合は、メッセージを `/skill:pi-web` で始めてください。

## コマンドラインツール

スキルは `pi-web-ctl` を使います。自分のスクリプトからも使えます。Python 3 と、実行中の pi-web が必要です。場所は `~/.pi/agent/bin` で、pi はここを認識していますが、あなたのターミナルは認識していないかもしれません。今のターミナルにこのフォルダーを追加するか、次の行を `~/.bashrc` か `~/.zshrc` に書いてください。

```bash
export PATH="$HOME/.pi/agent/bin:$PATH"
```

そのあと、次を実行します。

```bash
pi-web-ctl --help
pi-web-ctl session --help
pi-web-ctl session send --help
```

ヘルプに別の記載がない限り、出力は JSON です。

### セッション

```bash
pi-web-ctl session list --limit 5
pi-web-ctl session new --project ~/code/blog --message "Draft this week's post"
pi-web-ctl session send "blog post" --message "Make it shorter" --wait
pi-web-ctl session read "blog post" --last 4
```

セッションは、タイトル（一部でも可）、ID（先頭の数文字でも可）、または pi の中からなら `current` で指定できます。複数が一致する場合は、選べるように一覧が表示されます。

セッション同士の連携や、あるセッションから他のセッションを管理する方法は、別のページで説明しています: [セッションから他を管理](manage-sessions.md)。

`--wait` は返答を待って表示します。`--queue` は、現在の実行が終わってからメッセージを送ります。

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
```

## 実行前に確認されること

セッション、プロジェクト、テーマの削除、マシンの削除、pi-web の更新や再起動には `--yes` が必要です。スケジュールやコメントの削除には必要ありません。スキルは pi に対して、まさにその操作にあなたが同意した場合にだけこれを使うよう指示しています。

それでも pi は、使えるツールでできることなら何でも実行できます。`--yes` はミスを防ぐためのもので、あなたのコンピューターにアクセスできる人から守るものではありません。

## その他のエンドポイント

`pi-web-ctl api` は、あなたのトークンを使って HTTP API を直接呼び出します。

```bash
pi-web-ctl api GET /api/version
```

[エンドポイントの一覧](https://github.com/ygncode/pi-web/blob/main/docs/architecture/backend.md#http-handler-map)は、開発者向けドキュメントの一部です。バージョンによって変わることがあります。
