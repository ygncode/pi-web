# pi nach Zeitplan laufen lassen

Ein Zeitplan schickt zu festen Zeiten einen Prompt an pi, zum Beispiel jeden Wochentag um sieben. Jede Ausführung ist eine neue Sitzung, die du wie jede andere öffnen, lesen und fortsetzen kannst.

![Drei Zeitpläne mit ihren Uhrzeiten und der nächsten Ausführung sowie Schaltflächen zum Ausführen, Pausieren und Bearbeiten](../assets/media/schedules-dark.webp)

## Einen Zeitplan anlegen

1. Öffne oben auf der Seite **Zeitpläne** und wähle **Neuer Zeitplan**.
2. Gib ihm einen Namen und schreibe die Anweisungen für pi.
3. Wähle den Projektordner. Ohne Ordner arbeitet pi in deinem Home-Verzeichnis.
4. Wähle, wie oft er laufen soll, und die Zeitzone.

Für die Ausführungen kannst du auch ein Modell und eine Denkstufe wählen.

| Häufigkeit | Läuft |
|---|---|
| Stündlich, Täglich, Wochentags, Wöchentlich | Zu der Minute oder Uhrzeit, die du wählst |
| Benutzerdefiniert (cron) | Nach einem Cron-Ausdruck mit fünf Feldern, etwa `0 9 1 * *` für 9:00 Uhr am Ersten jedes Monats |
| Nur manuell | Wenn du auf **Jetzt ausführen** klickst |

## Anweisungen schreiben, die für sich allein stehen

Jede Ausführung beginnt ohne jede Erinnerung an die letzte. Schreib alles hinein, was pi braucht:

- Funktioniert: *Lies calendar.md und tasks.md. Sag mir in fünf Zeilen, was heute wichtig ist.*
- Funktioniert nicht: *Mach dasselbe wie gestern.*

Soll etwas von einer Ausführung zur nächsten erhalten bleiben, bitte pi, es in eine Datei zu schreiben und diese Datei zu Beginn zu lesen.

## Nachsehen, was passiert ist

**Ausführungen** bei einem Zeitplan listet seine Ausführungen auf, jeweils mit einem Link zur Sitzung. Konnte eine Ausführung nicht starten, steht dort auch der Grund. Wenn du [Benachrichtigungen](phone.md#get-a-message-when-pi-is-done) aktiviert hast, bekommst du eine, sobald eine geplante Ausführung fertig ist.

## Gut zu wissen

- **pi-web muss zu diesem Zeitpunkt laufen.** Ist der Computer aus oder pi-web gestoppt, wird die Ausführung übersprungen. Ist der Computer nur im Ruhezustand, startet die Ausführung verspätet, sobald er aufwacht.
- Eine geplante Ausführung darf alles, was pi in diesem Ordner kann, und niemand schaut dabei zu. Gib ihr Aufgaben, die man gefahrlos wiederholen kann.
- Eine geplante Ausführung kann Arbeit an andere Sitzungen übergeben. [Eine Sitzung steuert andere](manage-sessions.md)
- Bei mehreren Rechnern gehört ein Zeitplan zu dem Rechner, auf dem du ihn anlegst, und läuft auch dort. Die Seite Zeitpläne zeigt die Zeitpläne aller Rechner.

## pi darum bitten

In jeder Sitzung kannst du sagen:

> Lege einen Zeitplan an, der um 2 Uhr nachts Singapur-Zeit das Backup prüft.

pi legt ihn mit [pi-web-ctl](pi-web-ctl.md) an.
