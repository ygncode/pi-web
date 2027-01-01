// Deutsch — machine-drafted; missing keys fall back to English (en.js).
export default {
  // ── Common ──
  'common.cancel': 'Abbrechen',
  'common.delete': 'Löschen',
  'common.close': 'Schließen',
  'common.closeNamed': '{name} schließen',
  'common.add': 'Hinzufügen',
  'common.done': 'Fertig',
  'common.save': 'Speichern',
  'common.saved': 'Gespeichert',
  'common.search': 'Suchen...',
  'common.settings': 'Einstellungen',
  'common.userDocs': 'Benutzerdokumentation',
  'common.telegram': 'Community-Telegram',
  'common.version': 'Version',
  'common.back': 'Zurück',
  'common.copied': 'Kopiert',
  'common.copyFailed': 'Kopieren fehlgeschlagen',

  // ── Start ──
  'start.failed': 'pi-web konnte nicht gestartet werden',
  'start.slow': 'Das dauert länger als gewöhnlich',
  'start.hint': 'Prüfe die Verbindung und versuche es dann erneut.',
  'start.loading': 'Es wird noch geladen. Bitte warten.',
  'start.retry': 'Erneut versuchen',

  // ── Sessions index ──
  'index.searchSessions': 'Sitzungen suchen...',
  'index.sessionsCount': '{count} Sitzungen',
  'index.sessionCountOne': '1 Sitzung',
  'index.active': 'aktiv',
  'index.dateToday': 'Heute',
  'index.dateYesterday': 'Gestern',
  'index.datePrevious7Days': 'Letzte 7 Tage',
  'index.datePrevious30Days': 'Letzte 30 Tage',
  'index.dateOlder': 'Älter',
  'index.newSession': 'Neue Sitzung',
  'index.manageProjects': 'Projekte verwalten',
  'index.startNewSession': 'Neue Sitzung starten',
  'index.sessionPathPlaceholder': '/pfad/zum/projekt oder ~/projekt',
  'index.manageProjectsTitle': 'Projekte verwalten',
  'index.filterProjects': 'Projekte filtern',
  'index.filterProjectsAllShown': 'Alle Projekte werden angezeigt.',
  'index.searchProjects': 'Projekte suchen…',
  'index.deselectAll': 'Alle abwählen',
  'index.selectAll': 'Alle auswählen',
  'index.registerFolder': 'Ordner registrieren',
  'index.loadingSessions': 'Sitzungen werden geladen…',
  'index.noSessions': 'Keine Sitzungen anzuzeigen',
  'index.noSessionsHint':
    'Aktiviere Projekte über das Menü (⋯ → Projekte verwalten), um ihre Sitzungen zu sehen.',
  'index.noSessionsYet': 'Noch keine Sitzungen',
  'index.closeManageProjects': 'Projekte verwalten schließen',
  'index.noProjectsMatch': 'Keine Projekte passen zu deiner Suche.',
  'index.noProjectsFound': 'Noch keine Projekte gefunden.',
  'index.removeProject': 'Entfernen',
  'index.enterPath': 'Please enter a path',
  'index.failedCreateSession': 'Failed to create session',
  'index.networkError': 'Network error',
  'index.failedLoadProjects': 'Failed to load projects',
  'index.failedUpdateProject': 'Projekt konnte nicht aktualisiert werden',
  'index.failedRemoveProject': 'Projekt konnte nicht entfernt werden',
  'index.filterOnDesc': 'Nur angehakte Projekte erscheinen auf der Startseite.',
  'index.filterOffDesc': 'Alle Projekte werden angezeigt. Einschalten, um nur angehakte zu zeigen.',

  // ── Insights ──
  // A page with statistics: how much pi was used on this computer. The four figures are
  // tokens, estimated cost, working time and sessions. 'insights.most' stands after the
  // highest value and says when that was: a date, a week, or a weekday and hour.
  // 'insights.others' is the last row of a list of models or projects.
  'insights.title': 'Statistiken',
  'insights.period': 'Zeitraum',
  'insights.days7': '7 Tage',
  'insights.days30': '30 Tage',
  'insights.days90': '90 Tage',
  'insights.allTime': 'Gesamter Zeitraum',
  'insights.figure': 'Angezeigter Wert',
  'insights.tokens': 'Tokens',
  'insights.cost': 'Geschätzte Kosten',
  'insights.time': 'Arbeitszeit',
  'insights.sessions': 'Sitzungen',
  'insights.chart': '{figure} im Zeitverlauf. Mit den Pfeiltasten lässt sich jeder Balken ablesen.',
  'insights.weekOf': 'Woche ab {date}',
  'insights.most': 'Höchstwert: {when}',
  'insights.tokensInput': 'Eingabe',
  'insights.tokensOutput': 'Ausgabe',
  'insights.tokensCacheRead': 'Cache gelesen',
  'insights.tokensCacheWrite': 'Cache geschrieben',
  'insights.costHint':
    'Was die Modelle zu ihren API-Listenpreisen kosten. Mit einem Abonnement zahlst du diesen Betrag nicht.',
  'insights.timeHint':
    'Wie lange pi geantwortet und Tools ausgeführt hat. Gleichzeitig laufende Sitzungen werden zusammengezählt.',
  'insights.sessionsHint':
    'Sitzungen, in denen pi gearbeitet hat. Eine Sitzung kann an mehreren Tagen zählen.',
  'insights.models': 'Modelle',
  'insights.unknownModel': 'Unbekanntes Modell',
  'insights.projects': 'Projekte',
  'insights.others': '{count} weitere',
  'insights.hours': 'Wann pi arbeitet',
  'insights.largestSessions': 'Größte Sitzungen',
  'insights.machines': 'Rechner',
  // Before the names of machines: 'Not in these totals: Laptop (Offline)'.
  'insights.missing': 'Nicht in diesen Summen enthalten:',
  'insights.noAnswer': 'Keine Antwort',
  'insights.waiting': 'Warten auf {names}',
  'insights.sourceAll':
    'Jeder Rechner zählt seine eigenen Sitzungen, auch archivierte, und sendet nur Summen und die Namen der Modelle. Keine Sitzungen, keine Projekte.',
  'insights.loading':
    'Deine Sitzungen werden gelesen. Beim ersten Mal kann das einen Moment dauern.',
  'insights.failed': 'Deine Sitzungen konnten nicht ausgewertet werden: {error}',
  'insights.empty': 'pi wurde in diesem Zeitraum nicht verwendet.',
  'insights.noPrice': 'pi kennt keinen Preis für die in diesem Zeitraum verwendeten Modelle.',
  'insights.noFigure': 'Die Sitzungen dieses Zeitraums enthalten dazu keine Angaben.',
  'insights.unreadable': 'Nicht mitgezählt, weil pi-web sie nicht lesen konnte: {count}',
  'insights.source':
    'Auf diesem Computer aus seinen Sitzungsdateien gezählt, auch aus archivierten.',

  // ── Schedules ──
  // A schedule starts pi with a prompt at set times. Each start is a "run".
  // 'schedules.runs' is a noun: the button that opens the list of past runs, no
  // command and no number. If the noun alone is unclear, say "Run history".
  // 'schedules.runNow' is the command. 'schedules.active' and 'schedules.paused'
  // describe one schedule.
  'schedules.navTitle': 'Zeitpläne',
  'schedules.title': 'Zeitpläne',
  'schedules.new': 'Neuer Zeitplan',
  'schedules.edit': 'Bearbeiten',
  'schedules.delete': 'Löschen',
  'schedules.backToSessions': 'Sitzungen',
  'schedules.loading': 'Wird geladen…',
  'schedules.emptyTitle': 'Noch keine Zeitpläne',
  'schedules.emptyHint': 'Erstelle einen Zeitplan, um pi automatisch zeitgesteuert auszuführen.',
  'schedules.active': 'Aktiv',
  'schedules.paused': 'Pausiert',
  'schedules.next': 'Nächste',
  'schedules.last': 'Letzte',
  'schedules.runNow': 'Jetzt ausführen',
  'schedules.starting': 'Wird gestartet…',
  'schedules.pause': 'Pausieren',
  'schedules.resume': 'Fortsetzen',
  'schedules.runs': 'Ausführungen',
  'schedules.noRuns': 'Noch keine Ausführungen',
  'schedules.runError': 'Fehler',
  'schedules.openSession': 'Sitzung öffnen',
  'schedules.runStarted': 'Gestartet…',
  'schedules.confirmDelete': 'Zeitplan „{name}“ löschen?',
  'schedules.confirmDeleteMessage':
    'Der Zeitplan und sein Ausführungsverlauf werden entfernt. Sitzungen, die er bereits erstellt hat, bleiben erhalten. Dies kann nicht rückgängig gemacht werden.',
  'schedules.editorTitle': 'Zeitplan-Editor',
  'schedules.editTitle': 'Zeitplan bearbeiten',
  'schedules.saving': 'Wird gespeichert…',
  'schedules.deleting': 'Wird gelöscht…',
  'schedules.fieldName': 'Name',
  'schedules.namePlaceholder': 'Tägliche Standup-Zusammenfassung',
  'schedules.fieldInstructions': 'Anweisungen',
  'schedules.instructionsPlaceholder': 'Was soll pi bei jeder Ausführung tun?',
  'schedules.fieldProject': 'Projektverzeichnis',
  'schedules.projectPlaceholder': '/pfad/zum/projekt (Standard: Home)',
  'schedules.fieldModel': 'Modell',
  'schedules.modelDefault': 'Standard (pi wählt)',
  'schedules.modelClear': 'Löschen',
  'schedules.modelSearch': 'Modelle suchen…',
  'schedules.modelNone': 'Keine passenden Modelle',
  'schedules.fieldThinking': 'Denkstufe',
  'schedules.thinkingDefault': 'Standard',
  'schedules.fieldFrequency': 'Häufigkeit',
  'schedules.fieldMinute': 'Minute (0–59)',
  'schedules.fieldTime': 'Uhrzeit',
  'schedules.fieldWeekday': 'Wochentag',
  'schedules.fieldCron': 'Cron-Ausdruck',
  'schedules.cronHint': 'Standard-cron mit 5 Feldern: Minute Stunde Tag Monat Wochentag',
  'schedules.fieldTimezone': 'Zeitzone',
  'schedules.fieldEnabled': 'Aktiviert',
  'schedules.errNameRequired': 'Name ist erforderlich',
  'schedules.errInstructionsRequired': 'Anweisungen sind erforderlich',
  'schedules.errCronRequired': 'Ein cron-Ausdruck ist erforderlich',
  'schedules.freq_manual': 'Nur manuell',
  'schedules.freq_hourly': 'Stündlich',
  'schedules.freq_daily': 'Täglich',
  'schedules.freq_weekdays': 'Wochentags',
  'schedules.freq_weekly': 'Wöchentlich',
  'schedules.freq_custom': 'Benutzerdefiniert (cron)',
  'schedules.freqManual': 'Nur manuell',
  'schedules.freqHourlyAt': 'Stündlich um :{minute}',
  'schedules.freqDailyAt': 'Täglich um {time}',
  'schedules.freqWeekdaysAt': 'Wochentags um {time}',
  'schedules.freqWeeklyAt': '{day} um {time}',
  'schedules.weekday0': 'Sonntag',
  'schedules.weekday1': 'Montag',
  'schedules.weekday2': 'Dienstag',
  'schedules.weekday3': 'Mittwoch',
  'schedules.weekday4': 'Donnerstag',
  'schedules.weekday5': 'Freitag',
  'schedules.weekday6': 'Samstag',

  // ── Command palette ──
  'palette.listSessions': 'Sitzungen auflisten',
  'palette.closeSearch': 'Suche schließen',
  'palette.actions': 'Aktionen',
  'palette.newSession': 'Neue Sitzung',
  'palette.noSessionsFound': 'Keine Sitzungen gefunden',
  'palette.failedLoadSessions': 'Sitzungen konnten nicht geladen werden',

  // ── Session viewer ──
  'session.back': 'Sitzungen',
  'session.toggleTree': 'Sitzungsbaum umschalten',
  'session.new': 'Neu',
  'session.thinking': 'Denkt nach',
  'session.newSession': 'Neue Sitzung starten',
  // The name of a session without a message, which has no other yet.
  'session.unnamed': 'Neue Sitzung',
  'session.toggleScratchpad': 'Notizblock umschalten',
  'session.actions': 'Sitzungsaktionen',
  'session.activityView': 'Aktivität',
  'session.activityViewTitle': 'Aktivitätsansicht ein- oder ausschalten ({key})',
  'session.activityViewHelp': '{key} Aktivitätsansicht ein/aus',
  'session.loading': 'Sitzung wird geladen…',
  'session.notFound': 'Sitzung nicht gefunden',
  'session.loadFailed': 'Sitzung konnte nicht geladen werden',
  'session.missingId': 'Sitzungs-ID fehlt',
  'session.backToSessions': 'Zurück zu den Sitzungen',
  'session.hideSidebar': 'Seitenleiste ausblenden',
  'session.closeTree': 'Sitzungsbaum schließen',
  'session.closeSidebar': 'Seitenleiste schließen',
  'session.sidebarTabs': 'Sitzungsseitenleiste',
  'session.projectsTab': 'Projekte',
  'session.sessionsTab': 'Sitzungen',
  'session.outlineTab': 'Gliederung',
  'session.projectsStatus': '{loaded} / {total} Projekte',
  'session.searchProjectSessions': 'Projektsitzungen durchsuchen…',
  'session.sessionsPageStatus': '{start}–{end} / {total} Sitzungen',
  'session.previousSessionsPage': 'Vorherige Sitzungsseite',
  'session.nextSessionsPage': 'Nächste Sitzungsseite',
  'session.currentProject': 'Aktuelles Projekt',
  'session.browsingProject': 'Projekt wird angezeigt',
  'session.switchProject': 'Projekt wechseln',
  'session.loadingProjects': 'Projekte werden geladen…',
  'session.projectActive': 'Projekt hat eine aktive Sitzung',
  'session.runFinishedUnseen': 'Fertig — zum Prüfen öffnen',
  'session.projectSessions': '{project} Sitzungen',
  'swarm.questions': 'Fragen aus Sitzungen, die von dieser gestartet wurden',
  'swarm.position': '{position} von {count}',
  'swarm.recommends': 'pi empfiehlt',
  'swarm.ownWords': 'In eigenen Worten antworten',
  'swarm.yourAnswer': 'Deine Antwort',
  'swarm.sendAnswer': 'Senden',
  'swarm.answerSent': 'An {name} gesendet',
  'swarm.alreadyAnswered': 'Diese Frage wurde bereits beantwortet',
  'swarm.answerFailed': 'Deine Antwort wurde nicht gesendet: {error}',
  'swarm.title': 'Schwarm',
  'swarm.new': 'Neuer Schwarm',
  'swarm.tooOld':
    'Das pi-web auf diesem Computer ist zu alt für Schwärme. Dies ist eine gewöhnliche Sitzung.',
  'swarm.newHint':
    'Diese Sitzung leitet einen Schwarm: Sie kann andere Sitzungen für Teile der Arbeit starten. Die Regeln dafür werden mit deiner ersten Nachricht gesendet.',
  'swarm.readRules': 'Lesen oder ändern',
  'swarm.rules': 'Schwarmregeln',
  'swarm.rulesLead': 'Regeln für die Leitung',
  'swarm.rulesLeadHint':
    'Werden in einem neuen Schwarm deiner ersten Nachricht vorangestellt. Eine Sitzung, die von sich aus eine andere startet, erhält sie ebenfalls.',
  'swarm.rulesNode': 'Regeln für die Sitzungen, die sie startet',
  'swarm.rulesNodeHint': 'Werden der Aufgabe jeder Sitzung vorangestellt.',
  'swarm.rulesWords':
    'pi-web setzt {names} ein. Ein Schwarm behält die Regeln, mit denen er begonnen hat. Die Grenzen gelten unabhängig davon, was im Text steht.',
  'swarm.rulesOriginal': 'Zurück zum Original',
  'swarm.flowTooOld':
    'Das pi-web auf diesem Computer ist zu alt für das Bild. Aktualisiere es, um zu sehen, wie es um die Sitzungen steht.',
  'swarm.flow': 'Der Schwarm als Bild',
  'swarm.showFlow': 'Den Schwarm als Bild anzeigen',
  'swarm.you': 'Du',
  'swarm.stateNeeds': 'Wartet auf dich',
  'swarm.stateWorking': 'Arbeitet',
  'swarm.stateWaits': 'Wartet auf ihre Sitzungen',
  'swarm.stateHeld': 'Wartet auf freien Platz',
  'swarm.stateFailed': 'Fehlgeschlagen',
  'swarm.stateStopped': 'Gestoppt',
  'swarm.stateDone': 'Fertig',
  'swarm.done': '{count} fertig',
  'swarm.sessionsOf': '{count} von {max} Sitzungen',
  'swarm.pause': 'Schwarm pausieren',
  'swarm.resume': 'Schwarm fortsetzen',
  'swarm.paused': 'Pausiert',
  'swarm.stopAll': 'Alle Sitzungen stoppen…',
  'swarm.stop': 'Alle stoppen',
  'swarm.stopNow': 'Jetzt stoppen',
  'swarm.stopTitle': 'Alle Sitzungen von „{name}“ stoppen?',
  'swarm.stopMessage':
    'Sitzungen, die gerade arbeiten, stoppen sofort, auch mitten in einem Befehl, und nichts startet, bis du den Schwarm fortsetzt. Es wird nichts gelöscht. „Schwarm pausieren“ wartet stattdessen das Ende jedes Schritts ab.',
  'swarm.pausing': 'Wird pausiert',
  'swarm.pausingWhy': 'Diese beenden noch ihren aktuellen Schritt. Sonst startet nichts mehr.',
  'swarm.pausedSafe': 'Pausiert. Du kannst jetzt gefahrlos gehen.',
  'swarm.pausedWhy': 'Nachrichten warten, bis du den Schwarm fortsetzt, auch deine.',
  'swarm.pausedQuestions':
    'Fragen an dich: {count}. Beantworte sie, nachdem du den Schwarm fortgesetzt hast.',
  'swarm.pauseTooOld':
    'Das pi-web auf diesem Computer ist dafür zu alt. Es wurde nichts pausiert oder gestoppt.',
  'swarm.pausedHere': 'Auf diesem Computer pausiert',
  'swarm.pausedAway': 'Sitzungen auf anderen Maschinen laufen weiter, bis du sie stoppst.',
  'swarm.pausedUnknown': 'Diese antworten nicht und arbeiten möglicherweise noch: {names}.',
  'swarm.stateIdle': 'Arbeitet nicht',
  'swarm.stateOffline': 'Maschine antwortet nicht',
  'swarm.pausedJobs': 'Programme, die noch im Hintergrund laufen: {count}.',
  'swarm.held': 'Wartet auf freie Kapazität auf diesem Computer',
  'swarm.heldTitle': 'Warten auf freie Kapazität auf diesem Computer',
  'swarm.noRoomRunning': '{have} Sitzungen von Schwärmen arbeiten gerade, {limit} sind erlaubt.',
  'swarm.noRoomMemory': '{have} GB Arbeitsspeicher sind frei, {limit} GB werden benötigt.',
  'swarm.noRoomDisk': '{have} GB Speicherplatz sind frei, {limit} GB werden benötigt.',
  'swarm.noRoomLoad':
    'Der Prozessor ist ausgelastet: {have} pro Kern, die Grenze liegt bei {limit}.',
  'swarm.lookedAt': 'Gemessen um {time}.',
  'swarm.roomSoon': 'Jetzt ist Kapazität frei. Sie starten nacheinander.',
  'swarm.startAnyway': 'Trotzdem starten',
  'swarm.limits': 'Wann dieser Computer freie Kapazität hat',
  'swarm.limitsHint':
    'Eine Sitzung, die von einer anderen gestartet wird, wartet, bis all diese Bedingungen erfüllt sind. 0 schaltet eine Prüfung aus.',
  'swarm.limitRunning': 'Gleichzeitig arbeitende Sitzungen, höchstens',
  'swarm.limitMemory': 'Freier Arbeitsspeicher in GB, mindestens',
  'swarm.limitDisk': 'Freier Speicherplatz in GB, mindestens',
  'swarm.limitLoad': 'Prozessorlast pro Kern, unter',
  'swarm.reportsWait': 'Die Berichte dieses Schwarms warten auf dich',
  'swarm.reportsWaitWhy':
    'Berichte haben {runs} Läufe gestartet, seit du zuletzt in diesem Schwarm geschrieben hast. Derzeit wartend: {count}. Es geht weiter, wenn du auf die Schaltfläche klickst oder eine Nachricht schreibst.',
  'swarm.goOn': 'Fortfahren',
  'swarm.reports': 'Berichte an die Leitung…',
  'swarm.reportsTitle': 'Berichte an „{name}“',
  'swarm.reportsOn':
    'Ein: Wenn eine Sitzung dieses Schwarms endet, geht ihre letzte Antwort an die Sitzung, die sie gestartet hat. Jeder Bericht löst in dieser Sitzung einen Lauf aus, was Tokens kostet. Nach dem Ausschalten kommt ein bereits wartender Bericht trotzdem noch an.',
  'swarm.reportsOff':
    'Aus: Niemand wird benachrichtigt, wenn eine Sitzung dieses Schwarms endet. Sind Berichte eingeschaltet, geht ihre letzte Antwort an die Sitzung, die sie gestartet hat. Jeder Bericht lässt diese Sitzung einmal laufen, was Tokens kostet.',
  'swarm.reportsTurnOff': 'Ausschalten',
  'swarm.reportsTurnOn': 'Einschalten',
  'swarm.lead': 'Leitet einen Schwarm',
  'swarm.idleOne': '1 inaktiv',
  'swarm.idle': '{count} inaktiv',
  'session.searchOutline': 'Gliederung durchsuchen…',
  'session.projectUnavailable': 'Diese Sitzung hat kein Projektverzeichnis.',
  'session.noProjectSessions': 'Keine Sitzungen in diesem Projekt gefunden.',
  'session.noMatchingProjectSessions': 'Keine passenden Sitzungen.',
  'session.filterDefault': 'Standard',
  'session.filterNoTools': 'Ohne Tools',
  'session.filterUser': 'Benutzer',
  'session.filterLabeled': 'Markiert',
  'session.filterAll': 'Alle',
  'session.filterDefaultTitle': 'Einstellungseinträge ausblenden',
  'session.filterNoToolsTitle': 'Standard ohne Tool-Ergebnisse',
  'session.filterUserTitle': 'Nur Benutzernachrichten',
  'session.filterLabeledTitle': 'Nur markierte Einträge',
  'session.filterAllTitle': 'Alles anzeigen',
  'session.resizeTree': 'Sitzungsbaum-Seitenleiste anpassen',
  'session.labelEntry': 'Add or edit label',
  'session.copyMessage': 'Nachricht kopieren',
  'session.fromSession': 'Gesendet von der Sitzung „{name}“',
  'session.labelInput': 'Label',
  'session.removeLabel': 'Remove label',
  'session.labelPrompt': 'Label (empty to remove):',
  'session.confirmForkTitle': 'Von dieser Nachricht abzweigen?',
  'session.confirmForkMessage':
    'Eine neue Sitzung wird mit dem Gesprächsverlauf bis einschließlich dieser Nachricht geöffnet. Diese Sitzung bleibt unverändert.',
  'session.earlierMessages': 'Frühere Nachrichten',
  'session.showingLatestMessages': 'Zeige die neuesten {shown} von {total} Nachrichten.',
  'session.loadEarlierCount': '{count} frühere laden',
  'session.loadingEarlier': 'Wird geladen…',
  'session.loadEarlierFailed': 'Laden fehlgeschlagen: {error}',
  'session.outlineLoadFailed': 'Diese Nachrichten konnten nicht geladen werden: {error}',
  'session.labelSaveFailed': 'Failed to save label',
  'session.labelBlocked': 'pi schreibt noch. Lege die Bezeichnung fest, sobald es fertig ist.',

  // ── Session command menu ──
  'menu.searchSessions': 'Sitzungen suchen',
  'menu.rename': 'Umbenennen',
  'menu.fork': 'Forken',
  'menu.clone': 'Klonen',
  'menu.resumeTerminal': 'Im Terminal fortsetzen',
  'menu.diff': 'Diff',
  'menu.modelUsage': 'Modellnutzung',
  'menu.renamePrompt': 'Sitzung umbenennen',
  'menu.renamed': 'Umbenannt',
  'menu.forkFailed': 'Forken fehlgeschlagen',
  'menu.noUserMessagesToFork': 'Keine Benutzernachrichten zum Forken',
  'menu.loadMessagesFailed': 'Nachrichten konnten nicht geladen werden',
  'menu.cloneFailed': 'Klonen fehlgeschlagen',
  'menu.notImplemented': 'Noch nicht implementiert',

  // ── Sidebar row actions + archive ──
  'sidebar.archive': 'Archiv',
  'sidebar.archiveAction': 'Archivieren',
  'sidebar.unarchive': 'Aus Archiv wiederherstellen',
  'sidebar.rename': 'Umbenennen',
  'sidebar.delete': 'Löschen…',
  'sidebar.moreActions': 'Weitere Aktionen',
  'sidebar.archived': 'Archiviert',
  'sidebar.unarchived': 'Aus dem Archiv wiederhergestellt',
  'sidebar.deleted': 'Gelöscht',
  'sidebar.actionFailed': 'Aktion fehlgeschlagen',
  'sidebar.someFailed': '{failed} von {total} Sitzungen konnten nicht geändert werden',
  'sidebar.confirmDeleteTitle': '„{name}“ löschen?',
  'sidebar.confirmDeleteSession':
    'Die Sitzung und ihre gesamte Unterhaltung werden endgültig entfernt. Dies kann nicht rückgängig gemacht werden.',
  'sidebar.confirmDeleteProject':
    'Alle Sitzungen in diesem Projekt werden endgültig entfernt. Dies kann nicht rückgängig gemacht werden.',
  'sidebar.archiveLoading': 'Archiv wird geladen…',
  'sidebar.archiveLoadFailed': 'Archiv konnte nicht geladen werden',
  'sidebar.archiveEmpty': 'Noch nichts archiviert.',
  'sidebar.noProject': '(kein Projekt)',

  // ── Diff review modal ──
  'diff.title': 'Diff',
  'diff.loading': 'Diff wird geladen…',
  'diff.timeout': 'Zeitüberschreitung beim Diff – bitte erneut versuchen.',
  'diff.empty': 'Keine nicht committeten Änderungen',
  'diff.notRepo': 'Kein Git-Repository',
  'diff.changes': 'Änderungen',
  'diff.split': 'Zwei Spalten',
  'diff.unified': 'Eine Spalte',
  'diff.more': 'Mehr',
  'diff.commentPlaceholder': 'Kommentar hinterlassen…',
  'diff.save': 'Speichern',
  'diff.cancel': 'Abbrechen',
  'diff.delete': 'Löschen',
  'diff.edit': 'Bearbeiten',
  'diff.sendOne': '1 Kommentar senden',
  'diff.sendMany': '{count} Kommentare senden',
  'diff.reviewSubmitted': 'Review zum Chat hinzugefügt',
  'diff.saveFailed': 'Kommentar konnte nicht gespeichert werden',
  'diff.savingComment': 'Kommentar wird gespeichert…',
  'diff.line': 'Zeile {line}',
  'diff.lines': 'Zeilen {start} bis {end}',
  // Beside the line numbers of a comment on the version before the change.
  'diff.oldVersion': 'vor der Änderung',
  'diff.draft': 'Entwurf',
  'diff.finishDrafts': 'Speichere oder verwirf zuerst deinen Entwurf',
  'diff.commentsFailed': 'Deine gespeicherten Kommentare konnten nicht geladen werden.',
  'diff.savedComments': 'Gespeicherte Kommentare',
  'diff.strandedComments': 'Kommentare außerhalb der Änderungen ({count})',
  'diff.truncated': 'Der Diff ist zu groß, um alle geänderten Dateien anzuzeigen.',
  'diff.explainFile': 'Datei erklären',
  'diff.explainLines': 'Markierte Zeilen erklären',
  'diff.explainHint':
    'Markiere Zeilennummern, um einen Teil einer Datei erklären zu lassen. „Erklären“ sendet Code an das Modell.',
  'diff.explainSends': '„Erklären“ sendet Code an das Modell.',
  'diff.explanation': 'Erklärung',
  'diff.lineExplanation': 'Erklärung der markierten Zeilen',
  'diff.explaining': 'Modell wird gefragt…',
  'diff.explainTooLarge':
    'Zu viel Code, um ihn auf einmal zu erklären. Markiere weniger Zeilen und versuche es erneut.',
  'diff.explainUnavailable':
    'Diese Auswahl enthält keinen Text, oder die Datei enthält möglicherweise Geheimnisse.',
  'diff.showExplanation': 'Erklärung anzeigen',
  'diff.explainFailed':
    'Es konnte keine Erklärung abgerufen werden. Du kannst es erneut versuchen oder das Modell in den Einstellungen ändern.',
  'diff.explanationStale': 'Der Diff hat sich geändert, seit diese Erklärung erstellt wurde.',
  // Between two changes. A click shows these lines.
  'diff.unchangedLine': '1 unveränderte Zeile',
  'diff.unchangedLines': '{count} unveränderte Zeilen',
  'diff.unfold': 'Diese Zeilen anzeigen',
  'diff.unfoldChanged':
    'Diese Datei wurde inzwischen geändert. Schließe das Fenster und öffne es erneut.',
  'diff.unfoldFailed': 'Die übrigen Zeilen dieser Datei können nicht angezeigt werden.',
  'diff.collapseAll': 'Alle einklappen',
  'diff.expandAll': 'Alle ausklappen',
  'diff.collapseFile': 'Datei einklappen',
  'diff.expandFile': 'Datei ausklappen',
  'diff.allInOne': 'Alle Dateien auf einer Seite',
  'diff.files': 'Geänderte Dateien',
  // "Seen" marks a file the user has finished reading.
  'diff.seenCount': '{seen} von {total} gesehen',
  'diff.lessImportant': 'Wahrscheinlich weniger wichtig',
  'diff.markSeen': 'Gesehen: {file}',
  'diff.commentCount': 'Kommentare: {count}',
  'diff.backToList': 'Zurück zur Liste',
  'diff.previousFile': 'Vorherige Datei',
  'diff.nextFile': 'Nächste Datei',
  'diff.seenNext': 'Gesehen, nächste Datei',
  'diff.done': 'Fertig',
  'diff.markAsSeen': 'Als gesehen markieren',
  'diff.markAsNotSeen': 'Als nicht gesehen markieren',
  'diff.nextChange': 'Nächste Änderung',
  'diff.previousChange': 'Vorherige Änderung',
  'diff.changePosition': 'Änderung {current} von {total}',
  // What happened to the file.
  'diff.typeChanged': 'Geändert',
  'diff.typeNew': 'Neu',
  'diff.typeDeleted': 'Gelöscht',
  'diff.typeRenamed': 'Umbenannt',
  'diff.renamedOnly': 'Umbenannt von {path}. Der Inhalt ist unverändert.',
  'diff.nowExecutable':
    'Der Inhalt ist gleich, aber die Datei kann jetzt als Programm ausgeführt werden.',
  'diff.notExecutable':
    'Der Inhalt ist gleich, aber die Datei kann nicht mehr als Programm ausgeführt werden.',
  'diff.noText': 'Diese Datei ist binär oder leer, daher gibt es keinen Text zum Anzeigen.',

  // ── Terminal ──
  'terminal.title': 'Terminal',
  'terminal.tab': 'Shell {number}',
  'terminal.new': 'Neues Terminal',
  'terminal.end': 'Terminal beenden',
  'terminal.endTitle': 'Shell {number} beenden?',
  'terminal.endMessage': 'Dadurch werden die Shell und das darin laufende Programm beendet.',
  'terminal.endFailed': 'Das Terminal konnte nicht beendet werden: {error}',
  'terminal.hide': 'Terminal ausblenden (es läuft weiter)',
  'terminal.maximize': 'Volle Größe',
  'terminal.restore': 'Kleiner',
  'terminal.resize': 'Größe des Terminals ändern',
  'terminal.addToChat': 'Zum Chat hinzufügen',
  'terminal.selectHint': 'Halte ein Wort gedrückt, um Text zu markieren.',
  'terminal.copy': 'Kopieren',
  'terminal.paste': 'Einfügen',
  'terminal.pasteBlocked': 'Der Browser hat das Lesen der Zwischenablage nicht erlaubt.',
  'terminal.keys': 'Zusätzliche Tasten',
  'terminal.left': 'Pfeil nach links',
  'terminal.right': 'Pfeil nach rechts',
  'terminal.up': 'Pfeil nach oben',
  'terminal.down': 'Pfeil nach unten',
  'terminal.empty': 'In {folder} läuft kein Terminal.',
  'terminal.noOutput': 'Noch keine Ausgabe.',
  'terminal.reconnecting': 'Verbindung verloren. Verbindung wird wiederhergestellt…',
  'terminal.otherWindow': 'An ein anderes Fenster angepasst.',
  'terminal.useThisSize': 'An dieses Fenster anpassen',
  'terminal.endedAway': 'Dieses Terminal wurde beendet.',
  'terminal.endedEarly': 'Die Shell wurde direkt nach dem Start beendet (Code {code}).',
  'terminal.loadFailed': 'Das Terminal konnte nicht geladen werden.',
  'terminal.tryAgain': 'Erneut versuchen',
  'terminal.startFailed': 'Es konnte kein Terminal gestartet werden: {error}',
  'terminal.noFolder': 'Der Ordner {folder} existiert nicht.',
  'terminal.limit':
    '{count} Terminals laufen, das ist das Limit. Beende zuerst eines. Sie laufen in: {folders}',
  'terminal.openLinkTitle': 'Diesen Link öffnen?',
  'terminal.openLink': 'Öffnen',

  // ── Right sidebar ──
  'sidebar.scratchpad': 'Notizblock',
  'sidebar.annotations': 'Anmerkungen',
  'sidebar.artifacts': 'Artefakte',

  // Words inside the file editor (CodeMirror): its search panel and diff.
  'codeEditor.find': 'Suchen',
  'codeEditor.replace': 'Ersetzen',
  'codeEditor.next': 'nächster',
  'codeEditor.previous': 'vorheriger',
  'codeEditor.all': 'alle',
  'codeEditor.matchCase': 'Groß-/Kleinschreibung beachten',
  'codeEditor.regexp': 'regulärer Ausdruck',
  'codeEditor.byWord': 'ganzes Wort',
  'codeEditor.replaceOne': 'ersetzen',
  'codeEditor.replaceAll': 'alle ersetzen',
  'codeEditor.close': 'schließen',
  'codeEditor.goToLine': 'Gehe zu Zeile',
  'codeEditor.go': 'los',
  'codeEditor.currentMatch': 'aktueller Treffer',
  'codeEditor.onLine': 'in Zeile',
  'codeEditor.replacedMatches': '{count} Treffer ersetzt',
  'codeEditor.replacedMatchOnLine': 'Treffer in Zeile {line} ersetzt',
  'codeEditor.unchangedLines': '{count} unveränderte Zeilen',
  'codeEditor.moreLines': '{count} weitere Zeilen',
  'codeEditor.controlCharacter': 'Steuerzeichen',
  'codeEditor.selectionDeleted': 'Auswahl gelöscht',
  'codeEditor.foldedCode': 'eingeklappter Code',
  'codeEditor.unfold': 'ausklappen',
  'codeEditor.to': 'bis',
  'projectFiles.title': 'Dateien',
  'projectFiles.all': 'Alle Dateien',
  'projectFiles.changes': 'Änderungen',
  'projectFiles.changedFiles': 'Geänderte Dateien',
  'projectFiles.root': 'Sitzungsordner',
  'projectFiles.search': 'Dateinamen und Pfade durchsuchen',
  'projectFiles.results': 'Suchergebnisse',
  'projectFiles.ignored': 'Ignorierte Dateien anzeigen',
  'projectFiles.refresh': 'Dateien aktualisieren',
  'projectFiles.review': 'Diff prüfen',
  'projectFiles.preview': 'Schreibgeschützter Dateiinhalt',
  'projectFiles.loading': 'Dateien werden geladen…',
  'projectFiles.limited':
    'Es werden nur einige Dateien angezeigt. Öffne einen Ordner oder grenze deine Suche ein.',
  'projectFiles.noMatches': 'Keine passenden Dateien.',
  'projectFiles.emptyFolder': 'In diesem Ordner gibt es keine Dateien zum Anzeigen.',
  'projectFiles.emptyFile': 'Diese Datei ist leer.',
  'projectFiles.listError':
    'Dateien konnten nicht aufgelistet werden. Versuche, die Ansicht zu aktualisieren.',
  'projectFiles.previewError':
    'Diese Datei konnte nicht geöffnet werden. Möglicherweise wurde sie verschoben oder entfernt.',
  'projectFiles.deleted':
    'Diese Datei wurde gelöscht. Prüfe den Diff, um zu sehen, was entfernt wurde.',
  'projectFiles.large': 'Für Dateien über 1 MiB ist keine Vorschau möglich.',
  'projectFiles.binary': 'Hier können nur Textdateien angezeigt werden.',
  'projectFiles.sensitive':
    'Diese Datei enthält möglicherweise Zugangsdaten, daher wird ihr Inhalt nicht angezeigt.',
  'projectFiles.modified': 'Geändert',
  'projectFiles.conflict': 'Konflikt',
  'projectFiles.staged': 'Gestaged',
  'projectFiles.unstaged': 'Nicht gestaged',
  'projectFiles.editedHere': 'In dieser Sitzung bearbeitet',
  'projectFiles.edit': 'Bearbeiten',
  'projectFiles.resumeEdit': 'Weiter bearbeiten',
  'projectFiles.editorInput': 'Dateiinhalt',
  'projectFiles.editUnchanged': 'Keine ungespeicherten Änderungen',
  'projectFiles.drafts': 'Nicht gespeicherte Entwürfe',
  'projectFiles.unsavedDraft': 'Ungespeicherter Entwurf',
  'projectFiles.draftRestored': 'Entwurf wiederhergestellt',
  'projectFiles.saving': 'Wird gespeichert…',
  'projectFiles.editSaved': 'Auf Datenträger gespeichert',
  'projectFiles.changedAfterSave':
    'Diese Datei wurde nach dem Speichern erneut geändert. Aktualisiere die Vorschau, um die Änderung zu sehen.',
  'projectFiles.saveError': 'Das Speichern konnte nicht bestätigt werden. Dein Text ist noch hier.',
  'projectFiles.editTooLarge': 'Dateien über 1 MiB können nicht gespeichert werden.',
  'projectFiles.editUnavailable':
    'Diese Datei kann hier nicht mehr gespeichert werden. Du kannst deinen Entwurf weiterhin kopieren.',
  'projectFiles.draftUnavailable':
    'Dieser Browser konnte deinen Entwurf nicht aufbewahren. Speichere oder kopiere deinen Text, bevor du die Seite verlässt.',
  'projectFiles.editConflict':
    'Die Datei wurde auf dem Datenträger geändert. Dein Entwurf ist noch hier.',
  'projectFiles.viewDisk': 'Version auf Datenträger anzeigen',
  'projectFiles.overwriteDisk': 'Version auf Datenträger überschreiben',
  'projectFiles.discardDraft': 'Entwurf verwerfen',
  'projectFiles.confirmDiscard': 'Deine ungespeicherten Änderungen an dieser Datei verwerfen?',
  'projectFiles.manage': 'Verwalten',
  'projectFiles.showAs': 'Datei anzeigen als',
  'projectFiles.tabEdit': 'Bearbeiten',
  'projectFiles.tabCode': 'Code',
  'projectFiles.tabPreview': 'Vorschau',
  'projectFiles.tabChanges': 'Änderungen',
  'projectFiles.indentMode': 'Einrücken mit',
  'projectFiles.indentSpaces': 'Leerzeichen: {size}',
  'projectFiles.indentTabs': 'Tabulatorgröße: {size}',
  'projectFiles.wrapMode': 'Zeilenumbruch',
  'projectFiles.noWrap': 'Kein Umbruch',
  'projectFiles.softWrap': 'Weicher Umbruch',
  'projectFiles.diffError': 'Die Änderungen konnten nicht angezeigt werden.',
  'projectFiles.editorLoadError':
    'Der Editor konnte nicht geladen werden. Prüfe die Verbindung und drücke erneut auf „Bearbeiten“, oder lade die Seite neu, falls pi-web aktualisiert wurde.',
  'projectFiles.keyHint':
    '{save} speichert. {tab} rückt ein; um mit {tab} weiterzuspringen, drücke zuerst {esc}, oder {focus} zum Wechseln.',
  'projectFiles.escapeArmed':
    'Drücke {tab}, um den Text zu verlassen, oder erneut {esc} zum Schließen.',
  'projectFiles.newFile': 'Neue Datei',
  'projectFiles.newFolder': 'Neuer Ordner',
  'projectFiles.renameEntry': 'Umbenennen',
  'projectFiles.deleteEntry': 'Löschen',
  'projectFiles.deleteFile': 'Datei löschen',
  'projectFiles.deleteFolder': 'Ordner löschen',
  'projectFiles.deleteFileConfirm': 'Diese Datei endgültig löschen?',
  'projectFiles.deleteFolderConfirm': 'Diesen Ordner endgültig löschen?',
  'projectFiles.deleteEmptyOnly': 'Nur leere Ordner können gelöscht werden.',
  'projectFiles.nameExists': 'Eine Datei oder ein Ordner mit diesem Namen existiert bereits.',
  'projectFiles.folderNotEmpty': 'Dieser Ordner ist nicht leer. Es wurde nichts gelöscht.',
  'projectFiles.entryChanged':
    'Dieses Element wurde auf dem Datenträger geändert. Schließe „Verwalten“ und öffne es erneut, um es noch einmal zu versuchen.',
  'projectFiles.protectedFolder':
    'Dieser Ordner enthält geschützte Einträge oder konnte nicht vollständig geprüft werden.',
  'projectFiles.nameRefused': 'Dieser Name oder Pfad ist unter „Dateien“ nicht erlaubt.',
  'projectFiles.actionUnsupported':
    'Dieses Dateisystem unterstützt die Aktion nicht auf sichere Weise.',
  'projectFiles.actionsOff': 'Das Bearbeiten unter „Dateien“ ist auf diesem Rechner deaktiviert.',
  'projectFiles.actionUnconfirmed':
    'Es kam keine eindeutige Antwort zurück, daher ist nicht bekannt, ob die Aktion ausgeführt wurde.',
  'projectFiles.actionUnconfirmedList': 'Die Liste zeigt, was jetzt vorhanden ist.',
  'projectFiles.finishEntryDraft':
    'Speichere oder verwirf deine Entwürfe hier, bevor du dieses Element umbenennst oder löschst.',
  'projectFiles.action-create-file': '{path} erstellt',
  'projectFiles.action-create-folder': '{path} erstellt',
  'projectFiles.action-rename': 'In {path} umbenannt',
  'projectFiles.action-delete': '{path} gelöscht',
  'sidebar.howArtifactsWork': 'Wie Artefakte funktionieren',
  'sidebar.expandPanel': 'Panel erweitern',
  'sidebar.hidePanel': 'Panel ausblenden',
  'sidebar.scratchpadPlaceholder': 'Schreibe projektbezogene Notizen, Notizblock, Aufgaben...',
  'sidebar.resizeScratchpad': 'Notizblock-Seitenleiste anpassen',
  'scratchpad.edit': 'Bearbeiten',
  'scratchpad.preview': 'Vorschau',
  'scratchpad.replaced':
    'Eine ältere pi-web-Seite oder pi-web-ctl hat Text in diesen Notizen überschrieben. Der Text wurde aufbewahrt.',
  'scratchpad.replacedFailed': 'Er konnte nicht geladen werden. Versuche es erneut.',
  'scratchpad.showReplaced': 'Text anzeigen',
  'scratchpad.conflict':
    'Diese Notizen wurden hier und an anderer Stelle gleichzeitig geändert. Beide Texte sind vorhanden, jeweils zwischen Markierungen. Behalte, was du möchtest, und entferne die Markierungen.',

  // ── Activity view ──
  // What an AI agent did or is doing, as short labels without a subject: "Read
  // auth.js" is the past tense, not an instruction. {object} is a command, a file
  // name or a tool name and may stand anywhere. The phrases from
  // 'activity.commandsOne' to 'activity.toolUsesMany' are joined into one line
  // ("ran 4 commands, read 2 files"), so they start in lowercase.
  'activity.stepsTitle': 'Schritte',
  'activity.stepsEmpty':
    'Klicke im Chat auf eine Zeile mit Agentenarbeit, um ihre Schritte zu sehen.',
  'activity.working': 'Arbeitet…',
  'activity.thought': 'Gedanke',
  'activity.running': 'Führt {object} aus',
  'activity.ran': '{object} ausgeführt',
  'activity.runningNothing': 'Führt einen Befehl aus',
  'activity.ranNothing': 'Befehl ausgeführt',
  'activity.searching': 'Durchsucht {object}',
  'activity.searched': '{object} durchsucht',
  'activity.searchingNothing': 'Sucht',
  'activity.searchedNothing': 'Gesucht',
  'activity.reading': 'Liest {object}',
  'activity.read': '{object} gelesen',
  'activity.readingNothing': 'Liest eine Datei',
  'activity.readNothing': 'Datei gelesen',
  'activity.editing': 'Bearbeitet {object}',
  'activity.edited': '{object} bearbeitet',
  'activity.editingNothing': 'Bearbeitet eine Datei',
  'activity.editedNothing': 'Datei bearbeitet',
  'activity.writing': 'Schreibt {object}',
  'activity.wrote': '{object} geschrieben',
  'activity.writingNothing': 'Schreibt eine Datei',
  'activity.wroteNothing': 'Datei geschrieben',
  'activity.listing': 'Listet {object} auf',
  'activity.listed': '{object} aufgelistet',
  'activity.listingNothing': 'Listet einen Ordner auf',
  'activity.listedNothing': 'Ordner aufgelistet',
  'activity.using': 'Verwendet {object}',
  'activity.used': '{object} verwendet',
  'activity.commandsOne': '{count} Befehl ausgeführt',
  'activity.commandsMany': '{count} Befehle ausgeführt',
  'activity.searchesOne': '{count}-mal gesucht',
  'activity.searchesMany': '{count}-mal gesucht',
  'activity.filesReadOne': '{count} Datei gelesen',
  'activity.filesReadMany': '{count} Dateien gelesen',
  'activity.filesEditedOne': '{count} Datei bearbeitet',
  'activity.filesEditedMany': '{count} Dateien bearbeitet',
  'activity.filesWrittenOne': '{count} Datei geschrieben',
  'activity.filesWrittenMany': '{count} Dateien geschrieben',
  'activity.foldersListedOne': '{count} Ordner aufgelistet',
  'activity.foldersListedMany': '{count} Ordner aufgelistet',
  'activity.toolUsesOne': '{tool} verwendet',
  'activity.toolUsesMany': '{tool} {count}-mal verwendet',
  'activity.join': '{first}, {next}',
  'activity.stepsOne': '{count} Schritt',
  'activity.stepsMany': '{count} Schritte',
  'activity.failuresOne': '{count} fehlgeschlagen',
  'activity.failuresMany': '{count} fehlgeschlagen',
  'activity.imagesOne': '{count} Bild',
  'activity.imagesMany': '{count} Bilder',
  'activity.failed': 'fehlgeschlagen',
  'activity.cancelled': 'abgebrochen',
  'activity.interrupted': 'unterbrochen',
  'activity.noResult': 'kein Ergebnis',
  'activity.timedOut': 'Zeitüberschreitung',
  'activity.exitCode': 'Exit-Code {code}',
  'activity.milliseconds': '{count} ms',
  'activity.seconds': '{count} s',
  'activity.minutes': '{minutes} min {seconds} s',
  'activity.hours': '{hours} h {minutes} min',
  'activity.command': 'Befehl',
  'activity.input': 'Eingabe',
  'activity.output': 'Ausgabe',
  'activity.content': 'Inhalt',
  'activity.changes': 'Änderungen',
  'activity.copyBlock': '{name} kopieren',
  'activity.showAll': 'Alle anzeigen',
  'activity.showAllLines': 'Alle {count} Zeilen anzeigen',
  'activity.showLess': 'Weniger anzeigen',
  'activity.copyLink': 'Link zu diesem Schritt kopieren',
  'activity.fork': 'Sitzung ab diesem Schritt forken',

  // ── Chat composer ──
  'composer.placeholder': 'Diese pi-Sitzung fortsetzen…',
  'composer.send': 'Senden',
  'composer.queueHint': 'Für nach der aktuellen Antwort einreihen (Ctrl+Enter, um jetzt zu lenken)',
  'composer.removeQueued': 'Eingereihte Nachricht entfernen',
  'composer.queueActive': 'Warteschlange',
  'composer.queuePaused': 'Warteschlange pausiert',
  'composer.queueQueuedCount': 'eingereiht',
  'composer.queueSteeringCount': 'lenkend',
  'composer.pause': 'Pausieren',
  'composer.resume': 'Fortsetzen',
  'composer.queuePauseHint': 'Eingereihte Nachrichten zurückhalten, bis Sie fortsetzen',
  'composer.queueResumeHint':
    'Eingereihte Nachrichten automatisch senden, wenn der aktuelle Lauf endet',
  'composer.queueAria': 'Ausstehende Nachrichten',
  'composer.steerTag': 'lenkend',
  'composer.extensionStatus': 'Status',
  'composer.extensionStatusAria': 'Erweiterungsstatus',
  'composer.extensionStatusTitle': 'Erweiterungsstatus',
  'composer.extensionStatusHint':
    'Zeilen, die Erweiterungen mit setStatus veröffentlichen. Leeren blendet eine Zeile aus, bis sich ihr Text ändert; die Arbeit wird dadurch nicht gestoppt.',
  'composer.extensionStatusClear': 'Leeren',
  'composer.extensionStatusClearAll': 'Alle leeren',
  'composer.extensionStatusJustNow': 'jetzt',
  'composer.extensionStatusMinutes': '{count} Min.',
  'composer.extensionStatusHours': '{count} Std.',
  'composer.extensionStatusDays': '{count} Tg.',
  'composer.queueNavigate': 'navigieren',
  'composer.queueEdit': 'bearbeiten',
  'composer.queueDelete': 'löschen',
  'composer.queueSendNow': 'jetzt senden',
  'composer.queueExit': 'beenden',
  'composer.queueImageCount': 'Bilder angehängt: {count}',
  'composer.queuePauseFailed': 'Warteschlange konnte nicht pausiert werden: {error}',
  'composer.queueResumeFailed': 'Warteschlange konnte nicht fortgesetzt werden: {error}',
  'composer.queueAddFailed': 'Nachricht konnte nicht eingereiht werden: {error}',
  'composer.queueSavedLocally': 'automatisch',
  'composer.queueSavedLocallyHint':
    'Eingereihte Nachrichten werden auf dem Server gespeichert und automatisch gesendet, sobald der Worker inaktiv ist — selbst wenn du den Browser schließt.',
  'composer.cancel': 'Abbrechen',
  'composer.idle': 'inaktiv',
  'composer.unavailable': 'nicht verfügbar',
  'composer.attachPhotos': 'Fotos anhängen',
  'composer.attachmentText': 'Ausgewählter Text',
  'composer.viewAttachment': 'Ausgewählten Text anzeigen',
  'composer.removeAttachment': 'Anhang entfernen',
  'composer.expand': 'Editor erweitern',
  'composer.searchModels': 'Modelle suchen…',
  'composer.refreshModels': 'Die Modellliste von pi neu laden',
  'composer.noModels': 'pi hat kein einsatzbereites Modell',
  'composer.noModelsHint':
    'Melden Sie sich in pi mit /login bei einem Anbieter an. Wenn eine Erweiterung Ihre Modelle hinzufügt, prüfen Sie, ob pi-web das dafür benötigte Programm findet (PATH in ~/.config/pi-web/env) und ob Sie darin angemeldet sind. Laden Sie dann diese Liste neu.',
  'composer.switchModel': 'Modell wechseln',
  'composer.switchEffort': 'Aufwand wechseln',
  'composer.modelPlaceholder': 'Modell',
  'composer.copyPath': 'Klicken, um den Pfad zu kopieren',
  'composer.focusShortcut': '{key} zum Fokussieren',
  'composer.cancelRunning': 'Laufende Antwort abbrechen',
  'composer.cancelExternalRun':
    'Diese Sitzung läuft außerhalb von pi-web (zum Beispiel in einem Terminal). Beende sie dort.',
  'composer.queuedBehindExternalRun':
    'Eingereiht: Diese Sitzung läuft in einem Terminal. Deine Nachricht wird gesendet, wenn dieser Lauf endet.',
  'composer.contextDetails': 'Für Details klicken',
  'composer.contextUsageAria': 'Kontextnutzung, Details anzeigen',
  'composer.contextUnknownAfterCompaction':
    'Die Kontextgröße ist direkt nach einer Komprimierung unbekannt. Sie wird mit der nächsten Antwort erneut gemessen.',
  'composer.contextEstimatedAfterCompaction':
    'Nach der Komprimierung etwa {used} von {limit} Tokens (Schätzung von pi). Wird mit der nächsten Antwort erneut gemessen.',
  'composer.compact': 'Kontext komprimieren',
  'composer.compacting': 'Wird komprimiert…',
  'composer.compactingStatus': 'wird komprimiert',
  'composer.scheduleStartError': 'Diese geplante Ausführung wurde nicht gestartet: {error}',
  'composer.sendError': 'pi hat die letzte Nachricht nicht angenommen: {error}',
  'composer.jobLeft':
    'pi wurde nach 2 Stunden ohne Arbeit geschlossen, während noch ein Hintergrundjob lief. Der Job läuft möglicherweise weiter, kann pi aber nicht mehr aufwecken. Senden Sie eine Nachricht, um pi wieder zu starten.',
  'composer.compactStarted': 'Kontext wird komprimiert…',
  'composer.compactDone': 'Kontext komprimiert',
  'composer.compactDoneWithSizes': 'Kontext komprimiert: {before} → ~{after} Tokens',
  'composer.compactNothing': 'Noch nichts zu komprimieren: Diese Sitzung ist zu klein',
  'composer.compactAlready':
    'Bereits komprimiert: Seit der letzten Komprimierung gibt es nichts Neues',
  'composer.compactTimedOut': 'Die Komprimierung hat zu lange gedauert und wurde gestoppt',
  'composer.compactCancelled': 'Komprimierung abgebrochen',
  'composer.compactFailed': 'Komprimierung fehlgeschlagen: {error}',
  'composer.compactNoDetail': 'keine Details',
  'composer.compactBlockedRunning':
    'Warten Sie, bis die aktuelle Antwort fertig ist, und komprimieren Sie dann.',
  'composer.compactBlockedExternal':
    'Diese Sitzung läuft in einem Terminal. Komprimieren Sie sie dort oder warten Sie, bis der Lauf endet.',
  'composer.autoCompactDone': 'pi hat den Kontext automatisch komprimiert',
  'composer.autoCompactDoneWithSizes':
    'pi hat den Kontext automatisch komprimiert: {before} → ~{after} Tokens',
  'composer.autoCompactFailed': 'Automatische Komprimierung fehlgeschlagen: {error}',
  'composer.compactCommandDescription':
    'Kontext komprimieren. Fügen Sie Anweisungen hinzu, was die Zusammenfassung beibehalten soll.',
  'composer.compactNoImages':
    '/compact kann keine Bilder übertragen. Entfernen Sie sie oder senden Sie sie zuerst.',
  'composer.compactNoAttachments':
    '/compact kann keinen ausgewählten Text enthalten. Entfernen Sie den Anhang oder senden Sie ihn zuerst.',
  'composer.compactAlreadyRunning':
    'Eine Komprimierung läuft bereits. Versuchen Sie es erneut, wenn sie abgeschlossen ist.',
  'composer.compactShortcutUnavailable':
    'Noch keine Kontextnutzung anzuzeigen. Geben Sie /compact ein, um trotzdem zu komprimieren.',
  'composer.cancelCompaction': 'Komprimierung abbrechen',
  'composer.reloadCommandDescription':
    'pi für diese Sitzung neu starten, mit den aktuellen MCP-Servern, Erweiterungen und Skills.',
  'composer.reloadNoAttachments':
    '/reload kann keine Anhänge übertragen. Entfernen Sie sie oder senden Sie sie zuerst.',
  'composer.reloaded':
    'Neu geladen: Diese Sitzung verwendet jetzt die aktuellen Einstellungen von pi.',
  'composer.reloadBlocked':
    'Warten Sie, bis die aktuelle Antwort abgeschlossen ist, und laden Sie dann neu.',
  'command.mode': 'Wird als Befehl ausgeführt.',
  'command.modeShared': 'pi sieht die Ausgabe mit deiner nächsten Nachricht.',
  'command.modeNotShared': 'pi sieht sie nicht.',
  'command.sendAsMessage': 'Als Nachricht senden',
  'command.messageMode': 'Wird als Nachricht gesendet. Wird nicht ausgeführt.',
  'command.changeToCommand': 'In Befehl umwandeln',
  'command.mayHaveRun':
    'Es kam keine Antwort zurück. Möglicherweise wurde dies bereits ausgeführt: Prüfe das zuerst.',
  'command.run': 'Befehl ausführen',
  'command.status': 'Befehl läuft',
  'command.running': 'Läuft…',
  'command.stop': 'Befehl stoppen',
  'command.stopShort': 'Stoppen',
  'command.stopping': 'Wird gestoppt…',
  'command.stopped': 'Gestoppt',
  'command.stoppedBeforeStart': 'Vor dem Start gestoppt',
  'command.stopFailed': 'Befehl konnte nicht gestoppt werden: {error}',
  'command.exitCode': 'Exit-Code {code}',
  'command.failed': 'Befehl konnte nicht ausgeführt werden: {error}',
  'command.noOutput': 'Keine Ausgabe',
  'command.notShared': 'pi sieht das nicht',
  'command.showEarlier': 'Frühere Zeilen anzeigen ({count})',
  'command.showAll': 'Gesamte Ausgabe anzeigen',
  'command.showLess': 'Weniger anzeigen',
  'command.truncated': 'Nur das Ende der Ausgabe wurde behalten.',
  'command.truncatedWithPath':
    'Nur das Ende der Ausgabe wurde behalten. Vollständige Ausgabe: {path}',
  'command.truncatedWithError':
    'Nur das Ende der Ausgabe wurde behalten. Der Rest konnte nicht gespeichert werden: {error}',
  'command.noAttachments':
    'Ein Befehl kann keine Anhänge enthalten. Entferne sie oder sende ihn als Nachricht.',
  'command.alreadyRunning': 'Es läuft bereits ein Befehl. Stoppe ihn zuerst.',
  'command.blockedCompacting': 'Der Kontext wird gerade komprimiert. Führe den Befehl danach aus.',
  'command.blockedExternal':
    'Diese Sitzung läuft in einem Terminal. Führe den Befehl dort aus oder warte, bis dieser Lauf beendet ist.',
  'command.needsUpdate':
    'Dieser Rechner benötigt eine neuere Version von pi-web, um Befehle auszuführen. Aktualisiere pi-web zuerst.',
  'command.blocksThis': 'Ein Befehl läuft. Stoppe ihn oder warte, bis er fertig ist.',
  'composer.compactCannotCancel':
    'Diese pi-Version kann eine Komprimierung nicht abbrechen (erforderlich ist pi 0.85.0 oder neuer). Sie wird von selbst abgeschlossen.',
  'composer.queuedBehindCompaction':
    'Eingereiht: Ihre Nachricht wird gesendet, sobald die Komprimierung abgeschlossen ist.',
  'composer.pathCopied': 'Pfad kopiert',
  'composer.stopNoAnswer':
    'Noch keine Antwort auf „Stopp“. Sie kann noch eintreffen. Das Schließen anderer pi-web-Tabs kann helfen.',
  'composer.machineOffline': 'Nicht gesendet: {name} ist offline. Ihr Text ist noch hier.',
  'composer.draftWasBeingSent':
    'Die Verbindung wurde beim Senden dieser Nachricht unterbrochen. Prüfen Sie, dass sie nicht angekommen ist, bevor Sie sie erneut senden.',
  'composer.draftImagesLost':
    'Bilder, die nicht behalten werden konnten: {count}. Hängen Sie sie erneut an.',

  // ── Settings ──
  'settings.notSaved': 'Dies wurde nicht gespeichert. Vorerst verwendet es nur dieser Browser.',
  'settings.tooManyChanges':
    'Dies wurde nicht gespeichert: zu viele Änderungen heute. Vorerst verwendet es nur dieser Browser. Versuche es morgen erneut.',
  'settings.title': 'Einstellungen',
  'settings.appearance': 'Erscheinungsbild',
  'settings.theme': 'Design',
  'settings.themeHint': 'Gilt für jeden Browser, der auf diese Instanz zeigt.',
  'settings.greetings': 'Saisonale Grüße',
  'settings.greetingsHint':
    'Ein kurzer Gruß an besonderen Tagen wie Neujahr. Er wird einmal angezeigt und macht dann den Weg frei.',
  'settings.themeDark': 'Dunkel',
  'settings.themeLight': 'Hell',
  'settings.themeCustom': 'Benutzerdefiniert',
  'settings.userThemes': 'Deine Designs',
  'settings.userThemesHint':
    'Füge eigene Farbdesigns hinzu. Jedes ist eine CSS-Datei im unten angegebenen Ordner; eine Datei, die du selbst dort ablegst, erscheint beim nächsten Laden einer Seite.',
  'settings.userThemesEmpty': 'Noch keine eigenen Designs.',
  'settings.userThemeAdd': 'Design hinzufügen',
  'settings.userThemeEditTitle': '„{name}“ bearbeiten',
  'settings.userThemeEdit': 'Bearbeiten',
  'settings.userThemeEditNamed': '{name} bearbeiten',
  'settings.userThemeRemove': 'Entfernen',
  'settings.userThemeRemoveNamed': '{name} entfernen',
  'settings.userThemeUse': 'Verwenden',
  'settings.userThemeUseNamed': '{name} verwenden',
  'settings.userThemeActive': 'Aktiv',
  'settings.userThemeName': 'Name',
  'settings.userThemeNameHint': 'Kleinbuchstaben, Ziffern und Bindestriche, bis zu 32 Zeichen.',
  'settings.userThemeCss': 'CSS',
  'settings.userThemeCssHint':
    'Gestalte den Selektor [data-theme="{name}"]. Jede Einstellung, die du weglässt, behält einen dunklen Standardwert.',
  'settings.userThemeConfirmRemove': 'Design „{name}“ entfernen?',
  'settings.userThemeConfirmRemoveMessage':
    'Die zugehörige CSS-Datei wird gelöscht. Dies kann nicht rückgängig gemacht werden.',
  'settings.interfaceFont': 'Oberflächenschrift',
  'settings.interfaceFontHint': 'Schrift für die App-Oberfläche — Menüs, Listen, Überschriften.',
  'settings.contentFont': 'Inhaltsschrift',
  'settings.contentFontHint': 'Schrift für den Nachrichtentext. Code verwendet die Code-Schrift.',
  'settings.codeFont': 'Code-Schrift',
  'settings.codeFontHint': 'Schriftart für Code, Befehle und Werkzeugausgaben.',
  'settings.interfaceFontSize': 'Schriftgröße der Oberfläche',
  'settings.interfaceFontSizeHint': 'Größe des Oberflächentexts (px).',
  'settings.contentFontSize': 'Schriftgröße des Inhalts',
  'settings.contentFontSizeHint': 'Größe des gerenderten Nachrichtentexts (px).',
  'settings.fontBuiltIn': 'Integriert',
  'settings.fontInstalled': 'Installiert',
  'settings.fontDetectUnsupported':
    'Dieser Browser kann installierte Schriften nicht auflisten. Verwende Benutzerdefiniert…',
  'settings.fontDetectDenied':
    'Installierte Schriften konnten nicht gelesen werden (Berechtigung verweigert).',
  'settings.fontActions': 'Aktionen',
  'settings.fontTheme': 'Aus dem Design',
  'settings.fontMono': 'Dicktengleich',
  'settings.fontSystem': 'System',
  'settings.fontSans': 'Serifenlos',
  'settings.fontSerif': 'Serif',
  'settings.fontDetect': 'Installierte Schriften erkennen…',
  'settings.fontCustomOption': 'Benutzerdefiniert…',
  'settings.fontFamilyPlaceholder': 'Name der Schriftfamilie',

  'settings.language': 'Sprache',
  'settings.languageHint': 'Sprache der App-Oberfläche. Eine Änderung lädt die Seite neu.',
  'settings.customLanguages': 'Benutzerdefinierte Sprachen',
  'settings.customLanguagesHint':
    'Sprachen als JSON hinzufügen oder überschreiben — ein Array aus { "code", "label", "strings": { … } }. Fehlende Schlüssel greifen auf Englisch zurück. Nutze „Englische Schlüssel kopieren“ für eine Startvorlage, dann „Speichern & anwenden“.',
  'settings.copyEnglishKeys': 'Englische Schlüssel kopieren',
  'settings.saveApply': 'Speichern & anwenden',

  'settings.sessionsList': 'Sitzungsliste',
  'settings.spinnerStyle': 'Spinner-Stil',
  'settings.spinnerStyleHint': 'Animation neben laufenden Sitzungen.',
  'settings.showBtw': 'btw-Chats in der Liste anzeigen',
  'settings.showBtwHint':
    'Die kurzlebigen btw-Notiz-Chats in der Sitzungsliste einschließen. Standardmäßig ausgeblendet.',

  'settings.diffReview': 'Diff-Review',
  'settings.explanationModel': 'Erklärungsmodell',
  'settings.explanationModelHint':
    '„Erklären“ sendet nur die angezeigten Änderungen oder markierten Zeilen, und nur, wenn du es anforderst. Dein Chat wird nie gesendet.',
  'settings.explanationChatModel': 'Chat-Modell',
  'settings.sessionTitles': 'Sitzungstitel',
  'settings.autoTitle': 'Titel automatisch erzeugen',
  'settings.autoTitleHint': 'Lass pi-web Sitzungen automatisch aus der ersten Nachricht benennen.',
  'settings.whenToTitle': 'Wann betiteln',
  'settings.whenToTitleHint': 'Eine Sitzung einmal betiteln oder bei Themenwechsel aktualisieren.',
  'settings.titleOnce': 'Einmal pro Sitzung',
  'settings.titleEachTurn': 'Bei jeder neuen Nachricht',
  'settings.titleModel': 'Titelmodell',
  'settings.titleModelHint':
    'Integriert ist eine kostenlose, sofortige Wort-Heuristik (keine KI). Wähle ein Modell für bessere Titel — ein kleines, schnelles ist ideal.',
  'settings.titleBuiltin': 'Integrierte Heuristik (keine KI)',

  'settings.sessionDisplay': 'Sitzungsanzeige',
  'settings.activityView': 'Aktivitätsansicht',
  'settings.activityViewHint':
    'Zeigt jede Folge von Gedanken und Tool-Aufrufen als eine Zeile im Chat an. Klicke auf die Zeile, um die Schritte zu sehen.',
  'settings.activityViewNote':
    'Solange dies aktiviert ist, haben die nächsten drei Einstellungen keine Wirkung.',
  'settings.thinkingExpanded': 'Denken standardmäßig anzeigen',
  'settings.thinkingExpandedHint':
    'Wenn aktiv, ist das Modell-Denken beim Laden ausgeklappt. Du kannst es weiterhin pro Sitzung in der Kopfzeile umschalten.',
  'settings.toolsVisible': 'Tool-Aufrufe standardmäßig zeigen',
  'settings.toolsVisibleHint':
    'Wenn aus, werden Tool-Aufrufe und Komprimierungen beim Laden ausgeblendet — praktisch auf kleinen Bildschirmen.',
  'settings.toolOutputsExpanded': 'Tool-Ausgaben standardmäßig ausklappen',
  'settings.toolOutputsExpandedHint':
    'Wenn aktiv, werden Tool-Ausgabeblöcke ausgeklappt statt eingeklappt geladen.',
  'settings.terminalLive': 'pi-web-Läufe live im Terminal anzeigen',
  'settings.terminalLiveHint':
    'Wenn eine Sitzung auf diesem Rechner auch in einem Terminal-pi geöffnet ist, zeige die Antwort von pi-web als Stream über dessen Eingabefeld an. Wird wirksam, wenn das Terminal die Sitzung das nächste Mal öffnet.',

  'settings.filesEdit': 'Bearbeiten unter „Dateien“ erlauben',
  'settings.filesEditHint':
    'Erlaubt dem Tab „Dateien“, Textdateien in Sitzungsordnern auf diesem Rechner zu speichern.',
  'settings.groupShared': 'Alle Rechner',
  'settings.groupPerMachine': 'Pro Rechner',
  'settings.machineOptions': 'Weitere Rechneroptionen',
  'settings.machineUnavailable':
    'Diese Einstellungen können gerade nicht geändert werden: {status}.',
  'settings.machineLoadFailed': 'Einstellungen von {name} konnten nicht geladen werden: {error}',
  'settings.machineSaveFailed': 'Speichern auf {name} fehlgeschlagen: {error}',
  'settings.defaultModel': 'Standardmodell',
  'settings.defaultModelHint': 'Neue Sitzungen auf diesem Rechner starten damit.',
  'settings.defaultThinking': 'Standard-Denkstufe',
  'settings.defaultThinkingHint': 'Wird verwendet, wenn das Modell sie unterstützt.',
  'settings.piDefault': 'Eigener Standard von pi',
  'settings.systemUsage': 'CPU- und Speicherauslastung anzeigen',
  'settings.systemUsageHint':
    'Unter dem Nachrichtenfeld für den Rechner, auf dem die Sitzung läuft, sowie in der Suchpalette und im Rechnermenü für jeden Rechner. Wird alle 2 Sekunden aktualisiert.',
  'settings.systemUsageWebsiteHint':
    'In der Suchpalette und im Rechnermenü, für jeden Rechner, solange eines davon geöffnet ist.',
  'settings.touchFocus': 'Nachrichtenfeld auf Smartphones und Tablets fokussieren',
  'settings.touchFocusHint':
    'Setzt den Cursor dorthin, wenn du eine Sitzung öffnest. Die Tastatur kann dann den Chat verdecken.',

  'usage.cpu': 'CPU',
  'usage.memory': 'RAM',
  'usage.title': 'CPU- und Speicherauslastung auf {name}',

  'settings.artifacts': 'Artefakte',
  'settings.showArtifacts': 'Artefakte-Panel anzeigen',
  'settings.showArtifactsHint':
    'Zeigt vom Agenten geschriebene Dateien und größere Codeblöcke in einem Tab der rechten Seitenleiste. Wenn aus, ist der Tab ausgeblendet.',
  'settings.includeFilter': 'Einschlussfilter',
  'settings.includeFilterHint':
    'Kommagetrennte Globs (z. B. *.md, *.html, artifacts/**). Nur passende Dateien werden angezeigt. Leer lassen, um alles zu zeigen; jeder Filter blendet auch lose Chat-Codeschnipsel aus.',

  'settings.terminal': 'Terminal im Browser',
  'settings.terminalHint':
    'Eine echte Shell im Ordner einer Sitzung, auf dem Computer, auf dem dieses pi-web läuft. Sie startet erst, wenn du sie öffnest. Wenn du dies ausschaltest, werden alle offenen Terminals beendet.',
  'settings.terminalAccessHint':
    'Jeder, der dieses pi-web verwenden kann, kann es verwenden. Beschränkungen, die du in pi eingerichtet hast, gelten dafür nicht.',

  'settings.notifications': 'Benachrichtigungen',
  'settings.notifyReady': 'Benachrichtigen, wenn eine Antwort bereit ist',
  'settings.notifyReadyHint':
    'Spielt einen Ton ab und zeigt eine Benachrichtigung, wenn der Chat fertig ist.',
  'settings.notifyUnsupported': 'Dieser Browser kann keine Benachrichtigungen anzeigen.',
  'settings.notifyBlocked': 'Dieser Browser blockiert Benachrichtigungen von dieser Adresse.',
  'settings.notifyOffTitle': 'Benachrichtigungen auf allen Geräten ausschalten?',
  'settings.notifyOffMessage':
    'Alle deine Geräte teilen sich diese Einstellung. Um sie wieder einzuschalten, verwende einen Browser, der Benachrichtigungen zulässt.',
  'settings.notifyOffConfirm': 'Ausschalten',
  'settings.notifyAllMachines':
    'Gilt für alle deine Maschinen. Benachrichtigungen von den anderen nennen die jeweilige Maschine.',
  // Adding pi-web to the home screen or dock of the device. In quotes: names of menu
  // entries of iOS and of Safari on a Mac; use the ones Apple uses in the language.
  'settings.installApp': 'Als App installieren',
  'settings.installAppHint': 'Eigenes Symbol und eigenes Fenster, ohne die Leisten des Browsers.',
  'settings.installAppButton': 'Installieren',
  'settings.installAppShareMenu':
    'Tippe auf „Teilen“ und dann auf „Zum Home-Bildschirm“. Auf einem iPhone oder iPad funktionieren Benachrichtigungen nur in der App: Aktiviere sie dort.',
  'settings.installAppFileMenu':
    'Öffne in Safari das Menü „Ablage“ und wähle „Zum Dock hinzufügen“ (macOS 14 oder neuer).',
  'settings.doneSound': 'Fertig-Ton',
  'settings.doneSoundHint': 'Ton, der abgespielt wird, wenn eine Antwort bereit ist.',

  'settings.catGatekeeper': 'Katzen-Wächter',
  'settings.catEnable': 'Katzen-Wächter aktivieren',
  'settings.catEnableHint': 'Eine Katze erscheint, wenn es Zeit zum Ausruhen ist.',
  'settings.catFocus': 'Fokuszeit (Minuten)',
  'settings.catFocusHint': 'Ununterbrochene Arbeit, bevor die Katze erscheint.',
  'settings.catBreak': 'Pausenzeit (Minuten)',
  'settings.catBreakHint': 'Wie lange die Katze dich fernhält.',
  'settings.catBedtime': 'Schlafenszeit',
  'settings.catBedtimeHint': 'Wann die Katze gute Nacht sagt.',
  'settings.catWakeup': 'Aufwachzeit',
  'settings.catWakeupHint': 'Wann die Katze dich wieder hereinlässt.',
  'settings.catSleep': 'Schlaferinnerung (Minuten)',
  'settings.catSleepHint': 'Wie lange die schläfrige Katze bleibt, bevor sie sperrt.',

  'telegram.title': 'Telegram',
  'telegram.intro':
    'Schreibe pi aus der Telegram-App. Deine Nachrichten landen hier in einer eigenen Sitzung, und die Antworten kommen in den Chat zurück.',
  'telegram.warning':
    'Wer dein Telegram-Konto benutzen kann, kann dann Befehle auf diesem Computer ausführen. Aktiviere zuerst die zweistufige Bestätigung in Telegram. Telegram speichert die Nachrichten und kann sie lesen.',
  'telegram.stepBot':
    'Öffne in Telegram @BotFather und sende /newbot. Verwende diesen Bot für nichts anderes.',
  'telegram.stepToken': 'Kopiere das Token, das BotFather dir gibt, hierher.',
  'telegram.stepPair': 'Verbinde dann dein eigenes Konto. Der Bot antwortet niemandem sonst.',
  'telegram.token': 'Token des Bots',
  'telegram.tokenHint':
    'Es bleibt in einer Datei, die nur dein Benutzer auf diesem Computer lesen kann, und wird nie wieder angezeigt.',
  'telegram.folder': 'Ordner',
  'telegram.folderHint':
    'Hier beginnt pi zu arbeiten. Der Ordner wird angelegt, falls er nicht existiert. Er hält pi nicht von anderen Ordnern fern.',
  'telegram.connect': 'Bot verbinden',
  'telegram.connecting': 'Verbinden…',
  'telegram.stateOff': 'Aus',
  'telegram.stateOnline': 'Verbunden',
  'telegram.stateOffline': 'Telegram ist nicht erreichbar. Neuer Versuch…',
  'telegram.stateConflict':
    'Ein anderes Programm verwendet diesen Bot, etwa die Telegram-Erweiterung von pi. Verwende hier einen anderen Bot oder beende ihn dort.',
  'telegram.stateToken':
    'Telegram akzeptiert das Token nicht mehr. Gib das neue von @BotFather ein.',
  'telegram.stateFile':
    'Die Datei telegram.json kann nicht verwendet werden. Sie ist beschädigt, oder andere Benutzer dieses Computers können sie lesen. Richte den Bot neu ein.',
  'telegram.stateNotHere':
    'Der Bot kann in diesem pi-web gerade nicht laufen. Starte pi-web neu. Im Entwicklungsserver läuft er nie.',
  'telegram.switch': 'Den Telegram-Bot {name} verwenden',
  'telegram.pairName': 'Dein Telegram-Konto verbinden',
  'telegram.pairHint': 'Der Bot antwortet niemandem, bis du das getan hast.',
  'telegram.pairStart': 'Link anzeigen',
  'telegram.pairOpen': 'Telegram öffnen',
  'telegram.pairSteps':
    'Öffne diesen Link und tippe in Telegram auf „Starten“, oder sende diesen Code an den Bot. Er funktioniert einmal und gilt 10 Minuten. Gib ihn nicht weiter.',
  'telegram.pairWaiting': 'Warten auf deine Nachricht…',
  'telegram.pairExpired': 'Der Code ist abgelaufen.',
  'telegram.owner': 'Nur {name} kann den Bot verwenden',
  'telegram.ownerHint': 'Alle anderen bekommen keine Antwort.',
  'telegram.unpair': 'Konto trennen',
  'telegram.unpairTitle': '{name} trennen?',
  'telegram.unpairMessage':
    'Der Bot antwortet diesem Konto nicht mehr, und noch wartende Nachrichten werden verworfen. Was pi gerade tut, läuft weiter.',
  'telegram.openSession': 'Sitzung öffnen',
  'telegram.change': 'Ändern',
  'telegram.newToken': 'Neues Token eingeben',
  'telegram.remove': 'Bot entfernen',
  'telegram.removeTitle': 'Den Telegram-Bot entfernen?',
  'telegram.removeMessage':
    'Dadurch wird das Token von diesem Computer gelöscht. Die Sitzungen bleiben erhalten. Um den Bot selbst zu löschen, verwende @BotFather in Telegram.',
  'telegram.errorFolder': 'Gib einen vollständigen Pfad ein, etwa ~/pi-telegram.',
  'telegram.errorTokenForm': 'Das ist kein Token. Ein Token sieht so aus: 123456789:AbC…',
  'telegram.errorToken': 'Telegram akzeptiert dieses Token nicht.',
  'telegram.errorWebhook':
    'Ein anderes Programm empfängt die Nachrichten dieses Bots. Erstelle einen neuen Bot für pi-web.',
  'telegram.errorUnreachable': 'Telegram war nicht erreichbar. Versuche es erneut.',
  'telegram.errorNotSaved': 'Das konnte auf dem Computer nicht gespeichert werden.',
  'telegram.errorGone': 'Das wurde in einem anderen Fenster geändert.',

  'previews.title': 'Vorschau',
  'previews.name': 'Vorschau laufender Apps',
  'previews.hint':
    'Öffne eine App, die auf demselben Computer wie pi-web läuft, z. B. einen Dev-Server, in deinem Browser.',
  'previews.access':
    'Sie lässt sich auf all deinen Geräten öffnen, aber nur innerhalb deines Tailscale-Netzwerks und nur, wenn du bei pi-web angemeldet bist.',
  'previews.localOnly':
    'Sie lässt sich nur auf diesem Computer öffnen. Deine anderen Geräte benötigen Tailscale und ein Zugriffstoken.',
  'previews.openNow': 'Jetzt geöffnet',
  'previews.empty': 'Noch keine Vorschau. Gib den Port ein, auf dem deine App läuft.',
  'previews.port': 'Port',
  'previews.add': 'Hinzufügen',
  'previews.untitled': 'App auf Port {port}',
  'previews.running': 'Läuft auf Port {port}',
  'previews.stopped': 'Läuft nicht, Port {port}',
  'previews.open': 'Öffnen',
  'previews.openNamed': '{name} öffnen',
  'previews.close': 'Schließen',
  'previews.closeNamed': '{name} schließen',
  'previews.closeAll': 'Alle schließen',
  'previews.choose': 'App',
  'previews.another': 'Andere App…',
  'previews.reload': 'Neu laden',
  'previews.newTab': 'In neuem Tab öffnen',
  'previews.loading': '{name} wird geöffnet…',
  'previews.emptyTitle': 'Sieh dir deine laufende App hier an',
  'previews.stoppedTitle': '{name} läuft nicht',
  'previews.stoppedText':
    'Auf Port {port} antwortet nichts. Die App wird hier wieder angezeigt, sobald sie läuft.',
  'previews.ask': 'pi bitten, sie zu starten',
  'previews.askText': 'Bitte starte die App auf Port {port}.',
  'previews.end': 'Vorschau schließen',
  'previews.openPreview': 'Vorschau öffnen',
  'previews.grabbing':
    '{name} hat immer wieder die Tastatureingabe an sich gezogen und wird deshalb nicht mehr angezeigt.',
  'previews.showAgain': 'Wieder anzeigen',
  'previews.errorOff': 'Die Vorschau ist deaktiviert.',
  'previews.errorBadPort': 'Gib einen Port zwischen 1 und 65535 ein.',
  'previews.errorOwnPort': 'Dieser Port gehört zu pi-web. Gib den Port deiner App ein.',
  'previews.errorNoPort': 'Es sind zu viele Vorschauen geöffnet. Schließe zuerst eine.',
  'previews.errorAddress': 'Tailscale konnte dieser App keine Adresse zuweisen: {error}',

  'settings.mcpServers': 'MCP-Server',
  'settings.mcpIntro':
    'Model Context Protocol-Server geben pi zusätzliche Tools. Dies sind deine Server auf Benutzerebene, verfügbar in jedem Projekt.',
  'settings.mcpApplyHint':
    'Änderungen gelten für neue Sitzungen. Sende in einer bereits laufenden Sitzung /reload.',
  'settings.mcpConfigError':
    'Diese Datei kann hier erst bearbeitet werden, wenn sie von Hand korrigiert wurde: {error}',
  'settings.mcpEmpty': 'Noch keine MCP-Server.',
  'settings.mcpIncomplete': 'Kein Befehl oder keine URL',
  'settings.mcpAdd': 'Server hinzufügen',
  'settings.mcpAddTitle': 'MCP-Server hinzufügen',
  'settings.mcpEditTitle': '„{name}“ bearbeiten',
  'settings.mcpEdit': 'Bearbeiten',
  'settings.mcpEditNamed': '{name} bearbeiten',
  'settings.mcpRemove': 'Entfernen',
  'settings.mcpRemoveNamed': '{name} entfernen',
  'settings.mcpEnabled': 'Aktiviert',
  'settings.mcpEnabledNamed': '{name} aktivieren',
  'settings.mcpConfirmRemove': 'MCP-Server „{name}“ entfernen?',
  'settings.mcpConfirmRemoveMessage':
    'Sein Eintrag wird aus mcp.json gelöscht. Eine gespeicherte OAuth-Anmeldung dafür bleibt erhalten.',
  'settings.mcpName': 'Name',
  'settings.mcpNameHint': 'Nur Buchstaben, Ziffern, _ und -.',
  'settings.mcpTransport': 'Typ',
  'settings.mcpTransportStdio': 'Lokaler Befehl (stdio)',
  'settings.mcpTransportHttp': 'Entfernte URL (Streamable HTTP)',
  'settings.mcpCommand': 'Befehl',
  'settings.mcpCommandHint':
    'Eine ausführbare Datei, keine Shell-Befehlszeile. Argumente unten angeben.',
  'settings.mcpArgs': 'Argumente',
  'settings.mcpArgsHint': 'Ein Argument pro Zeile.',
  'settings.mcpEnv': 'Umgebungsvariablen',
  'settings.mcpHeaders': 'Header',
  'settings.mcpPairsHint':
    'Ein KEY=VALUE pro Zeile. Verwende ${NAME}, um eine Umgebungsvariable zu lesen. Gespeicherte Werte werden als ******** angezeigt; lasse dies unverändert, um den Wert zu behalten.',
  'settings.mcpBadPair': 'KEY=VALUE erwartet, „{line}“ erhalten',
  'settings.mcpCwd': 'Arbeitsverzeichnis',
  'settings.mcpUrl': 'URL',
  'settings.mcpUrlHint':
    'Der Streamable-HTTP-Endpunkt, oft mit der Endung /mcp. Legacy-SSE-Endpunkte werden nicht unterstützt.',
  'settings.mcpDescription': 'Beschreibung',
  'settings.mcpDescriptionHint':
    'Ein Satz darüber, was der Server bietet. Hilft pi, seine Tools zu finden.',
  'settings.mcpExposure': 'Tool-Sichtbarkeit',
  'settings.mcpExposureDefault': 'Standard (codemode)',
  'settings.mcpExposureHint':
    'codemode: aus Skripten aufgerufen. deferred: durch die Tool-Suche geladen. direct: dem Modell immer deklariert. hidden: nicht erreichbar.',
  'settings.mcpKeptFields': 'Andere Einstellungen in diesem Eintrag bleiben unverändert: {fields}',

  'settings.about': 'Über',
  'settings.docs': 'Dokumentation',
  'settings.docsHint': 'Anleitungen und Architekturdokumentation für pi-web.',
  'settings.openDocs': 'Dokumentation öffnen',
  'settings.github': 'GitHub',
  'settings.githubHint': 'Wenn pi-web dir nützlich ist, gib dem Repo bitte einen ⭐.',
  'settings.starGithub': 'Auf GitHub mit Stern markieren',
  'settings.sponsor': 'Sponsern',
  'settings.sponsorHint':
    'Unterstütze die Weiterentwicklung von pi-web, indem du den Ersteller sponserst.',
  'settings.becomeSponsor': 'Sponsor werden',

  // ── Keyboard shortcuts modal ──
  'shortcuts.title': 'Tastenkürzel',
  'shortcuts.searchPlaceholder': 'Kürzel suchen...',
  'shortcuts.searchAria': 'Tastenkürzel suchen',
  'shortcuts.empty': 'Keine passenden Kürzel gefunden',
  'shortcuts.catGeneral': 'Allgemein',
  'shortcuts.catComposer': 'Chat-Editor',
  'shortcuts.catVim': 'Vim-Navigation',
  'shortcuts.diffNote': 'Im Diff-Fenster',
  'shortcuts.scratchpadNote': 'Wenn der Notizblock aktiv ist',
  'shortcuts.editNotes': 'Notizblock bearbeiten',
  'shortcuts.previewNotes': 'Vorschau des Notizblocks anzeigen',
  'shortcuts.vimNote': 'Wenn das Chat-Eingabefeld nicht aktiv ist',
  'shortcuts.searchSessions': 'Sitzungen suchen',
  'shortcuts.toggleSidebar': 'Seitenleiste umschalten (Baum)',
  'shortcuts.newSession': 'Neue Sitzung',
  'shortcuts.toggleTheme': 'Design umschalten (dunkel/hell)',
  'shortcuts.toggleTerminal': 'Terminal ein-/ausblenden',
  'shortcuts.toggleHelp': 'Kürzel-Hilfe umschalten',
  'shortcuts.focusInput': 'Chat-Eingabe fokussieren',
  'shortcuts.cycleThinking': 'Denkmodus wechseln',
  'shortcuts.switchModel': 'Modell wählen/wechseln',
  'shortcuts.compact': 'Kontext komprimieren (Enter bestätigt)',
  'shortcuts.submit': 'Nachricht senden (wird eingereiht, während pi arbeitet)',
  'shortcuts.steer': 'Die aktuelle Antwort lenken',
  'shortcuts.scrollDown': 'Nach unten scrollen',
  'shortcuts.scrollUp': 'Nach oben scrollen',
  'shortcuts.scrollTop': 'Nach ganz oben scrollen',
  'shortcuts.scrollBottom': 'Nach ganz unten scrollen',
  'shortcuts.noteOutsideInput': 'Außerhalb der Eingabe',
  'shortcuts.noteInsideInput': 'Innerhalb der Eingabe',
  'shortcuts.noteInSearch': 'In der Sitzungssuche',
  'shortcuts.openSettings': 'Einstellungen öffnen',
  'shortcuts.catToggles': 'Ein- und ausblenden',
  'shortcuts.toggleActivity': 'Aktivitätsansicht ein- oder ausschalten',
  'shortcuts.toggleThinking': 'Denkprozess ein- oder ausblenden',
  'shortcuts.toggleTools': 'Tool-Aufrufe ein- oder ausblenden',
  'shortcuts.toggleToolOutputs': 'Tool-Ausgabe aus- oder einklappen',
  'shortcuts.settingsHint':
    'Wählen Sie ein Tastenkürzel und drücken Sie dann die neuen Tasten auf einer Tastatur. Esc bricht ab.',
  'shortcuts.loadFailed':
    'Deine Kürzel konnten nicht geladen werden und lassen sich daher momentan nicht ändern.',
  'shortcuts.pressKeys': 'Tasten drücken…',
  'shortcuts.change': '{action}: {keys}. Tastenkürzel ändern',
  'shortcuts.reset': '{action}: auf {keys} zurücksetzen',
  'shortcuts.resetTo': 'Auf {keys} zurücksetzen',
  'shortcuts.resetAll': 'Alle Tastenkürzel zurücksetzen',
  'shortcuts.resetAllTitle': 'Alle Tastenkürzel zurücksetzen?',
  'shortcuts.resetAllMessage':
    'Jedes geänderte Tastenkürzel wird auf seinen Standard zurückgesetzt.',
  'shortcuts.taken': '{keys} wird bereits für „{action}“ verwendet.',
  'shortcuts.reserved': '{keys} wird für etwas anderes benötigt. Wähle andere Tasten.',
  'shortcuts.needsCommand':
    'Halte {key} gedrückt und drücke einen Buchstaben, eine Zahl oder ein Zeichen.',
  'shortcuts.needsSingleKey':
    'Drücke einen Buchstaben, eine Zahl oder ein Zeichen, ohne Ctrl, ⌘ oder Alt.',
  'shortcuts.browserKeys':
    'Manche Browser behalten Tasten wie {example} für sich. Wenn ein Tastenkürzel nichts bewirkt, wähle andere Tasten.',

  // ── Git footer (branch + PR actions) ──
  'git.createPr': 'PR erstellen',
  'git.createDraftPr': 'Entwurfs-PR erstellen',
  'git.createPrManually': 'PR manuell erstellen',
  'git.viewPr': 'PR ansehen',
  'git.mergePr': 'PR zusammenführen',
  'git.commitPush': 'Commit & Push',
  'git.noRemote': 'Kein GitHub-Remote konfiguriert',
  'git.renameFailed': 'Umbenennen fehlgeschlagen',
  'git.currentBranch': 'Aktueller Branch',
  'git.renameBranch': 'Branch umbenennen',
  'git.newBranchName': 'Neuer Branch-Name',
  'git.moreActions': 'Weitere Git-Aktionen',

  // ── btw floating chat window ──
  'btw.newChat': 'Neuer btw-Chat',
  'btw.new': 'neu',
  'btw.inputPlaceholder': 'Schreib etwas...',
  'btw.working': 'Arbeitet…',
  'btw.stop': 'Stopp',
  'btw.emptyHasSession': 'Noch keine Nachrichten — sag Hallo.',
  'btw.emptyNoSession':
    'Schreibe eine Nachricht, um einen btw-Chat zu starten, oder tippe auf „neu“.',

  // ── Files in the chat ──
  'files.enlarge': '{name} vergrößern',
  'files.picture': 'Bild {number}',
  'files.viewer': 'Vergrößertes Bild',
  'files.position': '{number} von {count}',
  'files.previous': 'Vorheriges Bild',
  'files.next': 'Nächstes Bild',
  'files.webPage': 'Webseite',
  'files.document': 'Dokument',
  'files.showMore': '{count} weitere anzeigen',
  'files.loading': 'Wird geladen…',
  'files.missing': '{name} ist nicht mehr vorhanden',
  'files.large': '{name} ist zu groß, um hier angezeigt zu werden',
  'files.sensitive': '{name} wird nicht angezeigt, da möglicherweise Anmeldedaten enthalten sind',
  'files.failed': '{name} kann in diesem Browser nicht angezeigt werden',
  'files.unavailable': '{name} kann gerade nicht angezeigt werden',

  // ── Artifacts panel actions ──
  'artifact.copy': 'Kopieren',
  'artifact.copySource': 'Quelltext kopieren',
  'artifact.download': 'Herunterladen',
  'artifact.preview': 'Vorschau',
  'artifact.runPreview': 'Vorschau ausführen',
  'artifact.showSource': 'Quelltext anzeigen',
  'artifact.reload': 'Datei erneut laden',
  'artifact.pageEnded':
    'Diese Seite wurde nach einiger Zeit geschlossen und kann ihre Dateien nicht mehr laden.',
  'artifact.openAgain': 'Erneut öffnen',
  'artifact.emptyHidden':
    '{count} {noun} durch deinen Filter ausgeblendet — in <a href="/settings">Einstellungen</a> anpassen.',
  'artifact.emptyNone': 'Noch keine Artefakte in dieser Sitzung.',
  'artifact.nounOne': 'Artefakt',
  'artifact.nounMany': 'Artefakte',
  'annotation.saveFailed': 'Notiz nicht gespeichert: {error}',
  'annotation.notSaved': 'Diese Notiz wurde nicht gespeichert.',
  'annotation.deleteFailed': 'Notiz nicht gelöscht: {error}',
  'annotation.empty':
    'Markiere Text in einer Nachricht oder einem Artefakt, um eine Notiz hinzuzufügen.',
  'annotation.deleteNote': 'Notiz löschen',
  'annotation.sendNotesToPi': '{count} {noun} an pi senden',
  'annotation.noteOne': 'Notiz',
  'annotation.noteMany': 'Notizen',
  'annotation.addNote': 'Notiz hinzufügen',
  'annotation.addNotePlaceholder': 'Notiz hinzufügen…',
  'annotation.cancel': 'Abbrechen',
  'annotation.saveNote': 'Notiz speichern',
  'annotation.addToChat': 'Zum Chat hinzufügen',
  'annotation.comment': 'Annotieren',

  // ── Artifacts help modal (HTML — rendered via {@html}) ──
  'artifactHelp.intro':
    '<strong>Artefakte</strong> sind die Dateien, die der Agent geschrieben oder erwähnt hat, und die größeren Codeblöcke, die er geteilt hat – aus der Unterhaltung herausgezogen, damit du sie an einem Ort finden, lesen, kopieren oder herunterladen kannst.',
  'artifactHelp.viewing':
    '<strong>Ansehen.</strong> Wähle eines aus der Liste oder klicke im Chat auf eine Datei. HTML-, SVG- und Markdown-Dateien werden als Vorschau geöffnet, und du kannst zum Quelltext wechseln. Eine Webseite läuft mit den Dateien, die neben ihr liegen, getrennt von pi-web.',
  'artifactHelp.annotating':
    '<strong>Annotieren.</strong> Markiere Text im Quelltext eines Artefakts, um eine Notiz zu hinterlassen. Deine Notizen sammeln sich im Tab <em>Annotationen</em>, von wo aus du zu ihnen zurückspringen oder sie an den Agenten senden kannst.',
  'artifactHelp.upToDate':
    '<strong>Aktuell bleiben.</strong> Dateien, die der Agent <em>schreibt</em> oder <em>bearbeitet</em>, werden automatisch aktualisiert, und einfache Umbenennungen oder Löschungen (<code>mv</code>, <code>git mv</code>, <code>rm</code>) werden ebenfalls erfasst. HTML-, SVG- und Markdown-Dateien werden von der Festplatte gelesen und zeigen daher den aktuellen Stand. Bei anderen Dateien siehst du, was aus der Unterhaltung hervorgeht: Änderungen durch andere Shell-Befehle – wie <code>sed</code> oder Ausgabeumleitungen – fehlen dort.',
  'artifactHelp.note':
    'Artefakte sind nur Teil der Live-Ansicht und werden nicht in exportierte Snapshots aufgenommen.',

  // ── Version modal ──
  'version.unavailable': 'Versionsinformationen sind nicht verfügbar.',
  'version.checkForUpdates': 'Nach Updates suchen',
  'version.checking': 'Wird geprüft…',
  'version.couldNotCheck': 'Nach Updates konnte nicht gesucht werden.',
  'version.devBuild': 'Du führst einen lokalen Entwicklungs-Build aus.',
  'version.latestPublished': 'Zuletzt veröffentlicht: {version}',
  'version.devUpdateDisabled':
    'Das In-App-Update ist hier deaktiviert, damit es lokale Änderungen nicht überschreibt.',
  'version.updateAvailable': 'Update verfügbar:',
  'version.releaseNotes': 'Versionshinweise',
  'version.updateRestart': 'Aktualisieren & neu starten',
  'version.restart': 'Neu starten',
  'version.confirmRestart': 'pi-web auf {name} neu starten?',
  'version.installedSessionStarted':
    '{version} ist installiert, aber pi-web wurde nicht neu gestartet: Inzwischen wurde eine Sitzung gestartet. Ein Neustart stoppt sie.',
  'version.sessionsStopped': 'Laufende Sitzungen, die gestoppt werden: {count}.',
  'version.sessionsUnknown':
    'Laufende Sitzungen konnten nicht geprüft werden. Alle noch laufenden werden gestoppt.',
  'version.terminalsEnded': 'Offene Terminals, die beendet werden: {count}.',
  'version.jobsMayEnd': 'Hintergrundjobs, die möglicherweise beendet werden: {count}.',
  'version.terminalsUnknown':
    'Offene Terminals konnten nicht geprüft werden. Alle noch offenen werden beendet.',
  'version.terminalOpened':
    'Nicht aktualisiert: Inzwischen wurde ein Terminal geöffnet. Aktualisiere erneut, um es zu beenden.',
  'version.installedTerminalOpened':
    '{version} ist installiert, aber pi-web wurde nicht neu gestartet: Inzwischen wurde ein Terminal geöffnet. Ein Neustart beendet es.',
  'version.noService':
    'pi-web läuft nicht als Dienst. Nach dem Neustart bleibt es aus, bis du es auf seinem Rechner wieder startest.',
  'version.serviceUnknown':
    'Wenn du pi-web von Hand gestartet hast, bleibt es nach dem Neustart aus, bis du es auf seinem Rechner wieder startest.',
  'version.later': 'Später',
  'version.lastChecked': 'Zuletzt geprüft {when}.',
  'version.onLatest': 'Du bist auf der neuesten Version.',
  'version.noReleaseNotes': 'Keine Versionshinweise.',
  'version.installing': 'Update wird installiert…',
  'version.restarting': 'Server wird neu gestartet…',
  'version.updateFailed': 'Update fehlgeschlagen: {error}',
  'version.reconnecting': 'Verbindung wird wiederhergestellt…',
  'version.serverNotBack': 'Der Server ist nicht zurückgekehrt. Lade die Seite manuell neu.',

  // ── Custom-language editor (settings) ──
  'settings.copiedTemplate': 'Eine englische Vorlage wurde in die Zwischenablage kopiert.',
  'settings.clipboardUnavailable':
    'Zwischenablage nicht verfügbar — die Vorlage wurde unten eingefügt.',
  'settings.invalidJson': 'Ungültiges JSON: {error}',
  'settings.languageSaveFailed':
    'Die Spracheinstellung konnte nicht gespeichert werden. Überprüfe die Verbindung und versuche es erneut.',
  'settings.expectedArray': 'Ein Array aus { "code", "label", "strings" }-Objekten wurde erwartet.',

  // ── First-session onboarding ──
  'onboarding.title': 'Starte deine erste Sitzung',
  'onboarding.intro':
    'Wähle einen Projektordner und pi startet dort eine Sitzung. pi-web öffnet immer deine zuletzt verwendete Sitzung.',
  'onboarding.folderLabel': 'Projektordner',
  'onboarding.start': 'Sitzung starten',
  'onboarding.recentFolders': 'Zuletzt verwendete Ordner',
  'onboarding.hint': 'Sitzungen, die du im Terminal mit pi startest, erscheinen hier ebenfalls.',

  // ── Seasonal greetings ──
  'greeting.newYear.title': 'Frohes neues Jahr {year}!',
  'greeting.newYear.message': 'Wir wünschen dir ein Jahr voller guter Arbeit und guter Erholung.',
  'greeting.dismissHint': 'Drücke eine beliebige Taste oder tippe, um fortzufahren',

  // ── The sign-in page (internal/ui/embedded/signin.html has the same English) ──
  'signIn.token.title': 'Anmelden',
  'signIn.token.lead':
    'Um das Token zu sehen, gib {command} in pi auf dem Computer ein, auf dem pi-web läuft.',
  'signIn.token.label': 'Zugriffstoken',
  'signIn.token.wrong': 'Ungültiges Zugriffstoken.',
  'signIn.token.submit': 'Weiter',
  'signIn.email.title': 'Anmelden',
  'signIn.email.lead':
    'Nutze pi auf deinen Computern von jedem Browser aus. Melde dich mit einem E-Mail-Code an, ganz ohne Passwort.',
  'signIn.email.label': 'E-Mail',
  'signIn.email.send': 'Code senden',
  'signIn.email.sending': 'Wird gesendet…',
  'signIn.email.newHere': 'Neu hier? Mit diesen Schritten wird auch dein Konto erstellt.',
  'signIn.email.byInvitation': 'Neue Konten gibt es vorerst nur auf Einladung.',
  'signIn.email.note':
    'Deine Sitzungen bleiben auf deinen Computern. Was du siehst, wird über diese Website übertragen, aber wir speichern keine Sitzungen.',
  'signIn.email.privacy': 'Details zum Datenschutz',
  'signIn.email.failed': 'Das hat nicht funktioniert. Versuche es erneut.',
  'signIn.email.offline': 'Verbindung fehlgeschlagen. Versuche es erneut.',
  'signIn.email.error.invalid_email': 'Gib eine gültige E-Mail-Adresse ein.',
  'signIn.email.error.too_many': 'Zu viele Versuche. Warte eine Minute.',
  'signIn.code.title': 'Prüfe deine E-Mails',
  'signIn.code.lead': 'Wenn ein Code gesendet werden kann, geht er an {email}.',
  'signIn.code.label': 'Code aus der E-Mail',
  'signIn.code.hint': 'Verwende ihn innerhalb von 10 Minuten in diesem Browser.',
  'signIn.code.submit': 'Anmelden',
  'signIn.code.checking': 'Anmeldung läuft…',
  'signIn.code.resend': 'Code erneut senden',
  'signIn.code.resent': 'Wenn ein neuer Code gesendet werden kann, kommt er in Kürze an.',
  'signIn.code.otherAddress': 'Andere Adresse verwenden',
  'signIn.code.error.wrong_code': 'Dieser Code ist falsch oder abgelaufen. Fordere einen neuen an.',
  'signIn.code.error.too_many': 'Zu viele Versuche. Warte eine Minute.',
  'signIn.code.error.blocked': 'Mit diesem Konto ist keine Anmeldung möglich.',
  'signIn.code.error.sign_up_closed': 'Die Registrierung ist noch nicht geöffnet.',
  'signIn.code.error.too_many_accounts':
    'Heute wurden zu viele neue Konten aus diesem Netzwerk erstellt. Versuche es morgen erneut.',
  'signIn.code.error.no_more_accounts':
    'Dein Code war richtig, aber heute können keine weiteren neuen Konten erstellt werden. Versuche es morgen erneut.',
  'signIn.code.error.sign_up_failed':
    'Diese Registrierung konnte nicht abgeschlossen werden. Versuche es später erneut.',
  'signIn.second.title': 'Noch ein Code',
  'signIn.second.lead':
    'Für dein Konto ist die Anmeldung in zwei Schritten aktiv. Gib die 6 Ziffern ein, die deine Authenticator-App jetzt anzeigt.',
  'signIn.second.label': 'Code aus der App oder ein Wiederherstellungscode',
  'signIn.second.hint': 'Kein Handy zur Hand? Jeder Wiederherstellungscode funktioniert einmal.',
  'signIn.second.submit': 'Anmelden',
  'signIn.second.restart': 'Neu beginnen',
  'signIn.second.lostBoth': 'Ich habe beides verloren',
  'signIn.over.title': 'Neu anfangen',
  'signIn.over.lead':
    'Ohne die App und ohne Wiederherstellungscode kann dich niemand hineinlassen. Du kannst das Konto löschen lassen und dich mit derselben Adresse neu registrieren.',
  'signIn.over.lost':
    'Deine Einstellungen, Themes und die Verbindungen deiner Computer gehen verloren. Deine Sitzungen bleiben auf deinen Computern.',
  'signIn.over.when': 'Es wird nach 7 Tagen gelöscht. Vorher schreiben wir dir.',
  'signIn.over.first':
    'Falls jemand anderes die Anmeldung in zwei Schritten eingeschaltet hat: Führe zuerst {command} auf deinen Computern aus und ändere das Passwort deines Postfachs.',
  'signIn.over.submit': 'Mein Konto in 7 Tagen löschen',
  'signIn.over.asking': 'Wird angefordert…',
  'signIn.over.date': 'Dein Konto wird am {date} gelöscht',
  'signIn.over.asked':
    'Du hast das in diesem Browser angefordert. Wir schreiben dir vor diesem Tag. Danach kannst du dich mit derselben Adresse neu registrieren.',
  'signIn.over.keepBrowser':
    'Nur hier kannst du es jederzeit stoppen. Lösche bis dahin nicht die Cookies dieses Browsers.',
  'signIn.over.others':
    'Auch ein anderer Browser hat es angefordert. Deine Anforderung gilt unabhängig davon.',
  'signIn.over.withdraw': 'Nicht löschen',
  'signIn.over.withdrawing': 'Wird gestoppt…',
  'signIn.over.back': 'Zurück',
  'signIn.over.unknown':
    'Die Website hat nicht geantwortet, daher ist nicht bekannt, ob dein Konto gelöscht wird. Versuche es erneut.',
  'signIn.over.error.start_over_wait':
    'Jemand, der angemeldet war, hat dieses Konto vor Kurzem behalten. Versuche es in einer Woche erneut.',
  'signIn.second.error.wrong_code':
    'Dieser Code ist falsch oder wurde bereits verwendet. Wenn es weiterhin nicht klappt, stelle die Uhrzeit deines Handys auf automatisch.',
  'signIn.second.error.used_code': 'Dieser Code wurde bereits verwendet. Warte auf den nächsten.',
  'signIn.second.error.second_expired':
    'Diese Anmeldung ist abgelaufen. Beginne mit einem neuen E-Mail-Code von vorn.',
  'signIn.second.error.app_limit':
    'Heute wurden zu viele falsche App-Codes eingegeben. Verwende einen Wiederherstellungscode oder versuche es morgen erneut.',
  'signIn.second.error.app_unavailable':
    'App-Codes können derzeit nicht geprüft werden. Verwende einen Wiederherstellungscode.',

  // ── Workspace ──
  'workspace.title': 'Arbeitsbereich',
  'workspace.name': 'Name',
  'workspace.nameHint':
    'Deine Rechner und deine eigenen Themes gehören zu diesem Arbeitsbereich. Ein Name wird oben im Rechnermenü angezeigt.',
  'workspace.personal': 'Persönlich',
  'workspace.loadFailed': 'Arbeitsbereich konnte nicht geladen werden: {error}',
  'workspace.saveFailed': 'Der Name wurde nicht gespeichert: {error}',
  'workspace.of': '{used} von {max}',
  'workspace.liveTime': 'Live-Zeit in diesem Monat',
  'workspace.liveTimeHint':
    'Die Zeit, in der diese Website mit deinen Rechnern beschäftigt war. Wenn sie aufgebraucht ist, erscheinen Antworten erst, wenn sie fertig sind, nicht Wort für Wort. Am {date} beginnt sie von vorn.',
  'workspace.hours': '{used} von {max} Stunden',
  'workspace.record': 'Protokoll',
  'workspace.recordHint':
    'Was hier in den letzten 90 Tagen mit deinen Rechnern passiert ist, höchstens die neuesten 100 Einträge.',
  'workspace.recordEmpty': 'Noch nichts.',
  'workspace.recordFailed': 'Protokoll konnte nicht geladen werden: {error}',
  'workspace.machineAdded': '{name} wurde hinzugefügt',
  'workspace.machineRemoved': '{name} wurde entfernt',
  'workspace.updateAsked': 'Ein Update von {name} wurde angefordert',
  'workspace.autoUpdateOn': 'Das Einschalten automatischer Updates von {name} wurde angefordert',
  'workspace.autoUpdateOff': 'Das Ausschalten automatischer Updates von {name} wurde angefordert',
  'workspace.controlAllowed': '{name}: darf jetzt Arbeit anfordern',
  'workspace.controlEnded': '{name}: darf keine Arbeit mehr anfordern',
  'workspace.controlWithoutAsking': '{name}: darf jetzt arbeiten, ohne dich zu fragen',
  'workspace.controlAsks': '{name}: fragt dich vor jeder Arbeit erneut',
  'workspace.controlAsked': '{name}: hat Arbeit angefordert',
  'workspace.controlStopped': '{name}: hat Arbeit gestoppt, die es gestartet hatte',
  'workspace.controlRead': '{name}: hat Sitzungen, Ordner oder Modelle angesehen',
  'workspace.controlRefused': '{name} hat etwas angefordert, das es nicht tun darf',
  'workspace.lineReplaced':
    '{name} hat sich erneut verbunden, während die frühere Verbindung noch offen war. Das ist normal, nachdem das Netzwerk ausgefallen war. Wenn es immer wieder passiert, wird der Schlüssel möglicherweise auf einem anderen Computer verwendet: Entferne {name} und füge ihn erneut hinzu.',

  // ── Account, on the piremotecontrol website ──
  'account.title': 'Konto',
  'account.email': 'E-Mail',
  'account.signOut': 'Abmelden',
  'account.devices': 'Angemeldete Geräte',
  'account.thisDevice': 'Dieses Gerät',
  'account.lastUsed': 'Zuletzt verwendet: {date}',
  'account.signedIn': 'Angemeldet: {date}',
  'account.signOutDevice': '{device} abmelden',
  'account.signOutOthers': 'Alle anderen Geräte abmelden',
  'account.signedOut': 'Abgemeldet.',
  'account.signedOutPartly':
    'Abgemeldet. Bei einer dort noch geöffneten Seite kann es etwa 10 Minuten dauern, bis sie nicht mehr funktioniert.',
  'account.failed': 'Das hat nicht funktioniert. Versuche es erneut.',
  'account.loadFailed': 'Das konnte nicht geladen werden.',
  'account.retry': 'Erneut versuchen',

  // ── Two-step sign-in, in Account ──
  'twoStep.title': 'Zwei-Schritt-Anmeldung',
  'twoStep.off': 'Aus',
  'twoStep.offHint':
    'Nach dem Code aus deiner E-Mail wird zusätzlich ein Code aus einer Authenticator-App auf deinem Handy abgefragt. Wer deine E-Mails lesen kann, kann sich dann trotzdem nicht anmelden.',
  'twoStep.lostHint':
    'Du bekommst außerdem zehn Wiederherstellungscodes. Ohne die App und ohne Wiederherstellungscode kann dich niemand hineinlassen, auch nicht per E-Mail. Du kannst dann nur noch das Konto löschen lassen und neu anfangen.',
  'twoStep.setUp': 'Einrichten',
  'twoStep.on': 'Ein',
  'twoStep.onHint': 'Zum Anmelden brauchst du den Code aus deiner E-Mail und einen aus deiner App.',
  'twoStep.isOff': 'Die Zwei-Schritt-Anmeldung ist ausgeschaltet.',
  'twoStep.changeApp': 'Andere App oder anderes Handy verwenden',
  'twoStep.turnOff': 'Ausschalten',
  'twoStep.offTitle': 'Zwei-Schritt-Anmeldung ausschalten?',
  'twoStep.offMessage':
    'Wer deine E-Mails lesen kann, kann sich dann anmelden und pi auf deinen Computern verwenden. Deine Wiederherstellungscodes funktionieren dann nicht mehr.',
  // {count} is a number.
  'twoStep.codesLeft': 'Verbleibende Wiederherstellungscodes: {count}',
  'twoStep.codesLeftHint': 'Zum Anmelden ohne dein Handy. Jeder funktioniert einmal.',
  'twoStep.codesFew': 'Es sind nur noch wenige übrig. Hol dir neue, bevor du sie brauchst.',
  'twoStep.newCodes': 'Neue Codes holen',
  'twoStep.newCodesTitle': 'Neue Wiederherstellungscodes holen?',
  'twoStep.newCodesMessage': 'Deine jetzigen Codes funktionieren dann sofort nicht mehr.',
  'twoStep.proveTitle': 'Bestätige, dass du es bist',
  'twoStep.proveHint':
    'Erneute Abfrage, weil deine Anmeldung mehr als 10 Minuten zurückliegt. Wenn du dich gerade eben mit einem Code angemeldet hast, warte auf den nächsten.',
  'twoStep.appOrRecoveryCode': 'Code aus der App oder ein Wiederherstellungscode',
  'twoStep.emailCode': 'Code aus der E-Mail',
  'twoStep.emailCodeHint': 'Verwende ihn innerhalb von 10 Minuten in diesem Browser.',
  'twoStep.emailSending': 'Code wird an deine E-Mail-Adresse gesendet…',
  'twoStep.emailSent': 'Wenn ein Code gesendet werden kann, geht er an {email}.',
  'twoStep.resend': 'Code erneut senden',
  'twoStep.continue': 'Weiter',
  'twoStep.scanTitle': 'Füge dieses Konto zu deiner Authenticator-App hinzu',
  'twoStep.scanHint':
    'Scanne dies mit einer App wie Google Authenticator, 1Password oder Apple Passwörter. Zeige es niemandem.',
  'twoStep.qrLabel': 'QR-Code für die Authenticator-App',
  'twoStep.openApp': 'In einer App auf diesem Gerät öffnen',
  'twoStep.keyHint': 'Oder gib diesen Schlüssel in die App ein:',
  'twoStep.appCode': 'Die 6 Ziffern, die die App jetzt anzeigt',
  'twoStep.confirmHint':
    'Dadurch werden alle deine anderen Geräte abgemeldet. Deine Computer bleiben verbunden.',
  'twoStep.turnOn': 'Einschalten',
  'twoStep.useThisApp': 'Diese App verwenden',
  'twoStep.firstWeek':
    'In den ersten 7 Tagen nach dem Einschalten kann jemand, der deine E-Mails lesen kann, dieses Konto noch löschen lassen, aber nicht darauf zugreifen. Wenn du nicht sicher bist, wer das kann, ändere zuerst das Passwort deines Postfachs.',
  'twoStep.codesTitle': 'Speichere jetzt deine Wiederherstellungscodes',
  'twoStep.codesHint':
    'Mit jedem kannst du dich einmal ohne dein Handy anmelden, nach dem Code aus deiner E-Mail.',
  'twoStep.codesWarning':
    'Sie werden nur dieses eine Mal angezeigt. Bewahre sie getrennt von deinem Handy auf, zum Beispiel ausgedruckt oder in einem Passwortmanager.',
  'twoStep.download': 'Herunterladen',
  'twoStep.saved': 'Ich habe sie gespeichert',
  'twoStep.fileTitle': 'Wiederherstellungscodes von {email} für Pi Remote Control',
  'twoStep.lostCodes':
    'Die Zwei-Schritt-Anmeldung ist eingeschaltet. Wenn du von diesem Mal keine Wiederherstellungscodes hast, hol dir jetzt neue. Behalte den Eintrag in deiner App: Ohne ihn und ohne Wiederherstellungscode kannst du dich nicht anmelden.',
  'twoStep.lostNewApp':
    'Die Antwort ist nicht angekommen, daher verwendet dein Konto möglicherweise schon die neue App. Behalte die Einträge in beiden Apps und hol dir jetzt neue Wiederherstellungscodes.',
  'twoStep.lostNewCodes':
    'Die neuen Codes sind nicht angekommen, und deine alten funktionieren möglicherweise nicht mehr. Hol dir jetzt neue Codes.',
  'twoStep.unknown': 'Es ist nicht bekannt, ob die Zwei-Schritt-Anmeldung eingeschaltet ist',
  'twoStep.unknownHint':
    'Die Website antwortet nicht. Lösche den Eintrag in deiner Authenticator-App nicht, bevor du noch einmal nachgesehen hast.',
  'twoStep.wrongCode':
    'Dieser Code ist nicht richtig. Wenn es weiterhin nicht klappt, stelle die Uhrzeit deines Handys auf automatisch.',
  'twoStep.wrongEmailCode':
    'Dieser Code ist nicht richtig oder abgelaufen. Fordere einen neuen an.',
  'twoStep.usedCode': 'Dieser Code wurde bereits verwendet. Warte auf den nächsten.',
  'twoStep.appUnavailable':
    'App-Codes können im Moment nicht geprüft werden. Verwende einen Wiederherstellungscode.',
  'twoStep.setupExpired':
    'Das hat zu lange gedauert oder es wurden zu viele falsche Codes eingegeben. Beginne von vorn.',
  'twoStep.tooManyChanges': 'Zu viele Änderungen heute. Versuche es morgen erneut.',
  'twoStep.proofLimit':
    'Zu viele falsche Codes heute. Melde dich ab und wieder an, um dies zu ändern.',

  // ── The account will be deleted, on every page of the website ──
  'deletion.title': 'Dieses Konto wird am {date} gelöscht',
  'deletion.details': 'Details',
  'deletion.less': 'Weniger anzeigen',
  'deletion.why':
    'Jemand, der deine E-Mails lesen kann, hat einen Neuanfang angefordert. Einstellungen, Themes und die Verbindungen deiner Computer werden mit dem Konto gelöscht. Deine Sitzungen bleiben auf deinen Computern.',
  'deletion.firm':
    'Die Anmeldung in zwei Schritten war zu diesem Zeitpunkt weniger als eine Woche eingeschaltet, daher kann nur der Browser, der es angefordert hat, dies stoppen.',
  'deletion.mine': 'Du hast das in diesem Browser angefordert.',
  'deletion.notYou':
    'Falls du das nicht angefordert hast: Jemand kann deine E-Mails lesen. Ändere jetzt das Passwort deines Postfachs und kopiere deine eigenen Themes aus den Einstellungen, wenn du sie behalten möchtest.',
  'deletion.keep': 'Mein Konto behalten',
  'deletion.withdraw': 'Nicht löschen',
  'deletion.failed': 'Das hat nicht funktioniert. Versuche es erneut.',

  // ── This pi-web, where the website has Account ──
  'thisPiWeb.title': 'Dieses pi-web',
  'thisPiWeb.name': 'Name',
  'thisPiWeb.token': 'Ein Zugriffstoken ist festgelegt',
  'thisPiWeb.tokenHint':
    'Wer es hat, kann auf diesem Computer Befehle mit deinen Rechten ausführen. Um es anzuzeigen, gib dies in pi ein:',
  'thisPiWeb.noToken': 'Kein Zugriffstoken festgelegt',
  'thisPiWeb.noTokenHint':
    'pi-web funktioniert nur auf diesem Computer, bis du eines festlegst. Deine anderen Geräte können es nicht öffnen.',
  'thisPiWeb.setToken': 'So verwendest du es auf anderen Geräten',
  'thisPiWeb.website': 'Eingerichtet für {website}',
  'thisPiWeb.websiteUnusable': 'Der Schlüssel für die Website kann nicht verwendet werden',
  'thisPiWeb.websiteHint':
    'Wer das Konto dort verwenden kann, kann auf diesem Computer Befehle ausführen. Um das zu beenden, führe dies hier in einem Terminal aus:',
  'thisPiWeb.websiteUnusableHint': 'Um den Grund zu sehen, führe dies hier in einem Terminal aus:',
  'thisPiWeb.noWebsite': 'Nicht für eine Website eingerichtet',
  'thisPiWeb.noWebsiteHint':
    'Mit app.piremotecontrol.com kannst du diesen Computer von jedem Browser aus verwenden, ohne Tailscale.',
  'thisPiWeb.howToConnect': 'So verbindest du es',

  // ── Machines ──
  'machines.title': 'Rechner',
  'service.securityNote':
    'Wer dein Konto verwenden kann, kann auf diesen Computern Befehle ausführen.',
  'service.emptyTitle': 'Noch kein Rechner',
  'service.empty': 'Füge einen hinzu: Du führst darauf einen Befehl aus, und er erscheint hier.',
  'service.machineNeeded':
    'Diese Einstellungen und Zeitpläne gehören zu einem Rechner. Füge zuerst einen hinzu.',
  'service.chooseMachine': 'Wähle einen Rechner aus.',
  'service.runThis': 'Führe dies auf dem Rechner aus',
  'service.runThisHint':
    'Dort in einem Terminal, als dein normaler Benutzer. Der Code funktioniert einmal und ist 10 Minuten gültig.',
  // PowerShell is the name of a Windows program.
  'service.runThisHintWindows':
    'Dort in PowerShell, als dein normaler Benutzer, nicht als Administrator. Der Code funktioniert einmal und ist 10 Minuten gültig.',
  // Above the choice between "macOS / Linux" and "Windows", for screen readers.
  'service.system': 'System des Rechners',
  'service.windowsTried':
    'Neu: bisher nur unter Windows Server 2025 getestet, noch nicht unter Windows 10 oder 11, auf ARM-Prozessoren oder ohne Administratorrechte.',
  'service.copy': 'Kopieren',
  'service.copied': 'Kopiert',
  'service.waiting': 'Warten auf die Verbindung des Rechners…',
  'service.preparing': 'Code wird abgerufen…',
  'service.codeExpired': 'Dieser Code ist abgelaufen.',
  'service.newCode': 'Neuer Code',
  // The new machine has made its connection.
  'service.added': '{name} ist verbunden',
  'service.addNote':
    'Wer dein Konto verwenden kann, kann darauf Befehle ausführen, auch in einem Terminal.',
  'service.whatItCan': 'Was diese Website dort tun kann',
  'service.passesThrough': 'Was du siehst, läuft über diese Website, die nichts davon speichert.',
  'service.manage': 'Rechner verwalten',
  'service.options': 'Optionen für {name}',
  'service.readScript': 'Zuerst das Skript lesen',
  'service.rename': '{name} umbenennen',
  'service.terminalOn': 'Um es auszuschalten, führe dort aus:',
  'service.terminalOff':
    'Um es einzuschalten, prüfe {place} in pi-web auf diesem Rechner und führe dort aus:',
  'service.terminalNotice':
    'Dort ein Terminal öffnen: eine echte Shell mit den Rechten deines Benutzers. Keine Sitzung zeichnet sie auf, Grenzen, die in pi gesetzt sind, gelten nicht, und Passwörter, die du dort eingibst, laufen über diese Website. Um es auszuschalten, führe dort aus:',
  'service.terminalNewTitle': 'Diese Website kann ein Terminal auf {names} öffnen',
  'service.terminalNew':
    'Dort ist es eine echte Shell mit den Rechten deines Benutzers. Keine Sitzung zeichnet sie auf, Grenzen, die in pi gesetzt sind, gelten nicht, und Passwörter, die du dort eingibst, laufen über diese Website. Wenn du das nicht möchtest, führe den Befehl unten dort aus. Ist pi-web nicht in diesem Ordner, zeigt sein Protokoll dort den ganzen Befehl.',
  'service.filesTitle': 'Dateien können über diese Website geändert werden',
  'service.files':
    'Du kannst hier Dateien im Ordner einer Sitzung bearbeiten, erstellen, umbenennen und löschen. Das geschieht auf deinem Computer, und Löschen ist endgültig. Damit der Tab „Dateien“ dieser Website keine Dateien auf einem Computer ändern kann, öffne pi-web auf diesem Computer und schalte „Bearbeiten unter ‚Dateien‘ erlauben“ unter Einstellungen → Weitere Rechneroptionen aus.',
  'service.filesEditElsewhere':
    'Diese Website kann das nicht ändern: Öffne pi-web direkt auf diesem Computer und dann Einstellungen → Weitere Rechneroptionen.',
  'service.on': 'An',
  'service.off': 'Aus',
  'service.namesTitle': 'Deine verbundenen Computer können gegenseitig ihre Namen sehen',
  'service.names':
    'Damit pi die Frage „Welche Rechner habe ich?“ beantworten kann, darf jeder verbundene Computer diese Website nach den Namen deiner Computer fragen und danach, ob sie online sind. Mehr erfährt er nicht über sie, und er kann sie nicht verwenden. Bevor du dies bestätigst, werden keine Namen herausgegeben. Wenn du das für einen Computer nicht möchtest, entferne diesen Computer zuerst.',
  'service.namesAndDisplayTitle': 'Was pi auf deinen verbundenen Computern hier tun kann',
  'service.displayTitle':
    'pi auf deinen verbundenen Computern kann das Aussehen dieser Website ändern',
  'service.display':
    'Damit du pi um „Verwende das dunkle Theme“ bitten kannst, darf pi auf jedem verbundenen Computer dein Theme, deine Sprache und deine Schriftarten hier sowie das, was der Chat anzeigt, lesen und ändern und eigene Themes erstellen. Themes und Schriftarten, die du selbst hinzugefügt hast, kann es weder sehen noch ändern. Jede Änderung wird hier angezeigt, mit „Rückgängig“. Bevor du dies bestätigst, kann nichts gelesen oder geändert werden.',
  'service.displayOff':
    'Dies ist für jeden Computer eingeschaltet. Du kannst es für jeden einzeln ausschalten, auch bevor du bestätigst: {place}.',
  'service.displayAllowed': 'pi auf {name} darf das Aussehen dieser Website ändern',
  'service.displayAllowedShort': 'pi darf das Aussehen dieser Website ändern',
  'service.displayAllowedHint': 'Theme, Sprache, Schriftarten und was der Chat anzeigt.',
  'service.displayAdd':
    'pi dort erlauben, das Aussehen dieser Website zu ändern: Theme, Sprache, Schriftarten und was der Chat anzeigt. Dies ist für jeden Computer eingeschaltet, den du hinzufügst, auch für einen, den du zuvor entfernt hast. Du kannst es danach in den Einstellungen ausschalten.',
  'control.startTitle': '{computer} bittet darum, die Arbeit auf {machine} zu starten',
  'control.startTitleHere': '{computer} bittet darum, die Arbeit auf diesem Computer zu starten',
  'control.messageTitle': '{computer} bittet darum, seine Arbeit auf {machine} fortzusetzen',
  'control.messageTitleHere':
    '{computer} bittet darum, seine Arbeit auf diesem Computer fortzusetzen',
  'control.fromSession': 'Angefragt von Sitzung',
  'control.session': 'Sitzung',
  'control.folder': 'Ordner',
  'control.newFolder': 'Dieser Ordner existiert noch nicht. Er wird erstellt.',
  'control.model': 'Modell',
  'control.thinking': 'Denkstufe',
  'control.text': 'Was pi mitgeteilt wird',
  'control.lines': '{count} Zeilen',
  'control.rights':
    'pi arbeitet dann mit den Rechten Ihres Benutzers und kann Befehle ausführen. Ihr Ja gilt auch für weitere Nachrichten an diese Sitzung innerhalb von 24 Stunden.',
  'control.readAll': 'Scrollen Sie bis zum Ende des Textes, um Ja zu sagen.',
  'control.yes': 'Ja, starten',
  'control.yesMessage': 'Ja, senden',
  'control.no': 'Nein',
  'control.later': 'Später',
  'control.more': 'Nach dieser warten noch {count} weitere',
  'control.started': 'pi arbeitet daran',
  'control.failed': 'Es wurde nicht gestartet: {error}',
  'control.switches': 'Computer, die {machine} um Arbeit bitten dürfen',
  'control.switchesHint':
    'pi auf einem Computer, den Sie zulassen, sieht die Namen von Sitzungen, Ordnern und Modellen auf {machine} und kann darum bitten, dort die Arbeit zu starten.',
  'control.tooOld': 'pi-web auf {machine} ist dafür zu alt. Aktualisieren Sie es zuerst.',
  'control.offThere':
    'Noch funktioniert nichts: Dies ist auf {machine} ausgeschaltet. Führen Sie zum Einschalten dort Folgendes aus:',
  'control.lookAgain': 'Erneut prüfen',
  'control.needsTwoStep':
    'Um einen Computer zuzulassen, aktivieren Sie zuerst die Zwei-Schritt-Anmeldung.',
  'control.notLoaded': 'Welche Computer um Arbeit bitten dürfen, konnte nicht geladen werden.',
  'control.allowLabel': '{computer} darf {machine} um Arbeit bitten',
  'control.allowTitle': 'Zulassen, dass {computer} {machine} um Arbeit bittet?',
  'control.allowMessage':
    'Vor jeder Arbeit werden Sie gefragt. Nach Ihrem Ja arbeitet pi auf {machine} mit den Rechten Ihres Benutzers und kann Befehle ausführen. Dies ist keine Sandbox.',
  'control.chainOn':
    '{machine} darf {others} um Arbeit bitten, sodass {computer} diese ebenfalls erreichen kann.',
  'control.chainBefore':
    '{others} dürfen {computer} um Arbeit bitten, sodass sie auch {machine} erreichen können.',
  'control.codeHint':
    'Geben Sie einen neuen Code aus Ihrer Authenticator-App ein. Ein Wiederherstellungscode funktioniert ebenfalls und wird dann verbraucht.',
  'control.allow': 'Zulassen',
  'control.askEachTime': 'Vor jeder Arbeit bei mir nachfragen',
  'control.askEachTimeLabel': 'Vor jeder Arbeit von {computer} bei mir nachfragen',
  'control.worksWithoutAsking': '{computer} darf auf {machine} arbeiten, ohne Sie zu fragen.',
  'control.withoutTitle': 'Zulassen, dass {computer} auf {machine} arbeitet, ohne Sie zu fragen?',
  'control.withoutMessage':
    'Wer pi auf diesem Computer steuert, kann dann jederzeit Befehle auf {machine} ausführen. Nur das Protokoll zeigt es anschließend.',
  'control.withoutConfirm': 'Nicht nachfragen',
  'control.stopTitle': 'Auch die Arbeit beenden, die {computer} gestartet hat? Laufend: {count}',
  'control.stopOnlyHere':
    'Dies beendet nur die Arbeit auf {machine}. Arbeit, die von dort auf anderen Computern gestartet wurde, läuft weiter.',
  'control.stop': 'Beenden',
  'service.changesTitle': 'pi hat das Aussehen dieser Website geändert',
  'service.changeSetting': 'pi auf {machines} hat „{setting}“ von {before} auf {value} geändert.',
  'service.changeThemeAdded': 'pi auf {machines} hat das Theme „{theme}“ hinzugefügt.',
  'service.changeThemeChanged':
    'pi auf {machines} hat die Farben seines Themes „{theme}“ geändert.',
  'service.changeThemeRemoved': 'pi auf {machines} hat sein Theme „{theme}“ entfernt.',
  'service.changeDefault': 'Standard',
  'service.changeOn': 'an',
  'service.changeOff': 'aus',
  'service.changeUndo': 'Rückgängig',
  'service.changeKeep': 'Behalten und „Rückgängig“ beenden',
  'service.changeNoUndo': 'Dies kann jetzt nicht rückgängig gemacht werden.',
  'service.changeFailed':
    'Das hat nicht funktioniert. Sieh dir die Liste an und versuche es erneut.',
  'service.changesShowAll': 'Alle anzeigen ({count})',
  'service.changesMore':
    'Es gibt {count} weitere. Sie erscheinen, wenn du einige von diesen schließt.',
  'service.namesConfirm': 'Verstanden',
  'service.namesFailed': 'Das wurde nicht gespeichert. Versuche es erneut.',
  'service.liveTimeNearTitle': 'Der Großteil der Live-Zeit dieses Monats ist verbraucht',
  'service.liveTimeNear':
    '{used} von {hours} Stunden. Danach werden Antworten erst angezeigt, wenn sie fertig sind, nicht Wort für Wort. Die Stunden beginnen am {date} von Neuem.',
  'service.liveTimeOverTitle': 'Die Live-Zeit dieses Monats ist aufgebraucht',
  'service.liveTimeOver':
    'Antworten werden jetzt erst angezeigt, wenn sie fertig sind, nicht Wort für Wort. Senden, Lesen und Stoppen funktionieren weiterhin.',
  'service.liveTimePausingTitle': 'Deine Maschinen werden hier bald pausiert',
  'service.liveTimePausing':
    '{used} Stunden Live-Zeit sind verbraucht. Bei {pause} Stunden kann diese Website deine Maschinen bis zum {date} nicht erreichen. pi, Sitzungen, Zeitpläne und pi-web selbst laufen dort weiter.',
  'service.liveTimePausedTitle': 'Deine Maschinen sind hier bis zum {date} pausiert',
  'service.liveTimePaused':
    'Sie haben weit mehr Live-Zeit verbraucht als die {hours} Stunden pro Monat, daher kann diese Website sie bis dahin nicht erreichen. pi, Sitzungen, Zeitpläne und pi-web selbst laufen dort weiter. Du kannst dich weiterhin anmelden, Einstellungen ändern und eine Maschine entfernen.',
  'service.liveTimeOk': 'OK',
  'service.pagesFull':
    'Dieser Rechner ist in zu vielen Tabs oder auf zu vielen Geräten geöffnet. Diese Seite wird nicht mehr aktualisiert; lade sie neu, um ihn hier zu verwenden.',
  'service.updatesTitle': 'Diese Website kann pi-web auf deinen Computern aktualisieren',
  'service.updatesNotice':
    'Du startest es hier, und jeder Computer holt sich dann selbst die neueste Version und prüft, ob sie vom eigenen Release-Prozess von pi-web gebaut wurde. Die Website kann weder eine Version noch eine Quelle auswählen. Ein Update startet pi-web dort neu: Laufende Antworten und offene Terminals können dadurch beendet werden, auch solche, die nicht hier geöffnet wurden. Wer dein Konto nutzen kann, kann auch Updates starten.',
  'service.updatesConfirm': 'Verstanden',
  'service.updatesAdding':
    'Updates von pi-web starten. Der Rechner holt sich die neueste Version selbst und prüft, wer sie gebaut hat. Ein Update startet pi-web neu, was laufende Antworten und jedes offene Terminal beenden kann. Außerdem aktualisiert sich pi-web dort nachts selbst, wenn nichts läuft, es sei denn, du schaltest das aus.',
  'service.updateByHand':
    'Diese Version kann nicht von hier aus aktualisiert werden. Aktualisiere sie im eigenen Terminal dieses Rechners oder über ssh, nicht in einem Terminal von pi-web oder dieser Website.',
  'service.updateByHandGuide': 'So aktualisierst du sie dort',
  'service.updateWhenFinished': 'Aktualisieren, wenn sie fertig sind',
  'service.updateStopNow': 'Stoppen und jetzt aktualisieren',
  'service.updateRunning': 'Ein Neustart würde beenden, was dort noch läuft.',
  'service.updateAllOrder':
    'Nacheinander: {names}. Wenn eines fehlschlägt oder du diese Seite schließt, werden die übrigen nicht aktualisiert.',
  // {names} are names of sessions.
  'service.updateSessions': 'Laufende Antworten in: {names}',
  'service.unnamedSession': 'unbenannte Sitzung',
  'service.updateTerminals': 'Offene Terminals: {count}',
  'service.updateJobs': 'Hintergrundjobs: {count}',
  'service.updateWaits':
    'Wird aktualisiert, sobald dort nichts mehr läuft, innerhalb von 24 Stunden.',
  'service.updateCancelWait': 'Nicht aktualisieren',
  'service.updateNotIdle': 'Nicht aktualisiert: Dort lief 24 Stunden lang etwas.',
  'service.updateNoAnswer':
    'Keine Antwort. Das Update wurde möglicherweise nicht gestartet; lade die Seite neu, um nachzusehen.',
  'service.updateRefused.pinned':
    'Die Einstellungen von pi dort halten pi-web auf einer festen Version. Führe einmal /pi-web update in pi auf diesem Rechner aus; danach funktioniert es von hier aus.',
  'service.updateRefused.noService':
    'Dort wird pi-web nicht von einem Dienst ausgeführt, daher würde es nichts wieder starten. Aktualisiere es auf diesem Rechner.',
  'service.updateRefused.installedElsewhere':
    'pi-web liegt dort in einem Ordner, den diese Seite nicht aktualisieren kann. Aktualisiere es auf diesem Rechner so, wie es eingerichtet wurde, nicht in einem Terminal von pi-web oder dieser Website.',
  'service.updateRefused.didNotStart':
    '{version} ist dort zuvor nicht gestartet. Aktualisiere pi-web auf diesem Rechner oder warte auf die nächste Version.',
  'service.updateRefused.tooOften': 'Zu viele Versuche. Warte eine Stunde.',
  'service.updateRefused.busy': 'pi-web wird dort bereits aktualisiert oder neu gestartet.',
  'service.updateRefused.notSaved':
    'Nicht gestartet: pi-web konnte dort den Eintrag über das Update nicht speichern. Möglicherweise ist die Festplatte voll, oder in den Ordner von pi-web kann nicht geschrieben werden. Sieh dort nach und versuche es dann erneut.',
  'service.updateRefused.other':
    'Es kann nicht von hier aus aktualisiert werden. Führe /pi-web update in pi auf diesem Rechner aus.',
  'service.themeHint': 'Gilt in jedem Browser, in dem du angemeldet bist.',
  'service.userThemesHint':
    'Füge eigene, in CSS geschriebene Farbthemen hinzu. Sie gehören zu deinem Konto.',
  'service.signedOut':
    'Nicht gesendet: Du bist hier abgemeldet. Dein Text ist noch da. Lade die Seite neu, um dich anzumelden.',
  'service.offlineMessage':
    'Prüfen Sie, ob das Gerät eingeschaltet und mit dem Internet verbunden ist und pi-web darauf läuft.',
  'service.unknownMessage': 'Möglicherweise wurde das Gerät aus Ihrem Konto entfernt.',
  'service.confirmRemove': '{name} entfernen?',
  'service.confirmRemoveMessage':
    'Die Verbindung wird sofort getrennt, und von dieser Website aus geöffnete Terminals werden beendet. pi-web, deine Sitzungen, Zeitpläne und laufende Arbeiten bleiben auf {name} und laufen dort weiter. Um den Rechner hier wieder zu verwenden, füge ihn erneut hinzu.',
  'service.uninstallHintWindows': 'Unter Windows in PowerShell:',
  'service.uninstallHint':
    'Um auch das zu entfernen, was der Einrichtungsbefehl installiert hat, führe dies auf {name} aus. Es stoppt pi-web dort, falls der Befehl es installiert hat.',
  'machines.intro':
    'Nutze die pi-Sitzungen auf deinen anderen Rechnern von hier aus. Auf jedem müssen pi und pi-web installiert sein, und alle müssen sich im selben Tailnet befinden.',
  'machines.securityNote':
    'Wer dieses pi-web nutzen kann, kann auf jedem hinzugefügten Rechner Befehle ausführen.',
  'machines.thisMachine': 'Dieser Rechner',
  'machines.connected': 'Verbundene Rechner',
  'machines.switch': 'Rechner wechseln',
  'machines.all': 'Alle Rechner',
  'machines.choose': 'Rechner',
  'machines.current': 'Aktueller Rechner: {name}',
  'machines.runningOn': 'Läuft auf {name}',
  'machines.projectsOn': 'Projekte auf {name}',
  'machines.confirmDeleteOn': 'Auf {name}:',
  'machines.empty': 'Noch keine Rechner hinzugefügt.',
  'machines.add': 'Rechner hinzufügen',
  'machines.edit': '{name} bearbeiten',
  'machines.remove': '{name} entfernen',
  'machines.confirmRemove': '{name} entfernen?',
  'machines.confirmRemoveMessage':
    'Der Rechner wird nur aus dieser Liste entfernt. Seine Sitzungen bleiben dort erhalten. Um den Zugriff zu widerrufen, ändere das Token auf dem betreffenden Rechner.',
  'machines.name': 'Name',
  'machines.url': 'Tailscale-URL',
  'machines.urlPlaceholder': 'https://machine.tailnet.ts.net:31415',
  'machines.token': 'Token',
  'machines.tokenHint': 'PI_WEB_TOKEN aus ~/.config/pi-web/env auf dem betreffenden Rechner.',
  'machines.tokenKeep': 'Leer lassen, um das aktuelle Token beizubehalten.',
  'machines.test': 'Verbindung testen',
  'machines.testing': 'Wird getestet…',
  'machines.checking': 'Wird geprüft…',
  'machines.saveFailed': 'Rechner konnte nicht gespeichert werden: {error}',
  'machines.loadFailed': 'Rechner konnten nicht geladen werden: {error}',
  'machines.status.ready': 'Bereit',
  'machines.status.offline': 'Offline',
  'machines.status.unauthorized': 'Token abgelehnt',
  'machines.status.outdated': 'pi-web-Update erforderlich',
  'machines.status.pi_not_ready': 'pi hat kein nutzbares Modell',
  'machines.offlineTitle': '{name} ist offline',
  'machines.offlineMessage':
    'Prüfe, ob der Rechner eingeschaltet und mit Tailscale verbunden ist und ob pi-web darauf läuft.',
  'machines.unauthorizedTitle': '{name} hat das Token abgelehnt',
  'machines.unauthorizedMessage': 'Ersetze das Token unter Einstellungen → Rechner.',
  'machines.unknownTitle': 'Rechner nicht gefunden',
  'machines.unknownMessage': 'Möglicherweise wurde er aus diesem pi-web entfernt.',
  'machines.retry': 'Erneut versuchen',
  'machines.backToThis': 'Zurück zu diesem Rechner',
  'machines.openOther': '{name} öffnen',
  'machines.openSettings': 'Rechnereinstellungen öffnen',
  'machines.updates': 'Updates',
  'machines.updatesHint':
    'Installiere von hier aus die neueste Version von pi-web auf deinen Rechnern.',
  'machines.updateAvailable': 'Update verfügbar: {version}',
  'machines.upToDate': 'Auf dem neuesten Stand',
  'machines.devBuild': 'Entwicklungs-Build',
  'machines.versionsFailed': 'Versionen konnten nicht geladen werden: {error}',
  'machines.update': 'Aktualisieren',
  'machines.updateMachine': '{name} aktualisieren',
  'machines.updateAll': 'Alle aktualisieren',
  'machines.confirmUpdate': 'pi-web auf {name} aktualisieren?',
  'machines.confirmUpdateAll': 'pi-web auf diesen Rechnern aktualisieren?',
  'machines.confirmOrder':
    'In dieser Reihenfolge: {names}. Wenn einer fehlschlägt, werden die übrigen nicht aktualisiert.',
  'machines.confirmRestart': 'pi-web wird nach dem Update neu gestartet.',
  'machines.confirmBackground':
    'Programme, die pi im Hintergrund gestartet hat, werden möglicherweise ebenfalls beendet.',
  'machines.confirmSessions': 'Laufende Sitzungen, die auf {name} beendet werden: {count}.',
  'machines.confirmTerminals': 'Offene Terminals, die auf {name} beendet werden: {count}.',
  'machines.confirmJobs': 'Hintergrundjobs, die auf {name} möglicherweise beendet werden: {count}.',
  'machines.confirmNoService':
    'Auf {names} wird pi-web von keinem Dienst ausgeführt. Das Update wird installiert, aber du musst pi-web dort selbst neu starten.',
  'machines.confirmServiceUnknown':
    'Falls du pi-web auf {names} von Hand gestartet hast, bleibt es nach dem Update aus, bis du es dort erneut startest. Die dortige Version kann das nicht erkennen.',
  'machines.confirmSkipped': 'Nicht aktualisiert: {name} ({reason}).',
  'machines.updateStep.waiting': 'Wartet auf das Update',
  'machines.updateStep.checking': 'Suche nach Updates…',
  'machines.updateStep.installing': '{version} wird installiert…',
  'machines.updateStep.restarting': 'Neustart…',
  'machines.updateResult.updated': 'Auf {version} aktualisiert.',
  'machines.updateResult.up_to_date': 'Bereits auf dem neuesten Stand.',
  'machines.updateResult.restart_needed':
    '{version} ist installiert. Starte pi-web auf dem betreffenden Rechner neu, um die Version zu nutzen: Dort würde kein Dienst pi-web wieder starten.',
  'machines.updateResult.offline': 'Nicht aktualisiert: Der Rechner hat nicht geantwortet.',
  'machines.updateResult.unauthorized': 'Der Rechner hat sein Token abgelehnt.',
  'machines.updateResult.unsupported':
    'pi-web ist dort zu alt, um von hier aus aktualisiert zu werden. Aktualisiere es auf dem betreffenden Rechner.',
  'machines.updateResult.removed': 'Nicht aktualisiert: Der Rechner wurde aus der Liste entfernt.',
  'machines.updateResult.dev_build': 'Nicht aktualisiert: Dort läuft ein Entwicklungs-Build.',
  'machines.updateResult.check_failed':
    'Nicht aktualisiert: Der Rechner konnte nicht nach Updates suchen.',
  'machines.updateResult.sessions_running':
    'Nicht aktualisiert: Inzwischen wurde dort eine Sitzung gestartet. Aktualisiere erneut, um sie zu beenden.',
  'machines.updateResult.sessions_running_installed':
    '{version} ist installiert, aber pi-web wurde nicht neu gestartet: Inzwischen wurde dort eine Sitzung gestartet. Aktualisiere erneut, um sie zu beenden.',
  'machines.updateResult.terminal_opened':
    'Nicht aktualisiert: Dort wurde inzwischen ein Terminal geöffnet. Aktualisiere erneut, um es zu beenden.',
  'machines.updateResult.terminal_opened_installed':
    '{version} ist installiert, aber pi-web wurde nicht neu gestartet: Dort wurde inzwischen ein Terminal geöffnet. Aktualisiere erneut, um es zu beenden.',
  'machines.updateResult.install_failed': 'Das Update konnte nicht installiert werden.',
  'machines.updateResult.too_slow':
    'Nicht aktualisiert: Der Download hat länger als 5 Minuten gedauert und wurde abgebrochen. Die bisherige Version läuft weiter. Versuche es erneut.',
  'machines.updateResult.connection_lost':
    'Die Verbindung wurde während des Updates unterbrochen. Möglicherweise ist die neue Version installiert, aber pi-web wurde nicht neu gestartet.',
  'machines.updateResult.restart_failed':
    '{version} ist installiert, aber der Neustart ist fehlgeschlagen.',
  'machines.updateResult.not_restarted':
    '{version} ist installiert, aber pi-web wurde nicht neu gestartet. Es läuft noch die alte Version.',
  'machines.updateResult.no_return':
    'pi-web ist nach dem Neustart nicht zurückgekehrt. Starte es auf dem betreffenden Rechner.',
  'machines.updateResult.old_version':
    'pi-web wurde neu gestartet, aber es läuft noch {current}. Möglicherweise ist dort eine weitere Kopie von pi-web installiert.',
  'machines.updateResult.rolled_back':
    '{version} ist nicht gestartet, daher ist die vorherige Version wieder aktiv.',
  'machines.updateResult.blocked':
    'Nicht aktualisiert: Ein früheres Update ist dort nicht abgeschlossen oder hat Dateien hinterlassen, die sich jemand ansehen muss. Starte pi-web dort neu und versuche es dann erneut.',
  'machines.updateResult.interrupted':
    'Das Update wurde unterbrochen, weil dieses pi-web beendet wurde. Suche nach Updates, um die dortige Version zu sehen.',
  'machines.updateResult.not_started':
    'Nicht aktualisiert, weil ein vorheriger Rechner fehlgeschlagen ist.',
  'machines.updateResult.other_release':
    'Nicht aktualisiert: npm auf dem betreffenden Rechner bietet eine andere Version an als erwartet.',
  'machines.updateLost':
    'Dieses pi-web ist nicht zurückgekehrt. Starte es auf seinem Rechner und lade dann die Seite neu.',

  // ── Updates that pi-web makes by itself at night ──
  // The switch of one computer. {from} and {until} are times such as 02:00.
  'autoUpdate.title': 'Automatisch aktualisieren',
  'autoUpdate.titleOn': 'pi-web auf {name} automatisch aktualisieren',
  'autoUpdate.hint':
    'Nachts zwischen {from} und {until} Uhr, wenn dieser Computer eingeschaltet ist und seit {minutes} Minuten nichts darauf gelaufen ist. Bei einer neuen Version wird zuerst {hours} Stunden gewartet.',
  'autoUpdate.byDefault': 'An, sofern du es nicht ausschaltest.',
  // The notice about it. {when} is a day and a time.
  'autoUpdate.toldHere': 'Du wurdest an diesem Computer am {when} informiert.',
  'autoUpdate.toldOnWebsite': 'Du wurdest auf der Website am {when} informiert.',
  'autoUpdate.onFromHere': 'An diesem Computer eingeschaltet am {when}.',
  'autoUpdate.onFromWebsite': 'Über die Website eingeschaltet am {when}.',
  'autoUpdate.offFromHere': 'An diesem Computer ausgeschaltet am {when}.',
  'autoUpdate.offFromWebsite': 'Über die Website ausgeschaltet am {when}.',
  'autoUpdate.saveFailed': 'Nicht geändert: {error}',
  // The notice, once, before the first such update. {name} is the computer.
  'autoUpdate.defaultTitle': 'pi-web aktualisiert sich nachts selbst',
  'autoUpdate.defaultTitleOn': 'pi-web auf {name} aktualisiert sich nachts selbst',
  'autoUpdate.defaultWhen':
    'Zwischen {from} und {until} Uhr, wenn auf dem Computer nichts läuft. pi-web startet dann neu. Das erste Update kommt frühestens 24 Stunden, nachdem du dies zum ersten Mal gesehen hast.',
  'autoUpdate.defaultOff':
    'Wenn du das nicht möchtest, schalte es hier aus oder jederzeit unter Einstellungen → Rechner → Automatisch aktualisieren.',
  'autoUpdate.switchOff': 'Ausschalten',
  // Why a computer cannot do it.
  'autoUpdate.problem.windows':
    'Unter Windows nicht verfügbar, weil pi-web dort nicht zur vorherigen Version zurückkehren kann, wenn eine neue Version nicht startet.',
  'autoUpdate.problem.noService':
    'Nicht verfügbar, weil pi-web auf diesem Computer von Hand gestartet wurde: Nach einem Update würde es nicht wieder gestartet. Führe /pi-web install in pi aus, um es als Dienst einzurichten.',
  'autoUpdate.problem.pinned':
    'Nicht verfügbar, weil die Einstellungen von pi pi-web auf eine Version festlegen. Führe auf diesem Computer einmal /pi-web update in pi aus, um das zu ändern.',
  'autoUpdate.problem.npmCommand':
    'Nicht verfügbar, weil pi auf diesem Computer einen anderen Paketmanager als npm verwendet.',
  'autoUpdate.problem.installedElsewhere':
    'Nicht verfügbar, weil pi-web auf diesem Computer in einem eigenen Ordner liegt. Aktualisiere es auf dem Weg, auf dem es installiert wurde.',
  'autoUpdate.problem.devBuild': 'Für einen Entwicklungs-Build nicht verfügbar.',
  'autoUpdate.problem.other':
    'Auf diesem Computer nicht verfügbar. Führe /pi-web update in pi aus, um den Grund zu sehen.',
  // The notice afterwards. {when} is a day and a time.
  'autoUpdate.done': 'pi-web hat sich auf {version} aktualisiert',
  // The same where a page shows several computers; {name} is the computer.
  'autoUpdate.doneOn': 'pi-web auf {name} hat sich auf {version} aktualisiert',
  'autoUpdate.failedOn': 'pi-web auf {name} konnte sich nicht auf {version} aktualisieren',
  'autoUpdate.doneWhen': 'Installiert am {when}, während nichts lief.',
  'autoUpdate.whatIsNew': 'Was ist neu',
  'autoUpdate.failed': 'pi-web konnte sich nicht auf {version} aktualisieren',
  'autoUpdate.tooSlow': 'Der Download dauerte länger als 5 Minuten und wurde abgebrochen.',
  'autoUpdate.blocked':
    'Ein früheres Update ist nicht abgeschlossen oder hat Dateien hinterlassen, die sich jemand ansehen muss. Starte pi-web neu und aktualisiere es dann von Hand.',
  'autoUpdate.neverQuiet':
    'In 3 Nächten wurde auf dem Computer etwas gestartet, bevor das Update bereit war.',
  'autoUpdate.otherRelease':
    'npm bietet auf diesem Computer eine andere Version an, zum Beispiel wegen einer Einstellung in .npmrc.',
  'autoUpdate.triedAgain':
    '{current} läuft weiter. Dieselbe Version wird in höchstens 3 Nächten versucht.',
  'autoUpdate.notTriedAgain':
    'Diese Version wird nicht noch einmal automatisch versucht, die nächste schon.',
  'autoUpdate.ok': 'OK',

  // ── Notifications of the device ──
  // Shown outside pi-web when AI agents finished. {count} is a number of sessions,
  // always 2 or more; {machine} is a computer's name.
  'notification.responseOne': 'Antwort bereit',
  'notification.responseMany': '{count} Antworten bereit',
  'notification.responseOnMachineOne': 'Antwort bereit auf {machine}',
  'notification.responseOnMachineMany': '{count} Antworten bereit auf {machine}',

  // ── Not found (404) ──
  'notFound.heading': 'Diese Seite ist verschwunden',
  'notFound.message': 'Selbst die Katze hat sie nicht gefunden. Zurück nach Hause.',
  'notFound.back': 'Zurück zu pi-web',
  'notFound.catAlt': 'Eine verwirrte Katze',
};
