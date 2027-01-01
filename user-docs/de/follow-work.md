# Sehen, was der Agent getan hat

pi liest Dateien, führt Befehle aus und bearbeitet Code, bevor es antwortet. pi-web zeigt jeden Durchlauf dieser Arbeit als eine einzige Zeile im Chat, damit das Gespräch gut lesbar bleibt. Klick auf die Zeile, um jeden Schritt zu sehen.

![Eine Sitzung in pi-web: in der Mitte der Chat mit einer Zeile für die Arbeit des Agenten, rechts ein Panel mit ihren 13 Schritten](../assets/media/session-dark.webp)

Das ist die **Aktivitätsansicht**. Sie ist standardmäßig eingeschaltet.

## Die Zeile lesen

Eine Zeile wie *Ran 3 commands, read 2 files, edited 3 files · 13 steps · 1 failed* sagt dir, was passiert ist und wie lange es gedauert hat. Während pi arbeitet, zeigt sie den aktuellen Schritt, einen Timer und den neuesten Gedanken. Ein kleines Bildsymbol bedeutet, dass mindestens ein Schritt ein Bild enthält, zum Beispiel einen Screenshot, den sich pi angesehen hat.

*1 failed* bedeutet, dass ein Schritt einen Fehler zurückgegeben hat, zum Beispiel ein Testlauf. Agenten beheben die Ursache oft in den nächsten Schritten. Lies also erst die Antwort darunter, bevor du dir Sorgen machst.

## Die Schritte öffnen

Am Computer öffnen sich die Schritte in einem Panel auf der rechten Seite. Auf dem Handy öffnen sie sich in einem Blatt, das sich über den Chat legt. Klick auf einen Schritt, um die Details zu sehen:

- **Befehle** mit Ausgabe und Exit-Code
- **Bearbeitungen** als Diff
- **Dateien**, die pi gelesen oder geschrieben hat, auch Bilder. In einer langen Sitzung wird ein Bild erst geladen, wenn du seinen Schritt öffnest
- **Gedanken**, wenn das Modell sie mitteilt

![Der geöffnete Schritt zeigt den Befehl, seine Ausgabe und den Exit-Code](../assets/media/steps-dark.webp)

Bei jedem Schritt gibt es Buttons, um einen Link dorthin zu kopieren, ihn zu beschriften und die Sitzung ab dort zu forken.

## Stattdessen alles im Chat sehen

Drück `A` oder klick oben in der Sitzung auf **Aktivität**, um die Aktivitätsansicht für diese Sitzung auszuschalten. Gedanken, Tool-Aufrufe und ihre Ausgaben stehen dann direkt im Chat. Mit diesen Tasten blendest du sie ein und aus:

| Taste | Blendet ein oder aus |
|---|---|
| `T` | Gedanken |
| `O` | Tool-Aufrufe |
| `P` | Tool-Ausgaben |

Um zu ändern, womit jede Sitzung startet, öffne **Einstellungen → Sitzungsanzeige**.

## Die Dateien öffnen, die pi erstellt hat

Bilder, Videos und Töne, die pi erstellt oder erwähnt, erscheinen im Chat, egal wo sie auf dem Computer liegen. Drück auf ein Bild, um es zu vergrößern. Zum nächsten kommst du mit den Buttons, den Pfeiltasten oder durch Wischen. Eine Webseite oder ein Markdown-Dokument erscheint als Karte, die die Vorschau öffnet.

Bilder aus dem Web werden nicht von selbst geladen, weil ihr Server sonst sehen würde, dass du die Nachricht liest. Sie werden als Links angezeigt.

Der Tab **Artefakte** auf der rechten Seite sammelt die Dateien, die pi geschrieben hat, und längere Codestücke aus dem Chat. Markdown-, HTML- und SVG-Dateien haben eine Vorschau, und du kannst zum Quelltext wechseln. Eine HTML-Seite läuft zusammen mit den Dateien, die neben ihr liegen, etwa ihren Bildern, Styles und Skripten. Sie kann nicht auf pi-web zugreifen. Wenn du eine Seite lange offen lässt, zum Beispiel während der Computer im Ruhezustand ist, kann sie den Zugriff auf ihre Dateien verlieren. Dann steht das in einer Zeile darüber, mit einem Button, um sie erneut zu öffnen.

Bei einer Sitzung auf [einem anderen Rechner](machines.md) erscheinen Dateien nur dann im Chat, wenn auf diesem Rechner beta.63 oder neuer läuft.

![Der Tab „Artefakte“ zeigt die Vorschau einer HTML-Seite, die pi erstellt hat](../assets/media/artifacts-dark.webp)

- Standardmäßig zeigt die Liste nur Markdown- und HTML-Dateien. Ändere **Einstellungen → Artefakte → Einschlussfilter**, um andere zu sehen.
- HTML- und SVG-Vorschauen laufen in einer Sandbox und können nichts aus dem Internet laden. Eine solche Seite sieht dort deshalb unvollständig aus.
- pi-web kennt nur die Änderungen, die es im Gespräch gesehen hat. Wenn ein Befehl eine Datei später geändert hat, ist die Datei auf dem Datenträger neuer.

## Die Dateien eines Projekts durchsehen

Der Tab **Dateien** auf der rechten Seite zeigt die Dateien im Ordner der Sitzung, auf dem Rechner der Sitzung. Dort kannst du Dateien lesen und vorhandene Textdateien bearbeiten.

- **Alle Dateien** öffnet sich Ordner für Ordner. Die Suche durchsucht Namen und Pfade, nicht den Inhalt der Dateien.
- Dateien, die Git ignoriert, sind ausgeblendet. Schalte **Ignorierte Dateien anzeigen** ein, um sie zu sehen.
- **Änderungen** listet auf, was in diesem Ordner noch nicht committet ist. **Diff prüfen** öffnet das [Diff](review-changes.md), das das gesamte Repository umfasst.
- Angezeigt wird nur Text bis 1 MB. Links auf andere Dateien oder Ordner lassen sich nicht öffnen.
- Dateien, die normalerweise Geheimnisse enthalten, etwa `.env` oder `id_rsa`, werden aufgelistet, aber nicht angezeigt. Dabei zählt nur der Name: Ein Passwort in einer gewöhnlichen Datei wird angezeigt. Das [Diff](review-changes.md) blendet solche Dateien nicht aus: Es zeigt eine neue `.env`, die Git nicht ignoriert.
- Die Dateien, in denen pi und pi-web ihre eigenen Anmeldedaten speichern, werden weder hier noch im Diff angezeigt. [Was das bedeutet](security.md#what-pi-web-does-to-protect-you)

Die Liste aktualisiert sich bei Änderungen nicht von selbst. Nutze dafür den Button zum Aktualisieren. Bei einer Sitzung auf [einem anderen Rechner](machines.md) braucht dieser Rechner beta.51 oder neuer, um Dateien anzuzeigen, und beta.53 oder neuer, um sie zu bearbeiten.

### Eine Textdatei bearbeiten

Öffne die Datei und wähle **Bearbeiten**. **Speichern** schreibt deine Änderungen auf den Datenträger. Das Bearbeiten ist standardmäßig eingeschaltet. Um es auf einem Rechner abzuschalten, öffne dessen Einstellungen und schalte unter **Weitere Rechneroptionen** die Option **Bearbeiten unter „Dateien“ erlauben** aus.

- Du kannst vorhandene Textdateien bis 1 MiB innerhalb des Sitzungsordners bearbeiten. Dateien, die Geheimnisse enthalten könnten, Git-Metadaten und Links lassen sich nicht bearbeiten.
- Nicht gespeicherte Entwürfe bleiben im selben Browser-Tab auch nach dem Neuladen erhalten. Du findest sie unter **Nicht gespeicherte Entwürfe**, selbst wenn eine Datei entfernt wurde. Wenn sich die Datei hier nicht mehr speichern lässt, kannst du deinen Text kopieren.
- Wenn jemand die Datei auf dem Datenträger geändert hat, behält pi-web deinen Entwurf. Wähle **Version auf Datenträger anzeigen**, um zu sehen, was sich geändert hat. **Version auf Datenträger überschreiben** ersetzt diese Version durch deinen Entwurf.

## Dinge aufschreiben

Das Panel auf der rechten Seite hat außerdem zwei Tabs für Notizen:

- **Notizblock** ist eine Seite mit Notizen für das ganze Projekt. `Escape` zeigt die Vorschau, und `i` führt in der Vorschau zurück zum Text.
- **Anmerkungen** sind Kommentare zu einer Textstelle. Markiere Text in einer Nachricht oder Datei und wähle **Annotieren**. Du kannst alle deine Notizen auf einmal an pi senden. Wenn sich eine Notiz nicht speichern lässt, bleibt sie mit einem Button **Erneut versuchen** in der Liste, bis du den Tab schließt.

## Mitbekommen, wenn die Arbeit fertig ist

Unter **Einstellungen → Benachrichtigungen** schaltest du einen Ton und eine Benachrichtigung ein, die dir melden, dass eine Antwort bereit ist. Wenn du dir gerade die Sitzung ansiehst, die fertig geworden ist, hörst du den Ton und bekommst keine Benachrichtigung. [Benachrichtigungen auf dem Handy](phone.md#get-a-message-when-pi-is-done)
