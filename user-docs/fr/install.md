# Installer pi-web

Une seule ligne installe ce qui manque : pi, pi-web et ses commandes dans pi. Elle demande votre accord avant d’installer pi, et le programme d’installation de pi peut ajouter Node.js.

Sur macOS et Linux, dans un terminal :

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Sur Windows, dans PowerShell, sans les droits d’administrateur :

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Ouvrez ensuite `http://127.0.0.1:31415`. Si pi est nouveau sur cet ordinateur, il lui faut un modèle, à configurer une seule fois : ouvrez un nouveau terminal, lancez `pi`, tapez `/login` et choisissez un fournisseur.

- Si un Linux fraîchement installé n’a pas `curl`, installez-le d’abord, par exemple avec `sudo apt install curl`.
- Sur Windows, la ligne propose aussi Git for Windows, dont pi a besoin pour les commandes shell.
- Nous l’avons essayée sur des ordinateurs de test neufs sous Linux, macOS (Apple silicon), Windows Server 2025 et Windows 11 sur ARM. Nous n’avons pas essayé Windows 10, ni Windows sans droits d’administrateur.

### Avec pi

Si vous avez déjà pi, la commande est la même sur tous les systèmes :

```bash
pi install npm:@ygncode/pi-web@beta
```

Ouvrez ensuite `http://127.0.0.1:31415`, ou tapez `/web` dans pi.

### Avec npm 12

Vérifiez votre version avec `npm -v`. Avec npm 12, `pi install` demande une étape de plus : démarrez pi dans un terminal et tapez ceci une fois.

```text
/pi-web install
```

npm 12 n’exécute pas le programme d’installation d’un paquet tant que vous ne l’avez pas approuvé. pi affiche donc « Installed », mais le programme pi-web manque encore. pi vous le signale à son démarrage.

**Mises à jour :** à partir de la beta.49, le bouton de mise à jour et `/pi-web update` ne demandent rien de plus. L’ancien programme est toujours là après

- une mise à jour depuis la beta.48 ou une version plus ancienne
- `pi update` ou `pi install`

Dans ce cas, redémarrez pi et tapez `/pi-web install`. La commande demande d’abord votre accord, car elle redémarre pi-web et arrête les exécutions qu’il a lancées.

Si `/pi-web install` est inconnue, votre paquet est en beta.48 ou plus ancien. Ces commandes installent son programme :

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Si vous avez installé avec `-l`, utilisez plutôt le dossier `.pi/npm` du projet.

Nous n’avons testé cela que sur Linux.

## Ce qu’il vous faut

- **[pi](https://pi.dev)**, version 0.80.5 ou plus récente, connecté à un fournisseur de modèles. La ligne pour un nouvel ordinateur peut l’installer.
- **macOS, Linux ou Windows**, sur un processeur Intel/AMD ou ARM.
- **Sur Windows**, un shell bash pour pi, par exemple celui de [Git for Windows](https://git-scm.com/download/win).
- **Facultatif :** [Tailscale](https://tailscale.com) pour ouvrir pi-web sur d’autres appareils, et la CLI GitHub `gh` pour voir et ouvrir des pull requests.

## Ce que fait la commande

Avec npm 12, les trois premiers points n’ont lieu qu’après [`/pi-web install`](#with-npm-12).

- Elle télécharge le programme pi-web adapté à votre ordinateur dans `~/.pi/agent/bin`.
- Elle crée un jeton d’accès dans `~/.config/pi-web/env`, sauf si vous en avez déjà un.
- Elle démarre pi-web, puis le redémarre à chaque ouverture de session sur l’ordinateur.
- Elle ajoute à pi les commandes `/web`, `/remote`, `/refresh` et `/pi-web`. Dans un pi déjà ouvert, lancez `/reload` pour les obtenir.

### Installer pour un seul projet

Avec `-l`, pi inscrit le paquet dans le fichier `.pi/settings.json` du projet courant, pour que les autres personnes qui utilisent le projet l’aient aussi :

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## Installer sans le paquet pi

Jusqu’au début de janvier 2027, la ligne pour un nouvel ordinateur n’installait que le programme : dans `/usr/local/bin`, ou dans `~/.pi/agent/bin` sur Windows. Les commandes dans pi n’étaient pas incluses. Désormais, elle place le programme dans `~/.pi/agent/bin` et ajoute le paquet pi. Vous n’obtenez le programme seul que si pi est absent et que vous ne la laissez pas l’installer.

Si pi-web se trouve dans `/usr/local/bin`, [la même ligne](#install-pi-web) l’y met à jour, sans les commandes dans pi. Pour les obtenir, attendez que plus rien ne tourne, supprimez le programme, puis relancez [la ligne](#install-pi-web) :

```bash
sudo rm -f /usr/local/bin/pi-web /usr/local/bin/pi-web-ctl ~/.pi/agent/bin/pi-web
```

pi-web démarre alors depuis `~/.pi/agent/bin`. Vos sessions, vos paramètres et votre jeton sont conservés. Faites de même si vous avez lancé `pi install` alors que l’ancien programme était en place : sinon, il y en a deux, et la ligne ne met à jour que l’ancien.

## Télécharger le programme vous-même

Chaque [version publiée sur GitHub](https://github.com/ygncode/pi-web/releases) contient ces fichiers :

| Ordinateur | Fichier |
|---|---|
| Mac avec Apple silicon | `pi-web-darwin-arm64` |
| Mac avec Intel | `pi-web-darwin-amd64` |
| Linux, Intel ou AMD | `pi-web-linux-amd64` |
| Linux, ARM | `pi-web-linux-arm64` |
| Windows, Intel ou AMD | `pi-web-windows-amd64.exe` |
| Windows, ARM | `pi-web-windows-arm64.exe` |

Sur macOS et Linux, rendez le fichier exécutable et démarrez-le :

```bash
chmod +x pi-web-linux-amd64
./pi-web-linux-amd64 -o
```

`-o` ouvre le navigateur. Un pi-web démarré de cette façon ne redémarre pas à l’ouverture de session ; voir [Démarrage à l’ouverture de session](#start-at-login).

## Compiler depuis les sources

Il vous faut [Go](https://go.dev) 1.26 ou plus récent, ainsi que Node.js.

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

Utilisez `make build`, et non `go build` seul : les pages web sont compilées d’abord et sont intégrées au programme. Pour utiliser votre version compilée à la place de celle qui est installée, voir [Lancer votre propre version compilée](https://github.com/ygncode/pi-web#run-your-own-build).

## Mettre à jour

pi-web cherche une nouvelle version toutes les six heures. Quand il y en a une, **Version** dans le menu de la session (**⋯**) l’indique, avec un bouton pour mettre à jour et redémarrer. Dans pi, `/pi-web update` fait la même chose, mais sans demander votre accord au préalable.

**Avec npm 12,** une mise à jour depuis la beta.48 ou une version plus ancienne laisse l’ancien programme en place. [Que faire](#with-npm-12)

Cela vaut pour un pi-web installé par l’intermédiaire de pi. Si vous avez utilisé le [script sans le paquet pi](#install-without-the-pi-package), relancez le script. Si vous avez téléchargé ou compilé le programme vous-même, recommencez.

Une mise à jour redémarre pi-web. Cela arrête les exécutions lancées par pi-web et ferme les [terminaux](browser-terminal.md) ouverts, sauf [sur Linux](#on-linux-sessions-go-on-while-pi-web-restarts) et [sur un Mac](#on-a-mac-they-go-on-too), où ils peuvent continuer. Les sessions elles-mêmes sont conservées. Les programmes que pi a lancés en arrière-plan peuvent aussi s’arrêter. Avant que vous appuyiez sur le bouton, la fenêtre indique combien il y a d’exécutions et de terminaux, et combien de tâches en arrière-plan elle connaît. Si une nouvelle exécution ou un nouveau terminal démarre entre-temps, pi-web ne redémarre pas et vous redemande votre accord.

Si vous avez démarré pi-web à la main sur macOS ou Linux, il peut rester arrêté après la mise à jour jusqu’à ce que vous le redémarriez. La fenêtre vous en avertit.

**Version** met toujours à jour le pi-web que vous avez ouvert, même quand vous consultez une session d’une autre machine. Si vous avez plusieurs machines, mettez-les toutes à jour depuis **Paramètres → Machines**. [Comment cela fonctionne](machines.md#update-pi-web-on-your-machines) Les ordinateurs que vous avez connectés au site piremotecontrol peuvent aussi être [mis à jour depuis ce site](remote-access.md#update-pi-web-from-the-website).

### Sur Linux, les sessions continuent pendant le redémarrage de pi-web

À partir de la beta.64, les réponses en cours, les appels d’outils et les commandes `!` continuent pendant que pi-web redémarre, se met à jour ou plante, tout comme les tâches en arrière-plan d’une session. La page les affiche de nouveau ensuite. Il faut pour cela que pi-web tourne en tant que service systemd, comme le configure le programme d’installation. [Les terminaux font de même](browser-terminal.md#on-linux-shells-go-on-while-pi-web-restarts).

- La mise à jour vers la beta.64 elle-même arrête encore les sessions en cours, car c’est l’ancienne version qui l’effectue. Les terminaux ouverts sous la beta.63 continuent.
- La fenêtre affichée avant une mise à jour ne cite que ce qui va s’arrêter.
- `/pi-web stop` et la désinstallation arrêtent tout. Tout s’arrête aussi si pi-web reste absent pendant 10 minutes, et quand l’ordinateur redémarre.
- Avant d’installer à la main une version plus ancienne, tapez `/pi-web stop`. Sinon, deux pi peuvent travailler sur la même session.

Sur Windows, et avec un pi-web démarré à la main, tout s’arrête avec pi-web.

### Sur un Mac, elles continuent aussi

À partir de la beta.65, les sessions en cours et les terminaux ouverts continuent aussi pendant que pi-web redémarre, se met à jour ou plante sur un Mac. Les points ci-dessus sur les 10 minutes, `/pi-web stop`, la désinstallation et les anciennes versions s’y appliquent également.

- **La mise à jour vers la beta.65 elle-même les arrête encore une fois.** La fenêtre les cite d’abord.
- **Pas dans certains dossiers :** dans Bureau, Documents, Téléchargements, iCloud Drive, les dossiers d’autres services cloud et sur d’autres disques, ils s’arrêtent avec pi-web, comme avant. macOS protège ces dossiers, et l’autorisation que vous avez donnée à pi-web ne vaut peut-être pas pour ce qui continue sans lui. La fenêtre affichée avant une mise à jour cite ce qui va s’arrêter.
- Si une session située dans un autre dossier ouvre un élément d’un de ces dossiers après un redémarrage, macOS peut le lui refuser ou vous demander votre autorisation.
- Nous n’avons pas essayé avec un Mac qui se met en veille entre-temps, ni avec un Mac qui demande réellement cette autorisation.

### Mettre à jour automatiquement

pi-web se met à jour tout seul la nuit. Cette option est **activée** tant que vous ne la désactivez pas, pour chaque ordinateur séparément : **Paramètres → Machines → Mettre à jour automatiquement**, ou `pi-web-ctl server auto-update off`. Une fois désactivée, elle le reste.

**Vous êtes prévenu avant la première mise à jour.** Un message dans pi-web l’annonce une fois, avec un bouton pour désactiver l’option. La première mise à jour a lieu au moins 24 heures après que vous l’avez vu. Un ordinateur dont personne n’ouvre le pi-web ne se met pas à jour tout seul.

La mise à jour n’a lieu que si toutes ces conditions sont réunies :

- Il est entre 02:00 et 05:00 sur cet ordinateur, et l’ordinateur est allumé.
- Depuis 30 minutes, rien n’a tourné : aucune session, aucun terminal, aucune tâche en arrière-plan connue de pi-web. Aucune [planification](schedules.md) n’est prévue prochainement non plus.
- La nouvelle version est sortie depuis 12 heures. Si elle se révèle défectueuse pendant ce délai, nous pouvons encore la retirer.

À la prochaine ouverture de pi-web, il indique une fois la version qu’il a désormais, ou ce qui s’est mal passé. Si la nouvelle version ne démarre pas, l’ancienne revient, et pi-web ne réessaie pas cette version de lui-même. Si elle ne peut pas être installée, par exemple faute de réseau, pi-web essaie pendant trois nuits au maximum. Il en va de même si quelque chose se met à tourner sur l’ordinateur à chaque fois.

Cela ne fonctionne pas sur Windows, ni si vous avez démarré pi-web à la main, si les paramètres de pi maintiennent pi-web à une version précise, ou si pi utilise un autre gestionnaire de paquets que npm. L’interrupteur en indique alors la raison.

## Démarrage à l’ouverture de session

Le programme d’installation configure ceci :

| Système | Mode de démarrage |
|---|---|
| macOS | launchd, `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | service utilisateur systemd, `~/.config/systemd/user/pi-web.service` |
| Windows | Une entrée dans la clé Run du registre, qui démarre pi-web sans fenêtre |

Sur macOS et Linux, pi-web redémarre aussi après un plantage. Sur Windows, non. Sur les trois, une nouvelle session pi démarre pi-web s’il ne tourne pas.

`/pi-web start`, `/pi-web stop` et `/pi-web restart` fonctionnent sur les trois. Après un arrêt, pi-web reste arrêté jusqu’à la prochaine ouverture de session sur l’ordinateur ou jusqu’à ce que vous redémarriez pi. Sur Linux, vous pouvez aussi utiliser systemd :

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

Un service utilisateur Linux démarre quand vous ouvrez une session. Pour que pi-web tourne dès le démarrage de la machine, par exemple sur un serveur, autorisez vos services à tourner sans session ouverte :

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

La commande demande d’abord votre accord. Elle arrête ensuite pi-web, les exécutions qu’il a lancées et ses terminaux ouverts, puis supprime le programme, le démarrage à l’ouverture de session et le paquet pi. Redémarrez pi après cela, pour que ses commandes pi-web disparaissent aussi.

- À partir de la beta.64, vous pouvez aussi le faire dans un terminal de pi-web. Ce terminal se ferme à la dernière étape. Avec la beta.63 sur Linux, utilisez un autre terminal : sinon, la désinstallation s’arrête à mi-chemin.
- `pi remove` seul laisse pi-web tourner, car npm n’exécute plus le script de désinstallation d’un paquet.
- Si vous avez utilisé Tailscale, supprimez aussi l’adresse : `tailscale serve --https=31415 off`.
- Si vous avez utilisé le [site piremotecontrol](remote-access.md#the-piremotecontrol-website), la désinstallation supprime sa clé sur cet ordinateur. Si un autre pi-web sur cet ordinateur risque d’utiliser la clé, elle est conservée, et le programme de désinstallation indique où elle se trouve et comment la supprimer. Retirez aussi l’ordinateur sur le site, dans **Paramètres → Machines**.

### Avec la beta.48 ou une version plus ancienne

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

Si vous avez [installé sans le paquet pi](#install-without-the-pi-package) sur macOS ou Linux, lancez ceci :

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/uninstall.sh | bash
```

### Vos données

Vos données sont conservées dans tous les cas : les sessions dans `~/.pi/agent/sessions`, la base de données `~/.pi/agent/pi-web.sqlite` et le jeton dans `~/.config/pi-web/env`. Supprimez-les à la main si vous n’en voulez plus.
