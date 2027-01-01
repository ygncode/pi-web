# Utiliser pi sur plusieurs machines

Un seul pi-web peut afficher et poursuivre les sessions pi de vos autres ordinateurs, par exemple un PC de bureau et un serveur domestique. Vous ouvrez pi-web sur une machine, et il se connecte aux autres via Tailscale.

[![Dans une même barre latérale avec deux machines, une session de la deuxième machine est ouverte et répond à une question](../assets/media/machines-poster-dark.webp)](../assets/media/machines-dark.mp4)

Chaque machine garde ses propres sessions, fichiers, outils et identifiants de modèle. Rien n’est copié de l’une à l’autre.

> **Toute personne qui peut utiliser ce pi-web peut exécuter des commandes sur chaque machine que vous y ajoutez.** N’ajoutez que des machines qui vous appartiennent, et gardez les deux jetons secrets. L’accès est à sens unique : une machine ajoutée ne peut pas utiliser celle-ci.

## Ajouter une machine

**Sur la machine à ajouter :**

1. Installez pi et connectez-vous à un fournisseur de modèles.
2. Installez Tailscale et rejoignez le même réseau.
3. [Installez pi-web](install.md).
4. Dans pi, tapez `/pi-web status` pour obtenir son adresse et `/pi-web token` pour obtenir son jeton. Utilisez l’adresse `remote:`, sans `?token=` ni ce qui suit. Elle ressemble à `https://machine.tailnet.ts.net:31415`.

**Sur la machine où vous ouvrez pi-web :**

1. Ouvrez **Paramètres → Machines** et choisissez **Ajouter une machine**.
2. Saisissez l’adresse et le jeton de l’autre machine.
3. Choisissez **Tester la connexion**, puis enregistrez.

Ce pi-web a besoin de son propre jeton. Le programme d’installation en crée un. Si `/pi-web token` n’en affiche aucun, définissez-le avec `/pi-web set-token TOKEN`, puis exécutez `/pi-web restart`.

## Passer d’une machine à l’autre

Un bouton de machine se trouve maintenant en bas de la barre latérale, dans les trois onglets.

![Le menu des machines en bas de la barre latérale, avec « Toutes les machines », cette machine et une machine connectée](../assets/media/machines-dark.webp)

L’image vient d’une version antérieure : le menu reste désormais à l’intérieur de la barre latérale.

- **Toutes les machines** affiche les projets et les sessions de toutes les machines dans une seule barre latérale, et `⌘K` cherche dans l’ensemble.
- Choisissez une machine pour ne voir qu’elle. Le navigateur retient votre choix.
- **Au clavier :** ouvrez `⌘K`, maintenez `⌘` pour voir un numéro à côté de chaque machine, puis appuyez sur ce numéro, par exemple `⌘1`. Sous Windows et Linux, utilisez `Ctrl`.
- **Pour en trouver une qui n’est pas occupée :** le menu et `⌘K` indiquent l’utilisation du CPU et de la mémoire de chaque machine. Une machine qui ne répond pas à temps affiche **Prête** à la place. Pour masquer ces chiffres, désactivez **Paramètres → Affichage de session → Afficher l’utilisation du CPU et de la mémoire**.

**Demandez à pi si vos machines sont très occupées.** Il vous indique le CPU, la mémoire et l’espace disque libre de cet ordinateur et de chaque machine ajoutée à ce pi-web. Le disque est celui qui contient le dossier de pi et vos sessions. Si une machine ne répond pas, pi la nomme. Une machine dont le pi-web est plus ancien n’affiche que les pourcentages tant que vous ne l’avez pas mise à jour. Les machines qui ne figurent que sur le [site piremotecontrol](remote-access.md#the-piremotecontrol-website) ne sont pas incluses. Il faut pour cela le [skill](pi-web-ctl.md) fourni avec le paquet pi.

Le champ de message indique sur quelle machine tourne une session. Ses fichiers, git, ses notes, ses modèles et ses serveurs MCP sont ceux de cette machine.

Vous pouvez ouvrir des sessions de différentes machines dans différents onglets. Utilisez pour cela l’adresse Tailscale : avec `http://127.0.0.1`, le navigateur peut cesser de charger dès le troisième onglet.

Une session peut aussi démarrer et vérifier des sessions sur vos autres machines. [Une session en gère d’autres](manage-sessions.md#on-your-other-machines)

Le [terminal](browser-terminal.md) et les [aperçus](preview.md) ne fonctionnent que sur la machine dont vous avez ouvert le pi-web. Pour exécuter une commande sur une autre, tapez [`!` suivi de la commande](chat.md#run-a-command-yourself) dans l’une de ses sessions.

## Notifications

Activez les [notifications](phone.md#get-a-message-when-pi-is-done) une seule fois, sur le pi-web que vous utilisez. Vous en recevez alors aussi une quand une session se termine sur une autre machine, avec le nom de cette machine. Touchez-la pour y ouvrir la session. Quand plusieurs sessions se terminent, la notification [les compte](phone.md#get-a-message-when-pi-is-done).

- Les deux machines doivent avoir la version beta.50 ou une version plus récente.
- Si la connexion à la machine a été perdue, la notification peut arriver avec jusqu’à 5 minutes de retard. Au-delà, elle n’est pas envoyée.
- Si un appareil reçoit chaque notification en double, c’est que vous les avez aussi activées à l’adresse propre de l’autre machine. Désactivez-les là-bas.

## Paramètres

Les **Paramètres** du pi-web que vous ouvrez couvrent toutes les machines :

- **Un seul réglage pour toutes :** le thème, les polices, la langue, les notifications et ce que les sessions affichent.
- **Un réglage par machine :** le modèle par défaut, les serveurs MCP, les planifications, les titres de session, le modèle qui explique un diff et quelques autres. Choisissez la machine en haut de la section.

Vous ne pouvez pas modifier les paramètres d’une machine hors ligne.

## Statut des machines

| Statut | Que faire |
|---|---|
| Prête | Rien |
| Hors ligne | Vérifiez que la machine est allumée, connectée à Tailscale et que pi-web y est lancé. Les autres continuent de fonctionner |
| Jeton refusé | Son jeton a changé. Modifiez la machine et saisissez le nouveau |
| Mise à jour de pi-web requise | Mettez-la à jour, voir ci-dessous |
| pi n’a aucun modèle utilisable | Connectez-vous à un fournisseur de modèles dans pi sur cette machine |

## Mettre à jour pi-web sur vos machines

**Paramètres → Machines** affiche la version de chaque machine. **Rechercher des mises à jour** vérifie s’il existe une nouvelle version, **Mettre à jour** met à jour une machine, et **Tout mettre à jour** toutes celles qui en ont besoin. Vous pouvez fermer la page pendant ce temps.

- pi-web redémarre sur chaque machine. Cela **arrête les exécutions qu’il y a lancées et ferme ses [terminaux](browser-terminal.md) ouverts**. Vous voyez combien il y en a avant de confirmer.
- Les programmes que pi a lancés en arrière-plan, comme un serveur de développement ou un long build, peuvent aussi s’arrêter. À partir de la beta.60, vous voyez combien de tâches en arrière-plan doivent réveiller pi quand elles se terminent. pi-web ne connaît que celles que signale une extension de pi : d’autres programmes peuvent donc s’arrêter sans être mentionnés.
- Si une autre session ou un autre terminal démarre entre-temps, pi-web ne redémarre pas, afin de ne pas l’interrompre. Refaites la mise à jour plus tard.
- **Tout mettre à jour** traite en dernier la machine sur laquelle vous êtes. Si une mise à jour échoue, le processus s’arrête là et affiche la raison.
- Les machines qui sont hors ligne, qui refusent leur jeton ou qui utilisent une version de développement sont ignorées.
- Si vous avez lancé pi-web à la main sur une machine, redémarrez-le vous-même sur celle-ci après la mise à jour.

## Désactiver les pages d’une machine

Une machine que vous n’utilisez qu’à travers un autre pi-web n’a pas besoin de ses propres pages. En mode **headless**, elle continue de fonctionner pour votre pi-web principal, mais sa propre adresse n’affiche ni pages ni écran de connexion.

1. Ajoutez d’abord la machine à votre pi-web principal, et vérifiez qu’elle est **Prête**.
2. Sur cette machine, ajoutez cette ligne à `~/.config/pi-web/env` :

   ```text
   PI_WEB_HEADLESS=1
   ```

3. Tapez-y `/pi-web restart` dans pi. Cela arrête les exécutions que pi-web y a lancées.

Pour revenir en arrière, supprimez la ligne et redémarrez à nouveau. Tant que votre pi-web principal est arrêté, vous ne pouvez pas accéder à une machine headless depuis un navigateur. pi dans son terminal fonctionne toujours.

## Retirer une machine

**Retirer** dans **Paramètres → Machines** enlève une machine de la liste. Ses sessions y restent.

L’autre machine ne sait pas qu’elle a été retirée. Si vous avez perdu l’ordinateur auquel vous l’aviez ajoutée, changez le jeton sur les machines auxquelles il pouvait accéder, et redémarrez-y pi-web. Les jetons que vous saisissez sont stockés dans `~/.pi/agent/pi-web/machines.json`, que seul votre utilisateur peut lire.
