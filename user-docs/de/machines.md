# pi auf mehreren Rechnern nutzen

Ein pi-web kann die pi-Sitzungen auf deinen anderen Computern anzeigen und fortsetzen, zum Beispiel auf einem Desktop-PC und einem Heimserver. Du öffnest pi-web auf einem Rechner, und es verbindet sich über Tailscale mit den anderen.

[![In einer Seitenleiste mit zwei Rechnern wird eine Sitzung auf dem zweiten Rechner geöffnet und beantwortet eine Frage](../assets/media/machines-poster-dark.webp)](../assets/media/machines-dark.mp4)

Jeder Rechner behält seine eigenen Sitzungen, Dateien, Tools und seine Anmeldung beim Modell. Zwischen ihnen wird nichts kopiert.

> **Wer dieses pi-web benutzen kann, kann auf jedem Rechner, den du hinzufügst, Befehle ausführen.** Füge nur Rechner hinzu, die dir gehören, und halte beide Token geheim. Der Zugriff geht nur in eine Richtung: Ein hinzugefügter Rechner kann diesen hier nicht nutzen.

## Einen Rechner hinzufügen

**Auf dem Rechner, den du hinzufügen willst:**

1. Installiere pi und melde dich bei einem Modellanbieter an.
2. Installiere Tailscale und tritt demselben Netzwerk bei.
3. [Installiere pi-web](install.md).
4. Gib in pi `/pi-web status` ein, um die Adresse zu sehen, und `/pi-web token` für das Token. Nimm die `remote:`-Adresse, ohne `?token=` und alles danach. Sie sieht so aus: `https://machine.tailnet.ts.net:31415`.

**Auf dem Rechner, auf dem du pi-web öffnest:**

1. Öffne **Einstellungen → Rechner** und wähle **Rechner hinzufügen**.
2. Gib die Adresse und das Token des anderen Rechners ein.
3. Wähle **Verbindung testen** und speichere dann.

Dieses pi-web braucht ein eigenes Token. Das Installationsprogramm erzeugt eines. Wenn `/pi-web token` keines anzeigt, setze es mit `/pi-web set-token TOKEN` und führe dann `/pi-web restart` aus.

## Zwischen Rechnern wechseln

Unten in der Seitenleiste gibt es jetzt einen Rechner-Button, im Tab „Projekte“ neben dem Zahnrad für die Einstellungen. Wenn die Seitenleiste geschlossen ist, findest du ihn oben auf der Seite.

![Das Rechner-Menü unten in der Seitenleiste mit „Alle Rechner“, diesem Rechner und einem verbundenen Rechner](../assets/media/machines-dark.webp)

- **Alle Rechner** zeigt die Projekte und Sitzungen aller Rechner in einer Seitenleiste, und `⌘K` durchsucht alle.
- Wähle einen Rechner, um nur diesen zu sehen. Der Browser merkt sich deine Wahl.

Am Eingabefeld steht, auf welchem Rechner eine Sitzung läuft. Ihre Dateien, Git, Notizen, Modelle und MCP-Server sind die dieses Rechners.

Du kannst Sitzungen verschiedener Rechner in verschiedenen Tabs öffnen. Verwende dafür die Tailscale-Adresse: Über `http://127.0.0.1` lädt ein Browser beim dritten Tab möglicherweise nicht mehr.

Eine Sitzung kann auch Sitzungen auf deinen anderen Rechnern starten und nach ihnen sehen. [Eine Sitzung steuert andere](manage-sessions.md#on-your-other-machines)

## Einstellungen

Die **Einstellungen** in dem pi-web, das du öffnest, gelten für alle Rechner:

- **Eine Einstellung für alle:** Theme, Schriftarten, Sprache, Benachrichtigungen und was Sitzungen anzeigen.
- **Eine pro Rechner:** Standardmodell, MCP-Server, Zeitpläne, Sitzungstitel und ein paar weitere. Wähle den Rechner oben im Abschnitt aus.

Die Einstellungen eines Rechners, der offline ist, kannst du nicht ändern.

## Status der Rechner

| Status | Was zu tun ist |
|---|---|
| Bereit | Nichts |
| Offline | Prüfe, ob der Rechner eingeschaltet und mit Tailscale verbunden ist und ob pi-web darauf läuft. Die anderen funktionieren weiter |
| Token rejected | Sein Token hat sich geändert. Bearbeite den Rechner und gib das neue ein |
| Needs a pi-web update | Aktualisiere ihn, siehe unten |
| pi has no usable model | Melde dich in pi auf diesem Rechner bei einem Modellanbieter an |

## pi-web auf deinen Rechnern aktualisieren

**Einstellungen → Rechner** zeigt die Version jedes Rechners. **Nach Updates suchen** sucht nach einer neuen, **Aktualisieren** aktualisiert einen Rechner und **Alle aktualisieren** jeden, der ein Update braucht. Du kannst die Seite währenddessen schließen.

- pi-web startet auf jedem Rechner neu. Dabei werden **die Läufe beendet, die es dort gestartet hat**. Wie viele es sind, siehst du, bevor du bestätigst.
- Wenn in der Zwischenzeit eine weitere Sitzung startet, startet pi-web nicht neu, damit sie nicht beendet wird. Aktualisiere später noch einmal.
- **Alle aktualisieren** nimmt den Rechner, an dem du gerade bist, zuletzt dran. Schlägt ein Update fehl, bricht es dort ab und zeigt, warum.
- Rechner, die offline sind, ihr Token ablehnen oder einen Entwicklungs-Build ausführen, werden ausgelassen.
- Wenn du pi-web auf einem Rechner von Hand gestartet hast, starte es dort nach dem Update wieder.

## Die Seiten eines Rechners abschalten

Ein Rechner, den du nur über ein anderes pi-web nutzt, braucht keine eigenen Seiten. Im **headless**-Modus arbeitet er weiter für dein Haupt-pi-web, aber unter seiner eigenen Adresse gibt es weder Seiten noch eine Anmeldung.

1. Füge den Rechner zuerst zu deinem Haupt-pi-web hinzu und prüfe, dass er **Bereit** ist.
2. Füge auf diesem Rechner folgende Zeile in `~/.config/pi-web/env` ein:

   ```text
   PI_WEB_HEADLESS=1
   ```

3. Gib dort in pi `/pi-web restart` ein. Dabei werden die Läufe beendet, die pi-web auf dem Rechner gestartet hat.

Um das rückgängig zu machen, entferne die Zeile und starte erneut neu. Solange dein Haupt-pi-web aus ist, erreichst du einen Headless-Rechner nicht über den Browser. pi in seinem Terminal funktioniert weiterhin.

## Einen Rechner entfernen

**Entfernen** unter **Einstellungen → Rechner** nimmt einen Rechner aus der Liste. Seine Sitzungen bleiben auf ihm.

Der andere Rechner erfährt nicht, dass er entfernt wurde. Wenn du den Computer verloren hast, auf dem du ihn hinzugefügt hattest, ändere das Token auf den Rechnern, die er erreichen konnte, und starte pi-web dort neu. Die eingegebenen Token werden in `~/.pi/agent/pi-web/machines.json` gespeichert, die nur dein Benutzer lesen kann.
