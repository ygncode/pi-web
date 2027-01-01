# Lancer pi à heures fixes

Une planification envoie un prompt à pi à des moments définis, par exemple du lundi au vendredi à sept heures. Chaque exécution est une nouvelle session que vous pouvez ouvrir, lire et poursuivre comme n’importe quelle autre.

![Trois planifications avec leurs horaires et la prochaine exécution, et des boutons pour lancer, suspendre et modifier chacune](../assets/media/schedules-dark.webp)

## Créer une planification

1. Choisissez **Planifications** dans le menu de la session (**⋯**), puis **Nouvelle planification**.
2. Donnez-lui un nom et rédigez les instructions pour pi.
3. Choisissez le dossier du projet. Sans dossier, pi travaille dans votre dossier personnel.
4. Choisissez la fréquence et le fuseau horaire.

Vous pouvez aussi choisir un modèle et un niveau de réflexion pour les exécutions.

| Fréquence | Moment de l’exécution |
|---|---|
| Toutes les heures, Quotidienne, Jours ouvrés, Hebdomadaire | À la minute ou à l’heure que vous choisissez |
| Personnalisée (cron) | Selon une expression cron à cinq champs, comme `0 9 1 * *` pour 9 h le premier de chaque mois |
| Manuel uniquement | Quand vous cliquez sur **Exécuter maintenant** |

## Rédiger des instructions qui se suffisent à elles-mêmes

Chaque exécution démarre sans aucun souvenir de la précédente. Dites tout ce dont pi a besoin :

- Fonctionne : *Lis calendar.md et tasks.md. Dis-moi ce qui compte aujourd’hui, en cinq lignes.*
- Ne fonctionne pas : *Fais la même chose qu’hier.*

Pour conserver une information d’une exécution à l’autre, demandez à pi de l’écrire dans un fichier et de lire ce fichier au début.

## Voir ce qui s’est passé

**Exécutions**, sur une planification, affiche la liste de ses exécutions, avec un lien vers chaque session. Si une exécution n’a pas pu démarrer, la raison y figure aussi. Si les [notifications](phone.md#get-a-message-when-pi-is-done) sont activées, vous en recevez une quand une exécution planifiée est terminée, même pendant que vous utilisez pi-web.

## Bon à savoir

- **pi-web doit être en cours d’exécution à ce moment-là.** Si l’ordinateur est éteint ou si pi-web est arrêté, l’exécution est sautée. Si l’ordinateur est seulement en veille, l’exécution démarre en retard, à son réveil.
- Une exécution planifiée peut faire tout ce que pi peut faire dans ce dossier, et personne ne la surveille. Confiez-lui des tâches qui peuvent être répétées sans risque.
- Une exécution planifiée peut confier du travail à d’autres sessions. [Une session en gère d’autres](manage-sessions.md)
- Avec plusieurs machines, une planification appartient à la machine sur laquelle vous la créez et s’y exécute. La page Planifications affiche celles de toutes les machines.

## Demander à pi de le faire

Dans n’importe quelle session, vous pouvez dire :

> Ajoute une planification à 2 h, heure de Singapour, qui vérifie la sauvegarde.

pi la crée avec [pi-web-ctl](pi-web-ctl.md).
