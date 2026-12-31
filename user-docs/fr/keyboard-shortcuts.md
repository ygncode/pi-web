# Raccourcis clavier

`⌘/` ou `Ctrl+/` affiche les raccourcis les plus importants dans pi-web même. Dans une session sur un écran large, ils se trouvent aussi dans le menu de la session (**⋯**), sous **Raccourcis clavier**. Cette page les contient tous, avec leurs touches d’origine.

## Modifier un raccourci

1. Ouvrez **Paramètres → Raccourcis clavier**.
2. Choisissez un raccourci et appuyez sur les nouvelles touches d’un clavier. `Escape` annule.

Les nouvelles touches fonctionnent aussitôt, dans tous les navigateurs qui utilisent ce pi-web. Le bouton à côté d’un raccourci modifié rétablit ses touches d’origine. **Réinitialiser tous les raccourcis** le fait pour tous.

- La plupart des raccourcis ont besoin de `Ctrl` ou `⌘`, car ils fonctionnent aussi pendant que vous écrivez. Le défilement, l’affichage ou le masquage d’éléments et la fenêtre Diff utilisent une seule touche.
- Si les touches sont déjà utilisées, pi-web indique l’action à laquelle elles sont attribuées. Pour échanger deux raccourcis, donnez d’abord d’autres touches à l’un des deux.
- Vous ne pouvez pas utiliser `Alt`, les flèches ni les touches de fonction, ni des touches comme celles qui servent à copier, coller, annuler, enregistrer, rechercher, recharger et zoomer.
- `g g`, `Enter`, `Escape` et les touches des [messages en file](#queued-messages) ne peuvent pas être modifiés.
- Certains navigateurs se réservent des touches comme `Ctrl+T`. Si un raccourci ne fait rien, choisissez d’autres touches.

## Défilement de la page (style Vim)

Ces raccourcis fonctionnent quand le focus n’est **pas** dans un champ de saisie, une zone de texte ou un élément contenteditable.

| Raccourci | Action |
|----------|--------|
| `j` | Défiler de 300 px vers le bas |
| `k` | Défiler de 300 px vers le haut |
| `g g` | Aller en haut de la page |
| `G` (Shift+G) | Aller en bas de la page |
| `I` (Shift+I) | Placer le focus dans la zone de saisie du chat |
| `Escape` | Retirer le focus du champ actif pour que la navigation avec j/k fonctionne |

## Barre latérale et navigation

| Raccourci | Contexte | Action |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Toute la page | Afficher ou masquer la barre latérale |
| `⌘K` / `Ctrl+K` | Toute la page | Ouvrir la palette des sessions |
| `⌘T` / `Ctrl+T` | Toute la page | Nouvelle session |
| `⌘P` / `Ctrl+P` | Toute la page | Ouvrir ou fermer la fenêtre de gestion des projets |
| `⌘/` / `Ctrl+/` | Toute la page | Afficher la fenêtre des raccourcis clavier |
| `⌘,` / `Ctrl+,` | Toute la page | Ouvrir les paramètres |
| `⌘⇧L` / `Ctrl+Shift+L` | Toute la page | Passer au thème suivant (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → vos propres thèmes) |
| `⌘⇧N` / `Ctrl+Shift+N` | Toute la page | Afficher ou masquer la barre latérale droite (fichiers, bloc-notes, annotations, artefacts) |
| `` Ctrl+` `` | Toute la page | Afficher ou masquer le [terminal](browser-terminal.md). C’est aussi `Ctrl` sur macOS |

> Certains navigateurs se réservent `⌘T` et `⌘K`.

## Zone de saisie du chat

| Raccourci | Contexte | Action |
|----------|---------|--------|
| `Enter` | Zone de texte du chat | Envoyer le message (il est mis en file si pi travaille encore). Sur un téléphone ou une tablette, cette touche insère un retour à la ligne |
| `Ctrl+Enter` / `⌘Enter` | Zone de texte du chat | Réorienter la réponse en cours avec ce message |
| `Shift+Enter` | Zone de texte du chat | Insérer un retour à la ligne |
| `Shift+Tab` | Zone de texte du chat | Passer au niveau de réflexion suivant (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` | Zone de texte du chat | Ouvrir le sélecteur de modèle (écrivez pour filtrer, Enter pour sélectionner, le focus revient à la zone de texte) |
| `Ctrl+L` | Zone de texte du chat | Ouvrir la fenêtre du contexte avec **Compacter le contexte** sélectionné. `Enter` compacte, `Escape` revient à la zone de texte |

> `Ctrl+L` utilise `Ctrl` sur macOS aussi ; `⌘L` reste réservé à la barre d’adresse du navigateur.

## Commandes slash, @mentions et commandes shell

| Raccourci | Contexte | Action |
|----------|---------|--------|
| `/` | Début du message | Ouvrir la palette des modèles de prompt et des skills. `/compact` compacte le contexte ; le texte qui suit indique à pi ce que le résumé doit conserver. `/reload` redémarre pi pour cette session |
| `@` | N’importe où dans le message | Ouvrir l’autocomplétion des fichiers et des dossiers |
| `!` / `!!` | Début du message | [Exécuter une commande shell](chat.md#run-a-command-yourself). Avec `!!`, pi ne voit pas la sortie |
| `ArrowUp` / `ArrowDown` | Liste ouverte | Parcourir la liste |
| `Enter` / `Tab` | Liste ouverte | Insérer l’élément en surbrillance |
| `Escape` | Liste ouverte | Fermer la liste |

## Messages en file

Ces raccourcis fonctionnent quand le panneau de la file est affiché et que la zone de texte du chat est vide (ou que le focus est en dehors de tout champ de saisie).

| Raccourci | Action |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Passer d’un message en file à l’autre |
| `Enter` | Envoyer maintenant le message en surbrillance |
| `E` | Modifier le message en surbrillance |
| `Backspace` / `Delete` | Retirer le message en surbrillance |
| `Escape` | Quitter la file et revenir à la zone de texte |

## Afficher ou masquer des éléments

Ces raccourcis fonctionnent quand le focus n’est **pas** dans un champ de saisie ou de texte. `t`, `o` et `p` ne fonctionnent que lorsque la [vue d’activité](follow-work.md) est désactivée.

| Raccourci | Action |
|----------|--------|
| `a` | Activer ou désactiver la vue d’activité |
| `t` | Afficher ou masquer la réflexion |
| `o` | Afficher ou masquer les outils |
| `p` | Afficher ou masquer les sorties des outils |

## Fenêtre Diff

Ces raccourcis fonctionnent dans la fenêtre [Diff](review-changes.md) quand vous n’êtes pas en train d’écrire.

| Raccourci | Action |
|----------|--------|
| `n` / `p` | Changement suivant ou précédent |
| `j` / `k` | Fichier suivant ou précédent |
| `s` | Marquer le fichier comme vu ou non vu |

## Palettes, menus et panneaux

| Raccourci | Contexte | Action |
|----------|---------|--------|
| `Escape` | Toute la page | Fermer la palette, le menu ou le panneau ouvert ; effacer la recherche dans le plan |
| `⌘K` / `Ctrl+K` | Toute la page | Ouvrir la palette des sessions |
| `ArrowUp` / `ArrowDown` | Palette des sessions | Parcourir les sessions trouvées |
| `Enter` | Palette des sessions | Ouvrir la session sélectionnée (ou la première) |
| `⌘1` à `⌘9` / `Ctrl+1` à `Ctrl+9` | Palette des sessions | Passer à la [machine](machines.md) qui porte ce numéro. Maintenez `⌘` ou `Ctrl` pour voir les numéros |
| `⌘⇧K` / `Ctrl+Shift+K` | Palette des sessions | Ajouter une machine, une fois que vous avez ajouté la première dans les Paramètres |
| `ArrowUp` / `ArrowDown` | Sélecteur de modèle | Parcourir la liste des modèles |
| `Enter` | Sélecteur de modèle | Sélectionner le modèle en surbrillance |
| `ArrowUp` / `ArrowDown` | Fenêtre de duplication | Parcourir les messages |
| `Enter` | Fenêtre de duplication | Dupliquer à partir du message en surbrillance |
| `Tab` | Panneau plein écran | Déplacer le focus en boucle dans le panneau |
| `Escape` | Panneau plein écran | Fermer le panneau |
