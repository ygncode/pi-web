# Prüfe den Code des Agenten, bevor du committest

pi-web zeigt, was sich im Projekt seit dem letzten Commit geändert hat. Du kannst wie in einem Pull Request Zeilen kommentieren und die Kommentare an pi schicken.

[![Ein Kommentar wird an eine geänderte Zeile geschrieben, das Review wird an pi geschickt und pi korrigiert den Code](../assets/media/review-poster-dark.webp)](../assets/media/review-dark.mp4)

## Die Änderungen prüfen

1. Öffne das Sitzungsmenü (**⋯**) und wähle **Diff**.
2. Zeige auf eine Zeile und klicke auf das **+** daneben. Schreib deinen Kommentar und speichere ihn.
3. Wenn du fertig bist, wähle **Review absenden**. Alle Kommentare stehen jetzt im Nachrichtenfeld, nach Datei und Zeile sortiert.
4. Ergänze noch einen Satz, wenn du magst, und schick die Nachricht ab.

![Zwei geänderte Dateien nebeneinander, mit einem Kommentar in Zeile 13](../assets/media/diff-dark.webp)

- **Geteilt** zeigt Alt und Neu nebeneinander. **Vereinheitlicht** zeigt beides in einer Spalte.
- Kommentare werden mit der Sitzung gespeichert, bis du sie löschst. Du kannst die Seite also schließen und später weitermachen.
- Die Ansicht zeigt alle nicht committeten Änderungen im Ordner, auch neue Dateien und Änderungen, die du selbst gemacht hast. Sehr große werden gekürzt: Die Ansicht hört bei etwa 2 MB auf, und neue Dateien über 256 KB werden nur mit Namen genannt.

Das Projekt muss ein Git-Repository sein.

## Committen, pushen und einen Pull Request öffnen

Die Leiste unter dem Nachrichtenfeld zeigt den Branch und einen Button für den nächsten Schritt:

| Situation | Button |
|---|---|
| Auf dem Hauptbranch, mit Änderungen | **Commit & Push** |
| Auf einem anderen Branch, noch kein Pull Request | **PR erstellen** |
| Es gibt einen offenen Pull Request und neue Änderungen | **Commit & Push**, mit **PR ansehen** und **PR zusammenführen** im Menü daneben |
| Es gibt einen offenen Pull Request, nichts Neues | **PR ansehen**, mit **PR zusammenführen** im Menü daneben |

**Commit & Push**, **PR erstellen** und **PR zusammenführen** schreiben einen Prompt in das Nachrichtenfeld. Es passiert nichts, bis du ihn abschickst. Du kannst ihn also vorher lesen und ändern. Dann erledigt pi die Arbeit, mit dem `git` und dem `gh`, die du auf diesem Computer hast.

Klicke auf den Stift neben dem Branchnamen, um den Branch umzubenennen. Der Hauptbranch kann hier nicht umbenannt werden.

pi-web findet Pull Requests mit der [GitHub CLI](https://cli.github.com). Installiere `gh` und melde dich mit `gh auth login` an.

## Etwas kommentieren, das kein Code ist

Um einen Plan oder einen Text zu kommentieren, markiere ihn im Chat oder im Tab **Artefakte** und wähle **Annotieren**. [Mehr über Anmerkungen](follow-work.md#write-things-down)
