# Sieh, was der Agent getan hat

pi liest Dateien, führt Befehle aus und bearbeitet Code, bevor es antwortet. pi-web zeigt jeden dieser Durchläufe als eine Zeile im Chat, damit die Unterhaltung gut lesbar bleibt. Klick auf die Zeile, um jeden Schritt zu sehen.

![Eine Sitzung in pi-web: in der Mitte der Chat mit einer Zeile für die Arbeit des Agenten, rechts ein Panel mit ihren 13 Schritten](../assets/media/session-dark.webp)

Das ist die **Aktivitätsansicht**. Sie ist standardmäßig eingeschaltet.

## Die Zeile lesen

Eine Zeile wie *Ran 3 commands, read 2 files, edited 3 files · 13 steps · 1 failed* sagt dir, was passiert ist und wie lange es gedauert hat. Während pi arbeitet, zeigt sie den aktuellen Schritt, einen Timer und den neuesten Gedanken. Ein kleines Bildsymbol bedeutet, dass mindestens ein Schritt ein Bild enthält, etwa einen Screenshot, den sich pi angesehen hat.

*1 failed* bedeutet, dass ein Schritt einen Fehler zurückgegeben hat, zum Beispiel ein Testlauf. Agenten beheben die Ursache oft in den nächsten Schritten. Lies also erst die Antwort darunter, bevor du dir Sorgen machst.

## Die Schritte öffnen

Am Computer öffnen sich die Schritte in einem Panel auf der rechten Seite. Auf dem Handy öffnen sie sich in einem Blatt, das sich über die Ansicht legt. Klick auf einen Schritt, um die Details zu sehen:

- **Befehle** mit Ausgabe und Exit-Code
- **Bearbeitungen** als Diff
- **Dateien**, die pi gelesen oder geschrieben hat, auch Bilder. In einer langen Sitzung wird ein Bild geladen, wenn du seinen Schritt öffnest
- **Gedanken**, falls das Modell sie mitteilt

![Der geöffnete Schritt zeigt den Befehl, seine Ausgabe und den Exit-Code](../assets/media/steps-dark.webp)

Jeder Schritt hat Buttons, um einen Link darauf zu kopieren, ihn zu beschriften und die Sitzung ab dort zu forken.

## Stattdessen alles im Chat sehen

Drück `A` oder klick oben in der Sitzung auf **Aktivität**, um die Aktivitätsansicht für diese Sitzung auszuschalten. Gedanken, Tool-Aufrufe und ihre Ausgabe stehen dann direkt im Chat. Mit diesen Tasten blendest du sie ein und aus:

| Taste | Blendet ein oder aus |
|---|---|
| `T` | Gedanken |
| `O` | Tool-Aufrufe |
| `P` | Tool-Ausgabe |

Um zu ändern, womit jede Sitzung startet, öffne **Einstellungen → Sitzungsanzeige**.

## Die Dateien öffnen, die pi erstellt hat

Bilder, Videos und Töne, die pi erstellt oder erwähnt, erscheinen im Chat, egal wo sie auf dem Computer liegen. Drück auf ein Bild, um es zu vergrößern, und geh mit den Buttons, den Pfeiltasten oder einer Wischgeste zum nächsten. Eine Webseite oder ein Markdown-Dokument erscheint als Karte, die die Vorschau öffnet.

Bilder aus dem Web werden nicht von selbst geladen, weil ihr Server sonst sehen würde, dass du die Nachricht gelesen hast. Sie sind Links.

Der Tab **Artefakte** auf der rechten Seite sammelt die Dateien, die pi geschrieben hat, und längere Codestücke aus dem Chat. Markdown-, HTML- und SVG-Dateien haben eine Vorschau, und du kannst zum Quelltext wechseln. Eine HTML-Seite läuft zusammen mit den Dateien, die neben ihr liegen, etwa ihren Bildern, Styles und Skripten. Auf pi-web kann sie nicht zugreifen. Wenn du eine Seite lange offen lässt, zum Beispiel während der Computer im Ruhezustand ist, kann sie den Zugriff auf ihre Dateien verlieren. Dann steht das in einer Zeile darüber, mit einem Button, um sie neu zu öffnen.

Bei einer Sitzung auf [einem anderen Rechner](machines.md) erscheinen Dateien nur dann im Chat, wenn dieser Rechner beta.63 oder neuer hat.

![Der Tab „Artefakte“ zeigt die Vorschau einer HTML-Seite, die pi erstellt hat](../assets/media/artifacts-dark.webp)

- Standardmäßig zeigt die Liste nur Markdown- und HTML-Dateien. Ändere **Einstellungen → Artefakte → Einschlussfilter**, um andere zu sehen.
- HTML- und SVG-Vorschauen laufen in einer Sandbox und können nichts aus dem Internet laden. Eine solche Seite sieht dort deshalb unvollständig aus.
- pi-web kennt nur die Änderungen, die es in der Unterhaltung gesehen hat. Wenn ein Befehl eine Datei später geändert hat, ist die Datei auf dem Datenträger neuer.

## Die Dateien eines Projekts durchsehen

Der Tab **Dateien** auf der rechten Seite zeigt die Dateien im Ordner der Sitzung, auf dem Rechner der Sitzung. Dort kannst du Dateien lesen, bearbeiten, erstellen, umbenennen und löschen.

- **Alle Dateien** ist ein Baum: Ein Klick öffnet oder schließt einen Ordner an Ort und Stelle. Die Pfeiltasten funktionieren auch: rechts öffnet einen Ordner, links schließt ihn. Die Suche durchsucht Namen und Pfade, nicht den Inhalt der Dateien.
- Eine Textdatei wird mit Zeilennummern und Farben angezeigt. Markdown öffnet sich als **Vorschau**; **Code** zeigt den Text.
- Dateien, die Git ignoriert, sind ausgeblendet. Schalte **Ignorierte Dateien anzeigen** ein, um sie zu sehen.
- **Änderungen** listet auf, was in diesem Ordner noch nicht committet ist, getrennt nach **Gestaged** und **Nicht gestaged**. Eine Datei, die du nach dem Stagen noch einmal geändert hast, steht in beiden. **Diff prüfen** öffnet den [Diff](review-changes.md), der das ganze Repository umfasst.
- Unter **Änderungen** markiert **In dieser Sitzung bearbeitet** die Dateien, die pi mit seinen Tools zum Schreiben und Bearbeiten geändert hat. Dateien, die durch einen Befehl geändert wurden, haben keine Markierung.
- Nur Text bis 1 MB wird angezeigt. Links auf andere Dateien oder Ordner lassen sich nicht öffnen.
- Dateien, die normalerweise Geheimnisse enthalten, etwa `.env` oder `id_rsa`, werden aufgelistet, aber nicht angezeigt. Das richtet sich nach dem Namen: Ein Passwort in einer gewöhnlichen Datei wird angezeigt. Der [Diff](review-changes.md) blendet solche Dateien nicht aus: Er zeigt eine neue `.env`, die Git nicht ignoriert.
- Die Dateien, in denen pi und pi-web ihre eigenen Anmeldedaten speichern, werden weder hier noch im Diff angezeigt. [Was das bedeutet](security.md#what-pi-web-does-to-protect-you)

Die Liste übernimmt Änderungen nicht von selbst. Nutze den Button zum Aktualisieren. Bei einer Sitzung auf [einem anderen Rechner](machines.md) braucht dieser Rechner beta.51 oder neuer, um Dateien anzuzeigen, und beta.53 oder neuer, um sie zu bearbeiten. Der Baum, der neue Editor, die beiden Listen unter **Änderungen** und die Markierung kamen mit beta.65.

### Eine Textdatei bearbeiten

Öffne die Datei und wähle **Bearbeiten**. **Speichern** oder `⌘S` / `Ctrl+S` schreibt deine Änderungen auf den Datenträger. **Änderungen** zeigt dir vorher, was du geändert hast, und bei Markdown zeigt **Vorschau** das Ergebnis. Das Bearbeiten ist standardmäßig eingeschaltet. Um es auf einem Rechner auszuschalten, öffne seine Einstellungen und schalte unter **Weitere Rechneroptionen** die Option **Bearbeiten unter „Dateien“ erlauben** aus.

- Du kannst vorhandene Textdateien bis 1 MiB im Ordner der Sitzung bearbeiten. Dateien, die Geheimnisse enthalten könnten, Git-Metadaten und Links lassen sich nicht bearbeiten.
- Nicht gespeicherte Entwürfe bleiben im selben Browser-Tab auch nach dem Neuladen erhalten. Du findest sie unter **Nicht gespeicherte Entwürfe**, selbst wenn eine Datei entfernt wurde. Wenn sich die Datei hier nicht mehr speichern lässt, kannst du deinen Text kopieren.
- Wenn jemand die Datei auf dem Datenträger geändert hat, behält pi-web deinen Entwurf. Wähle **Version auf Datenträger anzeigen**, um zu sehen, was sich geändert hat. **Version auf Datenträger überschreiben** ersetzt diese Version durch deinen Entwurf.
- `Tab` rückt ein. Um das Textfeld mit der Tastatur zu verlassen, drück `Esc` und dann `Tab`. Zweimal `Esc` schließt den Editor und behält deinen Entwurf. **Abbrechen** verwirft ihn und fragt vorher nach.
- Über dem Text wählst du Leerzeichen oder Tabs und ob lange Zeilen umbrochen werden. Der Browser merkt sich beides.

### Erstellen, umbenennen und löschen

**Verwalten**, neben dem Namen des Ordners oder der Datei, bietet **Neue Datei**, **Neuer Ordner**, **Umbenennen** und **Löschen**. In der Liste gilt es für den Ordner, den du zuletzt geöffnet hast.

- Löschen ist endgültig und fragt vorher nach. Nur leere Ordner lassen sich löschen.
- Der Rechner braucht beta.56 oder neuer. **Bearbeiten unter „Dateien“ erlauben** schaltet auch das aus.

## Dinge aufschreiben

Das Panel auf der rechten Seite hat auch zwei Tabs für Notizen:

- **Notizblock** ist eine Seite mit Notizen für das ganze Projekt. `Escape` zeigt die Vorschau, und `i` in der Vorschau führt zurück zum Text.
- **Anmerkungen** sind Kommentare zu einem Textstück. Markiere Text in einer Nachricht oder Datei und wähle **Annotieren**. Du kannst alle deine Notizen auf einmal an pi senden. Wenn sich eine Notiz nicht speichern lässt, bleibt sie mit dem Button **Erneut versuchen** in der Liste, bis du den Tab schließt.

## Mitbekommen, wann es fertig ist

Unter **Einstellungen → Benachrichtigungen** schaltest du einen Ton und eine Benachrichtigung ein, die kommen, wenn eine Antwort bereit ist. Wenn du gerade die Sitzung ansiehst, die fertig geworden ist, hörst du den Ton und bekommst keine Benachrichtigung. [Benachrichtigungen auf dem Handy](phone.md#get-a-message-when-pi-is-done)
