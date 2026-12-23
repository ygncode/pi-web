<h1 align="center">pi-web (Remote Control Your Pi)</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dt/@ygncode/pi-web?label=downloads&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux-555)

[English](../../README.md) · [Español](README.es.md) · **Français** · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

---
<div align="center">

Pilotez votre agent de codage [pi](https://pi.dev) depuis votre téléphone, votre tablette ou votre ordinateur portable — n'importe où sur votre réseau, ou à distance via Tailscale.

C'est une vraie PWA, vous pouvez donc l'installer et l'utiliser comme une application native sur n'importe quel appareil. Considérez-la comme votre propre espace de travail IA personnel — comme Cowork de Claude, mais avec différents modèles — discutez à travers les modèles, codez depuis votre téléphone, ou transformez-la en [assistant personnel](user-docs/en/personal-assistant.md) qui vit sur votre machine.

Faites-la vôtre : changez de thèmes et de polices, et utilisez-la dans votre propre langue — pi-web est livré avec plusieurs langues et vous pouvez ajouter la vôtre. D'autres fonctionnalités sont en préparation, mais elle ne deviendra pas surchargée : tout ce dont vous n'avez pas besoin peut être désactivé dans les réglages.

</div>

> [!WARNING]
> pi-web est actuellement en **beta**. Les choses vont changer et casser !

> [!TIP]
> Nouveau ici ? **[Lisez le guide d'utilisation →](user-docs/en/README.md)** pour une visite complète des fonctionnalités, des étapes d'installation et des astuces. ([Autres langues →](../README.md))

## Captures d'écran

<div align="center">
  <img src="../assets/pi-web-desktop-screenshot.png" alt="Desktop" width="90%" /><br />
  <em>Desktop</em>
  <br /><br />
  <img src="../assets/pi-web-mobile-screenshot.png" alt="Mobile" width="90%" /><br />
  <em>Mobile</em>
</div>

## Comment tout s'assemble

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

- **pi** écrit le JSONL de la conversation dans `~/.pi/agent/sessions/` au fur et à mesure qu'il travaille.
- **pi-web** est un serveur Go qui lit ces fichiers, les affiche dans le navigateur et diffuse les mises à jour en direct via SSE.
- Les workers **pi --mode rpc** gèrent la conversation initiée depuis le navigateur — un par session, récupérés après 10 min d'inactivité.
- **fsnotify** surveille le répertoire des sessions afin que le navigateur se recharge en quelques millisecondes après une nouvelle sortie.
- **Tailscale Serve** publie le serveur localhost comme point de terminaison HTTPS sur votre tailnet.

## Installation

```bash
pi install npm:@ygncode/pi-web@beta
```

C'est tout — cela télécharge le binaire correspondant, configure le démarrage automatique et enregistre les commandes `/web`, `/pi-web`, `/remote` et `/refresh`.

Une fois installé, ouvrez `http://127.0.0.1:31415` dans votre navigateur. Depuis pi, utilisez `/web` pour ouvrir instantanément la session en cours dans votre navigateur. Si Tailscale est en cours d'exécution sur votre machine, pi-web publie automatiquement un point de terminaison HTTPS sur votre tailnet — utilisez `/remote` depuis pi pour obtenir un code QR et une URL pour n'importe quel appareil de votre tailnet.

> **Accès à distance sous macOS :** Installez et ouvrez Tailscale de manière interactive, approuvez l'invite administrateur et connectez-vous. Exécutez ensuite `/pi-web restart`, suivi de `/remote`.

Pour les installations manuelles, les téléchargements de binaires ou la compilation depuis les sources, consultez [user-docs/install.md](user-docs/en/install.md).

## Intégration Pi

Après `pi install npm:@ygncode/pi-web@beta`, vous obtenez :

| Commande | Ce qu'elle fait |
|---------|--------------|
| `/web` | Ouvre la session en cours dans votre navigateur (compatible SSH : ignore le navigateur et affiche uniquement l'URL) |
| `/pi-web` | Affiche l'état, la version, démarre/arrête/redémarre le serveur, ou met à jour |
| `/remote` | Affiche un code QR et une URL pour l'accès à distance via Tailscale |
| `/refresh` | Rapatrie les nouveaux messages écrits depuis les navigateurs distants vers la session du terminal |

Le **titrage automatique** des sessions est intégré à pi-web lui-même et configuré sur la page `/settings`. Il est **activé par défaut** et nomme automatiquement les sessions. Vous pouvez choisir :

- **Quand titrer** — une fois par session, ou à chaque nouveau message (par défaut).
- **Modèle de titre** — une **heuristique de mots intégrée gratuite et instantanée (sans IA)** par défaut, ou choisissez un modèle (par ex. un modèle petit/rapide) pour des titres plus intelligents, rédigés par le modèle.

Le paquet installe également le binaire pi-web dans `~/.pi/agent/bin/pi-web` et configure le démarrage automatique à la connexion.

## Démarrage automatique à la connexion

La commande `pi install npm:@ygncode/pi-web@beta` configure cela automatiquement :

| OS | Mécanisme |
|----|-----------|
| macOS | plist launchd dans `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | service utilisateur systemd dans `~/.config/systemd/user/pi-web.service` |
| Windows | entrée de clé Run `HKCU` lançant un démarreur masqué dans `~/.config/pi-web/` |

Pour définir un jeton pour l'accès à distance, créez `~/.config/pi-web/env` :

```
PI_WEB_TOKEN=your-token-here
```

Pour plus de détails (configuration manuelle, ports personnalisés, liaisons non-loopback), consultez [user-docs/install.md](user-docs/en/install.md).

## Développement

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### Exécuter votre propre build

Pour utiliser le dernier code avant sa sortie, exécutez le build de ce checkout comme votre pi-web principal :

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

Il utilise le même service, le même port, le même jeton et les mêmes données que l'installation normale, donc votre URL Tailscale continue de fonctionner. La version s'affiche comme un build de développement (par exemple `v0.0.1-beta.40-3-gabc1234`), et le programme de mise à jour intégré laisse les builds de développement tranquilles. Le premier `make dev-install` conserve le binaire de la version sous `~/.pi/agent/bin/pi-web.release`. Un `pi install npm:@ygncode/pi-web@beta` ultérieur (ou `/pi-web update`) remet un binaire de version en place ; exécutez à nouveau `make dev-install` pour revenir à votre build.
