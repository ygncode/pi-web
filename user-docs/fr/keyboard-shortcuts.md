# Raccourcis clavier

`⌘/` ou `Ctrl+/` affiche les raccourcis les plus importants dans pi-web même. Cette page les présente tous. Ils ne sont pas encore modifiables ; c’est [prévu](roadmap.md).

## Défilement de la page (style Vim)

Ces raccourcis fonctionnent quand le focus n’est **pas** dans un champ de saisie, une zone de texte ou un élément contenteditable.

| Raccourci | Action |
|----------|--------|
| `j` | Défiler vers le bas de 300 px |
| `k` | Défiler vers le haut de 300 px |
| `g g` | Aller en haut de la page |
| `G` (Maj+G) | Aller en bas de la page |
| `I` (Maj+I) | Placer le focus sur la zone de saisie du chat |
| `Escape` | Retirer le focus du champ actif pour que la navigation avec j/k fonctionne |

## Barre latérale et navigation

| Raccourci | Contexte | Action |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Toute la page | Afficher ou masquer la barre latérale |
| `⌘K` / `Ctrl+K` | Toute la page | Ouvrir la palette de la liste des sessions |
| `⌘T` / `Ctrl+T` | Toute la page | Nouvelle session |
| `⌘P` / `Ctrl+P` | Toute la page | Ouvrir ou fermer la boîte de dialogue de gestion des projets |
| `⌘/` / `Ctrl+/` | Toute la page | Afficher la fenêtre des raccourcis clavier |
| `⌘,` / `Ctrl+,` | Toute la page | Ouvrir les réglages |
| `⌘⇧L` / `Ctrl+Shift+L` | Toute la page | Passer au thème suivant (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → vos propres thèmes) |
| `⌘⇧N` / `Ctrl+Shift+N` | Toute la page | Afficher ou masquer la barre latérale droite (Bloc-notes, Annotations, Artefacts) |

> Certains navigateurs gardent `⌘T` et `⌘K` pour eux.

## Zone de saisie du chat

| Raccourci | Contexte | Action |
|----------|---------|--------|
| `Enter` | Zone de saisie du chat | Envoyer le message (il est mis en file si pi travaille encore). Sur téléphone ou tablette, il crée une nouvelle ligne |
| `Ctrl+Enter` / `⌘Enter` | Zone de saisie du chat | Réorienter la réponse en cours avec ce message |
| `Shift+Enter` | Zone de saisie du chat | Insérer un saut de ligne |
| `Shift+Tab` | Zone de saisie du chat | Passer au Niveau de réflexion suivant (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` | Zone de saisie du chat | Ouvrir la fenêtre de sélection du modèle (tapez pour filtrer, Enter pour choisir, le focus revient à la zone de saisie) |
| `Ctrl+L` | Zone de saisie du chat | Ouvrir la fenêtre du contexte avec **Compacter le contexte** sélectionné. `Enter` lance le compactage, `Escape` revient à la zone de saisie |

> `Ctrl+L` reste `Ctrl` aussi sur macOS ; `⌘L` reste réservé à la barre d’adresse du navigateur.

## Fenêtres de commandes slash et de @mentions

| Raccourci | Contexte | Action |
|----------|---------|--------|
| `/` | Début du message | Ouvrir la palette des modèles de prompt et des skills. `/compact` compacte le contexte ; le texte qui suit indique à pi ce que le résumé doit conserver. `/reload` relance pi pour cette session |
| `@` | N’importe où dans le message | Ouvrir l’autocomplétion des fichiers et dossiers |
| `ArrowUp` / `ArrowDown` | Fenêtre ouverte | Parcourir la liste |
| `Enter` / `Tab` | Fenêtre ouverte | Insérer l’élément en surbrillance |
| `Escape` | Fenêtre ouverte | Fermer la fenêtre |

## Messages en file

Ces raccourcis fonctionnent tant que le panneau de la file est affiché et que la zone de saisie du chat est vide (ou que le focus est hors de tout champ de saisie).

| Raccourci | Action |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Passer d’un message en file à l’autre |
| `Enter` | Envoyer maintenant le message en file en surbrillance |
| `E` | Modifier le message en file en surbrillance |
| `Backspace` / `Delete` | Supprimer le message en surbrillance |
| `Escape` | Quitter la file et revenir à la zone de saisie |

## Affichage des entrées

Ces raccourcis fonctionnent quand le focus n’est **pas** dans un champ de saisie ou de texte. `t`, `o` et `p` ne fonctionnent que lorsque la [Vue d’activité](follow-work.md) est désactivée.

| Raccourci | Action |
|----------|--------|
| `a` | Activer ou désactiver la Vue d’activité |
| `t` | Afficher ou masquer la réflexion |
| `o` | Afficher ou masquer les outils |
| `p` | Afficher ou masquer les sorties des outils |

## Palettes, menus et feuilles

| Raccourci | Contexte | Action |
|----------|---------|--------|
| `Escape` | Toute la page | Fermer toute palette, menu ou feuille ouverte ; effacer la recherche dans le Plan |
| `⌘K` / `Ctrl+K` | Toute la page | Ouvrir la palette de la liste des sessions |
| `ArrowUp` / `ArrowDown` | Palette de la liste des sessions | Parcourir les résultats |
| `Enter` | Palette de la liste des sessions | Ouvrir la session sélectionnée (ou la première) |
| `ArrowUp` / `ArrowDown` | Fenêtre de sélection du modèle | Parcourir la liste des modèles |
| `Enter` | Fenêtre de sélection du modèle | Choisir le modèle en surbrillance |
| `ArrowUp` / `ArrowDown` | Fenêtre Dupliquer | Parcourir les messages |
| `Enter` | Fenêtre Dupliquer | Dupliquer à partir du message en surbrillance |
| `Tab` | Feuille plein écran | Faire défiler le focus dans la feuille |
| `Escape` | Feuille plein écran | Fermer la feuille |
