# Laisser une IA réparer votre installation

Si pi-web ne fonctionne pas, pi ou un autre agent de code sur cet ordinateur peut souvent trouver pourquoi. Donnez-lui ce message :

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

Il faut un agent capable d’exécuter des commandes sur place, comme pi lui-même. Un site de chat ne peut que deviner.

## Notes pour l’agent

L’utilisateur a installé pi-web avec `pi install npm:@ygncode/pi-web@beta`. Cette commande exécute [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh), ou [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1) sous Windows, mais **pas avec npm 12**, voir plus bas. Dites à l’utilisateur ce qui ne va pas et ce que vous voulez faire, puis attendez son accord avant de modifier quoi que ce soit. N’affichez jamais la valeur de `PI_WEB_TOKEN` ni celle des autres variables du fichier d’environnement.

**Ce qu’une installation qui fonctionne contient**

- Le programme : `~/.pi/agent/bin/pi-web`, ou `/usr/local/bin/pi-web` pour une installation sans pi. `pi-web -version` affiche sa version.
- Un fichier d’état pendant l’exécution : `~/.pi/agent/pi-web/pi-web-state.json`, avec le port, l’identifiant du processus et l’adresse Tailscale.
- Une réponse sur `http://127.0.0.1:31415`. Un HTTP 401 est normal : cela signifie qu’un jeton est défini.
- Le dossier `~/.pi/agent/sessions`. pi-web s’arrête avec une erreur tant que pi ne l’a pas créé.
- Le fichier d’environnement `~/.config/pi-web/env`, avec `PI_WEB_TOKEN` et un `PATH` qui contient `pi`.

**Avec npm 12, le programme est absent ou ancien**

Vérifiez `npm -v`. npm 12 n’exécute pas l’installateur d’un paquet tant que l’utilisateur ne l’a pas approuvé, même si pi affiche « Installed ». Demandez à l’utilisateur de taper `/pi-web install` dans pi, dans un terminal. Cela fonctionne à partir de beta.49, ne fait rien dans une session du navigateur, et demande confirmation avant de remplacer un programme plus ancien.

Avec un paquet beta.48 ou plus ancien, ces commandes approuvent cette version et exécutent son installateur :

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Elles redémarrent pi-web s’il est en cours d’exécution. Pour une installation faite avec `pi install -l`, utilisez le dossier `.pi/npm` du projet. Tout cela n’a été testé que sous Linux.

**Comment il est lancé**

| Système | Lancé par | Journal |
|---|---|---|
| macOS | launchd, [com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | service utilisateur systemd, [pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | Clé Run, `~/.config/pi-web/pi-web-start.vbs` | Aucun |

**Vérifications, dans cet ordre**

1. Le programme est-il présent, et est-ce bien la version du paquet ? Sinon, vérifiez s’il s’agit de npm 12.
2. Le processus est-il en cours d’exécution, et quelles sont les dernières lignes du journal ?
3. Le port appartient-il à pi-web ou à un autre programme ?
4. Le service trouve-t-il `pi` ? Comparez `PATH` dans le fichier d’environnement avec `command -v pi`.
5. Si seuls les autres appareils ne peuvent pas se connecter : `tailscale status` fonctionne-t-il, `tailscale serve status` liste-t-il le port, et MagicDNS et HTTPS sont-ils activés sur `https://login.tailscale.com/admin/dns` ? Sous Linux, `tailscale serve` peut nécessiter `sudo tailscale set --operator=$USER`.
6. Si un modèle est absent : son identifiant de connexion est-il une variable qui se trouve uniquement dans les fichiers propres au shell ? Il doit alors aussi figurer dans le fichier d’environnement.

Un redémarrage de pi-web arrête les exécutions qu’il a lancées. Si vous en faites partie, dites à l’utilisateur de le redémarrer plutôt avec `/pi-web restart`.

[Résoudre les problèmes courants](troubleshooting.md) donne les solutions, et [Options, variables et fichiers](configuration.md) tous les chemins.
