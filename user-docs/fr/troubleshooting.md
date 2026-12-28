# Résoudre les problèmes courants

Commencez par cette commande dans pi. Elle indique si pi-web est lancé, et donne ses adresses :

```text
/pi-web status
```

Le journal indique souvent la cause :

| Système | Journal |
|---|---|
| macOS | `/tmp/pi-web.error.log` et `/tmp/pi-web.log` |
| Linux | `journalctl --user -u pi-web.service -n 50` |
| Windows | Aucun. Lancez `~/.pi/agent/bin/pi-web.exe` dans un terminal pour voir les messages |

## La page ne s’ouvre pas

- **pi-web n’est pas lancé :** tapez `/pi-web start`.
- **« sessions directory not found » :** pi n’a pas encore enregistré de session sur cet ordinateur. Lancez `pi`, envoyez un message, puis relancez pi-web.
- **Un autre programme utilise le port 31415 :** [changez le port](configuration.md#change-the-port).

## Un jeton est demandé

Tapez `/pi-web token` dans pi et saisissez ce qui s’affiche. L’installateur crée un jeton pour que d’autres appareils puissent se connecter.

## Un chat recouvre la page

C’est le Chat gardien, qui vous rappelle de faire des pauses et de dormir. pi continue de travailler. Désactivez-le ou changez les horaires dans **Paramètres → Chat gardien**. Le chat ne recouvre que les sessions, vous pouvez donc ouvrir directement `http://127.0.0.1:31415/settings?section=catGatekeeper`. Ou lancez :

```bash
~/.pi/agent/bin/pi-web-ctl settings set cat off
```

## Mon téléphone n’arrive pas à ouvrir l’adresse

1. Tailscale est-il activé et connecté sur les deux appareils ?
2. Lancez `tailscale serve status` dans un terminal sur l’ordinateur. Le port 31415 y figure-t-il ? Sinon, tapez `/pi-web restart` dans pi et vérifiez à nouveau. L’adresse affichée par `/pi-web status` ne prouve pas à elle seule que ça fonctionne.
3. Ça ne marche toujours pas ? Vérifiez que MagicDNS et HTTPS sont activés dans les [paramètres Tailscale](https://login.tailscale.com/admin/dns).
4. Sous Linux, lancez une fois `sudo tailscale set --operator=$USER`, puis relancez pi-web.
5. L’ordinateur est-il allumé et sorti de veille ?

## Les notifications n’arrivent pas

- **Paramètres → Notifications** est-il activé, et avez-vous autorisé les notifications dans le navigateur ?
- Un téléphone a besoin de l’adresse HTTPS fournie par Tailscale. Sur iPhone ou iPad, pi-web doit aussi être ajouté à l’écran d’accueil.
- Quand vous regardez pi-web, vous entendez un son, mais aucune notification n’apparaît.

## Un modèle est absent

S’il fonctionne dans pi, dans le terminal, mais pas dans pi-web, son identifiant de connexion est probablement une variable définie dans `~/.zshrc` ou `~/.bashrc`. Un pi-web lancé à l’ouverture de session ne lit pas ces fichiers. Mettez aussi la variable dans `~/.config/pi-web/env`, par exemple :

```text
CLAUDE_CODE_OAUTH_TOKEN=your-token-here
```

Tapez ensuite `/pi-web restart` dans pi. Cela arrête les exécutions démarrées par pi-web. Si vous modifiez la variable plus tard, modifiez-la aux deux endroits.

## Je peux lire une session, mais pas y écrire

Le dossier de la session n’existe plus, donc pi ne peut pas y travailler. Recréez le dossier pour continuer la session.

## Une session est absente

- Son projet est peut-être masqué : ouvrez **Gérer les projets** et regardez le filtre.
- Elle est peut-être dans **Archiver**, en bas de la barre latérale.
- Si vous stockez les sessions ailleurs, consultez [Environment file](configuration.md#environment-file).

## Le troisième onglet ne se charge pas

Avec `http://127.0.0.1`, un navigateur n’ouvre que quelques connexions à la fois, et chaque onglet en garde quelques-unes. Fermez un onglet, ou utilisez l’adresse HTTPS de Tailscale, qui n’a pas cette limite.

## pi-web est absent ou ancien après l’installation

pi affiche « Installed », mais pi-web est absent, ou c’est encore l’ancienne version après une mise à jour. npm 12 n’exécute pas l’installateur d’un paquet tant que vous ne l’avez pas autorisé. Lancez pi dans un terminal et tapez :

```text
/pi-web install
```

Si cette commande est inconnue, votre paquet est en version beta.48 ou plus ancienne. [Utilisez plutôt ces commandes](install.md#with-npm-12)

## Une mise à jour échoue avec « this pi-web runs from »

pi-web ne peut mettre à jour que le programme fourni avec le paquet pi. Le vôtre a été installé autrement, par exemple avec le script d’installation sans pi. Mettez-le à jour de la même façon : [relancez le script](install.md#install-without-the-pi-package).

## L’installation échoue avec ENOTEMPTY

npm a laissé des dossiers d’un essai précédent. Supprimez-les et relancez l’installation :

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

## Autre problème

Demandez à [une IA d’examiner le problème](llm-debug.md), posez votre question dans le [groupe Telegram](https://t.me/+NJvFOTTa0wNjNTc9), ou [ouvrez un ticket](https://github.com/ygncode/pi-web/issues) en indiquant votre version (`/pi-web version`), votre système et les lignes du journal.
