# Confier la gestion des autres à une session

Une session pi peut démarrer d’autres sessions, leur donner du travail, lire ce qu’elles ont fait et leur envoyer des messages. Vous pouvez donc parler à une seule session, et elle s’occupe du reste.

[![Une session en démarre deux autres, chacune dans son dossier. Les deux lui font leur rapport, et la première vérifie leur travail](../assets/media/sessions-poster-dark.webp)](../assets/media/sessions-dark.mp4)

Chaque session qu’elle démarre est une session normale. Vous pouvez l’ouvrir dans la barre latérale, suivre le travail et lui écrire vous-même.

**À partir de la beta.64, ces sessions sont regroupées.** Dans l’onglet **Projets**, les sessions qu’une session a démarrées se trouvent en dessous d’elle. Celles qui n’ont rien à faire sont repliées derrière une seule ligne, par exemple **3 inactives**. pi-web appelle un tel groupe un essaim, et la session tout en haut sa session principale.

## Demandez-le

Dites ce que vous voulez faire faire, et ce que vous attendez en retour :

> Deux tâches pour la prochaine version : corriger les tuiles grises de la carte, et écrire une page d’aide sur les cartes hors ligne. Démarre une session pour chacune, dans son propre git worktree. Vérifie leur travail et fais-moi un rapport. Ne fusionne rien.

D’autres exemples :

- « Démarre une session dans ~/code/recipe-box qui met à jour les paquets. Préviens-moi quand ses tests passent. »
- « Qu’est-ce qui tourne en ce moment, et est-ce que quelque chose est bloqué ? »
- « Demande à la session sur les tuiles de la carte pourquoi elle a modifié le cache. »
- « Fais relire ce changement par une autre session. Elle ne doit rien modifier. »
- « Archive les sessions dont le travail est fusionné. Montre-moi d’abord la liste. »

Cela fonctionne dans toutes les sessions, grâce au skill fourni avec le [paquet pi](install.md). Si pi n’y pense pas, commencez votre message par `/skill:pi-web`.

## Donnez de bonnes consignes

Une nouvelle session ne sait rien de votre conversation. Une bonne consigne contient :

- **La tâche,** et pourquoi elle compte
- **L’endroit :** le dossier, la branche, les fichiers concernés
- **Les limites :** ce à quoi elle ne doit pas toucher, et ce qui demande votre accord
- **La fin :** les tests qui doivent passer
- **Le rapport :** ce que sa dernière réponse doit dire. À partir de la beta.64, pi-web envoie de lui-même cette réponse à la session gestionnaire, ne demandez donc pas en plus un message

Vous n’avez pas besoin d’écrire tout cela vous-même. Demandez à la session gestionnaire de l’inclure.

## Répondez à leurs questions

À partir de la beta.64, quand une de ces sessions vous demande quelque chose, la question apparaît sous forme de carte au-dessus de la zone de message de la session qui l’a démarrée, et de la session principale. Choisissez une réponse ou écrivez la vôtre. Vous n’avez pas besoin d’ouvrir l’autre session. **pi recommande** indique l’option que pi choisirait.

## Comment les rapports reviennent

- **D’eux-mêmes, à partir de la beta.64.** Quand une session termine son exécution, sa dernière réponse est envoyée à la session qui l’a démarrée, même si l’exécution a échoué. La session gestionnaire peut terminer son tour entre-temps ; le rapport en lance un nouveau.
- **La session gestionnaire attend.** Elle envoie un message et reste occupée jusqu’à l’arrivée de la réponse. C’est pratique pour une question courte.
- **La session envoie un message.** C’est la méthode à utiliser avec un pi-web plus ancien, pour une session qui tourne dans un terminal, et entre des sessions qui ne se sont pas démarrées l’une l’autre. Il faut pour cela l’ID de l’autre session.

Certaines exécutions ne donnent pas lieu à un rapport : celle qui se termine par une question, car c’est à vous qu’elle est alors posée, celle que vous avez lancée vous-même dans cette session, et celle dont la session gestionnaire a attendu la réponse.

Chaque rapport déclenche une exécution de la session gestionnaire, ce qui coûte des tokens. Pour désactiver les rapports d’un essaim, ouvrez le menu à côté de sa session principale dans la barre latérale et choisissez **Rapports à la session principale…**.

**Après 30 exécutions lancées par des rapports, ceux-ci vous attendent.** Le chat de la session principale vous le signale alors. Appuyez sur **Continuer**, ou écrivez un message dans n’importe quelle session de l’essaim.

**Les messages qu’une session envoie elle-même** parviennent à une session occupée de deux façons. Les rapports automatiques attendent toujours la fin de son exécution.

| Envoi | Ce qu’en fait une session occupée |
|---|---|
| Normal | Elle le reçoit pendant l’exécution en cours, après les commandes qu’elle est en train d’exécuter. Il peut changer ce qu’elle fait ensuite |
| Avec `--queue` | Elle le reçoit une fois l’exécution en cours terminée |

Un rapport envoyé de cette façon devrait utiliser `--queue`, pour ne pas interrompre. Si la session occupée tourne dans un terminal, ou est en train de compacter son contexte, les deux types de messages attendent. Une session inactive se met aussitôt au travail, dans un cas comme dans l’autre.

## Ce dont vous êtes averti

Les sessions d’un essaim sont discrètes : ni son ni notification chaque fois que l’une d’elles termine. pi-web vous prévient quand

- l’une d’elles vous pose une question
- des rapports vous attendent, après 30 exécutions
- tout l’essaim a terminé
- il s’est arrêté à cause d’une erreur

Une session à laquelle vous avez écrit vous-même vous prévient comme d’habitude. Sur le [site piremotecontrol](remote-access.md#the-piremotecontrol-website), toutes ces notifications indiquent pour l’instant **Réponse prête**.

## Sur vos autres machines

Avec [plusieurs machines](machines.md), une session peut démarrer et gérer des sessions sur chacune d’elles :

> Démarre une session sur homelab qui cherche pourquoi la sauvegarde a été lente.

L’accès est à sens unique : une session sur l’autre machine ne peut pas renvoyer son rapport, et elle ne fait pas partie de l’essaim. La session gestionnaire doit aller voir elle-même là-bas, ou attendre la réponse.

## Avant d’en démarrer dix

- **Coût :** chaque session utilise votre modèle et ses limites, et chaque rapport lance un nouveau tour dans la session gestionnaire. Réservez cela aux tâches qui en valent la peine.
- **Charge :** chaque session au travail est un processus à part, avec ses propres tests et builds. Deux ou trois à la fois suffisent largement pour la plupart des ordinateurs portables.
- **Limites :** à partir de la beta.64, un essaim compte au maximum 20 sessions, session principale comprise, et deux niveaux sous la session principale. Les sessions archivées ne comptent pas. Cela évite qu’une session en démarre trop par erreur. Ce n’est pas un verrou.
- **Fichiers :** deux sessions qui modifient du code dans le même dossier écrasent le travail l’une de l’autre. Demandez un git worktree et une branche pour chacune. Les sessions qui ne font que lire peuvent partager un dossier.
- **Discussions sans fin :** deux sessions qui s’envoient des messages peuvent continuer très longtemps. La limite de 30 exécutions ne vaut que pour les rapports qui arrivent d’eux-mêmes.

## Un rapport n’est pas votre accord

Un message qu’une session envoie à une autre commence par une ligne qui nomme l’expéditeur, et le chat affiche **Envoyé par la session** suivi de son nom. L’absence de cette ligne ne prouve pas que c’est vous qui avez écrit le message : un programme peut l’omettre. Donc :

- Dites dans votre consigne ce qui exige un oui de votre part : fusionner, publier, supprimer, dépenser de l’argent.
- Demandez à la session gestionnaire de vérifier le résultat. « Tous les tests passent » dans un rapport n’est qu’une affirmation.

C’est une convention, pas un verrou. Chaque session a les mêmes droits que vous sur votre ordinateur. [Sécurité](security.md)

## Les commandes derrière tout cela

pi utilise [`pi-web-ctl`](pi-web-ctl.md) pour tout cela. Vous pouvez lancer les mêmes commandes dans un terminal ou un script.

Démarrer une session. La commande répond avec l’ID de la nouvelle :

```bash
git worktree add -b retry-tiles ../trail-map-tiles main
pi-web-ctl session new --project ../trail-map-tiles --name "Map tiles" --message-file order.md
```

`--model` et `--thinking` choisissent le modèle. `--like current` reprend ceux de la session qui lance la commande.

Envoyer un message, ou attendre une réponse. La dernière commande laisse un message pour la fin de l’exécution :

```bash
pi-web-ctl session send "Map tiles" --message "Also cover slow connections."
pi-web-ctl session send "Map tiles" --message "Which files did you change?" --wait
pi-web-ctl session send "Map tiles" --queue --message "Then write the release note."
```

- Sans `--wait`, la commande se termine dès que pi-web a le message. Cela ne veut pas dire que le travail est terminé.
- `--wait` abandonne au bout de 10 minutes. La session continue de travailler. `--timeout` permet de fixer un autre nombre de secondes.

Voir ce que font les autres, et faire le ménage :

```bash
pi-web-ctl project list
pi-web-ctl session status "Map tiles"
pi-web-ctl session read "Map tiles" --last 10
pi-web-ctl session cancel "Map tiles"
pi-web-ctl session archive "Map tiles"
```

`pi-web-ctl swarm status` affiche les sessions d’un essaim et le nombre maximal qu’il peut en avoir. `pi-web-ctl swarm reports off` désactive ses rapports.

`project list` indique les sessions en cours de chaque projet sous `runningSessionIds`. Une session en cours d’exécution ne peut pas être archivée. La suppression exige `--yes`, et pi vous demande d’abord votre accord.

### Noms et ID

- `current` désigne la session qui lance la commande. pi indique à ses commandes de quelle session il s’agit, dans la variable `PI_SESSION_FILE`. Dans un terminal ordinaire, il n’y a pas de session courante.
- Pour une autre session, `current` désignerait cette autre session. Si une session doit envoyer son rapport elle-même, comme avec un pi-web plus ancien, sa consigne doit contenir l’ID de la session gestionnaire : `basename "$PI_SESSION_FILE"` l’affiche.
- Un nom ou une partie du nom convient aussi, tant qu’une seule session correspond. L’ID complet, qui se termine par `.jsonl`, fonctionne toujours. Pour une session d’un projet que vous avez masqué de la barre latérale, c’est le seul moyen.

### Sur une autre machine

Ajoutez `--machine`, et donnez le chemin complet du dossier sur cette machine :

```bash
pi-web-ctl session new --machine homelab --project /home/alex/code/backups --name "Slow backup" --message-file order.md
pi-web-ctl session read "Slow backup" --machine homelab
pi-web-ctl session list --machine all
```
