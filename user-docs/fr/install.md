# Installer pi-web

Le plus rapide est de passer par pi :

```bash
pi install npm:@ygncode/pi-web@beta
```

Ouvrez ensuite `http://127.0.0.1:31415`, ou tapez `/web` dans pi.

### Avec npm 12

Vérifiez votre version avec `npm -v`. Avec npm 12, il faut une étape de plus : lancez pi dans un terminal et tapez ceci une fois.

```text
/pi-web install
```

npm 12 n’exécute pas le programme d’installation d’un paquet tant que vous ne l’avez pas autorisé. pi affiche donc « Installed », mais le programme pi-web manque encore. pi vous le signale à son démarrage.

**Mises à jour :** à partir de la beta.49, le bouton de mise à jour et `/pi-web update` ne demandent rien de plus. L’ancien programme reste en place après

- une mise à jour depuis la beta.48 ou une version plus ancienne
- `pi update` ou `pi install`

Relancez alors pi et tapez `/pi-web install`. La commande demande d’abord votre accord, car elle redémarre pi-web et arrête les exécutions qu’il a lancées.

Si `/pi-web install` est inconnue, votre paquet est en beta.48 ou plus ancien. Ces commandes installent son programme :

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
- Elle démarre pi-web, puis le relance à chaque ouverture de session sur l’ordinateur.
- Elle ajoute à pi les commandes `/web`, `/remote`, `/refresh` et `/pi-web`. Dans un pi déjà ouvert, lancez `/reload` pour les obtenir.

### Installer pour un seul projet

Avec `-l`, pi inscrit le paquet dans le fichier `.pi/settings.json` du projet en cours, pour que les autres personnes qui utilisent le projet l’aient aussi :

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## Installer sans le paquet pi

Cette méthode installe seulement le programme et le lance à l’ouverture de session. Les commandes dans pi et `pi-web-ctl` ne sont pas incluses.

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

`-o` ouvre le navigateur. Un pi-web lancé de cette façon ne redémarre pas à l’ouverture de session ; voir [Démarrage à l’ouverture de session](#start-at-login).

## Compiler à partir des sources

Il vous faut [Go](https://go.dev) 1.26 ou plus récent, et Node.js.

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

Utilisez `make build`, et non `go build` seul : les pages web sont d’abord construites, puis intégrées au programme. Pour exécuter votre version compilée à la place de celle installée, voir [Exécuter votre propre version](https://github.com/ygncode/pi-web#run-your-own-build).

## Mettre à jour

pi-web cherche une nouvelle version toutes les six heures. Quand il y en a une, **Version** dans le menu de la session (**⋯**) l’affiche, avec un bouton pour mettre à jour et redémarrer. Dans pi, `/pi-web update` fait la même chose, mais sans demander d’abord votre accord.

**Avec npm 12,** une mise à jour depuis la beta.48 ou une version plus ancienne laisse l’ancien programme en place. [Que faire](#with-npm-12)

Cela vaut pour un pi-web installé via pi. Si vous avez utilisé le [script sans le paquet pi](#install-without-the-pi-package), relancez le script. Si vous avez téléchargé ou compilé le programme vous-même, recommencez.

Une mise à jour redémarre pi-web. Cela arrête les exécutions lancées par pi-web et ferme les [terminaux](browser-terminal.md) ouverts, sauf [sous Linux, où ils continuent](#on-linux-sessions-go-on-while-pi-web-restarts). Les sessions elles-mêmes sont conservées. Les programmes que pi a lancés en arrière-plan peuvent aussi s’arrêter. Avant que vous appuyiez sur le bouton, la fenêtre indique combien il y a d’exécutions et de terminaux, et combien de tâches en arrière-plan elle connaît. Si une nouvelle exécution ou un nouveau terminal démarre entre-temps, pi-web ne redémarre pas et redemande votre accord.

Si vous avez lancé pi-web à la main sous macOS ou Linux, il peut rester arrêté après la mise à jour jusqu’à ce que vous le relanciez. La fenêtre vous en avertit.

**Version** met toujours à jour le pi-web que vous avez ouvert, même quand vous consultez une session sur une autre machine. Avec plusieurs machines, mettez-les toutes à jour depuis **Paramètres → Machines**. [Comment ça marche](machines.md#update-pi-web-on-your-machines) Les ordinateurs que vous avez connectés au site piremotecontrol peuvent aussi être [mis à jour depuis ce site](remote-access.md#update-pi-web-from-the-website).

### Sous Linux, les sessions continuent pendant que pi-web redémarre

À partir de la beta.64, les réponses en cours, les appels d’outils et les commandes `!` continuent pendant que pi-web redémarre, se met à jour ou plante, tout comme les tâches en arrière-plan d’une session. La page les affiche de nouveau ensuite. Il faut pour cela un pi-web qui tourne comme service systemd, tel que le programme d’installation le configure. [Les terminaux font de même](browser-terminal.md#on-linux-shells-go-on-while-pi-web-restarts).

- La mise à jour vers la beta.64 elle-même arrête encore les sessions en cours, car c’est l’ancienne version qui l’effectue. Les terminaux que vous avez ouverts dans la beta.63 continuent.
- La fenêtre qui précède une mise à jour ne cite que ce qui va s’arrêter.
- `/pi-web stop` et la désinstallation arrêtent tout. Tout s’arrête aussi si pi-web reste absent pendant 10 minutes, et quand l’ordinateur redémarre.
- Avant d’installer à la main une version plus ancienne, tapez `/pi-web stop`. Sinon, deux pi peuvent travailler sur la même session.

Sous macOS, sous Windows et avec un pi-web lancé à la main, tout s’arrête avec pi-web.

### Mettre à jour automatiquement

pi-web se met à jour tout seul la nuit. Cette option est **activée** tant que vous ne la désactivez pas, sur chaque ordinateur séparément : **Paramètres → Machines → Mettre à jour automatiquement**, ou `pi-web-ctl server auto-update off`. Une fois désactivée, elle le reste.

**Vous êtes prévenu avant la première mise à jour.** Un avis dans pi-web vous le dit une fois, avec un bouton pour désactiver l’option. La première mise à jour a lieu au plus tôt 24 heures après que vous avez vu cet avis. Un ordinateur dont personne n’ouvre le pi-web ne se met pas à jour tout seul.

La mise à jour n’a lieu que si toutes ces conditions sont réunies :

- Il est entre 02:00 et 05:00 sur cet ordinateur, et l’ordinateur est allumé.
- Depuis 30 minutes, rien n’a tourné : aucune session, aucun terminal, aucune tâche en arrière-plan connue de pi-web. Aucune [planification](schedules.md) n’est non plus prévue sous peu.
- La nouvelle version est sortie depuis 12 heures. Si elle se révèle défectueuse pendant ce délai, nous pouvons encore la retirer.

À la prochaine ouverture de pi-web, il indique une fois la version qu’il a désormais, ou ce qui n’a pas marché. Si la nouvelle version ne démarre pas, l’ancienne revient, et pi-web ne réessaie pas cette version de lui-même. Si elle ne peut pas être installée, par exemple faute de réseau, pi-web essaie pendant trois nuits au maximum. Il en va de même si quelque chose se met à tourner sur l’ordinateur à chaque tentative.

Cela ne fonctionne pas sous Windows, si vous avez lancé pi-web à la main, si les paramètres de pi maintiennent pi-web sur une version précise, ou si pi utilise un autre gestionnaire de paquets que npm. L’interrupteur indique alors pourquoi.

## Démarrage à l’ouverture de session

Le programme d’installation le configure :

| Système | Mode de démarrage |
|---|---|
| macOS | launchd, `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | service utilisateur systemd, `~/.config/systemd/user/pi-web.service` |
| Windows | Une entrée dans la clé Run du registre, qui lance pi-web sans fenêtre |

Sous macOS et Linux, pi-web redémarre aussi après un plantage. Pas sous Windows. Sur les trois systèmes, une nouvelle session pi lance pi-web s’il ne tourne pas.

`/pi-web start`, `/pi-web stop` et `/pi-web restart` fonctionnent sur les trois. Après un arrêt, pi-web reste éteint jusqu’à la prochaine ouverture de session ou jusqu’à ce que vous relanciez pi. Sous Linux, vous pouvez aussi passer par systemd :

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

Un service utilisateur Linux démarre quand vous ouvrez une session. Pour que pi-web tourne dès le démarrage de l’ordinateur, par exemple sur un serveur, autorisez vos services à s’exécuter sans ouverture de session :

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

La commande demande d’abord votre accord. Ensuite, elle arrête pi-web, les exécutions qu’il a lancées et ses terminaux ouverts, puis supprime le programme, le démarrage à l’ouverture de session et le paquet pi. Redémarrez pi ensuite, pour que ses commandes pi-web disparaissent aussi.

- À partir de la beta.64, vous pouvez aussi le faire dans un terminal de pi-web. Ce terminal se ferme à la dernière étape. Avec la beta.63 sous Linux, utilisez un autre terminal : depuis celui de pi-web, la désinstallation s’arrête à mi-chemin.
- `pi remove` seul laisse pi-web tourner, car npm n’exécute plus le script de désinstallation d’un paquet.
- Si vous avez utilisé Tailscale, supprimez aussi l’adresse : `tailscale serve --https=31415 off`.
- Si vous avez utilisé le [site piremotecontrol](remote-access.md#the-piremotecontrol-website), la désinstallation supprime sa clé sur cet ordinateur. Si un autre pi-web sur cet ordinateur est susceptible d’utiliser la clé, elle est conservée, et le programme de désinstallation indique où elle se trouve et comment la supprimer. Retirez aussi l’ordinateur sur le site, dans **Paramètres → Machines**.

### Avec la beta.48 ou une version plus ancienne

Ces versions n’ont pas `/pi-web uninstall`. Exécutez vous-même leur script de désinstallation, puis supprimez le paquet.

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

Si vous avez [installé sans le paquet pi](#install-without-the-pi-package) sous macOS ou Linux, exécutez ceci :

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/uninstall.sh | bash
```

### Vos données

Vos données sont conservées dans tous les cas : les sessions dans `~/.pi/agent/sessions`, la base de données `~/.pi/agent/pi-web.sqlite` et le jeton dans `~/.config/pi-web/env`. Supprimez-les à la main si vous n’en voulez plus.
