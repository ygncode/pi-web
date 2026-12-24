# pi-web als dein persönlicher Assistent

pi-web ist nicht nur zum Programmieren da – du kannst es in einen **persönlichen KI-Assistenten** verwandeln, der auf deinem Computer lebt, so als hättest du dein eigenes OpenClaw oder Hermes.

## So funktioniert es

Du legst auf deinem Rechner einen eigenen Ordner an – dort wohnt dein Assistent. Darin legst du eine Datei `APPEND_SYSTEM.md` ab, die festlegt, wer dein Assistent ist, was er weiß und wie er sich verhält. pi-web gibt dir eine schöne Chat-Oberfläche, um von jedem Gerät aus mit ihm zu sprechen.

## Schritt für Schritt

### 1. Lege den Ordner für deinen Assistenten an

Wähle einen Ordner auf deinem Computer. Zum Beispiel:

```
~/my-assistant/
```

### 2. Definiere deinen Assistenten

Erstelle in diesem Ordner eine Datei `APPEND_SYSTEM.md`. Hier sagst du pi, wer dein Assistent ist:

```markdown
# My Personal Assistant

You are Jarvis, my personal AI assistant. You help me with:

- Daily planning and reminders
- Research and summarization
- Drafting emails and messages
- Brainstorming ideas
- Keeping track of things I mention

## About me

- I'm a software engineer who works remotely
- I have a cat named Pixel
- I prefer short, direct answers
- My timezone is PST

## Rules

- Be concise — I value brevity
- If you don't know something, say so
- Proactively remind me of things I asked you to track
```

pi hängt diese Datei automatisch an den System-Prompt jeder Unterhaltung an, sodass dein Assistent immer weiß, wer du bist und wie er helfen kann.

### 3. Starte eine Sitzung in diesem Ordner

Erstelle in pi-web eine neue Sitzung, die auf `~/my-assistant/` zeigt (oder wie auch immer du den Ordner genannt hast). Das war's – du sprichst jetzt mit deinem persönlichen Assistenten.

### 4. Nutze ihn von überall

Installiere pi-web als PWA auf deinem Smartphone, Tablet oder Laptop. Dein Assistent ist immer da – frag ihn alles, jederzeit.

## Ideen für deinen Assistenten

| Rolle | Was in APPEND_SYSTEM.md gehört |
|---|---|
| 🧠 **Life-Coach** | Deine Ziele, Gewohnheiten, an denen du arbeitest, Anregungen zum Tagebuchschreiben |
| 🏠 **Haushaltsmanager** | Format der Einkaufsliste, Vorlieben der Familienmitglieder, Essensplanung |
| 💼 **Arbeitskollege** | Deine Rolle, aktuelle Projekte, Format für Besprechungsnotizen, Firmenkontext |
| 📚 **Lernpartner** | Was du gerade lernst, bevorzugter Erklärstil, Abfragemodus |
| ✍️ **Schreibassistent** | Dein Schreibstil, bevorzugter Tonfall, häufig genutzte Formate |

## Mehr Kontext hinzufügen

Du kannst alles in den Ordner deines Assistenten legen, was pi nützlicher macht:

- `notes/` — Referenzdateien, die dein Assistent lesen kann
- `context.md` — Hintergrundinformationen über dein Leben oder deine Arbeit
- `projects.md` — aktuelle Projekte und ihr Status

pi kann Dateien in diesem Ordner lesen – je mehr Kontext du ihm gibst, desto besser wird er.

## Bitte pi-web, Dinge zu erledigen

Nach `pi install npm:@ygncode/pi-web@beta` können Sitzungen mit pi-web selbst sprechen.
Probiere zum Beispiel:

- „Lege für 2 Uhr Singapur-Zeit einen Zeitplan an, der meinen Posteingang zusammenfasst“
- „Zeige meine pi-web-Zeitpläne an“
- „Pausiere den Posteingang-Zeitplan“
- „Schreib das in die Notizen“
- „Schalte pi-web in den Dunkelmodus / deaktiviere den automatischen Titel“
- „Erstelle mir ein pi-web-Theme, das wie Solarized aussieht, und wechsle dorthin“
- „Benenne diese Sitzung in ‚Posteingang-Triage‘ um“
- „Starte eine Sitzung in ~/blog und bitte sie, den Beitrag dieser Woche zu entwerfen“
- „Füge ~/work/api als Projekt hinzu“

Der mitgelieferte Skill **/skill:pi-web** erledigt das über die eigene API von pi-web, sodass
das Ergebnis dasselbe ist, als würdest du es im Browser tun. Ein Zeitplan, den er anlegt, ist ein
echter pi-web-Zeitplan (dieselben, die du unter `/schedules` bearbeitest). Jede Ausführung startet eine **neue**
Sitzung, daher müssen die Anweisungen für sich allein verständlich sein – „fasse ungelesene E-Mails in
~/inbox zusammen“ funktioniert; „mach weiter, womit wir gerade beschäftigt waren“ nicht.

Zeitpläne laufen nur, während pi-web läuft.

---

> 💡 **Tipp:** Fang einfach an. Nur ein paar Zeilen darüber, wer du bist und wie sich der Assistent verhalten soll. Verfeinere das nach und nach, während du herausfindest, was funktioniert.
