# Utiliser un terminal dans le navigateur

pi-web dispose d’un vrai terminal, sous le chat. Servez-vous-en pour vérifier quelque chose vous-même, lancer un serveur de développement ou saisir un mot de passe, sans quitter la page.

> **Toute personne qui peut utiliser votre pi-web peut utiliser le terminal,** avec vos droits sur cet ordinateur. Les limites que vous configurez dans pi ne s’y appliquent pas. [En savoir plus](security.md#the-terminal-and-commands)

## L’ouvrir

- **Sur un ordinateur ou une tablette en mode paysage :** cliquez sur le bouton **>_** en haut, ou appuyez sur `` Ctrl+` ``, y compris sur un Mac.
- **Sur un téléphone ou une tablette en mode portrait :** choisissez **Terminal** dans le menu de la session (**⋯**). Il occupe tout l’écran.

Le premier shell démarre quand vous ouvrez le terminal, dans le dossier de la session. C’est le shell que vous utilisez d’habitude, ou PowerShell sous Windows.

| Pour | Faites ceci |
|---|---|
| Ouvrir un autre shell | Cliquez sur **+**. Jusqu’à 8 peuvent tourner en même temps |
| Agrandir le panneau en hauteur | Faites glisser son bord supérieur, ou cliquez sur **Pleine taille** |
| Masquer le panneau | Cliquez sur la flèche à droite, sur un téléphone sur **✕**. Les shells continuent de tourner |
| Arrêter un shell | Cliquez sur la corbeille, ou tapez `exit`. Sur un téléphone, **Arrêter le terminal** se trouve dans le menu **⋯** |

Le copier-coller fonctionne comme dans les autres terminaux. Sous Linux et Windows, `Ctrl+C` copie si du texte est sélectionné, et arrête le programme sinon.

Sur un écran tactile, il y a des touches supplémentaires pour Esc, Tab, Ctrl, Alt et les flèches, ainsi que des boutons pour copier et coller. Le bouton de copie affiche la sortie sous forme de texte, pour que vous puissiez en sélectionner une partie.

## Montrer quelque chose à pi

pi ne voit pas le terminal. Pour lui montrer quelque chose, sélectionnez le texte et choisissez **Ajouter au chat**. Il apparaît alors comme citation dans la zone de saisie, et vous pouvez écrire votre question en dessous.

Pour exécuter une seule commande et avoir sa sortie dans le chat, tapez plutôt [`!` suivi de la commande](chat.md#run-a-command-yourself) dans la zone de saisie.

## Combien de temps un shell tourne

Un shell continue de tourner quand vous masquez le panneau, fermez la page ou perdez la connexion. Revenez plus tard, même depuis un autre appareil : il est toujours là, avec sa dernière sortie. Toutes les sessions d’un même dossier partagent leurs shells.

Un shell s’arrête quand

- vous l’arrêtez, ou tapez `exit`
- vous désactivez le terminal
- pi-web s’arrête, redémarre ou se met à jour, sauf si le shell est conservé comme décrit ci-dessous

### Sous Linux, les shells continuent pendant le redémarrage de pi-web

À partir de la beta.63, vos shells et les programmes qu’ils contiennent continuent de tourner pendant que pi-web redémarre, se met à jour ou plante. La page s’y reconnecte. Il faut pour cela que pi-web tourne comme service systemd, tel que l’installateur le configure.

- Un shell que vous avez ouvert avec une version plus ancienne s’arrête quand même lors de la mise à jour vers la beta.63.
- `/pi-web stop` et la désinstallation arrêtent tous les shells. Ils s’arrêtent aussi si pi-web reste absent pendant 10 minutes, et quand l’ordinateur redémarre.
- Dans la beta.63, la [fenêtre de mise à jour](install.md#update) compte aussi les shells qui continuent. À partir de la beta.64, elle ne compte que ceux qui vont s’arrêter.

**Sur un Mac,** les shells continuent aussi à partir de la beta.65, mais pas dans tous les dossiers, comme Bureau ou Documents. [Ce qu’il faut savoir](install.md#on-a-mac-they-go-on-too)

Sous Windows et avec un pi-web que vous avez lancé à la main, tous les shells s’arrêtent avec pi-web.

## Le désactiver

Le terminal est activé par défaut. Aucun shell ne démarre tant que personne n’en ouvre un. Pour le désactiver, ouvrez **Paramètres → Terminal**. Cela arrête aussi tous les shells ouverts.

Ce n’est pas un verrou : toute personne qui peut utiliser votre pi-web peut le réactiver.

## Bon à savoir

- Dans pi-web, le terminal fonctionne uniquement sur l’ordinateur dont vous avez ouvert le pi-web. Une session sur [une autre machine](machines.md) n’y a pas de bouton de terminal. Le [site web piremotecontrol](remote-access.md#open-a-terminal-through-the-website) a ses propres terminaux pour les ordinateurs connectés.
- Ce que vous faites dans le terminal n’est pas enregistré dans une session.
- pi fonctionne dans ce terminal comme dans n’importe quel autre. [Passer du terminal au navigateur et inversement](terminal.md)
