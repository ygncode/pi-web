# Raccourcis clavier

## Page de session (`/session?id=...`)

L'ouverture de pi-web (`/`) mène directement à votre session la plus récente : ce sont donc les raccourcis que vous utilisez partout.

### Défilement de page (style Vim)

Ils fonctionnent lorsque le focus n'est **pas** dans un input, un textarea ou un élément contenteditable.

| Raccourci | Action |
|----------|--------|
| `j` | Défiler de 300px vers le bas |
| `k` | Défiler de 300px vers le haut |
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
| `⌘/` / `Ctrl+/` | Toute la page | Afficher la fenêtre modale des raccourcis clavier |
| `⌘,` / `Ctrl+,` | Toute la page | Ouvrir les paramètres |
| `⌘⇧L` / `Ctrl+Shift+L` | Toute la page | Passer au thème suivant (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → vos propres thèmes) |
| `⌘⇧N` / `Ctrl+Shift+N` | Toute la page | Afficher ou masquer la barre latérale droite (bloc-notes, annotations, artefacts) |

> `⌘K` et `⌘T` sont aussi des raccourcis du navigateur (focus sur la barre d'adresse / nouvel onglet). Le navigateur peut les intercepter, sauf si le focus se trouve dans un champ de texte.

### Zone de saisie du chat

| Raccourci | Contexte | Action |
|----------|---------|--------|
| `Enter` | Textarea du chat | Envoyer le message (mis en file d'attente si pi travaille encore) |
| `Ctrl+Enter` / `⌘Enter` | Textarea du chat | Orienter la réponse en cours avec ce message |
| `Shift+Enter` | Textarea du chat | Insérer un saut de ligne |
| `Shift+Tab` | Textarea du chat | Passer au niveau de réflexion suivant (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` / `Ctrl+L` | Textarea du chat | Ouvrir le sélecteur de modèle (tapez pour filtrer, Enter pour sélectionner, le focus revient au textarea) |

### Fenêtres contextuelles des commandes slash et des @mentions

| Raccourci | Contexte | Action |
|----------|---------|--------|
| `/` | Début du message | Ouvrir la palette des modèles de prompt / skills |
| `@` | N'importe où dans le message | Ouvrir l'autocomplétion des fichiers et dossiers |
| `ArrowUp` / `ArrowDown` | Fenêtre contextuelle ouverte | Parcourir la liste |
| `Enter` / `Tab` | Fenêtre contextuelle ouverte | Insérer l'élément en surbrillance |
| `Escape` | Fenêtre contextuelle ouverte | Fermer la fenêtre contextuelle |

### Messages en file d'attente

Ces raccourcis fonctionnent lorsque le panneau de la file d'attente est affiché et que le textarea du chat est vide (ou que le focus est en dehors de tout champ de saisie).

| Raccourci | Action |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Se déplacer entre les messages en file d'attente |
| `Enter` | Envoyer immédiatement le message en surbrillance |
| `E` | Modifier le message en surbrillance |
| `Backspace` / `Delete` | Supprimer le message en surbrillance |
| `Escape` | Quitter la file d'attente et revenir au textarea |

### Affichage des entrées

| Raccourci | Contexte | Action |
|----------|---------|--------|
| `t` | Lorsque le focus n'est **pas** dans un input/textarea | Afficher ou masquer la réflexion |
| `o` | Lorsque le focus n'est **pas** dans un input/textarea | Afficher ou masquer les outils |
| `p` | Lorsque le focus n'est **pas** dans un input/textarea | Afficher ou masquer les sorties des outils |

### Palettes, menus et panneaux

| Raccourci | Contexte | Action |
|----------|---------|--------|
| `Escape` | Toute la page | Fermer toute palette, tout menu ou tout panneau ouvert ; effacer la recherche dans le plan |
| `⌘K` / `Ctrl+K` | Toute la page | Ouvrir la palette de la liste des sessions |
| `ArrowUp` / `ArrowDown` | Palette de la liste des sessions | Parcourir les résultats |
| `Enter` | Palette de la liste des sessions | Ouvrir la session sélectionnée (ou la première) |
| `ArrowUp` / `ArrowDown` | Sélecteur de modèle | Parcourir la liste des modèles |
| `Enter` | Sélecteur de modèle | Sélectionner le modèle en surbrillance |
| `ArrowUp` / `ArrowDown` | Fenêtre modale de fork | Parcourir les messages |
| `Enter` | Fenêtre modale de fork | Créer un fork à partir du message en surbrillance |
| `Tab` | Panneau plein écran | Faire circuler le focus dans le panneau |
| `Escape` | Panneau plein écran | Fermer le panneau |
