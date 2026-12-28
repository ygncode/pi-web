# Utiliser pi sur votre téléphone

Vous pouvez lire et poursuivre vos sessions pi depuis un téléphone ou une tablette. pi continue de tourner sur votre ordinateur. Le téléphone affiche la page que pi-web sert, via une connexion privée.

[![Sur un téléphone, une session est ouverte depuis la liste, un message est envoyé et les étapes de la réponse s’affichent](../assets/media/phone-poster-dark.webp)](../assets/media/phone-dark.mp4)

## Configuration

1. **Installez [Tailscale](https://tailscale.com/download)** sur votre ordinateur et sur votre téléphone, puis connectez-vous avec le même compte sur les deux. Il relie vos appareils entre eux, où qu’ils soient.
2. **Activez HTTPS** pour votre réseau, une seule fois : ouvrez la [page DNS de la console d’administration Tailscale](https://login.tailscale.com/admin/dns), activez MagicDNS puis HTTPS Certificates.
3. **Redémarrez pi-web** pour qu’il trouve Tailscale : tapez `/pi-web restart` dans pi.
4. **Tapez `/remote` dans pi** et scannez le code avec l’appareil photo de votre téléphone.

Le code ouvre la session dans laquelle vous êtes. Il contient votre jeton d’accès, n’en partagez donc aucune photo. Votre téléphone reste connecté pendant 30 jours.

> Sous Linux, il arrive que Tailscale refuse de laisser pi-web publier son adresse. Exécutez `sudo tailscale set --operator=$USER` une fois, puis redémarrez pi-web.

Autre chose bloque ? Consultez [Accès à distance](remote-access.md).

## L’ajouter à l’écran d’accueil

En tant qu’application, pi-web a sa propre icône et occupe tout l’écran.

- **iPhone et iPad :** ouvrez pi-web dans Safari, touchez **Share**, puis **Add to Home Screen**.
- **Android :** ouvrez pi-web dans Chrome, ouvrez le menu, puis **Add to Home screen** ou **Install app**.

## Recevoir un message quand pi a terminé

Activez **Paramètres → Notifications → Avertir quand une réponse est prête**, et autorisez les notifications quand le téléphone vous le demande. Si le réglage est déjà activé parce que vous l’avez activé depuis un autre appareil, désactivez-le puis réactivez-le sur le téléphone.

- Il faut pour cela l’adresse HTTPS fournie par Tailscale. Une simple adresse `http://` ne peut pas envoyer de notifications à un téléphone.
- Sur un iPhone ou un iPad, ajoutez d’abord pi-web à l’écran d’accueil et activez le réglage à cet endroit. Apple n’autorise les notifications que pour les applications web placées sur l’écran d’accueil, à partir d’iOS 16.4.

L’ordinateur doit rester éveillé. Un portable qui se met en veille met pi en pause, et pi-web avec lui.

## Ce qui change sur un petit écran

- La barre latérale avec les projets et les sessions s’ouvre avec le bouton en haut à gauche.
- Les étapes d’un run s’ouvrent dans un panneau qui monte depuis le bas.
- La touche `Enter` du clavier du téléphone passe à la ligne. Touchez la flèche pour envoyer. Pendant que pi travaille, un message est mis en file d’attente ; touchez la flèche sur sa ligne pour l’envoyer dans le run en cours.

Sur une tablette en mode paysage, vous avez la mise en page de bureau, avec la barre latérale à côté du chat.

![pi-web sur une tablette en mode paysage : la barre latérale à gauche, et une question de pi avec deux réponses au choix](../assets/media/ipad-dark.webp)

## Ensuite

- [Discuter avec pi](chat.md) : images, commandes et changement de cap pendant que pi travaille
- [Plusieurs machines](machines.md) : tous vos ordinateurs dans une seule application
