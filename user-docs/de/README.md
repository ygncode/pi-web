# Willkommen bei pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · **Deutsch** · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Du überlegst, pi-web auszuprobieren? Nur zu – du wirst dich verlieben.**

pi-web ist eine wunderschöne Weboberfläche und PWA für [pi](https://pi.dev) – den Open-Source-KI-Coding-Agenten. Damit kannst du deine pi-Sitzungen von jedem Browser und jedem Gerät aus durchstöbern, lesen und fortsetzen, mit durchdachten Funktionen an jeder Stelle.

**pi-web ist für zwei Arten von Menschen gemacht:**

- 🧑‍💻 **Für Entwickler** – die im Terminal zu Hause sind, aber Sitzungen vom Handy aus fortsetzen, an einen entfernten Server übergeben oder lang laufende Aufgaben von überall aus überwachen möchten.
- ✨ **Für Nicht-Entwickler** – die einfach eine schöne KI-App wollen, die funktioniert. Öffnen, tippen, loslegen. Kein Terminal, kein SSH, keine Verwirrung. Wie die benutzerfreundlichsten KI-Tools, aber mit freier Modellwahl und der Freiheit von Open Source.

---

## Warum pi-web?

Mit pi in deinem Terminal bist du schon tief im Flow. pi-web hält diesen Schwung aufrecht, wenn du deinen Schreibtisch verlässt:

- **Von überall weitermachen** – setze eine Sitzung auf deinem Handy, Tablet oder einem anderen Computer fort. Kein SSH, kein Termius – öffne einfach deinen Browser.
- **Arbeitsbereich für mehrere Sitzungen** – starte eine Arbeit in einer Sitzung, während du einen anderen Stream verfolgst. Stöbere nach Projekt, suche nach Namen und finde schnell, was du brauchst.
- **Open-Source-Fundament** – pi ist vollständig Open Source und anbieterunabhängig. Du bist nicht an ein einzelnes Modell oder einen Anbieter gebunden. pi-web ist ebenfalls Open Source.
- **Sicherer Fernzugriff** – eingebaute Token-Authentifizierung, sodass du es ohne Sorge in deinem LAN oder über Tailscale freigeben kannst.
- **Teile deine Arbeit** – teile eine Sitzung als statischen Snapshot in einem geheimen GitHub Gist oder lade sie als JSONL herunter.

> Neugierig auf die Hintergrundgeschichte? [Lies, warum wir es gebaut haben →](why.md)

---

## pi-web als dein persönlicher KI-Arbeitsbereich 🏠

pi-web ist eine PWA (Progressive Web App), du kannst es also auf Desktop, Laptop, Handy oder Tablet **wie eine native App installieren** – ganz ohne App-Store. Auf dem Desktop öffnet es sich in einem eigenen Fenster ohne Browser-Bedienelemente und sieht so aus und fühlt sich an wie eine echte Desktop-Anwendung.

Betrachte es als **dein eigenes Claude Cowork** – einen persönlichen KI-Arbeitsbereich, der auf deinem Rechner lebt – nur eben Open Source und modellunabhängig:

- **Der ganze Stack gehört dir.** Wähle ein beliebiges Modell und wechsle, wann immer du willst. Betreibe ein lokales, und deine Daten verlassen nie deinen Rechner.
- **Auch Nicht-Techniker können es nutzen.** Richte pi-web auf ihrem Rechner ein, zeige ihnen einmal, wie man es benutzt, und schon kann es losgehen. Deine Eltern, dein Partner, deine Freunde ohne Technikkenntnisse – kein Terminal, kein SSH, nur eine vertraute Chat-Oberfläche.
- **Einmal einrichten, viele Nutzer.** Installiere es auf deinem Desktop und teile deinen Bildschirm, oder gib es in deinem Heimnetzwerk frei und lass Familienmitglieder es auf ihren eigenen Geräten öffnen.

Du willst mehr als nur programmieren? Mach daraus einen eigenen [persönlichen Assistenten](personal-assistant.md), der weiß, wer du bist, und auf deinem Rechner lebt – wie dein eigenes OpenClaw oder Hermes.

> 💡 **Profi-Tipp:** Installiere pi-web als PWA aus Chrome/Edge (klicke auf das Installationssymbol in der Adressleiste) oder Safari (Teilen → Zum Dock hinzufügen). Es ist dann von einer nativen App nicht mehr zu unterscheiden.

---

## Was du mit pi-web machen kannst

| | |
|---|---|
| 📱 **PWA** | Installiere pi-web als Progressive Web App auf Desktop, Handy oder Tablet für ein natives Gefühl. |
| 🔄 **Sitzungen fortsetzen** | Mach bei jeder Unterhaltung genau dort weiter, wo du aufgehört hast – Text, Bilder sowie Wechsel von Modell und Thinking-Level, alles im Browser. |
| 🆕 **Neue Sitzungen starten** | Erstelle neue Sitzungen für jeden beliebigen Projektpfad, direkt aus der Weboberfläche. |
| 📡 **Live-Streaming** | Sieh pi beim Antworten in Echtzeit zu, mit einer Latenz im Millisekundenbereich. Der Folgemodus hält dich immer beim Neuesten. |
| 🎯 **Steuern & einreihen** | Sende eine Folgenachricht, während pi noch arbeitet, um die aktuelle Antwort zu lenken, oder reihe Nachrichten (mit Bildern) ein, die nach Abschluss gesendet werden. Eingereihte Nachrichten werden auf dem Server gespeichert und gehen daher auch dann raus, wenn du den Browser schließt. |
| ⚡ **Slash-Befehle & @-Erwähnungen** | Tippe `/`, um eine Prompt-Vorlage oder einen Skill auszuwählen, oder `@`, um eine Datei oder einen Ordner aus dem Projekt automatisch zu vervollständigen. |
| ❓ **Fragekarten** | Wenn pi eine Multiple-Choice-Frage stellt, beantworte sie per Klick auf eine Option. |
| 🌲 **Baumansicht** | Navigiere im Tab „Outline“ durch pi's nativen Nachrichtenbaum – sieh die gesamte Gesprächsstruktur, springe zu einem beliebigen Zweig, filtere ihn und beschrifte die Einträge, die du wiederfinden möchtest. |
| 🔀 **Forken & klonen** | Forke eine Sitzung ab einer beliebigen Nachricht, um eine andere Richtung zu erkunden, ohne deine Stelle zu verlieren, oder klone die ganze Sitzung. |
| 🔍 **Stöbern & suchen** | Stöbere in der Seitenleiste nach Projekt durch die Sitzungen, suche nach Namen oder springe mit `⌘K` – dein gesamter Sitzungsverlauf auf einen Blick. Unter „Manage Projects“ legst du fest, welche Projekte angezeigt werden. |
| 🗄️ **Umbenennen, archivieren & löschen** | Benenne eine Sitzung um und archiviere oder lösche eine Sitzung oder ein ganzes Projekt direkt aus der Seitenleiste. Archivierte Sitzungen bleiben im Bereich „Archive“, bis du sie wiederherstellst. |
| 🏷️ **Automatische Titel** | Sitzungen benennen sich selbst. Standardmäßig aktiviert mit einer kostenlosen, eingebauten Heuristik; wähle in den Einstellungen ein Modell für klügere Titel. |
| 🌿 **Git-Integration** | Sieh den aktuellen Branch und benenne ihn um, und bitte pi, zu committen und zu pushen, einen Draft-PR zu öffnen oder ihn zu mergen – direkt aus der Sitzungsansicht. |
| 🧾 **Diff-Review** | Öffne den Diff der nicht committeten Änderungen im Working Tree (geteilt oder einspaltig), kommentiere einzelne Zeilen und sende das Review an pi. |
| 📦 **Artefakte** | Von pi geschriebene Dateien und größere Codeblöcke, gesammelt in einem Tab der Seitenleiste zum Lesen, Kopieren oder Herunterladen. Für HTML, SVG und Markdown gibt es eine Vorschau. |
| 📝 **Notizblock** | Halte Notizen, Todos oder spontane Gedanken neben deinen Sitzungen fest, ohne die App zu wechseln. |
| 💬 **Anmerkungen** | Markiere und kommentiere beliebige Teile einer Sitzung oder eines Artefakts und sende deine Notizen dann an pi – ideal für Code-Reviews, Feedback oder um wichtige Momente zu merken. |
| 🗨️ **btw-Chats** | Öffne für eine kurze Frage einen schwebenden Nebenchat, ohne die aktuelle Sitzung zu stören. |
| 📊 **Nutzung & Kontext** | Sieh im Eingabebereich, wie voll das Kontextfenster ist, und im Sitzungsmenü die Aufschlüsselung der Sitzung nach Token, Kosten und Modell. |
| 🗓️ **Zeitpläne** | Führe einen Prompt zeitgesteuert aus – stündlich, täglich, werktags, wöchentlich oder per Cron-Ausdruck – über die Seite `/schedules`. Jeder Lauf startet eine neue Sitzung. |
| 🎨 **Themes & Anpassung** | Dark, Light, Nord, Dracula, Christmas 2026, New Year 2027 oder eigene Themes: Füge beliebig viele hinzu – über die Einstellungen, indem du eine CSS-Datei in einen Ordner legst oder indem du pi bittest, eines zu erstellen. Wähle die Schriftarten und -größen für Oberfläche, Inhalte und Code und lege fest, ob Thinking und Tool-Aufrufe standardmäßig angezeigt werden – mach pi-web zu *deinem* pi-web. |
| 🌐 **Mehrsprachig** | 14 eingebaute Sprachen (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Füge in den Einstellungen deine eigene Sprache hinzu. |
| 🔌 **MCP-Server** | Füge deine globalen MCP-Server in den Einstellungen hinzu, bearbeite, deaktiviere oder entferne sie, statt `mcp.json` von Hand zu bearbeiten. Neue Sitzungen übernehmen die Änderung; in einer bereits laufenden sendest du `/reload`. |
| 🐱 **Wohlbefinden & pomodoro** | Zu viel Vibe Coding ist nicht gesund. Ein eingebauter pomodoro-Timer mit Katzenbegleiter und Schlaferinnerungen hilft dir, im Gleichgewicht zu bleiben. |
| 📤 **Teilen & exportieren** | Lade eine Sitzung als JSONL herunter oder teile einen statischen Snapshot als geheimes GitHub Gist mit einem `pi.dev`-Vorschaulink. Kopiere einen Link zu jeder einzelnen Nachricht. |
| 🔔 **Benachrichtigungen** | Ein Ton und eine Benachrichtigung, sobald eine Antwort bereit ist, mit verschiedenen Klängen zur Auswahl – bleib auf dem Laufenden, auch wenn pi-web in einem anderen Tab geöffnet ist. Über HTTPS bekommst du außerdem Push-Benachrichtigungen. |
| 🌍 **Fernzugriff** | Erreiche pi-web von jedem Gerät in deinem Tailnet über Tailscale HTTPS, geschützt durch ein Token. `/remote` in pi zeigt einen QR-Code zum Scannen an. |
| 🖥️ **Übergabe ans Terminal** | Kopiere den Befehl `pi --session`, um eine Sitzung im Terminal fortzusetzen. Ein Terminal-pi in derselben Sitzung zeigt die Antwort von pi-web live beim Streamen an, und `/refresh` holt die im Browser geschriebenen Nachrichten. |
| ⬆️ **Updates in der App** | Suche über das Sitzungsmenü nach einer neuen Version, aktualisiere und starte neu (Desktop). |
| ⌨️ **Tastenkürzel** | Navigation im Vim-Stil, Schnellaktionen – [vollständige Referenz →](keyboard-shortcuts.md) |
| 🤖 **Persönlicher Assistent** | Mach aus pi-web deinen eigenen KI-Assistenten, der auf deinem Computer lebt – wie OpenClaw oder Hermes. [Richte ihn ein →](personal-assistant.md) |
| 🗣️ **Sprich mit pi-web** | Sag in einer pi-Sitzung „füge einen Zeitplan um 2 Uhr Singapur-Zeit hinzu, um …“, „benenne diese Sitzung um“, „starte eine Sitzung in ~/blog und bitte sie, …“, „schreib das in die Notizen“ oder „wechsle in den Dark Mode“ – `/skill:pi-web`. |

---

## Schnellnavigation

| Wenn du Folgendes suchst … | Lies |
|---|---|
| Wie man pi-web installiert, konfiguriert und nutzt | [install.md](install.md) |
| pi-web als persönlichen Assistenten nutzen | [personal-assistant.md](personal-assistant.md) |
| Referenz der Tastenkürzel | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Warum es pi-web gibt | [why.md](why.md) |
| Was als Nächstes kommt | [roadmap.md](roadmap.md) |
| Probleme bei der Installation? Lass sie von deinem LLM beheben – schick ihm den Link zu llm-debug.md | [llm-debug.md](llm-debug.md) |

---

## Screenshots

| Desktop | Mobil |
|---|---|
| ![Desktop](../assets/pi-web-desktop-screenshot.png) | ![Mobil](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Sponsoring

pi-web entsteht mit viel Liebe und in vielen langen Nächten. Ich bezahle Coding-Abos (Claude Code, OpenCode usw.) aus eigener Tasche, um dieses Projekt voranzubringen. Wenn pi-web dir nützlich war, würde mir deine Unterstützung unglaublich viel bedeuten.

**So kannst du helfen:**

- 💰 **[Auf GitHub sponsern](https://github.com/sponsors/setkyar)** – hilf mit, die Tools zu finanzieren, die das alles möglich machen
- ☕ **[Spendier mir einen Kaffee](https://buymeacoffee.com/setkyar)** – jeder kleine Beitrag hilft
- ⭐ **Gib dem Repo einen Stern** – es kostet nichts und hilft, dass mehr Menschen pi-web entdecken
- 📢 **Erzähl es Freunden und Familie** – wenn du jemanden kennst, dem pi-web gefallen würde, schick es weiter

Sponsern ist nicht drin? Überhaupt kein Problem – ein Stern und Weitersagen bewirken schon viel. Danke, dass du da bist. 🙏

---

Viel Spaß beim Programmieren! 🚀
