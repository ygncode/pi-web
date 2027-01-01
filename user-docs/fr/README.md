# Premiers pas avec pi-web

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · **Français** · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

pi-web est une interface web pour [pi](https://pi.dev), l’agent de programmation open source. Il tourne sur votre ordinateur, à côté de pi, et affiche vos sessions pi dans le navigateur. Vous pouvez les lire, les continuer et en démarrer de nouvelles, depuis cet ordinateur ou depuis votre téléphone.

[![Un message est envoyé dans pi-web, et les étapes de la réponse apparaissent une par une dans un panneau à droite](../assets/media/run-poster-dark.webp)](../assets/media/run-dark.mp4)

## Installation

Il vous faut d’abord [pi](https://pi.dev). Lancez ensuite cette commande dans un terminal :

```bash
pi install npm:@ygncode/pi-web@beta
```

Elle télécharge pi-web, le démarre, puis le redémarre à chaque ouverture de session sur votre ordinateur. **Avec npm 12,** démarrez pi et tapez `/pi-web install` une fois. Pour connaître votre version, utilisez `npm -v`. [Pourquoi](install.md#with-npm-12) pi-web fonctionne sur macOS, Linux et Windows. [Autres façons de l’installer](install.md)

## Ouvrir pi-web

- **Sur le même ordinateur :** allez à l’adresse `http://127.0.0.1:31415`, ou tapez `/web` dans pi pour ouvrir la session en cours. Si pi-web demande un jeton, `/pi-web token` dans pi l’affiche.
- **Sur votre téléphone :** connectez les deux appareils à [Tailscale](https://tailscale.com), tapez `/remote` dans pi et scannez le code. [pi sur votre téléphone](phone.md)

Pas encore de session ? pi-web vous demande un dossier de projet et y démarre la première. Les sessions que vous avez démarrées dans le terminal figurent déjà dans la liste.

## Ce que vous pouvez faire avec pi-web

| Vous voulez… | À lire |
|---|---|
| Travailler depuis le canapé ou le train | [pi sur votre téléphone](phone.md) |
| Envoyer des messages, des images et des commandes, ou changer de cap pendant que pi travaille | [Discuter avec pi](chat.md) |
| Voir ce que pi a fait, étape par étape | [Suivre le travail](follow-work.md) |
| Vérifier le code avant le commit, ou vous le faire expliquer | [Relire les changements](review-changes.md) |
| Lire et modifier les fichiers d’un projet | [L’onglet Fichiers](follow-work.md#look-through-the-files-of-a-project) |
| Voir l’application que pi est en train de créer | [Aperçu d’une application](preview.md) |
| Taper des commandes vous-même | [Utiliser un terminal](browser-terminal.md) |
| Trouver, dupliquer, archiver ou télécharger une session | [Gérer les sessions](sessions.md) |
| Exécuter un prompt tous les matins | [Planifications](schedules.md) |
| Utiliser pi sur plusieurs ordinateurs depuis une seule page | [Plusieurs machines](machines.md) |
| Laisser une session en démarrer d’autres et les vérifier | [Une session en gère d’autres](manage-sessions.md) |
| Passer du terminal au navigateur et inversement | [Terminal et navigateur](terminal.md) |
| Avoir un assistant pour autre chose que le code | [Assistant personnel](personal-assistant.md) |
| Choisir des modèles, ou donner plus d’outils à pi | [Modèles et serveurs MCP](models-and-mcp.md) |
| Personnaliser l’apparence | [Thèmes, polices et langue](customize.md) |
| Laisser pi contrôler pi-web pour vous | [pi-web-ctl](pi-web-ctl.md) |

## Bon à savoir

- **Certaines images de ces guides viennent d’une version antérieure.** Elles montrent encore **Planifications** en haut de la page. Cette entrée se trouve maintenant dans le menu de la session (**⋯**), et il y a un nouveau bouton pour le [terminal](browser-terminal.md).
- **pi-web est en bêta.** Des choses changent, et parfois cassent. Si quelque chose ne fonctionne pas, commencez par [Dépannage](troubleshooting.md).
- **C’est un projet communautaire.** Il n’est pas développé par les créateurs de pi.
- **Toute personne qui peut ouvrir votre pi-web peut exécuter des commandes sur votre ordinateur,** parce que pi le peut. Lisez [Sécurité](security.md) avant de partager une adresse.
- **Un chat peut recouvrir la page.** Il vous invite à faire une pause au bout de 25 minutes, et à aller dormir à 23 h 00. Vous pouvez changer les horaires ou le désactiver dans **Paramètres → Chat gardien**.

## Soutenir le projet

pi-web est gratuit et open source. Vous pouvez aider avec une [étoile sur GitHub](https://github.com/ygncode/pi-web), un [parrainage](https://github.com/sponsors/setkyar) ou un [café](https://buymeacoffee.com/setkyar). Vos questions sont les bienvenues dans le [groupe Telegram](https://t.me/+NJvFOTTa0wNjNTc9).
