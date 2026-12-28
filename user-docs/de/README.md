# Erste Schritte mit pi-web

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · **Deutsch** · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

pi-web ist eine Weboberfläche für [pi](https://pi.dev), den quelloffenen Coding-Agenten. Es läuft auf deinem Computer neben pi und zeigt deine pi-Sitzungen im Browser an. Du kannst sie lesen, fortsetzen und neue starten, entweder am Computer selbst oder mit dem Handy.

[![Eine Nachricht wird in pi-web gesendet, und die Schritte der Antwort erscheinen nacheinander in einem Bereich auf der rechten Seite](../assets/media/run-poster-dark.webp)](../assets/media/run-dark.mp4)

## Installation

Du brauchst zuerst [pi](https://pi.dev). Führe dann dieses Kommando in einem Terminal aus:

```bash
pi install npm:@ygncode/pi-web@beta
```

Das lädt pi-web herunter, startet es und startet es bei jeder Anmeldung neu. **Mit npm 12** startest du pi und gibst einmal `/pi-web install` ein. Prüfe die Version mit `npm -v`. [Warum](install.md#with-npm-12) pi-web funktioniert unter macOS, Linux und Windows. [Weitere Installationswege](install.md)

## Öffnen

- **Am selben Computer:** Öffne `http://127.0.0.1:31415` oder gib in pi `/web` ein, um die aktuelle Sitzung zu öffnen. Wenn pi-web nach einem Token fragt, zeigt es dir `/pi-web token` in pi an.
- **Auf dem Handy:** Verbinde beide Geräte mit [Tailscale](https://tailscale.com), gib in pi `/remote` ein und scanne den Code. [pi auf dem Handy nutzen](phone.md)

Noch keine Sitzung? pi-web fragt nach einem Projektordner und startet dort deine erste Sitzung. Sitzungen, die du im Terminal gestartet hast, sind schon in der Liste.

## Was du mit pi-web machen kannst

| Du willst … | Lies |
|---|---|
| Vom Sofa oder aus dem Zug arbeiten | [pi auf dem Handy nutzen](phone.md) |
| Nachrichten, Bilder und Befehle senden oder den Kurs ändern, während pi arbeitet | [Mit pi chatten](chat.md) |
| Sehen, was pi Schritt für Schritt getan hat | [Die Arbeit verfolgen](follow-work.md) |
| Den Code prüfen, bevor er committet wird | [Änderungen prüfen](review-changes.md) |
| Eine Sitzung finden, forken, archivieren oder herunterladen | [Sitzungen verwalten](sessions.md) |
| Jeden Morgen einen Prompt ausführen | [Zeitpläne](schedules.md) |
| pi auf mehreren Computern von einer Seite aus nutzen | [Mehrere Rechner](machines.md) |
| Eine Sitzung andere starten und prüfen lassen | [Eine Sitzung steuert andere](manage-sessions.md) |
| Zwischen Terminal und Browser wechseln | [Terminal und Browser](terminal.md) |
| Einen Assistenten für mehr als Code haben | [Persönlicher Assistent](personal-assistant.md) |
| Modelle wählen oder pi mehr Werkzeuge geben | [Modelle und MCP](models-and-mcp.md) |
| Es nach deinem Geschmack gestalten | [Designs und Schriften](customize.md) |
| pi für dich pi-web steuern lassen | [pi-web-ctl](pi-web-ctl.md) |

## Gut zu wissen

- **pi-web befindet sich in der Beta.** Dinge ändern sich und gehen manchmal kaputt. Wenn etwas nicht funktioniert, beginne mit der [Fehlerbehebung](troubleshooting.md).
- **Es ist ein Community-Projekt.** Es stammt nicht von den Machern von pi.
- **Wer dein pi-web öffnen kann, kann Befehle auf deinem Computer ausführen,** weil pi das kann. Lies [Sicherheit](security.md), bevor du eine Adresse teilst.
- **Eine Katze kann die Seite verdecken.** Sie bittet dich nach 25 Minuten um eine Pause und um 23:00 Uhr darum, schlafen zu gehen. Die Zeiten kannst du unter **Einstellungen → Katzen-Wächter** ändern oder die Katze ausschalten.

## Das Projekt unterstützen

pi-web ist kostenlos und quelloffen. Du kannst mit einem [Stern auf GitHub](https://github.com/ygncode/pi-web), einem [Sponsoring](https://github.com/sponsors/setkyar) oder einem [Kaffee](https://buymeacoffee.com/setkyar) helfen. Fragen sind in der [Telegram-Gruppe](https://t.me/+NJvFOTTa0wNjNTc9) willkommen.
