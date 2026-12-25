# Willkommen bei pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · **Deutsch** · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Überlegst du, pi-web auszuprobieren? Tu es — du wirst begeistert sein.**

pi-web ist eine schöne Weboberfläche und PWA für [pi](https://pi.dev) — den quelloffenen KI-Coding-Agenten. Damit kannst du deine pi-Sitzungen in jedem Browser und auf jedem Gerät durchsuchen, lesen und fortsetzen — mit durchdachten Funktionen auf Schritt und Tritt.

**pi-web ist für zwei Arten von Menschen gemacht:**

- 🧑‍💻 **Für Entwickler** — die im Terminal zu Hause sind, aber Sitzungen mobil fortsetzen, an einen Remote-Server übergeben oder lang laufende Aufgaben von überall aus überwachen möchten.
- ✨ **Für Nicht-Entwickler** — die einfach eine schöne KI-App wollen, die funktioniert. Öffnen, tippen, loslegen. Kein Terminal, kein SSH, keine Verwirrung. Wie die benutzerfreundlichsten KI-Tools, aber mit freier Modellwahl und Open-Source-Freiheit.

---

## Warum pi-web?

Du bist mit pi im Terminal bereits voll im Arbeitsfluss. pi-web hält den Schwung aufrecht, wenn du deinen Schreibtisch verlässt:

- **Von überall aus weitermachen** — setze eine Sitzung auf deinem Smartphone, Tablet oder einem anderen Computer fort. Kein SSH, kein Termius — öffne einfach deinen Browser.
- **Arbeitsbereich mit mehreren Sitzungen** — starte die Arbeit in einer Sitzung, während du den Stream einer anderen beobachtest. Durchsuche Projekte, suche nach Namen und finde schnell, was du brauchst.
- **Open-Source-Basis** — pi ist vollständig quelloffen und anbieterunabhängig. Du bist nicht an ein einzelnes Modell oder einen Anbieter gebunden. pi-web ist ebenfalls quelloffen.
- **Sicherer Fernzugriff** — integrierte Token-Authentifizierung, damit du es bedenkenlos in deinem LAN oder über Tailscale bereitstellen kannst.
- **Teile deine Arbeit** — teile eine Sitzung als statischen Schnappschuss in einem geheimen GitHub Gist oder lade sie als JSONL herunter.

> Neugierig auf die Entstehungsgeschichte? [Lies, warum wir es entwickelt haben →](why.md)

---

## pi-web als dein persönlicher KI-Arbeitsbereich 🏠

pi-web ist eine PWA (Progressive Web App), sodass du sie **wie eine native App installieren** kannst — auf deinem Desktop, Laptop, Smartphone oder Tablet, ganz ohne App Store. Auf dem Desktop öffnet sie sich in einem eigenen Fenster ohne Browserleisten und sieht dadurch aus und fühlt sich an wie eine echte Desktop-Anwendung.

Stell es dir als **dein eigenes Claude Cowork** vor — ein persönlicher KI-Arbeitsbereich auf deinem Rechner — nur quelloffen und modellunabhängig:

- **Du hast die Kontrolle über den Stack.** Wähle ein beliebiges Modell und wechsle, wann immer du möchtest. Führe ein lokales Modell aus, und deine Daten verlassen niemals deinen Rechner.
- **Auch technisch weniger versierte Menschen können es nutzen.** Richte pi-web auf ihrem Rechner ein, zeig ihnen einmal, wie es funktioniert, und schon können sie loslegen. Deine Eltern, dein Partner, deine nicht technikaffinen Freunde — kein Terminal, kein SSH, einfach eine vertraute Chat-Oberfläche.
- **Einrichtung für viele Nutzer.** Installiere es auf deinem Desktop und teile deinen Bildschirm oder stelle es in deinem Heimnetzwerk bereit, damit Familienmitglieder es auf ihren eigenen Geräten öffnen können.

Du möchtest mehr als Coding? Mach daraus einen persönlichen [Assistenten](personal-assistant.md), der weiß, wer du bist, und auf deinem Rechner läuft — wie dein eigenes OpenClaw oder Hermes.

> 💡 **Profi-Tipp:** Installiere pi-web als PWA über Chrome/Edge (klicke auf das Installationssymbol in der Adressleiste) oder Safari (Teilen → Zum Dock hinzufügen). Danach ist sie von einer nativen App nicht mehr zu unterscheiden.

---

## Was du mit pi-web machen kannst

| | |
|---|---|
| 📱 **PWA** | Installiere pi-web als Progressive Web App auf Desktop, Smartphone oder Tablet und genieße ein natives Nutzungserlebnis. |
| 🔄 **Sitzungen fortsetzen** | Steige genau dort wieder in eine Unterhaltung ein, wo du aufgehört hast — mit Text, Bildern sowie Modell- und Denkstufenwechsel, alles im Browser. |
| 🆕 **Neue Sitzungen starten** | Erstelle direkt über die Weboberfläche neue Sitzungen für beliebige Projektpfade. |
| 📡 **Live-Streaming** | Beobachte, wie pi-Antworten mit einer Latenz von etwa Millisekunden in Echtzeit gestreamt werden. Der Folgemodus hält dich immer beim neuesten Inhalt. |
| 🎯 **Lenken und in die Warteschlange stellen** | Sende eine Folgeanweisung, während pi noch arbeitet, um die aktuelle Antwort zu lenken, oder stelle Nachrichten (mit Bildern) zum Senden nach Abschluss in die Warteschlange. Warteschlangennachrichten werden auf dem Server gespeichert und versendet daher auch dann noch, wenn du den Browser schließt. |
| ⚡ **Slash-Befehle und @Erwähnungen** | Tippe `/`, um eine Prompt-Vorlage oder einen Skill auszuwählen, oder `@`, um Dateien und Ordner im Projekt automatisch zu vervollständigen. `/compact` verdichtet den Kontext; ergänze Anweisungen, um festzulegen, was die Zusammenfassung enthalten soll. |
| ❓ **Fragekarten** | Wenn pi eine Multiple-Choice-Frage stellt, beantworte sie durch Klicken auf eine Option. |
| 🌲 **Baumansicht** | Navigiere im Tab „Gliederung“ durch pi's nativen Nachrichtenbaum — sieh die vollständige Gesprächsstruktur, springe zu beliebigen Zweigen, filtere sie und markiere Einträge, die du später wiederfinden möchtest. |
| 🔀 **Abzweigen und Klonen** | Zweige eine Sitzung ab einer beliebigen Nachricht ab, um eine andere Richtung zu erkunden, ohne deine Stelle zu verlieren, oder klone die gesamte Sitzung. |
| 🔍 **Durchsuchen und suchen** | Durchsuche Sitzungen nach Projekt in der Seitenleiste, suche nach Namen oder springe mit `⌘K` direkt zum Ziel — dein vollständiger Sitzungsverlauf auf einen Blick. Wähle unter „Projekte verwalten“ aus, welche Projekte angezeigt werden. |
| 🗄️ **Umbenennen, archivieren und löschen** | Benenne eine Sitzung um und archiviere oder lösche eine Sitzung oder ein ganzes Projekt über die Seitenleiste. Archivierte Sitzungen bleiben im Archiv, bis du sie wiederherstellst. |
| 🏷️ **Automatische Titel** | Sitzungen benennen sich selbst. Standardmäßig aktiviert und kostenlos mit einer integrierten Heuristik; wähle in den Einstellungen ein Modell für intelligentere Titel. |
| 🌿 **Git-Integration** | Sieh den aktuellen Branch und benenne ihn um. Bitte pi direkt in der Sitzungsansicht, einen Commit und Push auszuführen, einen PR-Entwurf zu öffnen oder ihn zusammenzuführen. |
| 🧾 **Diff-Prüfung** | Öffne den Diff nicht übernommener Änderungen im Arbeitsbaum (geteilt oder einheitlich), hinterlasse Kommentare zu Zeilen und sende die Prüfung an pi. |
| 📦 **Artefakte** | Von pi geschriebene Dateien und größere Codeblöcke, gesammelt in einem Seitenleisten-Tab zum Lesen, Kopieren oder Herunterladen. HTML, SVG und Markdown lassen sich in der Vorschau anzeigen. |
| 📝 **Notizblock** | Halte Notizen, Aufgaben oder kurze Gedanken neben deinen Sitzungen fest, ohne die App zu wechseln. |
| 💬 **Anmerkungen** | Hebe beliebige Teile einer Sitzung oder eines Artefakts hervor und kommentiere sie. Sende deine Notizen anschließend an pi — ideal für Code-Reviews, Feedback oder zum Markieren wichtiger Momente. |
| 🗨️ **btw-Chats** | Öffne einen schwebenden Seiten-Chat für eine kurze Frage, ohne die aktuelle Sitzung zu unterbrechen. |
| 📊 **Nutzung und Kontext** | Sieh im Eingabefeld, wie voll das Kontextfenster ist, sowie im Sitzungsmenü die Token-, Kosten- und Modellaufschlüsselung der Sitzung. Klicke auf den Kontextkreis und wähle **Kontext komprimieren**, um ältere Nachrichten zusammenzufassen und Platz zu schaffen; pi erledigt das auch automatisch, wenn der Kontext fast voll ist. |
| 🗓️ **Zeitpläne** | Führe über die Seite `/schedules` einen Prompt nach Zeitplan aus — stündlich, täglich, werktags, wöchentlich oder anhand eines cron-Ausdrucks. Jeder Durchlauf startet eine neue Sitzung. |
| 🎨 **Designs und Anpassung** | Dark, Light, Nord, Dracula, Christmas 2026, New Year 2027 oder eigene Designs: Füge beliebig viele über die Einstellungen hinzu, indem du eine CSS-Datei in einen Ordner legst oder pi darum bittest, eines zu erstellen. Wähle Schriftarten und Schriftgrößen für Oberfläche, Inhalte und Code und lege fest, ob Denkprozesse und Tool-Aufrufe standardmäßig angezeigt werden — gestalte pi-web so, dass es sich *wie dein eigenes* anfühlt. |
| 🎉 **Saisonale Grüße** | Ein kurzer Neujahrsgruß, der einmal angezeigt wird und nach wenigen Sekunden verschwindet. Deaktiviere ihn unter Einstellungen → Darstellung. |
| 🌐 **Mehrsprachigkeit** | 14 integrierte Sprachen (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Füge in den Einstellungen eine eigene Sprache hinzu. |
| 🔌 **MCP-Server** | Füge globale MCP-Server in den Einstellungen hinzu, bearbeite, deaktiviere oder entferne sie, statt `mcp.json` von Hand zu bearbeiten. Neue Sitzungen übernehmen die Änderung; sende `/reload` in einer bereits laufenden Sitzung. |
| 🐱 **Wohlbefinden und pomodoro** | Zu viel Vibe-Coding ist nicht gesund. Ein integrierter pomodoro-Timer mit Katzenbegleitung und Erinnerungen ans Schlafengehen hilft dir, im Gleichgewicht zu bleiben. |
| 📤 **Teilen und exportieren** | Lade eine Sitzung als JSONL herunter oder teile einen statischen Schnappschuss als geheimen GitHub Gist mit einem `pi.dev`-Vorschaulink. Kopiere einen Link zu einer beliebigen einzelnen Nachricht. |
| 🔔 **Benachrichtigungen** | Ein Ton und eine Benachrichtigung, sobald eine Antwort bereitsteht, mit Auswahl an Signaltönen — bleib auf dem Laufenden, auch wenn pi-web in einem anderen Tab geöffnet ist. Über HTTPS erhältst du außerdem Push-Benachrichtigungen. |
| 🌍 **Fernzugriff** | Greife über Tailscale HTTPS von jedem Gerät in deinem Tailnet auf pi-web zu — geschützt durch ein Token. `/remote` in pi zeigt einen QR-Code zum Scannen an. |
| 🖥️ **Übergabe ans Terminal** | Kopiere den Befehl `pi --session`, um eine Sitzung im Terminal fortzusetzen. Ein Terminal-pi in derselben Sitzung zeigt die Antwort von pi-web live gestreamt an, und `/refresh` lädt im Browser verfasste Nachrichten nach. |
| ⬆️ **Updates in der App** | Suche nach einer neuen Version und aktualisiere pi-web über das Sitzungsmenü (Desktop), inklusive Neustart. |
| ⌨️ **Tastenkürzel** | Navigation im Vim-Stil, Schnellaktionen — [vollständige Referenz →](keyboard-shortcuts.md) |
| 🤖 **Persönlicher Assistent** | Mach pi-web zu deinem eigenen KI-Assistenten, der auf deinem Computer läuft — wie OpenClaw oder Hermes. [Einrichten →](personal-assistant.md) |
| 🗣️ **Mit pi-web sprechen** | Sag in einer pi-Sitzung „erstelle einen Zeitplan für 2 Uhr nachts Singapur-Zeit, um …“, „benenne diese Sitzung um“, „starte eine Sitzung in ~/blog und bitte sie, …“, „schreib das in die Notizen“ oder „wechsle in den Dark-Modus“ — `/skill:pi-web`. |

---

## Schnellnavigation

| Wenn du Folgendes suchst … | Lies |
|---|---|
| pi-web installieren, konfigurieren und verwenden | [install.md](install.md) |
| pi-web als persönlichen Assistenten verwenden | [personal-assistant.md](personal-assistant.md) |
| Referenz zu Tastenkürzeln | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Warum es pi-web gibt | [why.md](why.md) |
| Was als Nächstes kommt | [roadmap.md](roadmap.md) |
| Probleme bei der Installation? Lass dein LLM sie beheben — sende ihm den Link zu llm-debug.md | [llm-debug.md](llm-debug.md) |

---

## Screenshots

| Desktop | Mobil |
|---|---|
| ![Desktop](../assets/pi-web-desktop-screenshot.png) | ![Mobil](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Unterstützen

pi-web entsteht mit viel Liebe und zahlreichen langen Nächten. Ich bezahle Coding-Abos (Claude Code, OpenCode usw.) aus eigener Tasche, damit dieses Projekt weiter vorankommt. Wenn pi-web für dich nützlich war, würde mir deine Unterstützung sehr viel bedeuten.

**So kannst du helfen:**

- 💰 **[Auf GitHub unterstützen](https://github.com/sponsors/setkyar)** — hilf dabei, die Tools zu finanzieren, die das möglich machen
- ☕ **[Spendier mir einen Kaffee](https://buymeacoffee.com/setkyar)** — jeder kleine Beitrag hilft
- ⭐ **Gib dem Repo einen Stern** — es kostet nichts und hilft mehr Menschen, pi-web zu entdecken
- 📢 **Teile es mit Freunden und Familie** — wenn du jemanden kennst, dem pi-web gefallen könnte, empfiehl es weiter

Du kannst nicht unterstützen? Kein Problem — ein Stern und eine Empfehlung bewirken schon viel. Danke, dass du dabei bist. 🙏

---

Viel Spaß beim Coden! 🚀
