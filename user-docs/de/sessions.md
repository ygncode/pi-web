# Deine pi-Sitzungen finden und verwalten

pi-web listet jede Sitzung auf, die pi auf deinem Computer gespeichert hat, auch die aus dem Terminal. Sie sind nach Projekt gruppiert, also nach dem Ordner, in dem eine Sitzung gestartet wurde.

## Eine Sitzung finden

- **Projekte** in der Seitenleiste zeigt jedes Projekt mit seinen neuesten Sitzungen.
- **Sitzungen** listet die Sitzungen eines Projekts nach Datum auf und hat ein Suchfeld.
- **`⌘K` oder `Ctrl+K`** sucht von jeder Stelle der Seite aus.

Die Suche berücksichtigt Namen, Projekte, Modelle und Sitzungs-IDs. In den Nachrichten sucht sie nicht.

Eine sich bewegende Katze neben einer Sitzung bedeutet, dass pi dort arbeitet. Ist pi fertig, bleibt eine Markierung stehen, bis du die Sitzung öffnest.

## Eine Sitzung starten

- **In dem Projekt, in dem du gerade bist:** **Neu** oben oder `⌘T` / `Ctrl+T`. Die neue Sitzung nutzt das Modell der geöffneten Sitzung. Manche Browser behalten `⌘T` für einen neuen Tab.
- **In einem anderen Projekt:** Wähle **Neu** im Menü neben dem Projekt in der Seitenleiste.
- **In einem neuen Ordner:** Öffne **Projekte verwalten**, gib unter **Ordner registrieren** den Pfad ein und wähle **Hinzufügen**. Der Ordner steht jetzt in der Seitenleiste und du kannst dort eine Sitzung starten.
- **Lass pi das machen:** Eine Sitzung kann andere starten und ihnen Arbeit übergeben. [Eine Sitzung steuert andere](manage-sessions.md)

## Festlegen, welche Projekte du siehst

Öffne **Projekte verwalten** (`⌘P` / `Ctrl+P`), schalte den Filter ein und hake die Projekte an, die du sehen willst. Ausgeblendete Projekte werden nicht gelöscht.

## Namen

Sitzungen benennen sich selbst. Standardmäßig nimmt pi-web die wichtigen Wörter aus deinen Nachrichten. Das braucht keine KI und kostet nichts. Unter **Einstellungen → Sitzungstitel** kannst du ein Modell für bessere Namen wählen, jede Sitzung nur einmal benennen lassen oder die Funktion ausschalten.

Ein Name, den du selbst vergibst, wird nie ersetzt: Nutze dafür **Umbenennen** im Menü neben der Sitzung.

## In einer langen Sitzung navigieren

Der Tab **Gliederung** zeigt das ganze Gespräch, einschließlich der Schritte des Agenten und aller Zweige. Klicke auf eine Zeile, um dorthin zu springen.

![Die Gliederung einer Sitzung: Nachrichten und Tool-Aufrufe als Baum, darüber die Filter](../assets/media/outline-dark.webp)

Mit den Filtern siehst du nur deine eigenen Nachrichten oder nur das, was du mit einem Label versehen hast. Um einer Nachricht ein Label zu geben, nutze den Label-Button, der erscheint, wenn du mit dem Mauszeiger auf die Nachricht zeigst.

Der Link-Button daneben kopiert einen Link genau zu dieser Nachricht.

## Einen anderen Weg ausprobieren

- **Forken** erstellt eine neue Sitzung, die bei der von dir gewählten Nachricht endet. So kannst du vom selben Ausgangspunkt aus eine zweite Idee ausprobieren.
- **Klonen** kopiert die Sitzung so, wie du sie gerade siehst. Andere Zweige in der Gliederung werden nicht mitkopiert.

Beides findest du im Sitzungsmenü (**⋯**), und das Original bleibt dabei unverändert.

## Archivieren oder löschen

Das Menü neben einer Sitzung oder einem Projekt bietet beides:

- **Archiv** räumt den Eintrag aus dem Weg. Er bleibt im Bereich **Archiv** unten in der Seitenleiste erhalten und du kannst ihn wiederherstellen.
- **Löschen** entfernt die Dateien endgültig.

## Eine Sitzung herunterladen

Der Button **JSONL** oben in einer Sitzung lädt die Sitzungsdatei so herunter, wie pi sie geschrieben hat: ein JSON-Objekt pro Zeile. Die Dateien auf deinem Computer liegen in `~/.pi/agent/sessions`.

Eine Sitzung kann Dateiinhalte, Befehlsausgaben und darin aufgetauchte Geheimnisse wie Passwörter oder Schlüssel enthalten. Sieh sie dir durch, bevor du sie weitergibst.

## Tokens und Kosten ansehen

**Modellnutzung** im Sitzungsmenü zeigt die Tokens und Kosten der Sitzung für jedes Modell. Die Zahlen stammen aus dem, was pi aufgezeichnet hat.
