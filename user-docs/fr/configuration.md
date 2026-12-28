# Options, variables et fichiers

La plupart des réglages se font dans la page Settings. Cette page liste ce qui se règle en dehors.

## Ligne de commande

```bash
~/.pi/agent/bin/pi-web [options]
```

| Option | Valeur par défaut | Effet |
|---|---|---|
| `-p PORT` | `31415` | Le port d’écoute |
| `-host ADDRESS` | `127.0.0.1` | L’adresse d’écoute. Toute adresse autre que cet ordinateur exige un jeton |
| `-o` | | Ouvre le navigateur |
| `-headless` | | Ne sert aucune page web, seulement ce dont [un autre pi-web](machines.md#turn-off-the-pages-of-a-machine) a besoin |
| `-insecure` | | Autorise une autre adresse sans jeton. **Dangereux**, réservé aux tests |
| `-version` | | Affiche la version |

Un seul pi-web tourne à la fois. Avec `-host`, pi-web ne configure pas Tailscale.

### Changer de port

Pour le pi-web qui démarre à l’ouverture de session, le port est indiqué dans le fichier qui le lance.

**Linux :** lancez `systemctl --user edit pi-web.service`, saisissez ces lignes et enregistrez. Tapez ensuite `/pi-web restart` dans pi.

```ini
[Service]
ExecStart=
ExecStart=%h/.pi/agent/bin/pi-web -p 31500
```

**macOS :** modifiez `31415` dans `~/Library/LaunchAgents/com.pi-web.plist`, puis tapez `/pi-web restart`. Une nouvelle installation rétablit cette valeur.

**Windows :** il n’existe pas encore de réglage pour cela.

## Fichier d’environnement

pi-web lit `~/.config/pi-web/env` quand il démarre à l’ouverture de session, et transmet les variables à pi. Chaque ligne est de la forme `NAME=value`, sans `export` :

```text
PI_WEB_TOKEN=your-token
PI_WEB_HEADLESS=1
CLAUDE_CODE_OAUTH_TOKEN=your-provider-token
```

Après une modification, tapez `/pi-web restart` dans pi. Un pi-web que vous lancez à la main sur macOS ou Linux ne lit pas ce fichier. Il a les variables du terminal depuis lequel vous le lancez.

| Variable | Effet |
|---|---|
| `PI_WEB_TOKEN` | Le jeton d’accès. Sans lui, pi-web ne répond que sur cet ordinateur |
| `PI_WEB_HEADLESS` | `1` équivaut à `-headless` |
| `PI_CODING_AGENT_DIR` | L’emplacement des données de pi, si ce n’est pas `~/.pi/agent` |
| `PATH` | Où trouver `pi`, `git` et `gh`. Le programme d’installation enregistre celui que vous aviez |

pi-web cherche les sessions dans le dossier `sessions` du dossier de données de pi. Si vous avez déplacé uniquement les sessions, avec `PI_CODING_AGENT_SESSION_DIR` ou `--session-dir`, pi-web ne les trouve pas.

Pour le programme d’installation, `PI_WEB_INSTALL_DIR` définit le dossier où va le programme.

## Fichiers

| Chemin | Contenu |
|---|---|
| `~/.pi/agent/sessions/` | Vos sessions. pi les écrit ; pi-web y ajoute des noms et des étiquettes |
| `~/.pi/agent/archives/` | Les sessions archivées |
| `~/.pi/agent/pi-web.sqlite` | Réglages, planifications, notes, annotations et messages en file d’attente |
| `~/.pi/agent/pi-web/themes/` | Vos thèmes |
| `~/.pi/agent/pi-web/machines.json` | Vos autres machines et leurs jetons |
| `~/.pi/agent/pi-web/pi-web-state.json` | Le port et l’adresse du pi-web en cours d’exécution |
| `~/.pi/agent/bin/pi-web` | Le programme |
| `~/.config/pi-web/env` | Les variables ci-dessus |

Pour faire une sauvegarde, copiez `~/.pi/agent` et `~/.config/pi-web`. Ces dossiers contiennent vos jetons et vos identifiants de connexion, gardez donc la copie en lieu sûr.

## Limites

| Élément | Limite |
|---|---|
| Une image | 10 MB |
| Un message avec ses images | 32 MB |
| Images en attente dans la file d’une session | Environ 48 MB |
| Processus pi inactif d’une session | S’arrête après 10 minutes, et redémarre au message suivant |
