# Feuille de route

pi-web s’adresse à deux publics :

- **Les développeurs** — qui vivent dans le terminal, mais veulent poursuivre leurs sessions depuis un mobile, les confier à un serveur distant ou garder un œil sur les tâches de longue durée, où qu’ils soient.
- **Les non-développeurs** — qui veulent simplement une belle application d’IA qui fonctionne. Ouvrez-la, écrivez, profitez. Pas de terminal, pas de SSH, pas de confusion. Comme les outils d’IA les plus faciles à utiliser, mais avec le choix du modèle et la liberté de l’open source.

Voici ce qui arrive.

---

## Disponible (déjà livré)

Tout ce qui figure dans [le tableau des fonctionnalités](README.md#what-you-can-do-with-pi-web) est disponible dès aujourd’hui.

Fonctionnalités autrefois prévues dans cette feuille de route et désormais disponibles :

| Fonctionnalité | Ce qu’elle fait |
|---|---|
| **Pilotage / file d’attente** ([#46](https://github.com/ygncode/pi-web/issues/46)) | Envoyer des instructions complémentaires pendant que pi est toujours en cours d’exécution, ou mettre des messages en file d’attente pour le tour suivant. |
| **Planificateur** ([#44](https://github.com/ygncode/pi-web/issues/44)) | Programmer l’exécution automatique de prompts — réunions quotidiennes, résumés matinaux, tâches récurrentes — depuis la page `/schedules`. |
| **Paramètres d’affichage par défaut configurables** ([#48](https://github.com/ygncode/pi-web/issues/48)) | Définir la visibilité souhaitée pour la réflexion, les outils et leurs sorties dans toutes les sessions. |
| **Diff Git** (partie de [#47](https://github.com/ygncode/pi-web/issues/47)) | Consulter les modifications non validées de l’arbre de travail dans la fenêtre modale de diff de session, avec des commentaires de révision. |
| **`/compact`** ([#41](https://github.com/ygncode/pi-web/issues/41)) | Compacter une longue conversation depuis l’infobulle du contexte ou en saisissant `/compact`, sans terminal. |

---

## À venir

| # | Fonctionnalité | Ce qu’elle fait |
|---|---|---|
| [#50](https://github.com/ygncode/pi-web/issues/50) | **Bots Telegram et Discord** | Discuter avec pi via Telegram ou Discord — idéal pour les workflows d’assistant personnel en déplacement. |
| [#49](https://github.com/ygncode/pi-web/issues/49) | **Aperçu de l’utilisation** | Suivi des tokens entre les sessions, estimation des coûts et analyses — au-delà du détail par session accessible dans le menu de session. |

---

## Prévu

| # | Fonctionnalité | Ce qu’elle fait |
|---|---|---|
| [#47](https://github.com/ygncode/pi-web/issues/47) | **Explorateur de fichiers** | Parcourir directement l’arborescence des fichiers du projet dans pi-web. En option, pour ne pas vous encombrer. |
| [#43](https://github.com/ygncode/pi-web/issues/43) | **Raccourcis personnalisables** | Réattribuer chaque raccourci clavier selon vos habitudes. |

---

## Vision

L’objectif à long terme : pi-web doit être **l’interface de pi** — pour tout le monde.

- **Les non-développeurs** l’ouvrent comme n’importe quelle autre application. Choisissez un modèle. Écrivez. C’est tout. Plus jamais de ligne de commande.
- **Les développeurs** bénéficient d’une intégration poussée — transfert à distance, tableaux de bord multi-sessions, navigation tenant compte de Git, bots de messagerie.
- **Tout le monde** profite de la liberté de choisir ses modèles, de la transparence de l’open source et d’une interface soignée à chaque étape.

---

> 💡 Une idée ? [Ouvrez une issue](https://github.com/ygncode/pi-web/issues/new) ou participez à la discussion.
