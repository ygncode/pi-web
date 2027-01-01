# Erste Schritte mit pi-web

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · **Deutsch** · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

pi-web ist eine Weboberfläche für [pi](https://pi.dev), den Open-Source-Coding-Agenten. Es läuft auf deinem Computer neben pi und zeigt deine pi-Sitzungen im Browser. Du kannst sie lesen, fortsetzen und neue starten, von diesem Computer oder von deinem Handy aus.

[![In pi-web wird eine Nachricht gesendet, und die Schritte der Antwort erscheinen nacheinander in einem Bereich rechts](../assets/media/run-poster-dark.webp)](../assets/media/run-dark.mp4)

## Installation

Zuerst brauchst du [pi](https://pi.dev). Führe dann das hier in einem Terminal aus:

```bash
pi install npm:@ygncode/pi-web@beta
```

Damit wird pi-web heruntergeladen und gestartet, und es startet danach bei jeder Anmeldung wieder. **Mit npm 12** musst du einmal pi starten und `/pi-web install` eingeben. Deine Version prüfst du mit `npm -v`. [Warum](install.md#with-npm-12) Es läuft unter macOS, Linux und Windows. [Andere Installationswege](install.md)

## pi-web öffnen

- **Auf demselben Computer:** Rufe `http://127.0.0.1:31415` auf oder gib in pi `/web` ein, um die Sitzung zu öffnen, in der du gerade bist. Wenn pi-web nach einem Token fragt, zeigt ihn dir `/pi-web token` in pi an.
- **Auf deinem Handy:** Verbinde beide Geräte mit [Tailscale](https://tailscale.com), gib in pi `/remote` ein und scanne den Code. [pi auf dem Handy nutzen](phone.md)

Noch keine Sitzung? pi-web fragt nach einem Projektordner und startet dort deine erste. Sitzungen, die du im Terminal gestartet hast, stehen schon in der Liste.

## Was du mit pi-web machen kannst

| Du möchtest … | Lies |
|---|---|
| Vom Sofa oder aus dem Zug arbeiten | [pi auf dem Handy nutzen](phone.md) |
| Nachrichten, Bilder und Befehle senden oder die Richtung ändern, während pi arbeitet | [Mit pi chatten](chat.md) |
| Schritt für Schritt sehen, was pi getan hat | [Die Arbeit verfolgen](follow-work.md) |
| Den Code vor dem Commit prüfen oder ihn dir erklären lassen | [Änderungen prüfen](review-changes.md) |
| Die Dateien eines Projekts lesen und bearbeiten | [Der Tab „Dateien“](follow-work.md#look-through-the-files-of-a-project) |
| Dir die App ansehen, die pi gerade baut | [Vorschau laufender Apps](preview.md) |
| Selbst Befehle eingeben | [Terminal nutzen](browser-terminal.md) |
| Eine Sitzung finden, forken, archivieren oder herunterladen | [Sitzungen verwalten](sessions.md) |
| Jeden Morgen einen Prompt ausführen | [Zeitpläne](schedules.md) |
| pi auf mehreren Computern von einer Seite aus nutzen | [Mehrere Rechner](machines.md) |
| Eine Sitzung andere starten und überprüfen lassen | [Sitzung steuert Sitzungen](manage-sessions.md) |
| Zwischen Terminal und Browser hin- und herwechseln | [Terminal und Browser](terminal.md) |
| Einen Assistenten haben, der mehr kann als Code | [Persönlicher Assistent](personal-assistant.md) |
| Modelle wählen oder pi mehr Werkzeuge geben | [Modelle und MCP-Server](models-and-mcp.md) |
| Das Aussehen an deinen Geschmack anpassen | [Designs, Schriften und Sprache](customize.md) |
| pi pi-web für dich steuern lassen | [pi-web-ctl](pi-web-ctl.md) |

## Gut zu wissen

- **pi-web ist in der Beta-Phase.** Manches ändert sich, und manchmal geht etwas kaputt. Wenn etwas nicht funktioniert, schau zuerst unter [Fehlerbehebung](troubleshooting.md) nach.
- **Es ist ein Community-Projekt.** Es stammt nicht von den Entwicklern von pi.
- **Wer dein pi-web öffnen kann, kann auf deinem Computer Befehle ausführen,** weil pi das kann. Lies [Sicherheit](security.md), bevor du eine Adresse weitergibst.
- **Eine Katze verdeckt vielleicht die Seite.** Sie bittet dich, nach 25 Minuten eine Pause zu machen und um 23:00 Uhr schlafen zu gehen. Unter **Einstellungen → Katzen-Wächter** kannst du die Zeiten ändern oder die Funktion ausschalten.

## Das Projekt unterstützen

pi-web ist kostenlos und Open Source. Du kannst mit einem [Stern auf GitHub](https://github.com/ygncode/pi-web), einem [Sponsoring](https://github.com/sponsors/setkyar) oder einem [Kaffee](https://buymeacoffee.com/setkyar) helfen. Fragen sind in der [Telegram-Gruppe](https://t.me/+NJvFOTTa0wNjNTc9) willkommen.
