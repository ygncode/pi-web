# Sehen, was der Agent getan hat

pi liest Dateien, führt Befehle aus und ändert Code, bevor es antwortet. pi-web zeigt jeden Durchlauf dieser Arbeit als eine Zeile im Chat, damit das Gespräch gut lesbar bleibt. Klick auf die Zeile, um jeden Schritt zu sehen.

![Eine Sitzung in pi-web: in der Mitte der Chat mit einer Zeile für die Arbeit des Agenten, rechts ein Bereich mit ihren 13 Schritten](../assets/media/session-dark.webp)

Das ist die **Aktivitätsansicht**. Sie ist standardmäßig eingeschaltet.

## Die Zeile lesen

Eine Zeile wie *3 Befehle ausgeführt, 2 Dateien gelesen, 3 Dateien bearbeitet · 13 Schritte · 1 fehlgeschlagen* sagt dir, was passiert ist und wie lange es gedauert hat. Während pi arbeitet, zeigt sie den aktuellen Schritt, einen Timer und den neuesten Gedanken.

*1 fehlgeschlagen* bedeutet, dass ein Schritt einen Fehler gemeldet hat, zum Beispiel ein Testlauf. Oft behebt der Agent die Ursache in den nächsten Schritten. Lies also erst die Antwort darunter, bevor du dir Sorgen machst.

## Die Schritte öffnen

Am Computer öffnen sich die Schritte in einem Bereich rechts. Auf dem Handy öffnen sie sich in einem Blatt, das sich über den Chat legt. Klick auf einen Schritt, um die Details zu sehen:

- **Befehle** mit Ausgabe und Exit-Code
- **Änderungen** als Diff
- **Dateien**, die pi gelesen oder geschrieben hat
- **Gedanken**, falls das Modell sie mitteilt

![Der geöffnete Schritt zeigt den Befehl, seine Ausgabe und den Exit-Code](../assets/media/steps-dark.webp)

Bei jedem Schritt gibt es Buttons, mit denen du einen Link darauf kopieren, ihn beschriften und die Sitzung von dort aus forken kannst.

## Stattdessen alles im Chat sehen

Drück `A` oder klick oben in der Sitzung auf **Aktivität**, um die Aktivitätsansicht für diese Sitzung auszuschalten. Gedanken, Tool-Aufrufe und deren Ausgabe stehen dann direkt im Chat. Mit diesen Tasten blendest du sie ein und aus:

| Taste | Blendet ein oder aus |
|---|---|
| `T` | Gedanken |
| `O` | Tool-Aufrufe |
| `P` | Tool-Ausgabe |

Um zu ändern, womit jede Sitzung startet, öffne **Einstellungen → Sitzungsanzeige**.

## Die Dateien öffnen, die pi erstellt hat

Der Tab **Artefakte** rechts sammelt die Dateien, die pi geschrieben hat, und längere Codeabschnitte aus dem Chat. Für Markdown-, HTML- und SVG-Dateien gibt es eine Vorschau.

![Der Tab Artefakte zeigt die Vorschau einer HTML-Seite, die pi erstellt hat](../assets/media/artifacts-dark.webp)

- Standardmäßig zeigt die Liste nur Markdown- und HTML-Dateien. Um andere zu sehen, ändere **Einstellungen → Artefakte → Einschlussfilter**.
- HTML- und SVG-Vorschauen laufen in einer Sandbox und können nichts aus dem Internet laden. Deshalb sieht eine solche Seite dort unvollständig aus.
- pi-web kennt nur die Änderungen, die es im Gespräch gesehen hat. Wenn ein Befehl eine Datei später geändert hat, ist die Datei auf der Festplatte neuer.

## Sachen notieren

Der Bereich rechts hat noch zwei weitere Tabs:

- **Notizblock** ist eine Seite für Notizen zum ganzen Projekt.
- **Anmerkungen** sind Kommentare zu einer Textstelle. Markiere Text in einer Nachricht oder Datei und wähle **Annotieren**. Du kannst alle deine Notizen auf einmal an pi schicken.

## Hören, wenn pi fertig ist

Unter **Einstellungen → Benachrichtigungen** schaltest du einen Ton und eine Benachrichtigung ein, die kommen, sobald eine Antwort bereit ist. [Benachrichtigungen auf dem Handy](phone.md#get-a-message-when-pi-is-done)
