# Installer pi-web

Le plus simple passe par pi :

```bash
pi install npm:@ygncode/pi-web@beta
```

Ouvrez ensuite `http://127.0.0.1:31415`, ou tapez `/web` dans pi.

### Avec npm 12

Vérifiez votre version avec `npm -v`. Avec npm 12, il faut une étape de plus : lancez pi dans un terminal et tapez ceci une seule fois.

```text
/pi-web install
```

npm 12 n’exécute pas l’installeur d’un paquet tant que vous ne l’avez pas autorisé. pi affiche donc « Installed », mais le programme pi-web manque encore. pi vous le signale au démarrage.

**Mises à jour :** à partir de beta.49, le bouton de mise à jour et `/pi-web update` ne demandent rien de plus. L’ancien programme reste en place après

- une mise à jour depuis beta.48 ou une version plus ancienne
- `pi update` ou `pi install`

Relancez alors pi et tapez `/pi-web install`. La commande demande d’abord confirmation, car elle redémarre pi-web et arrête les runs qu’il a lancés.

Si `/pi-web install` est inconnue, votre paquet est en beta.48 ou plus ancien. Ces commandes installent son programme :

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Si vous avez installé avec `-l`, utilisez plutôt le dossier `.pi/npm` du projet.

Nous l’avons testé uniquement sous Linux.

## Prérequis

- **[pi](https://pi.dev)**, version 0.80.5 ou plus récente, connecté à un fournisseur de modèles.
- **macOS, Linux ou Windows**, sur un processeur Intel/AMD ou ARM.
- **Sous Windows**, un shell bash pour pi, par exemple avec [Git for Windows](https://git-scm.com/download/win).
- **Facultatif :** [Tailscale](https://tailscale.com) pour ouvrir pi-web sur d’autres appareils, et la CLI GitHub `gh` pour voir et ouvrir des pull requests.

## Ce que fait la commande

Avec npm 12, les trois premiers points n’ont lieu qu’après [`/pi-web install`](#with-npm-12).

- Elle télécharge le programme pi-web pour votre ordinateur dans `~/.pi/agent/bin`.
- Elle crée un jeton d’accès dans `~/.config/pi-web/env`, si vous n’en avez pas déjà un.
- Elle démarre pi-web, et le redémarre à chaque connexion.
- Elle ajoute à pi les commandes `/web`, `/remote`, `/refresh` et `/pi-web`. Dans un pi déjà ouvert, lancez `/reload` pour les obtenir.

### Installer pour un projet

Avec `-l`, pi enregistre le paquet dans `.pi/settings.json` du projet courant, afin que les autres personnes qui utilisent le projet l’aient aussi :

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## Installer sans le paquet pi

Cela installe seulement le programme et le démarre à la connexion. Les commandes dans pi et `pi-web-ctl` ne sont pas incluses.

macOS et Linux :

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows, dans PowerShell :

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Le programme va dans `/usr/local/bin`, ou dans `~/.pi/agent/bin` sous Windows.

> pi-web lit les sessions que pi écrit. Si vous n’avez jamais utilisé pi sur cet ordinateur, lancez-le une fois et envoyez un message. Jusque-là, pi-web s’arrête avec `sessions directory not found`.

## Télécharger le programme vous-même

Chaque [release sur GitHub](https://github.com/ygncode/pi-web/releases) contient ces fichiers :

| Ordinateur | Fichier |
|---|---|
| Mac avec puce Apple | `pi-web-darwin-arm64` |
| Mac avec Intel | `pi-web-darwin-amd64` |
| Linux, Intel ou AMD | `pi-web-linux-amd64` |
| Linux, ARM | `pi-web-linux-arm64` |
| Windows, Intel ou AMD | `pi-web-windows-amd64.exe` |
| Windows, ARM | `pi-web-windows-arm64.exe` |

Sous macOS et Linux, rendez le fichier exécutable et lancez-le :

```bash
chmod +x pi-web-linux-amd64
./pi-web-linux-amd64 -o
```

`-o` ouvre le navigateur. Un pi-web lancé ainsi ne redémarre pas à la connexion ; voir [Démarrer à la connexion](#start-at-login).

## Compiler depuis les sources

Il vous faut [Go](https://go.dev) 1.25 ou plus récent, et Node.js.

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

Utilisez `make build`, et pas `go build` seul : les pages web sont construites d’abord et font partie du programme. Pour lancer votre build à la place de la version installée, voir [Lancer votre propre build](https://github.com/ygncode/pi-web#run-your-own-build).

## Mettre à jour

pi-web cherche une nouvelle version toutes les six heures. Quand il y en a une, **Version** dans le menu de la session (**⋯**) l’affiche, avec un bouton pour mettre à jour et redémarrer. Sur un téléphone, utilisez **Paramètres → Machines**. Dans pi, `/pi-web update` fait la même chose.

**Avec npm 12,** une mise à jour depuis beta.48 ou plus ancien laisse l’ancien programme en place. [Que faire](#with-npm-12)

Cela vaut pour un pi-web installé via pi. Si vous avez utilisé le [script sans le paquet pi](#install-without-the-pi-package), relancez le script. Si vous avez téléchargé ou compilé le programme vous-même, refaites-le.

Une mise à jour redémarre pi-web. Cela arrête les runs lancés par pi-web ; les sessions elles-mêmes sont conservées.

Avec plusieurs machines, mettez-les toutes à jour depuis **Paramètres → Machines**. [Comment ça marche](machines.md#update-pi-web-on-your-machines)

## Démarrer à la connexion

L’installeur le configure :

| Système | Comment il démarre |
|---|---|
| macOS | launchd, `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | service utilisateur systemd, `~/.config/systemd/user/pi-web.service` |
| Windows | Une entrée dans la clé Run du registre, qui démarre pi-web sans fenêtre |

Sous macOS et Linux, il redémarre aussi après un plantage. Sous Windows, non. Sur les trois, une nouvelle session pi démarre pi-web s’il ne tourne pas.

`/pi-web start`, `/pi-web stop` et `/pi-web restart` fonctionnent sur les trois. Après un arrêt, pi-web reste éteint jusqu’à la prochaine connexion ou jusqu’à ce que vous relanciez pi. Sous Linux, vous pouvez aussi utiliser systemd :

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

Un service utilisateur Linux démarre à votre connexion. Pour que pi-web tourne dès le démarrage de la machine, par exemple sur un serveur, autorisez vos services à tourner sans connexion :

```bash
sudo loginctl enable-linger $USER
```

## Utiliser vos autres machines

Un seul pi-web peut afficher et poursuivre les sessions pi de vos autres ordinateurs. Cela a sa propre page : [Plusieurs machines](machines.md).

## Désinstaller

Tapez ceci dans pi, dans un terminal :

```text
/pi-web uninstall
```

La commande demande d’abord confirmation. Ensuite elle arrête pi-web et les runs qu’il a lancés, puis supprime le programme, le démarrage à la connexion et le paquet pi. Redémarrez pi ensuite, pour que ses commandes pi-web disparaissent aussi.

- `pi remove` seul laisse pi-web tourner, car npm n’exécute plus le script de désinstallation propre à un paquet.
- Si vous avez utilisé Tailscale, supprimez aussi l’adresse : `tailscale serve --https=31415 off`.

### Avec beta.48 ou plus ancien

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

Si vous avez [installé sans le paquet pi](#install-without-the-pi-package) sous macOS ou Linux, lancez ceci :

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/uninstall.sh | bash
```

### Vos données

Vos données restent dans tous les cas : les sessions dans `~/.pi/agent/sessions`, la base de données `~/.pi/agent/pi-web.sqlite` et le jeton dans `~/.config/pi-web/env`. Supprimez-les à la main si vous n’en voulez plus.
