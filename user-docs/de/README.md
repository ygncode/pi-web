# Willkommen bei pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · **Deutsch** · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Du überlegst, pi-web auszuprobieren? Mach es — du wirst es lieben.**

pi-web ist eine wunderschöne Web-Oberfläche und PWA für [pi](https://pi.dev) — den quelloffenen KI-Coding-Agenten. Sie lässt dich deine pi-Sessions in jedem Browser und auf jedem Gerät durchsuchen, lesen und fortsetzen, mit durchdachten Funktionen an jeder Ecke.

**pi-web wurde für zwei Arten von Menschen gebaut:**

- 🧑‍💻 **Für Entwickler** — die im Terminal leben, aber Sessions vom Handy aus fortsetzen, an einen Remote-Server übergeben oder lang laufende Aufgaben von überall aus überwachen wollen.
- ✨ **Für Nicht-Entwickler** — die einfach nur eine schöne KI-App wollen, die funktioniert. Öffnen, tippen, loslegen. Kein Terminal, kein SSH, keine Verwirrung. Wie die benutzerfreundlichsten KI-Tools, aber mit Modellauswahl und Open-Source-Freiheit.

---

## Warum pi-web?

Du bist mit pi in deinem Terminal schon tief im Flow. pi-web hält diesen Schwung aufrecht, wenn du dich von deinem Schreibtisch entfernst:

- **Von überall fortsetzen** — setze eine Session von deinem Handy, Tablet oder einem anderen Computer fort. Kein SSH, kein Termius — öffne einfach deinen Browser.
- **Multi-Session-Arbeitsbereich** — starte Arbeit in einer Session, während du eine andere streamen siehst. Blättere nach Projekt, suche nach Namen und finde schnell, was du brauchst.
- **Open-Source-Grundlage** — pi ist vollständig quelloffen und anbieterunabhängig. Du bist nicht an ein einzelnes Modell oder einen Anbieter gebunden. Auch pi-web ist quelloffen.
- **Sicherer Remote-Zugriff** — integrierte Token-Authentifizierung, damit du es bedenkenlos im LAN oder über Tailscale freigeben kannst.
- **Deine Arbeit teilen** — teile eine Session als statischen Snapshot in einem geheimen GitHub Gist oder lade sie als JSONL herunter.

> Neugierig auf die Hintergrundgeschichte? [Lies, warum wir es gebaut haben →](why.md)

---

## pi-web als dein persönlicher KI-Arbeitsbereich 🏠

pi-web ist eine PWA (Progressive Web App), du kannst sie also **wie eine native App installieren** — auf deinem Desktop, Laptop, Handy oder Tablet, ohne App Store. Auf dem Desktop öffnet sie sich in einem eigenen Fenster ohne Browser-Chrome, sodass sie aussieht und sich anfühlt wie eine echte Desktop-Anwendung.

Stell es dir als **dein eigenes Claude Cowork** vor — einen persönlichen KI-Arbeitsbereich, der auf deinem Rechner lebt — nur quelloffen und modellunabhängig:

- **Die ganze Basis gehört dir.** Wähle ein beliebiges Modell und wechsle, wann immer du willst. Ein lokales Modell läuft, ohne dass deine Daten deinen Rechner verlassen.
- **Auch Nicht-Techniker können es nutzen.** Richte pi-web auf ihrem Rechner ein, zeig ihnen einmal, wie es geht, und sie sind startklar. Deine Eltern, dein Partner, deine nicht technikaffinen Freunde — kein Terminal, kein SSH, nur eine vertraute Chat-Oberfläche.
- **Eine Einrichtung, viele Nutzer.** Installiere es auf deinem Desktop und teile deinen Bildschirm, oder gib es in deinem Heimnetzwerk frei, damit Familienmitglieder es auf ihren eigenen Geräten öffnen können.

Willst du mehr als Programmieren? Mach daraus einen dedizierten [persönlichen Assistenten](personal-assistant.md), der weiß, wer du bist, und auf deinem Rechner lebt — wie dein eigenes OpenClaw oder Hermes.

> 💡 **Profi-Tipp:** Installiere pi-web als PWA über Chrome/Edge (klicke auf das Installationssymbol in der Adressleiste) oder Safari (Teilen → Zum Dock hinzufügen). Sie wird von einer nativen App nicht mehr zu unterscheiden sein.

---

## Was du mit pi-web machen kannst

| | |
|---|---|
| 📱 **PWA** | Installiere pi-web als Progressive Web App auf Desktop, Handy oder Tablet für ein natives Gefühl. |
| 🔄 **Sessions fortsetzen** | Nimm jede Unterhaltung genau dort wieder auf, wo du aufgehört hast — Text, Bilder, Modell- und Thinking-Level-Wechsel, alles im Browser. |
| 🆕 **Neue Sessions starten** | Erstelle neue Sessions für jeden Projektpfad direkt über die Web-Oberfläche. |
| 📡 **Live-Streaming** | Sieh zu, wie pi-Antworten in Echtzeit mit ~ms Latenz hereinströmen. Der Follow-Modus hält dich an der neuesten Antwort. |
| 🎯 **Steuern & Queue** | Sende eine Nachfrage, während pi noch arbeitet, um die aktuelle Antwort zu steuern, oder reihe Nachrichten (mit Bildern) ein, die gesendet werden, sobald pi fertig ist. Eingereihte Nachrichten bleiben auf dem Server, gehen also auch dann raus, wenn du den Browser schließt. |
| ⚡ **Slash-Befehle & @Erwähnungen** | Tippe `/`, um eine Prompt-Vorlage oder einen Skill auszuwählen, oder `@`, um eine Datei oder einen Ordner aus dem Projekt zu vervollständigen. |
| ❓ **Fragenkarten** | Wenn pi eine Multiple-Choice-Frage stellt, antworte durch Klicken auf eine Option. |
| 🌲 **Baumansicht** | Navigiere pi's nativen Nachrichtenbaum im Tab „Outline“ — sieh die gesamte Unterhaltungsstruktur, spring zu jedem Zweig, filtere sie und beschrifte Einträge, die du wiederfinden willst. |
| 🔀 **Fork & Clone** | Verzweige eine Session von jeder Nachricht aus, um eine andere Richtung zu erkunden, ohne deinen Platz zu verlieren, oder klone die ganze Session. |
| 🔍 **Durchsuchen & suchen** | Blättere in der Seitenleiste nach Projekt durch Sessions, suche nach Namen oder spring mit `⌘K` hin — deine gesamte Session-Historie auf einen Blick. Wähle unter „Projekte verwalten“, welche Projekte angezeigt werden. |
| 🗄️ **Umbenennen, archivieren & löschen** | Benenne eine Session um und archiviere oder lösche eine Session oder ein ganzes Projekt in der Seitenleiste. Archivierte Sessions bleiben im Bereich „Archiv“, bis du sie wiederherstellst. |
| 🏷️ **Automatische Titel** | Sessions benennen sich selbst. Standardmäßig aktiv mit einer kostenlosen integrierten Heuristik; wähle in den Einstellungen ein Modell für intelligentere Titel. |
| 🌿 **Git-Integration** | Sieh und benenne den aktuellen Branch um und bitte pi, zu committen & zu pushen, einen Draft-PR zu öffnen oder ihn zu mergen — direkt aus dem Session-Viewer. |
| 🧾 **Diff-Review** | Öffne den Diff des unbestätigten Arbeitsverzeichnisses (Split oder Unified), hinterlasse Kommentare zu Zeilen und sende das Review an pi. |
| 📦 **Artefakte** | Von pi geschriebene Dateien und größere Codeblöcke, gesammelt in einem Seitenleisten-Tab zum Lesen, Kopieren oder Herunterladen. HTML, SVG und Markdown haben eine Vorschau. |
| 📝 **Notizblock** | Schreib Notizen, Todos oder schnelle Gedanken neben deinen Sessions, ohne die App zu wechseln. |
| 💬 **Anmerkungen** | Markiere und kommentiere jeden Teil einer Session oder eines Artefakts und sende deine Notizen an pi — ideal für Code-Reviews, Feedback oder zum Merken wichtiger Momente. |
| 🗨️ **btw-Chats** | Öffne einen schwebenden Seitenchat für eine schnelle Frage, ohne die laufende Session zu stören. |
| 📊 **Verbrauch & Kontext** | Sieh am Composer, wie voll das Kontextfenster ist, und im Session-Menü die Token, Kosten und die Aufschlüsselung nach Modell. |
| 🗓️ **Zeitpläne** | Lass einen Prompt zeitgesteuert laufen — stündlich, täglich, an Wochentagen, wöchentlich oder per Cron-Ausdruck — über die Seite `/schedules`. Jeder Lauf startet eine neue Session. |
| 🎨 **Themes & Anpassung** | Dark, Light, Nord, Dracula oder dein eigenes Theme. Wähle Oberflächen-, Inhalts- und Code-Schriften samt Größen und lege fest, ob Thinking und Tool-Aufrufe standardmäßig angezeigt werden — mach pi-web zu *deinem*. |
| 🌐 **Mehrsprachigkeit** | 14 integrierte Sprachen (Englisch, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Füge in den Einstellungen deine eigene Sprache hinzu. |
| 🔌 **MCP-Server** | Füge deine globalen MCP-Server in den Einstellungen hinzu, bearbeite, deaktiviere oder entferne sie, statt `mcp.json` von Hand zu bearbeiten. Neue Sessions übernehmen die Änderung; sende `/reload` in einer bereits laufenden Session. |
| 🐱 **Wohlbefinden & Pomodoro** | Zu viel Vibe-Coding ist nicht gesund. Integrierter Pomodoro-Timer mit Katzen-Begleiter und Schlaf-Erinnerungen, damit du im Gleichgewicht bleibst. |
| 📤 **Teilen & Exportieren** | Lade eine Session als JSONL herunter oder teile einen statischen Snapshot als geheimen GitHub Gist mit einem `pi.dev`-Vorschau-Link. Kopiere einen Link zu jeder einzelnen Nachricht. |
| 🔔 **Benachrichtigungen** | Ein Ton und eine Benachrichtigung, wenn eine Antwort fertig ist, mit Auswahl an Klingeltönen — bleib auf dem Laufenden, auch wenn pi-web in einem anderen Tab ist. Über HTTPS bekommst du auch Push-Benachrichtigungen. |
| 🌍 **Remote-Zugriff** | Erreiche pi-web von jedem Gerät in deinem Tailnet über Tailscale HTTPS, geschützt durch ein Token. `/remote` in pi zeigt einen QR-Code zum Scannen. |
| 🖥️ **Terminal-Übergabe** | Kopiere den Befehl `pi --session`, um eine Session im Terminal fortzusetzen. Ein Terminal-pi in derselben Session zeigt pi-web's Antwort live gestreamt, und `/refresh` holt aus dem Browser geschriebene Nachrichten herein. |
| ⬆️ **In-App-Updates** | Prüfe auf eine neue Version und aktualisiere & starte neu über das Session-Menü (Desktop). |
| ⌨️ **Tastenkürzel** | Vim-artige Navigation, Schnellaktionen — [vollständige Referenz →](keyboard-shortcuts.md) |
| 🤖 **Persönlicher Assistent** | Mach pi-web zu deinem eigenen KI-Assistenten, der auf deinem Computer lebt — wie OpenClaw oder Hermes. [Jetzt einrichten →](personal-assistant.md) |
| 🗓️ **Mit Zeitplänen sprechen** | Sag in einer pi-Session „füge einen Zeitplan um 2 Uhr morgens Singapur-Zeit hinzu, um …“ — `/skill:pi-web-schedule`. |
| 📝 **Mit Notizen & Einstellungen sprechen** | „Schreib das in die Notizen“ (`/skill:pi-web-notes`) oder „wechsle in den Dark Mode“ (`/skill:pi-web-settings`). |

---

## Schnellnavigation

| Wenn du suchst nach… | Lies |
|---|---|
| Installation, Konfiguration und Nutzung von pi-web | [install.md](install.md) |
| pi-web als persönlichen Assistenten nutzen | [personal-assistant.md](personal-assistant.md) |
| Referenz der Tastenkürzel | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Warum es pi-web gibt | [why.md](why.md) |
| Was als Nächstes kommt | [roadmap.md](roadmap.md) |
| Probleme bei der Installation? Lass dein LLM das beheben — gib ihm den Link zu llm-debug.md | [llm-debug.md](llm-debug.md) |

---

## Screenshots

| Desktop | Mobil |
|---|---|
| ![Desktop](../assets/pi-web-desktop-screenshot.png) | ![Mobile](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Sponsor

pi-web wird mit Liebe und vielen späten Nächten gebaut. Ich bezahle Coding-Pläne (Claude Code, OpenCode usw.) aus eigener Tasche, um dieses Projekt voranzubringen. Wenn pi-web dir geholfen hat, würde mich deine Unterstützung riesig freuen.

**Möglichkeiten zu helfen:**

- 💰 **[Auf GitHub sponsern](https://github.com/sponsors/setkyar)** — hilf, die Tools zu finanzieren, die das möglich machen
- ☕ **[Spendier mir einen Kaffee](https://buymeacoffee.com/setkyar)** — jeder kleine Beitrag hilft
- ⭐ **Gib dem Repo einen Stern** — kostet nichts und hilft mehr Leuten, pi-web zu entdecken
- 📢 **Teile es mit Freunden & Familie** — wenn du jemanden kennst, der pi-web lieben würde, schick es weiter

Kein Budget zum Sponsern? Überhaupt kein Problem — ein Stern und ein Teilen helfen schon sehr. Danke, dass du hier bist. 🙏

---

Viel Spaß beim Coden! 🚀
