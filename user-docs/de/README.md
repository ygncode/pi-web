# Willkommen bei pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · **Deutsch** · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Überlegst du, pi-web auszuprobieren? Mach es – du wirst dich verlieben.**

pi-web ist eine schöne Web-UI und PWA für [pi](https://pi.dev) – den quelloffenen KI-Coding-Agenten. Sie lässt dich deine pi-Sitzungen über jeden Browser durchstöbern, lesen und fortsetzen – auf jedem Gerät, mit durchdachten Funktionen an jeder Ecke.

**pi-web ist für zwei Arten von Menschen gebaut:**

- 🧑‍💻 **Für Entwickler** — die im Terminal leben, aber Sitzungen vom Handy fortsetzen, an einen Remote-Server weitergeben oder lang laufende Aufgaben von überall überwachen wollen.
- ✨ **Für Nicht-Entwickler** — die einfach eine schöne KI-App wollen, die funktioniert. Öffnen, tippen, loslegen. Kein Terminal, kein SSH, keine Verwirrung. Wie die benutzerfreundlichsten KI-Tools, aber mit Modellwahl und Open-Source-Freiheit.

---

## Warum pi-web?

Du bist mit pi in deinem Terminal bereits tief im Flow. pi-web hält diesen Schwung am Laufen, wenn du dich von deinem Schreibtisch entfernst:

- **Von überall fortsetzen** — setze eine Sitzung von deinem Handy, Tablet oder einem anderen Computer fort. Kein SSH, kein Termius – einfach den Browser öffnen.
- **Multi-Session-Arbeitsbereich** — starte Arbeit in einer Sitzung, während du einer anderen beim Streamen zusiehst. Nach Projekt durchsuchen, nach Namen suchen, schnell finden, was du brauchst.
- **Open-Source-Fundament** — pi ist vollständig Open Source und anbieterunabhängig. Du bist nicht an ein einzelnes Modell oder einen Anbieter gebunden. pi-web ist ebenfalls Open Source.
- **Sicherer Remote-Zugang** — integrierte Token-Authentifizierung, damit du es bedenkenlos in deinem LAN oder über Tailscale bereitstellen kannst.
- **Teile deine Arbeit** — teile eine Sitzung als statischen Snapshot in einem geheimen GitHub Gist oder lade sie als JSONL herunter.

> Neugierig auf die Hintergrundgeschichte? [Lies, warum wir es gebaut haben →](why.md)

---

## pi-web als dein persönlicher KI-Arbeitsbereich 🏠

pi-web ist eine PWA (Progressive Web App), du kannst sie also **wie eine native App installieren** – auf Desktop, Laptop, Handy oder Tablet, ohne App-Store. Auf dem Desktop öffnet sie sich in einem eigenen Fenster ohne Browser-Oberfläche, sodass sie sich wie eine echte Desktop-Anwendung anfühlt.

Sie ist wie **dein eigenes Claude Cowork** – ein persönlicher KI-Arbeitsbereich, der auf deinem Rechner lebt – nur eben Open Source und modellunabhängig:

- **Du besitzt den Stack.** Wähle ein beliebiges Modell und wechsle, wann du willst. Betreibe ein lokales Modell, und deine Daten verlassen deinen Rechner nie.
- **Nicht-technische Menschen können es nutzen.** Richte pi-web auf ihrem Rechner ein, zeig ihnen einmal, wie es geht, und sie kommen allein klar. Deine Eltern, dein Partner, deine nicht-technischen Freunde – kein Terminal, kein SSH, nur eine vertraute Chat-Oberfläche.
- **Ein Setup, viele Nutzer.** Installiere es auf deinem Desktop und teile deinen Bildschirm, oder mach es in deinem Heimnetzwerk verfügbar, damit Familienmitglieder es auf ihren eigenen Geräten öffnen können.

Willst du mehr als Programmieren? Verwandle es in einen eigenen [persönlichen Assistenten](personal-assistant.md), der weiß, wer du bist, und auf deinem Rechner lebt – wie dein eigenes OpenClaw oder Hermes.

> 💡 **Profi-Tipp:** Installiere pi-web als PWA über Chrome/Edge (klicke auf das Installationssymbol in der Adressleiste) oder Safari (Teilen → Zum Dock hinzufügen). Es ist nicht mehr von einer nativen App zu unterscheiden.

---

## Was du mit pi-web machen kannst

| | |
|---|---|
| 📱 **PWA** | Installiere pi-web als Progressive Web App auf Desktop, Handy oder Tablet für ein natives Gefühl. |
| 🔄 **Sitzungen fortsetzen** | Setze jedes Gespräch genau dort fort, wo du aufgehört hast – Text, Bilder, Wechsel von Modell und Thinking-Level, alles aus dem Browser. |
| 🆕 **Neue Sitzungen starten** | Erstelle neue Sitzungen für jeden Projektpfad direkt aus der Web-UI. |
| 📡 **Live-Streaming** | Sieh zu, wie pi-Antworten in Echtzeit mit ~ms Latenz hineinströmen. Der Folgemodus hält dich bei den neuesten. |
| 🎯 **Lenken & in Warteschlange** | Sende eine Folgenachricht, während pi noch arbeitet, um die laufende Antwort zu lenken, oder reihe Nachrichten (mit Bildern) ein, die gesendet werden, sobald es fertig ist. Eingereihte Nachrichten werden auf dem Server gespeichert, sodass sie auch rausgehen, wenn du den Browser schließt. |
| ⚡ **Slash-Befehle & @-Erwähnungen** | Tippe `/` um eine Prompt-Vorlage oder einen Skill zu wählen, oder `@` um eine Datei oder einen Ordner aus dem Projekt automatisch zu vervollständigen. |
| ❓ **Fragerkarten** | Wenn pi eine Multiple-Choice-Frage stellt, antworte per Klick auf eine Option. |
| 🌲 **Baumansicht** | Navigiere den nativen Nachrichtenbaum von pi im Outline-Tab – sieh die vollständige Gesprächsstruktur, springe zu jedem Zweig, filtere ihn und beschrifte Einträge, die du wiederfinden willst. |
| 🔀 **Fork & Clone** | Forke eine Sitzung ab jeder Nachricht, um eine andere Richtung zu erkunden, ohne deinen Platz zu verlieren, oder klone die ganze Sitzung. |
| 🔍 **Durchsuchen & suchen** | Durchsuche Sitzungen nach Projekt in der Seitenleiste, suche nach Namen oder springe mit `⌘K` – dein gesamter Sitzungsverlauf auf einen Blick. Wähle in „Projekte verwalten", welche Projekte erscheinen. |
| 🗄️ **Umbenennen, archivieren & löschen** | Benenne eine Sitzung um und archiviere oder lösche eine Sitzung oder ein ganzes Projekt aus der Seitenleiste. Archivierte Sitzungen bleiben im Archivbereich, bis du sie wiederherstellst. |
| 🏷️ **Auto-Titel** | Sitzungen benennen sich selbst. Standardmäßig aktiv mit einer kostenlosen integrierten Heuristik; wähle in den Einstellungen ein Modell für intelligentere Titel. |
| 🌿 **Git-Integration** | Sieh den aktuellen Branch und benenne ihn um, und bitte pi, zu committen & zu pushen, einen Draft-PR zu öffnen oder ihn zu mergen – direkt im Sitzungsviewer. |
| 🧾 **Diff-Review** | Öffne den uncommitteten Working-Tree-Diff (Split oder Unified), hinterlasse Kommentare an Zeilen und schicke das Review an pi. |
| 📦 **Artefakte** | Von pi geschriebene Dateien und größere Codeblöcke, gesammelt in einem Seitenleisten-Tab zum Lesen, Kopieren oder Herunterladen. HTML, SVG und Markdown haben eine Vorschau. |
| 📝 **Notizpad** | Notiere Notizen, Todos oder schnelle Gedanken neben deinen Sitzungen, ohne die App zu wechseln. |
| 💬 **Anmerkungen** | Markiere und kommentiere jeden Teil einer Sitzung oder eines Artefakts und schicke deine Notizen an pi – ideal für Code-Review, Feedback oder zum Merken wichtiger Momente. |
| 🗨️ **btw-Chats** | Öffne einen schwebenden Seiten-Chat für eine schnelle Frage, ohne die Sitzung zu stören, in der du gerade bist. |
| 📊 **Nutzung & Kontext** | Sieh im Composer, wie voll das Kontextfenster ist, und im Sitzungsmenü die Token-, Kosten- und Modell-Aufschlüsselung der Sitzung. |
| 🗓️ **Zeitpläne** | Lass einen Prompt zeitgesteuert laufen – stündlich, täglich, wochentags, wöchentlich oder per Cron-Ausdruck – auf der Seite `/schedules`. Jeder Lauf startet eine neue Sitzung. |
| 🎨 **Themes & Anpassung** | Dunkel, Hell, Nord, Dracula oder dein eigenes Theme. Wähle die Schriftarten für Oberfläche, Inhalt und Code sowie deren Größen, und leg fest, ob Denken und Tool-Aufrufe standardmäßig angezeigt werden – mach pi-web zu *deinem*. |
| 🌐 **Mehrsprachigkeit** | 14 integrierte Sprachen (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Füge deine eigene Sprache in den Einstellungen hinzu. |
| 🔌 **MCP-Server** | Füge deine globalen MCP-Server in den Einstellungen hinzu, bearbeite, deaktiviere oder entferne sie, statt `mcp.json` von Hand zu bearbeiten. Neue Sitzungen übernehmen die Änderung; sende `/reload` in einer bereits laufenden. |
| 🐱 **Wohlbefinden & pomodoro** | Zu viel Vibe-Coding ist nicht gesund. Integrierter pomodoro-Timer mit Katzenbegleiter und Schlaf-Erinnerungen, damit du in Balance bleibst. |
| 📤 **Teilen & Exportieren** | Lade eine Sitzung als JSONL herunter oder teile einen statischen Snapshot als geheimen GitHub Gist mit einem `pi.dev`-Vorschau-Link. Kopiere einen Link zu jeder einzelnen Nachricht. |
| 🔔 **Benachrichtigungen** | Ein Ton und eine Benachrichtigung, wenn eine Antwort fertig ist, mit Auswahl an Klingeltönen – bleib auf dem Laufenden, auch wenn pi-web in einem anderen Tab ist. Über HTTPS bekommst du auch Push-Benachrichtigungen. |
| 🌍 **Remote-Zugang** | Erreiche pi-web von jedem Gerät in deinem Tailnet über Tailscale HTTPS, geschützt durch ein Token. `/remote` in pi zeigt einen QR-Code zum Scannen. |
| 🖥️ **Terminal-Übergabe** | Kopiere den Befehl `pi --session`, um eine Sitzung im Terminal fortzusetzen. Ein Terminal-pi in derselben Sitzung zeigt pi-webs Antwort live an, und `/refresh` zieht aus dem Browser geschriebene Nachrichten nach. |
| ⬆️ **In-App-Updates** | Prüfe auf eine neue Version und aktualisiere & starte neu über das Sitzungsmenü (Desktop). |
| ⌨️ **Tastaturkürzel** | Vim-artige Navigation, Schnellaktionen – [vollständige Übersicht →](keyboard-shortcuts.md) |
| 🤖 **Persönlicher Assistent** | Verwandle pi-web in deinen eigenen KI-Assistenten, der auf deinem Computer lebt – wie OpenClaw oder Hermes. [Jetzt einrichten →](personal-assistant.md) |
| 🗣️ **Mit pi-web sprechen** | Sage in einer pi-Sitzung „füge einen Zeitplan um 2 Uhr morgens Singapur-Zeit für … hinzu", „benenne diese Sitzung um", „starte eine Sitzung in ~/blog und frag sie, …", „schreib das in die Notizen" oder „wechsle in den Dark Mode" – `/skill:pi-web`. |

---

## Schnellnavigation

| Wenn du suchst nach… | Lies |
|---|---|
| Wie man pi-web installiert, konfiguriert und nutzt | [install.md](install.md) |
| pi-web als persönlichen Assistenten nutzen | [personal-assistant.md](personal-assistant.md) |
| Referenz der Tastaturkürzel | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Warum es pi-web gibt | [why.md](why.md) |
| Was als Nächstes kommt | [roadmap.md](roadmap.md) |
| Installationsprobleme? Lass dein LLM das fixen – füge ihm den llm-debug.md-Link ein | [llm-debug.md](llm-debug.md) |

---

## Screenshots

| Desktop | Mobil |
|---|---|
| ![Desktop](../assets/pi-web-desktop-screenshot.png) | ![Mobil](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Sponsoring

pi-web wird mit Liebe und vielen späten Nächten gebaut. Ich bezahle Coding-Pläne (Claude Code, OpenCode usw.) aus eigener Tasche, damit dieses Projekt vorankommt. Wenn pi-web dir nützlich war, würde deine Unterstützung mir riesig bedeuten.

**Wege zu helfen:**

- 💰 **[Auf GitHub sponsern](https://github.com/sponsors/setkyar)** — hilf, die Tools zu bezahlen, die das möglich machen
- ☕ **[Kauf mir einen Kaffee](https://buymeacoffee.com/setkyar)** — jeder kleine Betrag hilft
- ⭐ **Gib dem Repo einen Stern** — kostet nichts und hilft mehr Leuten, pi-web zu entdecken
- 📢 **Teile es mit Freunden & Familie** — wenn du jemanden kennst, der pi-web lieben würde, schick es ihm weiter

Kein Sponsoring möglich? Kein Problem – ein Stern und ein Teilen bringen viel. Danke, dass du hier bist. 🙏

---

Viel Spaß beim Coden! 🚀
