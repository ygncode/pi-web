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

Pilotez votre agent de codage [pi](https://pi.dev) depuis votre téléphone, tablette ou ordinateur portable — n'importe où sur votre réseau, ou à distance via Tailscale.

C'est une PWA complète, vous pouvez donc l'installer et l'utiliser comme une application native sur n'importe quel appareil. Voyez-la comme votre espace de travail IA personnel — comme Cowork de Claude, mais avec d'autres modèles — discutez avec plusieurs modèles, codez depuis votre téléphone, ou transformez-la en [assistant personnel](user-docs/en/personal-assistant.md) qui vit sur votre machine.

Faites-la vôtre : changez de thème et de police, et utilisez-la dans votre langue — pi-web est livré avec plusieurs langues et vous pouvez ajouter la vôtre. D'autres fonctionnalités arrivent, mais elle ne deviendra pas surchargée pour autant : tout ce dont vous n'avez pas besoin peut être désactivé dans les paramètres.

</div>

> [!WARNING]
> pi-web est actuellement en **beta**. Des choses vont changer et casser !

> [!TIP]
> Nouveau ici ? **[Lisez le guide d'utilisation →](user-docs/en/README.md)** pour un tour complet des fonctionnalités, des étapes d'installation et des astuces. ([Autres langues →](../README.md))

## Captures d'écran

<div align="center">
  <img src="../assets/pi-web-desktop-screenshot.png" alt="Desktop" width="90%" /><br />
  <em>Bureau</em>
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

- **pi** écrit le JSONL de la conversation dans `~/.pi/agent/sessions/` pendant qu'il travaille.
- **pi-web** est un serveur Go qui lit ces fichiers, les affiche dans le navigateur et diffuse les mises à jour en direct via SSE.
- Les workers **pi --mode rpc** gèrent les discussions lancées depuis le navigateur — un par session, arrêtés après 10 min d'inactivité.
- **fsnotify** surveille le répertoire des sessions pour que le navigateur se recharge en quelques millisecondes après une nouvelle sortie.
- **Tailscale Serve** publie le serveur localhost comme point de terminaison HTTPS sur votre tailnet.

## Installation

```bash
pi install npm:@ygncode/pi-web@beta
```

C'est tout — il télécharge le binaire correspondant, configure le démarrage automatique et enregistre les commandes `/web`, `/pi-web`, `/remote` et `/refresh`.

Une fois installé, ouvrez `http://127.0.0.1:31415` dans votre navigateur. Depuis pi, utilisez `/web` pour ouvrir instantanément la session en cours dans votre navigateur. Si Tailscale est en cours d'exécution sur votre machine, pi-web publie automatiquement un point de terminaison HTTPS sur votre tailnet — utilisez `/remote` depuis pi pour obtenir un QR code et une URL pour n'importe quel appareil de votre tailnet.

> **Accès distant macOS :** Installez et ouvrez Tailscale de manière interactive, approuvez l'invite administrateur, puis connectez-vous. Exécutez ensuite `/pi-web restart`, puis `/remote`.

Pour les installations manuelles, les téléchargements de binaires ou la compilation depuis les sources, voir [user-docs/install.md](user-docs/en/install.md).

## Intégration à pi

Après `pi install npm:@ygncode/pi-web@beta`, vous obtenez :

| Commande | Ce qu'elle fait |
|---------|--------------|
| `/web` | Ouvrir la session en cours dans votre navigateur (compatible SSH : n'ouvre pas de navigateur et affiche uniquement l'URL) |
| `/pi-web` | Afficher le statut, la version ou le chemin du binaire ; démarrer/arrêter/redémarrer le serveur ; afficher ou définir le jeton d'accès ; mettre à jour (`/pi-web help` liste les sous-commandes) |
| `/remote` | Afficher un QR code et une URL pour l'accès distant via Tailscale |
| `/refresh` | Récupérer dans la session du terminal les nouveaux messages écrits depuis des navigateurs distants |

Le **titrage automatique** des sessions est intégré à pi-web lui-même et se configure sur la page `/settings`. Il est **activé par défaut** et nomme les sessions automatiquement. Vous pouvez choisir :

- **Quand titrer** — une fois par session, ou à chaque nouveau message (par défaut).
- **Modèle de titre** — une **heuristique de mots intégrée (sans IA)** gratuite et instantanée par défaut, ou choisissez un modèle (par ex. petit/rapide) pour des titres plus intelligents rédigés par un modèle.

Le paquet installe également le binaire pi-web dans `~/.pi/agent/bin/pi-web` et configure le démarrage automatique à la connexion.

## Démarrage automatique à la connexion

La commande `pi install npm:@ygncode/pi-web@beta` configure cela automatiquement :

| OS | Mécanisme |
|----|-----------|
| macOS | plist launchd dans `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | service utilisateur systemd dans `~/.config/systemd/user/pi-web.service` |
| Windows | entrée de clé Run `HKCU` lançant un démarreur caché dans `~/.config/pi-web/` |

Pour définir un jeton pour l'accès distant, créez `~/.config/pi-web/env` :

```
PI_WEB_TOKEN=your-token-here
```

Pour plus de détails (configuration manuelle, ports personnalisés, liaisons non-loopback), voir [user-docs/install.md](user-docs/en/install.md).

## Développement

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### Utiliser votre propre build

Pour utiliser le code le plus récent avant sa publication, exécutez le build de ce checkout comme votre pi-web principal :

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

Il utilise le même service, le même port, le même jeton et les mêmes données que l'installation normale, votre URL Tailscale continue donc de fonctionner. La version s'affiche comme un build de développement (par exemple `v0.0.1-beta.40-3-gabc1234`), et le programme de mise à jour intégré à l'application ne touche pas aux builds de développement. Le premier `make dev-install` conserve le binaire de version stable sous `~/.pi/agent/bin/pi-web.release`. Un `pi install npm:@ygncode/pi-web@beta` ultérieur (ou `/pi-web update`) restaure un binaire de version stable ; relancez `make dev-install` pour revenir à votre build.
