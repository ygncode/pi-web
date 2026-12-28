# Mit pi im Browser chatten

Öffne eine Sitzung, schreib in das Feld unten und drück `Enter`. Auf dem Handy tippst du auf den Pfeil. Die Antwort erscheint, während pi sie schreibt. Jede Sitzung hat ihren eigenen pi-Prozess, deshalb können mehrere Sitzungen gleichzeitig arbeiten.

`Shift+Enter` beginnt eine neue Zeile. Am Computer setzt `Shift+I` den Cursor von jeder Stelle der Seite aus in das Feld.

## Die Richtung ändern, während pi arbeitet

Du musst nicht warten, bis pi fertig ist:

- Mit `Enter` stellst du eine Nachricht **in die Warteschlange**. Sie wird gesendet, wenn der aktuelle Lauf endet.
- Mit **Steer** greifst du über `Ctrl+Enter` ein, auf dem Mac über `⌘Enter`. pi bekommt die Nachricht noch während des aktuellen Laufs und berücksichtigt sie.
- **Stopp**: Mit der Stopp-Taste brichst du den Lauf ab. Sie ist da, solange das Nachrichtenfeld leer ist.

![Zwei Nachrichten warten in der Warteschlange über dem Nachrichtenfeld, jede mit Tasten zum Senden oder Entfernen](../assets/media/queue-dark.webp)

Nachrichten in der Warteschlange werden auf deinem Computer gespeichert, nicht im Browser. Sie werden auch gesendet, wenn du die Seite schließt. **Pausieren** hält sie zurück, bis du fortsetzt.

Bei leerem Nachrichtenfeld bewegst du dich mit den Pfeiltasten durch die Warteschlange: `E` bearbeitet eine Nachricht, `Backspace` entfernt sie und `Enter` sendet sie sofort.

## Dateien und Bilder hinzufügen

Tippe `@` und einen Teil eines Namens, um pi auf eine Datei oder einen Ordner des Projekts hinzuweisen:

![Nach der Eingabe von @tra zeigt eine Liste über dem Nachrichtenfeld passende Dateien](../assets/media/mentions-dark.webp)

Füge ein Bild in das Feld ein oder wähle eines über die Büroklammer aus. Ein Bild darf bis zu 10 MB groß sein, eine Nachricht bis zu 32 MB.

## Befehle und Skills verwenden

Tippe `/` am Anfang einer Nachricht, um deine Prompt-Vorlagen und Skills zu sehen:

![Nach der Eingabe eines Schrägstrichs erscheinen /compact, Prompt-Vorlagen und Skills mit ihren Beschreibungen](../assets/media/commands-dark.webp)

Befehle von pi-Erweiterungen stehen nicht in dieser Liste. Sie wurden für das Terminal gemacht, und viele brauchen dessen Bildschirm.

## Fragen beantworten

Wenn pi eine Entscheidung braucht, kann es eine Frage mit mehreren Antworten stellen. Klick eine an oder schreib deine eigene Antwort in das Nachrichtenfeld.

![Eine Frage von pi mit zwei Antworten zum Anklicken](../assets/media/question-dark.webp)

## Das Modell oder die Denkstufe wechseln

Klick auf den Modellnamen unter dem Nachrichtenfeld oder drück `Ctrl+I` im Feld und tippe, um zu suchen. Die Änderung gilt für diese Sitzung, ab der nächsten Nachricht.

![Die Modellliste, nach Anbieter gruppiert, mit einem Suchfeld](../assets/media/models-dark.webp)

Klick auf die Denkstufe daneben oder drück `Shift+Tab` im Feld, um mehr oder weniger Reasoning zu bekommen. Wie du festlegst, womit neue Sitzungen starten, steht unter [Modelle und MCP-Server](models-and-mcp.md).

## Den Kontext freiräumen

Der Ring neben der Senden-Taste zeigt, wie viel vom Kontextfenster des Modells belegt ist. Klick darauf, um die Zahlen zu sehen.

![Das Kontextfenster: 44.5k von 1.0M Token belegt, und eine Taste zum Komprimieren](../assets/media/context-dark.webp)

**Kontext komprimieren** ersetzt ältere Nachrichten durch eine Zusammenfassung, damit wieder Platz ist. pi macht das auch von selbst, wenn der Kontext fast voll ist.

Du kannst angeben, was die Zusammenfassung behalten soll:

```text
/compact keep the decisions about the database
```

Die gesamte Unterhaltung bleibt in der Sitzungsdatei. Nur das, was das Modell sieht, wird kürzer.

## Nebenbei etwas fragen

**btw** unten rechts öffnet ein kleines Chatfenster für eine kurze Frage. Es ist eine eigene Sitzung, deine Hauptunterhaltung und ihr Kontext bleiben also, wie sie sind.
