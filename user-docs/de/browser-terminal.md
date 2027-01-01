# Ein Terminal im Browser nutzen

pi-web hat ein echtes Terminal, unterhalb des Chats. Damit kannst du selbst etwas nachsehen, einen Entwicklungsserver starten oder ein Passwort eingeben, ohne die Seite zu verlassen.

> **Alle, die dein pi-web benutzen können, können auch das Terminal benutzen,** und zwar mit deinen Rechten auf diesem Computer. Einschränkungen, die du in pi eingerichtet hast, gelten dort nicht. [Mehr dazu](security.md#the-terminal-and-commands)

## Öffnen

- **Am Computer oder auf einem Tablet im Querformat:** Klicke oben auf die Schaltfläche **>_** oder drücke `` Ctrl+` ``, auch auf einem Mac.
- **Auf einem Handy oder einem Tablet im Hochformat:** Wähle **Terminal** im Sitzungsmenü (**⋯**). Es füllt den ganzen Bildschirm.

Die erste Shell startet, wenn du das Terminal öffnest, und zwar im Ordner der Sitzung. Es ist die Shell, die du normalerweise verwendest, unter Windows PowerShell.

| Ziel | So geht es |
|---|---|
| Eine weitere Shell öffnen | Klicke auf **+**. Bis zu 8 können gleichzeitig laufen |
| Den Bereich höher machen | Ziehe am oberen Rand oder klicke auf **Volle Größe** |
| Den Bereich ausblenden | Klicke rechts auf den Pfeil, auf dem Handy auf das **✕**. Die Shells laufen weiter |
| Eine Shell beenden | Klicke auf den Papierkorb oder gib `exit` ein. Auf dem Handy findest du **Terminal beenden** im Menü **⋯** |

Kopieren und Einfügen funktionieren wie in anderen Terminals. Unter Linux und Windows kopiert `Ctrl+C`, wenn Text markiert ist. Sonst hält es das Programm an.

Auf einem Touchscreen gibt es zusätzliche Tasten für Esc, Tab, Ctrl, Alt und die Pfeile sowie Schaltflächen zum Kopieren und Einfügen. Die Schaltfläche zum Kopieren zeigt die Ausgabe als Text an, damit du einen Teil davon markieren kannst.

## pi etwas zeigen

pi sieht das Terminal nicht. Wenn du pi etwas zeigen willst, markiere den Text und wähle **Zum Chat hinzufügen**. Er steht dann als Zitat im Nachrichtenfeld, und du kannst deine Frage darunter schreiben.

Wenn du nur einen einzelnen Befehl ausführen und die Ausgabe im Chat haben willst, gib stattdessen [`!` und den Befehl](chat.md#run-a-command-yourself) in das Nachrichtenfeld ein.

## Wie lange eine Shell läuft

Eine Shell läuft weiter, wenn du den Bereich ausblendest, die Seite schließt oder die Verbindung verlierst. Komm später zurück, auch von einem anderen Gerät aus, und sie ist mit ihrer letzten Ausgabe noch da. Alle Sitzungen im selben Ordner teilen sich ihre Shells.

Eine Shell endet, wenn

- du sie beendest oder `exit` eingibst
- pi-web stoppt, neu startet oder aktualisiert wird. Das [Update-Fenster](install.md#update) zeigt an, wie viele offen sind
- du das Terminal ausschaltest

## Ausschalten

Das Terminal ist standardmäßig eingeschaltet. Eine Shell startet erst, wenn jemand eine öffnet. Zum Ausschalten öffne **Einstellungen → Terminal**. Damit werden auch alle offenen Shells beendet.

Das ist keine Sperre: Wer dein pi-web benutzen kann, kann das Terminal auch wieder einschalten.

## Gut zu wissen

- In pi-web läuft das Terminal nur auf dem Computer, dessen pi-web du geöffnet hast. Bei einer Sitzung auf [einem anderen Rechner](machines.md) gibt es dort keine Terminal-Schaltfläche. Die [Website piremotecontrol](remote-access.md#open-a-terminal-through-the-website) hat eigene Terminals für verbundene Computer.
- Was du im Terminal machst, wird in keiner Sitzung gespeichert.
- pi funktioniert in diesem Terminal wie in jedem anderen. [Zwischen Terminal und Browser wechseln](terminal.md)
