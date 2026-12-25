# Raccourcis clavier

## Page de session (`/session?id=...`)

En ouvrant pi-web (`/`), vous accédez directement à votre session la plus récente : ces raccourcis vous servent donc partout.

### Défilement de la page (style Vim)

Ces raccourcis fonctionnent lorsque le focus n’est **pas** dans un champ de saisie, une zone de texte ou un élément contenteditable.

| Raccourci | Action |
|----------|--------|
| `j` | Faire défiler vers le bas de 300px |
| `k` | Faire défiler vers le haut de 300px |
| `g g` | Aller en haut de la page |
| `G` (Shift+G) | Aller en bas de la page |
| `I` (Shift+I) | Placer le focus dans la zone de texte de composition du chat |
| `Escape` | Retirer le focus du champ actif pour que la navigation avec j/k fonctionne |

### Barre latérale et navigation

| Raccourci | Contexte | Action |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Page | Afficher ou masquer la barre latérale |
| `⌘K` / `Ctrl+K` | Page | Ouvrir la palette de la liste des sessions |
| `⌘T` / `Ctrl+T` | Page | Nouvelle session |
| `⌘P` / `Ctrl+P` | Page | Ouvrir ou fermer la fenêtre de gestion des projets |
| `⌘/` / `Ctrl+/` | Page | Afficher la fenêtre des raccourcis clavier |
| `⌘,` / `Ctrl+,` | Page | Ouvrir les paramètres |
| `⌘⇧L` / `Ctrl+Shift+L` | Page | Passer au thème suivant (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → vos propres thèmes) |
| `⌘⇧N` / `Ctrl+Shift+N` | Page | Afficher ou masquer la barre latérale droite (bloc-notes, annotations, artefacts) |

> `⌘K` et `⌘T` sont également des raccourcis du navigateur (focus sur la barre d’adresse / nouvel onglet). Le navigateur peut les intercepter sauf si le focus se trouve dans un champ de texte.

### Zone de composition du chat

| Raccourci | Contexte | Action |
|----------|---------|--------|
| `Enter` | Zone de texte du chat | Envoyer le message (il est mis en file d’attente si pi est encore en train de travailler) |
| `Ctrl+Enter` / `⌘Enter` | Zone de texte du chat | Orienter la réponse en cours avec ce message |
| `Shift+Enter` | Zone de texte du chat | Insérer un saut de ligne |
| `Shift+Tab` | Zone de texte du chat | Passer au niveau de réflexion suivant (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` | Zone de texte du chat | Ouvrir la fenêtre de sélection du modèle (saisissez du texte pour filtrer, puis Enter pour sélectionner ; le focus revient à la zone de texte) |
| `Ctrl+L` | Zone de texte du chat | Ouvrir le menu contextuel avec **Compact context** sélectionné. `Enter` compacte le contexte, `Escape` revient à la zone de texte |

> `Ctrl+L` utilise `Ctrl` même sur macOS ; `⌘L` reste le raccourci du navigateur pour la barre d’adresse. Avant l’arrivée de la compaction, `Ctrl+L` était un second raccourci pour le sélecteur de modèle.

### Fenêtres de commandes slash et de mentions @

| Raccourci | Contexte | Action |
|----------|---------|--------|
| `/` | Début du message | Ouvrir la palette des modèles de prompt / compétences. `/compact` compacte le contexte ; le texte qui suit indique à pi ce que le résumé doit conserver |
| `@` | N’importe où dans le message | Ouvrir la saisie semi-automatique des fichiers et dossiers |
| `ArrowUp` / `ArrowDown` | Fenêtre ouverte | Parcourir la liste |
| `Enter` / `Tab` | Fenêtre ouverte | Insérer l’élément sélectionné |
| `Escape` | Fenêtre ouverte | Fermer la fenêtre |

### Messages en file d’attente

Ces raccourcis fonctionnent lorsque le panneau de la file d’attente est affiché et que la zone de texte du chat est vide (ou que le focus est hors de tout champ de saisie).

| Raccourci | Action |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Passer d’un message en file d’attente à l’autre |
| `Enter` | Envoyer immédiatement le message en file d’attente sélectionné |
| `E` | Modifier le message en file d’attente sélectionné |
| `Backspace` / `Delete` | Supprimer le message sélectionné |
| `Escape` | Quitter la file d’attente et revenir à la zone de texte |

### Affichage des entrées

| Raccourci | Contexte | Action |
|----------|---------|--------|
| `t` | Lorsque le focus n’est **pas** dans un champ de saisie ou une zone de texte | Afficher ou masquer la réflexion |
| `o` | Lorsque le focus n’est **pas** dans un champ de saisie ou une zone de texte | Afficher ou masquer les outils |
| `p` | Lorsque le focus n’est **pas** dans un champ de saisie ou une zone de texte | Afficher ou masquer les sorties des outils |

### Palettes, menus et panneaux

| Raccourci | Contexte | Action |
|----------|---------|--------|
| `Escape` | Page | Fermer toute palette, tout menu ou panneau ouvert ; effacer la recherche dans le plan |
| `⌘K` / `Ctrl+K` | Page | Ouvrir la palette de la liste des sessions |
| `ArrowUp` / `ArrowDown` | Palette de la liste des sessions | Parcourir les résultats des sessions |
| `Enter` | Palette de la liste des sessions | Ouvrir la session sélectionnée (ou la première) |
| `ArrowUp` / `ArrowDown` | Fenêtre de sélection du modèle | Parcourir la liste des modèles |
| `Enter` | Fenêtre de sélection du modèle | Sélectionner le modèle mis en évidence |
| `ArrowUp` / `ArrowDown` | Fenêtre de fork | Parcourir les messages |
| `Enter` | Fenêtre de fork | Créer un fork à partir du message mis en évidence |
| `Tab` | Panneau plein écran | Parcourir les éléments pouvant recevoir le focus dans le panneau |
| `Escape` | Panneau plein écran | Fermer le panneau |
