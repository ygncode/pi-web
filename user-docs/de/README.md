# Willkommen bei pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · **Deutsch** · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Du überlegst, pi-web auszuprobieren? Nur zu — du wirst dich verlieben.**

pi-web ist eine schöne Web-Oberfläche und PWA für [pi](https://pi.dev) — den Open-Source-KI-Coding-Agenten. Damit kannst du deine pi-Sitzungen in jedem Browser und auf jedem Gerät durchsuchen, lesen und fortsetzen, mit durchdachten Funktionen an jeder Ecke.

**pi-web ist für zwei Arten von Menschen gemacht:**

- 🧑‍💻 **Für Entwickler** — die im Terminal zu Hause sind, aber Sitzungen vom Handy aus fortsetzen, an einen entfernten Server übergeben oder lang laufende Aufgaben von überall im Blick behalten wollen.
- ✨ **Für Nicht-Entwickler** — die einfach eine schöne KI-App wollen, die funktioniert. Öffnen, tippen, loslegen. Kein Terminal, kein SSH, keine Verwirrung. Wie die benutzerfreundlichsten KI-Tools, aber mit freier Modellwahl und Open-Source-Freiheit.

---

## Warum pi-web?

Du bist mit pi im Terminal schon voll im Flow. pi-web hält diesen Schwung aufrecht, wenn du deinen Schreibtisch verlässt:

- **Von überall weitermachen** — setze eine Sitzung auf deinem Handy, Tablet oder einem anderen Computer fort. Kein SSH, kein Termius — einfach den Browser öffnen.
- **Arbeitsbereich für mehrere Sitzungen** — stoße Arbeit in einer Sitzung an, während du eine andere live verfolgst. Nach Projekt stöbern, nach Namen suchen, schnell finden, was du brauchst.
- **Open-Source-Fundament** — pi ist vollständig Open Source und anbieterunabhängig. Du bist nicht an ein einzelnes Modell oder einen einzelnen Anbieter gebunden. Auch pi-web ist Open Source.
- **Sicherer Fernzugriff** — dank integrierter Token-Authentifizierung kannst du es unbesorgt in deinem LAN oder über Tailscale zugänglich machen.
- **Behalte deine Sitzungen** — lade jede Sitzung als JSONL herunter.

> Neugierig auf die Hintergrundgeschichte? [Lies, warum wir es gebaut haben →](why.md)

---

## pi-web als dein persönlicher KI-Arbeitsbereich 🏠

pi-web ist eine PWA (Progressive Web App), du kannst es also auf Desktop, Laptop, Handy oder Tablet **wie eine native App installieren** — ganz ohne App Store. Auf dem Desktop öffnet es sich in einem eigenen Fenster ohne Browser-Bedienelemente und sieht damit aus wie eine echte Desktop-Anwendung und fühlt sich auch so an.

Stell es dir vor wie **dein eigenes Claude Cowork** — ein persönlicher KI-Arbeitsbereich, der auf deinem Rechner lebt — nur eben Open Source und modellunabhängig:

- **Der Stack gehört dir.** Wähle ein beliebiges Modell und wechsle, wann immer du willst. Mit einem lokalen Modell verlassen deine Daten nie deinen Rechner.
- **Auch für technisch Unerfahrene geeignet.** Richte pi-web auf ihrem Rechner ein, zeig ihnen einmal, wie es geht, und schon kann es losgehen. Deine Eltern, dein Partner oder deine Partnerin, deine nicht technikaffinen Freunde — kein Terminal, kein SSH, nur eine vertraute Chat-Oberfläche.
- **Eine Einrichtung, viele Nutzer.** Installiere es auf deinem Desktop und teile deinen Bildschirm, oder mach es in deinem Heimnetz zugänglich, damit Familienmitglieder es auf ihren eigenen Geräten öffnen können.

Du willst mehr als nur Coding? Mach daraus einen eigenen [persönlichen Assistenten](personal-assistant.md), der weiß, wer du bist, und auf deinem Rechner lebt — wie dein eigenes OpenClaw oder Hermes.

> 💡 **Profi-Tipp:** Installiere pi-web als PWA über Chrome/Edge (klicke auf das Installationssymbol in der Adressleiste) oder Safari (Teilen → Zum Dock hinzufügen). Es ist dann von einer nativen App nicht mehr zu unterscheiden.

---

## Was du mit pi-web machen kannst

| | |
|---|---|
| 📱 **PWA** | Installiere pi-web als Progressive Web App auf Desktop, Handy oder Tablet für ein natives Gefühl. |
| 🔄 **Sitzungen fortsetzen** | Mach in jeder Unterhaltung genau da weiter, wo du aufgehört hast — Text, Bilder, Wechsel von Modell und Denkstufe, alles direkt im Browser. |
| 🆕 **Neue Sitzungen starten** | Erstelle neue Sitzungen für jeden beliebigen Projektpfad, direkt in der Web-Oberfläche. |
| 📡 **Live-Streaming** | Sieh zu, wie die Antworten von pi in Echtzeit mit ~ms Latenz gestreamt werden. Der Folgemodus hält dich immer beim Neuesten. |
| 🎯 **Steuern & einreihen** | Sende eine Folgenachricht, während pi noch arbeitet, um die aktuelle Antwort zu steuern, oder reihe Nachrichten (mit Bildern) ein, die nach Abschluss gesendet werden. Eingereihte Nachrichten liegen auf dem Server und werden daher auch dann gesendet, wenn du den Browser schließt. |
| ⚡ **Slash-Befehle & @-Erwähnungen** | Tippe `/`, um eine Prompt-Vorlage oder einen Skill auszuwählen, oder `@`, um eine Datei oder einen Ordner aus dem Projekt automatisch zu vervollständigen. `/compact` komprimiert den Kontext; füge dahinter Anweisungen an, um festzulegen, was die Zusammenfassung behalten soll. |
| ❓ **Fragekarten** | Wenn pi eine Multiple-Choice-Frage stellt, beantwortest du sie mit einem Klick auf eine Option. |
| 🌲 **Baumansicht** | Navigiere im Gliederungs-Tab durch den nativen Nachrichtenbaum von pi — sieh die gesamte Struktur der Unterhaltung, springe zu jedem Zweig, filtere den Baum und beschrifte die Einträge, die du wiederfinden willst. |
| 🔀 **Forken & klonen** | Forke eine Sitzung ab einer beliebigen Nachricht, um eine andere Richtung zu erkunden, ohne deine Stelle zu verlieren, oder klone die gesamte Sitzung. |
| 🔍 **Stöbern & suchen** | Durchstöbere Sitzungen nach Projekt in der Seitenleiste, suche nach Namen oder springe mit `⌘K` — dein gesamter Sitzungsverlauf auf einen Blick. Unter „Projekte verwalten“ wählst du aus, welche Projekte angezeigt werden. |
| 🗄️ **Umbenennen, archivieren & löschen** | Benenne eine Sitzung um und archiviere oder lösche eine Sitzung oder ein ganzes Projekt über die Seitenleiste. Archivierte Sitzungen bleiben im Archivbereich, bis du sie wiederherstellst. |
| 🏷️ **Automatische Titel** | Sitzungen benennen sich selbst. Standardmäßig aktiv mit einer kostenlosen integrierten Heuristik; für klügere Titel wählst du in den Einstellungen ein Modell. |
| 🌿 **Git-Integration** | Sieh den aktuellen Branch und benenne ihn um, und bitte pi, zu committen und zu pushen, einen Draft-PR zu öffnen oder ihn zu mergen — direkt in der Sitzungsansicht. |
| 🧾 **Diff-Review** | Öffne den Diff des Working Trees mit allen nicht committeten Änderungen (geteilt oder vereint), hinterlasse Kommentare an Zeilen und sende das Review an pi. |
| 📦 **Artefakte** | Von pi geschriebene Dateien und größere Codeblöcke, gesammelt in einem Tab der Seitenleiste zum Lesen, Kopieren oder Herunterladen. Für HTML, SVG und Markdown gibt es eine Vorschau. |
| 📝 **Notizblock** | Halte Notizen, To-dos oder schnelle Gedanken neben deinen Sitzungen fest, ohne die App zu wechseln. |
| 💬 **Anmerkungen** | Markiere und kommentiere jeden Teil einer Sitzung oder eines Artefakts und sende deine Notizen dann an pi — ideal für Code-Reviews, Feedback oder zum Merken wichtiger Momente. |
| 🗨️ **btw-Chats** | Öffne einen schwebenden Nebenchat für eine schnelle Frage, ohne die laufende Sitzung zu stören. |
| 📊 **Nutzung & Kontext** | Sieh im Eingabefeld, wie voll das Kontextfenster ist, und im Sitzungsmenü die Aufschlüsselung der Sitzung nach Tokens, Kosten und Modell. Klicke auf den Kontextring und wähle **Kontext komprimieren**, um ältere Nachrichten zusammenzufassen und Platz zu schaffen; pi macht das auch von selbst, wenn der Kontext fast voll ist. |
| 🗓️ **Zeitpläne** | Führe einen Prompt zeitgesteuert aus — stündlich, täglich, werktags, wöchentlich oder per Cron-Ausdruck — über die Seite `/schedules`. Jede Ausführung startet eine neue Sitzung. |
| 🎨 **Themes & Anpassung** | Dark, Light, Nord, Dracula, Christmas 2026, New Year 2027 oder eigene Themes: Füge beliebig viele hinzu, über die Einstellungen, indem du eine CSS-Datei in einen Ordner legst oder indem du pi bittest, eines zu erstellen. Wähle die Schriftarten für Oberfläche, Inhalt und Code samt Größe und lege fest, ob Denkprozess und Tool-Aufrufe standardmäßig angezeigt werden — mach pi-web zu *deinem*. |
| 🎉 **Festtagsgrüße** | Ein kurzer Gruß zu Neujahr, der einmal erscheint und nach wenigen Sekunden verschwindet. Abschalten kannst du ihn unter Einstellungen → Darstellung. |
| 🌐 **Mehrsprachig** | 14 integrierte Sprachen (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). In den Einstellungen kannst du deine eigene Sprache hinzufügen. |
| 🔌 **MCP-Server** | Füge deine globalen MCP-Server in den Einstellungen hinzu, bearbeite, deaktiviere oder entferne sie, statt `mcp.json` von Hand zu bearbeiten. Neue Sitzungen übernehmen die Änderung; in einer bereits laufenden sendest du `/reload`. |
| 🐱 **Wohlbefinden & pomodoro** | Zu viel Vibe-Coding ist nicht gesund. Ein integrierter pomodoro-Timer mit Katzenbegleitung und Schlaferinnerungen hält dich im Gleichgewicht. |
| 📤 **Export** | Lade eine Sitzung als JSONL herunter. Kopiere einen Link zu jeder einzelnen Nachricht. |
| 🔔 **Benachrichtigungen** | Ein Ton und eine Benachrichtigung, sobald eine Antwort fertig ist, mit verschiedenen Klängen zur Auswahl — so bleibst du auf dem Laufenden, auch wenn pi-web in einem anderen Tab liegt. Über HTTPS bekommst du zusätzlich Push-Benachrichtigungen. |
| 🌍 **Fernzugriff** | Erreiche pi-web von jedem Gerät in deinem Tailnet über Tailscale HTTPS, geschützt durch ein Token. `/remote` in pi zeigt einen QR-Code zum Scannen. |
| 🗄️ **Mehrere Rechner** | Nutze die pi-Sitzungen deiner anderen Rechner von einem einzigen pi-web aus, alle in einer Seitenleiste oder ein Rechner nach dem anderen. [Einrichten →](install.md#use-your-other-machines) |
| 🖥️ **Übergabe ans Terminal** | Kopiere den Befehl `pi --session`, um eine Sitzung im Terminal fortzusetzen. Ein pi im Terminal mit derselben Sitzung zeigt die Antwort von pi-web live im Stream, und `/refresh` holt im Browser geschriebene Nachrichten herein. |
| ⬆️ **In-App-Updates** | Suche nach einer neuen Version und führe Update & Neustart über das Sitzungsmenü aus (Desktop). |
| ⌨️ **Tastenkürzel** | Navigation im Vim-Stil, Schnellaktionen — [vollständige Referenz →](keyboard-shortcuts.md) |
| 🤖 **Persönlicher Assistent** | Mach pi-web zu deinem eigenen KI-Assistenten, der auf deinem Computer lebt — wie OpenClaw oder Hermes. [Einrichten →](personal-assistant.md) |
| 🗣️ **Mit pi-web sprechen** | Sag in einer pi-Sitzung zum Beispiel „füge einen Zeitplan um 2 Uhr nachts Singapur-Zeit hinzu, um …“, „benenne diese Sitzung um“, „starte eine Sitzung in ~/blog und bitte sie, …“, „schreib das in die Notizen“ oder „wechsle in den Dunkelmodus“ — `/skill:pi-web`. |

---

## Schnellnavigation

| Wenn du Folgendes suchst… | Lies |
|---|---|
| Wie man pi-web installiert, konfiguriert und benutzt | [install.md](install.md) |
| pi-web als persönlichen Assistenten nutzen | [personal-assistant.md](personal-assistant.md) |
| Referenz der Tastenkürzel | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Warum es pi-web gibt | [why.md](why.md) |
| Was als Nächstes kommt | [roadmap.md](roadmap.md) |
| Probleme bei der Installation? Lass dein LLM sie beheben — gib ihm den Link zu llm-debug.md | [llm-debug.md](llm-debug.md) |

---

## Screenshots

| Desktop | Mobil |
|---|---|
| ![Desktop](../assets/pi-web-desktop-screenshot.png) | ![Mobil](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Sponsern

pi-web entsteht mit Liebe und in vielen langen Nächten. Ich bezahle Coding-Abos (Claude Code, OpenCode usw.) aus eigener Tasche, um dieses Projekt voranzubringen. Wenn pi-web dir nützlich war, würde mir deine Unterstützung unglaublich viel bedeuten.

**So kannst du helfen:**

- 💰 **[Auf GitHub sponsern](https://github.com/sponsors/setkyar)** — hilf mit, die Kosten der Tools zu decken, die das hier möglich machen
- ☕ **[Spendier mir einen Kaffee](https://buymeacoffee.com/setkyar)** — jeder kleine Beitrag hilft
- ⭐ **Gib dem Repo einen Stern** — das kostet nichts und hilft mehr Menschen, pi-web zu entdecken
- 📢 **Teile es mit Freunden & Familie** — wenn du jemanden kennst, der pi-web lieben würde, erzähl davon

Sponsern ist nicht drin? Überhaupt kein Problem — ein Stern und eine Empfehlung bewirken schon viel. Danke, dass du hier bist. 🙏

---

Viel Spaß beim Coden! 🚀
