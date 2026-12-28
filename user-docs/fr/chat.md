# Discuter avec pi dans le navigateur

Ouvrez une session, écrivez dans la zone de saisie en bas et appuyez sur `Enter`. Sur un téléphone, touchez la flèche. La réponse s’affiche pendant que pi l’écrit. Chaque session a son propre processus pi, plusieurs sessions peuvent donc travailler en même temps.

`Shift+Enter` insère un retour à la ligne. Sur un ordinateur, `Shift+I` place le curseur dans la zone de saisie depuis n’importe quel endroit de la page.

## Changer de cap pendant que pi travaille

Vous n’avez pas besoin d’attendre que pi ait fini :

- **Mettez en file** un message avec `Enter`. Il est envoyé à la fin de l’exécution en cours.
- **Réorientez** pi avec `Ctrl+Enter`, ou `⌘Enter` sur un Mac. pi reçoit le message pendant l’exécution en cours et en tient compte.
- **Arrêtez** l’exécution avec le bouton d’arrêt. Il est là tant que la zone de saisie est vide.

![Deux messages attendent dans la file au-dessus de la zone de saisie, avec des boutons pour envoyer ou retirer chacun d’eux](../assets/media/queue-dark.webp)

Les messages en file sont enregistrés sur votre ordinateur, pas dans le navigateur. Ils sont envoyés même si vous fermez la page. **Mettre en pause** les retient jusqu’à ce que vous repreniez.

Quand la zone de saisie est vide, les flèches du clavier permettent de parcourir la file : `E` modifie un message, `Backspace` le retire et `Enter` l’envoie tout de suite.

## Ajouter des fichiers et des images

Tapez `@` suivi d’une partie d’un nom pour indiquer à pi un fichier ou un dossier du projet :

![Taper @tra affiche les fichiers correspondants dans une liste au-dessus de la zone de saisie](../assets/media/mentions-dark.webp)

Collez une image dans la zone de saisie, ou choisissez-en une avec le trombone. Une image peut peser jusqu’à 10 MB, et un message jusqu’à 32 MB.

## Utiliser les commandes et les skills

Tapez `/` au début d’un message pour voir vos modèles de prompt et vos skills :

![Taper une barre oblique affiche /compact, les modèles de prompt et les skills avec leur description](../assets/media/commands-dark.webp)

Les commandes des extensions pi ne figurent pas dans cette liste. Elles ont été conçues pour le terminal, et beaucoup ont besoin de son écran.

## Répondre aux questions

Quand pi a besoin d’une décision, il peut poser une question avec une liste de réponses. Cliquez sur l’une d’elles, ou écrivez votre propre réponse dans la zone de saisie.

![Une question de pi avec deux réponses sur lesquelles cliquer](../assets/media/question-dark.webp)

## Changer de modèle ou de niveau de réflexion

Cliquez sur le nom du modèle sous la zone de saisie, ou appuyez sur `Ctrl+I` dans celle-ci, puis tapez pour chercher. Le changement s’applique à cette session, à partir du message suivant.

![La liste des modèles, regroupés par fournisseur, avec un champ de recherche](../assets/media/models-dark.webp)

Cliquez sur le niveau de réflexion à côté, ou appuyez sur `Shift+Tab` dans la zone de saisie, pour obtenir plus ou moins de raisonnement. Pour choisir avec quoi démarrent les nouvelles sessions, consultez [Modèles et serveurs MCP](models-and-mcp.md).

## Libérer le contexte

L’anneau à côté du bouton d’envoi indique la part utilisée de la fenêtre de contexte du modèle. Cliquez dessus pour voir les chiffres.

![La fenêtre de contexte : 44.5k tokens utilisés sur 1.0M, et un bouton pour compacter](../assets/media/context-dark.webp)

**Compacter le contexte** remplace les anciens messages par un résumé, pour refaire de la place. pi le fait aussi de lui-même quand le contexte est presque plein.

Vous pouvez préciser ce que le résumé doit conserver :

```text
/compact keep the decisions about the database
```

La conversation entière reste dans le fichier de la session. Seul ce que voit le modèle est raccourci.

## Poser une question à part

**btw**, en bas à droite, ouvre une petite fenêtre de chat pour une question rapide. C’est une session séparée : votre conversation principale et son contexte restent tels quels.
