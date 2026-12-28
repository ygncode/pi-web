# Laisser pi piloter pi-web

pi peut utiliser pi-web à votre place. Dans n’importe quelle session, dites ce que vous voulez :

- « Démarre une session dans ~/blog et demande-lui de rédiger le billet de la semaine. »
- « Ajoute une planification à 2 h du matin, heure de Singapour, qui vérifie la sauvegarde. »
- « Renomme cette session en tri de la boîte mail. »
- « Qu’est-ce qui tourne sur toutes mes machines ? »
- « Écris ça dans les notes. »

Cela passe par une skill fournie avec le [paquet pi](install.md). Si pi n’y pense pas de lui-même, commencez votre message par `/skill:pi-web`.

## L’outil en ligne de commande

La skill utilise `pi-web-ctl`, et vos propres scripts peuvent aussi s’en servir. Il lui faut Python 3 et un pi-web en cours d’exécution. Il se trouve dans `~/.pi/agent/bin`, un dossier que pi connaît, mais peut-être pas votre terminal. Ajoutez le dossier pour ce terminal, ou mettez la ligne dans `~/.bashrc` ou `~/.zshrc` :

```bash
export PATH="$HOME/.pi/agent/bin:$PATH"
```

Ensuite :

```bash
pi-web-ctl --help
pi-web-ctl session --help
pi-web-ctl session send --help
```

La sortie est au format JSON, sauf quand l’aide dit le contraire.

### Sessions

```bash
pi-web-ctl session list --limit 5
pi-web-ctl session new --project ~/code/blog --message "Draft this week's post"
pi-web-ctl session send "blog post" --message "Make it shorter" --wait
pi-web-ctl session read "blog post" --last 4
```

Vous pouvez désigner une session par son titre ou une partie de celui-ci, par son ID ou les premiers caractères de l’ID, ou par `current` depuis pi. Si plusieurs correspondent, vous obtenez une liste dans laquelle choisir.

La façon dont les sessions travaillent ensemble, et dont l’une gère les autres, a sa propre page : [Une session pilote](manage-sessions.md).

`--wait` attend la réponse et l’affiche. `--queue` envoie le message une fois le run en cours terminé.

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

Ajoutez `--machine NAME` pour exécuter une commande sur l’une de [vos autres machines](machines.md). `--machine all` fonctionne avec `session list` et `project list`.

```bash
pi-web-ctl machine list
pi-web-ctl session list --machine homelab
pi-web-ctl project list --machine all
```

## Ce qu’il demande avant d’agir

Supprimer une session, un projet ou un thème, retirer une machine, et mettre à jour ou redémarrer pi-web nécessitent `--yes`. Supprimer une planification ou un commentaire, non. La skill demande à pi de ne l’utiliser qu’après que vous avez accepté exactement cette action.

pi peut toujours faire tout ce que ses outils permettent. `--yes` protège contre les erreurs, pas contre quelqu’un qui a accès à votre ordinateur.

## Tout autre point d’accès

`pi-web-ctl api` appelle directement l’API HTTP, avec votre jeton :

```bash
pi-web-ctl api GET /api/version
```

La [liste des points d’accès](https://github.com/ygncode/pi-web/blob/main/docs/architecture/backend.md#http-handler-map) fait partie de la documentation destinée aux développeurs. Elle peut changer d’une version à l’autre.
