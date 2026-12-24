<h1 align="center">pi-web (Remote Control Your Pi)</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dt/@ygncode/pi-web?label=downloads&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · **Deutsch** · [中文](README.zh.md) · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

<div align="center">

Steuere deinen [pi](https://pi.dev) Coding-Agenten von deinem Smartphone, Tablet oder Laptop aus — überall in deinem Netzwerk oder remote über Tailscale.

Es ist eine vollständige PWA, du kannst sie also installieren und wie eine native App auf jedem Gerät nutzen. Stell es dir wie deinen eigenen persönlichen KI-Workspace vor — ähnlich wie Claudes Cowork, aber mit verschiedenen Modellen — chatte modellübergreifend, code vom Smartphone aus oder verwandle es in einen [persönlichen Assistenten](user-docs/en/personal-assistant.md), der auf deinem Rechner lebt.

Mach es zu deinem: wechsle Themes und Schriftarten und nutze es in deiner eigenen Sprache — pi-web wird mit mehreren Sprachen ausgeliefert und du kannst deine eigene hinzufügen. Weitere Funktionen sind unterwegs, aber es wird nicht überladen: Alles, was du nicht brauchst, lässt sich in den Einstellungen abschalten.

</div>

> [!WARNING]
> pi-web befindet sich derzeit in der **beta**-Phase. Dinge werden sich ändern und kaputtgehen!

> [!TIP]
> Neu hier? **[Lies die Bedienungsanleitung →](user-docs/en/README.md)** für einen vollständigen Rundgang durch die Funktionen, Installationsschritte und Tipps. ([Weitere Sprachen →](../README.md))

## Screenshots

<div align="center">
  <img src="../assets/pi-web-desktop-screenshot.png" alt="Desktop" width="90%" /><br />
  <em>Desktop</em>
  <br /><br />
  <img src="../assets/pi-web-mobile-screenshot.png" alt="Mobile" width="90%" /><br />
  <em>Mobil</em>
</div>

## So passt es zusammen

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

- **pi** schreibt während seiner Arbeit Konversations-JSONL nach `~/.pi/agent/sessions/`.
- **pi-web** ist ein Go-Server, der diese Dateien liest, sie im Browser rendert und Live-Updates per SSE streamt.
- **pi --mode rpc**-Worker übernehmen vom Browser initiierte Chats — einer pro Session, nach 10 Minuten Leerlauf beendet.
- **fsnotify** überwacht das Sessions-Verzeichnis, damit der Browser innerhalb von Millisekunden nach neuer Ausgabe neu lädt.
- **Tailscale Serve** veröffentlicht den Localhost-Server als HTTPS-Endpunkt in deinem Tailnet.

## Installation

```bash
pi install npm:@ygncode/pi-web@beta
```

Das war's — es lädt das passende Binary herunter, richtet den Autostart ein und registriert die Befehle `/web`, `/pi-web`, `/remote` und `/refresh`.

Nach der Installation öffnest du `http://127.0.0.1:31415` in deinem Browser. Von pi aus kannst du mit `/web` die aktuelle Session sofort im Browser öffnen. Wenn Tailscale auf deinem Rechner läuft, veröffentlicht pi-web automatisch einen HTTPS-Endpunkt in deinem Tailnet — mit `/remote` bekommst du von pi aus einen QR-Code und eine URL für jedes Gerät in deinem Tailnet.

> **macOS Remote-Zugriff:** Installiere und öffne Tailscale interaktiv, bestätige die Administratorabfrage und melde dich an. Führe dann `/pi-web restart` aus, gefolgt von `/remote`.

Für manuelle Installationen, Binary-Downloads oder das Bauen aus dem Quellcode siehe [user-docs/install.md](user-docs/en/install.md).

## Pi-Integration

Nach `pi install npm:@ygncode/pi-web@beta` erhältst du:

| Befehl | Was er tut |
|---------|--------------|
| `/web` | Öffnet die aktuelle Session in deinem Browser (SSH-fähig: überspringt den Browser und zeigt nur die URL an) |
| `/pi-web` | Zeigt Status, Version oder Binary-Pfad an; startet/stoppt/startet den Server neu; zeigt oder setzt das Zugriffstoken; aktualisiert (`/pi-web help` listet die Unterbefehle auf) |
| `/remote` | Zeigt einen QR-Code und eine URL für den Remote-Zugriff über Tailscale an |
| `/refresh` | Holt neue, von Remote-Browsern geschriebene Nachrichten zurück in die Terminal-Session |

Die **automatische Titelseitenerstellung** für Sessions ist direkt in pi-web integriert und wird auf der Seite `/settings` konfiguriert. Sie ist **standardmäßig aktiviert** und benennt Sessions automatisch. Du kannst wählen:

- **Wann benannt wird** — einmal pro Session oder bei jeder neuen Nachricht (Standard).
- **Titelmodell** — standardmäßig eine kostenlose, sofortige **eingebaute Wortheuristik (keine KI)** oder wähle ein Modell (z. B. ein kleines/schnelles) für intelligentere, vom Modell geschriebene Titel.

Das Paket installiert außerdem das pi-web-Binary nach `~/.pi/agent/bin/pi-web` und richtet den Autostart bei der Anmeldung ein.

## Autostart bei der Anmeldung

Der Befehl `pi install npm:@ygncode/pi-web@beta` richtet dies automatisch ein:

| Betriebssystem | Mechanismus |
|----|-----------|
| macOS | launchd-Plist unter `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | systemd-User-Service unter `~/.config/systemd/user/pi-web.service` |
| Windows | Eintrag im `HKCU`-Run-Schlüssel, der einen versteckten Starter in `~/.config/pi-web/` startet |

Um ein Token für den Remote-Zugriff zu setzen, erstelle `~/.config/pi-web/env`:

```
PI_WEB_TOKEN=your-token-here
```

Für weitere Details (manuelle Einrichtung, benutzerdefinierte Ports, Non-Loopback-Bindings) siehe [user-docs/install.md](user-docs/en/install.md).

## Entwicklung

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### Deinen eigenen Build verwenden

Um den neuesten Code vor dessen Release zu nutzen, führe den Build dieses Checkouts als dein Haupt-pi-web aus:

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

Es verwendet denselben Service, Port, Token und dieselben Daten wie die normale Installation, sodass deine Tailscale-URL weiter funktioniert. Die Version erscheint als Dev-Build (zum Beispiel `v0.0.1-beta.40-3-gabc1234`), und der In-App-Updater lässt Dev-Builds unangetastet. Der erste `make dev-install` bewahrt das Release-Binary als `~/.pi/agent/bin/pi-web.release` auf. Ein späteres `pi install npm:@ygncode/pi-web@beta` (oder `/pi-web update`) spielt ein Release-Binary zurück; führe erneut `make dev-install` aus, um wieder auf deinen Build umzuschalten.
