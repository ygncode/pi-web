# Utiliser pi sur votre téléphone

Vous pouvez lire et poursuivre vos sessions pi depuis un téléphone ou une tablette. pi continue de tourner sur votre ordinateur. Le téléphone affiche la page que pi-web sert, via une connexion privée.

[![Sur un téléphone, une session est ouverte depuis la liste, un message est envoyé et les étapes de la réponse s’affichent](../assets/media/phone-poster-dark.webp)](../assets/media/phone-dark.mp4)

## Mise en place

1. **Installez [Tailscale](https://tailscale.com/download)** sur votre ordinateur et sur votre téléphone, et connectez-vous avec le même compte sur les deux. Il relie vos propres appareils entre eux, où qu’ils soient.
2. **Activez HTTPS** pour votre réseau, une seule fois : ouvrez la [page DNS de la console d’administration Tailscale](https://login.tailscale.com/admin/dns), activez MagicDNS puis HTTPS Certificates.
3. **Redémarrez pi-web** pour qu’il détecte Tailscale : tapez `/pi-web restart` dans pi.
4. **Tapez `/remote` dans pi** et scannez le code avec l’appareil photo de votre téléphone.

Le code ouvre la session dans laquelle vous êtes. Il contient votre jeton d’accès : n’en partagez donc pas de photo. Votre téléphone reste connecté pendant 30 jours.

> Sous Linux, Tailscale peut refuser que pi-web publie son adresse. Exécutez `sudo tailscale set --operator=$USER` une fois, puis redémarrez pi-web.

Autre chose bloque ? Consultez [Accès à distance](remote-access.md).

## L’ajouter à l’écran d’accueil

En tant qu’application, pi-web a sa propre icône et occupe tout l’écran.

- **iPhone et iPad :** ouvrez pi-web dans Safari, touchez **Share**, puis **Add to Home Screen**.
- **Android :** ouvrez pi-web dans Chrome, ouvrez le menu, puis **Add to Home screen** ou **Install app**.

## Recevoir un message quand pi a terminé

Activez **Paramètres → Notifications → Avertir quand une réponse est prête**, et autorisez les notifications quand le téléphone le demande. Si le réglage est déjà activé parce que vous l’avez activé depuis un autre appareil, désactivez-le puis réactivez-le sur le téléphone.

- Il faut pour cela l’adresse HTTPS de Tailscale, ou le [site piremotecontrol](remote-access.md#the-piremotecontrol-website). Une simple adresse `http://` ne peut pas envoyer de notifications à un téléphone.
- Sur un iPhone ou un iPad, ajoutez d’abord pi-web, ou le site, à l’écran d’accueil et activez le réglage à cet endroit. Apple n’autorise les notifications que pour les applications web de l’écran d’accueil, à partir d’iOS 16.4.
- **Avec [plusieurs machines](machines.md#notifications)**, cela couvre les sessions de toutes les machines, et la notification indique de laquelle il s’agit.
- Vous la recevez aussi pendant que vous utilisez pi-web, sauf si vous regardez la session qui vient de se terminer.
- Quand plusieurs sessions se terminent, une notification par machine les compte. Touchez-la pour ouvrir la plus récente. Les exécutions planifiées ont leur propre notification.
- Les sessions [lancées par une autre session](manage-sessions.md#what-you-are-told) n’envoient pas chacune une notification quand elles se terminent.
- Il y a au maximum un son de notification toutes les 30 secondes.

L’ordinateur doit rester éveillé. Un ordinateur portable qui se met en veille met pi en pause, et pi-web avec lui.

## Ce qui change sur un petit écran

- La barre latérale avec les projets et les sessions s’ouvre avec le bouton en haut à gauche.
- Les étapes d’une exécution s’ouvrent dans un panneau qui monte depuis le bas.
- Quand vous ouvrez une session, le clavier reste fermé pour que vous puissiez lire. Touchez le champ de message pour écrire. Si vous voulez y avoir le curseur tout de suite, activez **Paramètres → Affichage de session → Activer le champ de message sur téléphones et tablettes**.
- `Enter` sur le clavier du téléphone passe à la ligne. Touchez la flèche pour envoyer. Pendant que pi travaille, le message est mis en file d’attente ; touchez la flèche sur sa ligne pour l’envoyer dans l’exécution en cours.
- [Un terminal](browser-terminal.md), la version et les mises à jour se trouvent dans le menu de la session (**⋯**).

Quand vous rouvrez pi-web, il affiche la dernière session que vous avez utilisée sur cet appareil. Si cette session n’existe plus, il affiche la plus récente. Un message que vous n’aviez pas envoyé est toujours dans le champ.

Sur une tablette en mode paysage, vous avez la même disposition que sur ordinateur, avec la barre latérale à côté du chat.

![pi-web sur une tablette en mode paysage : la barre latérale à gauche, et une question de pi avec deux réponses au choix](../assets/media/ipad-dark.webp)

## Et ensuite

- [Discuter avec pi](chat.md) : les images, les commandes et comment changer de cap pendant que pi travaille
- [Plusieurs machines](machines.md) : tous vos ordinateurs dans une seule application
