# Im Browser mit pi chatten

Öffne eine Sitzung, schreib in das Feld unten und drücke `Enter`. Auf dem Handy tippst du auf den Pfeil. Die Antwort erscheint, während pi sie schreibt. Jede Sitzung hat ihren eigenen pi-Prozess, deshalb können mehrere Sitzungen gleichzeitig arbeiten.

`Shift+Enter` beginnt eine neue Zeile. Am Computer setzt `Shift+I` den Cursor von jeder Stelle der Seite aus in das Feld.

Text und Bilder, die du noch nicht gesendet hast, bleiben im Feld, auch wenn du die Seite neu lädst oder die App geschlossen wird. Sie werden nur in diesem Browser aufbewahrt, höchstens 30 Tage lang.

Wenn die App geschlossen wird oder die Verbindung abbricht, während eine Nachricht gesendet wird, prüft pi-web, ob sie angekommen ist. Findet es die Nachricht, bleibt das Feld leer. Findet es sie nicht oder lässt es sich nicht feststellen, kommt der Text mit einem Hinweis zurück. Sieh dann im Chat nach, bevor du sie noch einmal sendest: Eine Nachricht, die zum Beispiel einen Skill startet, kann zurückkommen, obwohl sie angekommen ist.

## Den Kurs ändern, während pi arbeitet

Du musst nicht warten, bis pi fertig ist:

- **Stell** eine Nachricht mit `Enter` in die Warteschlange. Sie wird gesendet, wenn der aktuelle Durchlauf endet.
- **Steuere** pi mit `Ctrl+Enter` oder auf dem Mac mit `⌘Enter`. pi bekommt die Nachricht während des aktuellen Durchlaufs und berücksichtigt sie.
- **Stoppe** den Durchlauf mit dem Stopp-Button. Er ist da, solange das Nachrichtenfeld leer ist.

![Zwei Nachrichten warten in der Warteschlange über dem Nachrichtenfeld, jeweils mit Buttons zum Senden oder Entfernen](../assets/media/queue-dark.webp)

Nachrichten in der Warteschlange werden auf deinem Computer gespeichert, nicht im Browser. Sie werden auch dann gesendet, wenn du die Seite schließt. **Pausieren** hält sie zurück, bis du fortsetzt.

Ist das Nachrichtenfeld leer, bewegst du dich mit den Pfeiltasten durch die Warteschlange: `E` bearbeitet eine Nachricht, `Backspace` entfernt sie und `Enter` sendet sie sofort.

## Dateien und Bilder hinzufügen

Tippe `@` und einen Teil des Namens, um pi auf eine Datei oder einen Ordner des Projekts hinzuweisen:

![Nach der Eingabe von @tra erscheinen passende Dateien in einer Liste über dem Nachrichtenfeld](../assets/media/mentions-dark.webp)

Füge ein Bild in das Feld ein oder wähle eines über die Büroklammer aus. Ein Bild darf bis zu 10 MB groß sein, eine Nachricht bis zu 32 MB.

## Befehle und Skills verwenden

Tippe `/` am Anfang einer Nachricht, um deine Prompt-Vorlagen und Skills zu sehen:

![Nach der Eingabe eines Schrägstrichs erscheinen /compact, /reload, Prompt-Vorlagen und Skills mit ihren Beschreibungen](../assets/media/commands-dark.webp)

`/reload` startet pi für diese Sitzung neu, damit es neue MCP-Server, Erweiterungen und Skills verwendet.

Befehle von pi-Erweiterungen stehen nicht in dieser Liste. Sie wurden für das Terminal gemacht, und viele brauchen dessen Bildschirm.

## Selbst einen Befehl ausführen

Beginne eine Nachricht mit `!`, um einen Befehl im Ordner der Sitzung auszuführen, und zwar auf dem Rechner der Sitzung:

```text
!git status
```

Die Ausgabe erscheint im Chat. pi sieht sie mit deiner nächsten Nachricht, wie im eigenen Terminal von pi. Mit `!!` statt `!` sieht pi sie nicht.

- Eine Zeile über dem Text zeigt an, dass er als Befehl ausgeführt wird. Wenn du eine Nachricht gemeint hast, wähle dort **Als Nachricht senden**.
- Der Befehl wird sofort ausgeführt, auch während pi arbeitet. In einer Sitzung kann immer nur ein Befehl gleichzeitig laufen.
- Ein Befehl kann dich nichts fragen und hat kein Zeitlimit. Beende ihn mit **Stoppen**. Für alles, was länger dauert, nutze das [Terminal](browser-terminal.md).
- **Auch die Ausgabe von `!!` wird in der Sitzungsdatei gespeichert.** Sie fehlt nur in dem, was das Modell bekommt. Gib damit kein Passwort aus.

## Fragen beantworten

Wenn pi eine Entscheidung braucht, kann es dir eine Frage mit einer Liste von Antworten stellen. Klicke auf eine davon oder schreib deine eigene Antwort in das Nachrichtenfeld.

![Eine Frage von pi mit zwei Antworten zum Anklicken](../assets/media/question-dark.webp)

## Modell oder Denkstufe wechseln

Klicke auf den Modellnamen unter dem Nachrichtenfeld oder drücke im Feld `Ctrl+I` und tippe, um zu suchen. Die Änderung gilt für diese Sitzung, ab der nächsten Nachricht.

![Die Modellliste, nach Anbieter gruppiert, mit einem Suchfeld](../assets/media/models-dark.webp)

Klicke auf die Denkstufe daneben oder drücke im Feld `Shift+Tab`, damit das Modell mehr oder weniger nachdenkt. Womit neue Sitzungen starten, legst du unter [Modelle und MCP-Server](models-and-mcp.md) fest.

## Platz im Kontext schaffen

Der Ring neben dem Senden-Button zeigt, wie viel vom Kontextfenster des Modells belegt ist. Klicke darauf, um die Zahlen zu sehen.

![Das Kontextfenster: 44.5k von 1.0M Tokens belegt, dazu ein Button zum Komprimieren](../assets/media/context-dark.webp)

**Kontext komprimieren** ersetzt ältere Nachrichten durch eine Zusammenfassung, damit wieder Platz ist. pi macht das auch von selbst, wenn der Kontext fast voll ist.

Du kannst angeben, was in der Zusammenfassung erhalten bleiben soll:

```text
/compact keep the decisions about the database
```

Die ganze Unterhaltung bleibt in der Sitzungsdatei. Nur das, was das Modell sieht, wird kürzer.

## Nebenbei etwas fragen

**btw** unten rechts öffnet ein kleines Chatfenster für eine kurze Frage. Es ist eine eigene Sitzung, deshalb bleiben deine Hauptunterhaltung und ihr Kontext, wie sie sind.
