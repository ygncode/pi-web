# pi nach Zeitplan ausführen

Ein Zeitplan schickt pi zu festen Zeiten einen Prompt, zum Beispiel an jedem Werktag um sieben. Jede Ausführung ist eine neue Sitzung, die du wie jede andere öffnen, lesen und fortsetzen kannst.

![Drei Zeitpläne mit ihren Zeiten und der nächsten Ausführung sowie Schaltflächen zum Ausführen, Pausieren und Bearbeiten](../assets/media/schedules-dark.webp)

## Einen Zeitplan anlegen

1. Öffne oben auf der Seite **Zeitpläne** und wähle **Neuer Zeitplan**.
2. Gib ihm einen Namen und schreib die Anweisungen für pi.
3. Wähle den Projektordner. Ohne Projektordner arbeitet pi in deinem Home-Verzeichnis.
4. Wähle, wie oft er ausgeführt wird, und die Zeitzone.

Du kannst auch ein Modell und eine Denkstufe für die Ausführungen wählen.

| Häufigkeit | Wird ausgeführt |
|---|---|
| Hourly, Daily, Weekdays, Weekly | Zu der Minute oder Uhrzeit, die du wählst |
| Custom | Nach einem Cron-Ausdruck mit fünf Feldern, etwa `0 9 1 * *` für 9:00 Uhr am Ersten jedes Monats |
| Manual only | Wenn du auf **Jetzt ausführen** klickst |

## Anweisungen schreiben, die für sich allein stehen

Jede Ausführung startet ohne jede Erinnerung an die letzte. Sag pi alles, was es braucht:

- Funktioniert: *Lies calendar.md und tasks.md. Sag mir in fünf Zeilen, was heute wichtig ist.*
- Funktioniert nicht: *Mach dasselbe wie gestern.*

Soll etwas von einer Ausführung zur nächsten erhalten bleiben, bitte pi, es in eine Datei zu schreiben und diese Datei zu Beginn zu lesen.

## Nachsehen, was passiert ist

**Ausführungen** bei einem Zeitplan listet seine Ausführungen auf, jeweils mit einem Link zur Sitzung. Konnte eine Ausführung nicht starten, steht dort auch der Grund. Wenn [Benachrichtigungen](phone.md#get-a-message-when-pi-is-done) eingeschaltet sind, bekommst du eine, sobald eine geplante Ausführung fertig ist.

## Gut zu wissen

- **pi-web muss zu dem Zeitpunkt laufen.** Ist der Computer aus oder pi-web beendet, wird die Ausführung übersprungen. Ist der Computer nur im Ruhezustand, startet die Ausführung verspätet, sobald er aufwacht.
- Eine geplante Ausführung kann alles tun, was pi in diesem Ordner tun kann, und niemand schaut zu. Gib ihr Aufgaben, die man gefahrlos wiederholen kann.
- Eine geplante Ausführung kann Arbeit an andere Sitzungen abgeben. [Eine Sitzung steuert andere](manage-sessions.md)
- Bei mehreren Rechnern gehört ein Zeitplan zu dem Rechner, auf dem du ihn anlegst, und läuft auch dort. Die Seite Zeitpläne zeigt die Zeitpläne aller Rechner.

## pi darum bitten

In jeder Sitzung kannst du sagen:

> Leg einen Zeitplan um 2 Uhr nachts Singapur-Zeit an, der das Backup prüft.

pi legt ihn mit [pi-web-ctl](pi-web-ctl.md) an.
