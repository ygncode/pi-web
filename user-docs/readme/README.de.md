<h1 align="center">pi-web</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dw/@ygncode/pi-web?label=downloads/wk&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · **Deutsch** · [中文](README.zh.md) · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

pi-web ist eine Weboberfläche für [pi](https://pi.dev), den Open-Source-Coding-Agenten. Es läuft auf deinem Computer, direkt neben pi. Lies, setze fort und starte deine pi-Sitzungen im Browser, auf deinem Smartphone oder auf einem anderen Computer.

<a href="https://ygncode.github.io/pi-web/">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../assets/media/run-readme-light.webp" />
    <img src="../assets/media/run-readme-dark.webp" width="100%" alt="A message is sent in pi-web, and the steps of the answer appear one by one in a panel on the right" />
  </picture>
</a>

**[Website](https://ygncode.github.io/pi-web/)** · **[Dokumentation](https://ygncode.github.io/pi-web/guide)** · **[Telegram-Gruppe](https://t.me/+NJvFOTTa0wNjNTc9)**

> [!WARNING]
> pi-web befindet sich in der **beta**. Dinge ändern sich und gehen manchmal kaputt.

## Installation

Du benötigst [pi](https://pi.dev). Führe dann Folgendes aus:

```bash
pi install npm:@ygncode/pi-web@beta
```

pi-web startet und startet bei jeder Anmeldung erneut. **Mit npm 12** starte pi und gib einmalig `/pi-web install` ein. Prüfe die Version mit `npm -v`. [Warum](../en/install.md#with-npm-12)

Öffne `http://127.0.0.1:31415` oder gib `/web` in pi ein. Es funktioniert unter macOS, Linux und Windows. [Weitere Installationsmöglichkeiten](../en/install.md)

**Auf deinem Smartphone:** Verbinde beide Geräte mit [Tailscale](https://tailscale.com), gib `/remote` in pi ein und scanne den Code. [Schritt für Schritt](../en/phone.md)

> [!CAUTION]
> Jeder, der dein pi-web öffnen kann, kann Befehle auf deinem Computer ausführen. Standardmäßig kann das nur der Computer selbst. [Lies die Hinweise zur Sicherheit](../en/security.md), bevor du das änderst.

## Was es kann

- **[Zeigt zuerst die Antwort.](../en/follow-work.md)** Jeder Durchlauf der Agentenarbeit ist eine Zeile. Öffne sie, um jeden Befehl, jede Bearbeitung und jeden Gedanken zu sehen.
- **[Funktioniert auf deinem Smartphone.](../en/phone.md)** Füge es zum Startbildschirm hinzu und erhalte eine Benachrichtigung, wenn pi fertig ist.
- **[Lässt dich den Kurs ändern.](../en/chat.md)** Stelle die nächste Nachricht in die Warteschlange oder steuere um, während pi arbeitet. Füge Bilder, Dateien und Befehle hinzu.
- **[Überprüft Code.](../en/review-changes.md)** Kommentiere Zeilen im Diff, sende das Review an pi, committe dann und öffne einen Pull Request.
- **[Verbindet deine Computer.](../en/machines.md)** Die Sitzungen all deiner Rechner in einer Seitenleiste.
- **[Lässt eine Sitzung die anderen verwalten.](../en/manage-sessions.md)** Gib ihr mehrere Aufgaben. Sie startet für jede eine Sitzung, prüft die Arbeit und erstattet dir Bericht.
- **[Läuft nach Zeitplan.](../en/schedules.md)** Sende jeden Morgen einen Prompt oder über einen Cron-Ausdruck.
- **[Teilt Sitzungen mit dem Terminal.](../en/terminal.md)** Starte in einem, mache im anderen weiter.
- **[Nimmt Befehle von pi entgegen.](../en/pi-web-ctl.md)** „Starte eine Sitzung in ~/blog“, „wechsle in den Dunkelmodus“: frag einfach.
- **[Sieht so aus, wie du es magst.](../en/customize.md)** Eigene Themes, Schriftarten und 14 Sprachen.

## Screenshots

| Änderungen überprüfen | Alle Rechner in einer Seitenleiste |
|---|---|
| ![Zwei geänderte Dateien nebeneinander, mit einem Kommentar zu einer Zeile](../assets/media/diff-dark.webp) | ![Die Projekte zweier Rechner in einer Seitenleiste](../assets/media/machines-dark.webp) |
| **Zeitpläne** | **Von pi erstellte Dateien** |
| ![Drei Zeitpläne mit ihrer nächsten Ausführung](../assets/media/schedules-light.webp) | ![Die Vorschau einer von pi erstellten HTML-Seite](../assets/media/artifacts-light.webp) |

![pi-web auf einem Smartphone: ein Chat, die Schritte eines Durchlaufs und die Projektliste](../assets/pi-web-mobile-screenshot.png)

## Befehle in pi

| Befehl | Was er tut |
|---|---|
| `/web` | Öffnet die aktuelle Sitzung im Browser |
| `/remote` | Zeigt einen Code zum Öffnen auf deinem Smartphone |
| `/pi-web` | Zeigt den Status. `/pi-web help` listet die Unterbefehle auf: start, stop, restart, install, update, uninstall, token und mehr |
| `/refresh` | Lädt Nachrichten aus dem Browser in die Terminal-Sitzung |

## Wie es funktioniert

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
- Für jede Sitzung, mit der du im Browser chattest, startet pi-web einen **`pi --mode rpc`**-Prozess. Ein inaktiver Prozess wird nach 10 Minuten beendet.
- **Tailscale Serve** gibt pi-web eine HTTPS-Adresse, die nur deine eigenen Geräte öffnen können.

[Architektur](../../docs/architecture/README.md) · [Konfiguration](../en/configuration.md)

## Hilfe

Beginne mit der [Fehlerbehebung](../en/troubleshooting.md). Frage in der [Telegram-Gruppe](https://t.me/+NJvFOTTa0wNjNTc9) oder [öffne ein Issue](https://github.com/ygncode/pi-web/issues).

Wenn dir pi-web nützlich ist, hilft ein Stern anderen, es zu finden, und ein [Sponsoring](https://github.com/sponsors/setkyar) oder ein [Kaffee](https://buymeacoffee.com/setkyar) hilft dabei, es am Laufen zu halten.

## Entwicklung

pi-web befindet sich in einem frühen Stadium. Bitte [öffne ein Issue](../../CONTRIBUTING.md), bevor du Code schreibst.

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### Eigenen Build ausführen

Um den neuesten Code vor der Veröffentlichung zu nutzen, führe den Build dieses Checkouts als dein primäres pi-web aus:

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

Es verwendet denselben Dienst, Port, dasselbe Token und dieselben Daten wie die normale Installation, sodass deine Tailscale-URL weiterhin funktioniert. Die Version wird als Dev-Build angezeigt (zum Beispiel `v0.0.1-beta.40-3-gabc1234`), und der In-App-Updater lässt Dev-Builds unberührt. Das erste `make dev-install` behält die Release-Binärdatei als `~/.pi/agent/bin/pi-web.release`. Ein späteres `pi install npm:@ygncode/pi-web@beta` (oder `/pi-web update`) stellt wieder eine Release-Binärdatei her; führe `make dev-install` erneut aus, um wieder zu deinem Build zu wechseln.

## Lizenz

[MIT](../../LICENSE). pi-web ist ein Community-Projekt und nicht mit pi verbunden.
