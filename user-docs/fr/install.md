# Installation et utilisation

## Fonctionnalités

### Contrôle à distance

- Poursuivez n'importe quelle session depuis le navigateur, avec du texte ou des images en pièces jointes
- Orientez une réponse en cours avec un message de suivi, ou mettez des messages en file d'attente pour les envoyer une fois la réponse terminée
- Palette `/` pour les modèles de prompt et les skills, autocomplétion `@` pour les fichiers et dossiers du projet
- Démarrez une toute nouvelle session sur n'importe quel chemin de projet, directement depuis l'interface web
- Changement de modèle et sélecteur de niveau de réflexion dans le navigateur, par session
- État du worker par session (inactif / en cours / erreur) avec récupération automatique en cas de plantage
- Plusieurs sessions s'exécutent en parallèle — lancez un travail dans l'une, regardez une autre défiler en direct
- Des planifications qui exécutent un prompt selon un minuteur (`/schedules`), chaque exécution dans une nouvelle session
- Discussions annexes btw flottantes pour les questions rapides à côté d'une session
- Passez en revue le diff git non commité, commentez des lignes et envoyez la revue à pi
- `PI_WEB_TOKEN` pour une exposition sûre sur le réseau local — requis par défaut pour toute liaison explicite hors loopback

### Lecture des sessions

- Parcourez les sessions par projet, recherchez par nom et naviguez dans l'arborescence complète des messages
- Renommez des sessions, et archivez ou supprimez des sessions ou des projets entiers, depuis la barre latérale
- Titres de session automatiques
- Onglet Artefacts pour les fichiers écrits par l'agent et les blocs de code plus volumineux ; notes et annotations dans la même barre latérale
- Mises à jour incrémentales en direct pendant que pi est encore en cours d'exécution (via fsnotify ; latence de l'ordre de la milliseconde)
- Mode suivi pour suivre en continu les sessions actives
- Liens profonds vers des messages individuels
- Utilisation des tokens, coût et modèles par session
- Notifications sonores, de navigateur et (via HTTPS) push lorsqu'une réponse est prête
- Téléchargez une session au format JSONL
- Commandes pi `/web`, `/remote`, `/refresh` et `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) pour ouvrir des sessions, afficher le QR d'accès distant, synchroniser les sessions et gérer le serveur ainsi que son token
- `/skill:pi-web` (`pi-web-ctl`) pour qu'une session puisse piloter pi-web en langage naturel : créer et renommer des sessions, leur envoyer des messages, ajouter des projets, et gérer les planifications, le bloc-notes du projet et les paramètres

## Prérequis

- [Go](https://go.dev) 1.25+ (uniquement pour compiler depuis les sources)
- `pi` dans votre `PATH` pour le chat dans le navigateur et le changement de modèle
- Facultatif : `gh` pour afficher et ouvrir des pull requests
- Sous Windows : pi a besoin d'un shell bash pour son outil shell — [Git for Windows](https://git-scm.com/download/win) suffit (voir la documentation Windows de pi)

## Installation

### Paquet pi (recommandé)

```bash
pi install npm:@ygncode/pi-web@beta
```

Cette seule commande :
- Installe le paquet pi npm dans le répertoire de paquets de pi
- Exécute le script `postinstall` du paquet (`install.sh`, ou `install.ps1` sous Windows)
- Télécharge depuis GitHub Releases le binaire pi-web correspondant à la version de votre paquet et à votre plateforme
- L'installe dans `~/.pi/agent/bin/pi-web` (`pi-web.exe` sous Windows)
- Configure le démarrage automatique à l'ouverture de session (launchd sur macOS, systemd sur Linux, un lanceur via la clé Run sous Windows)
- Enregistre les commandes pi `/web`, `/remote`, `/refresh` et `/pi-web` (exécutez `/pi-web help` pour ses sous-commandes, dont `token` et `set-token`)

Le titrage automatique des sessions est intégré à pi-web (et non à l'extension) et se configure sur la page `/settings`. Il est activé par défaut : pi-web nomme automatiquement les sessions à l'aide d'une heuristique de mots intégrée et gratuite (sans IA), en mettant à jour le titre à chaque nouveau message. Vous pouvez passer à un titrage unique par session, et/ou choisir un modèle pour rédiger des titres plus pertinents à la place de l'heuristique.

Sur Linux, le démarrage automatique est configuré comme un service systemd utilisateur dans `~/.config/systemd/user/pi-web.service`. L'installateur réécrit son `ExecStart` avec le chemin réel du binaire installé. Si Tailscale est disponible à l'exécution, pi-web publie le serveur localhost avec Tailscale Serve HTTPS. Si systemd utilisateur n'est pas disponible, lancez-le manuellement avec `~/.pi/agent/bin/pi-web -o`.

Pour l'installer uniquement pour un projet précis (partagé avec votre équipe via `.pi/settings.json`) :

```bash
pi install -l npm:@ygncode/pi-web@beta
```

Redémarrez ensuite pi (ou exécutez `/reload`), puis utilisez `/web`, `/pi-web`, `/remote`, `/refresh`. Gérez votre token d'accès avec `/pi-web token` et `/pi-web set-token`.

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

Cette commande télécharge le dernier binaire pi-web, l'installe dans `/usr/local/bin` (`~/.pi/agent/bin` sous Windows) et configure le démarrage automatique à l'ouverture de session. Ni Go, ni Node, ni pi ne sont requis.

### Télécharger le binaire

Des binaires précompilés sont joints à chaque [version GitHub](https://github.com/ygncode/pi-web/releases).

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

Le bundle frontend est embarqué par `web/assets_embed.go`, `go build` a donc besoin
que `web/dist` existe au préalable. `make build` effectue les deux étapes dans l'ordre ; si vous compilez
à la main, exécutez `npm --prefix web install && npm --prefix web run build` avant
`go build ./cmd/pi-web`.

### Développer en parallèle d'une instance installée

Laissez l'instance installée tourner sur le port `31415`, puis démarrez la copie
de travail des sources en mode développement :

```bash
make dev
```

Ouvrez `http://127.0.0.1:31416`. `make dev` définit la variable d'environnement de développement
interne `PI_WEB_DEV=1`, de sorte que la copie de travail partage les sessions, les paramètres et
les données SQLite avec l'instance installée, tout en conservant un verrou d'exécution et un fichier d'état
de développement distincts. Les instances installées normalement ou lancées manuellement
restent inchangées et conservent le comportement d'origine à instance unique.

Pour éviter tout travail autonome en double, le mode développement n'exécute ni la
boucle de planification, ni le traitement de la file d'attente du chat, ni le titrage automatique, ni les notifications push. Les requêtes
directes effectuées via l'interface de développement fonctionnent toujours. Ne pilotez pas la même
session de chat depuis les deux instances à la fois ; chaque processus possède son propre gestionnaire
de workers RPC.

`make dev` nécessite [Air](https://github.com/air-verse/air) pour le rechargement à chaud de Go :

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` est un élément interne de l'outillage de développement, et non un mode
multi-instance pris en charge en production.

## Désinstallation

```bash
pi remove npm:@ygncode/pi-web@beta
```

Cette commande exécute le script `preuninstall` du paquet (`uninstall.sh`, ou `uninstall.ps1`
sous Windows), qui arrête l'instance en cours d'exécution et supprime :

- le binaire pi-web (`~/.pi/agent/bin/pi-web`, ou `/usr/local/bin/pi-web` pour les installations autonomes)
- le fichier de version (`~/.pi/agent/pi-web-version`)
- le fichier d'état d'exécution (`~/.pi/agent/pi-web/pi-web-state.json`)
- la configuration de démarrage automatique (plist launchd sur macOS, service systemd utilisateur sur Linux, entrée de clé Run et scripts de lancement sous Windows)

Vos données sont conservées afin qu'une réinstallation ultérieure reprenne là où vous vous étiez arrêté :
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

Par défaut, pi-web se lie à `127.0.0.1`. Si Tailscale est en cours d'exécution avec MagicDNS **et que `PI_WEB_TOKEN` est défini**, pi-web exécute également `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` et affiche l'URL HTTPS du tailnet. Sans token, pi-web reste accessible uniquement en loopback et n'utilise pas Tailscale Serve, de sorte que les pairs du tailnet ne peuvent pas atteindre l'agent sans authentification. Toute liaison explicite hors loopback exige également que `PI_WEB_TOKEN` soit défini ; passez `--insecure` pour contourner cette règle lors de tests locaux.

## Accès à distance

Laissez pi-web écouter localement, puis utilisez l'URL HTTPS Tailscale affichée depuis votre téléphone ou votre ordinateur portable sur le tailnet.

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

> Par défaut, pi-web refuse de se lier à une adresse hors loopback tant que `PI_WEB_TOKEN` n'est pas défini — sans quoi toute personne pouvant atteindre cette adresse pourrait consulter les sessions et envoyer des instructions à pi. Pour contourner cette protection lors de tests sur le réseau local, passez `--insecure`. **N'utilisez pas `--insecure` sur Tailscale ni sur aucune adresse accessible depuis l'extérieur de votre machine.**
>
> Les clients peuvent transmettre le token via l'en-tête `Authorization: Bearer <token>`, l'en-tête `X-Pi-Token`, ou une seule fois via `?token=<token>` (ou l'invite de connexion). Lorsque le token arrive par la chaîne de requête, pi-web définit un cookie `pi_token` et redirige vers la même URL sans le token, afin qu'il ne subsiste ni dans la barre d'adresse ni dans l'historique du navigateur. Préférez la forme en-tête pour les scripts et l'automatisation.

## Utiliser vos autres machines

Un seul pi-web peut afficher et poursuivre les sessions pi de vos autres machines, par exemple un ordinateur de bureau et un serveur domestique. Vous ouvrez pi-web sur une machine, et il se connecte aux autres via Tailscale. Chaque machine conserve ses propres sessions, dépôts, outils et sa propre connexion au fournisseur de modèles.

> **Sécurité :** toute personne pouvant utiliser ce pi-web peut exécuter des commandes sur chaque machine que vous y ajoutez. N'ajoutez que des machines qui vous appartiennent, gardez les deux tokens secrets, et ajoutez-les à un pi-web auquel vous faites autant confiance qu'aux machines elles-mêmes. L'accès est à sens unique : la machine que vous ajoutez ne peut pas utiliser celle-ci.

**Sur chaque machine que vous voulez ajouter :**

1. Installez pi et connectez-vous à un fournisseur de modèles.
2. Installez Tailscale et rejoignez le même tailnet.
3. Installez pi-web. Il doit s'agir d'une version qui dispose de **Paramètres → Machines**.
4. Trouvez son URL avec `/pi-web status` et son token avec `/pi-web token`, tous deux depuis pi. Utilisez l'URL `remote:`, sans `?token=` ni tout ce qui suit. Elle doit ressembler à `https://machine.tailnet.ts.net:31415`.

**Sur la machine sur laquelle vous ouvrez pi-web :**

1. Assurez-vous qu'elle possède aussi un token. pi-web refuse d'ajouter des machines sans cela. Si `/pi-web token` n'en affiche aucun, définissez-en un avec `/pi-web set-token <token>`, puis exécutez `/pi-web restart`. Le redémarrage arrête toutes les sessions en cours d'exécution.
2. Ouvrez **Paramètres → Machines** et choisissez **Ajouter une machine**.
3. Saisissez l'URL Tailscale et le token de l'autre machine, choisissez **Tester la connexion**, puis enregistrez.

L'en-tête comporte désormais un bouton de machine. Il est initialement réglé sur **Toutes les machines**, qui affiche tout au même endroit :

- La barre latérale liste les projets et sessions de chaque machine, regroupés par machine.
- **Gérer les projets** comporte un menu **Machine** pour choisir la machine que vous modifiez.
- La recherche (`⌘K`) trouve les sessions de toutes les machines dès que vous commencez à taper.

La barre sous la zone de message indique la quantité de CPU et de mémoire utilisée par la machine de la session. Vous pouvez la désactiver sous **Paramètres → Affichage de la session**.

Pour voir une seule machine à la fois, choisissez-la depuis le bouton de l'en-tête. pi-web mémorise votre choix dans ce navigateur.

Chaque session continue de s'exécuter sur sa propre machine, et la zone de message indique laquelle. Les fichiers, git, les notes, les modèles et les serveurs MCP de la session appartiennent à cette machine, tout comme les planifications que vous ouvrez depuis celle-ci. Votre thème, vos polices, votre langue et vos sons restent les mêmes sur toutes. Vous pouvez avoir des sessions de différentes machines ouvertes dans différents onglets. Pour garder plusieurs onglets de session ouverts à la fois, utilisez l'URL HTTPS Tailscale : via `http://127.0.0.1`, un troisième onglet peut cesser de se charger.

| État | Que faire |
|---|---|
| Prête | Rien |
| Hors ligne | Les autres machines continuent de fonctionner. Vérifiez que la machine est allumée, connectée à Tailscale et qu'elle exécute pi-web |
| Token refusé | Son token a changé. Modifiez la machine et saisissez le nouveau |
| Mise à jour de pi-web nécessaire | Mettez à jour pi-web sur cette machine |
| pi n'a aucun modèle utilisable | Connectez-vous à un fournisseur de modèles dans pi sur cette machine |

Supprimer une machine la retire seulement de la liste ; ses sessions restent où elles sont. Pour révoquer l'accès, par exemple après la perte d'un ordinateur portable, changez `PI_WEB_TOKEN` sur les machines qui y avaient été ajoutées, puis redémarrez pi-web sur chacune d'elles.

Les tokens que vous saisissez sont stockés dans `~/.pi/agent/pi-web/machines.json`, lisible uniquement par votre utilisateur.

## Chat dans le navigateur

Ouvrez une page de session et utilisez la zone de saisie en bas pour poursuivre exactement cette session.

- `Enter` envoie, `Shift+Enter` insère un saut de ligne
- Collez des images directement dans la zone de saisie, ou choisissez-les avec le bouton de pièce jointe
- Le sélecteur de modèle et le sélecteur de niveau de réflexion se trouvent dans la barre d'outils de la zone de saisie — les changements s'appliquent immédiatement au worker pi sous-jacent
- Pendant que pi travaille, `Enter` met un message en file d'attente jusqu'à la fin de l'exécution et `Ctrl+Enter` (ou `⌘Enter`) oriente la réponse en cours. Sur un téléphone, mettez le message en file d'attente et touchez la flèche sur sa ligne pour orienter la réponse. Le bouton d'arrêt annule l'exécution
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

L'installateur configure cela automatiquement, sans nécessiter de droits d'administrateur : une
entrée `pi-web` sous `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`
lance `~/.config/pi-web/pi-web-start.vbs` à l'ouverture de session, qui démarre le binaire
de façon masquée (sans fenêtre de console) après avoir chargé `~/.config/pi-web/env`
(`PI_WEB_TOKEN`, `PATH`, ...).

Pour le gérer à la main :

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Il n'y a pas de supervision de service sous Windows : si pi-web plante, il reste arrêté
jusqu'à la prochaine ouverture de session (launchd/systemd le redémarrent automatiquement sur les autres
plateformes).
