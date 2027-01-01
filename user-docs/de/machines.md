# pi auf mehreren Rechnern nutzen

Ein einziges pi-web kann die pi-Sitzungen auf deinen anderen Computern anzeigen und fortsetzen, zum Beispiel auf einem Desktop-PC und einem Heimserver. Du öffnest pi-web auf einem Rechner, und es verbindet sich über Tailscale mit den anderen.

[![In einer gemeinsamen Seitenleiste mit zwei Rechnern wird eine Sitzung auf dem zweiten Rechner geöffnet und beantwortet eine Frage](../assets/media/machines-poster-dark.webp)](../assets/media/machines-dark.mp4)

Jeder Rechner behält seine eigenen Sitzungen, Dateien, Tools und Zugangsdaten für Modelle. Zwischen den Rechnern wird nichts kopiert.

> **Wer dieses pi-web nutzen kann, kann auf jedem Rechner, den du hinzufügst, Befehle ausführen.** Füge nur Rechner hinzu, die dir gehören, und halte beide Tokens geheim. Der Zugriff geht nur in eine Richtung: Ein hinzugefügter Rechner kann diesen hier nicht nutzen.

## Einen Rechner hinzufügen

**Auf dem Rechner, den du hinzufügen willst:**

1. Installiere pi und melde dich bei einem Modellanbieter an.
2. Installiere Tailscale und tritt demselben Netzwerk bei.
3. [Installiere pi-web](install.md).
4. Gib in pi `/pi-web status` ein, um die Adresse zu sehen, und `/pi-web token`, um das Token zu sehen. Nimm die Adresse hinter `remote:`, ohne `?token=` und alles, was danach kommt. Sie sieht etwa so aus: `https://machine.tailnet.ts.net:31415`.

**Auf dem Rechner, auf dem du pi-web öffnest:**

1. Öffne **Einstellungen → Rechner** und wähle **Rechner hinzufügen**.
2. Gib die Adresse und das Token des anderen Rechners ein.
3. Wähle **Verbindung testen** und speichere dann.

Dieses pi-web braucht ein eigenes Token. Das Installationsprogramm legt eines an. Wenn `/pi-web token` keines anzeigt, lege es mit `/pi-web set-token TOKEN` fest und führe danach `/pi-web restart` aus.

## Zwischen Rechnern wechseln

Unten in der Seitenleiste gibt es jetzt in allen drei Tabs eine Schaltfläche für die Rechner.

![Das Rechner-Menü unten in der Seitenleiste mit „Alle Rechner“, diesem Rechner und einem verbundenen Rechner](../assets/media/machines-dark.webp)

Das Bild stammt aus einer früheren Version: Das Menü bleibt jetzt innerhalb der Seitenleiste.

- **Alle Rechner** zeigt die Projekte und Sitzungen aller Rechner in einer Seitenleiste, und `⌘K` durchsucht sie alle.
- Wähle einen Rechner, um nur diesen zu sehen. Der Browser merkt sich deine Auswahl.
- **Mit der Tastatur:** Öffne `⌘K`, halte `⌘` gedrückt, um neben jedem Rechner eine Zahl zu sehen, und drücke sie, zum Beispiel `⌘1`. Unter Windows und Linux nimmst du `Ctrl`.
- **Um einen Rechner zu finden, der nicht ausgelastet ist:** Das Menü und `⌘K` zeigen, wie viel CPU und Speicher jeder Rechner nutzt. Bei einem Rechner, der nicht rechtzeitig antwortet, steht stattdessen **Bereit**. Um die Zahlen auszublenden, schalte **Einstellungen → Sitzungsanzeige → CPU- und Speicherauslastung anzeigen** aus.

**Frag pi, wie ausgelastet deine Rechner sind.** Es nennt dir CPU, Arbeitsspeicher und freien Speicherplatz dieses Computers und aller Rechner, die du zu diesem pi-web hinzugefügt hast. Beim Speicherplatz geht es um das Laufwerk, auf dem der Ordner von pi und deine Sitzungen liegen. Ein Rechner, der nicht antwortet, wird genannt. Einer mit älterem pi-web zeigt nur die Prozentwerte, bis du es aktualisierst. Rechner, die nur auf der [piremotecontrol-Website](remote-access.md#the-piremotecontrol-website) stehen, sind nicht dabei. Dafür brauchst du den [Skill](pi-web-ctl.md), der im pi-Paket enthalten ist.

Das Nachrichtenfeld zeigt, auf welchem Rechner eine Sitzung läuft. Dateien, Git, Notizen, Modelle und MCP-Server sind die dieses Rechners.

Du kannst Sitzungen verschiedener Rechner in verschiedenen Tabs öffnen. Nimm dafür die Tailscale-Adresse: Über `http://127.0.0.1` lädt ein Browser ab dem dritten Tab möglicherweise nicht mehr.

Eine Sitzung kann auch Sitzungen auf deinen anderen Rechnern starten und nach ihnen sehen. [Sitzung steuert Sitzungen](manage-sessions.md#on-your-other-machines)

Das [Terminal](browser-terminal.md) und die [Vorschau](preview.md) funktionieren nur auf dem Rechner, dessen pi-web du geöffnet hast. Um einen Befehl auf einem anderen auszuführen, gib in einer seiner Sitzungen [`!` und den Befehl](chat.md#run-a-command-yourself) ein.

## Benachrichtigungen

Schalte die [Benachrichtigungen](phone.md#get-a-message-when-pi-is-done) einmal ein, und zwar in dem pi-web, das du nutzt. Du bekommst dann auch eine, wenn eine Sitzung auf einem anderen Rechner fertig ist, mit dem Namen dieses Rechners. Tippst du darauf, öffnet sich die Sitzung dort. Wenn mehrere fertig werden, [zählt die Benachrichtigung sie](phone.md#get-a-message-when-pi-is-done).

- Beide Rechner brauchen beta.50 oder neuer.
- War die Verbindung zum Rechner unterbrochen, kann die Benachrichtigung bis zu 5 Minuten später kommen. Danach entfällt sie.
- Wenn ein Gerät jede Benachrichtigung doppelt bekommt, hast du sie auch unter der eigenen Adresse des anderen Rechners eingeschaltet. Schalte sie dort aus.

## Einstellungen

Die **Einstellungen** in dem pi-web, das du öffnest, gelten für alle Rechner:

- **Eine Einstellung für alle:** Design, Schriften, Sprache, Benachrichtigungen und was Sitzungen anzeigen.
- **Eine pro Rechner:** Standardmodell, MCP-Server, Zeitpläne, Sitzungstitel, das Modell, das einen Diff erklärt, und einige weitere. Wähle den Rechner oben im Abschnitt aus.

Die Einstellungen eines Rechners, der offline ist, kannst du nicht ändern.

## Status der Rechner

| Status | Was zu tun ist |
|---|---|
| Bereit | Nichts |
| Offline | Prüfe, ob der Rechner eingeschaltet und mit Tailscale verbunden ist und ob pi-web darauf läuft. Die anderen funktionieren weiter |
| Token abgelehnt | Das Token des Rechners hat sich geändert. Bearbeite den Rechner und gib das neue ein |
| pi-web-Update erforderlich | Aktualisiere pi-web auf dem Rechner, siehe unten |
| pi hat kein nutzbares Modell | Melde dich auf diesem Rechner in pi bei einem Modellanbieter an |

## pi-web auf deinen Rechnern aktualisieren

**Einstellungen → Rechner** zeigt die Version jedes Rechners. **Nach Updates suchen** sucht nach einer neuen Version, **Aktualisieren** aktualisiert einen Rechner und **Alle aktualisieren** jeden Rechner, der es braucht. Du kannst die Seite währenddessen schließen.

- pi-web startet auf jedem Rechner neu. Das **bricht die Ausführungen ab, die es dort gestartet hat, und beendet seine offenen [Terminals](browser-terminal.md)**. Du siehst, wie viele es sind, bevor du bestätigst.
- Auch Programme, die pi im Hintergrund gestartet hat, etwa ein Dev-Server oder ein langer Build, können dabei beendet werden. Ab beta.60 siehst du, wie viele Hintergrundjobs pi wecken sollen, wenn sie fertig sind. pi-web kennt nur die Jobs, die eine Erweiterung von pi meldet. Andere Programme können also beendet werden, ohne dass sie genannt werden.
- Startet in der Zwischenzeit eine weitere Sitzung oder ein weiteres Terminal, startet pi-web nicht neu, damit sie nicht abgebrochen werden. Aktualisiere dann später noch einmal.
- **Alle aktualisieren** nimmt sich den Rechner, an dem du gerade bist, zuletzt vor. Schlägt ein Update fehl, hält es dort an und zeigt den Grund.
- Rechner, die offline sind, ihr Token ablehnen oder einen Entwicklungs-Build nutzen, werden ausgelassen.
- Wenn du pi-web auf einem Rechner von Hand gestartet hast, starte es dort nach dem Update selbst neu.

## Die Seiten eines Rechners abschalten

Ein Rechner, den du nur über ein anderes pi-web nutzt, braucht keine eigenen Seiten. Im **Headless**-Modus arbeitet er weiter für dein Haupt-pi-web, aber unter seiner eigenen Adresse gibt es keine Seiten und keine Anmeldung.

1. Füge den Rechner zuerst zu deinem Haupt-pi-web hinzu und prüfe, ob er **Bereit** ist.
2. Trage auf diesem Rechner diese Zeile in `~/.config/pi-web/env` ein:

   ```text
   PI_WEB_HEADLESS=1
   ```

3. Gib dort in pi `/pi-web restart` ein. Das bricht die Ausführungen ab, die pi-web auf diesem Rechner gestartet hat.

Um das rückgängig zu machen, entferne die Zeile und starte noch einmal neu. Solange dein Haupt-pi-web nicht läuft, erreichst du einen Headless-Rechner nicht über den Browser. pi im Terminal des Rechners funktioniert weiterhin.

## Einen Rechner entfernen

**Entfernen** unter **Einstellungen → Rechner** nimmt einen Rechner aus der Liste. Seine Sitzungen bleiben auf ihm erhalten.

Der andere Rechner erfährt nicht, dass er entfernt wurde. Wenn du den Computer verloren hast, auf dem du ihn hinzugefügt hattest, ändere das Token auf den Rechnern, die dieser erreichen konnte, und starte pi-web dort neu. Die Tokens, die du eingibst, werden in `~/.pi/agent/pi-web/machines.json` gespeichert. Diese Datei kann nur dein Benutzer lesen.
