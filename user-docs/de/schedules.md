# pi nach Zeitplan ausführen

Ein Zeitplan schickt zu festgelegten Zeiten einen Prompt an pi, zum Beispiel montags bis freitags um sieben Uhr. Jede Ausführung ist eine neue Sitzung, die du wie jede andere öffnen, lesen und fortsetzen kannst.

![Drei Zeitpläne mit ihren Zeiten und der nächsten Ausführung sowie Schaltflächen zum Ausführen, Pausieren und Bearbeiten](../assets/media/schedules-dark.webp)

## Einen Zeitplan erstellen

1. Wähle **Zeitpläne** im Sitzungsmenü (**⋯**) und dann **Neuer Zeitplan**. Ältere Bilder in diesen Anleitungen zeigen den Eintrag noch oben auf der Seite.
2. Gib dem Zeitplan einen Namen und schreibe die Anweisungen für pi.
3. Wähle den Projektordner. Ohne Projektordner arbeitet pi in deinem Home-Verzeichnis.
4. Wähle, in welchem Abstand der Zeitplan ausgeführt wird, und die Zeitzone.

Du kannst für die Ausführungen auch ein Modell und eine Denkstufe wählen.

| Häufigkeit | Wann ausgeführt wird |
|---|---|
| Stündlich, Täglich, Wochentags, Wöchentlich | Zur Minute oder Uhrzeit, die du wählst |
| Benutzerdefiniert (cron) | Nach einem Cron-Ausdruck mit fünf Feldern, etwa `0 9 1 * *` für 9:00 Uhr am Ersten jedes Monats |
| Nur manuell | Wenn du auf **Jetzt ausführen** klickst |

## Anweisungen schreiben, die für sich allein verständlich sind

Jede Ausführung startet ohne jede Erinnerung an die vorherige. Schreibe alles auf, was pi wissen muss:

- Funktioniert: *Lies calendar.md und tasks.md. Sag mir in fünf Zeilen, was heute wichtig ist.*
- Funktioniert nicht: *Mach dasselbe wie gestern.*

Soll etwas von einer Ausführung zur nächsten erhalten bleiben, bitte pi, es in eine Datei zu schreiben und diese Datei am Anfang zu lesen.

## Nachsehen, was passiert ist

**Ausführungen** bei einem Zeitplan listet seine Ausführungen auf, jeweils mit einem Link zur Sitzung. Konnte eine Ausführung nicht starten, steht dort auch der Grund. Wenn du [Benachrichtigungen](phone.md#get-a-message-when-pi-is-done) eingeschaltet hast, bekommst du eine, sobald eine geplante Ausführung fertig ist, auch während du pi-web benutzt.

## Gut zu wissen

- **pi-web muss zu diesem Zeitpunkt laufen.** Ist der Computer ausgeschaltet oder pi-web beendet, fällt die Ausführung aus. Ist der Computer nur im Ruhezustand, startet die Ausführung verspätet, sobald er aufwacht.
- Eine geplante Ausführung kann alles tun, was pi in diesem Ordner tun kann, und niemand sieht dabei zu. Gib ihr Aufgaben, die sich gefahrlos wiederholen lassen.
- Eine geplante Ausführung kann Arbeit an andere Sitzungen abgeben. [Sitzung steuert Sitzungen](manage-sessions.md)
- Bei mehreren Rechnern gehört ein Zeitplan zu dem Rechner, auf dem du ihn erstellst, und wird dort ausgeführt. Die Seite „Zeitpläne“ zeigt die Zeitpläne aller Rechner.

## pi darum bitten

In jeder Sitzung kannst du sagen:

> Lege einen Zeitplan für 2 Uhr nachts Singapurer Zeit an, der das Backup prüft.

pi erstellt ihn mit [pi-web-ctl](pi-web-ctl.md).
