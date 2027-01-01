# Utiliser un terminal dans le navigateur

pi-web dispose d’un vrai terminal, sous le chat. Servez-vous-en pour vérifier quelque chose vous-même, démarrer un serveur de développement ou saisir un mot de passe, sans quitter la page.

> **Toute personne qui peut utiliser votre pi-web peut utiliser le terminal,** avec vos droits sur cet ordinateur. Les limites que vous avez configurées dans pi ne s’y appliquent pas. [En savoir plus](security.md#the-terminal-and-commands)

## L’ouvrir

- **Sur un ordinateur ou une tablette en mode paysage :** cliquez sur le bouton **>_** en haut, ou appuyez sur `` Ctrl+` ``, y compris sur Mac.
- **Sur un téléphone ou une tablette en mode portrait :** choisissez **Terminal** dans le menu de la session (**⋯**). Il occupe tout l’écran.

Le premier shell démarre quand vous ouvrez le terminal, dans le dossier de la session. C’est le shell que vous utilisez d’habitude, ou PowerShell sous Windows.

| Pour | Faites ceci |
|---|---|
| Ouvrir un autre shell | Cliquez sur **+**. Jusqu’à 8 shells peuvent tourner en même temps |
| Agrandir le panneau en hauteur | Faites glisser son bord supérieur, ou cliquez sur **Pleine taille** |
| Masquer le panneau | Cliquez sur la flèche à droite ou, sur un téléphone, sur le **✕**. Les shells continuent de tourner |
| Arrêter un shell | Cliquez sur la corbeille, ou tapez `exit`. Sur un téléphone, **Arrêter le terminal** se trouve dans le menu **⋯** |

Le copier-coller fonctionne comme dans les autres terminaux. Sous Linux et Windows, `Ctrl+C` copie si du texte est sélectionné, et arrête le programme sinon.

Sur un écran tactile, il y a des touches supplémentaires pour Échap, Tab, Ctrl, Alt et les flèches, ainsi que des boutons pour copier et coller. Le bouton de copie affiche la sortie sous forme de texte, pour que vous puissiez en sélectionner une partie.

## Montrer quelque chose à pi

pi ne voit pas le terminal. Pour lui montrer quelque chose, sélectionnez le texte et choisissez **Ajouter au chat**. Le texte apparaît alors sous forme de citation dans le champ de message, et vous pouvez écrire votre question en dessous.

Pour exécuter une seule commande et avoir sa sortie dans le chat, tapez plutôt [`!` suivi de la commande](chat.md#run-a-command-yourself) dans le champ de message.

## Combien de temps un shell tourne

Un shell continue de tourner quand vous masquez le panneau, fermez la page ou perdez la connexion. Revenez plus tard, même depuis un autre appareil : il est toujours là, avec sa sortie la plus récente. Toutes les sessions d’un même dossier partagent leurs shells.

Un shell s’arrête quand

- vous l’arrêtez, ou tapez `exit`
- pi-web s’arrête, redémarre ou se met à jour. La [fenêtre de mise à jour](install.md#update) indique combien de shells sont ouverts
- vous désactivez le terminal

## Le désactiver

Le terminal est activé par défaut. Aucun shell ne démarre tant que personne n’en ouvre un. Pour le désactiver, ouvrez **Paramètres → Terminal**. Cela arrête aussi tous les shells ouverts.

Ce n’est pas un verrou : toute personne qui peut utiliser votre pi-web peut le réactiver.

## Bon à savoir

- Dans pi-web, le terminal ne fonctionne que sur l’ordinateur dont vous avez ouvert le pi-web. Une session sur [une autre machine](machines.md) n’y a pas de bouton de terminal. Le [site web piremotecontrol](remote-access.md#open-a-terminal-through-the-website) a ses propres terminaux pour les ordinateurs connectés.
- Ce que vous faites dans le terminal n’est pas enregistré dans une session.
- Dans ce terminal, pi fonctionne comme dans n’importe quel autre. [Passer du terminal au navigateur et inversement](terminal.md)
