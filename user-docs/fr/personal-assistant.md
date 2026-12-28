# Faites de pi votre assistant personnel

pi ne sert pas qu'à écrire du code. Donnez-lui un dossier à lui et une description de son travail : vous avez alors un assistant qui tourne sur votre ordinateur, utilise le modèle que vous choisissez et fonctionne depuis votre téléphone.

## La mise en place

### 1. Créez un dossier

```bash
mkdir ~/assistant
```

### 2. Décrivez votre assistant

Créez un fichier nommé `AGENTS.md` dans ce dossier. pi le lit au début de chaque session qui s'y déroule.

```markdown
# My assistant

You are my personal assistant. You help me plan my days, draft messages
and remember things.

## About me

- I work remotely as a designer. My time zone is Europe/Berlin.
- I like short, direct answers.

## How to work

- My tasks are in tasks.md, my appointments in calendar.md.
- When I ask you to remember something, add it to notes.md.
- If you do not know something, say so.
- Ask before you send, delete or buy anything.
```

### 3. Démarrez-y une session

Dans pi-web, ouvrez **Gérer les projets**, saisissez `~/assistant` sous **Enregistrer un dossier** et choisissez **Ajouter**. Ouvrez ensuite le menu à côté du dossier dans la barre latérale, choisissez **Nouveau** et dites bonjour.

### 4. Installez-le sur votre téléphone

Configurez [pi-web sur votre téléphone](phone.md) et ajoutez-le à l'écran d'accueil.

> **Vous utilisez `APPEND_SYSTEM.md` ?** Les versions précédentes de cette page indiquaient de placer ce fichier dans le dossier. pi ne le lit pas à cet endroit. Renommez-le en `AGENTS.md`. Si vous voulez que le texte figure dans le prompt système lui-même, déplacez le fichier vers `.pi/APPEND_SYSTEM.md`, ouvrez pi une fois dans ce dossier depuis un terminal et tapez `/trust` : pi ignore ce fichier dans un dossier que vous n'avez pas approuvé.

## Donnez-lui des informations

Tout ce qui se trouve dans le dossier peut servir : notes, listes, documents. pi ouvre les fichiers quand il en a besoin. Citez les plus importants dans `AGENTS.md`, pour qu'il sache qu'ils existent.

| Assistant pour | À mettre dans le dossier |
|---|---|
| L'organisation | Tâches, rendez-vous, objectifs |
| La maison | Liste de courses, ce que chacun aime manger, modes d'emploi |
| Les études | Notes de cours, liste de sujets, la façon dont vous aimez qu'on vous explique les choses |
| L'écriture | Des textes dont vous êtes fier, des notes sur votre style |

Pour le connecter à un agenda ou à un autre service, ajoutez un [serveur MCP](models-and-mcp.md#add-an-mcp-server).

## Laissez-le travailler seul

Utilisez une [planification](schedules.md) pour les choses qui se répètent :

> Chaque jour de semaine à 7 h, lis tasks.md et calendar.md, et dis-moi ce qui compte aujourd'hui.

Une planification démarre une nouvelle session à chaque fois. Ce que l'assistant doit retenir doit se trouver dans un fichier.

## Laissez-le gérer pi-web

Vous pouvez le lui demander avec vos propres mots :

- « Rappelle-moi chaque vendredi à 17 h d'écrire mon rapport. »
- « Démarre une session dans ~/blog et demande-lui de rédiger l'article de la semaine. »
- « Écris ça dans les notes. »
- « Passe pi-web en mode sombre. »

[En savoir plus sur ce qu'il sait faire](pi-web-ctl.md)

## À garder en tête

- L'assistant a les mêmes droits que votre utilisateur sur cet ordinateur. Il n'est pas limité à son dossier.
- Vos messages et les fichiers qu'il lit sont envoyés au fournisseur du modèle choisi. Avec un modèle sur votre propre ordinateur, ils y restent.
