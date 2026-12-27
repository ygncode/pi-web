# Raccourcis clavier

## Page de session (`/session?id=...`)

L'ouverture de pi-web (`/`) mène directement à votre session la plus récente, ce sont donc les raccourcis que vous utilisez partout.

### Défilement de la page (style Vim)

Ils fonctionnent lorsque le focus n'est **pas** dans un champ de saisie, une zone de texte ou un élément contenteditable.

| Raccourci | Action |
|----------|--------|
| `j` | Faire défiler de 300px vers le bas |
| `k` | Faire défiler de 300px vers le haut |
| `g g` | Aller en haut de la page |
| `G` (Shift+G) | Aller en bas de la page |
| `I` (Shift+I) | Placer le focus sur la zone de saisie du chat |
| `Escape` | Retirer le focus du champ actif pour que la navigation j/k fonctionne |

### Barre latérale et navigation

| Raccourci | Contexte | Action |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Toute la page | Afficher ou masquer la barre latérale |
| `⌘K` / `Ctrl+K` | Toute la page | Ouvrir la palette de la liste des sessions |
| `⌘T` / `Ctrl+T` | Toute la page | Nouvelle session |
| `⌘P` / `Ctrl+P` | Toute la page | Ouvrir ou fermer la boîte de dialogue de gestion des projets |
| `⌘/` / `Ctrl+/` | Toute la page | Afficher la fenêtre des raccourcis clavier |
| `⌘,` / `Ctrl+,` | Toute la page | Ouvrir les paramètres |
| `⌘⇧L` / `Ctrl+Shift+L` | Toute la page | Passer au thème suivant (Sombre → Clair → Nord → Dracula → Noël 2026 → Nouvel An 2027 → Personnalisé → vos propres thèmes) |
| `⌘⇧N` / `Ctrl+Shift+N` | Toute la page | Afficher ou masquer la barre latérale droite (bloc-notes, annotations, artefacts) |

> `⌘K` et `⌘T` sont aussi des raccourcis du navigateur (focus sur la barre d'adresse / nouvel onglet). Le navigateur peut les intercepter, sauf si le focus est dans un champ de texte.

### Zone de saisie du chat

| Raccourci | Contexte | Action |
|----------|---------|--------|
| `Enter` | Zone de texte du chat | Envoyer le message (le met en file d'attente si pi travaille encore) |
| `Ctrl+Enter` / `⌘Enter` | Zone de texte du chat | Réorienter la réponse en cours avec ce message |
| `Shift+Enter` | Zone de texte du chat | Insérer un saut de ligne |
| `Shift+Tab` | Zone de texte du chat | Passer au niveau de réflexion suivant (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` | Zone de texte du chat | Ouvrir la fenêtre de sélection du modèle (saisir pour filtrer, Enter pour sélectionner, le focus revient à la zone de texte) |
| `Ctrl+L` | Zone de texte du chat | Ouvrir le popover de contexte avec **Compacter le contexte** sélectionné. `Enter` compacte, `Escape` revient à la zone de texte |

> `Ctrl+L` utilise aussi `Ctrl` sur macOS ; `⌘L` reste réservé à la barre d'adresse du navigateur. Avant l'arrivée de la compaction, `Ctrl+L` était un second raccourci pour le sélecteur de modèle.

### Fenêtres des commandes slash et des mentions @

| Raccourci | Contexte | Action |
|----------|---------|--------|
| `/` | Début du message | Ouvrir la palette des modèles de prompt / skills. `/compact` compacte le contexte ; le texte qui suit indique à pi ce que le résumé doit conserver |
| `@` | N'importe où dans le message | Ouvrir l'autocomplétion des fichiers et dossiers |
| `ArrowUp` / `ArrowDown` | Fenêtre ouverte | Parcourir la liste |
| `Enter` / `Tab` | Fenêtre ouverte | Insérer l'élément en surbrillance |
| `Escape` | Fenêtre ouverte | Fermer la fenêtre |

### Messages en file d'attente

Ils fonctionnent lorsque le panneau de la file d'attente est affiché et que la zone de texte du chat est vide (ou que le focus est en dehors de tout champ de saisie).

| Raccourci | Action |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Passer d'un message en attente à l'autre |
| `Enter` | Envoyer immédiatement le message en attente en surbrillance |
| `E` | Modifier le message en attente en surbrillance |
| `Backspace` / `Delete` | Supprimer le message en surbrillance |
| `Escape` | Quitter la file d'attente et revenir à la zone de texte |

### Affichage des entrées

`t`, `o` et `p` ne fonctionnent que lorsque la vue d'activité est désactivée.

| Raccourci | Contexte | Action |
|----------|---------|--------|
| `a` | Lorsque le focus n'est **pas** dans un champ de saisie ou une zone de texte | Activer ou désactiver la vue d'activité |
| `t` | Lorsque le focus n'est **pas** dans un champ de saisie ou une zone de texte | Afficher ou masquer la réflexion |
| `o` | Lorsque le focus n'est **pas** dans un champ de saisie ou une zone de texte | Afficher ou masquer les outils |
| `p` | Lorsque le focus n'est **pas** dans un champ de saisie ou une zone de texte | Afficher ou masquer les sorties des outils |

### Palettes, menus et panneaux

| Raccourci | Contexte | Action |
|----------|---------|--------|
| `Escape` | Toute la page | Fermer toute palette, tout menu ou tout panneau ouvert ; effacer la recherche dans le plan |
| `⌘K` / `Ctrl+K` | Toute la page | Ouvrir la palette de la liste des sessions |
| `ArrowUp` / `ArrowDown` | Palette de la liste des sessions | Parcourir les sessions trouvées |
| `Enter` | Palette de la liste des sessions | Ouvrir la session sélectionnée (ou la première) |
| `ArrowUp` / `ArrowDown` | Fenêtre de sélection du modèle | Parcourir la liste des modèles |
| `Enter` | Fenêtre de sélection du modèle | Sélectionner le modèle en surbrillance |
| `ArrowUp` / `ArrowDown` | Fenêtre de fork | Parcourir les messages |
| `Enter` | Fenêtre de fork | Créer un fork à partir du message en surbrillance |
| `Tab` | Panneau plein écran | Faire circuler le focus dans le panneau |
| `Escape` | Panneau plein écran | Fermer le panneau |
