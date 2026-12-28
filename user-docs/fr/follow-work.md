# Voir ce que l'agent a fait

pi lit des fichiers, exécute des commandes et modifie du code avant de répondre. pi-web affiche chaque série de ces actions sur une seule ligne dans le chat, pour que la conversation reste facile à lire. Cliquez sur la ligne pour voir toutes les étapes.

![Une session dans pi-web : le chat au milieu avec une ligne pour le travail de l'agent, et ses 13 étapes dans un panneau à droite](../assets/media/session-dark.webp)

C'est la **vue d’activité**. Elle est activée par défaut.

## Lire la ligne

Une ligne comme *Ran 3 commands, read 2 files, edited 3 files · 13 steps · 1 failed* vous indique ce qui s'est passé et combien de temps cela a pris. Pendant que pi travaille, elle affiche l'étape en cours, un chronomètre et la dernière réflexion.

*1 failed* signifie qu'une étape a renvoyé une erreur, par exemple lors d'un lancement des tests. Les agents en corrigent souvent la cause dans les étapes suivantes, alors lisez la réponse en dessous avant de vous inquiéter.

## Ouvrir les étapes

Sur un ordinateur, les étapes s'ouvrent dans un panneau à droite. Sur un téléphone, elles s'ouvrent dans un volet. Cliquez sur une étape pour voir ses détails :

- Les **commandes**, avec leur sortie et leur code de retour
- Les **modifications**, sous forme de diff
- Les **fichiers** que pi a lus ou écrits
- Les **réflexions**, si le modèle les partage

![L'étape ouverte affiche la commande, sa sortie et le code de retour](../assets/media/steps-dark.webp)

Chaque étape a des boutons pour copier son lien, lui ajouter une étiquette et dupliquer la session à partir de là.

## Tout voir dans le chat

Appuyez sur `A`, ou cliquez sur **Activité** en haut de la session, pour désactiver la vue d’activité pour cette session. Les réflexions, les appels d'outils et leur sortie apparaissent alors directement dans le chat. Ces touches les affichent ou les masquent :

| Touche | Affiche ou masque |
|---|---|
| `T` | Les réflexions |
| `O` | Les appels d'outils |
| `P` | La sortie des outils |

Pour changer l'affichage au démarrage de chaque session, ouvrez **Paramètres → Affichage de session**.

## Ouvrir les fichiers créés par pi

L'onglet **Artefacts** à droite rassemble les fichiers que pi a écrits et les longs extraits de code du chat. Les fichiers Markdown, HTML et SVG ont un aperçu.

![L'onglet Artefacts affiche l'aperçu d'une page HTML créée par pi](../assets/media/artifacts-dark.webp)

- Par défaut, la liste n'affiche que les fichiers Markdown et HTML. Modifiez **Paramètres → Artefacts → Filtre d’inclusion** pour en voir d'autres.
- Les aperçus HTML et SVG s'exécutent dans un bac à sable et ne peuvent rien charger depuis Internet, une telle page y paraît donc incomplète.
- pi-web ne connaît que les changements qu'il a vus dans la conversation. Si une commande a modifié un fichier par la suite, le fichier sur le disque est plus récent.

## Prendre des notes

Le panneau de droite a deux autres onglets :

- **Bloc-notes** est une page de notes pour tout le projet.
- **Annotations** contient des commentaires sur un passage de texte. Sélectionnez du texte dans un message ou un fichier et choisissez **Annoter**. Vous pouvez envoyer toutes vos notes à pi en une fois.

## Être prévenu quand c'est terminé

**Paramètres → Notifications** active un son et une notification quand une réponse est prête. [Notifications sur un téléphone](phone.md#get-a-message-when-pi-is-done)
