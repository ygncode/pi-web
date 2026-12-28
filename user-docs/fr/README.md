# Prise en main de pi-web

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · **Français** · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

pi-web est une interface web pour [pi](https://pi.dev), l’agent de code open source. Il s’exécute sur votre ordinateur, à côté de pi, et affiche vos sessions pi dans le navigateur. Vous pouvez les lire, les poursuivre et en démarrer de nouvelles, depuis cet ordinateur ou depuis votre téléphone.

[![Un message est envoyé dans pi-web, et les étapes de la réponse apparaissent une à une dans un panneau à droite](../assets/media/run-poster-dark.webp)](../assets/media/run-dark.mp4)

## Installation

Il vous faut d’abord [pi](https://pi.dev). Ensuite, lancez ceci dans un terminal :

```bash
pi install npm:@ygncode/pi-web@beta
```

Cette commande télécharge pi-web, le démarre, et le redémarre à chaque ouverture de session sur votre ordinateur. **Avec npm 12,** démarrez pi et tapez une seule fois `/pi-web install`. Vérifiez avec `npm -v`. [Pourquoi](install.md#with-npm-12) Il fonctionne sur macOS, Linux et Windows. [Autres méthodes d’installation](install.md)

## Ouvrir pi-web

- **Sur le même ordinateur :** allez sur `http://127.0.0.1:31415`, ou tapez `/web` dans pi pour ouvrir la session dans laquelle vous êtes. Si pi-web demande un jeton, `/pi-web token` dans pi l’affiche.
- **Sur votre téléphone :** connectez les deux appareils à [Tailscale](https://tailscale.com), tapez `/remote` dans pi et scannez le code. [pi sur votre téléphone](phone.md)

Pas encore de session ? pi-web vous demande un dossier de projet et y démarre votre première session. Les sessions que vous avez démarrées dans le terminal sont déjà listées.

## Ce que vous pouvez faire avec pi-web

| Vous voulez… | Lire |
|---|---|
| Travailler depuis le canapé ou le train | [pi sur votre téléphone](phone.md) |
| Envoyer des messages, des images et des commandes, ou changer de direction pendant que pi travaille | [Discuter avec pi](chat.md) |
| Voir ce que pi a fait, étape par étape | [Suivre le travail](follow-work.md) |
| Vérifier le code avant son commit | [Relire les changements](review-changes.md) |
| Trouver, dupliquer, archiver ou télécharger une session | [Gérer les sessions](sessions.md) |
| Lancer un prompt chaque matin | [Planifications](schedules.md) |
| Utiliser pi sur plusieurs ordinateurs depuis une seule page | [Plusieurs machines](machines.md) |
| Laisser une session démarrer et vérifier d’autres sessions | [Une session pilote](manage-sessions.md) |
| Passer du terminal au navigateur et inversement | [Terminal et navigateur](terminal.md) |
| Avoir un assistant pour autre chose que le code | [Assistant personnel](personal-assistant.md) |
| Choisir des modèles, ou donner plus d’outils à pi | [Modèles et MCP](models-and-mcp.md) |
| Le personnaliser à votre goût | [Thèmes et polices](customize.md) |
| Laisser pi piloter pi-web à votre place | [pi-web-ctl](pi-web-ctl.md) |

## Bon à savoir

- **pi-web est en bêta.** Les choses changent, et cassent parfois. Si quelque chose ne marche pas, commencez par [Dépannage](troubleshooting.md).
- **C’est un projet communautaire.** Il n’est pas réalisé par les créateurs de pi.
- **Toute personne qui peut ouvrir votre pi-web peut exécuter des commandes sur votre ordinateur,** car pi le peut. Lisez [Sécurité](security.md) avant de partager une adresse.
- **Un chat peut recouvrir la page.** Il vous demande de faire une pause après 25 minutes, et d’aller dormir à 23:00. Vous pouvez modifier les horaires ou le désactiver dans **Paramètres → Chat gardien**.

## Soutenir le projet

pi-web est gratuit et open source. Vous pouvez aider avec une [étoile sur GitHub](https://github.com/ygncode/pi-web), un [parrainage](https://github.com/sponsors/setkyar) ou un [café](https://buymeacoffee.com/setkyar). Les questions sont les bienvenues dans le [groupe Telegram](https://t.me/+NJvFOTTa0wNjNTc9).
