# Im Browser mit pi chatten

Öffne eine Sitzung, schreib in das Feld unten und drück `Enter`. Auf dem Handy tippst du auf den Pfeil. Die Antwort erscheint, während pi sie schreibt. Jede Sitzung hat ihren eigenen pi-Prozess, deshalb können mehrere Sitzungen gleichzeitig arbeiten.

`Shift+Enter` beginnt eine neue Zeile. Am Computer setzt `Shift+I` den Cursor von überall auf der Seite in das Feld.

## Die Richtung ändern, während pi arbeitet

Du musst nicht warten, bis pi fertig ist:

- **Warteschlange**: Mit `Enter` reihst du eine Nachricht ein. Sie wird gesendet, wenn der aktuelle Lauf endet.
- **Steer**: Mit `Ctrl+Enter` oder `⌘Enter` auf dem Mac lenkst du pi. pi bekommt die Nachricht noch während des aktuellen Laufs und berücksichtigt sie.
- **Stopp**: Mit der Stopp-Taste brichst du den Lauf ab. Sie ist da, solange das Nachrichtenfeld leer ist.

![Zwei Nachrichten warten in der Warteschlange über dem Nachrichtenfeld, mit Tasten zum Senden oder Entfernen](../assets/media/queue-dark.webp)

Nachrichten in der Warteschlange werden auf deinem Computer gespeichert, nicht im Browser. Sie werden auch gesendet, wenn du die Seite schließt. **Pausieren** hält sie zurück, bis du fortsetzt.

Bei leerem Nachrichtenfeld bewegst du dich mit den Pfeiltasten durch die Warteschlange: `E` bearbeitet eine Nachricht, `Backspace` entfernt sie und `Enter` sendet sie sofort.

## Dateien und Bilder hinzufügen

Tippe `@` und einen Teil des Namens, um pi auf eine Datei oder einen Ordner des Projekts hinzuweisen:

![Nach der Eingabe von @tra erscheinen passende Dateien in einer Liste über dem Nachrichtenfeld](../assets/media/mentions-dark.webp)

Füge ein Bild in das Feld ein oder wähle eines über die Büroklammer aus. Ein Bild darf bis zu 10 MB groß sein, eine Nachricht bis zu 32 MB.

## Befehle und Skills verwenden

Tippe `/` am Anfang einer Nachricht, um deine Prompt-Vorlagen und Skills zu sehen:

![Nach der Eingabe eines Schrägstrichs werden /compact, Prompt-Vorlagen und Skills mit ihren Beschreibungen aufgelistet](../assets/media/commands-dark.webp)

Befehle von pi-Erweiterungen stehen nicht in dieser Liste. Sie wurden für das Terminal gemacht, und viele brauchen dessen Bildschirm.

## Fragen beantworten

Wenn pi eine Entscheidung braucht, kann es dich mit einer Liste von Antworten fragen. Klick eine an oder schreib deine eigene Antwort in das Nachrichtenfeld.

![Eine Frage von pi mit zwei Antworten zum Anklicken](../assets/media/question-dark.webp)

## Das Modell oder die Denkstufe wechseln

Klick auf den Modellnamen unter dem Nachrichtenfeld oder drück `Ctrl+I` im Feld und tippe, um zu suchen. Die Änderung gilt für diese Sitzung, ab der nächsten Nachricht.

![Die Modellliste, nach Anbieter gruppiert, mit einem Suchfeld](../assets/media/models-dark.webp)

Klick auf die Denkstufe daneben oder drück `Shift+Tab` im Feld, wenn pi mehr oder weniger nachdenken soll. Wie du festlegst, womit neue Sitzungen starten, steht unter [Modelle und MCP-Server](models-and-mcp.md).

## Platz im Kontext schaffen

Der Ring neben der Senden-Taste zeigt, wie viel vom Kontextfenster des Modells belegt ist. Klick darauf, um die Zahlen zu sehen.

![Das Kontextfenster: 44.5k von 1.0M Token belegt, und eine Taste zum Komprimieren](../assets/media/context-dark.webp)

**Kontext komprimieren** ersetzt ältere Nachrichten durch eine Zusammenfassung, damit wieder Platz ist. pi macht das auch von selbst, wenn der Kontext fast voll ist.

Du kannst angeben, was in der Zusammenfassung erhalten bleiben soll:

```text
/compact keep the decisions about the database
```

Das ganze Gespräch bleibt in der Sitzungsdatei. Nur das, was das Modell sieht, wird kürzer.

## Nebenbei etwas fragen

**btw** unten rechts öffnet ein kleines Chatfenster für eine kurze Frage. Das ist eine eigene Sitzung, dein Hauptgespräch und sein Kontext bleiben also, wie sie sind.
