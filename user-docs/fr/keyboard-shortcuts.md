# Raccourcis clavier

`⌘/` ou `Ctrl+/` affiche les principaux raccourcis directement dans pi-web. Cette page les répertorie tous. Il n’est pas encore possible de les modifier ; c’est [prévu](roadmap.md).

## Défilement de la page (façon vim)

Ces raccourcis fonctionnent quand le focus n’est **pas** dans un input, un textarea ou un élément contenteditable.

| Raccourci | Action |
|----------|--------|
| `j` | Descendre de 300px |
| `k` | Monter de 300px |
| `g g` | Aller en haut de la page |
| `G` (Shift+G) | Aller en bas de la page |
| `I` (Shift+I) | Placer le focus dans la zone de saisie du chat |
| `Escape` | Quitter le champ actif pour que la navigation avec j/k fonctionne |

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
| `⌘⇧N` / `Ctrl+Shift+N` | Toute la page | Afficher ou masquer la barre latérale droite (bloc-notes, annotations, artefacts) |

> Certains navigateurs gardent `⌘T` et `⌘K` pour eux.

## Zone de saisie du chat

| Raccourci | Contexte | Action |
|----------|---------|--------|
| `Enter` | Zone de saisie | Envoyer le message (il est mis en file si pi travaille encore). Sur un téléphone ou une tablette, passe à la ligne |
| `Ctrl+Enter` / `⌘Enter` | Zone de saisie | Réorienter la réponse en cours avec ce message |
| `Shift+Enter` | Zone de saisie | Insérer un saut de ligne |
| `Shift+Tab` | Zone de saisie | Passer au niveau de réflexion suivant (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` | Zone de saisie | Ouvrir le sélecteur de modèle (tapez pour filtrer, Enter pour choisir, le focus revient à la zone de saisie) |
| `Ctrl+L` | Zone de saisie | Ouvrir la fenêtre du contexte avec **Compacter le contexte** sélectionné. `Enter` compacte, `Escape` revient à la zone de saisie |

> Sur macOS aussi, `Ctrl+L` se fait avec `Ctrl` ; `⌘L` reste la barre d’adresse du navigateur.

## Menus des commandes slash et des @mentions

| Raccourci | Contexte | Action |
|----------|---------|--------|
| `/` | Début du message | Ouvrir la palette des modèles de prompt et des skills. `/compact` compacte le contexte ; le texte qui suit indique à pi ce que le résumé doit conserver |
| `@` | N’importe où dans le message | Ouvrir l’autocomplétion des fichiers et des dossiers |
| `ArrowUp` / `ArrowDown` | Menu ouvert | Parcourir la liste |
| `Enter` / `Tab` | Menu ouvert | Insérer l’élément en surbrillance |
| `Escape` | Menu ouvert | Fermer le menu |

## Messages en file

Ces raccourcis fonctionnent quand le panneau de la file est affiché et que la zone de saisie du chat est vide (ou que le focus n’est dans aucun champ).

| Raccourci | Action |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Passer d’un message en file à l’autre |
| `Enter` | Envoyer tout de suite le message en surbrillance |
| `E` | Modifier le message en surbrillance |
| `Backspace` / `Delete` | Supprimer le message en surbrillance |
| `Escape` | Quitter la file et revenir à la zone de saisie |

## Affichage des entrées

Ces raccourcis fonctionnent quand le focus n’est **pas** dans un champ de saisie ou de texte. `t`, `o` et `p` ne fonctionnent que si la [vue d’activité](follow-work.md) est désactivée.

| Raccourci | Action |
|----------|--------|
| `a` | Activer ou désactiver la vue d’activité |
| `t` | Afficher ou masquer la réflexion |
| `o` | Afficher ou masquer les outils |
| `p` | Afficher ou masquer les sorties des outils |

## Palettes, menus et panneaux

| Raccourci | Contexte | Action |
|----------|---------|--------|
| `Escape` | Toute la page | Fermer la palette, le menu ou le panneau ouvert ; effacer la recherche du plan |
| `⌘K` / `Ctrl+K` | Toute la page | Ouvrir la palette de la liste des sessions |
| `ArrowUp` / `ArrowDown` | Palette des sessions | Parcourir les résultats |
| `Enter` | Palette des sessions | Ouvrir la session sélectionnée (ou la première) |
| `ArrowUp` / `ArrowDown` | Sélecteur de modèle | Parcourir la liste des modèles |
| `Enter` | Sélecteur de modèle | Choisir le modèle en surbrillance |
| `ArrowUp` / `ArrowDown` | Fenêtre Dupliquer | Parcourir les messages |
| `Enter` | Fenêtre Dupliquer | Dupliquer à partir du message en surbrillance |
| `Tab` | Panneau plein écran | Faire circuler le focus dans le panneau |
| `Escape` | Panneau plein écran | Fermer le panneau |
