# Résoudre les problèmes courants

Commencez par cette commande dans pi. Elle indique si pi-web est lancé, et à quelles adresses :

```text
/pi-web status
```

Le journal donne souvent la cause :

| Système | Journal |
|---|---|
| macOS | `/tmp/pi-web.error.log` et `/tmp/pi-web.log` |
| Linux | `journalctl --user -u pi-web.service -n 50` |
| Linux, installé avec la commande du [site web piremotecontrol](remote-access.md#the-piremotecontrol-website) | `journalctl --user -u pi-remote-control.service -n 50` |
| Windows | Aucun. Lancez `~/.pi/agent/bin/pi-web.exe` dans un terminal pour voir les messages |

Si pi ou l’une de ses extensions signale une erreur, le journal indique seulement ce qui a échoué, pas le message lui-même, car celui-ci peut contenir une clé. Vous trouverez le message dans la session dans pi-web. Vous pouvez aussi lancer pi dans un terminal, dans le dossier de la session.

## La page ne s’ouvre pas

- **pi-web n’est pas lancé :** tapez `/pi-web start`.
- **« sessions directory not found » :** il s’agit de la version beta.59 ou d’une version plus ancienne, et pi n’a pas encore enregistré de session sur cet ordinateur. Mettez pi-web à jour, ou lancez `pi`, envoyez un message et relancez pi-web.
- **« PI_CODING_AGENT_DIR is …, which is not a folder that pi-web can use » :** le dossier indiqué dans ce réglage n’existe pas. Si le réglage est correct, lancez pi une fois avec celui-ci, ou créez le dossier. Sinon, corrigez-le dans `~/.config/pi-web/env`. Écrivez-y le chemin complet, sans `~`. Relancez ensuite pi-web.
- **Le programme d’installation affiche « is installed, but it does not answer yet » :** le programme est bien là, mais pi-web n’a pas répondu pendant que le programme d’installation l’attendait. Ouvrez de nouveau la page. Si elle ne s’ouvre toujours pas, consultez le journal ci-dessus. Sous Windows, lancez la commande affichée par le programme d’installation : vous verrez alors les messages dans cette fenêtre.
- **Le programme d’installation affiche « nothing starts it on this computer » :** ce Linux n’exécute pas systemd pour votre utilisateur. Lancez pi-web avec la commande affichée par le programme d’installation. Il ne redémarrera pas à l’ouverture de session.
- **Un autre programme utilise le port 31415 :** [changez de port](configuration.md#change-the-port).

## Un jeton est demandé

Tapez `/pi-web token` dans pi et saisissez ce qui s’affiche. Le programme d’installation crée un jeton pour que d’autres appareils puissent se connecter.

## « Ce pi-web fonctionne sans jeton »

Vous avez ouvert pi-web via Tailscale ou un proxy, mais il n’a pas de jeton. Dans pi, sur cet ordinateur, tapez `/pi-web set-token` suivi d’un long texte aléatoire de votre choix, puis `/pi-web restart`.

## « pi-web ne connaît pas cette adresse »

pi-web fonctionne sans jeton, et vous l’avez ouvert avec un nom qu’il ne connaît pas, comme `mini.lan`. Avec `--insecure`, utilisez l’adresse IP de l’ordinateur. Sans cette option, ouvrez `http://localhost:31415` sur l’ordinateur lui-même. Pour utiliser n’importe quel nom, définissez un jeton, comme décrit ci-dessus.

## Derrière un proxy, les messages ne sont pas envoyés

pi-web s’ouvre, mais il refuse le jeton que vous saisissez, les messages, les commandes `!`, les nouvelles sessions et les changements de réglages. La liste des modèles et git peuvent aussi échouer. Votre proxy doit transmettre l’adresse par laquelle il a été appelé : l’en-tête `Host`, avec le port. Dans nginx, c’est `proxy_set_header Host $http_host;`.

## Un chat recouvre la page

C’est le Chat gardien, qui vous rappelle de faire des pauses et d’aller dormir. pi continue de travailler. Désactivez-le ou changez les horaires sous **Paramètres → Chat gardien**. Le chat ne recouvre que les sessions, vous pouvez donc ouvrir directement `http://127.0.0.1:31415/settings?section=catGatekeeper`. Ou lancez :

```bash
~/.pi/agent/bin/pi-web-ctl settings set cat off
```

## Mon téléphone n’arrive pas à ouvrir l’adresse

1. Tailscale est-il activé et connecté, sur les deux appareils ?
2. Lancez `tailscale serve status` dans un terminal sur l’ordinateur. Le port 31415 figure-t-il dans la liste ? Sinon, tapez `/pi-web restart` dans pi et vérifiez à nouveau. L’adresse affichée par `/pi-web status` ne suffit pas à prouver qu’elle fonctionne.
3. Toujours rien ? Vérifiez que MagicDNS et HTTPS sont activés dans les [paramètres de Tailscale](https://login.tailscale.com/admin/dns).
4. Sous Linux, lancez une fois `sudo tailscale set --operator=$USER`, puis redémarrez pi-web.
5. L’ordinateur est-il bien réveillé ?

## Les notifications n’arrivent pas

- **Paramètres → Notifications** est-il activé, et avez-vous autorisé les notifications dans le navigateur ?
- Un téléphone a besoin de l’adresse HTTPS fournie par Tailscale. Sur un iPhone ou un iPad, pi-web doit aussi être sur l’écran d’accueil.
- Si vous regardez la session qui vient de se terminer, vous entendez un son, mais vous ne recevez pas de notification. Partout ailleurs dans pi-web, la notification s’affiche.
- Une notification sans son ? Il y a au maximum un son toutes les 30 secondes.
- Rien d’une autre machine ? Mettez pi-web à jour sur celle-ci et sur l’autre. Si la connexion a été perdue, une notification peut arriver avec un retard allant jusqu’à 5 minutes. Au-delà, elle est abandonnée.

## « pi n’a pas pris le dernier message »

Cette ligne au-dessus de la zone de saisie montre ce que pi a dit du problème, par exemple qu’un identifiant de connexion manque. Réglez le problème, puis renvoyez le message. La ligne disparaît au message suivant. Relisez-la avant de la publier : elle peut contenir une clé.

## Un modèle manque

S’il fonctionne dans pi dans le terminal, mais pas dans pi-web, son identifiant de connexion est probablement une variable dans `~/.zshrc` ou `~/.bashrc`. Un pi-web lancé à l’ouverture de session ne lit pas ces fichiers. Ajoutez aussi la variable dans `~/.config/pi-web/env`, par exemple :

```text
CLAUDE_CODE_OAUTH_TOKEN=your-token-here
```

Tapez ensuite `/pi-web restart` dans pi. Cela arrête les exécutions lancées par pi-web. Si vous modifiez la variable plus tard, modifiez-la aux deux endroits.

**Si le modèle est ajouté par une extension de pi,** elle peut avoir besoin d’un programme, comme `claude`. pi-web doit trouver ce programme :

- À partir de la beta.64, pi-web cherche aussi dans `~/.local/bin`, et sous Windows dans `%APPDATA%\npm`. Avec une version plus ancienne sous Windows, `claude` peut être introuvable pour cette raison. Mettez pi-web à jour.
- Si le programme se trouve dans un autre dossier, ajoutez ce dossier à `PATH` dans `~/.config/pi-web/env`, puis tapez `/pi-web restart` dans pi.
- Vérifiez que vous êtes connecté au programme. Rechargez ensuite la liste avec le bouton en haut du menu des modèles.

## Je peux lire une session, mais pas y écrire

Le dossier de la session n’existe plus, pi ne peut donc pas y travailler. Recréez le dossier pour continuer la session.

## Une session manque

- Son projet est peut-être masqué : ouvrez **Gérer les projets** et regardez le filtre.
- Elle se trouve peut-être dans **Archiver**, en bas de la barre latérale.
- Si vous enregistrez les sessions à un autre emplacement, consultez [Fichier d’environnement](configuration.md#environment-file).

## Il n’y a pas de bouton de terminal

- Il est peut-être désactivé sous **Paramètres → Terminal**.
- Une session sur une autre machine n’a pas de terminal. Ouvrez le pi-web de cette machine.
- Sur un téléphone, et sur une tablette en mode portrait, il se trouve dans le menu de la session (**⋯**).

## Le troisième onglet ne se charge pas

Avec `http://127.0.0.1`, un navigateur n’ouvre que quelques connexions à la fois, et chaque onglet en garde certaines. Fermez un onglet, ou utilisez l’adresse HTTPS de Tailscale, qui n’a pas cette limite.

## pi-web est absent ou ancien après l’installation

pi affiche « Installed », mais pi-web n’est pas là, ou c’est toujours l’ancienne version après une mise à jour. npm 12 n’exécute pas le programme d’installation d’un paquet tant que vous ne l’avez pas approuvé. Lancez pi dans un terminal et tapez :

```text
/pi-web install
```

Si cette commande est inconnue, votre paquet est en version beta.48 ou plus ancienne. [Utilisez plutôt ces commandes](install.md#with-npm-12)

## Une mise à jour échoue avec « ce pi-web est lancé depuis »

pi-web ne peut mettre à jour que le programme fourni avec le paquet pi. Le vôtre a été installé autrement, par exemple avec le script d’installation sans pi. Mettez-le à jour de la même façon : [relancez le script](install.md#install-without-the-pi-package).

## L’installation échoue avec ENOTEMPTY

npm a laissé des dossiers d’une tentative précédente. Supprimez-les et recommencez l’installation :

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

## Autre problème

Demandez à [une IA d’examiner le problème](llm-debug.md), posez la question dans le [groupe Telegram](https://t.me/+NJvFOTTa0wNjNTc9) ou [ouvrez une issue](https://github.com/ygncode/pi-web/issues) en indiquant votre version (`/pi-web version`), votre système et les lignes du journal. Les journaux de la beta.49 et des versions plus anciennes peuvent contenir des messages d’erreur avec une clé, relisez-les donc d’abord.
