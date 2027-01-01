# Deine pi-Sitzungen finden und verwalten

pi-web zeigt alle Sitzungen, die pi auf deinem Computer gespeichert hat, auch die aus dem Terminal. Sie sind nach Projekt gruppiert. Das Projekt ist der Ordner, in dem eine Sitzung gestartet wurde.

## Eine Sitzung finden

- **Projekte** in der Seitenleiste zeigt jedes Projekt mit seinen neuesten Sitzungen.
- **Sitzungen** listet die Sitzungen eines Projekts nach Datum auf, mit einem Suchfeld.
- **`⌘K` oder `Ctrl+K`** öffnet die Suche von jeder Stelle der Seite aus.

Ist die Seitenleiste schmal, zeigt nur der geöffnete Tab seinen Namen. Die anderen zeigen ein Symbol.

Die Suche berücksichtigt Namen, Projekte, Modelle und Sitzungs-IDs. Die Nachrichten selbst durchsucht sie nicht.

Eine Katze, die sich neben einer Sitzung bewegt, bedeutet, dass pi dort arbeitet. Wenn pi fertig ist, bleibt eine Markierung stehen, bis du die Sitzung öffnest.

## Eine Sitzung starten

- **Im aktuellen Projekt:** **Neu** ganz oben oder `⌘T` / `Ctrl+T`. Die neue Sitzung verwendet das Modell der geöffneten Sitzung. Manche Browser behalten `⌘T` für einen neuen Tab.
- **In einem anderen Projekt:** Wähle **Neu** im Menü neben dem Projekt in der Seitenleiste.
- **In einem neuen Ordner:** Öffne **Projekte verwalten**, gib unter **Ordner registrieren** den Pfad ein und wähle **Hinzufügen**. Der Ordner steht jetzt in der Seitenleiste, und du kannst dort eine Sitzung starten.
- **Von pi starten lassen:** Eine Sitzung kann andere starten und ihnen Arbeit übergeben. [Sitzung steuert Sitzungen](manage-sessions.md)

## Auswählen, welche Projekte du siehst

Öffne **Projekte verwalten** (`⌘P` / `Ctrl+P`), schalte den Filter ein und markiere die gewünschten Projekte. Ausgeblendete Projekte werden nicht gelöscht.

## Namen

Sitzungen geben sich selbst einen Namen. Standardmäßig nimmt pi-web dafür die wichtigen Wörter aus deinen Nachrichten. Das braucht keine KI und kostet nichts. Unter **Einstellungen → Sitzungstitel** kannst du ein Modell für bessere Namen wählen, jede Sitzung nur einmal benennen lassen oder die Funktion ausschalten.

Mit einem Modell fragt pi-web dieses bei **jeder Nachricht**, die du sendest, einmal an, und das verbraucht jedes Mal ein paar Token. Wähle **Einmal pro Sitzung**, damit es nur einmal gefragt wird, und dazu ein kleines, schnelles Modell. Wenn das Modell einen Fehler liefert oder länger als 25 Sekunden braucht, bekommt die Sitzung den einfachen Namen.

Ein Name, den du selbst vergibst, wird nie ersetzt: Wähle dazu **Umbenennen** im Menü neben der Sitzung.

## Sich in einer langen Sitzung bewegen

Eine lange Sitzung öffnet sich mit den neuesten Nachrichten. Die früheren Nachrichten und die Gliederung folgen einen Moment später. Bis dahin zeigen die Summen über dem Chat **…** und der Tab **Gliederung** zeigt **Wird geladen…**.

Der Tab **Gliederung** in der Seitenleiste zeigt die ganze Unterhaltung, einschließlich der Schritte des Agenten und aller Zweige. Klicke auf eine Zeile, um dorthin zu springen.

![Die Gliederung einer Sitzung: Nachrichten und Tool-Aufrufe als Baum, darüber Filter](../assets/media/outline-dark.webp)

Mit den Filtern siehst du nur deine eigenen Nachrichten oder nur das, was du mit einem Label versehen hast. Um einer Nachricht ein Label zu geben, nutze die Schaltfläche mit dem Etikett, die erscheint, wenn du auf die Nachricht zeigst.

Die Link-Schaltfläche daneben kopiert einen Link zu genau dieser Nachricht. Wenn du einen Link zu einer älteren Nachricht öffnest, bleibt der Chat an dieser Stelle, auch wenn neue Antworten eintreffen. Um neuen Nachrichten wieder zu folgen, scrolle zur neuesten Nachricht, klicke auf den Pfeil unten oder sende eine Nachricht.

## Eine andere Richtung ausprobieren

- **Forken** erstellt eine neue Sitzung, die bei der von dir gewählten Nachricht endet. So kannst du vom selben Ausgangspunkt aus eine zweite Idee ausprobieren.
- **Klonen** kopiert die Sitzung so, wie du sie siehst. Andere Zweige in der Gliederung werden nicht kopiert.

Beides findest du im Sitzungsmenü (**⋯**), und beides lässt das Original unverändert.

## Archivieren oder löschen

Im Menü neben einer Sitzung oder einem Projekt gibt es beides:

- **Archivieren** räumt sie aus dem Weg. Sie bleiben im Bereich **Archiv** unten in der Seitenleiste erhalten, und du kannst sie wiederherstellen.
- **Löschen** entfernt die Dateien endgültig.

## Eine Sitzung herunterladen

Die Schaltfläche **JSONL** oben in einer Sitzung lädt die Sitzungsdatei so herunter, wie pi sie geschrieben hat: ein JSON-Objekt pro Zeile. Auf deinem Computer liegen die Dateien in `~/.pi/agent/sessions`.

Eine Sitzung kann Dateiinhalte, Befehlsausgaben und darin enthaltene Geheimnisse wie Passwörter oder Schlüssel enthalten, auch die Ausgabe von [`!!`-Befehlen](chat.md#run-a-command-yourself). Sieh sie durch, bevor du sie weitergibst.

## Token und Kosten ansehen

**Modellnutzung** im Sitzungsmenü zeigt die Token und die Kosten der Sitzung für jedes Modell. Die Zahlen stammen aus den Aufzeichnungen von pi.
