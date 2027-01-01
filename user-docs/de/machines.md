# pi auf mehreren Rechnern nutzen

Ein pi-web kann die pi-Sitzungen auf deinen anderen Computern anzeigen und fortsetzen, zum Beispiel auf einem Desktop und einem Heimserver. Du öffnest pi-web auf einem Rechner, und es verbindet sich über Tailscale mit den anderen.

[![In einer Seitenleiste mit zwei Rechnern wird eine Sitzung auf dem zweiten Rechner geöffnet und beantwortet eine Frage](../assets/media/machines-poster-dark.webp)](../assets/media/machines-dark.mp4)

Jeder Rechner behält seine eigenen Sitzungen, Dateien, Tools und seinen Modell-Login. Nichts wird zwischen ihnen kopiert.

> **Wer dieses pi-web benutzen kann, kann auf jedem Rechner, den du hinzufügst, Befehle ausführen.** Füge nur Rechner hinzu, die dir gehören, und halte beide Token geheim. Der Zugriff geht nur in eine Richtung: Ein hinzugefügter Rechner kann diesen hier nicht benutzen.

## Rechner hinzufügen

**Auf dem Rechner, den du hinzufügen willst:**

1. Installiere pi und melde dich bei einem Modellanbieter an.
2. Installiere Tailscale und tritt demselben Netzwerk bei.
3. [Installiere pi-web](install.md).
4. Gib in pi `/pi-web status` ein, um seine Adresse zu sehen, und `/pi-web token` für sein Token. Nimm die `remote:`-Adresse, ohne `?token=` und alles, was danach kommt. Sie sieht so aus: `https://machine.tailnet.ts.net:31415`.

**Auf dem Rechner, auf dem du pi-web öffnest:**

1. Öffne **Einstellungen → Rechner** und wähle **Rechner hinzufügen**.
2. Gib die Adresse und das Token des anderen Rechners ein.
3. Wähle **Verbindung testen** und speichere dann.

Dieses pi-web braucht ein eigenes Token. Das Installationsprogramm erstellt eines. Wenn `/pi-web token` keines anzeigt, setze es mit `/pi-web set-token TOKEN` und führe dann `/pi-web restart` aus.

## Zwischen Rechnern wechseln

Unten in der Seitenleiste gibt es jetzt in allen drei Tabs eine Schaltfläche für die Rechner.

![Das Rechnermenü unten in der Seitenleiste mit „Alle Rechner“, diesem Rechner und einem verbundenen Rechner](../assets/media/machines-dark.webp)

- **Alle Rechner** zeigt die Projekte und Sitzungen aller Rechner in einer Seitenleiste, und `⌘K` durchsucht sie alle.
- Wähle einen Rechner, um nur diesen zu sehen. Der Browser merkt sich deine Wahl.
- **Mit der Tastatur:** Öffne `⌘K`, halte `⌘` gedrückt, damit neben jedem Rechner eine Zahl erscheint, und drücke sie, zum Beispiel `⌘1`. Unter Windows und Linux nimmst du `Ctrl`.
- **So findest du einen, der nicht ausgelastet ist:** Das Menü und `⌘K` zeigen, wie viel CPU und Speicher jeder Rechner nutzt. Ein Rechner, der nicht rechtzeitig antwortet, zeigt stattdessen **Bereit**. Um die Zahlen auszublenden, schalte **Einstellungen → Sitzungsanzeige → CPU- und Speicherauslastung anzeigen** aus.

**Frag pi, wie ausgelastet deine Rechner sind.** Es nennt dir CPU, Speicher und freien Festplattenplatz dieses Computers und jedes Rechners, den du zu diesem pi-web hinzugefügt hast. Gemeint ist die Festplatte, auf der der Ordner von pi und deine Sitzungen liegen. Ein Rechner, der nicht antwortet, wird genannt. Einer mit einem älteren pi-web zeigt nur die Prozentwerte, bis du ihn aktualisierst. Rechner, die nur auf der [piremotecontrol-Website](remote-access.md#the-piremotecontrol-website) sind, werden nicht berücksichtigt. Dafür brauchst du den [Skill](pi-web-ctl.md), der mit dem pi-Paket kommt.

Das Eingabefeld zeigt, auf welchem Rechner eine Sitzung läuft. Ihre Dateien, Git, Notizen, Modelle und MCP-Server sind die dieses Rechners.

Du kannst Sitzungen verschiedener Rechner in verschiedenen Tabs öffnen. Nutze dafür die Tailscale-Adresse: Über `http://127.0.0.1` lädt ein Browser eventuell beim dritten Tab nicht weiter.

Eine Sitzung kann auch Sitzungen auf deinen anderen Rechnern starten und überprüfen. [Sitzung steuert Sitzungen](manage-sessions.md#on-your-other-machines)

Das [Terminal](browser-terminal.md) und die [Vorschauen](preview.md) funktionieren nur auf dem Rechner, dessen pi-web du geöffnet hast. Um einen Befehl auf einem anderen auszuführen, gib in einer seiner Sitzungen [`!` und den Befehl](chat.md#run-a-command-yourself) ein.

## Benachrichtigungen

Schalte [Benachrichtigungen](phone.md#get-a-message-when-pi-is-done) einmal ein, und zwar auf dem pi-web, das du benutzt. Dann bekommst du auch eine, wenn eine Sitzung auf einem anderen Rechner fertig ist, mit dem Namen dieses Rechners. Ein Tippen darauf öffnet die Sitzung dort. Wenn mehrere fertig werden, [zählt die Benachrichtigung sie](phone.md#get-a-message-when-pi-is-done).

- Beide Rechner brauchen beta.50 oder neuer.
- Wenn die Verbindung zum Rechner verloren war, kann die Benachrichtigung bis zu 5 Minuten später kommen. Danach entfällt sie.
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

- pi-web startet auf jedem Rechner neu. Das **stoppt die Durchläufe, die es dort gestartet hat, und beendet seine offenen [Terminals](browser-terminal.md)**. Bevor du bestätigst, siehst du, wie viele es sind. Unter Linux [können Sitzungen und Terminals weiterlaufen](install.md#on-linux-sessions-go-on-while-pi-web-restarts); diese werden hier nicht mitgezählt.
- Auch Programme, die pi im Hintergrund gestartet hat, etwa ein Dev-Server oder ein langer Build, können beendet werden. Ab beta.60 siehst du, wie viele Hintergrundjobs pi wecken sollen, wenn sie fertig sind. pi-web kennt nur die, die eine Erweiterung von pi meldet. Andere Programme können also beendet werden, ohne genannt zu werden.
- Wenn in der Zwischenzeit eine weitere Sitzung oder ein weiteres Terminal startet, startet pi-web nicht neu, damit diese nicht gestoppt werden. Aktualisiere später noch einmal.
- **Alle aktualisieren** nimmt den Rechner, auf dem du bist, zuletzt dran. Wenn ein Update fehlschlägt, hört es dort auf und zeigt den Grund.
- Rechner, die offline sind, ihr Token ablehnen oder einen Entwicklungs-Build ausführen, werden ausgelassen.
- Wenn du pi-web auf einem Rechner von Hand gestartet hast, starte es dort nach dem Update selbst neu.

## Die Seiten eines Rechners abschalten

Ein Rechner, den du nur über ein anderes pi-web benutzt, braucht keine eigenen Seiten. Im **headless**-Modus arbeitet er weiter für dein Haupt-pi-web, aber unter seiner eigenen Adresse gibt es weder Seiten noch einen Login.

1. Füge den Rechner zuerst zu deinem Haupt-pi-web hinzu und prüfe, dass er **Bereit** ist.
2. Füge auf diesem Rechner diese Zeile in `~/.config/pi-web/env` ein:

   ```text
   PI_WEB_HEADLESS=1
   ```

3. Gib dort in pi `/pi-web restart` ein. Das stoppt die Durchläufe, die pi-web auf dem Rechner gestartet hat.

Um das rückgängig zu machen, entferne die Zeile und starte noch einmal neu. Solange dein Haupt-pi-web aus ist, erreichst du einen headless-Rechner nicht über den Browser. pi in seinem Terminal funktioniert weiterhin.

## Rechner entfernen

**entfernen** unter **Einstellungen → Rechner** nimmt einen Rechner von der Liste. Seine Sitzungen bleiben auf ihm.

Der andere Rechner weiß nicht, dass er entfernt wurde. Wenn du den Computer verloren hast, auf dem du ihn hinzugefügt hattest, ändere das Token auf den Rechnern, die er erreichen konnte, und starte pi-web dort neu. Die Token, die du eingibst, werden in `~/.pi/agent/pi-web/machines.json` gespeichert. Diese Datei kann nur dein Benutzer lesen.
