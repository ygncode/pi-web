# ロードマップ

pi-web で予定していることと、以前に予定していてすでに完了したことをまとめています。日程は決まっていません。pi-web は空き時間に開発しています。

## 完了

以前このリストにあり、現在は pi-web に組み込まれている機能です。

| 機能 | 内容 |
|---|---|
| **ステアリング / キュー** ([#46](https://github.com/ygncode/pi-web/issues/46)) | pi の実行中に追加の指示を送ったり、次のターンに向けてメッセージをキューに入れたりできます。 |
| **スケジューラー** ([#44](https://github.com/ygncode/pi-web/issues/44)) | `/schedules` ページから、プロンプトを自動で実行するスケジュールを設定できます。毎日のスタンドアップ、朝のまとめ、定期的なタスクなどに使えます。 |
| **表示の既定値の設定** ([#48](https://github.com/ygncode/pi-web/issues/48)) | 思考、ツール、ツール出力を表示するかどうかを、すべてのセッションに共通で設定できます。 |
| **Git diff** ([#47](https://github.com/ygncode/pi-web/issues/47) の一部) | 作業ツリーのコミットしていない変更を、セッションの diff モーダルで確認し、レビューコメントを付けられます。 |
| **ファイル** ([#47](https://github.com/ygncode/pi-web/issues/47) の一部) | 右側のパネルで、プロジェクトのファイルを一覧から選んで読めます。 |
| **`/compact`** ([#41](https://github.com/ygncode/pi-web/issues/41)) | コンテキストのポップオーバーから、または `/compact` と入力して、長い会話を圧縮できます。ターミナルは不要です。 |
| **ショートカットのカスタマイズ** ([#43](https://github.com/ygncode/pi-web/issues/43)) | ほとんどのショートカットは、Settings で[好きなキー](keyboard-shortcuts.md#change-a-shortcut)に変更できます。 |

## 次の予定

| # | 機能 | 内容 |
|---|---|---|
| [#50](https://github.com/ygncode/pi-web/issues/50) | **Telegram と Discord のボット** | Telegram や Discord から pi とチャットできます。外出先でもパーソナルアシスタントとして使えます。 |
| [#49](https://github.com/ygncode/pi-web/issues/49) | **使用状況の把握** | セッションをまたいだトークン数の追跡、コストの見積もり、利用データの収集を行います。セッションメニューにあるセッションごとの内訳より広い範囲を扱います。 |

## 目標

pi-web は、誰にとっても pi を使いやすくするものでありたいと考えています。ターミナルを常に使っている開発者にも、ターミナルを一度も開かない人にもです。

## アイデアがある場合

コードを書く前に、[issue を作成してください](https://github.com/ygncode/pi-web/issues/new)。pi-web はまだ初期段階にあり、プルリクエストは事前に話し合ったものに限り歓迎します。
