# Den Code des Agenten vor dem Commit prüfen

pi-web zeigt, was sich im Projekt seit dem letzten Commit geändert hat. Du kannst Zeilen kommentieren, wie in einem Pull Request, und die Kommentare an pi senden.

## Die Änderungen prüfen

1. Öffne das Sitzungsmenü (**⋯**) und wähle **Diff**.
2. Lies eine Datei. Der Button **Nächste Datei** markiert sie als gesehen und geht zur nächsten weiter. Bei der letzten Datei heißt er **Fertig**.
3. Zeige auf eine Zeile und klicke auf das **+** daneben. Auf einem Touchscreen tippst du zuerst auf die Zeilennummer. Schreibe deinen Kommentar und speichere ihn.
4. Wenn du fertig bist, wähle **Send comments**. Der Button zeigt an, wie viele Kommentare es sind. Alle Kommentare stehen jetzt im Nachrichtenfeld, sortiert nach Datei und Zeile.
5. Ergänze einen Satz, wenn du möchtest, und sende die Nachricht ab.

- Die Pfeile springen von Änderung zu Änderung. Auf einer Tastatur drückst du `N` und `P` für Änderungen, `J` und `K` für Dateien und `S` für gesehen. `J` und `K` markieren eine Datei nicht als gesehen.
- Zeilen, die sich nicht geändert haben, sind eingeklappt, zum Beispiel **17 unchanged lines**. Klicke darauf, um sie zu sehen. Auch diese Zeilen kannst du kommentieren und dir erklären lassen. Wenn du die Datei erneut öffnest, sind sie wieder eingeklappt.
- Der Buchstabe neben einer Datei sagt, was mit ihr passiert ist: **M** geändert, **A** neu, **D** gelöscht, **R** umbenannt. Klicke darauf, um die Datei als gesehen zu markieren. Auf einem Smartphone oder Tablet zeigt die Liste auch, wie viele Zeilen hinzugefügt und entfernt wurden.
- In der Liste stehen die Quelldateien zuerst. Tests, Dokumente, generierte und gelöschte Dateien sind unter **Wahrscheinlich weniger wichtig** eingeklappt. Das richtet sich nach ihren Namen und Ordnern, es wird kein Modell gefragt.
- Wenn sich eine Datei ändert, nachdem du sie als gesehen markiert hast, gilt sie wieder als nicht gesehen. Die Markierungen werden in diesem Browser gespeichert.
- **Alle Dateien auf einer Seite** findest du im Menü **⋯**.
- Der Button mit den zwei Spalten wechselt zwischen Alt und Neu nebeneinander und einer einzigen Spalte. Auf einem Smartphone gibt es immer nur eine Spalte. Lange Zeilen werden umbrochen.
- Gespeicherte Kommentare bleiben bei der Sitzung, bis du sie löschst. Du kannst die Seite also schließen und später weitermachen. Kommentare zu Zeilen, die nicht zu einer Änderung gehören, stehen zusätzlich über dem Button zum Senden, unter **Comments outside the changes**. Wenn alles committet ist, listet das Fenster alle gespeicherten Kommentare auf. Ein Kommentar, den du nicht gespeichert hast, geht verloren, wenn du den Diff schließt.
- Die Ansicht zeigt jede nicht committete Änderung im Repository, auch neue Dateien und Änderungen, die du selbst gemacht hast, und auch dann, wenn die Sitzung in einem Unterordner läuft. Ab etwa 2 MB lässt sie weitere neue Dateien weg und weist darauf hin. Neue Dateien über 256 KB werden nur mit Namen genannt.
- Eingeklappte Zeilen können nicht angezeigt werden bei Dateien, die normalerweise Geheimnisse enthalten, wie `.env`, bei den Anmeldedateien von pi und pi-web oder wenn der Diff mit allen Zeilen größer als 2 MiB ist. Wurde eine Datei bearbeitet, nachdem du den Diff geöffnet hast, schließe den Diff und öffne ihn erneut, um die Zeilen zu sehen.

Das Projekt muss ein Git-Repository sein, und der Computer braucht Git 2.26 oder neuer. Ein Git-Filter, der nur im Projekt eingerichtet ist, wird nicht verwendet. Seine Dateien können deshalb als geändert erscheinen. Wenn du den Filter brauchst, richte ihn mit `git config --global` ein. Um eine Datei zu lesen, die sich nicht geändert hat, nutze den [Tab „Dateien“](follow-work.md#look-through-the-files-of-a-project).

## Eine Erklärung anfordern

Wenn eine Änderung schwer zu verstehen ist, lass sie dir von einem Modell erklären:

- **Datei erklären** im Menü **⋯** erklärt die Änderungen in der Datei, die du gerade ansiehst. Wenn alle Dateien auf einer Seite stehen, findest du es neben dem Namen jeder Datei.
- **Markierte Zeilen erklären** erscheint, wenn du auf eine Zeilennummer klickst oder über mehrere ziehst. Erklärt werden nur diese Zeilen.

Es wird nichts gesendet, bis du einen dieser Buttons drückst. Dann bekommt das Modell die Änderung oder die markierten Zeilen und den Dateinamen. Deinen Chat oder andere Dateien bekommt es nicht.

> **Ein Passwort oder Schlüssel in einer gewöhnlichen Datei wird mitgesendet.** pi-web lehnt Dateien ab, die normalerweise Geheimnisse enthalten, wie `.env`, `.npmrc` oder `id_rsa`. Es richtet sich nach dem Namen und schaut nicht in die Datei hinein.

- Jeder Klick ist eine Anfrage an das Modell und verbraucht Tokens, genau wie eine Nachricht.
- Eine Erklärung bleibt erhalten, bis du den Tab schließt. Wenn du sie geschlossen hast, holt **Erklärung anzeigen** im Menü **⋯** sie ohne neue Anfrage zurück. Wenn sich die Datei ändert, weist ein Hinweis darauf hin, dass die Erklärung älter ist.
- In eine Anfrage passen etwa 24 KB. Wenn es zu viel ist, markiere weniger Zeilen.
- pi-web verwendet das Modell der Sitzung. Ein anderes wählst du unter **Einstellungen → Diff-Review**, für jeden Rechner einzeln.

## Committen, pushen und einen Pull Request öffnen

Die Leiste unter dem Nachrichtenfeld zeigt den Branch und einen Button für den nächsten Schritt:

| Situation | Button |
|---|---|
| Auf dem Haupt-Branch, mit Änderungen | **Commit & Push** |
| Auf einem anderen Branch, noch kein Pull Request | **PR erstellen** |
| Es gibt einen offenen Pull Request und neue Änderungen | **Commit & Push**, mit **PR ansehen** und **PR zusammenführen** im Menü daneben |
| Es gibt einen offenen Pull Request, nichts Neues | **PR ansehen**, mit **PR zusammenführen** im Menü daneben |

**Commit & Push**, **PR erstellen** und **PR zusammenführen** schreiben einen Prompt in das Nachrichtenfeld. Es passiert nichts, bis du ihn absendest. Du kannst ihn also vorher lesen und ändern. Danach erledigt pi die Arbeit mit dem `git` und `gh`, die du auf diesem Computer hast.

Klicke auf den Stift neben dem Branch-Namen, um den Branch umzubenennen. Der Haupt-Branch kann hier nicht umbenannt werden.

pi-web findet Pull Requests mit der [GitHub CLI](https://cli.github.com). Installiere `gh` und melde dich mit `gh auth login` an.

## Etwas kommentieren, das kein Code ist

Um einen Plan oder einen Text zu kommentieren, markiere ihn im Chat oder im Tab **Artefakte** und wähle **Annotieren**. [Mehr über Anmerkungen](follow-work.md#write-things-down)
