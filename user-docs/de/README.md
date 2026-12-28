# Willkommen bei pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · **Deutsch** · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Du überlegst, pi-web auszuprobieren? Nur zu – du wirst dich verlieben.**

pi-web ist eine wunderschöne Web-Oberfläche und PWA für [pi](https://pi.dev) – den Open-Source-KI-Coding-Agenten. Damit kannst du deine pi-Sessions von jedem Browser und jedem Gerät aus durchstöbern, lesen und fortsetzen, mit durchdachten Funktionen an jeder Ecke.

**pi-web ist für zwei Arten von Menschen gemacht:**

- 🧑‍💻 **Für Entwickler** – die im Terminal zu Hause sind, aber Sessions vom Handy aus fortsetzen, an einen Remote-Server übergeben oder lang laufende Aufgaben von überall aus überwachen wollen.
- ✨ **Für Nicht-Entwickler** – die einfach eine schöne KI-App wollen, die funktioniert. Öffnen, tippen, loslegen. Kein Terminal, kein SSH, keine Verwirrung. Wie die benutzerfreundlichsten KI-Tools, aber mit freier Modellwahl und der Freiheit von Open Source.

---

## Warum pi-web?

Mit pi im Terminal bist du schon mitten im Flow. pi-web hält diesen Schwung aufrecht, wenn du deinen Schreibtisch verlässt:

- **Von überall weitermachen** – setze eine Session auf deinem Handy, Tablet oder einem anderen Computer fort. Kein SSH, kein Termius – öffne einfach deinen Browser.
- **Arbeitsbereich für mehrere Sessions** – stoße in einer Session Arbeit an, während du einen anderen Stream beobachtest. Stöbere nach Projekt, suche nach Namen und finde schnell, was du brauchst.
- **Open-Source-Fundament** – pi ist vollständig Open Source und anbieterunabhängig. Du bist nicht an ein einzelnes Modell oder einen Anbieter gebunden. pi-web ist ebenfalls Open Source.
- **Sicherer Fernzugriff** – integrierte Token-Authentifizierung, sodass du es sorglos in deinem LAN oder über Tailscale bereitstellen kannst.
- **Behalte deine Sessions** – lade jede Session als JSONL herunter.

> Neugierig auf die Hintergrundgeschichte? [Lies, warum wir es gebaut haben →](why.md)

---

## pi-web als dein persönlicher KI-Arbeitsbereich 🏠

pi-web ist eine PWA (Progressive Web App), du kannst es also **wie eine native App installieren** – auf deinem Desktop, Laptop, Handy oder Tablet, ganz ohne App Store. Auf dem Desktop öffnet es sich in einem eigenen Fenster ohne Browser-Rahmen und sieht so aus und fühlt sich an wie eine echte Desktop-Anwendung.

Stell es dir als **dein eigenes Claude Cowork** vor – ein persönlicher KI-Arbeitsbereich, der auf deinem Rechner lebt –, nur eben Open Source und modellunabhängig:

- **Der Stack gehört dir.** Wähle ein beliebiges Modell und wechsle, wann immer du willst. Betreibe ein lokales, und deine Daten verlassen nie deinen Rechner.
- **Auch Nicht-Techniker können es nutzen.** Richte pi-web auf ihrem Rechner ein, zeig ihnen einmal, wie man es benutzt, und schon kann es losgehen. Deine Eltern, dein Partner, deine nicht technikaffinen Freunde – kein Terminal, kein SSH, nur eine vertraute Chat-Oberfläche.
- **Eine Einrichtung, viele Nutzer.** Installiere es auf deinem Desktop und teile deinen Bildschirm, oder stelle es in deinem Heimnetzwerk bereit und lass Familienmitglieder es auf ihren eigenen Geräten öffnen.

Du willst mehr als nur Coding? Mach daraus einen eigenen [persönlichen Assistenten](personal-assistant.md), der weiß, wer du bist, und auf deinem Rechner lebt – wie dein eigenes OpenClaw oder Hermes.

> 💡 **Profi-Tipp:** Installiere pi-web als PWA über Chrome/Edge (klicke auf das Installationssymbol in der Adressleiste) oder Safari (Teilen → Zum Dock hinzufügen). Es ist dann nicht mehr von einer nativen App zu unterscheiden.

---

## Was du mit pi-web machen kannst

| | |
|---|---|
| 📱 **PWA** | Installiere pi-web als Progressive Web App auf Desktop, Handy oder Tablet für ein natives Gefühl. |
| 🔄 **Sessions fortsetzen** | Nimm jede Unterhaltung genau dort wieder auf, wo du aufgehört hast – Text, Bilder, Wechsel von Modell und Thinking-Level, alles im Browser. |
| 🆕 **Neue Sessions starten** | Erstelle neue Sessions für jeden beliebigen Projektpfad, direkt aus der Web-Oberfläche. |
| 📡 **Live-Streaming** | Sieh zu, wie die Antworten von pi in Echtzeit mit einer Latenz im Millisekundenbereich hereinströmen. Der Follow-Modus hält dich immer beim Neuesten. |
| 🧭 **Aktivitätsansicht** | Jede Abfolge von Gedanken und Tool-Aufrufen ist eine Zeile im Chat, etwa „Ran 4 commands, read 2 files“. Klicke darauf, um die Schritte in einem Seitenbereich zu sehen, auf dem Handy in einem eingeblendeten Panel. Drücke `A`, um die Ansicht für eine Session auszuschalten, oder ändere die Voreinstellung unter Settings → Session Display. |
| 🎯 **Lenken & einreihen** | Schick eine Folgenachricht, während pi noch arbeitet, um die laufende Antwort zu lenken, oder reihe Nachrichten (mit Bildern) ein, die gesendet werden, sobald pi fertig ist. Eingereihte Nachrichten werden auf dem Server gespeichert und gehen daher auch raus, wenn du den Browser schließt. |
| ⚡ **Slash-Befehle & @-Erwähnungen** | Tippe `/`, um eine Prompt-Vorlage oder einen Skill auszuwählen, oder `@`, um eine Datei oder einen Ordner aus dem Projekt automatisch zu vervollständigen. `/compact` komprimiert den Kontext; füge danach Anweisungen hinzu, um festzulegen, was die Zusammenfassung behalten soll. |
| ❓ **Fragekarten** | Wenn pi eine Multiple-Choice-Frage stellt, beantworte sie per Klick auf eine Option. |
| 🌲 **Baumansicht** | Navigiere im Outline-Tab durch den nativen Nachrichtenbaum von pi – sieh die gesamte Gesprächsstruktur, springe zu jedem Zweig, filtere ihn und beschrifte die Einträge, die du wiederfinden willst. |
| 🔀 **Fork & Klon** | Forke eine Session ab einer beliebigen Nachricht, um eine andere Richtung zu erkunden, ohne deine Stelle zu verlieren, oder klone die ganze Session. |
| 🔍 **Stöbern & suchen** | Stöbere in der Seitenleiste nach Projekt durch Sessions, suche nach Namen oder springe mit `⌘K` – dein gesamter Session-Verlauf auf einen Blick. Unter Manage Projects legst du fest, welche Projekte angezeigt werden. |
| 🗄️ **Umbenennen, archivieren & löschen** | Benenne eine Session um und archiviere oder lösche eine Session oder ein ganzes Projekt direkt aus der Seitenleiste. Archivierte Sessions bleiben im Bereich Archive, bis du sie wiederherstellst. |
| 🏷️ **Automatische Titel** | Sessions benennen sich selbst. Standardmäßig aktiv mit einer kostenlosen integrierten Heuristik; wähle in den Settings ein Modell für klügere Titel. |
| 🌿 **Git-Integration** | Sieh den aktuellen Branch und benenne ihn um, und bitte pi, zu committen und zu pushen, einen Draft-PR zu öffnen oder ihn zu mergen – direkt aus dem Session-Viewer. |
| 🧾 **Diff-Review** | Öffne den Diff der nicht committeten Änderungen im Arbeitsverzeichnis (geteilt oder vereinheitlicht), kommentiere einzelne Zeilen und schicke das Review an pi. |
| 📦 **Artefakte** | Von pi geschriebene Dateien und größere Codeblöcke, gesammelt in einem Tab der Seitenleiste zum Lesen, Kopieren oder Herunterladen. HTML, SVG und Markdown haben eine Vorschau. |
| 📝 **Notizblock** | Halte Notizen, Todos oder schnelle Gedanken neben deinen Sessions fest, ohne die App zu wechseln. |
| 💬 **Anmerkungen** | Markiere und kommentiere jeden Teil einer Session oder eines Artefakts und schicke deine Notizen dann an pi – ideal für Code-Reviews, Feedback oder um wichtige Momente festzuhalten. |
| 🗨️ **btw-Chats** | Öffne einen schwebenden Nebenchat für eine kurze Frage, ohne die Session zu stören, in der du gerade bist. |
| 📊 **Verbrauch & Kontext** | Sieh im Eingabefeld, wie voll das Kontextfenster ist, und im Session-Menü die Tokens, die Kosten und die Aufschlüsselung der Session nach Modell. Klicke auf den Kontextring und wähle **Compact context**, um ältere Nachrichten zusammenzufassen und Platz zu schaffen; pi macht das auch selbst, wenn der Kontext fast voll ist. |
| 🗓️ **Zeitpläne** | Führe einen Prompt zeitgesteuert aus – stündlich, täglich, werktags, wöchentlich oder per Cron-Ausdruck – über die Seite `/schedules`. Jeder Lauf startet eine neue Session. |
| 🎨 **Themes & Anpassung** | Dark, Light, Nord, Dracula, Christmas 2026, New Year 2027 oder eigene Themes: Füge beliebig viele hinzu – über die Settings, indem du eine CSS-Datei in einen Ordner legst, oder indem du pi bittest, eines zu erstellen. Wähle die Schriftarten und -größen für Oberfläche, Inhalt und Code und lege fest, ob Gedanken und Tool-Aufrufe standardmäßig angezeigt werden – mach pi-web zu *deinem* pi-web. |
| 🎉 **Saisonale Grüße** | Ein kurzer Gruß zum neuen Jahr, der einmal erscheint und nach wenigen Sekunden wieder verschwindet. Abschalten kannst du ihn unter Settings → Appearance. |
| 🌐 **Mehrsprachig** | 14 integrierte Sprachen (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Füge in den Settings deine eigene Sprache hinzu. |
| 🔌 **MCP-Server** | Füge deine globalen MCP-Server in den Settings hinzu, bearbeite, deaktiviere oder entferne sie, statt `mcp.json` von Hand zu bearbeiten. Neue Sessions übernehmen die Änderung; in einer bereits laufenden schickst du `/reload`. |
| 🐱 **Wellness & pomodoro** | Zu viel Vibe Coding ist nicht gesund. Ein integrierter pomodoro-Timer mit Katzenbegleiter und Schlaferinnerungen hilft dir, im Gleichgewicht zu bleiben. |
| 📤 **Export** | Lade eine Session als JSONL herunter. Kopiere einen Link zu jeder einzelnen Nachricht. |
| 🔔 **Benachrichtigungen** | Ein Ton und eine Benachrichtigung, wenn eine Antwort fertig ist, mit einer Auswahl an Klängen – bleib auf dem Laufenden, auch wenn pi-web in einem anderen Tab ist. Über HTTPS bekommst du außerdem Push-Benachrichtigungen. |
| 🌍 **Fernzugriff** | Erreiche pi-web von jedem Gerät in deinem Tailnet über Tailscale HTTPS, geschützt durch ein Token. `/remote` in pi zeigt einen QR-Code zum Scannen. |
| 🗄️ **Mehrere Rechner** | Nutze die pi-Sessions auf deinen anderen Rechnern von einem einzigen pi-web aus, alle in einer Seitenleiste oder Rechner für Rechner. [So richtest du es ein →](install.md#use-your-other-machines) |
| 🖥️ **Übergabe ans Terminal** | Kopiere den Befehl `pi --session`, um eine Session im Terminal fortzusetzen. Ein pi im Terminal mit derselben Session zeigt die Antwort von pi-web live beim Streamen, und `/refresh` holt Nachrichten, die im Browser geschrieben wurden. |
| ⬆️ **Updates in der App** | Suche nach einer neuen Version und aktualisiere & starte neu über das Session-Menü (Desktop), oder aktualisiere pi-web auf [allen deinen Rechnern](install.md#update-pi-web-on-your-machines) auf einmal. |
| ⌨️ **Tastenkürzel** | Navigation im Vim-Stil, Schnellaktionen – [vollständige Referenz →](keyboard-shortcuts.md) |
| 🤖 **Persönlicher Assistent** | Mach aus pi-web deinen eigenen KI-Assistenten, der auf deinem Computer lebt – wie OpenClaw oder Hermes. [So richtest du ihn ein →](personal-assistant.md) |
| 🗣️ **Sprich mit pi-web** | Sag aus einer pi-Session heraus „füge einen Zeitplan um 2 Uhr nachts Singapur-Zeit hinzu, um …“, „benenne diese Session um“, „starte eine Session in ~/blog und bitte sie, …“, „schreib das in die Notizen“ oder „wechsle in den Dark Mode“ – `/skill:pi-web`. |

---

## Schnellnavigation

| Wenn du Folgendes suchst … | Lies |
|---|---|
| Wie man pi-web installiert, konfiguriert und nutzt | [install.md](install.md) |
| pi-web als persönlichen Assistenten nutzen | [personal-assistant.md](personal-assistant.md) |
| Referenz der Tastenkürzel | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Warum es pi-web gibt | [why.md](why.md) |
| Was als Nächstes kommt | [roadmap.md](roadmap.md) |
| Probleme bei der Installation? Lass dein LLM sie beheben – gib ihm den Link zu llm-debug.md | [llm-debug.md](llm-debug.md) |

---

## Screenshots

| Desktop | Mobil |
|---|---|
| ![Desktop](../assets/pi-web-desktop-screenshot.png) | ![Mobil](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Sponsoring

pi-web ist mit viel Liebe und in vielen langen Nächten entstanden. Ich bezahle Coding-Pläne (Claude Code, OpenCode usw.) aus eigener Tasche, damit dieses Projekt vorankommt. Wenn dir pi-web nützlich war, würde mir deine Unterstützung unglaublich viel bedeuten.

**So kannst du helfen:**

- 💰 **[Auf GitHub sponsern](https://github.com/sponsors/setkyar)** – hilf mit, die Tools zu finanzieren, die das hier möglich machen
- ☕ **[Spendier mir einen Kaffee](https://buymeacoffee.com/setkyar)** – jeder kleine Beitrag hilft
- ⭐ **Gib dem Repo einen Stern** – es kostet nichts und hilft mehr Menschen, pi-web zu entdecken
- 📢 **Erzähl Freunden & Familie davon** – wenn du jemanden kennst, der pi-web lieben würde, leite es weiter

Sponsern geht nicht? Gar kein Problem – ein Stern und ein Weitersagen bewirken schon viel. Danke, dass du da bist. 🙏

---

Happy Coding! 🚀
