# Laisser une IA réparer votre installation

Si pi-web ne fonctionne pas, pi ou un autre agent de code installé sur cet ordinateur peut souvent trouver pourquoi. Envoyez-lui ce message :

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

Il faut un agent capable d’exécuter des commandes sur place, comme pi lui-même. Un site de chat ne peut que deviner.

## Notes pour l’agent

L’utilisateur a installé pi-web avec `pi install npm:@ygncode/pi-web@beta`. Cette commande exécute [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh), ou [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1) sous Windows. Dites à l’utilisateur ce qui ne va pas et ce que vous comptez faire, puis attendez son accord avant de modifier quoi que ce soit. N’affichez jamais la valeur de `PI_WEB_TOKEN` ni des autres variables du fichier d’environnement.

**Ce que contient une installation qui fonctionne**

- Le programme : `~/.pi/agent/bin/pi-web`, ou `/usr/local/bin/pi-web` pour une installation sans pi. `pi-web -version` affiche sa version.
- Un fichier d’état pendant qu’il tourne : `~/.pi/agent/pi-web/pi-web-state.json`, avec le port, l’ID du processus et l’adresse Tailscale.
- Une réponse sur `http://127.0.0.1:31415`. Un HTTP 401 est normal : cela signifie qu’un jeton est défini.
- Le dossier `~/.pi/agent/sessions`. pi-web s’arrête avec une erreur tant que pi ne l’a pas créé.
- Le fichier d’environnement `~/.config/pi-web/env`, avec `PI_WEB_TOKEN` et un `PATH` qui contient `pi`.

**Comment il est démarré**

| Système | Démarré par | Journal |
|---|---|---|
| macOS | launchd, [com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | service utilisateur systemd, [pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | clé Run, `~/.config/pi-web/pi-web-start.vbs` | Aucun |

**Vérifications, dans cet ordre**

1. Le processus tourne-t-il, et que disent les dernières lignes du journal ?
2. Le port est-il utilisé par pi-web, ou par un autre programme ?
3. Le service trouve-t-il `pi` ? Comparez le `PATH` du fichier d’environnement avec le résultat de `command -v pi`.
4. Si seuls les autres appareils n’arrivent pas à se connecter : `tailscale status` fonctionne-t-il, `tailscale serve status` liste-t-il le port, et MagicDNS et HTTPS sont-ils activés sur `https://login.tailscale.com/admin/dns` ? Sous Linux, `tailscale serve` peut nécessiter `sudo tailscale set --operator=$USER`.
5. S’il manque un modèle : son identification passe-t-elle par une variable définie uniquement dans les fichiers du shell ? Elle doit alors aussi figurer dans le fichier d’environnement.

Un redémarrage de pi-web arrête les exécutions qu’il a lancées. Si vous êtes l’une d’elles, demandez plutôt à l’utilisateur de le redémarrer avec `/pi-web restart`.

[Résoudre les problèmes courants](troubleshooting.md) donne les solutions, et [Options, variables et fichiers](configuration.md) tous les chemins.
