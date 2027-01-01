# Sehen, was der Agent gemacht hat

pi liest Dateien, führt Befehle aus und bearbeitet Code, bevor es antwortet. pi-web zeigt jeden dieser Durchläufe als eine Zeile im Chat, damit die Unterhaltung gut lesbar bleibt. Klicke auf die Zeile, um jeden Schritt zu sehen.

![Eine Sitzung in pi-web: in der Mitte der Chat mit einer Zeile für die Arbeit des Agenten, rechts in einem Bereich die 13 Schritte dazu](../assets/media/session-dark.webp)

Das ist die **Aktivitätsansicht**. Sie ist standardmäßig eingeschaltet.

## Die Zeile lesen

Eine Zeile wie *Ran 3 commands, read 2 files, edited 3 files · 13 steps · 1 failed* sagt dir, was passiert ist und wie lange es gedauert hat. Während pi arbeitet, zeigt sie den aktuellen Schritt, die laufende Zeit und den letzten Gedanken. Ein kleines Bildsymbol bedeutet, dass mindestens ein Schritt ein Bild enthält, zum Beispiel einen Screenshot, den pi sich angesehen hat.

*1 failed* bedeutet, dass ein Schritt einen Fehler gemeldet hat, zum Beispiel ein Testlauf. Agenten beheben die Ursache oft in den nächsten Schritten. Lies also erst die Antwort darunter, bevor du dir Sorgen machst.

## Die Schritte öffnen

Am Computer öffnen sich die Schritte in einem Bereich auf der rechten Seite, auf dem Handy in einem Fenster, das sich über den Chat schiebt. Klicke auf einen Schritt, um die Details zu sehen:

- **Befehle** mit Ausgabe und Exit-Code
- **Bearbeitungen** als Diff
- **Dateien**, die pi gelesen oder geschrieben hat, auch Bilder. In einer langen Sitzung wird ein Bild erst geladen, wenn du den Schritt dazu öffnest
- **Gedanken**, falls das Modell sie mitteilt

![Der geöffnete Schritt zeigt den Befehl, seine Ausgabe und den Exit-Code](../assets/media/steps-dark.webp)

Jeder Schritt hat Buttons, mit denen du einen Link zu ihm kopieren, ihm ein Label geben und die Sitzung ab dieser Stelle forken kannst.

## Stattdessen alles im Chat sehen

Drücke `A` oder klicke oben in der Sitzung auf **Aktivität**, um die Aktivitätsansicht für diese Sitzung auszuschalten. Gedanken, Tool-Aufrufe und deren Ausgabe stehen dann direkt im Chat. Mit diesen Tasten blendest du sie ein und aus:

| Taste | Blendet ein oder aus |
|---|---|
| `T` | Gedanken |
| `O` | Tool-Aufrufe |
| `P` | Tool-Ausgabe |

Womit jede Sitzung startet, änderst du unter **Einstellungen → Sitzungsanzeige**.

## Dateien öffnen, die pi erstellt hat

Bilder, Videos und Töne, die pi erstellt oder erwähnt, erscheinen im Chat, egal wo sie auf dem Computer liegen. Drücke auf ein Bild, um es zu vergrößern. Zum nächsten kommst du mit den Buttons, den Pfeiltasten oder durch Wischen. Eine Webseite oder ein Markdown-Dokument erscheint als Karte, die die Vorschau öffnet.

Bilder aus dem Web werden nicht von selbst geladen, weil deren Server sonst sehen würde, dass du die Nachricht liest. Sie erscheinen als Links.

Der Tab **Artefakte** auf der rechten Seite sammelt die Dateien, die pi geschrieben hat, und längere Codestücke aus dem Chat. Für Markdown-, HTML- und SVG-Dateien gibt es eine Vorschau, und du kannst zum Quelltext wechseln. Eine HTML-Seite läuft mit den Dateien, die neben ihr liegen, zum Beispiel Bildern, Stylesheets und Skripten. Auf pi-web kann sie nicht zugreifen.

![Der Tab „Artefakte“ zeigt die Vorschau einer HTML-Seite, die pi erstellt hat](../assets/media/artifacts-dark.webp)

- Standardmäßig zeigt die Liste nur Markdown- und HTML-Dateien. Um andere zu sehen, ändere **Einstellungen → Artefakte → Einschlussfilter**.
- HTML- und SVG-Vorschauen laufen in einer Sandbox und können nichts aus dem Internet laden. Eine Seite, die das braucht, sieht dort deshalb unvollständig aus.
- pi-web kennt nur die Änderungen, die es in der Unterhaltung gesehen hat. Hat ein Befehl eine Datei später geändert, ist die Datei auf dem Datenträger neuer.

## Die Dateien eines Projekts durchsehen

Der Tab **Dateien** auf der rechten Seite zeigt die Dateien im Ordner der Sitzung, und zwar auf dem Rechner, auf dem die Sitzung läuft. Du kannst dort Dateien lesen und vorhandene Textdateien bearbeiten.

- **Alle Dateien** lässt sich Ordner für Ordner aufklappen. Die Suche berücksichtigt Namen und Pfade, nicht den Inhalt der Dateien.
- Dateien, die Git ignoriert, sind ausgeblendet. Schalte **Ignorierte Dateien anzeigen** ein, um sie zu sehen.
- **Änderungen** listet auf, was in diesem Ordner noch nicht committet ist. **Diff prüfen** öffnet den [Diff](review-changes.md), der das ganze Repository umfasst.
- Es wird nur Text bis 1 MB angezeigt. Verknüpfungen zu anderen Dateien oder Ordnern lassen sich nicht öffnen.
- Dateien, die normalerweise Geheimnisse enthalten, etwa `.env` oder `id_rsa`, werden aufgelistet, aber nicht angezeigt. Dabei zählt nur der Name: Ein Passwort in einer gewöhnlichen Datei wird angezeigt. Der [Diff](review-changes.md) blendet solche Dateien nicht aus: Er zeigt eine neue `.env`, die Git nicht ignoriert.
- Die Dateien, in denen pi und pi-web ihre eigenen Anmeldedaten speichern, werden weder hier noch im Diff angezeigt. [Was das bedeutet](security.md#what-pi-web-does-to-protect-you)

Die Liste aktualisiert sich nicht von selbst, wenn sich etwas ändert. Nutze dafür den Button zum Aktualisieren. Bei einer Sitzung auf [einem anderen Rechner](machines.md) braucht dieser Rechner beta.51 oder neuer, um Dateien anzuzeigen, und beta.53 oder neuer, um sie zu bearbeiten.

### Eine Textdatei bearbeiten

Öffne die Datei und wähle **Bearbeiten**. **Speichern** schreibt deine Änderungen auf den Datenträger. Das Bearbeiten ist standardmäßig eingeschaltet. Um es für einen Rechner auszuschalten, öffne dessen Einstellungen und schalte unter **Weitere Rechneroptionen** die Option **Bearbeiten unter „Dateien“ erlauben** aus.

- Du kannst vorhandene Textdateien bis 1 MiB im Ordner der Sitzung bearbeiten. Dateien, die Geheimnisse enthalten könnten, Git-Metadaten und Verknüpfungen lassen sich nicht bearbeiten.
- Nicht gespeicherte Entwürfe bleiben im selben Browser-Tab auch nach dem Neuladen erhalten. Du findest sie unter **Nicht gespeicherte Entwürfe**, selbst wenn eine Datei entfernt wurde. Kann die Datei hier nicht mehr gespeichert werden, kannst du deinen Text kopieren.
- Hat jemand die Datei auf dem Datenträger geändert, behält pi-web deinen Entwurf. Wähle **Version auf Datenträger anzeigen**, um zu sehen, was sich geändert hat. **Version auf Datenträger überschreiben** ersetzt diese Version durch deinen Entwurf.

## Notizen machen

Der Bereich auf der rechten Seite hat auch zwei Tabs für Notizen:

- **Notizblock** ist eine Seite mit Notizen für das ganze Projekt.
- **Anmerkungen** sind Kommentare zu einer Textstelle. Markiere Text in einer Nachricht oder Datei und wähle **Annotieren**. Du kannst alle deine Anmerkungen auf einmal an pi senden. Lässt sich eine Anmerkung nicht speichern, bleibt sie mit dem Button **Erneut versuchen** in der Liste, bis du den Tab schließt.

## Hören, wenn pi fertig ist

Unter **Einstellungen → Benachrichtigungen** schaltest du einen Ton und eine Benachrichtigung ein, die dir melden, dass eine Antwort bereit ist. Wenn du die Sitzung, die fertig geworden ist, gerade ansiehst, hörst du den Ton und bekommst keine Benachrichtigung. [Benachrichtigungen auf dem Handy](phone.md#get-a-message-when-pi-is-done)
