# Discuter avec pi dans le navigateur

Ouvrez une session, écrivez dans la zone en bas et appuyez sur `Enter`. Sur un téléphone, touchez la flèche. La réponse s’affiche pendant que pi l’écrit. Chaque session a son propre processus pi, donc plusieurs sessions peuvent travailler en même temps.

`Shift+Enter` passe à la ligne. Sur un ordinateur, `Shift+I` place le curseur dans la zone de message depuis n’importe où sur la page.

## Changer de cap pendant que pi travaille

Inutile d’attendre que pi ait terminé :

- Mettez un message en **file** avec `Enter`. Il est envoyé à la fin du run en cours.
- **Réorientez** pi avec `Ctrl+Enter`, ou `⌘Enter` sur un Mac. pi reçoit le message pendant le run en cours et en tient compte.
- **Arrêtez** le run avec le bouton d’arrêt. Il apparaît tant que la zone de message est vide.

![Deux messages attendent dans la file au-dessus de la zone de message, avec des boutons pour envoyer ou supprimer chacun](../assets/media/queue-dark.webp)

Les messages en file sont enregistrés sur votre ordinateur, pas dans le navigateur. Ils sont envoyés même si vous fermez la page. **Mettre en pause** les retient jusqu’à ce que vous repreniez.

Quand la zone de message est vide, les touches fléchées parcourent la file : `E` modifie un message, `Backspace` le supprime et `Enter` l’envoie tout de suite.

## Ajouter des fichiers et des images

Tapez `@` suivi d’une partie du nom pour indiquer à pi un fichier ou un dossier du projet :

![En tapant @tra, les fichiers correspondants s’affichent dans une liste au-dessus de la zone de message](../assets/media/mentions-dark.webp)

Collez une image dans la zone de message, ou choisissez-en une avec le trombone. Une image peut peser jusqu’à 10 Mo, et un message jusqu’à 32 Mo.

## Utiliser des commandes et des skills

Tapez `/` au début d’un message pour voir vos modèles de prompts et vos skills :

![En tapant une barre oblique, la liste affiche /compact, /reload, les modèles de prompts et les skills avec leurs descriptions](../assets/media/commands-dark.webp)

`/reload` relance pi pour cette session, afin qu’il utilise les nouveaux serveurs MCP, extensions et skills.

Les commandes des extensions de pi ne figurent pas dans cette liste. Elles ont été conçues pour le terminal, et beaucoup ont besoin de son écran.

## Répondre aux questions

Quand pi a besoin d’une décision, il peut poser une question avec une liste de réponses. Cliquez sur l’une d’elles, ou écrivez votre propre réponse dans la zone de message.

![Une question de pi avec deux réponses à cliquer](../assets/media/question-dark.webp)

## Changer de modèle ou de niveau de réflexion

Cliquez sur le nom du modèle sous la zone de message, ou appuyez sur `Ctrl+I` dans la zone, puis tapez pour chercher. Le changement s’applique à cette session, à partir du message suivant.

![La liste des modèles, regroupés par fournisseur, avec un champ de recherche](../assets/media/models-dark.webp)

Cliquez sur le niveau de réflexion à côté, ou appuyez sur `Shift+Tab` dans la zone, pour plus ou moins de raisonnement. Pour choisir le réglage de départ des nouvelles sessions, voir [Modèles et MCP](models-and-mcp.md).

## Libérer du contexte

L’anneau à côté du bouton d’envoi indique quelle part de la fenêtre de contexte du modèle est utilisée. Cliquez dessus pour voir les chiffres.

![La fenêtre de contexte : 44,5k tokens utilisés sur 1,0M, et un bouton pour compacter](../assets/media/context-dark.webp)

**Compacter le contexte** remplace les anciens messages par un résumé, pour retrouver de la place. pi le fait aussi tout seul quand le contexte est presque plein.

Vous pouvez préciser ce que le résumé doit conserver :

```text
/compact keep the decisions about the database
```

La conversation entière reste dans le fichier de session. Seul ce que voit le modèle devient plus court.

## Poser une question à part

**btw**, en bas à droite, ouvre une petite fenêtre de discussion pour une question rapide. C’est une session distincte : votre conversation principale et son contexte restent inchangés.
