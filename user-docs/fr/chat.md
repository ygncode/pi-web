# Discuter avec pi dans le navigateur

Ouvrez une session, écrivez dans la zone de saisie en bas et appuyez sur `Enter`. Sur un téléphone, touchez la flèche. La réponse s’affiche à mesure que pi l’écrit. Chaque session a son propre processus pi : plusieurs sessions peuvent donc travailler en même temps.

`Shift+Enter` commence une nouvelle ligne. Sur un ordinateur, `Shift+I` place le curseur dans la zone de saisie depuis n’importe quel endroit de la page.

Le texte et les images que vous n’avez pas envoyés restent dans la zone de saisie, même si vous rechargez la page ou si l’application est fermée. Ils sont conservés uniquement dans ce navigateur, pendant 30 jours au maximum.

Si l’application se ferme ou si la connexion est coupée pendant l’envoi d’un message, pi-web vérifie si celui-ci est arrivé. S’il trouve le message, la zone de saisie reste vide. Sinon, ou s’il ne peut pas le savoir, le texte revient avec une note. Dans ce cas, regardez dans le chat avant de le renvoyer : un message qui lance un skill, par exemple, peut revenir alors qu’il est bien arrivé.

## Changer de cap pendant que pi travaille

Vous n’êtes pas obligé d’attendre que pi ait terminé :

- **Mettez en file** un message avec `Enter`. Il est envoyé à la fin de l’exécution en cours.
- **Réorientez** pi avec `Ctrl+Enter`, ou `⌘Enter` sur un Mac. pi reçoit le message pendant l’exécution en cours et en tient compte.
- **Arrêtez** l’exécution avec le bouton d’arrêt. Il est présent tant que la zone de saisie est vide.

![Deux messages attendent dans la file au-dessus de la zone de saisie, avec des boutons pour envoyer ou retirer chacun d’eux](../assets/media/queue-dark.webp)

Les messages en file sont stockés sur votre ordinateur, pas dans le navigateur. Ils sont envoyés même si vous fermez la page. **Mettre en pause** les retient jusqu’à ce que vous repreniez l’envoi.

Quand la zone de saisie est vide, les touches fléchées permettent de parcourir la file : `E` modifie un message, `Backspace` le retire et `Enter` l’envoie immédiatement.

## Ajouter des fichiers et des images

Tapez `@` et une partie d’un nom pour indiquer à pi un fichier ou un dossier du projet :

![La saisie de @tra affiche les fichiers correspondants dans une liste au-dessus de la zone de saisie](../assets/media/mentions-dark.webp)

Collez une image dans la zone de saisie, ou choisissez-en une avec le trombone. Une image peut faire jusqu’à 10 Mo, et un message jusqu’à 32 Mo.

## Utiliser des commandes et des skills

Tapez `/` au début d’un message pour voir vos modèles de prompt et vos skills :

![La saisie d’une barre oblique affiche /compact, /reload, les modèles de prompt et les skills avec leur description](../assets/media/commands-dark.webp)

`/reload` redémarre pi pour cette session, afin qu’il utilise les nouveaux serveurs MCP, extensions et skills.

Les commandes des extensions de pi ne figurent pas dans cette liste. Elles ont été conçues pour le terminal, et beaucoup ont besoin de son écran.

## Exécuter une commande vous-même

Commencez un message par `!` pour exécuter une commande dans le dossier de la session, sur la machine de la session :

```text
!git status
```

La sortie s’affiche dans le chat. pi la voit avec votre message suivant, comme dans le terminal de pi. Avec `!!` au lieu de `!`, pi ne la voit pas.

- Une ligne au-dessus du texte indique qu’il sera exécuté comme une commande. Si vous vouliez envoyer un message, choisissez-y **Envoyer comme message**.
- La commande s’exécute immédiatement, même pendant que pi travaille. Une seule commande à la fois peut s’exécuter dans une session.
- Une commande ne peut rien vous demander, et sa durée n’est pas limitée. Mettez-y fin avec **Arrêter**. Pour tout ce qui est plus long, utilisez le [terminal](browser-terminal.md).
- **La sortie de `!!` est aussi enregistrée dans le fichier de la session.** Elle est seulement exclue de ce que reçoit le modèle. Ne l’utilisez pas pour afficher un mot de passe.

## Répondre aux questions

Quand pi a besoin d’une décision, il peut poser une question avec une liste de réponses. Cliquez sur l’une d’elles, ou écrivez votre propre réponse dans la zone de saisie.

![Une question de pi avec deux réponses cliquables](../assets/media/question-dark.webp)

## Changer de modèle ou de niveau de réflexion

Cliquez sur le nom du modèle sous la zone de saisie, ou appuyez sur `Ctrl+I` dans celle-ci, puis tapez du texte pour rechercher. Le changement s’applique à cette session, à partir du message suivant.

![La liste des modèles, regroupés par fournisseur, avec un champ de recherche](../assets/media/models-dark.webp)

Cliquez sur le niveau de réflexion à côté, ou appuyez sur `Shift+Tab` dans la zone de saisie, pour obtenir plus ou moins de raisonnement. Pour choisir les réglages de départ des nouvelles sessions, consultez [Modèles et serveurs MCP](models-and-mcp.md).

## Libérer le contexte

L’anneau à côté du bouton d’envoi indique quelle part de la fenêtre de contexte du modèle est utilisée. Cliquez dessus pour voir les chiffres.

![La fenêtre de contexte : 44.5k tokens utilisés sur 1.0M, et un bouton pour compacter](../assets/media/context-dark.webp)

**Compacter le contexte** remplace les anciens messages par un résumé, pour refaire de la place. pi le fait aussi de lui-même quand le contexte est presque plein.

Vous pouvez préciser ce que le résumé doit conserver :

```text
/compact keep the decisions about the database
```

Toute la conversation reste dans le fichier de la session. Seul ce que voit le modèle est raccourci.

## Poser une question en parallèle

**btw**, en bas à droite, ouvre une petite fenêtre de chat pour une question rapide. C’est une session distincte : votre conversation principale et son contexte restent donc tels quels.
