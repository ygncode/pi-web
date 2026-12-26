<h1 align="center">pi-web (Remote Control Your Pi)</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dt/@ygncode/pi-web?label=downloads&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux-555)

[English](../../README.md) · [Español](README.es.md) · **Français** · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

<div align="center">

Pilotez votre agent de code [pi](https://pi.dev) depuis votre téléphone, votre tablette ou votre ordinateur portable — partout sur votre réseau, ou à distance via Tailscale.

C'est une PWA complète : vous pouvez donc l'installer et l'utiliser comme une application native sur n'importe quel appareil. Voyez-la comme votre propre espace de travail IA personnel — comme Cowork de Claude, mais avec différents modèles — discutez avec plusieurs modèles, codez depuis votre téléphone, ou transformez-la en [assistant personnel](../en/personal-assistant.md) qui vit sur votre machine.

Personnalisez-la : changez de thème et de police, et utilisez-la dans votre propre langue — pi-web est livré avec plusieurs langues et vous pouvez ajouter la vôtre. D'autres fonctionnalités sont en route, mais l'application ne deviendra pas une usine à gaz : tout ce dont vous n'avez pas besoin peut être désactivé dans les paramètres.

</div>

> [!WARNING]
> pi-web est actuellement en **beta**. Des choses vont changer et casser !

> [!TIP]
> Vous débutez ici ? **[Lisez le guide de l'utilisateur →](../en/README.md)** pour un tour complet des fonctionnalités, les étapes d'installation et des astuces. ([Autres langues →](../README.md))

## Captures d'écran

<div align="center">
  <img src="../assets/pi-web-desktop-screenshot.png" alt="Desktop" width="90%" /><br />
  <em>Ordinateur</em>
  <br /><br />
  <img src="../assets/pi-web-mobile-screenshot.png" alt="Mobile" width="90%" /><br />
  <em>Mobile</em>
</div>

## Comment tout s'articule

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

- **pi** écrit les conversations au format JSONL dans `~/.pi/agent/sessions/` au fil de son travail.
- **pi-web** est un serveur Go qui lit ces fichiers, les affiche dans le navigateur et diffuse les mises à jour en direct via SSE.
- Les workers **pi --mode rpc** gèrent les discussions lancées depuis le navigateur — un par session, supprimé après 10 min d'inactivité.
- **fsnotify** surveille le répertoire des sessions afin que le navigateur se recharge dans les millisecondes qui suivent toute nouvelle sortie.
- **Tailscale Serve** publie le serveur localhost en tant que point d'accès HTTPS sur votre tailnet.

## Installation

```bash
pi install npm:@ygncode/pi-web@beta
```

C'est tout — cette commande télécharge le binaire adapté, configure le démarrage automatique et enregistre les commandes `/web`, `/pi-web`, `/remote` et `/refresh`.

Une fois l'installation terminée, ouvrez `http://127.0.0.1:31415` dans votre navigateur. Depuis pi, utilisez `/web` pour ouvrir instantanément la session en cours dans votre navigateur. Si Tailscale est actif sur votre machine, pi-web publie automatiquement un point d'accès HTTPS sur votre tailnet — utilisez `/remote` depuis pi pour obtenir un code QR et une URL utilisables sur n'importe quel appareil de votre tailnet.

> **Accès à distance sur macOS :** installez et ouvrez Tailscale de manière interactive, approuvez la demande d'autorisation administrateur, puis connectez-vous. Exécutez ensuite `/pi-web restart`, suivi de `/remote`.

Pour les installations manuelles, le téléchargement des binaires ou la compilation depuis les sources, consultez [user-docs/install.md](../en/install.md).

## Plusieurs machines

Un même pi-web peut aussi utiliser les sessions pi de vos autres machines via Tailscale : ajoutez-les sous **Paramètres → Machines**, puis consultez les projets et les sessions de toutes ces machines dans une seule barre latérale, ou choisissez-en une depuis l'en-tête. Les **Paramètres** de ce pi-web les gèrent toutes. Voir [comment le configurer](../en/install.md#use-your-other-machines).

> [!WARNING]
> Toute personne pouvant utiliser un pi-web peut exécuter des commandes sur chaque machine qui y est ajoutée.

## Intégration à pi

Après `pi install npm:@ygncode/pi-web@beta`, vous disposez de :

| Commande | Ce qu'elle fait |
|---------|--------------|
| `/web` | Ouvre la session en cours dans votre navigateur (détecte SSH : n'ouvre pas le navigateur et affiche uniquement l'URL) |
| `/pi-web` | Affiche l'état, la version ou le chemin du binaire ; démarre/arrête/redémarre le serveur ; affiche ou définit le jeton d'accès ; met à jour (`/pi-web help` liste les sous-commandes) |
| `/remote` | Affiche un code QR et une URL pour l'accès à distance via Tailscale |
| `/refresh` | Récupère dans la session du terminal les nouveaux messages écrits depuis des navigateurs distants |

Le **titrage automatique** des sessions est intégré à pi-web lui-même et se configure sur la page `/settings`. Il est **activé par défaut** et nomme les sessions automatiquement. Vous pouvez choisir :

- **Quand titrer** — une fois par session, ou à chaque nouveau message (par défaut).
- **Modèle de titrage** — par défaut, une **heuristique lexicale intégrée (sans IA)**, gratuite et instantanée, ou un modèle de votre choix (par exemple un petit modèle rapide) pour des titres plus pertinents, rédigés par le modèle.

Le paquet installe également le binaire pi-web dans `~/.pi/agent/bin/pi-web` et configure le démarrage automatique à l'ouverture de session.

## Démarrage automatique à l'ouverture de session

La commande `pi install npm:@ygncode/pi-web@beta` configure cela automatiquement :

| OS | Mécanisme |
|----|-----------|
| macOS | plist launchd dans `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | service utilisateur systemd dans `~/.config/systemd/user/pi-web.service` |
| Windows | entrée de clé Run `HKCU` lançant un programme de démarrage masqué dans `~/.config/pi-web/` |

Pour définir un jeton pour l'accès à distance, créez `~/.config/pi-web/env` :

```
PI_WEB_TOKEN=your-token-here
```

Pour plus de détails (configuration manuelle, ports personnalisés, écoute hors loopback), consultez [user-docs/install.md](../en/install.md).

## Développement

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### Exécuter votre propre build

Pour utiliser le code le plus récent avant sa publication, exécutez le build de ce checkout comme votre pi-web principal :

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

Il utilise le même service, le même port, le même jeton et les mêmes données que l'installation normale, votre URL Tailscale continue donc de fonctionner. La version s'affiche comme un build de développement (par exemple `v0.0.1-beta.40-3-gabc1234`), et l'outil de mise à jour intégré ne touche pas aux builds de développement. Le premier `make dev-install` conserve le binaire de la version publiée sous `~/.pi/agent/bin/pi-web.release`. Un `pi install npm:@ygncode/pi-web@beta` ultérieur (ou `/pi-web update`) remet en place un binaire de version publiée ; exécutez à nouveau `make dev-install` pour revenir à votre build.
