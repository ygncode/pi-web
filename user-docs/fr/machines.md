# Utiliser pi sur plusieurs machines

Un seul pi-web peut afficher et poursuivre les sessions pi de vos autres ordinateurs, par exemple un ordinateur de bureau et un serveur à la maison. Vous ouvrez pi-web sur une machine, et il se connecte aux autres via Tailscale.

[![Dans une barre latérale avec deux machines, une session de la deuxième machine est ouverte et répond à une question](../assets/media/machines-poster-dark.webp)](../assets/media/machines-dark.mp4)

Chaque machine garde ses propres sessions, fichiers, outils et identifiants de modèle. Rien n'est copié de l'une à l'autre.

> **Toute personne qui peut utiliser ce pi-web peut exécuter des commandes sur chaque machine que vous y ajoutez.** N'ajoutez que des machines qui vous appartiennent, et gardez les deux jetons secrets. L'accès va dans un seul sens : une machine que vous ajoutez ne peut pas utiliser celle-ci.

## Ajouter une machine

**Sur la machine que vous voulez ajouter :**

1. Installez pi et connectez-vous à un fournisseur de modèles.
2. Installez Tailscale et rejoignez le même réseau.
3. [Installez pi-web](install.md).
4. Dans pi, tapez `/pi-web status` pour obtenir son adresse et `/pi-web token` pour son jeton. Utilisez l'adresse `remote:`, sans `?token=` ni ce qui suit. Elle ressemble à `https://machine.tailnet.ts.net:31415`.

**Sur la machine où vous ouvrez pi-web :**

1. Ouvrez **Paramètres → Machines** et choisissez **Ajouter une machine**.
2. Saisissez l'adresse et le jeton de l'autre machine.
3. Choisissez **Tester la connexion**, puis enregistrez.

Ce pi-web a besoin de son propre jeton. L'installateur en crée un. Si `/pi-web token` n'en affiche aucun, définissez-en un avec `/pi-web set-token TOKEN`, puis lancez `/pi-web restart`.

## Passer d'une machine à l'autre

Il y a maintenant un bouton de machine en bas de la barre latérale, dans les trois onglets.

![Le menu des machines en bas de la barre latérale, avec « Toutes les machines », cette machine et une machine connectée](../assets/media/machines-dark.webp)

- **Toutes les machines** affiche les projets et les sessions de toutes les machines dans une seule barre latérale, et `⌘K` cherche dans toutes.
- Choisissez une machine pour ne voir que celle-là. Le navigateur retient votre choix.
- **Au clavier :** ouvrez `⌘K`, maintenez `⌘` pour voir un numéro à côté de chaque machine, et appuyez dessus, par exemple `⌘1`. Sous Windows et Linux, utilisez `Ctrl`.
- **Pour en trouver une qui n'est pas occupée :** le menu et `⌘K` indiquent combien de CPU et de mémoire chaque machine utilise. Une machine qui ne répond pas à temps affiche **Prête** à la place. Pour masquer les chiffres, désactivez **Paramètres → Affichage de session → Afficher l’utilisation du CPU et de la mémoire**.

**Demandez à pi à quel point vos machines sont occupées.** Il vous indique le CPU, la mémoire et l'espace disque libre de cet ordinateur et de chaque machine que vous avez ajoutée à ce pi-web. Le disque est celui qui contient le dossier de pi et vos sessions. Une machine qui ne répond pas est nommée. Une machine avec un pi-web plus ancien n'affiche que les pourcentages tant que vous ne l'avez pas mis à jour. Les machines qui se trouvent uniquement sur le [site piremotecontrol](remote-access.md#the-piremotecontrol-website) ne sont pas incluses. Il faut pour cela la [skill](pi-web-ctl.md) fournie avec le paquet pi.

La zone de message indique sur quelle machine tourne une session. Ses fichiers, son git, ses notes, ses modèles et ses serveurs MCP sont ceux de cette machine.

Vous pouvez ouvrir des sessions de différentes machines dans différents onglets. Utilisez pour cela l'adresse Tailscale : avec `http://127.0.0.1`, un navigateur peut arrêter de charger au troisième onglet.

Une session peut aussi démarrer et surveiller des sessions sur vos autres machines. [Une session en gère d’autres](manage-sessions.md#on-your-other-machines)

Le [terminal](browser-terminal.md) et les [aperçus](preview.md) ne fonctionnent que sur la machine dont vous avez ouvert le pi-web. Pour exécuter une commande sur une autre, tapez [`!` suivi de la commande](chat.md#run-a-command-yourself) dans l'une de ses sessions.

## Notifications

Activez les [notifications](phone.md#get-a-message-when-pi-is-done) une seule fois, sur le pi-web que vous utilisez. Vous en recevez alors aussi une quand une session se termine sur une autre machine, avec le nom de cette machine. Un appui ouvre la session à cet endroit. Quand plusieurs sessions se terminent, la notification [les compte](phone.md#get-a-message-when-pi-is-done).

- Les deux machines doivent être en beta.50 ou plus récent.
- Si la connexion à la machine a été perdue, la notification peut arriver avec jusqu'à 5 minutes de retard. Au-delà, elle est abandonnée.
- Si un appareil reçoit chaque notification en double, c'est que vous les avez aussi activées à l'adresse propre de l'autre machine. Désactivez-les là-bas.

## Paramètres

Les **Paramètres** du pi-web que vous ouvrez couvrent toutes les machines :

- **Un réglage pour toutes :** thème, polices, langue, notifications et ce que les sessions affichent.
- **Un par machine :** modèle par défaut, serveurs MCP, planifications, titres des sessions, modèle qui explique un diff et quelques autres. Choisissez la machine en haut de la section.

Vous ne pouvez pas modifier les paramètres d'une machine hors ligne.

## Statut des machines

| Statut | Que faire |
|---|---|
| Prête | Rien |
| Hors ligne | Vérifiez que la machine est allumée, connectée à Tailscale et que pi-web y est lancé. Les autres continuent de fonctionner |
| Jeton refusé | Son jeton a changé. Modifiez la machine et saisissez le nouveau |
| Mise à jour de pi-web requise | Mettez-le à jour, voir ci-dessous |
| pi n’a aucun modèle utilisable | Connectez-vous à un fournisseur de modèles dans pi sur cette machine |

## Mettre à jour pi-web sur vos machines

**Paramètres → Machines** affiche la version de chaque machine. **Rechercher des mises à jour** en cherche une nouvelle, **Mettre à jour** met à jour une machine, et **Tout mettre à jour** toutes les machines qui en ont besoin. Vous pouvez fermer la page pendant ce temps.

- pi-web redémarre sur chaque machine. Cela **arrête les runs qu'il y a lancés et met fin à ses [terminaux](browser-terminal.md) ouverts**. Vous voyez combien avant de confirmer. Sous Linux, [les sessions et les terminaux peuvent continuer](install.md#on-linux-sessions-go-on-while-pi-web-restarts) ; ceux-là ne sont pas comptés ici.
- Les programmes que pi a lancés en arrière-plan, comme un serveur de développement ou un long build, peuvent aussi s'arrêter. À partir de beta.60, vous voyez combien de tâches en arrière-plan doivent réveiller pi quand elles se terminent. pi-web ne connaît que celles qu'une extension de pi signale, donc d'autres programmes peuvent s'arrêter sans être nommés.
- Si une autre session ou un autre terminal démarre entre-temps, pi-web ne redémarre pas, pour ne pas l'arrêter. Refaites la mise à jour plus tard.
- **Tout mettre à jour** traite en dernier la machine sur laquelle vous êtes. Si une mise à jour échoue, il s'arrête là et affiche pourquoi.
- Les machines hors ligne, qui refusent leur jeton ou qui exécutent une version de développement sont laissées de côté.
- Si vous avez démarré pi-web à la main sur une machine, redémarrez-le vous-même sur celle-ci après la mise à jour.

## Désactiver les pages d'une machine

Une machine que vous n'utilisez qu'à travers un autre pi-web n'a pas besoin de ses propres pages. En mode **headless**, elle continue de fonctionner pour votre pi-web principal, mais sa propre adresse n'affiche ni pages ni écran de connexion.

1. Ajoutez d'abord la machine à votre pi-web principal, et vérifiez qu'elle est **Prête**.
2. Sur cette machine, ajoutez cette ligne à `~/.config/pi-web/env` :

   ```text
   PI_WEB_HEADLESS=1
   ```

3. Tapez `/pi-web restart` dans pi sur cette machine. Cela arrête les runs que pi-web y a lancés.

Pour annuler, supprimez la ligne et redémarrez à nouveau. Tant que votre pi-web principal est éteint, vous ne pouvez pas accéder à une machine headless depuis un navigateur. pi dans son terminal fonctionne toujours.

## Retirer une machine

**Retirer** dans **Paramètres → Machines** enlève une machine de la liste. Ses sessions restent dessus.

L'autre machine ne sait pas qu'elle a été retirée. Si vous avez perdu l'ordinateur auquel vous l'aviez ajoutée, changez le jeton sur les machines auxquelles il pouvait accéder, et redémarrez-y pi-web. Les jetons que vous saisissez sont enregistrés dans `~/.pi/agent/pi-web/machines.json`, que seul votre utilisateur peut lire.
