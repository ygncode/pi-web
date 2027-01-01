<h1 align="center">pi-web</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dw/@ygncode/pi-web?label=downloads/wk&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · **Deutsch** · [中文](README.zh.md) · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

pi-web ist eine Weboberfläche für [pi](https://pi.dev), den Open-Source-Coding-Agenten. Es läuft auf deinem Computer, neben pi. Lies, setze fort und starte deine pi-Sitzungen im Browser, auf deinem Telefon oder auf einem anderen Computer.

<a href="https://ygncode.github.io/pi-web/">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../assets/media/run-readme-light.webp" />
    <img src="../assets/media/run-readme-dark.webp" width="100%" alt="In pi-web wird eine Nachricht gesendet, und die Schritte der Antwort erscheinen nacheinander in einem Bereich auf der rechten Seite" />
  </picture>
</a>

**[Website](https://ygncode.github.io/pi-web/)** · **[Dokumentation](https://ygncode.github.io/pi-web/guide)** · **[Telegram-Gruppe](https://t.me/+NJvFOTTa0wNjNTc9)**

> [!WARNING]
> pi-web ist in der **beta**-Phase. Dinge ändern sich und gehen manchmal kaputt.

## Installation

Unter macOS und Linux, in einem Terminal:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Unter Windows, in PowerShell:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Falls [pi](https://pi.dev) fehlt, wirst du gefragt, ob es installiert werden soll. pi-web startet und startet danach bei jeder Anmeldung erneut.

Wenn du pi hast, erledigt `pi install npm:@ygncode/pi-web@beta` dasselbe. **Mit npm 12** starte danach pi und gib einmal `/pi-web install` ein. Prüfe die Version mit `npm -v`. [Warum](../en/install.md#with-npm-12)

Öffne `http://127.0.0.1:31415` oder gib `/web` in pi ein. Es funktioniert unter macOS, Linux und Windows. [Weitere Installationswege](../en/install.md)

**Auf deinem Telefon:** Verbinde beide Geräte mit [Tailscale](https://tailscale.com), gib `/remote` in pi ein und scanne den Code. [Schritt für Schritt](../en/phone.md)

> [!CAUTION]
> Wer dein pi-web öffnen kann, kann Befehle auf deinem Computer ausführen. Standardmäßig kann das nur der Computer selbst. [Lies den Abschnitt zur Sicherheit](../en/security.md), bevor du das änderst.

## Was es kann

- **[Zeigt zuerst die Antwort.](../en/follow-work.md)** Jeder Arbeitsdurchlauf des Agenten ist eine Zeile. Öffne sie, um jeden Befehl, jede Änderung und jeden Gedanken zu sehen.
- **[Funktioniert auf deinem Telefon.](../en/phone.md)** Füge es zum Startbildschirm hinzu und erhalte eine Benachrichtigung, wenn pi fertig ist, auf jedem deiner Rechner.
- **[Lässt dich den Kurs ändern.](../en/chat.md)** Reihe die nächste Nachricht ein oder lenke pi während der Arbeit. Füge Bilder und Dateien hinzu oder führe mit `!` einen Befehl aus.
- **[Prüft Code.](../en/review-changes.md)** Lies den Diff Datei für Datei und lass ihn dir von einem Modell erklären. Kommentiere einzelne Zeilen, sende das Review an pi, dann committe und eröffne einen Pull Request. Lies die anderen Dateien des Projekts [neben dem Chat](../en/follow-work.md#look-through-the-files-of-a-project).
- **[Hat ein Terminal.](../en/browser-terminal.md)** Öffne eine Shell im Ordner einer Sitzung, auch auf deinem Telefon.
- **[Zeigt deine App.](../en/preview.md)** Öffne einen Dev-Server auf deinem Computer von jedem deiner Geräte aus.
- **[Verbindet deine Computer.](../en/machines.md)** Die Sitzungen aller deiner Rechner in einer Seitenleiste.
- **[Lässt eine Sitzung die anderen verwalten.](../en/manage-sessions.md)** Gib ihr mehrere Aufgaben. Sie startet für jede eine Sitzung, prüft die Arbeit und berichtet dir.
- **[Läuft nach Zeitplan.](../en/schedules.md)** Sende jeden Morgen oder nach einem Cron-Ausdruck einen Prompt.
- **[Teilt Sitzungen mit dem Terminal.](../en/terminal.md)** Beginne in dem einen, mach im anderen weiter.
- **[Nimmt Anweisungen von pi entgegen.](../en/pi-web-ctl.md)** „Starte eine Sitzung in ~/blog“, „wechsle in den Dunkelmodus“: Frag einfach.
- **[Sieht so aus, wie du es magst.](../en/customize.md)** Eigene Themes, Schriftarten und 14 Sprachen.

## Screenshots

Einige Bilder stammen aus einer früheren Version und zeigen noch **Schedules** oben auf der Seite. Der Eintrag befindet sich jetzt im Sitzungsmenü (**⋯**).

| Alle Rechner in einer Seitenleiste | Von pi erstellte Dateien |
|---|---|
| ![Die Projekte von zwei Rechnern in einer Seitenleiste](../assets/media/machines-dark.webp) | ![Die Vorschau einer HTML-Seite, die pi erstellt hat](../assets/media/artifacts-light.webp) |

![Drei Zeitpläne mit ihrer nächsten Ausführung](../assets/media/schedules-light.webp)

![pi-web auf einem Telefon: ein Chat, die Schritte eines Durchlaufs und die Liste der Projekte](../assets/pi-web-mobile-screenshot.png)

## Befehle in pi

| Befehl | Was er tut |
|---|---|
| `/web` | Öffnet die aktuelle Sitzung im Browser |
| `/remote` | Zeigt einen Code, um sie auf deinem Telefon zu öffnen |
| `/pi-web` | Zeigt den Status. `/pi-web help` listet die Unterbefehle auf: start, stop, restart, install, update, uninstall, token und weitere |
| `/refresh` | Lädt Nachrichten aus dem Browser in die Terminal-Sitzung |

## So funktioniert es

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

- **pi** schreibt jede Sitzung in eine Datei in `~/.pi/agent/sessions/`. pi-web liest dieselben Dateien, sodass Terminal und Browser dieselben Sitzungen anzeigen.
- Für jede Sitzung, in der du im Browser chattest, startet pi-web einen **`pi --mode rpc`**-Prozess. Ein untätiger Prozess endet nach 10 Minuten.
- **Tailscale Serve** gibt pi-web eine HTTPS-Adresse, die nur deine eigenen Geräte öffnen können.

[Architektur](../../docs/architecture/README.md) · [Konfiguration](../en/configuration.md)

## Hilfe

Beginne mit der [Fehlerbehebung](../en/troubleshooting.md). Frag in der [Telegram-Gruppe](https://t.me/+NJvFOTTa0wNjNTc9) oder [eröffne ein Issue](https://github.com/ygncode/pi-web/issues).

Wenn pi-web für dich nützlich ist, hilft ein Stern anderen, es zu finden, und ein [Sponsoring](https://github.com/sponsors/setkyar) oder ein [Kaffee](https://buymeacoffee.com/setkyar) helfen, das Projekt am Laufen zu halten.

## Entwicklung

pi-web befindet sich in einem frühen Stadium. Bitte [eröffne ein Issue](../../CONTRIBUTING.md), bevor du Code schreibst.

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### Deinen eigenen Build ausführen

Um den neuesten Code vor seiner Veröffentlichung zu nutzen, führe den Build dieses Checkouts als dein Haupt-pi-web aus:

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

Er verwendet denselben Dienst, Port, Token und dieselben Daten wie die normale Installation, sodass deine Tailscale-URL weiterhin funktioniert. Die Version wird als Dev-Build angezeigt (zum Beispiel `v0.0.1-beta.40-3-gabc1234`), und der Updater in der App lässt Dev-Builds unangetastet. Das erste `make dev-install` bewahrt das Release-Binary als `~/.pi/agent/bin/pi-web.release` auf. Ein späteres `pi install npm:@ygncode/pi-web@beta` (oder `/pi-web update`) stellt wieder ein Release-Binary her; führe `make dev-install` erneut aus, um zu deinem Build zurückzuwechseln.

## Lizenz

[MIT](../../LICENSE). pi-web ist ein Community-Projekt und steht in keiner Verbindung zu pi.
