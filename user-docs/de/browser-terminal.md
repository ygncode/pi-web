# Ein Terminal im Browser nutzen

pi-web hat ein echtes Terminal, unterhalb des Chats. Damit kannst du selbst etwas nachsehen, einen Dev-Server starten oder ein Passwort eingeben, ohne die Seite zu verlassen.

> **Jeder, der dein pi-web nutzen kann, kann auch das Terminal nutzen,** und zwar mit deinen Rechten auf diesem Computer. Beschränkungen, die du in pi eingerichtet hast, gelten dafür nicht. [Mehr dazu](security.md#the-terminal-and-commands)

## Terminal öffnen

- **Am Computer oder auf einem Tablet im Querformat:** Klicke oben auf den Button **>_** oder drücke `` Ctrl+` ``, auch auf einem Mac.
- **Auf einem Handy oder einem Tablet im Hochformat:** Wähle **Terminal** im Sitzungsmenü (**⋯**). Es füllt den ganzen Bildschirm.

Die erste Shell startet, wenn du das Terminal öffnest, und zwar im Ordner der Sitzung. Es ist die Shell, die du normalerweise verwendest, unter Windows PowerShell.

| Ziel | So geht's |
|---|---|
| Weitere Shell öffnen | Klicke auf **+**. Bis zu 8 können gleichzeitig laufen |
| Bereich höher machen | Ziehe am oberen Rand oder klicke auf **Volle Größe** |
| Bereich ausblenden | Klicke rechts auf den Pfeil, auf dem Handy auf das **✕**. Die Shells laufen weiter |
| Shell beenden | Klicke auf den Papierkorb oder gib `exit` ein. Auf dem Handy findest du **Terminal beenden** im Menü **⋯** |

Kopieren und Einfügen funktionieren wie in anderen Terminals. Unter Linux und Windows kopiert `Ctrl+C`, wenn Text markiert ist, und stoppt sonst das Programm.

Auf einem Touchscreen gibt es zusätzliche Tasten für Esc, Tab, Ctrl, Alt und die Pfeile sowie Buttons zum Kopieren und Einfügen. Der Kopieren-Button zeigt die Ausgabe als Text an, damit du einen Teil davon markieren kannst.

## pi etwas zeigen

pi sieht das Terminal nicht. Um pi etwas zu zeigen, markiere den Text und wähle **Zum Chat hinzufügen**. Er steht dann als Zitat im Eingabefeld, und du kannst deine Frage darunter schreiben.

Wenn du nur einen einzelnen Befehl ausführen und die Ausgabe im Chat haben willst, gib stattdessen [`!` und den Befehl](chat.md#run-a-command-yourself) im Eingabefeld ein.

## Wie lange eine Shell läuft

Eine Shell läuft weiter, wenn du den Bereich ausblendest, die Seite schließt oder die Verbindung verlierst. Auch wenn du später wiederkommst, selbst von einem anderen Gerät aus, ist sie noch da, mit ihrer letzten Ausgabe. Alle Sitzungen im selben Ordner teilen sich ihre Shells.

Eine Shell endet, wenn

- du sie beendest oder `exit` eingibst
- du das Terminal ausschaltest
- pi-web stoppt, neu startet oder sich aktualisiert, es sei denn, die Shell bleibt wie unten beschrieben erhalten

### Unter Linux laufen Shells weiter, während pi-web neu startet

Ab beta.63 laufen deine Shells und die Programme darin weiter, während pi-web neu startet, sich aktualisiert oder abstürzt. Die Seite verbindet sich danach wieder mit ihnen. Dafür muss pi-web als systemd-Dienst laufen, so wie es das Installationsprogramm einrichtet.

- Eine Shell, die du mit einer älteren Version geöffnet hast, endet beim Update auf beta.63 trotzdem.
- `/pi-web stop` und die Deinstallation beenden alle Shells. Sie enden auch, wenn pi-web 10 Minuten lang nicht zurückkommt, und wenn der Computer neu startet.
- In beta.63 zählt das [Update-Fenster](install.md#update) auch die Shells mit, die weiterlaufen. Ab beta.64 zählt es nur die, die beendet werden.

Unter macOS, unter Windows und bei einem pi-web, das du von Hand gestartet hast, enden alle Shells zusammen mit pi-web.

## Terminal ausschalten

Das Terminal ist standardmäßig eingeschaltet. Eine Shell startet erst, wenn jemand eine öffnet. Zum Ausschalten öffne **Einstellungen → Terminal**. Dadurch wird auch jede offene Shell beendet.

Das ist keine Sperre: Wer dein pi-web nutzen kann, kann das Terminal wieder einschalten.

## Gut zu wissen

- In pi-web läuft das Terminal nur auf dem Computer, dessen pi-web du geöffnet hast. Eine Sitzung auf [einem anderen Rechner](machines.md) hat dort keinen Terminal-Button. Die [piremotecontrol-Website](remote-access.md#open-a-terminal-through-the-website) hat eigene Terminals für verbundene Computer.
- Was du im Terminal machst, wird nicht in einer Sitzung gespeichert.
- pi funktioniert in diesem Terminal wie in jedem anderen. [Zwischen Terminal und Browser wechseln](terminal.md)
