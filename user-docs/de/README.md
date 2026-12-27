# Willkommen bei pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · **Deutsch** · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Überlegst du, pi-web auszuprobieren? Nur zu — du wirst dich verlieben.**

pi-web ist eine wunderschöne Web-Oberfläche und PWA für [pi](https://pi.dev) — den Open-Source-KI-Coding-Agenten. Damit kannst du deine pi-Sitzungen in jedem Browser und auf jedem Gerät durchstöbern, lesen und fortsetzen, mit durchdachten Funktionen an jeder Ecke.

**pi-web ist für zwei Arten von Menschen gemacht:**

- 🧑‍💻 **Für Entwickler** — die im Terminal zu Hause sind, aber Sitzungen vom Handy aus fortsetzen, an einen Remote-Server übergeben oder lang laufende Aufgaben von überall aus überwachen wollen.
- ✨ **Für Nicht-Entwickler** — die einfach eine schöne KI-App wollen, die funktioniert. Öffnen, tippen, loslegen. Kein Terminal, kein SSH, keine Verwirrung. Wie die benutzerfreundlichsten KI-Tools, aber mit freier Modellwahl und der Freiheit von Open Source.

---

## Warum pi-web?

Du steckst mit pi in deinem Terminal schon mitten im Flow. pi-web hält diesen Schwung aufrecht, wenn du vom Schreibtisch aufstehst:

- **Überall weitermachen** — setze eine Sitzung auf deinem Handy, Tablet oder einem anderen Computer fort. Kein SSH, kein Termius — öffne einfach deinen Browser.
- **Arbeitsbereich für mehrere Sitzungen** — starte Arbeit in einer Sitzung, während du einer anderen beim Streamen zusiehst. Stöbere nach Projekten, suche nach Namen und finde schnell, was du brauchst.
- **Open-Source-Fundament** — pi ist vollständig Open Source und anbieterunabhängig. Du bist an kein einzelnes Modell und keinen Hersteller gebunden. pi-web ist ebenfalls Open Source.
- **Sicherer Fernzugriff** — die integrierte Token-Authentifizierung erlaubt es dir, pi-web bedenkenlos in deinem LAN oder über Tailscale freizugeben.
- **Behalte deine Sitzungen** — lade jede Sitzung als JSONL herunter.

> Neugierig auf die Hintergrundgeschichte? [Lies, warum wir es gebaut haben →](why.md)

---

## pi-web als dein persönlicher KI-Arbeitsbereich 🏠

pi-web ist eine PWA (Progressive Web App), du kannst es also **wie eine native App installieren** — auf Desktop, Laptop, Handy oder Tablet, ganz ohne App Store. Auf dem Desktop öffnet es sich in einem eigenen Fenster ohne Browser-Bedienelemente und sieht damit aus wie eine echte Desktop-Anwendung und fühlt sich auch so an.

Sieh es als **dein eigenes Claude Cowork** — ein persönlicher KI-Arbeitsbereich, der auf deinem Rechner lebt — nur eben Open Source und modellunabhängig:

- **Der Stack gehört dir.** Wähle ein beliebiges Modell und wechsle, wann immer du willst. Betreibe ein lokales, und deine Daten verlassen nie deinen Rechner.
- **Auch Menschen ohne Technikkenntnisse können es nutzen.** Richte pi-web auf ihrem Rechner ein, zeig ihnen einmal, wie es geht, und schon kann es losgehen. Deine Eltern, dein Partner, deine nicht technikaffinen Freunde — kein Terminal, kein SSH, nur eine vertraute Chat-Oberfläche.
- **Einmal einrichten, viele Nutzer.** Installiere es auf deinem Desktop und teile deinen Bildschirm, oder gib es in deinem Heimnetzwerk frei und lass Familienmitglieder es auf ihren eigenen Geräten öffnen.

Du willst mehr als nur Coding? Mach daraus einen eigenen [persönlichen Assistenten](personal-assistant.md), der weiß, wer du bist, und auf deinem Rechner lebt — wie dein eigenes OpenClaw oder Hermes.

> 💡 **Profi-Tipp:** Installiere pi-web als PWA über Chrome/Edge (klicke auf das Installationssymbol in der Adressleiste) oder Safari (Teilen → Zum Dock hinzufügen). Es ist dann nicht mehr von einer nativen App zu unterscheiden.

---

## Was du mit pi-web machen kannst

| | |
|---|---|
| 📱 **PWA** | Installiere pi-web als Progressive Web App auf Desktop, Handy oder Tablet für ein natives Gefühl. |
| 🔄 **Sitzungen fortsetzen** | Nimm jede Unterhaltung genau dort wieder auf, wo du aufgehört hast — Text, Bilder, Wechsel von Modell und Thinking-Level, alles im Browser. |
| 🆕 **Neue Sitzungen starten** | Erstelle neue Sitzungen für einen beliebigen Projektpfad, direkt aus der Web-Oberfläche. |
| 📡 **Live-Streaming** | Sieh in Echtzeit zu, wie die Antworten von pi mit Latenzen im Millisekundenbereich hereinströmen. Der Follow-Modus hält dich immer beim Neuesten. |
| 🎯 **Lenken & einreihen** | Schicke eine Folgenachricht, während pi noch arbeitet, um die laufende Antwort zu lenken, oder reihe Nachrichten (mit Bildern) ein, die nach deren Abschluss gesendet werden. Eingereihte Nachrichten werden auf dem Server gespeichert und gehen daher auch raus, wenn du den Browser schließt. |
| ⚡ **Slash-Befehle & @mentions** | Tippe `/`, um eine Prompt-Vorlage oder einen Skill auszuwählen, oder `@`, um eine Datei oder einen Ordner aus dem Projekt automatisch zu vervollständigen. `/compact` komprimiert den Kontext; ergänze dahinter Anweisungen, um festzulegen, was die Zusammenfassung behalten soll. |
| ❓ **Fragekarten** | Wenn pi eine Multiple-Choice-Frage stellt, beantworte sie durch Anklicken einer Option. |
| 🌲 **Baumansicht** | Navigiere im Outline-Tab durch den nativen Nachrichtenbaum von pi — sieh die gesamte Struktur der Unterhaltung, springe zu jedem Zweig, filtere ihn und beschrifte die Einträge, die du wiederfinden willst. |
| 🔀 **Forken & klonen** | Forke eine Sitzung ab einer beliebigen Nachricht, um eine andere Richtung zu erkunden, ohne deine Stelle zu verlieren, oder klone die ganze Sitzung. |
| 🔍 **Stöbern & suchen** | Stöbere in der Seitenleiste nach Projekten durch deine Sitzungen, suche nach Namen oder springe mit `⌘K` — dein gesamter Sitzungsverlauf auf einen Blick. Unter „Manage Projects“ legst du fest, welche Projekte angezeigt werden. |
| 🗄️ **Umbenennen, archivieren & löschen** | Benenne eine Sitzung um und archiviere oder lösche eine Sitzung oder ein ganzes Projekt direkt aus der Seitenleiste. Archivierte Sitzungen bleiben im Archiv-Bereich, bis du sie wiederherstellst. |
| 🏷️ **Automatische Titel** | Sitzungen benennen sich selbst. Standardmäßig aktiv mit einer kostenlosen integrierten Heuristik; wähle in den Einstellungen ein Modell für klügere Titel. |
| 🌿 **Git-Integration** | Sieh den aktuellen Branch und benenne ihn um, und bitte pi, zu committen & pushen, einen Draft-PR zu öffnen oder ihn zu mergen — direkt aus dem Sitzungsbetrachter. |
| 🧾 **Diff-Review** | Öffne das Diff der noch nicht committeten Änderungen im Working Tree (geteilt oder vereinheitlicht), kommentiere einzelne Zeilen und sende das Review an pi. |
| 📦 **Artefakte** | Von pi geschriebene Dateien und größere Codeblöcke, gesammelt in einem Tab der Seitenleiste zum Lesen, Kopieren oder Herunterladen. HTML, SVG und Markdown haben eine Vorschau. |
| 📝 **Scratchpad** | Halte Notizen, Todos oder schnelle Gedanken neben deinen Sitzungen fest, ohne die App zu wechseln. |
| 💬 **Anmerkungen** | Markiere und kommentiere jeden Teil einer Sitzung oder eines Artefakts und sende deine Notizen an pi — ideal für Code-Reviews, Feedback oder als Lesezeichen für wichtige Momente. |
| 🗨️ **btw-Chats** | Öffne einen schwebenden Seitenchat für eine kurze Frage, ohne die aktuelle Sitzung zu stören. |
| 📊 **Nutzung & Kontext** | Sieh im Eingabebereich, wie voll das Kontextfenster ist, und im Sitzungsmenü die Aufschlüsselung der Sitzung nach Tokens, Kosten und Modellen. Klicke auf den Kontextring und wähle **Compact context**, um ältere Nachrichten zusammenzufassen und Platz zu schaffen; pi macht das auch von selbst, wenn der Kontext fast voll ist. |
| 🗓️ **Zeitpläne** | Führe einen Prompt zeitgesteuert aus — stündlich, täglich, werktags, wöchentlich oder per Cron-Ausdruck — über die Seite `/schedules`. Jeder Lauf startet eine neue Sitzung. |
| 🎨 **Themes & Anpassung** | Dark, Light, Nord, Dracula, Christmas 2026, New Year 2027 oder eigene Themes: Füge beliebig viele hinzu — über die Einstellungen, indem du eine CSS-Datei in einen Ordner legst oder indem du pi bittest, eines zu erstellen. Wähle die Schriftarten und -größen für Oberfläche, Inhalt und Code und lege fest, ob Thinking und Tool-Aufrufe standardmäßig angezeigt werden — mach pi-web zu *deinem* pi-web. |
| 🎉 **Saisonale Grüße** | Ein kurzer Gruß zu Neujahr, der einmal erscheint und nach wenigen Sekunden verschwindet. Abschalten kannst du ihn unter Einstellungen → Darstellung. |
| 🌐 **Mehrsprachig** | 14 integrierte Sprachen (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Füge in den Einstellungen deine eigene Sprache hinzu. |
| 🔌 **MCP-Server** | Füge deine globalen MCP-Server in den Einstellungen hinzu, bearbeite, deaktiviere oder entferne sie, statt `mcp.json` von Hand zu ändern. Neue Sitzungen übernehmen die Änderung; in einer bereits laufenden sendest du `/reload`. |
| 🐱 **Wellness & pomodoro** | Zu viel Vibe Coding ist ungesund. Ein integrierter pomodoro-Timer mit Katzenbegleiter und Schlaferinnerungen hält dich im Gleichgewicht. |
| 📤 **Export** | Lade eine Sitzung als JSONL herunter. Kopiere den Link zu jeder einzelnen Nachricht. |
| 🔔 **Benachrichtigungen** | Ein Ton und eine Benachrichtigung, wenn eine Antwort fertig ist, mit Auswahl an Klängen — so bleibst du auf dem Laufenden, auch wenn pi-web in einem anderen Tab läuft. Über HTTPS erhältst du außerdem Push-Benachrichtigungen. |
| 🌍 **Fernzugriff** | Erreiche pi-web von jedem Gerät in deinem Tailnet über Tailscale HTTPS, geschützt durch ein Token. `/remote` in pi zeigt einen QR-Code zum Scannen. |
| 🗄️ **Mehrere Rechner** | Nutze die pi-Sitzungen deiner anderen Rechner aus einem einzigen pi-web heraus, alle in einer Seitenleiste oder einen Rechner nach dem anderen. [So richtest du es ein →](install.md#use-your-other-machines) |
| 🖥️ **Übergabe ans Terminal** | Kopiere den Befehl `pi --session`, um eine Sitzung im Terminal fortzusetzen. Ein pi im Terminal, das in derselben Sitzung läuft, zeigt die Antwort von pi-web live an, und `/refresh` holt Nachrichten, die im Browser geschrieben wurden. |
| ⬆️ **Updates in der App** | Suche über das Sitzungsmenü (Desktop) nach einer neuen Version und aktualisiere & starte neu, oder aktualisiere pi-web auf [allen deinen Rechnern](install.md#update-pi-web-on-your-machines) auf einmal. |
| ⌨️ **Tastenkürzel** | Navigation im Vim-Stil, Schnellaktionen — [vollständige Referenz →](keyboard-shortcuts.md) |
| 🤖 **Persönlicher Assistent** | Mach aus pi-web deinen eigenen KI-Assistenten, der auf deinem Computer lebt — wie OpenClaw oder Hermes. [So richtest du ihn ein →](personal-assistant.md) |
| 🗣️ **Mit pi-web sprechen** | Sag in einer pi-Sitzung „füge einen Zeitplan um 2 Uhr Singapur-Zeit hinzu, um …“, „benenne diese Sitzung um“, „starte eine Sitzung in ~/blog und bitte sie, …“, „schreib das in die Notizen“ oder „wechsle in den Dunkelmodus“ — `/skill:pi-web`. |

---

## Schnellnavigation

| Wenn du Folgendes suchst … | Lies |
|---|---|
| Wie man pi-web installiert, konfiguriert und nutzt | [install.md](install.md) |
| pi-web als persönlichen Assistenten nutzen | [personal-assistant.md](personal-assistant.md) |
| Referenz der Tastenkürzel | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Warum es pi-web gibt | [why.md](why.md) |
| Was als Nächstes kommt | [roadmap.md](roadmap.md) |
| Probleme bei der Installation? Lass dein LLM sie beheben — füge ihm den Link zu llm-debug.md ein | [llm-debug.md](llm-debug.md) |

---

## Screenshots

| Desktop | Mobil |
|---|---|
| ![Desktop](../assets/pi-web-desktop-screenshot.png) | ![Mobil](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Unterstützen

pi-web ist mit Liebe und in vielen langen Nächten entstanden. Ich bezahle Coding-Abos (Claude Code, OpenCode usw.) aus eigener Tasche, um dieses Projekt voranzubringen. Wenn pi-web dir nützlich ist, würde mir deine Unterstützung unglaublich viel bedeuten.

**So kannst du helfen:**

- 💰 **[Sponsor auf GitHub werden](https://github.com/sponsors/setkyar)** — hilf, die Werkzeuge zu finanzieren, die das alles möglich machen
- ☕ **[Spendiere mir einen Kaffee](https://buymeacoffee.com/setkyar)** — jeder noch so kleine Beitrag hilft
- ⭐ **Gib dem Repo einen Stern** — kostet nichts und hilft, dass mehr Menschen pi-web entdecken
- 📢 **Erzähl es Freunden & Familie** — wenn du jemanden kennst, der pi-web lieben würde, leite es weiter

Du kannst nicht sponsern? Gar kein Problem — ein Stern und Weitersagen bewirken schon viel. Danke, dass du da bist. 🙏

---

Viel Spaß beim Coden! 🚀
