# Utiliser pi sur plusieurs machines

Un seul pi-web peut afficher et poursuivre les sessions pi de vos autres ordinateurs, par exemple un ordinateur de bureau et un serveur à la maison. Vous ouvrez pi-web sur une machine, et il se connecte aux autres via Tailscale.

[![Dans une barre latérale regroupant deux machines, on ouvre une session de la seconde machine et elle répond à une question](../assets/media/machines-poster-dark.webp)](../assets/media/machines-dark.mp4)

Chaque machine garde ses propres sessions, fichiers, outils et connexion aux modèles. Rien n’est copié de l’une à l’autre.

> **Toute personne qui peut utiliser ce pi-web peut exécuter des commandes sur chaque machine que vous y ajoutez.** N’ajoutez que des machines qui vous appartiennent, et gardez les deux jetons secrets. L’accès est à sens unique : une machine que vous ajoutez ne peut pas utiliser celle-ci.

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

Ce pi-web a besoin de son propre jeton. Le programme d’installation en crée un. Si `/pi-web token` n’en affiche aucun, définissez-le avec `/pi-web set-token TOKEN`, puis lancez `/pi-web restart`.

## Passer d’une machine à l’autre

Un bouton de machine apparaît désormais en bas de la barre latérale, à côté de la roue des paramètres dans l’onglet Projets. Quand la barre latérale est fermée, il se trouve en haut de la page.

![Le menu des machines en bas de la barre latérale, avec « Toutes les machines », cette machine et une machine connectée](../assets/media/machines-dark.webp)

- **Toutes les machines** affiche les projets et les sessions de toutes les machines dans une seule barre latérale, et `⌘K` cherche dans l’ensemble.
- Choisissez une machine pour ne voir que celle-là. Le navigateur retient votre choix.

La zone de saisie indique sur quelle machine s’exécute la session. Ses fichiers, son Git, ses notes, ses modèles et ses serveurs MCP sont ceux de cette machine.

Vous pouvez ouvrir des sessions de différentes machines dans différents onglets. Utilisez pour cela l’adresse Tailscale : avec `http://127.0.0.1`, un navigateur peut cesser de charger au troisième onglet.

Une session peut aussi démarrer et suivre des sessions sur vos autres machines. [Une session gère les autres](manage-sessions.md#on-your-other-machines)

## Paramètres

Les **Paramètres** du pi-web que vous ouvrez couvrent toutes les machines :

- **Un réglage commun :** thème, polices, langue, notifications et ce qu’affichent les sessions.
- **Un réglage par machine :** modèle par défaut, serveurs MCP, planifications, titres des sessions et quelques autres. Choisissez la machine en haut de la section.

Vous ne pouvez pas modifier les paramètres d’une machine hors ligne.

## État des machines

| État | Que faire |
|---|---|
| Prête | Rien |
| Offline | Vérifiez que la machine est allumée, connectée à Tailscale et que pi-web y est lancé. Les autres continuent de fonctionner |
| Token rejected | Son jeton a changé. Modifiez la machine et saisissez le nouveau |
| Needs a pi-web update | Mettez-le à jour, voir ci-dessous |
| pi has no usable model | Connectez-vous à un fournisseur de modèles dans pi sur cette machine |

## Mettre à jour pi-web sur vos machines

**Paramètres → Machines** affiche la version de chaque machine. **Rechercher des mises à jour** en cherche une nouvelle, **Mettre à jour** met à jour une machine, et **Tout mettre à jour** toutes celles qui en ont besoin. Vous pouvez fermer la page entre-temps.

- pi-web redémarre sur chaque machine, ce qui **arrête les exécutions qu’il y a lancées**. Leur nombre s’affiche avant que vous confirmiez.
- Si une autre session démarre entre-temps, pi-web ne redémarre pas, pour ne pas l’arrêter. Relancez la mise à jour plus tard.
- **Tout mettre à jour** traite en dernier la machine sur laquelle vous êtes. Si une mise à jour échoue, il s’arrête là et indique pourquoi.
- Les machines hors ligne, qui refusent leur jeton ou qui utilisent une version de développement sont ignorées.
- Si vous avez démarré pi-web à la main sur une machine, redémarrez-le là-bas après la mise à jour.

## Désactiver les pages d’une machine

Une machine que vous n’utilisez qu’à travers un autre pi-web n’a pas besoin de ses propres pages. En mode **headless**, elle continue de fonctionner pour votre pi-web principal, mais sa propre adresse n’affiche plus ni pages ni écran de connexion.

1. Ajoutez d’abord la machine à votre pi-web principal, et vérifiez qu’elle est **Prête**.
2. Sur cette machine, ajoutez cette ligne à `~/.config/pi-web/env` :

   ```text
   PI_WEB_HEADLESS=1
   ```

3. Tapez `/pi-web restart` dans pi sur cette machine. Cela arrête les exécutions que pi-web y a lancées.

Pour revenir en arrière, supprimez la ligne et redémarrez à nouveau. Tant que votre pi-web principal est éteint, vous ne pouvez pas accéder à une machine headless depuis un navigateur. pi continue de fonctionner dans son terminal.

## Supprimer une machine

**Supprimer** dans **Paramètres → Machines** retire une machine de la liste. Ses sessions restent sur elle.

L’autre machine ne sait pas qu’elle a été retirée. Si vous avez perdu l’ordinateur auquel vous l’aviez ajoutée, changez le jeton sur les machines auxquelles il avait accès, et redémarrez-y pi-web. Les jetons que vous saisissez sont enregistrés dans `~/.pi/agent/pi-web/machines.json`, que seul votre utilisateur peut lire.
