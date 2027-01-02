# Ein Terminal im Browser benutzen

pi-web hat unter dem Chat ein echtes Terminal. Damit kannst du selbst etwas nachsehen, einen Entwicklungsserver starten oder ein Passwort eingeben, ohne die Seite zu verlassen.

> **Alle, die dein pi-web benutzen können, können auch das Terminal benutzen,** und zwar mit deinen Rechten auf diesem Computer. Grenzen, die du in pi eingerichtet hast, gelten dort nicht. [Mehr dazu](security.md#the-terminal-and-commands)

## Terminal öffnen

- **Am Computer oder auf einem Tablet im Querformat:** Klicke oben auf den Button **>_** oder drücke `` Ctrl+` ``, auch auf einem Mac.
- **Auf dem Handy oder auf einem Tablet im Hochformat:** Wähle **Terminal** im Sitzungsmenü (**⋯**). Es füllt den ganzen Bildschirm.

Die erste Shell startet, wenn du das Terminal öffnest, und zwar im Ordner der Sitzung. Es ist die Shell, die du normalerweise benutzt, unter Windows PowerShell.

| Ziel | So geht's |
|---|---|
| Weitere Shell öffnen | Klicke auf **+**. Bis zu 8 können gleichzeitig laufen |
| Bereich höher machen | Ziehe am oberen Rand oder klicke auf **Volle Größe** |
| Bereich ausblenden | Klicke rechts auf den Pfeil, auf dem Handy auf das **✕**. Die Shells laufen weiter |
| Shell beenden | Klicke auf den Papierkorb oder gib `exit` ein. Auf dem Handy findest du **Terminal beenden** im Menü **⋯** |

Kopieren und Einfügen funktionieren wie in anderen Terminals. Unter Linux und Windows kopiert `Ctrl+C`, wenn Text markiert ist, und stoppt sonst das Programm.

Auf Touchscreens gibt es zusätzliche Tasten für Esc, Tab, Ctrl, Alt und die Pfeile sowie Buttons zum Kopieren und Einfügen. Der Kopieren-Button zeigt die Ausgabe als Text an, damit du einen Teil davon markieren kannst.

## pi etwas zeigen

pi sieht das Terminal nicht. Wenn du pi etwas zeigen willst, markiere den Text und wähle **Zum Chat hinzufügen**. Er steht dann als Zitat im Nachrichtenfeld, und du kannst deine Frage darunter schreiben.

Wenn du nur einen einzelnen Befehl ausführen und die Ausgabe im Chat haben willst, gib stattdessen [`!` und den Befehl](chat.md#run-a-command-yourself) in das Nachrichtenfeld ein.

## Wie lange eine Shell läuft

Eine Shell läuft weiter, wenn du den Bereich ausblendest, die Seite schließt oder die Verbindung verlierst. Wenn du später zurückkommst, auch von einem anderen Gerät, ist sie noch da und zeigt ihre letzte Ausgabe. Alle Sitzungen im selben Ordner teilen sich ihre Shells.

Eine Shell endet, wenn

- du sie beendest oder `exit` eingibst
- du das Terminal ausschaltest
- pi-web stoppt, neu startet oder sich aktualisiert, außer die Shell bleibt wie unten beschrieben erhalten

### Unter Linux laufen Shells weiter, während pi-web neu startet

Ab beta.63 laufen deine Shells und die Programme darin weiter, während pi-web neu startet, sich aktualisiert oder abstürzt. Die Seite verbindet sich danach wieder mit ihnen. Dafür muss pi-web als systemd-Dienst laufen, so wie es das Installationsprogramm einrichtet.

- Eine Shell, die du mit einer älteren Version geöffnet hast, endet beim Update auf beta.63 trotzdem.
- `/pi-web stop` und die Deinstallation beenden alle Shells. Sie enden auch, wenn pi-web 10 Minuten lang nicht zurückkommt und wenn der Computer neu startet.
- In beta.63 zählt das [Update-Fenster](install.md#update) auch die Shells mit, die weiterlaufen. Ab beta.64 zählt es nur die, die beendet werden.

**Auf einem Mac** laufen Shells ab beta.65 ebenfalls weiter, aber nicht in jedem Ordner, zum Beispiel nicht in Schreibtisch oder Dokumente. [Was du wissen solltest](install.md#on-a-mac-they-go-on-too)

Unter Windows und bei einem pi-web, das du von Hand gestartet hast, enden alle Shells zusammen mit pi-web.

## Terminal ausschalten

Das Terminal ist standardmäßig eingeschaltet. Eine Shell startet erst, wenn jemand eine öffnet. Zum Ausschalten öffne **Einstellungen → Terminal**. Damit wird auch jede offene Shell beendet.

Das ist keine Sperre: Wer dein pi-web benutzen kann, kann das Terminal wieder einschalten.

## Gut zu wissen

- In pi-web läuft das Terminal nur auf dem Computer, dessen pi-web du geöffnet hast. Eine Sitzung auf [einem anderen Rechner](machines.md) hat dort keinen Terminal-Button. Die [piremotecontrol-Website](remote-access.md#open-a-terminal-through-the-website) hat eigene Terminals für verbundene Computer.
- Was du im Terminal machst, wird nicht in einer Sitzung gespeichert.
- pi funktioniert in diesem Terminal wie in jedem anderen. [Zwischen Terminal und Browser wechseln](terminal.md)
