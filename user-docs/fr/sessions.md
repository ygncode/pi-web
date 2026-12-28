# Trouver et gérer vos sessions pi

pi-web liste toutes les sessions que pi a enregistrées sur votre ordinateur, y compris celles lancées depuis le terminal. Elles sont regroupées par projet, c’est-à-dire par le dossier dans lequel la session a été démarrée.

## Trouver une session

- **Projets**, dans la barre latérale, affiche chaque projet avec ses dernières sessions.
- **Sessions** liste les sessions d’un projet par date, avec un champ de recherche.
- **`⌘K` ou `Ctrl+K`** lance une recherche depuis n’importe où sur la page.

La recherche porte sur les noms, les projets, les modèles et les identifiants de session. Elle ne cherche pas dans les messages.

Un chat qui bouge à côté d’une session signifie que pi y travaille. Quand il a terminé, une marque reste affichée jusqu’à ce que vous ouvriez la session.

## Démarrer une session

- **Dans le projet où vous êtes :** **Nouveau** en haut, ou `⌘T` / `Ctrl+T`. La session utilise le modèle de la session ouverte. Certains navigateurs réservent `⌘T` à l’ouverture d’un nouvel onglet.
- **Dans un autre projet :** choisissez **Nouveau** dans le menu à côté du projet, dans la barre latérale.
- **Dans un nouveau dossier :** ouvrez **Gérer les projets**, saisissez le chemin sous **Enregistrer un dossier** et choisissez **Ajouter**. Le dossier apparaît alors dans la barre latérale et vous pouvez y démarrer une session.
- **Laissez pi le faire :** une session peut en démarrer d’autres et leur confier du travail. [Une session pilote](manage-sessions.md)

## Choisir les projets affichés

Ouvrez **Gérer les projets** (`⌘P` / `Ctrl+P`), activez le filtre et cochez les projets voulus. Les projets masqués ne sont pas supprimés.

## Noms

Les sessions se nomment toutes seules. Par défaut, pi-web reprend les mots importants de vos messages, ce qui ne demande aucune IA et ne coûte rien. Sous **Paramètres → Titres de session**, vous pouvez choisir un modèle pour obtenir de meilleurs noms, ne nommer chaque session qu’une seule fois ou désactiver cette fonction.

Un nom que vous donnez vous-même n’est jamais remplacé : utilisez **Renommer** dans le menu à côté de la session.

## Se déplacer dans une longue session

L’onglet **Plan** montre toute la conversation, y compris les étapes de l’agent et toutes les branches. Cliquez sur une ligne pour y aller.

![Le plan d’une session : messages et appels d’outils sous forme d’arbre, avec des filtres au-dessus](../assets/media/outline-dark.webp)

Les filtres affichent uniquement vos propres messages, ou uniquement ceux que vous avez étiquetés. Pour étiqueter un message, utilisez le bouton d’étiquette qui apparaît quand vous le survolez.

Le bouton de lien à côté copie un lien qui mène exactement à ce message.

## Essayer une autre direction

- **Dupliquer** crée une nouvelle session qui s’arrête au message de votre choix. Utilisez-le pour essayer une autre idée à partir du même point de départ.
- **Cloner** copie la session telle que vous la voyez. Les autres branches du plan ne sont pas copiées.

Les deux se trouvent dans le menu de la session (**⋯**) et laissent l’original tel quel.

## Archiver ou supprimer

Le menu à côté d’une session ou d’un projet propose les deux :

- **Archiver** la ou le met de côté. L’élément est conservé dans la section **Archiver**, en bas de la barre latérale, et vous pouvez le restaurer.
- **Supprimer** efface définitivement les fichiers.

## Télécharger une session

Le bouton **JSONL** en haut d’une session télécharge le fichier de session tel que pi l’a écrit : un objet JSON par ligne. Les fichiers présents sur votre ordinateur se trouvent dans `~/.pi/agent/sessions`.

Une session peut contenir le contenu de fichiers, la sortie de commandes et les secrets qui y figuraient. Relisez-la avant de la partager.

## Voir les jetons et le coût

**Utilisation du modèle**, dans le menu de la session, affiche les jetons et le coût de la session pour chaque modèle. Ces chiffres proviennent de ce que pi a enregistré.
