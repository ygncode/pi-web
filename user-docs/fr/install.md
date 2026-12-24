# Installation et utilisation

## Fonctionnalités

### Contrôle à distance

- Poursuivez n'importe quelle session depuis le navigateur avec des pièces jointes texte ou image
- Orientez une réponse en cours avec un message de suivi, ou mettez des messages en file d'attente pour les envoyer à la fin
- Palette `/` pour les modèles d'invite et les skills, autocomplétion `@` pour les fichiers et dossiers du projet
- Démarrez une toute nouvelle session sur n'importe quel chemin de projet, directement depuis l'interface web
- Changement de modèle dans le navigateur et sélecteur de niveau de réflexion, par session
- Statut du worker par session (inactif / en cours / erreur) avec récupération automatique en cas de crash
- Plusieurs sessions s'exécutent en parallèle — lancez du travail dans l'une, regardez le flux d'une autre
- Des planifications qui exécutent une invite à intervalle régulier (`/schedules`), chaque exécution dans une nouvelle session
- Chats latéraux flottants btw pour des questions rapides à côté d'une session
- Examinez le diff git non commité, commentez des lignes et envoyez la revue à pi
- `PI_WEB_TOKEN` pour une exposition LAN sûre — requis par défaut pour toute liaison explicite non-loopback

### Lecture des sessions

- Parcourez les sessions par projet, recherchez par nom et naviguez dans l'arbre complet des messages
- Renommez des sessions et archivez ou supprimez des sessions ou des projets entiers depuis la barre latérale
- Titres de session automatiques
- Onglet Artefacts pour les fichiers écrits par l'agent et les blocs de code plus volumineux ; notes et annotations dans la même barre latérale
- Mises à jour incrémentales en direct pendant que pi s'exécute encore (via fsnotify ; latence de l'ordre de la ms)
- Mode suivi pour suivre les sessions actives
- Liens profonds vers des messages individuels
- Jetons, coût et utilisation du modèle par session
- Notifications sonores, navigateur et (via HTTPS) push lorsqu'une réponse est prête
- Téléchargez une session au format JSONL
- Partagez des instantanés statiques sous forme de GitHub Gists secrets
- Commandes pi `/web`, `/remote`, `/refresh` et `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) pour ouvrir des sessions, le QR distant, la synchronisation des sessions et la gestion du serveur et de son jeton
- `/skill:pi-web-schedule`, `/skill:pi-web-notes`, `/skill:pi-web-settings` (`pi-web-ctl`) pour qu'une session puisse gérer les planifications, le bloc-notes du projet et les paramètres en langage naturel

## Prérequis

- [Go](https://go.dev) 1.25+ (uniquement pour compiler depuis les sources)
- `pi` dans votre `PATH` pour le chat et le changement de modèle dans le navigateur
- Facultatif : `gh` pour le partage
- Sur Windows : pi a besoin d'un shell bash pour son outil shell — [Git for Windows](https://git-scm.com/download/win) suffit (voir la documentation Windows de pi)

## Installation

### Paquet Pi (recommandé)

```bash
pi install npm:@ygncode/pi-web@beta
```

Cette commande unique :
- Installe le paquet npm pi dans le répertoire des paquets de pi
- Exécute le script `postinstall` du paquet (`install.sh`, ou `install.ps1` sur Windows)
- Télécharge le binaire pi-web correspondant à la version de votre paquet et à votre plateforme depuis GitHub Releases
- L'installe dans `~/.pi/agent/bin/pi-web` (`pi-web.exe` sur Windows)
- Configure le démarrage automatique à la connexion (launchd sur macOS, systemd sur Linux, un lanceur via la clé Run sur Windows)
- Enregistre les commandes pi `/web`, `/remote`, `/refresh` et `/pi-web` (exécutez `/pi-web help` pour voir ses sous-commandes, dont `token` et `set-token`)

Le titrage automatique des sessions est intégré à pi-web (pas à l'extension) et se configure sur la page `/settings`. Il est activé par défaut : pi-web nomme automatiquement les sessions à l'aide d'une heuristique de mots intégrée et gratuite (sans IA), en réattribuant un titre à chaque nouveau message. Vous pouvez passer au titrage unique par session, et/ou choisir un modèle pour écrire des titres plus pertinents à la place de l'heuristique.

Sur Linux, le démarrage automatique est configuré comme un service systemd utilisateur à `~/.config/systemd/user/pi-web.service`. L'installateur réécrit son `ExecStart` avec le chemin réel du binaire installé. Si Tailscale est disponible à l'exécution, pi-web publie le serveur localhost via Tailscale Serve HTTPS. Si systemd utilisateur n'est pas disponible, lancez-le manuellement avec `~/.pi/agent/bin/pi-web -o`.

Pour installer uniquement pour un projet spécifique (partagé avec votre équipe via `.pi/settings.json`) :

```bash
pi install -l npm:@ygncode/pi-web@beta
```

Redémarrez ensuite pi (ou exécutez `/reload`), puis utilisez `/web`, `/pi-web`, `/remote`, `/refresh`. Gérez votre jeton d'accès avec `/pi-web token` et `/pi-web set-token`.

Si npm s'interrompt avec `ENOTEMPTY` lors du renommage de `@ygncode/pi-web`, supprimez les répertoires de sauvegarde cachés obsolètes de npm et réinstallez le canal beta :

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### Installation rapide (aucun outil de compilation requis)

macOS / Linux :

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell) :

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Cette méthode télécharge le dernier binaire pi-web, l'installe dans `/usr/local/bin` (`~/.pi/agent/bin` sur Windows) et configure le démarrage automatique à la connexion. Aucun Go, Node ou pi requis.

### Téléchargement du binaire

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

Le bundle frontend est intégré par `web/assets_embed.go`, donc `go build` nécessite que `web/dist` existe au préalable. `make build` effectue les deux étapes dans l'ordre ; si vous compilez à la main, exécutez `npm --prefix web install && npm --prefix web run build` avant `go build ./cmd/pi-web`.

### Développer en parallèle d'une instance installée

Laissez l'instance installée tourner sur le port `31415`, puis démarrez la copie des sources en mode développement :

```bash
make dev
```

Ouvrez `http://127.0.0.1:31416`. `make dev` définit l'environnement de développement interne `PI_WEB_DEV=1`, ce qui permet à la copie des sources de partager les sessions, les paramètres et les données SQLite avec l'instance installée tout en conservant un verrou d'exécution et un fichier d'état distincts pour le développement. Les instances installées normalement ou lancées manuellement restent inchangées et conservent le comportement d'instance unique d'origine.

Pour éviter un travail autonome en double, le mode développement n'exécute pas la boucle des planifications, le vidage de la file de chat, le titrage automatique ni les notifications push. Les requêtes directes effectuées via l'interface de développement fonctionnent toujours. Ne pilotez pas la même session de chat depuis les deux instances à la fois ; chaque processus possède son propre gestionnaire de workers RPC.

`make dev` nécessite [Air](https://github.com/air-verse/air) pour le rechargement à chaud de Go :

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` est une mécanique interne du harnais de développement, pas un mode multi-instance de production pris en charge.

## Désinstallation

```bash
pi remove npm:@ygncode/pi-web@beta
```

Cela exécute le script `preuninstall` du paquet (`uninstall.sh`, ou `uninstall.ps1` sur Windows), qui arrête l'instance en cours d'exécution et supprime :

- le binaire pi-web (`~/.pi/agent/bin/pi-web`, ou `/usr/local/bin/pi-web` pour les installations autonomes)
- le fichier de version (`~/.pi/agent/pi-web-version`)
- le fichier d'état d'exécution (`~/.pi/agent/pi-web/pi-web-state.json`)
- la configuration de démarrage automatique (plist launchd sur macOS, service systemd utilisateur sur Linux, entrée de clé Run + scripts lanceurs sur Windows)

Vos données sont préservées afin qu'une réinstallation ultérieure reprenne là où vous vous étiez arrêté : `~/.pi/agent/pi-web.sqlite`, vos fichiers de session sous `~/.pi/agent/sessions/` et `~/.config/pi-web/env` (y compris `PI_WEB_TOKEN`). Supprimez-les manuellement si vous souhaitez repartir de zéro.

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

Par défaut, pi-web écoute sur `127.0.0.1`. Si Tailscale s'exécute avec MagicDNS **et que `PI_WEB_TOKEN` est défini**, pi-web exécute aussi `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` et affiche l'URL HTTPS du tailnet. Sans jeton, pi-web reste limité au loopback et ignore Tailscale Serve, de sorte que les pairs du tailnet ne peuvent pas atteindre l'agent sans authentification. Toute liaison explicite non-loopback exige également que `PI_WEB_TOKEN` soit défini ; passez `--insecure` pour passer outre lors de tests locaux.

## Accès à distance

Laissez pi-web écouter localement, puis utilisez l'URL HTTPS Tailscale affichée depuis votre téléphone ou ordinateur portable sur le tailnet.

Sur macOS, installez et ouvrez Tailscale de manière interactive, approuvez la demande d'autorisation administrateur et connectez-vous. Exécutez ensuite `/pi-web restart`, puis `/remote`.

Sur Linux, autorisez votre utilisateur à gérer Tailscale avant d'installer/exécuter pi-web, sinon `tailscale serve` peut nécessiter sudo et le démarrage automatique peut échouer :

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> Par défaut, pi-web refuse de se lier à une adresse non-loopback à moins que `PI_WEB_TOKEN` ne soit défini — toute personne capable d'atteindre l'adresse liée pourrait sinon consulter les sessions et envoyer des instructions à pi. Pour passer outre cette protection lors de tests sur réseau local, passez `--insecure`. **N'utilisez pas `--insecure` sur Tailscale ni sur aucune adresse accessible depuis l'extérieur de votre machine.**
>
> Les clients peuvent transmettre le jeton via l'en-tête `Authorization: Bearer <token>`, l'en-tête `X-Pi-Token`, ou une fois via `?token=<token>` (ou l'invite de connexion). Lorsque le jeton arrive via la chaîne de requête, pi-web définit un cookie `pi_token` et redirige vers la même URL sans le jeton, afin qu'il ne traîne pas dans la barre d'adresse ni dans l'historique du navigateur. Préférez la forme en en-tête pour les scripts et l'automatisation.

## Chat dans le navigateur

Ouvrez une page de session et utilisez le compositeur en bas pour poursuivre cette session exacte.

- `Enter` envoie, `Shift+Enter` insère un saut de ligne
- Collez des images directement dans le compositeur, ou sélectionnez-les avec le bouton de pièce jointe
- Le sélecteur de modèle et le sélecteur de niveau de réflexion se trouvent dans la barre d'outils du compositeur — les changements s'appliquent immédiatement au worker pi sous-jacent
- Pendant que pi travaille, `Enter` oriente la réponse en cours ; le bouton File d'attente conserve un message jusqu'à la fin de l'exécution
- Tapez `/` au début d'un message pour les modèles d'invite et les skills, ou `@` n'importe où pour un chemin de fichier ou de dossier
- Chaque session active dispose de son propre worker `pi --mode rpc` dédié, de sorte que différentes sessions ne se bloquent pas mutuellement

## Partage de sessions

Ouvrez le menu des actions de session sur une page de session et choisissez **Partager** pour créer un GitHub Gist secret.

Prérequis :
- `gh` installé
- `gh auth login` effectué

Le partage renvoie :
- l'URL du gist secret
- une URL d'aperçu à l'adresse `https://pi.dev/session/#<gistId>`

Les gists partagés sont des instantanés et ne se mettent pas à jour en direct.

## Démarrage automatique à la connexion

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

> Pour que le service démarre au boot (avant la connexion), utilisez plutôt un service système : copiez `init/pi-web.service` dans `/etc/systemd/system/` et utilisez `sudo systemctl`.

### Windows

L'installateur configure cela automatiquement, sans nécessiter de droits administrateur : une entrée `pi-web` sous `HKCU\Software\Microsoft\Windows\CurrentVersion\Run` lance `~/.config/pi-web/pi-web-start.vbs` à la connexion, ce qui démarre le binaire en mode masqué (sans fenêtre de console) après avoir chargé `~/.config/pi-web/env` (`PI_WEB_TOKEN`, `PATH`, ...).

Pour le gérer manuellement :

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Il n'y a pas de supervision de service sur Windows : si pi-web plante, il reste arrêté jusqu'à la prochaine connexion (launchd/systemd le redémarrent automatiquement sur les autres plateformes).
