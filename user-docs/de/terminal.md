# Zwischen Terminal und Browser wechseln

pi-web und pi im Terminal verwenden dieselben Sitzungsdateien. Du kannst in einem anfangen und im anderen weitermachen.

## Vom Terminal in den Browser

Gib in pi einen dieser Befehle ein:

| Befehl | Was er macht |
|---|---|
| `/web` | Öffnet diese Sitzung im Browser. Über SSH zeigt er stattdessen die Adresse an |
| `/remote` | Zeigt einen Code zum Scannen, um diese Sitzung auf [deinem Handy](phone.md) zu öffnen |

Oder öffne pi-web und wähle die Sitzung in der Seitenleiste aus. Neue Nachrichten aus dem Terminal siehst du, sobald sie ankommen.

## Vom Browser ins Terminal

Wähle im Menü der Sitzung (**⋯**) **Im Terminal fortsetzen**. Damit wird ein Befehl wie dieser kopiert, mit der ID der Sitzung:

```bash
pi --session 019e3ac3-0c51-75d2-a0bc-eea64c863983
```

Führe ihn auf dem Computer aus, auf dem die Sitzung liegt, und zwar im Projektordner.

## Dieselbe Sitzung in beiden

Du kannst eine Sitzung an beiden Stellen offen lassen:

- Wenn pi-web den Lauf ausführt, zeigt das Terminal die Antwort über seinem Eingabefeld an, während sie geschrieben wird. Danach gehören die Nachrichten auch zur Sitzung im Terminal.
- Wenn das Terminal den Lauf ausführt, zeigt pi-web den Fortschritt an. Eine Nachricht, die du aus dem Browser sendest, wartet in der Warteschlange, bis dieser Lauf beendet ist.
- Wenn du im Terminal eine Nachricht sendest, während pi-web antwortet, behält pi deinen Text im Editor und bittet dich zu warten. So überschreiben sich die beiden nicht gegenseitig.

Mit `/refresh` in pi lädst du Nachrichten aus dem Browser von Hand, falls du das einmal brauchst.

Um die Live-Antwort im Terminal auszuschalten, nutze **Einstellungen → Weitere Rechneroptionen → pi-web-Läufe live im Terminal anzeigen** oder starte pi mit `--no-pi-web-live`.

## pi-web aus pi heraus verwalten

`/pi-web` zeigt an, ob pi-web läuft, und unter welchen Adressen. Es gibt diese Unterbefehle:

| Befehl | Was er macht |
|---|---|
| `/pi-web status` | Zeigt den Status und die Adressen an, mit dem Token |
| `/pi-web start`, `stop`, `restart` | Startet, stoppt oder startet pi-web neu |
| `/pi-web update` | Installiert die neueste Version und startet neu |
| `/pi-web token` | Zeigt das Zugriffstoken an |
| `/pi-web set-token TOKEN` | Ändert es, wirksam nach einem Neustart |
| `/pi-web version`, `path` | Zeigt die Version an oder wo das Programm liegt |
| `/pi-web remote` | Dasselbe wie `/remote` |
