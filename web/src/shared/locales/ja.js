// 日本語 — machine-drafted; missing keys fall back to English (en.js).
export default {
  // ── Common ──
  'common.cancel': 'キャンセル',
  'common.delete': '削除',
  'common.close': '閉じる',
  'common.closeNamed': '{name}を閉じる',
  'common.add': '追加',
  'common.done': '完了',
  'common.save': '保存',
  'common.saved': '保存しました',
  'common.search': '検索...',
  'common.settings': '設定',
  'common.userDocs': 'ユーザードキュメント',
  'common.telegram': 'コミュニティ Telegram',
  'common.version': 'バージョン',
  'common.back': '戻る',
  'common.copied': 'コピーしました',
  'common.copyFailed': 'コピーに失敗しました',

  // ── Start ──
  'start.failed': 'pi-web を起動できませんでした',
  'start.slow': '通常より時間がかかっています',
  'start.hint': '接続を確認してから、もう一度お試しください。',
  'start.retry': '再試行',

  // ── Sessions index ──
  'index.searchSessions': 'セッションを検索...',
  'index.sessionsCount': '{count} 件のセッション',
  'index.sessionCountOne': '1 件のセッション',
  'index.active': '実行中',
  'index.dateToday': '今日',
  'index.dateYesterday': '昨日',
  'index.datePrevious7Days': '過去7日間',
  'index.datePrevious30Days': '過去30日間',
  'index.dateOlder': 'それ以前',
  'index.newSession': '新しいセッション',
  'index.manageProjects': 'プロジェクトを管理',
  'index.startNewSession': '新しいセッションを開始',
  'index.sessionPathPlaceholder': '/path/to/project または ~/project',
  'index.manageProjectsTitle': 'プロジェクトを管理',
  'index.filterProjects': 'プロジェクトを絞り込む',
  'index.filterProjectsAllShown': 'すべてのプロジェクトが表示されています。',
  'index.searchProjects': 'プロジェクトを検索…',
  'index.deselectAll': 'すべて選択解除',
  'index.selectAll': 'すべて選択',
  'index.registerFolder': 'フォルダを登録',
  'index.loadingSessions': 'セッションを読み込み中…',
  'index.noSessions': '表示するセッションがありません',
  'index.noSessionsHint':
    'メニュー（⋯ → プロジェクトを管理）からプロジェクトを有効にすると、そのセッションが表示されます。',
  'index.noSessionsYet': 'まだセッションがありません',
  'index.closeManageProjects': '「プロジェクトを管理」を閉じる',
  'index.noProjectsMatch': '検索に一致するプロジェクトはありません。',
  'index.noProjectsFound': 'まだプロジェクトが見つかりません。',
  'index.removeProject': '削除',
  'index.enterPath': 'Please enter a path',
  'index.failedCreateSession': 'Failed to create session',
  'index.networkError': 'Network error',
  'index.failedLoadProjects': 'Failed to load projects',
  'index.failedUpdateProject': 'プロジェクトの更新に失敗しました',
  'index.failedRemoveProject': 'プロジェクトの削除に失敗しました',
  'index.filterOnDesc': 'チェックしたプロジェクトのみホームに表示されます。',
  'index.filterOffDesc':
    'すべてのプロジェクトを表示中。オンにするとチェックしたものだけ表示します。',

  // ── Insights ──
  // A page with statistics: how much pi was used on this computer. The four figures are
  // tokens, estimated cost, working time and sessions. 'insights.most' stands after the
  // highest value and says when that was: a date, a week, or a weekday and hour.
  // 'insights.others' is the last row of a list of models or projects.
  'insights.title': 'インサイト',
  'insights.period': '期間',
  'insights.days7': '7日間',
  'insights.days30': '30日間',
  'insights.days90': '90日間',
  'insights.allTime': '全期間',
  'insights.figure': '表示する指標',
  'insights.tokens': 'トークン',
  'insights.cost': '推定コスト',
  'insights.time': '稼働時間',
  'insights.sessions': 'セッション',
  'insights.chart': '{figure}の推移。矢印キーで各棒の値を確認できます。',
  'insights.weekOf': '{date}の週',
  'insights.most': '最高:{when}',
  'insights.tokensInput': '入力',
  'insights.tokensOutput': '出力',
  'insights.tokensCacheRead': 'キャッシュ読み取り',
  'insights.tokensCacheWrite': 'キャッシュ書き込み',
  'insights.costHint':
    '各モデルのAPI定価で計算した金額です。サブスクリプションの場合、この金額を支払うわけではありません。',
  'insights.timeHint':
    'piが応答やツールの実行に費やした時間です。同時に実行されたセッションの時間は合算されます。',
  'insights.sessionsHint':
    'piが作業したセッションの数です。1つのセッションが複数の日に数えられることがあります。',
  'insights.models': 'モデル',
  'insights.unknownModel': '不明なモデル',
  'insights.projects': 'プロジェクト',
  'insights.others': 'その他{count}件',
  'insights.hours': 'piが稼働する時間帯',
  'insights.largestSessions': '最大のセッション',
  'insights.loading': 'セッションを読み込んでいます。初回は少し時間がかかることがあります。',
  'insights.failed': 'セッションを集計できませんでした: {error}',
  'insights.empty': 'この期間にpiは使用されていません。',
  'insights.noPrice': 'この期間に使用されたモデルの価格情報がpiにありません。',
  'insights.noFigure': 'この期間のセッションには、この情報が記録されていません。',
  'insights.unreadable': 'pi-webが読み取れなかったため、集計に含まれていません:{count}',
  'insights.source':
    'このコンピューター上のセッションファイル(アーカイブ済みを含む)から集計しています。データが外部に送信されることはありません。',

  // ── Schedules ──
  // A schedule starts pi with a prompt at set times. Each start is a "run".
  // 'schedules.runs' is a noun: the button that opens the list of past runs, no
  // command and no number. If the noun alone is unclear, say "Run history".
  // 'schedules.runNow' is the command. 'schedules.active' and 'schedules.paused'
  // describe one schedule.
  'schedules.navTitle': 'スケジュール',
  'schedules.title': 'スケジュール',
  'schedules.new': '新しいスケジュール',
  'schedules.edit': '編集',
  'schedules.delete': '削除',
  'schedules.backToSessions': 'セッション',
  'schedules.loading': '読み込み中…',
  'schedules.emptyTitle': 'スケジュールはまだありません',
  'schedules.emptyHint': 'スケジュールを作成して、pi をタイマーで自動実行しましょう。',
  'schedules.active': '有効',
  'schedules.paused': '一時停止中',
  'schedules.next': '次回',
  'schedules.last': '前回',
  'schedules.runNow': '今すぐ実行',
  'schedules.starting': '開始中…',
  'schedules.pause': '一時停止',
  'schedules.resume': '再開',
  'schedules.runs': '実行履歴',
  'schedules.noRuns': '実行履歴はまだありません',
  'schedules.runError': 'エラー',
  'schedules.openSession': 'セッションを開く',
  'schedules.runStarted': '開始しました…',
  'schedules.confirmDelete': 'スケジュール「{name}」を削除しますか？',
  'schedules.confirmDeleteMessage':
    'スケジュールとその実行履歴は削除されます。すでに作成済みのセッションは残ります。この操作は取り消せません。',
  'schedules.editorTitle': 'スケジュールエディター',
  'schedules.editTitle': 'スケジュールを編集',
  'schedules.saving': '保存中…',
  'schedules.deleting': '削除中…',
  'schedules.fieldName': '名前',
  'schedules.namePlaceholder': '毎日のスタンドアップダイジェスト',
  'schedules.fieldInstructions': '指示',
  'schedules.instructionsPlaceholder': '各実行で pi に何をさせますか？',
  'schedules.fieldProject': 'プロジェクトディレクトリ',
  'schedules.projectPlaceholder': '/path/to/project（デフォルト: home）',
  'schedules.fieldModel': 'モデル',
  'schedules.modelDefault': 'デフォルト（pi が選択）',
  'schedules.modelClear': 'クリア',
  'schedules.modelSearch': 'モデルを検索…',
  'schedules.modelNone': '一致するモデルがありません',
  'schedules.fieldThinking': '思考レベル',
  'schedules.thinkingDefault': 'デフォルト',
  'schedules.fieldFrequency': '頻度',
  'schedules.fieldMinute': '分（0–59）',
  'schedules.fieldTime': '時刻',
  'schedules.fieldWeekday': '曜日',
  'schedules.fieldCron': 'cron 式',
  'schedules.cronHint': '標準の5フィールド cron: 分 時 日 月 曜日',
  'schedules.fieldTimezone': 'タイムゾーン',
  'schedules.fieldEnabled': '有効',
  'schedules.errNameRequired': '名前は必須です',
  'schedules.errInstructionsRequired': '指示は必須です',
  'schedules.errCronRequired': 'cron 式が必要です',
  'schedules.freq_manual': '手動のみ',
  'schedules.freq_hourly': '毎時',
  'schedules.freq_daily': '毎日',
  'schedules.freq_weekdays': '平日',
  'schedules.freq_weekly': '毎週',
  'schedules.freq_custom': 'カスタム（cron）',
  'schedules.freqManual': '手動のみ',
  'schedules.freqHourlyAt': '毎時 :{minute} 分',
  'schedules.freqDailyAt': '毎日 {time}',
  'schedules.freqWeekdaysAt': '平日 {time}',
  'schedules.freqWeeklyAt': '{day} {time}',
  'schedules.weekday0': '日曜日',
  'schedules.weekday1': '月曜日',
  'schedules.weekday2': '火曜日',
  'schedules.weekday3': '水曜日',
  'schedules.weekday4': '木曜日',
  'schedules.weekday5': '金曜日',
  'schedules.weekday6': '土曜日',

  // ── Command palette ──
  'palette.listSessions': 'セッション一覧',
  'palette.closeSearch': '検索を閉じる',
  'palette.actions': 'アクション',
  'palette.newSession': '新しいセッション',
  'palette.noSessionsFound': 'セッションが見つかりません',
  'palette.failedLoadSessions': 'セッションを読み込めませんでした',

  // ── Session viewer ──
  'session.back': 'セッション',
  'session.toggleTree': 'セッションツリーを切り替え',
  'session.new': '新規',
  'session.thinking': '思考',
  'session.newSession': '新しいセッションを開始',
  'session.toggleScratchpad': 'スクラッチパッドを切り替え',
  'session.actions': 'セッションの操作',
  'session.activityView': 'アクティビティ',
  'session.activityViewTitle': 'アクティビティ表示のオン/オフを切り替え ({key})',
  'session.activityViewHelp': '{key} アクティビティ表示のオン/オフ',
  'session.loading': 'セッションを読み込み中…',
  'session.notFound': 'セッションが見つかりません',
  'session.loadFailed': 'セッションの読み込みに失敗しました',
  'session.missingId': 'セッション ID がありません',
  'session.backToSessions': 'セッションに戻る',
  'session.hideSidebar': 'サイドバーを隠す',
  'session.closeTree': 'セッションツリーを閉じる',
  'session.closeSidebar': 'サイドバーを閉じる',
  'session.sidebarTabs': 'セッションサイドバー',
  'session.projectsTab': 'プロジェクト',
  'session.sessionsTab': 'セッション',
  'session.outlineTab': 'アウトライン',
  'session.projectsStatus': '{loaded} / {total} プロジェクト',
  'session.searchProjectSessions': 'プロジェクトのセッションを検索…',
  'session.sessionsPageStatus': '{start}–{end} / {total} セッション',
  'session.previousSessionsPage': '前のセッションページ',
  'session.nextSessionsPage': '次のセッションページ',
  'session.currentProject': '現在のプロジェクト',
  'session.browsingProject': '閲覧中のプロジェクト',
  'session.switchProject': 'プロジェクトを切り替え',
  'session.loadingProjects': 'プロジェクトを読み込み中…',
  'session.projectActive': 'プロジェクトにアクティブなセッションがあります',
  'session.runFinishedUnseen': '完了 — 開いて確認',
  'session.projectSessions': '{project} のセッション',
  'swarm.questions': 'このセッションが開始したセッションからの質問',
  'swarm.position': '{count} 件中 {position} 件目',
  'swarm.recommends': 'pi のおすすめ',
  'swarm.ownWords': '自分の言葉で回答',
  'swarm.yourAnswer': 'あなたの回答',
  'swarm.sendAnswer': '送信',
  'swarm.answerSent': '{name} に送信しました',
  'swarm.alreadyAnswered': 'この質問はすでに回答済みです',
  'swarm.answerFailed': '回答を送信できませんでした: {error}',
  'swarm.title': 'スウォーム',
  'swarm.new': '新しいスウォーム',
  'swarm.newHint':
    'このセッションはスウォームのリードになり、作業の一部を任せるために他のセッションを開始できます。そのためのルールは最初のメッセージと一緒に送信されます。',
  'swarm.readRules': 'ルールを確認・変更',
  'swarm.rules': 'スウォームのルール',
  'swarm.rulesLead': 'リード向けのルール',
  'swarm.rulesLeadHint':
    '新しいスウォームで、最初のメッセージの前に挿入されます。自分の判断で別のセッションを開始したセッションにも適用されます。',
  'swarm.rulesNode': 'リードが開始するセッション向けのルール',
  'swarm.rulesNodeHint': '各セッションのタスクの前に挿入されます。',
  'swarm.rulesWords':
    '{names} は pi-web が自動的に埋めます。スウォームには開始時のルールが最後まで適用されます。テキストの内容にかかわらず、上限は常に有効です。',
  'swarm.rulesOriginal': '元の内容に戻す',
  'swarm.reportsWait': 'このスウォームの報告はあなたの操作を待っています',
  'swarm.reportsWaitWhy':
    'あなたがこのスウォームで最後にメッセージを書いてから、報告によって {runs} 回の実行が開始されました。現在待機中: {count} 件。ボタンを押すかメッセージを書くと再開します。',
  'swarm.goOn': '続行',
  'swarm.reports': 'リードへの報告…',
  'swarm.reportsTitle': '「{name}」への報告',
  'swarm.reportsOn':
    'オン: このスウォームのセッションが終了すると、その最後の回答が、そのセッションを開始したセッションに送られます。報告が届くたびに、受け取ったセッションが 1 回実行され、トークンを消費します。オフにしても、すでに待機中の報告は届きます。',
  'swarm.reportsOff':
    'オフ: このスウォームのセッションが終了しても、どこにも通知されません。報告をオンにすると、その最後の回答が、開始元のセッションに送信されます。報告のたびに開始元のセッションが 1 回実行され、トークンを消費します。',
  'swarm.reportsTurnOff': 'オフにする',
  'swarm.reportsTurnOn': 'オンにする',
  'swarm.lead': 'スウォームのリード',
  'swarm.idleOne': '1 件が待機中',
  'swarm.idle': '{count} 件が待機中',
  'session.searchOutline': 'アウトラインを検索…',
  'session.projectUnavailable': 'このセッションにはプロジェクトディレクトリがありません。',
  'session.noProjectSessions': 'このプロジェクトにセッションが見つかりません。',
  'session.noMatchingProjectSessions': '一致するセッションがありません。',
  'session.filterDefault': '既定',
  'session.filterNoTools': 'ツールなし',
  'session.filterUser': 'ユーザー',
  'session.filterLabeled': 'ラベル付き',
  'session.filterAll': 'すべて',
  'session.filterDefaultTitle': '設定エントリを隠す',
  'session.filterNoToolsTitle': '既定（ツール結果を除く）',
  'session.filterUserTitle': 'ユーザーメッセージのみ',
  'session.filterLabeledTitle': 'ラベル付きエントリのみ',
  'session.filterAllTitle': 'すべて表示',
  'session.resizeTree': 'セッションツリーのサイドバーをリサイズ',
  'session.labelEntry': 'Add or edit label',
  'session.copyMessage': 'メッセージをコピー',
  'session.fromSession': 'セッション「{name}」からの送信',
  'session.labelInput': 'Label',
  'session.removeLabel': 'Remove label',
  'session.labelPrompt': 'Label (empty to remove):',
  'session.confirmForkTitle': 'このメッセージから分岐しますか？',
  'session.confirmForkMessage':
    'このメッセージまでの会話を含む新しいセッションが開きます。このセッションはそのまま残ります。',
  'session.earlierMessages': '以前のメッセージ',
  'session.showingLatestMessages': '最新 {shown} / {total} 件のメッセージを表示中。',
  'session.loadEarlierCount': '以前の {count} 件を読み込む',
  'session.loadingEarlier': '読み込み中…',
  'session.loadEarlierFailed': '読み込み失敗: {error}',
  'session.outlineLoadFailed': 'これらのメッセージを読み込めませんでした: {error}',
  'session.labelSaveFailed': 'Failed to save label',
  'session.labelBlocked': 'pi はまだ書き込み中です。完了してからラベルを設定してください。',

  // ── Session command menu ──
  'menu.searchSessions': 'セッションを検索',
  'menu.rename': '名前を変更',
  'menu.fork': 'フォーク',
  'menu.clone': 'クローン',
  'menu.resumeTerminal': 'ターミナルで再開',
  'menu.diff': '差分',
  'menu.modelUsage': 'モデル使用量',
  'menu.renamePrompt': 'セッションの名前を変更',
  'menu.renamed': '名前を変更しました',
  'menu.forkFailed': 'フォークに失敗しました',
  'menu.noUserMessagesToFork': 'フォークするユーザーメッセージがありません',
  'menu.loadMessagesFailed': 'メッセージの読み込みに失敗しました',
  'menu.cloneFailed': 'クローンに失敗しました',
  'menu.notImplemented': 'まだ実装されていません',

  // ── Sidebar row actions + archive ──
  'sidebar.archive': 'アーカイブ',
  'sidebar.archiveAction': 'アーカイブする',
  'sidebar.unarchive': 'アーカイブを解除',
  'sidebar.rename': '名前を変更',
  'sidebar.delete': '削除…',
  'sidebar.moreActions': 'その他の操作',
  'sidebar.archived': 'アーカイブ済み',
  'sidebar.unarchived': 'アーカイブから復元',
  'sidebar.deleted': '削除済み',
  'sidebar.actionFailed': '操作に失敗しました',
  'sidebar.someFailed': '{total}件中{failed}件のセッションを変更できませんでした',
  'sidebar.confirmDeleteTitle': '「{name}」を削除しますか？',
  'sidebar.confirmDeleteSession':
    'セッションとその会話全体は完全に削除されます。この操作は取り消せません。',
  'sidebar.confirmDeleteProject':
    'このプロジェクトのすべてのセッションは完全に削除されます。この操作は取り消せません。',
  'sidebar.archiveLoading': 'アーカイブを読み込み中…',
  'sidebar.archiveLoadFailed': 'アーカイブの読み込みに失敗しました',
  'sidebar.archiveEmpty': 'まだアーカイブされたものはありません。',
  'sidebar.noProject': '（プロジェクトなし）',

  // ── Diff review modal ──
  'diff.title': 'Diff',
  'diff.loading': '差分を読み込み中…',
  'diff.timeout': '差分がタイムアウトしました。もう一度お試しください。',
  'diff.empty': 'コミットされていない変更はありません',
  'diff.notRepo': 'Git リポジトリではありません',
  'diff.changes': '変更',
  'diff.split': '2 列',
  'diff.unified': '1 列',
  'diff.more': 'その他',
  'diff.commentPlaceholder': 'コメントを入力…',
  'diff.save': '保存',
  'diff.cancel': 'キャンセル',
  'diff.delete': '削除',
  'diff.edit': '編集',
  'diff.sendOne': '1 件のコメントを送信',
  'diff.sendMany': '{count} 件のコメントを送信',
  'diff.reviewSubmitted': 'レビューをチャットに追加しました',
  'diff.saveFailed': 'コメントの保存に失敗しました',
  'diff.savingComment': 'コメントを保存中…',
  'diff.line': '{line} 行目',
  'diff.lines': '{start}～{end} 行目',
  // Beside the line numbers of a comment on the version before the change.
  'diff.oldVersion': '変更前',
  'diff.draft': '下書き',
  'diff.finishDrafts': '先に下書きを保存するかキャンセルしてください',
  'diff.commentsFailed': '保存済みのコメントを読み込めませんでした。',
  'diff.savedComments': '保存済みのコメント',
  'diff.strandedComments': '変更箇所以外のコメント ({count})',
  'diff.truncated': '差分が大きすぎるため、変更されたファイルをすべて表示できません。',
  'diff.explainFile': 'ファイルを説明',
  'diff.explainLines': '選択した行を説明',
  'diff.explainHint':
    '行番号を選択すると、ファイルの一部だけを説明できます。「説明」を使うとコードがモデルに送信されます。',
  'diff.explainSends': '「説明」を使うとコードがモデルに送信されます。',
  'diff.explanation': '説明',
  'diff.lineExplanation': '選択した行の説明',
  'diff.explaining': 'モデルに問い合わせ中…',
  'diff.explainTooLarge':
    '一度に説明するにはコードが多すぎます。選択する行を減らして、もう一度お試しください。',
  'diff.explainUnavailable':
    '選択範囲にテキストがないか、ファイルに機密情報が含まれている可能性があります。',
  'diff.showExplanation': '説明を表示',
  'diff.explainFailed':
    '説明を取得できませんでした。もう一度試すか、設定でモデルを変更してください。',
  'diff.explanationStale': 'この説明の作成後に差分が変更されました。',
  // Between two changes. A click shows these lines.
  'diff.unchangedLine': '変更のない 1 行',
  'diff.unchangedLines': '変更のない {count} 行',
  'diff.unfold': 'これらの行を表示',
  'diff.unfoldChanged':
    'このファイルはその間に変更されました。ウィンドウを閉じて、もう一度開いてください。',
  'diff.unfoldFailed': 'このファイルの他の行を表示できません。',
  'diff.collapseAll': 'すべて折りたたむ',
  'diff.expandAll': 'すべて展開',
  'diff.collapseFile': 'ファイルを折りたたむ',
  'diff.expandFile': 'ファイルを展開',
  'diff.allInOne': 'すべてのファイルを 1 ページに表示',
  'diff.files': '変更されたファイル',
  // "Seen" marks a file the user has finished reading.
  'diff.seenCount': '{total} 件中 {seen} 件を確認済み',
  'diff.lessImportant': '重要度が低いと思われるファイル',
  'diff.markSeen': '確認済み: {file}',
  'diff.commentCount': 'コメント: {count}',
  'diff.backToList': '一覧に戻る',
  'diff.previousFile': '前のファイル',
  'diff.nextFile': '次のファイル',
  'diff.seenNext': '確認済みにして次のファイルへ',
  'diff.done': '完了',
  'diff.markAsSeen': '確認済みにする',
  'diff.markAsNotSeen': '未確認にする',
  'diff.nextChange': '次の変更',
  'diff.previousChange': '前の変更',
  'diff.changePosition': '変更 {current} / {total}',
  // What happened to the file.
  'diff.typeChanged': '変更あり',
  'diff.typeNew': '新規',
  'diff.typeDeleted': '削除済み',
  'diff.typeRenamed': '名前変更',
  'diff.renamedOnly': '{path} から名前が変更されました。内容は同じです。',
  'diff.nowExecutable': '内容は同じですが、ファイルをプログラムとして実行できるようになりました。',
  'diff.notExecutable': '内容は同じですが、ファイルをプログラムとして実行できなくなりました。',
  'diff.noText': 'このファイルはバイナリまたは空のため、表示できるテキストがありません。',

  // ── Terminal ──
  'terminal.title': 'ターミナル',
  'terminal.tab': 'シェル {number}',
  'terminal.new': '新しいターミナル',
  'terminal.end': 'ターミナルを終了',
  'terminal.endTitle': 'シェル {number} を終了しますか？',
  'terminal.endMessage': 'シェルと、その中で実行中のプログラムが停止します。',
  'terminal.endFailed': 'ターミナルを終了できませんでした: {error}',
  'terminal.hide': 'ターミナルを隠す（実行は継続します）',
  'terminal.maximize': '最大化',
  'terminal.restore': '縮小',
  'terminal.resize': 'ターミナルのサイズを変更',
  'terminal.addToChat': 'チャットに追加',
  'terminal.selectHint': '単語を長押しするとテキストを選択できます。',
  'terminal.copy': 'コピー',
  'terminal.paste': '貼り付け',
  'terminal.pasteBlocked': 'ブラウザがクリップボードの読み取りを許可しませんでした。',
  'terminal.keys': '追加キー',
  'terminal.left': '左矢印',
  'terminal.right': '右矢印',
  'terminal.up': '上矢印',
  'terminal.down': '下矢印',
  'terminal.empty': '{folder} で実行中のターミナルはありません。',
  'terminal.noOutput': 'まだ出力はありません。',
  'terminal.reconnecting': '接続が切れました。再接続中…',
  'terminal.otherWindow': '別のウィンドウに合わせたサイズになっています。',
  'terminal.useThisSize': 'このウィンドウに合わせる',
  'terminal.endedAway': 'このターミナルは終了しました。',
  'terminal.endedEarly': 'シェルは起動直後に終了しました（コード {code}）。',
  'terminal.loadFailed': 'ターミナルを読み込めませんでした。',
  'terminal.tryAgain': '再試行',
  'terminal.startFailed': 'ターミナルを起動できませんでした: {error}',
  'terminal.noFolder': 'フォルダー {folder} は存在しません。',
  'terminal.limit':
    '{count} 個のターミナルが実行中で、上限に達しています。先にどれかを終了してください。実行中の場所: {folders}',
  'terminal.openLinkTitle': 'このリンクを開きますか？',
  'terminal.openLink': '開く',

  // ── Right sidebar ──
  'sidebar.scratchpad': 'スクラッチパッド',
  'sidebar.annotations': '注釈',
  'sidebar.artifacts': 'アーティファクト',

  // Words inside the file editor (CodeMirror): its search panel and diff.
  'codeEditor.find': '検索',
  'codeEditor.replace': '置換',
  'codeEditor.next': '次へ',
  'codeEditor.previous': '前へ',
  'codeEditor.all': 'すべて',
  'codeEditor.matchCase': '大文字と小文字を区別',
  'codeEditor.regexp': '正規表現',
  'codeEditor.byWord': '単語単位',
  'codeEditor.replaceOne': '置換',
  'codeEditor.replaceAll': 'すべて置換',
  'codeEditor.close': '閉じる',
  'codeEditor.goToLine': '行へ移動',
  'codeEditor.go': '移動',
  'codeEditor.currentMatch': '現在の一致',
  'codeEditor.onLine': '行',
  'codeEditor.replacedMatches': '{count} 件の一致を置換しました',
  'codeEditor.replacedMatchOnLine': '{line} 行目の一致を置換しました',
  'codeEditor.unchangedLines': '変更のない {count} 行',
  'codeEditor.moreLines': 'さらに {count} 行',
  'codeEditor.controlCharacter': '制御文字',
  'codeEditor.selectionDeleted': '選択範囲を削除しました',
  'codeEditor.foldedCode': '折りたたまれたコード',
  'codeEditor.unfold': '展開',
  'codeEditor.to': '～',
  'projectFiles.title': 'ファイル',
  'projectFiles.all': 'すべてのファイル',
  'projectFiles.changes': '変更',
  'projectFiles.changedFiles': '変更されたファイル',
  'projectFiles.root': 'セッションフォルダー',
  'projectFiles.search': 'ファイル名とパスを検索',
  'projectFiles.results': '検索結果',
  'projectFiles.ignored': '無視されたファイルを表示',
  'projectFiles.refresh': 'ファイルを再読み込み',
  'projectFiles.review': '差分をレビュー',
  'projectFiles.preview': 'ファイルの内容（読み取り専用）',
  'projectFiles.loading': 'ファイルを読み込み中…',
  'projectFiles.limited':
    '一部のファイルのみ表示しています。フォルダーを開くか、検索条件を絞り込んでください。',
  'projectFiles.noMatches': '一致するファイルはありません。',
  'projectFiles.emptyFolder': 'このフォルダーに表示できるファイルはありません。',
  'projectFiles.emptyFile': 'このファイルは空です。',
  'projectFiles.listError': 'ファイル一覧を取得できませんでした。再読み込みしてください。',
  'projectFiles.previewError':
    'このファイルを開けませんでした。移動または削除された可能性があります。',
  'projectFiles.deleted': 'このファイルは削除されました。削除された内容は差分で確認できます。',
  'projectFiles.large': '1 MiB を超えるファイルはプレビューできません。',
  'projectFiles.binary': 'ここに表示できるのはテキストファイルのみです。',
  'projectFiles.sensitive':
    'このファイルには認証情報が含まれている可能性があるため、内容は表示されません。',
  'projectFiles.modified': '変更済み',
  'projectFiles.conflict': '競合',
  'projectFiles.edit': '編集',
  'projectFiles.resumeEdit': '編集を再開',
  'projectFiles.editorInput': 'ファイルの内容',
  'projectFiles.editUnchanged': '未保存の変更はありません',
  'projectFiles.drafts': '未保存の下書き',
  'projectFiles.unsavedDraft': '未保存の下書き',
  'projectFiles.draftRestored': '下書きを復元しました',
  'projectFiles.saving': '保存中…',
  'projectFiles.editSaved': 'ディスクに保存しました',
  'projectFiles.changedAfterSave':
    'このファイルは保存後に再び変更されました。最新の内容を表示するには、プレビューを再読み込みしてください。',
  'projectFiles.saveError': '保存を確認できませんでした。入力したテキストはここに残っています。',
  'projectFiles.editTooLarge': '1 MiB を超えるファイルは保存できません。',
  'projectFiles.editUnavailable':
    'このファイルはここでは保存できなくなりました。下書きのコピーは引き続き可能です。',
  'projectFiles.draftUnavailable':
    'このブラウザーに下書きを保持できませんでした。ページを離れる前にテキストを保存またはコピーしてください。',
  'projectFiles.editConflict': 'ディスク上のファイルが変更されました。下書きはここに残っています。',
  'projectFiles.viewDisk': 'ディスク上のバージョンを表示',
  'projectFiles.overwriteDisk': 'ディスク上のバージョンを上書き',
  'projectFiles.discardDraft': '下書きを破棄',
  'projectFiles.confirmDiscard': 'このファイルの未保存の編集内容を破棄しますか？',
  'projectFiles.manage': '管理',
  'projectFiles.showAs': 'ファイルの表示方法',
  'projectFiles.tabEdit': '編集',
  'projectFiles.tabCode': 'コード',
  'projectFiles.tabPreview': 'プレビュー',
  'projectFiles.tabChanges': '変更',
  'projectFiles.indentMode': 'インデント方式',
  'projectFiles.indentSpaces': 'スペース: {size}',
  'projectFiles.indentTabs': 'タブ: {size}',
  'projectFiles.wrapMode': '行の折り返し',
  'projectFiles.noWrap': '折り返しなし',
  'projectFiles.softWrap': 'ソフト折り返し',
  'projectFiles.diffError': '変更を表示できませんでした。',
  'projectFiles.editorLoadError':
    'エディターを読み込めませんでした。接続を確認してからもう一度「編集」を押すか、pi-web が更新された場合はページを再読み込みしてください。',
  'projectFiles.keyHint':
    '{save} で保存します。{tab} でインデントします。{tab} で次へ移動するには、先に {esc} を押すか、{focus} で切り替えてください。',
  'projectFiles.escapeArmed':
    '{tab} を押すとテキストから離れます。もう一度 {esc} を押すと閉じます。',
  'projectFiles.newFile': '新規ファイル',
  'projectFiles.newFolder': '新規フォルダー',
  'projectFiles.renameEntry': '名前を変更',
  'projectFiles.deleteEntry': '削除',
  'projectFiles.deleteFile': 'ファイルを削除',
  'projectFiles.deleteFolder': 'フォルダーを削除',
  'projectFiles.deleteFileConfirm': 'このファイルを完全に削除しますか？',
  'projectFiles.deleteFolderConfirm': 'このフォルダーを完全に削除しますか？',
  'projectFiles.deleteEmptyOnly': '削除できるのは空のフォルダーのみです。',
  'projectFiles.nameExists': '同じ名前のファイルまたはフォルダーが既に存在します。',
  'projectFiles.folderNotEmpty': 'このフォルダーは空ではありません。何も削除されていません。',
  'projectFiles.entryChanged':
    'この項目はディスク上で変更されました。「管理」を閉じて開き直してから、もう一度お試しください。',
  'projectFiles.protectedFolder':
    'このフォルダーには保護された項目が含まれているか、すべてを確認できませんでした。',
  'projectFiles.nameRefused': 'この名前またはパスは「ファイル」では使用できません。',
  'projectFiles.actionUnsupported': 'このファイルシステムは、この操作を安全に実行できません。',
  'projectFiles.actionsOff': 'このマシンでは「ファイル」での編集がオフになっています。',
  'projectFiles.actionUnconfirmed':
    '明確な応答が返ってこなかったため、操作が実行されたかどうかは不明です。',
  'projectFiles.actionUnconfirmedList': '一覧には現在の状態が表示されています。',
  'projectFiles.finishEntryDraft':
    'この項目の名前を変更または削除する前に、ここにある下書きを保存または破棄してください。',
  'projectFiles.action-create-file': '{path} を作成しました',
  'projectFiles.action-create-folder': '{path} を作成しました',
  'projectFiles.action-rename': '名前を {path} に変更しました',
  'projectFiles.action-delete': '{path} を削除しました',
  'sidebar.howArtifactsWork': 'アーティファクトの仕組み',
  'sidebar.expandPanel': 'パネルを展開',
  'sidebar.hidePanel': 'パネルを隠す',
  'sidebar.scratchpadPlaceholder': 'プロジェクトのメモ、スクラッチパッド、タスクを記入...',
  'sidebar.resizeScratchpad': 'スクラッチパッドのサイドバーをリサイズ',
  'scratchpad.edit': '編集',
  'scratchpad.preview': 'プレビュー',
  'scratchpad.replaced':
    '古い pi-web のページまたは pi-web-ctl によって、このメモのテキストが上書きされました。元のテキストは保存されています。',
  'scratchpad.replacedFailed': '読み込めませんでした。もう一度お試しください。',
  'scratchpad.showReplaced': 'テキストを表示',
  'scratchpad.conflict':
    'このメモは、ここと別の場所で同時に変更されました。両方のテキストがマークで区切られて残っています。必要な部分を残し、マークを削除してください。',

  // ── Activity view ──
  // What an AI agent did or is doing, as short labels without a subject: "Read
  // auth.js" is the past tense, not an instruction. {object} is a command, a file
  // name or a tool name and may stand anywhere. The phrases from
  // 'activity.commandsOne' to 'activity.toolUsesMany' are joined into one line
  // ("ran 4 commands, read 2 files"), so they start in lowercase.
  'activity.stepsTitle': 'ステップ',
  'activity.stepsEmpty':
    'チャット内のエージェント作業の行をクリックすると、そのステップが表示されます。',
  'activity.working': '作業中…',
  'activity.thought': '思考',
  'activity.running': '{object} を実行中',
  'activity.ran': '{object} を実行',
  'activity.runningNothing': 'コマンドを実行中',
  'activity.ranNothing': 'コマンドを実行',
  'activity.searching': '{object} を検索中',
  'activity.searched': '{object} を検索',
  'activity.searchingNothing': '検索中',
  'activity.searchedNothing': '検索',
  'activity.reading': '{object} を読み取り中',
  'activity.read': '{object} を読み取り',
  'activity.readingNothing': 'ファイルを読み取り中',
  'activity.readNothing': 'ファイルを読み取り',
  'activity.editing': '{object} を編集中',
  'activity.edited': '{object} を編集',
  'activity.editingNothing': 'ファイルを編集中',
  'activity.editedNothing': 'ファイルを編集',
  'activity.writing': '{object} を書き込み中',
  'activity.wrote': '{object} を書き込み',
  'activity.writingNothing': 'ファイルを書き込み中',
  'activity.wroteNothing': 'ファイルを書き込み',
  'activity.listing': '{object} を一覧表示中',
  'activity.listed': '{object} を一覧表示',
  'activity.listingNothing': 'フォルダーを一覧表示中',
  'activity.listedNothing': 'フォルダーを一覧表示',
  'activity.using': '{object} を使用中',
  'activity.used': '{object} を使用',
  'activity.commandsOne': 'コマンドを {count} 件実行',
  'activity.commandsMany': 'コマンドを {count} 件実行',
  'activity.searchesOne': '{count} 回検索',
  'activity.searchesMany': '{count} 回検索',
  'activity.filesReadOne': 'ファイルを {count} 件読み取り',
  'activity.filesReadMany': 'ファイルを {count} 件読み取り',
  'activity.filesEditedOne': 'ファイルを {count} 件編集',
  'activity.filesEditedMany': 'ファイルを {count} 件編集',
  'activity.filesWrittenOne': 'ファイルを {count} 件書き込み',
  'activity.filesWrittenMany': 'ファイルを {count} 件書き込み',
  'activity.foldersListedOne': 'フォルダーを {count} 件一覧表示',
  'activity.foldersListedMany': 'フォルダーを {count} 件一覧表示',
  'activity.toolUsesOne': '{tool} を使用',
  'activity.toolUsesMany': '{tool} を {count} 回使用',
  'activity.join': '{first}、{next}',
  'activity.stepsOne': '{count} ステップ',
  'activity.stepsMany': '{count} ステップ',
  'activity.failuresOne': '{count} 件失敗',
  'activity.failuresMany': '{count} 件失敗',
  'activity.imagesOne': '{count} 件の画像',
  'activity.imagesMany': '{count} 件の画像',
  'activity.failed': '失敗',
  'activity.cancelled': 'キャンセル',
  'activity.interrupted': '中断',
  'activity.noResult': '結果なし',
  'activity.timedOut': 'タイムアウト',
  'activity.exitCode': '終了コード {code}',
  'activity.milliseconds': '{count}ミリ秒',
  'activity.seconds': '{count}秒',
  'activity.minutes': '{minutes}分{seconds}秒',
  'activity.hours': '{hours}時間{minutes}分',
  'activity.command': 'コマンド',
  'activity.input': '入力',
  'activity.output': '出力',
  'activity.content': '内容',
  'activity.changes': '変更内容',
  'activity.copyBlock': '{name}をコピー',
  'activity.showAll': 'すべて表示',
  'activity.showAllLines': '全 {count} 行を表示',
  'activity.showLess': '折りたたむ',
  'activity.copyLink': 'このステップへのリンクをコピー',
  'activity.fork': 'このステップからセッションをフォーク',

  // ── Chat composer ──
  'composer.placeholder': 'この pi セッションを続ける…',
  'composer.send': '送信',
  'composer.queueHint': '現在の応答の後に送信するようキューに追加(Ctrl+Enter で今すぐ誘導)',
  'composer.removeQueued': 'キュー内のメッセージを削除',
  'composer.queueActive': 'キュー',
  'composer.queuePaused': 'キュー一時停止',
  'composer.queueQueuedCount': 'キュー待ち',
  'composer.queueSteeringCount': '誘導中',
  'composer.pause': '一時停止',
  'composer.resume': '再開',
  'composer.queuePauseHint': '再開するまでキュー内のメッセージを保留します',
  'composer.queueResumeHint': '現在の応答が終了したら、キュー内のメッセージを自動送信します',
  'composer.queueAria': '保留中のメッセージ',
  'composer.steerTag': '誘導中',
  'composer.extensionStatus': 'ステータス',
  'composer.extensionStatusAria': '拡張機能のステータス',
  'composer.extensionStatusTitle': '拡張機能のステータス',
  'composer.extensionStatusHint':
    '拡張機能が setStatus で公開する行です。消去すると、テキストが変わるまでその行は非表示になります。作業は停止しません。',
  'composer.extensionStatusClear': '消去',
  'composer.extensionStatusClearAll': 'すべて消去',
  'composer.extensionStatusJustNow': '今',
  'composer.extensionStatusMinutes': '{count}分',
  'composer.extensionStatusHours': '{count}時間',
  'composer.extensionStatusDays': '{count}日',
  'composer.queueNavigate': '移動',
  'composer.queueEdit': '編集',
  'composer.queueDelete': '削除',
  'composer.queueSendNow': '今すぐ送信',
  'composer.queueExit': '終了',
  'composer.queueImageCount': '添付画像: {count}',
  'composer.queuePauseFailed': 'キューを一時停止できませんでした: {error}',
  'composer.queueResumeFailed': 'キューを再開できませんでした: {error}',
  'composer.queueAddFailed': 'メッセージをキューに入れられませんでした: {error}',
  'composer.queueSavedLocally': '自動送信',
  'composer.queueSavedLocallyHint':
    'キュー内のメッセージはサーバーに保存され、ワーカーが待機中になると自動的に送信されます — ブラウザを閉じても',
  'composer.cancel': 'キャンセル',
  'composer.idle': '待機中',
  'composer.unavailable': '利用不可',
  'composer.attachPhotos': '写真を添付',
  'composer.attachmentText': '選択したテキスト',
  'composer.viewAttachment': '選択したテキストを表示',
  'composer.removeAttachment': '添付を削除',
  'composer.expand': 'エディタを展開',
  'composer.searchModels': 'モデルを検索…',
  'composer.refreshModels': 'pi からモデル一覧を再読み込み',
  'composer.noModels': 'pi に利用可能なモデルがありません',
  'composer.noModelsHint':
    'pi で /login を使ってプロバイダーにログインしてください。拡張機能でモデルを追加している場合は、必要なプログラムを pi-web が見つけられること(~/.config/pi-web/env の PATH)と、そのプログラムにログインしていることを確認してください。その後、この一覧を再読み込みしてください。',
  'composer.switchModel': 'モデルを切り替え',
  'composer.switchEffort': '強度を切り替え',
  'composer.modelPlaceholder': 'モデル',
  'composer.copyPath': 'クリックしてパスをコピー',
  'composer.focusShortcut': '{key} でフォーカス',
  'composer.cancelRunning': '実行中の応答をキャンセル',
  'composer.cancelExternalRun':
    'このセッションは pi-web の外（たとえばターミナル）で実行中です。そちらで停止してください。',
  'composer.queuedBehindExternalRun':
    'キュー待ち: このセッションはターミナルで実行中です。その実行が終了するとメッセージが送信されます。',
  'composer.contextDetails': 'クリックして詳細を表示',
  'composer.contextUsageAria': 'コンテキスト使用量、詳細を表示',
  'composer.contextUnknownAfterCompaction':
    'コンパクション直後はコンテキストサイズが不明です。次の応答で再計測されます。',
  'composer.contextEstimatedAfterCompaction':
    'コンパクション後は約 {used} / {limit} トークンです（pi の推定値）。次の応答で再計測されます。',
  'composer.compact': 'コンテキストをコンパクション',
  'composer.compacting': 'コンパクション中…',
  'composer.compactingStatus': 'コンパクション中',
  'composer.scheduleStartError': 'このスケジュール実行は開始されませんでした: {error}',
  'composer.sendError': 'pi は最後のメッセージを受け付けませんでした: {error}',
  'composer.jobLeft':
    'バックグラウンドジョブの実行中でしたが、2 時間作業がなかったため pi を終了しました。ジョブは引き続き実行される可能性がありますが、pi を再開させることはできなくなりました。pi をもう一度起動するには、メッセージを送信してください。',
  'composer.compactStarted': 'コンテキストをコンパクション中…',
  'composer.compactDone': 'コンテキストをコンパクションしました',
  'composer.compactDoneWithSizes':
    'コンテキストをコンパクションしました: {before} → 約 {after} トークン',
  'composer.compactNothing': 'コンパクションする内容がありません: このセッションはまだ小さすぎます',
  'composer.compactAlready':
    'すでにコンパクション済みです: 前回のコンパクション以降に新しい内容はありません',
  'composer.compactTimedOut': 'コンパクションが長引いたため停止しました',
  'composer.compactCancelled': 'コンパクションをキャンセルしました',
  'composer.compactFailed': 'コンパクションに失敗しました: {error}',
  'composer.compactNoDetail': '詳細なし',
  'composer.compactBlockedRunning':
    '現在の応答が終わるまで待ってから、コンパクションしてください。',
  'composer.compactBlockedExternal':
    'このセッションはターミナルで実行中です。ターミナルでコンパクションするか、実行が終わるまでお待ちください。',
  'composer.autoCompactDone': 'pi がコンテキストを自動で圧縮しました',
  'composer.autoCompactDoneWithSizes':
    'pi がコンテキストを自動で圧縮しました: {before} → 約{after}トークン',
  'composer.autoCompactFailed': '自動圧縮に失敗しました: {error}',
  'composer.compactCommandDescription':
    'コンテキストを圧縮します。要約に残す内容の指示を追加できます。',
  'composer.compactNoImages':
    '/compact では画像を送信できません。画像を削除するか、先に送信してください。',
  'composer.compactNoAttachments':
    '/compact では選択したテキストを送信できません。添付ファイルを削除するか、先に送信してください。',
  'composer.compactAlreadyRunning': '圧縮はすでに実行中です。完了してからもう一度お試しください。',
  'composer.compactShortcutUnavailable':
    '表示できるコンテキスト使用量はまだありません。コンパクト化するには /compact と入力してください。',
  'composer.cancelCompaction': 'コンパクションをキャンセル',
  'composer.reloadCommandDescription':
    'このセッションの pi を、現在の MCP サーバー、拡張機能、スキルで起動し直します。',
  'composer.reloadNoAttachments':
    '/reload には添付ファイルを含められません。添付ファイルを削除するか、先に送信してください。',
  'composer.reloaded': '再読み込みしました。このセッションでは pi の現在の設定が使用されます。',
  'composer.reloadBlocked': '現在の応答が終了するのを待ってから、再読み込みしてください。',
  'command.mode': 'コマンドとして実行されます。',
  'command.modeShared': '出力は次のメッセージと一緒に pi に渡されます。',
  'command.modeNotShared': 'pi には表示されません。',
  'command.sendAsMessage': 'メッセージとして送信',
  'command.messageMode': 'メッセージとして送信されます。実行はされません。',
  'command.changeToCommand': 'コマンドに変更',
  'command.mayHaveRun':
    '応答がありませんでした。すでに実行された可能性があります。先に確認してください。',
  'command.run': 'コマンドを実行',
  'command.status': 'コマンド実行中',
  'command.running': '実行中…',
  'command.stop': 'コマンドを停止',
  'command.stopShort': '停止',
  'command.stopping': '停止中…',
  'command.stopped': '停止しました',
  'command.stoppedBeforeStart': '開始前に停止しました',
  'command.stopFailed': 'コマンドを停止できませんでした: {error}',
  'command.exitCode': '終了コード {code}',
  'command.failed': 'コマンドを実行できませんでした: {error}',
  'command.noOutput': '出力なし',
  'command.notShared': 'これは pi には表示されません',
  'command.showEarlier': '以前の行を表示 ({count})',
  'command.showAll': 'すべての出力を表示',
  'command.showLess': '表示を減らす',
  'command.truncated': '出力の末尾のみが保持されています。',
  'command.truncatedWithPath': '出力の末尾のみが保持されています。全文: {path}',
  'command.truncatedWithError':
    '出力の末尾のみが保持されています。残りは保存できませんでした: {error}',
  'command.noAttachments':
    'コマンドには添付ファイルを付けられません。添付ファイルを削除するか、メッセージとして送信してください。',
  'command.alreadyRunning': '別のコマンドがすでに実行中です。先に停止してください。',
  'command.blockedCompacting': 'コンテキストを圧縮中です。完了してからコマンドを実行してください。',
  'command.blockedExternal':
    'このセッションはターミナルで実行中です。そのターミナルでコマンドを実行するか、実行が終了してからお試しください。',
  'command.needsUpdate':
    'このマシンでコマンドを実行するには、より新しい pi-web が必要です。先に更新してください。',
  'command.blocksThis': 'コマンドを実行中です。停止するか、完了するまでお待ちください。',
  'composer.compactCannotCancel':
    'この pi のバージョンではコンパクションをキャンセルできません（pi 0.85.0 以降が必要です）。完了までお待ちください。',
  'composer.queuedBehindCompaction':
    'キューに追加しました: コンパクションが終わるとメッセージが送信されます。',
  'composer.pathCopied': 'パスをコピーしました',
  'composer.stopNoAnswer':
    '停止への応答がまだありません。これから届く可能性があります。他の pi-web タブを閉じると改善することがあります。',
  'composer.machineOffline':
    '送信されませんでした: {name} はオフラインです。入力したテキストはそのまま残っています。',
  'composer.draftWasBeingSent':
    'このメッセージの送信中に接続が切断されました。再送信する前に、メッセージが届いていないことを確認してください。',
  'composer.draftImagesLost': '保持できなかった画像: {count}。もう一度添付してください。',

  // ── Settings ──
  'settings.notSaved': '保存されませんでした。今のところ、このブラウザでのみ使用されます。',
  'settings.tooManyChanges':
    '保存されませんでした。今日の変更回数が多すぎます。今のところ、このブラウザでのみ使用されます。明日もう一度お試しください。',
  'settings.title': '設定',
  'settings.appearance': '外観',
  'settings.theme': 'テーマ',
  'settings.themeHint': 'このインスタンスを指すすべてのブラウザに適用されます。',
  'settings.greetings': '季節のあいさつ',
  'settings.greetingsHint':
    'お正月などの特別な日に、短いあいさつを表示します。一度だけ表示され、その後は邪魔になりません。',
  'settings.themeDark': 'ダーク',
  'settings.themeLight': 'ライト',
  'settings.themeCustom': 'カスタム',
  'settings.userThemes': '自分のテーマ',
  'settings.userThemesHint':
    '独自のカラーテーマを追加できます。各テーマは下のフォルダー内の CSS ファイルです。自分でそこに置いたファイルは、次にページを読み込んだときに表示されます。',
  'settings.userThemesEmpty': '自分のテーマはまだありません。',
  'settings.userThemeAdd': 'テーマを追加',
  'settings.userThemeEditTitle': '「{name}」を編集',
  'settings.userThemeEdit': '編集',
  'settings.userThemeEditNamed': '{name} を編集',
  'settings.userThemeRemove': '削除',
  'settings.userThemeRemoveNamed': '{name} を削除',
  'settings.userThemeUse': '使用',
  'settings.userThemeUseNamed': '{name} を使用',
  'settings.userThemeActive': '使用中',
  'settings.userThemeName': '名前',
  'settings.userThemeNameHint': '小文字の英字、数字、ハイフンで 32 文字以内。',
  'settings.userThemeCss': 'CSS',
  'settings.userThemeCssHint':
    'セレクター [data-theme="{name}"] にスタイルを指定してください。省略した設定には、ダークのデフォルト値が使われます。',
  'settings.userThemeConfirmRemove': 'テーマ「{name}」を削除しますか？',
  'settings.userThemeConfirmRemoveMessage':
    'CSS ファイルは削除されます。この操作は元に戻せません。',
  'settings.interfaceFont': 'インターフェースのフォント',
  'settings.interfaceFontHint': 'アプリ UI のフォント — メニュー、リスト、ヘッダー。',
  'settings.contentFont': 'コンテンツのフォント',
  'settings.contentFontHint':
    'レンダリングされたメッセージ本文のフォント。コードはコードフォントを使用します。',
  'settings.codeFont': 'コードのフォント',
  'settings.codeFontHint': 'コード、コマンド、ツール出力に使うフォントです。',
  'settings.interfaceFontSize': 'インターフェースの文字サイズ',
  'settings.interfaceFontSizeHint': 'アプリ UI テキストのサイズ（px）。',
  'settings.contentFontSize': 'コンテンツの文字サイズ',
  'settings.contentFontSizeHint': 'レンダリングされたメッセージテキストのサイズ（px）。',
  'settings.fontBuiltIn': '組み込み',
  'settings.fontInstalled': 'インストール済み',
  'settings.fontDetectUnsupported':
    'このブラウザーではインストール済みフォントを一覧できません。カスタム…を使用してください。',
  'settings.fontDetectDenied': 'インストール済みフォントを読み取れませんでした（権限拒否）。',
  'settings.fontActions': 'アクション',
  'settings.fontTheme': 'テーマに従う',
  'settings.fontMono': '等幅',
  'settings.fontSystem': 'システム',
  'settings.fontSans': 'サンセリフ',
  'settings.fontSerif': 'セリフ',
  'settings.fontDetect': 'インストール済みフォントを検出…',
  'settings.fontCustomOption': 'カスタム…',
  'settings.fontFamilyPlaceholder': 'フォントファミリー名',

  'settings.language': '言語',
  'settings.languageHint': 'アプリ インターフェースの言語。変更するとページが再読み込みされます。',
  'settings.customLanguages': 'カスタム言語',
  'settings.customLanguagesHint':
    '言語を JSON として追加または上書きします — { "code", "label", "strings": { … } } の配列です。欠けているキーは英語にフォールバックします。「英語キーをコピー」で開始テンプレートを取得し、「保存して適用」を押してください。',
  'settings.copyEnglishKeys': '英語キーをコピー',
  'settings.saveApply': '保存して適用',

  'settings.sessionsList': 'セッション一覧',
  'settings.spinnerStyle': 'スピナーのスタイル',
  'settings.spinnerStyleHint': '実行中のセッションの横に表示されるアニメーション。',
  'settings.showBtw': '一覧に btw チャットを表示',
  'settings.showBtwHint':
    '使い捨ての btw メモチャットをセッション一覧に含めます。既定では非表示です。',

  'settings.diffReview': '差分レビュー',
  'settings.explanationModel': '説明用モデル',
  'settings.explanationModelHint':
    '「説明」は、あなたが求めたときに、表示中の変更またはマークした行だけを送信します。チャットが送信されることはありません。',
  'settings.explanationChatModel': 'チャットモデル',
  'settings.sessionTitles': 'セッションのタイトル',
  'settings.autoTitle': 'タイトルを自動生成',
  'settings.autoTitleHint': '最初のメッセージから pi-web に自動でセッションを命名させます。',
  'settings.whenToTitle': 'タイトルを付けるタイミング',
  'settings.whenToTitleHint':
    'セッションに一度タイトルを付けるか、焦点の変化に合わせて更新します。',
  'settings.titleOnce': 'セッションごとに1回',
  'settings.titleEachTurn': '新しいメッセージごと',
  'settings.titleModel': 'タイトル用モデル',
  'settings.titleModelHint':
    '組み込みは無料で即時の単語ヒューリスティック（AI なし）です。より賢いタイトルにはモデルを選択してください — 小さく高速なものが理想的です。',
  'settings.titleBuiltin': '組み込みヒューリスティック（AI なし）',

  'settings.sessionDisplay': 'セッション表示',
  'settings.activityView': 'アクティビティ表示',
  'settings.activityViewHint':
    '一連の思考とツール呼び出しを、チャット内で1行にまとめて表示します。行をクリックするとステップを確認できます。',
  'settings.activityViewNote': 'これがオンの間、次の3つの設定は無効になります。',
  'settings.thinkingExpanded': '思考をデフォルトで表示',
  'settings.thinkingExpandedHint':
    '有効にすると、セッション読み込み時にモデルの思考が展開されます。ヘッダーからセッションごとに切り替えることもできます。',
  'settings.toolsVisible': 'ツール呼び出しをデフォルトで表示',
  'settings.toolsVisibleHint':
    '無効にすると、ツール呼び出しと圧縮表示がセッション読み込み時に非表示になります — 小さな画面で便利です。',
  'settings.toolOutputsExpanded': 'ツール出力をデフォルトで展開',
  'settings.toolOutputsExpandedHint':
    '有効にすると、ツール出力ブロックが折りたたみではなく展開された状態で読み込まれます。',
  'settings.terminalLive': 'pi-web の実行をターミナルにライブ表示',
  'settings.terminalLiveHint':
    'このマシンのターミナル pi でもセッションを開いている場合、pi-web の回答のストリーミングをその入力欄の上に表示します。次回ターミナルがセッションを開いたときに有効になります。',

  'settings.filesEdit': '「ファイル」での編集を許可',
  'settings.filesEditHint':
    '「ファイル」タブから、このマシンのセッションフォルダー内のテキストファイルを保存できるようにします。',
  'settings.groupShared': 'すべてのマシン',
  'settings.groupPerMachine': 'マシンごと',
  'settings.machineOptions': 'その他のマシンのオプション',
  'settings.machineUnavailable': '現在これらの設定は変更できません: {status}。',
  'settings.machineLoadFailed': '{name} から設定を読み込めませんでした: {error}',
  'settings.machineSaveFailed': '{name} に保存できませんでした: {error}',
  'settings.defaultModel': 'デフォルトのモデル',
  'settings.defaultModelHint': 'このマシンの新しいセッションは、このモデルで開始されます。',
  'settings.defaultThinking': 'デフォルトの思考レベル',
  'settings.defaultThinkingHint': 'モデルが対応している場合に使用されます。',
  'settings.piDefault': 'pi 自体のデフォルト',
  'settings.systemUsage': 'CPU とメモリの使用状況を表示',
  'settings.systemUsageHint':
    'セッションが動作しているマシンの情報はメッセージ欄の下に、各マシンの情報は検索パレットとマシンメニューに表示されます。2 秒ごとに更新されます。',
  'settings.systemUsageWebsiteHint':
    '検索パレットとマシンメニューで、いずれかが開いている間、各マシンについて表示します。',
  'settings.touchFocus': 'スマートフォンとタブレットでメッセージ入力欄にフォーカスする',
  'settings.touchFocusHint':
    'セッションを開いたときに、カーソルをメッセージ入力欄に置きます。その際、キーボードでチャットが隠れることがあります。',

  'usage.cpu': 'CPU',
  'usage.memory': 'メモリ',
  'usage.title': '{name} の CPU とメモリの使用状況',

  'settings.artifacts': 'アーティファクト',
  'settings.showArtifacts': 'アーティファクトパネルを表示',
  'settings.showArtifactsHint':
    'エージェントが書いたファイルや大きなコードブロックを右サイドバーのタブに表示します。オフのときはタブが非表示になります。',
  'settings.includeFilter': '含めるフィルター',
  'settings.includeFilterHint':
    'カンマ区切りのグロブ（例：*.md, *.html, artifacts/**）。一致するファイルのみ表示します。空にするとすべて表示します。フィルターを設定すると、散在するチャットのコードスニペットも非表示になります。',

  'settings.terminal': 'ブラウザ内のターミナル',
  'settings.terminalHint':
    'この pi-web が動作しているコンピューター上で、セッションのフォルダーに本物のシェルを開きます。開いたときにのみ起動します。オフにすると、開いているすべてのターミナルが終了します。',
  'settings.terminalAccessHint':
    'この pi-web を使える人は全員、ターミナルも使えます。pi 内で設定した制限はターミナルには適用されません。',

  'settings.notifications': '通知',
  'settings.notifyReady': '応答が準備できたら通知',
  'settings.notifyReadyHint': 'チャットが完了すると音を鳴らし、通知を表示します。',
  'settings.notifyUnsupported': 'このブラウザでは通知を表示できません。',
  'settings.notifyBlocked': 'このブラウザは、このアドレスからの通知をブロックしています。',
  'settings.notifyOffTitle': 'すべてのデバイスで通知をオフにしますか？',
  'settings.notifyOffMessage':
    'この設定はすべてのデバイスで共有されます。もう一度オンにするには、通知を許可しているブラウザを使用してください。',
  'settings.notifyOffConfirm': 'オフにする',
  'settings.notifyAllMachines':
    'すべてのマシンが対象です。ほかのマシンからの通知には、そのマシン名が表示されます。',
  // Adding pi-web to the home screen or dock of the device. In quotes: names of menu
  // entries of iOS and of Safari on a Mac; use the ones Apple uses in the language.
  'settings.installApp': 'アプリとしてインストール',
  'settings.installAppHint': '専用のアイコンとウィンドウで開き、ブラウザのバーは表示されません。',
  'settings.installAppButton': 'インストール',
  'settings.installAppShareMenu':
    '共有をタップし、「ホーム画面に追加」を選択します。iPhone や iPad では、通知はアプリ内でのみ機能します。アプリ側でオンにしてください。',
  'settings.installAppFileMenu':
    'Safari で「ファイル」メニューを開き、「Dockに追加」を選択します(macOS 14 以降)。',
  'settings.doneSound': '完了音',
  'settings.doneSoundHint': '応答が準備できたときに鳴る音。',

  'settings.catGatekeeper': 'ネコの門番',
  'settings.catEnable': 'ネコの門番を有効化',
  'settings.catEnableHint': '休む時間になるとネコが現れます。',
  'settings.catFocus': '集中時間（分）',
  'settings.catFocusHint': 'ネコが現れるまでの中断のない作業時間。',
  'settings.catBreak': '休憩時間（分）',
  'settings.catBreakHint': 'ネコがあなたを遠ざける時間。',
  'settings.catBedtime': '就寝時刻',
  'settings.catBedtimeHint': 'ネコがおやすみを言う時刻。',
  'settings.catWakeup': '起床時刻',
  'settings.catWakeupHint': 'ネコがあなたを再び迎え入れる時刻。',
  'settings.catSleep': '睡眠リマインダー（分）',
  'settings.catSleepHint': '眠そうなネコがロックするまで留まる時間。',

  'previews.title': 'プレビュー',
  'previews.name': '実行中のアプリのプレビュー',
  'previews.hint':
    '開発サーバーなど、pi-web と同じコンピューターで動作しているアプリをブラウザで開きます。',
  'previews.access':
    'お使いのすべてのデバイスで開けますが、Tailscale ネットワーク内で、かつ pi-web にサインインしている場合に限られます。',
  'previews.localOnly':
    'そのコンピューターでのみ開けます。他のデバイスで開くには、Tailscale とアクセストークンが必要です。',
  'previews.openNow': '現在開いているプレビュー',
  'previews.empty': 'プレビューはまだありません。アプリが動作しているポートを入力してください。',
  'previews.port': 'ポート',
  'previews.add': '追加',
  'previews.untitled': 'ポート {port} のアプリ',
  'previews.running': 'ポート {port} で実行中',
  'previews.stopped': '停止中、ポート {port}',
  'previews.open': '開く',
  'previews.openNamed': '{name} を開く',
  'previews.close': '閉じる',
  'previews.closeNamed': '{name} を閉じる',
  'previews.closeAll': 'すべて閉じる',
  'previews.choose': 'アプリ',
  'previews.another': '別のアプリ…',
  'previews.reload': '再読み込み',
  'previews.newTab': '新しいタブで開く',
  'previews.loading': '{name} を開いています…',
  'previews.emptyTitle': '実行中のアプリをここに表示',
  'previews.stoppedTitle': '{name} は実行されていません',
  'previews.stoppedText':
    'ポート {port} から応答がありません。アプリが起動すると、すぐにここに再び表示されます。',
  'previews.ask': 'pi に起動を依頼',
  'previews.askText': 'ポート {port} でアプリを起動してください。',
  'previews.end': 'プレビューを閉じる',
  'previews.openPreview': 'プレビューを開く',
  'previews.grabbing': '{name} がキーボード入力を奪い続けたため、表示を停止しました。',
  'previews.showAgain': '再表示',
  'previews.errorOff': 'プレビューはオフになっています。',
  'previews.errorBadPort': '1 から 65535 までのポートを入力してください。',
  'previews.errorOwnPort':
    'このポートは pi-web が使用しています。アプリのポートを入力してください。',
  'previews.errorNoPort': '開いているプレビューが多すぎます。先にいずれかを閉じてください。',
  'previews.errorAddress': 'Tailscale がこのアプリにアドレスを割り当てられませんでした: {error}',

  'settings.mcpServers': 'MCP サーバー',
  'settings.mcpIntro':
    'Model Context Protocol サーバーは pi に追加のツールを提供します。これらはユーザーレベルのサーバーで、すべてのプロジェクトで利用できます。',
  'settings.mcpApplyHint':
    '変更は新しいセッションに適用されます。すでに実行中のセッションでは /reload を送信してください。',
  'settings.mcpConfigError': 'このファイルは手動で修正されるまでここでは編集できません: {error}',
  'settings.mcpEmpty': 'MCP サーバーはまだありません。',
  'settings.mcpIncomplete': 'コマンドまたは URL がありません',
  'settings.mcpAdd': 'サーバーを追加',
  'settings.mcpAddTitle': 'MCP サーバーを追加',
  'settings.mcpEditTitle': '「{name}」を編集',
  'settings.mcpEdit': '編集',
  'settings.mcpEditNamed': '{name} を編集',
  'settings.mcpRemove': '削除',
  'settings.mcpRemoveNamed': '{name} を削除',
  'settings.mcpEnabled': '有効',
  'settings.mcpEnabledNamed': '{name} を有効にする',
  'settings.mcpConfirmRemove': 'MCP サーバー「{name}」を削除しますか？',
  'settings.mcpConfirmRemoveMessage':
    'そのエントリは mcp.json から削除されます。保存された OAuth サインインは保持されます。',
  'settings.mcpName': '名前',
  'settings.mcpNameHint': '英字、数字、_、- のみ使用できます。',
  'settings.mcpTransport': 'タイプ',
  'settings.mcpTransportStdio': 'ローカルコマンド（stdio）',
  'settings.mcpTransportHttp': 'リモート URL（streamable HTTP）',
  'settings.mcpCommand': 'コマンド',
  'settings.mcpCommandHint':
    'シェルのコマンドラインではなく、1 つの実行ファイルを指定します。引数は下に入力してください。',
  'settings.mcpArgs': '引数',
  'settings.mcpArgsHint': '1 行に 1 つの引数。',
  'settings.mcpEnv': '環境変数',
  'settings.mcpHeaders': 'ヘッダー',
  'settings.mcpPairsHint':
    '1 行に 1 つの KEY=VALUE。環境変数を読み取るには ${NAME} を使用します。保存されたリテラル値は ******** と表示されます。値を保持するにはそのままにしておいてください。',
  'settings.mcpBadPair': 'KEY=VALUE が必要ですが、「{line}」が指定されました',
  'settings.mcpCwd': '作業ディレクトリ',
  'settings.mcpUrl': 'URL',
  'settings.mcpUrlHint':
    'streamable HTTP エンドポイント。通常は /mcp で終わります。レガシーの SSE エンドポイントはサポートされていません。',
  'settings.mcpDescription': '説明',
  'settings.mcpDescriptionHint':
    'サーバーが提供する機能についての一文。pi がツールを見つけるのに役立ちます。',
  'settings.mcpExposure': 'ツールの公開',
  'settings.mcpExposureDefault': 'デフォルト（codemode）',
  'settings.mcpExposureHint':
    'codemode: スクリプトから呼び出されます。deferred: ツール検索で読み込まれます。direct: 常にモデルに宣言されます。hidden: 到達できません。',
  'settings.mcpKeptFields': 'このエントリの他の設定はそのまま保持されます: {fields}',

  'settings.about': '概要',
  'settings.docs': 'ドキュメント',
  'settings.docsHint': 'pi-web のガイドとアーキテクチャドキュメント。',
  'settings.openDocs': 'ドキュメントを開く',
  'settings.github': 'GitHub',
  'settings.githubHint': 'pi-web が役立ったら、リポジトリに ⭐ を付けてください。',
  'settings.starGithub': 'GitHub でスターを付ける',
  'settings.sponsor': 'スポンサー',
  'settings.sponsorHint': '作者をスポンサーして pi-web の継続的な開発を支援してください。',
  'settings.becomeSponsor': 'スポンサーになる',

  // ── Keyboard shortcuts modal ──
  'shortcuts.title': 'キーボードショートカット',
  'shortcuts.searchPlaceholder': 'ショートカットを検索...',
  'shortcuts.searchAria': 'キーボードショートカットを検索',
  'shortcuts.empty': '一致するショートカットが見つかりません',
  'shortcuts.catGeneral': '一般',
  'shortcuts.catComposer': 'チャットエディター',
  'shortcuts.catVim': 'Vim ナビゲーション',
  'shortcuts.diffNote': 'Diff ウィンドウ内',
  'shortcuts.scratchpadNote': 'スクラッチパッドがアクティブのとき',
  'shortcuts.editNotes': 'スクラッチパッドを編集',
  'shortcuts.previewNotes': 'スクラッチパッドをプレビュー',
  'shortcuts.vimNote': 'チャット入力欄が非アクティブのとき',
  'shortcuts.searchSessions': 'セッションを検索',
  'shortcuts.toggleSidebar': 'サイドバー（ツリー）を切り替え',
  'shortcuts.newSession': '新しいセッション',
  'shortcuts.toggleTheme': 'テーマを切り替え（ダーク/ライト）',
  'shortcuts.toggleTerminal': 'ターミナルの表示を切り替え',
  'shortcuts.toggleHelp': 'ショートカットのヘルプを切り替え',
  'shortcuts.focusInput': 'チャット入力欄にフォーカス',
  'shortcuts.cycleThinking': '思考モードを切り替え',
  'shortcuts.switchModel': 'モデルを選択/切り替え',
  'shortcuts.compact': 'コンテキストをコンパクト化（Enter で確定）',
  'shortcuts.submit': 'メッセージを送信(pi の作業中はキューに追加)',
  'shortcuts.steer': '現在の応答を誘導',
  'shortcuts.scrollDown': '下にスクロール',
  'shortcuts.scrollUp': '上にスクロール',
  'shortcuts.scrollTop': '一番上にスクロール',
  'shortcuts.scrollBottom': '一番下にスクロール',
  'shortcuts.noteOutsideInput': '入力欄の外',
  'shortcuts.noteInsideInput': '入力欄の中',
  'shortcuts.noteInSearch': 'セッション検索内',
  'shortcuts.openSettings': '設定を開く',
  'shortcuts.catToggles': '表示と非表示',
  'shortcuts.toggleActivity': 'アクティビティ表示のオン/オフを切り替え',
  'shortcuts.toggleThinking': '思考を表示/非表示',
  'shortcuts.toggleTools': 'ツール呼び出しを表示/非表示',
  'shortcuts.toggleToolOutputs': 'ツール出力を展開/折りたたむ',
  'shortcuts.settingsHint':
    'ショートカットを選択し、キーボードで新しいキーを押してください。Escape でキャンセルします。',
  'shortcuts.loadFailed': 'ショートカットを読み込めなかったため、現在は変更できません。',
  'shortcuts.pressKeys': 'キーを押してください…',
  'shortcuts.change': '{action}: {keys}。ショートカットを変更',
  'shortcuts.reset': '{action}: {keys} にリセット',
  'shortcuts.resetTo': '{keys} にリセット',
  'shortcuts.resetAll': 'すべてのショートカットをリセット',
  'shortcuts.resetAllTitle': 'すべてのショートカットをリセットしますか？',
  'shortcuts.resetAllMessage': '変更したショートカットはすべてデフォルトに戻ります。',
  'shortcuts.taken': '{keys} はすでに「{action}」で使用されています。',
  'shortcuts.reserved': '{keys} は別の用途で必要です。他のキーを選んでください。',
  'shortcuts.needsCommand': '{key} を押しながら、文字、数字、または記号のキーを押してください。',
  'shortcuts.needsSingleKey':
    'Ctrl、⌘、Alt を使わずに、文字、数字、または記号のキーを 1 つ押してください。',
  'shortcuts.browserKeys':
    '一部のブラウザーは {example} などのキーを独自に使用します。ショートカットが機能しない場合は、他のキーを選んでください。',

  // ── Git footer (branch + PR actions) ──
  'git.createPr': 'PR を作成',
  'git.createDraftPr': 'ドラフト PR を作成',
  'git.createPrManually': 'PR を手動で作成',
  'git.viewPr': 'PR を表示',
  'git.mergePr': 'PR をマージ',
  'git.commitPush': 'コミットしてプッシュ',
  'git.noRemote': 'GitHub のリモートが設定されていません',
  'git.renameFailed': '名前の変更に失敗しました',
  'git.currentBranch': '現在のブランチ',
  'git.renameBranch': 'ブランチ名を変更',
  'git.newBranchName': '新しいブランチ名',
  'git.moreActions': 'その他の git アクション',

  // ── btw floating chat window ──
  'btw.newChat': '新しい btw チャット',
  'btw.new': '新規',
  'btw.inputPlaceholder': '何か入力...',
  'btw.working': '処理中…',
  'btw.stop': '停止',
  'btw.emptyHasSession': 'まだメッセージがありません — あいさつしましょう。',
  'btw.emptyNoSession': 'メッセージを入力して btw チャットを開始するか、「新規」を押してください。',

  // ── Files in the chat ──
  'files.enlarge': '{name} を拡大',
  'files.picture': '画像 {number}',
  'files.viewer': '拡大画像',
  'files.position': '{number} / {count}',
  'files.previous': '前の画像',
  'files.next': '次の画像',
  'files.webPage': 'ウェブページ',
  'files.document': 'ドキュメント',
  'files.showMore': 'さらに {count} 件を表示',
  'files.loading': '読み込み中…',
  'files.missing': '{name} はもう存在しません',
  'files.large': '{name} は大きすぎるため、ここに表示できません',
  'files.sensitive': '{name} はサインイン情報を含む可能性があるため表示されません',
  'files.failed': '{name} はこのブラウザでは表示できません',
  'files.unavailable': '{name} は現在表示できません',

  // ── Artifacts panel actions ──
  'artifact.copy': 'コピー',
  'artifact.copySource': 'ソースをコピー',
  'artifact.download': 'ダウンロード',
  'artifact.preview': 'プレビュー',
  'artifact.runPreview': 'プレビューを実行',
  'artifact.showSource': 'ソースを表示',
  'artifact.reload': 'ファイルを再読み込み',
  'artifact.pageEnded':
    'このページはしばらく時間が経過したため閉じられ、ファイルを読み込めなくなりました。',
  'artifact.openAgain': 'もう一度開く',
  'artifact.emptyHidden':
    '{count} 件の{noun}がフィルターで非表示です — <a href="/settings">設定</a>で調整できます。',
  'artifact.emptyNone': 'このセッションにはまだアーティファクトがありません。',
  'artifact.nounOne': 'アーティファクト',
  'artifact.nounMany': 'アーティファクト',
  'annotation.saveFailed': 'メモを保存できませんでした: {error}',
  'annotation.notSaved': 'このメモは保存されませんでした。',
  'annotation.deleteFailed': 'メモを削除できませんでした: {error}',
  'annotation.empty': 'メッセージまたはアーティファクトのテキストを選択してメモを追加します。',
  'annotation.deleteNote': 'メモを削除',
  'annotation.sendNotesToPi': '{count} 件の{noun}を pi に送信',
  'annotation.noteOne': 'メモ',
  'annotation.noteMany': 'メモ',
  'annotation.addNote': 'メモを追加',
  'annotation.addNotePlaceholder': 'メモを追加…',
  'annotation.cancel': 'キャンセル',
  'annotation.saveNote': 'メモを保存',
  'annotation.addToChat': 'チャットに追加',
  'annotation.comment': '注釈',

  // ── Artifacts help modal (HTML — rendered via {@html}) ──
  'artifactHelp.intro':
    '<strong>アーティファクト</strong>は、エージェントが書き込んだファイルや言及したファイル、共有した大きめのコードブロックを会話から抜き出したものです。1 か所で検索、閲覧、コピー、ダウンロードできます。',
  'artifactHelp.viewing':
    '<strong>表示。</strong>一覧から選ぶか、チャット内のファイルを押してください。HTML、SVG、Markdown ファイルはプレビューで開き、ソースに切り替えられます。ウェブページは、同じ場所にあるファイルを使って、pi-web から分離された状態で動作します。',
  'artifactHelp.annotating':
    '<strong>注釈。</strong>アーティファクトのソース内のテキストを選択するとメモを残せます。メモは<em>注釈</em>タブに集まり、そこから戻ったりエージェントに送ったりできます。',
  'artifactHelp.upToDate':
    '<strong>最新の状態を保つ。</strong>エージェントが<em>書き込み</em>または<em>編集</em>したファイルは自動的に更新され、単純な名前変更や削除（<code>mv</code>、<code>git mv</code>、<code>rm</code>）も追跡されます。HTML、SVG、Markdown ファイルはディスクから読み込まれるため、現在の内容が表示されます。その他のファイルは会話からわかる内容が表示されます。<code>sed</code> や出力リダイレクトなど、他のシェルコマンドによる変更は反映されません。',
  'artifactHelp.note':
    'アーティファクトはライブビューのみの機能で、エクスポートしたスナップショットには含まれません。',

  // ── Version modal ──
  'version.unavailable': 'バージョン情報を利用できません。',
  'version.checkForUpdates': '更新を確認',
  'version.checking': '確認中…',
  'version.couldNotCheck': '更新を確認できませんでした。',
  'version.devBuild': 'ローカル開発ビルドを実行しています。',
  'version.latestPublished': '最新の公開版：{version}',
  'version.devUpdateDisabled': 'ローカルの変更を上書きしないよう、ここではアプリ内更新が無効です。',
  'version.updateAvailable': '更新があります：',
  'version.releaseNotes': 'リリースノート',
  'version.updateRestart': '更新して再起動',
  'version.restart': '再起動',
  'version.confirmRestart': '{name} の pi-web を再起動しますか？',
  'version.installedSessionStarted':
    '{version} はインストール済みですが、その間にセッションが開始されたため、pi-web は再起動されませんでした。再起動するとそのセッションは停止されます。',
  'version.sessionsStopped': '停止される実行中のセッション：{count}。',
  'version.sessionsUnknown':
    '実行中のセッションを確認できませんでした。実行中のセッションがある場合は停止されます。',
  'version.terminalsEnded': '終了される開いているターミナル：{count}。',
  'version.jobsMayEnd': '終了する可能性があるバックグラウンドジョブ：{count}。',
  'version.terminalsUnknown':
    '開いているターミナルを確認できませんでした。開いているターミナルがある場合は終了されます。',
  'version.terminalOpened':
    '更新されませんでした：その間にターミナルが開かれました。終了して更新するには、もう一度更新してください。',
  'version.installedTerminalOpened':
    '{version} はインストール済みですが、その間にターミナルが開かれたため、pi-web は再起動されませんでした。再起動するとそのターミナルは終了されます。',
  'version.noService':
    'pi-web はサービスとして実行されていません。再起動後は、そのマシンで再度起動するまで停止したままになります。',
  'version.serviceUnknown':
    'pi-web を手動で起動した場合、再起動後は、そのマシンで再度起動するまで停止したままになります。',
  'version.later': '後で',
  'version.lastChecked': '最終確認 {when}。',
  'version.onLatest': '最新バージョンです。',
  'version.noReleaseNotes': 'リリースノートはありません。',
  'version.installing': '更新をインストール中…',
  'version.restarting': 'サーバーを再起動中…',
  'version.updateFailed': '更新に失敗しました：{error}',
  'version.reconnecting': '再接続中…',
  'version.serverNotBack': 'サーバーが復帰しませんでした。手動でページを再読み込みしてください。',

  // ── Custom-language editor (settings) ──
  'settings.copiedTemplate': '英語テンプレートをクリップボードにコピーしました。',
  'settings.clipboardUnavailable':
    'クリップボードを利用できません — テンプレートを下に挿入しました。',
  'settings.invalidJson': '無効な JSON：{error}',
  'settings.languageSaveFailed':
    '言語設定を保存できませんでした。接続を確認して、もう一度お試しください。',
  'settings.expectedArray': '{ "code", "label", "strings" } オブジェクトの配列が必要です。',

  // ── First-session onboarding ──
  'onboarding.title': '最初のセッションを開始',
  'onboarding.intro':
    'プロジェクトフォルダーを選ぶと、pi がそこでセッションを開始します。pi-web は常に直近のセッションを開きます。',
  'onboarding.folderLabel': 'プロジェクトフォルダー',
  'onboarding.start': 'セッションを開始',
  'onboarding.recentFolders': '最近のフォルダー',
  'onboarding.hint': 'ターミナルで pi を使って開始したセッションもここに表示されます。',

  // ── Seasonal greetings ──
  'greeting.newYear.title': '{year}年、あけましておめでとうございます！',
  'greeting.newYear.message': '良い仕事と良い休息に恵まれる一年になりますように。',
  'greeting.dismissHint': '任意のキーを押すか、タップして続行',

  // ── The sign-in page (internal/ui/embedded/signin.html has the same English) ──
  'signIn.token.title': 'サインイン',
  'signIn.token.lead':
    'トークンを確認するには、pi-web を実行しているコンピューターの pi で {command} と入力してください。',
  'signIn.token.label': 'アクセストークン',
  'signIn.token.wrong': 'アクセストークンが無効です。',
  'signIn.token.submit': '続ける',
  'signIn.email.title': 'サインイン',
  'signIn.email.lead':
    'どのブラウザーからでも、自分のコンピューターの pi を使えます。メールで届くコードでサインインでき、パスワードは不要です。',
  'signIn.email.label': 'メールアドレス',
  'signIn.email.send': 'コードを送信',
  'signIn.email.sending': '送信中…',
  'signIn.email.newHere': '初めての方も、この手順でアカウントが作成されます。',
  'signIn.email.byInvitation': '現在、新規アカウントの作成は招待制です。',
  'signIn.email.note':
    'セッションは自分のコンピューターに残ります。表示される内容はこのサイトを経由しますが、セッションが保存されることは一切ありません。',
  'signIn.email.privacy': 'プライバシーの詳細',
  'signIn.email.failed': 'うまくいきませんでした。もう一度お試しください。',
  'signIn.email.offline': '接続できませんでした。もう一度お試しください。',
  'signIn.email.error.invalid_email': '有効なメールアドレスを入力してください。',
  'signIn.email.error.too_many': '試行回数が多すぎます。1 分ほどお待ちください。',
  'signIn.code.title': 'メールを確認してください',
  'signIn.code.lead': 'コードを送信できる場合は、{email} に届きます。',
  'signIn.code.label': 'メールに記載されたコード',
  'signIn.code.hint': '10 分以内にこのブラウザーで使用してください。',
  'signIn.code.submit': 'サインイン',
  'signIn.code.checking': 'サインイン中…',
  'signIn.code.resend': 'コードを再送信',
  'signIn.code.resent': '新しいコードを送信できる場合は、まもなく届きます。',
  'signIn.code.otherAddress': '別のアドレスを使う',
  'signIn.code.error.wrong_code':
    'コードが正しくないか、有効期限が切れています。新しいコードをリクエストしてください。',
  'signIn.code.error.too_many': '試行回数が多すぎます。1 分ほどお待ちください。',
  'signIn.code.error.blocked': 'このアカウントではサインインできません。',
  'signIn.code.error.sign_up_closed': '新規登録はまだ受け付けていません。',
  'signIn.code.error.too_many_accounts':
    '本日、このネットワークから作成された新規アカウントが多すぎます。明日もう一度お試しください。',
  'signIn.code.error.no_more_accounts':
    'コードは正しいですが、本日はこれ以上新規アカウントを作成できません。明日もう一度お試しください。',
  'signIn.code.error.sign_up_failed': '登録を完了できませんでした。後でもう一度お試しください。',
  'signIn.second.title': 'もう 1 つコードが必要です',
  'signIn.second.lead':
    'このアカウントでは 2 段階サインインが有効です。認証アプリに現在表示されている 6 桁の数字を入力してください。',
  'signIn.second.label': 'アプリのコードまたはリカバリーコード',
  'signIn.second.hint':
    'スマートフォンが手元にない場合は、リカバリーコードを使えます。各コードは 1 回限り有効です。',
  'signIn.second.submit': 'サインイン',
  'signIn.second.restart': '最初からやり直す',
  'signIn.second.lostBoth': '両方とも失くしました',
  'signIn.over.title': '最初からやり直す',
  'signIn.over.lead':
    'アプリもリカバリーコードもない場合、誰もあなたをサインインさせることはできません。アカウントの削除を依頼し、同じメールアドレスで登録し直すことができます。',
  'signIn.over.lost':
    '設定、テーマ、コンピューターの接続は失われます。セッションはお使いのコンピューターに残ります。',
  'signIn.over.when': 'アカウントは 7 日後に削除されます。その前にメールでお知らせします。',
  'signIn.over.first':
    'ほかの誰かが 2 段階サインインを有効にした場合は、まずお使いのコンピューターで {command} を実行し、メールボックスのパスワードを変更してください。',
  'signIn.over.submit': '7 日後にアカウントを削除',
  'signIn.over.asking': '依頼中…',
  'signIn.over.date': 'アカウントは {date} に削除されます',
  'signIn.over.asked':
    'このブラウザーで削除を依頼しました。その日までにメールでお知らせします。削除後は、同じメールアドレスで登録し直せます。',
  'signIn.over.keepBrowser':
    'いつでも取り消せるのは、このブラウザーだけです。それまでこのブラウザーの Cookie を削除しないでください。',
  'signIn.over.others':
    '別のブラウザーからも依頼がありました。あなたの依頼はそれとは別に有効です。',
  'signIn.over.withdraw': '削除しない',
  'signIn.over.withdrawing': '取り消し中…',
  'signIn.over.back': '戻る',
  'signIn.over.unknown':
    'ウェブサイトから応答がなかったため、アカウントが削除されるかどうかは不明です。もう一度お試しください。',
  'signIn.over.error.start_over_wait':
    'サインイン中の誰かが、少し前にこのアカウントを残すことを選びました。1 週間後にもう一度お試しください。',
  'signIn.second.error.wrong_code':
    'コードが正しくないか、すでに使用されています。何度も失敗する場合は、スマートフォンの時刻を自動設定にしてください。',
  'signIn.second.error.used_code':
    'このコードはすでに使用されています。次のコードが表示されるまでお待ちください。',
  'signIn.second.error.second_expired':
    'このサインインは有効期限が切れました。新しいメールコードで最初からやり直してください。',
  'signIn.second.error.app_limit':
    '本日、アプリのコードを間違えた回数が多すぎます。リカバリーコードを使うか、明日もう一度お試しください。',
  'signIn.second.error.app_unavailable':
    '現在、アプリのコードを確認できません。リカバリーコードを使ってください。',

  // ── Workspace ──
  'workspace.title': 'ワークスペース',
  'workspace.name': '名前',
  'workspace.nameHint':
    'あなたのマシンと自作のテーマは、このワークスペースに属します。名前はマシンメニューの上部に表示されます。',
  'workspace.personal': '個人用',
  'workspace.loadFailed': 'ワークスペースを読み込めませんでした: {error}',
  'workspace.saveFailed': '名前は保存されませんでした: {error}',
  'workspace.of': '{used} / {max}',
  'workspace.liveTime': '今月のライブ時間',
  'workspace.liveTimeHint':
    'このウェブサイトがあなたのマシンとの通信に使った時間です。使い切ると、回答は逐次表示されず、完了した時点で表示されます。{date} にリセットされます。',
  'workspace.hours': '{used} / {max} 時間',
  'workspace.record': '記録',
  'workspace.recordHint':
    '過去 90 日間にここであなたのマシンに起きたことです。最新の 100 件まで表示されます。',
  'workspace.recordEmpty': 'まだ何もありません。',
  'workspace.recordFailed': '記録を読み込めませんでした: {error}',
  'workspace.machineAdded': '{name} が追加されました',
  'workspace.machineRemoved': '{name} が削除されました',
  'workspace.updateAsked': '{name} の更新がリクエストされました',
  'workspace.autoUpdateOn': '{name} の自動更新をオンにするようリクエストされました',
  'workspace.autoUpdateOff': '{name} の自動更新をオフにするようリクエストされました',
  'workspace.lineReplaced':
    '{name} は、以前の接続が開いたまま再接続しました。ネットワークが切断された後であれば、これは正常です。何度も繰り返される場合は、キーが別のコンピューターで使われている可能性があります。{name} を削除して、もう一度追加してください。',

  // ── Account, on the piremotecontrol website ──
  'account.title': 'アカウント',
  'account.email': 'メールアドレス',
  'account.signOut': 'サインアウト',
  'account.devices': 'サインイン中のデバイス',
  'account.thisDevice': 'このデバイス',
  'account.lastUsed': '最終使用: {date}',
  'account.signedIn': 'サインイン: {date}',
  'account.signOutDevice': '{device} をサインアウト',
  'account.signOutOthers': '他のすべてのデバイスをサインアウト',
  'account.signedOut': 'サインアウトしました。',
  'account.signedOutPartly':
    'サインアウトしました。そのデバイスで開いたままのページは、停止するまでに10分ほどかかることがあります。',
  'account.failed': 'うまくいきませんでした。もう一度お試しください。',
  'account.loadFailed': '読み込めませんでした。',
  'account.retry': '再試行',

  // ── Two-step sign-in, in Account ──
  'twoStep.title': '2段階サインイン',
  'twoStep.off': 'オフ',
  'twoStep.offHint':
    'メールで届くコードに加えて、スマートフォンの認証アプリのコードも求めます。これにより、メールを読める人がいてもサインインはできません。',
  'twoStep.lostHint':
    'リカバリーコードも 10 個発行されます。アプリもリカバリーコードもない場合、メールを使っても、誰もあなたをサインインさせることはできません。その場合は、アカウントを削除して最初からやり直すしかありません。',
  'twoStep.setUp': '設定',
  'twoStep.on': 'オン',
  'twoStep.onHint': 'サインインには、メールで届くコードとアプリのコードが必要です。',
  'twoStep.isOff': '2段階サインインはオフです。',
  'twoStep.changeApp': '別のアプリまたはスマートフォンを使う',
  'twoStep.turnOff': 'オフにする',
  'twoStep.offTitle': '2段階サインインをオフにしますか？',
  'twoStep.offMessage':
    'オフにすると、あなたのメールを読める人なら誰でもサインインして、あなたのコンピューターで pi を使えるようになります。リカバリーコードは使えなくなります。',
  // {count} is a number.
  'twoStep.codesLeft': '残りのリカバリーコード: {count}',
  'twoStep.codesLeftHint':
    'スマートフォンなしでサインインするためのコードです。それぞれ1回だけ使えます。',
  'twoStep.codesFew': '残りわずかです。必要になる前に新しいコードを取得してください。',
  'twoStep.newCodes': '新しいコードを取得',
  'twoStep.newCodesTitle': '新しいリカバリーコードを取得しますか？',
  'twoStep.newCodesMessage': '現在のコードはすぐに使えなくなります。',
  'twoStep.proveTitle': '本人確認',
  'twoStep.proveHint':
    'サインインから10分以上経過しているため、もう一度確認しています。たった今コードを使ってサインインした場合は、次のコードが表示されるまでお待ちください。',
  'twoStep.appOrRecoveryCode': 'アプリのコードまたはリカバリーコード',
  'twoStep.emailCode': 'メールで届いたコード',
  'twoStep.emailCodeHint': 'このブラウザーで10分以内に使用してください。',
  'twoStep.emailSending': 'メールにコードを送信中…',
  'twoStep.emailSent': 'コードを送信できる場合は、{email} に届きます。',
  'twoStep.resend': 'コードを再送信',
  'twoStep.continue': '続ける',
  'twoStep.scanTitle': '認証アプリにこのアカウントを追加',
  'twoStep.scanHint':
    'Google Authenticator、1Password、Apple Passwords などのアプリでスキャンしてください。誰にも見せないでください。',
  'twoStep.qrLabel': '認証アプリ用のQRコード',
  'twoStep.openApp': 'このデバイスのアプリで開く',
  'twoStep.keyHint': 'または、このキーをアプリに入力してください:',
  'twoStep.appCode': 'アプリに現在表示されている6桁の数字',
  'twoStep.confirmHint':
    '他のすべてのデバイスからサインアウトします。コンピューターの接続は維持されます。',
  'twoStep.turnOn': 'オンにする',
  'twoStep.useThisApp': 'このアプリを使う',
  'twoStep.firstWeek':
    '有効にしてから 7 日間は、あなたのメールを読める人がこのアカウントを削除させることがまだ可能です。ただし、アカウントに入ることはできません。誰が読めるかはっきりしない場合は、先にメールボックスのパスワードを変更してください。',
  'twoStep.codesTitle': 'リカバリーコードを今すぐ保存してください',
  'twoStep.codesHint':
    '各コードは、メールで届くコードを入力した後、スマートフォンなしで1回サインインするために使えます。',
  'twoStep.codesWarning':
    '表示されるのは今回だけです。印刷する、パスワードマネージャーに保存するなど、スマートフォンとは別の場所に保管してください。',
  'twoStep.download': 'ダウンロード',
  'twoStep.saved': '保存しました',
  'twoStep.fileTitle': 'Pi Remote Control の {email} 用リカバリーコード',
  'twoStep.lostCodes':
    '2段階サインインはオンです。今回発行されたリカバリーコードが手元にない場合は、今すぐ新しいコードを取得してください。アプリの登録は削除しないでください。アプリの登録もリカバリーコードもないと、サインインできません。',
  'twoStep.lostNewApp':
    '応答が届かなかったため、アカウントではすでに新しいアプリが使われている可能性があります。両方のアプリの登録を残したまま、今すぐ新しいリカバリーコードを取得してください。',
  'twoStep.lostNewCodes':
    '新しいコードが届きませんでした。古いコードはもう使えない可能性があります。今すぐ新しいコードを取得してください。',
  'twoStep.unknown': '2段階サインインがオンかどうか確認できません',
  'twoStep.unknownHint':
    'ウェブサイトが応答しません。もう一度確認するまで、認証アプリの登録を削除しないでください。',
  'twoStep.wrongCode':
    'コードが正しくありません。何度も失敗する場合は、スマートフォンの時刻を自動設定にしてください。',
  'twoStep.wrongEmailCode':
    'コードが正しくないか、有効期限が切れています。新しいコードを請求してください。',
  'twoStep.usedCode':
    'このコードはすでに使用されています。次のコードが表示されるまでお待ちください。',
  'twoStep.appUnavailable':
    '現在、アプリのコードを確認できません。リカバリーコードを使ってください。',
  'twoStep.setupExpired':
    '時間がかかりすぎたか、間違ったコードの入力回数が多すぎました。最初からやり直してください。',
  'twoStep.tooManyChanges': '本日の変更回数が多すぎます。明日もう一度お試しください。',
  'twoStep.proofLimit':
    '本日は間違ったコードの入力が多すぎます。この設定を変更するには、サインアウトしてからもう一度サインインしてください。',

  // ── The account will be deleted, on every page of the website ──
  'deletion.title': 'このアカウントは {date} に削除されます',
  'deletion.details': '詳細',
  'deletion.less': '表示を減らす',
  'deletion.why':
    'あなたのメールを読める誰かが、最初からやり直すことを依頼しました。設定、テーマ、コンピューターの接続はアカウントとともに削除されます。セッションはお使いのコンピューターに残ります。',
  'deletion.firm':
    'その時点で 2 段階サインインを有効にしてから 1 週間経っていなかったため、取り消せるのは依頼したブラウザーだけです。',
  'deletion.mine': 'このブラウザーで依頼しました。',
  'deletion.notYou':
    '依頼した覚えがない場合は、誰かがあなたのメールを読める状態です。今すぐメールボックスのパスワードを変更し、自作のテーマを残したい場合は設定からコピーしてください。',
  'deletion.keep': 'アカウントを残す',
  'deletion.withdraw': '削除しない',
  'deletion.failed': 'うまくいきませんでした。もう一度お試しください。',

  // ── This pi-web, where the website has Account ──
  'thisPiWeb.title': 'この pi-web',
  'thisPiWeb.name': '名前',
  'thisPiWeb.token': 'アクセストークンが設定されています',
  'thisPiWeb.tokenHint':
    'このトークンを持つ人は誰でも、あなたの権限でこのコンピューター上でコマンドを実行できます。トークンを表示するには、pi で次のように入力してください:',
  'thisPiWeb.noToken': 'アクセストークンが設定されていません',
  'thisPiWeb.noTokenHint':
    '設定するまで、pi-web はこのコンピューターでのみ動作します。他のデバイスからは開けません。',
  'thisPiWeb.setToken': '他のデバイスで使う方法',
  'thisPiWeb.website': '{website} 用に設定されています',
  'thisPiWeb.websiteUnusable': 'ウェブサイト用のキーを使用できません',
  'thisPiWeb.websiteHint':
    'そのサイトのアカウントを使える人は誰でも、このコンピューター上でコマンドを実行できます。これを終了するには、このコンピューターのターミナルで次を実行してください:',
  'thisPiWeb.websiteUnusableHint':
    '理由を確認するには、このコンピューターのターミナルで次を実行してください:',
  'thisPiWeb.noWebsite': 'ウェブサイト用に設定されていません',
  'thisPiWeb.noWebsiteHint':
    'app.piremotecontrol.com を使うと、Tailscale なしで、どのブラウザーからでもこのコンピューターを利用できます。',
  'thisPiWeb.howToConnect': '接続方法',

  // ── Machines ──
  'machines.title': 'マシン',
  'service.securityNote':
    'あなたのアカウントを使える人は誰でも、これらのコンピューターでコマンドを実行できます。',
  'service.emptyTitle': 'マシンはまだありません',
  'service.empty':
    'マシンを追加しましょう。追加したいマシンでコマンドを 1 つ実行すると、ここに表示されます。',
  'service.machineNeeded':
    'これらの設定とスケジュールはマシンごとのものです。先にマシンを追加してください。',
  'service.chooseMachine': 'マシンを選択してください。',
  'service.runThis': 'マシンでこれを実行してください',
  'service.runThisHint':
    'そのマシンのターミナルで、通常のユーザーとして実行してください。コードは 1 回限り、10 分間有効です。',
  // PowerShell is the name of a Windows program.
  'service.runThisHintWindows':
    'そのマシンの PowerShell で、管理者ではなく通常のユーザーとして実行してください。コードは 1 回限り、10 分間有効です。',
  // Above the choice between "macOS / Linux" and "Windows", for screen readers.
  'service.system': 'マシンのシステム',
  'service.windowsTried':
    '新機能: これまでに Windows Server 2025 でのみテストされています。Windows 10 や 11、ARM プロセッサ、管理者権限のない環境ではまだテストされていません。',
  'service.copy': 'コピー',
  'service.copied': 'コピーしました',
  'service.waiting': 'マシンの接続を待っています…',
  'service.preparing': 'コードを取得しています…',
  'service.codeExpired': 'このコードは有効期限が切れました。',
  'service.newCode': '新しいコード',
  // The new machine has made its connection.
  'service.added': '{name} が接続されました',
  'service.addNote':
    'あなたのアカウントを使える人は誰でも、そのマシンでコマンドを実行できます。ターミナルでの実行も含まれます。',
  'service.whatItCan': 'このウェブサイトがそのマシンでできること',
  'service.passesThrough':
    '表示される内容はこのウェブサイトを経由しますが、ウェブサイトには一切保存されません。',
  'service.manage': 'マシンを管理',
  'service.options': '{name} のオプション',
  'service.readScript': '先にスクリプトを確認する',
  'service.rename': '{name} の名前を変更',
  'service.terminalOn': 'オフにするには、そのマシンで次を実行してください:',
  'service.terminalOff':
    'オンにするには、そのマシンの pi-web で {place} を確認し、そのマシンで次を実行してください:',
  'service.terminalNotice':
    'そのマシンでターミナルを開くこと。あなたのユーザーの権限で動作する本物のシェルです。セッションには記録されず、pi 内で設定した制限は適用されません。入力したパスワードはこのウェブサイトを経由します。オフにするには、そのマシンで次を実行してください:',
  'service.terminalNewTitle': 'このウェブサイトは {names} でターミナルを開けます',
  'service.terminalNew':
    'そのマシンであなたのユーザーの権限で動作する本物のシェルです。セッションには記録されず、pi 内で設定した制限は適用されません。入力したパスワードはこのウェブサイトを経由します。これを望まない場合は、そのマシンで下のコマンドを実行してください。pi-web がそのフォルダーにない場合は、そのマシンのログに、コマンドの全文が表示されています。',
  'service.filesTitle': 'このウェブサイトからファイルを変更できます',
  'service.files':
    'ここでは、セッションのフォルダー内のファイルを編集、作成、名前変更、削除できます。操作はお使いのコンピューター上で実行され、削除したファイルは元に戻せません。このウェブサイトの「ファイル」タブからコンピューター上のファイルを変更できないようにするには、そのコンピューターで pi-web を開き、設定 → その他のマシンのオプションで「「ファイル」での編集を許可」をオフにしてください。',
  'service.filesEditElsewhere':
    'このウェブサイトからは変更できません。そのコンピューター自体で pi-web を開き、設定 → その他のマシンのオプションに進んでください。',
  'service.on': 'オン',
  'service.off': 'オフ',
  'service.namesTitle': '接続されたコンピューターは、互いの名前を確認できます',
  'service.names':
    'pi が「自分のマシンには何がある？」という質問に答えられるように、接続された各コンピューターは、あなたのコンピューターの名前とオンラインかどうかをこのウェブサイトに問い合わせることができます。それ以外の情報は一切取得できず、他のコンピューターを使うこともできません。あなたがこれを確認するまで、名前は一切提供されません。これを望まないコンピューターがある場合は、先にそのコンピューターを削除してください。',
  'service.namesAndDisplayTitle': '接続されたコンピューターの pi がここでできること',
  'service.displayTitle': '接続されたコンピューターの pi は、このウェブサイトの表示を変更できます',
  'service.display':
    'pi に「ダークテーマにして」と頼めるように、接続された各コンピューターの pi は、ここでのテーマ、言語、フォント、チャットの表示内容を読み取って変更したり、独自のテーマを作成したりできます。あなた自身が追加したテーマやフォントを見たり変更したりすることはできません。変更はそれぞれここに表示され、元に戻すことができます。あなたがこれを確認するまで、読み取りも変更も一切できません。',
  'service.displayOff':
    'これはすべてのコンピューターでオンになっています。確認する前でも、コンピューターごとにオフにできます: {place}。',
  'service.displayAllowed': '{name} の pi に、このウェブサイトの表示の変更を許可する',
  'service.displayAllowedShort': 'pi に、このウェブサイトの表示の変更を許可する',
  'service.displayAllowedHint': 'テーマ、言語、フォント、チャットの表示内容。',
  'service.displayAdd':
    'そのマシンの pi に、このウェブサイトの表示（テーマ、言語、フォント、チャットの表示内容）の変更を許可すること。これは、以前に削除したものも含め、追加するすべてのコンピューターでオンになります。追加後に設定でオフにできます。',
  'service.changesTitle': 'pi がこのウェブサイトの表示を変更しました',
  'service.changeSetting':
    '{machines} の pi が「{setting}」を {before} から {value} に変更しました。',
  'service.changeThemeAdded': '{machines} の pi がテーマ「{theme}」を追加しました。',
  'service.changeThemeChanged': '{machines} の pi が、自身のテーマ「{theme}」の色を変更しました。',
  'service.changeThemeRemoved': '{machines} の pi が、自身のテーマ「{theme}」を削除しました。',
  'service.changeDefault': 'デフォルト',
  'service.changeOn': 'オン',
  'service.changeOff': 'オフ',
  'service.changeUndo': '元に戻す',
  'service.changeKeep': '変更を維持し、元に戻せる状態を終了',
  'service.changeNoUndo': 'この変更はもう元に戻せません。',
  'service.changeFailed': 'うまくいきませんでした。一覧を確認して、もう一度お試しください。',
  'service.changesShowAll': 'すべて表示 ({count})',
  'service.changesMore':
    'ほかに {count} 件あります。ここにある項目をいくつか閉じると表示されます。',
  'service.namesConfirm': '理解しました',
  'service.namesFailed': '保存できませんでした。もう一度お試しください。',
  'service.liveTimeNearTitle': '今月のライブ時間の大半を使用しました',
  'service.liveTimeNear':
    '{hours} 時間中 {used} 時間を使用しました。上限に達すると、回答は一語ずつではなく、完成してから表示されます。時間は {date} にリセットされます。',
  'service.liveTimeOverTitle': '今月のライブ時間を使い切りました',
  'service.liveTimeOver':
    '回答は一語ずつではなく、完成してから表示されるようになりました。送信、閲覧、停止は引き続き使えます。',
  'service.liveTimePausingTitle': 'まもなく、ここでのマシンの利用が一時停止されます',
  'service.liveTimePausing':
    'ライブ時間を {used} 時間使用しました。{pause} 時間に達すると、{date} までこのウェブサイトからマシンに接続できなくなります。pi、セッション、スケジュール、pi-web 自体は、マシン上で引き続き動作します。',
  'service.liveTimePausedTitle': 'ここでのマシンの利用は {date} まで一時停止されています',
  'service.liveTimePaused':
    'ライブ時間の使用量が月 {hours} 時間を大幅に超えたため、それまでこのウェブサイトからマシンに接続できません。pi、セッション、スケジュール、pi-web 自体は、マシン上で引き続き動作します。サインイン、設定の変更、マシンの削除は引き続き行えます。',
  'service.liveTimeOk': 'OK',
  'service.pagesFull':
    'このマシンを開いているタブまたはデバイスが多すぎます。このページの更新は停止しました。ここで使うには再読み込みしてください。',
  'service.updatesTitle': 'このウェブサイトから、あなたのコンピューターの pi-web を更新できます',
  'service.updatesNotice':
    '更新はここから開始します。その後、各コンピューターが自分で最新リリースを取得し、pi-web 自身のリリースプロセスでビルドされたものかどうかを確認します。このウェブサイトがバージョンや取得元を選ぶことはできません。更新すると、そのマシンの pi-web が再起動します。実行中の応答や開いているターミナルは、ここから開いたものでなくても、それに伴って終了することがあります。あなたのアカウントを使える人は誰でも、更新を開始できます。',
  'service.updatesConfirm': '理解しました',
  'service.updatesAdding':
    'pi-web の更新を開始すること。マシンは最新リリースを自分で取得し、誰がビルドしたものかを確認します。更新すると pi-web が再起動し、実行中の応答や開いているすべてのターミナルが終了することがあります。また、そのマシンの pi-web は、オフにしない限り、何も実行されていない夜間に自動で更新されます。',
  'service.updateByHand':
    'このバージョンはここから更新できません。pi-web やこのウェブサイトのターミナルではなく、そのマシン自体のターミナルまたは ssh 経由で更新してください。',
  'service.updateByHandGuide': 'そのマシンでの更新方法',
  'service.updateWhenFinished': '完了したら更新',
  'service.updateStopNow': '停止して今すぐ更新',
  'service.updateRunning': '再起動すると、そのマシンでまだ実行中のものが終了します。',
  'service.updateAllOrder':
    '1 台ずつ順番に更新します: {names}。いずれかが失敗するか、このページを閉じると、残りは更新されません。',
  // {names} are names of sessions.
  'service.updateSessions': '応答を実行中のセッション: {names}',
  'service.unnamedSession': '名前のないセッション',
  'service.updateTerminals': '開いているターミナル: {count}',
  'service.updateJobs': 'バックグラウンドジョブ：{count}',
  'service.updateWaits': '24 時間以内に、そのマシンで実行中のものがなくなった時点で更新します。',
  'service.updateCancelWait': '更新しない',
  'service.updateNotIdle':
    '更新されませんでした。そのマシンで 24 時間、何かが実行され続けていました。',
  'service.updateNoAnswer':
    '応答がありません。更新が開始されていない可能性があります。ページを再読み込みして確認してください。',
  'service.updateRefused.pinned':
    'そのマシンの pi の設定で、pi-web のバージョンが固定されています。そのマシンの pi で /pi-web update を一度実行してください。その後はここから更新できます。',
  'service.updateRefused.noService':
    'そのマシンでは pi-web がサービスとして動作していないため、終了後に再び起動するものがありません。そのマシンで更新してください。',
  'service.updateRefused.installedElsewhere':
    'そのマシンの pi-web は、このページから更新できないフォルダーにあります。pi-web やこのウェブサイトのターミナルではなく、そのマシン上で、セットアップしたときと同じ方法で更新してください。',
  'service.updateRefused.didNotStart':
    '{version} は以前、そのマシンで起動しませんでした。そのマシンで更新するか、次のリリースをお待ちください。',
  'service.updateRefused.tooOften': '試行回数が多すぎます。1 時間お待ちください。',
  'service.updateRefused.busy': 'そのマシンの pi-web は、すでに更新中または再起動中です。',
  'service.updateRefused.notSaved':
    '開始しませんでした。そのマシンの pi-web がアップデートの記録を保存できませんでした。ディスクがいっぱいか、フォルダーに書き込めない可能性があります。そのマシンを確認してから、もう一度お試しください。',
  'service.updateRefused.other':
    'ここからは更新できません。そのマシンの pi で /pi-web update を実行してください。',
  'service.themeHint': 'サインインしているすべてのブラウザーに適用されます。',
  'service.userThemesHint':
    'CSS で記述した独自のカラーテーマを追加できます。テーマはあなたのアカウントに保存されます。',
  'service.signedOut':
    '送信されませんでした: ここではサインアウトしています。入力したテキストはそのまま残っています。サインインするにはページを再読み込みしてください。',
  'service.offlineMessage':
    '電源が入っていて、インターネットに接続され、pi-web が実行中であることを確認してください。',
  'service.unknownMessage': 'アカウントから削除された可能性があります。',
  'service.confirmRemove': '{name} を削除しますか？',
  'service.confirmRemoveMessage':
    '接続はすぐに切断され、このウェブサイトから開いたターミナルは終了します。pi-web、セッション、スケジュール、実行中の作業は {name} に残り、そのマシンで引き続き動作します。ここで再び使うには、もう一度追加してください。',
  'service.uninstallHintWindows': 'Windows の場合は、PowerShell で:',
  'service.uninstallHint':
    'セットアップコマンドがインストールしたものも削除するには、{name} でこれを実行してください。pi-web がそのコマンドでインストールされた場合は、そのマシンの pi-web も停止します。',
  'machines.intro':
    '他のマシン上の pi セッションをここから利用できます。各マシンには pi と pi-web が必要で、同じ tailnet に接続している必要があります。',
  'machines.securityNote':
    'この pi-web を使える人は誰でも、追加したすべてのマシンでコマンドを実行できます。',
  'machines.thisMachine': 'このマシン',
  'machines.connected': '接続済みのマシン',
  'machines.switch': 'マシンを切り替え',
  'machines.all': 'すべてのマシン',
  'machines.choose': 'マシン',
  'machines.current': '現在のマシン: {name}',
  'machines.runningOn': '{name} で実行中',
  'machines.projectsOn': '{name} のプロジェクト',
  'machines.confirmDeleteOn': '{name} 上:',
  'machines.empty': 'マシンはまだ追加されていません。',
  'machines.add': 'マシンを追加',
  'machines.edit': '{name} を編集',
  'machines.remove': '{name} を削除',
  'machines.confirmRemove': '{name} を削除しますか？',
  'machines.confirmRemoveMessage':
    'この一覧から削除されるだけで、セッションはそのマシンに残ります。アクセスを取り消すには、そのマシンでトークンを変更してください。',
  'machines.name': '名前',
  'machines.url': 'Tailscale の URL',
  'machines.urlPlaceholder': 'https://machine.tailnet.ts.net:31415',
  'machines.token': 'トークン',
  'machines.tokenHint': 'そのマシンの ~/.config/pi-web/env にある PI_WEB_TOKEN です。',
  'machines.tokenKeep': '現在のトークンを維持する場合は空のままにしてください。',
  'machines.test': '接続をテスト',
  'machines.testing': 'テスト中…',
  'machines.checking': '確認中…',
  'machines.saveFailed': 'マシンを保存できませんでした: {error}',
  'machines.loadFailed': 'マシンを読み込めませんでした: {error}',
  'machines.status.ready': '準備完了',
  'machines.status.offline': 'オフライン',
  'machines.status.unauthorized': 'トークンが拒否されました',
  'machines.status.outdated': 'pi-web の更新が必要です',
  'machines.status.pi_not_ready': 'pi に使用可能なモデルがありません',
  'machines.offlineTitle': '{name} はオフラインです',
  'machines.offlineMessage':
    '電源が入っていて、Tailscale に接続され、pi-web が実行中であることを確認してください。',
  'machines.unauthorizedTitle': '{name} がトークンを拒否しました',
  'machines.unauthorizedMessage': '設定 → マシン でトークンを置き換えてください。',
  'machines.unknownTitle': 'マシンが見つかりません',
  'machines.unknownMessage': 'この pi-web から削除された可能性があります。',
  'machines.retry': '再試行',
  'machines.backToThis': 'このマシンに戻る',
  'machines.openOther': '{name} を開く',
  'machines.openSettings': 'マシン設定を開く',
  'machines.updates': 'アップデート',
  'machines.updatesHint': 'ここから各マシンに最新の pi-web をインストールできます。',
  'machines.updateAvailable': 'アップデートがあります: {version}',
  'machines.upToDate': '最新です',
  'machines.devBuild': '開発ビルド',
  'machines.versionsFailed': 'バージョンを読み込めませんでした: {error}',
  'machines.update': 'アップデート',
  'machines.updateMachine': '{name} をアップデート',
  'machines.updateAll': 'すべてアップデート',
  'machines.confirmUpdate': '{name} の pi-web をアップデートしますか？',
  'machines.confirmUpdateAll': 'これらのマシンの pi-web をアップデートしますか？',
  'machines.confirmOrder':
    '次の順に実行します: {names}。いずれかが失敗した場合、残りはアップデートされません。',
  'machines.confirmRestart': 'アップデート後に pi-web が再起動します。',
  'machines.confirmBackground':
    'pi がバックグラウンドで起動したプログラムも終了する場合があります。',
  'machines.confirmSessions': '{name} で停止される実行中のセッション: {count}。',
  'machines.confirmTerminals': '{name} で開いているターミナルのうち、終了されるもの: {count}。',
  'machines.confirmJobs': '{name} で終了する可能性があるバックグラウンドジョブ：{count}。',
  'machines.confirmNoService':
    '{names} には pi-web を実行するサービスがありません。アップデートはインストールされますが、そのマシンで pi-web を手動で再起動する必要があります。',
  'machines.confirmServiceUnknown':
    '{names} で pi-web を手動で起動した場合、アップデート後はそのマシンで再び起動するまで停止したままになります。そこにあるバージョンでは、これを判別できません。',
  'machines.confirmSkipped': 'アップデート対象外: {name}（{reason}）。',
  'machines.updateStep.waiting': 'アップデート待機中',
  'machines.updateStep.checking': 'アップデートを確認中…',
  'machines.updateStep.installing': '{version} をインストール中…',
  'machines.updateStep.restarting': '再起動中…',
  'machines.updateResult.updated': '{version} にアップデートしました。',
  'machines.updateResult.up_to_date': 'すでに最新です。',
  'machines.updateResult.restart_needed':
    '{version} をインストールしました。pi-web を再び起動するサービスがそのマシンにないため、使用するにはそのマシンで pi-web を再起動してください。',
  'machines.updateResult.offline': 'アップデートされませんでした: マシンが応答しませんでした。',
  'machines.updateResult.unauthorized': 'マシンがトークンを拒否しました。',
  'machines.updateResult.unsupported':
    'そのマシンの pi-web は古すぎるため、ここからはアップデートできません。そのマシン上でアップデートしてください。',
  'machines.updateResult.removed': 'アップデートされませんでした: マシンが一覧から削除されました。',
  'machines.updateResult.dev_build': 'アップデートされませんでした: 開発ビルドが実行されています。',
  'machines.updateResult.check_failed':
    'アップデートされませんでした: アップデートを確認できませんでした。',
  'machines.updateResult.sessions_running':
    'アップデートされませんでした: その間にそのマシンでセッションが開始されました。停止するには、もう一度アップデートしてください。',
  'machines.updateResult.sessions_running_installed':
    '{version} はインストールされましたが、pi-web は再起動されませんでした: その間にそのマシンでセッションが開始されました。停止するには、もう一度アップデートしてください。',
  'machines.updateResult.terminal_opened':
    '更新されませんでした: その間に、そのマシンでターミナルが開かれました。終了するには、もう一度更新してください。',
  'machines.updateResult.terminal_opened_installed':
    '{version} はインストールされましたが、pi-web は再起動されませんでした: その間に、そのマシンでターミナルが開かれました。終了するには、もう一度更新してください。',
  'machines.updateResult.install_failed': 'アップデートをインストールできませんでした。',
  'machines.updateResult.too_slow':
    '更新されませんでした: ダウンロードに 5 分以上かかったため中止しました。以前のバージョンが引き続き動作しています。もう一度お試しください。',
  'machines.updateResult.connection_lost':
    'アップデート中に接続が失われました。新しいバージョンはインストールされている可能性がありますが、pi-web は再起動されていません。',
  'machines.updateResult.restart_failed':
    '{version} はインストールされましたが、再起動に失敗しました。',
  'machines.updateResult.not_restarted':
    '{version} はインストールされましたが、pi-web は再起動しませんでした。まだ古いバージョンが実行されています。',
  'machines.updateResult.no_return':
    '再起動後、pi-web が復帰しませんでした。そのマシンで起動してください。',
  'machines.updateResult.old_version':
    'pi-web は再起動しましたが、まだ {current} が実行されています。そのマシンに別の pi-web がインストールされている可能性があります。',
  'machines.updateResult.rolled_back':
    '{version} が起動しなかったため、以前のバージョンに戻しました。',
  'machines.updateResult.blocked':
    '更新されませんでした: そのマシンでの以前の更新が完了していないか、確認が必要なファイルが残っています。そのマシンの pi-web を再起動してから、もう一度お試しください。',
  'machines.updateResult.interrupted':
    'この pi-web が停止したため、アップデートが中断されました。そのマシンのバージョンを確認するには、アップデートを確認してください。',
  'machines.updateResult.not_started': '先のマシンで失敗したため、アップデートされませんでした。',
  'machines.updateResult.other_release':
    '更新されませんでした: そのマシンの npm が提供しているリリースは、想定されたものと異なります。',
  'machines.updateLost':
    'この pi-web が復帰しませんでした。そのマシンで起動してから、ページを再読み込みしてください。',

  // ── Updates that pi-web makes by itself at night ──
  // The switch of one computer. {from} and {until} are times such as 02:00.
  'autoUpdate.title': '自動的に更新',
  'autoUpdate.titleOn': '{name} の pi-web を自動的に更新',
  'autoUpdate.hint':
    '夜間の {from} から {until} の間に、このコンピューターの電源が入っていて、{minutes} 分間何も実行されていない場合に更新します。新しいリリースは、公開から {hours} 時間待ってから適用されます。',
  'autoUpdate.byDefault': 'オフにしない限りオンです。',
  // The notice about it. {when} is a day and a time.
  'autoUpdate.toldHere': '{when} にこのコンピューターでお知らせしました。',
  'autoUpdate.toldOnWebsite': '{when} にウェブサイトでお知らせしました。',
  'autoUpdate.onFromHere': '{when} にこのコンピューターでオンにしました。',
  'autoUpdate.onFromWebsite': '{when} にウェブサイトからオンにしました。',
  'autoUpdate.offFromHere': '{when} にこのコンピューターでオフにしました。',
  'autoUpdate.offFromWebsite': '{when} にウェブサイトからオフにしました。',
  'autoUpdate.saveFailed': '変更できませんでした: {error}',
  // The notice, once, before the first such update. {name} is the computer.
  'autoUpdate.defaultTitle': 'pi-web は夜間に自動的に更新されます',
  'autoUpdate.defaultTitleOn': '{name} の pi-web は夜間に自動的に更新されます',
  'autoUpdate.defaultWhen':
    '{from} から {until} の間で、このコンピューターで何も実行されていないときに更新します。その際、pi-web は再起動します。最初の更新は、この通知が初めて表示されてから少なくとも 24 時間後に行われます。',
  'autoUpdate.defaultOff':
    'これを望まない場合は、ここでオフにするか、設定 → マシン → 自動的に更新 でいつでもオフにできます。',
  'autoUpdate.switchOff': 'オフにする',
  // Why a computer cannot do it.
  'autoUpdate.problem.windows':
    'Windows では利用できません。新しいバージョンが起動しない場合に、pi-web を元のバージョンに戻せないためです。',
  'autoUpdate.problem.noService':
    '利用できません。このコンピューターでは pi-web が手動で起動されており、更新後に再起動する仕組みがないためです。サービスとして設定するには、pi で /pi-web install を実行してください。',
  'autoUpdate.problem.pinned':
    '利用できません。pi の設定で pi-web のバージョンが固定されているためです。変更するには、このコンピューターの pi で /pi-web update を一度実行してください。',
  'autoUpdate.problem.npmCommand':
    '利用できません。このコンピューターでは、pi が npm 以外のパッケージマネージャーを使用しているためです。',
  'autoUpdate.problem.installedElsewhere':
    '利用できません。このコンピューターでは、pi-web が独自のフォルダーに置かれているためです。インストールしたときと同じ方法で更新してください。',
  'autoUpdate.problem.devBuild': '開発ビルドでは利用できません。',
  'autoUpdate.problem.other':
    'このコンピューターでは利用できません。理由を確認するには、pi で /pi-web update を実行してください。',
  // The notice afterwards. {when} is a day and a time.
  'autoUpdate.done': 'pi-web が {version} に自動更新されました',
  // The same where a page shows several computers; {name} is the computer.
  'autoUpdate.doneOn': '{name} の pi-web が {version} に自動更新されました',
  'autoUpdate.failedOn': '{name} の pi-web を {version} に自動更新できませんでした',
  'autoUpdate.doneWhen': '何も実行されていない間に、{when} にインストールされました。',
  'autoUpdate.whatIsNew': '新機能',
  'autoUpdate.failed': 'pi-web を {version} に自動更新できませんでした',
  'autoUpdate.tooSlow': 'ダウンロードに 5 分以上かかったため、中止されました。',
  'autoUpdate.blocked':
    '以前の更新が完了していないか、確認が必要なファイルが残っています。pi-web を再起動してから、手動で更新してください。',
  'autoUpdate.neverQuiet':
    '3 晩にわたり、更新の準備が整う前にこのコンピューターで何かの実行が始まりました。',
  'autoUpdate.otherRelease':
    'このコンピューターの npm は別のリリースを提供しています。たとえば、.npmrc の設定が原因の場合があります。',
  'autoUpdate.triedAgain':
    '{current} は引き続き動作します。同じリリースの更新は、最大 3 晩まで試行されます。',
  'autoUpdate.notTriedAgain':
    'このリリースへの自動更新は再試行されません。次のリリースでは自動更新が試行されます。',
  'autoUpdate.ok': 'OK',

  // ── Notifications of the device ──
  // Shown outside pi-web when AI agents finished. {count} is a number of sessions,
  // always 2 or more; {machine} is a computer's name.
  'notification.responseOne': '応答が完了しました',
  'notification.responseMany': '{count} 件の応答が完了しました',
  'notification.responseOnMachineOne': '{machine} で応答が完了しました',
  'notification.responseOnMachineMany': '{machine} で {count} 件の応答が完了しました',

  // ── Not found (404) ──
  'notFound.heading': 'このページは迷子になりました',
  'notFound.message': '猫でも見つけられませんでした。ホームに戻りましょう。',
  'notFound.back': 'pi-web に戻る',
  'notFound.catAlt': '困っている猫',
};
