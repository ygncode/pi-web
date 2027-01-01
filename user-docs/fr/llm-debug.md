# Laissez une IA réparer votre installation

Si pi-web ne fonctionne pas, pi ou un autre agent de code présent sur cet ordinateur peut souvent trouver pourquoi. Donnez-lui ce message :

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

Il faut un agent capable d’exécuter des commandes sur cet ordinateur, comme pi lui-même. Un site de chat ne peut que deviner.

## Notes pour l’agent

L’utilisateur a installé pi-web avec `pi install npm:@ygncode/pi-web@beta`. Cette commande exécute [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh), ou [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1) sous Windows, mais **pas avec npm 12**, voir plus bas. Dites à l’utilisateur ce qui ne va pas et ce que vous voulez faire pour y remédier, et attendez son accord avant de modifier quoi que ce soit. N’affichez jamais la valeur de `PI_WEB_TOKEN` ni celle des autres variables du fichier d’environnement.

**Ce que contient une installation qui fonctionne**

- Le programme : `~/.pi/agent/bin/pi-web`, ou `/usr/local/bin/pi-web` si le script d’installation l’a placé là avant janvier 2027. `pi-web -version` affiche sa version.
- Un fichier d’état tant qu’il est lancé : `~/.pi/agent/pi-web/pi-web-state.json`, avec le port, l’identifiant du processus et l’adresse Tailscale.
- Une réponse sur `http://127.0.0.1:31415`. Un HTTP 401 est normal : il signifie qu’un jeton est défini. Un HTTP 403 avec « runs without a token » sur l’adresse Tailscale signifie que `PI_WEB_TOKEN` est absent.
- Le dossier `~/.pi/agent/sessions`. À partir de beta.60, pi-web le crée s’il n’existe pas ; une version plus ancienne s’arrête avec une erreur tant que pi ne l’a pas créé. Si `PI_CODING_AGENT_DIR` est défini, ce dossier doit exister : pi-web ne le crée pas et s’arrête avec une erreur qui le nomme.
- Le fichier d’environnement `~/.config/pi-web/env`, avec `PI_WEB_TOKEN` et un `PATH` qui contient `pi`.

**Avec npm 12, le programme est absent ou ancien**

Vérifiez `npm -v`. npm 12 n’exécute pas l’installateur d’un paquet tant que l’utilisateur ne l’a pas approuvé, même si pi affiche « Installed ». Demandez à l’utilisateur de saisir `/pi-web install` dans pi, dans un terminal. La commande fonctionne à partir de beta.49, ne fait rien dans une session ouverte dans le navigateur et demande confirmation avant de remplacer un programme plus ancien.

Avec un paquet en version beta.48 ou antérieure, les commandes suivantes approuvent cette version et exécutent son installateur :

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Elles redémarrent pi-web s’il est lancé. Pour une installation faite avec `pi install -l`, utilisez le dossier `.pi/npm` du projet. Tout cela n’a été testé que sous Linux.

**Comment il est démarré**

| Système | Démarré par | Journal |
|---|---|---|
| macOS | launchd, [com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | service utilisateur systemd, [pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | clé Run du registre, `~/.config/pi-web/pi-web-start.vbs` | Aucun |

**Vérifications, dans cet ordre**

1. Le programme est-il là, et correspond-il à la version du paquet ? Sinon, vérifiez s’il s’agit de npm 12.
2. Le processus est-il en cours, et que disent les dernières lignes du journal ?
3. Le port est-il utilisé par pi-web ou par un autre programme ?
4. Le service trouve-t-il `pi` ? Comparez le `PATH` du fichier d’environnement avec `command -v pi`.
5. Si seuls les autres appareils n’arrivent pas à se connecter : `tailscale status` fonctionne-t-il, `tailscale serve status` liste-t-il le port, et MagicDNS et HTTPS sont-ils activés sur `https://login.tailscale.com/admin/dns` ? Sous Linux, `tailscale serve` peut nécessiter `sudo tailscale set --operator=$USER`.
6. S’il manque un modèle : son identifiant de connexion (clé ou jeton) est-il dans une variable définie uniquement dans les fichiers du shell ? Elle doit alors figurer aussi dans le fichier d’environnement.

Un redémarrage de pi-web arrête les exécutions qu’il a lancées. Si vous êtes l’une d’elles, dites plutôt à l’utilisateur de le redémarrer avec `/pi-web restart`.

[Résoudre les problèmes courants](troubleshooting.md) donne les solutions, et [Options, variables et fichiers](configuration.md) tous les chemins.
