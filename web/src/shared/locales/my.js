// မြန်မာ — machine-drafted; missing keys fall back to English (en.js).
export default {
  // ── Common ──
  'common.cancel': 'ပယ်ဖျက်',
  'common.delete': 'ဖျက်မည်',
  'common.close': 'ပိတ်',
  'common.closeNamed': '{name} ကိုပိတ်ရန်',
  'common.add': 'ထည့်',
  'common.done': 'ပြီးပါပြီ',
  'common.save': 'သိမ်း',
  'common.saved': 'သိမ်းပြီး',
  'common.search': 'ရှာဖွေ...',
  'common.settings': 'ဆက်တင်များ',
  'common.userDocs': 'အသုံးပြုသူ စာရွက်စာတမ်းများ',
  'common.telegram': 'အသိုင်းအဝိုင်း Telegram',
  'common.version': 'ဗားရှင်း',
  'common.back': 'နောက်သို့',
  'common.copied': 'ကူးယူပြီး',
  'common.copyFailed': 'ကူးယူ၍ မရပါ',

  // ── Start ──
  'start.failed': 'pi-web ကို စတင်၍ မရပါ',
  'start.slow': 'ပုံမှန်ထက် ပိုကြာနေပါသည်',
  'start.hint': 'ချိတ်ဆက်မှုကို စစ်ဆေးပြီး ထပ်မံကြိုးစားပါ။',
  'start.loading': 'ဖွင့်နေဆဲဖြစ်ပါသည်။ ခဏစောင့်ပါ။',
  'start.retry': 'ထပ်မံကြိုးစားရန်',

  // ── Sessions index ──
  'index.searchSessions': 'ဆက်ရှင်များ ရှာဖွေ...',
  'index.sessionsCount': 'ဆက်ရှင် {count} ခု',
  'index.sessionCountOne': 'ဆက်ရှင် ၁ ခု',
  'index.active': 'လှုပ်ရှားနေ',
  'index.dateToday': 'ယနေ့',
  'index.dateYesterday': 'မနေ့က',
  'index.datePrevious7Days': 'ပြီးခဲ့သည့် ၇ ရက်',
  'index.datePrevious30Days': 'ပြီးခဲ့သည့် ၃၀ ရက်',
  'index.dateOlder': 'ပိုဟောင်း',
  'index.newSession': 'ဆက်ရှင်အသစ်',
  'index.manageProjects': 'ပရောဂျက်များ စီမံ',
  'index.startNewSession': 'ဆက်ရှင်အသစ် စတင်',
  'index.sessionPathPlaceholder': '/path/to/project သို့မဟုတ် ~/project',
  'index.manageProjectsTitle': 'ပရောဂျက်များ စီမံ',
  'index.filterProjects': 'ပရောဂျက်များ စစ်ထုတ်',
  'index.filterProjectsAllShown': 'ပရောဂျက်အားလုံး ပြသထားသည်။',
  'index.searchProjects': 'ပရောဂျက်များ ရှာဖွေ…',
  'index.deselectAll': 'အားလုံး ရွေးချယ်မှု ဖြုတ်',
  'index.selectAll': 'အားလုံး ရွေး',
  'index.registerFolder': 'ဖိုလ်ဒါတစ်ခု မှတ်ပုံတင်',
  'index.loadingSessions': 'ဆက်ရှင်များ ဖွင့်နေ…',
  'index.noSessions': 'ပြသရန် ဆက်ရှင်မရှိ',
  'index.noSessionsHint':
    'ပရောဂျက်များ၏ ဆက်ရှင်များ မြင်ရန် မီနူး (⋯ → ပရောဂျက်များ စီမံ) မှ ဖွင့်ပါ။',
  'index.noSessionsYet': 'ဆက်ရှင်မရှိသေး',
  'index.closeManageProjects': 'ပရောဂျက်များ စီမံခြင်း ပိတ်',
  'index.noProjectsMatch': 'သင့်ရှာဖွေမှုနှင့် ကိုက်ညီသော ပရောဂျက် မရှိပါ။',
  'index.noProjectsFound': 'ပရောဂျက် မတွေ့သေးပါ။',
  'index.removeProject': 'ဖယ်ရှား',
  'index.enterPath': 'Please enter a path',
  'index.failedCreateSession': 'Failed to create session',
  'index.networkError': 'Network error',
  'index.failedLoadProjects': 'Failed to load projects',
  'index.failedUpdateProject': 'ပရောဂျက် အပ်ဒိတ်လုပ်၍ မရပါ',
  'index.failedRemoveProject': 'ပရောဂျက် ဖယ်ရှား၍ မရပါ',
  'index.filterOnDesc': 'အမှန်ခြစ်ထားသော ပရောဂျက်များသာ ပင်မစာမျက်နှာတွင် ပေါ်သည်။',
  'index.filterOffDesc': 'ပရောဂျက်အားလုံး ပြသထားသည်။ အမှန်ခြစ်ထားသည်များသာ ပြရန် ဖွင့်ပါ။',

  // ── Insights ──
  // A page with statistics: how much pi was used on this computer. The four figures are
  // tokens, estimated cost, working time and sessions. 'insights.most' stands after the
  // highest value and says when that was: a date, a week, or a weekday and hour.
  // 'insights.others' is the last row of a list of models or projects.
  'insights.title': 'အသုံးပြုမှု စာရင်းအင်း',
  'insights.period': 'ကာလ',
  'insights.days7': '၇ ရက်',
  'insights.days30': 'ရက် ၃၀',
  'insights.days90': 'ရက် ၉၀',
  'insights.allTime': 'အချိန်အားလုံး',
  'insights.figure': 'ပြသမည့် ကိန်းဂဏန်း',
  'insights.tokens': 'တိုကင်များ',
  'insights.cost': 'ခန့်မှန်း ကုန်ကျစရိတ်',
  'insights.time': 'အလုပ်လုပ်ချိန်',
  'insights.sessions': 'ဆက်ရှင်များ',
  'insights.chart': 'အချိန်အလိုက် {figure}။ ဘားတစ်ခုစီကို ဖတ်ရန် မြှားခလုတ်များကို သုံးပါ။',
  'insights.weekOf': '{date} ပါဝင်သည့် အပတ်',
  'insights.most': 'အမြင့်ဆုံး: {when}',
  'insights.tokensInput': 'အဝင်',
  'insights.tokensOutput': 'အထွက်',
  'insights.tokensCacheRead': 'ကက်ရှ် ဖတ်ခြင်း',
  'insights.tokensCacheWrite': 'ကက်ရှ် ရေးခြင်း',
  'insights.costHint':
    'မော်ဒယ်များ၏ API သတ်မှတ်ဈေးနှုန်းအရ ကုန်ကျစရိတ် ဖြစ်သည်။ စာရင်းသွင်းအစီအစဉ် (subscription) သုံးနေပါက ဤပမာဏကို ပေးရမည် မဟုတ်ပါ။',
  'insights.timeHint':
    'pi က ဖြေကြားပြီး တူးလ်များ လုပ်ဆောင်ခဲ့သည့် ကြာချိန် ဖြစ်သည်။ တစ်ချိန်တည်း လုပ်ဆောင်ခဲ့သော ဆက်ရှင်များ၏ ကြာချိန်များကို ပေါင်းထည့်ထားသည်။',
  'insights.sessionsHint':
    'pi အလုပ်လုပ်ခဲ့သော ဆက်ရှင်များ ဖြစ်သည်။ ဆက်ရှင်တစ်ခုကို ရက်အများအပြားတွင် ရေတွက်နိုင်သည်။',
  'insights.models': 'မော်ဒယ်များ',
  'insights.unknownModel': 'အမည်မသိ မော်ဒယ်',
  'insights.projects': 'ပရောဂျက်များ',
  'insights.others': 'အခြား {count} ခု',
  'insights.hours': 'pi အလုပ်လုပ်သည့် အချိန်များ',
  'insights.largestSessions': 'အကြီးဆုံး ဆက်ရှင်များ',
  'insights.machines': 'စက်များ',
  // Before the names of machines: 'Not in these totals: Laptop (Offline)'.
  'insights.missing': 'ဤစုစုပေါင်းများတွင် မပါဝင်သည်များ:',
  'insights.noAnswer': 'တုံ့ပြန်မှု မရှိပါ',
  'insights.waiting': '{names} ကို စောင့်ဆိုင်းနေဆဲ',
  'insights.sourceAll':
    'စက်တစ်ခုစီသည် သိမ်းဆည်းထားသော (archived) ဆက်ရှင်များအပါအဝင် ၎င်း၏ ကိုယ်ပိုင်ဆက်ရှင်များကို ရေတွက်ပြီး စုစုပေါင်းများနှင့် မော်ဒယ်အမည်များကိုသာ ပေးပို့သည်။ ဆက်ရှင်များနှင့် ပရောဂျက်များကို မပေးပို့ပါ။',
  'insights.loading': 'သင့်ဆက်ရှင်များကို ဖတ်နေသည်။ ပထမဆုံးအကြိမ်တွင် အချိန်အနည်းငယ် ကြာနိုင်သည်။',
  'insights.failed': 'သင့်ဆက်ရှင်များကို ပေါင်းတွက်၍ မရပါ: {error}',
  'insights.empty': 'ဤကာလအတွင်း pi ကို အသုံးမပြုခဲ့ပါ။',
  'insights.noPrice': 'ဤကာလအတွင်း သုံးခဲ့သော မော်ဒယ်များ၏ ဈေးနှုန်းကို pi မသိပါ။',
  'insights.noFigure': 'ဤကာလ၏ ဆက်ရှင်များတွင် ဤအချက်အလက် မပါရှိပါ။',
  'insights.unreadable': 'pi-web က မဖတ်နိုင်သောကြောင့် ထည့်မရေတွက်ထားပါ: {count}',
  'insights.source':
    'ဤကွန်ပျူတာရှိ ဆက်ရှင်ဖိုင်များမှ ရေတွက်ထားပြီး သိမ်းဆည်းထားသော (archived) ဆက်ရှင်များလည်း ပါဝင်သည်။',

  // ── Schedules ──
  // A schedule starts pi with a prompt at set times. Each start is a "run".
  // 'schedules.runs' is a noun: the button that opens the list of past runs, no
  // command and no number. If the noun alone is unclear, say "Run history".
  // 'schedules.runNow' is the command. 'schedules.active' and 'schedules.paused'
  // describe one schedule.
  'schedules.navTitle': 'အချိန်ဇယားများ',
  'schedules.title': 'အချိန်ဇယားများ',
  'schedules.new': 'အချိန်ဇယားအသစ်',
  'schedules.edit': 'တည်းဖြတ်',
  'schedules.delete': 'ဖျက်',
  'schedules.backToSessions': 'Sessions',
  'schedules.loading': 'ဖွင့်နေသည်…',
  'schedules.emptyTitle': 'အချိန်ဇယားမရှိသေးပါ',
  'schedules.emptyHint':
    'pi ကို အချိန်တိုင်းအတိုင်း အလိုအလျောက် လည်ပတ်စေရန် အချိန်ဇယားတစ်ခု ဖန်တီးပါ။',
  'schedules.active': 'ဖွင့်ထား',
  'schedules.paused': 'ခေတ္တရပ်ထားသည်',
  'schedules.next': 'နောက်တစ်ခု',
  'schedules.last': 'နောက်ဆုံး',
  'schedules.runNow': 'ယခုလည်ပတ်ရန်',
  'schedules.starting': 'စတင်နေသည်…',
  'schedules.pause': 'ခေတ္တရပ်',
  'schedules.resume': 'ပြန်လည်စတင်',
  'schedules.runs': 'လည်ပတ်မှုများ',
  'schedules.noRuns': 'လည်ပတ်မှု မရှိသေးပါ',
  'schedules.runError': 'အမှား',
  'schedules.openSession': 'session ဖွင့်ရန်',
  'schedules.runStarted': 'စတင်ပြီး…',
  'schedules.confirmDelete': 'အချိန်ဇယား “{name}” ကို ဖျက်မလား။',
  'schedules.confirmDeleteMessage':
    'အချိန်ဇယားနှင့် ၎င်း၏လည်ပတ်မှုမှတ်တမ်းကို ဖယ်ရှားလိုက်ပါသည်။ ၎င်းက ဖန်တီးပြီးသား session များကို ထားရှိသည်။ ဤလုပ်ဆောင်ချက်ကို ပြန်၍မရနိုင်ပါ။',
  'schedules.editorTitle': 'အချိန်ဇယား တည်းဖြတ်ကိရိယာ',
  'schedules.editTitle': 'အချိန်ဇယား တည်းဖြတ်ရန်',
  'schedules.saving': 'သိမ်းနေသည်…',
  'schedules.deleting': 'ဖျက်နေသည်…',
  'schedules.fieldName': 'အမည်',
  'schedules.namePlaceholder': 'နေ့စဉ် standup အကျဉ်းချုပ်',
  'schedules.fieldInstructions': 'ညွှန်ကြားချက်များ',
  'schedules.instructionsPlaceholder': 'လည်ပတ်မှုတိုင်းတွင် pi က ဘာလုပ်ဆောင်သင့်သနည်း။',
  'schedules.fieldProject': 'ပရောဂျက် လမ်းညွှန်',
  'schedules.projectPlaceholder': '/path/to/project (မူရင်း: home)',
  'schedules.fieldModel': 'မော်ဒယ်',
  'schedules.modelDefault': 'မူရင်း (pi ရွေးချယ်သည်)',
  'schedules.modelClear': 'ရှင်းလင်း',
  'schedules.modelSearch': 'မော်ဒယ်များ ရှာရန်…',
  'schedules.modelNone': 'ကိုက်ညီသော မော်ဒယ် မရှိပါ',
  'schedules.fieldThinking': 'တွေးခေါ်မှု အဆင့်',
  'schedules.thinkingDefault': 'မူရင်း',
  'schedules.fieldFrequency': 'ကြိမ်နှုန်း',
  'schedules.fieldMinute': 'မိနစ် (0–59)',
  'schedules.fieldTime': 'အချိန်',
  'schedules.fieldWeekday': 'ရက်သတ္တပတ်၏နေ့',
  'schedules.fieldCron': 'cron အသုံးအနှုန်း',
  'schedules.cronHint': 'စံ 5-field cron: မိနစ် နာရီ နေ့ လ ရက်သတ္တပတ်၏နေ့',
  'schedules.fieldTimezone': 'အချိန်ဇုန်',
  'schedules.fieldEnabled': 'ဖွင့်ထားသည်',
  'schedules.errNameRequired': 'အမည် လိုအပ်သည်',
  'schedules.errInstructionsRequired': 'ညွှန်ကြားချက်များ လိုအပ်သည်',
  'schedules.errCronRequired': 'cron အသုံးအနှုန်း လိုအပ်သည်',
  'schedules.freq_manual': 'လက်ဖြင့်သာ',
  'schedules.freq_hourly': 'နာရီတိုင်း',
  'schedules.freq_daily': 'နေ့စဉ်',
  'schedules.freq_weekdays': 'အလုပ်ရက်များ',
  'schedules.freq_weekly': 'အပတ်စဉ်',
  'schedules.freq_custom': 'စိတ်ကြိုက် (cron)',
  'schedules.freqManual': 'လက်ဖြင့်သာ',
  'schedules.freqHourlyAt': 'နာရီတိုင်း :{minute} တွင်',
  'schedules.freqDailyAt': 'နေ့စဉ် {time} တွင်',
  'schedules.freqWeekdaysAt': 'အလုပ်ရက်များ {time} တွင်',
  'schedules.freqWeeklyAt': '{day} {time} တွင်',
  'schedules.weekday0': 'တနင်္ဂနွေ',
  'schedules.weekday1': 'တနင်္လာ',
  'schedules.weekday2': 'အင်္ဂါ',
  'schedules.weekday3': 'ဗုဒ္ဓဟူး',
  'schedules.weekday4': 'ကြာသပတေး',
  'schedules.weekday5': 'သောကြာ',
  'schedules.weekday6': 'စနေ',

  // ── Command palette ──
  'palette.listSessions': 'ဆက်ရှင်များ စာရင်းပြ',
  'palette.closeSearch': 'ရှာဖွေမှု ပိတ်',
  'palette.actions': 'လုပ်ဆောင်ချက်များ',
  'palette.newSession': 'ဆက်ရှင်အသစ်',
  'palette.noSessionsFound': 'ဆက်ရှင် မတွေ့ပါ',
  'palette.failedLoadSessions': 'ဆက်ရှင်များ မဖွင့်နိုင်ပါ',

  // ── Session viewer ──
  'session.back': 'ဆက်ရှင်များ',
  'session.toggleTree': 'ဆက်ရှင်သစ်ပင် ပြောင်း',
  'session.new': 'အသစ်',
  'session.thinking': 'စဉ်းစားနေသည်',
  'session.newSession': 'ဆက်ရှင်အသစ် စတင်',
  // The name of a session without a message, which has no other yet.
  'session.unnamed': 'ဆက်ရှင်အသစ်',
  'session.toggleScratchpad': 'မှတ်စုစာရွက် ပြောင်း',
  'session.actions': 'ဆက်ရှင် လုပ်ဆောင်ချက်များ',
  'session.activityView': 'လုပ်ဆောင်မှု',
  'session.activityViewTitle': 'လုပ်ဆောင်မှု မြင်ကွင်း ဖွင့် သို့မဟုတ် ပိတ် ({key})',
  'session.activityViewHelp': '{key} လုပ်ဆောင်မှု မြင်ကွင်း ဖွင့်/ပိတ်',
  'session.loading': 'ဆက်ရှင် ဖွင့်နေ…',
  'session.notFound': 'ဆက်ရှင် မတွေ့ပါ',
  'session.loadFailed': 'ဆက်ရှင် ဖွင့်၍မရပါ',
  'session.missingId': 'ဆက်ရှင် id မရှိ',
  'session.backToSessions': 'ဆက်ရှင်များသို့ ပြန်သွား',
  'session.hideSidebar': 'ဘေးဘားတန်း ဖျောက်',
  'session.closeTree': 'ဆက်ရှင်သစ်ပင် ပိတ်',
  'session.closeSidebar': 'ဘေးဘားတန်း ပိတ်',
  'session.sidebarTabs': 'ဆက်ရှင် ဘေးဘားတန်း',
  'session.projectsTab': 'ပရောဂျက်များ',
  'session.sessionsTab': 'ဆက်ရှင်များ',
  'session.outlineTab': 'ကောက်ကြောင်း',
  'session.projectsStatus': 'ပရောဂျက် {loaded} / {total}',
  'session.searchProjectSessions': 'ပရောဂျက် ဆက်ရှင်များ ရှာဖွေ…',
  'session.sessionsPageStatus': 'ဆက်ရှင် {start}–{end} / {total}',
  'session.previousSessionsPage': 'ယခင် ဆက်ရှင် စာမျက်နှာ',
  'session.nextSessionsPage': 'နောက် ဆက်ရှင် စာမျက်နှာ',
  'session.currentProject': 'လက်ရှိ ပရောဂျက်',
  'session.browsingProject': 'ကြည့်ရှုနေသော ပရောဂျက်',
  'session.switchProject': 'ပရောဂျက် ပြောင်း',
  'session.loadingProjects': 'ပရောဂျက်များ ဖွင့်နေ…',
  'session.projectActive': 'ပရောဂျက်တွင် အလုပ်လုပ်နေသော ဆက်ရှင် ရှိသည်',
  'session.runFinishedUnseen': 'ပြီးဆုံးပြီ — ဖွင့်၍ စစ်ဆေးရန်',
  'session.projectSessions': '{project} ဆက်ရှင်များ',
  'swarm.questions': 'ဤ session က စတင်ခဲ့သော session များမှ မေးခွန်းများ',
  'swarm.position': '{count} ခုအနက် {position}',
  'swarm.recommends': 'pi က အကြံပြုသည်',
  'swarm.ownWords': 'သင့်ကိုယ်ပိုင်စကားဖြင့် ဖြေပါ',
  'swarm.yourAnswer': 'သင့်အဖြေ',
  'swarm.sendAnswer': 'ပို့ရန်',
  'swarm.answerSent': '{name} သို့ ပို့ပြီးပါပြီ',
  'swarm.alreadyAnswered': 'ဤမေးခွန်းကို ဖြေပြီးသားဖြစ်သည်',
  'swarm.answerFailed': 'သင့်အဖြေကို မပို့နိုင်ခဲ့ပါ: {error}',
  'swarm.title': 'Session အုပ်စု (Swarm)',
  'swarm.new': 'swarm အသစ်',
  'swarm.tooOld':
    'ထိုကွန်ပျူတာရှိ pi-web သည် swarm များအတွက် ဗားရှင်းဟောင်းလွန်းသည်။ ဤသည်မှာ သာမန် session တစ်ခုဖြစ်သည်။',
  'swarm.newHint':
    'ဤ session သည် swarm တစ်ခုကို ဦးဆောင်သည်: အလုပ်၏ အစိတ်အပိုင်းများအတွက် အခြား session များကို စတင်နိုင်သည်။ ထိုအတွက် စည်းမျဉ်းများကို သင့်ပထမဆုံး မက်ဆေ့ချ်နှင့်အတူ ပို့ပေးသည်။',
  'swarm.readRules': 'ဖတ်ရန် သို့မဟုတ် ပြောင်းရန်',
  'swarm.rules': 'Swarm စည်းမျဉ်းများ',
  'swarm.rulesLead': 'ဦးဆောင် session အတွက် စည်းမျဉ်းများ',
  'swarm.rulesLeadHint':
    'swarm အသစ်တွင် သင့်ပထမဆုံး မက်ဆေ့ချ်၏ ရှေ့တွင် ထည့်ပေးသည်။ အခြား session တစ်ခုကို မိမိဘာသာ စတင်သော session သည်လည်း ၎င်းတို့ကို ရရှိသည်။',
  'swarm.rulesNode': '၎င်း စတင်သော session များအတွက် စည်းမျဉ်းများ',
  'swarm.rulesNodeHint': 'session တစ်ခုစီ၏ အလုပ်တာဝန် ရှေ့တွင် ထည့်ပေးသည်။',
  'swarm.rulesWords':
    '{names} ကို pi-web က ဖြည့်ပေးသည်။ swarm တစ်ခုသည် စတင်ချိန်က စည်းမျဉ်းများကို ဆက်လက်သုံးသည်။ စာသားတွင် မည်သို့ပင် ရေးထားစေကာမူ ကန့်သတ်ချက်များ အကျုံးဝင်သည်။',
  'swarm.rulesOriginal': 'မူရင်းသို့ ပြန်သွားရန်',
  'swarm.flowTooOld':
    'ဤကွန်ပျူတာရှိ pi-web သည် ပုံဖြင့် ဖော်ပြရန်အတွက် ဗားရှင်းဟောင်းလွန်းသည်။ session များ၏ အခြေအနေကို ကြည့်ရန် ၎င်းကို အပ်ဒိတ်လုပ်ပါ။',
  'swarm.flow': 'Swarm ကို ပုံဖြင့် ဖော်ပြချက်',
  'swarm.showFlow': 'Swarm ကို ပုံဖြင့် ပြရန်',
  'swarm.you': 'သင်',
  'swarm.stateNeeds': 'သင့်ကို စောင့်နေသည်',
  'swarm.stateWorking': 'အလုပ်လုပ်နေသည်',
  'swarm.stateWaits': '၎င်း၏ session များကို စောင့်နေသည်',
  'swarm.stateHeld': 'နေရာလွတ်ကို စောင့်နေသည်',
  'swarm.stateFailed': 'မအောင်မြင်ပါ',
  'swarm.stateStopped': 'ရပ်ထားသည်',
  'swarm.stateDone': 'ပြီးပါပြီ',
  'swarm.done': '{count} ခု ပြီးပါပြီ',
  'swarm.sessionsOf': 'session {max} ခုအနက် {count} ခု',
  'swarm.pause': 'Swarm ကို ခဏရပ်ရန်',
  'swarm.resume': 'Swarm ကို ဆက်လုပ်ရန်',
  'swarm.paused': 'ခဏရပ်ထားသည်',
  'swarm.stopAll': 'session အားလုံးကို ရပ်ရန်…',
  'swarm.stop': 'အားလုံးရပ်ရန်',
  'swarm.stopNow': 'ယခုရပ်ရန်',
  'swarm.stopTitle': '“{name}” ၏ session အားလုံးကို ရပ်မလား။',
  'swarm.stopMessage':
    'အလုပ်လုပ်နေသော session များသည် command တစ်ခု လုပ်ဆောင်နေဆဲဖြစ်လျှင်ပင် ချက်ချင်းရပ်သွားမည်ဖြစ်ပြီး swarm ကို သင် ဆက်မလုပ်မချင်း မည်သည့်အရာမျှ စတင်မည်မဟုတ်ပါ။ မည်သည့်အရာကိုမျှ မဖျက်ပါ။ “Swarm ကို ခဏရပ်ရန်” ကမူ အဆင့်တစ်ခုစီ ပြီးဆုံးသည်အထိ စောင့်ပေးသည်။',
  'swarm.pausing': 'ခဏရပ်နေသည်',
  'swarm.pausingWhy':
    'ဤ session များသည် လက်ရှိအဆင့်ကို အပြီးသတ်နေသည်။ အခြားမည်သည့်အရာမျှ စတင်မည်မဟုတ်ပါ။',
  'swarm.pausedSafe': 'ခဏရပ်ထားသည်။ စိတ်ချစွာ ထွက်ခွာနိုင်ပါသည်။',
  'swarm.pausedWhy':
    'swarm ကို သင် ဆက်မလုပ်မချင်း မက်ဆေ့ချ်များ စောင့်နေမည်ဖြစ်ပြီး သင့်မက်ဆေ့ချ်များလည်း အပါအဝင်ဖြစ်သည်။',
  'swarm.pausedQuestions':
    'သင့်အတွက် မေးခွန်းများ: {count}။ swarm ကို ဆက်လုပ်ပြီးမှ ၎င်းတို့ကို ဖြေပါ။',
  'swarm.pauseTooOld':
    'ထိုကွန်ပျူတာရှိ pi-web သည် ဤလုပ်ဆောင်ချက်အတွက် ဗားရှင်းဟောင်းလွန်းသည်။ မည်သည့်အရာကိုမျှ ခဏရပ်ခြင်း သို့မဟုတ် ရပ်ခြင်း မပြုခဲ့ပါ။',
  'swarm.pausedHere': 'ဤကွန်ပျူတာတွင် ခေတ္တရပ်ထားသည်',
  'swarm.pausedAway':
    'ခေတ္တရပ်ခြင်းသည် အခြားစက်များရှိ session အားလုံးသို့ မရောက်ခဲ့ပါ။ ထို session များသည် သင် ရပ်တန့်သည်အထိ ဆက်လက်လုပ်ဆောင်နေမည်။',
  'swarm.pausedUnknown':
    'ဤ session များသည် တုံ့ပြန်မှုမရှိပါ၊ သို့သော် အလုပ်လုပ်နေဆဲ ဖြစ်နိုင်သည်: {names}။',
  'swarm.stateIdle': 'အလုပ်မလုပ်နေပါ',
  'swarm.stateOffline': 'စက်က တုံ့ပြန်မှုမရှိပါ',
  'swarm.pausedJobs': 'နောက်ခံတွင် လုပ်ဆောင်နေဆဲ ပရိုဂရမ်များ: {count} ခု။',
  'swarm.held': 'ဤကွန်ပျူတာတွင် နေရာလွတ်ရန် စောင့်နေသည်',
  'swarm.heldTitle': 'ဤကွန်ပျူတာတွင် နေရာလွတ်ရန် စောင့်နေသည်',
  'swarm.noRoomRunning':
    'swarm များ၏ session {have} ခု အလုပ်လုပ်နေပြီး {limit} ခုအထိသာ ခွင့်ပြုထားသည်။',
  'swarm.noRoomMemory': 'မှတ်ဉာဏ် {have} GB လွတ်နေပြီး {limit} GB လိုအပ်သည်။',
  'swarm.noRoomDisk': 'ဒစ်ခ်တွင် {have} GB လွတ်နေပြီး {limit} GB လိုအပ်သည်။',
  'swarm.noRoomLoad':
    'ပရိုဆက်ဆာ အလုပ်များနေသည်: core တစ်ခုစီအတွက် {have} ဖြစ်ပြီး ကန့်သတ်ချက်မှာ {limit} ဖြစ်သည်။',
  'swarm.lookedAt': '{time} တွင် တိုင်းတာထားသည်။',
  'swarm.roomSoon': 'ယခု နေရာလွတ်ရှိပါပြီ။ ၎င်းတို့ တစ်ခုပြီးတစ်ခု စတင်မည်။',
  'swarm.startAnyway': 'မည်သို့ပင်ဖြစ်စေ စတင်ရန်',
  'swarm.limits': 'ဤကွန်ပျူတာတွင် နေရာလွတ်ရှိသည်ဟု သတ်မှတ်ချိန်',
  'swarm.limitsHint':
    'အခြား session တစ်ခုက စတင်သော session သည် ဤအချက်အားလုံး ပြည့်စုံသည်အထိ စောင့်သည်။ 0 ထားလျှင် ထိုစစ်ဆေးမှုကို ပိတ်သည်။',
  'swarm.limitRunning': 'တစ်ချိန်တည်း အလုပ်လုပ်နေသော session အများဆုံး အရေအတွက်',
  'swarm.limitMemory': 'လွတ်နေသော မှတ်ဉာဏ် အနည်းဆုံး (GB)',
  'swarm.limitDisk': 'လွတ်နေသော ဒစ်ခ်နေရာ အနည်းဆုံး (GB)',
  'swarm.limitLoad': 'core တစ်ခုစီအတွက် ပရိုဆက်ဆာ ဝန်အား၊ ဤပမာဏအောက်',
  'swarm.reportsWait': 'ဤ swarm ၏ အစီရင်ခံမှုများသည် သင့်ကို စောင့်နေသည်',
  'swarm.reportsWaitWhy':
    'ဤ swarm တွင် သင် နောက်ဆုံး ရေးခဲ့ပြီးနောက် အစီရင်ခံမှုများကြောင့် အလုပ်လုပ်ခြင်း {runs} ကြိမ် စတင်ခဲ့သည်။ ယခု စောင့်နေသည်: {count} ခု။ သင် ခလုတ်ကို နှိပ်သည့်အခါ သို့မဟုတ် မက်ဆေ့ချ် ရေးသည့်အခါ ၎င်းတို့ ဆက်သွားမည်။',
  'swarm.goOn': 'ဆက်သွားရန်',
  'swarm.reports': 'ဦးဆောင် session သို့ အစီရင်ခံမှုများ…',
  'swarm.reportsTitle': '“{name}” သို့ အစီရင်ခံမှုများ',
  'swarm.reportsOn':
    'ဖွင့်ထားလျှင်: ဤ swarm ၏ session တစ်ခု ပြီးဆုံးသည့်အခါ ၎င်း၏ နောက်ဆုံးအဖြေကို ၎င်းအား စတင်ခဲ့သော session သို့ ပို့ပေးသည်။ အစီရင်ခံမှုတစ်ခုစီသည် ထို session ကို တစ်ကြိမ် အလုပ်လုပ်စေပြီး token များ ကုန်ကျသည်။ ပိတ်ထားလျှင်လည်း စောင့်နေပြီးသား အစီရင်ခံမှုသည် ရောက်လာဦးမည်။',
  'swarm.reportsOff':
    'ပိတ်ထားသည်: ဤ swarm ရှိ session တစ်ခု ပြီးဆုံးသည့်အခါ မည်သူ့ကိုမျှ အသိမပေးပါ။ အစီရင်ခံမှုများကို ဖွင့်ထားပါက ၎င်း၏ နောက်ဆုံးအဖြေကို ၎င်းအား စတင်ခဲ့သော session သို့ ပို့ပေးသည်။ အစီရင်ခံမှုတစ်ခုစီသည် ထို session ကို တစ်ကြိမ် အလုပ်လုပ်စေပြီး token များ ကုန်ကျသည်။',
  'swarm.reportsTurnOff': 'ပိတ်ရန်',
  'swarm.reportsTurnOn': 'ဖွင့်ရန်',
  'swarm.lead': 'swarm တစ်ခုကို ဦးဆောင်သည်',
  'swarm.idleOne': '1 ခု အားနေသည်',
  'swarm.idle': '{count} ခု အားနေသည်',
  'session.searchOutline': 'ကောက်ကြောင်းတွင် ရှာဖွေ…',
  'session.projectUnavailable': 'ဤဆက်ရှင်တွင် ပရောဂျက် ဖိုင်တွဲ မရှိပါ။',
  'session.noProjectSessions': 'ဤပရောဂျက်တွင် ဆက်ရှင် မတွေ့ပါ။',
  'session.noMatchingProjectSessions': 'ကိုက်ညီသော ဆက်ရှင် မတွေ့ပါ။',
  'session.filterDefault': 'မူရင်း',
  'session.filterNoTools': 'ကိရိယာမပါ',
  'session.filterUser': 'အသုံးပြုသူ',
  'session.filterLabeled': 'အညွှန်းတပ်ထား',
  'session.filterAll': 'အားလုံး',
  'session.filterDefaultTitle': 'ဆက်တင် ထည့်သွင်းမှုများ ဖျောက်',
  'session.filterNoToolsTitle': 'မူရင်း မှ ကိရိယာရလဒ်များ နုတ်',
  'session.filterUserTitle': 'အသုံးပြုသူ မက်ဆေ့ချ်များသာ',
  'session.filterLabeledTitle': 'အညွှန်းတပ် ထည့်သွင်းမှုများသာ',
  'session.filterAllTitle': 'အားလုံး ပြ',
  'session.resizeTree': 'ဆက်ရှင်သစ်ပင် ဘေးဘားတန်း အရွယ်ပြောင်း',
  'session.labelEntry': 'Add or edit label',
  'session.copyMessage': 'မက်ဆေ့ဂျ် ကူးယူ',
  'session.fromSession': '“{name}” ဆက်ရှင်မှ ပို့ထားသည်',
  'session.labelInput': 'Label',
  'session.removeLabel': 'Remove label',
  'session.labelPrompt': 'Label (empty to remove):',
  'session.confirmForkTitle': 'ဤမက်ဆေ့ချ်မှ ခွဲထွက်မလား။',
  'session.confirmForkMessage':
    'ဤမက်ဆေ့ချ်အထိနှင့် အပါအဝင် စကားပြောမှုနှင့်အတူ session အသစ်တစ်ခု ပွင့်လာသည်။ ဤ session သည် မူလအတိုင်း ဆက်ရှိနေသည်။',
  'session.earlierMessages': 'အစောပိုင်း မက်ဆေ့ချ်များ',
  'session.showingLatestMessages': 'မက်ဆေ့ချ် {total} ခုထဲမှ နောက်ဆုံး {shown} ခု ပြနေသည်။',
  'session.loadEarlierCount': 'အစောပိုင်း {count} ခု ဖွင့်ရန်',
  'session.loadingEarlier': 'ဖွင့်နေသည်…',
  'session.loadEarlierFailed': 'ဖွင့်မရပါ: {error}',
  'session.outlineLoadFailed': 'ဤစာများ ဖွင့်၍မရပါ: {error}',
  'session.labelSaveFailed': 'Failed to save label',
  'session.labelBlocked': 'pi ရေးနေဆဲ ဖြစ်သည်။ ပြီးသွားမှ အညွှန်း သတ်မှတ်ပါ။',

  // ── Session command menu ──
  'menu.searchSessions': 'ဆက်ရှင်များ ရှာဖွေ',
  'menu.rename': 'အမည်ပြောင်း',
  'menu.fork': 'Fork',
  'menu.clone': 'Clone',
  'menu.resumeTerminal': 'Terminal မှ ဆက်လုပ်',
  'menu.diff': 'Diff',
  'menu.modelUsage': 'မော်ဒယ် အသုံးပြုမှု',
  'menu.renamePrompt': 'ဆက်ရှင် အမည်ပြောင်းရန်',
  'menu.renamed': 'အမည်ပြောင်းပြီးပါပြီ',
  'menu.forkFailed': 'Fork မအောင်မြင်ပါ',
  'menu.noUserMessagesToFork': 'Fork လုပ်ရန် အသုံးပြုသူ မက်ဆေ့ဂျ်မရှိပါ',
  'menu.loadMessagesFailed': 'မက်ဆေ့ဂျ်များ ဖွင့်၍မရပါ',
  'menu.cloneFailed': 'Clone မအောင်မြင်ပါ',
  'menu.notImplemented': 'မလုပ်ဆောင်ရသေးပါ',

  // ── Sidebar row actions + archive ──
  'sidebar.archive': 'မော်ကွန်း',
  'sidebar.archiveAction': 'မော်ကွန်းတင်မည်',
  'sidebar.unarchive': 'မော်ကွန်းမှ ပြန်ထုတ်မည်',
  'sidebar.rename': 'အမည်ပြောင်းမည်',
  'sidebar.delete': 'ဖျက်မည်…',
  'sidebar.moreActions': 'နောက်ထပ် လုပ်ဆောင်ချက်များ',
  'sidebar.hideProject': 'ဖျောက်မည်',
  'sidebar.showProject': 'ပြမည်',
  'sidebar.undo': 'နောက်ပြန်ပြင်မည်',
  'sidebar.projectHidden': '“{name}” ကို ဖျောက်ထားသည်။',
  'sidebar.projectHiddenLater': 'အခြားပရောဂျက်တစ်ခုကို ဖွင့်သည့်အခါ “{name}” ကို ဖျောက်လိုက်ပါမည်။',
  'sidebar.hiddenKeepsAll': 'မည်သည့်အရာကိုမျှ မဖျက်ပါ။',
  'sidebar.hiddenKeepsRunning': '၎င်းအတွင်း လုပ်ဆောင်နေသည်များ ဆက်လက်လုပ်ဆောင်နေမည်။',
  'sidebar.hideTooOld':
    'ထိုကွန်ပျူတာရှိ pi-web သည် ဟောင်းလွန်းသဖြင့် ပရောဂျက်ကို ဤနေရာတွင် ဖျောက်၍ မရပါ။ ၎င်းကို အရင် အပ်ဒိတ်လုပ်ပါ။',
  'sidebar.hiddenOne': 'ဖျောက်ထားသော ပရောဂျက် 1 ခု',
  'sidebar.hiddenCount': 'ဖျောက်ထားသော ပရောဂျက် {count} ခု',
  'sidebar.hiddenMark': 'ဖျောက်ထားသည်။ ၎င်း၏ ဆက်ရှင်တစ်ခု ဖွင့်ထားစဉ် ပြထားသည်။',
  'sidebar.archived': 'မော်ကွန်းတင်ပြီး',
  'sidebar.unarchived': 'မော်ကွန်းမှ ပြန်လည်ရယူပြီး',
  'sidebar.deleted': 'ဖျက်လိုက်ပြီ',
  'sidebar.actionFailed': 'လုပ်ဆောင်ချက် မအောင်မြင်ပါ',
  'sidebar.someFailed': 'ဆက်ရှင် {total} ခုအနက် {failed} ခုကို ပြောင်းလဲ၍ မရပါ',
  'sidebar.confirmDeleteTitle': '“{name}” ကို ဖျက်မည်လား?',
  'sidebar.confirmDeleteSession':
    'ဆက်ရှင်နှင့် ၎င်း၏ စကားဝိုင်းတစ်ခုလုံးကို အပြီးအပိုင် ဖယ်ရှားလိုက်ပါမည်။ ၎င်းကို ပြန်ဖျက်၍ မရနိုင်ပါ။',
  'sidebar.confirmDeleteProject':
    'ဤပရောဂျက်ရှိ ဆက်ရှင်တိုင်းကို အပြီးအပိုင် ဖယ်ရှားလိုက်ပါမည်။ ၎င်းကို ပြန်ဖျက်၍ မရနိုင်ပါ။',
  'sidebar.archiveLoading': 'မော်ကွန်း ဖွင့်နေသည်…',
  'sidebar.archiveLoadFailed': 'မော်ကွန်း ဖွင့်၍ မရပါ',
  'sidebar.archiveEmpty': 'မည်သည့်အရာမှ မော်ကွန်းမတင်ရသေးပါ။',
  'sidebar.noProject': '(ပရောဂျက် မရှိ)',

  // ── Diff review modal ──
  'diff.title': 'Diff',
  'diff.loading': 'diff ကို တင်နေသည်…',
  'diff.timeout': 'Diff အချိန်ကုန်သွားသည် — ထပ်မံကြိုးစားပါ။',
  'diff.empty': 'commit မလုပ်ရသေးသော ပြောင်းလဲမှုများ မရှိပါ',
  'diff.notRepo': 'git repository မဟုတ်ပါ',
  'diff.changes': 'ပြောင်းလဲမှုများ',
  'diff.split': 'ကော်လံနှစ်ခု',
  'diff.unified': 'ကော်လံတစ်ခု',
  'diff.more': 'နောက်ထပ်',
  'diff.commentPlaceholder': 'မှတ်ချက်ရေးပါ…',
  'diff.save': 'သိမ်းဆည်းရန်',
  'diff.cancel': 'ပယ်ဖျက်ရန်',
  'diff.delete': 'ဖျက်ရန်',
  'diff.edit': 'တည်းဖြတ်ရန်',
  'diff.sendOne': 'မှတ်ချက် 1 ခု ပို့ရန်',
  'diff.sendMany': 'မှတ်ချက် {count} ခု ပို့ရန်',
  'diff.reviewSubmitted': 'သုံးသပ်ချက်ကို စကားပြောခန်းသို့ ထည့်ပြီးပါပြီ',
  'diff.saveFailed': 'မှတ်ချက် သိမ်းဆည်း၍ မရပါ',
  'diff.savingComment': 'မှတ်ချက်ကို သိမ်းဆည်းနေသည်…',
  'diff.line': 'လိုင်း {line}',
  'diff.lines': 'လိုင်း {start} မှ {end} အထိ',
  // Beside the line numbers of a comment on the version before the change.
  'diff.oldVersion': 'မပြောင်းလဲမီ',
  'diff.draft': 'မူကြမ်း',
  'diff.finishDrafts': 'သင့်မူကြမ်းကို ဦးစွာ သိမ်းဆည်းပါ သို့မဟုတ် ပယ်ဖျက်ပါ',
  'diff.commentsFailed': 'သင် သိမ်းဆည်းထားသော မှတ်ချက်များကို တင်၍ မရပါ။',
  'diff.savedComments': 'သိမ်းဆည်းထားသော မှတ်ချက်များ',
  'diff.strandedComments': 'ပြောင်းလဲမှုများ ပြင်ပရှိ မှတ်ချက်များ ({count})',
  'diff.truncated': 'diff အလွန်ကြီးသောကြောင့် ပြောင်းလဲထားသော ဖိုင်အားလုံးကို မပြနိုင်ပါ။',
  'diff.explainFile': 'ဖိုင်ကို ရှင်းပြရန်',
  'diff.explainLines': 'မှတ်ထားသော လိုင်းများကို ရှင်းပြရန်',
  'diff.explainHint':
    'ဖိုင်၏ အစိတ်အပိုင်းတစ်ခုကို ရှင်းပြစေရန် လိုင်းနံပါတ်များကို မှတ်ပါ။ ရှင်းပြရန် ကို နှိပ်ပါက ကုဒ်ကို မော်ဒယ်ထံ ပေးပို့ပါသည်။',
  'diff.explainSends': 'ရှင်းပြရန် ကို နှိပ်ပါက ကုဒ်ကို မော်ဒယ်ထံ ပေးပို့ပါသည်။',
  'diff.explanation': 'ရှင်းလင်းချက်',
  'diff.lineExplanation': 'မှတ်ထားသော လိုင်းများ၏ ရှင်းလင်းချက်',
  'diff.explaining': 'မော်ဒယ်ကို မေးနေသည်…',
  'diff.explainTooLarge':
    'တစ်ကြိမ်တည်း ရှင်းပြရန် ကုဒ် များလွန်းနေသည်။ လိုင်းအနည်းငယ်ကိုသာ မှတ်ပြီး ထပ်မံကြိုးစားပါ။',
  'diff.explainUnavailable':
    'ဤရွေးချယ်မှုတွင် စာသား မရှိပါ သို့မဟုတ် ဖိုင်တွင် လျှို့ဝှက်အချက်အလက်များ ပါဝင်နေနိုင်ပါသည်။',
  'diff.showExplanation': 'ရှင်းလင်းချက်ကို ပြရန်',
  'diff.explainFailed':
    'ရှင်းလင်းချက် ရယူ၍ မရပါ။ ထပ်မံကြိုးစားနိုင်သည် သို့မဟုတ် ဆက်တင်များတွင် မော်ဒယ်ကို ပြောင်းနိုင်ပါသည်။',
  'diff.explanationStale': 'ဤရှင်းလင်းချက်ကို ပြုလုပ်ပြီးနောက် diff ပြောင်းလဲသွားပါသည်။',
  // Between two changes. A click shows these lines.
  'diff.unchangedLine': 'မပြောင်းလဲသော လိုင်း 1 ကြောင်း',
  'diff.unchangedLines': 'မပြောင်းလဲသော လိုင်း {count} ကြောင်း',
  'diff.unfold': 'ဤလိုင်းများကို ပြရန်',
  'diff.unfoldChanged':
    'ဤဖိုင်သည် ယခုအတောအတွင်း ပြောင်းလဲသွားပါပြီ။ ဝင်းဒိုးကို ပိတ်ပြီး ပြန်ဖွင့်ပါ။',
  'diff.unfoldFailed': 'ဤဖိုင်၏ အခြားလိုင်းများကို ပြ၍ မရပါ။',
  'diff.collapseAll': 'အားလုံး ပြန်ခေါက်',
  'diff.expandAll': 'အားလုံး ဖြန့်ပြ',
  'diff.collapseFile': 'ဖိုင်ကို ပြန်ခေါက်',
  'diff.expandFile': 'ဖိုင်ကို ဖြန့်ပြ',
  'diff.allInOne': 'ဖိုင်အားလုံးကို စာမျက်နှာတစ်ခုတည်းတွင် ပြရန်',
  'diff.files': 'ပြောင်းလဲထားသော ဖိုင်များ',
  // "Seen" marks a file the user has finished reading.
  'diff.seenCount': '{total} ခုအနက် {seen} ခု ကြည့်ပြီး',
  'diff.lessImportant': 'အရေးကြီးမှု နည်းနိုင်သည်',
  'diff.markSeen': 'ကြည့်ပြီး: {file}',
  'diff.commentCount': 'မှတ်ချက်များ: {count}',
  'diff.backToList': 'စာရင်းသို့ ပြန်သွားရန်',
  'diff.previousFile': 'ယခင်ဖိုင်',
  'diff.nextFile': 'နောက်ဖိုင်',
  'diff.seenNext': 'ကြည့်ပြီး၊ နောက်ဖိုင်',
  'diff.done': 'ပြီးပါပြီ',
  'diff.markAsSeen': 'ကြည့်ပြီးအဖြစ် မှတ်ရန်',
  'diff.markAsNotSeen': 'မကြည့်ရသေးအဖြစ် မှတ်ရန်',
  'diff.nextChange': 'နောက်ပြောင်းလဲမှု',
  'diff.previousChange': 'ယခင်ပြောင်းလဲမှု',
  'diff.changePosition': 'ပြောင်းလဲမှု {total} ခုအနက် {current}',
  // What happened to the file.
  'diff.typeChanged': 'ပြောင်းလဲထားသည်',
  'diff.typeNew': 'အသစ်',
  'diff.typeDeleted': 'ဖျက်ထားသည်',
  'diff.typeRenamed': 'အမည်ပြောင်းထားသည်',
  'diff.renamedOnly': '{path} မှ အမည်ပြောင်းထားသည်။ အကြောင်းအရာမှာ အတူတူပင်ဖြစ်သည်။',
  'diff.nowExecutable':
    'အကြောင်းအရာ မပြောင်းလဲပါ၊ သို့သော် ယခု ဖိုင်ကို ပရိုဂရမ်အဖြစ် run နိုင်ပါပြီ။',
  'diff.notExecutable': 'အကြောင်းအရာ မပြောင်းလဲပါ၊ သို့သော် ဖိုင်ကို ပရိုဂရမ်အဖြစ် run ၍ မရတော့ပါ။',
  'diff.noText': 'ဤဖိုင်သည် binary ဖိုင် သို့မဟုတ် ဖိုင်အလွတ် ဖြစ်သောကြောင့် ပြသရန် စာသား မရှိပါ။',

  // ── Terminal ──
  'terminal.title': 'တာမီနယ်',
  'terminal.tab': 'ရှဲလ် {number}',
  'terminal.new': 'Terminal အသစ်',
  'terminal.end': 'Terminal ကို အဆုံးသတ်ရန်',
  'terminal.endTitle': 'Shell {number} ကို အဆုံးသတ်မလား။',
  'terminal.endMessage':
    'ဤလုပ်ဆောင်ချက်သည် shell နှင့် ၎င်းထဲတွင် လုပ်ဆောင်နေသော ပရိုဂရမ်ကို ရပ်တန့်စေသည်။',
  'terminal.endFailed': 'Terminal ကို အဆုံးသတ်၍ မရပါ: {error}',
  'terminal.hide': 'Terminal ကို ဖျောက်ထားရန် (ဆက်လက် လုပ်ဆောင်နေမည်)',
  'terminal.maximize': 'အရွယ်အစား အပြည့်',
  'terminal.restore': 'ပိုသေးအောင် ပြရန်',
  'terminal.resize': 'Terminal အရွယ်အစား ပြောင်းရန်',
  'terminal.addToChat': 'Chat ထဲသို့ ထည့်ရန်',
  'terminal.selectHint': 'စာသား ရွေးရန် စကားလုံးတစ်လုံးကို ဖိထားပါ။',
  'terminal.copy': 'ကူးယူရန်',
  'terminal.paste': 'ကူးထည့်ရန်',
  'terminal.pasteBlocked': 'ဘရောက်ဇာက clipboard ကို ဖတ်ခွင့် မပြုပါ။',
  'terminal.keys': 'အပိုခလုတ်များ',
  'terminal.left': 'ဘယ်ဘက် မြှားခလုတ်',
  'terminal.right': 'ညာဘက် မြှားခလုတ်',
  'terminal.up': 'အပေါ် မြှားခလုတ်',
  'terminal.down': 'အောက် မြှားခလုတ်',
  'terminal.empty': '{folder} တွင် လုပ်ဆောင်နေသော terminal မရှိပါ။',
  'terminal.noOutput': 'Output မရှိသေးပါ။',
  'terminal.reconnecting': 'ချိတ်ဆက်မှု ပြတ်တောက်သွားသည်။ ပြန်လည် ချိတ်ဆက်နေသည်…',
  'terminal.otherWindow': 'အခြား ဝင်းဒိုးတစ်ခုအတွက် အရွယ်အစား ချိန်ထားသည်။',
  'terminal.useThisSize': 'ဤဝင်းဒိုးနှင့် အံကိုက် ချိန်ရန်',
  'terminal.endedAway': 'ဤ terminal အဆုံးသတ်သွားပါပြီ။',
  'terminal.endedEarly': 'Shell သည် စတင်ပြီးပြီးချင်း အဆုံးသတ်သွားသည် (ကုဒ် {code})။',
  'terminal.loadFailed': 'Terminal ကို ဖွင့်၍ မရပါ။',
  'terminal.tryAgain': 'ထပ်ကြိုးစားရန်',
  'terminal.startFailed': 'Terminal ကို စတင်၍ မရပါ: {error}',
  'terminal.noFolder': '{folder} folder မရှိပါ။',
  'terminal.limit':
    'Terminal {count} ခု လုပ်ဆောင်နေပြီး ၎င်းသည် ကန့်သတ်ချက် ဖြစ်သည်။ တစ်ခုကို အရင် အဆုံးသတ်ပါ။ ၎င်းတို့ ရှိသောနေရာများ: {folders}',
  'terminal.openLinkTitle': 'ဤလင့်ခ်ကို ဖွင့်မလား။',
  'terminal.openLink': 'ဖွင့်ရန်',

  // ── Right sidebar ──
  'sidebar.scratchpad': 'မှတ်စုစာရွက်',
  'sidebar.annotations': 'မှတ်ချက်များ',
  'sidebar.artifacts': 'အာတိဖက်များ',

  // Words inside the file editor (CodeMirror): its search panel and diff.
  'codeEditor.find': 'ရှာရန်',
  'codeEditor.replace': 'အစားထိုးရန်',
  'codeEditor.next': 'နောက်တစ်ခု',
  'codeEditor.previous': 'ယခင်တစ်ခု',
  'codeEditor.all': 'အားလုံး',
  'codeEditor.matchCase': 'စာလုံးအကြီးအသေး ကိုက်ညီရန်',
  'codeEditor.regexp': 'ပုံမှန်ဖော်ပြချက်',
  'codeEditor.byWord': 'စကားလုံးအလိုက်',
  'codeEditor.replaceOne': 'အစားထိုးရန်',
  'codeEditor.replaceAll': 'အားလုံး အစားထိုးရန်',
  'codeEditor.close': 'ပိတ်ရန်',
  'codeEditor.goToLine': 'စာကြောင်းသို့ သွားရန်',
  'codeEditor.go': 'သွားရန်',
  'codeEditor.currentMatch': 'လက်ရှိ ကိုက်ညီမှု',
  'codeEditor.onLine': 'စာကြောင်းပေါ်တွင်',
  'codeEditor.replacedMatches': 'ကိုက်ညီမှု {count} ခုကို အစားထိုးပြီးပါပြီ',
  'codeEditor.replacedMatchOnLine': 'စာကြောင်း {line} ရှိ ကိုက်ညီမှုကို အစားထိုးပြီးပါပြီ',
  'codeEditor.unchangedLines': 'မပြောင်းလဲသော စာကြောင်း {count} ကြောင်း',
  'codeEditor.moreLines': 'နောက်ထပ် စာကြောင်း {count} ကြောင်း',
  'codeEditor.controlCharacter': 'ထိန်းချုပ်စာလုံး',
  'codeEditor.selectionDeleted': 'ရွေးထားသည်ကို ဖျက်ပြီးပါပြီ',
  'codeEditor.foldedCode': 'ခေါက်ထားသော ကုဒ်',
  'codeEditor.unfold': 'ဖြန့်ရန်',
  'codeEditor.to': 'မှ',
  'projectFiles.title': 'ဖိုင်များ',
  'projectFiles.all': 'ဖိုင်အားလုံး',
  'projectFiles.changes': 'ပြောင်းလဲမှုများ',
  'projectFiles.changedFiles': 'ပြောင်းလဲထားသော ဖိုင်များ',
  'projectFiles.root': 'ဆက်ရှင် ဖိုင်တွဲ',
  'projectFiles.search': 'ဖိုင်အမည်နှင့် လမ်းကြောင်းများကို ရှာရန်',
  'projectFiles.results': 'ရှာဖွေမှု ရလဒ်များ',
  'projectFiles.ignored': 'လျစ်လျူရှုထားသော ဖိုင်များကို ပြရန်',
  'projectFiles.refresh': 'ဖိုင်များကို ပြန်လည်စတင်ရန်',
  'projectFiles.review': 'diff ကို စစ်ဆေးရန်',
  'projectFiles.preview': 'ဖတ်ရန်သာဖြစ်သော ဖိုင်အကြောင်းအရာ',
  'projectFiles.loading': 'ဖိုင်များကို ဖွင့်နေသည်…',
  'projectFiles.limited':
    'ဖိုင်အချို့ကိုသာ ပြထားသည်။ ဖိုင်တွဲတစ်ခုကို ဖွင့်ပါ သို့မဟုတ် ရှာဖွေမှုကို ပိုတိကျအောင် ပြုလုပ်ပါ။',
  'projectFiles.noMatches': 'ကိုက်ညီသော ဖိုင် မရှိပါ။',
  'projectFiles.emptyFolder': 'ဤဖိုင်တွဲတွင် ပြရန် ဖိုင်မရှိပါ။',
  'projectFiles.emptyFile': 'ဤဖိုင်သည် ဗလာဖြစ်နေသည်။',
  'projectFiles.listError': 'ဖိုင်စာရင်းကို မရယူနိုင်ပါ။ ပြန်လည်စတင်ကြည့်ပါ။',
  'projectFiles.previewError':
    'ဤဖိုင်ကို ဖွင့်၍မရပါ။ ရွှေ့ထားခြင်း သို့မဟုတ် ဖယ်ရှားထားခြင်း ဖြစ်နိုင်သည်။',
  'projectFiles.deleted': 'ဤဖိုင်ကို ဖျက်ထားသည်။ ဖယ်ရှားထားသည်များကို ကြည့်ရန် diff ကို စစ်ဆေးပါ။',
  'projectFiles.large': '1 MiB ထက်ကြီးသော ဖိုင်များကို အစမ်းကြည့်၍ မရပါ။',
  'projectFiles.binary': 'ဤနေရာတွင် စာသားဖိုင်များကိုသာ ပြနိုင်သည်။',
  'projectFiles.sensitive':
    'ဤဖိုင်တွင် အထောက်အထား အချက်အလက်များ (credentials) ပါဝင်နိုင်သဖြင့် အကြောင်းအရာကို မပြထားပါ။',
  'projectFiles.modified': 'ပြင်ဆင်ထားသည်',
  'projectFiles.conflict': 'ကွဲလွဲမှု',
  'projectFiles.staged': 'Stage လုပ်ထားသည်',
  'projectFiles.unstaged': 'Stage မလုပ်ရသေးပါ',
  'projectFiles.editedHere': 'ဤဆက်ရှင်တွင် တည်းဖြတ်ထားသည်',
  'projectFiles.edit': 'တည်းဖြတ်ရန်',
  'projectFiles.resumeEdit': 'ဆက်လက် တည်းဖြတ်ရန်',
  'projectFiles.editorInput': 'ဖိုင်အကြောင်းအရာ',
  'projectFiles.editUnchanged': 'မသိမ်းရသေးသော ပြောင်းလဲမှု မရှိပါ',
  'projectFiles.drafts': 'မသိမ်းရသေးသော မူကြမ်းများ',
  'projectFiles.unsavedDraft': 'မသိမ်းရသေးသော မူကြမ်း',
  'projectFiles.draftRestored': 'မူကြမ်းကို ပြန်လည်ရယူပြီးပါပြီ',
  'projectFiles.saving': 'သိမ်းနေသည်…',
  'projectFiles.editSaved': 'ဒစ်ခ်တွင် သိမ်းပြီးပါပြီ',
  'projectFiles.changedAfterSave':
    'သိမ်းဆည်းပြီးနောက် ဤဖိုင်သည် ထပ်မံပြောင်းလဲသွားသည်။ ပြောင်းလဲမှုကို ကြည့်ရန် အစမ်းကြည့်ရှုမှုကို ပြန်လည်စတင်ပါ။',
  'projectFiles.saveError':
    'သိမ်းဆည်းမှုကို အတည်မပြုနိုင်ပါ။ သင့်စာသားသည် ဤနေရာတွင် ရှိနေဆဲဖြစ်သည်။',
  'projectFiles.editTooLarge': '1 MiB ထက်ကြီးသော ဖိုင်များကို သိမ်း၍ မရပါ။',
  'projectFiles.editUnavailable':
    'ဤဖိုင်ကို ဤနေရာတွင် သိမ်း၍ မရတော့ပါ။ သင့်မူကြမ်းကို ကူးယူနိုင်ပါသေးသည်။',
  'projectFiles.draftUnavailable':
    'ဤဘရောက်ဇာသည် သင့်မူကြမ်းကို မသိမ်းထားနိုင်ပါ။ မထွက်ခွာမီ သင့်စာသားကို သိမ်းပါ သို့မဟုတ် ကူးယူပါ။',
  'projectFiles.editConflict':
    'ဒစ်ခ်ပေါ်ရှိ ဖိုင် ပြောင်းလဲသွားသည်။ သင့်မူကြမ်းသည် ဤနေရာတွင် ရှိနေဆဲဖြစ်သည်။',
  'projectFiles.viewDisk': 'ဒစ်ခ်ပေါ်ရှိ ဗားရှင်းကို ကြည့်ရန်',
  'projectFiles.overwriteDisk': 'ဒစ်ခ်ပေါ်ရှိ ဗားရှင်းကို အစားထိုးရန်',
  'projectFiles.discardDraft': 'မူကြမ်းကို စွန့်ပစ်ရန်',
  'projectFiles.confirmDiscard': 'ဤဖိုင်အတွက် မသိမ်းရသေးသော တည်းဖြတ်မှုများကို စွန့်ပစ်မလား?',
  'projectFiles.manage': 'စီမံရန်',
  'projectFiles.showAs': 'ဖိုင်ကို ပြသမည့်ပုံစံ',
  'projectFiles.tabEdit': 'တည်းဖြတ်ရန်',
  'projectFiles.tabCode': 'ကုဒ်',
  'projectFiles.tabPreview': 'အစမ်းကြည့်ရန်',
  'projectFiles.tabChanges': 'ပြောင်းလဲမှုများ',
  'projectFiles.indentMode': 'အင်ဒင့်ပြုလုပ်ရန်',
  'projectFiles.indentSpaces': 'Space: {size}',
  'projectFiles.indentTabs': 'Tab: {size}',
  'projectFiles.wrapMode': 'စာကြောင်း ခေါက်ခြင်း',
  'projectFiles.noWrap': 'မခေါက်ပါ',
  'projectFiles.softWrap': 'အလိုအလျောက် ခေါက်ရန်',
  'projectFiles.diffError': 'ပြောင်းလဲမှုများကို ပြ၍မရပါ။',
  'projectFiles.editorLoadError':
    'တည်းဖြတ်ကိရိယာကို ဖွင့်၍မရပါ။ ချိတ်ဆက်မှုကို စစ်ဆေးပြီး တည်းဖြတ်ရန် ကို ထပ်နှိပ်ပါ၊ သို့မဟုတ် pi-web ကို အပ်ဒိတ်လုပ်ထားပါက စာမျက်နှာကို ပြန်ဖွင့်ပါ။',
  'projectFiles.keyHint':
    '{save} ဖြင့် သိမ်းသည်။ {tab} ဖြင့် အင်ဒင့်ပြုလုပ်သည်။ {tab} ဖြင့် ရှေ့ဆက်သွားရန် {esc} ကို အရင်နှိပ်ပါ၊ သို့မဟုတ် ပြောင်းရန် {focus} ကို နှိပ်ပါ။',
  'projectFiles.escapeArmed':
    'စာသားမှ ထွက်ရန် {tab} ကို နှိပ်ပါ၊ သို့မဟုတ် ပိတ်ရန် {esc} ကို ထပ်နှိပ်ပါ။',
  'projectFiles.newFile': 'ဖိုင်အသစ်',
  'projectFiles.newFolder': 'ဖိုင်တွဲအသစ်',
  'projectFiles.renameEntry': 'အမည်ပြောင်းရန်',
  'projectFiles.deleteEntry': 'ဖျက်ရန်',
  'projectFiles.deleteFile': 'ဖိုင်ကို ဖျက်ရန်',
  'projectFiles.deleteFolder': 'ဖိုင်တွဲကို ဖျက်ရန်',
  'projectFiles.deleteFileConfirm': 'ဤဖိုင်ကို အပြီးအပိုင် ဖျက်မလား။',
  'projectFiles.deleteFolderConfirm': 'ဤဖိုင်တွဲကို အပြီးအပိုင် ဖျက်မလား။',
  'projectFiles.deleteEmptyOnly': 'ဗလာဖြစ်နေသော ဖိုင်တွဲများကိုသာ ဖျက်နိုင်သည်။',
  'projectFiles.nameExists': 'ထိုအမည်ဖြင့် ဖိုင် သို့မဟုတ် ဖိုင်တွဲ ရှိပြီးသား ဖြစ်သည်။',
  'projectFiles.folderNotEmpty': 'ဤဖိုင်တွဲသည် ဗလာမဟုတ်ပါ။ မည်သည့်အရာကိုမျှ မဖျက်ခဲ့ပါ။',
  'projectFiles.entryChanged':
    'ဤအရာသည် ဒစ်ပေါ်တွင် ပြောင်းလဲသွားသည်။ ထပ်ကြိုးစားရန် “စီမံရန်” ကို ပိတ်ပြီး ပြန်ဖွင့်ပါ။',
  'projectFiles.protectedFolder':
    'ဤဖိုင်တွဲတွင် ကာကွယ်ထားသော အရာများ ပါဝင်နေသည် သို့မဟုတ် အပြည့်အစုံ စစ်ဆေး၍ မရခဲ့ပါ။',
  'projectFiles.nameRefused': 'ဤအမည် သို့မဟုတ် လမ်းကြောင်းကို “ဖိုင်များ” တွင် ခွင့်မပြုပါ။',
  'projectFiles.actionUnsupported':
    'ဤဖိုင်စနစ်သည် ထိုလုပ်ဆောင်ချက်ကို ဘေးကင်းစွာ လုပ်ဆောင်ရန် မပံ့ပိုးပါ။',
  'projectFiles.actionsOff': 'ဤစက်တွင် “ဖိုင်များ” ၌ တည်းဖြတ်ခြင်းကို ပိတ်ထားသည်။',
  'projectFiles.actionUnconfirmed':
    'ရှင်းလင်းသော တုံ့ပြန်မှု ပြန်မရသဖြင့် ထိုလုပ်ဆောင်ချက် ပြီးမြောက်ခဲ့ခြင်း ရှိမရှိ မသိရပါ။',
  'projectFiles.actionUnconfirmedList': 'စာရင်းတွင် ယခု ရှိနေသည်များကို ပြထားသည်။',
  'projectFiles.finishEntryDraft':
    'ဤအရာကို အမည်မပြောင်းမီ သို့မဟုတ် မဖျက်မီ ဤနေရာရှိ သင့်မူကြမ်းများကို သိမ်းပါ သို့မဟုတ် စွန့်ပစ်ပါ။',
  'projectFiles.action-create-file': '{path} ကို ဖန်တီးပြီးပါပြီ',
  'projectFiles.action-create-folder': '{path} ကို ဖန်တီးပြီးပါပြီ',
  'projectFiles.action-rename': '{path} သို့ အမည်ပြောင်းပြီးပါပြီ',
  'projectFiles.action-delete': '{path} ကို ဖျက်ပြီးပါပြီ',
  'sidebar.howArtifactsWork': 'အာတိဖက်များ မည်သို့လုပ်ဆောင်သနည်း',
  'sidebar.expandPanel': 'အကန့် ချဲ့',
  'sidebar.hidePanel': 'အကန့် ဖျောက်',
  'sidebar.scratchpadPlaceholder': 'ပရောဂျက်အဆင့် မှတ်စုများ၊ မှတ်စုစာရွက်၊ လုပ်စရာများ ရေး...',
  'sidebar.resizeScratchpad': 'မှတ်စုစာရွက် ဘေးဘားတန်း အရွယ်ပြောင်း',
  'scratchpad.edit': 'တည်းဖြတ်ရန်',
  'scratchpad.preview': 'အစမ်းကြည့်ရန်',
  'scratchpad.replaced':
    'pi-web စာမျက်နှာအဟောင်း သို့မဟုတ် pi-web-ctl က ဤမှတ်စုများရှိ စာသားကို ထပ်ရေးခဲ့သည်။ မူလစာသားကို သိမ်းထားသည်။',
  'scratchpad.replacedFailed': 'စာသားကို ဖွင့်၍မရပါ။ ထပ်စမ်းကြည့်ပါ။',
  'scratchpad.showReplaced': 'စာသားကို ပြရန်',
  'scratchpad.conflict':
    'ဤမှတ်စုများကို ဤနေရာတွင်ရော အခြားနေရာတွင်ပါ တစ်ချိန်တည်း ပြောင်းလဲခဲ့သည်။ စာသားနှစ်ခုစလုံးကို အမှတ်အသားများကြားတွင် ထည့်ထားသည်။ လိုချင်သည့်စာသားကို ချန်ထားပြီး အမှတ်အသားများကို ဖယ်ရှားပါ။',

  // ── Activity view ──
  // What an AI agent did or is doing, as short labels without a subject: "Read
  // auth.js" is the past tense, not an instruction. {object} is a command, a file
  // name or a tool name and may stand anywhere. The phrases from
  // 'activity.commandsOne' to 'activity.toolUsesMany' are joined into one line
  // ("ran 4 commands, read 2 files"), so they start in lowercase.
  'activity.stepsTitle': 'အဆင့်များ',
  'activity.stepsEmpty':
    'အဆင့်များ ကြည့်ရန် ချတ်ထဲရှိ အေးဂျင့်၏ လုပ်ဆောင်မှု စာကြောင်းကို နှိပ်ပါ။',
  'activity.working': 'လုပ်ဆောင်နေ…',
  'activity.thought': 'စဉ်းစားခဲ့',
  'activity.running': '{object} ကို run နေ',
  'activity.ran': '{object} ကို run ခဲ့',
  'activity.runningNothing': 'ကွန်မန်း run နေ',
  'activity.ranNothing': 'ကွန်မန်း run ခဲ့',
  'activity.searching': '{object} ကို ရှာဖွေနေ',
  'activity.searched': '{object} ကို ရှာဖွေခဲ့',
  'activity.searchingNothing': 'ရှာဖွေနေ',
  'activity.searchedNothing': 'ရှာဖွေခဲ့',
  'activity.reading': '{object} ကို ဖတ်နေ',
  'activity.read': '{object} ကို ဖတ်ခဲ့',
  'activity.readingNothing': 'ဖိုင် ဖတ်နေ',
  'activity.readNothing': 'ဖိုင် ဖတ်ခဲ့',
  'activity.editing': '{object} ကို တည်းဖြတ်နေ',
  'activity.edited': '{object} ကို တည်းဖြတ်ခဲ့',
  'activity.editingNothing': 'ဖိုင် တည်းဖြတ်နေ',
  'activity.editedNothing': 'ဖိုင် တည်းဖြတ်ခဲ့',
  'activity.writing': '{object} ကို ရေးနေ',
  'activity.wrote': '{object} ကို ရေးခဲ့',
  'activity.writingNothing': 'ဖိုင် ရေးနေ',
  'activity.wroteNothing': 'ဖိုင် ရေးခဲ့',
  'activity.listing': '{object} ကို စာရင်းပြုနေ',
  'activity.listed': '{object} ကို စာရင်းပြုခဲ့',
  'activity.listingNothing': 'ဖိုဒါ စာရင်းပြုနေ',
  'activity.listedNothing': 'ဖိုဒါ စာရင်းပြုခဲ့',
  'activity.using': '{object} ကို သုံးနေ',
  'activity.used': '{object} ကို သုံးခဲ့',
  'activity.commandsOne': 'ကွန်မန်း {count} ခု run ခဲ့',
  'activity.commandsMany': 'ကွန်မန်း {count} ခု run ခဲ့',
  'activity.searchesOne': '{count} ကြိမ် ရှာဖွေခဲ့',
  'activity.searchesMany': '{count} ကြိမ် ရှာဖွေခဲ့',
  'activity.filesReadOne': 'ဖိုင် {count} ခု ဖတ်ခဲ့',
  'activity.filesReadMany': 'ဖိုင် {count} ခု ဖတ်ခဲ့',
  'activity.filesEditedOne': 'ဖိုင် {count} ခု တည်းဖြတ်ခဲ့',
  'activity.filesEditedMany': 'ဖိုင် {count} ခု တည်းဖြတ်ခဲ့',
  'activity.filesWrittenOne': 'ဖိုင် {count} ခု ရေးခဲ့',
  'activity.filesWrittenMany': 'ဖိုင် {count} ခု ရေးခဲ့',
  'activity.foldersListedOne': 'ဖိုဒါ {count} ခု စာရင်းပြုခဲ့',
  'activity.foldersListedMany': 'ဖိုဒါ {count} ခု စာရင်းပြုခဲ့',
  'activity.toolUsesOne': '{tool} ကို သုံးခဲ့',
  'activity.toolUsesMany': '{tool} ကို {count} ကြိမ် သုံးခဲ့',
  'activity.join': '{first}၊ {next}',
  'activity.stepsOne': 'အဆင့် {count} ဆင့်',
  'activity.stepsMany': 'အဆင့် {count} ဆင့်',
  'activity.failuresOne': '{count} ခု မအောင်မြင်',
  'activity.failuresMany': '{count} ခု မအောင်မြင်',
  'activity.imagesOne': 'ပုံ {count} ပုံ',
  'activity.imagesMany': 'ပုံ {count} ပုံ',
  'activity.failed': 'မအောင်မြင်',
  'activity.cancelled': 'ပယ်ဖျက်ထား',
  'activity.interrupted': 'ကြားဖြတ်ခံရ',
  'activity.noResult': 'ရလဒ် မရှိ',
  'activity.timedOut': 'အချိန်ကုန်သွား',
  'activity.exitCode': 'ထွက်ကုဒ် {code}',
  'activity.milliseconds': '{count} မီလီစက္ကန့်',
  'activity.seconds': '{count} စက္ကန့်',
  'activity.minutes': '{minutes} မိနစ် {seconds} စက္ကန့်',
  'activity.hours': '{hours} နာရီ {minutes} မိနစ်',
  'activity.command': 'ကွန်မန်း',
  'activity.input': 'အဝင်',
  'activity.output': 'အထွက်',
  'activity.content': 'အကြောင်းအရာ',
  'activity.changes': 'ပြောင်းလဲမှုများ',
  'activity.copyBlock': '{name} ကို ကူးယူ',
  'activity.showAll': 'အားလုံး ပြ',
  'activity.showAllLines': 'စာကြောင်း {count} ကြောင်းလုံး ပြ',
  'activity.showLess': 'လျှော့ပြ',
  'activity.copyLink': 'ဤအဆင့်၏ လင့်ခ်ကို ကူးယူ',
  'activity.fork': 'ဤအဆင့်မှ ဆက်ရှင်ကို fork လုပ်',

  // ── Chat composer ──
  'composer.placeholder': 'ဤ pi ဆက်ရှင်ကို ဆက်လုပ်…',
  'composer.send': 'ပို့',
  'composer.queueHint':
    'လက်ရှိတုံ့ပြန်မှုပြီးမှ ပို့ရန် တန်းစီထားပါ (ယခုချက်ချင်း ဦးတည်ရန် Ctrl+Enter)',
  'composer.removeQueued': 'တန်းစီထားသော စာကို ဖယ်ရှားရန်',
  'composer.queueActive': 'တန်းစီ',
  'composer.queuePaused': 'တန်းစီရပ်ထား',
  'composer.queueQueuedCount': 'တန်းစီထား',
  'composer.queueSteeringCount': 'ဦးတည်နေ',
  'composer.pause': 'ခေတ္တရပ်',
  'composer.resume': 'ပြန်စ',
  'composer.queuePauseHint': 'ပြန်မစတင်မီအထိ တန်းစီထားသောစာများကို ဆိုင်းငံ့ထားပါ',
  'composer.queueResumeHint':
    'လက်ရှိတုံ့ပြန်မှုပြီးဆုံးသောအခါ တန်းစီထားသောစာများကို အလိုအလျောက်ပို့ပါ',
  'composer.queueAria': 'စောင့်ဆိုင်းဆဲ စာများ',
  'composer.steerTag': 'ဦးတည်နေ',
  'composer.extensionStatus': 'အခြေအနေ',
  'composer.extensionStatusAria': 'တိုးချဲ့မှု အခြေအနေ',
  'composer.extensionStatusTitle': 'တိုးချဲ့မှု အခြေအနေ',
  'composer.extensionStatusHint':
    'တိုးချဲ့မှုများက setStatus ဖြင့် စာကြောင်းများ ထုတ်ပြန်သည်။ ရှင်းလင်းလိုက်လျှင် စာသားမပြောင်းမချင်း စာကြောင်းတစ်ကြောင်းကို ဖျောက်ထားသည်။ ၎င်းသည် အလုပ်ကို ရပ်တန့်ခြင်း မဟုတ်ပါ။',
  'composer.extensionStatusClear': 'ရှင်းလင်း',
  'composer.extensionStatusClearAll': 'အားလုံးရှင်းလင်း',
  'composer.extensionStatusJustNow': 'ယခု',
  'composer.extensionStatusMinutes': '{count}မိနစ်',
  'composer.extensionStatusHours': '{count}နာရီ',
  'composer.extensionStatusDays': '{count}ရက်',
  'composer.queueNavigate': 'သွားရန်',
  'composer.queueEdit': 'ပြင်ဆင်',
  'composer.queueDelete': 'ဖျက်',
  'composer.queueSendNow': 'ချက်ချင်းပို့',
  'composer.queueExit': 'ထွက်',
  'composer.queueImageCount': 'ပူးတွဲထားသော ပုံများ: {count}',
  'composer.queuePauseFailed': 'တန်းစီကို ခေတ္တရပ်၍မရပါ- {error}',
  'composer.queueResumeFailed': 'တန်းစီကို ပြန်စ၍မရပါ- {error}',
  'composer.queueAddFailed': 'စာကို တန်းစီ၍ မရပါ: {error}',
  'composer.queueSavedLocally': 'အလိုအလျောက်ပို့',
  'composer.queueSavedLocallyHint':
    'တန်းစီစာများကို ဆာဗာတွင် သိမ်းဆည်းထားပြီး၊ ဘရောက်ဆာပိတ်လိုက်သည့်တိုင် အားလပ်ချိန်ရောက်ပါက အလိုအလျောက် ပို့ပေးပါမည်',
  'composer.cancel': 'ပယ်ဖျက်',
  'composer.idle': 'အလုပ်မရှိ',
  'composer.unavailable': 'မရရှိနိုင်',
  'composer.attachPhotos': 'ဓာတ်ပုံများ ပူးတွဲ',
  'composer.attachmentText': 'ရွေးထားသော စာသား',
  'composer.viewAttachment': 'ရွေးထားသော စာသားကို ကြည့်ရန်',
  'composer.removeAttachment': 'ပူးတွဲ ဖယ်ရှားမည်',
  'composer.expand': 'ရေးသားကိရိယာ ချဲ့',
  'composer.searchModels': 'မော်ဒယ်များ ရှာဖွေ…',
  'composer.refreshModels': 'pi မှ မော်ဒယ်စာရင်းကို ပြန်တင်ပါ',
  'composer.noModels': 'pi တွင် အသင့်ဖြစ်နေသော မော်ဒယ် မရှိပါ',
  'composer.noModelsHint':
    'pi တွင် /login ဖြင့် ပံ့ပိုးသူတစ်ခုသို့ လော့ဂ်အင်ဝင်ပါ။ တိုးချဲ့မှုတစ်ခုက သင်၏ မော်ဒယ်များကို ထည့်ပေးပါက၊ ၎င်းလိုအပ်သော ပရိုဂရမ်ကို pi-web ရှာတွေ့ခြင်း ရှိ၊ မရှိ (~/.config/pi-web/env ထဲရှိ PATH) နှင့် ၎င်းသို့ သင် လော့ဂ်အင်ဝင်ထားခြင်း ရှိ၊ မရှိ စစ်ဆေးပါ။ ထို့နောက် ဤစာရင်းကို ပြန်ဖွင့်ပါ။',
  'composer.switchModel': 'မော်ဒယ် ပြောင်း',
  'composer.switchEffort': 'ကြိုးစားမှုအဆင့် ပြောင်း',
  'composer.modelPlaceholder': 'မော်ဒယ်',
  'composer.copyPath': 'လမ်းကြောင်း ကူးယူရန် နှိပ်ပါ',
  'composer.focusShortcut': 'အာရုံစိုက်ရန် {key}',
  'composer.cancelRunning': 'အလုပ်လုပ်နေသော တုံ့ပြန်မှု ပယ်ဖျက်',
  'composer.cancelExternalRun':
    'ဤ ဆက်ရှင်သည် pi-web အပြင်ဘက်တွင် လည်ပတ်နေသည် (ဥပမာ တာမီနယ်တွင်)။ ထိုနေရာတွင် ရပ်လိုက်ပါ။',
  'composer.queuedBehindExternalRun':
    'တန်းစီထားသည်- ဤဆက်ရှင်ကို terminal တွင် လုပ်ဆောင်နေသည်။ ထိုလုပ်ဆောင်မှုပြီးဆုံးသောအခါ သင့်စာကို ပို့ပေးပါမည်။',
  'composer.contextDetails': 'အသေးစိတ်အတွက် နှိပ်ပါ',
  'composer.contextUsageAria': 'Context အသုံးပြုမှု၊ အသေးစိတ်ပြရန်',
  'composer.contextUnknownAfterCompaction':
    'compaction ပြီးပြီးချင်း Context အရွယ်အစားကို မသိနိုင်ပါ။ နောက်တုံ့ပြန်မှုတွင် ထပ်မံတိုင်းတာပါမည်။',
  'composer.contextEstimatedAfterCompaction':
    'compaction ပြီးနောက် token {limit} ထဲမှ {used} ခန့် (pi ၏ ခန့်မှန်းချက်)။ နောက်တုံ့ပြန်မှုတွင် ထပ်မံတိုင်းတာပါမည်။',
  'composer.compact': 'Context ကို ကျစ်လျစ်အောင်လုပ်ရန်',
  'composer.compacting': 'ကျစ်လျစ်အောင် လုပ်နေသည်…',
  'composer.compactingStatus': 'ကျစ်လျစ်အောင် လုပ်နေသည်',
  'composer.scheduleStartError': 'ဤအချိန်ဇယားအရ လည်ပတ်မှုကို မစတင်နိုင်ခဲ့ပါ: {error}',
  'composer.sendError': 'pi က နောက်ဆုံးစာကို လက်မခံခဲ့ပါ: {error}',
  'composer.jobLeft':
    'နောက်ခံအလုပ်တစ်ခု လုပ်ဆောင်နေဆဲဖြစ်သော်လည်း ၂ နာရီကြာ အလုပ်မရှိသဖြင့် pi ကို ပိတ်လိုက်ပါသည်။ ထိုနောက်ခံအလုပ်သည် ဆက်လက်လုပ်ဆောင်နေနိုင်သော်လည်း pi ကို ပြန်နှိုးနိုင်တော့မည် မဟုတ်ပါ။ pi ကို ပြန်စရန် စာတစ်စောင် ပို့ပါ။',
  'composer.compactStarted': 'Context ကို ကျစ်လျစ်အောင် လုပ်နေသည်…',
  'composer.compactDone': 'Context ကို ကျစ်လျစ်အောင် လုပ်ပြီးပါပြီ',
  'composer.compactDoneWithSizes':
    'Context ကို ကျစ်လျစ်အောင် လုပ်ပြီးပါပြီ: {before} → ~{after} token',
  'composer.compactNothing': 'ကျစ်လျစ်အောင် လုပ်စရာ မရှိသေးပါ: ဤဆက်ရှင်သည် သေးငယ်လွန်းသည်',
  'composer.compactAlready': 'ကျစ်လျစ်အောင် လုပ်ပြီးပါပြီ: နောက်ဆုံးလုပ်ပြီးကတည်းက အသစ်မရှိပါ',
  'composer.compactTimedOut': 'ကျစ်လျစ်အောင် လုပ်ခြင်း အချိန်ကြာလွန်းသဖြင့် ရပ်လိုက်ပါပြီ',
  'composer.compactCancelled': 'ကျစ်လျစ်အောင် လုပ်ခြင်းကို ပယ်ဖျက်လိုက်ပါပြီ',
  'composer.compactFailed': 'ကျစ်လျစ်အောင် လုပ်ခြင်း မအောင်မြင်ပါ: {error}',
  'composer.compactNoDetail': 'အသေးစိတ် မရှိပါ',
  'composer.compactBlockedRunning':
    'ကျစ်လျစ်အောင် မလုပ်မီ လက်ရှိတုံ့ပြန်မှု ပြီးဆုံးသည်အထိ စောင့်ပါ။',
  'composer.compactBlockedExternal':
    'ဤဆက်ရှင်သည် terminal တွင် လုပ်ဆောင်နေသည်။ ထိုနေရာတွင် ကျစ်လျစ်အောင် လုပ်ပါ၊ သို့မဟုတ် လုပ်ဆောင်မှု ပြီးဆုံးသည့်အခါ လုပ်ပါ။',
  'composer.autoCompactDone': 'pi က context ကို အလိုအလျောက် ချုံ့လိုက်သည်',
  'composer.autoCompactDoneWithSizes':
    'pi က context ကို အလိုအလျောက် ချုံ့လိုက်သည်: {before} → ~{after} tokens',
  'composer.autoCompactFailed': 'အလိုအလျောက် ချုံ့ခြင်း မအောင်မြင်ပါ: {error}',
  'composer.compactCommandDescription':
    'အကြောင်းအရာကို အကျဉ်းချုပ်ပါ။ အကျဉ်းချုပ်တွင် မည်သည့်အရာများကို ထိန်းသိမ်းရမည်ကို ညွှန်ကြားချက်များ ထည့်ပါ။',
  'composer.compactNoImages':
    '/compact ဖြင့် ပုံများကို ထည့်သွင်းပို့ဆောင်၍ မရပါ။ ၎င်းတို့ကို ဖယ်ရှားပါ၊ သို့မဟုတ် အရင်ပို့ပါ။',
  'composer.compactNoAttachments':
    '/compact သည် ရွေးထားသောစာသားကို ထည့်မပို့နိုင်ပါ။ ပူးတွဲဖိုင်ကို ဖယ်ရှားပါ၊ သို့မဟုတ် အရင်ပို့ပါ။',
  'composer.compactAlreadyRunning':
    'ကျစ်လျစ်အောင် လုပ်ဆောင်မှုတစ်ခု လုပ်ဆောင်နေပြီးဖြစ်သည်။ ပြီးဆုံးသောအခါ ထပ်ကြိုးစားပါ။',
  'composer.compactShortcutUnavailable':
    'ပြသရန် context အသုံးပြုမှု မရှိသေးပါ။ မည်သို့ပင်ဖြစ်စေ ချုံ့ရန် /compact ဟု ရိုက်ထည့်ပါ။',
  'composer.cancelCompaction': 'ကျစ်လျစ်အောင် လုပ်ခြင်းကို ပယ်ဖျက်ရန်',
  'composer.reloadCommandDescription':
    'ဤဆက်ရှင်အတွက် pi ကို ၎င်း၏ လက်ရှိ MCP ဆာဗာများ၊ တိုးချဲ့မှုများနှင့် skills များဖြင့် ပြန်စတင်ပါ။',
  'composer.reloadNoAttachments':
    '/reload သည် ပူးတွဲဖိုင်များကို သယ်ဆောင်၍မရပါ။ ၎င်းတို့ကို ဖယ်ရှားပါ သို့မဟုတ် ဦးစွာ ပို့ပါ။',
  'composer.reloaded':
    'ပြန်လည်စတင်ပြီးပါပြီ။ ဤဆက်ရှင်သည် ယခု pi ၏ လက်ရှိ ဆက်တင်များကို အသုံးပြုနေသည်။',
  'composer.reloadBlocked': 'လက်ရှိတုံ့ပြန်မှု ပြီးဆုံးသည်အထိ စောင့်ပြီးမှ ပြန်လည်စတင်ပါ။',
  'command.mode': 'Command အဖြစ် run ပါမည်။',
  'command.modeShared': 'pi သည် output ကို သင့်နောက်မက်ဆေ့ချ်နှင့်အတူ မြင်ရပါမည်။',
  'command.modeNotShared': 'pi က ၎င်းကို မမြင်ရပါ။',
  'command.sendAsMessage': 'မက်ဆေ့ချ်အဖြစ် ပို့ရန်',
  'command.messageMode': 'မက်ဆေ့ချ်အဖြစ် ပို့ပါမည်။ Run မည်မဟုတ်ပါ။',
  'command.changeToCommand': 'Command သို့ ပြောင်းရန်',
  'command.mayHaveRun': 'အဖြေ ပြန်မရပါ။ ဤ command သည် run ပြီးသား ဖြစ်နိုင်သည်၊ ဦးစွာ စစ်ဆေးပါ။',
  'command.run': 'Command ကို run ရန်',
  'command.status': 'command run နေသည်',
  'command.running': 'Run နေသည်…',
  'command.stop': 'Command ကို ရပ်ရန်',
  'command.stopShort': 'ရပ်ရန်',
  'command.stopping': 'ရပ်နေသည်…',
  'command.stopped': 'ရပ်လိုက်ပါပြီ',
  'command.stoppedBeforeStart': 'မစတင်မီ ရပ်လိုက်ပါပြီ',
  'command.stopFailed': 'Command ကို ရပ်၍မရပါ: {error}',
  'command.exitCode': 'ထွက်ခွာမှုကုဒ် {code}',
  'command.failed': 'Command ကို run ၍မရပါ: {error}',
  'command.noOutput': 'Output မရှိပါ',
  'command.notShared': 'pi က ဤအရာကို မမြင်ရပါ',
  'command.showEarlier': 'အစောပိုင်း စာကြောင်းများကို ပြရန် ({count})',
  'command.showAll': 'Output အားလုံးကို ပြရန်',
  'command.showLess': 'လျှော့ပြရန်',
  'command.truncated': 'Output ၏ နောက်ဆုံးပိုင်းကိုသာ သိမ်းထားသည်။',
  'command.truncatedWithPath': 'Output ၏ နောက်ဆုံးပိုင်းကိုသာ သိမ်းထားသည်။ အပြည့်အစုံ: {path}',
  'command.truncatedWithError':
    'Output ၏ နောက်ဆုံးပိုင်းကိုသာ သိမ်းထားသည်။ ကျန်အပိုင်းကို သိမ်း၍မရပါ: {error}',
  'command.noAttachments':
    'Command တွင် ပူးတွဲဖိုင်များ ထည့်၍မရပါ။ ၎င်းတို့ကို ဖယ်ရှားပါ သို့မဟုတ် မက်ဆေ့ချ်အဖြစ် ပို့ပါ။',
  'command.alreadyRunning': 'Command တစ်ခု run နေပြီးဖြစ်သည်။ ၎င်းကို အရင်ရပ်ပါ။',
  'command.blockedCompacting': 'Context ကို ချုံ့နေသည်။ ပြီးမှ command ကို run ပါ။',
  'command.blockedExternal':
    'ဤ session သည် terminal တစ်ခုတွင် run နေသည်။ Command ကို ထိုနေရာတွင် run ပါ သို့မဟုတ် ထို run ပြီးဆုံးမှ run ပါ။',
  'command.needsUpdate':
    'Command များ run ရန် ဤစက်တွင် ပိုသစ်သော pi-web လိုအပ်သည်။ ၎င်းကို အရင် update လုပ်ပါ။',
  'command.blocksThis': 'Command တစ်ခု run နေသည်။ ၎င်းကို ရပ်ပါ သို့မဟုတ် ပြီးဆုံးသည်အထိ စောင့်ပါ။',
  'composer.compactCannotCancel':
    'ဤ pi ဗားရှင်းတွင် ကျစ်လျစ်အောင် လုပ်ခြင်းကို ပယ်ဖျက်၍ မရပါ (pi 0.85.0 သို့မဟုတ် ပိုသစ်သောဗားရှင်း လိုအပ်သည်)။ အလိုအလျောက် ပြီးဆုံးပါမည်။',
  'composer.queuedBehindCompaction':
    'တန်းစီထားပါပြီ: ကျစ်လျစ်အောင် လုပ်ခြင်းပြီးဆုံးသောအခါ သင့်စာကို ပို့ပါမည်။',
  'composer.pathCopied': 'လမ်းကြောင်း ကူးယူပြီး',
  'composer.stopNoAnswer':
    'ရပ်ရန် တောင်းဆိုမှုကို တုံ့ပြန်မှု မရသေးပါ။ နောက်မှ ရောက်လာနိုင်ပါသေးသည်။ အခြား pi-web တက်ဘ်များကို ပိတ်ခြင်းက အထောက်အကူဖြစ်နိုင်သည်။',
  'composer.machineOffline':
    'မပို့ရသေးပါ- {name} သည် အော့ဖ်လိုင်းဖြစ်နေသည်။ သင့်စာသားသည် ဤနေရာတွင် ရှိနေဆဲဖြစ်သည်။',
  'composer.draftWasBeingSent':
    'ဤစာကို ပို့နေစဉ် ချိတ်ဆက်မှု ပြတ်တောက်သွားသည်။ ထပ်မပို့မီ ဤစာ ရောက်မသွားကြောင်း စစ်ဆေးပါ။',
  'composer.draftImagesLost': 'သိမ်းထား၍မရခဲ့သော ပုံများ: {count}။ ၎င်းတို့ကို ထပ်မံပူးတွဲပါ။',

  // ── Settings ──
  'settings.notSaved': 'ဤအရာကို မသိမ်းဆည်းရသေးပါ။ လောလောဆယ် ဤဘရောက်ဇာတွင်သာ အသုံးပြုနေသည်။',
  'settings.tooManyChanges':
    'ဤအရာကို မသိမ်းဆည်းရသေးပါ- ယနေ့ ပြောင်းလဲမှု များလွန်းနေသည်။ လောလောဆယ် ဤဘရောက်ဇာတွင်သာ အသုံးပြုနေသည်။ မနက်ဖြန် ထပ်စမ်းကြည့်ပါ။',
  'settings.title': 'ဆက်တင်များ',
  'settings.appearance': 'အသွင်အပြင်',
  'settings.theme': 'အပြင်အဆင်',
  'settings.themeHint': 'ဤအင်စတန့်သို့ ညွှန်ထားသော ဘရောက်ဇာတိုင်းတွင် သက်ရောက်သည်။',
  'settings.greetings': 'ရာသီအလိုက် နှုတ်ခွန်းဆက်စကားများ',
  'settings.greetingsHint':
    'နှစ်သစ်ကူးကဲ့သို့ အထူးနေ့များတွင် ပြသသော နှုတ်ခွန်းဆက်စကား အတို။ တစ်ကြိမ်သာ ပြပြီးနောက် ဖယ်ပေးသွားမည်။',
  'settings.themeDark': 'အမှောင်',
  'settings.themeLight': 'အလင်း',
  'settings.themeCustom': 'စိတ်ကြိုက်',
  'settings.userThemes': 'သင်၏ အပြင်အဆင်များ',
  'settings.userThemesHint':
    'သင်ကိုယ်ပိုင် အရောင်အပြင်အဆင်များ ထည့်ပါ။ တစ်ခုချင်းစီသည် အောက်ပါ folder ထဲရှိ CSS ဖိုင်တစ်ခုဖြစ်သည်၊ သင်ကိုယ်တိုင် ထိုနေရာတွင် ထည့်ထားသော ဖိုင်သည် နောက်တစ်ကြိမ် စာမျက်နှာ ဖွင့်သောအခါ ပေါ်လာမည်။',
  'settings.userThemesEmpty': 'သင်ကိုယ်ပိုင် အပြင်အဆင် မရှိသေးပါ။',
  'settings.userThemeAdd': 'အပြင်အဆင် ထည့်ရန်',
  'settings.userThemeEditTitle': '“{name}” ကို ပြင်ဆင်ရန်',
  'settings.userThemeEdit': 'ပြင်ဆင်ရန်',
  'settings.userThemeEditNamed': '{name} ကို ပြင်ဆင်ရန်',
  'settings.userThemeRemove': 'ဖယ်ရှားရန်',
  'settings.userThemeRemoveNamed': '{name} ကို ဖယ်ရှားရန်',
  'settings.userThemeUse': 'အသုံးပြုရန်',
  'settings.userThemeUseNamed': '{name} ကို အသုံးပြုရန်',
  'settings.userThemeActive': 'အသုံးပြုနေသည်',
  'settings.userThemeName': 'အမည်',
  'settings.userThemeNameHint':
    'အင်္ဂလိပ် စာလုံးအသေး၊ ဂဏန်းနှင့် hyphen များ၊ အများဆုံး စာလုံး ၃၂ လုံး။',
  'settings.userThemeCss': 'CSS',
  'settings.userThemeCssHint':
    '[data-theme="{name}"] selector ကို ပုံစံသတ်မှတ်ပါ။ သင် ချန်ထားခဲ့သော ဆက်တင်တိုင်းသည် အမှောင် အပြင်အဆင်၏ မူရင်းတန်ဖိုးကို ဆက်လက် အသုံးပြုမည်။',
  'settings.userThemeConfirmRemove': 'အပြင်အဆင် “{name}” ကို ဖယ်ရှားမလား?',
  'settings.userThemeConfirmRemoveMessage':
    '၎င်း၏ CSS ဖိုင်ကို ဖျက်ပါမည်။ ဤလုပ်ဆောင်ချက်ကို ပြန်ပြင်၍ မရပါ။',
  'settings.interfaceFont': 'အင်တာဖေ့စ် ဖောင့်',
  'settings.interfaceFontHint': 'အက်ပ် UI အတွက် ဖောင့် — မီနူး၊ စာရင်း၊ ခေါင်းစီးများ။',
  'settings.contentFont': 'အကြောင်းအရာ ဖောင့်',
  'settings.contentFontHint':
    'ပြသထားသော မက်ဆေ့ချ်စာသားအတွက် ဖောင့်။ ကုဒ်သည် ကုဒ်ဖောင့်ကို အသုံးပြုသည်။',
  'settings.codeFont': 'ကုဒ် ဖောင့်',
  'settings.codeFontHint': 'ကုဒ်၊ command များနှင့် tool ရလဒ်များအတွက် ဖောင့်။',
  'settings.interfaceFontSize': 'အင်တာဖေ့စ် ဖောင့်အရွယ်',
  'settings.interfaceFontSizeHint': 'အက်ပ် UI စာသား အရွယ် (px)။',
  'settings.contentFontSize': 'အကြောင်းအရာ ဖောင့်အရွယ်',
  'settings.contentFontSizeHint': 'ပြသထားသော မက်ဆေ့ချ်စာသား အရွယ် (px)။',
  'settings.fontBuiltIn': 'အတွင်းပါ',
  'settings.fontInstalled': 'Installed',
  'settings.fontDetectUnsupported':
    'This browser cannot list installed fonts. Use Custom… to type a font name.',
  'settings.fontDetectDenied':
    'Could not read installed fonts (permission denied). Use Custom… to type a font name.',
  'settings.fontActions': 'လုပ်ဆောင်ချက်များ',
  'settings.fontTheme': 'အပြင်အဆင်မှ',
  'settings.fontMono': 'Monospace',
  'settings.fontSystem': 'စနစ်',
  'settings.fontSans': 'Sans-serif',
  'settings.fontSerif': 'Serif',
  'settings.fontDetect': 'တပ်ဆင်ထားသော ဖောင့်များ ရှာဖွေ…',
  'settings.fontCustomOption': 'စိတ်ကြိုက်…',
  'settings.fontFamilyPlaceholder': 'ဖောင့်မိသားစု အမည်',

  'settings.language': 'ဘာသာစကား',
  'settings.languageHint': 'အက်ပ်အင်တာဖေ့စ်အတွက် ဘာသာစကား။ ပြောင်းလျှင် စာမျက်နှာ ပြန်ဖွင့်မည်။',
  'settings.customLanguages': 'စိတ်ကြိုက် ဘာသာစကားများ',
  'settings.customLanguagesHint':
    'ဘာသာစကားများကို JSON အဖြစ် ထည့်ပါ သို့မဟုတ် အစားထိုးပါ — { "code", "label", "strings": { … } } ၏ array တစ်ခု။ ပျောက်နေသော key များသည် အင်္ဂလိပ်သို့ ပြန်လည်ကျသည်။ စတင်ပုံစံအတွက် "အင်္ဂလိပ် key များ ကူးယူ" ကိုသုံးပြီး "သိမ်း၍ အသုံးပြု" ကိုနှိပ်ပါ။',
  'settings.copyEnglishKeys': 'အင်္ဂလိပ် key များ ကူးယူ',
  'settings.saveApply': 'သိမ်း၍ အသုံးပြု',

  'settings.sessionsList': 'ဆက်ရှင်စာရင်း',
  'settings.spinnerStyle': 'လည်ပတ်ရုပ်ပုံ စတိုင်',
  'settings.spinnerStyleHint': 'အလုပ်လုပ်နေသော ဆက်ရှင်များဘေးတွင် ပြသသော ရုပ်ပုံလှုပ်ရှားမှု။',
  'settings.showBtw': 'စာရင်းတွင် btw ချတ်များ ပြ',
  'settings.showBtwHint':
    'တစ်ခါသုံး btw မှတ်စုချတ်များကို ဆက်ရှင်စာရင်းတွင် ထည့်သွင်းပါ။ မူရင်းအတိုင်း ဖျောက်ထားသည်။',

  'settings.diffReview': 'Diff သုံးသပ်ခြင်း',
  'settings.explanationModel': 'ရှင်းလင်းချက် မော်ဒယ်',
  'settings.explanationModelHint':
    'ရှင်းပြချက်သည် သင် တောင်းဆိုသည့်အခါမှသာ ပြသထားသော ပြောင်းလဲမှုများ သို့မဟုတ် မှတ်သားထားသော စာကြောင်းများကိုသာ ပေးပို့သည်။ သင်၏ ချတ်ကို ဘယ်တော့မှ မပေးပို့ပါ။',
  'settings.explanationChatModel': 'Chat မော်ဒယ်',
  'settings.sessionTitles': 'ဆက်ရှင် ခေါင်းစဉ်များ',
  'settings.autoTitle': 'ခေါင်းစဉ်များ အလိုအလျောက် ဖန်တီး',
  'settings.autoTitleHint': 'ပထမမက်ဆေ့ချ်မှ ဆက်ရှင်များကို pi-web အလိုအလျောက် အမည်ပေးပါစေ။',
  'settings.whenToTitle': 'မည်သည့်အခါ ခေါင်းစဉ်တပ်မည်',
  'settings.whenToTitleHint':
    'ဆက်ရှင်ကို တစ်ကြိမ် ခေါင်းစဉ်တပ်ပါ၊ သို့မဟုတ် အာရုံပြောင်းသည်နှင့်အမျှ ပြန်လည်ဆန်းသစ်ပါ။',
  'settings.titleOnce': 'ဆက်ရှင်တစ်ခုလျှင် တစ်ကြိမ်',
  'settings.titleEachTurn': 'မက်ဆေ့ချ်အသစ်တိုင်း',
  'settings.titleModel': 'ခေါင်းစဉ် မော်ဒယ်',
  'settings.titleModelHint':
    'အတွင်းပါသည် အခမဲ့၊ ချက်ချင်း စကားလုံး heuristic (AI မပါ)။ ပိုမိုဉာဏ်ရှိသော ခေါင်းစဉ်များအတွက် မော်ဒယ်တစ်ခု ရွေးပါ — သေးငယ်၍ မြန်သည်က အကောင်းဆုံး။',
  'settings.titleBuiltin': 'အတွင်းပါ heuristic (AI မပါ)',

  'settings.sessionDisplay': 'Session ပြသမှု',
  'settings.activityView': 'လုပ်ဆောင်မှု မြင်ကွင်း',
  'settings.activityViewHint':
    'စဉ်းစားမှုများနှင့် tool ခေါ်ဆိုမှုများ၏ အတွဲတစ်ခုစီကို ချတ်ထဲတွင် စာကြောင်းတစ်ကြောင်းအဖြစ် ပြသည်။ အဆင့်များ ကြည့်ရန် စာကြောင်းကို နှိပ်ပါ။',
  'settings.activityViewNote': 'ဤအရာ ဖွင့်ထားစဉ် နောက်ဆက်တင် သုံးခုသည် အကျိုးသက်ရောက်မှု မရှိပါ။',
  'settings.thinkingExpanded': 'တွေးခေါ်မှုကို မူရင်းအဖြစ် ပြ',
  'settings.thinkingExpandedHint':
    'ဖွင့်ထားလျှင် session များ ဖွင့်စဉ် မော်ဒယ်၏ တွေးခေါ်မှုကို ချဲ့ပြထား။ Header မှ session တစ်ခုခြင်းအတွက် ပြောင်းနိုင်ပါသေး။',
  'settings.toolsVisible': 'Tool call များကို မူရင်းအဖြစ် ပြ',
  'settings.toolsVisibleHint':
    'ပိတ်ထားလျှင် tool ခေါ်ဆိုမှုနှင့် compaction များကို session ဖွင့်စဉ် ဖျောက်ထား — မျက်နှာပြင်သေးတွင် အသုံးဝင်။',
  'settings.toolOutputsExpanded': 'Tool output များကို မူရင်းအဖြစ် ချဲ့ပြ',
  'settings.toolOutputsExpandedHint':
    'ဖွင့်ထားလျှင် tool output block များကို ခေါက်ထားသည့်အစား ချဲ့ထားသည့်အနေဖြင့် ပြ။',
  'settings.terminalLive': 'pi-web ၏ လုပ်ဆောင်မှုများကို terminal တွင် တိုက်ရိုက်ပြပါ',
  'settings.terminalLiveHint':
    'ဤစက်ပေါ်ရှိ terminal pi တွင် ဆက်ရှင်တစ်ခုကိုလည်း ဖွင့်ထားသောအခါ၊ pi-web ၏ အဖြေကို ၎င်း၏ ထည့်သွင်းအကွက်အထက်တွင် ဆက်တိုက်ပြသပါ။ terminal က ဆက်ရှင်ကို နောက်တစ်ကြိမ် ဖွင့်သည့်အခါမှ အကျိုးသက်ရောက်ပါမည်။',

  'settings.filesEdit': 'ဖိုင်များ တွင် တည်းဖြတ်ခွင့်ပြုရန်',
  'settings.filesEditHint':
    'ဤစက်ပေါ်ရှိ ဆက်ရှင် ဖိုင်တွဲများအတွင်းရှိ စာသားဖိုင်များကို ဖိုင်များ တက်ဘ်မှ သိမ်းခွင့်ပြုပါ။',
  'settings.groupShared': 'စက်အားလုံး',
  'settings.groupPerMachine': 'စက်တစ်ခုချင်းစီ',
  'settings.machineOptions': 'အခြား စက် ရွေးချယ်စရာများ',
  'settings.machineUnavailable': 'ဤဆက်တင်များကို ယခု ပြောင်းလဲ၍မရပါ- {status}။',
  'settings.machineLoadFailed': '{name} မှ ဆက်တင်များကို ဖွင့်၍မရပါ- {error}',
  'settings.machineSaveFailed': '{name} တွင် သိမ်းဆည်း၍မရပါ- {error}',
  'settings.defaultModel': 'မူလ မော်ဒယ်',
  'settings.defaultModelHint': 'ဤစက်ရှိ ဆက်ရှင်အသစ်များသည် ၎င်းဖြင့် စတင်သည်။',
  'settings.defaultThinking': 'မူလ စဉ်းစားမှု အဆင့်',
  'settings.defaultThinkingHint': 'မော်ဒယ်က ပံ့ပိုးသောအခါ အသုံးပြုသည်။',
  'settings.piDefault': 'pi ၏ ကိုယ်ပိုင် မူလသတ်မှတ်ချက်',
  'settings.systemUsage': 'CPU နှင့် memory အသုံးပြုမှုကို ပြရန်',
  'settings.systemUsageHint':
    'Session လုပ်ဆောင်နေသော စက်အတွက် မက်ဆေ့ချ်ရေးသည့် အကွက်အောက်တွင်လည်းကောင်း၊ စက်တစ်ခုချင်းစီအတွက် ရှာဖွေရေး palette နှင့် စက်မီနူးတွင်လည်းကောင်း ပြသသည်။ ၂ စက္ကန့်တိုင်း အပ်ဒိတ်လုပ်သည်။',
  'settings.systemUsageWebsiteHint':
    'ရှာဖွေရေး palette နှင့် စက်မီနူးတွင်၊ ၎င်းတို့အနက် တစ်ခုခု ဖွင့်ထားစဉ် စက်တစ်လုံးချင်းစီအတွက် ဖြစ်သည်။',
  'settings.touchFocus': 'ဖုန်းနှင့် တက်ဘလက်များတွင် မက်ဆေ့ချ်အကွက်ကို အသင့်ရွေးထားရန်',
  'settings.touchFocusHint':
    'ဆက်ရှင်တစ်ခု ဖွင့်သောအခါ ကာဆာကို ထိုနေရာတွင် ချထားပေးသည်။ ထိုအခါ ကီးဘုတ်က ချတ်ကို ဖုံးသွားနိုင်သည်။',

  'usage.cpu': 'CPU',
  'usage.memory': 'မှတ်ဉာဏ်',
  'usage.title': '{name} တွင် အသုံးပြုနေသော CPU နှင့် memory',
  // In place of the numbers, when the computer gave none or they have stopped.
  'usage.none': 'ယခု ကိန်းဂဏန်းများ မရှိသေးပါ။ ထပ်စမ်းကြည့်ရန် ဤအရာကို ပြန်ဖွင့်ပါ။',

  'settings.artifacts': 'အာတိဖက်များ',
  'settings.showArtifacts': 'အာတိဖက် အကန့် ပြ',
  'settings.showArtifactsHint':
    'အေးဂျင့်ရေးသားသော ဖိုင်များနှင့် အရွယ်အစားကြီးသော ကုဒ်ဘလောက်များကို ညာဘက်ဘေးဘားတန်း တက်ဘ်တွင် ဖော်ပြသည်။ ပိတ်ထားလျှင် တက်ဘ်ကို ဖျောက်ထားသည်။',
  'settings.includeFilter': 'ထည့်သွင်းရန် စစ်ထုတ်ကိရိယာ',
  'settings.includeFilterHint':
    'ကော်မာဖြင့်ခွဲထားသော glob များ (ဥပမာ *.md, *.html, artifacts/**)။ ကိုက်ညီသော ဖိုင်များသာ ပြသသည်။ အားလုံးပြရန် အလွတ်ထားပါ၊ မည်သည့်စစ်ထုတ်ကိရိယာမဆို လွတ်လပ်သော ချတ်ကုဒ်အပိုင်းအစများကိုလည်း ဖျောက်ပါသည်။',

  'settings.terminal': 'ဘရောက်ဇာထဲရှိ terminal',
  'settings.terminalHint':
    'ဤ pi-web လည်ပတ်နေသော ကွန်ပျူတာပေါ်ရှိ session တစ်ခု၏ folder ထဲတွင် ဖွင့်ပေးသော shell အစစ်။ သင်ဖွင့်မှသာ စတင်သည်။ ၎င်းကို ပိတ်လိုက်ပါက ဖွင့်ထားသော terminal အားလုံး ရပ်သွားမည်။',
  'settings.terminalAccessHint':
    'ဤ pi-web ကို အသုံးပြုနိုင်သူတိုင်း ၎င်းကို အသုံးပြုနိုင်သည်။ pi ထဲတွင် သင်သတ်မှတ်ထားသော ကန့်သတ်ချက်များသည် ၎င်းအပေါ် မသက်ရောက်ပါ။',

  'settings.notifications': 'အကြောင်းကြားချက်များ',
  'settings.notifyReady': 'တုံ့ပြန်မှု အသင့်ဖြစ်သောအခါ အကြောင်းကြား',
  'settings.notifyReadyHint': 'ချတ်ပြီးဆုံးသောအခါ အသံဖွင့်၍ အကြောင်းကြားချက် ပြသသည်။',
  'settings.notifyUnsupported': 'ဤဘရောက်ဇာသည် အသိပေးချက်များကို မပြသနိုင်ပါ။',
  'settings.notifyBlocked': 'ဤဘရောက်ဇာသည် ဤလိပ်စာမှ အသိပေးချက်များကို ပိတ်ဆို့ထားသည်။',
  'settings.notifyOffTitle': 'စက်ပစ္စည်းအားလုံးတွင် အသိပေးချက်များကို ပိတ်မလား။',
  'settings.notifyOffMessage':
    'သင်၏ စက်ပစ္စည်းအားလုံးသည် ဤဆက်တင်ကို မျှဝေသုံးစွဲသည်။ ပြန်ဖွင့်ရန် အသိပေးချက်များကို ခွင့်ပြုသော ဘရောက်ဇာကို အသုံးပြုပါ။',
  'settings.notifyOffConfirm': 'ပိတ်ရန်',
  'settings.notifyAllMachines':
    'သင့်စက်အားလုံးအတွက် အကျုံးဝင်သည်။ အခြားစက်များမှ အသိပေးချက်များတွင် စက်အမည်ကို ဖော်ပြထားသည်။',
  // Adding pi-web to the home screen or dock of the device. In quotes: names of menu
  // entries of iOS and of Safari on a Mac; use the ones Apple uses in the language.
  'settings.installApp': 'အက်ပ်အဖြစ် ထည့်သွင်းရန်',
  'settings.installAppHint': 'ဘရောက်ဇာ၏ ဘားများ မပါဘဲ ကိုယ်ပိုင် အိုင်ကွန်နှင့် ဝင်းဒိုး ရှိသည်။',
  'settings.installAppButton': 'ထည့်သွင်းရန်',
  'settings.installAppShareMenu':
    'Share ကို နှိပ်ပြီး “Add to Home Screen” ကို ရွေးပါ။ iPhone သို့မဟုတ် iPad တွင် အသိပေးချက်များသည် အက်ပ်ထဲတွင်သာ အလုပ်လုပ်သည်၊ ထိုနေရာတွင် ဖွင့်ပါ။',
  'settings.installAppFileMenu':
    'Safari တွင် File မီနူးကို ဖွင့်ပြီး “Add to Dock” ကို ရွေးပါ (macOS 14 သို့မဟုတ် ပိုသစ်သော ဗားရှင်း)။',
  'settings.doneSound': 'ပြီးဆုံး အသံ',
  'settings.doneSoundHint': 'တုံ့ပြန်မှု အသင့်ဖြစ်သောအခါ ဖွင့်သော အသံ။',

  'settings.catGatekeeper': 'ကြောင် တံခါးစောင့်',
  'settings.catEnable': 'ကြောင် တံခါးစောင့် ဖွင့်',
  'settings.catEnableHint': 'အနားယူချိန် ရောက်သောအခါ ကြောင်တစ်ကောင် ပေါ်လာသည်။',
  'settings.catFocus': 'အာရုံစိုက်ချိန် (မိနစ်)',
  'settings.catFocusHint': 'ကြောင်မပေါ်မီ အနှောင့်အယှက်ကင်းသော အလုပ်။',
  'settings.catBreak': 'အနားယူချိန် (မိနစ်)',
  'settings.catBreakHint': 'ကြောင်က သင့်ကို မည်မျှကြာ ရှောင်ဖယ်ထားသည်။',
  'settings.catBedtime': 'အိပ်ချိန်',
  'settings.catBedtimeHint': 'ကြောင်က ညအိပ်ကောင်းပါ ပြောသောအခါ။',
  'settings.catWakeup': 'နိုးချိန်',
  'settings.catWakeupHint': 'ကြောင်က သင့်ကို ပြန်ဝင်ခွင့်ပြုသောအခါ။',
  'settings.catSleep': 'အိပ်ရန် သတိပေးချက် (မိနစ်)',
  'settings.catSleepHint': 'အိပ်ငိုက်နေသော ကြောင် လော့ခ်မချမီ မည်မျှကြာ ဆက်နေသည်။',

  'telegram.title': 'Telegram',
  'telegram.intro':
    'Telegram အက်ပ်မှ pi ထံ စာရေးပါ။ သင့်မက်ဆေ့ချ်များသည် ဤနေရာရှိ သီးသန့် session တစ်ခုသို့ ရောက်ပြီး အဖြေများသည် ချတ်ထဲသို့ ပြန်ရောက်လာပါမည်။',
  'telegram.warning':
    'ထိုအခါ သင့် Telegram အကောင့်ကို သုံးနိုင်သူ မည်သူမဆို ဤကွန်ပျူတာတွင် command များ run နိုင်ပါမည်။ Telegram တွင် အဆင့်နှစ်ဆင့် အတည်ပြုခြင်းကို အရင်ဖွင့်ပါ။ Telegram သည် မက်ဆေ့ချ်များကို သိမ်းဆည်းထားပြီး ဖတ်နိုင်ပါသည်။',
  'telegram.stepBot':
    'Telegram တွင် @BotFather ကိုဖွင့်ပြီး /newbot ဟု ပို့ပါ။ ဤ bot ကို အခြားဘာအတွက်မျှ မသုံးပါနှင့်။',
  'telegram.stepToken': 'BotFather ထံမှ ရရှိသော token ကို အောက်တွင် ကူးထည့်ပါ။',
  'telegram.stepPair':
    'ထို့နောက် သင့်ကိုယ်ပိုင်အကောင့်ကို ချိတ်ဆက်ပါ။ Bot သည် အခြားမည်သူ့ကိုမျှ အဖြေမပေးပါ။',
  'telegram.token': 'Bot ၏ token',
  'telegram.tokenHint':
    '၎င်းကို ဤကွန်ပျူတာရှိ သင့်အသုံးပြုသူအကောင့်တစ်ခုတည်းသာ ဖတ်နိုင်သော ဖိုင်တွင် သိမ်းထားပြီး နောက်ထပ် ဘယ်တော့မှ ပြန်မပြပါ။',
  'telegram.folder': 'ဖိုင်တွဲ',
  'telegram.folderHint':
    'pi စတင်အလုပ်လုပ်မည့်နေရာ။ မရှိသေးပါက ဖန်တီးပေးပါမည်။ ၎င်းသည် pi ကို အခြားဖိုင်တွဲများသို့ မဝင်အောင် မတားဆီးပါ။',
  'telegram.connect': 'Bot ချိတ်ဆက်ရန်',
  'telegram.connecting': 'ချိတ်ဆက်နေသည်…',
  'telegram.stateOff': 'ပိတ်ထားသည်',
  'telegram.stateOnline': 'ချိတ်ဆက်ထားသည်',
  'telegram.stateOffline': 'Telegram ကို ဆက်သွယ်၍မရပါ။ ထပ်ကြိုးစားနေသည်…',
  'telegram.stateConflict':
    'pi ၏ Telegram extension ကဲ့သို့ အခြားပရိုဂရမ်တစ်ခုက ဤ bot ကို သုံးနေသည်။ ဤနေရာတွင် အခြား bot တစ်ခုကို သုံးပါ၊ သို့မဟုတ် ထိုနေရာတွင် ၎င်းကို ရပ်ပါ။',
  'telegram.stateToken':
    'Telegram သည် ဤ token ကို လက်မခံတော့ပါ။ @BotFather ထံမှ token အသစ်ကို ထည့်ပါ။',
  'telegram.stateFile':
    'telegram.json ဖိုင်ကို သုံး၍မရပါ။ ဖိုင်ပျက်စီးနေသည်၊ သို့မဟုတ် ဤကွန်ပျူတာ၏ အခြားအသုံးပြုသူများက ၎င်းကို ဖတ်နိုင်နေသည်။ Bot ကို ပြန်လည်သတ်မှတ်ပါ။',
  'telegram.stateNotHere':
    'Bot သည် ဤ pi-web တွင် ယခု အလုပ်မလုပ်နိုင်ပါ။ pi-web ကို ပြန်လည်စတင်ပါ။ Development server တွင် ၎င်းသည် ဘယ်တော့မှ အလုပ်မလုပ်ပါ။',
  'telegram.switch': 'Telegram bot {name} ကို သုံးရန်',
  'telegram.pairName': 'သင့် Telegram အကောင့်ကို ချိတ်ဆက်ပါ',
  'telegram.pairHint': 'ဤအရာကို မလုပ်မချင်း bot သည် မည်သူ့ကိုမျှ အဖြေမပေးပါ။',
  'telegram.pairStart': 'လင့်ခ်ပြရန်',
  'telegram.pairOpen': 'Telegram ဖွင့်ရန်',
  'telegram.pairSteps':
    'ဤလင့်ခ်ကိုဖွင့်ပြီး Telegram တွင် Start ကို နှိပ်ပါ၊ သို့မဟုတ် ဤကုဒ်ကို bot ထံ ပို့ပါ။ ၎င်းကို ၁၀ မိနစ်အတွင်း တစ်ကြိမ်သာ သုံးနိုင်သည်။ မည်သူ့ကိုမျှ မမျှဝေပါနှင့်။',
  'telegram.pairWaiting': 'သင့်မက်ဆေ့ချ်ကို စောင့်နေသည်…',
  'telegram.pairExpired': 'ကုဒ် သက်တမ်းကုန်သွားပါပြီ။',
  'telegram.owner': '{name} သာ bot ကို သုံးနိုင်သည်',
  'telegram.ownerHint': 'အခြားသူများအားလုံး အဖြေမရပါ။',
  'telegram.unpair': 'အကောင့် ချိတ်ဆက်မှုဖြုတ်ရန်',
  'telegram.unpairTitle': '{name} ကို ချိတ်ဆက်မှုဖြုတ်မလား?',
  'telegram.unpairMessage':
    'Bot သည် ဤအကောင့်ကို အဖြေပေးခြင်း ရပ်သွားမည်ဖြစ်ပြီး စောင့်ဆိုင်းနေဆဲ မက်ဆေ့ချ်များကို ပယ်ဖျက်ပါမည်။ pi ယခုလုပ်နေသည့်အရာမှာ ဆက်လက်လုပ်ဆောင်နေပါမည်။',
  'telegram.openSession': 'Session ဖွင့်ရန်',
  'telegram.change': 'ပြောင်းရန်',
  'telegram.newToken': 'Token အသစ် ထည့်ရန်',
  'telegram.remove': 'Bot ဖယ်ရှားရန်',
  'telegram.removeTitle': 'Telegram bot ကို ဖယ်ရှားမလား?',
  'telegram.removeMessage':
    '၎င်းသည် ဤကွန်ပျူတာမှ token ကို ဖျက်ပါမည်။ Session များ ကျန်ရှိနေပါမည်။ Bot ကိုယ်တိုင်ကို ဖျက်ရန် Telegram ရှိ @BotFather ကို သုံးပါ။',
  'telegram.errorFolder': '~/pi-telegram ကဲ့သို့ လမ်းကြောင်းအပြည့်အစုံကို ထည့်ပါ။',
  'telegram.errorTokenForm': 'ဤအရာသည် token မဟုတ်ပါ။ Token သည် 123456789:AbC… ပုံစံမျိုး ဖြစ်သည်',
  'telegram.errorToken': 'Telegram သည် ဤ token ကို လက်မခံပါ။',
  'telegram.errorWebhook':
    'အခြားပရိုဂရမ်တစ်ခုက ဤ bot ၏ မက်ဆေ့ချ်များကို လက်ခံနေသည်။ pi-web အတွက် bot အသစ်တစ်ခု ဖန်တီးပါ။',
  'telegram.errorUnreachable': 'Telegram ကို ဆက်သွယ်၍မရခဲ့ပါ။ ထပ်ကြိုးစားပါ။',
  'telegram.errorNotSaved': 'ဤအရာကို ကွန်ပျူတာတွင် သိမ်းဆည်း၍မရခဲ့ပါ။',
  'telegram.errorGone': 'ဤအရာကို အခြားဝင်းဒိုးတစ်ခုတွင် ပြောင်းလဲခဲ့သည်။',

  'previews.title': 'အစမ်းကြည့်ရှုမှု',
  'previews.name': 'လည်ပတ်နေသော အက်ပ်များကို အစမ်းကြည့်ရှုခြင်း',
  'previews.hint':
    'Dev server ကဲ့သို့ pi-web နှင့် ကွန်ပျူတာတစ်လုံးတည်းတွင် လည်ပတ်နေသော အက်ပ်ကို သင့်ဘရောက်ဇာတွင် ဖွင့်ပါ။',
  'previews.access':
    'သင့်စက်ပစ္စည်းအားလုံးတွင် ဖွင့်နိုင်သော်လည်း သင့် Tailscale ကွန်ရက်အတွင်း၌သာ ဖြစ်ပြီး pi-web သို့ လက်မှတ်ထိုးဝင်ထားမှသာ ဖွင့်နိုင်သည်။',
  'previews.localOnly':
    'ထိုကွန်ပျူတာတွင်သာ ဖွင့်နိုင်သည်။ သင့်အခြားစက်ပစ္စည်းများအတွက် Tailscale နှင့် access token လိုအပ်သည်။',
  'previews.openNow': 'ယခု ဖွင့်ထားသည်များ',
  'previews.empty': 'အစမ်းကြည့်ရှုမှု မရှိသေးပါ။ သင့်အက်ပ် လည်ပတ်နေသော port ကို ထည့်ပါ။',
  'previews.port': 'ပေါ့တ်',
  'previews.add': 'ထည့်ရန်',
  'previews.untitled': 'Port {port} ရှိ အက်ပ်',
  'previews.running': 'Port {port} တွင် လည်ပတ်နေသည်',
  'previews.stopped': 'လည်ပတ်မနေပါ၊ port {port}',
  'previews.open': 'ဖွင့်ရန်',
  'previews.openNamed': '{name} ကို ဖွင့်ရန်',
  'previews.close': 'ပိတ်ရန်',
  'previews.closeNamed': '{name} ကို ပိတ်ရန်',
  'previews.closeAll': 'အားလုံး ပိတ်ရန်',
  'previews.choose': 'အက်ပ်',
  'previews.another': 'အခြားအက်ပ်…',
  'previews.reload': 'ပြန်လည်တင်ရန်',
  'previews.newTab': 'တဘ်အသစ်တွင် ဖွင့်ရန်',
  'previews.loading': '{name} ကို ဖွင့်နေသည်…',
  'previews.emptyTitle': 'သင့်လည်ပတ်နေသော အက်ပ်ကို ဤနေရာတွင် ကြည့်ပါ',
  'previews.stoppedTitle': '{name} လည်ပတ်မနေပါ',
  'previews.stoppedText':
    'Port {port} တွင် တုံ့ပြန်မှု မရှိပါ။ အက်ပ် လည်ပတ်သည်နှင့် ဤနေရာတွင် ပြန်လည်ပေါ်လာမည်။',
  'previews.ask': 'pi ကို စတင်ခိုင်းရန်',
  'previews.askText': 'ကျေးဇူးပြု၍ အက်ပ်ကို port {port} တွင် စတင်ပေးပါ။',
  'previews.end': 'အစမ်းကြည့်ရှုမှုကို ပိတ်ရန်',
  'previews.openPreview': 'အစမ်းကြည့်ရှုမှုကို ဖွင့်ရန်',
  'previews.grabbing': '{name} က ကီးဘုတ်ကို ဆက်တိုက် ရယူနေသောကြောင့် ၎င်းကို ဆက်လက် မပြသတော့ပါ။',
  'previews.showAgain': 'ပြန်ပြရန်',
  'previews.errorOff': 'အစမ်းကြည့်ရှုမှုများကို ပိတ်ထားသည်။',
  'previews.errorBadPort': '1 နှင့် 65535 ကြားရှိ port တစ်ခုကို ထည့်ပါ။',
  'previews.errorOwnPort': 'ဤ port သည် pi-web ၏ port ဖြစ်သည်။ သင့်အက်ပ်၏ port ကို ထည့်ပါ။',
  'previews.errorNoPort': 'ဖွင့်ထားသော အစမ်းကြည့်ရှုမှုများ များလွန်းနေသည်။ တစ်ခုကို အရင်ပိတ်ပါ။',
  'previews.errorAddress': 'Tailscale က ဤအက်ပ်အတွက် လိပ်စာ မပေးနိုင်ခဲ့ပါ- {error}',

  'settings.mcpServers': 'MCP ဆာဗာများ',
  'settings.mcpIntro':
    'Model Context Protocol ဆာဗာများသည် pi ကို အပိုကိရိယာများ ပေးသည်။ ၎င်းတို့သည် သင့် user-level ဆာဗာများဖြစ်ပြီး ပရောဂျက်တိုင်းတွင် ရနိုင်သည်။',
  'settings.mcpApplyHint':
    'ပြောင်းလဲမှုများသည် session အသစ်များတွင် သက်ရောက်သည်။ လည်ပတ်နေပြီးသား session တစ်ခုတွင် /reload ကို ပို့ပါ။',
  'settings.mcpConfigError': 'ဤဖိုင်ကို ကိုယ်တိုင်မပြင်မချင်း ဤနေရာတွင် တည်းဖြတ်၍ မရပါ: {error}',
  'settings.mcpEmpty': 'MCP ဆာဗာ မရှိသေးပါ။',
  'settings.mcpIncomplete': 'command သို့မဟုတ် URL မရှိပါ',
  'settings.mcpAdd': 'ဆာဗာ ထည့်ရန်',
  'settings.mcpAddTitle': 'MCP ဆာဗာ ထည့်ရန်',
  'settings.mcpEditTitle': '“{name}” ကို တည်းဖြတ်ရန်',
  'settings.mcpEdit': 'တည်းဖြတ်ရန်',
  'settings.mcpEditNamed': '{name} ကို တည်းဖြတ်ရန်',
  'settings.mcpRemove': 'ဖယ်ရှားရန်',
  'settings.mcpRemoveNamed': '{name} ကို ဖယ်ရှားရန်',
  'settings.mcpEnabled': 'ဖွင့်ထားသည်',
  'settings.mcpEnabledNamed': '{name} ကို ဖွင့်ရန်',
  'settings.mcpConfirmRemove': 'MCP ဆာဗာ “{name}” ကို ဖယ်ရှားမလား။',
  'settings.mcpConfirmRemoveMessage':
    '၎င်း၏ entry ကို mcp.json မှ ဖျက်ပစ်သည်။ ၎င်းအတွက် သိမ်းထားသော OAuth sign-in ကို ထားရှိသည်။',
  'settings.mcpName': 'အမည်',
  'settings.mcpNameHint': 'စာလုံးများ၊ ဂဏန်းများ၊ _ နှင့် - သာ။',
  'settings.mcpTransport': 'အမျိုးအစား',
  'settings.mcpTransportStdio': 'စက်တွင်း command (stdio)',
  'settings.mcpTransportHttp': 'အဝေးမှ URL (streamable HTTP)',
  'settings.mcpCommand': 'Command',
  'settings.mcpCommandHint':
    'shell command line မဟုတ်ဘဲ executable တစ်ခုတည်း။ argument များကို အောက်တွင် ထည့်ပါ။',
  'settings.mcpArgs': 'Argument များ',
  'settings.mcpArgsHint': 'စာကြောင်းတစ်ကြောင်းလျှင် argument တစ်ခု။',
  'settings.mcpEnv': 'Environment variable များ',
  'settings.mcpHeaders': 'Header များ',
  'settings.mcpPairsHint':
    'စာကြောင်းတစ်ကြောင်းလျှင် KEY=VALUE တစ်ခု။ environment variable တစ်ခုကို ဖတ်ရန် ${NAME} ကို အသုံးပြုပါ။ သိမ်းထားသော literal တန်ဖိုးများကို ******** အဖြစ် ပြသည်; တန်ဖိုးကို ဆက်ထိန်းရန် ၎င်းကို ထားရှိပါ။',
  'settings.mcpBadPair': 'KEY=VALUE ကို မျှော်လင့်ထားသော်လည်း “{line}” ကို ရရှိသည်',
  'settings.mcpCwd': 'အလုပ်လုပ်ရာ ဖိုလ်ဒါ',
  'settings.mcpUrl': 'URL',
  'settings.mcpUrlHint':
    'streamable HTTP endpoint ဖြစ်ပြီး များသောအားဖြင့် /mcp ဖြင့် အဆုံးသတ်သည်။ Legacy SSE endpoint များကို မထောက်ပံ့ပါ။',
  'settings.mcpDescription': 'ဖော်ပြချက်',
  'settings.mcpDescriptionHint':
    'ဆာဗာက ပေးသော အရာနှင့် ပတ်သက်၍ ဝါကျတစ်ကြောင်း။ pi က ၎င်း၏ ကိရိယာများကို ရှာတွေ့ရန် ကူညီသည်။',
  'settings.mcpExposure': 'ကိရိယာ ဖော်ထုတ်မှု',
  'settings.mcpExposureDefault': 'မူရင်း (codemode)',
  'settings.mcpExposureHint':
    'codemode: script များမှ ခေါ်ဆိုသည်။ deferred: tool search ဖြင့် တင်ဆောင်သည်။ direct: model သို့ အမြဲ ကြေညာသည်။ hidden: မရောက်ရှိနိုင်ပါ။',
  'settings.mcpKeptFields': 'ဤ entry ရှိ အခြားဆက်တင်များကို ယခုအတိုင်း ထားရှိသည်: {fields}',

  'settings.about': 'အကြောင်း',
  'settings.docs': 'စာရွက်စာတမ်း',
  'settings.docsHint': 'pi-web အတွက် လမ်းညွှန်များနှင့် ဗိသုကာ စာရွက်စာတမ်းများ။',
  'settings.openDocs': 'စာရွက်စာတမ်း ဖွင့်',
  'settings.github': 'GitHub',
  'settings.githubHint': 'pi-web သည် သင့်အတွက် အသုံးဝင်ပါက repo ကို ⭐ ပေးပါ။',
  'settings.starGithub': 'GitHub တွင် ကြယ်ပေး',
  'settings.sponsor': 'ပံ့ပိုးသူ',
  'settings.sponsorHint':
    'ဖန်တီးသူကို ပံ့ပိုးခြင်းဖြင့် pi-web ၏ ဆက်လက်ဖွံ့ဖြိုးတိုးတက်မှုကို ပံ့ပိုးပါ။',
  'settings.becomeSponsor': 'ပံ့ပိုးသူ ဖြစ်လာပါ',

  // ── Keyboard shortcuts modal ──
  'shortcuts.title': 'ကီးဘုတ် ဖြတ်လမ်းများ',
  'shortcuts.searchPlaceholder': 'ဖြတ်လမ်းများ ရှာဖွေ...',
  'shortcuts.searchAria': 'ကီးဘုတ် ဖြတ်လမ်းများ ရှာဖွေ',
  'shortcuts.empty': 'ကိုက်ညီသော ဖြတ်လမ်း မတွေ့ပါ',
  'shortcuts.catGeneral': 'အထွေထွေ',
  'shortcuts.catComposer': 'ချတ် ရေးသားကိရိယာ',
  'shortcuts.catVim': 'Vim လမ်းညွှန်',
  'shortcuts.diffNote': 'Diff ဝင်းဒိုးတွင်',
  'shortcuts.scratchpadNote': 'မှတ်စုစာမျက်နှာ လှုပ်ရှားနေသောအခါ',
  'shortcuts.editNotes': 'မှတ်စုစာမျက်နှာကို တည်းဖြတ်ရန်',
  'shortcuts.previewNotes': 'မှတ်စုစာမျက်နှာကို အစမ်းကြည့်ရန်',
  'shortcuts.vimNote': 'ချတ်ထည့်သွင်းမှု မလှုပ်ရှားသောအခါ',
  'shortcuts.searchSessions': 'ဆက်ရှင်များ ရှာဖွေ',
  'shortcuts.toggleSidebar': 'ဘေးဘားတန်း ပြောင်း (သစ်ပင်)',
  'shortcuts.newSession': 'ဆက်ရှင်အသစ်',
  'shortcuts.toggleTheme': 'အပြင်အဆင် ပြောင်း (အမှောင်/အလင်း)',
  'shortcuts.toggleTerminal': 'Terminal ဖွင့်/ပိတ်ရန်',
  'shortcuts.toggleHelp': 'ဖြတ်လမ်း အကူအညီ ပြောင်း',
  'shortcuts.focusInput': 'ချတ်ထည့်သွင်းမှု အာရုံစိုက်',
  'shortcuts.cycleThinking': 'တွေးခေါ်မှု မုဒ် ပြောင်း',
  'shortcuts.switchModel': 'မော်ဒယ် ရွေး/ပြောင်း',
  'shortcuts.compact': 'context ကို ချုံ့ရန် (Enter ဖြင့် အတည်ပြုပါ)',
  'shortcuts.submit': 'စာပို့ရန် (pi အလုပ်လုပ်နေစဉ် တန်းစီထားမည်)',
  'shortcuts.steer': 'လက်ရှိတုံ့ပြန်မှုကို ဦးတည်ရန်',
  'shortcuts.scrollDown': 'အောက်သို့ လှိမ့်',
  'shortcuts.scrollUp': 'အပေါ်သို့ လှိမ့်',
  'shortcuts.scrollTop': 'ထိပ်သို့ လှိမ့်',
  'shortcuts.scrollBottom': 'အောက်ဆုံးသို့ လှိမ့်',
  'shortcuts.noteOutsideInput': 'ထည့်သွင်းမှု အပြင်',
  'shortcuts.noteInsideInput': 'ထည့်သွင်းမှု အတွင်း',
  'shortcuts.noteInSearch': 'ဆက်ရှင် ရှာဖွေမှုတွင်',
  'shortcuts.openSettings': 'ဆက်တင်များ ဖွင့်',
  'shortcuts.catToggles': 'ပြခြင်းနှင့် ဖျောက်ခြင်း',
  'shortcuts.toggleActivity': 'လုပ်ဆောင်မှု မြင်ကွင်း ဖွင့် သို့မဟုတ် ပိတ်',
  'shortcuts.toggleThinking': 'စဉ်းစားမှု ပြ သို့မဟုတ် ဖျောက်',
  'shortcuts.toggleTools': 'တူးလ် ခေါ်ဆိုမှုများ ပြ သို့မဟုတ် ဖျောက်',
  'shortcuts.toggleToolOutputs': 'တူးလ် ရလဒ် ဖြန့် သို့မဟုတ် ခေါက်',
  'shortcuts.settingsHint':
    'ဖြတ်လမ်းခလုတ်တစ်ခုကို ရွေးပြီး ကီးဘုတ်ပေါ်တွင် ခလုတ်အသစ်များကို နှိပ်ပါ။ Escape နှိပ်လျှင် ပယ်ဖျက်သည်။',
  'shortcuts.loadFailed':
    'သင့်ဖြတ်လမ်းများကို ဖွင့်ယူ၍ မရပါ၊ ထို့ကြောင့် ယခု ပြောင်းလဲ၍ မရနိုင်ပါ။',
  'shortcuts.pressKeys': 'ခလုတ်များ နှိပ်ပါ…',
  'shortcuts.change': '{action}: {keys}။ ဖြတ်လမ်းခလုတ် ပြောင်း',
  'shortcuts.reset': '{action}: {keys} သို့ ပြန်သတ်မှတ်',
  'shortcuts.resetTo': '{keys} သို့ ပြန်သတ်မှတ်',
  'shortcuts.resetAll': 'ဖြတ်လမ်းခလုတ်အားလုံး ပြန်သတ်မှတ်',
  'shortcuts.resetAllTitle': 'ဖြတ်လမ်းခလုတ်အားလုံး ပြန်သတ်မှတ်မလား?',
  'shortcuts.resetAllMessage': 'သင်ပြောင်းထားသော ဖြတ်လမ်းခလုတ်တိုင်း မူလအတိုင်း ပြန်ဖြစ်သွားပါမည်။',
  'shortcuts.taken': '{keys} ကို “{action}” အတွက် အသုံးပြုထားပြီးဖြစ်သည်။',
  'shortcuts.reserved': '{keys} ကို အခြားအရာအတွက် လိုအပ်သည်။ အခြားခလုတ်များ ရွေးပါ။',
  'shortcuts.needsCommand': '{key} ကို ဖိထားပြီး စာလုံး၊ ဂဏန်း သို့မဟုတ် သင်္ကေတတစ်ခု နှိပ်ပါ။',
  'shortcuts.needsSingleKey':
    'Ctrl, ⌘ သို့မဟုတ် Alt မပါဘဲ စာလုံး၊ ဂဏန်း သို့မဟုတ် သင်္ကေတတစ်ခု နှိပ်ပါ။',
  'shortcuts.browserKeys':
    'အချို့ဘရောက်ဇာများသည် {example} ကဲ့သို့သော ခလုတ်များကို ၎င်းတို့အတွက် သီးသန့်ထားသည်။ ဖြတ်လမ်းခလုတ်တစ်ခု အလုပ်မလုပ်ပါက အခြားခလုတ်များ ရွေးပါ။',

  // ── Git footer (branch + PR actions) ──
  'git.createPr': 'PR ဖန်တီး',
  'git.createDraftPr': 'မူကြမ်း PR ဖန်တီး',
  'git.createPrManually': 'PR ကို ကိုယ်တိုင် ဖန်တီး',
  'git.viewPr': 'PR ကြည့်',
  'git.mergePr': 'PR ပေါင်းစည်း',
  'git.commitPush': 'Commit & push',
  'git.noRemote': 'GitHub remote ပြင်ဆင်မထားပါ',
  'git.renameFailed': 'အမည်ပြောင်း၍ မရပါ',
  'git.currentBranch': 'လက်ရှိ branch',
  'git.renameBranch': 'branch အမည်ပြောင်း',
  'git.newBranchName': 'branch အမည်သစ်',
  'git.moreActions': 'နောက်ထပ် git လုပ်ဆောင်ချက်များ',

  // ── btw floating chat window ──
  'btw.newChat': 'btw ချတ်အသစ်',
  'btw.new': 'အသစ်',
  'btw.inputPlaceholder': 'တစ်ခုခု ရိုက်ပါ...',
  'btw.working': 'လုပ်ဆောင်နေ…',
  'btw.stop': 'ရပ်',
  'btw.emptyHasSession': 'မက်ဆေ့ချ်မရှိသေး — နှုတ်ဆက်လိုက်ပါ။',
  'btw.emptyNoSession': 'btw ချတ် စတင်ရန် မက်ဆေ့ချ်တစ်ခု ရိုက်ပါ၊ သို့မဟုတ် "အသစ်" ကိုနှိပ်ပါ။',

  // ── Files in the chat ──
  'files.enlarge': '{name} ကို ချဲ့ကြည့်',
  'files.picture': 'ပုံ {number}',
  'files.viewer': 'ချဲ့ထားသော ပုံ',
  'files.position': '{count} ခုအနက် {number}',
  'files.previous': 'ယခင်ပုံ',
  'files.next': 'နောက်ပုံ',
  'files.webPage': 'ဝဘ်စာမျက်နှာ',
  'files.document': 'စာရွက်စာတမ်း',
  'files.showMore': 'နောက်ထပ် {count} ခု ပြ',
  'files.loading': 'ဖွင့်နေသည်…',
  'files.missing': '{name} မရှိတော့ပါ',
  'files.large': '{name} သည် ကြီးလွန်းသဖြင့် ဤနေရာတွင် မပြနိုင်ပါ',
  'files.sensitive': '{name} တွင် အကောင့်ဝင်ရောက်ရေး အချက်အလက် ပါဝင်နိုင်သဖြင့် မပြထားပါ',
  'files.failed': '{name} ကို ဤဘရောက်ဇာတွင် မပြနိုင်ပါ',
  'files.unavailable': '{name} ကို ယခု မပြနိုင်ပါ',

  // ── Artifacts panel actions ──
  'artifact.copy': 'ကူးယူ',
  'artifact.copySource': 'source ကူးယူ',
  'artifact.download': 'ဒေါင်းလုဒ်',
  'artifact.preview': 'အစမ်းကြည့်',
  'artifact.runPreview': 'အစမ်းကြည့် လုပ်ဆောင်',
  'artifact.showSource': 'source ပြ',
  'artifact.reload': 'ဖိုင်ကို ပြန်ဖွင့်',
  'artifact.pageEnded':
    'ဤစာမျက်နှာကို အချိန်အတန်ကြာပြီးနောက် ပိတ်လိုက်ပြီဖြစ်၍ ၎င်း၏ ဖိုင်များကို ဖွင့်၍ မရတော့ပါ။',
  'artifact.openAgain': 'ထပ်ဖွင့်',
  'artifact.emptyHidden':
    'သင့် filter ကြောင့် {count} {noun} ဖျောက်ထားသည် — <a href="/settings">ဆက်တင်များ</a> တွင် ချိန်ညှိပါ။',
  'artifact.emptyNone': 'ဤ session တွင် အာတိဖက် မရှိသေးပါ။',
  'artifact.nounOne': 'အာတိဖက်',
  'artifact.nounMany': 'အာတိဖက်များ',
  'annotation.saveFailed': 'မှတ်ချက်ကို မသိမ်းနိုင်ပါ - {error}',
  'annotation.notSaved': 'ဤမှတ်ချက်ကို မသိမ်းရသေးပါ။',
  'annotation.deleteFailed': 'မှတ်ချက်ကို မဖျက်နိုင်ပါ - {error}',
  'annotation.empty': 'မှတ်ချက်ထည့်ရန် မက်ဆေ့ခ်ျ သို့မဟုတ် အာတိဖက်ရှိ စာသားကို ရွေးပါ။',
  'annotation.deleteNote': 'မှတ်ချက်ဖျက်မည်',
  'annotation.sendNotesToPi': '{count} {noun} ကို pi သို့ ပို့မည်',
  'annotation.noteOne': 'မှတ်ချက်',
  'annotation.noteMany': 'မှတ်ချက်များ',
  'annotation.addNote': 'မှတ်ချက်ထည့်မည်',
  'annotation.addNotePlaceholder': 'မှတ်ချက်ထည့်မည်…',
  'annotation.cancel': 'ပယ်ဖျက်',
  'annotation.saveNote': 'မှတ်ချက်သိမ်းမည်',
  'annotation.addToChat': 'ဆက်စကားသို့ ထည့်မည်',
  'annotation.comment': 'မှတ်ချက်ပြုမည်',

  // ── Artifacts help modal (HTML — rendered via {@html}) ──
  'artifactHelp.intro':
    '<strong>အာတိဖက်များ</strong> ဆိုသည်မှာ အေးဂျင့် ရေးသားခဲ့သော သို့မဟုတ် ဖော်ပြခဲ့သော ဖိုင်များနှင့် မျှဝေခဲ့သော ပိုကြီးသည့် code block များဖြစ်ပြီး တစ်နေရာတည်းတွင် ရှာဖွေ၊ ဖတ်ရှု၊ ကူးယူ သို့မဟုတ် ဒေါင်းလုဒ်လုပ်နိုင်ရန် စကားဝိုင်းမှ ထုတ်ယူထားခြင်း ဖြစ်သည်။',
  'artifactHelp.viewing':
    '<strong>ကြည့်ရှုခြင်း။</strong> စာရင်းမှ တစ်ခုကို ရွေးပါ သို့မဟုတ် chat ထဲရှိ ဖိုင်တစ်ခုကို နှိပ်ပါ။ HTML၊ SVG နှင့် Markdown ဖိုင်များသည် အစမ်းကြည့်အဖြစ် ပွင့်ပြီး source သို့ ပြောင်းကြည့်နိုင်သည်။ ဝဘ်စာမျက်နှာသည် ၎င်းဘေးရှိ ဖိုင်များနှင့်အတူ pi-web မှ သီးခြားခွဲ၍ အလုပ်လုပ်သည်။',
  'artifactHelp.annotating':
    '<strong>မှတ်ချက်ရေးခြင်း။</strong> မှတ်ချက်ထားရန် အာတိဖက်တစ်ခု၏ source ရှိ စာသားကို ရွေးပါ။ သင့်မှတ်ချက်များသည် <em>မှတ်ချက်များ</em> တက်ဘ်တွင် စုဆောင်းပြီး ၎င်းတို့သို့ ပြန်သွားနိုင်သည် သို့မဟုတ် အေးဂျင့်ထံ ပို့နိုင်သည်။',
  'artifactHelp.upToDate':
    '<strong>နောက်ဆုံးအခြေအနေအတိုင်း ရှိနေခြင်း။</strong> အေးဂျင့် <em>ရေးသား</em> သို့မဟုတ် <em>တည်းဖြတ်</em>သော ဖိုင်များသည် အလိုအလျောက် အပ်ဒိတ်ဖြစ်ပြီး ရိုးရှင်းသော အမည်ပြောင်းခြင်း သို့မဟုတ် ဖျက်ခြင်းများ (<code>mv</code>, <code>git mv</code>, <code>rm</code>) ကိုလည်း ခြေရာခံသည်။ HTML၊ SVG နှင့် Markdown ဖိုင်များကို disk မှ ဖတ်သဖြင့် ယခု ရှိနေသည့်အတိုင်း ပြသည်။ အခြားဖိုင်များအတွက်မူ စကားဝိုင်းတွင် ဖော်ပြထားသည်ကိုသာ မြင်ရသည်— <code>sed</code> သို့မဟုတ် output redirect ကဲ့သို့သော အခြား shell command များ၏ ပြောင်းလဲမှုများ ထိုနေရာတွင် မပါဝင်ပါ။',
  'artifactHelp.note':
    'အာတိဖက်များသည် တိုက်ရိုက်မြင်ကွင်း၏ အစိတ်အပိုင်းသာဖြစ်ပြီး ထုတ်ယူသော snapshot များတွင် မပါဝင်ပါ။',

  // ── Version modal ──
  'version.unavailable': 'ဗားရှင်း အချက်အလက် မရရှိနိုင်ပါ။',
  'version.checkForUpdates': 'အပ်ဒိတ်များ စစ်ဆေး',
  'version.checking': 'စစ်ဆေးနေ…',
  'version.couldNotCheck': 'အပ်ဒိတ်များ စစ်ဆေး၍ မရပါ။',
  'version.devBuild': 'သင်သည် ဒေသတွင်း ဖွံ့ဖြိုးရေး build ကို လုပ်ဆောင်နေသည်။',
  'version.latestPublished': 'နောက်ဆုံး ထုတ်ဝေသည်− {version}',
  'version.devUpdateDisabled':
    'ဒေသတွင်း ပြောင်းလဲမှုများကို မဖျက်စီးစေရန် ဤနေရာတွင် အက်ပ်တွင်း အပ်ဒိတ်ကို ပိတ်ထားသည်။',
  'version.updateAvailable': 'အပ်ဒိတ် ရရှိနိုင်−',
  'version.releaseNotes': 'ထုတ်ဝေမှု မှတ်စုများ',
  'version.updateRestart': 'အပ်ဒိတ်လုပ်၍ ပြန်စ',
  'version.restart': 'ပြန်စ',
  'version.confirmRestart': '{name} ပေါ်ရှိ pi-web ကို ပြန်စမလား?',
  'version.installedSessionStarted':
    '{version} ကို ထည့်သွင်းပြီးပါပြီ၊ သို့သော် ထိုအတောအတွင်း ဆက်ရှင်တစ်ခု စတင်ခဲ့သဖြင့် pi-web ကို ပြန်မစခဲ့ပါ။ ပြန်စပါက ထိုဆက်ရှင် ရပ်တန့်သွားမည်။',
  'version.sessionsStopped': 'ရပ်တန့်သွားမည့် လုပ်ဆောင်နေသော ဆက်ရှင်များ− {count}။',
  'version.sessionsUnknown':
    'လုပ်ဆောင်နေသော ဆက်ရှင်များ ရှိမရှိ စစ်ဆေး၍ မရပါ။ လုပ်ဆောင်နေသည့် ဆက်ရှင်များ ရှိပါက ရပ်တန့်သွားမည်။',
  'version.terminalsEnded': 'အဆုံးသတ်သွားမည့် ဖွင့်ထားသော တာမီနယ်များ− {count}။',
  'version.jobsMayEnd': 'အဆုံးသတ်သွားနိုင်သည့် နောက်ခံ အလုပ်များ− {count}။',
  'version.terminalsUnknown':
    'ဖွင့်ထားသော တာမီနယ်များ ရှိမရှိ စစ်ဆေး၍ မရပါ။ ဖွင့်ထားသည့် တာမီနယ်များ ရှိပါက အဆုံးသတ်သွားမည်။',
  'version.terminalOpened':
    'အပ်ဒိတ် မလုပ်ခဲ့ပါ− ထိုအတောအတွင်း တာမီနယ်တစ်ခု ဖွင့်ခဲ့သည်။ ၎င်းကို အဆုံးသတ်ရန် ထပ်မံ အပ်ဒိတ်လုပ်ပါ။',
  'version.installedTerminalOpened':
    '{version} ကို ထည့်သွင်းပြီးပါပြီ၊ သို့သော် ထိုအတောအတွင်း တာမီနယ်တစ်ခု ဖွင့်ခဲ့သဖြင့် pi-web ကို ပြန်မစခဲ့ပါ။ ပြန်စပါက ထိုတာမီနယ် အဆုံးသတ်သွားမည်။',
  'version.noService':
    'pi-web သည် ဝန်ဆောင်မှု (service) အဖြစ် လုပ်ဆောင်နေခြင်း မဟုတ်ပါ။ ပြန်စပြီးနောက် ၎င်း၏ စက်ပေါ်တွင် သင် ထပ်မံ မစတင်မချင်း ပိတ်နေမည်။',
  'version.serviceUnknown':
    'pi-web ကို သင်ကိုယ်တိုင် စတင်ခဲ့ပါက ပြန်စပြီးနောက် ၎င်း၏ စက်ပေါ်တွင် သင် ထပ်မံ မစတင်မချင်း ပိတ်နေမည်။',
  'version.later': 'နောက်မှ',
  'version.lastChecked': 'နောက်ဆုံး စစ်ဆေးချိန် {when}။',
  'version.onLatest': 'သင်သည် နောက်ဆုံးဗားရှင်းကို သုံးနေသည်။',
  'version.noReleaseNotes': 'ထုတ်ဝေမှု မှတ်စု မရှိပါ။',
  'version.installing': 'အပ်ဒိတ် ထည့်သွင်းနေ…',
  'version.restarting': 'ဆာဗာ ပြန်စနေ…',
  'version.updateFailed': 'အပ်ဒိတ် မအောင်မြင်− {error}',
  'version.reconnecting': 'ပြန်လည်ချိတ်ဆက်နေ…',
  'version.serverNotBack': 'ဆာဗာ ပြန်မလာပါ။ စာမျက်နှာကို ကိုယ်တိုင် ပြန်ဖွင့်ပါ။',

  // ── Custom-language editor (settings) ──
  'settings.copiedTemplate': 'အင်္ဂလိပ် template ကို clipboard သို့ ကူးယူပြီး။',
  'settings.clipboardUnavailable': 'Clipboard မရရှိနိုင် — template ကို အောက်တွင် ထည့်သွင်းပြီး။',
  'settings.invalidJson': 'JSON မမှန်ကန်− {error}',
  'settings.languageSaveFailed':
    'ဘာသာစကား ဆက်တင်ကို သိမ်း၍ မရပါ။ ချိတ်ဆက်မှုကို စစ်ဆေးပြီး ထပ်ကြိုးစားပါ။',
  'settings.expectedArray':
    '{ "code", "label", "strings" } object များ၏ array တစ်ခု မျှော်လင့်ထားသည်။',

  // ── First-session onboarding ──
  'onboarding.title': 'သင့် ပထမဆုံး ဆက်ရှင်ကို စတင်ပါ',
  'onboarding.intro':
    'ပရောဂျက် ဖိုလ်ဒါတစ်ခု ရွေးပါ၊ pi က ထိုနေရာတွင် ဆက်ရှင်တစ်ခု စတင်သည်။ pi-web သည် သင့် နောက်ဆုံးဆက်ရှင်ကို အမြဲ ဖွင့်သည်။',
  'onboarding.folderLabel': 'ပရောဂျက် ဖိုလ်ဒါ',
  'onboarding.start': 'ဆက်ရှင် စတင်ပါ',
  'onboarding.recentFolders': 'လတ်တလော ဖိုလ်ဒါများ',
  'onboarding.hint': 'တာမီနယ်တွင် pi ဖြင့် စတင်သော ဆက်ရှင်များသည် ဤနေရာတွင်လည်း ပေါ်လာသည်။',

  // ── Seasonal greetings ──
  'greeting.newYear.title': '{year} နှစ်သစ်မှာ ပျော်ရွှင်ပါစေ!',
  'greeting.newYear.message':
    'ကောင်းမွန်သော အလုပ်နှင့် ကောင်းမွန်သော အနားယူခြင်းများ ပြည့်စုံသည့် နှစ်တစ်နှစ် ဖြစ်ပါစေ။',
  'greeting.dismissHint': 'ဆက်လက်လုပ်ဆောင်ရန် မည်သည့်ခလုတ်ကိုမဆို နှိပ်ပါ သို့မဟုတ် တို့ပါ',

  // ── The sign-in page (internal/ui/embedded/signin.html has the same English) ──
  'signIn.token.title': 'လက်မှတ်ထိုးဝင်ရန်',
  'signIn.token.lead':
    'တိုကင်ကို ကြည့်ရန် pi-web ဖွင့်ထားသော ကွန်ပျူတာရှိ pi တွင် {command} ဟု ရိုက်ထည့်ပါ။',
  'signIn.token.label': 'ဝင်ရောက်ခွင့် တိုကင်',
  'signIn.token.wrong': 'ဝင်ရောက်ခွင့် တိုကင် မမှန်ကန်ပါ။',
  'signIn.token.submit': 'ဆက်လုပ်ရန်',
  'signIn.email.title': 'လက်မှတ်ထိုးဝင်ရန်',
  'signIn.email.lead':
    'သင့်ကွန်ပျူတာများရှိ pi ကို မည်သည့်ဘရောက်ဇာမှမဆို အသုံးပြုပါ။ အီးမေးလ်ကုဒ်ဖြင့် လက်မှတ်ထိုးဝင်ပါ၊ စကားဝှက် မလိုပါ။',
  'signIn.email.label': 'အီးမေးလ်',
  'signIn.email.send': 'ကုဒ် ပို့ရန်',
  'signIn.email.sending': 'ပို့နေသည်…',
  'signIn.email.newHere': 'အသစ်လား။ ဤအဆင့်များဖြင့် သင့်အကောင့်ကိုပါ ဖန်တီးပေးပါမည်။',
  'signIn.email.byInvitation':
    'လောလောဆယ်တွင် အကောင့်အသစ်များကို ဖိတ်ကြားချက်ဖြင့်သာ ဖွင့်နိုင်ပါသည်။',
  'signIn.email.note':
    'သင့်ဆက်ရှင်များသည် သင့်ကွန်ပျူတာများပေါ်တွင်သာ ရှိနေပါသည်။ သင်မြင်ရသမျှသည် ဤဆိုက်ကို ဖြတ်သန်းသွားသော်လည်း မည်သည့်ဆက်ရှင်ကိုမျှ ကျွန်ုပ်တို့ မသိမ်းဆည်းပါ။',
  'signIn.email.privacy': 'ကိုယ်ရေးလုံခြုံမှု အသေးစိတ်',
  'signIn.email.failed': 'မအောင်မြင်ပါ။ ထပ်စမ်းကြည့်ပါ။',
  'signIn.email.offline': 'ချိတ်ဆက်၍ မရပါ။ ထပ်စမ်းကြည့်ပါ။',
  'signIn.email.error.invalid_email': 'မှန်ကန်သော အီးမေးလ်လိပ်စာ ထည့်ပါ။',
  'signIn.email.error.too_many': 'ကြိုးစားမှု များလွန်းနေသည်။ တစ်မိနစ် စောင့်ပါ။',
  'signIn.code.title': 'သင့်အီးမေးလ်ကို စစ်ကြည့်ပါ',
  'signIn.code.lead': 'ကုဒ် ပို့နိုင်ပါက {email} သို့ ရောက်လာပါမည်။',
  'signIn.code.label': 'အီးမေးလ်ထဲမှ ကုဒ်',
  'signIn.code.hint': '၎င်းကို ဤဘရောက်ဇာတွင် ၁၀ မိနစ်အတွင်း အသုံးပြုပါ။',
  'signIn.code.submit': 'လက်မှတ်ထိုးဝင်ရန်',
  'signIn.code.checking': 'လက်မှတ်ထိုးဝင်နေသည်…',
  'signIn.code.resend': 'ကုဒ် ထပ်ပို့ရန်',
  'signIn.code.resent': 'ကုဒ်အသစ် ပို့နိုင်ပါက မကြာမီ ရောက်လာပါမည်။',
  'signIn.code.otherAddress': 'အခြားလိပ်စာ သုံးရန်',
  'signIn.code.error.wrong_code': 'ကုဒ် မမှန်ပါ သို့မဟုတ် သက်တမ်းကုန်သွားပါပြီ။ ကုဒ်အသစ် တောင်းပါ။',
  'signIn.code.error.too_many': 'ကြိုးစားမှု များလွန်းနေသည်။ တစ်မိနစ် စောင့်ပါ။',
  'signIn.code.error.blocked': 'ဤအကောင့်ဖြင့် လက်မှတ်ထိုးဝင်၍ မရပါ။',
  'signIn.code.error.sign_up_closed': 'အကောင့်ဖွင့်ခြင်းကို မစတင်ရသေးပါ။',
  'signIn.code.error.too_many_accounts':
    'ယနေ့ ဤကွန်ရက်မှ အကောင့်အသစ် များလွန်းနေသည်။ မနက်ဖြန် ထပ်စမ်းကြည့်ပါ။',
  'signIn.code.error.no_more_accounts':
    'သင့်ကုဒ် မှန်ကန်ပါသည်။ သို့သော် ယနေ့အတွက် အကောင့်အသစ်များ ထပ်မံဖန်တီး၍ မရတော့ပါ။ မနက်ဖြန် ထပ်စမ်းကြည့်ပါ။',
  'signIn.code.error.sign_up_failed':
    'ဤအကောင့်ဖွင့်ခြင်းကို အပြီးသတ်၍ မရပါ။ နောက်မှ ထပ်စမ်းကြည့်ပါ။',
  'signIn.second.title': 'ကုဒ် နောက်တစ်ခု',
  'signIn.second.lead':
    'သင့်အကောင့်တွင် အဆင့်နှစ်ဆင့်ဖြင့် လက်မှတ်ထိုးဝင်ခြင်း ဖွင့်ထားသည်။ သင့်အထောက်အထားစိစစ်ရေးအက်ပ်တွင် ယခုပြနေသော ဂဏန်း ၆ လုံးကို ထည့်ပါ။',
  'signIn.second.label': 'အက်ပ်မှ ကုဒ် သို့မဟုတ် ပြန်လည်ရယူရေးကုဒ်',
  'signIn.second.hint':
    'ဖုန်း အနားမှာ မရှိဘူးလား။ ပြန်လည်ရယူရေးကုဒ် တစ်ခုစီကို တစ်ကြိမ်သာ သုံးနိုင်သည်။',
  'signIn.second.submit': 'လက်မှတ်ထိုးဝင်ရန်',
  'signIn.second.restart': 'အစမှ ပြန်စရန်',
  'signIn.second.lostBoth': 'နှစ်ခုလုံး ပျောက်သွားပါပြီ',
  'signIn.over.title': 'အစမှ ပြန်စရန်',
  'signIn.over.lead':
    'အက်ပ်လည်းမရှိ၊ ပြန်လည်ရယူရေး ကုဒ်လည်းမရှိလျှင် မည်သူမျှ သင့်ကို ဝင်ခွင့်မပေးနိုင်ပါ။ အကောင့်ကို ဖျက်ခိုင်းပြီး လိပ်စာတူဖြင့် အကောင့်ပြန်ဖွင့်နိုင်ပါသည်။',
  'signIn.over.lost':
    'သင့်ဆက်တင်များ၊ အပြင်အဆင်များနှင့် သင့်ကွန်ပျူတာများ၏ ချိတ်ဆက်မှုများ ဆုံးရှုံးပါမည်။ သင့်ဆက်ရှင်များသည် သင့်ကွန်ပျူတာများတွင် ဆက်ရှိနေပါမည်။',
  'signIn.over.when': '၇ ရက်အကြာတွင် ဖျက်ပါမည်။ ထိုမတိုင်မီ သင့်ထံ စာပို့ပါမည်။',
  'signIn.over.first':
    'အခြားတစ်ယောက်က နှစ်ဆင့်ခံ လက်မှတ်ထိုးဝင်ခြင်းကို ဖွင့်ထားခြင်းဖြစ်ပါက သင့်ကွန်ပျူတာများတွင် {command} ကို ဦးစွာ run ပြီး သင့်အီးမေးလ်အကောင့်၏ စကားဝှက်ကို ပြောင်းပါ။',
  'signIn.over.submit': 'ကျွန်ုပ်၏အကောင့်ကို ၇ ရက်အကြာတွင် ဖျက်ရန်',
  'signIn.over.asking': 'တောင်းဆိုနေသည်…',
  'signIn.over.date': 'သင့်အကောင့်ကို {date} တွင် ဖျက်ပါမည်',
  'signIn.over.asked':
    'သင်သည် ဤဘရောက်ဇာမှ တောင်းဆိုခဲ့ပါသည်။ ထိုနေ့မတိုင်မီ သင့်ထံ စာပို့ပါမည်။ ထိုနေ့နောက်ပိုင်းတွင် လိပ်စာတူဖြင့် အကောင့်ပြန်ဖွင့်နိုင်ပါသည်။',
  'signIn.over.keepBrowser':
    '၎င်းကို အချိန်မရွေး ရပ်တန့်နိုင်သည်မှာ ဤနေရာတွင်သာ ဖြစ်ပါသည်။ ထိုနေ့အထိ ဤဘရောက်ဇာ၏ ကွတ်ကီးများကို မဖျက်ပါနှင့်။',
  'signIn.over.others':
    'အခြားဘရောက်ဇာတစ်ခုကလည်း တောင်းဆိုထားပါသည်။ သင့်တောင်းဆိုမှုသည် သီးခြားစီ တည်ရှိပါသည်။',
  'signIn.over.withdraw': 'မဖျက်ပါနှင့်',
  'signIn.over.withdrawing': 'ရပ်တန့်နေသည်…',
  'signIn.over.back': 'နောက်သို့',
  'signIn.over.unknown':
    'ဝဘ်ဆိုက်က အကြောင်းမပြန်သောကြောင့် သင့်အကောင့်ကို ဖျက်မည် မဖျက်မည်ကို မသိရပါ။ ထပ်စမ်းကြည့်ပါ။',
  'signIn.over.error.start_over_wait':
    'လက်မှတ်ထိုးဝင်ထားသူတစ်ဦးက မကြာသေးမီက ဤအကောင့်ကို ဆက်ထားရန် ရွေးခဲ့ပါသည်။ တစ်ပတ်အကြာတွင် ထပ်စမ်းကြည့်ပါ။',
  'signIn.second.error.wrong_code':
    'ကုဒ် မမှန်ပါ သို့မဟုတ် အသုံးပြုပြီးသား ဖြစ်သည်။ ဆက်တိုက် မအောင်မြင်ပါက သင့်ဖုန်း၏ အချိန်ကို အလိုအလျောက်ဟု သတ်မှတ်ပါ။',
  'signIn.second.error.used_code': 'ထိုကုဒ်ကို အသုံးပြုပြီးပါပြီ။ နောက်ကုဒ်ကို စောင့်ပါ။',
  'signIn.second.error.second_expired':
    'ဤလက်မှတ်ထိုးဝင်ခြင်း သက်တမ်းကုန်သွားပါပြီ။ အီးမေးလ်ကုဒ်အသစ်ဖြင့် အစမှ ပြန်စပါ။',
  'signIn.second.error.app_limit':
    'ယနေ့ အက်ပ်ကုဒ် အမှား များလွန်းနေသည်။ ပြန်လည်ရယူရေးကုဒ်ကို သုံးပါ သို့မဟုတ် မနက်ဖြန် ထပ်စမ်းကြည့်ပါ။',
  'signIn.second.error.app_unavailable':
    'အက်ပ်ကုဒ်များကို လောလောဆယ် စစ်ဆေး၍ မရပါ။ ပြန်လည်ရယူရေးကုဒ်ကို သုံးပါ။',

  // ── Workspace ──
  'workspace.title': 'လုပ်ငန်းခွင်',
  'workspace.name': 'အမည်',
  'workspace.nameHint':
    'သင့်စက်များနှင့် သင်ကိုယ်တိုင်ဖန်တီးထားသော အပြင်အဆင်များသည် ဤလုပ်ငန်းခွင်နှင့် သက်ဆိုင်ပါသည်။ အမည်ပေးထားပါက စက်မီနူး၏ ထိပ်ဆုံးတွင် ပြသပါမည်။',
  'workspace.personal': 'ကိုယ်ပိုင်',
  'workspace.loadFailed': 'လုပ်ငန်းခွင်ကို ဖွင့်၍မရပါ- {error}',
  'workspace.saveFailed': 'အမည်ကို မသိမ်းဆည်းနိုင်ခဲ့ပါ- {error}',
  'workspace.of': '{max} အနက် {used}',
  'workspace.liveTime': 'ယခုလ တိုက်ရိုက်အသုံးပြုချိန်',
  'workspace.liveTimeHint':
    'ဤဝဘ်ဆိုက်က သင့်စက်များအတွက် အလုပ်လုပ်ပေးခဲ့သည့် အချိန်ဖြစ်သည်။ အချိန်ကုန်သွားပါက အဖြေများကို စကားလုံးတစ်လုံးချင်း မပြတော့ဘဲ ပြီးဆုံးမှသာ ပြသပါမည်။ {date} တွင် အစမှ ပြန်လည်စတင်ပါမည်။',
  'workspace.hours': '{max} နာရီအနက် {used} နာရီ',
  'workspace.record': 'မှတ်တမ်း',
  'workspace.recordHint':
    'လွန်ခဲ့သော ရက် ၉၀ အတွင်း ဤနေရာရှိ သင့်စက်များတွင် ဖြစ်ပျက်ခဲ့သည်များ ဖြစ်ပြီး နောက်ဆုံးမှတ်တမ်း အများဆုံး ၁၀၀ ခုအထိ ပြသပါသည်။',
  'workspace.recordEmpty': 'ဘာမျှ မရှိသေးပါ။',
  'workspace.recordFailed': 'မှတ်တမ်းကို ဖွင့်၍မရပါ- {error}',
  'workspace.machineAdded': '{name} ကို ထည့်သွင်းခဲ့သည်',
  'workspace.machineRemoved': '{name} ကို ဖယ်ရှားခဲ့သည်',
  'workspace.updateAsked': '{name} ကို အပ်ဒိတ်လုပ်ရန် တောင်းဆိုခဲ့သည်',
  'workspace.autoUpdateOn': '{name} ၏ အလိုအလျောက် အပ်ဒိတ်များကို ဖွင့်ရန် တောင်းဆိုခဲ့သည်',
  'workspace.autoUpdateOff': '{name} ၏ အလိုအလျောက် အပ်ဒိတ်များကို ပိတ်ရန် တောင်းဆိုခဲ့သည်',
  'workspace.controlAllowed': '{name}: ယခုအခါ အလုပ်တောင်းဆိုခွင့် ရှိသည်',
  'workspace.controlEnded': '{name}: အလုပ်တောင်းဆိုခွင့် မရှိတော့ပါ',
  'workspace.controlWithoutAsking': '{name}: ယခုအခါ သင့်ကို မမေးဘဲ အလုပ်လုပ်ခွင့် ရှိသည်',
  'workspace.controlAsks': '{name}: အလုပ်တစ်ခုစီမတိုင်မီ သင့်ကို ထပ်မံမေးမြန်းမည်',
  'workspace.controlAsked': '{name}: အလုပ်တောင်းဆိုခဲ့သည်',
  'workspace.controlStopped': '{name}: စတင်ထားသော အလုပ်ကို ရပ်တန့်ခဲ့သည်',
  'workspace.controlRead':
    '{name}: စက်ရှင်များ၊ ဖိုလ်ဒါများ သို့မဟုတ် မော်ဒယ်များကို ကြည့်ရှုခဲ့သည်',
  'workspace.controlRefused': '{name} သည် လုပ်ခွင့်မရှိသော အရာတစ်ခုကို တောင်းဆိုခဲ့သည်',
  'workspace.lineReplaced':
    '{name} သည် ယခင်ချိတ်ဆက်မှု ပွင့်နေဆဲတွင် ထပ်မံချိတ်ဆက်ခဲ့သည်။ ကွန်ရက်ပြတ်တောက်ပြီးနောက် ဤသို့ဖြစ်ခြင်းမှာ ပုံမှန်ဖြစ်သည်။ ထပ်ခါထပ်ခါ ဖြစ်နေပါက ၎င်း၏ကီးကို အခြားကွန်ပျူတာတစ်လုံးတွင် အသုံးပြုနေခြင်း ဖြစ်နိုင်သည်- {name} ကို ဖယ်ရှားပြီး ပြန်လည်ထည့်သွင်းပါ။',

  // ── Account, on the piremotecontrol website ──
  'account.title': 'အကောင့်',
  'account.email': 'အီးမေးလ်',
  'account.signOut': 'ထွက်ရန်',
  'account.devices': 'အကောင့်ဝင်ထားသော စက်များ',
  'account.thisDevice': 'ဤစက်',
  'account.lastUsed': 'နောက်ဆုံးသုံးခဲ့သည် {date}',
  'account.signedIn': 'အကောင့်ဝင်ခဲ့သည် {date}',
  'account.signOutDevice': '{device} မှ ထွက်ရန်',
  'account.signOutOthers': 'အခြားစက်အားလုံးမှ ထွက်ရန်',
  'account.signedOut': 'အကောင့်မှ ထွက်ပြီးပါပြီ။',
  'account.signedOutPartly':
    'အကောင့်မှ ထွက်ပြီးပါပြီ။ ထိုစက်တွင် ဖွင့်ထားဆဲ စာမျက်နှာသည် ရပ်တန့်ရန် ၁၀ မိနစ်ခန့် ကြာနိုင်သည်။',
  'account.failed': 'မအောင်မြင်ပါ။ ထပ်ကြိုးစားပါ။',
  'account.loadFailed': 'ဤအရာကို ဖွင့်၍မရပါ။',
  'account.retry': 'ထပ်ကြိုးစားရန်',

  // ── Two-step sign-in, in Account ──
  'twoStep.title': 'နှစ်ဆင့်ခံ ဝင်ရောက်ခြင်း',
  'twoStep.off': 'ပိတ်ထားသည်',
  'twoStep.offHint':
    'သင့်အီးမေးလ်မှ ကုဒ်ပြီးနောက် သင့်ဖုန်းရှိ authenticator အက်ပ်မှ ကုဒ်ကိုပါ တောင်းပါမည်။ ထို့ကြောင့် သင့်အီးမေးလ်ကို ဖတ်နိုင်သူပင် ဝင်ရောက်၍ မရပါ။',
  'twoStep.lostHint':
    'ပြန်လည်ရယူရေး ကုဒ် ဆယ်ခုကိုလည်း ရရှိပါမည်။ အက်ပ်လည်းမရှိ၊ ပြန်လည်ရယူရေး ကုဒ်လည်းမရှိလျှင် မည်သူမျှ သင့်ကို ဝင်ခွင့်မပေးနိုင်ပါ၊ အီးမေးလ်ဖြင့်လည်း မရပါ။ ထိုအခါ အကောင့်ကို ဖျက်ခိုင်းပြီး အစမှ ပြန်စရုံသာ တတ်နိုင်ပါမည်။',
  'twoStep.setUp': 'စတင်သတ်မှတ်ရန်',
  'twoStep.on': 'ဖွင့်ထားသည်',
  'twoStep.onHint': 'ဝင်ရောက်ရန် သင့်အီးမေးလ်မှ ကုဒ်နှင့် သင့်အက်ပ်မှ ကုဒ်တစ်ခု လိုအပ်သည်။',
  'twoStep.isOff': 'နှစ်ဆင့်ခံ ဝင်ရောက်ခြင်းကို ပိတ်ထားသည်။',
  'twoStep.changeApp': 'အခြားအက်ပ် သို့မဟုတ် ဖုန်းကို သုံးရန်',
  'twoStep.turnOff': 'ပိတ်ရန်',
  'twoStep.offTitle': 'နှစ်ဆင့်ခံ ဝင်ရောက်ခြင်းကို ပိတ်မလား။',
  'twoStep.offMessage':
    'ပိတ်လိုက်ပါက သင့်အီးမေးလ်ကို ဖတ်နိုင်သူ မည်သူမဆို ဝင်ရောက်ပြီး သင့်ကွန်ပျူတာများပေါ်တွင် pi ကို သုံးနိုင်ပါမည်။ သင့်ပြန်လည်ရယူရေးကုဒ်များလည်း သုံးမရတော့ပါ။',
  // {count} is a number.
  'twoStep.codesLeft': 'ကျန်ရှိသော ပြန်လည်ရယူရေးကုဒ်များ- {count}',
  'twoStep.codesLeftHint':
    'သင့်ဖုန်းမပါဘဲ ဝင်ရောက်ရန် ဖြစ်သည်။ ကုဒ်တစ်ခုလျှင် တစ်ကြိမ်သာ သုံးနိုင်သည်။',
  'twoStep.codesFew': 'အနည်းငယ်သာ ကျန်တော့သည်။ မလိုအပ်မီ ကုဒ်အသစ်များ ရယူထားပါ။',
  'twoStep.newCodes': 'ကုဒ်အသစ်များ ရယူရန်',
  'twoStep.newCodesTitle': 'ပြန်လည်ရယူရေးကုဒ်အသစ်များ ရယူမလား။',
  'twoStep.newCodesMessage': 'ယခု သင့်တွင်ရှိသော ကုဒ်များကို ချက်ချင်း သုံးမရတော့ပါ။',
  'twoStep.proveTitle': 'သင်ဖြစ်ကြောင်း အတည်ပြုပါ',
  'twoStep.proveHint':
    'သင်ဝင်ရောက်ခဲ့သည်မှာ ၁၀ မိနစ်ကျော်ပြီဖြစ်၍ ထပ်မံမေးခြင်း ဖြစ်သည်။ ယခုလေးတင် ကုဒ်ဖြင့် ဝင်ခဲ့ပါက နောက်ကုဒ်ကို စောင့်ပါ။',
  'twoStep.appOrRecoveryCode': 'အက်ပ်မှ ကုဒ် သို့မဟုတ် ပြန်လည်ရယူရေးကုဒ်',
  'twoStep.emailCode': 'အီးမေးလ်မှ ကုဒ်',
  'twoStep.emailCodeHint': 'ဤဘရောက်ဇာတွင် ၁၀ မိနစ်အတွင်း သုံးပါ။',
  'twoStep.emailSending': 'သင့်အီးမေးလ်သို့ ကုဒ် ပို့နေသည်…',
  'twoStep.emailSent': 'ကုဒ်ပို့၍ ရပါက {email} သို့ ရောက်ပါမည်။',
  'twoStep.resend': 'ကုဒ် ထပ်ပို့ရန်',
  'twoStep.continue': 'ဆက်လုပ်ရန်',
  'twoStep.scanTitle': 'ဤအကောင့်ကို သင့် authenticator အက်ပ်တွင် ထည့်ပါ',
  'twoStep.scanHint':
    'Google Authenticator၊ 1Password သို့မဟုတ် Apple Passwords ကဲ့သို့သော အက်ပ်ဖြင့် ဤကုဒ်ကို စကင်ဖတ်ပါ။ မည်သူ့ကိုမျှ မပြပါနှင့်။',
  'twoStep.qrLabel': 'authenticator အက်ပ်အတွက် QR ကုဒ်',
  'twoStep.openApp': 'ဤစက်ရှိ အက်ပ်တွင် ဖွင့်ရန်',
  'twoStep.keyHint': 'သို့မဟုတ် ဤကီးကို အက်ပ်ထဲတွင် ရိုက်ထည့်ပါ-',
  'twoStep.appCode': 'အက်ပ်တွင် ယခုပြနေသော ဂဏန်း ၆ လုံး',
  'twoStep.confirmHint':
    'ဤသို့လုပ်ပါက သင့်အခြားစက်အားလုံးမှ ထွက်သွားပါမည်။ သင့်ကွန်ပျူတာများမှာ ဆက်လက် ချိတ်ဆက်ထားပါမည်။',
  'twoStep.turnOn': 'ဖွင့်ရန်',
  'twoStep.useThisApp': 'ဤအက်ပ်ကို သုံးရန်',
  'twoStep.firstWeek':
    'ဖွင့်ပြီးနောက် ၇ ရက်အတွင်း သင့်အီးမေးလ်ကို ဖတ်နိုင်သူသည် ဤအကောင့်ထဲသို့ မဝင်နိုင်သော်လည်း အကောင့်ကို ဖျက်ခိုင်းနိုင်ပါသေးသည်။ မည်သူ ဖတ်နိုင်သည်ကို မသေချာပါက သင့်အီးမေးလ်အကောင့်၏ စကားဝှက်ကို ဦးစွာ ပြောင်းပါ။',
  'twoStep.codesTitle': 'သင့်ပြန်လည်ရယူရေးကုဒ်များကို ယခု သိမ်းပါ',
  'twoStep.codesHint':
    'ကုဒ်တစ်ခုစီဖြင့် သင့်အီးမေးလ်မှ ကုဒ်ပြီးနောက် ဖုန်းမပါဘဲ တစ်ကြိမ် ဝင်ရောက်နိုင်သည်။',
  'twoStep.codesWarning':
    'ဤကုဒ်များကို ယခုတစ်ကြိမ်သာ ပြပါမည်။ ပုံနှိပ်ထားခြင်း သို့မဟုတ် စကားဝှက်မန်နေဂျာတွင် သိမ်းခြင်းကဲ့သို့ သင့်ဖုန်းနှင့် သီးခြားစီ ထားပါ။',
  'twoStep.download': 'ဒေါင်းလုဒ်လုပ်ရန်',
  'twoStep.saved': 'သိမ်းပြီးပါပြီ',
  'twoStep.fileTitle': 'Pi Remote Control အတွက် {email} ၏ ပြန်လည်ရယူရေးကုဒ်များ',
  'twoStep.lostCodes':
    'နှစ်ဆင့်ခံ ဝင်ရောက်ခြင်းကို ဖွင့်ထားသည်။ ဤတစ်ကြိမ်အတွက် ပြန်လည်ရယူရေးကုဒ်များ မရရှိထားပါက ယခုပင် ကုဒ်အသစ်များ ရယူပါ။ သင့်အက်ပ်ရှိ အချက်အလက်ကို မဖျက်ဘဲ ထားပါ- ၎င်းမရှိ၊ ပြန်လည်ရယူရေးကုဒ်လည်း မရှိပါက ဝင်ရောက်၍ မရပါ။',
  'twoStep.lostNewApp':
    'အဖြေ ရောက်မလာသဖြင့် သင့်အကောင့်သည် အက်ပ်အသစ်ကို သုံးနေပြီ ဖြစ်နိုင်သည်။ အက်ပ်နှစ်ခုလုံးရှိ အချက်အလက်များကို မဖျက်ဘဲ ထားပြီး ပြန်လည်ရယူရေးကုဒ်အသစ်များကို ယခုပင် ရယူပါ။',
  'twoStep.lostNewCodes':
    'ကုဒ်အသစ်များ ရောက်မလာပါ၊ သင့်ကုဒ်ဟောင်းများလည်း သုံးမရတော့ခြင်း ဖြစ်နိုင်သည်။ ယခုပင် ကုဒ်အသစ်များ ရယူပါ။',
  'twoStep.unknown': 'နှစ်ဆင့်ခံ ဝင်ရောက်ခြင်းကို ဖွင့်ထားခြင်း ရှိ၊ မရှိ မသိရပါ',
  'twoStep.unknownHint':
    'ဝဘ်ဆိုက်က အဖြေမပေးပါ။ ထပ်မံမစစ်ဆေးရသေးမီ သင့် authenticator အက်ပ်ရှိ အချက်အလက်ကို မဖျက်ပါနှင့်။',
  'twoStep.wrongCode':
    'ကုဒ် မမှန်ပါ။ ဆက်တိုက် မမှန်ပါက သင့်ဖုန်း၏ အချိန်ကို အလိုအလျောက်အဖြစ် သတ်မှတ်ပါ။',
  'twoStep.wrongEmailCode': 'ကုဒ် မမှန်ပါ သို့မဟုတ် သက်တမ်းကုန်သွားပါပြီ။ ကုဒ်အသစ် တောင်းပါ။',
  'twoStep.usedCode': 'ထိုကုဒ်ကို သုံးပြီးပါပြီ။ နောက်ကုဒ်ကို စောင့်ပါ။',
  'twoStep.appUnavailable': 'အက်ပ်ကုဒ်များကို လောလောဆယ် စစ်ဆေး၍ မရပါ။ ပြန်လည်ရယူရေးကုဒ်ကို သုံးပါ။',
  'twoStep.setupExpired':
    'အချိန်ကြာလွန်းသွားသည် သို့မဟုတ် ကုဒ်အမှား များလွန်းသွားသည်။ အစမှ ပြန်စပါ။',
  'twoStep.tooManyChanges': 'ယနေ့ ပြောင်းလဲမှု များလွန်းနေပြီ။ မနက်ဖြန် ထပ်စမ်းကြည့်ပါ။',
  'twoStep.proofLimit':
    'ယနေ့ ကုဒ်အမှား များလွန်းနေပါပြီ။ ဤအရာကို ပြောင်းရန် အကောင့်မှထွက်ပြီး ပြန်ဝင်ပါ။',

  // ── The account will be deleted, on every page of the website ──
  'deletion.title': 'ဤအကောင့်ကို {date} တွင် ဖျက်ပါမည်',
  'deletion.details': 'အသေးစိတ်',
  'deletion.less': 'လျှော့ပြရန်',
  'deletion.why':
    'သင့်အီးမေးလ်ကို ဖတ်နိုင်သူတစ်ဦးက အစမှ ပြန်စရန် တောင်းဆိုခဲ့ပါသည်။ ဆက်တင်များ၊ အပြင်အဆင်များနှင့် သင့်ကွန်ပျူတာများ၏ ချိတ်ဆက်မှုများသည် အကောင့်နှင့်အတူ ပျောက်သွားပါမည်။ သင့်ဆက်ရှင်များသည် သင့်ကွန်ပျူတာများတွင် ဆက်ရှိနေပါမည်။',
  'deletion.firm':
    'ထိုအချိန်က နှစ်ဆင့်ခံ လက်မှတ်ထိုးဝင်ခြင်းကို ဖွင့်ထားသည်မှာ တစ်ပတ်မပြည့်သေးသဖြင့် တောင်းဆိုခဲ့သော ဘရောက်ဇာကသာ ၎င်းကို ရပ်တန့်နိုင်ပါသည်။',
  'deletion.mine': 'သင်သည် ဤဘရောက်ဇာမှ တောင်းဆိုခဲ့ပါသည်။',
  'deletion.notYou':
    'သင် မတောင်းဆိုခဲ့ပါက တစ်စုံတစ်ယောက်သည် သင့်အီးမေးလ်ကို ဖတ်နိုင်နေပါသည်။ သင့်အီးမေးလ်အကောင့်၏ စကားဝှက်ကို ယခုပင် ပြောင်းပါ၊ သင့်ကိုယ်ပိုင် အပြင်အဆင်များကို သိမ်းထားလိုပါက ဆက်တင်များမှ ကူးယူထားပါ။',
  'deletion.keep': 'ကျွန်ုပ်၏အကောင့်ကို ဆက်ထားရန်',
  'deletion.withdraw': 'မဖျက်ပါနှင့်',
  'deletion.failed': 'မအောင်မြင်ပါ။ ထပ်စမ်းကြည့်ပါ။',

  // ── This pi-web, where the website has Account ──
  'thisPiWeb.title': 'ဤ pi-web',
  'thisPiWeb.name': 'အမည်',
  'thisPiWeb.token': 'Access token သတ်မှတ်ထားသည်',
  'thisPiWeb.tokenHint':
    '၎င်းကို ရရှိထားသူ မည်သူမဆို ဤကွန်ပျူတာတွင် သင့်လုပ်ပိုင်ခွင့်များဖြင့် command များ run နိုင်သည်။ ၎င်းကို ကြည့်ရန် pi တွင် ဤသို့ ရိုက်ထည့်ပါ-',
  'thisPiWeb.noToken': 'Access token မသတ်မှတ်ရသေးပါ',
  'thisPiWeb.noTokenHint':
    'Access token မသတ်မှတ်မချင်း pi-web သည် ဤကွန်ပျူတာတွင်သာ အလုပ်လုပ်သည်။ သင့်အခြားစက်များမှ ဖွင့်၍မရပါ။',
  'thisPiWeb.setToken': 'အခြားစက်များတွင် အသုံးပြုနည်း',
  'thisPiWeb.website': '{website} အတွက် စနစ်ထည့်သွင်းထားသည်',
  'thisPiWeb.websiteUnusable': 'ဝဘ်ဆိုက်အတွက် key ကို အသုံးပြု၍မရပါ',
  'thisPiWeb.websiteHint':
    'ထိုဝဘ်ဆိုက်ရှိ အကောင့်ကို အသုံးပြုနိုင်သူ မည်သူမဆို ဤကွန်ပျူတာတွင် command များ run နိုင်သည်။ ၎င်းကို ရပ်ဆိုင်းရန် ဤကွန်ပျူတာရှိ terminal တွင် ဤသို့ run ပါ-',
  'thisPiWeb.websiteUnusableHint':
    'အကြောင်းရင်းကို ကြည့်ရန် ဤကွန်ပျူတာရှိ terminal တွင် ဤသို့ run ပါ-',
  'thisPiWeb.noWebsite': 'ဝဘ်ဆိုက်အတွက် စနစ်ထည့်သွင်းမထားပါ',
  'thisPiWeb.noWebsiteHint':
    'app.piremotecontrol.com ဖြင့် ဤကွန်ပျူတာကို Tailscale မလိုဘဲ မည်သည့် browser မှမဆို အသုံးပြုနိုင်သည်။',
  'thisPiWeb.howToConnect': 'ချိတ်ဆက်နည်း',

  // ── Machines ──
  'machines.title': 'စက်များ',
  'service.securityNote':
    'သင့်အကောင့်ကို အသုံးပြုနိုင်သူ မည်သူမဆို ဤကွန်ပျူတာများပေါ်တွင် command များ run နိုင်သည်။',
  'service.emptyTitle': 'စက် မရှိသေးပါ',
  'service.empty':
    'စက်တစ်လုံး ထည့်ပါ။ ထိုစက်တွင် command တစ်ခု run လိုက်ရုံဖြင့် ဤနေရာတွင် ပေါ်လာပါမည်။',
  'service.machineNeeded':
    'ဤဆက်တင်များနှင့် အချိန်ဇယားများသည် စက်တစ်လုံးနှင့် သက်ဆိုင်သည်။ စက်တစ်လုံးကို အရင်ထည့်ပါ။',
  'service.chooseMachine': 'စက်တစ်လုံးကို ရွေးပါ။',
  'service.runThis': 'ဤ command ကို စက်တွင် run ပါ',
  'service.runThisHint':
    'ထိုစက်ရှိ terminal တွင် သင့်သာမန်အသုံးပြုသူအဖြစ် run ပါ။ ကုဒ်ကို တစ်ကြိမ်သာ သုံးနိုင်ပြီး ၁၀ မိနစ်အတွင်း အကျုံးဝင်သည်။',
  // PowerShell is the name of a Windows program.
  'service.runThisHintWindows':
    'ထိုစက်ရှိ PowerShell တွင် administrator အဖြစ်မဟုတ်ဘဲ သင့်သာမန်အသုံးပြုသူအဖြစ် run ပါ။ ကုဒ်ကို တစ်ကြိမ်သာ သုံးနိုင်ပြီး ၁၀ မိနစ်အတွင်း အကျုံးဝင်သည်။',
  // Above the choice between "macOS / Linux" and "Windows", for screen readers.
  'service.system': 'စက်၏ စနစ်',
  'service.windowsTried':
    'အသစ်- ယခုအချိန်အထိ Windows Server 2025 တွင်သာ စမ်းသပ်ထားပြီး Windows 10 သို့မဟုတ် 11 တွင်လည်းကောင်း၊ ARM processor များတွင်လည်းကောင်း၊ administrator အခွင့်အရေးမရှိဘဲလည်းကောင်း မစမ်းသပ်ရသေးပါ။',
  'service.copy': 'ကူးယူရန်',
  'service.copied': 'ကူးယူပြီးပါပြီ',
  'service.waiting': 'စက် ချိတ်ဆက်လာသည်ကို စောင့်နေသည်…',
  'service.preparing': 'ကုဒ် ရယူနေသည်…',
  'service.codeExpired': 'ဤကုဒ် သက်တမ်းကုန်သွားပါပြီ။',
  'service.newCode': 'ကုဒ်အသစ်',
  // The new machine has made its connection.
  'service.added': '{name} ချိတ်ဆက်ပြီးပါပြီ',
  'service.addNote':
    'သင့်အကောင့်ကို အသုံးပြုနိုင်သူ မည်သူမဆို ထိုစက်ပေါ်တွင် command များ run နိုင်ပြီး terminal မှလည်း run နိုင်သည်။',
  'service.whatItCan': 'ဤဝဘ်ဆိုက်က ထိုစက်တွင် လုပ်ဆောင်နိုင်သည့်အရာများ',
  'service.passesThrough':
    'သင်မြင်ရသည့်အရာများသည် ဤဝဘ်ဆိုက်ကို ဖြတ်သန်းသွားသော်လည်း ဝဘ်ဆိုက်က မည်သည့်အရာကိုမျှ သိမ်းဆည်းမထားပါ။',
  'service.manage': 'စက်များကို စီမံရန်',
  'service.options': '{name} အတွက် ရွေးချယ်စရာများ',
  'service.readScript': 'script ကို အရင်ဖတ်ကြည့်ရန်',
  'service.rename': '{name} ကို အမည်ပြောင်းရန်',
  'service.terminalOn': 'ပိတ်ရန် ထိုစက်တွင် ဤ command ကို run ပါ-',
  'service.terminalOff':
    'ဖွင့်ရန် ထိုစက်ရှိ pi-web တွင် {place} ကို စစ်ဆေးပြီး ထိုစက်တွင် ဤ command ကို run ပါ-',
  'service.terminalNotice':
    'ထိုစက်တွင် terminal ဖွင့်နိုင်သည်- ၎င်းသည် သင့်အသုံးပြုသူ အခွင့်အရေးဖြင့် run မည့် အစစ်အမှန် shell ဖြစ်ပါသည်။ session မှ မှတ်တမ်းတင်မည် မဟုတ်ပြီး pi အတွင်း သတ်မှတ်ထားသော ကန့်သတ်ချက်များ မသက်ရောက်ပါ။ ထို shell တွင် သင်ရိုက်သော password များသည် ဤဝဘ်ဆိုက်ကို ဖြတ်သန်းသွားပါမည်။ ပိတ်ရန် ထိုစက်တွင် ဤ command ကို run ပါ-',
  'service.terminalNewTitle': 'ဤဝဘ်ဆိုက်သည် {names} ပေါ်တွင် terminal ဖွင့်နိုင်သည်',
  'service.terminalNew':
    'ထိုစက်တွင် ၎င်းသည် သင့်အသုံးပြုသူ အခွင့်အရေးဖြင့် run မည့် အစစ်အမှန် shell ဖြစ်ပါသည်။ session မှ မှတ်တမ်းတင်မည် မဟုတ်ပြီး pi အတွင်း သတ်မှတ်ထားသော ကန့်သတ်ချက်များ မသက်ရောက်ပါ။ ထို shell တွင် သင်ရိုက်သော password များသည် ဤဝဘ်ဆိုက်ကို ဖြတ်သန်းသွားပါမည်။ ဤအရာကို မလိုလားပါက ထိုစက်တွင် အောက်ပါ command ကို run ပါ။ ထို folder တွင် pi-web မရှိပါက ထိုစက်ရှိ log တွင် command အပြည့်အစုံ ပြထားပါသည်။',
  'service.filesTitle': 'ဖိုင်များကို ဤဝဘ်ဆိုက်မှ ပြောင်းလဲနိုင်သည်',
  'service.files':
    'ဆက်ရှင်တစ်ခု၏ ဖိုင်တွဲထဲရှိ ဖိုင်များကို ဤနေရာတွင် တည်းဖြတ်ခြင်း၊ ဖန်တီးခြင်း၊ အမည်ပြောင်းခြင်းနှင့် ဖျက်ခြင်းတို့ ပြုလုပ်နိုင်သည်။ ထိုလုပ်ဆောင်ချက်များသည် သင့်ကွန်ပျူတာပေါ်တွင် ဖြစ်ပေါ်ပြီး ဖျက်လိုက်ပါက ပြန်ယူ၍မရပါ။ ဤဝဘ်ဆိုက်၏ ဖိုင်များ တက်ဘ်မှ ကွန်ပျူတာတစ်လုံးပေါ်ရှိ ဖိုင်များကို မပြောင်းလဲနိုင်စေရန် ထိုကွန်ပျူတာတွင် pi-web ကို ဖွင့်ပြီး ဆက်တင်များ → အခြား စက် ရွေးချယ်စရာများ ထဲရှိ “ဖိုင်များ တွင် တည်းဖြတ်ခွင့်ပြုရန်” ကို ပိတ်ပါ။',
  'service.filesEditElsewhere':
    'ဤဝဘ်ဆိုက်မှ ၎င်းကို ပြောင်းလဲ၍မရပါ- ထိုကွန်ပျူတာပေါ်တွင်ပင် pi-web ကို ဖွင့်ပြီး ဆက်တင်များ → အခြား စက် ရွေးချယ်စရာများ သို့ သွားပါ။',
  'service.on': 'ဖွင့်',
  'service.off': 'ပိတ်',
  'service.namesTitle': 'သင်ချိတ်ဆက်ထားသော ကွန်ပျူတာများသည် အချင်းချင်း၏ အမည်များကို မြင်နိုင်သည်',
  'service.names':
    '“ကျွန်ုပ်တွင် မည်သည့်စက်များ ရှိသလဲ” ဟူသော မေးခွန်းကို pi က ဖြေနိုင်ရန် ချိတ်ဆက်ထားသော ကွန်ပျူတာတစ်လုံးစီသည် သင့်ကွန်ပျူတာများ၏ အမည်များနှင့် ၎င်းတို့ အွန်လိုင်း ရှိမရှိကို ဤဝဘ်ဆိုက်ထံ မေးမြန်းနိုင်သည်။ ၎င်းတို့အကြောင်း အခြားမည်သည့်အချက်ကိုမျှ မရရှိဘဲ ၎င်းတို့ကို အသုံးပြု၍လည်း မရပါ။ ဤအရာကို သင် အတည်မပြုမီ မည်သည့်အမည်ကိုမျှ ထုတ်ပေးမည် မဟုတ်ပါ။ ကွန်ပျူတာတစ်လုံးအတွက် ဤအရာကို မလိုလားပါက ထိုကွန်ပျူတာကို အရင် ဖယ်ရှားပါ။',
  'service.namesAndDisplayTitle':
    'သင်ချိတ်ဆက်ထားသော ကွန်ပျူတာများရှိ pi က ဤနေရာတွင် လုပ်ဆောင်နိုင်သည့်အရာများ',
  'service.displayTitle':
    'သင်ချိတ်ဆက်ထားသော ကွန်ပျူတာများရှိ pi သည် ဤဝဘ်ဆိုက်၏ အသွင်အပြင်ကို ပြောင်းလဲနိုင်သည်',
  'service.display':
    'pi ကို “အမှောင် theme ကို သုံးပါ” ဟု ခိုင်းနိုင်ရန် ချိတ်ဆက်ထားသော ကွန်ပျူတာတစ်လုံးစီရှိ pi သည် ဤနေရာရှိ သင့် theme၊ ဘာသာစကား၊ ဖောင့်များနှင့် chat တွင် ပြသည့်အရာများကို ဖတ်ရှုပြောင်းလဲနိုင်ပြီး ၎င်း၏ကိုယ်ပိုင် theme များကိုလည်း ဖန်တီးနိုင်သည်။ သင်ကိုယ်တိုင် ထည့်ထားသော theme နှင့် ဖောင့်များကို ၎င်းက မမြင်နိုင်၊ မပြောင်းလဲနိုင်ပါ။ ပြောင်းလဲမှုတစ်ခုစီကို ဤနေရာတွင် “ပြန်ဖျက်ရန်” ခလုတ်နှင့်အတူ ပြပါမည်။ ဤအရာကို သင် အတည်မပြုမီ မည်သည့်အရာကိုမျှ ဖတ်ရှုခြင်း သို့မဟုတ် ပြောင်းလဲခြင်း မပြုနိုင်ပါ။',
  'service.displayOff':
    'ဤအရာကို ကွန်ပျူတာအားလုံးအတွက် ဖွင့်ထားသည်။ တစ်လုံးချင်းစီအတွက် ပိတ်နိုင်ပြီး အတည်မပြုမီတွင်လည်း ပိတ်နိုင်သည်: {place}။',
  'service.displayAllowed': '{name} ပေါ်ရှိ pi သည် ဤဝဘ်ဆိုက်၏ အသွင်အပြင်ကို ပြောင်းလဲနိုင်သည်',
  'service.displayAllowedShort': 'pi သည် ဤဝဘ်ဆိုက်၏ အသွင်အပြင်ကို ပြောင်းလဲနိုင်သည်',
  'service.displayAllowedHint': 'Theme၊ ဘာသာစကား၊ ဖောင့်များနှင့် chat တွင် ပြသည့်အရာများ။',
  'service.displayAdd':
    'ထိုစက်ရှိ pi အား ဤဝဘ်ဆိုက်၏ အသွင်အပြင်ဖြစ်သော theme၊ ဘာသာစကား၊ ဖောင့်များနှင့် chat တွင် ပြသည့်အရာများကို ပြောင်းလဲခွင့်ပြုသည်။ သင်ထည့်သော ကွန်ပျူတာတိုင်းအတွက် ဤအရာကို ဖွင့်ထားပြီး ယခင်က ဖယ်ရှားခဲ့ဖူးသော ကွန်ပျူတာအတွက်လည်း ဖွင့်ထားသည်။ နောက်ပိုင်းတွင် ဆက်တင်များ ထဲ၌ ပိတ်နိုင်သည်။',
  'control.startTitle': '{computer} က {machine} ပေါ်တွင် အလုပ်စတင်ရန် တောင်းဆိုနေသည်',
  'control.startTitleHere': '{computer} က ဤကွန်ပျူတာပေါ်တွင် အလုပ်စတင်ရန် တောင်းဆိုနေသည်',
  'control.messageTitle': '{computer} က {machine} ပေါ်တွင် ၎င်း၏အလုပ်ကို ဆက်လုပ်ရန် တောင်းဆိုနေသည်',
  'control.messageTitleHere':
    '{computer} က ဤကွန်ပျူတာပေါ်တွင် ၎င်း၏အလုပ်ကို ဆက်လုပ်ရန် တောင်းဆိုနေသည်',
  'control.fromSession': 'တောင်းဆိုသော セッション',
  'control.session': 'စက်ရှင်',
  'control.folder': 'ဖိုလ်ဒါ',
  'control.newFolder': 'ဤဖိုလ်ဒါ မရှိသေးပါ။ ဖန်တီးပေးမည်။',
  'control.model': 'မော်ဒယ်',
  'control.thinking': 'တွေးခေါ်မှုအဆင့်',
  'control.text': 'pi ကို ပြောမည့်စာသား',
  'control.lines': '{count} လိုင်း',
  'control.rights':
    'ထို့နောက် pi သည် သင့်အသုံးပြုသူ၏ အခွင့်အရေးများဖြင့် အလုပ်လုပ်ပြီး အမိန့်များကို လည်ပတ်စေနိုင်သည်။ သင်၏ ဟုတ်ကဲ့ ဆိုသည်မှာ ဤစက်ရှင်သို့ နောက်ထပ်ပို့မည့် မက်ဆေ့ချ်များကိုပါ ၂၄ နာရီအထိ ခွင့်ပြုသည်။',
  'control.readAll': 'ဟုတ်ကဲ့ ဟု ပြောရန် စာသား၏ အဆုံးအထိ လှိမ့်ဖတ်ပါ။',
  'control.yes': 'ဟုတ်ကဲ့၊ စတင်ပါ',
  'control.yesMessage': 'ဟုတ်ကဲ့၊ ပို့ပါ',
  'control.no': 'မလုပ်ပါ',
  'control.later': 'နောက်မှ',
  'control.more': '၎င်းနောက်တွင် နောက်ထပ် {count} ခု စောင့်နေသည်',
  'control.started': 'pi က လုပ်ဆောင်နေသည်',
  'control.failed': 'မစတင်နိုင်ပါ- {error}',
  'control.switches': '{machine} ထံ အလုပ်တောင်းဆိုခွင့်ရှိသော ကွန်ပျူတာများ',
  'control.switchesHint':
    'သင်ခွင့်ပြုထားသော ကွန်ပျူတာပေါ်ရှိ pi သည် {machine} ပေါ်ရှိ စက်ရှင်များ၊ ဖိုလ်ဒါများနှင့် မော်ဒယ်များ၏ အမည်များကို မြင်နိုင်ပြီး ထိုနေရာတွင် အလုပ်စတင်ရန် တောင်းဆိုနိုင်သည်။',
  'control.tooOld':
    '{machine} ပေါ်ရှိ pi-web သည် ဤလုပ်ဆောင်ချက်အတွက် ဗားရှင်းဟောင်းလွန်းသည်။ အရင်ဆုံး အပ်ဒိတ်လုပ်ပါ။',
  'control.offThere':
    'မည်သည့်အရာမျှ မအလုပ်လုပ်သေးပါ- ၎င်းကို {machine} ပေါ်တွင် ပိတ်ထားသည်။ ဖွင့်ရန် ထိုနေရာတွင် ဤအမိန့်ကို လည်ပတ်ပါ-',
  'control.lookAgain': 'ထပ်ကြည့်ပါ',
  'control.needsTwoStep':
    'ကွန်ပျူတာတစ်လုံးကို ခွင့်ပြုရန် နှစ်ဆင့်အတည်ပြု လက်မှတ်ထိုးဝင်မှုကို အရင်ဖွင့်ပါ။',
  'control.notLoaded': 'မည်သည့်ကွန်ပျူတာများ အလုပ်တောင်းဆိုခွင့်ရှိသည်ကို မဖတ်ယူနိုင်ပါ။',
  'control.allowLabel': '{computer} သည် {machine} ထံ အလုပ်တောင်းဆိုခွင့်ရှိသည်',
  'control.allowTitle': '{computer} ကို {machine} ထံ အလုပ်တောင်းဆိုခွင့် ပေးမလား။',
  'control.allowMessage':
    'အလုပ်တစ်ခုစီမတိုင်မီ သင့်ကို မေးမည်။ သင် ဟုတ်ကဲ့ ဟုပြောပြီးနောက် pi သည် {machine} ပေါ်တွင် သင့်အသုံးပြုသူ၏ အခွင့်အရေးများဖြင့် အလုပ်လုပ်ပြီး အမိန့်များကို လည်ပတ်စေနိုင်သည်။ ၎င်းသည် sandbox မဟုတ်ပါ။',
  'control.chainOn':
    '{machine} သည် {others} ထံ အလုပ်တောင်းဆိုခွင့်ရှိသဖြင့် {computer} သည်လည်း ၎င်းတို့ထံ ရောက်ရှိနိုင်သည်။',
  'control.chainBefore':
    '{others} သည် {computer} ထံ အလုပ်တောင်းဆိုခွင့်ရှိသဖြင့် ၎င်းတို့သည်လည်း {machine} ထံ ရောက်ရှိနိုင်သည်။',
  'control.codeHint':
    'သင့် authenticator အက်ပ်မှ ကုဒ်အသစ်ကို ရိုက်ထည့်ပါ။ ပြန်လည်ရယူရေးကုဒ်လည်း အသုံးပြုနိုင်ပြီး ထိုအခါ ၎င်းကို သုံးပြီးသားဖြစ်သွားမည်။',
  'control.allow': 'ခွင့်ပြုပါ',
  'control.askEachTime': 'အလုပ်တစ်ခုစီမတိုင်မီ ကျွန်ုပ်ကို မေးပါ',
  'control.askEachTimeLabel': '{computer} မှ အလုပ်တစ်ခုစီမတိုင်မီ ကျွန်ုပ်ကို မေးပါ',
  'control.worksWithoutAsking':
    '{computer} သည် သင့်ကို မမေးဘဲ {machine} ပေါ်တွင် အလုပ်လုပ်နိုင်သည်။',
  'control.withoutTitle': '{computer} ကို သင့်ကိုမမေးဘဲ {machine} ပေါ်တွင် အလုပ်လုပ်ခွင့် ပေးမလား။',
  'control.withoutMessage':
    'ထိုကွန်ပျူတာပေါ်ရှိ pi ကို ထိန်းချုပ်သူမည်သူမဆို {machine} ပေါ်တွင် အချိန်မရွေး အမိန့်များကို လည်ပတ်စေနိုင်မည်။ နောက်ပိုင်းတွင် မှတ်တမ်းတွင်သာ ပြသမည်။',
  'control.withoutConfirm': 'ကျွန်ုပ်ကို မမေးပါနှင့်',
  'control.stopTitle': '{computer} စတင်ခဲ့သော အလုပ်ကိုလည်း ရပ်မလား။ လည်ပတ်နေသည်- {count}',
  'control.stopOnlyHere':
    '၎င်းသည် {machine} ပေါ်ရှိ အလုပ်ကိုသာ ရပ်တန့်စေသည်။ ထိုနေရာမှ အခြားကွန်ပျူတာများပေါ်တွင် စတင်ထားသော အလုပ်များမူ ဆက်လက်လုပ်ဆောင်နေမည်။',
  'control.stop': 'ရပ်ပါ',
  'service.changesTitle': 'pi က ဤဝဘ်ဆိုက်၏ အသွင်အပြင်ကို ပြောင်းလဲခဲ့သည်',
  'service.changeSetting':
    '{machines} ပေါ်ရှိ pi က “{setting}” ကို {before} မှ {value} သို့ ပြောင်းခဲ့သည်။',
  'service.changeThemeAdded': '{machines} ပေါ်ရှိ pi က “{theme}” theme ကို ထည့်ခဲ့သည်။',
  'service.changeThemeChanged':
    '{machines} ပေါ်ရှိ pi က ၎င်း၏ “{theme}” theme ၏ အရောင်များကို ပြောင်းခဲ့သည်။',
  'service.changeThemeRemoved': '{machines} ပေါ်ရှိ pi က ၎င်း၏ “{theme}” theme ကို ဖယ်ရှားခဲ့သည်။',
  'service.changeDefault': 'မူရင်းသတ်မှတ်ချက်',
  'service.changeOn': 'ဖွင့်',
  'service.changeOff': 'ပိတ်',
  'service.changeUndo': 'ပြန်ဖျက်ရန်',
  'service.changeKeep': 'ဤအတိုင်းထားပြီး ပြန်ဖျက်ခွင့်ကို အဆုံးသတ်ရန်',
  'service.changeNoUndo': 'ဤအရာကို ယခု ပြန်ဖျက်၍ မရတော့ပါ။',
  'service.changeFailed': 'ထိုအရာ မအောင်မြင်ခဲ့ပါ။ စာရင်းကို ကြည့်ပြီး ထပ်ကြိုးစားကြည့်ပါ။',
  'service.changesShowAll': 'အားလုံးပြရန် ({count})',
  'service.changesMore':
    'နောက်ထပ် {count} ခု ရှိသေးသည်။ ဤအရာအချို့ကို ပိတ်လိုက်သည့်အခါ ၎င်းတို့ ပေါ်လာပါမည်။',
  'service.namesConfirm': 'နားလည်ပါပြီ',
  'service.namesFailed': 'ထိုအရာကို မသိမ်းဆည်းနိုင်ခဲ့ပါ။ ထပ်ကြိုးစားကြည့်ပါ။',
  'service.liveTimeNearTitle': 'ဤလ၏ တိုက်ရိုက်ပြသချိန် အများစုကို အသုံးပြုပြီးပါပြီ',
  'service.liveTimeNear':
    '{hours} နာရီအနက် {used} နာရီ အသုံးပြုပြီးပါပြီ။ ကုန်သွားပါက အဖြေများကို စကားလုံးတစ်လုံးချင်း မပြဘဲ ပြီးဆုံးမှသာ ပြသမည်။ နာရီများကို {date} တွင် အစမှ ပြန်လည်ရေတွက်မည်။',
  'service.liveTimeOverTitle': 'ဤလ၏ တိုက်ရိုက်ပြသချိန် ကုန်သွားပါပြီ',
  'service.liveTimeOver':
    'ယခု အဖြေများကို စကားလုံးတစ်လုံးချင်း မပြဘဲ ပြီးဆုံးမှသာ ပြသသည်။ ပို့ခြင်း၊ ဖတ်ခြင်းနှင့် ရပ်ခြင်းတို့ကို ဆက်လက် အသုံးပြုနိုင်သည်။',
  'service.liveTimePausingTitle': 'သင့်စက်များကို ဤနေရာတွင် မကြာမီ ခေတ္တရပ်ထားပါမည်',
  'service.liveTimePausing':
    'တိုက်ရိုက်ပြသချိန် {used} နာရီ အသုံးပြုပြီးပါပြီ။ {pause} နာရီ ပြည့်သောအခါ ဤဝဘ်ဆိုက်သည် {date} အထိ သင့်စက်များကို ချိတ်ဆက်၍ မရတော့ပါ။ pi၊ session များ၊ အချိန်ဇယားများနှင့် pi-web ကိုယ်တိုင်သည် ထိုစက်များတွင် ဆက်လက် အလုပ်လုပ်နေမည်။',
  'service.liveTimePausedTitle': 'သင့်စက်များကို {date} အထိ ဤနေရာတွင် ခေတ္တရပ်ထားသည်',
  'service.liveTimePaused':
    '၎င်းတို့သည် တစ်လလျှင် {hours} နာရီထက် များစွာပိုသော တိုက်ရိုက်ပြသချိန်ကို အသုံးပြုခဲ့သောကြောင့် ဤဝဘ်ဆိုက်သည် ထိုရက်အထိ ၎င်းတို့ကို ချိတ်ဆက်၍ မရပါ။ pi၊ session များ၊ အချိန်ဇယားများနှင့် pi-web ကိုယ်တိုင်သည် ထိုစက်များတွင် ဆက်လက် အလုပ်လုပ်နေမည်။ သင်သည် အကောင့်ဝင်ခြင်း၊ ဆက်တင်များ ပြောင်းခြင်းနှင့် စက်တစ်လုံးကို ဖယ်ရှားခြင်းတို့ ပြုလုပ်နိုင်သေးသည်။',
  'service.liveTimeOk': 'အိုကေ',
  'service.pagesFull':
    'ဤစက်ကို tab သို့မဟုတ် စက်ပစ္စည်း များလွန်းစွာတွင် ဖွင့်ထားသည်။ ဤစာမျက်နှာသည် အပ်ဒိတ်လုပ်ခြင်း ရပ်သွားပါပြီ။ ဤနေရာတွင် အသုံးပြုရန် စာမျက်နှာကို ပြန်ဖွင့်ပါ။',
  'service.updatesTitle': 'ဤဝဘ်ဆိုက်သည် သင့်ကွန်ပျူတာများရှိ pi-web ကို အပ်ဒိတ်လုပ်နိုင်သည်',
  'service.updatesNotice':
    'အပ်ဒိတ်ကို ဤနေရာမှ သင် စတင်ပေးရပြီး ကွန်ပျူတာတစ်လုံးစီသည် နောက်ဆုံးထွက် ဗားရှင်းကို ကိုယ်တိုင် ရယူကာ ၎င်းကို pi-web ၏ ကိုယ်ပိုင် ထုတ်ဝေမှု လုပ်ငန်းစဉ်က တည်ဆောက်ထားခြင်း ဟုတ်မဟုတ် စစ်ဆေးပါသည်။ ဝဘ်ဆိုက်သည် ဗားရှင်းကိုဖြစ်စေ ရင်းမြစ်ကိုဖြစ်စေ ရွေးချယ်၍ မရပါ။ အပ်ဒိတ်လုပ်လျှင် ထိုစက်ရှိ pi-web ကို ပြန်လည်စတင်ပါသည်။ ထို့ကြောင့် လုပ်ဆောင်နေဆဲ အဖြေများနှင့် ဖွင့်ထားသော terminal များ ပြီးဆုံးသွားနိုင်ပြီး ဤနေရာမှ ဖွင့်ထားခြင်း မဟုတ်သည့်အရာများလည်း ပါဝင်ပါသည်။ ဤနေရာရှိ သင့်အကောင့်ကို အသုံးပြုနိုင်သူ မည်သူမဆို အပ်ဒိတ်များကိုလည်း စတင်နိုင်ပါသည်။',
  'service.updatesConfirm': 'နားလည်ပါပြီ',
  'service.updatesAdding':
    'pi-web ၏ အပ်ဒိတ်များကို စတင်နိုင်သည်။ စက်က နောက်ဆုံးထွက် ဗားရှင်းကို ကိုယ်တိုင်ရယူပြီး မည်သူ တည်ဆောက်ထားသည်ကို စစ်ဆေးပါသည်။ အပ်ဒိတ်လုပ်ပါက pi-web ပြန်လည်စတင်မည်ဖြစ်ပြီး လုပ်ဆောင်ဆဲ တုံ့ပြန်မှုများနှင့် ဖွင့်ထားသော terminal အားလုံး ရပ်တန့်သွားနိုင်သည်။ ထိုစက်ရှိ pi-web သည် သင်ပိတ်မထားပါက ညအချိန် မည်သည့်အရာမျှ run မနေချိန်တွင် ကိုယ်တိုင်လည်း အပ်ဒိတ်လုပ်ပါသည်။',
  'service.updateByHand':
    'ဤဗားရှင်းကို ဤနေရာမှ အပ်ဒိတ်လုပ်၍ မရပါ။ pi-web ၏ terminal သို့မဟုတ် ဤဝဘ်ဆိုက်၏ terminal တွင် မလုပ်ဘဲ ထိုစက်၏ ကိုယ်ပိုင် terminal တွင်ဖြစ်စေ ssh ဖြင့်ဖြစ်စေ အပ်ဒိတ်လုပ်ပါ။',
  'service.updateByHandGuide': 'ထိုစက်တွင် အပ်ဒိတ်လုပ်နည်း',
  'service.updateWhenFinished': '၎င်းတို့ ပြီးဆုံးမှ အပ်ဒိတ်လုပ်ရန်',
  'service.updateStopNow': '၎င်းတို့ကို ရပ်တန့်ပြီး ယခု အပ်ဒိတ်လုပ်ရန်',
  'service.updateRunning': 'ပြန်လည်စတင်လျှင် ထိုစက်တွင် လုပ်ဆောင်နေဆဲအရာများ ပြီးဆုံးသွားပါမည်။',
  'service.updateAllOrder':
    'တစ်လုံးပြီးမှ တစ်လုံး: {names}။ တစ်လုံး မအောင်မြင်ပါက သို့မဟုတ် ဤစာမျက်နှာကို သင် ပိတ်လိုက်ပါက ကျန်စက်များကို အပ်ဒိတ်မလုပ်ပါ။',
  // {names} are names of sessions.
  'service.updateSessions': 'အဖြေများ လုပ်ဆောင်နေသော session များ: {names}',
  'service.unnamedSession': 'အမည်မဲ့ session',
  'service.updateTerminals': 'ဖွင့်ထားသော terminal များ: {count}',
  'service.updateJobs': 'နောက်ခံ အလုပ်များ− {count}',
  'service.updateWaits':
    '၂၄ နာရီအတွင်း ထိုစက်တွင် လုပ်ဆောင်နေသည့်အရာ မရှိတော့သည့်အခါ အပ်ဒိတ်လုပ်ပါမည်။',
  'service.updateCancelWait': 'အပ်ဒိတ်မလုပ်ရန်',
  'service.updateNotIdle': 'အပ်ဒိတ်မလုပ်ခဲ့ပါ။ ထိုစက်တွင် ၂၄ နာရီလုံး တစ်ခုခု လုပ်ဆောင်နေခဲ့သည်။',
  'service.updateNoAnswer':
    'အဖြေ မရရှိပါ။ အပ်ဒိတ် မစတင်ခဲ့ခြင်း ဖြစ်နိုင်သည်။ သိရှိရန် စာမျက်နှာကို ပြန်ဖွင့်ပါ။',
  'service.updateRefused.pinned':
    'ထိုစက်ရှိ pi ၏ ဆက်တင်များက pi-web ကို ဗားရှင်းတစ်ခုတည်းတွင် ပုံသေထားသည်။ ထိုစက်ရှိ pi တွင် /pi-web update ကို တစ်ကြိမ် run ပါ။ ထို့နောက်တွင် ဤနေရာမှ အပ်ဒိတ်လုပ်နိုင်ပါမည်။',
  'service.updateRefused.noService':
    'ထိုစက်တွင် pi-web ကို service တစ်ခုက run ထားခြင်း မဟုတ်သောကြောင့် ၎င်းကို ပြန်လည်စတင်ပေးမည့်အရာ မရှိပါ။ ထိုစက်ပေါ်တွင် အပ်ဒိတ်လုပ်ပါ။',
  'service.updateRefused.installedElsewhere':
    'ထိုစက်ရှိ pi-web သည် ဤစာမျက်နှာက အပ်ဒိတ်လုပ်၍ မရသော folder တွင် ရှိနေသည်။ pi-web ၏ terminal သို့မဟုတ် ဤဝဘ်ဆိုက်၏ terminal တွင် မလုပ်ဘဲ ထိုစက်ပေါ်တွင် မူလ ထည့်သွင်းခဲ့သည့် နည်းလမ်းအတိုင်း အပ်ဒိတ်လုပ်ပါ။',
  'service.updateRefused.didNotStart':
    '{version} သည် ယခင်က ထိုစက်တွင် မစတင်နိုင်ခဲ့ပါ။ ထိုစက်ပေါ်တွင် အပ်ဒိတ်လုပ်ပါ သို့မဟုတ် နောက်ဗားရှင်း ထွက်သည်အထိ စောင့်ပါ။',
  'service.updateRefused.tooOften': 'ကြိုးစားမှု များလွန်းပါသည်။ တစ်နာရီ စောင့်ပါ။',
  'service.updateRefused.busy':
    'ထိုစက်တွင် pi-web ကို အပ်ဒိတ်လုပ်နေခြင်း သို့မဟုတ် ပြန်လည်စတင်နေခြင်း ရှိနှင့်ပြီးဖြစ်သည်။',
  'service.updateRefused.notSaved':
    'မစတင်ခဲ့ပါ- ထိုစက်ရှိ pi-web သည် အပ်ဒိတ်မှတ်တမ်းကို မသိမ်းဆည်းနိုင်ခဲ့ပါ။ ၎င်း၏ disk ပြည့်နေခြင်း သို့မဟုတ် ၎င်း၏ folder တွင် ရေးသား၍မရခြင်း ဖြစ်နိုင်သည်။ ထိုစက်တွင် စစ်ဆေးပြီးမှ ထပ်စမ်းကြည့်ပါ။',
  'service.updateRefused.other':
    'ဤနေရာမှ အပ်ဒိတ်လုပ်၍ မရပါ။ ထိုစက်ရှိ pi တွင် /pi-web update ကို run ပါ။',
  'service.themeHint': 'သင် အကောင့်ဝင်ထားသော ဘရောက်ဇာတိုင်းတွင် အသုံးပြုမည်။',
  'service.userThemesHint':
    'CSS ဖြင့် ရေးထားသော သင့်ကိုယ်ပိုင် အရောင်အပြင်အဆင်များကို ထည့်ပါ။ ၎င်းတို့သည် သင့်အကောင့်နှင့်သာ သက်ဆိုင်သည်။',
  'service.signedOut':
    'မပို့ရသေးပါ- သင်သည် ဤနေရာတွင် အကောင့်မှ ထွက်ထားသည်။ သင့်စာသားသည် ဤနေရာတွင် ရှိနေဆဲဖြစ်သည်။ အကောင့်ဝင်ရန် စာမျက်နှာကို ပြန်ဖွင့်ပါ။',
  'service.offlineMessage':
    '၎င်းကို ဖွင့်ထားခြင်း၊ အင်တာနက်ချိတ်ဆက်ထားခြင်းနှင့် pi-web လုပ်ဆောင်နေခြင်း ရှိမရှိ စစ်ဆေးပါ။',
  'service.unknownMessage': '၎င်းကို သင့်အကောင့်မှ ဖယ်ရှားထားခြင်း ဖြစ်နိုင်သည်။',
  'service.confirmRemove': '{name} ကို ဖယ်ရှားမလား?',
  'service.confirmRemoveMessage':
    '၎င်းကို ချက်ချင်း ချိတ်ဆက်မှု ဖြတ်တောက်မည်ဖြစ်ပြီး ဤဝဘ်ဆိုက်မှ ဖွင့်ထားသော terminal များ ပြီးဆုံးသွားပါမည်။ pi-web၊ သင့် session များ၊ အချိန်ဇယားများနှင့် လုပ်ဆောင်နေဆဲ အလုပ်များသည် {name} ပေါ်တွင် ကျန်ရှိပြီး ထိုစက်တွင် ဆက်လက် လုပ်ဆောင်နေပါမည်။ ဤနေရာတွင် ပြန်လည် အသုံးပြုလိုပါက ၎င်းကို ထပ်ထည့်ပါ။',
  'service.uninstallHintWindows': 'Windows တွင် PowerShell ၌-',
  'service.uninstallHint':
    'setup command က ထည့်သွင်းခဲ့သည့်အရာများကိုပါ ဖယ်ရှားလိုပါက ဤ command ကို {name} တွင် run ပါ။ pi-web ကို ထို setup command က ထည့်သွင်းခဲ့ခြင်းဖြစ်ပါက ထိုစက်ရှိ pi-web ကို ရပ်တန့်ပါမည်။',
  'machines.intro':
    'သင့်အခြားစက်များရှိ pi session များကို ဤနေရာမှ အသုံးပြုပါ။ စက်တစ်ခုစီတွင် pi နှင့် pi-web ရှိရမည်ဖြစ်ပြီး tailnet တစ်ခုတည်းတွင် ရှိရပါမည်။',
  'machines.securityNote':
    'ဤ pi-web ကို အသုံးပြုနိုင်သူ မည်သူမဆို သင်ထည့်ထားသော စက်တိုင်းတွင် command များ run နိုင်ပါသည်။',
  'machines.thisMachine': 'ဤစက်',
  'machines.connected': 'ချိတ်ဆက်ထားသော စက်များ',
  'machines.switch': 'စက်ပြောင်းရန်',
  'machines.all': 'စက်အားလုံး',
  'machines.choose': 'စက်',
  'machines.current': 'လက်ရှိစက်: {name}',
  'machines.runningOn': '{name} တွင် လုပ်ဆောင်နေသည်',
  'machines.projectsOn': '{name} ရှိ ပရောဂျက်များ',
  'machines.confirmDeleteOn': '{name} တွင်:',
  'machines.empty': 'စက်များ မထည့်ရသေးပါ။',
  'machines.add': 'စက်ထည့်ရန်',
  'machines.edit': '{name} ကို ပြင်ဆင်ရန်',
  'machines.remove': '{name} ကို ဖယ်ရှားရန်',
  'machines.confirmRemove': '{name} ကို ဖယ်ရှားမလား?',
  'machines.confirmRemoveMessage':
    'ဤစာရင်းမှသာ ဖယ်ရှားခြင်းဖြစ်သည်။ ၎င်း၏ session များသည် ထိုစက်တွင် ဆက်ရှိနေပါမည်။ အသုံးပြုခွင့်ကို ရုပ်သိမ်းရန် ထိုစက်ရှိ token ကို ပြောင်းပါ။',
  'machines.name': 'အမည်',
  'machines.url': 'Tailscale URL လိပ်စာ',
  'machines.urlPlaceholder': 'https://machine.tailnet.ts.net:31415',
  'machines.token': 'တိုကင်',
  'machines.tokenHint': 'ထိုစက်ရှိ ~/.config/pi-web/env ထဲမှ PI_WEB_TOKEN။',
  'machines.tokenKeep': 'လက်ရှိ token ကို ဆက်သုံးရန် ဗလာထားပါ။',
  'machines.test': 'ချိတ်ဆက်မှုကို စမ်းသပ်ရန်',
  'machines.testing': 'စမ်းသပ်နေသည်…',
  'machines.checking': 'စစ်ဆေးနေသည်…',
  'machines.saveFailed': 'စက်ကို သိမ်းဆည်း၍မရပါ: {error}',
  'machines.loadFailed': 'စက်များကို ဖွင့်ယူ၍မရပါ: {error}',
  'machines.status.ready': 'အသင့်ဖြစ်ပါပြီ',
  'machines.status.offline': 'အော့ဖ်လိုင်း',
  'machines.status.unauthorized': 'Token ကို ငြင်းပယ်ခဲ့သည်',
  'machines.status.outdated': 'pi-web ကို အပ်ဒိတ်လုပ်ရန် လိုအပ်သည်',
  'machines.status.pi_not_ready': 'pi တွင် အသုံးပြုနိုင်သော မော်ဒယ် မရှိပါ',
  'machines.offlineTitle': '{name} သည် အော့ဖ်လိုင်းဖြစ်နေသည်',
  'machines.offlineMessage':
    'စက်ဖွင့်ထားကြောင်း၊ Tailscale သို့ ချိတ်ဆက်ထားကြောင်းနှင့် pi-web လုပ်ဆောင်နေကြောင်း စစ်ဆေးပါ။',
  'machines.unauthorizedTitle': '{name} က ၎င်း၏ token ကို ငြင်းပယ်ခဲ့သည်',
  'machines.unauthorizedMessage': 'ဆက်တင်များ → စက်များ တွင် token ကို အစားထိုးပါ။',
  'machines.unknownTitle': 'စက်ကို ရှာမတွေ့ပါ',
  'machines.unknownMessage': 'ဤ pi-web မှ ဖယ်ရှားထားခြင်း ဖြစ်နိုင်ပါသည်။',
  'machines.retry': 'ထပ်စမ်းကြည့်ရန်',
  'machines.backToThis': 'ဤစက်သို့ ပြန်သွားရန်',
  'machines.openOther': '{name} ကို ဖွင့်ရန်',
  'machines.openSettings': 'စက်ဆက်တင်များကို ဖွင့်ရန်',
  'machines.updates': 'အပ်ဒိတ်များ',
  'machines.updatesHint': 'သင့်စက်များတွင် နောက်ဆုံးထွက် pi-web ကို ဤနေရာမှ ထည့်သွင်းပါ။',
  'machines.updateAvailable': 'အပ်ဒိတ် ရနိုင်ပါပြီ: {version}',
  'machines.upToDate': 'နောက်ဆုံးဗားရှင်း ဖြစ်ပါသည်',
  'machines.devBuild': 'ဖွံ့ဖြိုးရေးဆဲ build',
  'machines.versionsFailed': 'ဗားရှင်းများကို ဖွင့်၍မရပါ: {error}',
  'machines.update': 'အပ်ဒိတ်လုပ်ရန်',
  'machines.updateMachine': '{name} ကို အပ်ဒိတ်လုပ်ရန်',
  'machines.updateAll': 'အားလုံးကို အပ်ဒိတ်လုပ်ရန်',
  'machines.confirmUpdate': '{name} ရှိ pi-web ကို အပ်ဒိတ်လုပ်မလား?',
  'machines.confirmUpdateAll': 'ဤစက်များရှိ pi-web ကို အပ်ဒိတ်လုပ်မလား?',
  'machines.confirmOrder':
    'ဤအစဉ်အတိုင်း: {names}။ တစ်ခု မအောင်မြင်ပါက ကျန်သည်များကို အပ်ဒိတ်မလုပ်ပါ။',
  'machines.confirmRestart': 'အပ်ဒိတ်ပြီးနောက် pi-web ပြန်စတင်ပါမည်။',
  'machines.confirmBackground':
    'pi က နောက်ခံတွင် စတင်ထားသော ပရိုဂရမ်များလည်း ရပ်တန့်သွားနိုင်ပါသည်။',
  'machines.confirmSessions': '{name} တွင် ရပ်တန့်သွားမည့် run နေသော session အရေအတွက်: {count}။',
  'machines.confirmTerminals':
    '{name} တွင် အဆုံးသတ်သွားမည့် ဖွင့်ထားသော terminal များ: {count} ခု။',
  'machines.confirmJobs': '{name} ပေါ်တွင် အဆုံးသတ်သွားနိုင်သည့် နောက်ခံ အလုပ်များ− {count}။',
  'machines.confirmNoService':
    '{names} တွင် pi-web ကို run ပေးသော service မရှိပါ။ အပ်ဒိတ်ကို ထည့်သွင်းပေးမည်ဖြစ်သော်လည်း ထိုနေရာရှိ pi-web ကို သင်ကိုယ်တိုင် ပြန်စတင်ရပါမည်။',
  'machines.confirmServiceUnknown':
    '{names} တွင် pi-web ကို ကိုယ်တိုင် စတင်ထားပါက အပ်ဒိတ်ပြီးနောက် ထိုနေရာတွင် ပြန်မစတင်မချင်း ပိတ်နေပါမည်။ ထိုနေရာရှိ ဗားရှင်းက ဤအချက်ကို မသိနိုင်ပါ။',
  'machines.confirmSkipped': 'အပ်ဒိတ်မလုပ်ပါ: {name} ({reason})။',
  'machines.updateStep.waiting': 'အပ်ဒိတ်လုပ်ရန် စောင့်နေသည်',
  'machines.updateStep.checking': 'အပ်ဒိတ်များ စစ်ဆေးနေသည်…',
  'machines.updateStep.installing': '{version} ကို ထည့်သွင်းနေသည်…',
  'machines.updateStep.restarting': 'ပြန်စတင်နေသည်…',
  'machines.updateResult.updated': '{version} သို့ အပ်ဒိတ်လုပ်ပြီးပါပြီ။',
  'machines.updateResult.up_to_date': 'နောက်ဆုံးဗားရှင်း ဖြစ်ပြီးသားပါ။',
  'machines.updateResult.restart_needed':
    '{version} ကို ထည့်သွင်းပြီးပါပြီ။ ၎င်းကို အသုံးပြုရန် ထိုစက်ရှိ pi-web ကို ပြန်စတင်ပါ: ထိုနေရာတွင် ၎င်းကို ပြန်စတင်ပေးမည့် service မရှိပါ။',
  'machines.updateResult.offline': 'အပ်ဒိတ်မလုပ်ပါ: စက်မှ တုံ့ပြန်မှု မရှိပါ။',
  'machines.updateResult.unauthorized': 'စက်က ၎င်း၏ token ကို ငြင်းပယ်ခဲ့သည်။',
  'machines.updateResult.unsupported':
    'ထိုနေရာရှိ pi-web သည် ဤနေရာမှ အပ်ဒိတ်လုပ်ရန် ဟောင်းလွန်းနေသည်။ ထိုစက်တွင် အပ်ဒိတ်လုပ်ပါ။',
  'machines.updateResult.removed': 'အပ်ဒိတ်မလုပ်ပါ: စက်ကို စာရင်းမှ ဖယ်ရှားလိုက်ပါပြီ။',
  'machines.updateResult.dev_build': 'အပ်ဒိတ်မလုပ်ပါ: ၎င်းသည် development build ကို run နေသည်။',
  'machines.updateResult.check_failed': 'အပ်ဒိတ်မလုပ်ပါ: ၎င်းသည် အပ်ဒိတ်များကို မစစ်ဆေးနိုင်ခဲ့ပါ။',
  'machines.updateResult.sessions_running':
    'အပ်ဒိတ်မလုပ်ပါ: ထိုအတောအတွင်း ထိုနေရာတွင် session တစ်ခု စတင်ခဲ့သည်။ ၎င်းကို ရပ်တန့်ရန် ထပ်မံ အပ်ဒိတ်လုပ်ပါ။',
  'machines.updateResult.sessions_running_installed':
    '{version} ကို ထည့်သွင်းပြီးသော်လည်း pi-web ကို ပြန်မစတင်ခဲ့ပါ: ထိုအတောအတွင်း ထိုနေရာတွင် session တစ်ခု စတင်ခဲ့သည်။ ၎င်းကို ရပ်တန့်ရန် ထပ်မံ အပ်ဒိတ်လုပ်ပါ။',
  'machines.updateResult.terminal_opened':
    'အပ်ဒိတ် မလုပ်ရသေးပါ: ထိုအတောအတွင်း ထိုစက်တွင် terminal တစ်ခု ဖွင့်ခဲ့သည်။ ၎င်းကို အဆုံးသတ်ရန် ထပ်မံ အပ်ဒိတ်လုပ်ပါ။',
  'machines.updateResult.terminal_opened_installed':
    '{version} ကို ထည့်သွင်းပြီးပါပြီ၊ သို့သော် pi-web ကို ပြန်လည်စတင်ခြင်း မပြုခဲ့ပါ: ထိုအတောအတွင်း ထိုစက်တွင် terminal တစ်ခု ဖွင့်ခဲ့သည်။ ၎င်းကို အဆုံးသတ်ရန် ထပ်မံ အပ်ဒိတ်လုပ်ပါ။',
  'machines.updateResult.install_failed': 'အပ်ဒိတ်ကို ထည့်သွင်း၍မရပါ။',
  'machines.updateResult.too_slow':
    'အပ်ဒိတ် မလုပ်ရသေးပါ: ဒေါင်းလုဒ်လုပ်ခြင်းသည် ၅ မိနစ်ထက် ပိုကြာသောကြောင့် ရပ်တန့်လိုက်ပါသည်။ ယခင်ဗားရှင်းသည် ဆက်လက် အလုပ်လုပ်နေပါသည်။ ထပ်စမ်းကြည့်ပါ။',
  'machines.updateResult.connection_lost':
    'အပ်ဒိတ်လုပ်နေစဉ် ချိတ်ဆက်မှု ပြတ်တောက်သွားသည်။ ဗားရှင်းအသစ်ကို ထည့်သွင်းပြီးဖြစ်နိုင်သော်လည်း pi-web ကို ပြန်မစတင်ခဲ့ပါ။',
  'machines.updateResult.restart_failed':
    '{version} ကို ထည့်သွင်းပြီးသော်လည်း ပြန်စတင်ခြင်း မအောင်မြင်ပါ။',
  'machines.updateResult.not_restarted':
    '{version} ကို ထည့်သွင်းပြီးသော်လည်း pi-web ပြန်မစတင်ခဲ့ပါ။ ဗားရှင်းဟောင်းကိုသာ run နေဆဲဖြစ်သည်။',
  'machines.updateResult.no_return':
    'ပြန်စတင်ပြီးနောက် pi-web ပြန်တက်မလာပါ။ ထိုစက်တွင် ၎င်းကို စတင်ပါ။',
  'machines.updateResult.old_version':
    'pi-web ပြန်စတင်ခဲ့သော်လည်း {current} ကိုသာ run နေဆဲဖြစ်သည်။ ထိုနေရာတွင် pi-web ၏ အခြားမိတ္တူတစ်ခု ထည့်သွင်းထားနိုင်ပါသည်။',
  'machines.updateResult.rolled_back':
    '{version} စတင်၍မရသောကြောင့် ယခင်ဗားရှင်းသို့ ပြန်ပြောင်းထားပါသည်။',
  'machines.updateResult.blocked':
    'အပ်ဒိတ် မလုပ်ရသေးပါ။ ထိုစက်ရှိ ယခင်အပ်ဒိတ်တစ်ခု မပြီးဆုံးသေးပါ၊ သို့မဟုတ် တစ်စုံတစ်ယောက်က စစ်ဆေးကြည့်ရန် လိုအပ်သော ဖိုင်များ ကျန်ရစ်ခဲ့ပါသည်။ ထိုစက်ရှိ pi-web ကို ပြန်လည်စတင်ပြီးနောက် ထပ်ကြိုးစားကြည့်ပါ။',
  'machines.updateResult.interrupted':
    'ဤ pi-web ရပ်သွားသောကြောင့် အပ်ဒိတ် ပြတ်တောက်သွားသည်။ ထိုနေရာရှိ ဗားရှင်းကို ကြည့်ရန် အပ်ဒိတ်များ စစ်ဆေးပါ။',
  'machines.updateResult.not_started': 'အရင်စက်တစ်ခု မအောင်မြင်ခဲ့သောကြောင့် အပ်ဒိတ်မလုပ်ပါ။',
  'machines.updateResult.other_release':
    'အပ်ဒိတ် မလုပ်ရသေးပါ: ထိုစက်ရှိ npm က မျှော်လင့်ထားသည်နှင့် မတူသော release ကို ပေးနေသည်။',
  'machines.updateLost':
    'ဤ pi-web ပြန်တက်မလာပါ။ ၎င်း၏ စက်တွင် စတင်ပြီးနောက် စာမျက်နှာကို ပြန်ဖွင့်ပါ။',

  // ── Updates that pi-web makes by itself at night ──
  // The switch of one computer. {from} and {until} are times such as 02:00.
  'autoUpdate.title': 'အလိုအလျောက် အပ်ဒိတ်လုပ်ရန်',
  'autoUpdate.titleOn': '{name} ပေါ်ရှိ pi-web ကို အလိုအလျောက် အပ်ဒိတ်လုပ်ရန်',
  'autoUpdate.hint':
    'ည {from} နှင့် {until} ကြား၊ ဤကွန်ပျူတာ ဖွင့်ထားပြီး ၎င်းပေါ်တွင် {minutes} မိနစ်ကြာ ဘာမျှ မလုပ်ဆောင်ခဲ့လျှင် အပ်ဒိတ်လုပ်ပါမည်။ ဗားရှင်းအသစ်ကို {hours} နာရီ အရင်စောင့်ပါသည်။',
  'autoUpdate.byDefault': 'သင် ပိတ်မထားပါက ဖွင့်ထားသည်။',
  // The notice about it. {when} is a day and a time.
  'autoUpdate.toldHere': '{when} တွင် ဤကွန်ပျူတာ၌ သင့်အား အသိပေးခဲ့သည်။',
  'autoUpdate.toldOnWebsite': '{when} တွင် ဝဘ်ဆိုက်ပေါ်၌ သင့်အား အသိပေးခဲ့သည်။',
  'autoUpdate.onFromHere': '{when} တွင် ဤကွန်ပျူတာ၌ ဖွင့်ခဲ့သည်။',
  'autoUpdate.onFromWebsite': '{when} တွင် ဝဘ်ဆိုက်မှ ဖွင့်ခဲ့သည်။',
  'autoUpdate.offFromHere': '{when} တွင် ဤကွန်ပျူတာ၌ ပိတ်ခဲ့သည်။',
  'autoUpdate.offFromWebsite': '{when} တွင် ဝဘ်ဆိုက်မှ ပိတ်ခဲ့သည်။',
  'autoUpdate.saveFailed': 'မပြောင်းလဲပါ- {error}',
  // The notice, once, before the first such update. {name} is the computer.
  'autoUpdate.defaultTitle': 'pi-web သည် ညဘက်တွင် ၎င်းကိုယ်တိုင် အပ်ဒိတ်လုပ်သည်',
  'autoUpdate.defaultTitleOn': '{name} ပေါ်ရှိ pi-web သည် ညဘက်တွင် ၎င်းကိုယ်တိုင် အပ်ဒိတ်လုပ်သည်',
  'autoUpdate.defaultWhen':
    '{from} နှင့် {until} ကြား၊ ကွန်ပျူတာပေါ်တွင် ဘာမျှ လုပ်ဆောင်မနေချိန်တွင် ဖြစ်သည်။ ထိုအခါ pi-web ပြန်လည်စတင်ပါသည်။ ပထမဆုံး အပ်ဒိတ်သည် ဤအရာကို သင် ပထမဆုံး မြင်ပြီးနောက် အနည်းဆုံး 24 နာရီ ကြာမှ လာပါမည်။',
  'autoUpdate.defaultOff':
    'ဤအရာကို မလိုလားပါက ဤနေရာတွင် ပိတ်ပါ၊ သို့မဟုတ် ဆက်တင်များ → စက်များ → အလိုအလျောက် အပ်ဒိတ်လုပ်ရန် တွင် အချိန်မရွေး ပိတ်နိုင်သည်။',
  'autoUpdate.switchOff': 'ပိတ်ရန်',
  // Why a computer cannot do it.
  'autoUpdate.problem.windows':
    'Windows တွင် မရနိုင်ပါ။ ဗားရှင်းအသစ် မစတင်နိုင်သည့်အခါ pi-web သည် ထိုတွင် ယခင်ဗားရှင်းသို့ ပြန်မသွားနိုင်သောကြောင့် ဖြစ်သည်။',
  'autoUpdate.problem.noService':
    'မရနိုင်ပါ။ ဤကွန်ပျူတာတွင် pi-web ကို ကိုယ်တိုင် စတင်ထားသောကြောင့် အပ်ဒိတ်လုပ်ပြီးနောက် ၎င်းကို ပြန်စတင်ပေးမည့်အရာ မရှိပါ။ ဝန်ဆောင်မှု (service) အဖြစ် သတ်မှတ်ရန် pi တွင် /pi-web install ကို run ပါ။',
  'autoUpdate.problem.pinned':
    'မရနိုင်ပါ။ pi ၏ ဆက်တင်များက pi-web ကို ဗားရှင်းတစ်ခုတည်းတွင် ပုံသေထားသောကြောင့် ဖြစ်သည်။ ၎င်းကို ပြောင်းရန် ဤကွန်ပျူတာရှိ pi တွင် /pi-web update ကို တစ်ကြိမ် run ပါ။',
  'autoUpdate.problem.npmCommand':
    'မရနိုင်ပါ။ ဤကွန်ပျူတာတွင် pi သည် npm မဟုတ်သော အခြား package manager ကို သုံးနေသောကြောင့် ဖြစ်သည်။',
  'autoUpdate.problem.installedElsewhere':
    'မရနိုင်ပါ။ ဤကွန်ပျူတာတွင် pi-web သည် သီးခြားဖိုင်တွဲတစ်ခုထဲတွင် ရှိနေသောကြောင့် ဖြစ်သည်။ ထည့်သွင်းခဲ့သည့် နည်းလမ်းအတိုင်း အပ်ဒိတ်လုပ်ပါ။',
  'autoUpdate.problem.devBuild': 'Development build အတွက် မရနိုင်ပါ။',
  'autoUpdate.problem.other':
    'ဤကွန်ပျူတာတွင် မရနိုင်ပါ။ အကြောင်းရင်းကို ကြည့်ရန် pi တွင် /pi-web update ကို run ပါ။',
  // The notice afterwards. {when} is a day and a time.
  'autoUpdate.done': 'pi-web သည် {version} သို့ အလိုအလျောက် အပ်ဒိတ်လုပ်ပြီးပါပြီ',
  // The same where a page shows several computers; {name} is the computer.
  'autoUpdate.doneOn': '{name} ပေါ်ရှိ pi-web သည် {version} သို့ အလိုအလျောက် အပ်ဒိတ်လုပ်ခဲ့သည်',
  'autoUpdate.failedOn':
    '{name} ပေါ်ရှိ pi-web သည် {version} သို့ အလိုအလျောက် အပ်ဒိတ်မလုပ်နိုင်ခဲ့ပါ',
  'autoUpdate.doneWhen': 'ဘာမျှ လုပ်ဆောင်မနေချိန် {when} တွင် ထည့်သွင်းခဲ့သည်။',
  'autoUpdate.whatIsNew': 'ဘာတွေ အသစ်ပါသလဲ',
  'autoUpdate.failed': 'pi-web သည် {version} သို့ အလိုအလျောက် အပ်ဒိတ်မလုပ်နိုင်ခဲ့ပါ',
  'autoUpdate.tooSlow': 'ဒေါင်းလုဒ်သည် 5 မိနစ်ထက် ပိုကြာသောကြောင့် ရပ်တန့်ခဲ့သည်။',
  'autoUpdate.blocked':
    'ယခင်အပ်ဒိတ်တစ်ခု မပြီးသေးပါ သို့မဟုတ် တစ်စုံတစ်ယောက် စစ်ဆေးရန် လိုအပ်သော ဖိုင်များ ကျန်ခဲ့ပါသည်။ pi-web ကို ပြန်စတင်ပြီးနောက် ကိုယ်တိုင် အပ်ဒိတ်လုပ်ပါ။',
  'autoUpdate.neverQuiet':
    '3 ညတွင် အပ်ဒိတ် အဆင်သင့်မဖြစ်မီ ကွန်ပျူတာပေါ်၌ တစ်စုံတစ်ရာ စတင်လုပ်ဆောင်ခဲ့ပါသည်။',
  'autoUpdate.otherRelease':
    'ဤကွန်ပျူတာရှိ npm က အခြားဗားရှင်းတစ်ခုကို ပေးနေပါသည်။ ဥပမာ .npmrc ထဲရှိ ဆက်တင်တစ်ခုကြောင့် ဖြစ်နိုင်ပါသည်။',
  'autoUpdate.triedAgain':
    '{current} သည် ဆက်လက် လုပ်ဆောင်နေပါသည်။ ဤဗားရှင်းကိုပင် အများဆုံး 3 ည အထိ ကြိုးစားပါမည်။',
  'autoUpdate.notTriedAgain':
    'ဤဗားရှင်းကို အလိုအလျောက် ထပ်မကြိုးစားတော့ပါ။ နောက်ဗားရှင်းကိုမူ ကြိုးစားပါမည်။',
  'autoUpdate.ok': 'အိုကေ',

  // ── Notifications of the device ──
  // Shown outside pi-web when AI agents finished. {count} is a number of sessions,
  // always 2 or more; {machine} is a computer's name.
  'notification.responseOne': 'တုံ့ပြန်ချက် အသင့်ဖြစ်ပါပြီ',
  'notification.responseMany': 'တုံ့ပြန်ချက် {count} ခု အသင့်ဖြစ်ပါပြီ',
  'notification.responseOnMachineOne': '{machine} တွင် တုံ့ပြန်ချက် အသင့်ဖြစ်ပါပြီ',
  'notification.responseOnMachineMany': '{machine} တွင် တုံ့ပြန်ချက် {count} ခု အသင့်ဖြစ်ပါပြီ',

  // ── Not found (404) ──
  'notFound.heading': 'ဤစာမျက်နှာ ပျောက်သွားပါပြီ',
  'notFound.message': 'ကြောင်တောင်မှ ရှာမတွေ့ပါ။ ပင်မစာမျက်နှာသို့ ပြန်သွားကြရအောင်။',
  'notFound.back': 'pi-web သို့ ပြန်သွားရန်',
  'notFound.catAlt': 'ကြောင်တစ်ကောင်',

  // ── Session page: its head, entries, and the windows of its menu ──
  'sessionInfo.session': 'ဆက်ရှင်: {id}',
  'sessionInfo.unknown': 'မသိ',
  'sessionInfo.keys':
    '· {thinking} စဉ်းစားမှု ပြ/ဖျောက် · {tools} ကိရိယာများ ပြ/ဖျောက် · {output} ကိရိယာ ရလဒ် ဖြန့်/ခေါက်',
  'sessionInfo.thinkingTitle': 'စဉ်းစားမှု ပြ/ဖျောက် ({key})',
  'sessionInfo.toolsTitle': 'ကိရိယာများ ပြ/ဖျောက် ({key})',
  'sessionInfo.tools': 'ကိရိယာများ',
  'sessionInfo.toolOutputTitle': 'ကိရိယာ ရလဒ် ဖြန့်/ခေါက် ({key})',
  'sessionInfo.toolOutput': 'ကိရိယာ ရလဒ်',
  'sessionInfo.download': 'ဆက်ရှင်ကို JSONL အဖြစ် ဒေါင်းလုဒ်လုပ်',
  'sessionInfo.date': 'ရက်စွဲ:',
  'sessionInfo.models': 'မော်ဒယ်များ:',
  'sessionInfo.messages': 'မက်ဆေ့ချ်များ:',
  'sessionInfo.toolCalls': 'ကိရိယာ ခေါ်ဆိုမှုများ:',
  'sessionInfo.tokens': 'တိုကင်များ:',
  'sessionInfo.cost': 'ကုန်ကျစရိတ်:',
  'sessionInfo.systemPrompt': 'စနစ် ညွှန်ကြားချက်',
  'sessionInfo.moreLines': '... (နောက်ထပ် {count} ကြောင်း၊ ဖြန့်ရန် နှိပ်ပါ)',
  'sessionInfo.availableTools': 'ရရှိနိုင်သော ကိရိယာများ',
  'sessionInfo.required': 'မဖြစ်မနေ လိုအပ်',
  'sessionInfo.optional': 'မဖြစ်မနေ မလိုအပ်',
  'session.forkHere': 'ဤမက်ဆေ့ချ်မှ ဆက်ရှင် ခွဲထုတ်',
  'session.copyLink': 'ဤမက်ဆေ့ချ်၏ လင့်ခ် ကူးယူ',
  'session.thinkingHidden': 'စဉ်းစားမှု ...',
  'session.aborted': 'ရပ်ဆိုင်းလိုက်သည်',
  'session.answerError': 'အမှား: {error}',
  'session.unknownError': 'အမည်မသိ အမှား',
  'session.switchedModel': 'ပြောင်းလိုက်သော မော်ဒယ်:',
  'session.compaction': '[ချုံ့ခြင်း]',
  'session.compactedFrom': 'တိုကင် {count} ခုမှ ချုံ့ထားသည်',
  'session.branchSummary': 'အကိုင်းအခက် အကျဉ်းချုပ်',
  'session.toolHidden': 'ကိရိယာ: {name} ...',
  'session.lineCount': '({count} ကြောင်း)',
  'session.invalidContent': '[content အာဂူမင့် မမှန်ကန်ပါ - string ဖြစ်ရမည်]',
  'question.title': 'သင့်အတွက် မေးခွန်း',
  'question.failed': 'မေးခွန်း UI မအောင်မြင်ပါ',
  'question.cancelled': 'ပယ်ဖျက်ပြီး',
  'question.waiting': 'အဖြေကို စောင့်နေသည်',
  'question.answered': 'ဖြေပြီး',
  'question.empty': 'မေးခွန်း ဒေတာ မပါရှိပါ။',
  'question.answer': 'အဖြေ:',
  'question.send': 'အဖြေများ ပို့',
  'question.hintFallback':
    'ဤရွေးချယ်စရာများကို အရန်အဖြစ် သုံးပါ — သင့်အဖြေကို pi သို့ ပို့ရန် ရွေးချယ်စရာတစ်ခုကို နှိပ်ပါ။',
  'question.hintCancelled': 'သင့်အဖြေကို pi သို့ ပို့ရန် ရွေးချယ်စရာတစ်ခုကို နှိပ်ပါ။',
  'question.hint':
    'ဤမေးခွန်းကို ဖြေရန် ရွေးချယ်စရာတစ်ခုကို နှိပ်ပါ၊ သို့မဟုတ် အောက်ရှိ ချတ် စာရေးကွက်ကို သုံးပါ။',
  'fork.title': 'မက်ဆေ့ချ်မှ ခွဲထုတ်',
  'fork.search': 'မက်ဆေ့ချ်များ ရှာဖွေ...',
  'fork.searchLabel': 'ခွဲထုတ်ရန် မက်ဆေ့ချ်များ ရှာဖွေ',
  'fork.messages': 'မက်ဆေ့ချ်များ',
  'fork.none': 'ကိုက်ညီသော မက်ဆေ့ချ် မရှိပါ',
  'fork.keys': '↑↓ ရွှေ့ • enter ရွေး • esc ပိတ်',
  'modelUsage.title': 'အသုံးပြုမှု',
  'modelUsage.totalCost': 'စုစုပေါင်း ကုန်ကျစရိတ်',
  'modelUsage.tokens': 'တိုကင်များ',
  'modelUsage.models': 'မော်ဒယ်များ',
  'modelUsage.toolCalls': 'ကိရိယာ ခေါ်ဆိုမှုများ',
  'tokens.input': 'အဝင်',
  'tokens.output': 'အထွက်',
  'tokens.cacheRead': 'ကက်ရှ် ဖတ်',
  'tokens.cacheWrite': 'ကက်ရှ် ရေး',
  'context.title': 'အကြောင်းအရာ',
  'context.total': 'စုစုပေါင်း အဝင်/အထွက်',
  'cat.enable': 'Cat Gatekeeper ဖွင့်',
  'cat.enableHint': 'အနားယူချိန်ရောက်လျှင် ကြောင်တစ်ကောင် ပေါ်လာမည်။',
  'cat.focus': 'အာရုံစိုက်ချိန် (မိနစ်)',
  'cat.focusHint': 'ကြောင် မပေါ်လာမီ အနှောင့်အယှက်မရှိ အလုပ်လုပ်ချိန်။',
  'cat.break': 'အနားယူချိန် (မိနစ်)',
  'cat.breakHint': 'ကြောင်က သင့်ကို အလုပ်မှ ခွာထားမည့် ကြာချိန်။',
  'cat.bedtime': 'အိပ်ရာဝင်ချိန်',
  'cat.bedtimeHint': 'ကြောင်က ကောင်းသောညပါ ဟု နှုတ်ဆက်မည့်အချိန်။',
  'cat.wakeup': 'အိပ်ရာထချိန်',
  'cat.wakeupHint': 'ကြောင်က သင့်ကို ပြန်ဝင်ခွင့်ပေးမည့်အချိန်။',
  'cat.sleep': 'အိပ်ရန် သတိပေးချက် (မိနစ်)',
  'cat.sleepHint': 'လော့ခ်မချမီ အိပ်ချင်နေသော ကြောင် ရှိနေမည့် ကြာချိန်။',
  'composer.collapse': 'စာရေးကွက် ခေါက်',
  'sessionInfo.count.userMessages': 'အသုံးပြုသူ {count}',
  'sessionInfo.count.assistantMessages': 'အကူ {count}',
  'sessionInfo.count.toolResults': 'ကိရိယာ ရလဒ် {count}',
  'sessionInfo.count.customMessages': 'စိတ်ကြိုက် {count}',
  'sessionInfo.count.compactions': 'ချုံ့ခြင်း {count}',
  'sessionInfo.count.branchSummaries': 'အကိုင်းအခက် အကျဉ်းချုပ် {count}',
  'cat.off': 'Cat Gatekeeper ပိတ်ထားသည်။',
  'cat.onBreak': 'အနားယူနေသည် — {time} ကျန်သည်။',
  'cat.snoozed': 'ခဏ ရွှေ့ဆိုင်းထားသည် — {time} အကြာတွင် အိပ်ရာပြန်ဝင်ရမည်။',
  'cat.sleepTime': 'အိပ်ရာဝင်ချိန် — အိပ်ရန် အချိန်ကျပြီ။',
  'cat.nextBreak': 'နောက်အနားယူချိန် {time} အကြာတွင်။',
  'cat.breakNow': 'ယခု အနားယူ',
};
