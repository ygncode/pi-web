// Filipino — machine-drafted; missing keys fall back to English (en.js).
export default {
  // ── Common ──
  'common.cancel': 'Kanselahin',
  'common.delete': 'Burahin',
  'common.close': 'Isara',
  'common.closeNamed': 'Isara ang {name}',
  'common.add': 'Idagdag',
  'common.done': 'Tapos',
  'common.save': 'I-save',
  'common.saved': 'Na-save',
  'common.search': 'Maghanap...',
  'common.settings': 'Mga Setting',
  'common.userDocs': 'Dokumentasyon ng User',
  'common.telegram': 'Telegram ng Komunidad',
  'common.version': 'Bersyon',
  'common.back': 'Bumalik',
  'common.copied': 'Nakopya',
  'common.copyFailed': 'Nabigong kopyahin',

  // ── Start ──
  'start.failed': 'Hindi nasimulan ang pi-web',
  'start.slow': 'Mas matagal ito kaysa karaniwan',
  'start.hint': 'Suriin ang koneksyon, pagkatapos ay subukan muli.',
  'start.loading': 'Naglo-load pa ito. Mangyaring maghintay.',
  'start.retry': 'Subukan muli',

  // ── Sessions index ──
  'index.searchSessions': 'Maghanap ng session...',
  'index.sessionsCount': '{count} na session',
  'index.sessionCountOne': '1 session',
  'index.active': 'aktibo',
  'index.dateToday': 'Ngayon',
  'index.dateYesterday': 'Kahapon',
  'index.datePrevious7Days': 'Nakaraang 7 araw',
  'index.datePrevious30Days': 'Nakaraang 30 araw',
  'index.dateOlder': 'Mas luma',
  'index.newSession': 'Bagong Session',
  'index.manageProjects': 'Pamahalaan ang mga Proyekto',
  'index.startNewSession': 'Magsimula ng bagong session',
  'index.sessionPathPlaceholder': '/path/sa/proyekto o ~/proyekto',
  'index.manageProjectsTitle': 'Pamahalaan ang mga proyekto',
  'index.filterProjects': 'I-filter ang mga proyekto',
  'index.filterProjectsAllShown': 'Ipinapakita ang lahat ng proyekto.',
  'index.searchProjects': 'Maghanap ng proyekto…',
  'index.deselectAll': 'Alisin ang lahat ng pinili',
  'index.selectAll': 'Piliin lahat',
  'index.registerFolder': 'Magrehistro ng folder',
  'index.loadingSessions': 'Naglo-load ng mga session…',
  'index.noSessions': 'Walang session na ipapakita',
  'index.noSessionsHint':
    'I-enable ang mga proyekto mula sa menu (⋯ → Pamahalaan ang mga Proyekto) para makita ang kanilang mga session.',
  'index.noSessionsYet': 'Wala pang session',
  'index.closeManageProjects': 'Isara ang Pamahalaan ang mga proyekto',
  'index.noProjectsMatch': 'Walang proyektong tumugma sa iyong paghahanap.',
  'index.noProjectsFound': 'Wala pang nahanap na proyekto.',
  'index.removeProject': 'Alisin',
  'index.enterPath': 'Please enter a path',
  'index.failedCreateSession': 'Failed to create session',
  'index.networkError': 'Network error',
  'index.failedLoadProjects': 'Failed to load projects',
  'index.failedUpdateProject': 'Nabigong i-update ang proyekto',
  'index.failedRemoveProject': 'Nabigong alisin ang proyekto',
  'index.filterOnDesc': 'Ang mga nakacheck na proyekto lang ang lalabas sa homepage.',
  'index.filterOffDesc':
    'Ipinapakita ang lahat ng proyekto. I-on para ipakita lang ang mga nakacheck.',

  // ── Insights ──
  // A page with statistics: how much pi was used on this computer. The four figures are
  // tokens, estimated cost, working time and sessions. 'insights.most' stands after the
  // highest value and says when that was: a date, a week, or a weekday and hour.
  // 'insights.others' is the last row of a list of models or projects.
  'insights.title': 'Mga Insight',
  'insights.period': 'Panahon',
  'insights.days7': '7 araw',
  'insights.days30': '30 araw',
  'insights.days90': '90 araw',
  'insights.allTime': 'Lahat ng panahon',
  'insights.figure': 'Bilang na ipapakita',
  'insights.tokens': 'Mga token',
  'insights.cost': 'Tinatayang gastos',
  'insights.time': 'Oras ng paggawa',
  'insights.sessions': 'Mga session',
  'insights.chart':
    '{figure} sa paglipas ng panahon. Gamitin ang mga arrow key para basahin ang bawat bar.',
  'insights.weekOf': 'Linggo ng {date}',
  'insights.most': 'Pinakamataas: {when}',
  'insights.tokensInput': 'Input',
  'insights.tokensOutput': 'Output',
  'insights.tokensCacheRead': 'Binasa sa cache',
  'insights.tokensCacheWrite': 'Isinulat sa cache',
  'insights.costHint':
    'Ang halaga ng mga model ayon sa list price ng API ng mga ito. Kung may subscription ka, hindi ito ang halagang babayaran mo.',
  'insights.timeHint':
    'Kung gaano katagal sumagot at nagpatakbo ng mga tool ang pi. Pinagsasama ang oras ng mga session na sabay na tumakbo.',
  'insights.sessionsHint':
    'Mga session kung saan gumawa ang pi. Maaaring mabilang ang isang session sa ilang araw.',
  'insights.models': 'Mga model',
  'insights.unknownModel': 'Hindi kilalang model',
  'insights.projects': 'Mga proyekto',
  'insights.others': '{count} iba pa',
  'insights.hours': 'Kung kailan gumagawa ang pi',
  'insights.largestSessions': 'Mga pinakamalaking session',
  'insights.machines': 'Mga machine',
  // Before the names of machines: 'Not in these totals: Laptop (Offline)'.
  'insights.missing': 'Hindi kasama sa mga kabuuang ito:',
  'insights.noAnswer': 'Walang sagot',
  'insights.waiting': 'Hinihintay pa ang {names}',
  'insights.sourceAll':
    'Binibilang ng bawat machine ang sarili nitong mga session, kasama ang mga naka-archive, at mga kabuuan at pangalan ng mga model lang ang ipinapadala nito. Walang session, walang proyekto.',
  'insights.loading':
    'Binabasa ang iyong mga session. Maaaring magtagal nang kaunti sa unang pagkakataon.',
  'insights.failed': 'Hindi ma-total ang iyong mga session: {error}',
  'insights.empty': 'Hindi ginamit ang pi sa panahong ito.',
  'insights.noPrice': 'Walang alam na presyo ang pi para sa mga model na ginamit sa panahong ito.',
  'insights.noFigure': 'Hindi ito nakasaad sa mga session ng panahong ito.',
  'insights.unreadable': 'Hindi ibinilang dahil hindi mabasa ng pi-web: {count}',
  'insights.source':
    'Binilang sa computer na ito mula sa mga session file nito, kasama ang mga naka-archive.',

  // ── Schedules ──
  // A schedule starts pi with a prompt at set times. Each start is a "run".
  // 'schedules.runs' is a noun: the button that opens the list of past runs, no
  // command and no number. If the noun alone is unclear, say "Run history".
  // 'schedules.runNow' is the command. 'schedules.active' and 'schedules.paused'
  // describe one schedule.
  'schedules.navTitle': 'Mga Iskedyul',
  'schedules.title': 'Mga Iskedyul',
  'schedules.new': 'Bagong iskedyul',
  'schedules.edit': 'I-edit',
  'schedules.delete': 'Tanggalin',
  'schedules.backToSessions': 'Mga Session',
  'schedules.loading': 'Naglo-load…',
  'schedules.emptyTitle': 'Wala pang iskedyul',
  'schedules.emptyHint': 'Gumawa ng iskedyul para awtomatikong patakbuhin ang pi sa isang timer.',
  'schedules.active': 'Aktibo',
  'schedules.paused': 'Naka-pause',
  'schedules.next': 'Susunod',
  'schedules.last': 'Huli',
  'schedules.runNow': 'Patakbuhin ngayon',
  'schedules.starting': 'Sinisimulan…',
  'schedules.pause': 'I-pause',
  'schedules.resume': 'Ipagpatuloy',
  'schedules.runs': 'Mga takbo',
  'schedules.noRuns': 'Wala pang takbo',
  'schedules.runError': 'Error',
  'schedules.openSession': 'Buksan ang session',
  'schedules.runStarted': 'Nagsimula…',
  'schedules.confirmDelete': 'Tanggalin ang iskedyul na “{name}”?',
  'schedules.confirmDeleteMessage':
    'Matatanggal ang iskedyul at ang kasaysayan ng mga takbo nito. Mananatili ang mga session na nagawa na nito. Hindi na ito maaaring bawiin.',
  'schedules.editorTitle': 'Editor ng iskedyul',
  'schedules.editTitle': 'I-edit ang iskedyul',
  'schedules.saving': 'Sine-save…',
  'schedules.deleting': 'Tinatanggal…',
  'schedules.fieldName': 'Pangalan',
  'schedules.namePlaceholder': 'Araw-araw na standup digest',
  'schedules.fieldInstructions': 'Mga tagubilin',
  'schedules.instructionsPlaceholder': 'Ano ang dapat gawin ng pi sa bawat takbo?',
  'schedules.fieldProject': 'Direktoryo ng proyekto',
  'schedules.projectPlaceholder': '/path/to/project (default: home)',
  'schedules.fieldModel': 'Modelo',
  'schedules.modelDefault': 'Default (pi ang pipili)',
  'schedules.modelClear': 'I-clear',
  'schedules.modelSearch': 'Maghanap ng mga modelo…',
  'schedules.modelNone': 'Walang tugmang modelo',
  'schedules.fieldThinking': 'Antas ng pag-iisip',
  'schedules.thinkingDefault': 'Default',
  'schedules.fieldFrequency': 'Dalas',
  'schedules.fieldMinute': 'Minuto (0–59)',
  'schedules.fieldTime': 'Oras',
  'schedules.fieldWeekday': 'Araw ng linggo',
  'schedules.fieldCron': 'cron expression',
  'schedules.cronHint': 'Standard na 5-field na cron: minuto oras araw buwan araw-ng-linggo',
  'schedules.fieldTimezone': 'Time zone',
  'schedules.fieldEnabled': 'Naka-enable',
  'schedules.errNameRequired': 'Kailangan ang pangalan',
  'schedules.errInstructionsRequired': 'Kailangan ang mga tagubilin',
  'schedules.errCronRequired': 'Kailangan ng cron expression',
  'schedules.freq_manual': 'Manual lamang',
  'schedules.freq_hourly': 'Oras-oras',
  'schedules.freq_daily': 'Araw-araw',
  'schedules.freq_weekdays': 'Mga araw ng trabaho',
  'schedules.freq_weekly': 'Lingguhan',
  'schedules.freq_custom': 'Custom (cron)',
  'schedules.freqManual': 'Manual lamang',
  'schedules.freqHourlyAt': 'Oras-oras sa :{minute}',
  'schedules.freqDailyAt': 'Araw-araw nang {time}',
  'schedules.freqWeekdaysAt': 'Mga araw ng trabaho nang {time}',
  'schedules.freqWeeklyAt': '{day} nang {time}',
  'schedules.weekday0': 'Linggo',
  'schedules.weekday1': 'Lunes',
  'schedules.weekday2': 'Martes',
  'schedules.weekday3': 'Miyerkules',
  'schedules.weekday4': 'Huwebes',
  'schedules.weekday5': 'Biyernes',
  'schedules.weekday6': 'Sabado',

  // ── Command palette ──
  'palette.listSessions': 'Ilista ang mga session',
  'palette.closeSearch': 'Isara ang paghahanap',
  'palette.actions': 'Mga Aksyon',
  'palette.newSession': 'Bagong session',
  'palette.noSessionsFound': 'Walang nahanap na session',
  'palette.failedLoadSessions': 'Hindi na-load ang mga session',

  // ── Session viewer ──
  'session.back': 'Mga Session',
  'session.toggleTree': 'I-toggle ang session tree',
  'session.new': 'Bago',
  'session.thinking': 'Nag-iisip',
  'session.newSession': 'Magsimula ng bagong session',
  // The name of a session without a message, which has no other yet.
  'session.unnamed': 'Bagong session',
  'session.toggleScratchpad': 'I-toggle ang scratchpad',
  'session.actions': 'Mga aksyon sa session',
  'session.activityView': 'Aktibidad',
  'session.activityViewTitle': 'I-on o i-off ang view ng aktibidad ({key})',
  'session.activityViewHelp': '{key} i-on/i-off ang view ng aktibidad',
  'session.loading': 'Naglo-load ng session…',
  'session.notFound': 'Hindi nahanap ang session',
  'session.loadFailed': 'Nabigong i-load ang session',
  'session.missingId': 'Walang session id',
  'session.backToSessions': 'Bumalik sa mga session',
  'session.hideSidebar': 'Itago ang sidebar',
  'session.closeTree': 'Isara ang session tree',
  'session.closeSidebar': 'Isara ang sidebar',
  'session.sidebarTabs': 'Sidebar ng session',
  'session.projectsTab': 'Mga Proyekto',
  'session.sessionsTab': 'Mga Session',
  'session.outlineTab': 'Balangkas',
  'session.projectsStatus': '{loaded} / {total} na proyekto',
  'session.searchProjectSessions': 'Maghanap ng mga session ng proyekto…',
  'session.sessionsPageStatus': '{start}–{end} / {total} na session',
  'session.previousSessionsPage': 'Nakaraang pahina ng mga session',
  'session.nextSessionsPage': 'Susunod na pahina ng mga session',
  'session.currentProject': 'Kasalukuyang proyekto',
  'session.browsingProject': 'Tinitingnan ang proyekto',
  'session.switchProject': 'Lumipat ng proyekto',
  'session.loadingProjects': 'Naglo-load ng mga proyekto…',
  'session.projectActive': 'May aktibong session ang proyekto',
  'session.runFinishedUnseen': 'Natapos — buksan para tingnan',
  'session.projectSessions': 'mga session ng {project}',
  'swarm.questions': 'Mga tanong mula sa mga session na sinimulan nito',
  'swarm.position': '{position} ng {count}',
  'swarm.recommends': 'Inirerekomenda ng pi',
  'swarm.ownWords': 'Sumagot sa sarili mong salita',
  'swarm.yourAnswer': 'Ang sagot mo',
  'swarm.sendAnswer': 'Ipadala',
  'swarm.answerSent': 'Naipadala kay {name}',
  'swarm.alreadyAnswered': 'Nasagot na ang tanong na ito',
  'swarm.answerFailed': 'Hindi naipadala ang sagot mo: {error}',
  'swarm.title': 'Swarm',
  'swarm.new': 'Bagong swarm',
  'swarm.tooOld':
    'Masyadong luma ang pi-web sa computer na iyon para sa mga swarm. Karaniwang session ito.',
  'swarm.newHint':
    'Nangunguna ang session na ito sa isang swarm: maaari itong magsimula ng ibang mga session para sa mga bahagi ng gawain. Kasama ng una mong mensahe ang mga patakaran para rito.',
  'swarm.readRules': 'Basahin o baguhin ang mga ito',
  'swarm.rules': 'Mga patakaran ng swarm',
  'swarm.rulesLead': 'Mga patakaran para sa nangungunang session',
  'swarm.rulesLeadHint':
    'Inilalagay bago ang una mong mensahe sa isang bagong swarm. Nakukuha rin ang mga ito ng session na kusang nagsisimula ng iba pa.',
  'swarm.rulesNode': 'Mga patakaran para sa mga session na sinisimulan nito',
  'swarm.rulesNodeHint': 'Inilalagay bago ang gawain ng bawat session.',
  'swarm.rulesWords':
    'Pinupunan ng pi-web ang {names}. Pinananatili ng swarm ang mga patakarang pinagsimulan nito. Nananatiling may bisa ang mga limitasyon anuman ang sabihin ng teksto.',
  'swarm.rulesOriginal': 'Bumalik sa orihinal',
  'swarm.flowTooOld':
    'Masyadong luma ang pi-web sa computer na ito para sa larawan. I-update ito para makita ang kalagayan ng mga session.',
  'swarm.flow': 'Ang swarm bilang larawan',
  'swarm.showFlow': 'Ipakita ang swarm bilang larawan',
  'swarm.you': 'Ikaw',
  'swarm.stateNeeds': 'Naghihintay sa iyo',
  'swarm.stateWorking': 'Gumagawa',
  'swarm.stateWaits': 'Naghihintay sa mga session nito',
  'swarm.stateHeld': 'Naghihintay ng puwang',
  'swarm.stateFailed': 'Nabigo',
  'swarm.stateStopped': 'Inihinto',
  'swarm.stateDone': 'Tapos na',
  'swarm.done': '{count} tapos na',
  'swarm.sessionsOf': '{count} ng {max} session',
  'swarm.pause': 'I-pause ang swarm',
  'swarm.resume': 'Ipagpatuloy ang swarm',
  'swarm.paused': 'Naka-pause',
  'swarm.stopAll': 'Ihinto ang lahat ng session…',
  'swarm.stop': 'Ihinto lahat',
  'swarm.stopNow': 'Ihinto ngayon',
  'swarm.stopTitle': 'Ihinto ang lahat ng session ng “{name}”?',
  'swarm.stopMessage':
    "Hihinto agad ang mga gumagana ngayon, kahit nasa gitna ng isang command, at walang magsisimula hangga't hindi mo ipinagpapatuloy ang swarm. Walang mabubura. Ang “I-pause ang swarm” naman ay naghihintay na matapos ang bawat hakbang.",
  'swarm.pausing': 'Nagpo-pause',
  'swarm.pausingWhy':
    'Tinatapos ng mga ito ang kasalukuyan nilang hakbang. Wala nang ibang magsisimula.',
  'swarm.pausedSafe': 'Naka-pause. Ligtas nang umalis.',
  'swarm.pausedWhy':
    "Maghihintay ang mga mensahe hangga't hindi mo ipinagpapatuloy ang swarm, pati ang sa iyo.",
  'swarm.pausedQuestions':
    'Mga tanong para sa iyo: {count}. Sagutin ang mga ito pagkatapos mong ipagpatuloy ang swarm.',
  'swarm.pauseTooOld':
    'Masyadong luma ang pi-web sa computer na iyon para dito. Walang na-pause o inihinto.',
  'swarm.pausedHere': 'Naka-pause sa computer na ito',
  'swarm.pausedAway':
    'Magpapatuloy ang mga session sa ibang mga machine hanggang sa ihinto mo ang mga ito.',
  'swarm.pausedUnknown': 'Hindi sumasagot ang mga ito, at maaaring gumagana pa rin: {names}.',
  'swarm.stateIdle': 'Hindi gumagana',
  'swarm.stateOffline': 'Hindi sumasagot ang machine',
  'swarm.pausedJobs': 'Mga program na tumatakbo pa sa background: {count}.',
  'swarm.held': 'Naghihintay ng puwang sa computer na ito',
  'swarm.heldTitle': 'Naghihintay ng puwang sa computer na ito',
  'swarm.noRoomRunning':
    '{have} session ng mga swarm ang gumagana ngayon, at {limit} ang pinapayagan.',
  'swarm.noRoomMemory': '{have} GB ng memory ang libre, at {limit} GB ang kailangan.',
  'swarm.noRoomDisk': '{have} GB ng disk ang libre, at {limit} GB ang kailangan.',
  'swarm.noRoomLoad': 'Abala ang processor: {have} sa bawat core, at ang limitasyon ay {limit}.',
  'swarm.lookedAt': 'Sinukat noong {time}.',
  'swarm.roomSoon': 'May puwang na ngayon. Magsisimula ang mga ito nang sunod-sunod.',
  'swarm.startAnyway': 'Simulan pa rin',
  'swarm.limits': 'Kailan may puwang ang computer na ito',
  'swarm.limitsHint':
    'Ang session na sinisimulan ng iba pang session ay naghihintay hanggang matugunan ang lahat ng ito. Ino-off ng 0 ang isang pagsusuri.',
  'swarm.limitRunning': 'Mga session na sabay-sabay na gumagana, hindi hihigit sa',
  'swarm.limitMemory': 'Libreng memory sa GB, hindi bababa sa',
  'swarm.limitDisk': 'Libreng espasyo sa disk sa GB, hindi bababa sa',
  'swarm.limitLoad': 'Load ng processor sa bawat core, mas mababa sa',
  'swarm.reportsWait': 'Naghihintay sa iyo ang mga ulat ng swarm na ito',
  'swarm.reportsWaitWhy':
    'Nakapagsimula na ang mga ulat ng {runs} pagtakbo mula noong huli kang sumulat sa swarm na ito. Naghihintay ngayon: {count}. Magpapatuloy ang mga ito kapag pinindot mo ang button o sumulat ka ng mensahe.',
  'swarm.goOn': 'Magpatuloy',
  'swarm.reports': 'Mga ulat sa nangungunang session…',
  'swarm.reportsTitle': 'Mga ulat kay “{name}”',
  'swarm.reportsOn':
    'Naka-on: kapag natapos ang isang session ng swarm na ito, ipinapadala ang huling sagot nito sa session na nagsimula rito. Sa bawat ulat, tumatakbo nang isang beses ang session na iyon, na gumagamit ng mga token. Kapag naka-off, darating pa rin ang ulat na naghihintay na.',
  'swarm.reportsOff':
    'Naka-off: walang inaabisuhan kapag natapos ang isang session ng swarm na ito. Kapag naka-on ang mga ulat, ipinapadala ang huling sagot nito sa session na nagsimula rito. Sa bawat ulat, tumatakbo nang isang beses ang session na iyon, na gumagamit ng mga token.',
  'swarm.reportsTurnOff': 'I-off',
  'swarm.reportsTurnOn': 'I-on',
  'swarm.lead': 'Nangunguna sa isang swarm',
  'swarm.idleOne': '1 walang ginagawa',
  'swarm.idle': '{count} walang ginagawa',
  'session.searchOutline': 'Maghanap sa balangkas…',
  'session.projectUnavailable': 'Walang direktoryo ng proyekto ang session na ito.',
  'session.noProjectSessions': 'Walang nahanap na session sa proyektong ito.',
  'session.noMatchingProjectSessions': 'Walang tumutugmang session.',
  'session.filterDefault': 'Default',
  'session.filterNoTools': 'Walang tool',
  'session.filterUser': 'User',
  'session.filterLabeled': 'May label',
  'session.filterAll': 'Lahat',
  'session.filterDefaultTitle': 'Itago ang mga entry ng setting',
  'session.filterNoToolsTitle': 'Default na walang resulta ng tool',
  'session.filterUserTitle': 'Mga mensahe lang ng user',
  'session.filterLabeledTitle': 'Mga entry lang na may label',
  'session.filterAllTitle': 'Ipakita ang lahat',
  'session.resizeTree': 'I-resize ang sidebar ng session tree',
  'session.labelEntry': 'Add or edit label',
  'session.copyMessage': 'Kopyahin ang mensahe',
  'session.fromSession': 'Ipinadala ng session na “{name}”',
  'session.labelInput': 'Label',
  'session.removeLabel': 'Remove label',
  'session.labelPrompt': 'Label (empty to remove):',
  'session.confirmForkTitle': 'Mag-fork mula sa mensaheng ito?',
  'session.confirmForkMessage':
    'Magbubukas ng bagong session na may pag-uusap hanggang sa at kasama ang mensaheng ito. Mananatiling gaya ng dati ang session na ito.',
  'session.earlierMessages': 'Mas naunang mga mensahe',
  'session.showingLatestMessages': 'Ipinapakita ang pinakabagong {shown} sa {total} mensahe.',
  'session.loadEarlierCount': 'Mag-load ng {count} nauna',
  'session.loadingEarlier': 'Naglo-load…',
  'session.loadEarlierFailed': 'Hindi na-load: {error}',
  'session.outlineLoadFailed': 'Hindi ma-load ang mga mensaheng ito: {error}',
  'session.labelSaveFailed': 'Failed to save label',
  'session.labelBlocked': 'Nagsusulat pa ang pi. Itakda ang label kapag tapos na ito.',

  // ── Session command menu ──
  'menu.searchSessions': 'Maghanap ng Session',
  'menu.rename': 'Palitan ang pangalan',
  'menu.fork': 'Fork',
  'menu.clone': 'I-clone',
  'menu.resumeTerminal': 'Ipagpatuloy sa Terminal',
  'menu.diff': 'Diff',
  'menu.modelUsage': 'Paggamit ng Model',
  'menu.renamePrompt': 'Palitan ang pangalan ng session',
  'menu.renamed': 'Napalitan ang pangalan',
  'menu.forkFailed': 'Nabigo ang fork',
  'menu.noUserMessagesToFork': 'Walang mensahe ng user na maaaring i-fork',
  'menu.loadMessagesFailed': 'Nabigong i-load ang mga mensahe',
  'menu.cloneFailed': 'Nabigo ang clone',
  'menu.notImplemented': 'Hindi pa naipapatupad',

  // ── Sidebar row actions + archive ──
  'sidebar.archive': 'Arkibo',
  'sidebar.archiveAction': 'I-archive',
  'sidebar.unarchive': 'I-unarchive',
  'sidebar.rename': 'Palitan ang pangalan',
  'sidebar.delete': 'Burahin…',
  'sidebar.moreActions': 'Higit pang mga aksyon',
  'sidebar.archived': 'Na-archive',
  'sidebar.unarchived': 'Naibalik mula sa archive',
  'sidebar.deleted': 'Nabura',
  'sidebar.actionFailed': 'Nabigo ang aksyon',
  'sidebar.someFailed': 'Hindi mabago ang {failed} sa {total} na session',
  'sidebar.confirmDeleteTitle': 'Burahin ang “{name}”?',
  'sidebar.confirmDeleteSession':
    'Ang session at ang buong pag-uusap nito ay tuluyang matatanggal. Hindi na ito maaaring bawiin.',
  'sidebar.confirmDeleteProject':
    'Ang bawat session sa proyektong ito ay tuluyang matatanggal. Hindi na ito maaaring bawiin.',
  'sidebar.archiveLoading': 'Naglo-load ng archive…',
  'sidebar.archiveLoadFailed': 'Nabigong i-load ang archive',
  'sidebar.archiveEmpty': 'Wala pang naka-archive.',
  'sidebar.noProject': '(walang proyekto)',

  // ── Diff review modal ──
  'diff.title': 'Diff',
  'diff.loading': 'Nilo-load ang diff…',
  'diff.timeout': 'Nag-time out ang diff — subukan ulit.',
  'diff.empty': 'Walang hindi na-commit na mga pagbabago',
  'diff.notRepo': 'Hindi isang git repository',
  'diff.changes': 'Mga pagbabago',
  'diff.split': 'Dalawang column',
  'diff.unified': 'Isang column',
  'diff.more': 'Higit pa',
  'diff.commentPlaceholder': 'Mag-iwan ng komento…',
  'diff.save': 'I-save',
  'diff.cancel': 'Kanselahin',
  'diff.delete': 'Burahin',
  'diff.edit': 'I-edit',
  'diff.sendOne': 'Magpadala ng 1 komento',
  'diff.sendMany': 'Magpadala ng {count} komento',
  'diff.reviewSubmitted': 'Naidagdag ang review sa chat',
  'diff.saveFailed': 'Hindi na-save ang komento',
  'diff.savingComment': 'Sine-save ang komento…',
  'diff.line': 'Linya {line}',
  'diff.lines': 'Mga linya {start} hanggang {end}',
  // Beside the line numbers of a comment on the version before the change.
  'diff.oldVersion': 'bago ang pagbabago',
  'diff.draft': 'Burador',
  'diff.finishDrafts': 'I-save o kanselahin muna ang iyong burador',
  'diff.commentsFailed': 'Hindi ma-load ang iyong mga na-save na komento.',
  'diff.savedComments': 'Mga na-save na komento',
  'diff.strandedComments': 'Mga komento sa labas ng mga pagbabago ({count})',
  'diff.truncated': 'Masyadong malaki ang diff para ipakita ang lahat ng binagong file.',
  'diff.explainFile': 'Ipaliwanag ang file',
  'diff.explainLines': 'Ipaliwanag ang mga minarkahang linya',
  'diff.explainHint':
    'Markahan ang mga numero ng linya para ipaliwanag ang bahagi ng file. Ipinapadala ng Ipaliwanag ang code sa model.',
  'diff.explainSends': 'Ipinapadala ng Ipaliwanag ang code sa model.',
  'diff.explanation': 'Paliwanag',
  'diff.lineExplanation': 'Paliwanag ng mga minarkahang linya',
  'diff.explaining': 'Tinatanong ang model…',
  'diff.explainTooLarge':
    'Masyadong maraming code para ipaliwanag nang sabay-sabay. Magmarka ng mas kaunting linya at subukan ulit.',
  'diff.explainUnavailable':
    'Walang text ang napiling ito, o maaaring may mga lihim na impormasyon ang file.',
  'diff.showExplanation': 'Ipakita ang paliwanag',
  'diff.explainFailed':
    'Hindi makakuha ng paliwanag. Maaari mong subukan ulit o palitan ang model sa Mga Setting.',
  'diff.explanationStale': 'Nagbago ang diff mula nang gawin ang paliwanag na ito.',
  // Between two changes. A click shows these lines.
  'diff.unchangedLine': '1 linyang hindi nabago',
  'diff.unchangedLines': '{count} linyang hindi nabago',
  'diff.unfold': 'Ipakita ang mga linyang ito',
  'diff.unfoldChanged':
    'Nagbago na ang file na ito sa pagitan. Isara ang window at buksan ito ulit.',
  'diff.unfoldFailed': 'Hindi maipakita ang iba pang mga linya ng file na ito.',
  'diff.collapseAll': 'I-collapse lahat',
  'diff.expandAll': 'I-expand lahat',
  'diff.collapseFile': 'I-collapse ang file',
  'diff.expandFile': 'I-expand ang file',
  'diff.allInOne': 'Lahat ng file sa isang page',
  'diff.files': 'Mga binagong file',
  // "Seen" marks a file the user has finished reading.
  'diff.seenCount': '{seen} sa {total} ang nakita na',
  'diff.lessImportant': 'Malamang na hindi gaanong mahalaga',
  'diff.markSeen': 'Nakita na: {file}',
  'diff.commentCount': 'Mga komento: {count}',
  'diff.backToList': 'Bumalik sa listahan',
  'diff.previousFile': 'Nakaraang file',
  'diff.nextFile': 'Susunod na file',
  'diff.seenNext': 'Nakita na, susunod na file',
  'diff.done': 'Tapos na',
  'diff.markAsSeen': 'Markahan bilang nakita na',
  'diff.markAsNotSeen': 'Markahan bilang hindi pa nakikita',
  'diff.nextChange': 'Susunod na pagbabago',
  'diff.previousChange': 'Nakaraang pagbabago',
  'diff.changePosition': 'Pagbabago {current} ng {total}',
  // What happened to the file.
  'diff.typeChanged': 'Binago',
  'diff.typeNew': 'Bago',
  'diff.typeDeleted': 'Binura',
  'diff.typeRenamed': 'Pinalitan ang pangalan',
  'diff.renamedOnly': 'Pinalitan ang pangalan mula sa {path}. Pareho pa rin ang nilalaman.',
  'diff.nowExecutable':
    'Pareho pa rin ang nilalaman, pero maaari nang patakbuhin ang file bilang isang program.',
  'diff.notExecutable':
    'Pareho pa rin ang nilalaman, pero hindi na maaaring patakbuhin ang file bilang isang program.',
  'diff.noText': 'Binary o walang laman ang file na ito, kaya walang text na maipapakita.',

  // ── Terminal ──
  'terminal.title': 'Terminal',
  'terminal.tab': 'Shell {number}',
  'terminal.new': 'Bagong terminal',
  'terminal.end': 'Tapusin ang terminal',
  'terminal.endTitle': 'Tapusin ang shell {number}?',
  'terminal.endMessage': 'Ihihinto nito ang shell at ang program na tumatakbo rito.',
  'terminal.endFailed': 'Hindi matapos ang terminal: {error}',
  'terminal.hide': 'Itago ang terminal (patuloy itong tatakbo)',
  'terminal.maximize': 'Buong laki',
  'terminal.restore': 'Mas maliit',
  'terminal.resize': 'Baguhin ang laki ng terminal',
  'terminal.addToChat': 'Idagdag sa chat',
  'terminal.selectHint': 'Pindutin nang matagal ang isang salita para pumili ng text.',
  'terminal.copy': 'Kopyahin',
  'terminal.paste': 'I-paste',
  'terminal.pasteBlocked': 'Hindi pinayagan ng browser ang pagbasa sa clipboard.',
  'terminal.keys': 'Mga karagdagang key',
  'terminal.left': 'Kaliwang arrow',
  'terminal.right': 'Kanang arrow',
  'terminal.up': 'Pataas na arrow',
  'terminal.down': 'Pababang arrow',
  'terminal.empty': 'Walang terminal na tumatakbo sa {folder}.',
  'terminal.noOutput': 'Wala pang output.',
  'terminal.reconnecting': 'Nawala ang koneksyon. Kumokonekta muli…',
  'terminal.otherWindow': 'Nakasukat para sa ibang window.',
  'terminal.useThisSize': 'Isukat sa window na ito',
  'terminal.endedAway': 'Natapos na ang terminal na ito.',
  'terminal.endedEarly': 'Natapos ang shell pagkasimula nito (code {code}).',
  'terminal.loadFailed': 'Hindi ma-load ang terminal.',
  'terminal.tryAgain': 'Subukan muli',
  'terminal.startFailed': 'Hindi makapagsimula ng terminal: {error}',
  'terminal.noFolder': 'Hindi umiiral ang folder na {folder}.',
  'terminal.limit':
    '{count} terminal ang tumatakbo, na siyang limitasyon. Tapusin muna ang isa. Nasa mga ito ang mga terminal: {folders}',
  'terminal.openLinkTitle': 'Buksan ang link na ito?',
  'terminal.openLink': 'Buksan',

  // ── Right sidebar ──
  'sidebar.scratchpad': 'Scratchpad',
  'sidebar.annotations': 'Mga Anotasyon',
  'sidebar.artifacts': 'Mga Artifact',

  // Words inside the file editor (CodeMirror): its search panel and diff.
  'codeEditor.find': 'Hanapin',
  'codeEditor.replace': 'Palitan',
  'codeEditor.next': 'susunod',
  'codeEditor.previous': 'nakaraan',
  'codeEditor.all': 'lahat',
  'codeEditor.matchCase': 'itugma ang case',
  'codeEditor.regexp': 'regular expression',
  'codeEditor.byWord': 'ayon sa salita',
  'codeEditor.replaceOne': 'palitan',
  'codeEditor.replaceAll': 'palitan lahat',
  'codeEditor.close': 'isara',
  'codeEditor.goToLine': 'Pumunta sa linya',
  'codeEditor.go': 'pumunta',
  'codeEditor.currentMatch': 'kasalukuyang tugma',
  'codeEditor.onLine': 'sa linya',
  'codeEditor.replacedMatches': 'napalitan ang {count} tugma',
  'codeEditor.replacedMatchOnLine': 'napalitan ang tugma sa linya {line}',
  'codeEditor.unchangedLines': '{count} linyang hindi nabago',
  'codeEditor.moreLines': '{count} pang linya',
  'codeEditor.controlCharacter': 'Karakter na pangkontrol',
  'codeEditor.selectionDeleted': 'Nabura ang napili',
  'codeEditor.foldedCode': 'naka-fold na code',
  'codeEditor.unfold': 'i-unfold',
  'codeEditor.to': 'hanggang',
  'projectFiles.title': 'Mga File',
  'projectFiles.all': 'Lahat ng file',
  'projectFiles.changes': 'Mga Pagbabago',
  'projectFiles.changedFiles': 'Mga binagong file',
  'projectFiles.root': 'Folder ng session',
  'projectFiles.search': 'Maghanap ng mga pangalan at path ng file',
  'projectFiles.results': 'Mga resulta ng paghahanap',
  'projectFiles.ignored': 'Ipakita ang mga binabalewalang file',
  'projectFiles.refresh': 'I-refresh ang mga file',
  'projectFiles.review': 'Suriin ang diff',
  'projectFiles.preview': 'Read-only na nilalaman ng file',
  'projectFiles.loading': 'Nilo-load ang mga file…',
  'projectFiles.limited':
    'Ilang file lang ang ipinapakita. Magbukas ng folder o paliitin ang iyong paghahanap.',
  'projectFiles.noMatches': 'Walang tumutugmang file.',
  'projectFiles.emptyFolder': 'Walang maipapakitang file sa folder na ito.',
  'projectFiles.emptyFile': 'Walang laman ang file na ito.',
  'projectFiles.listError': 'Hindi mailista ang mga file. Subukang mag-refresh.',
  'projectFiles.previewError': 'Hindi mabuksan ang file na ito. Maaaring nailipat o naalis na ito.',
  'projectFiles.deleted':
    'Na-delete ang file na ito. Suriin ang diff para makita kung ano ang inalis.',
  'projectFiles.large': 'Hindi maaaring i-preview ang mga file na lampas sa 1 MiB.',
  'projectFiles.binary': 'Mga text file lang ang maaaring ipakita rito.',
  'projectFiles.sensitive':
    'Maaaring may mga kredensyal ang file na ito, kaya hindi ipinapakita ang nilalaman nito.',
  'projectFiles.modified': 'Binago',
  'projectFiles.conflict': 'Salungatan',
  'projectFiles.staged': 'Naka-stage',
  'projectFiles.unstaged': 'Hindi naka-stage',
  'projectFiles.editedHere': 'In-edit sa session na ito',
  'projectFiles.edit': 'I-edit',
  'projectFiles.resumeEdit': 'Ituloy ang pag-edit',
  'projectFiles.editorInput': 'Nilalaman ng file',
  'projectFiles.editUnchanged': 'Walang hindi na-save na pagbabago',
  'projectFiles.drafts': 'Mga hindi na-save na draft',
  'projectFiles.unsavedDraft': 'Hindi na-save na draft',
  'projectFiles.draftRestored': 'Naibalik ang draft',
  'projectFiles.saving': 'Sine-save…',
  'projectFiles.editSaved': 'Na-save sa disk',
  'projectFiles.changedAfterSave':
    'Nagbago ulit ang file na ito pagkatapos i-save. I-refresh ang preview para makita ito.',
  'projectFiles.saveError': 'Hindi makumpirma ang pag-save. Narito pa rin ang iyong text.',
  'projectFiles.editTooLarge': 'Hindi maaaring i-save ang mga file na lampas sa 1 MiB.',
  'projectFiles.editUnavailable':
    'Hindi na maaaring i-save dito ang file na ito. Maaari mo pa ring kopyahin ang iyong draft.',
  'projectFiles.draftUnavailable':
    'Hindi naitabi ng browser na ito ang iyong draft. I-save o kopyahin ang iyong text bago umalis.',
  'projectFiles.editConflict': 'Nagbago ang file sa disk. Narito pa rin ang iyong draft.',
  'projectFiles.viewDisk': 'Tingnan ang bersyon sa disk',
  'projectFiles.overwriteDisk': 'I-overwrite ang bersyon sa disk',
  'projectFiles.discardDraft': 'I-discard ang draft',
  'projectFiles.confirmDiscard': 'I-discard ang mga hindi na-save na pag-edit mo sa file na ito?',
  'projectFiles.manage': 'Pamahalaan',
  'projectFiles.showAs': 'Ipakita ang file bilang',
  'projectFiles.tabEdit': 'I-edit',
  'projectFiles.tabCode': 'Code',
  'projectFiles.tabPreview': 'Preview',
  'projectFiles.tabChanges': 'Mga Pagbabago',
  'projectFiles.indentMode': 'Mag-indent gamit ang',
  'projectFiles.indentSpaces': 'Mga space: {size}',
  'projectFiles.indentTabs': 'Mga tab: {size}',
  'projectFiles.wrapMode': 'Pag-wrap ng linya',
  'projectFiles.noWrap': 'Walang wrap',
  'projectFiles.softWrap': 'Soft wrap',
  'projectFiles.diffError': 'Hindi maipakita ang mga pagbabago.',
  'projectFiles.editorLoadError':
    'Hindi ma-load ang editor. Suriin ang koneksyon at pindutin muli ang I-edit, o i-reload ang page kung na-update ang pi-web.',
  'projectFiles.keyHint':
    'Nagse-save ang {save}. Nag-i-indent ang {tab}; para lumipat gamit ang {tab}, pindutin muna ang {esc}, o ang {focus} para magpalit.',
  'projectFiles.escapeArmed':
    'Pindutin ang {tab} para umalis sa text, o ang {esc} ulit para isara.',
  'projectFiles.newFile': 'Bagong file',
  'projectFiles.newFolder': 'Bagong folder',
  'projectFiles.renameEntry': 'Palitan ang pangalan',
  'projectFiles.deleteEntry': 'I-delete',
  'projectFiles.deleteFile': 'I-delete ang file',
  'projectFiles.deleteFolder': 'I-delete ang folder',
  'projectFiles.deleteFileConfirm': 'Permanenteng i-delete ang file na ito?',
  'projectFiles.deleteFolderConfirm': 'Permanenteng i-delete ang folder na ito?',
  'projectFiles.deleteEmptyOnly': 'Mga folder na walang laman lang ang maaaring i-delete.',
  'projectFiles.nameExists': 'May file o folder na may ganyang pangalan na.',
  'projectFiles.folderNotEmpty': 'May laman ang folder na ito. Walang na-delete.',
  'projectFiles.entryChanged':
    'Nagbago ang item na ito sa disk. Isara at buksan muli ang Pamahalaan para subukan ulit.',
  'projectFiles.protectedFolder':
    'May mga protektadong item ang folder na ito o hindi ito ganap na nasuri.',
  'projectFiles.nameRefused': 'Hindi pinapayagan ang pangalan o path na ito sa Mga File.',
  'projectFiles.actionUnsupported':
    'Hindi ligtas na sinusuportahan ng filesystem na ito ang pagkilos.',
  'projectFiles.actionsOff': 'Naka-off ang pag-edit sa Mga File sa machine na ito.',
  'projectFiles.actionUnconfirmed':
    'Walang malinaw na sagot na natanggap, kaya hindi alam kung nagawa iyon.',
  'projectFiles.actionUnconfirmedList': 'Ipinapakita ng listahan kung ano ang naroon ngayon.',
  'projectFiles.finishEntryDraft':
    'I-save o i-discard ang iyong mga draft dito bago palitan ang pangalan ng item na ito o i-delete ito.',
  'projectFiles.action-create-file': 'Nagawa ang {path}',
  'projectFiles.action-create-folder': 'Nagawa ang {path}',
  'projectFiles.action-rename': 'Pinalitan ang pangalan at ginawang {path}',
  'projectFiles.action-delete': 'Na-delete ang {path}',
  'sidebar.howArtifactsWork': 'Paano gumagana ang mga artifact',
  'sidebar.expandPanel': 'Palawakin ang panel',
  'sidebar.hidePanel': 'Itago ang panel',
  'sidebar.scratchpadPlaceholder': 'Magsulat ng mga tala sa proyekto, scratchpad, gawain...',
  'sidebar.resizeScratchpad': 'I-resize ang sidebar ng scratchpad',
  'scratchpad.edit': 'I-edit',
  'scratchpad.preview': 'I-preview',
  'scratchpad.replaced':
    'Na-overwrite ng mas lumang pahina ng pi-web o ng pi-web-ctl ang teksto sa mga talang ito. Naitabi ang teksto.',
  'scratchpad.replacedFailed': 'Hindi ito ma-load. Subukan muli.',
  'scratchpad.showReplaced': 'Ipakita ang teksto',
  'scratchpad.conflict':
    'Sabay na binago ang mga talang ito dito at sa ibang lugar. Nariyan ang parehong teksto, sa pagitan ng mga marka. Panatilihin ang gusto mo at alisin ang mga marka.',

  // ── Activity view ──
  // What an AI agent did or is doing, as short labels without a subject: "Read
  // auth.js" is the past tense, not an instruction. {object} is a command, a file
  // name or a tool name and may stand anywhere. The phrases from
  // 'activity.commandsOne' to 'activity.toolUsesMany' are joined into one line
  // ("ran 4 commands, read 2 files"), so they start in lowercase.
  'activity.stepsTitle': 'Mga Hakbang',
  'activity.stepsEmpty':
    'Mag-click ng linya ng gawain ng agent sa chat para makita ang mga hakbang nito.',
  'activity.working': 'Gumagana…',
  'activity.thought': 'Pag-iisip',
  'activity.running': 'Pinapatakbo ang {object}',
  'activity.ran': 'Pinatakbo ang {object}',
  'activity.runningNothing': 'Nagpapatakbo ng command',
  'activity.ranNothing': 'Nagpatakbo ng command',
  'activity.searching': 'Hinahanap ang {object}',
  'activity.searched': 'Hinanap ang {object}',
  'activity.searchingNothing': 'Naghahanap',
  'activity.searchedNothing': 'Naghanap',
  'activity.reading': 'Binabasa ang {object}',
  'activity.read': 'Binasa ang {object}',
  'activity.readingNothing': 'Nagbabasa ng file',
  'activity.readNothing': 'Nagbasa ng file',
  'activity.editing': 'Ine-edit ang {object}',
  'activity.edited': 'In-edit ang {object}',
  'activity.editingNothing': 'Nag-e-edit ng file',
  'activity.editedNothing': 'Nag-edit ng file',
  'activity.writing': 'Isinusulat ang {object}',
  'activity.wrote': 'Isinulat ang {object}',
  'activity.writingNothing': 'Nagsusulat ng file',
  'activity.wroteNothing': 'Nagsulat ng file',
  'activity.listing': 'Inililista ang {object}',
  'activity.listed': 'Inilista ang {object}',
  'activity.listingNothing': 'Naglilista ng folder',
  'activity.listedNothing': 'Naglista ng folder',
  'activity.using': 'Ginagamit ang {object}',
  'activity.used': 'Ginamit ang {object}',
  'activity.commandsOne': 'nagpatakbo ng {count} command',
  'activity.commandsMany': 'nagpatakbo ng {count} na command',
  'activity.searchesOne': 'naghanap nang {count} beses',
  'activity.searchesMany': 'naghanap nang {count} beses',
  'activity.filesReadOne': 'nagbasa ng {count} file',
  'activity.filesReadMany': 'nagbasa ng {count} na file',
  'activity.filesEditedOne': 'nag-edit ng {count} file',
  'activity.filesEditedMany': 'nag-edit ng {count} na file',
  'activity.filesWrittenOne': 'nagsulat ng {count} file',
  'activity.filesWrittenMany': 'nagsulat ng {count} na file',
  'activity.foldersListedOne': 'naglista ng {count} folder',
  'activity.foldersListedMany': 'naglista ng {count} na folder',
  'activity.toolUsesOne': 'gumamit ng {tool}',
  'activity.toolUsesMany': 'gumamit ng {tool} nang {count} beses',
  'activity.join': '{first}, {next}',
  'activity.stepsOne': '{count} hakbang',
  'activity.stepsMany': '{count} na hakbang',
  'activity.failuresOne': '{count} ang nabigo',
  'activity.failuresMany': '{count} ang nabigo',
  'activity.imagesOne': '{count} larawan',
  'activity.imagesMany': '{count} na larawan',
  'activity.failed': 'nabigo',
  'activity.cancelled': 'kinansela',
  'activity.interrupted': 'naantala',
  'activity.noResult': 'walang resulta',
  'activity.timedOut': 'nag-time out',
  'activity.exitCode': 'lumabas nang {code}',
  'activity.milliseconds': '{count}ms',
  'activity.seconds': '{count}s',
  'activity.minutes': '{minutes}m {seconds}s',
  'activity.hours': '{hours}h {minutes}m',
  'activity.command': 'Utos',
  'activity.input': 'Ipinasok',
  'activity.output': 'Kinalabasan',
  'activity.content': 'Nilalaman',
  'activity.changes': 'Mga Pagbabago',
  'activity.copyBlock': 'Kopyahin ang {name}',
  'activity.showAll': 'Ipakita lahat',
  'activity.showAllLines': 'Ipakita ang lahat ng {count} linya',
  'activity.showLess': 'Magpakita ng mas kaunti',
  'activity.copyLink': 'Kopyahin ang link sa hakbang na ito',
  'activity.fork': 'I-fork ang session mula sa hakbang na ito',

  // ── Chat composer ──
  'composer.placeholder': 'Ipagpatuloy ang pi session na ito…',
  'composer.send': 'Ipadala',
  'composer.queueHint':
    'Ipila para pagkatapos ng kasalukuyang tugon (Ctrl+Enter para patnubayan ngayon)',
  'composer.removeQueued': 'Alisin ang nakapilang mensahe',
  'composer.queueActive': 'Pila',
  'composer.queuePaused': 'Nakahinto ang pila',
  'composer.queueQueuedCount': 'nakapila',
  'composer.queueSteeringCount': 'pinapatnubayan',
  'composer.pause': 'Ihinto',
  'composer.resume': 'Ipagpatuloy',
  'composer.queuePauseHint': 'Hawakan ang mga nakapilang mensahe hanggang ipagpatuloy mo',
  'composer.queueResumeHint':
    'Awtomatikong ipadala ang mga nakapilang mensahe kapag natapos ang kasalukuyang tugon',
  'composer.queueAria': 'Mga nakapilang mensahe',
  'composer.steerTag': 'patnubay',
  'composer.extensionStatus': 'Katayuan',
  'composer.extensionStatusAria': 'Katayuan ng extension',
  'composer.extensionStatusTitle': 'Katayuan ng extension',
  'composer.extensionStatusHint':
    'Mga linyang inilalathala ng mga extension gamit ang setStatus. Itatago ng pag-clear ang isang linya hanggang magbago ang teksto nito; hindi nito itinitigil ang gawain.',
  'composer.extensionStatusClear': 'I-clear',
  'composer.extensionStatusClearAll': 'I-clear lahat',
  'composer.extensionStatusJustNow': 'ngayon',
  'composer.extensionStatusMinutes': '{count}m',
  'composer.extensionStatusHours': '{count}h',
  'composer.extensionStatusDays': '{count}d',
  'composer.queueNavigate': 'mag-navigate',
  'composer.queueEdit': 'i-edit',
  'composer.queueDelete': 'burahin',
  'composer.queueSendNow': 'ipadala ngayon',
  'composer.queueExit': 'lumabas',
  'composer.queueImageCount': 'Mga nakakabit na larawan: {count}',
  'composer.queuePauseFailed': 'Hindi maihinto ang pila: {error}',
  'composer.queueResumeFailed': 'Hindi maipagpatuloy ang pila: {error}',
  'composer.queueAddFailed': 'Hindi maipila ang mensahe: {error}',
  'composer.queueSavedLocally': 'awtomatiko',
  'composer.queueSavedLocallyHint':
    'Ang mga nakapilang mensahe ay naka-save sa server at awtomatikong ipapadala kapag idle ang worker — kahit isara mo ang browser',
  'composer.cancel': 'Kanselahin',
  'composer.idle': 'idle',
  'composer.unavailable': 'hindi available',
  'composer.attachPhotos': 'Maglakip ng larawan',
  'composer.attachmentText': 'Napiling teksto',
  'composer.viewAttachment': 'Tingnan ang napiling teksto',
  'composer.removeAttachment': 'Alisin ang attachment',
  'composer.expand': 'Palawakin ang composer',
  'composer.searchModels': 'Maghanap ng model…',
  'composer.refreshModels': 'I-reload ang listahan ng mga modelo mula sa pi',
  'composer.noModels': 'Walang modelong handa sa pi',
  'composer.noModelsHint':
    'Mag-log in sa isang provider gamit ang /login sa pi. Kung may extension na nagdaragdag ng mga model mo, tingnan kung nahahanap ng pi-web ang program na kailangan nito (PATH sa ~/.config/pi-web/env) at kung naka-log in ka rito. Pagkatapos ay i-reload ang listahang ito.',
  'composer.switchModel': 'Palitan ang model',
  'composer.switchEffort': 'Palitan ang antas ng effort',
  'composer.modelPlaceholder': 'Model',
  'composer.copyPath': 'I-click para kopyahin ang path',
  'composer.focusShortcut': '{key} para mag-focus',
  'composer.cancelRunning': 'Kanselahin ang tumatakbong tugon',
  'composer.cancelExternalRun':
    'Ang session na ito ay tumatakbo sa labas ng pi-web (halimbawa sa isang terminal). Ihinto ito doon.',
  'composer.queuedBehindExternalRun':
    'Nakapila: tumatakbo ang session na ito sa isang terminal. Ipapadala ang mensahe mo kapag natapos ang takbong iyon.',
  'composer.contextDetails': 'I-click para sa mga detalye',
  'composer.contextUsageAria': 'Paggamit ng konteksto, ipakita ang mga detalye',
  'composer.contextUnknownAfterCompaction':
    'Hindi alam ang laki ng konteksto kaagad pagkatapos itong i-compact. Muli itong susukatin sa susunod na tugon.',
  'composer.contextEstimatedAfterCompaction':
    'Humigit-kumulang {used} sa {limit} token pagkatapos i-compact (tantiya ng pi). Muling susukatin sa susunod na tugon.',
  'composer.compact': 'I-compact ang konteksto',
  'composer.compacting': 'Ini-compact…',
  'composer.compactingStatus': 'ini-compact',
  'composer.scheduleStartError': 'Hindi nagsimula ang naka-iskedyul na takbong ito: {error}',
  'composer.sendError': 'Hindi tinanggap ng pi ang huling mensahe: {error}',
  'composer.jobLeft':
    'Isinara ang pi pagkatapos ng 2 oras na walang gawain, habang tumatakbo pa ang isang background job. Maaaring magpatuloy ang job, pero hindi na nito magigising ang pi. Magpadala ng mensahe para simulan muli ang pi.',
  'composer.compactStarted': 'Ini-compact ang konteksto…',
  'composer.compactDone': 'Na-compact na ang konteksto',
  'composer.compactDoneWithSizes': 'Na-compact na ang konteksto: {before} → ~{after} token',
  'composer.compactNothing': 'Wala pang dapat i-compact: masyadong maliit ang session na ito',
  'composer.compactAlready': 'Na-compact na: walang bago mula noong huling pag-compact',
  'composer.compactTimedOut': 'Masyadong nagtagal ang pag-compact kaya itinigil ito',
  'composer.compactCancelled': 'Kinansela ang pag-compact',
  'composer.compactFailed': 'Hindi na-compact: {error}',
  'composer.compactNoDetail': 'walang detalye',
  'composer.compactBlockedRunning': 'Hintaying matapos ang kasalukuyang tugon, saka i-compact.',
  'composer.compactBlockedExternal':
    'Tumatakbo ang session na ito sa terminal. I-compact ito roon, o hintaying matapos ang pagtakbo.',
  'composer.autoCompactDone': 'Awtomatikong pinaikli ng pi ang konteksto',
  'composer.autoCompactDoneWithSizes':
    'Awtomatikong pinaikli ng pi ang konteksto: {before} → ~{after} token',
  'composer.autoCompactFailed': 'Nabigo ang awtomatikong pagpapaikli: {error}',
  'composer.compactCommandDescription':
    'I-compact ang konteksto. Magdagdag ng mga tagubilin kung ano ang dapat panatilihin ng buod.',
  'composer.compactNoImages':
    'Hindi makapagdala ng mga larawan ang /compact. Alisin ang mga ito, o ipadala muna.',
  'composer.compactNoAttachments':
    '/compact ay hindi makapagsama ng napiling teksto. Alisin ang attachment o ipadala muna ito.',
  'composer.compactAlreadyRunning':
    'May isinasagawa nang pag-compact. Subukan muli kapag tapos na ito.',
  'composer.compactShortcutUnavailable':
    'Wala pang paggamit ng context na maipapakita. I-type ang /compact para mag-compact pa rin.',
  'composer.cancelCompaction': 'Kanselahin ang pag-compact',
  'composer.reloadCommandDescription':
    'Simulan muli ang pi para sa session na ito, gamit ang kasalukuyang mga MCP server, extension at skill nito.',
  'composer.reloadNoAttachments':
    'Hindi maaaring magdala ng mga attachment ang /reload. Alisin ang mga ito, o ipadala muna.',
  'composer.reloaded':
    'Na-reload: ginagamit na ngayon ng session na ito ang kasalukuyang mga setting ng pi.',
  'composer.reloadBlocked': 'Hintaying matapos ang kasalukuyang tugon, pagkatapos ay mag-reload.',
  'command.mode': 'Tatakbo bilang command.',
  'command.modeShared': 'Makikita ng pi ang output kasama ng susunod mong mensahe.',
  'command.modeNotShared': 'Hindi ito makikita ng pi.',
  'command.sendAsMessage': 'Ipadala bilang mensahe',
  'command.messageMode': 'Ipapadala bilang mensahe. Hindi ito tatakbo.',
  'command.changeToCommand': 'Gawing command',
  'command.mayHaveRun': 'Walang bumalik na sagot. Maaaring tumakbo na ito: tingnan muna.',
  'command.run': 'Patakbuhin ang command',
  'command.status': 'may tumatakbong command',
  'command.running': 'Tumatakbo…',
  'command.stop': 'Ihinto ang command',
  'command.stopShort': 'Ihinto',
  'command.stopping': 'Inihihinto…',
  'command.stopped': 'Inihinto',
  'command.stoppedBeforeStart': 'Inihinto bago pa ito nagsimula',
  'command.stopFailed': 'Hindi maihinto ang command: {error}',
  'command.exitCode': 'Code ng paglabas {code}',
  'command.failed': 'Hindi mapatakbo ang command: {error}',
  'command.noOutput': 'Walang output',
  'command.notShared': 'Hindi ito nakikita ng pi',
  'command.showEarlier': 'Ipakita ang mga naunang linya ({count})',
  'command.showAll': 'Ipakita ang lahat ng output',
  'command.showLess': 'Magpakita ng mas kaunti',
  'command.truncated': 'Ang dulo lang ng output ang itinago.',
  'command.truncatedWithPath': 'Ang dulo lang ng output ang itinago. Ang kabuuan: {path}',
  'command.truncatedWithError':
    'Ang dulo lang ng output ang itinago. Hindi ma-save ang iba pa: {error}',
  'command.noAttachments':
    'Hindi maaaring may kasamang attachment ang command. Alisin ang mga ito, o ipadala ito bilang mensahe.',
  'command.alreadyRunning': 'May tumatakbo nang command. Ihinto muna ito.',
  'command.blockedCompacting': 'Kino-compact ang context. Patakbuhin ang command pagkatapos nito.',
  'command.blockedExternal':
    'Tumatakbo ang session na ito sa isang terminal. Doon patakbuhin ang command, o kapag natapos na ang pagtakbong iyon.',
  'command.needsUpdate':
    'Kailangan ng machine na ito ng mas bagong pi-web para magpatakbo ng mga command. I-update muna ito.',
  'command.blocksThis': 'May tumatakbong command. Ihinto ito o hintaying matapos.',
  'composer.compactCannotCancel':
    'Hindi kayang kanselahin ng bersyong ito ng pi ang pag-compact (kailangan nito ng pi 0.85.0 o mas bago). Matatapos ito nang kusa.',
  'composer.queuedBehindCompaction':
    'Nakapila: ipapadala ang mensahe mo kapag natapos ang pag-compact.',
  'composer.pathCopied': 'Nakopya ang path',
  'composer.stopNoAnswer':
    'Wala pang tugon sa Stop. Maaari pa rin itong dumating. Maaaring makatulong ang pagsasara ng ibang tab ng pi-web.',
  'composer.machineOffline': 'Hindi naipadala: offline ang {name}. Narito pa rin ang teksto mo.',
  'composer.draftWasBeingSent':
    'Naputol ang koneksyon habang ipinapadala ang mensaheng ito. Tiyaking hindi ito nakarating bago mo ito ipadala muli.',
  'composer.draftImagesLost': 'Mga larawang hindi napanatili: {count}. Ilakip muli ang mga ito.',

  // ── Settings ──
  'settings.notSaved': 'Hindi ito na-save. Ang browser na ito lang ang gumagamit nito sa ngayon.',
  'settings.tooManyChanges':
    'Hindi ito na-save: masyadong maraming pagbabago ngayong araw. Ang browser na ito lang ang gumagamit nito sa ngayon. Subukan ulit bukas.',
  'settings.title': 'Mga Setting',
  'settings.appearance': 'Hitsura',
  'settings.theme': 'Tema',
  'settings.themeHint': 'Nalalapat sa bawat browser na nakaturo sa instance na ito.',
  'settings.greetings': 'Mga pana-panahong pagbati',
  'settings.greetingsHint':
    'Isang maikling pagbati sa mga espesyal na araw, gaya ng Bagong Taon. Ipinapakita nang isang beses, pagkatapos ay tumatabi na.',
  'settings.themeDark': 'Madilim',
  'settings.themeLight': 'Maliwanag',
  'settings.themeCustom': 'Custom',
  'settings.userThemes': 'Iyong mga tema',
  'settings.userThemesHint':
    'Magdagdag ng sarili mong mga color theme. Bawat isa ay isang CSS file sa folder sa ibaba; ang file na ikaw mismo ang naglagay doon ay lalabas sa susunod na mag-load ang isang page.',
  'settings.userThemesEmpty': 'Wala ka pang sariling tema.',
  'settings.userThemeAdd': 'Magdagdag ng tema',
  'settings.userThemeEditTitle': 'I-edit ang “{name}”',
  'settings.userThemeEdit': 'I-edit',
  'settings.userThemeEditNamed': 'I-edit ang {name}',
  'settings.userThemeRemove': 'Alisin',
  'settings.userThemeRemoveNamed': 'Alisin ang {name}',
  'settings.userThemeUse': 'Gamitin',
  'settings.userThemeUseNamed': 'Gamitin ang {name}',
  'settings.userThemeActive': 'Aktibo',
  'settings.userThemeName': 'Pangalan',
  'settings.userThemeNameHint': 'Maliliit na titik, mga numero, at gitling, hanggang 32 character.',
  'settings.userThemeCss': 'CSS',
  'settings.userThemeCssHint':
    'I-style ang selector na [data-theme="{name}"]. Ang anumang setting na hindi mo isasama ay mananatili sa madilim na default na value.',
  'settings.userThemeConfirmRemove': 'Alisin ang temang “{name}”?',
  'settings.userThemeConfirmRemoveMessage':
    'Buburahin ang CSS file nito. Hindi na ito maaaring bawiin.',
  'settings.interfaceFont': 'Font ng interface',
  'settings.interfaceFontHint': 'Font para sa app UI — mga menu, listahan, header.',
  'settings.contentFont': 'Font ng nilalaman',
  'settings.contentFontHint': 'Font para sa teksto ng mensahe. Gumagamit ang code ng code font.',
  'settings.codeFont': 'Font ng code',
  'settings.codeFontHint': 'Font para sa code, mga command, at output ng tool.',
  'settings.interfaceFontSize': 'Laki ng font ng interface',
  'settings.interfaceFontSizeHint': 'Laki ng teksto ng app UI (px).',
  'settings.contentFontSize': 'Laki ng font ng nilalaman',
  'settings.contentFontSizeHint': 'Laki ng naka-render na teksto ng mensahe (px).',
  'settings.fontBuiltIn': 'Built-in',
  'settings.fontInstalled': 'Installed',
  'settings.fontDetectUnsupported':
    'This browser cannot list installed fonts. Use Custom… to type a font name.',
  'settings.fontDetectDenied':
    'Could not read installed fonts (permission denied). Use Custom… to type a font name.',
  'settings.fontActions': 'Mga Aksyon',
  'settings.fontTheme': 'Mula sa tema',
  'settings.fontMono': 'Monospace',
  'settings.fontSystem': 'System',
  'settings.fontSans': 'Sans-serif',
  'settings.fontSerif': 'Serif',
  'settings.fontDetect': 'Tukuyin ang mga naka-install na font…',
  'settings.fontCustomOption': 'Custom…',
  'settings.fontFamilyPlaceholder': 'Pangalan ng font family',

  'settings.language': 'Wika',
  'settings.languageHint':
    'Wika para sa interface ng app. Ang pagbabago nito ay magre-reload ng pahina.',
  'settings.customLanguages': 'Mga custom na wika',
  'settings.customLanguagesHint':
    'Magdagdag o mag-override ng mga wika bilang JSON — isang array ng { "code", "label", "strings": { … } }. Ang nawawalang mga key ay babalik sa Ingles. Gamitin ang "Kopyahin ang mga English key" para sa panimulang template, tapos "I-save at ilapat".',
  'settings.copyEnglishKeys': 'Kopyahin ang mga English key',
  'settings.saveApply': 'I-save at ilapat',

  'settings.sessionsList': 'Listahan ng Session',
  'settings.spinnerStyle': 'Estilo ng spinner',
  'settings.spinnerStyleHint': 'Animasyon na ipinapakita katabi ng mga tumatakbong session.',
  'settings.showBtw': 'Ipakita ang mga btw chat sa listahan',
  'settings.showBtwHint':
    'Isama ang mga pang-isang-gamit na btw scratch-chat sa listahan ng session. Nakatago bilang default.',

  'settings.diffReview': 'Review ng diff',
  'settings.explanationModel': 'Model para sa paliwanag',
  'settings.explanationModelHint':
    'Ipinapadala lang ng Ipaliwanag ang mga ipinapakitang pagbabago o minarkahang linya kapag hiniling mo. Hindi nito kailanman ipinapadala ang iyong chat.',
  'settings.explanationChatModel': 'Model ng chat',
  'settings.sessionTitles': 'Mga Pamagat ng Session',
  'settings.autoTitle': 'Awtomatikong gumawa ng pamagat',
  'settings.autoTitleHint':
    'Hayaan ang pi-web na awtomatikong pangalanan ang mga session mula sa unang mensahe.',
  'settings.whenToTitle': 'Kailan magbibigay ng pamagat',
  'settings.whenToTitleHint':
    'Bigyan ng pamagat ang session nang isang beses, o i-refresh habang lumilipat ang pokus.',
  'settings.titleOnce': 'Isang beses bawat session',
  'settings.titleEachTurn': 'Bawat bagong mensahe',
  'settings.titleModel': 'Model ng pamagat',
  'settings.titleModelHint':
    'Ang built-in ay libre, instant na heuristic ng salita (walang AI). Pumili ng model para sa mas matalinong pamagat — mainam ang maliit at mabilis.',
  'settings.titleBuiltin': 'Built-in na heuristic (walang AI)',

  'settings.sessionDisplay': 'Display ng session',
  'settings.activityView': 'View ng aktibidad',
  'settings.activityViewHint':
    'Ipinapakita ang bawat sunod-sunod na pag-iisip at tool call bilang isang linya sa chat. I-click ang linya para makita ang mga hakbang.',
  'settings.activityViewNote': 'Habang naka-on ito, walang epekto ang susunod na tatlong setting.',
  'settings.thinkingExpanded': 'Ipakita ang thinking bilang default',
  'settings.thinkingExpandedHint':
    'Kapag naka-on, naka-expand ang reasoning ng model habang naglo-load ang mga session. Pwede mo pa rin i-toggle ito per session mula sa header.',
  'settings.toolsVisible': 'Ipakita ang tool calls bilang default',
  'settings.toolsVisibleHint':
    'Kapag naka-off, naka-hide ang mga tool invocation at compaction habang naglo-load — kapaki-pakinabang sa maliit na screen.',
  'settings.toolOutputsExpanded': 'I-expand ang tool outputs bilang default',
  'settings.toolOutputsExpandedHint':
    'Kapag naka-on, naglo-load ang mga tool output block na naka-expand sa halip na naka-collapse.',
  'settings.terminalLive': 'Ipakita nang live ang mga pagtakbo ng pi-web sa terminal',
  'settings.terminalLiveHint':
    'Kapag nakabukas din ang isang session sa terminal pi sa makinang ito, ipakita ang streaming na tugon ng pi-web sa itaas ng input box nito. Magkakabisa sa susunod na buksan ng terminal ang session.',

  'settings.filesEdit': 'Payagan ang pag-edit sa Mga File',
  'settings.filesEditHint':
    'Hayaan ang tab na Mga File na mag-save ng mga text file sa loob ng mga folder ng session sa machine na ito.',
  'settings.groupShared': 'Lahat ng machine',
  'settings.groupPerMachine': 'Bawat machine',
  'settings.machineOptions': 'Iba pang opsyon sa machine',
  'settings.machineUnavailable': 'Hindi mababago ang mga setting na ito ngayon: {status}.',
  'settings.machineLoadFailed': 'Hindi ma-load ang mga setting mula sa {name}: {error}',
  'settings.machineSaveFailed': 'Hindi ma-save sa {name}: {error}',
  'settings.defaultModel': 'Default na model',
  'settings.defaultModelHint': 'Dito nagsisimula ang mga bagong session sa machine na ito.',
  'settings.defaultThinking': 'Default na antas ng pag-iisip',
  'settings.defaultThinkingHint': 'Ginagamit kapag sinusuportahan ito ng model.',
  'settings.piDefault': 'sariling default ng pi',
  'settings.systemUsage': 'Ipakita ang paggamit ng CPU at memory',
  'settings.systemUsageHint':
    'Nasa ibaba ng kahon ng mensahe para sa machine kung saan tumatakbo ang session, at nasa search palette at menu ng machine para sa bawat machine. Nag-a-update bawat 2 segundo.',
  'settings.systemUsageWebsiteHint':
    'Sa search palette at sa machine menu, para sa bawat machine, habang bukas ang isa sa mga ito.',
  'settings.touchFocus': 'I-focus ang kahon ng mensahe sa mga telepono at tablet',
  'settings.touchFocusHint':
    'Inilalagay roon ang cursor kapag nagbukas ka ng session. Maaaring matakpan ng keyboard ang chat pagkatapos.',

  'usage.cpu': 'CPU',
  'usage.memory': 'MEM',
  'usage.title': 'Ginagamit na CPU at memory sa {name}',

  'settings.artifacts': 'Mga Artifact',
  'settings.showArtifacts': 'Ipakita ang panel ng Artifact',
  'settings.showArtifactsHint':
    'Ipakita ang mga file na isinulat ng agent at malalaking code block sa isang tab sa kanang sidebar. Kapag naka-off, nakatago ang tab.',
  'settings.includeFilter': 'Include filter',
  'settings.includeFilterHint':
    'Mga glob na pinaghihiwalay ng kuwit (hal. *.md, *.html, artifacts/**). Tanging tumutugmang mga file ang ipinapakita. Iwang blanko para ipakita ang lahat; ang anumang filter ay nagtatago rin ng mga maluwag na code snippet ng chat.',

  'settings.terminal': 'Terminal sa browser',
  'settings.terminalHint':
    'Isang tunay na shell sa folder ng isang session, sa computer kung saan tumatakbo ang pi-web na ito. Nagsisimula lang ito kapag binuksan mo. Kapag in-off mo ito, magsasara ang lahat ng bukas na terminal.',
  'settings.terminalAccessHint':
    'Magagamit ito ng lahat ng makakagamit ng pi-web na ito. Hindi nalalapat dito ang mga limitasyong itinakda mo sa loob ng pi.',

  'settings.notifications': 'Mga Notification',
  'settings.notifyReady': 'Mag-notify kapag handa na ang tugon',
  'settings.notifyReadyHint':
    'Nagpapatugtog ng tunog at nagpapakita ng notification kapag tapos na ang chat.',
  'settings.notifyUnsupported': 'Hindi makapagpakita ng mga notification ang browser na ito.',
  'settings.notifyBlocked':
    'Hinaharangan ng browser na ito ang mga notification mula sa address na ito.',
  'settings.notifyOffTitle': 'I-off ang mga notification sa lahat ng device?',
  'settings.notifyOffMessage':
    'Iisa ang setting na ito para sa lahat ng iyong device. Para i-on itong muli, gumamit ng browser na nagpapahintulot ng mga notification.',
  'settings.notifyOffConfirm': 'I-off',
  'settings.notifyAllMachines':
    'Saklaw ang lahat ng iyong machine. Nakasaad ang pangalan ng machine sa mga notification mula sa iba.',
  // Adding pi-web to the home screen or dock of the device. In quotes: names of menu
  // entries of iOS and of Safari on a Mac; use the ones Apple uses in the language.
  'settings.installApp': 'I-install bilang app',
  'settings.installAppHint': 'May sarili nitong icon at window, nang wala ang mga bar ng browser.',
  'settings.installAppButton': 'I-install',
  'settings.installAppShareMenu':
    'I-tap ang Share, pagkatapos ay ang “Add to Home Screen”. Sa iPhone o iPad, sa app lang gumagana ang mga notification: doon mo i-on ang mga ito.',
  'settings.installAppFileMenu':
    'Sa Safari, buksan ang File menu at piliin ang “Add to Dock” (macOS 14 o mas bago).',
  'settings.doneSound': 'Tunog ng pagkatapos',
  'settings.doneSoundHint': 'Tunog na pinapatugtog kapag handa na ang tugon.',

  'settings.catGatekeeper': 'Cat Gatekeeper',
  'settings.catEnable': 'I-enable ang Cat Gatekeeper',
  'settings.catEnableHint': 'May lumalabas na pusa kapag oras na para magpahinga.',
  'settings.catFocus': 'Oras ng pokus (minuto)',
  'settings.catFocusHint': 'Walang-patid na trabaho bago lumabas ang pusa.',
  'settings.catBreak': 'Oras ng pahinga (minuto)',
  'settings.catBreakHint': 'Gaano katagal kang ilalayo ng pusa.',
  'settings.catBedtime': 'Oras ng tulog',
  'settings.catBedtimeHint': 'Kapag nagpaalam ang pusa para matulog.',
  'settings.catWakeup': 'Oras ng gising',
  'settings.catWakeupHint': 'Kapag pinapabalik ka na ng pusa.',
  'settings.catSleep': 'Paalala sa pagtulog (minuto)',
  'settings.catSleepHint': 'Gaano katagal nananatili ang inaantok na pusa bago mag-lock.',

  'telegram.title': 'Telegram',
  'telegram.intro':
    'Sumulat kay pi mula sa Telegram app. Mapupunta ang mga mensahe mo sa sarili nilang session dito, at babalik sa chat ang mga sagot.',
  'telegram.warning':
    'Sinumang makakagamit ng Telegram account mo ay makakapagpatakbo ng mga command sa computer na ito. I-on muna ang two-step verification sa Telegram. Iniimbak ng Telegram ang mga mensahe at nababasa nito ang mga iyon.',
  'telegram.stepBot':
    'Sa Telegram, buksan ang @BotFather at ipadala ang /newbot. Huwag gamitin ang bot na ito sa iba pang bagay.',
  'telegram.stepToken': 'Kopyahin dito ang token na ibibigay sa iyo ng BotFather.',
  'telegram.stepPair':
    'Pagkatapos, ikonekta ang sarili mong account. Walang ibang sasagutin ang bot.',
  'telegram.token': 'Token ng bot',
  'telegram.tokenHint':
    'Mananatili ito sa isang file na ang user mo lang sa computer na ito ang makakabasa, at hindi na ito muling ipapakita.',
  'telegram.folder': 'Folder',
  'telegram.folderHint':
    'Kung saan magsisimulang magtrabaho si pi. Gagawin ito kung wala pa. Hindi nito pinipigilan si pi na pumasok sa ibang mga folder.',
  'telegram.connect': 'Ikonekta ang bot',
  'telegram.connecting': 'Kumokonekta…',
  'telegram.stateOff': 'Naka-off',
  'telegram.stateOnline': 'Nakakonekta',
  'telegram.stateOffline': 'Hindi maabot ang Telegram. Sinusubukan muli…',
  'telegram.stateConflict':
    'May ibang program na gumagamit sa bot na ito, gaya ng Telegram extension ng pi. Gumamit ng ibang bot dito, o ihinto ito roon.',
  'telegram.stateToken':
    'Hindi na tinatanggap ng Telegram ang token. Ilagay ang bagong token mula sa @BotFather.',
  'telegram.stateFile':
    'Hindi magamit ang file na telegram.json. Sira ito, o nababasa ito ng ibang mga user ng computer na ito. I-set up muli ang bot.',
  'telegram.stateNotHere':
    'Hindi mapatakbo ang bot sa pi-web na ito ngayon. I-restart ang pi-web. Hindi ito kailanman tumatakbo sa development server.',
  'telegram.switch': 'Gamitin ang Telegram bot na {name}',
  'telegram.pairName': 'Ikonekta ang Telegram account mo',
  'telegram.pairHint': "Walang sasagutin ang bot hangga't hindi mo ito ginagawa.",
  'telegram.pairStart': 'Ipakita ang link',
  'telegram.pairOpen': 'Buksan ang Telegram',
  'telegram.pairSteps':
    'Buksan ang link na ito at pindutin ang Start sa Telegram, o ipadala ang code na ito sa bot. Isang beses lang itong gagana, sa loob ng 10 minuto. Huwag itong ibahagi.',
  'telegram.pairWaiting': 'Hinihintay ang mensahe mo…',
  'telegram.pairExpired': 'Nag-expire na ang code.',
  'telegram.owner': 'Si {name} lang ang makakagamit ng bot',
  'telegram.ownerHint': 'Walang matatanggap na sagot ang lahat ng iba pa.',
  'telegram.unpair': 'Idiskonekta ang account',
  'telegram.unpairTitle': 'Idiskonekta si {name}?',
  'telegram.unpairMessage':
    'Hihinto ang bot sa pagsagot sa account na ito, at aalisin ang mga mensaheng naghihintay pa. Magpapatuloy ang ginagawa ni pi ngayon.',
  'telegram.openSession': 'Buksan ang session',
  'telegram.change': 'Baguhin',
  'telegram.newToken': 'Maglagay ng bagong token',
  'telegram.remove': 'Alisin ang bot',
  'telegram.removeTitle': 'Alisin ang Telegram bot?',
  'telegram.removeMessage':
    'Buburahin nito ang token mula sa computer na ito. Mananatili ang mga session. Para burahin ang bot mismo, gamitin ang @BotFather sa Telegram.',
  'telegram.errorFolder': 'Maglagay ng buong path, gaya ng ~/pi-telegram.',
  'telegram.errorTokenForm': 'Hindi ito token. Ganito ang hitsura ng token: 123456789:AbC…',
  'telegram.errorToken': 'Hindi tinatanggap ng Telegram ang token na ito.',
  'telegram.errorWebhook':
    'May ibang program na tumatanggap ng mga mensahe ng bot na ito. Gumawa ng bagong bot para sa pi-web.',
  'telegram.errorUnreachable': 'Hindi maabot ang Telegram. Subukan muli.',
  'telegram.errorNotSaved': 'Hindi ito ma-save sa computer.',
  'telegram.errorGone': 'Binago ito sa ibang window.',

  'previews.title': 'Paunang Tingin',
  'previews.name': 'Preview ng mga tumatakbong app',
  'previews.hint':
    'Buksan sa iyong browser ang isang app na tumatakbo sa parehong computer ng pi-web, gaya ng dev server.',
  'previews.access':
    'Nagbubukas ito sa lahat ng iyong device, pero sa loob lang ng iyong Tailscale network at kapag naka-sign in lang sa pi-web.',
  'previews.localOnly':
    'Nagbubukas lang ito sa computer na iyon. Kailangan ng iba mong device ang Tailscale at isang access token.',
  'previews.openNow': 'Bukas ngayon',
  'previews.empty': 'Wala pang preview. Ilagay ang port kung saan tumatakbo ang iyong app.',
  'previews.port': 'Port',
  'previews.add': 'Idagdag',
  'previews.untitled': 'App sa port {port}',
  'previews.running': 'Tumatakbo sa port {port}',
  'previews.stopped': 'Hindi tumatakbo, port {port}',
  'previews.open': 'Buksan',
  'previews.openNamed': 'Buksan ang {name}',
  'previews.close': 'Isara',
  'previews.closeNamed': 'Isara ang {name}',
  'previews.closeAll': 'Isara lahat',
  'previews.choose': 'App',
  'previews.another': 'Ibang app…',
  'previews.reload': 'I-reload',
  'previews.newTab': 'Buksan sa bagong tab',
  'previews.loading': 'Binubuksan ang {name}…',
  'previews.emptyTitle': 'Tingnan dito ang iyong tumatakbong app',
  'previews.stoppedTitle': 'Hindi tumatakbo ang {name}',
  'previews.stoppedText':
    'Walang sumasagot sa port {port}. Lalabas ulit dito ang app sa sandaling tumakbo ito.',
  'previews.ask': 'Ipasimula ito sa pi',
  'previews.askText': 'Pakisimulan ang app sa port {port}.',
  'previews.end': 'Isara ang preview',
  'previews.openPreview': 'Buksan ang preview',
  'previews.grabbing':
    'Paulit-ulit na inaagaw ng {name} ang keyboard, kaya hindi na ito ipinapakita.',
  'previews.showAgain': 'Ipakita ulit',
  'previews.errorOff': 'Naka-off ang mga preview.',
  'previews.errorBadPort': 'Maglagay ng port sa pagitan ng 1 at 65535.',
  'previews.errorOwnPort': 'Ginagamit ng pi-web ang port na ito. Ilagay ang port ng iyong app.',
  'previews.errorNoPort': 'Masyadong maraming bukas na preview. Magsara muna ng isa.',
  'previews.errorAddress': 'Hindi mabigyan ng Tailscale ng address ang app na ito: {error}',

  'settings.mcpServers': 'Mga MCP Server',
  'settings.mcpIntro':
    'Ang mga server ng Model Context Protocol ay nagbibigay ng karagdagang tool sa pi. Ito ang iyong mga user-level server, available sa bawat project.',
  'settings.mcpApplyHint':
    'Nalalapat ang mga pagbabago sa mga bagong session. Sa isang session na tumatakbo na, i-type ang /reload.',
  'settings.mcpConfigError':
    "Hindi ma-e-edit ang file na ito dito hangga't hindi ito inaayos nang manual: {error}",
  'settings.mcpEmpty': 'Wala pang MCP server.',
  'settings.mcpIncomplete': 'Walang command o URL',
  'settings.mcpAdd': 'Magdagdag ng server',
  'settings.mcpAddTitle': 'Magdagdag ng MCP server',
  'settings.mcpEditTitle': 'I-edit ang “{name}”',
  'settings.mcpEdit': 'I-edit',
  'settings.mcpEditNamed': 'I-edit ang {name}',
  'settings.mcpRemove': 'Alisin',
  'settings.mcpRemoveNamed': 'Alisin ang {name}',
  'settings.mcpEnabled': 'Naka-enable',
  'settings.mcpEnabledNamed': 'I-enable ang {name}',
  'settings.mcpConfirmRemove': 'Alisin ang MCP server “{name}”?',
  'settings.mcpConfirmRemoveMessage':
    'Made-delete ang entry nito mula sa mcp.json. Ang naka-store na OAuth sign-in para dito ay itinatago.',
  'settings.mcpName': 'Pangalan',
  'settings.mcpNameHint': 'Mga titik, numero, _ at - lamang.',
  'settings.mcpTransport': 'Uri',
  'settings.mcpTransportStdio': 'Lokal na command (stdio)',
  'settings.mcpTransportHttp': 'Malayong URL (streamable HTTP)',
  'settings.mcpCommand': 'Command',
  'settings.mcpCommandHint':
    'Isang executable, hindi shell command line. Ilagay ang mga argument sa ibaba.',
  'settings.mcpArgs': 'Mga Argumento',
  'settings.mcpArgsHint': 'Isang argumento bawat linya.',
  'settings.mcpEnv': 'Mga environment variable',
  'settings.mcpHeaders': 'Mga Header',
  'settings.mcpPairsHint':
    'Isang KEY=VALUE bawat linya. Gamitin ang ${NAME} para basahin ang isang environment variable. Ang mga naka-save na literal value ay ipinapakita bilang ********; iwanan ito upang mapanatili ang value.',
  'settings.mcpBadPair': 'Inaasahan ang KEY=VALUE, nakuha ang “{line}”',
  'settings.mcpCwd': 'Working directory',
  'settings.mcpUrl': 'URL',
  'settings.mcpUrlHint':
    'Ang streamable HTTP endpoint, kadalasang nagtatapos sa /mcp. Hindi suportado ang mga legacy SSE endpoint.',
  'settings.mcpDescription': 'Paglalarawan',
  'settings.mcpDescriptionHint':
    'Isang pangungusap tungkol sa inaalok ng server. Tumutulong para mahanap ng pi ang mga tool nito.',
  'settings.mcpExposure': 'Exposure ng tool',
  'settings.mcpExposureDefault': 'Default (codemode)',
  'settings.mcpExposureHint':
    'codemode: tinatawag mula sa mga script. deferred: nilo-load sa pamamagitan ng tool search. direct: laging idineklara sa model. hidden: hindi maaabot.',
  'settings.mcpKeptFields':
    'Ang ibang setting sa entry na ito ay pinapanatili gaya ng dati: {fields}',

  'settings.about': 'Tungkol',
  'settings.docs': 'Dokumentasyon',
  'settings.docsHint': 'Mga gabay at dokumento ng arkitektura para sa pi-web.',
  'settings.openDocs': 'Buksan ang docs',
  'settings.github': 'GitHub',
  'settings.githubHint': 'Kung kapaki-pakinabang sa iyo ang pi-web, bigyan ng ⭐ ang repo.',
  'settings.starGithub': 'Mag-star sa GitHub',
  'settings.sponsor': 'Sponsor',
  'settings.sponsorHint':
    'Suportahan ang patuloy na pag-develop ng pi-web sa pamamagitan ng pag-sponsor sa creator.',
  'settings.becomeSponsor': 'Maging sponsor',

  // ── Keyboard shortcuts modal ──
  'shortcuts.title': 'Mga keyboard shortcut',
  'shortcuts.searchPlaceholder': 'Maghanap ng shortcut...',
  'shortcuts.searchAria': 'Maghanap ng keyboard shortcut',
  'shortcuts.empty': 'Walang nahanap na tumutugmang shortcut',
  'shortcuts.catGeneral': 'Pangkalahatan',
  'shortcuts.catComposer': 'Chat Composer',
  'shortcuts.catVim': 'Vim Navigation',
  'shortcuts.diffNote': 'Sa window ng Diff',
  'shortcuts.scratchpadNote': 'Kapag aktibo ang scratchpad',
  'shortcuts.editNotes': 'I-edit ang scratchpad',
  'shortcuts.previewNotes': 'I-preview ang scratchpad',
  'shortcuts.vimNote': 'Kapag hindi aktibo ang chat input',
  'shortcuts.searchSessions': 'Maghanap ng session',
  'shortcuts.toggleSidebar': 'I-toggle ang sidebar (tree)',
  'shortcuts.newSession': 'Bagong session',
  'shortcuts.toggleTheme': 'I-toggle ang tema (madilim/maliwanag)',
  'shortcuts.toggleTerminal': 'Ipakita o itago ang terminal',
  'shortcuts.toggleHelp': 'I-toggle ang tulong sa shortcut',
  'shortcuts.focusInput': 'I-focus ang chat input',
  'shortcuts.cycleThinking': 'I-cycle ang thinking mode',
  'shortcuts.switchModel': 'Pumili/magpalit ng model',
  'shortcuts.compact': 'I-compact ang context (kinukumpirma gamit ang Enter)',
  'shortcuts.submit': 'Ipadala ang mensahe (ipipila habang gumagana ang pi)',
  'shortcuts.steer': 'Patnubayan ang kasalukuyang tugon',
  'shortcuts.scrollDown': 'Mag-scroll pababa',
  'shortcuts.scrollUp': 'Mag-scroll pataas',
  'shortcuts.scrollTop': 'Mag-scroll sa itaas',
  'shortcuts.scrollBottom': 'Mag-scroll sa ibaba',
  'shortcuts.noteOutsideInput': 'Labas ng input',
  'shortcuts.noteInsideInput': 'Loob ng input',
  'shortcuts.noteInSearch': 'Sa paghahanap ng session',
  'shortcuts.openSettings': 'Buksan ang mga setting',
  'shortcuts.catToggles': 'Ipakita at itago',
  'shortcuts.toggleActivity': 'I-on o i-off ang view ng aktibidad',
  'shortcuts.toggleThinking': 'Ipakita o itago ang pag-iisip',
  'shortcuts.toggleTools': 'Ipakita o itago ang mga tool call',
  'shortcuts.toggleToolOutputs': 'I-expand o i-collapse ang output ng tool',
  'shortcuts.settingsHint':
    'Pumili ng shortcut, pagkatapos ay pindutin ang mga bagong key sa keyboard. Kinakansela ito ng Escape.',
  'shortcuts.loadFailed':
    'Hindi ma-load ang iyong mga shortcut, kaya hindi mababago ang mga ito ngayon.',
  'shortcuts.pressKeys': 'Pindutin ang mga key…',
  'shortcuts.change': '{action}: {keys}. Baguhin ang shortcut',
  'shortcuts.reset': '{action}: i-reset sa {keys}',
  'shortcuts.resetTo': 'I-reset sa {keys}',
  'shortcuts.resetAll': 'I-reset ang lahat ng shortcut',
  'shortcuts.resetAllTitle': 'I-reset ang lahat ng shortcut?',
  'shortcuts.resetAllMessage': 'Babalik sa default ang bawat shortcut na binago mo.',
  'shortcuts.taken': 'Ginagamit na ang {keys} para sa “{action}”.',
  'shortcuts.reserved': 'Kailangan ang {keys} para sa ibang bagay. Pumili ng ibang mga key.',
  'shortcuts.needsCommand':
    'Pindutin nang matagal ang {key} at pumindot ng titik, numero o simbolo.',
  'shortcuts.needsSingleKey':
    'Pumindot ng isang titik, numero o simbolo, nang walang Ctrl, ⌘ o Alt.',
  'shortcuts.browserKeys':
    'Inilalaan ng ilang browser para sa sarili nila ang mga key gaya ng {example}. Kung walang nangyayari sa isang shortcut, pumili ng ibang mga key.',

  // ── Git footer (branch + PR actions) ──
  'git.createPr': 'Gumawa ng PR',
  'git.createDraftPr': 'Gumawa ng Draft PR',
  'git.createPrManually': 'Gumawa ng PR nang manu-mano',
  'git.viewPr': 'Tingnan ang PR',
  'git.mergePr': 'I-merge ang PR',
  'git.commitPush': 'Commit at push',
  'git.noRemote': 'Walang naka-configure na GitHub remote',
  'git.renameFailed': 'Nabigo ang pagpapalit ng pangalan',
  'git.currentBranch': 'Kasalukuyang branch',
  'git.renameBranch': 'Palitan ang pangalan ng branch',
  'git.newBranchName': 'Bagong pangalan ng branch',
  'git.moreActions': 'Higit pang aksyon sa git',

  // ── btw floating chat window ──
  'btw.newChat': 'Bagong btw chat',
  'btw.new': 'bago',
  'btw.inputPlaceholder': 'Mag-type ng kahit ano...',
  'btw.working': 'Gumagawa…',
  'btw.stop': 'Itigil',
  'btw.emptyHasSession': 'Wala pang mensahe — kumusta muna.',
  'btw.emptyNoSession': 'Mag-type ng mensahe para magsimula ng btw chat, o pindutin ang "bago".',

  // ── Files in the chat ──
  'files.enlarge': 'Palakihin ang {name}',
  'files.picture': 'Larawan {number}',
  'files.viewer': 'Pinalaking larawan',
  'files.position': '{number} ng {count}',
  'files.previous': 'Nakaraang larawan',
  'files.next': 'Susunod na larawan',
  'files.webPage': 'Pahina sa web',
  'files.document': 'Dokumento',
  'files.showMore': 'Magpakita ng {count} pa',
  'files.loading': 'Naglo-load…',
  'files.missing': 'Wala na roon ang {name}',
  'files.large': 'Masyadong malaki ang {name} para ipakita rito',
  'files.sensitive':
    'Hindi ipinapakita ang {name} dahil maaaring naglalaman ito ng data sa pag-sign in',
  'files.failed': 'Hindi maipapakita ang {name} sa browser na ito',
  'files.unavailable': 'Hindi maipapakita ang {name} ngayon',

  // ── Artifacts panel actions ──
  'artifact.copy': 'Kopyahin',
  'artifact.copySource': 'Kopyahin ang source',
  'artifact.download': 'I-download',
  'artifact.preview': 'Preview',
  'artifact.runPreview': 'Patakbuhin ang preview',
  'artifact.showSource': 'Ipakita ang source',
  'artifact.reload': 'I-load muli ang file',
  'artifact.pageEnded':
    'Isinara ang page na ito pagkalipas ng ilang panahon at hindi na nito mai-load ang mga file nito.',
  'artifact.openAgain': 'Buksan muli',
  'artifact.emptyHidden':
    '{count} {noun} ang itinago ng iyong filter — ayusin sa <a href="/settings">Settings</a>.',
  'artifact.emptyNone': 'Wala pang artifact sa session na ito.',
  'artifact.nounOne': 'artifact',
  'artifact.nounMany': 'artifact',
  'annotation.saveFailed': 'Hindi na-save ang tala: {error}',
  'annotation.notSaved': 'Hindi na-save ang talang ito.',
  'annotation.deleteFailed': 'Hindi nabura ang tala: {error}',
  'annotation.empty': 'Pumili ng teksto sa mensahe o artifact para magdagdag ng tala.',
  'annotation.deleteNote': 'Burahin ang tala',
  'annotation.sendNotesToPi': 'Ipadala ang {count} {noun} sa pi',
  'annotation.noteOne': 'tala',
  'annotation.noteMany': 'tala',
  'annotation.addNote': 'Magdagdag ng tala',
  'annotation.addNotePlaceholder': 'Magdagdag ng tala…',
  'annotation.cancel': 'Kanselahin',
  'annotation.saveNote': 'I-save ang tala',
  'annotation.addToChat': 'Idagdag sa chat',
  'annotation.comment': 'Mag-annotate',

  // ── Artifacts help modal (HTML — rendered via {@html}) ──
  'artifactHelp.intro':
    'Ang mga <strong>artifact</strong> ay ang mga file na isinulat o binanggit ng agent at ang mas malalaking code block na ibinahagi nito, na kinuha mula sa usapan para mahanap, mabasa, makopya, o ma-download mo ang mga ito sa iisang lugar.',
  'artifactHelp.viewing':
    '<strong>Pagtingin.</strong> Pumili ng isa mula sa listahan, o pindutin ang isang file sa chat. Bumubukas bilang preview ang mga HTML, SVG, at Markdown file, at maaari kang lumipat sa source. Tumatakbo ang isang web page kasama ang mga file na katabi nito, nang nakahiwalay sa pi-web.',
  'artifactHelp.annotating':
    '<strong>Pag-annotate.</strong> Pumili ng teksto sa source ng isang artifact para mag-iwan ng tala. Naiipon ang iyong mga tala sa tab na <em>Annotations</em>, kung saan maaari kang bumalik sa kanila o ipadala ang mga ito sa agent.',
  'artifactHelp.upToDate':
    '<strong>Pananatiling napapanahon.</strong> Awtomatikong nag-a-update ang mga file na <em>isinusulat</em> o <em>ine-edit</em> ng agent, at sinusubaybayan din ang mga simpleng pag-rename o pag-delete (<code>mv</code>, <code>git mv</code>, <code>rm</code>). Binabasa mula sa disk ang mga HTML, SVG, at Markdown file, kaya ipinapakita ng mga ito kung ano ang naroon ngayon. Sa ibang mga file, ang nakikita mo ay ang sinasabi ng usapan: wala roon ang mga pagbabagong gawa ng ibang shell command — tulad ng <code>sed</code> o mga output redirect.',
  'artifactHelp.note':
    'Ang mga artifact ay bahagi lamang ng live view at hindi kasama sa mga na-export na snapshot.',

  // ── Version modal ──
  'version.unavailable': 'Hindi available ang impormasyon ng bersyon.',
  'version.checkForUpdates': 'Maghanap ng update',
  'version.checking': 'Sinusuri…',
  'version.couldNotCheck': 'Hindi makapaghanap ng update.',
  'version.devBuild': 'Nagpapatakbo ka ng lokal na development build.',
  'version.latestPublished': 'Pinakabagong nailathala: {version}',
  'version.devUpdateDisabled':
    'Naka-disable ang in-app update dito para hindi ma-overwrite ang mga lokal na pagbabago.',
  'version.updateAvailable': 'May available na update:',
  'version.releaseNotes': 'release notes',
  'version.updateRestart': 'I-update at i-restart',
  'version.restart': 'I-restart',
  'version.confirmRestart': 'I-restart ang pi-web sa {name}?',
  'version.installedSessionStarted':
    'Naka-install na ang {version}, pero hindi na-restart ang pi-web: may session na nagsimula habang nag-i-install. Ihihinto ito ng pag-restart.',
  'version.sessionsStopped': 'Mga tumatakbong session na ihihinto: {count}.',
  'version.sessionsUnknown':
    'Hindi masuri kung may mga tumatakbong session. Ihihinto ang anumang tumatakbo.',
  'version.terminalsEnded': 'Mga bukas na terminal na isasara: {count}.',
  'version.jobsMayEnd': 'Mga background job na maaaring mahinto: {count}.',
  'version.terminalsUnknown':
    'Hindi masuri kung may mga bukas na terminal. Isasara ang anumang nakabukas.',
  'version.terminalOpened':
    'Hindi na-update: may terminal na binuksan habang nag-a-update. Mag-update muli para isara ito.',
  'version.installedTerminalOpened':
    'Naka-install na ang {version}, pero hindi na-restart ang pi-web: may terminal na binuksan habang nag-i-install. Isasara ito ng pag-restart.',
  'version.noService':
    'Hindi tumatakbo ang pi-web bilang service. Pagkatapos ng pag-restart, mananatili itong naka-off hanggang sa simulan mo itong muli sa machine nito.',
  'version.serviceUnknown':
    'Kung manu-mano mong sinimulan ang pi-web, mananatili itong naka-off pagkatapos ng pag-restart hanggang sa simulan mo itong muli sa machine nito.',
  'version.later': 'Mamaya',
  'version.lastChecked': 'Huling sinuri {when}.',
  'version.onLatest': 'Nasa pinakabagong bersyon ka na.',
  'version.noReleaseNotes': 'Walang release notes.',
  'version.installing': 'Ini-install ang update…',
  'version.restarting': 'Nire-restart ang server…',
  'version.updateFailed': 'Nabigo ang update: {error}',
  'version.reconnecting': 'Muling kumukonekta…',
  'version.serverNotBack': 'Hindi bumalik ang server. I-reload ang pahina nang manu-mano.',

  // ── Custom-language editor (settings) ──
  'settings.copiedTemplate': 'Nakopya ang English template sa clipboard.',
  'settings.clipboardUnavailable':
    'Hindi available ang clipboard — inilagay ang template sa ibaba.',
  'settings.invalidJson': 'Hindi wastong JSON: {error}',
  'settings.languageSaveFailed':
    'Hindi ma-save ang setting ng wika. Suriin ang koneksyon at subukang muli.',
  'settings.expectedArray': 'Inaasahan ang array ng mga object na { "code", "label", "strings" }.',

  // ── First-session onboarding ──
  'onboarding.title': 'Simulan ang iyong unang session',
  'onboarding.intro':
    'Pumili ng folder ng proyekto at magsisimula ang pi ng session doon. Palaging binubuksan ng pi-web ang iyong pinakahuling session.',
  'onboarding.folderLabel': 'Folder ng proyekto',
  'onboarding.start': 'Simulan ang session',
  'onboarding.recentFolders': 'Mga kamakailang folder',
  'onboarding.hint':
    'Ang mga session na sinisimulan mo sa terminal gamit ang pi ay lumalabas din dito.',

  // ── Seasonal greetings ──
  'greeting.newYear.title': 'Manigong Bagong Taon {year}!',
  'greeting.newYear.message':
    'Hangad namin sa iyo ang isang taon ng mahusay na trabaho at mahusay na pahinga.',
  'greeting.dismissHint': 'Pindutin ang kahit anong key o i-tap para magpatuloy',

  // ── The sign-in page (internal/ui/embedded/signin.html has the same English) ──
  'signIn.token.title': 'Mag-sign in',
  'signIn.token.lead':
    'Para makita ang token, i-type ang {command} sa pi sa computer na nagpapatakbo ng pi-web.',
  'signIn.token.label': 'Token sa pag-access',
  'signIn.token.wrong': 'Hindi valid ang access token.',
  'signIn.token.submit': 'Magpatuloy',
  'signIn.email.title': 'Mag-sign in',
  'signIn.email.lead':
    'Gamitin ang pi sa iyong mga computer mula sa anumang browser. Mag-sign in gamit ang code sa email, hindi kailangan ng password.',
  'signIn.email.label': 'Email',
  'signIn.email.send': 'Ipadala ang code',
  'signIn.email.sending': 'Ipinapadala…',
  'signIn.email.newHere': 'Bago ka rito? Gagawin din ng mga hakbang na ito ang iyong account.',
  'signIn.email.byInvitation':
    'Sa pamamagitan ng imbitasyon lang muna ang mga bagong account sa ngayon.',
  'signIn.email.note':
    'Nananatili ang iyong mga session sa iyong mga computer. Dumadaan sa site na ito ang nakikita mo, pero hindi kami nag-iimbak ng anumang session.',
  'signIn.email.privacy': 'Mga detalye sa privacy',
  'signIn.email.failed': 'Hindi iyon gumana. Subukan muli.',
  'signIn.email.offline': 'Hindi makakonekta. Subukan muli.',
  'signIn.email.error.invalid_email': 'Maglagay ng valid na email address.',
  'signIn.email.error.too_many': 'Masyadong maraming pagsubok. Maghintay ng isang minuto.',
  'signIn.code.title': 'Tingnan ang iyong email',
  'signIn.code.lead': 'Kung may maipapadalang code, mapupunta ito sa {email}.',
  'signIn.code.label': 'Code mula sa email',
  'signIn.code.hint': 'Gamitin ito sa browser na ito sa loob ng 10 minuto.',
  'signIn.code.submit': 'Mag-sign in',
  'signIn.code.checking': 'Nagsa-sign in…',
  'signIn.code.resend': 'Ipadala muli ang code',
  'signIn.code.resent': 'Kung may maipapadalang bagong code, darating ito sa ilang sandali.',
  'signIn.code.otherAddress': 'Gumamit ng ibang address',
  'signIn.code.error.wrong_code': 'Mali ang code na iyon, o nag-expire na ito. Humingi ng bago.',
  'signIn.code.error.too_many': 'Masyadong maraming pagsubok. Maghintay ng isang minuto.',
  'signIn.code.error.blocked': 'Hindi makakapag-sign in ang account na ito.',
  'signIn.code.error.sign_up_closed': 'Hindi pa bukas ang pag-sign up.',
  'signIn.code.error.too_many_accounts':
    'Masyadong maraming bagong account mula sa network na ito ngayong araw. Subukan muli bukas.',
  'signIn.code.error.no_more_accounts':
    'Tama ang iyong code, pero wala nang magagawang bagong account ngayong araw. Subukan muli bukas.',
  'signIn.code.error.sign_up_failed': 'Hindi natapos ang pag-sign up na ito. Subukan muli mamaya.',
  'signIn.second.title': 'Isa pang code',
  'signIn.second.lead':
    'May two-step sign-in ang iyong account. Ilagay ang 6 na digit na ipinapakita ngayon ng iyong authenticator app.',
  'signIn.second.label': 'Code mula sa app, o recovery code',
  'signIn.second.hint':
    'Wala sa iyo ang telepono mo? Isang beses lang magagamit ang bawat recovery code.',
  'signIn.second.submit': 'Mag-sign in',
  'signIn.second.restart': 'Magsimula muli',
  'signIn.second.lostBoth': 'Pareho kong nawala',
  'signIn.over.title': 'Magsimulang muli',
  'signIn.over.lead':
    'Kung wala ang app at walang recovery code, walang makapagpapapasok sa iyo. Puwede mong ipabura ang account at mag-sign up muli gamit ang parehong address.',
  'signIn.over.lost':
    'Mawawala ang iyong mga setting, mga tema at ang mga koneksyon ng iyong mga computer. Mananatili ang iyong mga session sa iyong mga computer.',
  'signIn.over.when': 'Buburahin ito pagkalipas ng 7 araw. Susulatan ka namin bago iyon.',
  'signIn.over.first':
    'Kung ibang tao ang nag-on ng two-step sign-in: patakbuhin muna ang {command} sa iyong mga computer at palitan ang password ng iyong mailbox.',
  'signIn.over.submit': 'Burahin ang aking account sa loob ng 7 araw',
  'signIn.over.asking': 'Hinihiling…',
  'signIn.over.date': 'Buburahin ang iyong account sa {date}',
  'signIn.over.asked':
    'Hiniling mo ito sa browser na ito. Susulatan ka namin bago ang araw na iyon. Pagkatapos nito, puwede kang mag-sign up muli gamit ang parehong address.',
  'signIn.over.keepBrowser':
    'Dito mo lang ito laging mapipigilan. Huwag burahin ang cookies ng browser na ito hanggang sa araw na iyon.',
  'signIn.over.others': 'May isa pang browser na humiling din. Hiwalay ang iyong kahilingan.',
  'signIn.over.withdraw': 'Huwag burahin',
  'signIn.over.withdrawing': 'Pinipigilan…',
  'signIn.over.back': 'Bumalik',
  'signIn.over.unknown':
    'Hindi sumagot ang website, kaya hindi alam kung made-delete ang iyong account. Subukan muli.',
  'signIn.over.error.start_over_wait':
    'May naka-sign in na nagpanatili sa account na ito kamakailan lang. Subukan muli pagkalipas ng isang linggo.',
  'signIn.second.error.wrong_code':
    'Mali ang code na iyon, o nagamit na ito. Kung patuloy itong hindi gumagana, itakda sa awtomatiko ang oras ng iyong telepono.',
  'signIn.second.error.used_code': 'Nagamit na ang code na iyon. Hintayin ang susunod.',
  'signIn.second.error.second_expired':
    'Nag-expire na ang pag-sign in na ito. Magsimula muli gamit ang bagong code sa email.',
  'signIn.second.error.app_limit':
    'Masyadong maraming maling code mula sa app ngayong araw. Gumamit ng recovery code, o subukan muli bukas.',
  'signIn.second.error.app_unavailable':
    'Hindi masuri ang mga code mula sa app sa ngayon. Gumamit ng recovery code.',

  // ── Workspace ──
  'workspace.title': 'Lugar ng Trabaho',
  'workspace.name': 'Pangalan',
  'workspace.nameHint':
    'Kabilang sa workspace na ito ang iyong mga machine at ang sarili mong mga tema. Ipinapakita ang pangalan sa itaas ng menu ng machine.',
  'workspace.personal': 'Pansarili',
  'workspace.loadFailed': 'Hindi ma-load ang workspace: {error}',
  'workspace.saveFailed': 'Hindi na-save ang pangalan: {error}',
  'workspace.of': '{used} sa {max}',
  'workspace.liveTime': 'Live na oras ngayong buwan',
  'workspace.liveTimeHint':
    'Ang oras na naging abala ang website na ito sa iyong mga machine. Kapag naubos na ito, lalabas ang mga sagot kapag tapos na, hindi salita por salita. Magsisimula itong muli sa {date}.',
  'workspace.hours': '{used} sa {max} oras',
  'workspace.record': 'Talaan',
  'workspace.recordHint':
    'Ang nangyari sa iyong mga machine dito sa nakaraang 90 araw, hanggang sa pinakabagong 100 entry.',
  'workspace.recordEmpty': 'Wala pa.',
  'workspace.recordFailed': 'Hindi ma-load ang talaan: {error}',
  'workspace.machineAdded': 'Idinagdag ang {name}',
  'workspace.machineRemoved': 'Inalis ang {name}',
  'workspace.updateAsked': 'Hiniling ang pag-update ng {name}',
  'workspace.autoUpdateOn': 'Hiniling ang pag-on ng mga awtomatikong pag-update ng {name}',
  'workspace.autoUpdateOff': 'Hiniling ang pag-off ng mga awtomatikong pag-update ng {name}',
  'workspace.controlAllowed': '{name}: maaari na ngayong humiling ng trabaho',
  'workspace.controlEnded': '{name}: hindi na maaaring humiling ng trabaho',
  'workspace.controlWithoutAsking':
    '{name}: maaari na ngayong magtrabaho nang hindi nagtatanong sa iyo',
  'workspace.controlAsks': '{name}: magtatanong muli sa iyo bago ang bawat trabaho',
  'workspace.controlAsked': '{name}: humiling ng trabaho',
  'workspace.controlStopped': '{name}: itinigil ang trabahong sinimulan nito',
  'workspace.controlRead': '{name}: tumingin sa mga session, folder o model',
  'workspace.controlRefused': '{name} ay humiling ng bagay na hindi nito maaaring gawin',
  'workspace.lineReplaced':
    'Kumonekta muli ang {name} habang bukas pa ang nauna nitong koneksyon. Normal ito pagkatapos mawala ang network. Kung paulit-ulit itong nangyayari, maaaring ginagamit ang key nito sa ibang computer: alisin ang {name} at idagdag itong muli.',

  // ── Account, on the piremotecontrol website ──
  'account.title': 'Account',
  'account.email': 'Email',
  'account.signOut': 'Mag-sign out',
  'account.devices': 'Mga naka-sign in na device',
  'account.thisDevice': 'Ang device na ito',
  'account.lastUsed': 'Huling ginamit noong {date}',
  'account.signedIn': 'Nag-sign in noong {date}',
  'account.signOutDevice': 'I-sign out ang {device}',
  'account.signOutOthers': 'I-sign out ang lahat ng iba pang device',
  'account.signedOut': 'Na-sign out na.',
  'account.signedOutPartly':
    'Na-sign out na. Maaaring abutin nang mga 10 minuto bago huminto ang page na bukas pa roon.',
  'account.failed': 'Hindi iyon gumana. Subukan muli.',
  'account.loadFailed': 'Hindi ito ma-load.',
  'account.retry': 'Subukan muli',

  // ── Two-step sign-in, in Account ──
  'twoStep.title': 'Two-step na pag-sign in',
  'twoStep.off': 'Naka-off',
  'twoStep.offHint':
    'Pagkatapos ng code mula sa email mo, humingi rin ng code mula sa authenticator app sa iyong telepono. Sa gayon, hindi pa rin makakapag-sign in ang sinumang nakakabasa ng email mo.',
  'twoStep.lostHint':
    'Makakakuha ka rin ng sampung recovery code. Kung wala ang app at walang recovery code, walang makapagpapapasok sa iyo, kahit sa pamamagitan ng email. Ang magagawa mo na lang ay ipabura ang account at magsimulang muli.',
  'twoStep.setUp': 'I-set up',
  'twoStep.on': 'Naka-on',
  'twoStep.onHint': 'Kailangan sa pag-sign in ang code mula sa email mo at isa mula sa app mo.',
  'twoStep.isOff': 'Naka-off ang two-step na pag-sign in.',
  'twoStep.changeApp': 'Gumamit ng ibang app o telepono',
  'twoStep.turnOff': 'I-off',
  'twoStep.offTitle': 'I-off ang two-step na pag-sign in?',
  'twoStep.offMessage':
    'Makakapag-sign in na ang sinumang nakakabasa ng email mo, at magagamit niya ang pi sa mga computer mo. Hindi na gagana ang mga recovery code mo.',
  // {count} is a number.
  'twoStep.codesLeft': 'Mga natitirang recovery code: {count}',
  'twoStep.codesLeftHint':
    'Para sa pag-sign in nang wala ang telepono mo. Isang beses lang gagana ang bawat isa.',
  'twoStep.codesFew':
    'Kaunti na lang ang natitira. Kumuha ng mga bago bago mo pa kailanganin ang mga ito.',
  'twoStep.newCodes': 'Kumuha ng mga bagong code',
  'twoStep.newCodesTitle': 'Kumuha ng mga bagong recovery code?',
  'twoStep.newCodesMessage': 'Agad na hihinto sa paggana ang mga code na mayroon ka ngayon.',
  'twoStep.proveTitle': 'Kumpirmahing ikaw ito',
  'twoStep.proveHint':
    'Hinihingi ulit ito dahil mahigit 10 minuto na mula nang mag-sign in ka. Kung kaka-sign in mo lang gamit ang isang code, hintayin ang susunod.',
  'twoStep.appOrRecoveryCode': 'Code mula sa app, o isang recovery code',
  'twoStep.emailCode': 'Code mula sa email',
  'twoStep.emailCodeHint': 'Gamitin ito sa browser na ito sa loob ng 10 minuto.',
  'twoStep.emailSending': 'Nagpapadala ng code sa email mo…',
  'twoStep.emailSent': 'Kung maaaring magpadala ng code, mapupunta ito sa {email}.',
  'twoStep.resend': 'Ipadala ulit ang code',
  'twoStep.continue': 'Magpatuloy',
  'twoStep.scanTitle': 'Idagdag ang account na ito sa authenticator app mo',
  'twoStep.scanHint':
    'I-scan ito gamit ang app gaya ng Google Authenticator, 1Password o Apple Passwords. Huwag itong ipakita kaninuman.',
  'twoStep.qrLabel': 'QR code para sa authenticator app',
  'twoStep.openApp': 'Buksan sa isang app sa device na ito',
  'twoStep.keyHint': 'O i-type ang key na ito sa app:',
  'twoStep.appCode': 'Ang 6 na digit na ipinapakita ngayon ng app',
  'twoStep.confirmHint':
    'Masa-sign out nito ang lahat ng iba mo pang device. Mananatiling nakakonekta ang mga computer mo.',
  'twoStep.turnOn': 'I-on',
  'twoStep.useThisApp': 'Gamitin ang app na ito',
  'twoStep.firstWeek':
    'Sa loob ng 7 araw matapos itong i-on, maipapabura pa rin ang account na ito ng sinumang nakakabasa ng iyong email, pero hindi siya makakapasok dito. Kung hindi ka sigurado kung sino ang nakakabasa nito, palitan muna ang password ng iyong mailbox.',
  'twoStep.codesTitle': 'I-save na ngayon ang mga recovery code mo',
  'twoStep.codesHint':
    'Sa bawat isa, makakapag-sign in ka nang isang beses nang wala ang telepono mo, pagkatapos ng code mula sa email mo.',
  'twoStep.codesWarning':
    'Ngayon lang ipapakita ang mga ito. Itago ang mga ito nang hiwalay sa telepono mo, gaya ng naka-print o nasa password manager.',
  'twoStep.download': 'I-download',
  'twoStep.saved': 'Na-save ko na',
  'twoStep.fileTitle': 'Mga recovery code ng {email} para sa Pi Remote Control',
  'twoStep.lostCodes':
    'Naka-on ang two-step na pag-sign in. Kung wala kang mga recovery code mula sa pagkakataong ito, kumuha ng mga bago ngayon. Panatilihin ang entry sa app mo: kung wala ito at wala ring recovery code, hindi ka makakapag-sign in.',
  'twoStep.lostNewApp':
    'Hindi dumating ang sagot, kaya maaaring ginagamit na ng account mo ang bagong app. Panatilihin ang mga entry sa parehong app, at kumuha ng mga bagong recovery code ngayon.',
  'twoStep.lostNewCodes':
    'Hindi dumating ang mga bagong code, at maaaring hindi na gumana ang mga luma mo. Kumuha ng mga bagong code ngayon.',
  'twoStep.unknown': 'Hindi alam kung naka-on ang two-step na pag-sign in',
  'twoStep.unknownHint':
    "Hindi sumasagot ang website. Huwag burahin ang entry sa authenticator app mo hangga't hindi mo ito natitingnan ulit.",
  'twoStep.wrongCode':
    'Hindi tama ang code na iyan. Kung paulit-ulit itong pumapalya, itakda sa awtomatiko ang oras ng telepono mo.',
  'twoStep.wrongEmailCode': 'Hindi tama ang code na iyan, o nag-expire na ito. Humingi ng bago.',
  'twoStep.usedCode': 'Nagamit na ang code na iyan. Hintayin ang susunod.',
  'twoStep.appUnavailable': 'Hindi masuri ang mga code ng app sa ngayon. Gumamit ng recovery code.',
  'twoStep.setupExpired':
    'Masyado itong nagtagal, o masyadong maraming maling code. Magsimula ulit.',
  'twoStep.tooManyChanges': 'Masyado nang maraming pagbabago ngayong araw. Subukan ulit bukas.',
  'twoStep.proofLimit':
    'Masyadong maraming maling code ngayong araw. Mag-sign out at mag-sign in ulit para baguhin ito.',

  // ── The account will be deleted, on every page of the website ──
  'deletion.title': 'Buburahin ang account na ito sa {date}',
  'deletion.details': 'Mga detalye',
  'deletion.less': 'Magpakita ng mas kaunti',
  'deletion.why':
    'May nakakabasa ng iyong email na humiling na magsimulang muli. Kasamang mabubura ng account ang mga setting, mga tema at ang mga koneksyon ng iyong mga computer. Mananatili ang iyong mga session sa iyong mga computer.',
  'deletion.firm':
    'Wala pang isang linggong naka-on ang two-step sign-in noon, kaya ang browser lang na humiling ang makakapigil dito.',
  'deletion.mine': 'Hiniling mo ito sa browser na ito.',
  'deletion.notYou':
    'Kung hindi ikaw ang humiling: may ibang nakakabasa ng iyong email. Palitan na ngayon ang password ng iyong mailbox, at kopyahin ang sarili mong mga tema mula sa Settings kung gusto mong panatilihin ang mga ito.',
  'deletion.keep': 'Panatilihin ang aking account',
  'deletion.withdraw': 'Huwag burahin',
  'deletion.failed': 'Hindi iyon gumana. Subukan muli.',

  // ── This pi-web, where the website has Account ──
  'thisPiWeb.title': 'Ang pi-web na ito',
  'thisPiWeb.name': 'Pangalan',
  'thisPiWeb.token': 'May nakatakdang access token',
  'thisPiWeb.tokenHint':
    'Sinumang mayroon nito ay makakapagpatakbo ng mga command sa computer na ito gamit ang iyong mga pahintulot. Para makita ito, i-type ito sa pi:',
  'thisPiWeb.noToken': 'Walang nakatakdang access token',
  'thisPiWeb.noTokenHint':
    "Gumagana lang ang pi-web sa computer na ito hangga't hindi ka nagtatakda nito. Hindi ito mabubuksan ng iba mo pang device.",
  'thisPiWeb.setToken': 'Paano ito gamitin sa ibang device',
  'thisPiWeb.website': 'Naka-set up para sa {website}',
  'thisPiWeb.websiteUnusable': 'Hindi magamit ang key para sa website',
  'thisPiWeb.websiteHint':
    'Sinumang makakagamit ng account doon ay makakapagpatakbo ng mga command sa computer na ito. Para ihinto ito, patakbuhin ito sa isang terminal dito:',
  'thisPiWeb.websiteUnusableHint': 'Para makita kung bakit, patakbuhin ito sa isang terminal dito:',
  'thisPiWeb.noWebsite': 'Hindi naka-set up para sa isang website',
  'thisPiWeb.noWebsiteHint':
    'Sa app.piremotecontrol.com, magagamit mo ang computer na ito mula sa anumang browser, nang walang Tailscale.',
  'thisPiWeb.howToConnect': 'Paano ito ikonekta',

  // ── Machines ──
  'machines.title': 'Mga Machine',
  'service.securityNote':
    'Sinumang makakagamit ng account mo ay maaaring magpatakbo ng mga command sa mga computer na ito.',
  'service.emptyTitle': 'Wala pang machine',
  'service.empty': 'Magdagdag ng isa: magpapatakbo ka ng isang command doon, at lalabas ito rito.',
  'service.machineNeeded':
    'Ang mga setting at iskedyul na ito ay para sa isang machine. Magdagdag muna ng isa.',
  'service.chooseMachine': 'Pumili ng machine.',
  'service.runThis': 'Patakbuhin ito sa machine',
  'service.runThisHint':
    'Sa isang terminal doon, gamit ang karaniwan mong user. Isang beses lang gagana ang code, sa loob ng 10 minuto.',
  // PowerShell is the name of a Windows program.
  'service.runThisHintWindows':
    'Sa PowerShell doon, gamit ang karaniwan mong user, hindi bilang administrator. Isang beses lang gagana ang code, sa loob ng 10 minuto.',
  // Above the choice between "macOS / Linux" and "Windows", for screen readers.
  'service.system': 'System ng machine',
  'service.windowsTried':
    'Bago: sa Windows Server 2025 pa lang ito nasusubukan, hindi pa sa Windows 10 o 11, sa mga ARM processor, o nang walang karapatan bilang administrator.',
  'service.copy': 'Kopyahin',
  'service.copied': 'Nakopya',
  'service.waiting': 'Hinihintay na kumonekta ang machine…',
  'service.preparing': 'Kumukuha ng code…',
  'service.codeExpired': 'Nag-expire na ang code na ito.',
  'service.newCode': 'Bagong code',
  // The new machine has made its connection.
  'service.added': 'Nakakonekta na ang {name}',
  'service.addNote':
    'Sinumang makakagamit ng account mo ay maaaring magpatakbo ng mga command dito, pati sa terminal.',
  'service.whatItCan': 'Ano ang magagawa roon ng website na ito',
  'service.passesThrough':
    'Dumadaan sa website na ito ang nakikita mo, pero wala itong iniimbak sa mga iyon.',
  'service.manage': 'Pamahalaan ang mga machine',
  'service.options': 'Mga opsyon para sa {name}',
  'service.readScript': 'Basahin muna ang script',
  'service.rename': 'Palitan ang pangalan ng {name}',
  'service.terminalOn': 'Para i-off ito, patakbuhin doon:',
  'service.terminalOff':
    'Para i-on ito, tingnan ang {place} sa pi-web sa machine na iyon, at patakbuhin doon:',
  'service.terminalNotice':
    'Magbukas ng terminal doon: isang totoong shell na may mga karapatan ng user mo. Walang session na nagtatala nito, hindi ito saklaw ng mga limit na nakatakda sa loob ng pi, at ang mga password na itina-type mo rito ay dumadaan sa website na ito. Para i-off ito, patakbuhin doon:',
  'service.terminalNewTitle': 'Maaaring magbukas ang website na ito ng terminal sa {names}',
  'service.terminalNew':
    'Isa itong totoong shell na may mga karapatan ng user mo roon. Walang session na nagtatala nito, hindi naaapektuhan ng mga limit na nakatakda sa loob ng pi, at ang mga password na itina-type mo rito ay dumadaan sa website na ito. Kung ayaw mo nito, patakbuhin ang command sa ibaba doon. Kung wala ang pi-web sa folder na iyon, makikita sa log nito doon ang buong command.',
  'service.filesTitle': 'Maaaring baguhin ang mga file mula sa website na ito',
  'service.files':
    'Maaari kang mag-edit, gumawa, mag-rename at mag-delete ng mga file sa folder ng isang session dito. Nangyayari iyon sa iyong computer, at permanente ang pag-delete. Para hindi mabago ng tab na Mga File ng website na ito ang mga file sa isang computer, buksan ang pi-web sa computer na iyon at i-off ang “Payagan ang pag-edit sa Mga File” sa Mga Setting → Mga opsyon ng ibang machine.',
  'service.filesEditElsewhere':
    'Hindi ito mababago ng website na ito: buksan ang pi-web sa mismong computer na iyon, pagkatapos ay pumunta sa Mga Setting → Mga opsyon ng ibang machine.',
  'service.on': 'Naka-on',
  'service.off': 'Naka-off',
  'service.namesTitle': 'Makikita ng mga nakakonekta mong computer ang pangalan ng isa’t isa',
  'service.names':
    'Para masagot ng pi ang “anong mga machine ang mayroon ako?”, maaaring hingin ng bawat nakakonektang computer sa website na ito ang mga pangalan ng mga computer mo at kung online ang mga ito. Wala na itong ibang makukuha tungkol sa mga iyon at hindi nito magagamit ang mga iyon. Hangga’t hindi mo ito kinukumpirma, walang ibibigay na pangalan. Kung ayaw mo nito para sa isang computer, alisin muna ang computer na iyon.',
  'service.namesAndDisplayTitle': 'Ano ang magagawa rito ng pi sa mga nakakonekta mong computer',
  'service.displayTitle':
    'Maaaring baguhin ng pi sa mga nakakonekta mong computer ang hitsura ng website na ito',
  'service.display':
    'Para mahiling mo sa pi na “gamitin ang dark theme”, maaaring basahin at baguhin ng pi sa bawat nakakonektang computer ang theme, wika at mga font mo rito at kung ano ang ipinapakita ng chat, at gumawa ng sarili nitong mga theme. Hindi nito makikita o mababago ang mga theme at font na ikaw mismo ang nagdagdag. Ipinapakita rito ang bawat pagbabago, na may I-undo. Hangga’t hindi mo ito kinukumpirma, walang mababasa o mababago.',
  'service.displayOff':
    'Naka-on ito para sa bawat computer. Maaari mo itong i-off para sa bawat isa, kahit bago ka magkumpirma: {place}.',
  'service.displayAllowed': 'Maaaring baguhin ng pi sa {name} ang hitsura ng website na ito',
  'service.displayAllowedShort': 'Maaaring baguhin ng pi ang hitsura ng website na ito',
  'service.displayAllowedHint': 'Theme, wika, mga font at kung ano ang ipinapakita ng chat.',
  'service.displayAdd':
    'Payagan ang pi roon na baguhin ang hitsura ng website na ito: theme, wika, mga font at kung ano ang ipinapakita ng chat. Naka-on ito para sa bawat computer na idaragdag mo, pati sa computer na inalis mo dati. Maaari mo itong i-off sa Mga Setting pagkatapos.',
  'control.startTitle': 'Humihiling ang {computer} na magsimula ng trabaho sa {machine}',
  'control.startTitleHere': 'Humihiling ang {computer} na magsimula ng trabaho sa computer na ito',
  'control.messageTitle': 'Humihiling ang {computer} na ipagpatuloy ang trabaho nito sa {machine}',
  'control.messageTitleHere':
    'Humihiling ang {computer} na ipagpatuloy ang trabaho nito sa computer na ito',
  'control.fromSession': 'Hiniling ng session',
  'control.session': 'Sesyon',
  'control.folder': 'Folder',
  'control.newFolder': 'Wala pa ang folder na ito. Gagawin ito.',
  'control.model': 'Modelo',
  'control.thinking': 'Antas ng pag-iisip',
  'control.text': 'Ang sasabihin kay pi',
  'control.lines': '{count} linya',
  'control.rights':
    'Gagana na ang pi gamit ang mga karapatan ng iyong user at puwedeng magpatakbo ng mga command. Sasaklawin din ng iyong pagsang-ayon ang iba pang mensahe sa session na ito sa loob ng 24 na oras.',
  'control.readAll': 'I-scroll hanggang dulo ng teksto para makapagsabi ng oo.',
  'control.yes': 'Oo, simulan ito',
  'control.yesMessage': 'Oo, ipadala ito',
  'control.no': 'Hindi',
  'control.later': 'Mamaya',
  'control.more': '{count} pa ang naghihintay pagkatapos nito',
  'control.started': 'Ginagawa na ito ng pi',
  'control.failed': 'Hindi ito nasimulan: {error}',
  'control.switches': 'Mga computer na puwedeng humiling ng trabaho sa {machine}',
  'control.switchesHint':
    'Ang pi sa isang computer na pinapayagan mo ay nakikita ang mga pangalan ng mga session, folder at modelo sa {machine}, at puwedeng humiling na magsimula ng trabaho doon.',
  'control.tooOld': 'Masyadong luma ang pi-web sa {machine} para dito. I-update muna ito.',
  'control.offThere':
    'Wala pang gumagana: naka-off ito sa {machine}. Para i-on ito, patakbuhin doon ang:',
  'control.lookAgain': 'Tingnan muli',
  'control.needsTwoStep': 'Para payagan ang isang computer, i-on muna ang two-step na pag-sign in.',
  'control.notLoaded': 'Hindi ma-load kung aling mga computer ang puwedeng humiling ng trabaho.',
  'control.allowLabel': 'Puwedeng humiling ng trabaho ang {computer} sa {machine}',
  'control.allowTitle': 'Payagan ang {computer} na humiling ng trabaho sa {machine}?',
  'control.allowMessage':
    'Tatanungin ka bago ang bawat trabaho. Pagkatapos ng iyong pagsang-ayon, gagana ang pi sa {machine} gamit ang mga karapatan ng iyong user at puwedeng magpatakbo ng mga command. Hindi ito sandbox.',
  'control.chainOn':
    'Puwedeng humiling ng trabaho ang {machine} sa {others}, kaya maaabot din sila ng {computer}.',
  'control.chainBefore':
    'Puwedeng humiling ng trabaho ang {others} sa {computer}, kaya maaabot din nila ang {machine}.',
  'control.codeHint':
    'Mag-type ng bagong code mula sa iyong authenticator app. Puwede rin ang recovery code, at magagamit na ito.',
  'control.allow': 'Payagan',
  'control.askEachTime': 'Tanungin ako bago ang bawat trabaho',
  'control.askEachTimeLabel': 'Tanungin ako bago ang bawat trabaho mula sa {computer}',
  'control.worksWithoutAsking':
    'Puwedeng magtrabaho ang {computer} sa {machine} nang hindi humihingi ng pahintulot sa iyo.',
  'control.withoutTitle': 'Hayaang gumawa ang {computer} sa {machine} nang hindi ka tinatanong?',
  'control.withoutMessage':
    'Ang sinumang may hawak ng pi sa computer na iyon ay makakapagpatakbo na ng mga command sa {machine} anumang oras. Ang talaan lang ang magpapakita nito pagkatapos.',
  'control.withoutConfirm': 'Huwag akong tanungin',
  'control.stopTitle': 'Ihinto rin ang trabahong sinimulan ng {computer}? Tumatakbo: {count}',
  'control.stopOnlyHere':
    'Ang trabaho lang sa {machine} ang ihihinto nito. Magpapatuloy ang trabahong sinimulan mula roon sa ibang mga computer.',
  'control.stop': 'Ihinto ito',
  'service.changesTitle': 'Binago ng pi ang hitsura ng website na ito',
  'service.changeSetting':
    'Binago ng pi sa {machines} ang “{setting}” mula {before} patungong {value}.',
  'service.changeThemeAdded': 'Idinagdag ng pi sa {machines} ang theme na “{theme}”.',
  'service.changeThemeChanged':
    'Binago ng pi sa {machines} ang mga kulay ng theme nitong “{theme}”.',
  'service.changeThemeRemoved': 'Inalis ng pi sa {machines} ang theme nitong “{theme}”.',
  'service.changeDefault': 'ang default',
  'service.changeOn': 'naka-on',
  'service.changeOff': 'naka-off',
  'service.changeUndo': 'I-undo',
  'service.changeKeep': 'Panatilihin ito at tapusin ang I-undo',
  'service.changeNoUndo': 'Hindi na ito maa-undo ngayon.',
  'service.changeFailed': 'Hindi iyon gumana. Tingnan ang listahan at subukan ulit.',
  'service.changesShowAll': 'Ipakita lahat ({count})',
  'service.changesMore':
    'May {count} pa. Lalabas ang mga iyon kapag isinara mo ang ilan sa mga ito.',
  'service.namesConfirm': 'Nauunawaan ko',
  'service.namesFailed': 'Hindi iyon na-save. Subukan ulit.',
  'service.liveTimeNearTitle': 'Nagamit na ang karamihan sa live time ngayong buwan',
  'service.liveTimeNear':
    '{used} sa {hours} oras. Pagkatapos nito, ipapakita ang mga sagot kapag tapos na, hindi salita por salita. Magsisimula ulit ang mga oras sa {date}.',
  'service.liveTimeOverTitle': 'Ubos na ang live time ngayong buwan',
  'service.liveTimeOver':
    'Ipinapakita na ngayon ang mga sagot kapag tapos na, hindi salita por salita. Gumagana pa rin ang pagpapadala, pagbabasa at paghinto.',
  'service.liveTimePausingTitle': 'Malapit nang i-pause dito ang iyong mga machine',
  'service.liveTimePausing':
    '{used} oras ng live time ang nagamit na. Pagdating sa {pause} oras, hindi maaabot ng website na ito ang iyong mga machine hanggang {date}. Patuloy na tatakbo roon ang pi, mga session, mga schedule at ang pi-web mismo.',
  'service.liveTimePausedTitle': 'Naka-pause dito ang iyong mga machine hanggang {date}',
  'service.liveTimePaused':
    'Gumamit ang mga ito ng live time na lampas na lampas sa {hours} oras bawat buwan, kaya hindi maaabot ng website na ito ang mga ito hanggang sa petsang iyon. Patuloy na tatakbo roon ang pi, mga session, mga schedule at ang pi-web mismo. Maaari ka pa ring mag-sign in, magbago ng mga setting at mag-alis ng machine.',
  'service.liveTimeOk': 'OK',
  'service.pagesFull':
    'Nakabukas ang machine na ito sa napakaraming tab o device. Huminto na sa pag-update ang page na ito; i-reload ito para magamit ang machine dito.',
  'service.updatesTitle': 'Maaaring i-update ng website na ito ang pi-web sa mga computer mo',
  'service.updatesNotice':
    'Dito mo ito sisimulan, at ang bawat computer mismo ang kukuha ng pinakabagong release at titingin kung na-build ito ng sariling release process ng pi-web. Hindi makakapili ang website ng bersyon o ng pagkukunan. Nire-restart ng update ang pi-web doon: maaaring matapos dahil dito ang mga tumatakbong sagot at mga bukas na terminal, pati ang mga hindi binuksan dito. Sinumang makakagamit ng account mo ay makakapagsimula rin ng mga update.',
  'service.updatesConfirm': 'Nauunawaan ko',
  'service.updatesAdding':
    'Magsimula ng mga update ng pi-web. Ang machine mismo ang kumukuha ng pinakabagong release at tumitingin kung sino ang nag-build nito. Nire-restart ng update ang pi-web, na maaaring tumapos sa mga tumatakbong tugon at sa lahat ng bukas na terminal. Kusa ring nag-a-update ang pi-web doon sa gabi, kapag walang tumatakbo, maliban kung i-off mo iyon.',
  'service.updateByHand':
    'Hindi maa-update ang bersyong ito mula rito. I-update ito sa sariling terminal ng machine na iyon o sa pamamagitan ng ssh, hindi sa terminal ng pi-web o ng website na ito.',
  'service.updateByHandGuide': 'Paano ito i-update doon',
  'service.updateWhenFinished': 'Mag-update kapag tapos na ang mga ito',
  'service.updateStopNow': 'Ihinto ang mga ito at mag-update na ngayon',
  'service.updateRunning': 'Tatapusin ng pag-restart ang mga tumatakbo pa roon.',
  'service.updateAllOrder':
    'Isa-isa, sunod-sunod: {names}. Kung may pumalya, o kung isara mo ang page na ito, hindi na maa-update ang mga natitira.',
  // {names} are names of sessions.
  'service.updateSessions': 'Mga sagot na tumatakbo sa: {names}',
  'service.unnamedSession': 'session na walang pangalan',
  'service.updateTerminals': 'Mga bukas na terminal: {count}',
  'service.updateJobs': 'Mga background job: {count}',
  'service.updateWaits': 'Mag-a-update kapag wala nang tumatakbo roon, sa loob ng 24 na oras.',
  'service.updateCancelWait': 'Huwag i-update',
  'service.updateNotIdle': 'Hindi na-update: may tumatakbo roon sa loob ng 24 na oras.',
  'service.updateNoAnswer':
    'Walang tugon. Maaaring hindi nagsimula ang update; i-reload ang page para makita.',
  'service.updateRefused.pinned':
    'Pinapanatili ng mga setting ng pi roon ang pi-web sa iisang bersyon. Patakbuhin nang isang beses ang /pi-web update sa pi sa machine na iyon; pagkatapos noon, gagana na ito mula rito.',
  'service.updateRefused.noService':
    'Walang service na nagpapatakbo ng pi-web doon, kaya walang magsisimula nito ulit. I-update ito sa machine na iyon.',
  'service.updateRefused.installedElsewhere':
    'Ang pi-web doon ay nasa folder na hindi maa-update ng page na ito. I-update ito sa machine na iyon sa paraan kung paano ito na-set up, hindi sa terminal ng pi-web o ng website na ito.',
  'service.updateRefused.didNotStart':
    'Hindi nagsimula roon ang {version} dati. I-update ito sa machine na iyon, o hintayin ang susunod na release.',
  'service.updateRefused.tooOften': 'Napakaraming pagsubok. Maghintay ng isang oras.',
  'service.updateRefused.busy': 'Ina-update o nire-restart na ang pi-web doon.',
  'service.updateRefused.notSaved':
    'Hindi nasimulan: hindi na-save ng pi-web doon ang tala ng update. Maaaring puno na ang disk nito, o hindi masulatan ang folder nito. Tingnan doon, pagkatapos ay subukan ulit.',
  'service.updateRefused.other':
    'Hindi ito maa-update mula rito. Patakbuhin ang /pi-web update sa pi sa machine na iyon.',
  'service.themeHint': 'Nalalapat sa bawat browser kung saan ka naka-sign in.',
  'service.userThemesHint':
    'Magdagdag ng sarili mong mga color theme, na nakasulat sa CSS. Nakatali ang mga ito sa iyong account.',
  'service.signedOut':
    'Hindi naipadala: naka-sign out ka rito. Narito pa rin ang iyong text. I-reload ang page para mag-sign in.',
  'service.offlineMessage':
    'Tiyaking nakabukas ito, nakakonekta sa internet at pinapatakbo ang pi-web.',
  'service.unknownMessage': 'Maaaring inalis na ito sa iyong account.',
  'service.confirmRemove': 'Alisin ang {name}?',
  'service.confirmRemoveMessage':
    'Madidiskonekta ito agad, at magtatapos ang mga terminal na binuksan mula sa website na ito. Mananatili sa {name} ang pi-web, ang mga session mo, mga schedule at tumatakbong gawain, at magpapatuloy ang mga iyon doon. Para magamit itong muli rito, idagdag ito ulit.',
  'service.uninstallHintWindows': 'Sa Windows, sa PowerShell:',
  'service.uninstallHint':
    'Para alisin din ang mga na-install ng setup command, patakbuhin ito sa {name}. Ihihinto nito ang pi-web doon kung ang command ang nag-install nito.',
  'machines.intro':
    'Gamitin mula rito ang mga pi session sa iba mo pang machine. Kailangan ng bawat isa ang pi at pi-web, at dapat nasa iisang tailnet.',
  'machines.securityNote':
    'Ang sinumang makakagamit ng pi-web na ito ay makakapagpatakbo ng mga command sa bawat machine na idaragdag mo.',
  'machines.thisMachine': 'Ang machine na ito',
  'machines.connected': 'Mga nakakonektang machine',
  'machines.switch': 'Lumipat ng machine',
  'machines.all': 'Lahat ng machine',
  'machines.choose': 'Machine',
  'machines.current': 'Kasalukuyang machine: {name}',
  'machines.runningOn': 'Tumatakbo sa {name}',
  'machines.projectsOn': 'Mga proyekto sa {name}',
  'machines.confirmDeleteOn': 'Sa {name}:',
  'machines.empty': 'Wala pang naidagdag na machine.',
  'machines.add': 'Magdagdag ng machine',
  'machines.edit': 'I-edit ang {name}',
  'machines.remove': 'Alisin ang {name}',
  'machines.confirmRemove': 'Alisin ang {name}?',
  'machines.confirmRemoveMessage':
    'Aalisin lang ito sa listahang ito. Mananatili roon ang mga session nito. Para bawiin ang access, palitan ang token nito sa machine na iyon.',
  'machines.name': 'Pangalan',
  'machines.url': 'URL ng Tailscale',
  'machines.urlPlaceholder': 'https://machine.tailnet.ts.net:31415',
  'machines.token': 'Token',
  'machines.tokenHint': 'PI_WEB_TOKEN mula sa ~/.config/pi-web/env sa machine na iyon.',
  'machines.tokenKeep': 'Iwanang walang laman para panatilihin ang kasalukuyang token.',
  'machines.test': 'Subukan ang koneksyon',
  'machines.testing': 'Sinusubukan…',
  'machines.checking': 'Sinusuri…',
  'machines.saveFailed': 'Hindi ma-save ang machine: {error}',
  'machines.loadFailed': 'Hindi ma-load ang mga machine: {error}',
  'machines.status.ready': 'Handa na',
  'machines.status.offline': 'Offline',
  'machines.status.unauthorized': 'Tinanggihan ang token',
  'machines.status.outdated': 'Kailangang i-update ang pi-web',
  'machines.status.pi_not_ready': 'Walang magagamit na model ang pi',
  'machines.offlineTitle': 'Offline ang {name}',
  'machines.offlineMessage':
    'Tiyaking naka-on ito, nakakonekta sa Tailscale, at pinapatakbo ang pi-web.',
  'machines.unauthorizedTitle': 'Tinanggihan ng {name} ang token nito',
  'machines.unauthorizedMessage': 'Palitan ang token sa Mga Setting → Mga Machine.',
  'machines.unknownTitle': 'Hindi nahanap ang machine',
  'machines.unknownMessage': 'Maaaring inalis na ito sa pi-web na ito.',
  'machines.retry': 'Subukan ulit',
  'machines.backToThis': 'Bumalik sa machine na ito',
  'machines.openOther': 'Buksan ang {name}',
  'machines.openSettings': 'Buksan ang mga setting ng machine',
  'machines.updates': 'Mga update',
  'machines.updatesHint': 'I-install mula rito ang pinakabagong pi-web sa mga machine mo.',
  'machines.updateAvailable': 'May available na update: {version}',
  'machines.upToDate': 'Napapanahon',
  'machines.devBuild': 'Build para sa development',
  'machines.versionsFailed': 'Hindi ma-load ang mga bersyon: {error}',
  'machines.update': 'I-update',
  'machines.updateMachine': 'I-update ang {name}',
  'machines.updateAll': 'I-update lahat',
  'machines.confirmUpdate': 'I-update ang pi-web sa {name}?',
  'machines.confirmUpdateAll': 'I-update ang pi-web sa mga machine na ito?',
  'machines.confirmOrder':
    'Sa ganitong pagkakasunod-sunod: {names}. Kapag may isang pumalya, hindi na ia-update ang iba pa.',
  'machines.confirmRestart': 'Magre-restart ang pi-web pagkatapos ng update.',
  'machines.confirmBackground':
    'Maaaring magsara rin ang mga program na sinimulan ng pi sa background.',
  'machines.confirmSessions': 'Mga tumatakbong session na ihihinto sa {name}: {count}.',
  'machines.confirmTerminals': 'Mga bukas na terminal na tatapusin sa {name}: {count}.',
  'machines.confirmJobs': 'Mga background job na maaaring mahinto sa {name}: {count}.',
  'machines.confirmNoService':
    'Walang service na nagpapatakbo ng pi-web sa {names}. Mai-install ang update, pero ikaw mismo ang kailangang mag-restart ng pi-web doon.',
  'machines.confirmServiceUnknown':
    'Kung mano-mano mong pinatakbo ang pi-web sa {names}, mananatili itong nakapatay pagkatapos ng update hanggang patakbuhin mo itong muli roon. Hindi ito matukoy ng bersyong naroon.',
  'machines.confirmSkipped': 'Hindi ia-update: {name} ({reason}).',
  'machines.updateStep.waiting': 'Naghihintay na ma-update',
  'machines.updateStep.checking': 'Tumitingin ng mga update…',
  'machines.updateStep.installing': 'Ini-install ang {version}…',
  'machines.updateStep.restarting': 'Nagre-restart…',
  'machines.updateResult.updated': 'Na-update sa {version}.',
  'machines.updateResult.up_to_date': 'Up to date na.',
  'machines.updateResult.restart_needed':
    'Naka-install na ang {version}. I-restart ang pi-web sa machine na iyon para magamit ito: walang service roon na muling magpapatakbo nito.',
  'machines.updateResult.offline': 'Hindi na-update: hindi sumagot ang machine.',
  'machines.updateResult.unauthorized': 'Tinanggihan ng machine ang token nito.',
  'machines.updateResult.unsupported':
    'Masyadong luma ang pi-web doon para ma-update mula rito. I-update ito sa machine na iyon.',
  'machines.updateResult.removed': 'Hindi na-update: inalis ang machine sa listahan.',
  'machines.updateResult.dev_build': 'Hindi na-update: development build ang pinapatakbo nito.',
  'machines.updateResult.check_failed': 'Hindi na-update: hindi ito makatingin ng mga update.',
  'machines.updateResult.sessions_running':
    'Hindi na-update: may session na nagsimula roon habang isinasagawa ito. Mag-update ulit para ihinto ito.',
  'machines.updateResult.sessions_running_installed':
    'Naka-install na ang {version}, pero hindi na-restart ang pi-web: may session na nagsimula roon habang isinasagawa ito. Mag-update ulit para ihinto ito.',
  'machines.updateResult.terminal_opened':
    'Hindi na-update: may binuksang terminal doon habang nag-a-update. Mag-update ulit para tapusin ito.',
  'machines.updateResult.terminal_opened_installed':
    'Naka-install na ang {version}, pero hindi na-restart ang pi-web: may binuksang terminal doon habang nag-a-update. Mag-update ulit para tapusin ito.',
  'machines.updateResult.install_failed': 'Hindi ma-install ang update.',
  'machines.updateResult.too_slow':
    'Hindi na-update: lumampas sa 5 minuto ang pag-download kaya itinigil ito. Patuloy na tumatakbo ang dating bersyon. Subukan muli.',
  'machines.updateResult.connection_lost':
    'Naputol ang koneksyon habang nag-a-update. Maaaring na-install na ang bagong bersyon, pero hindi na-restart ang pi-web.',
  'machines.updateResult.restart_failed':
    'Naka-install na ang {version}, pero pumalya ang pag-restart.',
  'machines.updateResult.not_restarted':
    'Naka-install na ang {version}, pero hindi nag-restart ang pi-web. Lumang bersyon pa rin ang pinapatakbo nito.',
  'machines.updateResult.no_return':
    'Hindi bumalik ang pi-web pagkatapos ng restart. Patakbuhin ito sa machine na iyon.',
  'machines.updateResult.old_version':
    'Nag-restart ang pi-web, pero {current} pa rin ang pinapatakbo nito. Maaaring may isa pang kopya ng pi-web na naka-install doon.',
  'machines.updateResult.rolled_back':
    'Hindi nagsimula ang {version}, kaya ibinalik ang dating bersyon.',
  'machines.updateResult.blocked':
    'Hindi na-update: may naunang update doon na hindi pa tapos, o nag-iwan ng mga file na kailangang tingnan ng isang tao. I-restart ang pi-web doon, pagkatapos ay subukan ulit.',
  'machines.updateResult.interrupted':
    'Naantala ang update dahil huminto ang pi-web na ito. Tumingin ng mga update para makita ang bersyon doon.',
  'machines.updateResult.not_started': 'Hindi na-update, dahil pumalya ang isang naunang machine.',
  'machines.updateResult.other_release':
    'Hindi na-update: ibang release ang iniaalok ng npm sa machine na iyon kaysa sa inaasahan.',
  'machines.updateLost':
    'Hindi bumalik ang pi-web na ito. Patakbuhin ito sa machine nito, pagkatapos ay i-reload ang page.',

  // ── Updates that pi-web makes by itself at night ──
  // The switch of one computer. {from} and {until} are times such as 02:00.
  'autoUpdate.title': 'Awtomatikong mag-update',
  'autoUpdate.titleOn': 'Awtomatikong i-update ang pi-web sa {name}',
  'autoUpdate.hint':
    'Sa pagitan ng {from} at {until} sa gabi, kung naka-on ang computer na ito at walang tumakbo rito sa loob ng {minutes} minuto. Naghihintay muna ng {hours} oras ang bagong release.',
  'autoUpdate.byDefault': 'Naka-on maliban kung i-off mo.',
  // The notice about it. {when} is a day and a time.
  'autoUpdate.toldHere': 'Ipinaalam ito sa iyo sa computer na ito noong {when}.',
  'autoUpdate.toldOnWebsite': 'Ipinaalam ito sa iyo sa website noong {when}.',
  'autoUpdate.onFromHere': 'In-on sa computer na ito noong {when}.',
  'autoUpdate.onFromWebsite': 'In-on mula sa website noong {when}.',
  'autoUpdate.offFromHere': 'In-off sa computer na ito noong {when}.',
  'autoUpdate.offFromWebsite': 'In-off mula sa website noong {when}.',
  'autoUpdate.saveFailed': 'Hindi nabago: {error}',
  // The notice, once, before the first such update. {name} is the computer.
  'autoUpdate.defaultTitle': 'Kusang nag-a-update ang pi-web sa gabi',
  'autoUpdate.defaultTitleOn': 'Kusang nag-a-update sa gabi ang pi-web sa {name}',
  'autoUpdate.defaultWhen':
    'Sa pagitan ng {from} at {until}, kapag walang tumatakbo sa computer. Magre-restart ang pi-web sa oras na iyon. Darating ang unang update nang hindi bababa sa 24 na oras matapos mo itong unang makita.',
  'autoUpdate.defaultOff':
    'Kung ayaw mo nito, i-off ito rito, o anumang oras sa Mga Setting → Mga machine → Awtomatikong mag-update.',
  'autoUpdate.switchOff': 'I-off',
  // Why a computer cannot do it.
  'autoUpdate.problem.windows':
    'Hindi available sa Windows, dahil hindi makakabalik ang pi-web sa dating bersyon doon kapag hindi nagsimula ang bagong bersyon.',
  'autoUpdate.problem.noService':
    'Hindi available, dahil mano-manong sinimulan ang pi-web sa computer na ito: walang magsisimula rito ulit pagkatapos ng update. Patakbuhin ang /pi-web install sa pi para i-set up ito bilang serbisyo.',
  'autoUpdate.problem.pinned':
    'Hindi available, dahil pinapanatili ng mga setting ng pi ang pi-web sa iisang bersyon. Patakbuhin nang isang beses ang /pi-web update sa pi sa computer na ito para baguhin iyon.',
  'autoUpdate.problem.npmCommand':
    'Hindi available, dahil ibang package manager at hindi npm ang ginagamit ng pi sa computer na ito.',
  'autoUpdate.problem.installedElsewhere':
    'Hindi available, dahil nasa sarili nitong folder ang pi-web sa computer na ito. I-update ito sa paraang ginamit sa pag-install nito.',
  'autoUpdate.problem.devBuild': 'Hindi available para sa development build.',
  'autoUpdate.problem.other':
    'Hindi available sa computer na ito. Patakbuhin ang /pi-web update sa pi para makita kung bakit.',
  // The notice afterwards. {when} is a day and a time.
  'autoUpdate.done': 'Nag-update ang pi-web sa {version} nang kusa',
  // The same where a page shows several computers; {name} is the computer.
  'autoUpdate.doneOn': 'Nag-update nang kusa ang pi-web sa {name} sa bersyong {version}',
  'autoUpdate.failedOn':
    'Hindi nakapag-update nang kusa ang pi-web sa {name} sa bersyong {version}',
  'autoUpdate.doneWhen': 'Na-install noong {when}, habang walang tumatakbo.',
  'autoUpdate.whatIsNew': 'Ano ang bago',
  'autoUpdate.failed': 'Hindi na-update ng pi-web ang sarili nito sa {version}',
  'autoUpdate.tooSlow': 'Tumagal nang mahigit 5 minuto ang pag-download kaya itinigil ito.',
  'autoUpdate.blocked':
    'Hindi pa tapos ang isang naunang update, o nag-iwan ito ng mga file na kailangang tingnan ng isang tao. I-restart ang pi-web, pagkatapos ay i-update ito nang mano-mano.',
  'autoUpdate.neverQuiet':
    'Sa 3 gabi, may nagsimulang tumakbo sa computer bago naging handa ang update.',
  'autoUpdate.otherRelease':
    'Ibang release ang iniaalok ng npm sa computer na ito, halimbawa dahil sa isang setting sa .npmrc.',
  'autoUpdate.triedAgain':
    'Patuloy na tumatakbo ang {current}. Hanggang 3 gabi lang sinusubukan ang parehong release.',
  'autoUpdate.notTriedAgain':
    'Hindi na awtomatikong susubukan ulit ang release na ito. Ang susunod ay susubukan.',
  'autoUpdate.ok': 'OK',

  // ── Notifications of the device ──
  // Shown outside pi-web when AI agents finished. {count} is a number of sessions,
  // always 2 or more; {machine} is a computer's name.
  'notification.responseOne': 'Handa na ang tugon',
  'notification.responseMany': '{count} tugon ang handa na',
  'notification.responseOnMachineOne': 'Handa na ang tugon sa {machine}',
  'notification.responseOnMachineMany': '{count} tugon ang handa na sa {machine}',

  // ── Not found (404) ──
  'notFound.heading': 'Naligaw ang pahinang ito',
  'notFound.message': 'Kahit ang pusa ay hindi ito makita. Bumalik na tayo sa simula.',
  'notFound.back': 'Bumalik sa pi-web',
  'notFound.catAlt': 'Isang nalitong pusa',
};
