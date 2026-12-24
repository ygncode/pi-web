# Raccourcis clavier

## Page de session (`/session?id=...`)

L'ouverture de pi-web (`/`) mène directement à votre session la plus récente ; ce sont donc les raccourcis que vous utilisez partout.

### Défilement de la page (style vim)

Ces raccourcis fonctionnent lorsque le focus n'est **pas** dans un champ de saisie, une zone de texte ou un élément contenteditable.

| Raccourci | Action |
|----------|--------|
| `j` | Défiler de 300px vers le bas |
| `k` | Défiler de 300px vers le haut |
| `g g` | Aller en haut de la page |
| `G` (Shift+G) | Aller en bas de la page |
| `I` (Shift+I) | Placer le focus dans la zone de texte du chat |
| `Escape` | Retirer le focus du champ actif pour que la navigation j/k fonctionne |

### Barre latérale et navigation

| Raccourci | Contexte | Action |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Toute la page | Afficher/masquer la barre latérale |
| `⌘K` / `Ctrl+K` | Toute la page | Ouvrir la palette de la liste des sessions |
| `⌘T` / `Ctrl+T` | Toute la page | Nouvelle session |
| `⌘/` / `Ctrl+/` | Toute la page | Afficher la fenêtre des raccourcis clavier |
| `⌘,` / `Ctrl+,` | Toute la page | Ouvrir les paramètres |
| `⌘⇧L` / `Ctrl+Shift+L` | Toute la page | Passer au thème suivant (Dark → Light → Nord → Dracula → Custom) |
| `⌘⇧N` / `Ctrl+Shift+N` | Toute la page | Afficher/masquer la barre latérale droite (bloc-notes, annotations, artefacts) |

> `⌘K` et `⌘T` sont aussi des raccourcis du navigateur (focus sur la barre d'adresse / nouvel onglet). Le navigateur peut les intercepter, sauf si le focus se trouve dans un champ de saisie de texte.

### Zone de saisie du chat

| Raccourci | Contexte | Action |
|----------|---------|--------|
| `Enter` | Zone de texte du chat | Envoyer le message (le met en file d'attente si pi travaille encore) |
| `Ctrl+Enter` / `⌘Enter` | Zone de texte du chat | Réorienter la réponse en cours avec ce message |
| `Shift+Enter` | Zone de texte du chat | Insérer un saut de ligne |
| `Shift+Tab` | Zone de texte du chat | Passer au niveau de réflexion suivant (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` / `Ctrl+L` | Zone de texte du chat | Ouvrir la fenêtre de sélection du modèle (saisir pour filtrer, Enter pour sélectionner, le focus revient à la zone de texte) |

### Fenêtres contextuelles des commandes slash et des @mentions

| Raccourci | Contexte | Action |
|----------|---------|--------|
| `/` | Début du message | Ouvrir la palette des modèles de prompt / skills |
| `@` | N'importe où dans le message | Ouvrir l'autocomplétion des fichiers et dossiers |
| `ArrowUp` / `ArrowDown` | Fenêtre contextuelle ouverte | Naviguer dans la liste |
| `Enter` / `Tab` | Fenêtre contextuelle ouverte | Insérer l'élément en surbrillance |
| `Escape` | Fenêtre contextuelle ouverte | Fermer la fenêtre contextuelle |

### Messages en file d'attente

Ces raccourcis fonctionnent lorsque le panneau de file d'attente est affiché et que la zone de texte du chat est vide (ou que le focus est en dehors de tout champ de saisie).

| Raccourci | Action |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Se déplacer entre les messages en file d'attente |
| `Enter` | Envoyer immédiatement le message en surbrillance |
| `E` | Modifier le message en surbrillance |
| `Backspace` / `Delete` | Supprimer le message en surbrillance |
| `Escape` | Quitter la file d'attente et revenir à la zone de texte |

### Affichage des entrées

| Raccourci | Contexte | Action |
|----------|---------|--------|
| `t` | Lorsque le focus n'est **pas** dans un champ de saisie ou une zone de texte | Afficher/masquer la réflexion |
| `o` | Lorsque le focus n'est **pas** dans un champ de saisie ou une zone de texte | Afficher/masquer les outils |
| `p` | Lorsque le focus n'est **pas** dans un champ de saisie ou une zone de texte | Afficher/masquer les sorties des outils |

### Palettes, menus et panneaux

| Raccourci | Contexte | Action |
|----------|---------|--------|
| `Escape` | Toute la page | Fermer toute palette, tout menu ou tout panneau ouvert ; effacer la recherche dans le plan |
| `⌘K` / `Ctrl+K` | Toute la page | Ouvrir la palette de la liste des sessions |
| `ArrowUp` / `ArrowDown` | Palette de la liste des sessions | Naviguer dans les sessions trouvées |
| `Enter` | Palette de la liste des sessions | Ouvrir la session sélectionnée (ou la première) |
| `ArrowUp` / `ArrowDown` | Fenêtre de sélection du modèle | Naviguer dans la liste des modèles |
| `Enter` | Fenêtre de sélection du modèle | Sélectionner le modèle en surbrillance |
| `ArrowUp` / `ArrowDown` | Fenêtre de fork | Naviguer dans les messages |
| `Enter` | Fenêtre de fork | Créer un fork à partir du message en surbrillance |
| `Tab` | Panneau plein écran | Faire circuler le focus dans le panneau |
| `Escape` | Panneau plein écran | Fermer le panneau |
