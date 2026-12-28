# Installation et utilisation

## Fonctionnalités

### Contrôle à distance

- Poursuivez n'importe quelle session depuis le navigateur avec du texte ou des images en pièce jointe
- Réorientez une réponse en cours avec un message de suivi, ou mettez des messages en file d'attente pour les envoyer quand elle se termine
- Palette `/` pour les modèles de prompt et les skills, autocomplétion `@` pour les fichiers et dossiers du projet
- Démarrez une toute nouvelle session sur n'importe quel chemin de projet, directement depuis l'interface web
- Changement de modèle et sélecteur de niveau de réflexion dans le navigateur, pour chaque session
- État du worker par session (inactif / en cours / erreur) avec récupération automatique en cas de plantage
- Plusieurs sessions s'exécutent en parallèle : lancez du travail dans l'une, regardez une autre diffuser sa réponse
- Des planifications qui exécutent un prompt à intervalles programmés (`/schedules`), chaque exécution dans une nouvelle session
- Discussions annexes btw flottantes pour poser des questions rapides à côté d'une session
- Passez en revue le diff git non commité, commentez des lignes et envoyez la revue à pi
- `PI_WEB_TOKEN` pour une exposition sûre sur le réseau local — requis par défaut pour tout bind explicite hors loopback

### Lecture des sessions

- Parcourez les sessions par projet, recherchez par nom et naviguez dans l'arborescence complète des messages
- Renommez des sessions, et archivez ou supprimez des sessions ou des projets entiers, depuis la barre latérale
- Titres de session automatiques
- Onglet Artifacts pour les fichiers écrits par l'agent et les blocs de code volumineux ; notes et annotations dans la même barre latérale
- Vue Activité : chaque série de réflexions et d'appels d'outils tient sur une ligne dans la discussion ; cliquez dessus pour voir les étapes. Désactivez-la dans **Settings → Session Display**
- Mises à jour incrémentales en direct pendant que pi est encore en cours d'exécution (via fsnotify ; latence de l'ordre de la milliseconde)
- Mode suivi pour suivre en continu les sessions actives
- Liens directs vers des messages précis
- Utilisation des tokens, coût et modèles par session
- Notifications sonores, du navigateur et (en HTTPS) push quand une réponse est prête
- Téléchargez une session au format JSONL
- Commandes pi `/web`, `/remote`, `/refresh` et `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) pour ouvrir des sessions, afficher le QR distant, synchroniser la session et gérer le serveur et son token
- `/skill:pi-web` (`pi-web-ctl`) pour qu'une session puisse piloter pi-web en langage naturel : créer, renommer des sessions et leur envoyer des messages, ajouter des projets, et gérer les planifications, le bloc-notes du projet et les paramètres

## Prérequis

- [Go](https://go.dev) 1.25+ (uniquement pour compiler depuis les sources)
- `pi` dans votre `PATH` pour la discussion et le changement de modèle dans le navigateur
- Facultatif : `gh` pour afficher et ouvrir des pull requests
- Sous Windows : pi a besoin d'un shell bash pour son outil shell — [Git for Windows](https://git-scm.com/download/win) suffit (voir la documentation Windows de pi)

## Installation

### Paquet pi (recommandé)

```bash
pi install npm:@ygncode/pi-web@beta
```

Cette seule commande :
- Installe le paquet pi npm dans le répertoire des paquets de pi
- Exécute le script `postinstall` du paquet (`install.sh`, ou `install.ps1` sous Windows)
- Télécharge depuis GitHub Releases le binaire pi-web correspondant à la version de votre paquet et à votre plateforme
- L'installe dans `~/.pi/agent/bin/pi-web` (`pi-web.exe` sous Windows)
- Configure le démarrage automatique à l'ouverture de session (launchd sur macOS, systemd sur Linux, un lanceur via la clé Run sous Windows)
- Enregistre les commandes pi `/web`, `/remote`, `/refresh` et `/pi-web` (lancez `/pi-web help` pour voir ses sous-commandes, dont `token` et `set-token`)

Le titrage automatique des sessions est intégré à pi-web (et non à l'extension) et se configure sur la page `/settings`. Il est activé par défaut : pi-web nomme les sessions automatiquement à l'aide d'une heuristique de mots intégrée et gratuite (sans IA), en les retitrant à chaque nouveau message. Vous pouvez choisir de ne titrer qu'une fois par session, et/ou sélectionner un modèle pour rédiger des titres plus pertinents à la place de l'heuristique.

Sur Linux, le démarrage automatique est configuré sous forme de service utilisateur systemd dans `~/.config/systemd/user/pi-web.service`. L'installateur réécrit son `ExecStart` avec le chemin réel du binaire installé. Si Tailscale est disponible à l'exécution, pi-web publie le serveur localhost via Tailscale Serve en HTTPS. Si systemd utilisateur n'est pas disponible, lancez-le manuellement avec `~/.pi/agent/bin/pi-web -o`.

Pour l'installer uniquement pour un projet donné (partagé avec votre équipe via `.pi/settings.json`) :

```bash
pi install -l npm:@ygncode/pi-web@beta
```

Redémarrez ensuite pi (ou exécutez `/reload`), puis utilisez `/web`, `/pi-web`, `/remote`, `/refresh`. Gérez votre token d'accès avec `/pi-web token` et `/pi-web set-token`.

Si npm s'interrompt avec `ENOTEMPTY` en renommant `@ygncode/pi-web`, supprimez les anciens répertoires de sauvegarde cachés laissés par npm et réinstallez le canal beta :

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### Installation rapide (aucun outil de compilation nécessaire)

macOS / Linux :

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell) :

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Cela télécharge le dernier binaire pi-web, l'installe dans `/usr/local/bin` (`~/.pi/agent/bin` sous Windows) et configure le démarrage automatique à l'ouverture de session. Ni Go, ni Node, ni pi ne sont requis.

### Télécharger le binaire

Des binaires précompilés sont joints à chaque [GitHub Release](https://github.com/ygncode/pi-web/releases).

```bash
# macOS (Apple Silicon)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-darwin-arm64
chmod +x pi-web

# macOS (Intel)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-darwin-amd64
chmod +x pi-web

# Linux (amd64)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-linux-amd64
chmod +x pi-web

# Linux (arm64)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-linux-arm64
chmod +x pi-web
```

```powershell
# Windows (x64)
irm -OutFile pi-web.exe https://github.com/ygncode/pi-web/releases/latest/download/pi-web-windows-amd64.exe

# Windows (ARM64)
irm -OutFile pi-web.exe https://github.com/ygncode/pi-web/releases/latest/download/pi-web-windows-arm64.exe
```

Déplacez-le ensuite dans votre PATH :

```bash
cp pi-web ~/.pi/agent/bin/
# or system-wide:
sudo cp pi-web /usr/local/bin/
```

### Compiler depuis les sources

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build   # builds the Vite bundle, then embeds it into the Go binary

# optional: put it on PATH
cp pi-web ~/.pi/agent/bin/
```

Le bundle du frontend est embarqué par `web/assets_embed.go`, donc `go build` a
besoin que `web/dist` existe au préalable. `make build` effectue les deux étapes
dans l'ordre ; si vous compilez à la main, exécutez
`npm --prefix web install && npm --prefix web run build` avant
`go build ./cmd/pi-web`.

### Développer à côté d'une instance installée

Laissez l'instance installée tourner sur le port `31415`, puis démarrez la copie
des sources en mode développement :

```bash
make dev
```

Ouvrez `http://127.0.0.1:31416`. `make dev` définit l'environnement de
développement interne `PI_WEB_DEV=1`, de sorte que la copie des sources partage
les sessions, les paramètres et les données SQLite avec l'instance installée,
tout en conservant un verrou d'exécution et un fichier d'état distincts pour le
développement. Les instances installées normales et celles lancées manuellement
ne changent pas et conservent le comportement d'origine à instance unique.

Pour éviter de dupliquer le travail autonome, le mode développement n'exécute ni
la boucle des planifications, ni le videur de file de discussion, ni le titrage
automatique, ni les notifications push. Les requêtes directes effectuées via
l'interface de développement fonctionnent toujours. Ne pilotez pas la même
session de discussion depuis les deux instances à la fois ; chaque processus
possède son propre gestionnaire de workers RPC.

`make dev` nécessite [Air](https://github.com/air-verse/air) pour le
rechargement à chaud de Go :

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` fait partie de l'outillage interne de développement ; ce n'est pas
un mode multi-instance pris en charge en production.

## Désinstallation

```bash
pi remove npm:@ygncode/pi-web@beta
```

Cela exécute le script `preuninstall` du paquet (`uninstall.sh`, ou `uninstall.ps1`
sous Windows), qui arrête l'instance en cours et supprime :

- le binaire pi-web (`~/.pi/agent/bin/pi-web`, ou `/usr/local/bin/pi-web` pour les installations autonomes)
- le fichier de version (`~/.pi/agent/pi-web-version`)
- le fichier d'état d'exécution (`~/.pi/agent/pi-web/pi-web-state.json`)
- la configuration de démarrage automatique (plist launchd sur macOS, service utilisateur systemd sur Linux, entrée de la clé Run et scripts de lancement sous Windows)

Vos données sont conservées afin qu'une réinstallation ultérieure reprenne là où vous en étiez :
`~/.pi/agent/pi-web.sqlite`, vos fichiers de session sous `~/.pi/agent/sessions/`,
et `~/.config/pi-web/env` (y compris `PI_WEB_TOKEN`). Supprimez-les manuellement si vous voulez repartir de zéro.

## Utilisation

```bash
# Start on the default port (31415)
pi-web

# Start and open a browser
pi-web -o

# Custom port
pi-web -p 8080

# Override bind host (loopback is unauthenticated by default)
pi-web --host 127.0.0.1

# Non-loopback bind requires a token — pi-web refuses to start otherwise
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web --host 192.168.1.50
```

Par défaut, pi-web se lie à `127.0.0.1`. Si Tailscale est en cours d'exécution avec MagicDNS **et que `PI_WEB_TOKEN` est défini**, pi-web exécute aussi `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` et affiche l'URL HTTPS du tailnet. Sans token, pi-web reste limité au loopback et n'utilise pas Tailscale Serve, de sorte que les pairs du tailnet ne peuvent pas atteindre l'agent sans authentification. Tout bind explicite hors loopback exige également que `PI_WEB_TOKEN` soit défini ; passez `--insecure` pour outrepasser cette exigence lors de tests locaux.

## Accès à distance

Laissez pi-web à l'écoute en local, puis utilisez l'URL HTTPS Tailscale affichée depuis votre téléphone ou votre ordinateur portable sur le tailnet.

Sur macOS, installez et ouvrez Tailscale de manière interactive, approuvez la demande d'autorisation administrateur et connectez-vous. Exécutez ensuite `/pi-web restart`, puis `/remote`.

Sur Linux, autorisez votre utilisateur à gérer Tailscale avant d'installer ou de lancer pi-web, sinon `tailscale serve` peut exiger sudo et le démarrage automatique peut échouer :

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> Par défaut, pi-web refuse de se lier à une adresse hors loopback à moins que `PI_WEB_TOKEN` ne soit défini — sans cela, quiconque peut atteindre l'adresse liée pourrait consulter les sessions et envoyer des instructions à pi. Pour outrepasser cette protection lors de tests sur le réseau local, passez `--insecure`. **N'utilisez pas `--insecure` sur Tailscale ni sur une adresse accessible depuis l'extérieur de votre machine.**
>
> Les clients peuvent transmettre le token via l'en-tête `Authorization: Bearer <token>`, l'en-tête `X-Pi-Token`, ou une seule fois via `?token=<token>` (ou l'invite de connexion). Quand le token arrive par la chaîne de requête, pi-web définit un cookie `pi_token` et redirige vers la même URL débarrassée du token, afin qu'il ne reste pas dans la barre d'adresse ni dans l'historique du navigateur. Préférez la forme par en-tête pour les scripts et l'automatisation.

## Utiliser vos autres machines

Un seul pi-web peut afficher et poursuivre les sessions pi de vos autres machines, par exemple un ordinateur de bureau et un serveur domestique. Vous ouvrez pi-web sur une machine, et il se connecte aux autres via Tailscale. Chaque machine conserve ses propres sessions, dépôts, outils et identifiants de modèle.

> **Sécurité :** toute personne pouvant utiliser ce pi-web peut exécuter des commandes sur chaque machine que vous y ajoutez. N'ajoutez que des machines qui vous appartiennent, gardez les deux tokens secrets et ajoutez-les à un pi-web en lequel vous avez autant confiance qu'en les machines elles-mêmes. L'accès est à sens unique : la machine que vous ajoutez ne peut pas utiliser celle-ci.

**Sur chaque machine que vous voulez ajouter :**

1. Installez pi et connectez-vous à un fournisseur de modèles.
2. Installez Tailscale et rejoignez le même tailnet.
3. Installez pi-web. Il doit s'agir d'une version disposant de **Settings → Machines**.
4. Trouvez son URL avec `/pi-web status` et son token avec `/pi-web token`, tous deux depuis pi. Utilisez l'URL `remote:`, et omettez `?token=` ainsi que tout ce qui suit. Elle doit ressembler à `https://machine.tailnet.ts.net:31415`.

**Sur la machine sur laquelle vous ouvrez pi-web :**

1. Assurez-vous qu'elle dispose elle aussi d'un token. pi-web refuse d'ajouter des machines sans token. Si `/pi-web token` n'en affiche aucun, définissez-en un avec `/pi-web set-token <token>`, puis exécutez `/pi-web restart`. Le redémarrage arrête toutes les sessions en cours.
2. Ouvrez **Settings → Machines** et choisissez **Add machine**.
3. Saisissez l'URL Tailscale et le token de l'autre machine, choisissez **Test connection**, puis enregistrez.

L'en-tête comporte désormais un bouton de machine. Il est d'abord réglé sur **All machines**, qui affiche tout au même endroit :

- La barre latérale liste les projets et les sessions de toutes les machines, regroupés par machine.
- **Manage Projects** propose un menu **Machine** pour choisir la machine que vous modifiez.
- La recherche (`⌘K`) trouve les sessions de toutes les machines dès que vous saisissez du texte.

La barre sous la zone de message indique la quantité de CPU et de mémoire utilisée par la machine de la session. Vous pouvez la désactiver dans **Settings → Session Display**.

Pour ne voir qu'une machine à la fois, choisissez-la depuis le bouton de l'en-tête. pi-web mémorise votre choix dans ce navigateur.

Chaque session continue de s'exécuter sur sa propre machine, et la zone de message indique laquelle. Les fichiers, git, les notes, les modèles et les serveurs MCP de la session appartiennent à cette machine, tout comme ses planifications. Votre thème, vos polices, votre langue et vos sons restent identiques sur toutes. Vous pouvez avoir des sessions de différentes machines ouvertes dans des onglets distincts. Pour garder plusieurs onglets de session ouverts en même temps, utilisez l'URL HTTPS Tailscale : via `http://127.0.0.1`, un troisième onglet peut cesser de se charger.

### Paramètres pour plusieurs machines

La page **Settings** du pi-web que vous ouvrez gère toutes vos machines.

- **Un réglage commun à toutes les machines :** thème, polices, langue, sons, notifications et ce qu'affichent les sessions. Modifiez-le une fois et il s'applique aux sessions de toutes les machines.
- **Distinct pour chaque machine :** modèle par défaut, serveurs MCP, planifications, titres de session et quelques autres options. Choisissez une machine en haut de la section, puis modifiez ses paramètres. **Schedules** liste toutes les machines à la fois.

La page **Schedules** liste les planifications de toutes les machines. Chacune s'exécute sur la machine à laquelle elle appartient, et uniquement tant que pi-web y est en cours d'exécution.

Vous ne pouvez pas modifier les paramètres d'une machine tant qu'elle est hors ligne. Les autres continuent de fonctionner.

### État des machines

| État | Que faire |
|---|---|
| Ready | Rien |
| Offline | Les autres machines continuent de fonctionner. Vérifiez que la machine est allumée, connectée à Tailscale et qu'elle exécute pi-web |
| Token rejected | Son token a changé. Modifiez la machine et saisissez le nouveau |
| Needs a pi-web update | Mettez-la à jour d'ici, voir ci-dessous |
| pi has no usable model | Connectez-vous à un fournisseur de modèles dans pi sur cette machine |

### Mettre à jour pi-web sur vos machines

**Settings → Machines** affiche la version de chaque machine, y compris celle sur laquelle vous êtes. **Check for updates** recherche une nouvelle version. **Update** met à jour une machine, et **Update all** met à jour toutes les machines qui en ont besoin. Vous pouvez fermer la page entre-temps.

- pi-web redémarre sur chaque machine après sa mise à jour. **Cela arrête les sessions que pi-web y exécute**, et pi-web indique leur nombre avant que vous ne confirmiez. Si une autre session y démarre avant le redémarrage, pi-web ne redémarre pas : la machine continue d'exécuter l'ancienne version, et vous pourrez la mettre à jour à nouveau plus tard. Un message envoyé dans les dernières secondes précédant un redémarrage peut tout de même être perdu ; évitez donc de lancer du travail sur une machine pendant sa mise à jour.
- **Update all** met d'abord à jour les autres machines, puis en dernier celle sur laquelle vous êtes. Si l'une échoue, il s'arrête là et indique ce qui s'est mal passé.
- Les machines éteintes, qui rejettent leur token ou qui exécutent une build de développement sont ignorées.
- Si vous avez démarré pi-web à la main sur une machine, rien ne pourra le redémarrer après la mise à jour. pi-web installe alors la mise à jour et vous demande de le redémarrer sur cette machine. La version beta.45 et les versions antérieures ne savent pas le détecter : pi-web s'y arrête, et vous devez le redémarrer vous-même.

Vous pouvez aussi le demander à pi, par exemple « mets à jour pi-web sur toutes mes machines ».

Retirer une machine ne fait que l'enlever de la liste ; ses sessions restent où elles sont. Pour révoquer l'accès, par exemple après la perte d'un ordinateur portable, changez `PI_WEB_TOKEN` sur les machines qui y avaient été ajoutées, puis redémarrez pi-web sur chacune d'elles.

Les tokens que vous saisissez sont stockés dans `~/.pi/agent/pi-web/machines.json`, lisible uniquement par votre utilisateur.

### Headless : une machine sans ses propres pages web

Si vous n'utilisez une machine qu'à travers un autre pi-web, vous pouvez désactiver ses propres pages web. C'est ce qu'on appelle le mode headless. Il s'agit du même pi-web : les sessions, les planifications et les paramètres fonctionnent comme avant, mais uniquement depuis le pi-web auquel la machine est ajoutée. L'adresse de la machine elle-même n'affiche aucune page ni aucun formulaire de connexion.

Ajoutez d'abord la machine à votre pi-web principal et vérifiez que son état est **Ready**.

**Activer le mode.** Sur la machine qui ne doit pas avoir de pages :

1. Ajoutez cette ligne à `~/.config/pi-web/env` :

   ```
   PI_WEB_HEADLESS=1
   ```

2. Exécutez `/pi-web restart` dans pi. Cela arrête les sessions en cours sur cette machine.

**Désactiver le mode.** Supprimez la ligne, puis exécutez à nouveau `/pi-web restart`.

Si vous démarrez pi-web à la main, utilisez plutôt `pi-web --headless`. Le mode headless nécessite un token : pi-web ne démarre pas sans.

> Tant qu'une machine est en mode headless et que votre pi-web principal est éteint, vous ne pouvez pas atteindre cette machine depuis un navigateur. Vous pouvez toujours utiliser pi dans son terminal.

## Discussion dans le navigateur

Ouvrez la page d'une session et utilisez la zone de saisie en bas pour poursuivre exactement cette session.

- `Enter` envoie, `Shift+Enter` insère un saut de ligne
- Collez des images directement dans la zone de saisie, ou sélectionnez-les avec le bouton de pièce jointe
- Le sélecteur de modèle et le sélecteur de niveau de réflexion se trouvent dans la barre d'outils de la zone de saisie — les changements s'appliquent immédiatement au worker pi sous-jacent
- Pendant que pi travaille, `Enter` met un message en file d'attente jusqu'à la fin de l'exécution et `Ctrl+Enter` (ou `⌘Enter`) réoriente la réponse en cours. Sur téléphone, mettez le message en file d'attente et touchez la flèche sur sa ligne pour réorienter. Le bouton d'arrêt annule l'exécution
- Tapez `/` au début d'un message pour les modèles de prompt et les skills, ou `@` n'importe où pour un chemin de fichier ou de dossier
- Chaque session active dispose de son propre worker `pi --mode rpc` dédié, de sorte que les différentes sessions ne se bloquent pas entre elles

## Démarrage automatique à l'ouverture de session

### macOS

```bash
cp init/com.pi-web.plist ~/Library/LaunchAgents/
launchctl load ~/Library/LaunchAgents/com.pi-web.plist
```

### Linux (systemd)

```bash
# Install the systemd user service
mkdir -p ~/.config/systemd/user
cp init/pi-web.service ~/.config/systemd/user/

# Optional: set your PI_WEB_TOKEN for non-loopback binds
# (or use /pi-web set-token <token> from inside pi)
mkdir -p ~/.config/pi-web
echo 'PI_WEB_TOKEN=your-token-here' > ~/.config/pi-web/env

# Enable and start
systemctl --user daemon-reload
systemctl --user enable --now pi-web.service

# Check status
systemctl --user status pi-web.service

# View logs
journalctl --user -u pi-web.service -f
```

> Pour que le service démarre au boot (avant l'ouverture de session), utilisez plutôt un service système :
> copiez `init/pi-web.service` dans `/etc/systemd/system/` et utilisez `sudo systemctl`.

### Windows

L'installateur configure cela automatiquement, sans nécessiter de droits
d'administrateur : une entrée `pi-web` sous
`HKCU\Software\Microsoft\Windows\CurrentVersion\Run` lance
`~/.config/pi-web/pi-web-start.vbs` à l'ouverture de session, qui démarre le
binaire de façon masquée (sans fenêtre de console) après avoir chargé
`~/.config/pi-web/env` (`PI_WEB_TOKEN`, `PATH`, ...).

Pour le gérer à la main :

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Il n'y a pas de supervision de service sous Windows : si pi-web plante, il reste
arrêté jusqu'à la prochaine ouverture de session (launchd/systemd le redémarrent
automatiquement sur les autres plateformes).

## Dépannage

### Un fournisseur fonctionne dans le terminal, mais ses modèles sont absents de pi-web

Le fournisseur tire probablement ses identifiants d'une variable que vous avez définie dans `~/.zshrc` ou `~/.bashrc`. Le pi-web qui démarre à l'ouverture de session ne lit pas ces fichiers. Ajoutez la variable dans `~/.config/pi-web/env` également.

Par exemple, si Claude Code se connecte avec `CLAUDE_CODE_OAUTH_TOKEN` :

1. Ajoutez cette ligne à `~/.config/pi-web/env`, sans `export` et sans guillemets :

   ```
   CLAUDE_CODE_OAUTH_TOKEN=your-token-here
   ```

2. Exécutez `/pi-web restart` dans pi. Cela arrête les sessions que pi-web exécute.

Les modèles apparaissent alors dans le sélecteur de modèle. Si vous changez le token par la suite, modifiez-le aussi dans ce fichier et redémarrez à nouveau.

Sur macOS, cela nécessite une version plus récente que la beta.45. Si vous démarrez pi-web à la main sur macOS ou Linux, il ne lit pas ce fichier : il utilise les variables du terminal depuis lequel vous le lancez.
