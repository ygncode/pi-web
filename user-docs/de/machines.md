# pi auf mehreren Rechnern nutzen

Ein pi-web kann die pi-Sitzungen auf deinen anderen Computern anzeigen und fortsetzen, zum Beispiel auf einem Desktop-PC und einem Heimserver. Du öffnest pi-web auf einem Rechner, und der verbindet sich über Tailscale mit den anderen.

[![In einer Seitenleiste mit zwei Rechnern wird eine Sitzung auf dem zweiten Rechner geöffnet und beantwortet eine Frage](../assets/media/machines-poster-dark.webp)](../assets/media/machines-dark.mp4)

Jeder Rechner behält seine eigenen Sitzungen, Dateien, Werkzeuge und Zugangsdaten für Modelle. Nichts wird zwischen ihnen kopiert.

> **Wer dieses pi-web nutzen kann, kann auf jedem Rechner, den du hinzufügst, Befehle ausführen.** Füge nur Rechner hinzu, die dir gehören, und halte beide Token geheim. Der Zugriff geht nur in eine Richtung: Ein hinzugefügter Rechner kann diesen hier nicht nutzen.

## Rechner hinzufügen

**Auf dem Rechner, den du hinzufügen willst:**

1. Installiere pi und melde dich bei einem Modellanbieter an.
2. Installiere Tailscale und tritt demselben Netzwerk bei.
3. [Installiere pi-web](install.md).
4. Gib in pi `/pi-web status` ein, um die Adresse zu sehen, und `/pi-web token` für das Token. Nimm die `remote:`-Adresse, ohne `?token=` und alles, was danach kommt. Sie sieht so aus: `https://machine.tailnet.ts.net:31415`.

**Auf dem Rechner, auf dem du pi-web öffnest:**

1. Öffne **Einstellungen → Rechner** und wähle **Rechner hinzufügen**.
2. Gib die Adresse und das Token des anderen Rechners ein.
3. Wähle **Verbindung testen** und speichere dann.

Dieses pi-web braucht ein eigenes Token. Das Installationsprogramm erstellt eines. Wenn `/pi-web token` keines anzeigt, setze es mit `/pi-web set-token TOKEN` und führe dann `/pi-web restart` aus.

## Zwischen Rechnern wechseln

Unten in der Seitenleiste gibt es jetzt in allen drei Tabs einen Rechner-Button.

![Das Rechnermenü unten in der Seitenleiste mit „Alle Rechner“, diesem Rechner und einem verbundenen Rechner](../assets/media/machines-dark.webp)

- **Alle Rechner** zeigt die Projekte und Sitzungen aller Rechner in einer Seitenleiste, und `⌘K` durchsucht sie alle.
- Wähle einen Rechner, um nur diesen zu sehen. Der Browser merkt sich deine Wahl.
- **Mit der Tastatur:** Öffne `⌘K`, halte `⌘` gedrückt, um neben jedem Rechner eine Zahl zu sehen, und drücke sie, zum Beispiel `⌘1`. Unter Windows und Linux nimmst du `Ctrl`.
- **Um einen Rechner zu finden, der nicht ausgelastet ist:** Das Menü und `⌘K` zeigen, wie viel CPU und Speicher jeder Rechner nutzt. Bei einem Rechner, der nicht rechtzeitig antwortet, steht stattdessen **Bereit**. Auf der [piremotecontrol-Website](remote-access.md#the-piremotecontrol-website) verschwinden die Zahlen nach etwa einer Minute. Öffne die Liste erneut, um neue zu sehen. Um die Zahlen auszublenden, schalte **Einstellungen → Sitzungsanzeige → CPU- und Speicherauslastung anzeigen** aus.

**Frag pi, wie ausgelastet deine Rechner sind.** pi nennt dir CPU, Speicher und freien Festplattenplatz für diesen Computer und für jeden Rechner, den du zu diesem pi-web hinzugefügt hast. Gemeint ist die Festplatte, auf der der Ordner von pi und deine Sitzungen liegen. Ein Rechner, der nicht antwortet, wird genannt. Ein Rechner mit einem älteren pi-web zeigt nur die Prozentwerte, bis du ihn aktualisierst. Rechner, die nur auf der [piremotecontrol-Website](remote-access.md#the-piremotecontrol-website) sind, werden nicht berücksichtigt. Dafür braucht es den [Skill](pi-web-ctl.md), der mit dem pi-Paket kommt.

Im Nachrichtenfeld steht, auf welchem Rechner eine Sitzung läuft. Ab beta.65 kannst du dort auf den Namen klicken, um CPU und Speicher dieses Rechners zu sehen. Dateien, Git, Notizen, Modelle und MCP-Server der Sitzung sind die dieses Rechners.

Du kannst Sitzungen verschiedener Rechner in verschiedenen Tabs öffnen. Nutze dafür die Tailscale-Adresse: Über `http://127.0.0.1` lädt ein Browser beim dritten Tab möglicherweise nicht mehr.

Eine Sitzung kann auch Sitzungen auf deinen anderen Rechnern starten und prüfen. [Sitzung steuert Sitzungen](manage-sessions.md#on-your-other-machines)

Das [Terminal](browser-terminal.md) und die [Vorschauen](preview.md) funktionieren nur auf dem Rechner, dessen pi-web du geöffnet hast. Um auf einem anderen Rechner einen Befehl auszuführen, gib in einer seiner Sitzungen [`!` und den Befehl](chat.md#run-a-command-yourself) ein.

## Benachrichtigungen

Schalte die [Benachrichtigungen](phone.md#get-a-message-when-pi-is-done) einmal ein, und zwar in dem pi-web, das du nutzt. Dann bekommst du auch eine, wenn eine Sitzung auf einem anderen Rechner fertig ist, mit dem Namen dieses Rechners. Ein Tippen öffnet die Sitzung dort. Wenn mehrere fertig werden, [zählt die Benachrichtigung sie](phone.md#get-a-message-when-pi-is-done).

- Beide Rechner brauchen beta.50 oder neuer.
- Wenn die Verbindung zum Rechner unterbrochen war, kann die Benachrichtigung bis zu 5 Minuten später kommen. Danach entfällt sie.
- Wenn ein Gerät jede Benachrichtigung doppelt bekommt, hast du sie auch unter der eigenen Adresse des anderen Rechners eingeschaltet. Schalte sie dort aus.

## Einstellungen

Die **Einstellungen** in dem pi-web, das du öffnest, gelten für alle Rechner:

- **Eine Einstellung für alle:** Design, Schriftarten, Sprache, Benachrichtigungen und was Sitzungen anzeigen.
- **Eine pro Rechner:** Standardmodell, MCP-Server, Zeitpläne, Sitzungstitel, das Modell, das einen Diff erklärt, und ein paar weitere. Wähle den Rechner oben im Abschnitt aus.

Die Einstellungen eines Rechners, der offline ist, kannst du nicht ändern.

## Status der Rechner

| Status | Was zu tun ist |
|---|---|
| Bereit | Nichts |
| Offline | Prüfe, ob der Rechner eingeschaltet und mit Tailscale verbunden ist und ob pi-web darauf läuft. Die anderen funktionieren weiter |
| Token abgelehnt | Sein Token hat sich geändert. Bearbeite den Rechner und gib das neue ein |
| pi-web-Update erforderlich | Aktualisiere ihn, siehe unten |
| pi hat kein nutzbares Modell | Melde dich in pi auf diesem Rechner bei einem Modellanbieter an |

## pi-web auf deinen Rechnern aktualisieren

**Einstellungen → Rechner** zeigt die Version jedes Rechners. **Nach Updates suchen** sucht nach einer neuen, **Aktualisieren** aktualisiert einen Rechner und **Alle aktualisieren** jeden Rechner, der es braucht. Du kannst die Seite währenddessen schließen.

- pi-web startet auf jedem Rechner neu. Das **stoppt die Läufe, die es dort gestartet hat, und beendet seine offenen [Terminals](browser-terminal.md)**. Bevor du bestätigst, siehst du, wie viele es sind. [Unter Linux](install.md#on-linux-sessions-go-on-while-pi-web-restarts) und ab beta.65 [auf dem Mac](install.md#on-a-mac-they-go-on-too) können Sitzungen und Terminals weiterlaufen. Diese werden hier nicht mitgezählt.
- Programme, die pi im Hintergrund gestartet hat, etwa ein Entwicklungsserver oder ein langer Build, können ebenfalls beendet werden. Ab beta.60 siehst du, wie viele Hintergrundaufgaben pi wecken sollen, wenn sie fertig sind. pi-web kennt nur die, die eine Erweiterung von pi meldet. Andere Programme können also beendet werden, ohne dass sie genannt werden.
- Wenn in der Zwischenzeit eine andere Sitzung oder ein anderes Terminal startet, startet pi-web nicht neu, damit diese nicht gestoppt werden. Aktualisiere später noch einmal.
- **Alle aktualisieren** nimmt den Rechner, auf dem du bist, zuletzt dran. Wenn ein Update fehlschlägt, hört es dort auf und zeigt den Grund.
- Rechner, die offline sind, ihr Token ablehnen oder einen Entwicklungs-Build ausführen, werden ausgelassen.
- Wenn du pi-web auf einem Rechner von Hand gestartet hast, starte es dort nach dem Update selbst neu.

## Die Seiten eines Rechners abschalten

Ein Rechner, den du nur über ein anderes pi-web nutzt, braucht keine eigenen Seiten. Im Modus **headless** arbeitet er weiter für dein Haupt-pi-web, aber unter seiner eigenen Adresse gibt es weder Seiten noch eine Anmeldung.

1. Füge den Rechner zuerst zu deinem Haupt-pi-web hinzu und prüfe, ob er **Bereit** ist.
2. Füge auf diesem Rechner die folgende Zeile in `~/.config/pi-web/env` ein:

   ```text
   PI_WEB_HEADLESS=1
   ```

3. Gib dort in pi `/pi-web restart` ein. Das stoppt die Läufe, die pi-web auf dem Rechner gestartet hat.

Um das rückgängig zu machen, entferne die Zeile und starte erneut neu. Solange dein Haupt-pi-web aus ist, erreichst du einen Rechner im Modus headless nicht über einen Browser. pi im Terminal des Rechners funktioniert weiterhin.

## Rechner entfernen

**entfernen** unter **Einstellungen → Rechner** nimmt einen Rechner von der Liste. Seine Sitzungen bleiben auf ihm erhalten.

Der andere Rechner erfährt nicht, dass er entfernt wurde. Wenn du den Computer verloren hast, auf dem du ihn hinzugefügt hattest, ändere das Token auf den Rechnern, die dieser Computer erreichen konnte, und starte pi-web dort neu. Die Token, die du eingibst, werden in `~/.pi/agent/pi-web/machines.json` gespeichert. Diese Datei kann nur dein Benutzer lesen.
