# Deine pi-Sitzungen finden und verwalten

pi-web listet alle Sitzungen auf, die pi auf deinem Computer gespeichert hat, auch die aus dem Terminal. Sie sind nach Projekten gruppiert. Ein Projekt ist der Ordner, in dem eine Sitzung gestartet wurde.

## Eine Sitzung finden

- **Projekte** in der Seitenleiste zeigt jedes Projekt mit seinen neuesten Sitzungen.
- **Sitzungen** listet die Sitzungen eines Projekts nach Datum auf, mit einem Suchfeld.
- **`⌘K` oder `Ctrl+K`** sucht von jeder Stelle der Seite aus.

Die Suche berücksichtigt Namen, Projekte, Modelle und Sitzungs-IDs. Die Nachrichten durchsucht sie nicht.

Eine laufende Katze neben einer Sitzung bedeutet, dass pi dort arbeitet. Wenn pi fertig ist, bleibt eine Markierung, bis du die Sitzung öffnest.

## Eine Sitzung starten

- **Im aktuellen Projekt:** **Neu** oben oder `⌘T` / `Ctrl+T`. Dabei wird das Modell der geöffneten Sitzung verwendet. In manchen Browsern öffnet `⌘T` weiterhin einen neuen Tab.
- **In einem anderen Projekt:** Wähle **Neu** im Menü neben dem Projekt in der Seitenleiste.
- **In einem neuen Ordner:** Öffne **Projekte verwalten**, gib den Pfad unter **Ordner registrieren** ein und wähle **Hinzufügen**. Der Ordner steht jetzt in der Seitenleiste und du kannst dort eine Sitzung starten.
- **Lass pi das machen:** Eine Sitzung kann andere starten und ihnen Arbeit übergeben. [Eine Sitzung steuert andere](manage-sessions.md)

## Auswählen, welche Projekte du siehst

Öffne **Projekte verwalten** (`⌘P` / `Ctrl+P`), schalte den Filter ein und hake die gewünschten Projekte an. Ausgeblendete Projekte werden nicht gelöscht.

## Namen

Sitzungen benennen sich selbst. Standardmäßig nimmt pi-web die wichtigen Wörter aus deinen Nachrichten. Das braucht keine KI und kostet nichts. Unter **Einstellungen → Sitzungstitel** kannst du ein Modell für bessere Namen wählen, jede Sitzung nur einmal benennen lassen oder die Funktion ausschalten.

Ein Name, den du selbst vergibst, wird nie ersetzt: Nutze **Umbenennen** im Menü neben der Sitzung.

## In einer langen Sitzung navigieren

Der Tab **Gliederung** zeigt die ganze Unterhaltung, einschließlich der Schritte des Agenten und aller Zweige. Klicke auf eine Zeile, um dorthin zu springen.

![Die Gliederung einer Sitzung: Nachrichten und Tool-Aufrufe als Baum, darüber Filter](../assets/media/outline-dark.webp)

Mit den Filtern siehst du nur deine eigenen Nachrichten oder nur das, was du mit einem Label versehen hast. Um einer Nachricht ein Label zu geben, nutze die Label-Schaltfläche, die erscheint, wenn du mit der Maus auf die Nachricht zeigst.

Die Link-Schaltfläche daneben kopiert einen Link auf genau diese Nachricht.

## Einen anderen Weg ausprobieren

- **Forken** erstellt eine neue Sitzung, die bei der Nachricht endet, die du auswählst. Nutze das, um vom selben Ausgangspunkt aus eine zweite Idee auszuprobieren.
- **Klonen** kopiert die Sitzung so, wie du sie siehst. Andere Zweige in der Gliederung werden nicht kopiert.

Beides findest du im Sitzungsmenü (**⋯**), und das Original bleibt jeweils unverändert.

## Archivieren oder löschen

Das Menü neben einer Sitzung oder einem Projekt bietet beides:

- **Archiv** räumt den Eintrag aus dem Weg. Er bleibt im Bereich **Archiv** unten in der Seitenleiste erhalten und du kannst ihn wiederherstellen.
- **Löschen** entfernt die Dateien endgültig.

## Eine Sitzung herunterladen

Die Schaltfläche **JSONL** oben in einer Sitzung lädt die Sitzungsdatei so herunter, wie pi sie geschrieben hat: ein JSON-Objekt pro Zeile. Die Dateien auf deinem Computer liegen in `~/.pi/agent/sessions`.

Eine Sitzung kann Dateiinhalte, Befehlsausgaben und darin vorkommende Geheimnisse enthalten. Sieh sie durch, bevor du sie weitergibst.

## Tokens und Kosten ansehen

**Modellnutzung** im Sitzungsmenü zeigt für jedes Modell die Tokens und Kosten der Sitzung. Die Zahlen stammen aus dem, was pi aufgezeichnet hat.
