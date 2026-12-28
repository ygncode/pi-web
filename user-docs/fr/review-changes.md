# Relire le code de l'agent avant de committer

pi-web montre ce qui a changé dans le projet depuis le dernier commit. Vous pouvez commenter des lignes, comme dans une pull request, et envoyer les commentaires à pi.

[![Un commentaire est écrit sur une ligne modifiée, la revue est envoyée à pi, et pi corrige le code](../assets/media/review-poster-dark.webp)](../assets/media/review-dark.mp4)

## Relire les changements

1. Ouvrez le menu de la session (**⋯**) et choisissez **Différences**.
2. Placez le pointeur sur une ligne et cliquez sur le **+** à côté. Écrivez votre commentaire et enregistrez-le.
3. Quand vous avez terminé, choisissez **Soumettre la revue**. Tous les commentaires sont alors dans la zone de saisie, triés par fichier et par ligne.
4. Ajoutez une phrase si vous le souhaitez, puis envoyez.

![Deux fichiers modifiés côte à côte, avec un commentaire à la ligne 13](../assets/media/diff-dark.webp)

- **Divisé** montre l'ancienne et la nouvelle version côte à côte. **Unifié** les montre dans une seule colonne.
- Les commentaires sont enregistrés avec la session jusqu'à ce que vous les supprimiez. Vous pouvez donc fermer la page et continuer plus tard.
- La vue montre tous les changements non commités du dossier, y compris les nouveaux fichiers et les modifications que vous avez faites vous-même. Les très gros changements sont raccourcis : la vue s'arrête à environ 2 Mo, et les nouveaux fichiers de plus de 256 Ko sont seulement nommés.

Le projet doit être un dépôt git.

## Committer, pousser et ouvrir une pull request

La barre sous la zone de saisie affiche la branche, et un bouton pour l'étape suivante :

| Situation | Bouton |
|---|---|
| Sur la branche principale, avec des changements | **Commit et push** |
| Sur une autre branche, pas encore de pull request | **Créer une PR** |
| Une pull request est ouverte, et il y a de nouveaux changements | **Commit et push**, avec **Voir la PR** et **Fusionner la PR** dans le menu à côté |
| Une pull request est ouverte, rien de nouveau | **Voir la PR**, avec **Fusionner la PR** dans le menu à côté |

**Commit et push**, **Créer une PR** et **Fusionner la PR** écrivent un prompt dans la zone de saisie. Rien ne se passe tant que vous ne l'envoyez pas : vous pouvez donc le lire et le modifier avant. pi fait ensuite le travail, avec les `git` et `gh` installés sur cet ordinateur.

Cliquez sur le crayon à côté du nom de la branche pour la renommer. La branche principale ne peut pas être renommée ici.

pi-web trouve les pull requests avec la [CLI GitHub](https://cli.github.com). Installez `gh` et connectez-vous avec `gh auth login`.

## Commenter autre chose que du code

Pour commenter un plan ou un texte, sélectionnez-le dans le chat ou dans l'onglet **Artefacts** et choisissez **Annoter**. [En savoir plus sur les annotations](follow-work.md#write-things-down)
