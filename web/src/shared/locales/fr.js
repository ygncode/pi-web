// Français — machine-drafted; missing keys fall back to English (en.js).
export default {
  // ── Common ──
  'common.cancel': 'Annuler',
  'common.delete': 'Supprimer',
  'common.close': 'Fermer',
  'common.closeNamed': 'Fermer {name}',
  'common.add': 'Ajouter',
  'common.done': 'Terminé',
  'common.save': 'Enregistrer',
  'common.saved': 'Enregistré',
  'common.search': 'Rechercher...',
  'common.settings': 'Paramètres',
  'common.userDocs': 'Documentation utilisateur',
  'common.telegram': 'Telegram communautaire',
  'common.version': 'Version',
  'common.back': 'Retour',
  'common.copied': 'Copié',
  'common.copyFailed': 'Échec de la copie',

  // ── Start ──
  'start.failed': "pi-web n'a pas pu démarrer",
  'start.slow': "Cela prend plus de temps que d'habitude",
  'start.hint': 'Vérifiez la connexion, puis réessayez.',
  'start.loading': 'Le chargement est toujours en cours. Veuillez patienter.',
  'start.retry': 'Réessayer',

  // ── Sessions index ──
  'index.searchSessions': 'Rechercher des sessions...',
  'index.sessionsCount': '{count} sessions',
  'index.sessionCountOne': '1 session',
  'index.active': 'actives',
  'index.dateToday': "Aujourd'hui",
  'index.dateYesterday': 'Hier',
  'index.datePrevious7Days': '7 derniers jours',
  'index.datePrevious30Days': '30 derniers jours',
  'index.dateOlder': 'Plus anciennes',
  'index.newSession': 'Nouvelle session',
  'index.manageProjects': 'Gérer les projets',
  'index.startNewSession': 'Démarrer une nouvelle session',
  'index.sessionPathPlaceholder': '/chemin/vers/projet ou ~/projet',
  'index.manageProjectsTitle': 'Gérer les projets',
  'index.filterProjects': 'Filtrer les projets',
  'index.filterProjectsAllShown': 'Tous les projets sont affichés.',
  'index.searchProjects': 'Rechercher des projets…',
  'index.deselectAll': 'Tout désélectionner',
  'index.selectAll': 'Tout sélectionner',
  'index.registerFolder': 'Enregistrer un dossier',
  'index.loadingSessions': 'Chargement des sessions…',
  'index.noSessions': 'Aucune session à afficher',
  'index.noSessionsHint':
    'Activez des projets depuis le menu (⋯ → Gérer les projets) pour voir leurs sessions.',
  'index.noSessionsYet': 'Aucune session pour l’instant',
  'index.closeManageProjects': 'Fermer Gérer les projets',
  'index.noProjectsMatch': 'Aucun projet ne correspond à votre recherche.',
  'index.noProjectsFound': 'Aucun projet trouvé pour l’instant.',
  'index.removeProject': 'Supprimer',
  'index.enterPath': 'Please enter a path',
  'index.failedCreateSession': 'Failed to create session',
  'index.networkError': 'Network error',
  'index.failedLoadProjects': 'Failed to load projects',
  'index.failedUpdateProject': 'Échec de la mise à jour du projet',
  'index.failedRemoveProject': 'Échec de la suppression du projet',
  'index.filterOnDesc': 'Seuls les projets cochés apparaissent sur la page d’accueil.',
  'index.filterOffDesc': 'Tous les projets sont affichés. Activez pour n’afficher que ceux cochés.',

  // ── Insights ──
  // A page with statistics: how much pi was used on this computer. The four figures are
  // tokens, estimated cost, working time and sessions. 'insights.most' stands after the
  // highest value and says when that was: a date, a week, or a weekday and hour.
  // 'insights.others' is the last row of a list of models or projects.
  'insights.title': 'Statistiques',
  'insights.period': 'Période',
  'insights.days7': '7 jours',
  'insights.days30': '30 jours',
  'insights.days90': '90 jours',
  'insights.allTime': 'Depuis le début',
  'insights.figure': 'Donnée à afficher',
  'insights.tokens': 'Jetons',
  'insights.cost': 'Coût estimé',
  'insights.time': 'Temps de travail',
  'insights.sessions': 'Sessions',
  'insights.chart':
    '{figure} au fil du temps. Utilisez les touches fléchées pour lire chaque barre.',
  'insights.weekOf': 'Semaine du {date}',
  'insights.most': 'Maximum : {when}',
  'insights.tokensInput': 'Entrée',
  'insights.tokensOutput': 'Sortie',
  'insights.tokensCacheRead': 'Lecture du cache',
  'insights.tokensCacheWrite': 'Écriture du cache',
  'insights.costHint':
    'Ce que coûtent les modèles au tarif public de leur API. Avec un abonnement, vous ne payez pas ce montant.',
  'insights.timeHint':
    'Durée pendant laquelle pi a répondu et exécuté des outils. Les durées des sessions simultanées sont additionnées.',
  'insights.sessionsHint':
    'Sessions dans lesquelles pi a travaillé. Une même session peut compter sur plusieurs jours.',
  'insights.models': 'Modèles',
  'insights.unknownModel': 'Modèle inconnu',
  'insights.projects': 'Projets',
  'insights.others': '{count} autres',
  'insights.hours': 'Quand pi travaille',
  'insights.largestSessions': 'Sessions les plus volumineuses',
  'insights.machines': 'Machines',
  // Before the names of machines: 'Not in these totals: Laptop (Offline)'.
  'insights.missing': 'Non inclus dans ces totaux :',
  'insights.noAnswer': 'Aucune réponse',
  'insights.waiting': 'En attente de {names}',
  'insights.sourceAll':
    "Chaque machine compte ses propres sessions, y compris celles archivées, et n'envoie que des totaux et les noms des modèles. Aucune session, aucun projet.",
  'insights.loading': 'Lecture de vos sessions. La première fois peut prendre un moment.',
  'insights.failed': 'Impossible de faire le total de vos sessions : {error}',
  'insights.empty': "pi n'a pas été utilisé pendant cette période.",
  'insights.noPrice': 'pi ne connaît aucun prix pour les modèles utilisés pendant cette période.',
  'insights.noFigure': 'Les sessions de cette période ne l’indiquent pas.',
  'insights.unreadable': 'Non comptabilisées, car pi-web n’a pas pu les lire : {count}',
  'insights.source':
    'Calculé sur cet ordinateur à partir de ses fichiers de session, y compris ceux archivés.',

  // ── Schedules ──
  // A schedule starts pi with a prompt at set times. Each start is a "run".
  // 'schedules.runs' is a noun: the button that opens the list of past runs, no
  // command and no number. If the noun alone is unclear, say "Run history".
  // 'schedules.runNow' is the command. 'schedules.active' and 'schedules.paused'
  // describe one schedule.
  'schedules.navTitle': 'Planifications',
  'schedules.title': 'Planifications',
  'schedules.new': 'Nouvelle planification',
  'schedules.edit': 'Modifier',
  'schedules.delete': 'Supprimer',
  'schedules.backToSessions': 'Sessions',
  'schedules.loading': 'Chargement…',
  'schedules.emptyTitle': 'Aucune planification pour le moment',
  'schedules.emptyHint':
    'Créez une planification pour exécuter pi automatiquement selon une minuterie.',
  'schedules.active': 'Active',
  'schedules.paused': 'En pause',
  'schedules.next': 'Suivante',
  'schedules.last': 'Dernière',
  'schedules.runNow': 'Exécuter maintenant',
  'schedules.starting': 'Démarrage…',
  'schedules.pause': 'Mettre en pause',
  'schedules.resume': 'Reprendre',
  'schedules.runs': 'Exécutions',
  'schedules.noRuns': 'Aucune exécution pour le moment',
  'schedules.runError': 'Erreur',
  'schedules.openSession': 'Ouvrir la session',
  'schedules.runStarted': 'Démarrée…',
  'schedules.confirmDelete': 'Supprimer la planification « {name} » ?',
  'schedules.confirmDeleteMessage':
    "La planification et son historique d'exécutions sont supprimés. Les sessions déjà créées sont conservées. Cette action est irréversible.",
  'schedules.editorTitle': 'Éditeur de planification',
  'schedules.editTitle': 'Modifier la planification',
  'schedules.saving': 'Enregistrement…',
  'schedules.deleting': 'Suppression…',
  'schedules.fieldName': 'Nom',
  'schedules.namePlaceholder': 'Résumé quotidien du standup',
  'schedules.fieldInstructions': 'Instructions',
  'schedules.instructionsPlaceholder': 'Que doit faire pi à chaque exécution ?',
  'schedules.fieldProject': 'Répertoire du projet',
  'schedules.projectPlaceholder': '/chemin/vers/projet (par défaut : home)',
  'schedules.fieldModel': 'Modèle',
  'schedules.modelDefault': 'Par défaut (pi choisit)',
  'schedules.modelClear': 'Effacer',
  'schedules.modelSearch': 'Rechercher des modèles…',
  'schedules.modelNone': 'Aucun modèle correspondant',
  'schedules.fieldThinking': 'Niveau de réflexion',
  'schedules.thinkingDefault': 'Par défaut',
  'schedules.fieldFrequency': 'Fréquence',
  'schedules.fieldMinute': 'Minute (0–59)',
  'schedules.fieldTime': 'Heure',
  'schedules.fieldWeekday': 'Jour de la semaine',
  'schedules.fieldCron': 'Expression cron',
  'schedules.cronHint': 'cron standard à 5 champs : minute heure jour mois jour-de-la-semaine',
  'schedules.fieldTimezone': 'Fuseau horaire',
  'schedules.fieldEnabled': 'Activée',
  'schedules.errNameRequired': 'Le nom est obligatoire',
  'schedules.errInstructionsRequired': 'Les instructions sont obligatoires',
  'schedules.errCronRequired': 'Une expression cron est requise',
  'schedules.freq_manual': 'Manuel uniquement',
  'schedules.freq_hourly': 'Toutes les heures',
  'schedules.freq_daily': 'Quotidienne',
  'schedules.freq_weekdays': 'Jours ouvrés',
  'schedules.freq_weekly': 'Hebdomadaire',
  'schedules.freq_custom': 'Personnalisée (cron)',
  'schedules.freqManual': 'Manuel uniquement',
  'schedules.freqHourlyAt': 'Toutes les heures à :{minute}',
  'schedules.freqDailyAt': 'Tous les jours à {time}',
  'schedules.freqWeekdaysAt': 'Les jours ouvrés à {time}',
  'schedules.freqWeeklyAt': '{day} à {time}',
  'schedules.weekday0': 'Dimanche',
  'schedules.weekday1': 'Lundi',
  'schedules.weekday2': 'Mardi',
  'schedules.weekday3': 'Mercredi',
  'schedules.weekday4': 'Jeudi',
  'schedules.weekday5': 'Vendredi',
  'schedules.weekday6': 'Samedi',

  // ── Command palette ──
  'palette.listSessions': 'Lister les sessions',
  'palette.closeSearch': 'Fermer la recherche',
  'palette.actions': 'Actions',
  'palette.newSession': 'Nouvelle session',
  'palette.noSessionsFound': 'Aucune session trouvée',
  'palette.failedLoadSessions': 'Impossible de charger les sessions',

  // ── Session viewer ──
  'session.back': 'Sessions',
  'session.toggleTree': 'Basculer l’arbre de session',
  'session.new': 'Nouveau',
  'session.thinking': 'Réflexion',
  'session.newSession': 'Démarrer une nouvelle session',
  // The name of a session without a message, which has no other yet.
  'session.unnamed': 'Nouvelle session',
  'session.toggleScratchpad': 'Basculer le bloc-notes',
  'session.actions': 'Actions de session',
  'session.activityView': 'Activité',
  'session.activityViewTitle': 'Activer ou désactiver la vue Activité ({key})',
  'session.activityViewHelp': '{key} activer/désactiver la vue Activité',
  'session.loading': 'Chargement de la session…',
  'session.notFound': 'Session introuvable',
  'session.loadFailed': 'Échec du chargement de la session',
  'session.missingId': 'Identifiant de session manquant',
  'session.backToSessions': 'Retour aux sessions',
  'session.hideSidebar': 'Masquer la barre latérale',
  'session.closeTree': 'Fermer l’arbre de session',
  'session.closeSidebar': 'Fermer la barre latérale',
  'session.sidebarTabs': 'Barre latérale de session',
  'session.projectsTab': 'Projets',
  'session.sessionsTab': 'Sessions',
  'session.outlineTab': 'Plan',
  'session.projectsStatus': '{loaded} / {total} projets',
  'session.searchProjectSessions': 'Rechercher dans les sessions du projet…',
  'session.sessionsPageStatus': '{start}–{end} / {total} sessions',
  'session.previousSessionsPage': 'Page de sessions précédente',
  'session.nextSessionsPage': 'Page de sessions suivante',
  'session.currentProject': 'Projet actuel',
  'session.browsingProject': 'Projet consulté',
  'session.switchProject': 'Changer de projet',
  'session.loadingProjects': 'Chargement des projets…',
  'session.projectActive': 'Le projet a une session active',
  'session.runFinishedUnseen': 'Terminé — ouvrir pour vérifier',
  'session.projectSessions': 'Sessions de {project}',
  'swarm.questions': 'Questions des sessions démarrées par celle-ci',
  'swarm.position': '{position} sur {count}',
  'swarm.recommends': 'pi recommande',
  'swarm.ownWords': 'Répondre avec vos propres mots',
  'swarm.yourAnswer': 'Votre réponse',
  'swarm.sendAnswer': 'Envoyer',
  'swarm.answerSent': 'Envoyé à {name}',
  'swarm.alreadyAnswered': 'Cette question a déjà reçu une réponse',
  'swarm.answerFailed': "Votre réponse n'a pas été envoyée : {error}",
  'swarm.title': 'Essaim',
  'swarm.new': 'Nouvel essaim',
  'swarm.tooOld':
    'Le pi-web de cet ordinateur est trop ancien pour les essaims. Ceci est une session ordinaire.',
  'swarm.newHint':
    "Cette session dirige un essaim : elle peut démarrer d'autres sessions pour des parties du travail. Les règles correspondantes accompagnent votre premier message.",
  'swarm.readRules': 'Les lire ou les modifier',
  'swarm.rules': "Règles de l'essaim",
  'swarm.rulesLead': 'Règles pour la session principale',
  'swarm.rulesLeadHint':
    "Placées avant votre premier message dans un nouvel essaim. Une session qui en démarre une autre d'elle-même les reçoit aussi.",
  'swarm.rulesNode': "Règles pour les sessions qu'elle démarre",
  'swarm.rulesNodeHint': 'Placées avant la tâche de chaque session.',
  'swarm.rulesWords':
    "pi-web remplit {names}. Un essaim conserve les règles avec lesquelles il a commencé. Les limites s'appliquent quoi que dise le texte.",
  'swarm.rulesOriginal': "Revenir à l'original",
  'swarm.flowTooOld':
    "Le pi-web de cet ordinateur est trop ancien pour l'image. Mettez-le à jour pour voir où en sont les sessions.",
  'swarm.flow': "L'essaim en image",
  'swarm.showFlow': "Afficher l'essaim en image",
  'swarm.you': 'Vous',
  'swarm.stateNeeds': 'Vous attend',
  'swarm.stateWorking': 'En cours',
  'swarm.stateWaits': 'Attend ses sessions',
  'swarm.stateHeld': 'Attend une place',
  'swarm.stateFailed': 'Échec',
  'swarm.stateStopped': 'Arrêtée',
  'swarm.stateDone': 'Terminée',
  'swarm.done': '{count} terminées',
  'swarm.sessionsOf': '{count} sessions sur {max}',
  'swarm.pause': "Mettre l'essaim en pause",
  'swarm.resume': "Reprendre l'essaim",
  'swarm.paused': 'En pause',
  'swarm.stopAll': 'Arrêter toutes les sessions…',
  'swarm.stop': 'Tout arrêter',
  'swarm.stopNow': 'Arrêter maintenant',
  'swarm.stopTitle': 'Arrêter toutes les sessions de « {name} » ?',
  'swarm.stopMessage':
    "Celles qui sont au travail s'arrêtent immédiatement, même au milieu d'une commande, et rien ne démarre tant que vous n'avez pas repris l'essaim. Rien n'est supprimé. « Mettre l'essaim en pause » attend plutôt la fin de chaque étape.",
  'swarm.pausing': 'Mise en pause',
  'swarm.pausingWhy': "Celles-ci terminent l'étape en cours. Rien d'autre ne démarre.",
  'swarm.pausedSafe': 'En pause. Vous pouvez partir sans risque.',
  'swarm.pausedWhy': "Les messages attendent que vous repreniez l'essaim, les vôtres aussi.",
  'swarm.pausedQuestions': "Questions pour vous : {count}. Répondez-y après avoir repris l'essaim.",
  'swarm.pauseTooOld':
    "Le pi-web de cet ordinateur est trop ancien pour cela. Rien n'a été mis en pause ni arrêté.",
  'swarm.pausedHere': 'En pause sur cet ordinateur',
  'swarm.pausedAway':
    "Les sessions sur d'autres machines continuent jusqu'à ce que vous les arrêtiez.",
  'swarm.pausedUnknown':
    'Celles-ci ne répondent pas et sont peut-être encore en train de travailler : {names}.',
  'swarm.stateIdle': 'Ne travaille pas',
  'swarm.stateOffline': 'La machine ne répond pas',
  'swarm.pausedJobs': "Programmes encore en cours d'exécution en arrière-plan : {count}.",
  'swarm.held': 'Attend de la place sur cet ordinateur',
  'swarm.heldTitle': 'En attente de place sur cet ordinateur',
  'swarm.noRoomRunning': "{have} sessions d'essaims sont au travail, et la limite est de {limit}.",
  'swarm.noRoomMemory': '{have} Go de mémoire sont libres, et il en faut {limit} Go.',
  'swarm.noRoomDisk': '{have} Go du disque sont libres, et il en faut {limit} Go.',
  'swarm.noRoomLoad': 'Le processeur est occupé : {have} par cœur, et la limite est de {limit}.',
  'swarm.lookedAt': 'Mesuré à {time}.',
  'swarm.roomSoon': "Il y a de la place maintenant. Elles démarrent l'une après l'autre.",
  'swarm.startAnyway': 'Démarrer quand même',
  'swarm.limits': 'Quand cet ordinateur a de la place',
  'swarm.limitsHint':
    'Une session démarrée par une autre attend que toutes ces conditions soient remplies. 0 désactive une vérification.',
  'swarm.limitRunning': 'Sessions au travail en même temps, au maximum',
  'swarm.limitMemory': 'Mémoire libre en Go, au minimum',
  'swarm.limitDisk': 'Espace disque libre en Go, au minimum',
  'swarm.limitLoad': 'Charge du processeur par cœur, inférieure à',
  'swarm.reportsWait': 'Les rapports de cet essaim vous attendent',
  'swarm.reportsWaitWhy':
    'Les rapports ont lancé {runs} exécutions depuis votre dernier message dans cet essaim. En attente actuellement : {count}. Ils reprendront quand vous appuierez sur le bouton ou écrirez un message.',
  'swarm.goOn': 'Continuer',
  'swarm.reports': 'Rapports à la session principale…',
  'swarm.reportsTitle': 'Rapports à « {name} »',
  'swarm.reportsOn':
    "Activé : quand une session de cet essaim se termine, sa dernière réponse est envoyée à la session qui l'a démarrée. Chaque rapport déclenche une exécution de cette session, ce qui consomme des tokens. Une fois désactivé, un rapport déjà en attente arrive quand même.",
  'swarm.reportsOff':
    "Désactivé : personne n'est prévenu quand une session de cet essaim se termine. Avec les rapports activés, sa dernière réponse est transmise à la session qui l'a démarrée. Chaque rapport fait s'exécuter cette session une fois, ce qui consomme des tokens.",
  'swarm.reportsTurnOff': 'Désactiver',
  'swarm.reportsTurnOn': 'Activer',
  'swarm.lead': 'Dirige un essaim',
  'swarm.idleOne': '1 inactive',
  'swarm.idle': '{count} inactives',
  'session.searchOutline': 'Rechercher dans le plan…',
  'session.projectUnavailable': "Cette session n'a pas de répertoire de projet.",
  'session.noProjectSessions': 'Aucune session trouvée dans ce projet.',
  'session.noMatchingProjectSessions': 'Aucune session correspondante.',
  'session.filterDefault': 'Par défaut',
  'session.filterNoTools': 'Sans outils',
  'session.filterUser': 'Utilisateur',
  'session.filterLabeled': 'Étiquetés',
  'session.filterAll': 'Tout',
  'session.filterDefaultTitle': 'Masquer les entrées de paramètres',
  'session.filterNoToolsTitle': 'Par défaut moins les résultats d’outils',
  'session.filterUserTitle': 'Uniquement les messages utilisateur',
  'session.filterLabeledTitle': 'Uniquement les entrées étiquetées',
  'session.filterAllTitle': 'Tout afficher',
  'session.resizeTree': 'Redimensionner la barre de l’arbre de session',
  'session.labelEntry': 'Add or edit label',
  'session.copyMessage': 'Copier le message',
  'session.fromSession': 'Envoyé par la session « {name} »',
  'session.labelInput': 'Label',
  'session.removeLabel': 'Remove label',
  'session.labelPrompt': 'Label (empty to remove):',
  'session.confirmForkTitle': 'Créer un embranchement à partir de ce message ?',
  'session.confirmForkMessage':
    "Une nouvelle session s'ouvre avec la conversation jusqu'à ce message inclus. Cette session reste inchangée.",
  'session.earlierMessages': 'Messages précédents',
  'session.showingLatestMessages': 'Affichage des {shown} derniers messages sur {total}.',
  'session.loadEarlierCount': 'Charger {count} précédents',
  'session.loadingEarlier': 'Chargement…',
  'session.loadEarlierFailed': 'Échec du chargement : {error}',
  'session.outlineLoadFailed': 'Impossible de charger ces messages : {error}',
  'session.labelSaveFailed': 'Failed to save label',
  'session.labelBlocked':
    'pi est encore en train d’écrire. Définissez le libellé une fois qu’il aura terminé.',

  // ── Session command menu ──
  'menu.searchSessions': 'Rechercher des sessions',
  'menu.rename': 'Renommer',
  'menu.fork': 'Dupliquer',
  'menu.clone': 'Cloner',
  'menu.resumeTerminal': 'Reprendre dans le terminal',
  'menu.diff': 'Différences',
  'menu.modelUsage': 'Utilisation du modèle',
  'menu.renamePrompt': 'Renommer la session',
  'menu.renamed': 'Renommée',
  'menu.forkFailed': 'Échec de la duplication',
  'menu.noUserMessagesToFork': 'Aucun message utilisateur à dupliquer',
  'menu.loadMessagesFailed': 'Échec du chargement des messages',
  'menu.cloneFailed': 'Échec du clonage',
  'menu.notImplemented': 'Pas encore implémenté',

  // ── Sidebar row actions + archive ──
  'sidebar.archive': 'Archiver',
  'sidebar.archiveAction': 'Archiver',
  'sidebar.unarchive': 'Désarchiver',
  'sidebar.rename': 'Renommer',
  'sidebar.delete': 'Supprimer…',
  'sidebar.moreActions': "Plus d'actions",
  'sidebar.archived': 'Archivé',
  'sidebar.unarchived': "Restauré depuis l'archive",
  'sidebar.deleted': 'Supprimé',
  'sidebar.actionFailed': "Échec de l'action",
  'sidebar.someFailed': "{failed} sessions sur {total} n'ont pas pu être modifiées",
  'sidebar.confirmDeleteTitle': 'Supprimer « {name} » ?',
  'sidebar.confirmDeleteSession':
    'La session et toute sa conversation sont définitivement supprimées. Cette action est irréversible.',
  'sidebar.confirmDeleteProject':
    'Toutes les sessions de ce projet sont définitivement supprimées. Cette action est irréversible.',
  'sidebar.archiveLoading': "Chargement de l'archive…",
  'sidebar.archiveLoadFailed': "Échec du chargement de l'archive",
  'sidebar.archiveEmpty': "Rien n'est encore archivé.",
  'sidebar.noProject': '(aucun projet)',

  // ── Diff review modal ──
  'diff.title': 'Diff',
  'diff.loading': 'Chargement du diff…',
  'diff.timeout': 'Délai du diff dépassé — veuillez réessayer.',
  'diff.empty': 'Aucune modification non validée',
  'diff.notRepo': "Ce n'est pas un dépôt git",
  'diff.changes': 'Modifications',
  'diff.split': 'Deux colonnes',
  'diff.unified': 'Une colonne',
  'diff.more': 'Plus',
  'diff.commentPlaceholder': 'Laisser un commentaire…',
  'diff.save': 'Enregistrer',
  'diff.cancel': 'Annuler',
  'diff.delete': 'Supprimer',
  'diff.edit': 'Modifier',
  'diff.sendOne': 'Envoyer 1 commentaire',
  'diff.sendMany': 'Envoyer {count} commentaires',
  'diff.reviewSubmitted': 'Revue ajoutée au chat',
  'diff.saveFailed': "Échec de l'enregistrement du commentaire",
  'diff.savingComment': 'Enregistrement du commentaire…',
  'diff.line': 'Ligne {line}',
  'diff.lines': 'Lignes {start} à {end}',
  // Beside the line numbers of a comment on the version before the change.
  'diff.oldVersion': 'avant la modification',
  'diff.draft': 'Brouillon',
  'diff.finishDrafts': "Enregistrez ou annulez d'abord votre brouillon",
  'diff.commentsFailed': 'Impossible de charger vos commentaires enregistrés.',
  'diff.savedComments': 'Commentaires enregistrés',
  'diff.strandedComments': 'Commentaires hors des modifications ({count})',
  'diff.truncated': 'Le diff est trop volumineux pour afficher tous les fichiers modifiés.',
  'diff.explainFile': 'Expliquer le fichier',
  'diff.explainLines': 'Expliquer les lignes marquées',
  'diff.explainHint':
    "Marquez des numéros de ligne pour expliquer une partie d'un fichier. Expliquer envoie du code au modèle.",
  'diff.explainSends': 'Expliquer envoie du code au modèle.',
  'diff.explanation': 'Explication',
  'diff.lineExplanation': 'Explication des lignes marquées',
  'diff.explaining': 'Interrogation du modèle…',
  'diff.explainTooLarge':
    'Trop de code à expliquer en une seule fois. Marquez moins de lignes et réessayez.',
  'diff.explainUnavailable':
    'Cette sélection ne contient pas de texte, ou le fichier contient peut-être des secrets.',
  'diff.showExplanation': "Afficher l'explication",
  'diff.explainFailed':
    "Impossible d'obtenir une explication. Vous pouvez réessayer ou changer de modèle dans les Paramètres.",
  'diff.explanationStale': 'Le diff a changé depuis la création de cette explication.',
  // Between two changes. A click shows these lines.
  'diff.unchangedLine': '1 ligne inchangée',
  'diff.unchangedLines': '{count} lignes inchangées',
  'diff.unfold': 'Afficher ces lignes',
  'diff.unfoldChanged': 'Ce fichier a été modifié entre-temps. Fermez la fenêtre et rouvrez-la.',
  'diff.unfoldFailed': 'Les autres lignes de ce fichier ne peuvent pas être affichées.',
  'diff.collapseAll': 'Tout réduire',
  'diff.expandAll': 'Tout développer',
  'diff.collapseFile': 'Réduire le fichier',
  'diff.expandFile': 'Développer le fichier',
  'diff.allInOne': 'Tous les fichiers sur une seule page',
  'diff.files': 'Fichiers modifiés',
  // "Seen" marks a file the user has finished reading.
  'diff.seenCount': '{seen} sur {total} vus',
  'diff.lessImportant': 'Probablement moins important',
  'diff.markSeen': 'Vu : {file}',
  'diff.commentCount': 'Commentaires : {count}',
  'diff.backToList': 'Retour à la liste',
  'diff.previousFile': 'Fichier précédent',
  'diff.nextFile': 'Fichier suivant',
  'diff.seenNext': 'Vu, fichier suivant',
  'diff.done': 'Terminé',
  'diff.markAsSeen': 'Marquer comme vu',
  'diff.markAsNotSeen': 'Marquer comme non vu',
  'diff.nextChange': 'Modification suivante',
  'diff.previousChange': 'Modification précédente',
  'diff.changePosition': 'Modification {current} sur {total}',
  // What happened to the file.
  'diff.typeChanged': 'Modifié',
  'diff.typeNew': 'Nouveau',
  'diff.typeDeleted': 'Supprimé',
  'diff.typeRenamed': 'Renommé',
  'diff.renamedOnly': 'Renommé depuis {path}. Le contenu est identique.',
  'diff.nowExecutable':
    'Le contenu est identique, mais le fichier peut désormais être exécuté comme un programme.',
  'diff.notExecutable':
    'Le contenu est identique, mais le fichier ne peut plus être exécuté comme un programme.',
  'diff.noText': "Ce fichier est binaire ou vide, il n'y a donc aucun texte à afficher.",

  // ── Terminal ──
  'terminal.title': 'Terminal',
  'terminal.tab': 'Shell {number}',
  'terminal.new': 'Nouveau terminal',
  'terminal.end': 'Arrêter le terminal',
  'terminal.endTitle': 'Arrêter le shell {number} ?',
  'terminal.endMessage': 'Cela arrête le shell et le programme qui s’y exécute.',
  'terminal.endFailed': 'Impossible d’arrêter le terminal : {error}',
  'terminal.hide': 'Masquer le terminal (il continue de fonctionner)',
  'terminal.maximize': 'Pleine taille',
  'terminal.restore': 'Réduire',
  'terminal.resize': 'Redimensionner le terminal',
  'terminal.addToChat': 'Ajouter au chat',
  'terminal.selectHint': 'Appuyez longuement sur un mot pour sélectionner du texte.',
  'terminal.copy': 'Copier',
  'terminal.paste': 'Coller',
  'terminal.pasteBlocked': 'Le navigateur n’a pas autorisé la lecture du presse-papiers.',
  'terminal.keys': 'Touches supplémentaires',
  'terminal.left': 'Flèche gauche',
  'terminal.right': 'Flèche droite',
  'terminal.up': 'Flèche haut',
  'terminal.down': 'Flèche bas',
  'terminal.empty': 'Aucun terminal n’est en cours d’exécution dans {folder}.',
  'terminal.noOutput': 'Aucune sortie pour l’instant.',
  'terminal.reconnecting': 'Connexion perdue. Reconnexion…',
  'terminal.otherWindow': 'Dimensionné pour une autre fenêtre.',
  'terminal.useThisSize': 'Adapter à cette fenêtre',
  'terminal.endedAway': 'Ce terminal est terminé.',
  'terminal.endedEarly': 'Le shell s’est arrêté juste après son démarrage (code {code}).',
  'terminal.loadFailed': 'Le terminal n’a pas pu être chargé.',
  'terminal.tryAgain': 'Réessayer',
  'terminal.startFailed': 'Impossible de démarrer un terminal : {error}',
  'terminal.noFolder': 'Le dossier {folder} n’existe pas.',
  'terminal.limit':
    '{count} terminaux sont en cours d’exécution, ce qui est la limite. Arrêtez-en un d’abord. Ils se trouvent dans : {folders}',
  'terminal.openLinkTitle': 'Ouvrir ce lien ?',
  'terminal.openLink': 'Ouvrir',

  // ── Right sidebar ──
  'sidebar.scratchpad': 'Bloc-notes',
  'sidebar.annotations': 'Annotations',
  'sidebar.artifacts': 'Artefacts',

  // Words inside the file editor (CodeMirror): its search panel and diff.
  'codeEditor.find': 'Rechercher',
  'codeEditor.replace': 'Remplacer',
  'codeEditor.next': 'suivant',
  'codeEditor.previous': 'précédent',
  'codeEditor.all': 'tout',
  'codeEditor.matchCase': 'respecter la casse',
  'codeEditor.regexp': 'expr. régulière',
  'codeEditor.byWord': 'mot entier',
  'codeEditor.replaceOne': 'remplacer',
  'codeEditor.replaceAll': 'tout remplacer',
  'codeEditor.close': 'fermer',
  'codeEditor.goToLine': 'Aller à la ligne',
  'codeEditor.go': 'aller',
  'codeEditor.currentMatch': 'correspondance actuelle',
  'codeEditor.onLine': 'à la ligne',
  'codeEditor.replacedMatches': '{count} correspondances remplacées',
  'codeEditor.replacedMatchOnLine': 'correspondance remplacée à la ligne {line}',
  'codeEditor.unchangedLines': '{count} lignes inchangées',
  'codeEditor.moreLines': '{count} lignes de plus',
  'codeEditor.controlCharacter': 'Caractère de contrôle',
  'codeEditor.selectionDeleted': 'Sélection supprimée',
  'codeEditor.foldedCode': 'code replié',
  'codeEditor.unfold': 'déplier',
  'codeEditor.to': 'à',
  'projectFiles.title': 'Fichiers',
  'projectFiles.all': 'Tous les fichiers',
  'projectFiles.changes': 'Modifications',
  'projectFiles.changedFiles': 'Fichiers modifiés',
  'projectFiles.root': 'Dossier de la session',
  'projectFiles.search': 'Rechercher dans les noms et chemins de fichiers',
  'projectFiles.results': 'Résultats de la recherche',
  'projectFiles.ignored': 'Afficher les fichiers ignorés',
  'projectFiles.refresh': 'Actualiser les fichiers',
  'projectFiles.review': 'Examiner le diff',
  'projectFiles.preview': 'Contenu du fichier en lecture seule',
  'projectFiles.loading': 'Chargement des fichiers…',
  'projectFiles.limited':
    'Seuls certains fichiers sont affichés. Ouvrez un dossier ou affinez votre recherche.',
  'projectFiles.noMatches': 'Aucun fichier correspondant.',
  'projectFiles.emptyFolder': 'Aucun fichier à afficher dans ce dossier.',
  'projectFiles.emptyFile': 'Ce fichier est vide.',
  'projectFiles.listError': 'Impossible de lister les fichiers. Essayez d’actualiser.',
  'projectFiles.previewError':
    'Impossible d’ouvrir ce fichier. Il a peut-être été déplacé ou supprimé.',
  'projectFiles.deleted':
    'Ce fichier a été supprimé. Examinez le diff pour voir ce qui a été retiré.',
  'projectFiles.large': 'Les fichiers de plus de 1 Mio ne peuvent pas être prévisualisés.',
  'projectFiles.binary': 'Seuls les fichiers texte peuvent être affichés ici.',
  'projectFiles.sensitive':
    'Ce fichier peut contenir des identifiants, son contenu n’est donc pas affiché.',
  'projectFiles.modified': 'Modifié',
  'projectFiles.conflict': 'Conflit',
  'projectFiles.staged': 'Indexé',
  'projectFiles.unstaged': 'Non indexé',
  'projectFiles.editedHere': 'Modifié dans cette session',
  'projectFiles.edit': 'Modifier',
  'projectFiles.resumeEdit': 'Reprendre la modification',
  'projectFiles.editorInput': 'Contenu du fichier',
  'projectFiles.editUnchanged': 'Aucune modification non enregistrée',
  'projectFiles.drafts': 'Brouillons non enregistrés',
  'projectFiles.unsavedDraft': 'Brouillon non enregistré',
  'projectFiles.draftRestored': 'Brouillon restauré',
  'projectFiles.saving': 'Enregistrement…',
  'projectFiles.editSaved': 'Enregistré sur le disque',
  'projectFiles.changedAfterSave':
    'Ce fichier a de nouveau été modifié après l’enregistrement. Actualisez l’aperçu pour voir les modifications.',
  'projectFiles.saveError':
    'L’enregistrement n’a pas pu être confirmé. Votre texte est toujours ici.',
  'projectFiles.editTooLarge': 'Les fichiers de plus de 1 Mio ne peuvent pas être enregistrés.',
  'projectFiles.editUnavailable':
    'Ce fichier ne peut plus être enregistré ici. Vous pouvez toujours copier votre brouillon.',
  'projectFiles.draftUnavailable':
    'Ce navigateur n’a pas pu conserver votre brouillon. Enregistrez ou copiez votre texte avant de quitter.',
  'projectFiles.editConflict':
    'Le fichier a changé sur le disque. Votre brouillon est toujours ici.',
  'projectFiles.viewDisk': 'Voir la version du disque',
  'projectFiles.overwriteDisk': 'Écraser la version du disque',
  'projectFiles.discardDraft': 'Abandonner le brouillon',
  'projectFiles.confirmDiscard': 'Abandonner vos modifications non enregistrées de ce fichier ?',
  'projectFiles.manage': 'Gérer',
  'projectFiles.showAs': 'Afficher le fichier en',
  'projectFiles.tabEdit': 'Modifier',
  'projectFiles.tabCode': 'Code',
  'projectFiles.tabPreview': 'Aperçu',
  'projectFiles.tabChanges': 'Modifications',
  'projectFiles.indentMode': 'Indenter avec',
  'projectFiles.indentSpaces': 'Espaces : {size}',
  'projectFiles.indentTabs': 'Tabulations : {size}',
  'projectFiles.wrapMode': 'Retour à la ligne',
  'projectFiles.noWrap': 'Pas de retour à la ligne',
  'projectFiles.softWrap': 'Retour à la ligne automatique',
  'projectFiles.diffError': 'Impossible d’afficher les modifications.',
  'projectFiles.editorLoadError':
    'Impossible de charger l’éditeur. Vérifiez la connexion et appuyez à nouveau sur Modifier, ou rechargez la page si pi-web a été mis à jour.',
  'projectFiles.keyHint':
    '{save} enregistre. {tab} indente ; pour passer à la suite avec {tab}, appuyez d’abord sur {esc}, ou sur {focus} pour changer de zone.',
  'projectFiles.escapeArmed':
    'Appuyez sur {tab} pour quitter le texte, ou de nouveau sur {esc} pour fermer.',
  'projectFiles.newFile': 'Nouveau fichier',
  'projectFiles.newFolder': 'Nouveau dossier',
  'projectFiles.renameEntry': 'Renommer',
  'projectFiles.deleteEntry': 'Supprimer',
  'projectFiles.deleteFile': 'Supprimer le fichier',
  'projectFiles.deleteFolder': 'Supprimer le dossier',
  'projectFiles.deleteFileConfirm': 'Supprimer définitivement ce fichier ?',
  'projectFiles.deleteFolderConfirm': 'Supprimer définitivement ce dossier ?',
  'projectFiles.deleteEmptyOnly': 'Seuls les dossiers vides peuvent être supprimés.',
  'projectFiles.nameExists': 'Un fichier ou un dossier porte déjà ce nom.',
  'projectFiles.folderNotEmpty': 'Ce dossier n’est pas vide. Rien n’a été supprimé.',
  'projectFiles.entryChanged':
    'Cet élément a changé sur le disque. Fermez puis rouvrez Gérer pour réessayer.',
  'projectFiles.protectedFolder':
    'Ce dossier contient des éléments protégés ou n’a pas pu être vérifié entièrement.',
  'projectFiles.nameRefused': 'Ce nom ou ce chemin n’est pas autorisé dans Fichiers.',
  'projectFiles.actionUnsupported':
    'Ce système de fichiers ne prend pas en charge cette action de manière sûre.',
  'projectFiles.actionsOff': 'La modification dans Fichiers est désactivée sur cette machine.',
  'projectFiles.actionUnconfirmed':
    'Aucune réponse claire n’a été reçue, on ne sait donc pas si l’opération a été effectuée.',
  'projectFiles.actionUnconfirmedList': 'La liste montre ce qui s’y trouve maintenant.',
  'projectFiles.finishEntryDraft':
    'Enregistrez ou abandonnez vos brouillons ici avant de renommer ou de supprimer cet élément.',
  'projectFiles.action-create-file': '{path} créé',
  'projectFiles.action-create-folder': '{path} créé',
  'projectFiles.action-rename': 'Renommé en {path}',
  'projectFiles.action-delete': '{path} supprimé',
  'sidebar.howArtifactsWork': 'Comment fonctionnent les artefacts',
  'sidebar.expandPanel': 'Agrandir le panneau',
  'sidebar.hidePanel': 'Masquer le panneau',
  'sidebar.scratchpadPlaceholder': 'Écrivez des notes de projet, un bloc-notes, des tâches...',
  'sidebar.resizeScratchpad': 'Redimensionner la barre du bloc-notes',
  'scratchpad.edit': 'Modifier',
  'scratchpad.preview': 'Aperçu',
  'scratchpad.replaced':
    'Une ancienne page pi-web ou pi-web-ctl a écrasé du texte dans ces notes. Le texte a été conservé.',
  'scratchpad.replacedFailed': 'Impossible de le charger. Réessayez.',
  'scratchpad.showReplaced': 'Afficher le texte',
  'scratchpad.conflict':
    'Ces notes ont été modifiées ici et ailleurs en même temps. Les deux textes sont présents, entre des marques. Gardez ce que vous voulez et supprimez les marques.',

  // ── Activity view ──
  // What an AI agent did or is doing, as short labels without a subject: "Read
  // auth.js" is the past tense, not an instruction. {object} is a command, a file
  // name or a tool name and may stand anywhere. The phrases from
  // 'activity.commandsOne' to 'activity.toolUsesMany' are joined into one line
  // ("ran 4 commands, read 2 files"), so they start in lowercase.
  'activity.stepsTitle': 'Étapes',
  'activity.stepsEmpty':
    'Cliquez sur une ligne de travail de l’agent dans la discussion pour voir ses étapes.',
  'activity.working': 'En cours…',
  'activity.thought': 'Réflexion',
  'activity.running': 'Exécution de {object}',
  'activity.ran': 'A exécuté {object}',
  'activity.runningNothing': 'Exécution d’une commande',
  'activity.ranNothing': 'A exécuté une commande',
  'activity.searching': 'Recherche de {object}',
  'activity.searched': 'A recherché {object}',
  'activity.searchingNothing': 'Recherche',
  'activity.searchedNothing': 'A effectué une recherche',
  'activity.reading': 'Lecture de {object}',
  'activity.read': 'A lu {object}',
  'activity.readingNothing': 'Lecture d’un fichier',
  'activity.readNothing': 'A lu un fichier',
  'activity.editing': 'Modification de {object}',
  'activity.edited': 'A modifié {object}',
  'activity.editingNothing': 'Modification d’un fichier',
  'activity.editedNothing': 'A modifié un fichier',
  'activity.writing': 'Écriture de {object}',
  'activity.wrote': 'A écrit {object}',
  'activity.writingNothing': 'Écriture d’un fichier',
  'activity.wroteNothing': 'A écrit un fichier',
  'activity.listing': 'Listage de {object}',
  'activity.listed': 'A listé {object}',
  'activity.listingNothing': 'Listage d’un dossier',
  'activity.listedNothing': 'A listé un dossier',
  'activity.using': 'Utilisation de {object}',
  'activity.used': 'A utilisé {object}',
  'activity.commandsOne': 'a exécuté {count} commande',
  'activity.commandsMany': 'a exécuté {count} commandes',
  'activity.searchesOne': 'a effectué {count} recherche',
  'activity.searchesMany': 'a effectué {count} recherches',
  'activity.filesReadOne': 'a lu {count} fichier',
  'activity.filesReadMany': 'a lu {count} fichiers',
  'activity.filesEditedOne': 'a modifié {count} fichier',
  'activity.filesEditedMany': 'a modifié {count} fichiers',
  'activity.filesWrittenOne': 'a écrit {count} fichier',
  'activity.filesWrittenMany': 'a écrit {count} fichiers',
  'activity.foldersListedOne': 'a listé {count} dossier',
  'activity.foldersListedMany': 'a listé {count} dossiers',
  'activity.toolUsesOne': 'a utilisé {tool}',
  'activity.toolUsesMany': 'a utilisé {tool} {count} fois',
  'activity.join': '{first}, {next}',
  'activity.stepsOne': '{count} étape',
  'activity.stepsMany': '{count} étapes',
  'activity.failuresOne': '{count} échec',
  'activity.failuresMany': '{count} échecs',
  'activity.imagesOne': '{count} image',
  'activity.imagesMany': '{count} images',
  'activity.failed': 'échec',
  'activity.cancelled': 'annulé',
  'activity.interrupted': 'interrompu',
  'activity.noResult': 'aucun résultat',
  'activity.timedOut': 'délai dépassé',
  'activity.exitCode': 'code de sortie {code}',
  'activity.milliseconds': '{count} ms',
  'activity.seconds': '{count} s',
  'activity.minutes': '{minutes} min {seconds} s',
  'activity.hours': '{hours} h {minutes} min',
  'activity.command': 'Commande',
  'activity.input': 'Entrée',
  'activity.output': 'Sortie',
  'activity.content': 'Contenu',
  'activity.changes': 'Modifications',
  'activity.copyBlock': 'Copier {name}',
  'activity.showAll': 'Tout afficher',
  'activity.showAllLines': 'Afficher les {count} lignes',
  'activity.showLess': 'Afficher moins',
  'activity.copyLink': 'Copier le lien vers cette étape',
  'activity.fork': 'Forker la session à partir de cette étape',

  // ── Chat composer ──
  'composer.placeholder': 'Continuer cette session pi…',
  'composer.send': 'Envoyer',
  'composer.queueHint':
    'Mettre en file pour après la réponse en cours (Ctrl+Enter pour orienter maintenant)',
  'composer.removeQueued': 'Supprimer le message en file',
  'composer.queueActive': 'File',
  'composer.queuePaused': 'File en pause',
  'composer.queueQueuedCount': 'en file',
  'composer.queueSteeringCount': 'en cours',
  'composer.pause': 'Pause',
  'composer.resume': 'Reprendre',
  'composer.queuePauseHint': "Suspendre les messages en file jusqu'à la reprise",
  'composer.queueResumeHint':
    "Envoyer automatiquement les messages en file à la fin de l'exécution",
  'composer.queueAria': 'Messages en attente',
  'composer.steerTag': 'en cours',
  'composer.extensionStatus': 'Statut',
  'composer.extensionStatusAria': "Statut de l'extension",
  'composer.extensionStatusTitle': "Statut de l'extension",
  'composer.extensionStatusHint':
    "Lignes publiées par les extensions avec setStatus. Effacer masque une ligne jusqu'à ce que son texte change ; cela n'arrête pas le travail.",
  'composer.extensionStatusClear': 'Effacer',
  'composer.extensionStatusClearAll': 'Tout effacer',
  'composer.extensionStatusJustNow': 'maintenant',
  'composer.extensionStatusMinutes': '{count}min',
  'composer.extensionStatusHours': '{count} h',
  'composer.extensionStatusDays': '{count}j',
  'composer.queueNavigate': 'naviguer',
  'composer.queueEdit': 'modifier',
  'composer.queueDelete': 'supprimer',
  'composer.queueSendNow': 'envoyer maintenant',
  'composer.queueExit': 'quitter',
  'composer.queueImageCount': 'Images jointes : {count}',
  'composer.queuePauseFailed': 'Impossible de mettre la file en pause : {error}',
  'composer.queueResumeFailed': 'Impossible de reprendre la file : {error}',
  'composer.queueAddFailed': 'Impossible de mettre le message en file : {error}',
  'composer.queueSavedLocally': 'envoi automatique',
  'composer.queueSavedLocallyHint':
    'Les messages en file sont sauvegardés sur le serveur et envoyés automatiquement quand le worker est inactif, même si vous fermez le navigateur.',
  'composer.cancel': 'Annuler',
  'composer.idle': 'inactif',
  'composer.unavailable': 'indisponible',
  'composer.attachPhotos': 'Joindre des photos',
  'composer.attachmentText': 'Texte sélectionné',
  'composer.viewAttachment': 'Voir le texte sélectionné',
  'composer.removeAttachment': 'Supprimer la pièce jointe',
  'composer.expand': 'Agrandir l’éditeur',
  'composer.searchModels': 'Rechercher des modèles…',
  'composer.refreshModels': 'Recharger la liste des modèles depuis pi',
  'composer.noModels': "pi n'a aucun modèle prêt",
  'composer.noModelsHint':
    'Connectez-vous à un fournisseur avec /login dans pi. Si une extension ajoute vos modèles, vérifiez que pi-web trouve le programme dont elle a besoin (PATH dans ~/.config/pi-web/env) et que vous y êtes connecté. Rechargez ensuite cette liste.',
  'composer.switchModel': 'Changer de modèle',
  'composer.switchEffort': 'Changer l’effort',
  'composer.modelPlaceholder': 'Modèle',
  'composer.copyPath': 'Cliquer pour copier le chemin',
  'composer.focusShortcut': '{key} pour activer la saisie',
  'composer.cancelRunning': 'Annuler la réponse en cours',
  'composer.cancelExternalRun':
    "Cette session s'exécute en dehors de pi-web (par exemple dans un terminal). Arrêtez-la là-bas.",
  'composer.queuedBehindExternalRun':
    "Mis en file : cette session s'exécute dans un terminal. Votre message sera envoyé à la fin de cette exécution.",
  'composer.contextDetails': 'Cliquer pour les détails',
  'composer.contextUsageAria': 'Utilisation du contexte, afficher les détails',
  'composer.contextUnknownAfterCompaction':
    'La taille du contexte est inconnue juste après une compaction. Elle sera mesurée à nouveau à la prochaine réponse.',
  'composer.contextEstimatedAfterCompaction':
    'Environ {used} sur {limit} jetons après compaction (estimation de pi). Mesure à nouveau à la prochaine réponse.',
  'composer.compact': 'Compacter le contexte',
  'composer.compacting': 'Compaction en cours…',
  'composer.compactingStatus': 'compaction en cours',
  'composer.scheduleStartError': "Cette exécution planifiée n'a pas démarré : {error}",
  'composer.sendError': "pi n'a pas pris en compte le dernier message : {error}",
  'composer.jobLeft':
    "pi a été fermé après 2 heures sans activité, alors qu'une tâche en arrière-plan était encore en cours. La tâche peut se poursuivre, mais elle ne peut plus réveiller pi. Envoyez un message pour redémarrer pi.",
  'composer.compactStarted': 'Compaction du contexte…',
  'composer.compactDone': 'Contexte compacté',
  'composer.compactDoneWithSizes': 'Contexte compacté : {before} → ~{after} jetons',
  'composer.compactNothing': 'Rien à compacter pour le moment : cette session est trop courte',
  'composer.compactAlready': 'Déjà compacté : rien de nouveau depuis la dernière compaction',
  'composer.compactTimedOut': 'La compaction a pris trop de temps et a été arrêtée',
  'composer.compactCancelled': 'Compaction annulée',
  'composer.compactFailed': 'Échec de la compaction : {error}',
  'composer.compactNoDetail': 'aucun détail',
  'composer.compactBlockedRunning': 'Attendez la fin de la réponse en cours, puis compactez.',
  'composer.compactBlockedExternal':
    "Cette session s'exécute dans un terminal. Compactez-la depuis le terminal ou attendez la fin de l'exécution.",
  'composer.autoCompactDone': 'pi a compacté le contexte automatiquement',
  'composer.autoCompactDoneWithSizes':
    'pi a compacté le contexte automatiquement : {before} → ~{after} jetons',
  'composer.autoCompactFailed': 'Échec de la compaction automatique : {error}',
  'composer.compactCommandDescription':
    'Compacter le contexte. Ajoutez des instructions pour préciser ce que le résumé doit conserver.',
  'composer.compactNoImages':
    '/compact ne peut pas contenir d’images. Supprimez-les ou envoyez-les d’abord.',
  'composer.compactNoAttachments':
    '/compact ne peut pas inclure de texte sélectionné. Supprimez la pièce jointe ou envoyez-la d’abord.',
  'composer.compactAlreadyRunning':
    'Une compaction est déjà en cours. Réessayez lorsqu’elle sera terminée.',
  'composer.compactShortcutUnavailable':
    'Aucune utilisation du contexte à afficher pour le moment. Saisissez /compact pour compacter quand même.',
  'composer.cancelCompaction': 'Annuler la compaction',
  'composer.reloadCommandDescription':
    'Redémarrer pi pour cette session, avec ses serveurs MCP, extensions et skills actuels.',
  'composer.reloadNoAttachments':
    "/reload ne peut pas inclure de pièces jointes. Supprimez-les ou envoyez-les d'abord.",
  'composer.reloaded': 'Rechargé : cette session utilise maintenant les paramètres actuels de pi.',
  'composer.reloadBlocked': 'Attendez la fin de la réponse en cours, puis rechargez.',
  'command.mode': "S'exécute comme une commande.",
  'command.modeShared': 'pi verra la sortie avec votre prochain message.',
  'command.modeNotShared': 'pi ne la voit pas.',
  'command.sendAsMessage': 'Envoyer comme message',
  'command.messageMode': "S'envoie comme message. Rien n'est exécuté.",
  'command.changeToCommand': 'Changer en commande',
  'command.mayHaveRun':
    "Aucune réponse reçue. La commande a peut-être déjà été exécutée : vérifiez d'abord.",
  'command.run': 'Exécuter la commande',
  'command.status': 'commande en cours',
  'command.running': "En cours d'exécution…",
  'command.stop': 'Arrêter la commande',
  'command.stopShort': 'Arrêter',
  'command.stopping': 'Arrêt en cours…',
  'command.stopped': 'Arrêtée',
  'command.stoppedBeforeStart': "Arrêtée avant d'avoir démarré",
  'command.stopFailed': "Impossible d'arrêter la commande : {error}",
  'command.exitCode': 'Code de sortie {code}',
  'command.failed': "Impossible d'exécuter la commande : {error}",
  'command.noOutput': 'Aucune sortie',
  'command.notShared': 'pi ne voit pas ceci',
  'command.showEarlier': 'Afficher les lignes précédentes ({count})',
  'command.showAll': 'Afficher toute la sortie',
  'command.showLess': 'Afficher moins',
  'command.truncated': 'Seule la fin de la sortie a été conservée.',
  'command.truncatedWithPath':
    'Seule la fin de la sortie a été conservée. Sortie complète : {path}',
  'command.truncatedWithError':
    "Seule la fin de la sortie a été conservée. Le reste n'a pas pu être enregistré : {error}",
  'command.noAttachments':
    'Une commande ne peut pas contenir de pièces jointes. Retirez-les ou envoyez-la comme message.',
  'command.alreadyRunning': "Une commande est déjà en cours d'exécution. Arrêtez-la d'abord.",
  'command.blockedCompacting':
    'Le contexte est en cours de compactage. Exécutez la commande ensuite.',
  'command.blockedExternal':
    "Cette session est en cours d'exécution dans un terminal. Exécutez la commande là-bas, ou attendez la fin de cette exécution.",
  'command.needsUpdate':
    "Cette machine a besoin d'une version plus récente de pi-web pour exécuter des commandes. Mettez-le d'abord à jour.",
  'command.blocksThis':
    "Une commande est en cours d'exécution. Arrêtez-la ou attendez qu'elle se termine.",
  'composer.compactCannotCancel':
    "Cette version de pi ne peut pas annuler une compaction (pi 0.85.0 ou ultérieur est nécessaire). Elle se terminera d'elle-même.",
  'composer.queuedBehindCompaction':
    'En file : votre message sera envoyé à la fin de la compaction.',
  'composer.pathCopied': 'Chemin copié',
  'composer.stopNoAnswer':
    "Pas encore de réponse à la demande d'arrêt. Elle peut encore arriver. Fermer d'autres onglets pi-web peut aider.",
  'composer.machineOffline': 'Non envoyé : {name} est hors ligne. Votre texte est toujours ici.',
  'composer.draftWasBeingSent':
    "La connexion a été perdue pendant l'envoi de ce message. Vérifiez qu'il n'est pas arrivé avant de l'envoyer à nouveau.",
  'composer.draftImagesLost':
    "Images qui n'ont pas pu être conservées : {count}. Joignez-les à nouveau.",

  // ── Settings ──
  'settings.notSaved': 'Ceci n’a pas été enregistré. Seul ce navigateur l’utilise pour l’instant.',
  'settings.tooManyChanges':
    'Ceci n’a pas été enregistré : trop de modifications aujourd’hui. Seul ce navigateur l’utilise pour l’instant. Réessayez demain.',
  'settings.title': 'Paramètres',
  'settings.appearance': 'Apparence',
  'settings.theme': 'Thème',
  'settings.themeHint': 'S’applique à tous les navigateurs pointant vers cette instance.',
  'settings.greetings': 'Vœux saisonniers',
  'settings.greetingsHint':
    'Un petit mot les jours spéciaux, comme le Nouvel An. Affiché une seule fois, puis il s’efface.',
  'settings.themeDark': 'Sombre',
  'settings.themeLight': 'Clair',
  'settings.themeCustom': 'Personnalisé',
  'settings.userThemes': 'Vos thèmes',
  'settings.userThemesHint':
    'Ajoutez vos propres thèmes de couleurs. Chacun est un fichier CSS dans le dossier ci-dessous ; un fichier que vous y placez vous-même apparaît au prochain chargement d’une page.',
  'settings.userThemesEmpty': 'Vous n’avez pas encore de thèmes personnels.',
  'settings.userThemeAdd': 'Ajouter un thème',
  'settings.userThemeEditTitle': 'Modifier « {name} »',
  'settings.userThemeEdit': 'Modifier',
  'settings.userThemeEditNamed': 'Modifier {name}',
  'settings.userThemeRemove': 'Supprimer',
  'settings.userThemeRemoveNamed': 'Supprimer {name}',
  'settings.userThemeUse': 'Utiliser',
  'settings.userThemeUseNamed': 'Utiliser {name}',
  'settings.userThemeActive': 'Actif',
  'settings.userThemeName': 'Nom',
  'settings.userThemeNameHint':
    'Lettres minuscules, chiffres et traits d’union, 32 caractères maximum.',
  'settings.userThemeCss': 'CSS',
  'settings.userThemeCssHint':
    'Stylisez le sélecteur [data-theme="{name}"]. Tout paramètre que vous omettez conserve une valeur sombre par défaut.',
  'settings.userThemeConfirmRemove': 'Supprimer le thème « {name} » ?',
  'settings.userThemeConfirmRemoveMessage':
    'Son fichier CSS sera supprimé. Cette action est irréversible.',
  'settings.interfaceFont': 'Police de l’interface',
  'settings.interfaceFontHint': 'Police de l’interface de l’app : menus, listes, en-têtes.',
  'settings.contentFont': 'Police du contenu',
  'settings.contentFontHint':
    'Police pour le texte des messages. Le code utilise la police de code.',
  'settings.codeFont': 'Police du code',
  'settings.codeFontHint': 'Police pour le code, les commandes et la sortie des outils.',
  'settings.interfaceFontSize': 'Taille de police de l’interface',
  'settings.interfaceFontSizeHint': 'Taille du texte de l’interface (px).',
  'settings.contentFontSize': 'Taille de police du contenu',
  'settings.contentFontSizeHint': 'Taille du texte des messages (px).',
  'settings.fontBuiltIn': 'Intégrées',
  'settings.fontInstalled': 'Installées',
  'settings.fontDetectUnsupported':
    'Ce navigateur ne peut pas lister les polices installées. Utilisez Personnalisé…',
  'settings.fontDetectDenied':
    'Impossible de lire les polices installées (autorisation refusée). Utilisez Personnalisé…',
  'settings.fontActions': 'Actions',
  'settings.fontTheme': 'Celle du thème',
  'settings.fontMono': 'À chasse fixe',
  'settings.fontSystem': 'Système',
  'settings.fontSans': 'Sans-serif',
  'settings.fontSerif': 'Serif',
  'settings.fontDetect': 'Détecter les polices installées…',
  'settings.fontCustomOption': 'Personnalisée…',
  'settings.fontFamilyPlaceholder': 'Nom de la famille de police',

  'settings.language': 'Langue',
  'settings.languageHint': 'Langue de l’interface de l’app. La modifier recharge la page.',
  'settings.customLanguages': 'Langues personnalisées',
  'settings.customLanguagesHint':
    'Ajoutez ou remplacez des langues au format JSON — un tableau de { "code", "label", "strings": { … } }. Les clés manquantes utilisent l’anglais. Utilisez « Copier les clés anglaises » pour un modèle de départ, puis « Enregistrer et appliquer ».',
  'settings.copyEnglishKeys': 'Copier les clés anglaises',
  'settings.saveApply': 'Enregistrer et appliquer',

  'settings.sessionsList': 'Liste des sessions',
  'settings.spinnerStyle': 'Style d’indicateur',
  'settings.spinnerStyleHint': 'Animation affichée à côté des sessions en cours.',
  'settings.showBtw': 'Afficher les chats btw dans la liste',
  'settings.showBtwHint':
    'Inclure les chats jetables btw dans la liste des sessions. Masqués par défaut.',

  'settings.diffReview': 'Revue du diff',
  'settings.explanationModel': "Modèle d'explication",
  'settings.explanationModelHint':
    'Expliquer n’envoie les modifications affichées ou les lignes marquées que lorsque vous le demandez. Votre discussion n’est jamais envoyée.',
  'settings.explanationChatModel': 'Modèle du chat',
  'settings.sessionTitles': 'Titres de session',
  'settings.autoTitle': 'Générer les titres automatiquement',
  'settings.autoTitleHint':
    'Laissez pi-web nommer les sessions automatiquement à partir du premier message.',
  'settings.whenToTitle': 'Quand titrer',
  'settings.whenToTitleHint':
    'Titrer une session une fois, ou l’actualiser au fil des changements de sujet.',
  'settings.titleOnce': 'Une fois par session',
  'settings.titleEachTurn': 'À chaque nouveau message',
  'settings.titleModel': 'Modèle de titrage',
  'settings.titleModelHint':
    'L’intégré est une heuristique de mots gratuite et instantanée (sans IA). Choisissez un modèle pour des titres plus pertinents — un petit modèle rapide est idéal.',
  'settings.titleBuiltin': 'Heuristique intégrée (sans IA)',

  'settings.sessionDisplay': 'Affichage de session',
  'settings.activityView': 'Vue d’activité',
  'settings.activityViewHint':
    'Affiche chaque série de réflexions et d’appels d’outils sur une seule ligne dans la discussion. Cliquez sur la ligne pour voir les étapes.',
  'settings.activityViewNote':
    'Lorsque cette option est activée, les trois paramètres suivants sont sans effet.',
  'settings.thinkingExpanded': 'Afficher la réflexion par défaut',
  'settings.thinkingExpandedHint':
    'Lorsque activé, la réflexion du modèle est dépliée au chargement des sessions. Vous pouvez toujours la basculer par session depuis l’en-tête.',
  'settings.toolsVisible': 'Afficher les appels d’outils par défaut',
  'settings.toolsVisibleHint':
    'Lorsque désactivé, les appels d’outils et compactions sont masqués au chargement — pratique sur petits écrans.',
  'settings.toolOutputsExpanded': 'Déplier les sorties d’outils par défaut',
  'settings.toolOutputsExpandedHint':
    'Lorsque activé, les blocs de sortie d’outils sont chargés dépliés au lieu de repliés.',
  'settings.terminalLive': 'Afficher les exécutions de pi-web en direct dans le terminal',
  'settings.terminalLiveHint':
    'Quand une session est aussi ouverte dans un pi de terminal sur cette machine, afficher la réponse de pi-web en streaming au-dessus de sa zone de saisie. Prend effet la prochaine fois que le terminal ouvre la session.',

  'settings.filesEdit': 'Autoriser la modification dans Fichiers',
  'settings.filesEditHint':
    'Permet à l’onglet Fichiers d’enregistrer des fichiers texte dans les dossiers de session sur cette machine.',
  'settings.groupShared': 'Toutes les machines',
  'settings.groupPerMachine': 'Par machine',
  'settings.machineOptions': 'Autres options de la machine',
  'settings.machineUnavailable': 'Impossible de modifier ces paramètres pour le moment : {status}.',
  'settings.machineLoadFailed': 'Impossible de charger les paramètres depuis {name} : {error}',
  'settings.machineSaveFailed': 'Impossible d’enregistrer sur {name} : {error}',
  'settings.defaultModel': 'Modèle par défaut',
  'settings.defaultModelHint': 'Les nouvelles sessions sur cette machine démarrent avec ce modèle.',
  'settings.defaultThinking': 'Niveau de réflexion par défaut',
  'settings.defaultThinkingHint': 'Utilisé lorsque le modèle le prend en charge.',
  'settings.piDefault': 'valeur par défaut de pi',
  'settings.systemUsage': 'Afficher l’utilisation du CPU et de la mémoire',
  'settings.systemUsageHint':
    'Sous la zone de message pour la machine sur laquelle la session s’exécute, et dans la palette de recherche et le menu des machines pour chaque machine. Mise à jour toutes les 2 secondes.',
  'settings.systemUsageWebsiteHint':
    'Dans la palette de recherche et le menu des machines, pour chaque machine, tant que l’un d’eux est ouvert.',
  'settings.touchFocus': 'Activer le champ de message sur téléphones et tablettes',
  'settings.touchFocusHint':
    'Y place le curseur à l’ouverture d’une session. Le clavier peut alors masquer la discussion.',

  'usage.cpu': 'CPU',
  'usage.memory': 'MÉM',
  'usage.title': 'CPU et mémoire utilisés sur {name}',

  'settings.artifacts': 'Artefacts',
  'settings.showArtifacts': 'Afficher le panneau Artefacts',
  'settings.showArtifactsHint':
    'Affiche les fichiers écrits par l’agent et les blocs de code volumineux dans un onglet de la barre latérale droite. Lorsqu’il est désactivé, l’onglet est masqué.',
  'settings.includeFilter': 'Filtre d’inclusion',
  'settings.includeFilterHint':
    'Globs séparés par des virgules (par ex. *.md, *.html, artifacts/**). Seuls les fichiers correspondants sont affichés. Laissez vide pour tout afficher ; tout filtre masque aussi les extraits de code épars du chat.',

  'settings.terminal': 'Terminal dans le navigateur',
  'settings.terminalHint':
    'Un vrai shell dans le dossier d’une session, sur l’ordinateur où tourne ce pi-web. Il ne démarre que lorsque vous l’ouvrez. Désactiver cette option ferme tous les terminaux ouverts.',
  'settings.terminalAccessHint':
    'Toute personne ayant accès à ce pi-web peut l’utiliser. Les limites que vous avez définies dans pi ne s’y appliquent pas.',

  'settings.notifications': 'Notifications',
  'settings.notifyReady': 'Avertir quand une réponse est prête',
  'settings.notifyReadyHint': 'Émet un son et affiche une notification à la fin du chat.',
  'settings.notifyUnsupported': 'Ce navigateur ne peut pas afficher de notifications.',
  'settings.notifyBlocked': 'Ce navigateur bloque les notifications provenant de cette adresse.',
  'settings.notifyOffTitle': 'Désactiver les notifications sur tous les appareils ?',
  'settings.notifyOffMessage':
    'Tous vos appareils partagent ce paramètre. Pour les réactiver, utilisez un navigateur qui autorise les notifications.',
  'settings.notifyOffConfirm': 'Désactiver',
  'settings.notifyAllMachines':
    'Couvre toutes vos machines. Les notifications provenant des autres indiquent le nom de la machine.',
  // Adding pi-web to the home screen or dock of the device. In quotes: names of menu
  // entries of iOS and of Safari on a Mac; use the ones Apple uses in the language.
  'settings.installApp': 'Installer comme application',
  'settings.installAppHint': 'Sa propre icône et sa propre fenêtre, sans les barres du navigateur.',
  'settings.installAppButton': 'Installer',
  'settings.installAppShareMenu':
    'Touchez Partager, puis « Sur l’écran d’accueil ». Sur un iPhone ou un iPad, les notifications ne fonctionnent que dans l’application : activez-les depuis celle-ci.',
  'settings.installAppFileMenu':
    'Dans Safari, ouvrez le menu Fichier et choisissez « Ajouter au Dock » (macOS 14 ou version ultérieure).',
  'settings.doneSound': 'Son de fin',
  'settings.doneSoundHint': 'Son émis quand une réponse est prête.',

  'settings.catGatekeeper': 'Chat gardien',
  'settings.catEnable': 'Activer le chat gardien',
  'settings.catEnableHint': 'Un chat apparaît quand il est temps de se reposer.',
  'settings.catFocus': 'Temps de concentration (minutes)',
  'settings.catFocusHint': 'Travail ininterrompu avant l’apparition du chat.',
  'settings.catBreak': 'Temps de pause (minutes)',
  'settings.catBreakHint': 'Combien de temps le chat vous tient à l’écart.',
  'settings.catBedtime': 'Heure du coucher',
  'settings.catBedtimeHint': 'Quand le chat souhaite bonne nuit.',
  'settings.catWakeup': 'Heure du réveil',
  'settings.catWakeupHint': 'Quand le chat vous laisse revenir.',
  'settings.catSleep': 'Rappel de sommeil (minutes)',
  'settings.catSleepHint': 'Combien de temps le chat somnolent reste avant de verrouiller.',

  'telegram.title': 'Telegram',
  'telegram.intro':
    'Écrivez à pi depuis l’application Telegram. Vos messages arrivent ici dans une session dédiée, et les réponses reviennent dans la discussion.',
  'telegram.warning':
    'Toute personne pouvant utiliser votre compte Telegram pourra alors exécuter des commandes sur cet ordinateur. Activez d’abord la vérification en deux étapes dans Telegram. Telegram stocke les messages et peut les lire.',
  'telegram.stepBot':
    'Dans Telegram, ouvrez @BotFather et envoyez /newbot. N’utilisez ce bot pour rien d’autre.',
  'telegram.stepToken': 'Collez ci-dessous le jeton fourni par BotFather.',
  'telegram.stepPair':
    'Connectez ensuite votre propre compte. Le bot ne répond à personne d’autre.',
  'telegram.token': 'Jeton du bot',
  'telegram.tokenHint':
    'Il reste dans un fichier que seul votre utilisateur sur cet ordinateur peut lire, et n’est plus jamais affiché.',
  'telegram.folder': 'Dossier',
  'telegram.folderHint':
    'L’endroit où pi commence à travailler. Il est créé s’il n’existe pas. Cela n’empêche pas pi d’accéder aux autres dossiers.',
  'telegram.connect': 'Connecter le bot',
  'telegram.connecting': 'Connexion…',
  'telegram.stateOff': 'Désactivé',
  'telegram.stateOnline': 'Connecté',
  'telegram.stateOffline': 'Telegram est injoignable. Nouvelle tentative…',
  'telegram.stateConflict':
    'Un autre programme utilise ce bot, par exemple l’extension Telegram de pi. Utilisez un autre bot ici, ou arrêtez-le là-bas.',
  'telegram.stateToken':
    'Telegram n’accepte plus le jeton. Saisissez le nouveau fourni par @BotFather.',
  'telegram.stateFile':
    'Le fichier telegram.json est inutilisable. Il est endommagé, ou d’autres utilisateurs de cet ordinateur peuvent le lire. Configurez à nouveau le bot.',
  'telegram.stateNotHere':
    'Le bot ne peut pas fonctionner dans ce pi-web pour le moment. Redémarrez pi-web. Il ne fonctionne jamais sur le serveur de développement.',
  'telegram.switch': 'Utiliser le bot Telegram {name}',
  'telegram.pairName': 'Connecter votre compte Telegram',
  'telegram.pairHint': 'Le bot ne répond à personne tant que vous ne l’avez pas fait.',
  'telegram.pairStart': 'Afficher le lien',
  'telegram.pairOpen': 'Ouvrir Telegram',
  'telegram.pairSteps':
    'Ouvrez ce lien et appuyez sur Démarrer dans Telegram, ou envoyez ce code au bot. Il fonctionne une seule fois, pendant 10 minutes. Ne le partagez pas.',
  'telegram.pairWaiting': 'En attente de votre message…',
  'telegram.pairExpired': 'Le code a expiré.',
  'telegram.owner': 'Seul le compte {name} peut utiliser le bot',
  'telegram.ownerHint': 'Toute autre personne ne reçoit aucune réponse.',
  'telegram.unpair': 'Déconnecter le compte',
  'telegram.unpairTitle': 'Déconnecter {name} ?',
  'telegram.unpairMessage':
    'Le bot cesse de répondre à ce compte, et les messages encore en attente sont abandonnés. Ce que pi fait en ce moment se poursuit.',
  'telegram.openSession': 'Ouvrir la session',
  'telegram.change': 'Modifier',
  'telegram.newToken': 'Saisir un nouveau jeton',
  'telegram.remove': 'Supprimer le bot',
  'telegram.removeTitle': 'Supprimer le bot Telegram ?',
  'telegram.removeMessage':
    'Cela supprime le jeton de cet ordinateur. Les sessions sont conservées. Pour supprimer le bot lui-même, utilisez @BotFather dans Telegram.',
  'telegram.errorFolder': 'Saisissez un chemin complet, par exemple ~/pi-telegram.',
  'telegram.errorTokenForm': 'Ceci n’est pas un jeton. Un jeton ressemble à 123456789:AbC…',
  'telegram.errorToken': 'Telegram n’accepte pas ce jeton.',
  'telegram.errorWebhook':
    'Un autre programme reçoit les messages de ce bot. Créez un nouveau bot pour pi-web.',
  'telegram.errorUnreachable': 'Impossible de joindre Telegram. Réessayez.',
  'telegram.errorNotSaved': 'Impossible d’enregistrer cela sur l’ordinateur.',
  'telegram.errorGone': 'Cela a été modifié dans une autre fenêtre.',

  'previews.title': 'Aperçu',
  'previews.name': "Aperçu des applications en cours d'exécution",
  'previews.hint':
    "Ouvrez dans votre navigateur une application qui s'exécute sur le même ordinateur que pi-web, par exemple un serveur de développement.",
  'previews.access':
    "L'application s'ouvre sur tous vos appareils, mais uniquement au sein de votre réseau Tailscale et uniquement si vous êtes connecté à pi-web.",
  'previews.localOnly':
    "L'application s'ouvre uniquement sur cet ordinateur. Vos autres appareils nécessitent Tailscale et un jeton d'accès.",
  'previews.openNow': 'Ouverts actuellement',
  'previews.empty':
    "Aucun aperçu pour le moment. Saisissez le port sur lequel votre application s'exécute.",
  'previews.port': 'Port',
  'previews.add': 'Ajouter',
  'previews.untitled': 'Application sur le port {port}',
  'previews.running': "En cours d'exécution sur le port {port}",
  'previews.stopped': 'Arrêtée, port {port}',
  'previews.open': 'Ouvrir',
  'previews.openNamed': 'Ouvrir {name}',
  'previews.close': 'Fermer',
  'previews.closeNamed': 'Fermer {name}',
  'previews.closeAll': 'Tout fermer',
  'previews.choose': 'Application',
  'previews.another': 'Autre application…',
  'previews.reload': 'Recharger',
  'previews.newTab': 'Ouvrir dans un nouvel onglet',
  'previews.loading': 'Ouverture de {name}…',
  'previews.emptyTitle': "Affichez ici votre application en cours d'exécution",
  'previews.stoppedTitle': "{name} n'est pas en cours d'exécution",
  'previews.stoppedText':
    "Rien ne répond sur le port {port}. L'application s'affichera de nouveau ici dès qu'elle s'exécutera.",
  'previews.ask': 'Demander à pi de la démarrer',
  'previews.askText': "Démarre l'application sur le port {port}, s'il te plaît.",
  'previews.end': "Fermer l'aperçu",
  'previews.openPreview': "Ouvrir l'aperçu",
  'previews.grabbing':
    "{name} accaparait sans cesse le clavier, l'application n'est donc plus affichée.",
  'previews.showAgain': 'Afficher de nouveau',
  'previews.errorOff': 'Les aperçus sont désactivés.',
  'previews.errorBadPort': 'Saisissez un port compris entre 1 et 65535.',
  'previews.errorOwnPort': 'Ce port est celui de pi-web. Saisissez le port de votre application.',
  'previews.errorNoPort': "Trop d'aperçus sont ouverts. Fermez-en un d'abord.",
  'previews.errorAddress': "Tailscale n'a pas pu attribuer d'adresse à cette application : {error}",

  'settings.mcpServers': 'Serveurs MCP',
  'settings.mcpIntro':
    'Les serveurs Model Context Protocol donnent des outils supplémentaires à pi. Ce sont vos serveurs de niveau utilisateur, disponibles dans chaque projet.',
  'settings.mcpApplyHint':
    'Les modifications s’appliquent aux nouvelles sessions. Dans une session déjà en cours, envoyez /reload.',
  'settings.mcpConfigError':
    'Ce fichier ne peut pas être modifié ici tant qu’il n’a pas été corrigé à la main : {error}',
  'settings.mcpEmpty': 'Aucun serveur MCP pour l’instant.',
  'settings.mcpIncomplete': 'Aucune commande ni URL',
  'settings.mcpAdd': 'Ajouter un serveur',
  'settings.mcpAddTitle': 'Ajouter un serveur MCP',
  'settings.mcpEditTitle': 'Modifier « {name} »',
  'settings.mcpEdit': 'Modifier',
  'settings.mcpEditNamed': 'Modifier {name}',
  'settings.mcpRemove': 'Supprimer',
  'settings.mcpRemoveNamed': 'Supprimer {name}',
  'settings.mcpEnabled': 'Activé',
  'settings.mcpEnabledNamed': 'Activer {name}',
  'settings.mcpConfirmRemove': 'Supprimer le serveur MCP « {name} » ?',
  'settings.mcpConfirmRemoveMessage':
    'Son entrée est supprimée de mcp.json. Une connexion OAuth enregistrée pour lui est conservée.',
  'settings.mcpName': 'Nom',
  'settings.mcpNameHint': 'Lettres, chiffres, _ et - uniquement.',
  'settings.mcpTransport': 'Type',
  'settings.mcpTransportStdio': 'Commande locale (stdio)',
  'settings.mcpTransportHttp': 'URL distante (HTTP diffusé en continu)',
  'settings.mcpCommand': 'Commande',
  'settings.mcpCommandHint':
    'Un exécutable unique, pas une ligne de commande shell. Mettez les arguments ci-dessous.',
  'settings.mcpArgs': 'Arguments',
  'settings.mcpArgsHint': 'Un argument par ligne.',
  'settings.mcpEnv': 'Variables d’environnement',
  'settings.mcpHeaders': 'En-têtes',
  'settings.mcpPairsHint':
    'Une paire CLÉ=VALEUR par ligne. Utilisez ${NAME} pour lire une variable d’environnement. Les valeurs littérales enregistrées sont affichées sous forme de ******** ; laissez-les en place pour conserver la valeur.',
  'settings.mcpBadPair': 'CLÉ=VALEUR attendu, « {line} » reçu',
  'settings.mcpCwd': 'Répertoire de travail',
  'settings.mcpUrl': 'URL',
  'settings.mcpUrlHint':
    'Le point de terminaison HTTP diffusé en continu, se terminant souvent par /mcp. Les anciens points de terminaison SSE ne sont pas pris en charge.',
  'settings.mcpDescription': 'Description',
  'settings.mcpDescriptionHint':
    'Une phrase sur ce que propose le serveur. Aide pi à trouver ses outils.',
  'settings.mcpExposure': 'Exposition des outils',
  'settings.mcpExposureDefault': 'Par défaut (codemode)',
  'settings.mcpExposureHint':
    'codemode : appelé depuis les scripts. deferred : chargé par la recherche d’outils. direct : toujours déclaré au modèle. hidden : inaccessible.',
  'settings.mcpKeptFields':
    'Les autres paramètres de cette entrée sont conservés tels quels : {fields}',

  'settings.about': 'À propos',
  'settings.docs': 'Documentation',
  'settings.docsHint': 'Guides et documentation d’architecture de pi-web.',
  'settings.openDocs': 'Ouvrir la documentation',
  'settings.github': 'GitHub',
  'settings.githubHint': 'Si pi-web vous est utile, donnez une ⭐ au dépôt.',
  'settings.starGithub': 'Mettre une étoile sur GitHub',
  'settings.sponsor': 'Sponsoriser',
  'settings.sponsorHint':
    'Soutenez le développement continu de pi-web en sponsorisant le créateur.',
  'settings.becomeSponsor': 'Devenir sponsor',

  // ── Keyboard shortcuts modal ──
  'shortcuts.title': 'Raccourcis clavier',
  'shortcuts.searchPlaceholder': 'Rechercher des raccourcis...',
  'shortcuts.searchAria': 'Rechercher des raccourcis clavier',
  'shortcuts.empty': 'Aucun raccourci correspondant trouvé',
  'shortcuts.catGeneral': 'Général',
  'shortcuts.catComposer': 'Éditeur de chat',
  'shortcuts.catVim': 'Navigation Vim',
  'shortcuts.diffNote': 'Dans la fenêtre Diff',
  'shortcuts.scratchpadNote': 'Quand le bloc-notes est actif',
  'shortcuts.editNotes': 'Modifier le bloc-notes',
  'shortcuts.previewNotes': 'Afficher l’aperçu du bloc-notes',
  'shortcuts.vimNote': 'Quand le champ de chat n’est pas actif',
  'shortcuts.searchSessions': 'Rechercher des sessions',
  'shortcuts.toggleSidebar': 'Basculer la barre latérale (arbre)',
  'shortcuts.newSession': 'Nouvelle session',
  'shortcuts.toggleTheme': 'Basculer le thème (sombre/clair)',
  'shortcuts.toggleTerminal': 'Afficher/masquer le terminal',
  'shortcuts.toggleHelp': 'Basculer l’aide des raccourcis',
  'shortcuts.focusInput': 'Mettre le focus sur le champ de chat',
  'shortcuts.cycleThinking': 'Changer le mode de réflexion',
  'shortcuts.switchModel': 'Choisir/changer de modèle',
  'shortcuts.compact': 'Compacter le contexte (Enter pour confirmer)',
  'shortcuts.submit': 'Envoyer le message (mis en file pendant que pi travaille)',
  'shortcuts.steer': 'Orienter la réponse en cours',
  'shortcuts.scrollDown': 'Défiler vers le bas',
  'shortcuts.scrollUp': 'Défiler vers le haut',
  'shortcuts.scrollTop': 'Défiler en haut',
  'shortcuts.scrollBottom': 'Défiler en bas',
  'shortcuts.noteOutsideInput': 'Hors du champ',
  'shortcuts.noteInsideInput': 'Dans le champ',
  'shortcuts.noteInSearch': 'Dans la recherche de sessions',
  'shortcuts.openSettings': 'Ouvrir les paramètres',
  'shortcuts.catToggles': 'Afficher et masquer',
  'shortcuts.toggleActivity': 'Activer ou désactiver la vue Activité',
  'shortcuts.toggleThinking': 'Afficher ou masquer la réflexion',
  'shortcuts.toggleTools': 'Afficher ou masquer les appels d’outils',
  'shortcuts.toggleToolOutputs': 'Développer ou réduire la sortie des outils',
  'shortcuts.settingsHint':
    "Choisissez un raccourci, puis appuyez sur les nouvelles touches d'un clavier. Échap annule.",
  'shortcuts.loadFailed':
    'Vos raccourcis n’ont pas pu être chargés, ils ne peuvent donc pas être modifiés pour le moment.',
  'shortcuts.pressKeys': 'Appuyez sur des touches…',
  'shortcuts.change': '{action} : {keys}. Modifier le raccourci',
  'shortcuts.reset': '{action} : rétablir {keys}',
  'shortcuts.resetTo': 'Rétablir {keys}',
  'shortcuts.resetAll': 'Réinitialiser tous les raccourcis',
  'shortcuts.resetAllTitle': 'Réinitialiser tous les raccourcis ?',
  'shortcuts.resetAllMessage':
    'Tous les raccourcis que vous avez modifiés reprennent leur valeur par défaut.',
  'shortcuts.taken': '{keys} est déjà utilisé pour « {action} ».',
  'shortcuts.reserved': '{keys} est nécessaire pour autre chose. Choisissez d’autres touches.',
  'shortcuts.needsCommand': 'Maintenez {key} et appuyez sur une lettre, un chiffre ou un signe.',
  'shortcuts.needsSingleKey':
    'Appuyez sur une seule lettre, un seul chiffre ou un seul signe, sans Ctrl, ⌘ ni Alt.',
  'shortcuts.browserKeys':
    'Certains navigateurs se réservent des touches comme {example}. Si un raccourci ne fait rien, choisissez d’autres touches.',

  // ── Git footer (branch + PR actions) ──
  'git.createPr': 'Créer une PR',
  'git.createDraftPr': 'Créer une PR brouillon',
  'git.createPrManually': 'Créer une PR manuellement',
  'git.viewPr': 'Voir la PR',
  'git.mergePr': 'Fusionner la PR',
  'git.commitPush': 'Commit et push',
  'git.noRemote': 'Aucun dépôt distant GitHub configuré',
  'git.renameFailed': 'Échec du renommage',
  'git.currentBranch': 'Branche actuelle',
  'git.renameBranch': 'Renommer la branche',
  'git.newBranchName': 'Nom de la nouvelle branche',
  'git.moreActions': 'Plus d’actions git',

  // ── btw floating chat window ──
  'btw.newChat': 'Nouveau chat btw',
  'btw.new': 'nouveau',
  'btw.inputPlaceholder': 'Écrivez quelque chose...',
  'btw.working': 'En cours…',
  'btw.stop': 'Arrêter',
  'btw.emptyHasSession': 'Pas encore de messages — dites bonjour.',
  'btw.emptyNoSession': 'Écrivez un message pour démarrer un chat btw, ou appuyez sur « nouveau ».',

  // ── Files in the chat ──
  'files.enlarge': 'Agrandir {name}',
  'files.picture': 'Image {number}',
  'files.viewer': 'Image agrandie',
  'files.position': '{number} sur {count}',
  'files.previous': 'Image précédente',
  'files.next': 'Image suivante',
  'files.webPage': 'Page web',
  'files.document': 'Document',
  'files.showMore': 'Afficher {count} de plus',
  'files.loading': 'Chargement…',
  'files.missing': '{name} n’est plus là',
  'files.large': '{name} est trop volumineux pour être affiché ici',
  'files.sensitive': '{name} n’est pas affiché, car il peut contenir des données de connexion',
  'files.failed': '{name} ne peut pas être affiché dans ce navigateur',
  'files.unavailable': '{name} ne peut pas être affiché pour le moment',

  // ── Artifacts panel actions ──
  'artifact.copy': 'Copier',
  'artifact.copySource': 'Copier la source',
  'artifact.download': 'Télécharger',
  'artifact.preview': 'Aperçu',
  'artifact.runPreview': 'Lancer l’aperçu',
  'artifact.showSource': 'Afficher la source',
  'artifact.reload': 'Recharger le fichier',
  'artifact.pageEnded':
    'Cette page a été fermée après un certain temps et ne peut plus charger ses fichiers.',
  'artifact.openAgain': 'Rouvrir',
  'artifact.emptyHidden':
    '{count} {noun} masqué(s) par votre filtre — ajustez-le dans <a href="/settings">Paramètres</a>.',
  'artifact.emptyNone': 'Aucun artefact dans cette session pour le moment.',
  'artifact.nounOne': 'artefact',
  'artifact.nounMany': 'artefacts',
  'annotation.saveFailed': 'Note non enregistrée : {error}',
  'annotation.notSaved': "Cette note n'a pas été enregistrée.",
  'annotation.deleteFailed': 'Note non supprimée : {error}',
  'annotation.empty': 'Sélectionnez du texte dans un message ou un artefact pour ajouter une note.',
  'annotation.deleteNote': 'Supprimer la note',
  'annotation.sendNotesToPi': 'Envoyer {count} {noun} à pi',
  'annotation.noteOne': 'note',
  'annotation.noteMany': 'notes',
  'annotation.addNote': 'Ajouter une note',
  'annotation.addNotePlaceholder': 'Ajouter une note…',
  'annotation.cancel': 'Annuler',
  'annotation.saveNote': 'Enregistrer la note',
  'annotation.addToChat': 'Ajouter au chat',
  'annotation.comment': 'Annoter',

  // ── Artifacts help modal (HTML — rendered via {@html}) ──
  'artifactHelp.intro':
    'Les <strong>artefacts</strong> sont les fichiers que l’agent a écrits ou mentionnés et les blocs de code plus volumineux qu’il a partagés, extraits de la conversation pour que vous puissiez les trouver, les lire, les copier ou les télécharger au même endroit.',
  'artifactHelp.viewing':
    '<strong>Affichage.</strong> Choisissez-en un dans la liste, ou appuyez sur un fichier dans la discussion. Les fichiers HTML, SVG et Markdown s’ouvrent sous forme d’aperçu, et vous pouvez passer à la source. Une page web s’exécute avec les fichiers qui l’accompagnent, isolée de pi-web.',
  'artifactHelp.annotating':
    '<strong>Annotation.</strong> Sélectionnez du texte dans la source d’un artefact pour laisser une note. Vos notes se regroupent dans l’onglet <em>Annotations</em>, où vous pouvez y revenir ou les envoyer à l’agent.',
  'artifactHelp.upToDate':
    '<strong>Mise à jour.</strong> Les fichiers que l’agent <em>écrit</em> ou <em>modifie</em> se mettent à jour automatiquement, et les renommages ou suppressions simples (<code>mv</code>, <code>git mv</code>, <code>rm</code>) sont également suivis. Les fichiers HTML, SVG et Markdown sont lus depuis le disque : ils montrent donc ce qui s’y trouve actuellement. Pour les autres fichiers, vous voyez ce qu’indique la conversation : les modifications effectuées par d’autres commandes shell — comme <code>sed</code> ou les redirections de sortie — n’y figurent pas.',
  'artifactHelp.note':
    'Les artefacts font partie de la vue en direct uniquement et ne sont pas inclus dans les instantanés exportés.',

  // ── Version modal ──
  'version.unavailable': 'Les informations de version sont indisponibles.',
  'version.checkForUpdates': 'Rechercher des mises à jour',
  'version.checking': 'Vérification…',
  'version.couldNotCheck': 'Impossible de rechercher des mises à jour.',
  'version.devBuild': 'Vous exécutez une build de développement local.',
  'version.latestPublished': 'Dernière publiée : {version}',
  'version.devUpdateDisabled':
    'La mise à jour intégrée est désactivée ici pour ne pas écraser les modifications locales.',
  'version.updateAvailable': 'Mise à jour disponible :',
  'version.releaseNotes': 'notes de version',
  'version.updateRestart': 'Mettre à jour et redémarrer',
  'version.restart': 'Redémarrer',
  'version.confirmRestart': 'Redémarrer pi-web sur {name} ?',
  'version.installedSessionStarted':
    '{version} est installée, mais pi-web n’a pas été redémarré : une session a démarré entre-temps. Le redémarrage l’arrêtera.',
  'version.sessionsStopped': 'Sessions en cours qui seront arrêtées : {count}.',
  'version.sessionsUnknown':
    'Impossible de vérifier si des sessions sont en cours. Celles qui le sont seront arrêtées.',
  'version.terminalsEnded': 'Terminaux ouverts qui seront fermés : {count}.',
  'version.jobsMayEnd': 'Tâches en arrière-plan susceptibles d’être arrêtées : {count}.',
  'version.terminalsUnknown':
    'Impossible de vérifier si des terminaux sont ouverts. Ceux qui le sont seront fermés.',
  'version.terminalOpened':
    'Mise à jour non effectuée : un terminal a été ouvert entre-temps. Relancez la mise à jour pour le fermer.',
  'version.installedTerminalOpened':
    '{version} est installée, mais pi-web n’a pas été redémarré : un terminal a été ouvert entre-temps. Le redémarrage le fermera.',
  'version.noService':
    'pi-web ne s’exécute pas en tant que service. Après le redémarrage, il reste arrêté jusqu’à ce que vous le relanciez sur sa machine.',
  'version.serviceUnknown':
    'Si vous avez lancé pi-web à la main, il reste arrêté après le redémarrage jusqu’à ce que vous le relanciez sur sa machine.',
  'version.later': 'Plus tard',
  'version.lastChecked': 'Dernière vérification {when}.',
  'version.onLatest': 'Vous avez la dernière version.',
  'version.noReleaseNotes': 'Aucune note de version.',
  'version.installing': 'Installation de la mise à jour…',
  'version.restarting': 'Redémarrage du serveur…',
  'version.updateFailed': 'Échec de la mise à jour : {error}',
  'version.reconnecting': 'Reconnexion…',
  'version.serverNotBack': 'Le serveur n’est pas revenu. Rechargez la page manuellement.',

  // ── Custom-language editor (settings) ──
  'settings.copiedTemplate': 'Un modèle anglais a été copié dans le presse-papiers.',
  'settings.clipboardUnavailable':
    'Presse-papiers indisponible — le modèle a été inséré ci-dessous.',
  'settings.invalidJson': 'JSON invalide : {error}',
  'settings.languageSaveFailed':
    "Impossible d'enregistrer le paramètre de langue. Vérifiez la connexion et réessayez.",
  'settings.expectedArray': 'Un tableau d’objets { "code", "label", "strings" } était attendu.',

  // ── First-session onboarding ──
  'onboarding.title': 'Démarrez votre première session',
  'onboarding.intro':
    'Choisissez un dossier de projet et pi y démarre une session. pi-web ouvre toujours votre session la plus récente.',
  'onboarding.folderLabel': 'Dossier de projet',
  'onboarding.start': 'Démarrer la session',
  'onboarding.recentFolders': 'Dossiers récents',
  'onboarding.hint':
    'Les sessions que vous démarrez dans le terminal avec pi apparaissent ici aussi.',

  // ── Seasonal greetings ──
  'greeting.newYear.title': 'Bonne année {year} !',
  'greeting.newYear.message': 'Nous vous souhaitons une année de beau travail et de bon repos.',
  'greeting.dismissHint': 'Appuyez sur une touche ou touchez l’écran pour continuer',

  // ── The sign-in page (internal/ui/embedded/signin.html has the same English) ──
  'signIn.token.title': 'Se connecter',
  'signIn.token.lead':
    'Pour voir le jeton, saisissez {command} dans pi sur l’ordinateur qui exécute pi-web.',
  'signIn.token.label': 'Jeton d’accès',
  'signIn.token.wrong': 'Jeton d’accès non valide.',
  'signIn.token.submit': 'Continuer',
  'signIn.email.title': 'Se connecter',
  'signIn.email.lead':
    'Utilisez pi sur vos ordinateurs depuis n’importe quel navigateur. Connectez-vous avec un code reçu par e-mail, sans mot de passe.',
  'signIn.email.label': 'E-mail',
  'signIn.email.send': 'Envoyer le code',
  'signIn.email.sending': 'Envoi…',
  'signIn.email.newHere': 'Première visite ? Ces étapes créent aussi votre compte.',
  'signIn.email.byInvitation': 'Pour l’instant, les nouveaux comptes se font sur invitation.',
  'signIn.email.note':
    'Vos sessions restent sur vos ordinateurs. Ce que vous voyez transite par ce site, mais nous ne stockons aucune session.',
  'signIn.email.privacy': 'Détails sur la confidentialité',
  'signIn.email.failed': 'Cela n’a pas fonctionné. Réessayez.',
  'signIn.email.offline': 'Connexion impossible. Réessayez.',
  'signIn.email.error.invalid_email': 'Saisissez une adresse e-mail valide.',
  'signIn.email.error.too_many': 'Trop de tentatives. Patientez une minute.',
  'signIn.code.title': 'Consultez vos e-mails',
  'signIn.code.lead': 'Si un code peut être envoyé, il le sera à {email}.',
  'signIn.code.label': 'Code reçu par e-mail',
  'signIn.code.hint': 'Utilisez-le dans ce navigateur dans les 10 minutes.',
  'signIn.code.submit': 'Se connecter',
  'signIn.code.checking': 'Connexion…',
  'signIn.code.resend': 'Renvoyer un code',
  'signIn.code.resent': 'Si un nouveau code peut être envoyé, il arrivera sous peu.',
  'signIn.code.otherAddress': 'Utiliser une autre adresse',
  'signIn.code.error.wrong_code': 'Ce code est incorrect ou a expiré. Demandez-en un nouveau.',
  'signIn.code.error.too_many': 'Trop de tentatives. Patientez une minute.',
  'signIn.code.error.blocked': 'Ce compte ne peut pas se connecter.',
  'signIn.code.error.sign_up_closed': 'Les inscriptions ne sont pas encore ouvertes.',
  'signIn.code.error.too_many_accounts':
    'Trop de nouveaux comptes depuis ce réseau aujourd’hui. Réessayez demain.',
  'signIn.code.error.no_more_accounts':
    'Votre code était correct, mais aucun nouveau compte ne peut plus être créé aujourd’hui. Réessayez demain.',
  'signIn.code.error.sign_up_failed':
    'Cette inscription n’a pas pu être finalisée. Réessayez plus tard.',
  'signIn.second.title': 'Encore un code',
  'signIn.second.lead':
    'Votre compte utilise la connexion en deux étapes. Saisissez les 6 chiffres affichés en ce moment par votre application d’authentification.',
  'signIn.second.label': 'Code de l’application ou code de récupération',
  'signIn.second.hint':
    'Pas de téléphone sous la main ? Chaque code de récupération fonctionne une seule fois.',
  'signIn.second.submit': 'Se connecter',
  'signIn.second.restart': 'Recommencer',
  'signIn.second.lostBoth': 'J’ai perdu les deux',
  'signIn.over.title': 'Repartir de zéro',
  'signIn.over.lead':
    'Sans l’application et sans code de récupération, personne ne peut vous donner accès. Vous pouvez faire supprimer le compte et vous réinscrire avec la même adresse.',
  'signIn.over.lost':
    'Vos paramètres, vos thèmes et les connexions de vos ordinateurs seront perdus. Vos sessions restent sur vos ordinateurs.',
  'signIn.over.when': 'Il est supprimé au bout de 7 jours. Nous vous écrivons avant.',
  'signIn.over.first':
    'Si quelqu’un d’autre a activé la connexion en deux étapes : exécutez d’abord {command} sur vos ordinateurs et changez le mot de passe de votre messagerie.',
  'signIn.over.submit': 'Supprimer mon compte dans 7 jours',
  'signIn.over.asking': 'Demande en cours…',
  'signIn.over.date': 'Votre compte sera supprimé le {date}',
  'signIn.over.asked':
    'Vous l’avez demandé dans ce navigateur. Nous vous écrivons avant ce jour. Ensuite, vous pourrez vous réinscrire avec la même adresse.',
  'signIn.over.keepBrowser':
    'Ce n’est qu’ici que vous pouvez toujours l’annuler. Ne supprimez pas les cookies de ce navigateur d’ici là.',
  'signIn.over.others':
    'Un autre navigateur l’a aussi demandé. Votre demande est indépendante de la sienne.',
  'signIn.over.withdraw': 'Ne pas supprimer',
  'signIn.over.withdrawing': 'Annulation…',
  'signIn.over.back': 'Retour',
  'signIn.over.unknown':
    'Le site web n’a pas répondu : impossible de savoir si votre compte sera supprimé. Réessayez.',
  'signIn.over.error.start_over_wait':
    'Une personne connectée a choisi de conserver ce compte il y a peu. Réessayez dans une semaine.',
  'signIn.second.error.wrong_code':
    'Ce code est incorrect ou a déjà été utilisé. Si le problème persiste, réglez l’heure de votre téléphone sur automatique.',
  'signIn.second.error.used_code': 'Ce code a déjà été utilisé. Attendez le suivant.',
  'signIn.second.error.second_expired':
    'Cette connexion a expiré. Recommencez avec un nouveau code reçu par e-mail.',
  'signIn.second.error.app_limit':
    'Trop de codes d’application incorrects aujourd’hui. Utilisez un code de récupération ou réessayez demain.',
  'signIn.second.error.app_unavailable':
    'Les codes d’application ne peuvent pas être vérifiés pour le moment. Utilisez un code de récupération.',

  // ── Workspace ──
  'workspace.title': 'Espace de travail',
  'workspace.name': 'Nom',
  'workspace.nameHint':
    'Vos machines et vos propres thèmes appartiennent à cet espace de travail. Son nom s’affiche en haut du menu des machines.',
  'workspace.personal': 'Personnel',
  'workspace.loadFailed': 'Impossible de charger l’espace de travail : {error}',
  'workspace.saveFailed': 'Le nom n’a pas été enregistré : {error}',
  'workspace.of': '{used} sur {max}',
  'workspace.liveTime': 'Temps en direct ce mois-ci',
  'workspace.liveTimeHint':
    'Le temps pendant lequel ce site web a été occupé avec vos machines. Une fois ce temps épuisé, les réponses s’affichent lorsqu’elles sont terminées, et non mot à mot. Le compteur repart à zéro le {date}.',
  'workspace.hours': '{used} sur {max} heures',
  'workspace.record': 'Historique',
  'workspace.recordHint':
    'Ce qui est arrivé à vos machines ici au cours des 90 derniers jours, avec au maximum les 100 entrées les plus récentes.',
  'workspace.recordEmpty': 'Rien pour l’instant.',
  'workspace.recordFailed': 'Impossible de charger l’historique : {error}',
  'workspace.machineAdded': '{name} a été ajoutée',
  'workspace.machineRemoved': '{name} a été supprimée',
  'workspace.updateAsked': 'Une mise à jour de {name} a été demandée',
  'workspace.autoUpdateOn': 'L’activation des mises à jour automatiques de {name} a été demandée',
  'workspace.autoUpdateOff':
    'La désactivation des mises à jour automatiques de {name} a été demandée',
  'workspace.controlAllowed': '{name} : peut désormais demander du travail',
  'workspace.controlEnded': '{name} : ne peut plus demander de travail',
  'workspace.controlWithoutAsking': '{name} : peut désormais travailler sans vous demander',
  'workspace.controlAsks': '{name} : vous demandera de nouveau avant chaque tâche',
  'workspace.controlAsked': '{name} : a demandé du travail',
  'workspace.controlStopped': '{name} : a arrêté un travail qu’elle avait commencé',
  'workspace.controlRead': '{name} : a consulté des sessions, des dossiers ou des modèles',
  'workspace.controlRefused': '{name} a demandé quelque chose qu’elle n’a pas le droit de faire',
  'workspace.lineReplaced':
    '{name} s’est reconnectée alors que sa connexion précédente était encore ouverte. C’est normal après une perte du réseau. Si cela se reproduit sans cesse, sa clé est peut-être utilisée sur un autre ordinateur : supprimez {name}, puis ajoutez-la à nouveau.',

  // ── Account, on the piremotecontrol website ──
  'account.title': 'Compte',
  'account.email': 'E-mail',
  'account.signOut': 'Se déconnecter',
  'account.devices': 'Appareils connectés',
  'account.thisDevice': 'Cet appareil',
  'account.lastUsed': 'Dernière utilisation : {date}',
  'account.signedIn': 'Connecté le {date}',
  'account.signOutDevice': 'Déconnecter {device}',
  'account.signOutOthers': 'Déconnecter tous les autres appareils',
  'account.signedOut': 'Déconnecté.',
  'account.signedOutPartly':
    "Déconnecté. Une page encore ouverte sur cet appareil peut mettre environ 10 minutes à s'arrêter.",
  'account.failed': "Cela n'a pas fonctionné. Réessayez.",
  'account.loadFailed': 'Le chargement a échoué.',
  'account.retry': 'Réessayer',

  // ── Two-step sign-in, in Account ──
  'twoStep.title': 'Connexion en deux étapes',
  'twoStep.off': 'Désactivée',
  'twoStep.offHint':
    'Après le code reçu par e-mail, demander aussi un code d’une application d’authentification sur votre téléphone. Une personne qui peut lire vos e-mails ne peut alors toujours pas se connecter.',
  'twoStep.lostHint':
    'Vous recevez aussi dix codes de récupération. Sans l’application et sans code de récupération, personne ne peut vous donner accès, pas même par e-mail. Vous pourrez alors seulement faire supprimer le compte et repartir de zéro.',
  'twoStep.setUp': 'Configurer',
  'twoStep.on': 'Activée',
  'twoStep.onHint':
    'La connexion nécessite le code reçu par e-mail et un code de votre application.',
  'twoStep.isOff': 'La connexion en deux étapes est désactivée.',
  'twoStep.changeApp': 'Utiliser une autre application ou un autre téléphone',
  'twoStep.turnOff': 'Désactiver',
  'twoStep.offTitle': 'Désactiver la connexion en deux étapes ?',
  'twoStep.offMessage':
    'Toute personne pouvant lire vos e-mails pourra alors se connecter et utiliser pi sur vos ordinateurs. Vos codes de récupération cesseront de fonctionner.',
  // {count} is a number.
  'twoStep.codesLeft': 'Codes de récupération restants : {count}',
  'twoStep.codesLeftHint':
    'Pour vous connecter sans votre téléphone. Chacun ne fonctionne qu’une fois.',
  'twoStep.codesFew': 'Il en reste peu. Obtenez-en de nouveaux avant d’en avoir besoin.',
  'twoStep.newCodes': 'Obtenir de nouveaux codes',
  'twoStep.newCodesTitle': 'Obtenir de nouveaux codes de récupération ?',
  'twoStep.newCodesMessage': 'Vos codes actuels cesseront immédiatement de fonctionner.',
  'twoStep.proveTitle': 'Confirmez que c’est bien vous',
  'twoStep.proveHint':
    'Cette confirmation est redemandée car vous vous êtes connecté il y a plus de 10 minutes. Si vous venez de vous connecter avec un code, attendez le suivant.',
  'twoStep.appOrRecoveryCode': 'Code de l’application ou code de récupération',
  'twoStep.emailCode': 'Code reçu par e-mail',
  'twoStep.emailCodeHint': 'Utilisez-le dans ce navigateur dans les 10 minutes.',
  'twoStep.emailSending': 'Envoi d’un code à votre adresse e-mail…',
  'twoStep.emailSent': 'Si un code peut être envoyé, il le sera à {email}.',
  'twoStep.resend': 'Renvoyer un code',
  'twoStep.continue': 'Continuer',
  'twoStep.scanTitle': 'Ajoutez ce compte à votre application d’authentification',
  'twoStep.scanHint':
    'Scannez ceci avec une application comme Google Authenticator, 1Password ou Apple Mots de passe. Ne le montrez à personne.',
  'twoStep.qrLabel': 'Code QR pour l’application d’authentification',
  'twoStep.openApp': 'Ouvrir dans une application sur cet appareil',
  'twoStep.keyHint': 'Ou saisissez cette clé dans l’application :',
  'twoStep.appCode': 'Les 6 chiffres affichés actuellement par l’application',
  'twoStep.confirmHint':
    'Cela déconnecte tous vos autres appareils. Vos ordinateurs restent connectés.',
  'twoStep.turnOn': 'Activer',
  'twoStep.useThisApp': 'Utiliser cette application',
  'twoStep.firstWeek':
    'Pendant les 7 jours suivant l’activation, une personne pouvant lire vos e-mails peut encore faire supprimer ce compte, mais pas y accéder. Si vous ne savez pas exactement qui le peut, changez d’abord le mot de passe de votre messagerie.',
  'twoStep.codesTitle': 'Enregistrez vos codes de récupération maintenant',
  'twoStep.codesHint':
    'Chacun vous permet de vous connecter une fois sans votre téléphone, après le code reçu par e-mail.',
  'twoStep.codesWarning':
    'Ils ne sont affichés que cette fois-ci. Conservez-les ailleurs que sur votre téléphone, par exemple imprimés ou dans un gestionnaire de mots de passe.',
  'twoStep.download': 'Télécharger',
  'twoStep.saved': 'Je les ai enregistrés',
  'twoStep.fileTitle': 'Codes de récupération de {email} pour Pi Remote Control',
  'twoStep.lostCodes':
    'La connexion en deux étapes est activée. Si vous n’avez pas reçu de codes de récupération cette fois-ci, obtenez-en de nouveaux maintenant. Conservez l’entrée dans votre application : sans elle et sans code de récupération, vous ne pourrez pas vous connecter.',
  'twoStep.lostNewApp':
    'La réponse n’est pas arrivée ; votre compte utilise donc peut-être déjà la nouvelle application. Conservez les entrées dans les deux applications et obtenez de nouveaux codes de récupération maintenant.',
  'twoStep.lostNewCodes':
    'Les nouveaux codes ne sont pas arrivés, et les anciens ne fonctionnent peut-être plus. Obtenez de nouveaux codes maintenant.',
  'twoStep.unknown': 'Impossible de savoir si la connexion en deux étapes est activée',
  'twoStep.unknownHint':
    'Le site web ne répond pas. Ne supprimez pas l’entrée de votre application d’authentification avant d’avoir vérifié à nouveau.',
  'twoStep.wrongCode':
    'Ce code est incorrect. Si le problème persiste, réglez l’heure de votre téléphone sur automatique.',
  'twoStep.wrongEmailCode': 'Ce code est incorrect ou a expiré. Demandez-en un nouveau.',
  'twoStep.usedCode': 'Ce code a déjà été utilisé. Attendez le suivant.',
  'twoStep.appUnavailable':
    'Les codes de l’application ne peuvent pas être vérifiés pour le moment. Utilisez un code de récupération.',
  'twoStep.setupExpired':
    'L’opération a pris trop de temps ou trop de codes étaient incorrects. Recommencez.',
  'twoStep.tooManyChanges': 'Trop de modifications aujourd’hui. Réessayez demain.',
  'twoStep.proofLimit':
    'Trop de codes incorrects aujourd’hui. Déconnectez-vous puis reconnectez-vous pour modifier ce réglage.',

  // ── The account will be deleted, on every page of the website ──
  'deletion.title': 'Ce compte sera supprimé le {date}',
  'deletion.details': 'Détails',
  'deletion.less': 'Afficher moins',
  'deletion.why':
    'Une personne pouvant lire vos e-mails a demandé à repartir de zéro. Les paramètres, les thèmes et les connexions de vos ordinateurs disparaîtront avec le compte. Vos sessions restent sur vos ordinateurs.',
  'deletion.firm':
    'La connexion en deux étapes était alors activée depuis moins d’une semaine ; seul le navigateur à l’origine de la demande peut donc l’annuler.',
  'deletion.mine': 'Vous l’avez demandé dans ce navigateur.',
  'deletion.notYou':
    'Si vous n’avez rien demandé : quelqu’un peut lire vos e-mails. Changez maintenant le mot de passe de votre messagerie, et copiez vos propres thèmes depuis les Paramètres si vous voulez les conserver.',
  'deletion.keep': 'Conserver mon compte',
  'deletion.withdraw': 'Ne pas supprimer',
  'deletion.failed': 'Cela n’a pas fonctionné. Réessayez.',

  // ── This pi-web, where the website has Account ──
  'thisPiWeb.title': 'Ce pi-web',
  'thisPiWeb.name': 'Nom',
  'thisPiWeb.token': "Un jeton d'accès est défini",
  'thisPiWeb.tokenHint':
    'Toute personne qui le possède peut exécuter des commandes sur cet ordinateur avec vos droits. Pour le voir, saisissez ceci dans pi :',
  'thisPiWeb.noToken': "Aucun jeton d'accès n'est défini",
  'thisPiWeb.noTokenHint':
    "pi-web ne fonctionne que sur cet ordinateur tant que vous n'en avez pas défini un. Vos autres appareils ne peuvent pas l'ouvrir.",
  'thisPiWeb.setToken': "Comment l'utiliser sur d'autres appareils",
  'thisPiWeb.website': 'Configuré pour {website}',
  'thisPiWeb.websiteUnusable': 'La clé pour le site web ne peut pas être utilisée',
  'thisPiWeb.websiteHint':
    'Toute personne qui peut utiliser le compte sur ce site peut exécuter des commandes sur cet ordinateur. Pour y mettre fin, exécutez ceci dans un terminal ici :',
  'thisPiWeb.websiteUnusableHint': 'Pour savoir pourquoi, exécutez ceci dans un terminal ici :',
  'thisPiWeb.noWebsite': 'Non configuré pour un site web',
  'thisPiWeb.noWebsiteHint':
    "Avec app.piremotecontrol.com, vous pouvez utiliser cet ordinateur depuis n'importe quel navigateur, sans Tailscale.",
  'thisPiWeb.howToConnect': 'Comment le connecter',

  // ── Machines ──
  'machines.title': 'Machines',
  'service.securityNote':
    'Quiconque peut utiliser votre compte peut exécuter des commandes sur ces ordinateurs.',
  'service.emptyTitle': "Aucune machine pour l'instant",
  'service.empty': 'Ajoutez-en une : vous y exécutez une seule commande, et elle apparaît ici.',
  'service.machineNeeded':
    "Ces paramètres et planifications appartiennent à une machine. Ajoutez-en une d'abord.",
  'service.chooseMachine': 'Choisissez une machine.',
  'service.runThis': 'Exécutez ceci sur la machine',
  'service.runThisHint':
    'Dans un terminal sur celle-ci, avec votre utilisateur habituel. Le code fonctionne une seule fois, pendant 10 minutes.',
  // PowerShell is the name of a Windows program.
  'service.runThisHintWindows':
    "Dans PowerShell sur celle-ci, avec votre utilisateur habituel, et non en tant qu'administrateur. Le code fonctionne une seule fois, pendant 10 minutes.",
  // Above the choice between "macOS / Linux" and "Windows", for screen readers.
  'service.system': 'Système de la machine',
  'service.windowsTried':
    "Nouveau : testé pour l'instant uniquement sur Windows Server 2025, pas encore sur Windows 10 ou 11, sur des processeurs ARM ni sans droits d'administrateur.",
  'service.copy': 'Copier',
  'service.copied': 'Copié',
  'service.waiting': 'En attente de la connexion de la machine…',
  'service.preparing': "Obtention d'un code…",
  'service.codeExpired': 'Ce code a expiré.',
  'service.newCode': 'Nouveau code',
  // The new machine has made its connection.
  'service.added': '{name} est connecté',
  'service.addNote':
    'Quiconque peut utiliser votre compte peut y exécuter des commandes, y compris dans un terminal.',
  'service.whatItCan': 'Ce que ce site web peut y faire',
  'service.passesThrough': "Ce que vous voyez passe par ce site web, qui n'en conserve rien.",
  'service.manage': 'Gérer les machines',
  'service.options': 'Options pour {name}',
  'service.readScript': "Lire d'abord le script",
  'service.rename': 'Renommer {name}',
  'service.terminalOn': 'Pour le désactiver, exécutez là-bas :',
  'service.terminalOff':
    "Pour l'activer, vérifiez {place} dans pi-web sur cette machine, et exécutez là-bas :",
  'service.terminalNotice':
    "Ouvrir un terminal là-bas : un vrai shell avec les droits de votre utilisateur. Aucune session ne l'enregistre, les limites définies dans pi ne s'appliquent pas, et les mots de passe que vous y saisissez passent par ce site web. Pour le désactiver, exécutez là-bas :",
  'service.terminalNewTitle': 'Ce site web peut ouvrir un terminal sur {names}',
  'service.terminalNew':
    "Il s'agit d'un vrai shell avec les droits de votre utilisateur là-bas. Aucune session ne l'enregistre, les limites définies dans pi ne s'appliquent pas, et les mots de passe que vous y saisissez passent par ce site web. Si vous ne voulez pas de cela, exécutez la commande ci-dessous là-bas. Si pi-web n'est pas dans ce dossier, son journal là-bas affiche la commande complète.",
  'service.filesTitle': 'Les fichiers peuvent être modifiés depuis ce site web',
  'service.files':
    'Vous pouvez modifier, créer, renommer et supprimer ici des fichiers dans le dossier d’une session. Cela se passe sur votre ordinateur, et la suppression est définitive. Pour empêcher l’onglet Fichiers de ce site web de modifier des fichiers sur un ordinateur, ouvrez pi-web sur cet ordinateur et désactivez « Autoriser la modification dans Fichiers » dans Paramètres → Autres options de la machine.',
  'service.filesEditElsewhere':
    'Ce site web ne peut pas changer ce réglage : ouvrez pi-web sur cet ordinateur même, puis Paramètres → Autres options de la machine.',
  'service.on': 'Activé',
  'service.off': 'Désactivé',
  'service.namesTitle': 'Vos ordinateurs connectés peuvent voir les noms des autres',
  'service.names':
    "Pour que pi puisse répondre à « quelles machines ai-je ? », chaque ordinateur connecté peut demander à ce site web les noms de vos ordinateurs et s'ils sont en ligne. Il n'obtient rien d'autre à leur sujet et ne peut pas les utiliser. Tant que vous n'avez pas confirmé ceci, aucun nom n'est communiqué. Si vous ne voulez pas de cela pour un ordinateur, retirez d'abord cet ordinateur.",
  'service.namesAndDisplayTitle': 'Ce que pi sur vos ordinateurs connectés peut faire ici',
  'service.displayTitle':
    "pi sur vos ordinateurs connectés peut modifier l'apparence de ce site web",
  'service.display':
    "Pour que vous puissiez demander à pi « utilise le thème sombre », pi sur chaque ordinateur connecté peut lire et modifier ici votre thème, votre langue, vos polices et ce que le chat affiche, et créer ses propres thèmes. Il ne peut ni voir ni modifier les thèmes et les polices que vous avez ajoutés vous-même. Chaque modification est affichée ici, avec Annuler. Tant que vous n'avez pas confirmé ceci, rien ne peut être lu ni modifié.",
  'service.displayOff':
    "Ceci est activé pour tous les ordinateurs. Vous pouvez le désactiver pour chacun d'eux, même avant de confirmer : {place}.",
  'service.displayAllowed': "pi sur {name} peut modifier l'apparence de ce site web",
  'service.displayAllowedShort': "pi peut modifier l'apparence de ce site web",
  'service.displayAllowedHint': 'Thème, langue, polices et ce que le chat affiche.',
  'service.displayAdd':
    "Autoriser pi sur cette machine à modifier l'apparence de ce site web : thème, langue, polices et ce que le chat affiche. Ceci est activé pour chaque ordinateur que vous ajoutez, même pour un ordinateur que vous aviez retiré auparavant. Vous pouvez le désactiver ensuite dans Paramètres.",
  'control.startTitle': '{computer} demande de démarrer un travail sur {machine}',
  'control.startTitleHere': '{computer} demande de démarrer un travail sur cet ordinateur',
  'control.messageTitle': '{computer} demande de poursuivre son travail sur {machine}',
  'control.messageTitleHere': '{computer} demande de poursuivre son travail sur cet ordinateur',
  'control.fromSession': 'Demandé par la session',
  'control.session': 'Session',
  'control.folder': 'Dossier',
  'control.newFolder': "Ce dossier n'existe pas encore. Il sera créé.",
  'control.model': 'Modèle',
  'control.thinking': 'Niveau de réflexion',
  'control.text': 'Ce qui sera transmis à pi',
  'control.lines': '{count} lignes',
  'control.rights':
    'pi travaille alors avec les droits de votre utilisateur et peut exécuter des commandes. Votre accord vaut aussi pour les messages suivants envoyés à cette session pendant 24 heures.',
  'control.readAll': "Faites défiler jusqu'à la fin du texte pour accepter.",
  'control.yes': 'Oui, le démarrer',
  'control.yesMessage': "Oui, l'envoyer",
  'control.no': 'Non',
  'control.later': 'Plus tard',
  'control.more': '{count} autres en attente après celle-ci',
  'control.started': "pi s'en occupe",
  'control.failed': 'Le démarrage a échoué : {error}',
  'control.switches': 'Ordinateurs autorisés à demander du travail à {machine}',
  'control.switchesHint':
    "pi sur un ordinateur que vous autorisez voit les noms des sessions, des dossiers et des modèles sur {machine}, et peut demander d'y démarrer un travail.",
  'control.tooOld': "pi-web sur {machine} est trop ancien pour cela. Mettez-le d'abord à jour.",
  'control.offThere':
    "Rien ne fonctionne encore : c'est désactivé sur {machine}. Pour l'activer, exécutez là-bas :",
  'control.lookAgain': 'Vérifier à nouveau',
  'control.needsTwoStep':
    "Pour autoriser un ordinateur, activez d'abord la connexion en deux étapes.",
  'control.notLoaded':
    'Impossible de charger la liste des ordinateurs autorisés à demander du travail.',
  'control.allowLabel': '{computer} peut demander du travail à {machine}',
  'control.allowTitle': 'Laisser {computer} demander du travail à {machine} ?',
  'control.allowMessage':
    "Votre accord vous est demandé avant chaque travail. Après votre accord, pi travaille sur {machine} avec les droits de votre utilisateur et peut exécuter des commandes. Ce n'est pas un bac à sable.",
  'control.chainOn':
    '{machine} peut demander du travail à {others}, donc {computer} peut aussi les joindre.',
  'control.chainBefore':
    '{others} peuvent demander du travail à {computer}, donc ils peuvent aussi joindre {machine}.',
  'control.codeHint':
    "Saisissez un nouveau code de votre application d'authentification. Un code de récupération fonctionne aussi et est alors épuisé.",
  'control.allow': 'Autoriser',
  'control.askEachTime': 'Me demander avant chaque travail',
  'control.askEachTimeLabel': 'Me demander avant chaque travail de {computer}',
  'control.worksWithoutAsking': '{computer} peut travailler sur {machine} sans vous demander.',
  'control.withoutTitle': 'Laisser {computer} travailler sur {machine} sans vous demander ?',
  'control.withoutMessage':
    'Quiconque contrôle pi sur cet ordinateur pourra alors exécuter des commandes sur {machine} à tout moment. Seul le journal en garde la trace ensuite.',
  'control.withoutConfirm': 'Ne pas me demander',
  'control.stopTitle': 'Arrêter aussi le travail démarré par {computer} ? En cours : {count}',
  'control.stopOnlyHere':
    "Cela n'arrête que le travail sur {machine}. Le travail qui a été démarré depuis cet ordinateur sur d'autres ordinateurs continue.",
  'control.stop': "L'arrêter",
  'service.changesTitle': "pi a modifié l'apparence de ce site web",
  'service.changeSetting': 'pi sur {machines} a modifié « {setting} » : {before} → {value}.',
  'service.changeThemeAdded': 'pi sur {machines} a ajouté le thème « {theme} ».',
  'service.changeThemeChanged':
    'pi sur {machines} a modifié les couleurs de son thème « {theme} ».',
  'service.changeThemeRemoved': 'pi sur {machines} a supprimé son thème « {theme} ».',
  'service.changeDefault': 'valeur par défaut',
  'service.changeOn': 'activé',
  'service.changeOff': 'désactivé',
  'service.changeUndo': 'Annuler',
  'service.changeKeep': 'Conserver et ne plus pouvoir annuler',
  'service.changeNoUndo': 'Ceci ne peut plus être annulé.',
  'service.changeFailed': "Cela n'a pas fonctionné. Consultez la liste et réessayez.",
  'service.changesShowAll': 'Tout afficher ({count})',
  'service.changesMore':
    'Il y en a {count} de plus. Elles apparaissent lorsque vous fermez certaines de celles-ci.',
  'service.namesConfirm': "J'ai compris",
  'service.namesFailed': "Cela n'a pas été enregistré. Réessayez.",
  'service.liveTimeNearTitle': 'La majeure partie du temps en direct de ce mois est utilisée',
  'service.liveTimeNear':
    '{used} heures sur {hours}. Au-delà, les réponses s’affichent une fois terminées, et non mot à mot. Le compteur d’heures repart à zéro le {date}.',
  'service.liveTimeOverTitle': 'Le temps en direct de ce mois est épuisé',
  'service.liveTimeOver':
    'Les réponses s’affichent désormais une fois terminées, et non mot à mot. L’envoi, la lecture et l’arrêt continuent de fonctionner.',
  'service.liveTimePausingTitle': 'Vos machines seront bientôt mises en pause ici',
  'service.liveTimePausing':
    '{used} heures de temps en direct sont utilisées. À {pause} heures, ce site web ne pourra plus joindre vos machines jusqu’au {date}. pi, les sessions, les planifications et pi-web lui-même continuent d’y fonctionner.',
  'service.liveTimePausedTitle': 'Vos machines sont en pause ici jusqu’au {date}',
  'service.liveTimePaused':
    'Elles ont utilisé bien plus de temps en direct que les {hours} heures par mois ; ce site web ne peut donc pas les joindre d’ici là. pi, les sessions, les planifications et pi-web lui-même continuent d’y fonctionner. Vous pouvez toujours vous connecter, modifier les paramètres et supprimer une machine.',
  'service.liveTimeOk': 'OK',
  'service.pagesFull':
    "Cette machine est ouverte dans trop d'onglets ou d'appareils. Cette page a cessé de se mettre à jour ; rechargez-la pour l'utiliser ici.",
  'service.updatesTitle': 'Ce site web peut mettre à jour pi-web sur vos ordinateurs',
  'service.updatesNotice':
    "Vous la lancez ici, puis chaque ordinateur récupère lui-même la dernière version et vérifie qu'elle a été produite par le propre processus de publication de pi-web. Le site web ne peut choisir ni la version ni la source. Une mise à jour redémarre pi-web là-bas : les réponses en cours et les terminaux ouverts peuvent être interrompus, y compris ceux qui n'ont pas été ouverts ici. Toute personne pouvant utiliser votre compte peut aussi lancer des mises à jour.",
  'service.updatesConfirm': "J'ai compris",
  'service.updatesAdding':
    "Lancer les mises à jour de pi-web. La machine récupère elle-même la dernière version et vérifie qui l'a compilée. Une mise à jour redémarre pi-web, ce qui peut interrompre les réponses en cours et tous les terminaux ouverts. Là-bas, pi-web se met aussi à jour de lui-même la nuit, quand rien n'est en cours d'exécution, sauf si vous désactivez cette option.",
  'service.updateByHand':
    "Cette version ne peut pas être mise à jour d'ici. Mettez-la à jour dans le propre terminal de cette machine ou via ssh, pas dans un terminal de pi-web ou de ce site web.",
  'service.updateByHandGuide': 'Comment la mettre à jour là-bas',
  'service.updateWhenFinished': 'Mettre à jour quand tout est terminé',
  'service.updateStopNow': 'Tout arrêter et mettre à jour maintenant',
  'service.updateRunning': 'Un redémarrage interromprait ce qui y est encore en cours.',
  'service.updateAllOrder':
    "L'une après l'autre : {names}. Si l'une échoue, ou si vous fermez cette page, les suivantes ne sont pas mises à jour.",
  // {names} are names of sessions.
  'service.updateSessions': 'Réponses en cours dans : {names}',
  'service.unnamedSession': 'session sans nom',
  'service.updateTerminals': 'Terminaux ouverts : {count}',
  'service.updateJobs': 'Tâches en arrière-plan : {count}',
  'service.updateWaits':
    "La mise à jour se fera quand plus rien n'y sera en cours, dans les 24 heures.",
  'service.updateCancelWait': 'Ne pas mettre à jour',
  'service.updateNotIdle': 'Pas de mise à jour : quelque chose y a été en cours pendant 24 heures.',
  'service.updateNoAnswer':
    "Aucune réponse. La mise à jour n'a peut-être pas démarré ; rechargez la page pour le savoir.",
  'service.updateRefused.pinned':
    'Les paramètres de pi sur cette machine maintiennent pi-web à une version fixe. Exécutez-y une fois /pi-web update dans pi ; ensuite, cela fonctionnera depuis ici.',
  'service.updateRefused.noService':
    "Aucun service n'exécute pi-web là-bas, donc rien ne le redémarrerait. Mettez-le à jour sur cette machine.",
  'service.updateRefused.installedElsewhere':
    "Là-bas, pi-web se trouve dans un dossier que cette page ne peut pas mettre à jour. Mettez-le à jour sur cette machine de la même manière qu'il a été installé, pas dans un terminal de pi-web ou de ce site web.",
  'service.updateRefused.didNotStart':
    "{version} n'a pas démarré là-bas précédemment. Mettez pi-web à jour sur cette machine, ou attendez la prochaine version.",
  'service.updateRefused.tooOften': 'Trop de tentatives. Attendez une heure.',
  'service.updateRefused.busy': 'pi-web est déjà en cours de mise à jour ou de redémarrage là-bas.',
  'service.updateRefused.notSaved':
    "Non démarrée : pi-web n'a pas pu enregistrer là-bas la trace de la mise à jour. Le disque est peut-être plein, ou son dossier n'est pas accessible en écriture. Vérifiez là-bas, puis réessayez.",
  'service.updateRefused.other':
    'La mise à jour est impossible depuis ici. Exécutez /pi-web update dans pi sur cette machine.',
  'service.themeHint': 'S’applique dans tous les navigateurs où vous êtes connecté.',
  'service.userThemesHint':
    'Ajoutez vos propres thèmes de couleurs, écrits en CSS. Ils sont liés à votre compte.',
  'service.signedOut':
    'Non envoyé : vous êtes déconnecté ici. Votre texte est toujours là. Rechargez la page pour vous connecter.',
  'service.offlineMessage':
    "Vérifiez que la machine est allumée, connectée à Internet et que pi-web y est en cours d'exécution.",
  'service.unknownMessage': 'Elle a peut-être été supprimée de votre compte.',
  'service.confirmRemove': 'Retirer {name} ?',
  'service.confirmRemoveMessage':
    "Elle est déconnectée immédiatement, et les terminaux ouverts depuis ce site web se ferment. pi-web, vos sessions, vos planifications et les tâches en cours restent sur {name} et s'y poursuivent. Pour l'utiliser à nouveau ici, ajoutez-la de nouveau.",
  'service.uninstallHintWindows': 'Sous Windows, dans PowerShell :',
  'service.uninstallHint':
    "Pour supprimer aussi ce que la commande d'installation a installé, exécutez ceci sur {name}. Cela y arrête pi-web si c'est la commande qui l'a installé.",
  'machines.intro':
    'Utilisez ici les sessions pi de vos autres machines. Chacune doit disposer de pi et de pi-web, sur le même tailnet.',
  'machines.securityNote':
    'Toute personne ayant accès à ce pi-web peut exécuter des commandes sur chaque machine que vous ajoutez.',
  'machines.thisMachine': 'Cette machine',
  'machines.connected': 'Machines connectées',
  'machines.switch': 'Changer de machine',
  'machines.all': 'Toutes les machines',
  'machines.choose': 'Machine',
  'machines.current': 'Machine actuelle : {name}',
  'machines.runningOn': 'En cours d’exécution sur {name}',
  'machines.projectsOn': 'Projets sur {name}',
  'machines.confirmDeleteOn': 'Sur {name} :',
  'machines.empty': 'Aucune machine ajoutée pour l’instant.',
  'machines.add': 'Ajouter une machine',
  'machines.edit': 'Modifier {name}',
  'machines.remove': 'Retirer {name}',
  'machines.confirmRemove': 'Retirer {name} ?',
  'machines.confirmRemoveMessage':
    'La machine est seulement retirée de cette liste. Ses sessions y restent. Pour révoquer l’accès, changez le jeton sur cette machine.',
  'machines.name': 'Nom',
  'machines.url': 'URL Tailscale',
  'machines.urlPlaceholder': 'https://machine.tailnet.ts.net:31415',
  'machines.token': 'Jeton',
  'machines.tokenHint': 'PI_WEB_TOKEN dans ~/.config/pi-web/env sur cette machine.',
  'machines.tokenKeep': 'Laissez vide pour conserver le jeton actuel.',
  'machines.test': 'Tester la connexion',
  'machines.testing': 'Test en cours…',
  'machines.checking': 'Vérification…',
  'machines.saveFailed': 'Impossible d’enregistrer la machine : {error}',
  'machines.loadFailed': 'Impossible de charger les machines : {error}',
  'machines.status.ready': 'Prête',
  'machines.status.offline': 'Hors ligne',
  'machines.status.unauthorized': 'Jeton refusé',
  'machines.status.outdated': 'Mise à jour de pi-web requise',
  'machines.status.pi_not_ready': 'pi n’a aucun modèle utilisable',
  'machines.offlineTitle': '{name} est hors ligne',
  'machines.offlineMessage':
    'Vérifiez qu’elle est allumée, connectée à Tailscale et que pi-web y est lancé.',
  'machines.unauthorizedTitle': '{name} a refusé son jeton',
  'machines.unauthorizedMessage': 'Remplacez le jeton dans Paramètres → Machines.',
  'machines.unknownTitle': 'Machine introuvable',
  'machines.unknownMessage': 'Elle a peut-être été retirée de ce pi-web.',
  'machines.retry': 'Réessayer',
  'machines.backToThis': 'Revenir à cette machine',
  'machines.openOther': 'Ouvrir {name}',
  'machines.openSettings': 'Ouvrir les paramètres des machines',
  'machines.updates': 'Mises à jour',
  'machines.updatesHint': 'Installez ici la dernière version de pi-web sur vos machines.',
  'machines.updateAvailable': 'Mise à jour disponible : {version}',
  'machines.upToDate': 'À jour',
  'machines.devBuild': 'Version de développement',
  'machines.versionsFailed': 'Impossible de charger les versions : {error}',
  'machines.update': 'Mettre à jour',
  'machines.updateMachine': 'Mettre à jour {name}',
  'machines.updateAll': 'Tout mettre à jour',
  'machines.confirmUpdate': 'Mettre à jour pi-web sur {name} ?',
  'machines.confirmUpdateAll': 'Mettre à jour pi-web sur ces machines ?',
  'machines.confirmOrder':
    'Dans cet ordre : {names}. En cas d’échec sur l’une d’elles, les suivantes ne sont pas mises à jour.',
  'machines.confirmRestart': 'pi-web redémarre après la mise à jour.',
  'machines.confirmBackground':
    'Les programmes que pi a lancés en arrière-plan peuvent aussi s’arrêter.',
  'machines.confirmSessions': 'Sessions en cours qui seront arrêtées sur {name} : {count}.',
  'machines.confirmTerminals': 'Terminaux ouverts qui seront fermés sur {name} : {count}.',
  'machines.confirmJobs':
    'Tâches en arrière-plan susceptibles d’être arrêtées sur {name} : {count}.',
  'machines.confirmNoService':
    'Aucun service n’exécute pi-web sur {names}. La mise à jour est installée, mais vous devrez y redémarrer pi-web vous-même.',
  'machines.confirmServiceUnknown':
    'Si vous avez démarré pi-web à la main sur {names}, il reste arrêté après la mise à jour jusqu’à ce que vous l’y redémarriez. La version installée là-bas ne permet pas de le savoir.',
  'machines.confirmSkipped': 'Non mis à jour : {name} ({reason}).',
  'machines.updateStep.waiting': 'En attente de mise à jour',
  'machines.updateStep.checking': 'Recherche de mises à jour…',
  'machines.updateStep.installing': 'Installation de {version}…',
  'machines.updateStep.restarting': 'Redémarrage…',
  'machines.updateResult.updated': 'Mis à jour vers {version}.',
  'machines.updateResult.up_to_date': 'Déjà à jour.',
  'machines.updateResult.restart_needed':
    '{version} est installée. Redémarrez pi-web sur cette machine pour l’utiliser : aucun service ne l’y relancerait.',
  'machines.updateResult.offline': 'Non mis à jour : la machine n’a pas répondu.',
  'machines.updateResult.unauthorized': 'La machine a refusé son jeton.',
  'machines.updateResult.unsupported':
    'La version de pi-web sur cette machine est trop ancienne pour être mise à jour d’ici. Mettez-la à jour directement sur la machine.',
  'machines.updateResult.removed': 'Non mis à jour : la machine a été retirée de la liste.',
  'machines.updateResult.dev_build':
    'Non mis à jour : la machine exécute une version de développement.',
  'machines.updateResult.check_failed':
    'Non mis à jour : la machine n’a pas pu rechercher de mises à jour.',
  'machines.updateResult.sessions_running':
    'Non mis à jour : une session y a démarré entre-temps. Relancez la mise à jour pour l’arrêter.',
  'machines.updateResult.sessions_running_installed':
    '{version} est installée, mais pi-web n’a pas été redémarré : une session y a démarré entre-temps. Relancez la mise à jour pour l’arrêter.',
  'machines.updateResult.terminal_opened':
    'Mise à jour non effectuée : un terminal y a été ouvert entre-temps. Relancez la mise à jour pour le fermer.',
  'machines.updateResult.terminal_opened_installed':
    '{version} est installée, mais pi-web n’a pas été redémarré : un terminal y a été ouvert entre-temps. Relancez la mise à jour pour le fermer.',
  'machines.updateResult.install_failed': 'La mise à jour n’a pas pu être installée.',
  'machines.updateResult.too_slow':
    'Non mise à jour : le téléchargement a duré plus de 5 minutes et a été interrompu. La version précédente continue de fonctionner. Réessayez.',
  'machines.updateResult.connection_lost':
    'La connexion a été perdue pendant la mise à jour. La nouvelle version est peut-être installée, mais pi-web n’a pas été redémarré.',
  'machines.updateResult.restart_failed': '{version} est installée, mais le redémarrage a échoué.',
  'machines.updateResult.not_restarted':
    '{version} est installée, mais pi-web n’a pas redémarré. L’ancienne version est toujours en cours d’exécution.',
  'machines.updateResult.no_return':
    'pi-web n’est pas revenu après le redémarrage. Démarrez-le sur cette machine.',
  'machines.updateResult.old_version':
    'pi-web a redémarré, mais exécute toujours {current}. Une autre copie de pi-web est peut-être installée sur cette machine.',
  'machines.updateResult.rolled_back':
    '{version} n’a pas démarré, la version précédente a donc été rétablie.',
  'machines.updateResult.blocked':
    "Pas de mise à jour : une mise à jour précédente n'y est pas terminée, ou a laissé des fichiers que quelqu'un doit examiner. Redémarrez pi-web là-bas, puis réessayez.",
  'machines.updateResult.interrupted':
    'La mise à jour a été interrompue parce que ce pi-web s’est arrêté. Recherchez les mises à jour pour voir la version installée là-bas.',
  'machines.updateResult.not_started': 'Non mis à jour, car une machine précédente a échoué.',
  'machines.updateResult.other_release':
    'Pas de mise à jour : npm sur cette machine propose une autre version que celle attendue.',
  'machines.updateLost':
    'Ce pi-web n’est pas revenu. Démarrez-le sur sa machine, puis rechargez la page.',

  // ── Updates that pi-web makes by itself at night ──
  // The switch of one computer. {from} and {until} are times such as 02:00.
  'autoUpdate.title': 'Mettre à jour automatiquement',
  'autoUpdate.titleOn': 'Mettre à jour pi-web automatiquement sur {name}',
  'autoUpdate.hint':
    'La nuit entre {from} et {until}, si cet ordinateur est allumé et que rien ne s’y est exécuté depuis {minutes} minutes. Une nouvelle version attend d’abord {hours} heures.',
  'autoUpdate.byDefault': 'Activé, sauf si vous le désactivez.',
  // The notice about it. {when} is a day and a time.
  'autoUpdate.toldHere': 'Vous en avez été informé sur cet ordinateur le {when}.',
  'autoUpdate.toldOnWebsite': 'Vous en avez été informé sur le site web le {when}.',
  'autoUpdate.onFromHere': 'Activé sur cet ordinateur le {when}.',
  'autoUpdate.onFromWebsite': 'Activé depuis le site web le {when}.',
  'autoUpdate.offFromHere': 'Désactivé sur cet ordinateur le {when}.',
  'autoUpdate.offFromWebsite': 'Désactivé depuis le site web le {when}.',
  'autoUpdate.saveFailed': 'Non modifié : {error}',
  // The notice, once, before the first such update. {name} is the computer.
  'autoUpdate.defaultTitle': 'pi-web se met à jour tout seul la nuit',
  'autoUpdate.defaultTitleOn': 'pi-web sur {name} se met à jour tout seul la nuit',
  'autoUpdate.defaultWhen':
    'Entre {from} et {until}, lorsque rien ne s’exécute sur l’ordinateur. pi-web redémarre alors. La première mise à jour a lieu au moins 24 heures après que vous avez vu ce message pour la première fois.',
  'autoUpdate.defaultOff':
    'Si vous ne voulez pas de cela, désactivez-le ici, ou à tout moment dans Paramètres → Machines → Mettre à jour automatiquement.',
  'autoUpdate.switchOff': 'Désactiver',
  // Why a computer cannot do it.
  'autoUpdate.problem.windows':
    'Non disponible sous Windows, car pi-web ne peut pas y revenir en arrière lorsqu’une nouvelle version ne démarre pas.',
  'autoUpdate.problem.noService':
    'Non disponible, car pi-web a été lancé manuellement sur cet ordinateur : rien ne le relancerait après une mise à jour. Exécutez /pi-web install dans pi pour le configurer comme service.',
  'autoUpdate.problem.pinned':
    'Non disponible, car les paramètres de pi maintiennent pi-web à une version fixe. Exécutez une fois /pi-web update dans pi sur cet ordinateur pour changer cela.',
  'autoUpdate.problem.npmCommand':
    'Non disponible, car pi utilise un autre gestionnaire de paquets que npm sur cet ordinateur.',
  'autoUpdate.problem.installedElsewhere':
    'Non disponible, car pi-web se trouve dans son propre dossier sur cet ordinateur. Mettez-le à jour de la même façon qu’il a été installé.',
  'autoUpdate.problem.devBuild': 'Non disponible pour une version de développement.',
  'autoUpdate.problem.other':
    'Non disponible sur cet ordinateur. Exécutez /pi-web update dans pi pour savoir pourquoi.',
  // The notice afterwards. {when} is a day and a time.
  'autoUpdate.done': 'pi-web s’est mis à jour vers la version {version}',
  // The same where a page shows several computers; {name} is the computer.
  'autoUpdate.doneOn': 'pi-web sur {name} s’est mis à jour vers la version {version}',
  'autoUpdate.failedOn': 'pi-web sur {name} n’a pas pu se mettre à jour vers la version {version}',
  'autoUpdate.doneWhen': 'Installé le {when}, pendant que rien ne s’exécutait.',
  'autoUpdate.whatIsNew': 'Nouveautés',
  'autoUpdate.failed': 'pi-web n’a pas pu se mettre à jour vers la version {version}',
  'autoUpdate.tooSlow': 'Le téléchargement a duré plus de 5 minutes et a été arrêté.',
  'autoUpdate.blocked':
    'Une mise à jour précédente n’est pas terminée ou a laissé des fichiers que quelqu’un doit examiner. Redémarrez pi-web, puis mettez-le à jour manuellement.',
  'autoUpdate.neverQuiet':
    'Pendant 3 nuits, quelque chose a commencé à s’exécuter sur l’ordinateur avant que la mise à jour ne soit prête.',
  'autoUpdate.otherRelease':
    'npm propose une autre version sur cet ordinateur, par exemple à cause d’un paramètre dans .npmrc.',
  'autoUpdate.triedAgain':
    '{current} continue de fonctionner. La même version est essayée pendant 3 nuits au maximum.',
  'autoUpdate.notTriedAgain':
    'Cette version ne sera pas réessayée automatiquement. La prochaine le sera.',
  'autoUpdate.ok': 'OK',

  // ── Notifications of the device ──
  // Shown outside pi-web when AI agents finished. {count} is a number of sessions,
  // always 2 or more; {machine} is a computer's name.
  'notification.responseOne': 'Réponse prête',
  'notification.responseMany': '{count} réponses prêtes',
  'notification.responseOnMachineOne': 'Réponse prête sur {machine}',
  'notification.responseOnMachineMany': '{count} réponses prêtes sur {machine}',

  // ── Not found (404) ──
  'notFound.heading': 'Cette page s’est égarée',
  'notFound.message': 'Même le chat ne l’a pas trouvée. Rentrons à la maison.',
  'notFound.back': 'Retour à pi-web',
  'notFound.catAlt': 'Un chat perplexe',
};
