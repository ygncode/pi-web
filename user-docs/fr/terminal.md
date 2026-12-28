# Basculer entre le terminal et le navigateur

pi-web et pi dans le terminal utilisent les mêmes fichiers de session. Vous pouvez démarrer dans l’un et continuer dans l’autre.

## Du terminal au navigateur

Tapez l’une de ces commandes dans pi :

| Commande | Ce qu’elle fait |
|---|---|
| `/web` | Ouvre cette session dans le navigateur. Par SSH, elle affiche l’adresse à la place |
| `/remote` | Affiche un code à scanner, pour ouvrir cette session sur [votre téléphone](phone.md) |

Vous pouvez aussi ouvrir pi-web et choisir la session dans la barre latérale. Les nouveaux messages du terminal s’affichent dès qu’ils arrivent.

## Du navigateur au terminal

Choisissez **Reprendre dans le terminal** dans le menu de la session (**⋯**). Cela copie une commande comme celle-ci, avec l’ID de la session :

```bash
pi --session 019e3ac3-0c51-75d2-a0bc-eea64c863983
```

Lancez-la sur l’ordinateur qui contient la session, dans le dossier du projet.

## La même session des deux côtés

Vous pouvez laisser une session ouverte aux deux endroits :

- Quand pi-web exécute la demande, le terminal affiche la réponse au-dessus de sa zone de saisie pendant qu’elle s’écrit. Ensuite, les messages font aussi partie de la session du terminal.
- Quand le terminal exécute la demande, pi-web affiche la progression. Un message envoyé depuis le navigateur attend dans la file que cette exécution soit terminée.
- Si vous envoyez un message dans le terminal pendant que pi-web répond, pi garde votre texte dans l’éditeur et vous demande d’attendre. Ainsi, les deux ne s’écrasent pas l’un l’autre.

`/refresh` dans pi charge les messages du navigateur à la main, si vous en avez besoin.

Pour désactiver la réponse en direct dans le terminal, utilisez **Paramètres → Autres options de la machine → Afficher les exécutions de pi-web en direct dans le terminal**, ou démarrez pi avec `--no-pi-web-live`.

## Gérer pi-web depuis pi

`/pi-web` indique si pi-web est en cours d’exécution, ainsi que ses adresses. Cette commande a les sous-commandes suivantes :

| Commande | Ce qu’elle fait |
|---|---|
| `/pi-web status` | Affiche l’état et les adresses, avec le jeton |
| `/pi-web start`, `stop`, `restart` | Démarre, arrête ou redémarre pi-web |
| `/pi-web install` | Installe le programme si npm ne l’a pas fait, ou s’il est plus ancien que le paquet. [Quand c’est nécessaire](install.md#with-npm-12) |
| `/pi-web update` | Installe la dernière version et redémarre |
| `/pi-web uninstall` | Demande confirmation, puis supprime pi-web. [Ce qui est conservé](install.md#uninstall) |
| `/pi-web token` | Affiche le jeton d’accès |
| `/pi-web set-token TOKEN` | Le modifie, après un redémarrage |
| `/pi-web version`, `path` | Affiche la version, ou l’emplacement du programme |
| `/pi-web remote` | Identique à `/remote` |
