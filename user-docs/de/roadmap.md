# Roadmap

pi-web richtet sich an zwei Zielgruppen:

- **Für Entwickler** — die im Terminal arbeiten, aber Sitzungen mobil fortsetzen, an einen Remote-Server übergeben oder laufende Aufgaben von überall im Blick behalten möchten.
- **Für Nicht-Entwickler** — die einfach eine schöne AI-App möchten, die funktioniert. Öffnen, tippen, loslegen. Kein Terminal, kein SSH, keine Verwirrung. Wie die benutzerfreundlichsten AI-Tools, aber mit freier Modellwahl und Open-Source-Freiheit.

Das kommt als Nächstes.

---

## Jetzt (veröffentlicht)

Alles, was in [der Feature-Tabelle](README.md#what-you-can-do-with-pi-web) aufgeführt ist, ist bereits verfügbar.

Funktionen, die früher auf dieser Roadmap standen und inzwischen veröffentlicht wurden:

| Feature | Was es kann |
|---|---|
| **Steuerung / Warteschlange** ([#46](https://github.com/ygncode/pi-web/issues/46)) | Folgeanweisungen senden, während pi noch läuft, oder Nachrichten für den nächsten Durchlauf einreihen. |
| **Scheduler** ([#44](https://github.com/ygncode/pi-web/issues/44)) | Prompts automatisch ausführen lassen — tägliche Stand-ups, morgendliche Zusammenfassungen, wiederkehrende Aufgaben — über die Seite `/schedules`. |
| **Konfigurierbare Anzeigevorgaben** ([#48](https://github.com/ygncode/pi-web/issues/48)) | Festlegen, wie Thinking, Tools und Tool-Ausgaben in allen Sitzungen angezeigt werden. |
| **Git-Diff** (Teil von [#47](https://github.com/ygncode/pi-web/issues/47)) | Nicht committete Änderungen im Arbeitsverzeichnis im Sitzungs-Diff-Dialog ansehen und mit Review-Kommentaren versehen. |
| **`/compact`** ([#41](https://github.com/ygncode/pi-web/issues/41)) | Ein langes Gespräch über das Kontext-Popover oder durch Eingabe von `/compact` komprimieren — ganz ohne Terminal. |

---

## Als Nächstes

| # | Feature | Was es kann |
|---|---|---|
| [#50](https://github.com/ygncode/pi-web/issues/50) | **Telegram- und Discord-Bots** | Über Telegram oder Discord mit pi chatten — ideal für persönliche Assistenten-Workflows unterwegs. |
| [#49](https://github.com/ygncode/pi-web/issues/49) | **Nutzungseinblicke** | Sitzungsübergreifende Token-Erfassung, Kostenschätzung und Analysen — über die Aufschlüsselung pro Sitzung im Sitzungsmenü hinaus. |

---

## Geplant

| # | Feature | Was es kann |
|---|---|---|
| [#47](https://github.com/ygncode/pi-web/issues/47) | **Datei-Explorer** | Den Projekt-Dateibaum direkt in pi-web durchsuchen. Optional aktivierbar, damit er nicht im Weg ist. |
| [#43](https://github.com/ygncode/pi-web/issues/43) | **Anpassbare Tastenkürzel** | Jedes Tastenkürzel so belegen, wie es deinem Muskelgedächtnis entspricht. |

---

## Vision

Das langfristige Ziel: pi-web soll **die Benutzeroberfläche für pi** sein — für alle.

- **Nicht-Entwickler** öffnen es wie jede andere App. Modell auswählen. Tippen. Fertig. Ganz ohne Kommandozeile.
- **Entwickler** erhalten tiefe Integration — Remote-Übergabe, Dashboards für mehrere Sitzungen, Git-bewusstes Browsen, Messaging-Bots.
- **Alle** erhalten freie Modellwahl, Open-Source-Transparenz und eine UI, die sich in jedem Schritt durchdacht anfühlt.

---

> 💡 Hast du eine Idee? [Erstelle ein Issue](https://github.com/ygncode/pi-web/issues/new) oder beteilige dich an der Diskussion.
