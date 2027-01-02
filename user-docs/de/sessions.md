# Deine pi-Sitzungen finden und verwalten

pi-web listet alle Sitzungen auf, die pi auf deinem Computer gespeichert hat, auch die aus dem Terminal. Sie sind nach Projekt gruppiert, also nach dem Ordner, in dem eine Sitzung gestartet wurde.

## Eine Sitzung finden

- **Projekte** in der Seitenleiste zeigt jedes Projekt mit seinen neuesten Sitzungen.
- **Sitzungen** listet die Sitzungen eines Projekts nach Datum auf, mit einem Suchfeld.
- **`⌘K` oder `Ctrl+K`** durchsucht von jeder Stelle der Seite aus alle Projekte, die nicht [ausgeblendet](#choose-which-projects-you-see) sind. Solange du nichts eingibst, wird das geöffnete Projekt aufgelistet. Vor beta.65 wurde nur das geöffnete Projekt durchsucht, wenn du keine anderen Rechner hattest.

Ist die Seitenleiste schmal, zeigt nur der geöffnete Tab seinen Namen. Die anderen zeigen ein Symbol.

Die Suche berücksichtigt Namen, Projekte, Modelle und Sitzungs-IDs. Die Nachrichten durchsucht sie nicht.

Eine sich bewegende Katze neben einer Sitzung bedeutet, dass pi dort arbeitet. Wenn pi fertig ist, bleibt eine Markierung stehen, bis du die Sitzung öffnest.

## Eine Sitzung starten

- **Im aktuellen Projekt:** **Neu** oben, oder `⌘T` / `Ctrl+T`. Dabei wird das Modell der geöffneten Sitzung verwendet. Manche Browser behalten `⌘T` für einen neuen Tab.
- **In einem anderen Projekt:** Wähle **Neu** im Menü neben dem Projekt in der Seitenleiste.
- **In einem neuen Ordner:** Öffne **Projekte verwalten**, gib unter **Ordner registrieren** den Pfad ein und wähle **Hinzufügen**. Der Ordner steht jetzt in der Seitenleiste, und du kannst dort eine Sitzung starten.
- **Lass pi das machen:** Eine Sitzung kann andere starten und ihnen Arbeit übergeben. [Sitzung steuert Sitzungen](manage-sessions.md)

## Auswählen, welche Projekte du siehst

Um ein einzelnes Projekt auszublenden, wähle **Ausblenden** (ab beta.65) im Menü daneben. Nichts wird gelöscht, und was darin läuft, läuft weiter. Das Projekt, in dem du gerade bist, bleibt sichtbar, bis du ein anderes öffnest. Um es wieder zu sehen, wähle **Rückgängig**, oder wähle **1 ausgeblendetes Projekt** unter der Liste und setze dort den Haken beim Projekt.

Um aus vielen Projekten auszuwählen, öffne **Projekte verwalten** (`⌘P` / `Ctrl+P`), schalte den Filter ein und hake die gewünschten Projekte an. Wenn du den Filter selbst einschaltest, bleiben neue Projekte ausgeblendet, bis du sie anhakst. Wurde er durch **Ausblenden** eingeschaltet, werden neue Projekte trotzdem angezeigt.

## Namen

Sitzungen benennen sich selbst. Standardmäßig nimmt pi-web die wichtigen Wörter aus deinen Nachrichten. Das braucht keine KI und kostet nichts. Unter **Einstellungen → Sitzungstitel** kannst du ein Modell für bessere Namen wählen, jede Sitzung nur einmal benennen lassen oder die Benennung ausschalten.

Mit einem Modell fragt pi-web dieses einmal bei **jeder Nachricht**, die du sendest, und jedes Mal werden dabei ein paar Tokens verbraucht. Wähle **Einmal pro Sitzung**, damit nur einmal gefragt wird, und ein kleines, schnelles Modell. Wenn das Modell fehlschlägt oder länger als 25 Sekunden braucht, bekommt die Sitzung den einfachen Namen.

Ein Name, den du selbst vergibst, wird nie ersetzt: Nutze dafür **Umbenennen** im Menü neben der Sitzung.

## In einer langen Sitzung zurechtfinden

Eine lange Sitzung öffnet sich mit den neuesten Nachrichten. Die früheren und die Gliederung folgen einen Moment später. Bis dahin zeigen die Summen über dem Chat **…** und der Tab **Gliederung** zeigt **Wird geladen…**.

Der Tab **Gliederung** in der Seitenleiste zeigt die ganze Unterhaltung, einschließlich der Schritte des Agenten und aller Zweige. Klicke auf eine Zeile, um dorthin zu springen.

![Die Gliederung einer Sitzung: Nachrichten und Tool-Aufrufe als Baum, darüber Filter](../assets/media/outline-dark.webp)

Mit den Filtern siehst du nur deine eigenen Nachrichten oder nur das, was du mit einem Label versehen hast. Um einer Nachricht ein Label zu geben, nutze die Label-Schaltfläche, die erscheint, wenn du auf die Nachricht zeigst.

Die Link-Schaltfläche daneben kopiert einen Link auf genau diese Nachricht. Wenn du einen Link zu einer älteren Nachricht öffnest, bleibt der Chat dort, auch wenn neue Antworten eintreffen. Um neuen Nachrichten wieder zu folgen, scrolle zur neuesten Nachricht, klicke auf den Pfeil unten oder sende eine Nachricht.

## Einen anderen Weg ausprobieren

- **Forken** erstellt eine neue Sitzung, die bei der von dir gewählten Nachricht endet. Nutze das, um vom selben Ausgangspunkt aus eine zweite Idee auszuprobieren.
- **Klonen** kopiert die Sitzung so, wie du sie siehst. Andere Zweige in der Gliederung werden nicht mitkopiert.

Beides findest du im Sitzungsmenü (**⋯**), und das Original bleibt dabei unverändert.

## Archivieren oder löschen

Das Menü neben einer Sitzung oder einem Projekt bietet beides:

- **Archivieren** räumt sie aus dem Weg. Sie wird im Bereich **Archiv** unten in der Seitenleiste aufbewahrt, und du kannst sie wiederherstellen.
- **Löschen** entfernt die Dateien endgültig.

## Eine Sitzung herunterladen

Die Schaltfläche **JSONL** oben in einer Sitzung lädt die Sitzungsdatei so herunter, wie pi sie geschrieben hat: ein JSON-Objekt pro Zeile. Die Dateien auf deinem Computer liegen in `~/.pi/agent/sessions`.

Eine Sitzung kann Dateiinhalte, Befehlsausgaben und darin aufgetauchte Geheimnisse enthalten, auch die Ausgabe von [`!!`-Befehlen](chat.md#run-a-command-yourself). Sieh sie durch, bevor du sie weitergibst.

## Tokens und Kosten ansehen

**Modellnutzung** im Sitzungsmenü zeigt für jedes Modell die Tokens und die Kosten der Sitzung. Die Zahlen stammen aus dem, was pi aufgezeichnet hat.

**Statistiken** im selben Menü, ab beta.65, zählt alle Sitzungen auf diesem Computer zusammen, auch archivierte: Tokens, geschätzte Kosten und Arbeitszeit für die letzten 7, 30 oder 90 Tage oder für den gesamten Zeitraum, mit den Modellen, Projekten und Stunden dahinter. Beim ersten Mal dauert es einen Moment, wenn du viele Sitzungen hast.

- Die Kosten sind das, was die Modelle zu ihren API-Listenpreisen kosten. Mit einem Abonnement zahlst du diesen Betrag nicht.
- Die Arbeitszeit ist die Zeit, in der pi geantwortet und Tools ausgeführt hat. Sitzungen, die gleichzeitig liefen, werden addiert.
- Gelöschte Sitzungen werden nicht mitgezählt.
- Wenn du [andere Rechner](machines.md) hinzugefügt hast, zählt **Alle Rechner** sie zusammen und zeigt jeden einzeln. Ein Rechner, der ausgeschaltet ist oder ein älteres pi-web hat, wird genannt und ist nicht in den Summen enthalten.
- Deine anderen Rechner senden nur Zahlen und die Namen von Modellen, niemals Sitzungen oder Projekte.
