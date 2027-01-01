// Bahasa Melayu — machine-drafted; missing keys fall back to English (en.js).
export default {
  // ── Common ──
  'common.cancel': 'Batal',
  'common.delete': 'Padam',
  'common.close': 'Tutup',
  'common.closeNamed': 'Tutup {name}',
  'common.add': 'Tambah',
  'common.done': 'Selesai',
  'common.save': 'Simpan',
  'common.saved': 'Disimpan',
  'common.search': 'Cari...',
  'common.settings': 'Tetapan',
  'common.userDocs': 'Dokumentasi Pengguna',
  'common.telegram': 'Telegram Komuniti',
  'common.version': 'Versi',
  'common.back': 'Kembali',
  'common.copied': 'Disalin',
  'common.copyFailed': 'Gagal menyalin',

  // ── Start ──
  'start.failed': 'pi-web tidak dapat dimulakan',
  'start.slow': 'Ini mengambil masa lebih lama daripada biasa',
  'start.hint': 'Semak sambungan, kemudian cuba lagi.',
  'start.retry': 'Cuba lagi',

  // ── Sessions index ──
  'index.searchSessions': 'Cari sesi...',
  'index.sessionsCount': '{count} sesi',
  'index.sessionCountOne': '1 sesi',
  'index.active': 'aktif',
  'index.dateToday': 'Hari ini',
  'index.dateYesterday': 'Semalam',
  'index.datePrevious7Days': '7 hari lepas',
  'index.datePrevious30Days': '30 hari lepas',
  'index.dateOlder': 'Lebih lama',
  'index.newSession': 'Sesi Baharu',
  'index.manageProjects': 'Urus Projek',
  'index.startNewSession': 'Mulakan sesi baharu',
  'index.sessionPathPlaceholder': '/laluan/ke/projek atau ~/projek',
  'index.manageProjectsTitle': 'Urus projek',
  'index.filterProjects': 'Tapis projek',
  'index.filterProjectsAllShown': 'Semua projek dipaparkan.',
  'index.searchProjects': 'Cari projek…',
  'index.deselectAll': 'Nyahpilih semua',
  'index.selectAll': 'Pilih semua',
  'index.registerFolder': 'Daftar folder',
  'index.loadingSessions': 'Memuatkan sesi…',
  'index.noSessions': 'Tiada sesi untuk dipaparkan',
  'index.noSessionsHint': 'Dayakan projek dari menu (⋯ → Urus Projek) untuk melihat sesinya.',
  'index.noSessionsYet': 'Belum ada sesi',
  'index.closeManageProjects': 'Tutup Urus projek',
  'index.noProjectsMatch': 'Tiada projek yang sepadan dengan carian anda.',
  'index.noProjectsFound': 'Belum ada projek dijumpai.',
  'index.removeProject': 'Buang',
  'index.enterPath': 'Please enter a path',
  'index.failedCreateSession': 'Failed to create session',
  'index.networkError': 'Network error',
  'index.failedLoadProjects': 'Failed to load projects',
  'index.failedUpdateProject': 'Gagal mengemas kini projek',
  'index.failedRemoveProject': 'Gagal membuang projek',
  'index.filterOnDesc': 'Hanya projek yang ditanda muncul di laman utama.',
  'index.filterOffDesc': 'Semua projek dipaparkan. Hidupkan untuk paparkan hanya yang ditanda.',

  // ── Schedules ──
  // A schedule starts pi with a prompt at set times. Each start is a "run".
  // 'schedules.runs' is a noun: the button that opens the list of past runs, no
  // command and no number. If the noun alone is unclear, say "Run history".
  // 'schedules.runNow' is the command. 'schedules.active' and 'schedules.paused'
  // describe one schedule.
  'schedules.navTitle': 'Jadual',
  'schedules.title': 'Jadual',
  'schedules.new': 'Jadual baharu',
  'schedules.edit': 'Edit',
  'schedules.delete': 'Padam',
  'schedules.backToSessions': 'Sesi',
  'schedules.loading': 'Memuatkan…',
  'schedules.emptyTitle': 'Belum ada jadual',
  'schedules.emptyHint': 'Cipta jadual untuk menjalankan pi secara automatik mengikut pemasa.',
  'schedules.active': 'Aktif',
  'schedules.paused': 'Dijeda',
  'schedules.next': 'Seterusnya',
  'schedules.last': 'Terakhir',
  'schedules.runNow': 'Jalankan sekarang',
  'schedules.starting': 'Memulakan…',
  'schedules.pause': 'Jeda',
  'schedules.resume': 'Sambung semula',
  'schedules.runs': 'Sejarah larian',
  'schedules.noRuns': 'Belum ada larian',
  'schedules.runError': 'Ralat',
  'schedules.openSession': 'Buka sesi',
  'schedules.runStarted': 'Dimulakan…',
  'schedules.confirmDelete': 'Padam jadual “{name}”?',
  'schedules.confirmDeleteMessage':
    'Jadual dan sejarah lariannya akan dibuang. Sesi yang telah diciptanya akan dikekalkan. Tindakan ini tidak boleh dibuat asal.',
  'schedules.editorTitle': 'Editor jadual',
  'schedules.editTitle': 'Edit jadual',
  'schedules.saving': 'Menyimpan…',
  'schedules.deleting': 'Memadam…',
  'schedules.fieldName': 'Nama',
  'schedules.namePlaceholder': 'Ringkasan standup harian',
  'schedules.fieldInstructions': 'Arahan',
  'schedules.instructionsPlaceholder': 'Apakah yang perlu pi lakukan pada setiap larian?',
  'schedules.fieldProject': 'Direktori projek',
  'schedules.projectPlaceholder': '/laluan/ke/projek (lalai: home)',
  'schedules.fieldModel': 'Model',
  'schedules.modelDefault': 'Lalai (pi memilih)',
  'schedules.modelClear': 'Kosongkan',
  'schedules.modelSearch': 'Cari model…',
  'schedules.modelNone': 'Tiada model sepadan',
  'schedules.fieldThinking': 'Tahap pemikiran',
  'schedules.thinkingDefault': 'Lalai',
  'schedules.fieldFrequency': 'Kekerapan',
  'schedules.fieldMinute': 'Minit (0–59)',
  'schedules.fieldTime': 'Masa',
  'schedules.fieldWeekday': 'Hari dalam minggu',
  'schedules.fieldCron': 'Ungkapan cron',
  'schedules.cronHint': 'cron standard 5 medan: minit jam hari bulan hari-dalam-minggu',
  'schedules.fieldTimezone': 'Zon waktu',
  'schedules.fieldEnabled': 'Didayakan',
  'schedules.errNameRequired': 'Nama diperlukan',
  'schedules.errInstructionsRequired': 'Arahan diperlukan',
  'schedules.errCronRequired': 'Ungkapan cron diperlukan',
  'schedules.freq_manual': 'Manual sahaja',
  'schedules.freq_hourly': 'Setiap jam',
  'schedules.freq_daily': 'Harian',
  'schedules.freq_weekdays': 'Hari bekerja',
  'schedules.freq_weekly': 'Mingguan',
  'schedules.freq_custom': 'Tersuai (cron)',
  'schedules.freqManual': 'Manual sahaja',
  'schedules.freqHourlyAt': 'Setiap jam pada :{minute}',
  'schedules.freqDailyAt': 'Setiap hari pada {time}',
  'schedules.freqWeekdaysAt': 'Hari bekerja pada {time}',
  'schedules.freqWeeklyAt': '{day} pada {time}',
  'schedules.weekday0': 'Ahad',
  'schedules.weekday1': 'Isnin',
  'schedules.weekday2': 'Selasa',
  'schedules.weekday3': 'Rabu',
  'schedules.weekday4': 'Khamis',
  'schedules.weekday5': 'Jumaat',
  'schedules.weekday6': 'Sabtu',

  // ── Command palette ──
  'palette.listSessions': 'Senaraikan sesi',
  'palette.closeSearch': 'Tutup carian',
  'palette.actions': 'Tindakan',
  'palette.newSession': 'Sesi baharu',
  'palette.noSessionsFound': 'Tiada sesi ditemui',
  'palette.failedLoadSessions': 'Gagal memuatkan sesi',

  // ── Session viewer ──
  'session.back': 'Sesi',
  'session.toggleTree': 'Togol pokok sesi',
  'session.new': 'Baharu',
  'session.thinking': 'Berfikir',
  'session.newSession': 'Mulakan sesi baharu',
  'session.toggleScratchpad': 'Togol papan conteng',
  'session.actions': 'Tindakan sesi',
  'session.activityView': 'Aktiviti',
  'session.activityViewTitle': 'Hidupkan atau matikan paparan aktiviti ({key})',
  'session.activityViewHelp': '{key} hidupkan/matikan paparan aktiviti',
  'session.loading': 'Memuatkan sesi…',
  'session.notFound': 'Sesi tidak ditemui',
  'session.loadFailed': 'Gagal memuatkan sesi',
  'session.missingId': 'ID sesi tiada',
  'session.backToSessions': 'Kembali ke sesi',
  'session.hideSidebar': 'Sembunyikan bar sisi',
  'session.closeTree': 'Tutup pokok sesi',
  'session.closeSidebar': 'Tutup bar sisi',
  'session.sidebarTabs': 'Bar sisi sesi',
  'session.projectsTab': 'Projek',
  'session.sessionsTab': 'Sesi',
  'session.outlineTab': 'Rangka',
  'session.projectsStatus': '{loaded} / {total} projek',
  'session.searchProjectSessions': 'Cari sesi projek…',
  'session.sessionsPageStatus': '{start}–{end} / {total} sesi',
  'session.previousSessionsPage': 'Halaman sesi sebelumnya',
  'session.nextSessionsPage': 'Halaman sesi seterusnya',
  'session.currentProject': 'Projek semasa',
  'session.browsingProject': 'Menyemak imbas projek',
  'session.switchProject': 'Tukar projek',
  'session.loadingProjects': 'Memuatkan projek…',
  'session.projectActive': 'Projek mempunyai sesi aktif',
  'session.runFinishedUnseen': 'Selesai — buka untuk semak',
  'session.projectSessions': 'Sesi {project}',
  'swarm.questions': 'Soalan daripada sesi yang dimulakan oleh sesi ini',
  'swarm.position': '{position} daripada {count}',
  'swarm.recommends': 'pi mengesyorkan',
  'swarm.ownWords': 'Jawab dengan perkataan anda sendiri',
  'swarm.yourAnswer': 'Jawapan anda',
  'swarm.sendAnswer': 'Hantar',
  'swarm.answerSent': 'Dihantar kepada {name}',
  'swarm.alreadyAnswered': 'Soalan ini sudah dijawab',
  'swarm.answerFailed': 'Jawapan anda tidak dihantar: {error}',
  'swarm.title': 'Swarm',
  'swarm.new': 'Swarm baharu',
  'swarm.newHint':
    'Sesi ini mengetuai swarm: ia boleh memulakan sesi lain untuk sebahagian daripada kerja. Peraturan untuk itu dihantar bersama mesej pertama anda.',
  'swarm.readRules': 'Baca atau ubah peraturan',
  'swarm.rules': 'Peraturan swarm',
  'swarm.rulesLead': 'Peraturan untuk ketua',
  'swarm.rulesLeadHint':
    'Diletakkan sebelum mesej pertama anda dalam swarm baharu. Sesi yang memulakan sesi lain dengan sendirinya juga menerimanya.',
  'swarm.rulesNode': 'Peraturan untuk sesi yang dimulakannya',
  'swarm.rulesNodeHint': 'Diletakkan sebelum tugasan setiap sesi.',
  'swarm.rulesWords':
    'pi-web mengisi {names}. Swarm mengekalkan peraturan yang digunakan semasa ia bermula. Had tetap berkuat kuasa walau apa pun yang tertulis dalam teks.',
  'swarm.rulesOriginal': 'Kembali kepada yang asal',
  'swarm.reportsWait': 'Laporan swarm ini menunggu anda',
  'swarm.reportsWaitWhy':
    'Laporan telah memulakan {runs} larian sejak kali terakhir anda menulis dalam swarm ini. Sedang menunggu: {count}. Laporan akan diteruskan apabila anda menekan butang atau menulis mesej.',
  'swarm.goOn': 'Teruskan',
  'swarm.reports': 'Laporan kepada ketua…',
  'swarm.reportsTitle': 'Laporan kepada “{name}”',
  'swarm.reportsOn':
    'Hidup: apabila sesi dalam swarm ini tamat, jawapan terakhirnya dihantar kepada sesi yang memulakannya. Setiap laporan menyebabkan sesi itu membuat satu larian, yang menggunakan token. Jika dimatikan, laporan yang sudah sedia menunggu tetap akan dihantar.',
  'swarm.reportsOff':
    'Mati: tiada siapa dimaklumkan apabila sesi dalam swarm ini tamat. Apabila laporan dihidupkan, jawapan terakhirnya dihantar kepada sesi yang memulakannya. Setiap laporan membuatkan sesi itu berjalan sekali, yang menggunakan token.',
  'swarm.reportsTurnOff': 'Matikan',
  'swarm.reportsTurnOn': 'Hidupkan',
  'swarm.lead': 'Mengetuai swarm',
  'swarm.idleOne': '1 melahu',
  'swarm.idle': '{count} melahu',
  'session.searchOutline': 'Cari rangka…',
  'session.projectUnavailable': 'Sesi ini tiada direktori projek.',
  'session.noProjectSessions': 'Tiada sesi ditemui dalam projek ini.',
  'session.noMatchingProjectSessions': 'Tiada sesi yang sepadan.',
  'session.filterDefault': 'Lalai',
  'session.filterNoTools': 'Tanpa alat',
  'session.filterUser': 'Pengguna',
  'session.filterLabeled': 'Berlabel',
  'session.filterAll': 'Semua',
  'session.filterDefaultTitle': 'Sembunyikan entri tetapan',
  'session.filterNoToolsTitle': 'Lalai tolak hasil alat',
  'session.filterUserTitle': 'Hanya mesej pengguna',
  'session.filterLabeledTitle': 'Hanya entri berlabel',
  'session.filterAllTitle': 'Tunjukkan semuanya',
  'session.resizeTree': 'Ubah saiz bar pokok sesi',
  'session.labelEntry': 'Add or edit label',
  'session.copyMessage': 'Salin mesej',
  'session.fromSession': 'Dihantar oleh sesi “{name}”',
  'session.labelInput': 'Label',
  'session.removeLabel': 'Remove label',
  'session.labelPrompt': 'Label (empty to remove):',
  'session.confirmForkTitle': 'Fork daripada mesej ini?',
  'session.confirmForkMessage':
    'Sesi baharu dibuka dengan perbualan sehingga dan termasuk mesej ini. Sesi ini kekal seperti sedia ada.',
  'session.earlierMessages': 'Mesej terdahulu',
  'session.showingLatestMessages': 'Memaparkan {shown} terkini daripada {total} mesej.',
  'session.loadEarlierCount': 'Muat {count} terdahulu',
  'session.loadingEarlier': 'Memuatkan…',
  'session.loadEarlierFailed': 'Gagal memuatkan: {error}',
  'session.outlineLoadFailed': 'Tidak dapat memuatkan mesej ini: {error}',
  'session.labelSaveFailed': 'Failed to save label',
  'session.labelBlocked': 'pi masih menulis. Tetapkan label setelah ia selesai.',

  // ── Session command menu ──
  'menu.searchSessions': 'Cari Sesi',
  'menu.rename': 'Namakan semula',
  'menu.fork': 'Fork',
  'menu.clone': 'Klon',
  'menu.resumeTerminal': 'Sambung melalui Terminal',
  'menu.diff': 'Diff',
  'menu.modelUsage': 'Penggunaan Model',
  'menu.renamePrompt': 'Namakan semula sesi',
  'menu.renamed': 'Dinamakan semula',
  'menu.forkFailed': 'Fork gagal',
  'menu.noUserMessagesToFork': 'Tiada mesej pengguna untuk di-fork',
  'menu.loadMessagesFailed': 'Gagal memuatkan mesej',
  'menu.cloneFailed': 'Klon gagal',
  'menu.notImplemented': 'Belum dilaksanakan',

  // ── Sidebar row actions + archive ──
  'sidebar.archive': 'Arkib',
  'sidebar.archiveAction': 'Arkibkan',
  'sidebar.unarchive': 'Nyaharkib',
  'sidebar.rename': 'Namakan semula',
  'sidebar.delete': 'Padam…',
  'sidebar.moreActions': 'Lagi tindakan',
  'sidebar.archived': 'Diarkibkan',
  'sidebar.unarchived': 'Dipulihkan daripada arkib',
  'sidebar.deleted': 'Dipadamkan',
  'sidebar.actionFailed': 'Tindakan gagal',
  'sidebar.someFailed': '{failed} daripada {total} sesi tidak dapat diubah',
  'sidebar.confirmDeleteTitle': 'Padam “{name}”?',
  'sidebar.confirmDeleteSession':
    'Sesi dan keseluruhan perbualannya akan dipadamkan secara kekal. Ini tidak boleh dibuat asal.',
  'sidebar.confirmDeleteProject':
    'Setiap sesi dalam projek ini akan dipadamkan secara kekal. Ini tidak boleh dibuat asal.',
  'sidebar.archiveLoading': 'Memuatkan arkib…',
  'sidebar.archiveLoadFailed': 'Gagal memuatkan arkib',
  'sidebar.archiveEmpty': 'Belum ada yang diarkibkan.',
  'sidebar.noProject': '(tiada projek)',

  // ── Diff review modal ──
  'diff.title': 'Diff',
  'diff.loading': 'Memuatkan diff…',
  'diff.timeout': 'Diff tamat masa — sila cuba lagi.',
  'diff.empty': 'Tiada perubahan yang belum di-commit',
  'diff.notRepo': 'Bukan repositori git',
  'diff.changes': 'Perubahan',
  'diff.split': 'Dua lajur',
  'diff.unified': 'Satu lajur',
  'diff.more': 'Lagi',
  'diff.commentPlaceholder': 'Tinggalkan komen…',
  'diff.save': 'Simpan',
  'diff.cancel': 'Batal',
  'diff.delete': 'Padam',
  'diff.edit': 'Edit',
  'diff.sendOne': 'Hantar 1 komen',
  'diff.sendMany': 'Hantar {count} komen',
  'diff.reviewSubmitted': 'Semakan ditambah ke sembang',
  'diff.saveFailed': 'Gagal menyimpan komen',
  'diff.savingComment': 'Menyimpan komen…',
  'diff.line': 'Baris {line}',
  'diff.lines': 'Baris {start} hingga {end}',
  // Beside the line numbers of a comment on the version before the change.
  'diff.oldVersion': 'sebelum perubahan',
  'diff.draft': 'Draf',
  'diff.finishDrafts': 'Simpan atau batalkan draf anda dahulu',
  'diff.commentsFailed': 'Komen anda yang disimpan tidak dapat dimuatkan.',
  'diff.savedComments': 'Komen yang disimpan',
  'diff.strandedComments': 'Komen di luar perubahan ({count})',
  'diff.truncated': 'Diff terlalu besar untuk memaparkan setiap fail yang diubah.',
  'diff.explainFile': 'Terangkan fail',
  'diff.explainLines': 'Terangkan baris yang ditanda',
  'diff.explainHint':
    'Tandakan nombor baris untuk menerangkan sebahagian fail. Terangkan menghantar kod kepada model.',
  'diff.explainSends': 'Terangkan menghantar kod kepada model.',
  'diff.explanation': 'Penerangan',
  'diff.lineExplanation': 'Penerangan baris yang ditanda',
  'diff.explaining': 'Bertanya kepada model…',
  'diff.explainTooLarge':
    'Terlalu banyak kod untuk diterangkan sekali gus. Tandakan lebih sedikit baris dan cuba lagi.',
  'diff.explainUnavailable':
    'Pilihan ini tidak mempunyai teks, atau fail mungkin mengandungi rahsia.',
  'diff.showExplanation': 'Tunjukkan penerangan',
  'diff.explainFailed':
    'Tidak dapat memperoleh penerangan. Anda boleh cuba lagi atau menukar model dalam Tetapan.',
  'diff.explanationStale': 'Diff telah berubah sejak penerangan ini dibuat.',
  // Between two changes. A click shows these lines.
  'diff.unchangedLine': '1 baris tidak berubah',
  'diff.unchangedLines': '{count} baris tidak berubah',
  'diff.unfold': 'Tunjukkan baris ini',
  'diff.unfoldChanged': 'Fail ini telah berubah sementara itu. Tutup tetingkap dan buka semula.',
  'diff.unfoldFailed': 'Baris lain dalam fail ini tidak dapat ditunjukkan.',
  'diff.collapseAll': 'Runtuhkan semua',
  'diff.expandAll': 'Kembangkan semua',
  'diff.collapseFile': 'Runtuhkan fail',
  'diff.expandFile': 'Kembangkan fail',
  'diff.allInOne': 'Semua fail dalam satu halaman',
  'diff.files': 'Fail yang diubah',
  // "Seen" marks a file the user has finished reading.
  'diff.seenCount': '{seen} daripada {total} dilihat',
  'diff.lessImportant': 'Mungkin kurang penting',
  'diff.markSeen': 'Dilihat: {file}',
  'diff.commentCount': 'Komen: {count}',
  'diff.backToList': 'Kembali ke senarai',
  'diff.previousFile': 'Fail sebelumnya',
  'diff.nextFile': 'Fail seterusnya',
  'diff.seenNext': 'Dilihat, fail seterusnya',
  'diff.done': 'Selesai',
  'diff.markAsSeen': 'Tandakan sebagai sudah dilihat',
  'diff.markAsNotSeen': 'Tandakan sebagai belum dilihat',
  'diff.nextChange': 'Perubahan seterusnya',
  'diff.previousChange': 'Perubahan sebelumnya',
  'diff.changePosition': 'Perubahan {current} daripada {total}',
  // What happened to the file.
  'diff.typeChanged': 'Diubah',
  'diff.typeNew': 'Baharu',
  'diff.typeDeleted': 'Dipadam',
  'diff.typeRenamed': 'Dinamakan semula',
  'diff.renamedOnly': 'Dinamakan semula daripada {path}. Kandungannya sama.',
  'diff.nowExecutable': 'Kandungannya sama, tetapi fail ini kini boleh dijalankan sebagai program.',
  'diff.notExecutable':
    'Kandungannya sama, tetapi fail ini tidak lagi boleh dijalankan sebagai program.',
  'diff.noText': 'Fail ini ialah fail binari atau kosong, jadi tiada teks untuk dipaparkan.',

  // ── Terminal ──
  'terminal.title': 'Terminal',
  'terminal.tab': 'Shell {number}',
  'terminal.new': 'Terminal baharu',
  'terminal.end': 'Tamatkan terminal',
  'terminal.endTitle': 'Tamatkan shell {number}?',
  'terminal.endMessage':
    'Ini akan menghentikan shell dan program yang sedang berjalan di dalamnya.',
  'terminal.endFailed': 'Tidak dapat menamatkan terminal: {error}',
  'terminal.hide': 'Sembunyikan terminal (ia terus berjalan)',
  'terminal.maximize': 'Saiz penuh',
  'terminal.restore': 'Lebih kecil',
  'terminal.resize': 'Ubah saiz terminal',
  'terminal.addToChat': 'Tambah ke sembang',
  'terminal.selectHint': 'Tekan dan tahan pada perkataan untuk memilih teks.',
  'terminal.copy': 'Salin',
  'terminal.paste': 'Tampal',
  'terminal.pasteBlocked': 'Pelayar tidak membenarkan papan keratan dibaca.',
  'terminal.keys': 'Kekunci tambahan',
  'terminal.left': 'Anak panah kiri',
  'terminal.right': 'Anak panah kanan',
  'terminal.up': 'Anak panah atas',
  'terminal.down': 'Anak panah bawah',
  'terminal.empty': 'Tiada terminal yang sedang berjalan dalam {folder}.',
  'terminal.noOutput': 'Belum ada output.',
  'terminal.reconnecting': 'Sambungan terputus. Menyambung semula…',
  'terminal.otherWindow': 'Saiz ditetapkan untuk tetingkap lain.',
  'terminal.useThisSize': 'Muatkan pada tetingkap ini',
  'terminal.endedAway': 'Terminal ini telah tamat.',
  'terminal.endedEarly': 'Shell tamat sejurus selepas ia dimulakan (kod {code}).',
  'terminal.loadFailed': 'Terminal tidak dapat dimuatkan.',
  'terminal.tryAgain': 'Cuba lagi',
  'terminal.startFailed': 'Tidak dapat memulakan terminal: {error}',
  'terminal.noFolder': 'Folder {folder} tidak wujud.',
  'terminal.limit':
    '{count} terminal sedang berjalan, iaitu had maksimum. Tamatkan satu dahulu. Terminal tersebut berada dalam: {folders}',
  'terminal.openLinkTitle': 'Buka pautan ini?',
  'terminal.openLink': 'Buka',

  // ── Right sidebar ──
  'sidebar.scratchpad': 'Papan conteng',
  'sidebar.annotations': 'Anotasi',
  'sidebar.artifacts': 'Artifak',

  'projectFiles.title': 'Fail',
  'projectFiles.all': 'Semua fail',
  'projectFiles.changes': 'Perubahan',
  'projectFiles.changedFiles': 'Fail yang diubah',
  'projectFiles.root': 'Folder sesi',
  'projectFiles.search': 'Cari nama dan laluan fail',
  'projectFiles.results': 'Hasil carian',
  'projectFiles.ignored': 'Tunjukkan fail yang diabaikan',
  'projectFiles.refresh': 'Segarkan semula fail',
  'projectFiles.review': 'Semak diff',
  'projectFiles.preview': 'Kandungan fail baca sahaja',
  'projectFiles.loading': 'Memuatkan fail…',
  'projectFiles.limited':
    'Hanya sebahagian fail ditunjukkan. Buka folder atau perincikan carian anda.',
  'projectFiles.noMatches': 'Tiada fail yang sepadan.',
  'projectFiles.emptyFolder': 'Tiada fail untuk ditunjukkan dalam folder ini.',
  'projectFiles.emptyFile': 'Fail ini kosong.',
  'projectFiles.listError': 'Tidak dapat menyenaraikan fail. Cuba segarkan semula.',
  'projectFiles.previewError':
    'Fail ini tidak dapat dibuka. Fail ini mungkin telah dialihkan atau dibuang.',
  'projectFiles.deleted':
    'Fail ini telah dipadamkan. Semak diff untuk melihat apa yang telah dibuang.',
  'projectFiles.large': 'Fail melebihi 1 MiB tidak boleh dipratonton.',
  'projectFiles.binary': 'Hanya fail teks boleh ditunjukkan di sini.',
  'projectFiles.sensitive':
    'Fail ini mungkin mengandungi maklumat kelayakan, jadi kandungannya tidak ditunjukkan.',
  'projectFiles.modified': 'Diubah suai',
  'projectFiles.conflict': 'Konflik',
  'projectFiles.edit': 'Sunting',
  'projectFiles.resumeEdit': 'Sambung edit',
  'projectFiles.editorInput': 'Kandungan fail',
  'projectFiles.editUnchanged': 'Tiada perubahan yang belum disimpan',
  'projectFiles.drafts': 'Draf belum disimpan',
  'projectFiles.unsavedDraft': 'Draf belum disimpan',
  'projectFiles.draftRestored': 'Draf dipulihkan',
  'projectFiles.saving': 'Menyimpan…',
  'projectFiles.editSaved': 'Disimpan ke cakera',
  'projectFiles.changedAfterSave':
    'Fail ini berubah lagi selepas disimpan. Segarkan semula pratonton untuk melihatnya.',
  'projectFiles.saveError': 'Penyimpanan tidak dapat disahkan. Teks anda masih ada di sini.',
  'projectFiles.editTooLarge': 'Fail melebihi 1 MiB tidak boleh disimpan.',
  'projectFiles.editUnavailable':
    'Fail ini tidak lagi boleh disimpan di sini. Anda masih boleh menyalin draf anda.',
  'projectFiles.draftUnavailable':
    'Pelayar ini tidak dapat mengekalkan draf anda. Simpan atau salin teks anda sebelum keluar.',
  'projectFiles.editConflict': 'Fail ini telah berubah pada cakera. Draf anda masih ada di sini.',
  'projectFiles.viewDisk': 'Lihat versi cakera',
  'projectFiles.overwriteDisk': 'Tulis ganti versi cakera',
  'projectFiles.discardDraft': 'Buang draf',
  'projectFiles.confirmDiscard': 'Buang suntingan anda yang belum disimpan pada fail ini?',
  'projectFiles.manage': 'Urus',
  'projectFiles.newFile': 'Fail baharu',
  'projectFiles.newFolder': 'Folder baharu',
  'projectFiles.renameEntry': 'Namakan semula',
  'projectFiles.deleteEntry': 'Padam',
  'projectFiles.deleteFile': 'Padam fail',
  'projectFiles.deleteFolder': 'Padam folder',
  'projectFiles.deleteFileConfirm': 'Padam fail ini secara kekal?',
  'projectFiles.deleteFolderConfirm': 'Padam folder ini secara kekal?',
  'projectFiles.deleteEmptyOnly': 'Hanya folder kosong boleh dipadamkan.',
  'projectFiles.nameExists': 'Fail atau folder dengan nama itu sudah wujud.',
  'projectFiles.folderNotEmpty': 'Folder ini tidak kosong. Tiada apa-apa yang dipadamkan.',
  'projectFiles.entryChanged':
    'Item ini telah berubah pada cakera. Tutup dan buka semula Urus untuk mencuba lagi.',
  'projectFiles.protectedFolder':
    'Folder ini mengandungi entri yang dilindungi atau tidak dapat diperiksa sepenuhnya.',
  'projectFiles.nameRefused': 'Nama atau laluan ini tidak dibenarkan dalam Fail.',
  'projectFiles.actionUnsupported':
    'Sistem fail ini tidak menyokong tindakan tersebut dengan selamat.',
  'projectFiles.actionsOff': 'Penyuntingan dalam Fail dimatikan pada mesin ini.',
  'projectFiles.actionUnconfirmed':
    'Tiada jawapan yang jelas diterima, jadi tidak diketahui sama ada tindakan itu telah dilakukan.',
  'projectFiles.actionUnconfirmedList': 'Senarai ini menunjukkan apa yang ada sekarang.',
  'projectFiles.finishEntryDraft':
    'Simpan atau buang draf anda di sini sebelum menamakan semula atau memadamkan item ini.',
  'projectFiles.action-create-file': '{path} telah dicipta',
  'projectFiles.action-create-folder': '{path} telah dicipta',
  'projectFiles.action-rename': 'Dinamakan semula kepada {path}',
  'projectFiles.action-delete': '{path} telah dipadamkan',
  'sidebar.howArtifactsWork': 'Cara artifak berfungsi',
  'sidebar.expandPanel': 'Kembangkan panel',
  'sidebar.hidePanel': 'Sembunyikan panel',
  'sidebar.scratchpadPlaceholder': 'Tulis nota peringkat projek, papan conteng, tugasan...',
  'sidebar.resizeScratchpad': 'Ubah saiz bar papan conteng',
  'scratchpad.edit': 'Sunting',
  'scratchpad.preview': 'Pratonton',
  'scratchpad.replaced':
    'Halaman pi-web versi lama atau pi-web-ctl telah menulis ganti teks dalam nota ini. Teks tersebut telah disimpan.',
  'scratchpad.replacedFailed': 'Teks tidak dapat dimuatkan. Cuba lagi.',
  'scratchpad.showReplaced': 'Tunjukkan teks',
  'scratchpad.conflict':
    'Nota ini telah diubah di sini dan di tempat lain pada masa yang sama. Kedua-dua teks ada di situ, di antara tanda. Simpan yang anda mahu dan buang tanda tersebut.',

  // ── Activity view ──
  // What an AI agent did or is doing, as short labels without a subject: "Read
  // auth.js" is the past tense, not an instruction. {object} is a command, a file
  // name or a tool name and may stand anywhere. The phrases from
  // 'activity.commandsOne' to 'activity.toolUsesMany' are joined into one line
  // ("ran 4 commands, read 2 files"), so they start in lowercase.
  'activity.stepsTitle': 'Langkah',
  'activity.stepsEmpty': 'Klik baris kerja ejen dalam sembang untuk melihat langkah-langkahnya.',
  'activity.working': 'Sedang bekerja…',
  'activity.thought': 'Berfikir',
  'activity.running': 'Menjalankan {object}',
  'activity.ran': 'Telah menjalankan {object}',
  'activity.runningNothing': 'Menjalankan arahan',
  'activity.ranNothing': 'Telah menjalankan arahan',
  'activity.searching': 'Mencari {object}',
  'activity.searched': 'Telah mencari {object}',
  'activity.searchingNothing': 'Mencari',
  'activity.searchedNothing': 'Telah mencari',
  'activity.reading': 'Membaca {object}',
  'activity.read': 'Telah membaca {object}',
  'activity.readingNothing': 'Membaca fail',
  'activity.readNothing': 'Telah membaca fail',
  'activity.editing': 'Menyunting {object}',
  'activity.edited': 'Telah menyunting {object}',
  'activity.editingNothing': 'Menyunting fail',
  'activity.editedNothing': 'Telah menyunting fail',
  'activity.writing': 'Menulis {object}',
  'activity.wrote': 'Telah menulis {object}',
  'activity.writingNothing': 'Menulis fail',
  'activity.wroteNothing': 'Telah menulis fail',
  'activity.listing': 'Menyenaraikan {object}',
  'activity.listed': 'Telah menyenaraikan {object}',
  'activity.listingNothing': 'Menyenaraikan folder',
  'activity.listedNothing': 'Telah menyenaraikan folder',
  'activity.using': 'Menggunakan {object}',
  'activity.used': 'Telah menggunakan {object}',
  'activity.commandsOne': 'menjalankan {count} arahan',
  'activity.commandsMany': 'menjalankan {count} arahan',
  'activity.searchesOne': 'mencari {count} kali',
  'activity.searchesMany': 'mencari {count} kali',
  'activity.filesReadOne': 'membaca {count} fail',
  'activity.filesReadMany': 'membaca {count} fail',
  'activity.filesEditedOne': 'menyunting {count} fail',
  'activity.filesEditedMany': 'menyunting {count} fail',
  'activity.filesWrittenOne': 'menulis {count} fail',
  'activity.filesWrittenMany': 'menulis {count} fail',
  'activity.foldersListedOne': 'menyenaraikan {count} folder',
  'activity.foldersListedMany': 'menyenaraikan {count} folder',
  'activity.toolUsesOne': 'menggunakan {tool}',
  'activity.toolUsesMany': 'menggunakan {tool} {count} kali',
  'activity.join': '{first}, {next}',
  'activity.stepsOne': '{count} langkah',
  'activity.stepsMany': '{count} langkah',
  'activity.failuresOne': '{count} gagal',
  'activity.failuresMany': '{count} gagal',
  'activity.imagesOne': '{count} imej',
  'activity.imagesMany': '{count} imej',
  'activity.failed': 'gagal',
  'activity.cancelled': 'dibatalkan',
  'activity.interrupted': 'terganggu',
  'activity.noResult': 'tiada hasil',
  'activity.timedOut': 'tamat masa',
  'activity.exitCode': 'kod keluar {code}',
  'activity.milliseconds': '{count}ms',
  'activity.seconds': '{count}s',
  'activity.minutes': '{minutes}min {seconds}s',
  'activity.hours': '{hours}j {minutes}m',
  'activity.command': 'Arahan',
  'activity.input': 'Input',
  'activity.output': 'Output',
  'activity.content': 'Kandungan',
  'activity.changes': 'Perubahan',
  'activity.copyBlock': 'Salin {name}',
  'activity.showAll': 'Tunjukkan semua',
  'activity.showAllLines': 'Tunjukkan semua {count} baris',
  'activity.showLess': 'Tunjukkan kurang',
  'activity.copyLink': 'Salin pautan ke langkah ini',
  'activity.fork': 'Cabangkan sesi dari langkah ini',

  // ── Chat composer ──
  'composer.placeholder': 'Sambung sesi pi ini…',
  'composer.send': 'Hantar',
  'composer.queueHint':
    'Masukkan ke baris gilir untuk selepas respons semasa (Ctrl+Enter untuk memandu sekarang)',
  'composer.removeQueued': 'Buang mesej dalam baris gilir',
  'composer.queueActive': 'Baris gilir',
  'composer.queuePaused': 'Gilir dijeda',
  'composer.queueQueuedCount': 'digilir',
  'composer.queueSteeringCount': 'memandu',
  'composer.pause': 'Jeda',
  'composer.resume': 'Sambung',
  'composer.queuePauseHint': 'Tahan mesej giliran sehingga disambung semula',
  'composer.queueResumeHint': 'Hantar mesej giliran secara automatik selepas respons semasa tamat',
  'composer.queueAria': 'Mesej menunggu',
  'composer.steerTag': 'memandu',
  'composer.extensionStatus': 'Status',
  'composer.extensionStatusAria': 'Status sambungan',
  'composer.extensionStatusTitle': 'Status sambungan',
  'composer.extensionStatusHint':
    'Baris yang diterbitkan sambungan dengan setStatus. Mengosongkan menyembunyikan satu baris sehingga teksnya berubah; ia tidak menghentikan kerja.',
  'composer.extensionStatusClear': 'Kosongkan',
  'composer.extensionStatusClearAll': 'Kosongkan semua',
  'composer.extensionStatusJustNow': 'kini',
  'composer.extensionStatusMinutes': '{count}m',
  'composer.extensionStatusHours': '{count}j',
  'composer.extensionStatusDays': '{count}h',
  'composer.queueNavigate': 'navigasi',
  'composer.queueEdit': 'sunting',
  'composer.queueDelete': 'padam',
  'composer.queueSendNow': 'hantar sekarang',
  'composer.queueExit': 'keluar',
  'composer.queueImageCount': 'Imej dilampirkan: {count}',
  'composer.queuePauseFailed': 'Tidak dapat menjeda baris gilir: {error}',
  'composer.queueResumeFailed': 'Tidak dapat menyambung semula baris gilir: {error}',
  'composer.queueAddFailed': 'Tidak dapat menggilir mesej: {error}',
  'composer.queueSavedLocally': 'hantar auto',
  'composer.queueSavedLocallyHint':
    'Mesej dalam baris gilir disimpan pada pelayan dan akan dihantar secara automatik apabila pekerja melahu — walaupun anda menutup pelayar',
  'composer.cancel': 'Batal',
  'composer.idle': 'melahu',
  'composer.unavailable': 'tidak tersedia',
  'composer.attachPhotos': 'Lampirkan foto',
  'composer.attachmentText': 'Teks dipilih',
  'composer.viewAttachment': 'Lihat teks dipilih',
  'composer.removeAttachment': 'Buang lampiran',
  'composer.expand': 'Kembangkan editor',
  'composer.searchModels': 'Cari model…',
  'composer.refreshModels': 'Muat semula senarai model daripada pi',
  'composer.noModels': 'pi tiada model yang sedia digunakan',
  'composer.noModelsHint':
    'Log masuk ke penyedia dengan /login dalam pi. Jika model anda ditambah oleh sambungan, periksa bahawa pi-web menemui program yang diperlukannya (PATH dalam ~/.config/pi-web/env) dan bahawa anda telah log masuk kepadanya. Kemudian muat semula senarai ini.',
  'composer.switchModel': 'Tukar model',
  'composer.switchEffort': 'Tukar tahap usaha',
  'composer.modelPlaceholder': 'Model',
  'composer.copyPath': 'Klik untuk salin laluan',
  'composer.focusShortcut': '{key} untuk fokus',
  'composer.cancelRunning': 'Batalkan respons yang berjalan',
  'composer.cancelExternalRun':
    'Sesi ini sedang berjalan di luar pi-web (contohnya dalam terminal). Hentikannya di sana.',
  'composer.queuedBehindExternalRun':
    'Digilir: sesi ini sedang berjalan dalam terminal. Mesej anda dihantar apabila larian itu tamat.',
  'composer.contextDetails': 'Klik untuk butiran',
  'composer.contextUsageAria': 'Penggunaan konteks, tunjukkan butiran',
  'composer.contextUnknownAfterCompaction':
    'Saiz konteks tidak diketahui sejurus selepas pemadatan. Saiz akan diukur semula dengan respons seterusnya.',
  'composer.contextEstimatedAfterCompaction':
    'Kira-kira {used} daripada {limit} token selepas pemadatan (anggaran pi). Diukur semula dengan respons seterusnya.',
  'composer.compact': 'Padatkan konteks',
  'composer.compacting': 'Sedang memadatkan…',
  'composer.compactingStatus': 'sedang memadatkan',
  'composer.scheduleStartError': 'Larian berjadual ini tidak dimulakan: {error}',
  'composer.sendError': 'pi tidak menerima mesej terakhir: {error}',
  'composer.jobLeft':
    'pi telah ditutup selepas 2 jam tanpa kerja, sementara satu tugas latar belakang masih berjalan. Tugas itu mungkin diteruskan, tetapi ia tidak lagi dapat membangunkan pi. Hantar mesej untuk memulakan pi semula.',
  'composer.compactStarted': 'Sedang memadatkan konteks…',
  'composer.compactDone': 'Konteks dipadatkan',
  'composer.compactDoneWithSizes': 'Konteks dipadatkan: {before} → ~{after} token',
  'composer.compactNothing': 'Tiada apa-apa untuk dipadatkan lagi: sesi ini terlalu kecil',
  'composer.compactAlready': 'Sudah dipadatkan: tiada perubahan baharu sejak pemadatan terakhir',
  'composer.compactTimedOut': 'Pemadatan mengambil masa terlalu lama lalu dihentikan',
  'composer.compactCancelled': 'Pemadatan dibatalkan',
  'composer.compactFailed': 'Pemadatan gagal: {error}',
  'composer.compactNoDetail': 'tiada butiran',
  'composer.compactBlockedRunning': 'Tunggu sehingga respons semasa selesai, kemudian padatkan.',
  'composer.compactBlockedExternal':
    'Sesi ini sedang berjalan dalam terminal. Padatkannya di sana atau selepas proses itu tamat.',
  'composer.autoCompactDone': 'pi memadatkan konteks secara automatik',
  'composer.autoCompactDoneWithSizes':
    'pi memadatkan konteks secara automatik: {before} → ~{after} token',
  'composer.autoCompactFailed': 'Pemadatan automatik gagal: {error}',
  'composer.compactCommandDescription':
    'Padatkan konteks. Tambahkan arahan tentang perkara yang perlu dikekalkan dalam ringkasan.',
  'composer.compactNoImages':
    '/compact tidak boleh membawa imej. Buang imej tersebut atau hantarkannya dahulu.',
  'composer.compactNoAttachments':
    '/compact tidak boleh membawa teks yang dipilih. Buang lampiran itu atau hantar dahulu.',
  'composer.compactAlreadyRunning': 'Pemadatan sedang dijalankan. Cuba lagi apabila selesai.',
  'composer.compactShortcutUnavailable':
    'Belum ada penggunaan konteks untuk dipaparkan. Taip /compact untuk memadatkan juga.',
  'composer.cancelCompaction': 'Batalkan pemadatan',
  'composer.reloadCommandDescription':
    'Mulakan semula pi untuk sesi ini, dengan pelayan MCP, sambungan dan kemahiran semasanya.',
  'composer.reloadNoAttachments':
    '/reload tidak boleh membawa lampiran. Buang lampiran itu, atau hantar dahulu.',
  'composer.reloaded': 'Dimuat semula: sesi ini kini menggunakan tetapan semasa pi.',
  'composer.reloadBlocked': 'Tunggu respons semasa selesai, kemudian muat semula.',
  'command.mode': 'Dijalankan sebagai arahan.',
  'command.modeShared': 'pi melihat output bersama mesej anda yang seterusnya.',
  'command.modeNotShared': 'pi tidak melihatnya.',
  'command.sendAsMessage': 'Hantar sebagai mesej',
  'command.messageMode': 'Dihantar sebagai mesej. Ia tidak dijalankan.',
  'command.changeToCommand': 'Tukar kepada arahan',
  'command.mayHaveRun': 'Tiada jawapan diterima. Ini mungkin sudah dijalankan: semak dahulu.',
  'command.run': 'Jalankan arahan',
  'command.status': 'arahan sedang berjalan',
  'command.running': 'Sedang berjalan…',
  'command.stop': 'Hentikan arahan',
  'command.stopShort': 'Henti',
  'command.stopping': 'Sedang menghentikan…',
  'command.stopped': 'Dihentikan',
  'command.stoppedBeforeStart': 'Dihentikan sebelum bermula',
  'command.stopFailed': 'Tidak dapat menghentikan arahan: {error}',
  'command.exitCode': 'Kod keluar {code}',
  'command.failed': 'Tidak dapat menjalankan arahan: {error}',
  'command.noOutput': 'Tiada output',
  'command.notShared': 'pi tidak melihat ini',
  'command.showEarlier': 'Tunjukkan baris terdahulu ({count})',
  'command.showAll': 'Tunjukkan semua output',
  'command.showLess': 'Tunjukkan kurang',
  'command.truncated': 'Hanya bahagian akhir output disimpan.',
  'command.truncatedWithPath': 'Hanya bahagian akhir output disimpan. Output penuh: {path}',
  'command.truncatedWithError':
    'Hanya bahagian akhir output disimpan. Selebihnya tidak dapat disimpan: {error}',
  'command.noAttachments':
    'Arahan tidak boleh membawa lampiran. Alih keluar lampiran, atau hantar sebagai mesej.',
  'command.alreadyRunning': 'Satu arahan sudah sedang berjalan. Hentikannya dahulu.',
  'command.blockedCompacting': 'Konteks sedang dipadatkan. Jalankan arahan selepas itu.',
  'command.blockedExternal':
    'Sesi ini sedang berjalan dalam terminal. Jalankan arahan di sana, atau apabila larian itu tamat.',
  'command.needsUpdate':
    'Mesin ini memerlukan pi-web yang lebih baharu untuk menjalankan arahan. Kemas kininya dahulu.',
  'command.blocksThis': 'Satu arahan sedang berjalan. Hentikannya atau tunggu sehingga selesai.',
  'composer.compactCannotCancel':
    'Versi pi ini tidak boleh membatalkan pemadatan (memerlukan pi 0.85.0 atau lebih baharu). Pemadatan akan selesai sendiri.',
  'composer.queuedBehindCompaction':
    'Dalam baris gilir: mesej anda akan dihantar apabila pemadatan selesai.',
  'composer.pathCopied': 'Laluan disalin',
  'composer.stopNoAnswer':
    'Belum ada jawapan kepada Henti. Jawapan mungkin masih akan tiba. Menutup tab pi-web yang lain boleh membantu.',
  'composer.machineOffline': 'Tidak dihantar: {name} di luar talian. Teks anda masih ada di sini.',
  'composer.draftWasBeingSent':
    'Sambungan terputus semasa menghantar mesej ini. Pastikan mesej ini belum sampai sebelum anda menghantarnya semula.',
  'composer.draftImagesLost': 'Imej yang tidak dapat disimpan: {count}. Lampirkannya sekali lagi.',

  // ── Settings ──
  'settings.notSaved': 'Ini tidak disimpan. Hanya pelayar ini yang menggunakannya buat masa ini.',
  'settings.tooManyChanges':
    'Ini tidak disimpan: terlalu banyak perubahan hari ini. Hanya pelayar ini yang menggunakannya buat masa ini. Cuba lagi esok.',
  'settings.title': 'Tetapan',
  'settings.appearance': 'Penampilan',
  'settings.theme': 'Tema',
  'settings.themeHint': 'Terpakai untuk setiap pelayar yang menghala ke instance ini.',
  'settings.greetings': 'Ucapan bermusim',
  'settings.greetingsHint':
    'Ucapan ringkas pada hari istimewa, seperti Tahun Baharu. Dipaparkan sekali sahaja, kemudian ia tidak lagi mengganggu.',
  'settings.themeDark': 'Gelap',
  'settings.themeLight': 'Cerah',
  'settings.themeCustom': 'Tersuai',
  'settings.userThemes': 'Tema anda',
  'settings.userThemesHint':
    'Tambah tema warna anda sendiri. Setiap satu ialah fail CSS dalam folder di bawah; fail yang anda letakkan sendiri di situ akan muncul apabila halaman dimuatkan pada kali seterusnya.',
  'settings.userThemesEmpty': 'Belum ada tema anda sendiri.',
  'settings.userThemeAdd': 'Tambah tema',
  'settings.userThemeEditTitle': 'Sunting “{name}”',
  'settings.userThemeEdit': 'Sunting',
  'settings.userThemeEditNamed': 'Sunting {name}',
  'settings.userThemeRemove': 'Alih keluar',
  'settings.userThemeRemoveNamed': 'Alih keluar {name}',
  'settings.userThemeUse': 'Guna',
  'settings.userThemeUseNamed': 'Guna {name}',
  'settings.userThemeActive': 'Aktif',
  'settings.userThemeName': 'Nama',
  'settings.userThemeNameHint': 'Huruf kecil, digit dan tanda sempang, sehingga 32 aksara.',
  'settings.userThemeCss': 'CSS',
  'settings.userThemeCssHint':
    'Gayakan pemilih [data-theme="{name}"]. Mana-mana tetapan yang anda tinggalkan akan mengekalkan nilai lalai gelap.',
  'settings.userThemeConfirmRemove': 'Alih keluar tema “{name}”?',
  'settings.userThemeConfirmRemoveMessage':
    'Fail CSSnya akan dipadamkan. Tindakan ini tidak boleh dibuat asal.',
  'settings.interfaceFont': 'Fon antara muka',
  'settings.interfaceFontHint': 'Fon untuk antara muka aplikasi — menu, senarai, pengepala.',
  'settings.contentFont': 'Fon kandungan',
  'settings.contentFontHint': 'Fon untuk teks mesej yang dipaparkan. Kod menggunakan fon kod.',
  'settings.codeFont': 'Fon kod',
  'settings.codeFontHint': 'Fon untuk kod, perintah dan output alat.',
  'settings.interfaceFontSize': 'Saiz fon antara muka',
  'settings.interfaceFontSizeHint': 'Saiz teks antara muka aplikasi (px).',
  'settings.contentFontSize': 'Saiz fon kandungan',
  'settings.contentFontSizeHint': 'Saiz teks mesej yang dipaparkan (px).',
  'settings.fontBuiltIn': 'Terbina dalam',
  'settings.fontInstalled': 'Installed',
  'settings.fontDetectUnsupported':
    'This browser cannot list installed fonts. Use Custom… to type a font name.',
  'settings.fontDetectDenied':
    'Could not read installed fonts (permission denied). Use Custom… to type a font name.',
  'settings.fontActions': 'Tindakan',
  'settings.fontTheme': 'Daripada tema',
  'settings.fontMono': 'Monospace',
  'settings.fontSystem': 'Sistem',
  'settings.fontSans': 'Sans-serif',
  'settings.fontSerif': 'Serif',
  'settings.fontDetect': 'Kesan fon yang dipasang…',
  'settings.fontCustomOption': 'Tersuai…',
  'settings.fontFamilyPlaceholder': 'Nama keluarga fon',

  'settings.language': 'Bahasa',
  'settings.languageHint':
    'Bahasa untuk antara muka aplikasi. Mengubahnya akan memuat semula halaman.',
  'settings.customLanguages': 'Bahasa tersuai',
  'settings.customLanguagesHint':
    'Tambah atau ganti bahasa sebagai JSON — tatasusunan { "code", "label", "strings": { … } }. Kunci yang hilang akan kembali ke bahasa Inggeris. Guna "Salin kunci Inggeris" untuk templat permulaan, kemudian "Simpan & guna".',
  'settings.copyEnglishKeys': 'Salin kunci Inggeris',
  'settings.saveApply': 'Simpan & guna',

  'settings.sessionsList': 'Senarai Sesi',
  'settings.spinnerStyle': 'Gaya pemutar',
  'settings.spinnerStyleHint': 'Animasi yang dipaparkan di sebelah sesi yang berjalan.',
  'settings.showBtw': 'Tunjukkan sembang btw dalam senarai',
  'settings.showBtwHint':
    'Sertakan sembang conteng btw sekali guna dalam senarai sesi. Disembunyikan secara lalai.',

  'settings.diffReview': 'Semakan diff',
  'settings.explanationModel': 'Model penerangan',
  'settings.explanationModelHint':
    'Penjelasan hanya menghantar perubahan yang dipaparkan atau baris yang ditanda apabila anda memintanya. Ia tidak sekali-kali menghantar sembang anda.',
  'settings.explanationChatModel': 'Model sembang',
  'settings.sessionTitles': 'Tajuk Sesi',
  'settings.autoTitle': 'Jana tajuk secara automatik',
  'settings.autoTitleHint':
    'Biarkan pi-web menamakan sesi secara automatik daripada mesej pertama.',
  'settings.whenToTitle': 'Bila hendak beri tajuk',
  'settings.whenToTitleHint': 'Beri tajuk sesi sekali, atau segarkan apabila fokus berubah.',
  'settings.titleOnce': 'Sekali setiap sesi',
  'settings.titleEachTurn': 'Setiap mesej baharu',
  'settings.titleModel': 'Model tajuk',
  'settings.titleModelHint':
    'Terbina dalam ialah heuristik perkataan percuma dan segera (tanpa AI). Pilih model untuk tajuk yang lebih bijak — yang kecil dan pantas adalah ideal.',
  'settings.titleBuiltin': 'Heuristik terbina dalam (tanpa AI)',

  'settings.sessionDisplay': 'Paparan sesi',
  'settings.activityView': 'Paparan aktiviti',
  'settings.activityViewHint':
    'Menunjukkan setiap rangkaian pemikiran dan panggilan alat sebagai satu baris dalam sembang. Klik baris itu untuk melihat langkah-langkahnya.',
  'settings.activityViewNote':
    'Semasa ini dihidupkan, tiga tetapan seterusnya tidak memberi kesan.',
  'settings.thinkingExpanded': 'Tunjukkan pemikiran secara lalai',
  'settings.thinkingExpandedHint':
    'Apabila dihidupkan, pemikiran model dikembangkan semasa sesi dimuat. Anda masih boleh menukarnya setiap sesi dari pengepala.',
  'settings.toolsVisible': 'Tunjukkan panggilan alat secara lalai',
  'settings.toolsVisibleHint':
    'Apabila dimatikan, panggilan alat dan pemampatan disembunyikan semasa dimuat — berguna untuk skrin kecil.',
  'settings.toolOutputsExpanded': 'Kembangkan hasil alat secara lalai',
  'settings.toolOutputsExpandedHint':
    'Apabila dihidupkan, blok hasil alat dimuat dalam keadaan dikembangkan dan bukan dilipat.',
  'settings.terminalLive': 'Papar larian pi-web secara langsung dalam terminal',
  'settings.terminalLiveHint':
    'Apabila sesi juga dibuka dalam terminal pi pada mesin ini, paparkan strim jawapan pi-web di atas kotak inputnya. Berkuat kuasa pada kali seterusnya terminal membuka sesi.',

  'settings.filesEdit': 'Benarkan pengeditan dalam Fail',
  'settings.filesEditHint':
    'Benarkan tab Fail menyimpan fail teks di dalam folder sesi pada mesin ini.',
  'settings.groupShared': 'Semua mesin',
  'settings.groupPerMachine': 'Setiap mesin',
  'settings.machineOptions': 'Pilihan mesin lain',
  'settings.machineUnavailable': 'Tetapan ini tidak dapat diubah sekarang: {status}.',
  'settings.machineLoadFailed': 'Tidak dapat memuatkan tetapan daripada {name}: {error}',
  'settings.machineSaveFailed': 'Tidak dapat menyimpan pada {name}: {error}',
  'settings.defaultModel': 'Model lalai',
  'settings.defaultModelHint': 'Sesi baharu pada mesin ini bermula dengan model ini.',
  'settings.defaultThinking': 'Tahap pemikiran lalai',
  'settings.defaultThinkingHint': 'Digunakan apabila model menyokongnya.',
  'settings.piDefault': 'lalai pi sendiri',
  'settings.systemUsage': 'Tunjukkan penggunaan CPU dan memori',
  'settings.systemUsageHint':
    'Di bawah kotak mesej untuk mesin tempat sesi dijalankan, dan dalam palet carian serta menu mesin untuk setiap mesin. Dikemas kini setiap 2 saat.',
  'settings.systemUsageWebsiteHint':
    'Dalam palet carian dan menu mesin, bagi setiap mesin, semasa salah satu daripadanya terbuka.',
  'settings.touchFocus': 'Fokus pada kotak mesej di telefon dan tablet',
  'settings.touchFocusHint':
    'Meletakkan kursor di situ apabila anda membuka sesi. Papan kekunci kemudiannya mungkin menutupi sembang.',

  'usage.cpu': 'CPU',
  'usage.memory': 'Memori',
  'usage.title': 'CPU dan memori yang sedang digunakan pada {name}',

  'settings.artifacts': 'Artifak',
  'settings.showArtifacts': 'Tunjukkan panel Artifak',
  'settings.showArtifactsHint':
    'Paparkan fail yang ditulis ejen dan blok kod besar dalam tab bar sisi kanan. Apabila dimatikan, tab disembunyikan.',
  'settings.includeFilter': 'Penapis sertakan',
  'settings.includeFilterHint':
    'Glob dipisahkan koma (cth. *.md, *.html, artifacts/**). Hanya fail yang sepadan dipaparkan. Biarkan kosong untuk paparkan semua; sebarang penapis juga menyembunyikan cebisan kod sembang yang terlepas.',

  'settings.terminal': 'Terminal dalam pelayar',
  'settings.terminalHint':
    'Shell sebenar dalam folder sesi, pada komputer tempat pi-web ini berjalan. Ia bermula hanya apabila anda membukanya. Mematikan tetapan ini akan menamatkan setiap terminal yang terbuka.',
  'settings.terminalAccessHint':
    'Sesiapa yang boleh menggunakan pi-web ini boleh menggunakannya. Had yang anda tetapkan dalam pi tidak terpakai padanya.',

  'settings.notifications': 'Pemberitahuan',
  'settings.notifyReady': 'Beritahu apabila respons sedia',
  'settings.notifyReadyHint':
    'Memainkan bunyi dan menunjukkan pemberitahuan apabila sembang selesai.',
  'settings.notifyUnsupported': 'Pelayar ini tidak dapat memaparkan pemberitahuan.',
  'settings.notifyBlocked': 'Pelayar ini menyekat pemberitahuan daripada alamat ini.',
  'settings.notifyOffTitle': 'Matikan pemberitahuan pada semua peranti?',
  'settings.notifyOffMessage':
    'Semua peranti anda berkongsi tetapan ini. Untuk menghidupkannya semula, gunakan pelayar yang membenarkan pemberitahuan.',
  'settings.notifyOffConfirm': 'Matikan',
  'settings.notifyAllMachines':
    'Meliputi semua mesin anda. Pemberitahuan daripada mesin lain menyatakan nama mesin tersebut.',
  // Adding pi-web to the home screen or dock of the device. In quotes: names of menu
  // entries of iOS and of Safari on a Mac; use the ones Apple uses in the language.
  'settings.installApp': 'Pasang sebagai aplikasi',
  'settings.installAppHint': 'Ikon dan tetingkapnya sendiri, tanpa bar pelayar.',
  'settings.installAppButton': 'Pasang',
  'settings.installAppShareMenu':
    'Ketik Kongsi, kemudian “Tambah ke Skrin Utama”. Pada iPhone atau iPad, pemberitahuan hanya berfungsi dalam aplikasi: hidupkannya di sana.',
  'settings.installAppFileMenu':
    'Dalam Safari, buka menu Fail dan pilih “Tambah ke Dock” (macOS 14 atau lebih baharu).',
  'settings.doneSound': 'Bunyi selesai',
  'settings.doneSoundHint': 'Bunyi yang dimainkan apabila respons sedia.',

  'settings.catGatekeeper': 'Penjaga Kucing',
  'settings.catEnable': 'Dayakan Penjaga Kucing',
  'settings.catEnableHint': 'Seekor kucing muncul apabila tiba masa untuk berehat.',
  'settings.catFocus': 'Masa fokus (minit)',
  'settings.catFocusHint': 'Kerja tanpa gangguan sebelum kucing muncul.',
  'settings.catBreak': 'Masa rehat (minit)',
  'settings.catBreakHint': 'Berapa lama kucing menjauhkan anda.',
  'settings.catBedtime': 'Waktu tidur',
  'settings.catBedtimeHint': 'Apabila kucing mengucapkan selamat malam.',
  'settings.catWakeup': 'Waktu bangun',
  'settings.catWakeupHint': 'Apabila kucing membenarkan anda kembali.',
  'settings.catSleep': 'Peringatan tidur (minit)',
  'settings.catSleepHint': 'Berapa lama kucing yang mengantuk bertahan sebelum mengunci.',

  'previews.title': 'Pratonton',
  'previews.name': 'Pratonton aplikasi yang sedang berjalan',
  'previews.hint':
    'Buka aplikasi yang berjalan pada komputer yang sama dengan pi-web, seperti pelayan pembangunan, dalam pelayar anda.',
  'previews.access':
    'Ia dibuka pada semua peranti anda, tetapi hanya dalam rangkaian Tailscale anda dan hanya apabila anda telah log masuk ke pi-web.',
  'previews.localOnly':
    'Ia hanya dibuka pada komputer tersebut. Peranti anda yang lain memerlukan Tailscale dan token akses.',
  'previews.openNow': 'Dibuka sekarang',
  'previews.empty': 'Belum ada pratonton. Masukkan port yang digunakan oleh aplikasi anda.',
  'previews.port': 'Port',
  'previews.add': 'Tambah',
  'previews.untitled': 'Aplikasi pada port {port}',
  'previews.running': 'Berjalan pada port {port}',
  'previews.stopped': 'Tidak berjalan, port {port}',
  'previews.open': 'Buka',
  'previews.openNamed': 'Buka {name}',
  'previews.close': 'Tutup',
  'previews.closeNamed': 'Tutup {name}',
  'previews.closeAll': 'Tutup semua',
  'previews.choose': 'Aplikasi',
  'previews.another': 'Aplikasi lain…',
  'previews.reload': 'Muat semula',
  'previews.newTab': 'Buka dalam tab baharu',
  'previews.loading': 'Membuka {name}…',
  'previews.emptyTitle': 'Lihat aplikasi anda yang sedang berjalan di sini',
  'previews.stoppedTitle': '{name} tidak berjalan',
  'previews.stoppedText':
    'Tiada respons pada port {port}. Aplikasi akan dipaparkan semula di sini sebaik sahaja ia berjalan.',
  'previews.ask': 'Minta pi memulakannya',
  'previews.askText': 'Sila mulakan aplikasi pada port {port}.',
  'previews.end': 'Tutup pratonton',
  'previews.openPreview': 'Buka pratonton',
  'previews.grabbing': '{name} asyik mengambil alih papan kekunci, jadi ia tidak lagi dipaparkan.',
  'previews.showAgain': 'Papar semula',
  'previews.errorOff': 'Pratonton dimatikan.',
  'previews.errorBadPort': 'Masukkan port antara 1 hingga 65535.',
  'previews.errorOwnPort': 'Port ini milik pi-web. Masukkan port aplikasi anda.',
  'previews.errorNoPort': 'Terlalu banyak pratonton yang dibuka. Tutup satu dahulu.',
  'previews.errorAddress': 'Tailscale tidak dapat memberikan alamat kepada aplikasi ini: {error}',

  'settings.mcpServers': 'Pelayan MCP',
  'settings.mcpIntro':
    'Pelayan Model Context Protocol memberikan pi alat tambahan. Ini ialah pelayan peringkat pengguna anda, tersedia dalam setiap projek.',
  'settings.mcpApplyHint':
    'Perubahan terpakai untuk sesi baharu. Dalam sesi yang sedang berjalan, hantar /reload.',
  'settings.mcpConfigError':
    'Fail ini tidak boleh disunting di sini sehingga ia dibetulkan secara manual: {error}',
  'settings.mcpEmpty': 'Belum ada pelayan MCP.',
  'settings.mcpIncomplete': 'Tiada arahan atau URL',
  'settings.mcpAdd': 'Tambah pelayan',
  'settings.mcpAddTitle': 'Tambah pelayan MCP',
  'settings.mcpEditTitle': 'Sunting “{name}”',
  'settings.mcpEdit': 'Sunting',
  'settings.mcpEditNamed': 'Sunting {name}',
  'settings.mcpRemove': 'Buang',
  'settings.mcpRemoveNamed': 'Buang {name}',
  'settings.mcpEnabled': 'Didayakan',
  'settings.mcpEnabledNamed': 'Dayakan {name}',
  'settings.mcpConfirmRemove': 'Buang pelayan MCP “{name}”?',
  'settings.mcpConfirmRemoveMessage':
    'Entrinya dipadam daripada mcp.json. Log masuk OAuth yang disimpan untuknya dikekalkan.',
  'settings.mcpName': 'Nama',
  'settings.mcpNameHint': 'Huruf, digit, _ dan - sahaja.',
  'settings.mcpTransport': 'Jenis',
  'settings.mcpTransportStdio': 'Arahan setempat (stdio)',
  'settings.mcpTransportHttp': 'URL jauh (HTTP boleh strim)',
  'settings.mcpCommand': 'Arahan',
  'settings.mcpCommandHint':
    'Satu boleh laksana, bukan baris arahan shell. Letakkan argumen di bawah.',
  'settings.mcpArgs': 'Argumen',
  'settings.mcpArgsHint': 'Satu argumen setiap baris.',
  'settings.mcpEnv': 'Pemboleh ubah persekitaran',
  'settings.mcpHeaders': 'Pengepala',
  'settings.mcpPairsHint':
    'Satu KEY=VALUE setiap baris. Gunakan ${NAME} untuk membaca pemboleh ubah persekitaran. Nilai literal yang disimpan ditunjukkan sebagai ********; biarkan ia di tempatnya untuk mengekalkan nilai.',
  'settings.mcpBadPair': 'Dijangka KEY=VALUE, diterima “{line}”',
  'settings.mcpCwd': 'Direktori kerja',
  'settings.mcpUrl': 'URL',
  'settings.mcpUrlHint':
    'Titik akhir HTTP boleh strim, selalunya berakhir dengan /mcp. Titik akhir SSE lama tidak disokong.',
  'settings.mcpDescription': 'Penerangan',
  'settings.mcpDescriptionHint':
    'Satu ayat tentang apa yang ditawarkan oleh pelayan. Membantu pi mencari alatnya.',
  'settings.mcpExposure': 'Pendedahan alat',
  'settings.mcpExposureDefault': 'Lalai (codemode)',
  'settings.mcpExposureHint':
    'codemode: dipanggil daripada skrip. deferred: dimuat oleh carian alat. direct: sentiasa diisytiharkan kepada model. hidden: tidak boleh dicapai.',
  'settings.mcpKeptFields': 'Tetapan lain dalam entri ini dikekalkan seperti sedia ada: {fields}',

  'settings.about': 'Perihal',
  'settings.docs': 'Dokumentasi',
  'settings.docsHint': 'Panduan dan dokumen seni bina untuk pi-web.',
  'settings.openDocs': 'Buka dokumen',
  'settings.github': 'GitHub',
  'settings.githubHint': 'Jika pi-web berguna untuk anda, sila beri repo ⭐.',
  'settings.starGithub': 'Beri bintang di GitHub',
  'settings.sponsor': 'Penaja',
  'settings.sponsorHint': 'Sokong pembangunan berterusan pi-web dengan menaja penciptanya.',
  'settings.becomeSponsor': 'Jadi penaja',

  // ── Keyboard shortcuts modal ──
  'shortcuts.title': 'Pintasan papan kekunci',
  'shortcuts.searchPlaceholder': 'Cari pintasan...',
  'shortcuts.searchAria': 'Cari pintasan papan kekunci',
  'shortcuts.empty': 'Tiada pintasan yang sepadan',
  'shortcuts.catGeneral': 'Umum',
  'shortcuts.catComposer': 'Editor Sembang',
  'shortcuts.catVim': 'Navigasi Vim',
  'shortcuts.diffNote': 'Dalam tetingkap Diff',
  'shortcuts.scratchpadNote': 'Apabila pad nota aktif',
  'shortcuts.editNotes': 'Edit pad nota',
  'shortcuts.previewNotes': 'Pratonton pad nota',
  'shortcuts.vimNote': 'Apabila input sembang tidak aktif',
  'shortcuts.searchSessions': 'Cari sesi',
  'shortcuts.toggleSidebar': 'Togol bar sisi (pokok)',
  'shortcuts.newSession': 'Sesi baharu',
  'shortcuts.toggleTheme': 'Togol tema (gelap/cerah)',
  'shortcuts.toggleTerminal': 'Togol terminal',
  'shortcuts.toggleHelp': 'Togol bantuan pintasan',
  'shortcuts.focusInput': 'Fokus pada input sembang',
  'shortcuts.cycleThinking': 'Kitar mod pemikiran',
  'shortcuts.switchModel': 'Pilih/tukar model',
  'shortcuts.compact': 'Padatkan konteks (Enter untuk mengesahkan)',
  'shortcuts.submit': 'Hantar mesej (dimasukkan ke baris gilir semasa pi sedang bekerja)',
  'shortcuts.steer': 'Pandu respons semasa',
  'shortcuts.scrollDown': 'Tatal ke bawah',
  'shortcuts.scrollUp': 'Tatal ke atas',
  'shortcuts.scrollTop': 'Tatal ke atas sekali',
  'shortcuts.scrollBottom': 'Tatal ke bawah sekali',
  'shortcuts.noteOutsideInput': 'Di luar input',
  'shortcuts.noteInsideInput': 'Di dalam input',
  'shortcuts.noteInSearch': 'Dalam carian sesi',
  'shortcuts.openSettings': 'Buka tetapan',
  'shortcuts.catToggles': 'Tunjuk dan sembunyi',
  'shortcuts.toggleActivity': 'Hidupkan atau matikan paparan aktiviti',
  'shortcuts.toggleThinking': 'Tunjukkan atau sembunyikan pemikiran',
  'shortcuts.toggleTools': 'Tunjukkan atau sembunyikan panggilan alat',
  'shortcuts.toggleToolOutputs': 'Kembangkan atau runtuhkan output alat',
  'shortcuts.settingsHint':
    'Pilih pintasan, kemudian tekan kekunci baharu pada papan kekunci. Escape membatalkan.',
  'shortcuts.loadFailed':
    'Pintasan anda tidak dapat dimuatkan, jadi ia tidak boleh diubah sekarang.',
  'shortcuts.pressKeys': 'Tekan kekunci…',
  'shortcuts.change': '{action}: {keys}. Tukar pintasan',
  'shortcuts.reset': '{action}: tetapkan semula kepada {keys}',
  'shortcuts.resetTo': 'Tetapkan semula kepada {keys}',
  'shortcuts.resetAll': 'Tetapkan semula semua pintasan',
  'shortcuts.resetAllTitle': 'Tetapkan semula semua pintasan?',
  'shortcuts.resetAllMessage': 'Setiap pintasan yang anda ubah akan kembali kepada lalainya.',
  'shortcuts.taken': '{keys} sudah digunakan untuk “{action}”.',
  'shortcuts.reserved': '{keys} diperlukan untuk perkara lain. Pilih kekunci lain.',
  'shortcuts.needsCommand': 'Tahan {key} dan tekan satu huruf, nombor atau simbol.',
  'shortcuts.needsSingleKey': 'Tekan satu huruf, nombor atau simbol, tanpa Ctrl, ⌘ atau Alt.',
  'shortcuts.browserKeys':
    'Sesetengah pelayar menyimpan kekunci seperti {example} untuk kegunaannya sendiri. Jika pintasan tidak berfungsi, pilih kekunci lain.',

  // ── Git footer (branch + PR actions) ──
  'git.createPr': 'Cipta PR',
  'git.createDraftPr': 'Cipta PR draf',
  'git.createPrManually': 'Cipta PR secara manual',
  'git.viewPr': 'Lihat PR',
  'git.mergePr': 'Gabungkan PR',
  'git.commitPush': 'Commit & push',
  'git.noRemote': 'Tiada remote GitHub dikonfigurasi',
  'git.renameFailed': 'Gagal menamakan semula',
  'git.currentBranch': 'Cabang semasa',
  'git.renameBranch': 'Namakan semula cabang',
  'git.newBranchName': 'Nama cabang baharu',
  'git.moreActions': 'Lagi tindakan git',

  // ── btw floating chat window ──
  'btw.newChat': 'Sembang btw baharu',
  'btw.new': 'baharu',
  'btw.inputPlaceholder': 'Taip sesuatu...',
  'btw.working': 'Memproses…',
  'btw.stop': 'Henti',
  'btw.emptyHasSession': 'Belum ada mesej — beri salam.',
  'btw.emptyNoSession': 'Taip mesej untuk memulakan sembang btw, atau tekan "baharu".',

  // ── Files in the chat ──
  'files.enlarge': 'Besarkan {name}',
  'files.picture': 'Gambar {number}',
  'files.viewer': 'Gambar yang dibesarkan',
  'files.position': '{number} daripada {count}',
  'files.previous': 'Gambar sebelumnya',
  'files.next': 'Gambar seterusnya',
  'files.webPage': 'Halaman web',
  'files.document': 'Dokumen',
  'files.showMore': 'Tunjukkan {count} lagi',
  'files.loading': 'Memuatkan…',
  'files.missing': '{name} sudah tiada di situ',
  'files.large': '{name} terlalu besar untuk ditunjukkan di sini',
  'files.sensitive': '{name} tidak ditunjukkan kerana mungkin mengandungi data log masuk',
  'files.failed': '{name} tidak dapat ditunjukkan dalam pelayar ini',
  'files.unavailable': '{name} tidak dapat ditunjukkan sekarang',

  // ── Artifacts panel actions ──
  'artifact.copy': 'Salin',
  'artifact.copySource': 'Salin sumber',
  'artifact.download': 'Muat turun',
  'artifact.preview': 'Pratonton',
  'artifact.runPreview': 'Jalankan pratonton',
  'artifact.showSource': 'Tunjukkan sumber',
  'artifact.reload': 'Muatkan fail semula',
  'artifact.pageEnded':
    'Halaman ini telah ditutup selepas beberapa ketika dan tidak lagi dapat memuatkan failnya.',
  'artifact.openAgain': 'Buka semula',
  'artifact.emptyHidden':
    '{count} {noun} disembunyikan oleh penapis anda — laraskan di <a href="/settings">Tetapan</a>.',
  'artifact.emptyNone': 'Belum ada artifak dalam sesi ini.',
  'artifact.nounOne': 'artifak',
  'artifact.nounMany': 'artifak',
  'annotation.saveFailed': 'Nota tidak disimpan: {error}',
  'annotation.notSaved': 'Nota ini tidak disimpan.',
  'annotation.deleteFailed': 'Nota tidak dipadam: {error}',
  'annotation.empty': 'Pilih teks dalam mesej atau artifak untuk menambah nota.',
  'annotation.deleteNote': 'Padam nota',
  'annotation.sendNotesToPi': 'Hantar {count} {noun} kepada pi',
  'annotation.noteOne': 'nota',
  'annotation.noteMany': 'nota',
  'annotation.addNote': 'Tambah nota',
  'annotation.addNotePlaceholder': 'Tambah nota…',
  'annotation.cancel': 'Batal',
  'annotation.saveNote': 'Simpan nota',
  'annotation.addToChat': 'Tambah ke sembang',
  'annotation.comment': 'Anotasi',

  // ── Artifacts help modal (HTML — rendered via {@html}) ──
  'artifactHelp.intro':
    '<strong>Artifak</strong> ialah fail yang ditulis atau disebut oleh ejen serta blok kod lebih besar yang dikongsinya, diasingkan daripada perbualan supaya anda boleh mencari, membaca, menyalin atau memuat turunnya di satu tempat.',
  'artifactHelp.viewing':
    '<strong>Melihat.</strong> Pilih satu daripada senarai, atau tekan fail dalam sembang. Fail HTML, SVG dan Markdown dibuka sebagai pratonton, dan anda boleh beralih kepada sumber. Halaman web berjalan dengan fail yang ada di sebelahnya, terasing daripada pi-web.',
  'artifactHelp.annotating':
    '<strong>Anotasi.</strong> Pilih teks dalam sumber artifak untuk meninggalkan nota. Nota anda terkumpul dalam tab <em>Anotasi</em>, di mana anda boleh kembali kepadanya atau menghantarnya kepada ejen.',
  'artifactHelp.upToDate':
    '<strong>Sentiasa terkini.</strong> Fail yang <em>ditulis</em> atau <em>disunting</em> oleh ejen dikemas kini secara automatik, dan penamaan semula atau pemadaman mudah (<code>mv</code>, <code>git mv</code>, <code>rm</code>) turut dijejaki. Fail HTML, SVG dan Markdown dibaca daripada cakera, jadi ia menunjukkan kandungan yang ada sekarang. Bagi fail lain, anda melihat apa yang dinyatakan dalam perbualan: perubahan oleh perintah shell lain — seperti <code>sed</code> atau pengalihan output — tidak kelihatan di situ.',
  'artifactHelp.note':
    'Artifak hanya sebahagian daripada paparan langsung dan tidak disertakan dalam snapshot yang dieksport.',

  // ── Version modal ──
  'version.unavailable': 'Maklumat versi tidak tersedia.',
  'version.checkForUpdates': 'Semak kemas kini',
  'version.checking': 'Menyemak…',
  'version.couldNotCheck': 'Tidak dapat menyemak kemas kini.',
  'version.devBuild': 'Anda menjalankan build pembangunan tempatan.',
  'version.latestPublished': 'Terkini diterbitkan: {version}',
  'version.devUpdateDisabled':
    'Kemas kini dalam apl dilumpuhkan di sini supaya tidak menimpa perubahan tempatan.',
  'version.updateAvailable': 'Kemas kini tersedia:',
  'version.releaseNotes': 'nota keluaran',
  'version.updateRestart': 'Kemas kini & mula semula',
  'version.restart': 'Mula semula',
  'version.confirmRestart': 'Mulakan semula pi-web pada {name}?',
  'version.installedSessionStarted':
    '{version} telah dipasang, tetapi pi-web tidak dimulakan semula: satu sesi telah bermula sementara itu. Memulakan semula akan menghentikannya.',
  'version.sessionsStopped': 'Sesi berjalan yang akan dihentikan: {count}.',
  'version.sessionsUnknown':
    'Tidak dapat menyemak sesi berjalan. Mana-mana sesi yang sedang berjalan akan dihentikan.',
  'version.terminalsEnded': 'Terminal terbuka yang akan ditamatkan: {count}.',
  'version.jobsMayEnd': 'Tugas latar belakang yang mungkin ditamatkan: {count}.',
  'version.terminalsUnknown':
    'Tidak dapat menyemak terminal terbuka. Mana-mana terminal yang terbuka akan ditamatkan.',
  'version.terminalOpened':
    'Tidak dikemas kini: satu terminal telah dibuka sementara itu. Kemas kini sekali lagi untuk menamatkannya.',
  'version.installedTerminalOpened':
    '{version} telah dipasang, tetapi pi-web tidak dimulakan semula: satu terminal telah dibuka sementara itu. Memulakan semula akan menamatkannya.',
  'version.noService':
    'pi-web tidak berjalan sebagai perkhidmatan. Selepas dimulakan semula, ia kekal dimatikan sehingga anda memulakannya sekali lagi pada mesinnya.',
  'version.serviceUnknown':
    'Jika anda memulakan pi-web secara manual, ia kekal dimatikan selepas dimulakan semula sehingga anda memulakannya sekali lagi pada mesinnya.',
  'version.later': 'Kemudian',
  'version.lastChecked': 'Disemak kali terakhir {when}.',
  'version.onLatest': 'Anda menggunakan versi terkini.',
  'version.noReleaseNotes': 'Tiada nota keluaran.',
  'version.installing': 'Memasang kemas kini…',
  'version.restarting': 'Memulakan semula pelayan…',
  'version.updateFailed': 'Kemas kini gagal: {error}',
  'version.reconnecting': 'Menyambung semula…',
  'version.serverNotBack': 'Pelayan tidak kembali. Muat semula halaman secara manual.',

  // ── Custom-language editor (settings) ──
  'settings.copiedTemplate': 'Templat bahasa Inggeris disalin ke papan keratan.',
  'settings.clipboardUnavailable': 'Papan keratan tidak tersedia — templat dimasukkan di bawah.',
  'settings.invalidJson': 'JSON tidak sah: {error}',
  'settings.languageSaveFailed':
    'Tidak dapat menyimpan tetapan bahasa. Semak sambungan dan cuba lagi.',
  'settings.expectedArray': 'Dijangka tatasusunan objek { "code", "label", "strings" }.',

  // ── First-session onboarding ──
  'onboarding.title': 'Mulakan sesi pertama anda',
  'onboarding.intro':
    'Pilih folder projek dan pi akan memulakan sesi di sana. pi-web sentiasa membuka sesi terkini anda.',
  'onboarding.folderLabel': 'Folder projek',
  'onboarding.start': 'Mulakan sesi',
  'onboarding.recentFolders': 'Folder terkini',
  'onboarding.hint': 'Sesi yang anda mulakan di terminal dengan pi juga akan muncul di sini.',

  // ── Seasonal greetings ──
  'greeting.newYear.title': 'Selamat Tahun Baharu {year}!',
  'greeting.newYear.message':
    'Semoga tahun anda dipenuhi kerja yang baik dan rehat yang secukupnya.',
  'greeting.dismissHint': 'Tekan sebarang kekunci atau ketik untuk meneruskan',

  // ── The sign-in page (internal/ui/embedded/signin.html has the same English) ──
  'signIn.token.title': 'Log masuk',
  'signIn.token.lead':
    'Untuk melihat token, taip {command} dalam pi pada komputer yang menjalankan pi-web.',
  'signIn.token.label': 'Token akses',
  'signIn.token.wrong': 'Token akses tidak sah.',
  'signIn.token.submit': 'Teruskan',
  'signIn.email.title': 'Log masuk',
  'signIn.email.lead':
    'Gunakan pi pada komputer anda dari mana-mana pelayar. Log masuk dengan kod e-mel, tanpa kata laluan.',
  'signIn.email.label': 'E-mel',
  'signIn.email.send': 'Hantar kod',
  'signIn.email.sending': 'Menghantar…',
  'signIn.email.newHere': 'Baru di sini? Langkah-langkah ini juga akan mencipta akaun anda.',
  'signIn.email.byInvitation': 'Buat masa ini, akaun baharu hanya melalui jemputan.',
  'signIn.email.note':
    'Sesi anda kekal pada komputer anda. Apa yang anda lihat melalui laman ini, tetapi kami tidak menyimpan sebarang sesi.',
  'signIn.email.privacy': 'Butiran privasi',
  'signIn.email.failed': 'Tidak berjaya. Cuba lagi.',
  'signIn.email.offline': 'Tidak dapat menyambung. Cuba lagi.',
  'signIn.email.error.invalid_email': 'Masukkan alamat e-mel yang sah.',
  'signIn.email.error.too_many': 'Terlalu banyak percubaan. Tunggu seminit.',
  'signIn.code.title': 'Semak e-mel anda',
  'signIn.code.lead': 'Jika kod boleh dihantar, kod itu akan dihantar ke {email}.',
  'signIn.code.label': 'Kod daripada e-mel',
  'signIn.code.hint': 'Gunakannya dalam pelayar ini dalam masa 10 minit.',
  'signIn.code.submit': 'Log masuk',
  'signIn.code.checking': 'Sedang log masuk…',
  'signIn.code.resend': 'Hantar kod sekali lagi',
  'signIn.code.resent': 'Jika kod baharu boleh dihantar, kod itu akan tiba sebentar lagi.',
  'signIn.code.otherAddress': 'Gunakan alamat lain',
  'signIn.code.error.wrong_code': 'Kod itu tidak betul atau telah tamat tempoh. Minta kod baharu.',
  'signIn.code.error.too_many': 'Terlalu banyak percubaan. Tunggu seminit.',
  'signIn.code.error.blocked': 'Akaun ini tidak boleh log masuk.',
  'signIn.code.error.sign_up_closed': 'Pendaftaran belum dibuka.',
  'signIn.code.error.too_many_accounts':
    'Terlalu banyak akaun baharu daripada rangkaian ini hari ini. Cuba lagi esok.',
  'signIn.code.error.no_more_accounts':
    'Kod anda betul, tetapi tiada lagi akaun baharu boleh dicipta hari ini. Cuba lagi esok.',
  'signIn.code.error.sign_up_failed': 'Pendaftaran ini tidak dapat diselesaikan. Cuba lagi nanti.',
  'signIn.second.title': 'Satu kod lagi',
  'signIn.second.lead':
    'Akaun anda menggunakan log masuk dua langkah. Masukkan 6 digit yang dipaparkan oleh aplikasi pengesah anda sekarang.',
  'signIn.second.label': 'Kod daripada aplikasi, atau kod pemulihan',
  'signIn.second.hint': 'Tiada telefon bersama anda? Setiap kod pemulihan boleh digunakan sekali.',
  'signIn.second.submit': 'Log masuk',
  'signIn.second.restart': 'Mula semula',
  'signIn.second.lostBoth': 'Saya kehilangan kedua-duanya',
  'signIn.over.title': 'Mula semula',
  'signIn.over.lead':
    'Tanpa aplikasi dan tanpa kod pemulihan, tiada sesiapa boleh membenarkan anda masuk. Anda boleh meminta akaun dipadamkan dan mendaftar semula dengan alamat yang sama.',
  'signIn.over.lost':
    'Tetapan, tema dan sambungan komputer anda akan hilang. Sesi anda kekal pada komputer anda.',
  'signIn.over.when': 'Akaun dipadamkan selepas 7 hari. Kami akan menulis kepada anda sebelum itu.',
  'signIn.over.first':
    'Jika orang lain yang menghidupkan log masuk dua langkah: mula-mula jalankan {command} pada komputer anda dan tukar kata laluan peti mel anda.',
  'signIn.over.submit': 'Padam akaun saya dalam 7 hari',
  'signIn.over.asking': 'Meminta…',
  'signIn.over.date': 'Akaun anda akan dipadamkan pada {date}',
  'signIn.over.asked':
    'Anda memintanya dalam pelayar ini. Kami akan menulis kepada anda sebelum hari itu. Selepas itu, anda boleh mendaftar semula dengan alamat yang sama.',
  'signIn.over.keepBrowser':
    'Hanya di sini anda sentiasa boleh menghentikannya. Jangan padam kuki pelayar ini sehingga hari itu.',
  'signIn.over.others': 'Pelayar lain juga telah memintanya. Permintaan anda berdiri sendiri.',
  'signIn.over.withdraw': 'Jangan padam',
  'signIn.over.withdrawing': 'Menghentikan…',
  'signIn.over.back': 'Kembali',
  'signIn.over.unknown':
    'Laman web tidak memberikan respons, jadi tidak diketahui sama ada akaun anda akan dipadamkan. Cuba lagi.',
  'signIn.over.error.start_over_wait':
    'Seseorang yang telah log masuk memilih untuk mengekalkan akaun ini baru-baru ini. Cuba lagi dalam seminggu.',
  'signIn.second.error.wrong_code':
    'Kod itu tidak betul atau telah digunakan. Jika masih gagal, tetapkan masa telefon anda kepada automatik.',
  'signIn.second.error.used_code': 'Kod itu telah digunakan. Tunggu kod seterusnya.',
  'signIn.second.error.second_expired':
    'Log masuk ini telah tamat tempoh. Mula semula dengan kod e-mel baharu.',
  'signIn.second.error.app_limit':
    'Terlalu banyak kod aplikasi yang salah hari ini. Gunakan kod pemulihan, atau cuba lagi esok.',
  'signIn.second.error.app_unavailable':
    'Kod aplikasi tidak dapat disemak buat masa ini. Gunakan kod pemulihan.',

  // ── Workspace ──
  'workspace.title': 'Ruang kerja',
  'workspace.name': 'Nama',
  'workspace.nameHint':
    'Mesin anda dan tema anda sendiri dimiliki oleh ruang kerja ini. Nama dipaparkan di bahagian atas menu mesin.',
  'workspace.personal': 'Peribadi',
  'workspace.loadFailed': 'Tidak dapat memuatkan ruang kerja: {error}',
  'workspace.saveFailed': 'Nama tidak disimpan: {error}',
  'workspace.of': '{used} daripada {max}',
  'workspace.liveTime': 'Masa langsung bulan ini',
  'workspace.liveTimeHint':
    'Tempoh laman web ini sibuk dengan mesin anda. Apabila masa ini habis digunakan, jawapan dipaparkan setelah selesai, bukan perkataan demi perkataan. Ia bermula semula pada {date}.',
  'workspace.hours': '{used} daripada {max} jam',
  'workspace.record': 'Rekod',
  'workspace.recordHint':
    'Perkara yang berlaku pada mesin anda di sini dalam 90 hari terakhir, paling banyak 100 entri terbaharu.',
  'workspace.recordEmpty': 'Belum ada apa-apa.',
  'workspace.recordFailed': 'Tidak dapat memuatkan rekod: {error}',
  'workspace.machineAdded': '{name} telah ditambah',
  'workspace.machineRemoved': '{name} telah dialih keluar',
  'workspace.updateAsked': 'Kemas kini untuk {name} telah diminta',
  'workspace.autoUpdateOn': 'Menghidupkan kemas kini automatik untuk {name} telah diminta',
  'workspace.autoUpdateOff': 'Mematikan kemas kini automatik untuk {name} telah diminta',
  'workspace.lineReplaced':
    '{name} bersambung semula semasa sambungannya yang terdahulu masih terbuka. Itu perkara biasa selepas rangkaian terputus. Jika ia berlaku berulang kali, kuncinya mungkin sedang digunakan pada komputer lain: alih keluar {name} dan tambahkannya semula.',

  // ── Account, on the piremotecontrol website ──
  'account.title': 'Akaun',
  'account.email': 'E-mel',
  'account.signOut': 'Log keluar',
  'account.devices': 'Peranti yang dilog masuk',
  'account.thisDevice': 'Peranti ini',
  'account.lastUsed': 'Kali terakhir digunakan {date}',
  'account.signedIn': 'Dilog masuk {date}',
  'account.signOutDevice': 'Log keluar {device}',
  'account.signOutOthers': 'Log keluar semua peranti lain',
  'account.signedOut': 'Telah dilog keluar.',
  'account.signedOutPartly':
    'Telah dilog keluar. Halaman yang masih terbuka di sana mungkin mengambil masa kira-kira 10 minit untuk berhenti.',
  'account.failed': 'Tindakan itu tidak berjaya. Cuba lagi.',
  'account.loadFailed': 'Ini tidak dapat dimuatkan.',
  'account.retry': 'Cuba lagi',

  // ── Two-step sign-in, in Account ──
  'twoStep.title': 'Log masuk dua langkah',
  'twoStep.off': 'Mati',
  'twoStep.offHint':
    'Selepas kod daripada e-mel anda, minta juga kod daripada aplikasi pengesah pada telefon anda. Dengan itu, orang yang boleh membaca e-mel anda tetap tidak dapat log masuk.',
  'twoStep.lostHint':
    'Anda juga mendapat sepuluh kod pemulihan. Tanpa aplikasi dan tanpa kod pemulihan, tiada sesiapa boleh membenarkan anda masuk, termasuk melalui e-mel. Anda kemudiannya hanya boleh meminta akaun dipadamkan dan mula semula.',
  'twoStep.setUp': 'Sediakan',
  'twoStep.on': 'Hidup',
  'twoStep.onHint':
    'Log masuk memerlukan kod daripada e-mel anda dan satu kod daripada aplikasi anda.',
  'twoStep.isOff': 'Log masuk dua langkah dimatikan.',
  'twoStep.changeApp': 'Guna aplikasi atau telefon lain',
  'twoStep.turnOff': 'Matikan',
  'twoStep.offTitle': 'Matikan log masuk dua langkah?',
  'twoStep.offMessage':
    'Sesiapa yang boleh membaca e-mel anda akan dapat log masuk dan menggunakan pi pada komputer anda. Kod pemulihan anda tidak akan berfungsi lagi.',
  // {count} is a number.
  'twoStep.codesLeft': 'Baki kod pemulihan: {count}',
  'twoStep.codesLeftHint':
    'Untuk log masuk tanpa telefon anda. Setiap kod berfungsi sekali sahaja.',
  'twoStep.codesFew': 'Tinggal sedikit sahaja. Dapatkan kod baharu sebelum anda memerlukannya.',
  'twoStep.newCodes': 'Dapatkan kod baharu',
  'twoStep.newCodesTitle': 'Dapatkan kod pemulihan baharu?',
  'twoStep.newCodesMessage': 'Kod yang anda ada sekarang akan terus berhenti berfungsi.',
  'twoStep.proveTitle': 'Sahkan bahawa ini anda',
  'twoStep.proveHint':
    'Ditanya semula kerana anda log masuk lebih daripada 10 minit yang lalu. Jika anda baru sahaja log masuk dengan kod, tunggu kod yang seterusnya.',
  'twoStep.appOrRecoveryCode': 'Kod daripada aplikasi, atau kod pemulihan',
  'twoStep.emailCode': 'Kod daripada e-mel',
  'twoStep.emailCodeHint': 'Gunakannya dalam pelayar ini dalam masa 10 minit.',
  'twoStep.emailSending': 'Menghantar kod ke e-mel anda…',
  'twoStep.emailSent': 'Jika kod boleh dihantar, kod itu akan dihantar ke {email}.',
  'twoStep.resend': 'Hantar kod semula',
  'twoStep.continue': 'Teruskan',
  'twoStep.scanTitle': 'Tambah akaun ini pada aplikasi pengesah anda',
  'twoStep.scanHint':
    'Imbas ini dengan aplikasi seperti Google Authenticator, 1Password atau Apple Passwords. Jangan tunjukkannya kepada sesiapa.',
  'twoStep.qrLabel': 'Kod QR untuk aplikasi pengesah',
  'twoStep.openApp': 'Buka dalam aplikasi pada peranti ini',
  'twoStep.keyHint': 'Atau taip kunci ini ke dalam aplikasi:',
  'twoStep.appCode': '6 digit yang dipaparkan oleh aplikasi sekarang',
  'twoStep.confirmHint':
    'Ini akan melog keluar semua peranti anda yang lain. Komputer anda kekal bersambung.',
  'twoStep.turnOn': 'Hidupkan',
  'twoStep.useThisApp': 'Guna aplikasi ini',
  'twoStep.firstWeek':
    'Selama 7 hari selepas ia dihidupkan, seseorang yang boleh membaca e-mel anda masih boleh menyebabkan akaun ini dipadamkan, tetapi tidak boleh memasukinya. Jika anda tidak pasti siapa yang boleh, tukar kata laluan peti mel anda dahulu.',
  'twoStep.codesTitle': 'Simpan kod pemulihan anda sekarang',
  'twoStep.codesHint':
    'Setiap kod membolehkan anda log masuk sekali tanpa telefon anda, selepas kod daripada e-mel anda.',
  'twoStep.codesWarning':
    'Kod ini dipaparkan sekali ini sahaja. Simpan kod ini berasingan daripada telefon anda, contohnya dicetak atau dalam pengurus kata laluan.',
  'twoStep.download': 'Muat turun',
  'twoStep.saved': 'Saya sudah menyimpannya',
  'twoStep.fileTitle': 'Kod pemulihan {email} untuk Pi Remote Control',
  'twoStep.lostCodes':
    'Log masuk dua langkah dihidupkan. Jika anda tiada kod pemulihan daripada kali ini, dapatkan kod baharu sekarang. Simpan entri dalam aplikasi anda: tanpa entri itu dan tanpa kod pemulihan, anda tidak dapat log masuk.',
  'twoStep.lostNewApp':
    'Jawapan tidak diterima, jadi akaun anda mungkin sudah menggunakan aplikasi baharu. Simpan entri dalam kedua-dua aplikasi, dan dapatkan kod pemulihan baharu sekarang.',
  'twoStep.lostNewCodes':
    'Kod baharu tidak diterima, dan kod lama anda mungkin tidak berfungsi lagi. Dapatkan kod baharu sekarang.',
  'twoStep.unknown': 'Tidak diketahui sama ada log masuk dua langkah dihidupkan',
  'twoStep.unknownHint':
    'Laman web tidak memberikan jawapan. Jangan padamkan entri dalam aplikasi pengesah anda sebelum anda menyemak semula.',
  'twoStep.wrongCode':
    'Kod itu tidak betul. Jika masih gagal, tetapkan masa telefon anda kepada automatik.',
  'twoStep.wrongEmailCode': 'Kod itu tidak betul atau sudah tamat tempoh. Minta kod baharu.',
  'twoStep.usedCode': 'Kod itu sudah digunakan. Tunggu kod yang seterusnya.',
  'twoStep.appUnavailable':
    'Kod aplikasi tidak dapat disemak pada masa ini. Gunakan kod pemulihan.',
  'twoStep.setupExpired':
    'Ini mengambil masa terlalu lama, atau terlalu banyak kod yang salah. Mulakan semula.',
  'twoStep.tooManyChanges': 'Terlalu banyak perubahan hari ini. Cuba lagi esok.',
  'twoStep.proofLimit':
    'Terlalu banyak kod salah hari ini. Log keluar dan log masuk semula untuk mengubah tetapan ini.',

  // ── The account will be deleted, on every page of the website ──
  'deletion.title': 'Akaun ini akan dipadamkan pada {date}',
  'deletion.details': 'Butiran',
  'deletion.less': 'Tunjukkan kurang',
  'deletion.why':
    'Seseorang yang boleh membaca e-mel anda telah meminta untuk mula semula. Tetapan, tema dan sambungan komputer anda akan hilang bersama akaun. Sesi anda kekal pada komputer anda.',
  'deletion.firm':
    'Ketika itu, log masuk dua langkah telah dihidupkan kurang daripada seminggu, jadi hanya pelayar yang membuat permintaan boleh menghentikannya.',
  'deletion.mine': 'Anda memintanya dalam pelayar ini.',
  'deletion.notYou':
    'Jika anda tidak memintanya: seseorang boleh membaca e-mel anda. Tukar kata laluan peti mel anda sekarang, dan salin tema anda sendiri daripada Tetapan jika anda mahu menyimpannya.',
  'deletion.keep': 'Kekalkan akaun saya',
  'deletion.withdraw': 'Jangan padam',
  'deletion.failed': 'Tidak berjaya. Cuba lagi.',

  // ── This pi-web, where the website has Account ──
  'thisPiWeb.title': 'pi-web ini',
  'thisPiWeb.name': 'Nama',
  'thisPiWeb.token': 'Token akses telah ditetapkan',
  'thisPiWeb.tokenHint':
    'Sesiapa yang memilikinya boleh menjalankan perintah pada komputer ini dengan hak anda. Untuk melihatnya, taip ini dalam pi:',
  'thisPiWeb.noToken': 'Tiada token akses ditetapkan',
  'thisPiWeb.noTokenHint':
    'pi-web hanya berfungsi pada komputer ini sehingga anda menetapkannya. Peranti anda yang lain tidak boleh membukanya.',
  'thisPiWeb.setToken': 'Cara menggunakannya pada peranti lain',
  'thisPiWeb.website': 'Disediakan untuk {website}',
  'thisPiWeb.websiteUnusable': 'Kunci untuk laman web tidak boleh digunakan',
  'thisPiWeb.websiteHint':
    'Sesiapa yang boleh menggunakan akaun di sana boleh menjalankan perintah pada komputer ini. Untuk menamatkannya, jalankan ini dalam terminal di sini:',
  'thisPiWeb.websiteUnusableHint': 'Untuk melihat sebabnya, jalankan ini dalam terminal di sini:',
  'thisPiWeb.noWebsite': 'Tidak disediakan untuk laman web',
  'thisPiWeb.noWebsiteHint':
    'Dengan app.piremotecontrol.com, anda boleh menggunakan komputer ini dari mana-mana pelayar, tanpa Tailscale.',
  'thisPiWeb.howToConnect': 'Cara menyambungkannya',

  // ── Machines ──
  'machines.title': 'Mesin',
  'service.securityNote':
    'Sesiapa yang boleh menggunakan akaun anda boleh menjalankan arahan pada komputer-komputer ini.',
  'service.emptyTitle': 'Belum ada mesin',
  'service.empty': 'Tambah satu: anda jalankan satu perintah padanya, dan ia akan muncul di sini.',
  'service.machineNeeded': 'Tetapan dan jadual ini milik sesebuah mesin. Tambah satu mesin dahulu.',
  'service.chooseMachine': 'Pilih mesin.',
  'service.runThis': 'Jalankan ini pada mesin tersebut',
  'service.runThisHint':
    'Dalam terminal di sana, sebagai pengguna biasa anda. Kod ini boleh digunakan sekali sahaja, selama 10 minit.',
  // PowerShell is the name of a Windows program.
  'service.runThisHintWindows':
    'Dalam PowerShell di sana, sebagai pengguna biasa anda, bukan sebagai pentadbir. Kod ini boleh digunakan sekali sahaja, selama 10 minit.',
  // Above the choice between "macOS / Linux" and "Windows", for screen readers.
  'service.system': 'Sistem mesin tersebut',
  'service.windowsTried':
    'Baharu: setakat ini hanya diuji pada Windows Server 2025, belum lagi pada Windows 10 atau 11, pada pemproses ARM atau tanpa hak pentadbir.',
  'service.copy': 'Salin',
  'service.copied': 'Disalin',
  'service.waiting': 'Menunggu mesin bersambung…',
  'service.preparing': 'Mendapatkan kod…',
  'service.codeExpired': 'Kod ini telah tamat tempoh.',
  'service.newCode': 'Kod baharu',
  // The new machine has made its connection.
  'service.added': '{name} telah disambungkan',
  'service.addNote':
    'Sesiapa yang boleh menggunakan akaun anda boleh menjalankan arahan padanya, juga dalam terminal.',
  'service.whatItCan': 'Perkara yang laman web ini boleh lakukan di sana',
  'service.passesThrough':
    'Apa yang anda lihat melalui laman web ini, yang tidak menyimpan apa-apa pun daripadanya.',
  'service.manage': 'Urus mesin',
  'service.options': 'Pilihan untuk {name}',
  'service.readScript': 'Baca skrip dahulu',
  'service.rename': 'Namakan semula {name}',
  'service.terminalOn': 'Untuk mematikannya, jalankan di sana:',
  'service.terminalOff':
    'Untuk menghidupkannya, semak {place} dalam pi-web pada mesin itu, dan jalankan di sana:',
  'service.terminalNotice':
    'Membuka terminal di sana: shell sebenar dengan hak pengguna anda. Tiada sesi merekodkannya, had yang ditetapkan dalam pi tidak terpakai, dan kata laluan yang anda taip di dalamnya melalui laman web ini. Untuk mematikannya, jalankan di sana:',
  'service.terminalNewTitle': 'Laman web ini boleh membuka terminal pada {names}',
  'service.terminalNew':
    'Ia ialah shell sebenar dengan hak pengguna anda di sana. Tiada sesi merekodkannya, had yang ditetapkan dalam pi tidak terpakai, dan kata laluan yang anda taip di dalamnya melalui laman web ini. Jika anda tidak mahu ini, jalankan arahan di bawah di sana. Jika pi-web tiada dalam folder itu, lognya di sana menunjukkan arahan penuh.',
  'service.filesTitle': 'Fail boleh diubah dari laman web ini',
  'service.files':
    'Anda boleh menyunting, mencipta, menamakan semula dan memadamkan fail dalam folder sesi di sini. Ini berlaku pada komputer anda, dan pemadaman adalah kekal. Untuk menghalang tab Fail di laman web ini daripada mengubah fail pada sesebuah komputer, buka pi-web pada komputer itu dan matikan “Benarkan pengeditan dalam Fail” di Tetapan → Pilihan mesin lain.',
  'service.filesEditElsewhere':
    'Laman web ini tidak boleh mengubahnya: buka pi-web pada komputer itu sendiri, kemudian Tetapan → Pilihan mesin lain.',
  'service.on': 'Hidup',
  'service.off': 'Mati',
  'service.namesTitle': 'Komputer anda yang disambungkan boleh melihat nama satu sama lain',
  'service.names':
    'Supaya pi boleh menjawab “mesin apa yang saya ada?”, setiap komputer yang disambungkan boleh meminta daripada laman web ini nama komputer-komputer anda dan sama ada ia dalam talian. Ia tidak mendapat apa-apa lagi tentang komputer-komputer itu dan tidak boleh menggunakannya. Sebelum anda mengesahkan ini, tiada nama diberikan. Jika anda tidak mahu ini untuk sesebuah komputer, alih keluar komputer itu dahulu.',
  'service.namesAndDisplayTitle':
    'Perkara yang pi pada komputer anda yang disambungkan boleh lakukan di sini',
  'service.displayTitle':
    'pi pada komputer anda yang disambungkan boleh mengubah rupa laman web ini',
  'service.display':
    'Supaya anda boleh meminta pi “gunakan tema gelap”, pi pada setiap komputer yang disambungkan boleh membaca dan mengubah tema, bahasa dan fon anda di sini serta apa yang dipaparkan dalam sembang, dan membuat temanya sendiri. Ia tidak boleh melihat atau mengubah tema dan fon yang anda tambah sendiri. Setiap perubahan ditunjukkan di sini, dengan Buat asal. Sebelum anda mengesahkan ini, tiada apa-apa boleh dibaca atau diubah.',
  'service.displayOff':
    'Ini dihidupkan untuk setiap komputer. Anda boleh mematikannya untuk setiap satu, juga sebelum anda mengesahkan: {place}.',
  'service.displayAllowed': 'pi pada {name} boleh mengubah rupa laman web ini',
  'service.displayAllowedShort': 'pi boleh mengubah rupa laman web ini',
  'service.displayAllowedHint': 'Tema, bahasa, fon dan apa yang dipaparkan dalam sembang.',
  'service.displayAdd':
    'Benarkan pi di sana mengubah rupa laman web ini: tema, bahasa, fon dan apa yang dipaparkan dalam sembang. Ini dihidupkan untuk setiap komputer yang anda tambah, juga untuk komputer yang pernah anda alih keluar. Anda boleh mematikannya dalam Tetapan selepas itu.',
  'service.changesTitle': 'pi telah mengubah rupa laman web ini',
  'service.changeSetting':
    'pi pada {machines} mengubah “{setting}” daripada {before} kepada {value}.',
  'service.changeThemeAdded': 'pi pada {machines} menambah tema “{theme}”.',
  'service.changeThemeChanged': 'pi pada {machines} mengubah warna temanya “{theme}”.',
  'service.changeThemeRemoved': 'pi pada {machines} mengalih keluar temanya “{theme}”.',
  'service.changeDefault': 'lalai',
  'service.changeOn': 'dihidupkan',
  'service.changeOff': 'dimatikan',
  'service.changeUndo': 'Buat asal',
  'service.changeKeep': 'Kekalkan dan tamatkan Buat asal',
  'service.changeNoUndo': 'Ini tidak boleh dibuat asal sekarang.',
  'service.changeFailed': 'Itu tidak berjaya. Lihat senarai dan cuba lagi.',
  'service.changesShowAll': 'Tunjukkan semua ({count})',
  'service.changesMore':
    'Ada {count} lagi. Ia akan muncul apabila anda menutup sebahagian daripada yang ini.',
  'service.namesConfirm': 'Saya faham',
  'service.namesFailed': 'Itu tidak disimpan. Cuba lagi.',
  'service.liveTimeNearTitle': 'Sebahagian besar masa langsung bulan ini telah digunakan',
  'service.liveTimeNear':
    '{used} daripada {hours} jam. Selepas itu, jawapan dipaparkan apabila sudah selesai, bukan perkataan demi perkataan. Kiraan jam bermula semula pada {date}.',
  'service.liveTimeOverTitle': 'Masa langsung bulan ini telah habis digunakan',
  'service.liveTimeOver':
    'Jawapan kini dipaparkan apabila sudah selesai, bukan perkataan demi perkataan. Menghantar, membaca dan menghentikan masih berfungsi.',
  'service.liveTimePausingTitle': 'Mesin anda akan dijeda di sini tidak lama lagi',
  'service.liveTimePausing':
    '{used} jam masa langsung telah digunakan. Apabila mencapai {pause} jam, laman web ini tidak dapat menghubungi mesin anda sehingga {date}. pi, sesi, jadual dan pi-web sendiri terus berjalan di sana.',
  'service.liveTimePausedTitle': 'Mesin anda dijeda di sini sehingga {date}',
  'service.liveTimePaused':
    'Mesin anda menggunakan masa langsung yang jauh melebihi {hours} jam sebulan, jadi laman web ini tidak dapat menghubunginya sehingga tarikh itu. pi, sesi, jadual dan pi-web sendiri terus berjalan di sana. Anda masih boleh log masuk, menukar tetapan dan mengalih keluar mesin.',
  'service.liveTimeOk': 'OK',
  'service.pagesFull':
    'Mesin ini dibuka dalam terlalu banyak tab atau peranti. Halaman ini telah berhenti dikemas kini; muatkan semula untuk menggunakannya di sini.',
  'service.updatesTitle': 'Laman web ini boleh mengemas kini pi-web pada komputer anda',
  'service.updatesNotice':
    'Anda memulakannya di sini, kemudian setiap komputer mendapatkan sendiri keluaran terbaharu dan menyemak bahawa ia dibina oleh proses keluaran pi-web sendiri. Laman web ini tidak boleh memilih versi atau sumber. Kemas kini memulakan semula pi-web di sana: respons yang sedang berjalan dan terminal yang terbuka boleh turut ditamatkan, termasuk yang tidak dibuka di sini. Sesiapa yang boleh menggunakan akaun anda juga boleh memulakan kemas kini.',
  'service.updatesConfirm': 'Saya faham',
  'service.updatesAdding':
    'Memulakan kemas kini pi-web. Mesin itu sendiri mendapatkan keluaran terbaharu dan menyemak siapa yang membinanya. Kemas kini akan memulakan semula pi-web, yang boleh menamatkan respons yang sedang berjalan dan setiap terminal yang terbuka. pi-web di sana juga mengemas kini dirinya sendiri pada waktu malam, apabila tiada apa-apa yang sedang berjalan, melainkan anda mematikannya.',
  'service.updateByHand':
    'Versi ini tidak boleh dikemas kini dari sini. Kemas kininya dalam terminal mesin itu sendiri atau melalui ssh, bukan dalam terminal pi-web atau laman web ini.',
  'service.updateByHandGuide': 'Cara mengemas kininya di sana',
  'service.updateWhenFinished': 'Kemas kini apabila semuanya selesai',
  'service.updateStopNow': 'Hentikan semuanya dan kemas kini sekarang',
  'service.updateRunning': 'Permulaan semula akan menamatkan apa yang masih berjalan di sana.',
  'service.updateAllOrder':
    'Satu demi satu: {names}. Jika satu gagal, atau anda menutup halaman ini, yang selebihnya tidak dikemas kini.',
  // {names} are names of sessions.
  'service.updateSessions': 'Respons sedang berjalan dalam: {names}',
  'service.unnamedSession': 'sesi tanpa nama',
  'service.updateTerminals': 'Terminal terbuka: {count}',
  'service.updateJobs': 'Tugas latar belakang: {count}',
  'service.updateWaits':
    'Akan dikemas kini apabila tiada apa-apa lagi yang berjalan di sana, dalam masa 24 jam.',
  'service.updateCancelWait': 'Jangan kemas kini',
  'service.updateNotIdle': 'Tidak dikemas kini: ada sesuatu yang berjalan di sana selama 24 jam.',
  'service.updateNoAnswer':
    'Tiada jawapan. Kemas kini mungkin belum bermula; muatkan semula halaman untuk melihatnya.',
  'service.updateRefused.pinned':
    'Tetapan pi di sana mengekalkan pi-web pada satu versi. Jalankan /pi-web update dalam pi pada mesin tersebut sekali; selepas itu ia boleh dilakukan dari sini.',
  'service.updateRefused.noService':
    'Tiada perkhidmatan yang menjalankan pi-web di sana, jadi tiada apa-apa yang akan memulakannya semula. Kemas kininya pada mesin tersebut.',
  'service.updateRefused.installedElsewhere':
    'pi-web di sana berada dalam folder yang tidak boleh dikemas kini oleh halaman ini. Kemas kininya pada mesin itu mengikut cara ia disediakan, bukan dalam terminal pi-web atau laman web ini.',
  'service.updateRefused.didNotStart':
    '{version} tidak dapat bermula di sana sebelum ini. Kemas kininya pada mesin tersebut, atau tunggu keluaran seterusnya.',
  'service.updateRefused.tooOften': 'Terlalu banyak percubaan. Tunggu sejam.',
  'service.updateRefused.busy':
    'pi-web sudah pun sedang dikemas kini atau dimulakan semula di sana.',
  'service.updateRefused.notSaved':
    'Tidak dimulakan: pi-web di sana tidak dapat menyimpan rekod kemas kini itu. Cakeranya mungkin penuh, atau foldernya tidak boleh ditulis. Semak di sana, kemudian cuba lagi.',
  'service.updateRefused.other':
    'Ia tidak boleh dikemas kini dari sini. Jalankan /pi-web update dalam pi pada mesin tersebut.',
  'service.themeHint': 'Digunakan dalam setiap pelayar tempat anda log masuk.',
  'service.userThemesHint':
    'Tambah tema warna anda sendiri, ditulis dalam CSS. Tema ini milik akaun anda.',
  'service.signedOut':
    'Tidak dihantar: anda telah log keluar di sini. Teks anda masih ada di sini. Muat semula halaman untuk log masuk.',
  'service.offlineMessage':
    'Pastikan ia dihidupkan, bersambung ke internet dan menjalankan pi-web.',
  'service.unknownMessage': 'Ia mungkin telah dibuang daripada akaun anda.',
  'service.confirmRemove': 'Alih keluar {name}?',
  'service.confirmRemoveMessage':
    'Sambungannya diputuskan serta-merta, dan terminal yang dibuka dari laman web ini akan ditamatkan. pi-web, sesi, jadual dan kerja anda yang sedang berjalan kekal pada {name} dan diteruskan di sana. Untuk menggunakannya di sini semula, tambahkannya sekali lagi.',
  'service.uninstallHintWindows': 'Pada Windows, dalam PowerShell:',
  'service.uninstallHint':
    'Untuk turut mengalih keluar apa yang dipasang oleh arahan persediaan, jalankan ini pada {name}. Ia menghentikan pi-web di sana jika arahan itu yang memasangnya.',
  'machines.intro':
    'Gunakan sesi pi pada mesin anda yang lain dari sini. Setiap satu memerlukan pi dan pi-web, pada tailnet yang sama.',
  'machines.securityNote':
    'Sesiapa yang boleh menggunakan pi-web ini boleh menjalankan arahan pada setiap mesin yang anda tambah.',
  'machines.thisMachine': 'Mesin ini',
  'machines.connected': 'Mesin yang disambungkan',
  'machines.switch': 'Tukar mesin',
  'machines.all': 'Semua mesin',
  'machines.choose': 'Mesin',
  'machines.current': 'Mesin semasa: {name}',
  'machines.runningOn': 'Berjalan pada {name}',
  'machines.projectsOn': 'Projek pada {name}',
  'machines.confirmDeleteOn': 'Pada {name}:',
  'machines.empty': 'Belum ada mesin ditambah.',
  'machines.add': 'Tambah mesin',
  'machines.edit': 'Edit {name}',
  'machines.remove': 'Alih keluar {name}',
  'machines.confirmRemove': 'Alih keluar {name}?',
  'machines.confirmRemoveMessage':
    'Ini hanya mengalih keluarnya daripada senarai ini. Sesinya kekal di sana. Untuk membatalkan akses, tukar tokennya pada mesin tersebut.',
  'machines.name': 'Nama',
  'machines.url': 'URL Tailscale',
  'machines.urlPlaceholder': 'https://machine.tailnet.ts.net:31415',
  'machines.token': 'Token',
  'machines.tokenHint': 'PI_WEB_TOKEN daripada ~/.config/pi-web/env pada mesin tersebut.',
  'machines.tokenKeep': 'Biarkan kosong untuk mengekalkan token semasa.',
  'machines.test': 'Uji sambungan',
  'machines.testing': 'Menguji…',
  'machines.checking': 'Menyemak…',
  'machines.saveFailed': 'Tidak dapat menyimpan mesin: {error}',
  'machines.loadFailed': 'Tidak dapat memuatkan mesin: {error}',
  'machines.status.ready': 'Sedia',
  'machines.status.offline': 'Luar talian',
  'machines.status.unauthorized': 'Token ditolak',
  'machines.status.outdated': 'Memerlukan kemas kini pi-web',
  'machines.status.pi_not_ready': 'pi tiada model yang boleh digunakan',
  'machines.offlineTitle': '{name} berada di luar talian',
  'machines.offlineMessage':
    'Pastikan ia dihidupkan, disambungkan ke Tailscale dan menjalankan pi-web.',
  'machines.unauthorizedTitle': '{name} menolak tokennya',
  'machines.unauthorizedMessage': 'Gantikan token di Tetapan → Mesin.',
  'machines.unknownTitle': 'Mesin tidak ditemui',
  'machines.unknownMessage': 'Ia mungkin telah dialih keluar daripada pi-web ini.',
  'machines.retry': 'Cuba lagi',
  'machines.backToThis': 'Kembali ke mesin ini',
  'machines.openOther': 'Buka {name}',
  'machines.openSettings': 'Buka tetapan mesin',
  'machines.updates': 'Kemas kini',
  'machines.updatesHint': 'Pasang pi-web terkini pada mesin anda dari sini.',
  'machines.updateAvailable': 'Kemas kini tersedia: {version}',
  'machines.upToDate': 'Terkini',
  'machines.devBuild': 'Binaan pembangunan',
  'machines.versionsFailed': 'Tidak dapat memuatkan versi: {error}',
  'machines.update': 'Kemas kini',
  'machines.updateMachine': 'Kemas kini {name}',
  'machines.updateAll': 'Kemas kini semua',
  'machines.confirmUpdate': 'Kemas kini pi-web pada {name}?',
  'machines.confirmUpdateAll': 'Kemas kini pi-web pada mesin-mesin ini?',
  'machines.confirmOrder':
    'Mengikut urutan ini: {names}. Jika satu gagal, yang selebihnya tidak dikemas kini.',
  'machines.confirmRestart': 'pi-web akan dimulakan semula selepas kemas kini.',
  'machines.confirmBackground':
    'Program yang dimulakan oleh pi di latar belakang mungkin turut ditamatkan.',
  'machines.confirmSessions':
    'Sesi yang sedang berjalan yang akan dihentikan pada {name}: {count}.',
  'machines.confirmTerminals': 'Terminal terbuka yang akan ditamatkan pada {name}: {count}.',
  'machines.confirmJobs': 'Tugas latar belakang yang mungkin ditamatkan pada {name}: {count}.',
  'machines.confirmNoService':
    'Tiada perkhidmatan menjalankan pi-web pada {names}. Kemas kini akan dipasang, tetapi anda perlu memulakan semula pi-web di sana sendiri.',
  'machines.confirmServiceUnknown':
    'Jika anda memulakan pi-web secara manual pada {names}, ia akan kekal tidak berjalan selepas kemas kini sehingga anda memulakannya semula di sana. Versi di sana tidak dapat memastikannya.',
  'machines.confirmSkipped': 'Tidak dikemas kini: {name} ({reason}).',
  'machines.updateStep.waiting': 'Menunggu untuk dikemas kini',
  'machines.updateStep.checking': 'Menyemak kemas kini…',
  'machines.updateStep.installing': 'Memasang {version}…',
  'machines.updateStep.restarting': 'Memulakan semula…',
  'machines.updateResult.updated': 'Dikemas kini kepada {version}.',
  'machines.updateResult.up_to_date': 'Sudah terkini.',
  'machines.updateResult.restart_needed':
    '{version} telah dipasang. Mulakan semula pi-web pada mesin tersebut untuk menggunakannya: tiada perkhidmatan di sana yang akan memulakannya semula.',
  'machines.updateResult.offline': 'Tidak dikemas kini: mesin tidak memberi respons.',
  'machines.updateResult.unauthorized': 'Mesin menolak tokennya.',
  'machines.updateResult.unsupported':
    'pi-web di sana terlalu lama untuk dikemas kini dari sini. Kemas kininya pada mesin tersebut.',
  'machines.updateResult.removed':
    'Tidak dikemas kini: mesin telah dialih keluar daripada senarai.',
  'machines.updateResult.dev_build': 'Tidak dikemas kini: ia menjalankan binaan pembangunan.',
  'machines.updateResult.check_failed': 'Tidak dikemas kini: ia tidak dapat menyemak kemas kini.',
  'machines.updateResult.sessions_running':
    'Tidak dikemas kini: satu sesi telah dimulakan di sana sementara itu. Kemas kini sekali lagi untuk menghentikannya.',
  'machines.updateResult.sessions_running_installed':
    '{version} telah dipasang, tetapi pi-web tidak dimulakan semula: satu sesi telah dimulakan di sana sementara itu. Kemas kini sekali lagi untuk menghentikannya.',
  'machines.updateResult.terminal_opened':
    'Tidak dikemas kini: terminal telah dibuka di sana sementara itu. Kemas kini sekali lagi untuk menamatkannya.',
  'machines.updateResult.terminal_opened_installed':
    '{version} telah dipasang, tetapi pi-web tidak dimulakan semula: terminal telah dibuka di sana sementara itu. Kemas kini sekali lagi untuk menamatkannya.',
  'machines.updateResult.install_failed': 'Kemas kini tidak dapat dipasang.',
  'machines.updateResult.too_slow':
    'Tidak dikemas kini: muat turun mengambil masa lebih daripada 5 minit dan telah dihentikan. Versi sebelumnya terus berjalan. Cuba lagi.',
  'machines.updateResult.connection_lost':
    'Sambungan terputus semasa kemas kini. Versi baharu mungkin telah dipasang, tetapi pi-web tidak dimulakan semula.',
  'machines.updateResult.restart_failed':
    '{version} telah dipasang, tetapi permulaan semula gagal.',
  'machines.updateResult.not_restarted':
    '{version} telah dipasang, tetapi pi-web tidak dimulakan semula. Ia masih menjalankan versi lama.',
  'machines.updateResult.no_return':
    'pi-web tidak kembali selepas dimulakan semula. Mulakannya pada mesin tersebut.',
  'machines.updateResult.old_version':
    'pi-web telah dimulakan semula, tetapi masih menjalankan {current}. Satu lagi salinan pi-web mungkin dipasang di sana.',
  'machines.updateResult.rolled_back':
    '{version} tidak dapat dimulakan, jadi versi sebelumnya telah dikembalikan.',
  'machines.updateResult.blocked':
    'Tidak dikemas kini: kemas kini terdahulu di sana belum selesai, atau meninggalkan fail yang perlu diperiksa oleh seseorang. Mulakan semula pi-web di sana, kemudian cuba lagi.',
  'machines.updateResult.interrupted':
    'Kemas kini terganggu kerana pi-web ini berhenti. Semak kemas kini untuk melihat versi di sana.',
  'machines.updateResult.not_started': 'Tidak dikemas kini kerana mesin sebelumnya gagal.',
  'machines.updateResult.other_release':
    'Tidak dikemas kini: npm pada mesin tersebut menawarkan keluaran yang berbeza daripada yang dijangkakan.',
  'machines.updateLost':
    'pi-web ini tidak kembali. Mulakannya pada mesinnya, kemudian muat semula halaman.',

  // ── Updates that pi-web makes by itself at night ──
  // The switch of one computer. {from} and {until} are times such as 02:00.
  'autoUpdate.title': 'Kemas kini secara automatik',
  'autoUpdate.titleOn': 'Kemas kini pi-web pada {name} secara automatik',
  'autoUpdate.hint':
    'Antara {from} dan {until} pada waktu malam, jika komputer ini hidup dan tiada apa-apa berjalan padanya selama {minutes} minit. Keluaran baharu menunggu {hours} jam dahulu.',
  'autoUpdate.byDefault': 'Hidup melainkan anda mematikannya.',
  // The notice about it. {when} is a day and a time.
  'autoUpdate.toldHere': 'Anda telah dimaklumkan pada komputer ini pada {when}.',
  'autoUpdate.toldOnWebsite': 'Anda telah dimaklumkan di laman web pada {when}.',
  'autoUpdate.onFromHere': 'Dihidupkan pada komputer ini pada {when}.',
  'autoUpdate.onFromWebsite': 'Dihidupkan dari laman web pada {when}.',
  'autoUpdate.offFromHere': 'Dimatikan pada komputer ini pada {when}.',
  'autoUpdate.offFromWebsite': 'Dimatikan dari laman web pada {when}.',
  'autoUpdate.saveFailed': 'Tidak diubah: {error}',
  // The notice, once, before the first such update. {name} is the computer.
  'autoUpdate.defaultTitle': 'pi-web mengemas kini dirinya sendiri pada waktu malam',
  'autoUpdate.defaultTitleOn': 'pi-web pada {name} mengemas kini dirinya sendiri pada waktu malam',
  'autoUpdate.defaultWhen':
    'Antara {from} dan {until}, apabila tiada apa-apa sedang berjalan pada komputer. pi-web akan dimulakan semula pada masa itu. Kemas kini pertama berlaku sekurang-kurangnya 24 jam selepas anda pertama kali melihat mesej ini.',
  'autoUpdate.defaultOff':
    'Jika anda tidak mahu ini, matikannya di sini, atau pada bila-bila masa di Tetapan → Mesin → Kemas kini secara automatik.',
  'autoUpdate.switchOff': 'Matikan',
  // Why a computer cannot do it.
  'autoUpdate.problem.windows':
    'Tidak tersedia pada Windows, kerana pi-web tidak dapat kembali ke versi sebelumnya di sana apabila versi baharu tidak dapat dimulakan.',
  'autoUpdate.problem.noService':
    'Tidak tersedia, kerana pi-web dimulakan secara manual pada komputer ini: tiada apa-apa yang akan memulakannya semula selepas kemas kini. Jalankan /pi-web install dalam pi untuk menyediakannya sebagai perkhidmatan.',
  'autoUpdate.problem.pinned':
    'Tidak tersedia, kerana tetapan pi mengekalkan pi-web pada satu versi. Jalankan /pi-web update dalam pi pada komputer ini sekali untuk mengubahnya.',
  'autoUpdate.problem.npmCommand':
    'Tidak tersedia, kerana pi menggunakan pengurus pakej selain npm pada komputer ini.',
  'autoUpdate.problem.installedElsewhere':
    'Tidak tersedia, kerana pi-web berada dalam foldernya sendiri pada komputer ini. Kemas kini mengikut cara ia dipasang.',
  'autoUpdate.problem.devBuild': 'Tidak tersedia untuk binaan pembangunan.',
  'autoUpdate.problem.other':
    'Tidak tersedia pada komputer ini. Jalankan /pi-web update dalam pi untuk melihat sebabnya.',
  // The notice afterwards. {when} is a day and a time.
  'autoUpdate.done': 'pi-web telah mengemas kini dirinya kepada {version}',
  // The same where a page shows several computers; {name} is the computer.
  'autoUpdate.doneOn': 'pi-web pada {name} telah mengemas kini dirinya kepada {version}',
  'autoUpdate.failedOn': 'pi-web pada {name} tidak dapat mengemas kini dirinya kepada {version}',
  'autoUpdate.doneWhen': 'Dipasang pada {when}, semasa tiada apa-apa sedang berjalan.',
  'autoUpdate.whatIsNew': 'Apa yang baharu',
  'autoUpdate.failed': 'pi-web tidak dapat mengemas kini dirinya kepada {version}',
  'autoUpdate.tooSlow': 'Muat turun mengambil masa lebih daripada 5 minit dan telah dihentikan.',
  'autoUpdate.blocked':
    'Kemas kini terdahulu belum selesai, atau meninggalkan fail yang perlu diperiksa oleh seseorang. Mulakan semula pi-web, kemudian kemas kini secara manual.',
  'autoUpdate.neverQuiet':
    'Selama 3 malam, ada sesuatu yang mula berjalan pada komputer sebelum kemas kini sedia.',
  'autoUpdate.otherRelease':
    'npm pada komputer ini menawarkan keluaran lain, contohnya kerana tetapan dalam .npmrc.',
  'autoUpdate.triedAgain':
    '{current} terus berjalan. Keluaran yang sama dicuba selama 3 malam paling banyak.',
  'autoUpdate.notTriedAgain':
    'Keluaran ini tidak akan dicuba lagi secara automatik. Keluaran seterusnya akan dicuba.',
  'autoUpdate.ok': 'OK',

  // ── Notifications of the device ──
  // Shown outside pi-web when AI agents finished. {count} is a number of sessions,
  // always 2 or more; {machine} is a computer's name.
  'notification.responseOne': 'Respons sedia',
  'notification.responseMany': '{count} respons sedia',
  'notification.responseOnMachineOne': 'Respons sedia pada {machine}',
  'notification.responseOnMachineMany': '{count} respons sedia pada {machine}',

  // ── Not found (404) ──
  'notFound.heading': 'Halaman ini telah hilang',
  'notFound.message': 'Kucing pun tidak menjumpainya. Mari kembali ke laman utama.',
  'notFound.back': 'Kembali ke pi-web',
  'notFound.catAlt': 'Seekor kucing yang keliru',
};
