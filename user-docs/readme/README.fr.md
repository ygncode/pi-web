<h1 align="center">pi-web</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dw/@ygncode/pi-web?label=downloads/wk&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows-555)

[English](../../README.md) · [Español](README.es.md) · **Français** · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

pi-web est une interface web pour [pi](https://pi.dev), l'agent de code open source. Il s'exécute sur votre ordinateur, à côté de pi. Lisez, reprenez et démarrez vos sessions pi dans le navigateur, sur votre téléphone ou sur un autre ordinateur.

<a href="https://ygncode.github.io/pi-web/">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../assets/media/run-readme-light.webp" />
    <img src="../assets/media/run-readme-dark.webp" width="100%" alt="A message is sent in pi-web, and the steps of the answer appear one by one in a panel on the right" />
  </picture>
</a>

**[Site web](https://ygncode.github.io/pi-web/)** · **[Documentation](https://ygncode.github.io/pi-web/guide)** · **[Groupe Telegram](https://t.me/+NJvFOTTa0wNjNTc9)**

> [!WARNING]
> pi-web est en **beta**. Les choses changent, et il arrive que certaines cessent de fonctionner.

## Installation

Sur macOS et Linux, dans un terminal :

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Sous Windows, dans PowerShell :

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Le script propose d'installer [pi](https://pi.dev) s'il est absent. pi-web démarre, puis redémarre à chaque ouverture de session.

Si vous avez déjà pi, `pi install npm:@ygncode/pi-web@beta` fait la même chose. **Avec npm 12,** lancez ensuite pi et tapez `/pi-web install` une fois. Vérifiez avec `npm -v`. [Pourquoi](../en/install.md#with-npm-12)

Ouvrez `http://127.0.0.1:31415`, ou tapez `/web` dans pi. pi-web fonctionne sur macOS, Linux et Windows. [Autres méthodes d'installation](../en/install.md)

**Sur votre téléphone :** connectez les deux appareils à [Tailscale](https://tailscale.com), tapez `/remote` dans pi et scannez le code. [Pas à pas](../en/phone.md)

> [!CAUTION]
> Toute personne capable d'ouvrir votre pi-web peut exécuter des commandes sur votre ordinateur. Par défaut, seul l'ordinateur lui-même le peut. [Lisez les informations sur la sécurité](../en/security.md) avant de modifier ce réglage.

## Ce qu'il fait

- **[Montre d'abord la réponse.](../en/follow-work.md)** Chaque série de travaux de l'agent tient sur une ligne. Ouvrez-la pour voir chaque commande, modification et réflexion.
- **[Fonctionne sur votre téléphone.](../en/phone.md)** Ajoutez-le à l'écran d'accueil et recevez une notification quand pi a terminé, sur n'importe laquelle de vos machines.
- **[Permet de changer de cap.](../en/chat.md)** Mettez le message suivant en file d'attente ou réorientez pi pendant qu'il travaille. Ajoutez des images et des fichiers, ou exécutez une commande avec `!`.
- **[Relit le code.](../en/review-changes.md)** Lisez le diff fichier par fichier et demandez à un modèle de l'expliquer. Commentez des lignes, envoyez la revue à pi, puis faites un commit et ouvrez une pull request. Lisez les autres fichiers du projet [à côté du chat](../en/follow-work.md#look-through-the-files-of-a-project).
- **[Dispose d'un terminal.](../en/browser-terminal.md)** Ouvrez un shell dans le dossier d'une session, également sur votre téléphone.
- **[Affiche votre application.](../en/preview.md)** Ouvrez un serveur de développement de votre ordinateur depuis n'importe lequel de vos appareils.
- **[Relie vos ordinateurs.](../en/machines.md)** Les sessions de toutes vos machines dans une seule barre latérale.
- **[Permet à une session de gérer les autres.](../en/manage-sessions.md)** Confiez-lui plusieurs tâches. Elle démarre une session pour chacune, vérifie le travail et vous en rend compte.
- **[S'exécute selon une planification.](../en/schedules.md)** Envoyez un prompt chaque matin, ou selon une expression cron.
- **[Partage les sessions avec le terminal.](../en/terminal.md)** Commencez dans l'un, continuez dans l'autre.
- **[Obéit aux ordres de pi.](../en/pi-web-ctl.md)** « Démarre une session dans ~/blog », « passe en mode sombre » : il suffit de demander.
- **[S'adapte à vos goûts.](../en/customize.md)** Vos propres thèmes, des polices et 14 langues.

## Captures d'écran

Certaines images proviennent d'une version antérieure et montrent encore **Schedules** en haut de la page. Cette entrée se trouve désormais dans le menu de session (**⋯**).

| Toutes les machines dans une barre latérale | Fichiers créés par pi |
|---|---|
| ![Les projets de deux machines dans une seule barre latérale](../assets/media/machines-dark.webp) | ![L'aperçu d'une page HTML créée par pi](../assets/media/artifacts-light.webp) |

![Trois planifications avec leur prochaine exécution](../assets/media/schedules-light.webp)

![pi-web sur un téléphone : un chat, les étapes d'une exécution et la liste des projets](../assets/pi-web-mobile-screenshot.png)

## Commandes dans pi

| Commande | Ce qu'elle fait |
|---|---|
| `/web` | Ouvre la session en cours dans le navigateur |
| `/remote` | Affiche un code pour l'ouvrir sur votre téléphone |
| `/pi-web` | Affiche l'état. `/pi-web help` liste les sous-commandes : start, stop, restart, install, update, uninstall, token et d'autres |
| `/refresh` | Charge dans la session du terminal les messages provenant du navigateur |

## Fonctionnement

```
 pi (terminal)                 Browser (phone / tablet / laptop)
      │                                │
      │  writes JSONL                  │  HTTP + SSE
      ▼                                ▼
 ~/.pi/agent/sessions/  ←───  pi-web (Go HTTP server)
                                      │
                    ┌─────────────────┼─────────────────┐
                    │                 │                 │
              pi --mode rpc      fsnotify         tailscale serve
            (per‑session       (live reload)      (remote HTTPS
             chat worker)                           via MagicDNS)
```

- **pi** écrit chaque session dans un fichier de `~/.pi/agent/sessions/`. pi-web lit les mêmes fichiers : le terminal et le navigateur affichent donc les mêmes sessions.
- Pour chaque session avec laquelle vous discutez dans le navigateur, pi-web démarre un processus **`pi --mode rpc`**. Un processus inactif s'arrête après 10 minutes.
- **Tailscale Serve** donne à pi-web une adresse HTTPS que seuls vos propres appareils peuvent ouvrir.

[Architecture](../../docs/architecture/README.md) · [Configuration](../en/configuration.md)

## Aide

Commencez par le [guide de dépannage](../en/troubleshooting.md). Posez vos questions dans le [groupe Telegram](https://t.me/+NJvFOTTa0wNjNTc9), ou [ouvrez une issue](https://github.com/ygncode/pi-web/issues).

Si pi-web vous est utile, une étoile aide d'autres personnes à le découvrir, et un [parrainage](https://github.com/sponsors/setkyar) ou un [café](https://buymeacoffee.com/setkyar) aide à le faire vivre.

## Développement

pi-web en est à ses débuts. Veuillez [ouvrir une issue](../../CONTRIBUTING.md) avant d'écrire du code.

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### Exécuter votre propre build

Pour utiliser le code le plus récent avant sa publication, exécutez le build de ce checkout comme pi-web principal :

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

Il utilise le même service, le même port, le même token et les mêmes données que l'installation normale : votre URL Tailscale continue donc de fonctionner. La version s'affiche comme un build de développement (par exemple `v0.0.1-beta.40-3-gabc1234`), et l'outil de mise à jour intégré à l'application ne touche pas aux builds de développement. Le premier `make dev-install` conserve le binaire de la version publiée sous `~/.pi/agent/bin/pi-web.release`. Un `pi install npm:@ygncode/pi-web@beta` (ou `/pi-web update`) ultérieur remet en place un binaire publié ; relancez `make dev-install` pour revenir à votre build.

## Licence

[MIT](../../LICENSE). pi-web est un projet communautaire, sans affiliation avec pi.
