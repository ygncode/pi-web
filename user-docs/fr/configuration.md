# Options, variables et fichiers

La plupart des réglages se font sur la page Settings. Cette page liste ce qui se règle ailleurs.

## Ligne de commande

```bash
~/.pi/agent/bin/pi-web [options]
```

| Option | Par défaut | Effet |
|---|---|---|
| `-p PORT` | `31415` | Le port d’écoute |
| `-host ADDRESS` | `127.0.0.1` | L’adresse d’écoute. Toute adresse autre que cet ordinateur exige un jeton |
| `-o` | | Ouvre le navigateur |
| `-headless` | | Ne sert aucune page web, seulement ce dont [un autre pi-web](machines.md#turn-off-the-pages-of-a-machine) a besoin |
| `-insecure` | | Autorise une autre adresse sans jeton. **Dangereux**, réservé aux tests. Ne fonctionne qu’avec des adresses IP et les [noms de cet ordinateur](remote-access.md#your-local-network) |
| `-version` | | Affiche la version |

Un seul pi-web peut être lancé à la fois. Avec `-host`, pi-web ne configure pas Tailscale.

Les [aperçus](preview.md) utilisent les ports 31420 à 31519. Si pi-web utilise un autre port, ils commencent 5 ports plus haut.

### Changer le port

Le port du pi-web qui démarre à l’ouverture de session de l’ordinateur est indiqué dans le fichier qui le lance.

**Linux :** lancez `systemctl --user edit pi-web.service`, saisissez ces lignes et enregistrez. Tapez ensuite `/pi-web restart` dans pi.

```ini
[Service]
ExecStart=
ExecStart=%h/.pi/agent/bin/pi-web -p 31500
```

**macOS :** modifiez `31415` dans `~/Library/LaunchAgents/com.pi-web.plist`, puis tapez `/pi-web restart`. Une nouvelle installation rétablit la valeur d’origine.

**Windows :** il n’existe pas encore de réglage pour cela.

## Fichier d’environnement

pi-web lit `~/.config/pi-web/env` quand il démarre à l’ouverture de session de l’ordinateur, et transmet les variables à pi. Le [terminal](browser-terminal.md) les reçoit aussi, sauf le jeton. Chaque ligne est de la forme `NAME=value`, sans `export` :

```text
PI_WEB_TOKEN=your-token
PI_WEB_HEADLESS=1
CLAUDE_CODE_OAUTH_TOKEN=your-provider-token
```

Après une modification, tapez `/pi-web restart` dans pi. Si vous lancez pi-web à la main sous macOS ou Linux, il ne lit pas ce fichier. Il reçoit les variables du terminal depuis lequel vous le lancez.

| Variable | Effet |
|---|---|
| `PI_WEB_TOKEN` | Le jeton d’accès. Sans lui, pi-web ne répond que sur cet ordinateur et refuse ce qui arrive par Tailscale ou un proxy |
| `PI_WEB_HEADLESS` | `1` équivaut à `-headless` |
| `PI_CODING_AGENT_DIR` | L’endroit où pi garde ses données, si ce n’est pas `~/.pi/agent` |
| `PATH` | Où trouver `pi`, `git` et `gh`. Le programme d’installation enregistre la valeur que vous aviez |

pi-web cherche les sessions dans le dossier `sessions` du dossier de données de pi. Si vous n’avez déplacé que les sessions, avec `PI_CODING_AGENT_SESSION_DIR` ou `--session-dir`, pi-web ne les trouve pas.

Pour le programme d’installation, `PI_WEB_INSTALL_DIR` définit le dossier où le programme est installé.

## Fichiers

| Chemin | Contenu |
|---|---|
| `~/.pi/agent/sessions/` | Vos sessions. pi les écrit ; pi-web y ajoute des noms et des étiquettes |
| `~/.pi/agent/archives/` | Les sessions archivées |
| `~/.pi/agent/pi-web.sqlite` | Les réglages, planifications, notes, annotations et messages en file d’attente |
| `~/.pi/agent/pi-web/themes/` | Vos thèmes |
| `~/.pi/agent/pi-web/machines.json` | Vos autres machines et leurs jetons |
| `~/.pi/agent/pi-web/session-key` | La clé qui garde vos navigateurs connectés. Sans elle, il faut se reconnecter sur chacun d’eux |
| `~/.pi/agent/pi-web/remote.json` | La clé pour le [site piremotecontrol](remote-access.md#the-piremotecontrol-website), si vous y avez connecté cet ordinateur. Gardez-la secrète |
| `~/.pi/agent/pi-web/previews.json` | Vos [aperçus](preview.md) |
| `~/.pi/agent/pi-web/pi-web-state.json` | Le port et l’adresse du pi-web en cours d’exécution |
| `~/.pi/agent/bin/pi-web` | Le programme |
| `~/.config/pi-web/env` | Les variables ci-dessus |

Pour une sauvegarde, copiez `~/.pi/agent` et `~/.config/pi-web`. Ces dossiers contiennent vos jetons et vos identifiants : gardez la copie en lieu sûr.

## Limites

| Élément | Limite |
|---|---|
| Une image | 10 Mo |
| Un message avec ses images | 32 Mo |
| Images en attente dans la file d’une session | Environ 48 Mo |
| Messages non envoyés gardés dans un navigateur | Les 50 plus récents, pendant 30 jours au maximum |
| Terminaux ouverts en même temps | 8 |
| Un fichier dans l’[onglet Fichiers](follow-work.md#look-through-the-files-of-a-project) | 1 Mo de texte |
| Une demande d’[explication d’un diff](review-changes.md#ask-for-an-explanation) | Environ 24 Ko |
| Processus pi inactif d’une session | S’arrête au bout de 10 minutes et redémarre au message suivant |
