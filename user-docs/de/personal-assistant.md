# Mach pi zu deinem persönlichen Assistenten

pi kann mehr als Code schreiben. Gib pi einen eigenen Ordner und eine Beschreibung seiner Aufgabe, und du hast einen Assistenten, der auf deinem Computer läuft, das Modell deiner Wahl nutzt und sich vom Handy aus bedienen lässt.

## So richtest du ihn ein

### 1. Lege einen Ordner an

```bash
mkdir ~/assistant
```

### 2. Beschreibe deinen Assistenten

Erstelle in diesem Ordner eine Datei namens `AGENTS.md`. pi liest sie dort zu Beginn jeder Sitzung.

```markdown
# My assistant

You are my personal assistant. You help me plan my days, draft messages
and remember things.

## About me

- I work remotely as a designer. My time zone is Europe/Berlin.
- I like short, direct answers.

## How to work

- My tasks are in tasks.md, my appointments in calendar.md.
- When I ask you to remember something, add it to notes.md.
- If you do not know something, say so.
- Ask before you send, delete or buy anything.
```

### 3. Starte dort eine Sitzung

Öffne in pi-web **Projekte verwalten**, gib unter **Ordner registrieren** `~/assistant` ein und wähle **Hinzufügen**. Öffne dann in der Seitenleiste das Menü neben dem Ordner, wähle **Neu** und sag Hallo.

### 4. Bring ihn auf dein Handy

Richte [pi-web auf deinem Handy](phone.md) ein und füge es zum Startbildschirm hinzu.

> **Verwendest du `APPEND_SYSTEM.md`?** Frühere Versionen dieser Seite haben dir gesagt, du sollst diese Datei in den Ordner legen. Dort liest pi sie nicht. Benenne sie in `AGENTS.md` um. Wenn du den Text direkt im System-Prompt haben willst, verschiebe die Datei nach `.pi/APPEND_SYSTEM.md`, öffne pi einmal in einem Terminal in diesem Ordner und gib `/trust` ein: In einem Ordner, dem du nicht vertraut hast, ignoriert pi diese Datei.

## Gib ihm Wissen mit

Alles im Ordner kann helfen: Notizen, Listen, Dokumente. pi öffnet die Dateien, wenn es sie braucht. Nenne die wichtigen in `AGENTS.md`, damit pi weiß, dass es sie gibt.

| Assistent für | Das gehört gut in den Ordner |
|---|---|
| Planung | Aufgaben, Termine, Ziele |
| Den Haushalt | Einkaufsliste, was alle gern essen, Bedienungsanleitungen |
| Das Lernen | Kursnotizen, eine Liste der Themen, wie du Dinge erklärt haben möchtest |
| Das Schreiben | Texte, auf die du stolz bist, Notizen zu deinem Stil |

Um ihn mit einem Kalender oder einem anderen Dienst zu verbinden, füge einen [MCP-Server](models-and-mcp.md#add-an-mcp-server) hinzu.

## Lass ihn selbstständig arbeiten

Nutze einen [Zeitplan](schedules.md) für Dinge, die sich wiederholen:

> Lies jeden Tag von Montag bis Freitag um 7:00 Uhr tasks.md und calendar.md und sag mir, was heute wichtig ist.

Ein Zeitplan startet jedes Mal eine neue Sitzung. Was sich der Assistent merken soll, muss in einer Datei stehen.

## Lass ihn pi-web verwalten

Du kannst ihn mit deinen eigenen Worten darum bitten:

- „Erinnere mich jeden Freitag um fünf daran, meinen Bericht zu schreiben.“
- „Starte eine Sitzung in ~/blog und bitte dort um einen Entwurf für den Beitrag dieser Woche.“
- „Schreib das in die Notizen.“
- „Stell pi-web auf den dunklen Modus um.“

[Mehr darüber, was er kann](pi-web-ctl.md)

## Was du beachten solltest

- Der Assistent hat auf diesem Computer dieselben Rechte wie dein Benutzer. Er ist nicht auf seinen Ordner beschränkt.
- Deine Nachrichten und die Dateien, die er liest, gehen an den Anbieter des Modells, das du gewählt hast. Bei einem Modell auf deinem eigenen Computer bleiben sie dort.
