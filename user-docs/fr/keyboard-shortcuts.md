# Raccourcis clavier

`⌘/` ou `Ctrl+/` affiche les principaux raccourcis directement dans pi-web. Dans une session sur un écran large, vous les trouvez aussi dans le menu de la session (**⋯**), sous **Raccourcis clavier**. Cette page les liste tous, avec leurs touches d’origine.

## Changer un raccourci

1. Ouvrez **Paramètres → Raccourcis clavier**.
2. Choisissez un raccourci et appuyez sur les nouvelles touches d’un clavier. `Escape` annule.

Les nouvelles touches fonctionnent tout de suite, dans tous les navigateurs qui utilisent ce pi-web. Le bouton à côté d’un raccourci modifié rétablit ses touches d’origine. **Réinitialiser tous les raccourcis** le fait pour tous.

- La plupart des raccourcis demandent `Ctrl` ou `⌘`, car ils fonctionnent aussi pendant que vous tapez. Le défilement, l’affichage et le masquage, la modification du bloc-notes et la fenêtre Diff utilisent une seule touche.
- Si les touches sont déjà prises, pi-web indique l’action qui les utilise. Pour échanger deux raccourcis, donnez d’abord d’autres touches à l’un d’eux.
- Vous ne pouvez pas utiliser `Alt`, les flèches, les touches de fonction, ni les combinaisons comme celles pour copier, coller, annuler, enregistrer, rechercher, recharger et zoomer.
- `g g`, `Enter`, `Escape` et les touches des [messages en file d’attente](#queued-messages) ne peuvent pas être changés.
- Certains navigateurs se réservent des touches comme `Ctrl+T`. Si un raccourci ne fait rien, choisissez d’autres touches.

## Défilement de la page (façon vim)

Ces raccourcis fonctionnent quand le focus n’est **pas** dans un élément input, textarea ou contenteditable.

| Raccourci | Action |
|----------|--------|
| `j` | Descendre de 300px |
| `k` | Monter de 300px |
| `g g` | Aller en haut de la page |
| `G` (Shift+G) | Aller en bas de la page |
| `I` (Shift+I) | Placer le focus dans la zone de saisie du chat |
| `Escape` | Retirer le focus du champ actif pour que la navigation j/k fonctionne |

## Barre latérale et navigation

| Raccourci | Contexte | Action |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Toute la page | Afficher ou masquer la barre latérale |
| `⌘K` / `Ctrl+K` | Toute la page | Ouvrir la palette des sessions |
| `⌘T` / `Ctrl+T` | Toute la page | Nouvelle session |
| `⌘P` / `Ctrl+P` | Toute la page | Ouvrir ou fermer la boîte de dialogue de gestion des projets |
| `⌘/` / `Ctrl+/` | Toute la page | Afficher la fenêtre des raccourcis clavier |
| `⌘,` / `Ctrl+,` | Toute la page | Ouvrir les paramètres |
| `⌘⇧L` / `Ctrl+Shift+L` | Toute la page | Passer au thème suivant (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → vos propres thèmes) |
| `⌘⇧N` / `Ctrl+Shift+N` | Toute la page | Afficher ou masquer la barre latérale droite (fichiers, bloc-notes, annotations, artefacts) |
| `` Ctrl+` `` | Toute la page | Afficher ou masquer le [terminal](browser-terminal.md). C’est aussi `Ctrl` sur macOS |

> Certains navigateurs se réservent `⌘T` et `⌘K`.

## Zone de saisie du chat

| Raccourci | Contexte | Action |
|----------|---------|--------|
| `Enter` | Zone de saisie | Envoyer le message (il est mis en file d’attente si pi travaille encore). Sur un téléphone ou une tablette, cette touche va à la ligne |
| `Ctrl+Enter` / `⌘Enter` | Zone de saisie | Réorienter la réponse en cours avec ce message |
| `Shift+Enter` | Zone de saisie | Insérer un saut de ligne |
| `Shift+Tab` | Zone de saisie | Passer au niveau de réflexion suivant (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` | Zone de saisie | Ouvrir le sélecteur de modèle (tapez pour filtrer, Enter pour choisir, le focus revient à la zone de saisie) |
| `Ctrl+L` | Zone de saisie | Ouvrir la fenêtre du contexte avec **Compacter le contexte** sélectionné. `Enter` lance le compactage, `Escape` revient à la zone de saisie |

> `Ctrl+L`, c’est aussi `Ctrl` sur macOS ; `⌘L` reste la barre d’adresse du navigateur.

## Commandes slash, @mentions et commandes shell

| Raccourci | Contexte | Action |
|----------|---------|--------|
| `/` | Début du message | Ouvrir la palette des modèles de prompt et des skills. `/compact` compacte le contexte ; le texte qui suit indique à pi ce que le résumé doit conserver. `/reload` redémarre pi pour cette session |
| `@` | N’importe où dans le message | Ouvrir l’autocomplétion des fichiers et dossiers |
| `!` / `!!` | Début du message | [Exécuter une commande shell](chat.md#run-a-command-yourself). Avec `!!`, pi ne voit pas la sortie |
| `ArrowUp` / `ArrowDown` | Liste ouverte | Parcourir la liste |
| `Enter` / `Tab` | Liste ouverte | Insérer l’élément en surbrillance |
| `Escape` | Liste ouverte | Fermer la liste |

## Messages en file d’attente

Ces raccourcis fonctionnent quand le panneau de la file d’attente est affiché et que la zone de saisie du chat est vide (ou que le focus est hors de tout champ).

| Raccourci | Action |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Passer d’un message en attente à l’autre |
| `Enter` | Envoyer maintenant le message en surbrillance |
| `E` | Modifier le message en surbrillance |
| `Backspace` / `Delete` | Supprimer le message en surbrillance |
| `Escape` | Quitter la file d’attente et revenir à la zone de saisie |

## Afficher ou masquer des éléments

Ces raccourcis fonctionnent quand le focus n’est **pas** dans un champ de saisie ou de texte. `t`, `o` et `p` fonctionnent seulement quand la [vue d’activité](follow-work.md) est désactivée.

| Raccourci | Action |
|----------|--------|
| `a` | Activer ou désactiver la vue d’activité |
| `t` | Afficher ou masquer la réflexion |
| `o` | Afficher ou masquer les outils |
| `p` | Afficher ou masquer les sorties des outils |

## Bloc-notes

Ces raccourcis fonctionnent quand le focus est dans le [bloc-notes](follow-work.md#write-things-down), par exemple après avoir cliqué dedans.

| Raccourci | Action |
|----------|--------|
| `i` | Dans l’aperçu : modifier le texte, avec le curseur là où il était |
| `Escape` | Pendant la modification : afficher l’aperçu. Si le bloc-notes est vide, quitter seulement le champ de texte |

## Fenêtre Diff

Ces raccourcis fonctionnent dans le [Diff](review-changes.md) tant que vous n’êtes pas en train de taper.

| Raccourci | Action |
|----------|--------|
| `n` / `p` | Changement suivant ou précédent |
| `j` / `k` | Fichier suivant ou précédent |
| `s` | Marquer le fichier comme vu ou non vu |

## Palettes, menus et panneaux

| Raccourci | Contexte | Action |
|----------|---------|--------|
| `Escape` | Toute la page | Fermer la palette, le menu ou le panneau ouvert ; effacer la recherche du plan |
| `⌘K` / `Ctrl+K` | Toute la page | Ouvrir la palette des sessions |
| `ArrowUp` / `ArrowDown` | Palette des sessions | Parcourir les sessions trouvées |
| `Enter` | Palette des sessions | Ouvrir la session sélectionnée (ou la première) |
| `⌘1` à `⌘9` / `Ctrl+1` à `Ctrl+9` | Palette des sessions | Passer à la [machine](machines.md) qui porte ce numéro. Maintenez `⌘` ou `Ctrl` pour voir les numéros |
| `⌘⇧K` / `Ctrl+Shift+K` | Palette des sessions | Ajouter une machine, une fois la première ajoutée dans les paramètres |
| `ArrowUp` / `ArrowDown` | Sélecteur de modèle | Parcourir la liste des modèles |
| `Enter` | Sélecteur de modèle | Choisir le modèle en surbrillance |
| `ArrowUp` / `ArrowDown` | Fenêtre Dupliquer | Parcourir les messages |
| `Enter` | Fenêtre Dupliquer | Dupliquer à partir du message en surbrillance |
| `Tab` | Panneau plein écran | Faire circuler le focus dans le panneau |
| `Escape` | Panneau plein écran | Fermer le panneau |
