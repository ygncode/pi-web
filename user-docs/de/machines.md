# pi auf mehreren Rechnern nutzen

Ein pi-web kann die pi-Sitzungen auf deinen anderen Computern anzeigen und fortsetzen, zum Beispiel auf einem Desktop-PC und einem Heimserver. Du öffnest pi-web auf einem Rechner, und es verbindet sich über Tailscale mit den anderen.

[![In einer Seitenleiste mit zwei Rechnern wird eine Sitzung auf dem zweiten Rechner geöffnet und beantwortet eine Frage](../assets/media/machines-poster-dark.webp)](../assets/media/machines-dark.mp4)

Jeder Rechner behält seine eigenen Sitzungen, Dateien, Werkzeuge und seine eigene Modellanmeldung. Zwischen den Rechnern wird nichts kopiert.

> **Wer dieses pi-web nutzen kann, kann auf jedem Rechner, den du dort hinzufügst, Befehle ausführen.** Füge nur Rechner hinzu, die dir gehören, und halte beide Token geheim. Der Zugriff geht nur in eine Richtung: Ein hinzugefügter Rechner kann diesen hier nicht nutzen.

## Rechner hinzufügen

**Auf dem Rechner, den du hinzufügen willst:**

1. Installiere pi und melde dich bei einem Modellanbieter an.
2. Installiere Tailscale und tritt demselben Netzwerk bei.
3. [Installiere pi-web](install.md).
4. Gib in pi `/pi-web status` ein, um die Adresse zu sehen, und `/pi-web token`, um das Token zu sehen. Nimm die Adresse bei `remote:`, ohne `?token=` und alles danach. Sie sieht so aus: `https://machine.tailnet.ts.net:31415`.

**Auf dem Rechner, auf dem du pi-web öffnest:**

1. Öffne **Einstellungen → Rechner** und wähle **Rechner hinzufügen**.
2. Gib die Adresse und das Token des anderen Rechners ein.
3. Wähle **Verbindung testen** und speichere dann.

Dieses pi-web braucht ein eigenes Token. Das Installationsprogramm erstellt eines. Wenn `/pi-web token` keines anzeigt, lege es mit `/pi-web set-token TOKEN` fest und führe danach `/pi-web restart` aus.

## Zwischen Rechnern wechseln

Unten in der Seitenleiste gibt es jetzt eine Schaltfläche für die Rechner, im Tab „Projekte“ neben dem Zahnrad für die Einstellungen. Ist die Seitenleiste geschlossen, findest du sie oben auf der Seite.

![Das Rechnermenü unten in der Seitenleiste, mit „Alle Rechner“, diesem Rechner und einem verbundenen Rechner](../assets/media/machines-dark.webp)

- **Alle Rechner** zeigt die Projekte und Sitzungen aller Rechner in einer Seitenleiste, und `⌘K` durchsucht sie alle.
- Wähle einen einzelnen Rechner, um nur diesen zu sehen. Der Browser merkt sich deine Wahl.

Am Eingabefeld steht, auf welchem Rechner eine Sitzung läuft. Ihre Dateien, Git, Notizen, Modelle und MCP-Server sind die dieses Rechners.

Du kannst Sitzungen verschiedener Rechner in verschiedenen Tabs öffnen. Nutze dafür die Tailscale-Adresse: Über `http://127.0.0.1` kann es passieren, dass ein Browser beim dritten Tab nicht mehr lädt.

Eine Sitzung kann auch Sitzungen auf deinen anderen Rechnern starten und prüfen. [Eine Sitzung steuert andere](manage-sessions.md#on-your-other-machines)

## Einstellungen

Die **Einstellungen** in dem pi-web, das du öffnest, gelten für alle Rechner:

- **Eine Einstellung für alle:** Design, Schriftarten, Sprache, Benachrichtigungen und was Sitzungen anzeigen.
- **Eine pro Rechner:** Standardmodell, MCP-Server, Zeitpläne, Sitzungstitel und einige weitere. Wähle den Rechner oben im jeweiligen Abschnitt.

Die Einstellungen eines Rechners, der offline ist, kannst du nicht ändern.

## Status der Rechner

| Status | Was zu tun ist |
|---|---|
| Bereit | Nichts |
| Offline | Prüfe, ob der Rechner eingeschaltet und mit Tailscale verbunden ist und ob pi-web darauf läuft. Die anderen funktionieren weiterhin |
| Token abgelehnt | Das Token des Rechners hat sich geändert. Bearbeite den Rechner und gib das neue ein |
| pi-web-Update erforderlich | Aktualisiere ihn, siehe unten |
| pi hat kein nutzbares Modell | Melde dich in pi auf diesem Rechner bei einem Modellanbieter an |

## pi-web auf deinen Rechnern aktualisieren

**Einstellungen → Rechner** zeigt die Version jedes Rechners. **Nach Updates suchen** sucht nach einer neuen Version, **Aktualisieren** aktualisiert einen Rechner und **Alle aktualisieren** jeden Rechner, der ein Update braucht. Du kannst die Seite währenddessen schließen.

- pi-web startet auf jedem Rechner neu, und das **stoppt die Läufe, die es dort gestartet hat**. Bevor du bestätigst, siehst du, wie viele es sind.
- Wenn in der Zwischenzeit eine weitere Sitzung startet, startet pi-web nicht neu, damit sie nicht gestoppt wird. Aktualisiere später noch einmal.
- **Alle aktualisieren** nimmt den Rechner, auf dem du gerade bist, als letzten dran. Schlägt ein Update fehl, wird dort abgebrochen und der Grund angezeigt.
- Rechner, die offline sind, ihr Token ablehnen oder eine Entwicklungsversion ausführen, werden ausgelassen.
- Wenn du pi-web auf einem Rechner von Hand gestartet hast, starte es dort nach dem Update wieder.

## Die Seiten eines Rechners abschalten

Ein Rechner, den du nur über ein anderes pi-web nutzt, braucht keine eigenen Seiten. Im **headless**-Modus arbeitet er weiter für dein Haupt-pi-web, aber unter seiner eigenen Adresse gibt es weder Seiten noch eine Anmeldung.

1. Füge den Rechner zuerst zu deinem Haupt-pi-web hinzu und prüfe, ob er **Bereit** ist.
2. Füge auf diesem Rechner die folgende Zeile in `~/.config/pi-web/env` ein:

   ```text
   PI_WEB_HEADLESS=1
   ```

3. Gib dort in pi `/pi-web restart` ein. Das stoppt die Läufe, die pi-web auf diesem Rechner gestartet hat.

Um das rückgängig zu machen, entferne die Zeile und starte erneut neu. Solange dein Haupt-pi-web ausgeschaltet ist, kannst du einen headless betriebenen Rechner nicht per Browser erreichen. pi im Terminal dieses Rechners funktioniert weiterhin.

## Rechner entfernen

**Entfernen** unter **Einstellungen → Rechner** nimmt einen Rechner von der Liste. Seine Sitzungen bleiben auf ihm erhalten.

Der andere Rechner erfährt nicht, dass er entfernt wurde. Wenn du den Computer verloren hast, auf dem du ihn hinzugefügt hattest, ändere das Token auf den Rechnern, die dieser Computer erreichen konnte, und starte pi-web dort neu. Die Token, die du eingibst, werden in `~/.pi/agent/pi-web/machines.json` gespeichert, und diese Datei kann nur dein Benutzer lesen.
