# Passer du terminal au navigateur et inversement

pi-web et pi dans le terminal utilisent les mêmes fichiers de session. Vous pouvez commencer dans l’un et continuer dans l’autre.

> Vous cherchez un shell dans pi-web ? Consultez [Utiliser un terminal dans le navigateur](browser-terminal.md).

## Du terminal au navigateur

Saisissez l’une de ces commandes dans pi :

| Commande | Effet |
|---|---|
| `/web` | Ouvre cette session dans le navigateur. Via SSH, affiche l’adresse à la place |
| `/remote` | Affiche un code à scanner pour ouvrir cette session sur [votre téléphone](phone.md) |

Vous pouvez aussi ouvrir pi-web et choisir la session dans la barre latérale. Les nouveaux messages du terminal s’affichent au fur et à mesure.

## Du navigateur au terminal

Choisissez **Reprendre dans le terminal** dans le menu de la session (**⋯**). Une commande comme celle-ci est alors copiée, avec l’identifiant de la session :

```bash
pi --session 019e3ac3-0c51-75d2-a0bc-eea64c863983
```

Lancez-la sur l’ordinateur où se trouve la session, dans le dossier du projet.

## La même session des deux côtés

Vous pouvez laisser une session ouverte aux deux endroits :

- Quand c’est pi-web qui l’exécute, le terminal affiche la réponse au-dessus de sa zone de saisie pendant qu’elle s’écrit. Ensuite, les messages font aussi partie de la session du terminal.
- Quand c’est le terminal qui l’exécute, pi-web affiche la progression. Un message envoyé depuis le navigateur attend dans la file jusqu’à la fin de cette exécution.
- Si vous envoyez un message dans le terminal pendant que pi-web répond, pi garde votre texte dans l’éditeur et vous demande d’attendre. Ainsi, aucun des deux n’écrase ce que l’autre écrit.

`/refresh` dans pi charge manuellement les messages du navigateur, si jamais vous en avez besoin.

Pour désactiver l’affichage en direct de la réponse dans le terminal, utilisez **Paramètres → Autres options de la machine → Afficher les exécutions de pi-web en direct dans le terminal**, ou démarrez pi avec `--no-pi-web-live`.

## Gérer pi-web depuis pi

`/pi-web` indique si pi-web est en cours d’exécution et affiche ses adresses. Cette commande a les sous-commandes suivantes :

| Commande | Effet |
|---|---|
| `/pi-web status` | Affiche l’état et les adresses, avec le jeton |
| `/pi-web start`, `stop`, `restart` | Démarre, arrête ou redémarre pi-web |
| `/pi-web install` | Installe le programme si npm ne l’a pas fait, ou s’il est plus ancien que le paquet. [Quand en avez-vous besoin ?](install.md#with-npm-12) |
| `/pi-web update` | Installe la version la plus récente et redémarre, sans demander de confirmation |
| `/pi-web uninstall` | Demande d’abord confirmation, puis supprime pi-web. [Ce qui est conservé](install.md#uninstall) |
| `/pi-web token` | Affiche le jeton d’accès |
| `/pi-web set-token TOKEN` | Change le jeton, après un redémarrage |
| `/pi-web version`, `path` | Affiche la version, ou l’emplacement du programme |
| `/pi-web remote` | Identique à `/remote` |
