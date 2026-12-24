# Raccourcis clavier

## Page de session (`/session?id=...`)

Ouvrir pi-web (`/`) mène directement à votre session la plus récente ; ce sont donc les raccourcis que vous utilisez partout.

### Défilement de la page (style Vim)

Ces raccourcis fonctionnent lorsque le focus **n'est pas** dans un champ de saisie, une zone de texte ou un élément contenteditable.

| Raccourci | Action |
|----------|--------|
| `j` | Défiler vers le bas de 300px |
| `k` | Défiler vers le haut de 300px |
| `g g` | Aller en haut de la page |
| `G` (Shift+G) | Aller en bas de la page |
| `I` (Shift+I) | Placer le focus dans la zone de texte de saisie du chat |
| `Escape` | Retirer le focus du champ actif pour que la navigation j/k fonctionne |

### Barre latérale et navigation

| Raccourci | Contexte | Action |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Au niveau de la page | Afficher/masquer la barre latérale |
| `⌘K` / `Ctrl+K` | Au niveau de la page | Ouvrir la palette de la liste des sessions |
| `⌘T` / `Ctrl+T` | Au niveau de la page | Nouvelle session |
| `⌘/` / `Ctrl+/` | Au niveau de la page | Afficher la fenêtre modale des raccourcis clavier |
| `⌘,` / `Ctrl+,` | Au niveau de la page | Ouvrir les paramètres |
| `⌘⇧L` / `Ctrl+Shift+L` | Au niveau de la page | Passer au thème suivant (Dark → Light → Nord → Dracula → Custom) |
| `⌘⇧N` / `Ctrl+Shift+N` | Au niveau de la page | Afficher/masquer la barre latérale droite (bloc-notes, annotations, artefacts) |

> `⌘K` et `⌘T` sont aussi des raccourcis du navigateur (focus sur la barre d'adresse / nouvel onglet). Le navigateur peut les intercepter sauf si le focus se trouve dans un champ de saisie.

### Saisie du chat

| Raccourci | Contexte | Action |
|----------|---------|--------|
| `Enter` | Zone de texte du chat | Envoyer le message (oriente la réponse en cours si pi travaille encore) |
| `Shift+Enter` | Zone de texte du chat | Insérer un saut de ligne |
| `Shift+Tab` | Zone de texte du chat | Passer au niveau de réflexion suivant (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` / `Ctrl+L` | Zone de texte du chat | Ouvrir la fenêtre du sélecteur de modèle (tapez pour filtrer, Entrée pour sélectionner, le focus revient à la zone de texte) |

### Popups de commandes slash et de @mentions

| Raccourci | Contexte | Action |
|----------|---------|--------|
| `/` | Début du message | Ouvrir la palette des modèles de prompt / compétences |
| `@` | N'importe où dans le message | Ouvrir l'autocomplétion de fichiers et dossiers |
| `ArrowUp` / `ArrowDown` | Popup ouverte | Parcourir la liste |
| `Enter` / `Tab` | Popup ouverte | Insérer l'élément sélectionné |
| `Escape` | Popup ouverte | Fermer la popup |

### Messages en file d'attente

Ces raccourcis fonctionnent lorsque le panneau de file d'attente est affiché et que la zone de texte du chat est vide (ou que le focus est hors de tout champ de saisie).

| Raccourci | Action |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Se déplacer entre les messages en file d'attente |
| `Enter` | Envoyer maintenant le message en file d'attente sélectionné |
| `E` | Modifier le message en file d'attente sélectionné |
| `Backspace` / `Delete` | Supprimer le message sélectionné |
| `Escape` | Quitter la file d'attente et revenir à la zone de texte |

### Bascules de visibilité des entrées

| Raccourci | Contexte | Action |
|----------|---------|--------|
| `t` | Lorsque le focus **n'est pas** dans un champ de saisie/une zone de texte | Afficher/masquer les réflexions |
| `o` | Lorsque le focus **n'est pas** dans un champ de saisie/une zone de texte | Afficher/masquer les outils |
| `p` | Lorsque le focus **n'est pas** dans un champ de saisie/une zone de texte | Afficher/masquer les sorties d'outils |

### Palettes, menus et panneaux

| Raccourci | Contexte | Action |
|----------|---------|--------|
| `Escape` | Au niveau de la page | Fermer toute palette, tout menu ou panneau ouvert ; effacer la recherche du plan |
| `⌘K` / `Ctrl+K` | Au niveau de la page | Ouvrir la palette de la liste des sessions |
| `ArrowUp` / `ArrowDown` | Palette de la liste des sessions | Parcourir les résultats de sessions |
| `Enter` | Palette de la liste des sessions | Ouvrir la session sélectionnée (ou la première) |
| `ArrowUp` / `ArrowDown` | Fenêtre du sélecteur de modèle | Parcourir la liste des modèles |
| `Enter` | Fenêtre du sélecteur de modèle | Sélectionner le modèle mis en évidence |
| `ArrowUp` / `ArrowDown` | Fenêtre modale de fork | Parcourir les messages |
| `Enter` | Fenêtre modale de fork | Créer un fork à partir du message mis en évidence |
| `Tab` | Panneau plein écran | Faire cycler le focus dans le panneau |
| `Escape` | Panneau plein écran | Fermer le panneau |
