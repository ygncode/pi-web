# pi-web comme assistant personnel

pi-web ne sert pas qu'à coder : vous pouvez en faire un **assistant IA personnel** qui vit sur votre ordinateur, un peu comme avoir votre propre OpenClaw ou Hermes.

## Comment ça marche

Vous créez un dossier dédié sur votre machine : c'est là que vit votre assistant. Vous y déposez un fichier `APPEND_SYSTEM.md` qui définit qui est votre assistant, ce qu'il sait et comment il se comporte. pi-web vous offre une belle interface de discussion pour lui parler depuis n'importe quel appareil.

## Pas à pas

### 1. Créer le dossier de votre assistant

Choisissez un dossier sur votre ordinateur. Par exemple :

```
~/my-assistant/
```

### 2. Définir votre assistant

Créez un fichier `APPEND_SYSTEM.md` dans ce dossier. C'est là que vous indiquez à pi qui est votre assistant :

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

pi ajoute automatiquement ce contenu au prompt système de chaque conversation : votre assistant sait ainsi toujours qui vous êtes et comment vous aider.

### 3. Démarrer une session dans ce dossier

Dans pi-web, créez une nouvelle session pointant vers `~/my-assistant/` (ou le nom que vous lui avez donné). C'est tout : vous parlez à votre assistant personnel.

### 4. L'utiliser de partout

Installez pi-web en tant que PWA sur votre téléphone, votre tablette ou votre ordinateur portable. Votre assistant est toujours là : demandez-lui ce que vous voulez, quand vous voulez.

## Des idées pour votre assistant

| Rôle | Quoi mettre dans APPEND_SYSTEM.md |
|---|---|
| 🧠 **Coach de vie** | Vos objectifs, les habitudes que vous travaillez, des questions pour votre journal |
| 🏠 **Intendant de la maison** | Format de la liste de courses, préférences des membres de la famille, planification des repas |
| 💼 **Collègue de travail** | Votre rôle, les projets en cours, le format des comptes rendus de réunion, le contexte de l'entreprise |
| 📚 **Partenaire d'étude** | Ce que vous apprenez, le style d'explication préféré, un mode interrogation |
| ✍️ **Assistant de rédaction** | Votre style d'écriture, le ton que vous préférez, les formats que vous utilisez souvent |

## Ajouter du contexte

Vous pouvez mettre dans le dossier de votre assistant tout ce qui aide pi à être plus utile :

- `notes/` : des fichiers de référence que votre assistant peut lire
- `context.md` : des informations générales sur votre vie ou votre travail
- `projects.md` : les projets en cours et leur état d'avancement

pi peut lire les fichiers du dossier : plus vous lui donnez de contexte, meilleur il devient.

## Demander à pi-web d'agir

Après `pi install npm:@ygncode/pi-web@beta`, les sessions peuvent dialoguer avec pi-web lui-même.
Essayez :

- « Ajoute une tâche planifiée à 2 h du matin, heure de Singapour, pour résumer ma boîte de réception »
- « Liste mes tâches planifiées pi-web »
- « Mets en pause la tâche planifiée de la boîte de réception »
- « Écris ça dans les notes »
- « Passe pi-web en mode sombre / désactive les titres automatiques »
- « Crée-moi un thème pi-web qui ressemble à Solarized et active-le »
- « Renomme cette session en “tri de la boîte de réception” »
- « Démarre une session dans ~/blog et demande-lui de rédiger l'article de cette semaine »
- « Ajoute ~/work/api comme projet »

La compétence intégrée **/skill:pi-web** fait tout cela via la propre API de pi-web : le
résultat est donc le même que si vous le faisiez dans le navigateur. Une tâche planifiée qu'elle crée est une
véritable tâche planifiée pi-web (les mêmes que vous modifiez sur `/schedules`). Chaque déclenchement démarre une **nouvelle**
session : les instructions doivent donc se suffire à elles-mêmes. « Résume les e-mails non lus dans
~/inbox » fonctionne ; « continue ce qu'on faisait » ne fonctionne pas.

Les tâches planifiées ne s'exécutent que lorsque pi-web est en cours d'exécution.

---

> 💡 **Astuce :** commencez simplement. Quelques lignes sur qui vous êtes et sur la façon dont vous voulez que l'assistant se comporte suffisent. Améliorez-les au fil du temps, à mesure que vous découvrez ce qui fonctionne.
