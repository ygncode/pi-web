# Laisser pi piloter pi-web

pi peut utiliser pi-web à votre place. Dans n’importe quelle session, dites ce que vous voulez :

- « Démarre une session dans ~/blog et demande-lui de rédiger un brouillon de l’article de cette semaine. »
- « Ajoute une planification à 2 h du matin, heure de Singapour, qui vérifie la sauvegarde. »
- « Renomme cette session en tri de la boîte de réception. »
- « Qu’est-ce qui est en cours sur toutes mes machines ? »
- « Mes machines sont-elles très chargées ? »
- « Écris ça dans les notes. »

Cela passe par un skill fourni avec le [paquet pi](install.md). Si pi n’y pense pas de lui-même, commencez votre message par `/skill:pi-web`.

## L’outil en ligne de commande

Le skill utilise `pi-web-ctl`, et vos propres scripts peuvent aussi s’en servir. Il faut Python 3 et que pi-web soit lancé. L’outil se trouve dans `~/.pi/agent/bin`, un dossier que pi connaît, mais pas forcément votre terminal. Ajoutez ce dossier pour le terminal en cours, ou mettez la ligne dans `~/.bashrc` ou `~/.zshrc` :

```bash
export PATH="$HOME/.pi/agent/bin:$PATH"
```

Ensuite :

```bash
pi-web-ctl --help
pi-web-ctl session --help
pi-web-ctl session send --help
```

La sortie est en JSON, sauf indication contraire dans l’aide.

### Sessions

```bash
pi-web-ctl session list --limit 5
pi-web-ctl session new --project ~/code/blog --message "Draft this week's post"
pi-web-ctl session send "blog post" --message "Make it shorter" --wait
pi-web-ctl session read "blog post" --last 4
```

Vous pouvez désigner une session par son titre ou une partie de celui-ci, par son ID ou les premiers caractères de l’ID, ou par `current` depuis pi. Si plusieurs sessions correspondent, vous obtenez une liste dans laquelle choisir.

La façon dont les sessions travaillent ensemble, et dont l’une gère les autres, a sa propre page : [Une session en gère d’autres](manage-sessions.md).

`--wait` attend la réponse et l’affiche. `--queue` envoie le message une fois l’exécution en cours terminée.

### Planifications

```bash
pi-web-ctl schedule create --name "Morning brief" --daily --hour 7 --timezone Europe/Berlin \
  --project ~/assistant --instructions "Read tasks.md and tell me what matters today."
pi-web-ctl schedule run "Morning brief"
pi-web-ctl schedule runs "Morning brief"
```

### Réglages, thèmes et notes

```bash
pi-web-ctl settings get
pi-web-ctl settings set theme nord
pi-web-ctl theme add forest --file forest.css --use
pi-web-ctl notes append --text "Ask Sam about the logo"
```

### Autres machines

Ajoutez `--machine NAME` pour lancer une commande sur l’une de [vos autres machines](machines.md). `--machine all` fonctionne pour `session list` et `project list`.

```bash
pi-web-ctl machine list
pi-web-ctl session list --machine homelab
pi-web-ctl project list --machine all
pi-web-ctl machine usage all
```

`machine usage` affiche l’utilisation du processeur et de la mémoire, ainsi que l’espace disque libre. Indiquez le nom d’une machine, ou `all`. Sans nom, il s’agit de cet ordinateur.

## Ce qui demande une confirmation

Supprimer une session, un projet ou un thème, retirer une machine, et mettre à jour ou redémarrer pi-web exigent `--yes`. Supprimer une planification ou un commentaire ne l’exige pas. Avec `--machine`, une mise à jour est refusée tant que des sessions sont en cours d’exécution ou que des terminaux sont ouverts sur la machine visée. La commande en donne la liste, et vous donnez votre accord pour chaque catégorie avec `--stop-sessions` et `--end-terminals`. Le skill demande à pi de n’utiliser `--yes` qu’après votre accord pour cette action précise.

pi peut toujours faire tout ce que ses outils permettent. `--yes` protège contre les erreurs, pas contre une personne qui a accès à votre ordinateur.

## Tout autre point d’accès

`pi-web-ctl api` appelle directement l’API HTTP, avec votre jeton :

```bash
pi-web-ctl api GET /api/version
```

La [liste des points d’accès](https://github.com/ygncode/pi-web/blob/main/docs/architecture/backend.md#http-handler-map) fait partie de la documentation pour les développeurs. Elle peut changer d’une version à l’autre.
