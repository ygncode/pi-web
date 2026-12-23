<h1 align="center">pi-web (Remote Control Your Pi)</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dt/@ygncode/pi-web?label=downloads&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · **Deutsch** · [中文](README.zh.md) · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

---
<div align="center">

Steuere deinen [pi](https://pi.dev)-Coding-Agenten von deinem Handy, Tablet oder Laptop aus — überall in deinem Netzwerk oder remote über Tailscale.

Es ist eine vollwertige PWA, die du installieren und wie eine native App auf jedem Gerät verwenden kannst. Stell es dir als deinen eigenen persönlichen KI-Arbeitsbereich vor — wie Claudes Cowork, aber mit anderen Modellen — chatte modellübergreifend, programmiere von deinem Handy aus oder mach daraus einen [persönlichen Assistenten](user-docs/en/personal-assistant.md), der auf deinem Rechner lebt.

Mach es zu deinem: Wechsle Themes und Schriftarten und verwende es in deiner eigenen Sprache — pi-web wird mit mehreren Sprachen ausgeliefert und du kannst deine eigene hinzufügen. Weitere Funktionen sind unterwegs, aber es wird nicht aufgebläht: Alles, was du nicht brauchst, lässt sich in den Einstellungen abschalten.

</div>

> [!WARNING]
> pi-web befindet sich derzeit in der **beta**. Dinge werden sich ändern und kaputtgehen!

> [!TIP]
> Neu hier? **[Lies den Benutzerleitfaden →](user-docs/en/README.md)** für eine vollständige Tour der Funktionen, Installationsschritte und Tipps. ([Andere Sprachen →](../README.md))

## Screenshots

<div align="center">
  <img src="../assets/pi-web-desktop-screenshot.png" alt="Desktop" width="90%" /><br />
  <em>Desktop</em>
  <br /><br />
  <img src="../assets/pi-web-mobile-screenshot.png" alt="Mobile" width="90%" /><br />
  <em>Mobile</em>
</div>

## How It Fits Together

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

- **pi** schreibt Konversations-JSONL nach `~/.pi/agent/sessions/`, während es arbeitet.
- **pi-web** ist ein Go-Server, der diese Dateien liest, sie im Browser rendert und Live-Updates per SSE streamt.
- **pi --mode rpc**-Worker übernehmen vom Browser initiierte Chats — einer pro Session, nach 10 Min. Inaktivität beendet.
- **fsnotify** überwacht das Sessions-Verzeichnis, sodass der Browser innerhalb von Millisekunden nach neuer Ausgabe neu lädt.
- **Tailscale Serve** veröffentlicht den localhost-Server als HTTPS-Endpunkt in deinem Tailnet.

## Install

```bash
pi install npm:@ygncode/pi-web@beta
```

Das war's — es lädt das passende Binary herunter, richtet den Autostart ein und registriert die Befehle `/web`, `/pi-web`, `/remote` und `/refresh`.

Nach der Installation öffne `http://127.0.0.1:31415` in deinem Browser. Verwende aus pi heraus `/web`, um die aktuelle Session sofort im Browser zu öffnen. Wenn Tailscale auf deinem Rechner läuft, veröffentlicht pi-web automatisch einen HTTPS-Endpunkt in deinem Tailnet — verwende `/remote` aus pi, um einen QR-Code und eine URL für jedes Gerät in deinem Tailnet zu erhalten.

> **macOS-Fernzugriff:** Installiere und öffne Tailscale interaktiv, genehmige die Administrator-Abfrage und melde dich an. Führe dann `/pi-web restart` aus, gefolgt von `/remote`.

Für manuelle Installationen, Binary-Downloads oder das Bauen aus dem Quellcode siehe [user-docs/install.md](user-docs/en/install.md).

## Pi Integration

Nach `pi install npm:@ygncode/pi-web@beta` erhältst du:

| Befehl | Was er tut |
|---------|--------------|
| `/web` | Öffnet die aktuelle Session im Browser (SSH-bewusst: überspringt den Browser und zeigt nur die URL) |
| `/pi-web` | Zeigt Status, Version, startet/stoppt/startet den Server neu oder aktualisiert ihn |
| `/remote` | Zeigt einen QR-Code und eine URL für den Fernzugriff über Tailscale |
| `/refresh` | Holt neue Nachrichten, die von Remote-Browsern geschrieben wurden, zurück in die Terminal-Session |

Die **automatische Titelvergabe** für Sessions ist direkt in pi-web integriert und wird auf der Seite `/settings` konfiguriert. Sie ist **standardmäßig aktiviert** und benennt Sessions automatisch. Du kannst wählen:

- **Wann titeln** — einmal pro Session oder bei jeder neuen Nachricht (Standard).
- **Titelmodell** — standardmäßig eine kostenlose, sofortige **eingebaute Wort-Heuristik (keine KI)** oder wähle ein Modell (z. B. ein kleines/schnelles) für intelligentere, modellgeschriebene Titel.

Das Paket installiert außerdem das pi-web-Binary nach `~/.pi/agent/bin/pi-web` und richtet den Autostart bei der Anmeldung ein.

## Auto-Start on Login

Der Befehl `pi install npm:@ygncode/pi-web@beta` richtet dies automatisch ein:

| OS | Mechanismus |
|----|-----------|
| macOS | launchd-Plist unter `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | systemd-Benutzerdienst unter `~/.config/systemd/user/pi-web.service` |
| Windows | `HKCU`-Run-Key-Eintrag, der einen versteckten Starter in `~/.config/pi-web/` startet |

Um ein Token für den Fernzugriff zu setzen, erstelle `~/.config/pi-web/env`:

```
PI_WEB_TOKEN=your-token-here
```

Für weitere Details (manuelle Einrichtung, benutzerdefinierte Ports, Nicht-Loopback-Bindungen) siehe [user-docs/install.md](user-docs/en/install.md).

## Development

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### Run your own build

Um den neuesten Code vor der Veröffentlichung zu verwenden, führe den Build dieses Checkouts als dein Haupt-pi-web aus:

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

Es verwendet denselben Dienst, Port, dasselbe Token und dieselben Daten wie die normale Installation, sodass deine Tailscale-URL weiterhin funktioniert. Die Version wird als Dev-Build angezeigt (zum Beispiel `v0.0.1-beta.40-3-gabc1234`), und der In-App-Updater lässt Dev-Builds in Ruhe. Das erste `make dev-install` behält das Release-Binary als `~/.pi/agent/bin/pi-web.release`. Ein späteres `pi install npm:@ygncode/pi-web@beta` (oder `/pi-web update`) setzt wieder ein Release-Binary ein; führe erneut `make dev-install` aus, um zu deinem Build zurückzuwechseln.
