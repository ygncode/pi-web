# Relire le code de l'agent avant le commit

pi-web montre ce qui a changé dans le projet depuis le dernier commit. Vous pouvez commenter des lignes, comme dans une pull request, et envoyer les commentaires à pi.

## Relire les changements

1. Ouvrez le menu de la session (**⋯**) et choisissez **Différences**.
2. Lisez un fichier. Le bouton **Fichier suivant** le marque comme vu et passe au suivant. Au dernier fichier, il s'appelle **Terminé**.
3. Pointez une ligne et cliquez sur le **+** à côté. Sur un écran tactile, touchez d'abord le numéro de ligne. Écrivez votre commentaire et enregistrez-le.
4. Quand vous avez fini, choisissez **Send comments**. Le bouton indique combien il y en a. Tous les commentaires sont maintenant dans la zone de message, triés par fichier et par ligne.
5. Ajoutez une phrase si vous le souhaitez, puis envoyez le message.

- Les flèches vont d'un changement à l'autre. Au clavier, appuyez sur `N` et `P` pour les changements, sur `J` et `K` pour les fichiers, et sur `S` pour marquer comme vu. `J` et `K` ne marquent pas un fichier comme vu.
- Les lignes qui n'ont pas changé sont repliées, par exemple **17 unchanged lines**. Cliquez dessus pour les voir. Vous pouvez aussi commenter ces lignes et vous les faire expliquer. Elles se replient quand vous rouvrez le fichier.
- La lettre à côté d'un fichier indique ce qui lui est arrivé : **M** modifié, **A** nouveau, **D** supprimé, **R** renommé. Cliquez dessus pour marquer le fichier comme vu. Sur un téléphone ou une tablette, la liste montre aussi combien de lignes ont été ajoutées et supprimées.
- La liste commence par les fichiers source. Les tests, les documents, les fichiers générés et les fichiers supprimés sont repliés sous **Probablement moins important**. Ce tri se fait d'après les noms et les dossiers, aucun modèle n'est interrogé.
- Si un fichier change après que vous l'avez marqué comme vu, il compte de nouveau comme non vu. Les marques sont conservées dans ce navigateur.
- **Tous les fichiers sur une seule page** se trouve dans le menu **⋯**.
- Le bouton avec deux colonnes bascule entre l'affichage côte à côte de l'ancien et du nouveau code et l'affichage sur une colonne. Sur un téléphone, il y a toujours une seule colonne. Les longues lignes passent à la ligne.
- Les commentaires enregistrés restent avec la session jusqu'à ce que vous les supprimiez : vous pouvez donc fermer la page et continuer plus tard. Les commentaires sur des lignes qui ne font pas partie d'un changement sont aussi listés au-dessus du bouton d'envoi, sous **Comments outside the changes**. Quand tout est commité, la fenêtre liste tous les commentaires enregistrés. Un commentaire que vous n'avez pas enregistré est perdu quand vous fermez le diff.
- La vue montre tous les changements non commités du dépôt, y compris les nouveaux fichiers et les changements que vous avez faits vous-même, même quand la session tourne dans un sous-dossier du dépôt. À partir d'environ 2 Mo, elle laisse de côté les nouveaux fichiers restants et le signale. Pour les nouveaux fichiers de plus de 256 Ko, seul le nom est affiché.
- Les lignes repliées ne peuvent pas être affichées pour les fichiers qui contiennent habituellement des secrets, comme `.env`, pour les fichiers de connexion de pi et de pi-web, ni si le diff avec toutes les lignes dépasse 2 Mio. Si un fichier a été modifié après l'ouverture du diff, fermez le diff et rouvrez-le pour les voir.

Le projet doit être un dépôt git, et l'ordinateur a besoin de git 2.26 ou plus récent. Un filtre git configuré uniquement dans le projet n'est pas utilisé : ses fichiers peuvent donc apparaître comme modifiés. Si vous avez besoin du filtre, configurez-le avec `git config --global`. Pour lire un fichier qui n'a pas changé, utilisez l'[onglet Fichiers](follow-work.md#look-through-the-files-of-a-project).

## Demander une explication

Si un changement est difficile à comprendre, faites-le expliquer par un modèle :

- **Expliquer le fichier**, dans le menu **⋯**, explique les changements du fichier que vous regardez. Avec tous les fichiers sur une seule page, le bouton se trouve à côté du nom de chaque fichier.
- **Expliquer les lignes marquées** apparaît quand vous cliquez sur un numéro de ligne ou que vous en sélectionnez plusieurs en faisant glisser. Seules ces lignes sont expliquées.

Rien n'est envoyé tant que vous n'avez pas appuyé sur l'un de ces boutons. Le modèle reçoit alors le changement ou les lignes marquées, ainsi que le nom du fichier. Il ne reçoit ni votre chat ni d'autres fichiers.

> **Un mot de passe ou une clé dans un fichier ordinaire est envoyé aussi.** pi-web refuse les fichiers qui contiennent habituellement des secrets, comme `.env`, `.npmrc` ou `id_rsa`. Il se fie au nom et ne regarde pas à l'intérieur des fichiers.

- Chaque appui correspond à une requête au modèle et consomme des tokens, comme un message.
- Une explication reste jusqu'à ce que vous fermiez l'onglet. Si vous l'avez fermée, **Afficher l'explication** dans le menu **⋯** la fait réapparaître sans nouvelle requête. Quand le fichier change, une note signale que l'explication est plus ancienne.
- Une requête peut contenir environ 24 Ko. Si c'est trop, marquez moins de lignes.
- pi-web utilise le modèle de la session. Choisissez-en un autre sous **Paramètres → Revue du diff**, pour chaque machine.

## Faire un commit, un push et ouvrir une pull request

La barre sous la zone de message montre la branche et un bouton pour l'étape suivante :

| Situation | Bouton |
|---|---|
| Sur la branche principale, avec des changements | **Commit et push** |
| Sur une autre branche, pas encore de pull request | **Créer une PR** |
| Il y a une pull request ouverte et de nouveaux changements | **Commit et push**, avec **Voir la PR** et **Fusionner la PR** dans le menu à côté |
| Il y a une pull request ouverte, rien de nouveau | **Voir la PR**, avec **Fusionner la PR** dans le menu à côté |

**Commit et push**, **Créer une PR** et **Fusionner la PR** écrivent un prompt dans la zone de message. Rien ne se passe tant que vous ne l'avez pas envoyé : vous pouvez donc d'abord le lire et le modifier. pi fait ensuite le travail, avec les commandes `git` et `gh` installées sur cet ordinateur.

Cliquez sur le crayon à côté du nom de la branche pour la renommer. La branche principale ne peut pas être renommée ici.

pi-web trouve les pull requests avec la [CLI GitHub](https://cli.github.com). Installez `gh` et connectez-vous avec `gh auth login`.

## Commenter autre chose que du code

Pour commenter un plan ou un texte, sélectionnez-le dans le chat ou dans l'onglet **Artefacts** et choisissez **Annoter**. [En savoir plus sur les annotations](follow-work.md#write-things-down)
