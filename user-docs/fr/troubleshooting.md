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
| Windows | Aucun. Lancez `~/.pi/agent/bin/pi-web.exe` dans un terminal pour voir les messages |

Si pi ou l’une de ses extensions signale une erreur, le journal indique seulement ce qui a échoué, pas le message lui-même, car celui-ci peut contenir une clé. Vous trouverez le message dans la session, dans pi-web. Vous pouvez aussi lancer pi dans un terminal, dans le dossier de la session.

## La page ne s’ouvre pas

- **pi-web n’est pas lancé :** tapez `/pi-web start`.
- **« sessions directory not found » :** vous avez la beta.59 ou une version plus ancienne, et pi n’a encore enregistré aucune session sur cet ordinateur. Mettez pi-web à jour, ou lancez `pi`, envoyez un message, puis relancez pi-web.
- **« PI_CODING_AGENT_DIR is …, which is not a folder that pi-web can use » :** le dossier indiqué dans ce réglage n’existe pas. Si le réglage est correct, lancez pi une fois avec celui-ci, ou créez le dossier. Sinon, corrigez-le dans `~/.config/pi-web/env`. Relancez ensuite pi-web.
- **Le programme d’installation affiche « is installed, but it does not answer yet » :** le programme est bien là, mais pi-web n’a pas répondu pendant que le programme d’installation l’attendait. Ouvrez la page encore une fois. Si elle ne s’ouvre toujours pas, consultez le journal indiqué plus haut. Sous Windows, exécutez la commande affichée par le programme d’installation : vous verrez alors les messages dans cette fenêtre.
- **Le programme d’installation affiche « nothing starts it on this computer » :** ce Linux ne fait pas tourner systemd pour votre utilisateur. Lancez pi-web avec la commande affichée par le programme d’installation. Il ne redémarrera pas à l’ouverture de session de votre ordinateur.
- **Un autre programme utilise le port 31415 :** [changez le port](configuration.md#change-the-port).

## pi-web demande un jeton

Tapez `/pi-web token` dans pi et saisissez ce qui s’affiche. Le programme d’installation crée un jeton pour que d’autres appareils puissent se connecter.

## « This pi-web runs without a token »

Vous avez ouvert pi-web par Tailscale ou un proxy, mais il n’a pas de jeton. Dans pi, sur cet ordinateur, tapez `/pi-web set-token` suivi d’un long texte aléatoire de votre choix, puis `/pi-web restart`.

## « pi-web does not know this address »

pi-web fonctionne sans jeton, et vous l’avez ouvert avec un nom qu’il ne connaît pas, comme `mini.lan`. Avec `--insecure`, utilisez l’adresse IP de l’ordinateur. Sans cette option, ouvrez `http://localhost:31415` sur l’ordinateur lui-même. Pour utiliser n’importe quel nom, définissez un jeton comme décrit ci-dessus.

## Derrière un proxy, les messages ne partent pas

pi-web s’ouvre, mais il refuse le jeton que vous saisissez, les messages, les commandes `!`, les nouvelles sessions et les changements de paramètres. La liste des modèles et git peuvent aussi échouer. Votre proxy doit transmettre l’adresse par laquelle il a été appelé : l’en-tête `Host`, avec le port. Dans nginx, c’est `proxy_set_header Host $http_host;`.

## Un chat couvre la page

C’est le Chat gardien, qui vous rappelle de faire des pauses et de dormir. pi continue de travailler. Désactivez-le ou changez les horaires sous **Paramètres → Chat gardien**. Le chat ne couvre que les sessions : vous pouvez donc ouvrir directement `http://127.0.0.1:31415/settings?section=catGatekeeper`. Ou exécutez :

```bash
~/.pi/agent/bin/pi-web-ctl settings set cat off
```

## Mon téléphone n’arrive pas à ouvrir l’adresse

1. Tailscale est-il activé et connecté sur les deux appareils ?
2. Exécutez `tailscale serve status` dans un terminal sur l’ordinateur. Le port 31415 figure-t-il dans la liste ? Sinon, tapez `/pi-web restart` dans pi et regardez à nouveau. L’adresse affichée par `/pi-web status` ne prouve pas à elle seule que cela fonctionne.
3. Toujours rien ? Vérifiez que MagicDNS et HTTPS sont activés dans les [paramètres de Tailscale](https://login.tailscale.com/admin/dns).
4. Sous Linux, exécutez une fois `sudo tailscale set --operator=$USER`, puis redémarrez pi-web.
5. L’ordinateur est-il bien sorti de veille ?

## Les notifications n’arrivent pas

- **Paramètres → Notifications** est-il activé, et avez-vous autorisé les notifications dans le navigateur ?
- Un téléphone a besoin de l’adresse HTTPS de Tailscale. Sur un iPhone ou un iPad, pi-web doit aussi être sur l’écran d’accueil.
- Si vous regardez la session qui vient de se terminer, vous entendez un son mais ne recevez pas de notification. Partout ailleurs dans pi-web, vous recevez la notification.
- Une notification sans son ? Il y a au maximum un son toutes les 30 secondes.
- Rien d’une autre machine ? Mettez pi-web à jour sur celle-ci et sur celle que vous utilisez. Si la connexion a été perdue, une notification arrive avec 5 minutes de retard au maximum. Au-delà, elle n’est pas envoyée.

## « pi did not take the last message »

Cette ligne, au-dessus de la zone de message, montre ce que pi a dit du problème, par exemple qu’un identifiant de connexion manque. Réglez ce problème, puis renvoyez le message. La ligne disparaît au message suivant. Relisez-la avant de la publier : elle peut contenir une clé.

## Un modèle manque

S’il fonctionne avec pi dans le terminal mais pas dans pi-web, son identifiant de connexion est probablement une variable dans `~/.zshrc` ou `~/.bashrc`. Quand pi-web démarre à l’ouverture de session de l’ordinateur, il ne lit pas ces fichiers. Ajoutez aussi la variable dans `~/.config/pi-web/env`, par exemple :

```text
CLAUDE_CODE_OAUTH_TOKEN=your-token-here
```

Tapez ensuite `/pi-web restart` dans pi. Cela arrête les exécutions lancées par pi-web. Si vous modifiez la variable plus tard, modifiez-la aux deux endroits.

## Je peux lire une session, mais pas y écrire

Le dossier de la session n’existe plus, donc pi ne peut pas y travailler. Recréez le dossier pour continuer la session.

## Une session manque

- Son projet est peut-être masqué : ouvrez **Gérer les projets** et regardez le filtre.
- Elle est peut-être dans les archives, sous **Archiver**, en bas de la barre latérale.
- Si vous stockez les sessions ailleurs, consultez [Fichier d’environnement](configuration.md#environment-file).

## Il n’y a pas de bouton de terminal

- Il est peut-être désactivé sous **Paramètres → Terminal**.
- Une session sur une autre machine n’a pas de terminal. Ouvrez le pi-web de cette machine.
- Sur un téléphone, et sur une tablette en mode portrait, il se trouve dans le menu de la session (**⋯**).

## Le troisième onglet ne se charge pas

Avec `http://127.0.0.1`, un navigateur n’ouvre que quelques connexions à la fois, et chaque onglet en garde plusieurs. Fermez un onglet, ou utilisez l’adresse HTTPS de Tailscale, qui n’a pas cette limite.

## pi-web est absent ou ancien après l’installation

pi affiche « Installed », mais pi-web n’est pas là, ou c’est toujours l’ancienne version après une mise à jour. npm 12 n’exécute pas le programme d’installation d’un paquet tant que vous ne l’avez pas approuvé. Lancez pi dans un terminal et tapez :

```text
/pi-web install
```

Si cette commande est inconnue, votre paquet est en beta.48 ou plus ancien. [Utilisez plutôt ces commandes](install.md#with-npm-12)

## Une mise à jour échoue avec « this pi-web runs from »

pi-web ne peut mettre à jour que le programme fourni avec le paquet pi. Le vôtre a été installé autrement, par exemple avec le script d’installation sans pi. Mettez-le à jour de la même façon : [exécutez à nouveau le script](install.md#install-without-the-pi-package).

## L’installation échoue avec ENOTEMPTY

npm a laissé des dossiers d’une tentative précédente. Supprimez-les et recommencez l’installation :

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

## Autre chose

Demandez à [une IA d’y jeter un œil](llm-debug.md), posez votre question dans le [groupe Telegram](https://t.me/+NJvFOTTa0wNjNTc9), ou [ouvrez un ticket](https://github.com/ygncode/pi-web/issues) en indiquant votre version (`/pi-web version`), votre système et les lignes du journal. Les journaux de la beta.49 et des versions plus anciennes peuvent contenir des messages d’erreur avec une clé : relisez-les donc d’abord.
