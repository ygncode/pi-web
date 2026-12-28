# Mit pi im Browser chatten

Öffne eine Sitzung, schreibe in das Feld unten und drücke `Enter`. Tippe auf dem Handy auf den Pfeil. Die Antwort erscheint, während pi sie schreibt. Jede Sitzung hat ihren eigenen pi-Prozess, daher können mehrere Sitzungen gleichzeitig arbeiten.

`Shift+Enter` beginnt eine neue Zeile. Am Computer setzt `Shift+I` den Cursor von überall auf der Seite in das Feld.

## Den Kurs ändern, während pi arbeitet

Du musst nicht warten, bis pi fertig ist:

- Stelle eine Nachricht mit `Enter` in die **Warteschlange**. Sie wird gesendet, wenn der aktuelle Lauf endet.
- **Steuere** mit `Ctrl+Enter` oder auf dem Mac mit `⌘Enter`. pi erhält die Nachricht während des aktuellen Laufs und berücksichtigt sie.
- Beende den Lauf mit der **Stopp**-Schaltfläche. Sie ist da, solange das Nachrichtenfeld leer ist.

![Zwei Nachrichten warten in der Warteschlange über dem Nachrichtenfeld, mit Schaltflächen zum Senden oder Entfernen jeder Nachricht](../assets/media/queue-dark.webp)

Nachrichten in der Warteschlange werden auf deinem Computer gespeichert, nicht im Browser. Sie werden auch gesendet, wenn du die Seite schließt. **Pausieren** hält sie zurück, bis du fortfährst.

Bei leerem Nachrichtenfeld bewegst du dich mit den Pfeiltasten durch die Warteschlange: `E` bearbeitet eine Nachricht, `Backspace` entfernt sie und `Enter` sendet sie sofort.

## Dateien und Bilder hinzufügen

Tippe `@` und einen Teil des Namens, um pi auf eine Datei oder einen Ordner des Projekts zu verweisen:

![Die Eingabe von @tra zeigt passende Dateien in einer Liste über dem Nachrichtenfeld](../assets/media/mentions-dark.webp)

Füge ein Bild in das Feld ein oder wähle eines mit der Büroklammer aus. Ein Bild darf bis zu 10 MB groß sein, eine Nachricht insgesamt bis zu 32 MB.

## Befehle und Skills verwenden

Tippe `/` am Anfang einer Nachricht, um deine Prompt-Vorlagen und Skills zu sehen:

![Die Eingabe eines Schrägstrichs listet /compact, /reload, Prompt-Vorlagen und Skills mit ihren Beschreibungen auf](../assets/media/commands-dark.webp)

`/reload` startet pi für diese Sitzung neu, damit es neue MCP-Server, Erweiterungen und Skills verwendet.

Befehle von pi-Erweiterungen stehen nicht in dieser Liste. Sie wurden für das Terminal gemacht, und viele brauchen dessen Bildschirm.

## Fragen beantworten

Wenn pi eine Entscheidung braucht, kann es mit einer Liste von Antworten fragen. Klicke auf eine Antwort oder schreibe deine eigene Antwort in das Nachrichtenfeld.

![Eine Frage von pi mit zwei Antworten zum Anklicken](../assets/media/question-dark.webp)

## Modell oder Denkstufe wechseln

Klicke auf den Modellnamen unter dem Nachrichtenfeld oder drücke `Ctrl+I` im Feld und tippe, um zu suchen. Die Änderung gilt für diese Sitzung, ab der nächsten Nachricht.

![Die Modellliste, nach Anbieter gruppiert, mit einem Suchfeld](../assets/media/models-dark.webp)

Klicke daneben auf die Denkstufe oder drücke `Shift+Tab` im Feld, um mehr oder weniger Überlegung zu erhalten. Wie du festlegst, womit neue Sitzungen starten, steht unter [Modelle und MCP](models-and-mcp.md).

## Kontext freimachen

Der Ring neben der Senden-Schaltfläche zeigt, wie viel vom Kontextfenster des Modells belegt ist. Klicke darauf, um die genauen Zahlen zu sehen.

![Das Kontextfenster: 44,5k von 1,0M Token belegt, und eine Schaltfläche zum Komprimieren](../assets/media/context-dark.webp)

**Kontext komprimieren** ersetzt ältere Nachrichten durch eine Zusammenfassung, damit wieder Platz ist. pi macht das auch selbstständig, wenn der Kontext fast voll ist.

Du kannst festlegen, was die Zusammenfassung behalten soll:

```text
/compact keep the decisions about the database
```

Die gesamte Unterhaltung bleibt in der Sitzungsdatei erhalten. Nur das, was das Modell sieht, wird kürzer.

## Nebenbei etwas fragen

**btw** unten rechts öffnet ein kleines Chatfenster für eine schnelle Frage. Es ist eine eigene Sitzung, daher bleiben deine Hauptunterhaltung und ihr Kontext unverändert.
