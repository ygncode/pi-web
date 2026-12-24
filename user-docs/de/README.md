# Willkommen bei pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · **Deutsch** · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Denkst du darüber nach, pi-web auszuprobieren? Nur zu — du wirst dich verlieben.**

pi-web ist eine schöne Web-UI und PWA für [pi](https://pi.dev) — den Open-Source-KI-Coding-Agenten. Sie lässt dich deine pi-Sessions in jedem Browser auf jedem Gerät durchsuchen, lesen und fortsetzen, mit durchdachten Funktionen an jeder Ecke.

**pi-web ist für zwei Arten von Menschen gemacht:**

- 🧑‍💻 **Für Entwickler** — die im Terminal leben, aber Sessions vom Handy aus fortsetzen, an einen Remote-Server übergeben oder lang laufende Aufgaben von überall überwachen wollen.
- ✨ **Für Nicht-Entwickler** — die einfach nur eine schöne KI-App wollen, die funktioniert. Öffnen, tippen, vibe. Kein Terminal, kein SSH, keine Verwirrung. Wie die benutzerfreundlichsten KI-Tools, aber mit Modellauswahl und Open-Source-Freiheit.

---

## Warum pi-web?

Du bist bereits mitten im Flow mit pi in deinem Terminal. pi-web hält diesen Schwung am Laufen, wenn du von deinem Schreibtisch aufstehst:

- **Von überall fortsetzen** — setze eine Session von deinem Handy, Tablet oder einem anderen Computer fort. Kein SSH, kein Termius — öffne einfach deinen Browser.
- **Multi-Session-Arbeitsbereich** — starte Arbeit in einer Session, während du eine andere streamen siehst. Durchsuche nach Projekt, suche nach Namen, finde schnell, was du brauchst.
- **Open-Source-Fundament** — pi ist vollständig Open Source und anbieterunabhängig. Du bist nicht an ein einzelnes Modell oder einen Anbieter gebunden. pi-web ist ebenfalls Open Source.
- **Sicherer Remote-Zugriff** — integrierte Token-Authentifizierung, damit du es in deinem LAN oder über Tailscale ohne Sorgen freigeben kannst.
- **Teile deine Arbeit** — teile eine Session als statischen Snapshot in einem geheimen GitHub Gist oder lade sie als JSONL herunter.

> Neugierig auf die Hintergrundgeschichte? [Lies, warum wir es gebaut haben →](why.md)

---

## pi-web als dein persönlicher KI-Arbeitsbereich 🏠

pi-web ist eine PWA (Progressive Web App), sodass du **sie wie eine native App installieren kannst** — auf deinem Desktop, Laptop, Handy oder Tablet, ohne App-Store. Auf dem Desktop öffnet sie sich in einem eigenen Fenster ohne Browser-Chrome, sodass sie aussieht und sich anfühlt wie eine echte Desktop-Anwendung.

Stell es dir als **dein eigenes Claude Cowork** vor — ein persönlicher KI-Arbeitsbereich, der auf deiner Maschine lebt — außer, dass es Open Source und modellagnostisch ist:

- **Du besitzt den Stack.** Wähle ein beliebiges Modell, wechsle jederzeit. Betreibe ein lokales und deine Daten verlassen nie deine Maschine.
- **Nicht-technische Leute können es nutzen.** Richte pi-web auf ihrer Maschine ein, zeig ihnen einmal, wie es geht, und sie sind startklar. Deine Eltern, dein Partner, deine nicht-technischen Freunde — kein Terminal, kein SSH, nur eine vertraute Chat-Oberfläche.
- **Ein Setup, viele Nutzer.** Installiere es auf deinem Desktop und teile deinen Bildschirm, oder gib es in deinem Heimnetzwerk frei und lass Familienmitglieder es auf ihren eigenen Geräten öffnen.

Willst du mehr als Programmieren? Verwandle es in einen dedizierten [persönlichen Assistenten](personal-assistant.md), der weiß, wer du bist, und auf deiner Maschine lebt — wie dein eigenes OpenClaw oder Hermes.

> 💡 **Pro-Tipp:** Installiere pi-web als PWA aus Chrome/Edge (klicke auf das Installationssymbol in der Adressleiste) oder Safari (Teilen → Zum Dock hinzufügen). Sie wird von einer nativen App nicht mehr zu unterscheiden sein.

---

## Was du mit pi-web machen kannst

| | |
|---|---|
| 📱 **PWA** | Installiere pi-web als Progressive Web App auf Desktop, Handy oder Tablet für ein natives Gefühl. |
| 🔄 **Sessions fortsetzen** | Nimm jede Unterhaltung genau dort wieder auf, wo du aufgehört hast — Text, Bilder, Modell- und Thinking-Level-Wechsel, alles aus dem Browser. |
| 🆕 **Neue Sessions starten** | Erstelle frische Sessions für jeden Projektpfad direkt aus der Web-UI. |
| 📡 **Live-Streaming** | Sieh zu, wie pi-Antworten in Echtzeit mit ~ms-Latenz einströmen. Der Follow-Modus hält dich an der neuesten Antwort dran. |
| 🎯 **Steuern & Warten** | Sende eine Nachricht, während pi noch arbeitet, um die aktuelle Antwort zu steuern, oder reihe Nachrichten (mit Bildern) ein, die gesendet werden, wenn es fertig ist. Eingereihte Nachrichten werden auf dem Server aufbewahrt, sodass sie auch dann rausgehen, wenn du den Browser schließt. |
| ⚡ **Slash-Befehle & @-Erwähnungen** | Tippe `/`, um eine Prompt-Vorlage oder ein Skill auszuwählen, oder `@`, um eine Datei oder einen Ordner aus dem Projekt zu vervollständigen. |
| ❓ **Fragenkarten** | Wenn pi eine Multiple-Choice-Frage stellt, antworte, indem du auf eine Option klickst. |
| 🌲 **Baumansicht** | Navigiere pis nativen Nachrichtenbaum im Outline-Tab — sieh die vollständige Unterhaltungsstruktur, spring zu jedem Zweig, filtere ihn und beschrifte die Einträge, die du wiederfinden willst. |
| 🔀 **Forken & Klonen** | Forke eine Session von jeder Nachricht aus, um eine andere Richtung zu erkunden, ohne deinen Platz zu verlieren, oder klone die ganze Session. |
| 🔍 **Durchsuchen & Suchen** | Durchsuche Sessions nach Projekt in der Seitenleiste, suche nach Namen oder springe mit `⌘K` — deine gesamte Session-Historie auf einen Blick. Wähle über Projekte verwalten aus, welche Projekte angezeigt werden. |
| 🗄️ **Umbenennen, archivieren & löschen** | Benenne eine Session um und archiviere oder lösche eine Session oder ein ganzes Projekt aus der Seitenleiste. Archivierte Sessions bleiben im Archivbereich, bis du sie wiederherstellst. |
| 🏷️ **Auto-Titel** | Sessions benennen sich selbst. Standardmäßig aktiviert mit einer kostenlosen integrierten Heuristik; wähle ein Modell in den Einstellungen für intelligentere Titel. |
| 🌿 **Git-Integration** | Sieh und benenne den aktuellen Branch um und bitte pi, zu committen & zu pushen, einen Draft-PR zu öffnen oder ihn zu mergen — direkt aus dem Session-Viewer. |
| 🧾 **Diff-Review** | Öffne den uncommitteten Working-Tree-Diff (Split oder Unified), hinterlasse Kommentare an Zeilen und sende das Review an pi. |
| 📦 **Artefakte** | Dateien, die pi geschrieben hat, und größere Codeblöcke, gesammelt in einem Seitenleisten-Tab zum Lesen, Kopieren oder Herunterladen. HTML, SVG und Markdown haben eine Vorschau. |
| 📝 **Scratchpad** | Notiere Gedanken, Todos oder schnelle Ideen neben deinen Sessions, ohne die App zu wechseln. |
| 💬 **Anmerkungen** | Hebe jeden Teil einer Session oder eines Artefakts hervor und kommentiere ihn, dann sende deine Notizen an pi — ideal für Code-Review, Feedback oder zum Markieren wichtiger Momente. |
| 🗨️ **btw-Chats** | Öffne einen schwebenden Side-Chat für eine schnelle Frage, ohne die Session zu stören, in der du gerade bist. |
| 📊 **Nutzung & Kontext** | Sieh vom Composer aus, wie voll das Kontextfenster ist, und die Token-, Kosten- und Pro-Modell-Aufschlüsselung der Session aus dem Session-Menü. |
| 🗓️ **Zeitpläne** | Führe einen Prompt per Timer aus — stündlich, täglich, an Wochentagen, wöchentlich oder per Cron-Ausdruck — von der Seite `/schedules`. Jeder Lauf startet eine neue Session. |
| 🎨 **Themes & Anpassung** | Dark, Light, Nord, Dracula oder dein eigenes Custom-Theme. Wähle die Interface-, Inhalts- und Code-Schriften und ihre Größen und lege fest, ob Thinking und Tool-Calls standardmäßig angezeigt werden — mach pi-web zu *deinem*. |
| 🌐 **Mehrsprachigkeit** | 14 integrierte Sprachen (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Füge deine eigene Sprache in den Einstellungen hinzu. |
| 🐱 **Wellness & pomodoro** | Zu viel Vibe-Coding ist nicht gesund. Integrierter pomodoro-Timer mit einem Katzenbegleiter und Schlaf-Erinnerungen, damit du im Gleichgewicht bleibst. |
| 📤 **Teilen & Exportieren** | Lade eine Session als JSONL herunter oder teile einen statischen Snapshot als geheimen GitHub Gist mit einem `pi.dev`-Vorschau-Link. Kopiere einen Link zu jeder einzelnen Nachricht. |
| 🔔 **Benachrichtigungen** | Ein Ton und eine Benachrichtigung, wenn eine Antwort fertig ist, mit einer Auswahl an Klingeltönen — bleib auf dem Laufenden, auch wenn pi-web in einem anderen Tab ist. Über HTTPS bekommst du auch Push-Benachrichtigungen. |
| 🌍 **Remote-Zugriff** | Erreiche pi-web von jedem Gerät in deinem Tailnet über Tailscale HTTPS, geschützt durch ein Token. `/remote` in pi zeigt einen QR-Code zum Scannen. |
| 🖥️ **Terminal-Übergabe** | Kopiere den Befehl `pi --session`, um eine Session im Terminal fortzusetzen. Ein Terminal-pi auf derselben Session zeigt pi-webs Antwort live gestreamt, und `/refresh` zieht Nachrichten herein, die aus dem Browser geschrieben wurden. |
| ⬆️ **In-App-Updates** | Prüfe auf eine neue Version und aktualisiere & starte neu aus dem Session-Menü (Desktop). |
| ⌨️ **Tastenkürzel** | Vim-artige Navigation, Schnellaktionen — [vollständige Referenz →](keyboard-shortcuts.md) |
| 🤖 **Persönlicher Assistent** | Verwandle pi-web in deinen eigenen KI-Assistenten, der auf deinem Computer lebt — wie OpenClaw oder Hermes. [Einrichten →](personal-assistant.md) |
| 🗣️ **Sprich mit pi-web** | Sag aus einer pi-Session: „füge einen Zeitplan um 2 Uhr Singapur-Zeit hinzu für …“, „benenne diese Session um“, „starte eine Session in ~/blog und frag sie, …“, „schreib das in die Notizen“ oder „wechsle in den Dark Mode“ — `/skill:pi-web`. |

---

## Schnellnavigation

| Wenn du Folgendes suchst… | Lies |
|---|---|
| Wie du pi-web installierst, konfigurierst und nutzt | [install.md](install.md) |
| pi-web als persönlichen Assistenten nutzen | [personal-assistant.md](personal-assistant.md) |
| Tastenkürzel-Referenz | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Warum es pi-web gibt | [why.md](why.md) |
| Was als Nächstes kommt | [roadmap.md](roadmap.md) |
| Installationsprobleme? Lass dein LLM sie beheben — schick ihm den llm-debug.md-Link | [llm-debug.md](llm-debug.md) |

---

## Screenshots

| Desktop | Mobil |
|---|---|
| ![Desktop](../assets/pi-web-desktop-screenshot.png) | ![Mobil](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Sponsor

pi-web wird mit Liebe und vielen langen Nächten gebaut. Ich bezahle Coding-Pläne (Claude Code, OpenCode usw.) aus eigener Tasche, damit dieses Projekt vorankommt. Wenn pi-web dir nützlich war, würde deine Unterstützung alles bedeuten.

**Wege zu helfen:**

- 💰 **[Auf GitHub sponsern](https://github.com/sponsors/setkyar)** — hilf mit, die Tools zu finanzieren, die das möglich machen
- ☕ **[Kauf mir einen Kaffee](https://buymeacoffee.com/setkyar)** — jeder kleine Beitrag hilft
- ⭐ **Gib dem Repo einen Stern** — kostet nichts und hilft mehr Leuten, pi-web zu entdecken
- 📢 **Teile es mit Freunden & Familie** — wenn du jemanden kennst, der pi-web lieben würde, schick es ihm

Kannst du nicht sponsern? Kein Problem — ein Stern und ein Teilen gehen einen weiten Weg. Danke, dass du hier bist. 🙏

---

Viel Spaß beim Coden! 🚀
