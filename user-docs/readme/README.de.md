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

Steuere deinen [pi](https://pi.dev)-Coding-Agenten von deinem Smartphone, Tablet oder Laptop aus – überall in deinem Netzwerk oder aus der Ferne über Tailscale.

Es ist eine vollwertige PWA, du kannst sie also installieren und auf jedem Gerät wie eine native App verwenden. Betrachte es als deinen ganz persönlichen KI-Arbeitsbereich – wie Claude's Cowork, aber mit verschiedenen Modellen: Chatte mit unterschiedlichen Modellen, programmiere vom Smartphone aus oder mach daraus einen [persönlichen Assistenten](../en/personal-assistant.md), der auf deinem Rechner lebt.

Mach es zu deinem: Wechsle Themes und Schriftarten und nutze es in deiner eigenen Sprache – pi-web wird mit mehreren Sprachen ausgeliefert, und du kannst deine eigene hinzufügen. Weitere Funktionen sind unterwegs, aber es wird nicht überladen: Alles, was du nicht brauchst, lässt sich in den Einstellungen abschalten.

</div>

> [!WARNING]
> pi-web befindet sich derzeit in der **beta**. Es wird sich einiges ändern, und es wird auch mal etwas kaputtgehen!

> [!TIP]
> Neu hier? **[Lies das Benutzerhandbuch →](../en/README.md)** für einen vollständigen Überblick über Funktionen, Installationsschritte und Tipps. ([Andere Sprachen →](../README.md))

## Screenshots

<div align="center">
  <img src="../assets/pi-web-desktop-screenshot.png" alt="Desktop" width="90%" /><br />
  <em>Desktop</em>
  <br /><br />
  <img src="../assets/pi-web-mobile-screenshot.png" alt="Mobile" width="90%" /><br />
  <em>Mobil</em>
</div>

## Wie alles zusammenspielt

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

- **pi** schreibt den Gesprächsverlauf während der Arbeit als JSONL nach `~/.pi/agent/sessions/`.
- **pi-web** ist ein Go-Server, der diese Dateien liest, sie im Browser darstellt und Live-Aktualisierungen per SSE streamt.
- **pi --mode rpc**-Worker verarbeiten im Browser gestartete Chats – einer pro Sitzung, nach 10 Minuten Inaktivität beendet.
- **fsnotify** überwacht das Sitzungsverzeichnis, sodass der Browser innerhalb von Millisekunden nach neuer Ausgabe neu lädt.
- **Tailscale Serve** veröffentlicht den localhost-Server als HTTPS-Endpunkt in deinem Tailnet.

## Installation

```bash
pi install npm:@ygncode/pi-web@beta
```

Das war's – der Befehl lädt die passende Binärdatei herunter, richtet den Autostart ein und registriert die Befehle `/web`, `/pi-web`, `/remote` und `/refresh`.

Öffne nach der Installation `http://127.0.0.1:31415` in deinem Browser. In pi öffnest du mit `/web` die aktuelle Sitzung sofort im Browser. Wenn Tailscale auf deinem Rechner läuft, veröffentlicht pi-web automatisch einen HTTPS-Endpunkt in deinem Tailnet – mit `/remote` erhältst du in pi einen QR-Code und eine URL für jedes Gerät in deinem Tailnet.

> **Fernzugriff unter macOS:** Installiere und öffne Tailscale interaktiv, bestätige die Administratorabfrage und melde dich an. Führe dann `/pi-web restart` aus und anschließend `/remote`.

Informationen zu manueller Installation, Binär-Downloads oder dem Bauen aus dem Quellcode findest du unter [user-docs/install.md](../en/install.md).

## Mehrere Rechner

Ein einzelnes pi-web kann über Tailscale auch die pi-Sitzungen auf deinen anderen Rechnern nutzen: Füge sie unter **Einstellungen → Rechner** hinzu und sieh dann die Projekte und Sitzungen von allen in einer Seitenleiste, oder wähle in der Kopfzeile einen einzelnen aus. Die **Einstellungen** in diesem pi-web verwalten sie alle. Siehe [Anleitung zur Einrichtung](../en/install.md#use-your-other-machines).

> [!WARNING]
> Wer ein pi-web nutzen kann, kann auf jedem dort hinzugefügten Rechner Befehle ausführen.

## Pi-Integration

Nach `pi install npm:@ygncode/pi-web@beta` stehen dir folgende Befehle zur Verfügung:

| Befehl | Funktion |
|---------|--------------|
| `/web` | Öffnet die aktuelle Sitzung im Browser (SSH-fähig: überspringt den Browser und zeigt nur die URL an) |
| `/pi-web` | Zeigt Status, Version oder Pfad der Binärdatei an; startet/stoppt/startet den Server neu; zeigt oder setzt das Zugriffstoken; aktualisiert pi-web (`/pi-web help` listet die Unterbefehle auf) |
| `/remote` | Zeigt einen QR-Code und eine URL für den Fernzugriff über Tailscale an |
| `/refresh` | Holt neue Nachrichten, die in entfernten Browsern geschrieben wurden, zurück in die Terminalsitzung |

Die **automatische Betitelung** von Sitzungen ist direkt in pi-web integriert und wird auf der Seite `/settings` konfiguriert. Sie ist **standardmäßig aktiviert** und benennt Sitzungen automatisch. Du kannst Folgendes festlegen:

- **Wann betitelt wird** – einmal pro Sitzung oder bei jeder neuen Nachricht (Standard).
- **Titelmodell** – standardmäßig eine kostenlose, sofortige **integrierte Wortheuristik (keine KI)**, oder wähle ein Modell (z. B. ein kleines/schnelles) für intelligentere, vom Modell verfasste Titel.

Das Paket installiert außerdem die pi-web-Binärdatei nach `~/.pi/agent/bin/pi-web` und richtet den Autostart bei der Anmeldung ein.

## Autostart bei der Anmeldung

Der Befehl `pi install npm:@ygncode/pi-web@beta` richtet dies automatisch ein:

| Betriebssystem | Mechanismus |
|----|-----------|
| macOS | launchd-plist unter `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | systemd-Benutzerdienst unter `~/.config/systemd/user/pi-web.service` |
| Windows | `HKCU`-Run-Schlüsseleintrag, der einen versteckten Starter in `~/.config/pi-web/` ausführt |

Um ein Token für den Fernzugriff festzulegen, erstelle `~/.config/pi-web/env`:

```
PI_WEB_TOKEN=your-token-here
```

Weitere Details (manuelle Einrichtung, eigene Ports, Bindung an Nicht-Loopback-Adressen) findest du unter [user-docs/install.md](../en/install.md).

## Entwicklung

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### Deinen eigenen Build ausführen

Um den neuesten Code schon vor der Veröffentlichung zu nutzen, führe den Build dieses Checkouts als dein Haupt-pi-web aus:

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

Er verwendet denselben Dienst, Port, dasselbe Token und dieselben Daten wie die normale Installation, sodass deine Tailscale-URL weiterhin funktioniert. Die Version wird als Entwicklungs-Build angezeigt (zum Beispiel `v0.0.1-beta.40-3-gabc1234`), und der integrierte Updater lässt Entwicklungs-Builds unangetastet. Das erste `make dev-install` bewahrt die Release-Binärdatei als `~/.pi/agent/bin/pi-web.release` auf. Ein späteres `pi install npm:@ygncode/pi-web@beta` (oder `/pi-web update`) stellt wieder eine Release-Binärdatei her; führe `make dev-install` erneut aus, um zu deinem Build zurückzuwechseln.
