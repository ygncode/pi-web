# pi に pi-web を操作させる

pi は、あなたに代わって pi-web を使えます。どのセッションでも、やりたいことを伝えるだけです。

- 「~/blog でセッションを始めて、今週の記事の下書きを頼んで。」
- 「シンガポール時間の午前2時にバックアップを確認するスケジュールを追加して。」
- 「このセッションの名前を inbox triage に変えて。」
- 「全部のマシンで今何が実行中?」
- 「これをメモに書いておいて。」

これは [pi package](install.md) に含まれるスキルで実現しています。pi が自分でこのスキルを思いつかないときは、メッセージの先頭に `/skill:pi-web` を付けてください。

## コマンドラインツール

このスキルは `pi-web-ctl` を使っています。自分のスクリプトからも使えます。Python 3 と、実行中の pi-web が必要です。場所は `~/.pi/agent/bin` です。pi はこの場所を認識していますが、あなたのターミナルは認識していないかもしれません。今のターミナルだけで使うなら次の行を実行し、常に使うなら `~/.bashrc` か `~/.zshrc` に追記してください。

```bash
export PATH="$HOME/.pi/agent/bin:$PATH"
```

次に、以下を実行します。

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

セッションは、タイトル(またはその一部)、ID(またはその先頭の数文字)で指定できます。pi の中からなら `current` も使えます。複数が該当する場合は、候補の一覧が表示されるので、そこから選びます。

セッション同士の連携や、1つのセッションでほかのセッションを管理する方法は、別のページで説明しています: [セッションで他を管理](manage-sessions.md)。

`--wait` は回答を待って出力します。`--queue` は、現在の実行が終わってからメッセージを送ります。

### スケジュール

```bash
pi-web-ctl schedule create --name "Morning brief" --daily --hour 7 --timezone Europe/Berlin \
  --project ~/assistant --instructions "Read tasks.md and tell me what matters today."
pi-web-ctl schedule run "Morning brief"
pi-web-ctl schedule runs "Morning brief"
```

### 設定、テーマ、メモ

```bash
pi-web-ctl settings get
pi-web-ctl settings set theme nord
pi-web-ctl theme add forest --file forest.css --use
pi-web-ctl notes append --text "Ask Sam about the logo"
```

### ほかのマシン

`--machine NAME` を付けると、[ほかのマシン](machines.md)のいずれかでコマンドを実行できます。`--machine all` は `session list` と `project list` で使えます。

```bash
pi-web-ctl machine list
pi-web-ctl session list --machine homelab
pi-web-ctl project list --machine all
```

## 実行前に確認すること

セッション、プロジェクト、テーマの削除、マシンの登録解除、pi-web の更新や再起動には `--yes` が必要です。スケジュールやコメントの削除には必要ありません。スキルは pi に、あなたがまさにその操作に同意した後でのみ `--yes` を使うよう指示しています。

それでも pi は、ツールで許可されていることなら何でもできます。`--yes` が防ぐのは操作ミスであって、あなたのコンピューターにアクセスできる人ではありません。

## その他のエンドポイント

`pi-web-ctl api` は、あなたのトークンを使って HTTP API を直接呼び出します。

```bash
pi-web-ctl api GET /api/version
```

[エンドポイントの一覧](https://github.com/ygncode/pi-web/blob/main/docs/architecture/backend.md#http-handler-map)は、開発者向けドキュメントの一部です。内容はバージョンによって変わることがあります。
