# pi-web als dein persönlicher Assistent

pi-web ist nicht nur zum Programmieren da — du kannst es in einen **persönlichen KI-Assistenten** verwandeln, der auf deinem Computer lebt, wie ein eigenes OpenClaw oder Hermes.

## So funktioniert es

Du legst einen eigenen Ordner auf deinem Rechner an — dort lebt dein Assistent. Darin legst du eine `APPEND_SYSTEM.md`-Datei ab, die definiert, wer dein Assistent ist, was er weiß und wie er sich verhält. pi-web bietet dir eine schöne Chat-Oberfläche, um von jedem Gerät aus mit ihm zu sprechen.

## Schritt für Schritt

### 1. Erstelle deinen Assistenten-Ordner

Wähle einen Ordner auf deinem Computer. Etwa so:

```
~/my-assistant/
```

### 2. Definiere deinen Assistenten

Erstelle eine `APPEND_SYSTEM.md`-Datei in diesem Ordner. Hier sagst du pi, wer dein Assistent ist:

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

pi hängt dies automatisch an den System-Prompt jeder Unterhaltung an, sodass dein Assistent immer weiß, wer du bist und wie er helfen kann.

### 3. Starte eine Sitzung in diesem Ordner

Erstelle in pi-web eine neue Sitzung, die auf `~/my-assistant/` (oder wie du ihn genannt hast) zeigt. Das war's — schon sprichst du mit deinem persönlichen Assistenten.

### 4. Nutze es von überall

Installiere pi-web als PWA auf deinem Smartphone, Tablet oder Laptop. Dein Assistent ist immer da — frag ihn alles, jederzeit.

## Ideen für deinen Assistenten

| Rolle | Was du in APPEND_SYSTEM.md schreibst |
|---|---|
| 🧠 **Life-Coach** | Deine Ziele, Gewohnheiten, an denen du arbeitest, Journaling-Fragen |
| 🏠 **Hausmanager** | Format der Einkaufsliste, Vorlieben der Familienmitglieder, Essensplanung |
| 💼 **Arbeits-Buddy** | Deine Rolle, aktuelle Projekte, Format für Meeting-Notizen, Unternehmenskontext |
| 📚 **Lernpartner** | Was du gerade lernst, bevorzugter Erklärstil, Frag-mich-ab-Modus |
| ✍️ **Schreibassistent** | Dein Schreibstil, Tonfall-Präferenzen, übliche Formate, die du verwendest |

## Mehr Kontext hinzufügen

Du kannst alles in deinen Assistenten-Ordner legen, was pi nützlicher macht:

- `notes/` — Referenzdateien, die dein Assistent lesen kann
- `context.md` — Hintergrundinformationen über dein Leben oder deine Arbeit
- `projects.md` — aktuelle Projekte und ihr Status

pi kann Dateien im Ordner lesen, je mehr Kontext du ihm gibst, desto besser wird er.

## Bitte pi-web, Dinge zu erledigen

Nach `pi install npm:@ygncode/pi-web@beta` können Sitzungen mit pi-web selbst sprechen.
Probiere aus:

- „Füge einen Zeitplan um 2 Uhr Singapur-Zeit hinzu, der meine Inbox zusammenfasst“
- „Liste meine pi-web-Zeitpläne auf“
- „Pausiere den Inbox-Zeitplan“
- „Schreib das in die Notizen“
- „Stelle pi-web auf Dunkelmodus um / schalte die automatische Titelvergabe aus“
- „Benenne diese Sitzung in ‚Inbox-Triage‘ um“
- „Starte eine Sitzung in ~/blog und bitte sie, den Beitrag dieser Woche zu entwerfen“
- „Füge ~/work/api als Projekt hinzu“

Der mitgelieferte **/skill:pi-web**-Skill erledigt diese Dinge über pi-webs eigene API, sodass das Ergebnis dasselbe ist wie im Browser. Ein Zeitplan, den er erstellt, ist ein echter pi-web-Zeitplan (dieselben, die du unter `/schedules` bearbeitest). Bei jeder Ausführung startet eine **neue** Sitzung, daher müssen die Anweisungen für sich allein stehen — „fasse ungelesene Mails in ~/inbox zusammen“ funktioniert; „mach weiter, wo wir aufgehört haben“ nicht.

Zeitpläne laufen nur, solange pi-web läuft.

---

> 💡 **Tipp:** Fang einfach an. Nur ein paar Zeilen darüber, wer du bist und wie du möchtest, dass sich der Assistent verhält. Verbessere es mit der Zeit, während du lernst, was funktioniert.
