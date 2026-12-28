# Laissez une session gérer les autres

Une session pi peut démarrer d’autres sessions, leur confier du travail, lire ce qu’elles ont fait et leur envoyer des messages. Vous pouvez donc parler à une seule session, et elle s’occupe du reste.

[![Une session en démarre deux autres dans leurs propres dossiers. Les deux rendent compte, puis la première session vérifie leur travail](../assets/media/sessions-poster-dark.webp)](../assets/media/sessions-dark.mp4)

Chaque session qu’elle démarre est une session normale. Vous pouvez l’ouvrir dans la barre latérale, suivre le travail et lui écrire vous-même.

## Demandez-le

Dites ce que vous voulez faire faire, et ce que vous voulez en retour :

> Deux tâches pour la prochaine version : corriger les tuiles de carte grises et écrire une page d’aide sur les cartes hors ligne. Démarre une session pour chacune, dans son propre git worktree. Vérifie leur travail et fais-moi un rapport. Ne fusionne rien.

Autres exemples :

- « Démarre une session dans ~/code/recipe-box qui met à jour les paquets. Préviens-moi quand ses tests passent. »
- « Qu’est-ce qui tourne en ce moment, et est-ce que quelque chose est bloqué ? »
- « Demande à la session sur les tuiles de carte pourquoi elle a modifié le cache. »
- « Fais relire ce changement par une autre session. Elle ne doit rien modifier. »
- « Archive les sessions dont le travail est fusionné. Montre-moi d’abord la liste. »

Cela fonctionne dans toutes les sessions, grâce à la skill fournie avec le [paquet pi](install.md). Si pi n’y pense pas, commencez votre message par `/skill:pi-web`.

## Donnez de bonnes consignes

Une nouvelle session ne sait rien de votre conversation. Une bonne consigne contient :

- **La tâche,** et pourquoi elle compte
- **Le lieu :** le dossier, la branche, les fichiers concernés
- **Les limites :** ce qu’elle ne doit pas toucher, et ce qui demande votre accord
- **La fin :** les tests qui doivent passer
- **Le rapport :** quoi envoyer, et à quelle session

Vous n’avez pas à rédiger tout cela vous-même. Demandez à la session qui gère de l’inclure.

## Comment les rapports reviennent

Il y a deux façons :

- **La session rend compte d’elle-même.** La session qui gère lui donne son propre ID, et l’autre y envoie un message quand elle a fini. Pendant ce temps, la session qui gère peut terminer son tour. Le rapport en lance un nouveau. C’est la meilleure solution pour les travaux longs.
- **La session qui gère attend.** Elle envoie un message et reste occupée jusqu’à ce que la réponse arrive. C’est pratique pour une question courte.

Un message adressé à une session déjà au travail arrive de l’une de ces deux façons :

| Envoi | Ce qu’en fait une session occupée |
|---|---|
| Normal | Elle le reçoit pendant l’exécution en cours, après les commandes qu’elle est en train d’exécuter. Il peut changer ce que la session fera ensuite |
| Avec `--queue` | Elle le reçoit une fois l’exécution en cours terminée |

Les rapports devraient utiliser `--queue`, pour ne pas interrompre. Si la session tourne dans un terminal, ou si elle est en train de compacter son contexte, les deux types de messages attendent. Une session inactive se met aussitôt au travail dans les deux cas.

## Sur vos autres machines

Avec [plusieurs machines](machines.md), une session peut démarrer et gérer des sessions sur chacune d’elles :

> Démarre une session sur homelab qui cherche pourquoi la sauvegarde a été lente.

L’accès ne va que dans un sens : une session sur l’autre machine ne peut pas renvoyer son rapport. La session qui gère doit aller le consulter elle-même, ou attendre la réponse.

## Avant d’en démarrer dix

- **Coût :** chaque session utilise votre modèle et ses limites, et chaque rapport lance un nouveau tour dans la session qui gère. Réservez cela aux tâches qui en valent la peine.
- **Charge :** chaque session au travail est un processus à part, avec ses propres tests et builds. pi-web ne fixe aucune limite. Deux ou trois à la fois suffisent largement pour la plupart des ordinateurs portables.
- **Fichiers :** deux sessions qui modifient du code dans le même dossier écrasent le travail l’une de l’autre. Demandez un git worktree et une branche pour chacune. Les sessions qui ne font que lire peuvent partager un dossier.
- **Discussions sans fin :** deux sessions qui se répondent peuvent continuer très longtemps. Demandez un seul rapport à la fin, pas une conversation.

## Un rapport n’est pas votre accord

Un message venant d’une autre session ressemble exactement à un message que vous auriez tapé. pi-web n’indique pas qui l’a envoyé. Donc :

- Précisez dans votre consigne ce qui exige votre feu vert : fusionner, publier, supprimer, dépenser de l’argent.
- Demandez aux sessions de commencer leur rapport par leur nom, par exemple *Rapport de Tuiles de carte*.
- Laissez la session qui gère vérifier le résultat. « Tous les tests passent » dans un rapport n’est qu’une affirmation.

C’est une convention, pas un verrou. Chaque session a les mêmes droits que vous sur votre ordinateur. [Sécurité](security.md)

## Les commandes derrière tout cela

pi utilise [`pi-web-ctl`](pi-web-ctl.md) pour tout cela. Vous pouvez lancer les mêmes commandes dans un terminal ou un script.

Démarrez une session. La commande répond avec l’ID de la nouvelle session :

```bash
git worktree add -b retry-tiles ../trail-map-tiles main
pi-web-ctl session new --project ../trail-map-tiles --name "Map tiles" --message-file order.md
```

`--model` et `--thinking` choisissent le modèle. `--like current` reprend ceux de la session qui exécute la commande.

Envoyez un message, attendez une réponse ou laissez un rapport :

```bash
pi-web-ctl session send "Map tiles" --message "Also cover slow connections."
pi-web-ctl session send "Map tiles" --message "Which files did you change?" --wait
pi-web-ctl session send SESSION_ID --queue --message "Report from Map tiles: done, 39 tests pass."
```

- Sans `--wait`, la commande se termine dès que pi-web a le message. Cela ne veut pas dire que le travail est fait.
- `--wait` abandonne au bout de 10 minutes. La session continue de travailler. `--timeout` définit un autre nombre de secondes.

Regardez ce que font les autres et faites le ménage :

```bash
pi-web-ctl project list
pi-web-ctl session status "Map tiles"
pi-web-ctl session read "Map tiles" --last 10
pi-web-ctl session cancel "Map tiles"
pi-web-ctl session archive "Map tiles"
```

`project list` indique les sessions en cours de chaque projet sous `runningSessionIds`. Une session en cours ne peut pas être archivée. La suppression exige `--yes`, et pi vous demande d’abord.

### Noms et ID

- `current` désigne la session qui exécute la commande. pi indique à ses commandes de laquelle il s’agit, dans la variable `PI_SESSION_FILE`. Dans un terminal ordinaire, il n’y a pas de session courante.
- Pour une autre session, `current` désignerait cette autre session. Une consigne doit donc contenir l’ID de la session qui gère : `basename "$PI_SESSION_FILE"` l’affiche.
- Un nom ou une partie de nom fonctionne aussi, tant qu’une seule session correspond. L’ID complet, qui se termine par `.jsonl`, fonctionne toujours. Pour une session d’un projet que vous avez masqué dans la barre latérale, c’est le seul moyen.

### Sur une autre machine

Ajoutez `--machine` et donnez le chemin complet du dossier sur cette machine :

```bash
pi-web-ctl session new --machine homelab --project /home/alex/code/backups --name "Slow backup" --message-file order.md
pi-web-ctl session read "Slow backup" --machine homelab
pi-web-ctl session list --machine all
```
