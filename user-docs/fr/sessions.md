# Retrouver et gérer vos sessions pi

pi-web liste toutes les sessions que pi a enregistrées sur votre ordinateur, y compris celles lancées depuis le terminal. Elles sont regroupées par projet, c'est-à-dire le dossier dans lequel la session a démarré.

## Retrouver une session

- **Projets**, dans la barre latérale, affiche chaque projet avec ses dernières sessions.
- **Sessions** liste les sessions d'un projet par date, avec un champ de recherche.
- **`⌘K` ou `Ctrl+K`** cherche dans tous les projets qui ne sont pas [masqués](#choose-which-projects-you-see), depuis n'importe où sur la page. Tant que vous ne tapez rien, la liste montre le projet ouvert. Avant la beta.65, la recherche portait uniquement sur le projet ouvert si vous n'aviez pas d'autres machines.

Si la barre latérale est étroite, seul l'onglet ouvert affiche son nom. Les autres affichent une icône.

La recherche porte sur les noms, les projets, les modèles et les identifiants de session. Elle ne cherche pas dans les messages.

Un chat qui bouge à côté d'une session signifie que pi y travaille. Quand il a terminé, une marque reste affichée jusqu'à ce que vous ouvriez la session.

## Démarrer une session

- **Dans le projet où vous êtes :** **Nouveau** en haut, ou `⌘T` / `Ctrl+T`. La session utilise le modèle de la session ouverte. Certains navigateurs réservent `⌘T` à l'ouverture d'un nouvel onglet.
- **Dans un autre projet :** choisissez **Nouveau** dans le menu à côté du projet, dans la barre latérale.
- **Dans un nouveau dossier :** ouvrez **Gérer les projets**, saisissez le chemin sous **Enregistrer un dossier** et choisissez **Ajouter**. Le dossier apparaît alors dans la barre latérale et vous pouvez y démarrer une session.
- **Laissez pi s'en charger :** une session peut en démarrer d'autres et leur confier du travail. [Une session en gère d’autres](manage-sessions.md)

## Choisir les projets affichés

Pour masquer un projet, choisissez **Masquer** (à partir de la beta.65) dans le menu à côté de lui. Rien n'est supprimé, et ce qui tourne dans ce projet continue. Le projet dans lequel vous êtes reste affiché jusqu'à ce que vous en ouvriez un autre. Pour le revoir, choisissez **Annuler**, ou sélectionnez **1 projet masqué** sous la liste et cochez-le.

Pour faire un choix parmi de nombreux projets, ouvrez **Gérer les projets** (`⌘P` / `Ctrl+P`), activez le filtre et cochez les projets voulus. Si vous activez le filtre vous-même, les nouveaux projets restent masqués tant que vous ne les cochez pas. Si c'est **Masquer** qui l'a activé, les nouveaux projets s'affichent quand même.

## Noms

Les sessions se nomment toutes seules. Par défaut, pi-web reprend les mots importants de vos messages, ce qui ne demande pas d'IA et ne coûte rien. Dans **Paramètres → Titres de session**, vous pouvez choisir un modèle pour obtenir de meilleurs noms, ne nommer chaque session qu'une fois, ou désactiver le nommage.

Avec un modèle, pi-web l'interroge une fois pour **chaque message** que vous envoyez, ce qui consomme à chaque fois quelques tokens. Choisissez **Une fois par session** pour ne l'interroger qu'une seule fois, ainsi qu'un petit modèle rapide. Si le modèle échoue ou met plus de 25 secondes à répondre, la session reçoit le nom simple.

Un nom que vous donnez vous-même n'est jamais remplacé : utilisez **Renommer** dans le menu à côté de la session.

## Se déplacer dans une longue session

Une longue session s'ouvre sur ses messages les plus récents. Les plus anciens et le plan arrivent un instant après. En attendant, les totaux au-dessus du chat affichent **…** et l'onglet **Plan** indique **Chargement…**.

L'onglet **Plan** de la barre latérale montre toute la conversation, y compris les étapes de l'agent et toutes les branches. Cliquez sur une ligne pour vous y rendre.

![Le plan d'une session : les messages et les appels d'outils sous forme d'arbre, avec les filtres au-dessus](../assets/media/outline-dark.webp)

Les filtres permettent de n'afficher que vos propres messages, ou seulement ceux que vous avez étiquetés. Pour étiqueter un message, utilisez le bouton d'étiquette qui apparaît quand vous le survolez.

Le bouton de lien à côté copie un lien vers ce message précis. Si vous ouvrez un lien vers un ancien message, le chat reste à cet endroit quand de nouvelles réponses arrivent. Pour suivre à nouveau les nouveaux messages, faites défiler jusqu'au plus récent, cliquez sur la flèche en bas ou envoyez un message.

## Essayer une autre piste

- **Dupliquer** crée une nouvelle session qui s'arrête au message choisi. Servez-vous-en pour essayer une deuxième idée à partir du même point de départ.
- **Cloner** copie la session telle que vous la voyez. Les autres branches du plan ne sont pas copiées.

Les deux se trouvent dans le menu de la session (**⋯**) et laissent l'originale telle quelle.

## Archiver ou supprimer

Le menu à côté d'une session ou d'un projet propose les deux :

- **Archiver** la ou le met de côté. L'élément est conservé dans la section **Archiver**, en bas de la barre latérale, et vous pouvez le restaurer.
- **Supprimer** efface définitivement les fichiers.

## Télécharger une session

Le bouton **JSONL** en haut d'une session télécharge le fichier de session tel que pi l'a écrit : un objet JSON par ligne. Les fichiers sur votre ordinateur se trouvent dans `~/.pi/agent/sessions`.

Une session peut contenir le contenu de fichiers, la sortie de commandes et les secrets qui y figuraient, ainsi que la sortie des [commandes `!!`](chat.md#run-a-command-yourself). Relisez-la avant de la partager.

## Voir les tokens et le coût

**Utilisation du modèle**, dans le menu de la session, affiche les tokens et le coût de la session pour chaque modèle. Les chiffres proviennent de ce que pi a enregistré.

**Statistiques**, dans le même menu, à partir de la beta.65, additionne toutes les sessions de cet ordinateur, archivées comprises : tokens, coût estimé et temps de travail sur les 7, 30 ou 90 derniers jours ou depuis le début, avec le détail des modèles, des projets et des heures. La première fois, cela prend un moment si vous avez beaucoup de sessions.

- Le coût correspond à ce que coûtent les modèles aux tarifs publics de leur API. Avec un abonnement, vous ne payez pas ce montant.
- Le temps de travail correspond à la durée pendant laquelle pi a répondu et exécuté des outils. Les durées des sessions qui ont tourné en même temps s'additionnent.
- Les sessions supprimées ne sont pas comptées.
- Si vous avez ajouté d'[autres machines](machines.md), **Toutes les machines** les additionne et affiche chacune d'elles. Une machine éteinte ou dotée d'une version plus ancienne de pi-web est signalée par son nom et n'entre pas dans les totaux.
- Vos autres machines n'envoient que des chiffres et les noms des modèles, jamais de sessions ni de projets.
