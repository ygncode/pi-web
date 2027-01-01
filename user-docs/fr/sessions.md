# Retrouver et gérer vos sessions pi

pi-web affiche toutes les sessions que pi a enregistrées sur votre ordinateur, y compris celles du terminal. Elles sont regroupées par projet, c’est-à-dire par dossier dans lequel la session a été démarrée.

## Retrouver une session

- **Projets**, dans la barre latérale, affiche chaque projet avec ses dernières sessions.
- **Sessions** affiche les sessions d’un projet par date, avec un champ de recherche.
- **`⌘K` ou `Ctrl+K`** lance une recherche depuis n’importe quel endroit de la page.

Si la barre latérale est étroite, seul l’onglet ouvert affiche son nom. Les autres affichent une icône.

La recherche porte sur les noms, les projets, les modèles et les identifiants de session. Elle ne porte pas sur le contenu des messages.

Un chat animé à côté d’une session signifie que pi y travaille. Quand il a terminé, une marque reste affichée jusqu’à ce que vous ouvriez la session.

## Démarrer une session

- **Dans le projet où vous êtes :** **Nouveau** en haut, ou `⌘T` / `Ctrl+T`. La nouvelle session utilise le modèle de la session ouverte. Certains navigateurs réservent `⌘T` à l’ouverture d’un nouvel onglet.
- **Dans un autre projet :** choisissez **Nouveau** dans le menu à côté du projet, dans la barre latérale.
- **Dans un nouveau dossier :** ouvrez **Gérer les projets**, saisissez le chemin sous **Enregistrer un dossier** et choisissez **Ajouter**. Le dossier apparaît alors dans la barre latérale et vous pouvez y démarrer une session.
- **Laisser pi s’en charger :** une session peut en démarrer d’autres et leur confier du travail. [Une session en gère d’autres](manage-sessions.md)

## Choisir les projets affichés

Ouvrez **Gérer les projets** (`⌘P` / `Ctrl+P`), activez le filtre et cochez les projets voulus. Les projets masqués ne sont pas supprimés.

## Noms

Les sessions se nomment toutes seules. Par défaut, pi-web reprend les mots importants de vos messages, ce qui ne nécessite aucune IA et ne coûte rien. Sous **Paramètres → Titres de session**, vous pouvez choisir un modèle pour obtenir de meilleurs noms, ne nommer chaque session qu’une seule fois ou désactiver cette fonction.

Avec un modèle, pi-web l’interroge une fois pour **chaque message** que vous envoyez, et chaque demande consomme quelques tokens. Choisissez **Une fois par session** pour ne l’interroger qu’une seule fois, ainsi qu’un petit modèle rapide. Si le modèle échoue ou met plus de 25 secondes, la session reçoit le nom simple.

Un nom que vous donnez vous-même n’est jamais remplacé : utilisez **Renommer** dans le menu à côté de la session.

## Se déplacer dans une longue session

Une longue session s’ouvre sur ses messages les plus récents. Les messages précédents et le plan arrivent un instant plus tard. En attendant, les totaux au-dessus de la discussion affichent **…** et l’onglet **Plan** indique **Chargement…**.

L’onglet **Plan** de la barre latérale montre toute la conversation, y compris les étapes de l’agent et toutes les branches. Cliquez sur une ligne pour y accéder.

![Le plan d’une session : messages et appels d’outils sous forme d’arborescence, avec des filtres au-dessus](../assets/media/outline-dark.webp)

Les filtres permettent de n’afficher que vos propres messages, ou que ce que vous avez étiqueté. Pour étiqueter un message, utilisez le bouton en forme d’étiquette qui apparaît quand vous le survolez.

Le bouton de lien, juste à côté, copie un lien vers ce message précis. Si vous ouvrez un lien vers un message plus ancien, la discussion reste à cet endroit quand de nouvelles réponses arrivent. Pour suivre à nouveau les nouveaux messages, faites défiler jusqu’au message le plus récent, cliquez sur la flèche en bas ou envoyez un message.

## Essayer une autre direction

- **Dupliquer** crée une nouvelle session qui s’arrête au message que vous choisissez. Utilisez cette option pour essayer une deuxième idée à partir du même point de départ.
- **Cloner** copie la session telle que vous la voyez. Les autres branches du plan ne sont pas copiées.

Les deux options se trouvent dans le menu de la session (**⋯**) et laissent l’original tel quel.

## Archiver ou supprimer

Le menu à côté d’une session ou d’un projet propose les deux :

- **Archiver** met l’élément de côté. Il est conservé dans la section **Archive** en bas de la barre latérale, et vous pouvez le restaurer.
- **Supprimer** efface définitivement les fichiers.

## Télécharger une session

Le bouton **JSONL** en haut d’une session télécharge le fichier de session tel que pi l’a écrit : un objet JSON par ligne. Sur votre ordinateur, les fichiers se trouvent dans `~/.pi/agent/sessions`.

Une session peut contenir le contenu de fichiers, la sortie de commandes et les secrets qui y sont apparus, y compris la sortie des [commandes `!!`](chat.md#run-a-command-yourself). Relisez-la avant de la partager.

## Voir les tokens et le coût

**Utilisation du modèle**, dans le menu de la session, affiche les tokens et le coût de la session pour chaque modèle. Les chiffres proviennent de ce que pi a enregistré.
