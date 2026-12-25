# Willkommen bei pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · **Deutsch** · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Du überlegst, pi-web auszuprobieren? Nur zu – du wirst dich verlieben.**

pi-web ist eine schöne Web-Oberfläche und PWA für [pi](https://pi.dev) – den Open-Source-KI-Coding-Agenten. Damit kannst du deine pi-Sitzungen in jedem Browser und auf jedem Gerät durchsuchen, lesen und fortsetzen, mit durchdachten Funktionen an jeder Ecke.

**pi-web ist für zwei Arten von Menschen gemacht:**

- 🧑‍💻 **Für Entwickler** – die im Terminal zu Hause sind, aber Sitzungen vom Handy aus fortsetzen, an einen entfernten Server übergeben oder lang laufende Aufgaben von überall aus im Blick behalten möchten.
- ✨ **Für Nicht-Entwickler** – die einfach eine schöne KI-App wollen, die funktioniert. Öffnen, tippen, loslegen. Kein Terminal, kein SSH, keine Verwirrung. Wie die benutzerfreundlichsten KI-Tools, aber mit freier Modellwahl und Open-Source-Freiheit.

---

## Warum pi-web?

Du bist mit pi im Terminal bereits voll im Flow. pi-web erhält diesen Schwung, wenn du deinen Schreibtisch verlässt:

- **Von überall weitermachen** – setze eine Sitzung auf deinem Handy, Tablet oder einem anderen Computer fort. Kein SSH, kein Termius – öffne einfach deinen Browser.
- **Arbeitsbereich für mehrere Sitzungen** – stoße Arbeit in einer Sitzung an, während du einer anderen beim Streamen zusiehst. Stöbere nach Projekt, suche nach Namen und finde schnell, was du brauchst.
- **Open-Source-Fundament** – pi ist vollständig Open Source und anbieterunabhängig. Du bist nicht an ein einzelnes Modell oder einen Anbieter gebunden. pi-web ist ebenfalls Open Source.
- **Sicherer Fernzugriff** – integrierte Token-Authentifizierung, damit du es unbesorgt in deinem LAN oder über Tailscale freigeben kannst.
- **Teile deine Arbeit** – teile eine Sitzung als statischen Schnappschuss in einem geheimen GitHub Gist oder lade sie als JSONL herunter.

> Neugierig auf die Hintergrundgeschichte? [Lies, warum wir es gebaut haben →](why.md)

---

## pi-web als dein persönlicher KI-Arbeitsbereich 🏠

pi-web ist eine PWA (Progressive Web App), du kannst es also **wie eine native App installieren** – auf Desktop, Laptop, Handy oder Tablet, ganz ohne App Store. Auf dem Desktop öffnet es sich in einem eigenen Fenster ohne Browser-Bedienelemente und sieht daher aus wie eine echte Desktop-Anwendung und fühlt sich auch so an.

Stell es dir als **dein eigenes Claude Cowork** vor – ein persönlicher KI-Arbeitsbereich, der auf deinem Rechner lebt – nur eben Open Source und modellunabhängig:

- **Der Stack gehört dir.** Wähle ein beliebiges Modell und wechsle, wann immer du möchtest. Mit einem lokalen Modell verlassen deine Daten nie deinen Rechner.
- **Auch technisch nicht versierte Menschen können es nutzen.** Richte pi-web auf ihrem Rechner ein, zeig ihnen einmal, wie es funktioniert, und schon kann es losgehen. Deine Eltern, dein Partner oder deine Partnerin, deine Freunde ohne Technikhintergrund – kein Terminal, kein SSH, nur eine vertraute Chat-Oberfläche.
- **Eine Einrichtung, viele Nutzer.** Installiere es auf deinem Desktop und teile deinen Bildschirm, oder gib es in deinem Heimnetzwerk frei und lass Familienmitglieder es auf ihren eigenen Geräten öffnen.

Du willst mehr als Coding? Mach daraus einen eigenen [persönlichen Assistenten](personal-assistant.md), der weiß, wer du bist, und auf deinem Rechner lebt – wie dein eigenes OpenClaw oder Hermes.

> 💡 **Profi-Tipp:** Installiere pi-web als PWA über Chrome/Edge (klicke auf das Installationssymbol in der Adressleiste) oder Safari (Teilen → Zum Dock hinzufügen). Es ist dann nicht mehr von einer nativen App zu unterscheiden.

---

## Was du mit pi-web machen kannst

| | |
|---|---|
| 📱 **PWA** | Installiere pi-web als Progressive Web App auf Desktop, Handy oder Tablet für ein natives Gefühl. |
| 🔄 **Sitzungen fortsetzen** | Nimm jede Unterhaltung genau dort wieder auf, wo du aufgehört hast – Text, Bilder, Wechsel von Modell und Denkstufe, alles im Browser. |
| 🆕 **Neue Sitzungen starten** | Erstelle neue Sitzungen für jeden beliebigen Projektpfad, direkt in der Web-Oberfläche. |
| 📡 **Live-Streaming** | Sieh zu, wie die Antworten von pi in Echtzeit mit ~ms Latenz gestreamt werden. Der Folgemodus hält dich immer beim Neuesten. |
| 🎯 **Steuern & einreihen** | Sende eine Folgenachricht, während pi noch arbeitet, um die aktuelle Antwort zu steuern, oder reihe Nachrichten (mit Bildern) ein, die gesendet werden, sobald pi fertig ist. Eingereihte Nachrichten liegen auf dem Server und werden daher auch dann gesendet, wenn du den Browser schließt. |
| ⚡ **Slash-Befehle & @-Erwähnungen** | Tippe `/`, um eine Prompt-Vorlage oder einen Skill auszuwählen, oder `@`, um eine Datei oder einen Ordner aus dem Projekt automatisch zu vervollständigen. `/compact` komprimiert den Kontext; füge dahinter Anweisungen hinzu, um festzulegen, was die Zusammenfassung behalten soll. |
| ❓ **Fragekarten** | Wenn pi eine Multiple-Choice-Frage stellt, beantworte sie mit einem Klick auf eine Option. |
| 🌲 **Baumansicht** | Navigiere im Gliederungs-Tab durch den nativen Nachrichtenbaum von pi – sieh die vollständige Struktur der Unterhaltung, springe zu jedem Zweig, filtere den Baum und beschrifte die Einträge, die du wiederfinden möchtest. |
| 🔀 **Forken & klonen** | Forke eine Sitzung ab einer beliebigen Nachricht, um eine andere Richtung zu erkunden, ohne deine Stelle zu verlieren, oder klone die gesamte Sitzung. |
| 🔍 **Stöbern & suchen** | Durchstöbere Sitzungen nach Projekt in der Seitenleiste, suche nach Namen oder springe mit `⌘K` – dein gesamter Sitzungsverlauf auf einen Blick. Unter „Projekte verwalten“ wählst du aus, welche Projekte angezeigt werden. |
| 🗄️ **Umbenennen, archivieren & löschen** | Benenne eine Sitzung um und archiviere oder lösche eine Sitzung oder ein ganzes Projekt, direkt in der Seitenleiste. Archivierte Sitzungen bleiben im Archivbereich, bis du sie wiederherstellst. |
| 🏷️ **Automatische Titel** | Sitzungen benennen sich selbst. Standardmäßig aktiviert mit einer kostenlosen integrierten Heuristik; wähle in den Einstellungen ein Modell für intelligentere Titel. |
| 🌿 **Git-Integration** | Sieh den aktuellen Branch und benenne ihn um, und bitte pi, zu committen & zu pushen, einen Draft-PR zu öffnen oder ihn zu mergen – direkt in der Sitzungsansicht. |
| 🧾 **Diff-Review** | Öffne den Diff der nicht committeten Änderungen im Arbeitsverzeichnis (geteilt oder vereinheitlicht), hinterlasse Kommentare zu Zeilen und sende das Review an pi. |
| 📦 **Artefakte** | Von pi geschriebene Dateien und größere Codeblöcke, gesammelt in einem Tab der Seitenleiste zum Lesen, Kopieren oder Herunterladen. Für HTML, SVG und Markdown gibt es eine Vorschau. |
| 📝 **Notizblock** | Halte Notizen, To-dos oder schnelle Gedanken neben deinen Sitzungen fest, ohne die App zu wechseln. |
| 💬 **Anmerkungen** | Markiere und kommentiere beliebige Teile einer Sitzung oder eines Artefakts und sende deine Notizen dann an pi – ideal für Code-Reviews, Feedback oder um wichtige Momente festzuhalten. |
| 🗨️ **btw-Chats** | Öffne einen schwebenden Nebenchat für eine kurze Frage, ohne die aktuelle Sitzung zu stören. |
| 📊 **Nutzung & Kontext** | Sieh im Eingabebereich, wie voll das Kontextfenster ist, und im Sitzungsmenü die Token, die Kosten und die Aufschlüsselung pro Modell für die Sitzung. Klicke auf den Kontextring und wähle **Kontext komprimieren**, um ältere Nachrichten zusammenzufassen und Platz zu schaffen; pi macht das auch von selbst, wenn der Kontext fast voll ist. |
| 🗓️ **Zeitpläne** | Führe einen Prompt zeitgesteuert aus – stündlich, täglich, werktags, wöchentlich oder per Cron-Ausdruck – über die Seite `/schedules`. Jede Ausführung startet eine neue Sitzung. |
| 🎨 **Themes & Anpassung** | Dark, Light, Nord, Dracula, Christmas 2026, New Year 2027 oder eigene Themes: Füge beliebig viele hinzu – in den Einstellungen, indem du eine CSS-Datei in einen Ordner legst, oder indem du pi bittest, eines zu erstellen. Wähle die Schriftarten für Oberfläche, Inhalt und Code sowie deren Größen und lege fest, ob Denkprozess und Tool-Aufrufe standardmäßig angezeigt werden – mach pi-web zu *deinem*. |
| 🎉 **Saisonale Grüße** | Ein kurzer Gruß zu Neujahr, der einmal angezeigt wird und nach wenigen Sekunden verschwindet. Abschalten kannst du ihn unter Einstellungen → Darstellung. |
| 🌐 **Mehrsprachig** | 14 integrierte Sprachen (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Füge in den Einstellungen deine eigene Sprache hinzu. |
| 🔌 **MCP-Server** | Füge deine globalen MCP-Server in den Einstellungen hinzu, bearbeite, deaktiviere oder entferne sie, statt `mcp.json` von Hand zu bearbeiten. Neue Sitzungen übernehmen die Änderung; sende `/reload` in einer Sitzung, die bereits läuft. |
| 🐱 **Wohlbefinden & pomodoro** | Zu viel Vibe Coding ist nicht gesund. Ein integrierter pomodoro-Timer mit Katzenbegleiter und Schlaferinnerungen hält dich im Gleichgewicht. |
| 📤 **Teilen & exportieren** | Lade eine Sitzung als JSONL herunter oder teile einen statischen Schnappschuss als geheimen GitHub Gist mit einem `pi.dev`-Vorschaulink. Kopiere einen Link zu jeder einzelnen Nachricht. |
| 🔔 **Benachrichtigungen** | Ein Ton und eine Benachrichtigung, wenn eine Antwort fertig ist, mit verschiedenen Klängen zur Auswahl – so bleibst du auf dem Laufenden, auch wenn pi-web in einem anderen Tab ist. Über HTTPS erhältst du außerdem Push-Benachrichtigungen. |
| 🌍 **Fernzugriff** | Erreiche pi-web von jedem Gerät in deinem Tailnet über Tailscale HTTPS, geschützt durch ein Token. `/remote` in pi zeigt einen QR-Code zum Scannen an. |
| 🗄️ **Mehrere Rechner** | Nutze die pi-Sitzungen auf deinen anderen Rechnern über ein einziges pi-web und wechsle in der Kopfzeile zwischen ihnen. [Einrichten →](install.md#use-your-other-machines) |
| 🖥️ **Terminal-Übergabe** | Kopiere den Befehl `pi --session`, um eine Sitzung im Terminal fortzusetzen. Ein pi im Terminal in derselben Sitzung zeigt die Antwort von pi-web live beim Streamen, und `/refresh` holt im Browser geschriebene Nachrichten herein. |
| ⬆️ **In-App-Updates** | Suche nach einer neuen Version und führe Aktualisierung & Neustart über das Sitzungsmenü aus (Desktop). |
| ⌨️ **Tastenkürzel** | Navigation im Vim-Stil, Schnellaktionen – [vollständige Referenz →](keyboard-shortcuts.md) |
| 🤖 **Persönlicher Assistent** | Mach pi-web zu deinem eigenen KI-Assistenten, der auf deinem Computer lebt – wie OpenClaw oder Hermes. [Einrichten →](personal-assistant.md) |
| 🗣️ **Mit pi-web sprechen** | Sag in einer pi-Sitzung „füge einen Zeitplan um 2 Uhr nachts Singapur-Zeit hinzu, um …“, „benenne diese Sitzung um“, „starte eine Sitzung in ~/blog und bitte sie, …“, „schreib das in die Notizen“ oder „wechsle in den Dunkelmodus“ – `/skill:pi-web`. |

---

## Schnellnavigation

| Wenn du Folgendes suchst … | Lies |
|---|---|
| Wie man pi-web installiert, konfiguriert und nutzt | [install.md](install.md) |
| pi-web als persönlichen Assistenten nutzen | [personal-assistant.md](personal-assistant.md) |
| Referenz der Tastenkürzel | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Warum es pi-web gibt | [why.md](why.md) |
| Was als Nächstes kommt | [roadmap.md](roadmap.md) |
| Probleme bei der Installation? Lass dein LLM sie beheben – gib ihm einfach den Link zu llm-debug.md | [llm-debug.md](llm-debug.md) |

---

## Screenshots

| Desktop | Mobil |
|---|---|
| ![Desktop](../assets/pi-web-desktop-screenshot.png) | ![Mobil](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Sponsern

pi-web entsteht mit Liebe und in vielen langen Nächten. Ich bezahle Coding-Abos (Claude Code, OpenCode usw.) aus eigener Tasche, um dieses Projekt voranzubringen. Wenn pi-web dir nützlich war, würde mir deine Unterstützung unglaublich viel bedeuten.

**So kannst du helfen:**

- 💰 **[Auf GitHub sponsern](https://github.com/sponsors/setkyar)** – hilf mit, die Kosten der Tools zu decken, die das hier möglich machen
- ☕ **[Spendier mir einen Kaffee](https://buymeacoffee.com/setkyar)** – jeder kleine Beitrag hilft
- ⭐ **Gib dem Repo einen Stern** – das kostet nichts und hilft mehr Menschen, pi-web zu entdecken
- 📢 **Teile es mit Freunden & Familie** – wenn du jemanden kennst, der pi-web lieben würde, schick es weiter

Du kannst nicht sponsern? Überhaupt kein Problem – ein Stern und einmal Teilen bewirken schon viel. Danke, dass du hier bist. 🙏

---

Viel Spaß beim Coden! 🚀
