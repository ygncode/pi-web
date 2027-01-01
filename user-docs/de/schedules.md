# pi nach Zeitplan ausführen

Ein Zeitplan schickt zu festen Zeiten einen Prompt an pi, zum Beispiel Montag bis Freitag um sieben. Jede Ausführung ist eine neue Sitzung, die du wie jede andere öffnen, lesen und fortsetzen kannst.

![Drei Zeitpläne mit ihren Zeiten und der nächsten Ausführung sowie Buttons zum Ausführen, Pausieren und Bearbeiten](../assets/media/schedules-dark.webp)

## Einen Zeitplan anlegen

1. Wähle im Sitzungsmenü (**⋯**) **Zeitpläne** und dann **Neuer Zeitplan**.
2. Gib ihm einen Namen und schreib die Anweisungen für pi.
3. Wähle den Projektordner. Ohne Ordner arbeitet pi in deinem Home-Ordner.
4. Wähle, in welchem Abstand er laufen soll, und die Zeitzone.

Du kannst für die Ausführungen auch ein Modell und eine Denkstufe wählen.

| Häufigkeit | Wann er läuft |
|---|---|
| Stündlich, Täglich, Wochentags, Wöchentlich | Zu der Minute oder Uhrzeit, die du wählst |
| Benutzerdefiniert (cron) | Nach einem Cron-Ausdruck mit fünf Feldern, etwa `0 9 1 * *` für 9:00 Uhr am Ersten jedes Monats |
| Nur manuell | Wenn du auf **Jetzt ausführen** klickst |

## Anweisungen schreiben, die für sich allein verständlich sind

Jede Ausführung beginnt ohne Erinnerung an die vorherige. Sag pi alles, was es wissen muss:

- Funktioniert: *Lies calendar.md und tasks.md. Sag mir in fünf Zeilen, was heute wichtig ist.*
- Funktioniert nicht: *Mach dasselbe wie gestern.*

Wenn etwas von einer Ausführung zur nächsten erhalten bleiben soll, bitte pi, es in eine Datei zu schreiben und diese Datei zu Beginn zu lesen.

## Nachsehen, was passiert ist

**Ausführungen** bei einem Zeitplan listet dessen Ausführungen auf, jeweils mit einem Link zur Sitzung. Konnte eine Ausführung nicht starten, steht dort auch der Grund. Wenn [Benachrichtigungen](phone.md#get-a-message-when-pi-is-done) eingeschaltet sind, bekommst du eine, sobald eine geplante Ausführung fertig ist, auch während du pi-web benutzt.

## Gut zu wissen

- **pi-web muss zu diesem Zeitpunkt laufen.** Ist der Computer aus oder pi-web gestoppt, wird die Ausführung übersprungen. Ist der Computer nur im Ruhezustand, startet die Ausführung verspätet, sobald er aufwacht.
- Eine geplante Ausführung darf alles, was pi in diesem Ordner tun kann, und niemand schaut dabei zu. Gib ihr Aufgaben, die man gefahrlos wiederholen kann.
- Eine geplante Ausführung kann Arbeit an andere Sitzungen übergeben. [Sitzung steuert Sitzungen](manage-sessions.md)
- Bei mehreren Rechnern gehört ein Zeitplan zu dem Rechner, auf dem du ihn anlegst, und läuft auch dort. Die Seite „Zeitpläne“ zeigt die Zeitpläne aller Rechner.

## pi darum bitten

In jeder Sitzung kannst du sagen:

> Leg einen Zeitplan an, der um 2 Uhr nachts Singapur-Zeit das Backup prüft.

pi legt ihn mit [pi-web-ctl](pi-web-ctl.md) an.
