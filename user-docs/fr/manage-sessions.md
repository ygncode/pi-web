# Laisser une session gérer les autres

Une session pi peut en démarrer d'autres, leur confier du travail, lire ce qu'elles ont fait et leur envoyer des messages. Vous pouvez donc parler à une seule session, qui s'occupe du reste.

[![Une session en démarre deux autres, chacune dans son dossier. Les deux rendent compte, et la première vérifie leur travail](../assets/media/sessions-poster-dark.webp)](../assets/media/sessions-dark.mp4)

Chaque session qu'elle démarre est une session normale. Vous pouvez l'ouvrir dans la barre latérale, suivre le travail et lui écrire vous-même.

**À partir de la beta.64, ces sessions sont regroupées.** Dans l'onglet **Projets**, les sessions qu'une session a démarrées sont placées sous elle. Celles qui n'ont rien à faire sont réunies sur une seule ligne, par exemple **3 inactives**. pi-web appelle un tel groupe un essaim, et la session en tête sa session principale. Ce qui demande une version plus récente est signalé plus bas.

## Demandez-le

Dites ce que vous voulez faire faire, et ce que vous attendez en retour :

> Deux tâches pour la prochaine version : corriger les tuiles de carte grises, et écrire une page d'aide sur les cartes hors ligne. Démarre une session pour chacune, dans son propre worktree Git. Vérifie leur travail et fais-moi un rapport. Ne fusionne rien.

D'autres exemples :

- « Démarre une session dans ~/code/recipe-box qui met à jour les paquets. Préviens-moi quand ses tests passent. »
- « Qu'est-ce qui tourne en ce moment, et est-ce que quelque chose est bloqué ? »
- « Demande à la session des tuiles de carte pourquoi elle a modifié le cache. »
- « Fais relire cette modification par une autre session. Elle ne doit rien modifier. »
- « Archive les sessions dont le travail est fusionné. Montre-moi d'abord la liste. »

Cela fonctionne dans toutes les sessions, grâce à la skill fournie avec le [paquet pi](install.md). Si pi n'y pense pas, commencez votre message par `/skill:pi-web`.

### Commencer avec un essaim

À partir de la beta.65, vous pouvez aussi choisir **Nouvel essaim** dans le menu à côté d'un projet, dans la barre latérale. Cela ouvre une session qui dirige un essaim, encore sans autres sessions. Écrivez ce que vous voulez faire faire. pi décide comment répartir le travail.

pi-web place des règles avant votre premier message, par exemple de ne répartir le travail que si c'est utile, et de vous demander avant de publier ou de supprimer quoi que ce soit. Le chat les affiche repliées, sous **Règles de l'essaim**. Les sessions qu'elle démarre reçoivent leurs propres règles. Vous pouvez modifier les deux textes dans **Paramètres → Essaim**, séparément pour chaque ordinateur. Un essaim garde les règles avec lesquelles il a commencé. Ce sont des consignes pour le modèle, pas un verrou.

## Donnez de bonnes consignes

Une nouvelle session ne sait rien de votre conversation. Une bonne consigne contient :

- **La tâche,** et pourquoi elle compte
- **Le lieu :** le dossier, la branche, les fichiers concernés
- **Les limites :** ce qu'elle ne doit pas toucher, et ce qui demande votre autorisation
- **La fin :** les tests qui doivent passer
- **Le rapport :** ce que sa dernière réponse doit dire. À partir de la beta.64, pi-web envoie lui-même cette réponse à la session gestionnaire : ne demandez donc pas en plus un message

Vous n'avez pas à rédiger tout cela vous-même. Demandez à la session gestionnaire de l'inclure.

## Répondez à leurs questions

À partir de la beta.64, quand l'une de ces sessions vous pose une question, celle-ci apparaît sous forme de carte au-dessus de la zone de saisie de la session qui l'a démarrée, et de la session principale. Choisissez une réponse ou écrivez la vôtre. Vous n'avez pas besoin d'ouvrir l'autre session. **pi recommande** indique l'option que pi choisirait.

## Voir l'essaim en image

À partir de la beta.65, un bouton en haut de la session principale affiche l'essaim à la place du chat : les questions qui vous sont posées, la session principale et toutes les sessions qu'elle a démarrées, avec leur état et ce qu'elles font. Cliquez sur une session pour l'ouvrir. De là, vous pouvez répondre aux questions, mettre en pause et arrêter.

## Les mettre en pause ou les arrêter toutes

À partir de la beta.65, le menu à côté de la session principale, dans l'onglet **Projets** de la barre latérale, propose :

| | Ce qui se passe |
|---|---|
| **Mettre l'essaim en pause** | Chaque session termine l'étape en cours, aucune commande n'est donc coupée. Attendez **En pause. Vous pouvez partir sans risque.** |
| **Arrêter toutes les sessions…** | Tout s'arrête immédiatement, même au milieu d'une commande. Une confirmation est d'abord demandée |
| **Reprendre l'essaim** | Elles continuent. Vous seul pouvez le faire, pas pi |

Tant qu'un essaim est en pause, rien n'y démarre, et les messages attendent, les vôtres aussi. Rien n'est supprimé. Les programmes qu'une session a laissés tourner en arrière-plan continuent ; la page indique combien pi-web en connaît.

## Comment les rapports reviennent

- **D'eux-mêmes, à partir de la beta.64.** Quand une session termine son exécution, sa dernière réponse est envoyée à la session qui l'a démarrée, même si l'exécution a échoué. La session gestionnaire peut terminer son tour entre-temps ; le rapport en démarre un nouveau.
- **La session gestionnaire attend.** Elle envoie un message et reste occupée jusqu'à ce que la réponse arrive. C'est adapté à une question courte.
- **La session envoie un message.** C'est la méthode avec un pi-web plus ancien, pour une session qui tourne dans un terminal, et entre des sessions dont aucune n'a démarré l'autre. Il faut l'ID de l'autre session.

Certaines exécutions ne donnent pas lieu à un rapport : celle qui se termine par une question, car c'est à vous qu'elle est posée, celle que vous avez vous-même lancée dans cette session, et celle dont la session gestionnaire a attendu la réponse.

Chaque rapport déclenche une exécution de la session gestionnaire, ce qui coûte des tokens. Pour désactiver les rapports d'un essaim, ouvrez le menu à côté de sa session principale dans l'onglet **Projets** et choisissez **Rapports à la session principale…**.

**Après 30 exécutions déclenchées par des rapports, ceux-ci vous attendent.** Le chat de la session principale l'indique alors. Appuyez sur **Continuer**, ou écrivez un message dans n'importe quelle session de l'essaim.

**Les messages qu'une session envoie elle-même** parviennent à une session occupée de deux façons. Les rapports automatiques attendent toujours la fin de son exécution.

| Envoi | Ce qu'en fait une session occupée |
|---|---|
| Normal | Elle le reçoit pendant l'exécution en cours, après les commandes qu'elle est en train d'exécuter. Il peut changer ce qu'elle fait ensuite |
| Avec `--queue` | Elle le reçoit quand l'exécution en cours est terminée |

Un rapport envoyé de cette façon devrait utiliser `--queue`, pour ne pas interrompre. Si la session occupée tourne dans un terminal, ou compacte son contexte, les deux sortes de messages attendent. Une session inactive se met aussitôt au travail, dans un cas comme dans l'autre.

## Ce dont vous êtes informé

Les sessions d'un essaim sont silencieuses : ni son ni notification chaque fois que l'une d'elles termine. pi-web vous prévient quand

- l'une d'elles vous pose une question
- des rapports vous attendent, après 30 exécutions
- tout l'essaim a terminé
- il s'est arrêté à cause d'une erreur

Une session à laquelle vous avez écrit vous-même vous prévient comme d'habitude. Sur le [site piremotecontrol](remote-access.md#the-piremotecontrol-website), ces notifications affichent toutes **Réponse prête** pour l'instant.

## Sur vos autres machines

Avec [plusieurs machines](machines.md), une session peut démarrer et gérer des sessions sur chacune d'elles :

> Démarre une session sur homelab pour vérifier pourquoi la sauvegarde a été lente.

**À partir de la beta.65, une telle session fait partie de l'essaim.** Elle compte dans la limite de 20, son rapport revient de lui-même, et ses questions vous parviennent dans le chat de la session principale. Si la machine est éteinte, le rapport arrive quand elle est de retour. Vous voyez la session dans [l'image](#see-the-swarm-as-a-picture), pas sous la session principale dans la barre latérale.

- **La mise en pause et l'arrêt de toutes les sessions** l'atteignent aussi. Une machine éteinte reçoit l'ordre à son retour. Pour la mise en pause, cette machine doit aussi avoir la beta.65 ou une version plus récente ; pour l'arrêt, ce n'est pas nécessaire.
- Cela vaut pour les machines que vous avez [ajoutées à ce pi-web](machines.md). Si vous ouvrez ce pi-web à travers un autre ou à travers le site web, une question venant d'une troisième machine n'y est pas affichée.
- L'autre machine ne vérifie pas si elle [a de la place](#before-you-start-ten-of-them), et ses sessions ne reçoivent pas de règles d'essaim. Ce qu'elles démarrent elles-mêmes n'est pas dans votre essaim.
- Nous avons essayé cela avec deux pi-web sur un même ordinateur, pas encore avec deux ordinateurs.

Avec une version plus ancienne, une session sur une autre machine ne peut pas rendre compte. La session gestionnaire doit aller voir elle-même sur place, ou attendre la réponse.

## Avant d'en démarrer dix

- **Coût :** chaque session utilise votre modèle et ses limites, et chaque rapport déclenche un nouveau tour dans la session gestionnaire. Réservez cela aux tâches qui en valent la peine.
- **Charge :** chaque session au travail est un processus à part, avec ses propres tests et builds. Deux ou trois à la fois suffisent largement pour la plupart des ordinateurs portables.
- **Place :** à partir de la beta.65, une session démarrée par une autre attend tant que cet ordinateur est occupé : quand 4 sessions d'essaims sont au travail, quand il reste moins de 2 Go de mémoire ou 5 Go d'espace disque libres, ou quand le processeur est à pleine charge. Elle démarre d'elle-même dès qu'il y a de la place. Le chat de la session principale indique pourquoi elle attend, avec **Démarrer quand même**. Modifiez les valeurs dans **Paramètres → Essaim** ; 0 désactive une vérification.
- **Limites :** à partir de la beta.64, un essaim compte au maximum 20 sessions, session principale comprise, et deux niveaux sous la session principale. Les sessions archivées ne comptent pas. Cela évite qu'une session en démarre trop par erreur. Ce n'est pas un verrou.
- **Fichiers :** deux sessions qui modifient du code dans le même dossier écrasent le travail l'une de l'autre. Demandez un worktree Git et une branche pour chacune. Les sessions qui ne font que lire peuvent partager un dossier.
- **Discussions sans fin :** deux sessions qui s'envoient des messages peuvent continuer longtemps. La limite de 30 exécutions ne concerne que les rapports qui arrivent d'eux-mêmes.

## Un rapport n'est pas votre autorisation

Un message qu'une session envoie à une autre commence par une ligne qui nomme l'expéditeur, et le chat affiche **Envoyé par la session** avec son nom. Un message sans cette ligne ne prouve pas que c'est vous qui l'avez écrit : un programme peut l'omettre. Par conséquent :

- Précisez dans votre consigne ce qui demande un oui de votre part : fusionner, publier, supprimer, dépenser de l'argent.
- Faites vérifier le résultat par la session gestionnaire. « Tous les tests passent » dans un rapport n'est qu'une affirmation.

C'est une convention, pas un verrou. Chaque session a les mêmes droits que vous sur votre ordinateur. [Sécurité](security.md)

## Les commandes derrière tout cela

pi utilise [`pi-web-ctl`](pi-web-ctl.md) pour tout cela. Vous pouvez lancer les mêmes commandes dans un terminal ou un script.

Démarrez une session. La commande répond avec l'ID de la nouvelle session :

```bash
git worktree add -b retry-tiles ../trail-map-tiles main
pi-web-ctl session new --project ../trail-map-tiles --name "Map tiles" --message-file order.md
```

`--model` et `--thinking` choisissent le modèle. `--like current` reprend ceux de la session qui exécute la commande.

Envoyez un message, ou attendez une réponse. La dernière commande laisse un message pour la fin de l'exécution :

```bash
pi-web-ctl session send "Map tiles" --message "Also cover slow connections."
pi-web-ctl session send "Map tiles" --message "Which files did you change?" --wait
pi-web-ctl session send "Map tiles" --queue --message "Then write the release note."
```

- Sans `--wait`, la commande se termine dès que pi-web a le message. Cela ne veut pas dire que le travail est terminé.
- `--wait` abandonne au bout de 10 minutes. La session continue de travailler. `--timeout` fixe un autre nombre de secondes.

Voyez ce que font les autres, et faites le ménage :

```bash
pi-web-ctl project list
pi-web-ctl session status "Map tiles"
pi-web-ctl session read "Map tiles" --last 10
pi-web-ctl session cancel "Map tiles"
pi-web-ctl session archive "Map tiles"
```

`pi-web-ctl swarm status` affiche les sessions d'un essaim et le nombre qu'il peut avoir. `pi-web-ctl swarm reports off` désactive ses rapports. À partir de la beta.65, `pi-web-ctl swarm pause` et `pi-web-ctl swarm stop` font la même chose que le menu. Seule la page permet de le reprendre.

`project list` indique les sessions en cours de chaque projet sous `runningSessionIds`. Une session en cours ne peut pas être archivée. La suppression exige `--yes`, et pi vous demande d'abord.

### Noms et ID

- `current` désigne la session qui exécute la commande. pi indique à ses commandes de laquelle il s'agit, dans la variable `PI_SESSION_FILE`. Dans un simple terminal, il n'y a pas de session courante.
- Pour une autre session, `current` désignerait cette autre session. Si une session doit envoyer elle-même son rapport, comme avec un pi-web plus ancien, sa consigne doit contenir l'ID de la session gestionnaire : `basename "$PI_SESSION_FILE"` l'affiche.
- Un nom ou une partie de nom fonctionne aussi, tant qu'une seule session correspond. L'ID complet, qui se termine par `.jsonl`, fonctionne toujours. Pour une session d'un projet que vous avez masqué de la barre latérale, c'est le seul moyen.

### Sur une autre machine

Ajoutez `--machine`, et donnez le chemin complet du dossier sur cette machine :

```bash
pi-web-ctl session new --machine homelab --project /home/alex/code/backups --name "Slow backup" --message-file order.md
pi-web-ctl session read "Slow backup" --machine homelab
pi-web-ctl session list --machine all
```
