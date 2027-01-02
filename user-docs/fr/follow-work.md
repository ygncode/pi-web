# Voir ce que l’agent a fait

pi lit des fichiers, lance des commandes et modifie du code avant de répondre. pi-web affiche chaque run de ce travail sur une seule ligne dans le chat, pour que la conversation reste facile à lire. Cliquez sur la ligne pour voir toutes les étapes.

![Une session dans pi-web : le chat au milieu avec une ligne pour le travail de l’agent, et ses 13 étapes dans un panneau à droite](../assets/media/session-dark.webp)

C’est la **vue d’activité**. Elle est activée par défaut.

## Lire la ligne

Une ligne telle que *3 commandes lancées, 2 fichiers lus, 3 fichiers modifiés · 13 étapes · 1 échec* vous indique ce qui s’est passé et combien de temps cela a pris. Pendant que pi travaille, elle montre l’étape en cours, un chronomètre et la dernière réflexion. Une petite icône d’image signifie qu’au moins une étape contient une image, par exemple une capture d’écran que pi a regardée.

*1 échec* signifie qu’une étape a renvoyé une erreur, par exemple un lancement de tests. Les agents corrigent souvent la cause dans les étapes suivantes : lisez donc la réponse en dessous avant de vous inquiéter.

## Ouvrir les étapes

Sur un ordinateur, les étapes s’ouvrent dans un panneau à droite. Sur un téléphone, elles s’ouvrent dans un volet. Cliquez sur une étape pour voir ses détails :

- Les **commandes**, avec leur sortie et leur code de retour
- Les **modifications**, sous forme de diff
- Les **fichiers** que pi a lus ou écrits, images comprises. Dans une longue session, une image se charge quand vous ouvrez son étape
- Les **réflexions**, si le modèle les communique

![L’étape ouverte montre la commande, sa sortie et le code de retour](../assets/media/steps-dark.webp)

Chaque étape a des boutons pour copier un lien vers elle, lui donner une étiquette et dupliquer la session à partir de là.

## Tout voir dans le chat

Appuyez sur `A`, ou cliquez sur **Activité** en haut de la session, pour désactiver la vue d’activité pour cette session. Les réflexions, les appels d’outils et leur sortie sont alors directement dans le chat. Ces touches les affichent et les masquent :

| Touche | Affiche ou masque |
|---|---|
| `T` | Les réflexions |
| `O` | Les appels d’outils |
| `P` | La sortie des outils |

Pour changer l’affichage de départ de toutes les sessions, ouvrez **Paramètres → Affichage de session**.

## Ouvrir les fichiers créés par pi

Les images, vidéos et sons que pi crée ou mentionne s’affichent dans le chat, où qu’ils se trouvent sur l’ordinateur. Appuyez sur une image pour l’agrandir, et passez à la suivante avec les boutons, les touches fléchées ou un balayage. Une page web ou un document Markdown s’affiche sous forme de carte qui ouvre son aperçu.

Les images venant du web ne se chargent pas toutes seules, car leur serveur verrait que vous avez lu le message. Ce sont des liens.

L’onglet **Artefacts**, à droite, rassemble les fichiers que pi a écrits et les longs morceaux de code du chat. Les fichiers Markdown, HTML et SVG ont un aperçu, et vous pouvez passer au code source. Une page HTML fonctionne avec les fichiers placés à côté d’elle, comme ses images, ses styles et ses scripts. Elle ne peut pas accéder à pi-web. Si vous laissez une page ouverte longtemps, par exemple pendant que l’ordinateur est en veille, elle peut perdre l’accès à ses fichiers. Une ligne au-dessus l’indique alors, avec un bouton pour la rouvrir.

Pour une session sur [une autre machine](machines.md), les fichiers ne s’affichent dans le chat que si cette machine a la version beta.63 ou plus récente.

![L’onglet Artefacts montre l’aperçu d’une page HTML créée par pi](../assets/media/artifacts-dark.webp)

- Par défaut, la liste n’affiche que les fichiers Markdown et HTML. Modifiez **Paramètres → Artefacts → Filtre d’inclusion** pour en voir d’autres.
- Les aperçus HTML et SVG s’exécutent dans un bac à sable et ne peuvent rien charger depuis internet : une page qui en a besoin y paraît donc incomplète.
- pi-web ne connaît que les changements qu’il a vus dans la conversation. Si une commande a modifié un fichier ensuite, le fichier sur le disque est plus récent.

## Parcourir les fichiers d’un projet

L’onglet **Fichiers**, à droite, montre les fichiers du dossier de la session, sur la machine de la session. Vous pouvez y lire, modifier, créer, renommer et supprimer des fichiers.

- **Tous les fichiers** est une arborescence : un clic ouvre ou ferme un dossier sur place. Les touches fléchées fonctionnent aussi : droite ouvre un dossier, gauche le ferme. La recherche porte sur les noms et les chemins, pas sur le contenu des fichiers.
- Un fichier texte s’affiche avec des numéros de ligne et des couleurs. Un fichier Markdown s’ouvre en **Aperçu** ; **Code** montre son texte.
- Les fichiers ignorés par git sont masqués. Activez **Afficher les fichiers ignorés** pour les voir.
- **Modifications** liste ce qui n’est pas encore commité dans ce dossier, en séparant **Indexé** et **Non indexé**. Un fichier que vous avez à nouveau modifié après l’avoir indexé figure dans les deux. **Examiner le diff** ouvre le [diff](review-changes.md), qui couvre tout le dépôt.
- Sous **Modifications**, **Modifié dans cette session** signale les fichiers que pi a changés avec ses outils d’écriture et de modification. Les fichiers changés par une commande ne sont pas signalés.
- Seul le texte jusqu’à 1 MB est affiché. Les liens vers d’autres fichiers ou dossiers ne peuvent pas être ouverts.
- Les fichiers qui contiennent habituellement des secrets, comme `.env` ou `id_rsa`, sont listés mais pas affichés. Cela se base sur le nom : un mot de passe dans un fichier ordinaire est affiché. Le [diff](review-changes.md) ne masque pas ces fichiers : il montre un nouveau `.env` que git n’ignore pas.
- Les fichiers dans lesquels pi et pi-web conservent leurs propres données de connexion ne sont affichés ni ici ni dans le diff. [Ce que cela signifie](security.md#what-pi-web-does-to-protect-you)

La liste ne suit pas les changements d’elle-même. Utilisez le bouton d’actualisation. Pour une session sur [une autre machine](machines.md), cette machine doit avoir la version beta.51 ou plus récente pour afficher les fichiers, et beta.53 ou plus récente pour les modifier. L’arborescence, le nouvel éditeur, les deux listes sous **Modifications** et le signalement sont arrivés avec la version beta.65.

### Modifier un fichier texte

Ouvrez le fichier et choisissez **Modifier**. **Enregistrer**, ou `⌘S` / `Ctrl+S`, écrit vos changements sur le disque. **Modifications** montre d’abord ce que vous avez changé et, pour un fichier Markdown, **Aperçu** montre le résultat. La modification est activée par défaut. Pour la désactiver sur une machine, ouvrez ses paramètres et désactivez **Autoriser la modification dans Fichiers** sous **Autres options de la machine**.

- Vous pouvez modifier les fichiers texte existants jusqu’à 1 MiB situés dans le dossier de la session. Les fichiers pouvant contenir des secrets, les métadonnées Git et les liens ne sont pas modifiables.
- Les brouillons non enregistrés restent dans le même onglet du navigateur, même après un rechargement. Vous les trouvez sous **Brouillons non enregistrés**, même si un fichier a été supprimé. Vous pouvez copier votre texte si le fichier ne peut plus être enregistré ici.
- Si quelqu’un a changé le fichier sur le disque, pi-web conserve votre brouillon. Choisissez **Voir la version du disque** pour voir ce qui a changé. **Écraser la version du disque** remplace cette version par votre brouillon.
- `Tab` ajoute un retrait. Pour sortir du texte au clavier, appuyez sur `Esc` puis sur `Tab`. Deux appuis sur `Esc` ferment l’éditeur et conservent votre brouillon. **Annuler** le jette, après vous avoir demandé confirmation.
- Au-dessus du texte, vous choisissez des espaces ou des tabulations, et si les longues lignes passent à la ligne. Le navigateur retient les deux.

### Créer, renommer et supprimer

**Gérer**, à côté du nom du dossier ou du fichier, propose **Nouveau fichier**, **Nouveau dossier**, **Renommer** et **Supprimer**. Dans la liste, il concerne le dernier dossier que vous avez ouvert.

- La suppression est définitive et demande d’abord confirmation. Seuls les dossiers vides peuvent être supprimés.
- La machine doit avoir la version beta.56 ou plus récente. **Autoriser la modification dans Fichiers** désactive aussi ces actions.

## Prendre des notes

Le panneau de droite a aussi deux onglets pour les notes :

- **Bloc-notes** est une page de notes pour tout le projet. `Escape` affiche l’aperçu, et `i` dans l’aperçu revient au texte.
- **Annotations** regroupe des commentaires sur des passages de texte. Sélectionnez du texte dans un message ou un fichier et choisissez **Annoter**. Vous pouvez envoyer toutes vos notes à pi en une fois. Si une note ne peut pas être enregistrée, elle reste dans la liste avec un bouton **Réessayer** jusqu’à ce que vous fermiez l’onglet.

## Être prévenu quand c’est terminé

**Paramètres → Notifications** active un son et une notification quand une réponse est prête. Si vous regardez la session qui vient de se terminer, vous entendez le son sans recevoir de notification. [Les notifications sur un téléphone](phone.md#get-a-message-when-pi-is-done)
