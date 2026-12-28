# Sehen, was der Agent getan hat

pi liest Dateien, führt Befehle aus und ändert Code, bevor es antwortet. pi-web zeigt jeden dieser Arbeitsdurchläufe als eine Zeile im Chat, so bleibt die Unterhaltung gut lesbar. Klicke auf die Zeile, um jeden Schritt zu sehen.

![Eine Sitzung in pi-web: in der Mitte der Chat mit einer Zeile für die Arbeit des Agenten, rechts ein Panel mit den 13 Schritten](../assets/media/session-dark.webp)

Das ist die **Aktivitätsansicht**. Sie ist standardmäßig eingeschaltet.

## Die Zeile lesen

Eine Zeile wie *Ran 3 commands, read 2 files, edited 3 files · 13 steps · 1 failed* sagt dir, was passiert ist und wie lange es gedauert hat. Während pi arbeitet, zeigt sie den aktuellen Schritt, eine Zeitanzeige und den neuesten Gedanken.

*1 failed* bedeutet, dass ein Schritt einen Fehler gemeldet hat, zum Beispiel ein Testlauf. Oft behebt der Agent die Ursache in den nächsten Schritten. Lies also erst die Antwort darunter, bevor du dir Sorgen machst.

## Die Schritte öffnen

Am Computer öffnen sich die Schritte in einem Panel auf der rechten Seite. Auf dem Handy öffnen sie sich in einem Blatt, das sich über den Chat legt. Klicke auf einen Schritt, um die Details zu sehen:

- **Befehle** mit ihrer Ausgabe und dem Exit-Code
- **Änderungen** als Diff
- **Dateien**, die pi gelesen oder geschrieben hat
- **Gedanken**, falls das Modell sie mitteilt

![Der geöffnete Schritt zeigt den Befehl, seine Ausgabe und den Exit-Code](../assets/media/steps-dark.webp)

Jeder Schritt hat Buttons, mit denen du einen Link darauf kopieren, ihn beschriften und die Sitzung von dort aus forken kannst.

## Stattdessen alles im Chat sehen

Drücke `A` oder klicke oben in der Sitzung auf **Aktivität**, um die Aktivitätsansicht für diese Sitzung auszuschalten. Gedanken, Tool-Aufrufe und ihre Ausgaben stehen dann direkt im Chat. Mit diesen Tasten blendest du sie ein und aus:

| Taste | Blendet ein oder aus |
|---|---|
| `T` | Gedanken |
| `O` | Tool-Aufrufe |
| `P` | Tool-Ausgaben |

Um zu ändern, womit jede Sitzung startet, öffne **Einstellungen → Sitzungsanzeige**.

## Die Dateien öffnen, die pi erstellt hat

Der Tab **Artefakte** auf der rechten Seite sammelt die Dateien, die pi geschrieben hat, und längere Codeabschnitte aus dem Chat. Für Markdown-, HTML- und SVG-Dateien gibt es eine Vorschau.

![Der Tab Artefakte zeigt die Vorschau einer HTML-Seite, die pi erstellt hat](../assets/media/artifacts-dark.webp)

- Standardmäßig zeigt die Liste nur Markdown- und HTML-Dateien. Um andere zu sehen, ändere **Einstellungen → Artefakte → Einschlussfilter**.
- HTML- und SVG-Vorschauen laufen in einer Sandbox und können nichts aus dem Internet laden, deshalb sieht eine solche Seite dort unvollständig aus.
- pi-web kennt nur die Änderungen, die in der Unterhaltung vorkamen. Wenn ein Befehl eine Datei später geändert hat, ist die Datei auf der Festplatte neuer.

## Dinge aufschreiben

Das Panel auf der rechten Seite hat noch zwei weitere Tabs:

- **Notizblock** ist eine Seite für Notizen zum ganzen Projekt.
- **Anmerkungen** sind Kommentare zu einer Textstelle. Markiere Text in einer Nachricht oder Datei und wähle **Annotieren**. Du kannst alle deine Notizen auf einmal an pi senden.

## Mitbekommen, wann es fertig ist

Unter **Einstellungen → Benachrichtigungen** schaltest du einen Ton und eine Benachrichtigung ein, die kommen, sobald eine Antwort bereit ist. [Benachrichtigungen auf dem Handy](phone.md#get-a-message-when-pi-is-done)
