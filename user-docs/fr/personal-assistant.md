# pi-web comme votre assistant personnel

pi-web ne sert pas qu'à coder — vous pouvez en faire un **assistant IA personnel** qui vit sur votre ordinateur, comme avoir votre propre OpenClaw ou Hermes.

## Comment ça marche

Vous créez un dossier dédié sur votre machine — c'est là que vit votre assistant. À l'intérieur, vous placez un fichier `APPEND_SYSTEM.md` qui définit qui est votre assistant, ce qu'il sait et comment il se comporte. pi-web vous offre une belle interface de chat pour lui parler depuis n'importe quel appareil.

## Étape par étape

### 1. Créez le dossier de votre assistant

Choisissez un dossier sur votre ordinateur. Quelque chose comme :

```
~/my-assistant/
```

### 2. Définissez votre assistant

Créez un fichier `APPEND_SYSTEM.md` dans ce dossier. C'est ici que vous dites à pi qui est votre assistant :

```markdown
# My Personal Assistant

You are Jarvis, my personal AI assistant. You help me with:

- Daily planning and reminders
- Research and summarization
- Drafting emails and messages
- Brainstorming ideas
- Keeping track of things I mention

## About me

- I'm a software engineer who works remotely
- I have a cat named Pixel
- I prefer short, direct answers
- My timezone is PST

## Rules

- Be concise — I value brevity
- If you don't know something, say so
- Proactively remind me of things I asked you to track
```

pi ajoute automatiquement ceci au prompt système de chaque conversation, ainsi votre assistant sait toujours qui vous êtes et comment vous aider.

### 3. Démarrez une session dans ce dossier

Dans pi-web, créez une nouvelle session pointant vers `~/my-assistant/` (ou le nom que vous lui avez donné). C'est tout — vous parlez à votre assistant personnel.

### 4. Utilisez-le partout

Installez pi-web en tant que PWA sur votre téléphone, votre tablette ou votre ordinateur portable. Votre assistant est toujours là — demandez-lui ce que vous voulez, à tout moment.

## Des idées pour votre assistant

| Rôle | Ce qu'il faut mettre dans APPEND_SYSTEM.md |
|---|---|
| 🧠 **Coach de vie** | Vos objectifs, les habitudes que vous travaillez, des pistes pour votre journal |
| 🏠 **Gestionnaire du foyer** | Format de liste de courses, préférences des membres de la famille, planification des repas |
| 💼 **Complice de travail** | Votre rôle, vos projets en cours, format de compte rendu de réunion, contexte de l'entreprise |
| 📚 **Partenaire d'étude** | Ce que vous apprenez, style d'explication préféré, mode quiz |
| ✍️ **Assistant de rédaction** | Votre style d'écriture, préférences de ton, formats courants que vous utilisez |

## Ajoutez plus de contexte

Vous pouvez mettre dans le dossier de votre assistant tout ce qui aide pi à être plus utile :

- `notes/` — fichiers de référence que votre assistant peut lire
- `context.md` — informations de contexte sur votre vie ou votre travail
- `projects.md` — projets en cours et leur état

pi peut lire les fichiers du dossier, alors plus vous lui donnez de contexte, meilleur il devient.

## Demandez des choses à pi-web

Après `pi install npm:@ygncode/pi-web@beta`, les sessions peuvent parler à pi-web lui-même. Essayez :

- « Ajoute une tâche planifiée à 2 h du matin, heure de Singapour, pour résumer ma boîte de réception »
- « Liste mes tâches planifiées pi-web »
- « Mets en pause la tâche planifiée de la boîte de réception »
- « Écris ça dans les notes »
- « Passe pi-web en mode sombre / désactive le titre automatique »
- « Renomme cette session en “triage de la boîte de réception” »
- « Démarre une session dans ~/blog et demande-lui de rédiger l'article de la semaine »
- « Ajoute ~/work/api comme projet »

La skill intégrée **/skill:pi-web** fait cela via l'API propre de pi-web, donc le résultat est le même que si vous le faisiez dans le navigateur. Une tâche planifiée qu'elle crée est une vraie tâche planifiée pi-web (celles que vous modifiez sur `/schedules`). Chaque déclenchement démarre une **nouvelle** session, les instructions doivent donc être autonomes — « résume les mails non lus dans ~/inbox » fonctionne ; « continue ce qu'on faisait » non.

Les tâches planifiées ne s'exécutent que tant que pi-web tourne.

---

> 💡 **Astuce :** Commencez simple. Quelques lignes sur qui vous êtes et comment vous voulez que l'assistant se comporte. Améliorez au fil du temps, à mesure que vous apprenez ce qui fonctionne.
