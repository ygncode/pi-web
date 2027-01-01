# Installer pi-web

Le plus rapide est de passer par pi :

```bash
pi install npm:@ygncode/pi-web@beta
```

Ouvrez ensuite `http://127.0.0.1:31415`, ou tapez `/web` dans pi.

### Avec npm 12

Vérifiez votre version avec `npm -v`. Avec npm 12, il faut une étape de plus : démarrez pi dans un terminal et tapez ceci une seule fois.

```text
/pi-web install
```

npm 12 n’exécute pas le programme d’installation d’un paquet tant que vous ne l’avez pas approuvé. pi affiche donc « Installed », mais le programme pi-web manque encore. pi vous le signale au démarrage.

**Mises à jour :** à partir de beta.49, le bouton de mise à jour et `/pi-web update` ne demandent rien de plus. L’ancien programme est encore en place après

- une mise à jour depuis beta.48 ou une version antérieure
- `pi update` ou `pi install`

Dans ce cas, redémarrez pi et tapez `/pi-web install`. La commande demande d’abord confirmation, car elle redémarre pi-web et arrête les exécutions qu’il a lancées.

Si `/pi-web install` est inconnu, votre paquet est en version beta.48 ou antérieure. Ces commandes installent son programme :

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Si vous avez installé avec `-l`, utilisez plutôt le dossier `.pi/npm` du projet.

Nous n’avons testé cela que sous Linux.

## Ce qu’il vous faut

- **[pi](https://pi.dev)**, version 0.80.5 ou plus récente, connecté à un fournisseur de modèles.
- **macOS, Linux ou Windows**, sur un processeur Intel/AMD ou ARM.
- **Sous Windows**, un shell bash pour pi, par exemple celui de [Git for Windows](https://git-scm.com/download/win).
- **Facultatif :** [Tailscale](https://tailscale.com) pour ouvrir pi-web sur d’autres appareils, et la CLI GitHub `gh` pour voir et ouvrir des pull requests.

## Ce que fait la commande

Avec npm 12, les trois premiers points n’ont lieu qu’après [`/pi-web install`](#with-npm-12).

- Elle télécharge le programme pi-web adapté à votre ordinateur dans `~/.pi/agent/bin`.
- Elle crée un jeton d’accès dans `~/.config/pi-web/env`, sauf si vous en avez déjà un.
- Elle démarre pi-web, puis le redémarre à chaque ouverture de session sur l’ordinateur.
- Elle ajoute à pi les commandes `/web`, `/remote`, `/refresh` et `/pi-web`. Dans un pi déjà ouvert, lancez `/reload` pour les obtenir.

### Installer pour un seul projet

Avec `-l`, pi enregistre le paquet dans le fichier `.pi/settings.json` du projet en cours, pour que les autres personnes qui utilisent le projet l’obtiennent aussi :

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## Installer sans le paquet pi

Cette méthode installe seulement le programme et le lance à l’ouverture de session sur l’ordinateur. Les commandes dans pi et `pi-web-ctl` ne sont pas incluses.

macOS et Linux :

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows, dans PowerShell :

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Le programme est placé dans `/usr/local/bin`, ou dans `~/.pi/agent/bin` sous Windows.

## Télécharger le programme vous-même

Chaque [version publiée sur GitHub](https://github.com/ygncode/pi-web/releases) contient ces fichiers :

| Ordinateur | Fichier |
|---|---|
| Mac avec puce Apple | `pi-web-darwin-arm64` |
| Mac avec processeur Intel | `pi-web-darwin-amd64` |
| Linux, Intel ou AMD | `pi-web-linux-amd64` |
| Linux, ARM | `pi-web-linux-arm64` |
| Windows, Intel ou AMD | `pi-web-windows-amd64.exe` |
| Windows, ARM | `pi-web-windows-arm64.exe` |

Sous macOS et Linux, rendez le fichier exécutable et lancez-le :

```bash
chmod +x pi-web-linux-amd64
./pi-web-linux-amd64 -o
```

`-o` ouvre le navigateur. Un pi-web lancé de cette façon ne redémarre pas à l’ouverture de session sur l’ordinateur ; voir [Lancer à l’ouverture de session](#start-at-login).

## Compiler depuis les sources

Il vous faut [Go](https://go.dev) 1.26 ou plus récent, et Node.js.

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

Utilisez `make build`, et non `go build` seul : les pages web sont compilées d’abord et intégrées au programme. Pour utiliser votre propre version à la place de celle qui est installée, voir [Run your own build](https://github.com/ygncode/pi-web#run-your-own-build).

## Mettre à jour

pi-web cherche une nouvelle version toutes les six heures. Quand il y en a une, **Version**, dans le menu de la session (**⋯**), l’affiche avec un bouton pour mettre à jour et redémarrer. Dans pi, `/pi-web update` fait la même chose, mais sans demander confirmation.

**Avec npm 12,** une mise à jour depuis beta.48 ou une version antérieure laisse l’ancien programme en place. [Que faire](#with-npm-12)

Cela fonctionne pour un pi-web installé via pi. Si vous avez utilisé le [script sans le paquet pi](#install-without-the-pi-package), relancez le script. Si vous avez téléchargé ou compilé le programme vous-même, recommencez l’opération.

Une mise à jour redémarre pi-web. Cela arrête les exécutions lancées par pi-web et ferme les [terminaux](browser-terminal.md) ouverts. Les sessions elles-mêmes sont conservées. Les programmes que pi a lancés en arrière-plan peuvent aussi s’arrêter. Avant que vous n’appuyiez sur le bouton, la fenêtre indique le nombre d’exécutions et de terminaux en cours, ainsi que le nombre de tâches d’arrière-plan dont pi-web a connaissance. Si une nouvelle exécution ou un nouveau terminal démarre entre-temps, pi-web ne redémarre pas et vous redemande confirmation.

Si vous avez lancé pi-web à la main sous macOS ou Linux, il peut rester arrêté après la mise à jour jusqu’à ce que vous le relanciez. La fenêtre vous en avertit.

**Version** met toujours à jour le pi-web que vous avez ouvert, même quand vous regardez une session d’une autre machine. Si vous avez plusieurs machines, mettez-les toutes à jour depuis **Paramètres → Machines**. [Comment ça marche](machines.md#update-pi-web-on-your-machines) Les ordinateurs que vous avez connectés au site piremotecontrol peuvent aussi être [mis à jour depuis ce site](remote-access.md#update-pi-web-from-the-website).

### Mettre à jour automatiquement

pi-web peut aussi se mettre à jour tout seul la nuit. Cette option est **désactivée** tant que vous ne l’activez pas, séparément sur chaque ordinateur : **Paramètres → Machines → Mettre à jour automatiquement**, ou `pi-web-ctl server auto-update on`.

La mise à jour n’a lieu que si toutes ces conditions sont réunies :

- Il est entre 02:00 et 05:00 sur cet ordinateur, et l’ordinateur est allumé.
- Rien n’a tourné depuis 30 minutes : aucune session, aucun terminal, aucune tâche d’arrière-plan dont pi-web a connaissance. Aucune [planification](schedules.md) n’est prévue prochainement non plus.
- La nouvelle version est sortie depuis 12 heures. Si elle se révèle défectueuse pendant ce délai, nous pouvons encore la retirer.

La prochaine fois que vous ouvrez pi-web, il indique une seule fois quelle est sa version actuelle, ou ce qui a échoué. Si la nouvelle version ne démarre pas, l’ancienne est rétablie, et pi-web ne réessaie pas cette version de lui-même. Si elle ne peut pas être installée, par exemple faute de réseau, pi-web essaie pendant trois nuits au maximum. Il en va de même si, à chaque fois, quelque chose se met à tourner sur l’ordinateur.

Cela ne fonctionne pas sous Windows, ni si vous avez lancé pi-web à la main, ni si les paramètres de pi imposent une version fixe de pi-web, ni si pi utilise un autre gestionnaire de paquets que npm. La page indique alors pourquoi.

## Lancer à l’ouverture de session

Le programme d’installation configure ceci :

| Système | Mode de lancement |
|---|---|
| macOS | launchd, `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | service utilisateur systemd, `~/.config/systemd/user/pi-web.service` |
| Windows | Une entrée dans la clé Run du Registre, qui lance pi-web sans fenêtre |

Sous macOS et Linux, pi-web redémarre aussi après un plantage. Sous Windows, non. Sur les trois systèmes, une nouvelle session pi lance pi-web s’il ne tourne pas.

`/pi-web start`, `/pi-web stop` et `/pi-web restart` fonctionnent sur les trois. Après un arrêt, pi-web reste arrêté jusqu’à la prochaine ouverture de session sur l’ordinateur ou jusqu’à ce que vous redémarriez pi. Sous Linux, vous pouvez aussi utiliser systemd :

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

Un service utilisateur Linux démarre quand vous ouvrez votre session sur l’ordinateur. Pour que pi-web tourne dès le démarrage de la machine, par exemple sur un serveur, autorisez vos services à fonctionner sans session ouverte :

```bash
sudo loginctl enable-linger $USER
```

## Utiliser vos autres machines

Un seul pi-web peut afficher et poursuivre les sessions pi de vos autres ordinateurs. Une page y est consacrée : [Plusieurs machines](machines.md).

## Désinstaller

Tapez ceci dans pi, dans un terminal :

```text
/pi-web uninstall
```

La commande demande d’abord confirmation. Elle arrête ensuite pi-web et les exécutions qu’il a lancées, puis supprime le programme, le lancement à l’ouverture de session et le paquet pi. Redémarrez pi après cela, pour que ses commandes pi-web disparaissent aussi.

- `pi remove` seul laisse pi-web tourner, car npm n’exécute plus le script de désinstallation propre à un paquet.
- Si vous avez utilisé Tailscale, supprimez aussi l’adresse : `tailscale serve --https=31415 off`.
- Si vous avez utilisé le [site piremotecontrol](remote-access.md#the-piremotecontrol-website), la désinstallation supprime sa clé sur cet ordinateur. Si un autre pi-web de cet ordinateur est susceptible d’utiliser la clé, elle est conservée, et le programme de désinstallation indique où elle se trouve et comment la supprimer. Retirez aussi l’ordinateur sur le site, dans **Paramètres → Machines**.

### Avec beta.48 ou une version antérieure

Ces versions n’ont pas `/pi-web uninstall`. Lancez vous-même leur script de désinstallation, puis supprimez le paquet.

macOS et Linux :

```bash
PI_WEB_INSTALL_DIR=~/.pi/agent/bin bash ~/.pi/agent/npm/node_modules/@ygncode/pi-web/uninstall.sh
pi remove npm:@ygncode/pi-web@beta
```

Windows, dans PowerShell :

```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\.pi\agent\npm\node_modules\@ygncode\pi-web\uninstall.ps1"
pi remove npm:@ygncode/pi-web@beta
```

### Sans le paquet pi

Si vous avez [installé pi-web sans le paquet pi](#install-without-the-pi-package) sous macOS ou Linux, lancez ceci :

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/uninstall.sh | bash
```

### Vos données

Vos données sont conservées dans tous les cas : les sessions dans `~/.pi/agent/sessions`, la base de données `~/.pi/agent/pi-web.sqlite` et le jeton dans `~/.config/pi-web/env`. Supprimez-les à la main si vous n’en voulez plus.
