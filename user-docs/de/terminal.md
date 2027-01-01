# Zwischen Terminal und Browser wechseln

pi-web und pi im Terminal verwenden dieselben Sitzungsdateien. Du kannst im einen anfangen und im anderen weitermachen.

> Du suchst eine Shell in pi-web? Siehe [Terminal im Browser nutzen](browser-terminal.md).

## Vom Terminal in den Browser

Gib in pi einen dieser Befehle ein:

| Befehl | Was er macht |
|---|---|
| `/web` | Öffnet diese Sitzung im Browser. Über SSH zeigt er stattdessen die Adresse an |
| `/remote` | Zeigt einen Code zum Scannen an, mit dem du diese Sitzung auf [deinem Handy](phone.md) öffnest |

Oder öffne pi-web und wähle die Sitzung in der Seitenleiste. Neue Nachrichten aus dem Terminal siehst du, sobald sie eintreffen.

## Vom Browser ins Terminal

Wähle **Im Terminal fortsetzen** im Sitzungsmenü (**⋯**). Damit kopierst du einen Befehl wie diesen, mit der ID der Sitzung:

```bash
pi --session 019e3ac3-0c51-75d2-a0bc-eea64c863983
```

Führe ihn auf dem Rechner aus, auf dem die Sitzung liegt, und zwar im Projektordner.

## Dieselbe Sitzung an beiden Orten

Du kannst eine Sitzung an beiden Orten geöffnet lassen:

- Wenn pi-web sie ausführt, zeigt das Terminal die Antwort über dem Eingabefeld an, während sie geschrieben wird. Danach gehören die Nachrichten auch zur Sitzung im Terminal.
- Wenn das Terminal sie ausführt, zeigt pi-web den Fortschritt an. Eine Nachricht, die du vom Browser aus sendest, wartet in der Warteschlange, bis dieser Lauf beendet ist.
- Wenn du im Terminal eine Nachricht sendest, während pi-web gerade antwortet, behält pi deinen Text im Editor und bittet dich zu warten. So überschreiben sich die beiden nicht gegenseitig.

`/refresh` in pi lädt Nachrichten aus dem Browser von Hand, falls du das einmal brauchst.

Um die Live-Antwort im Terminal auszuschalten, nutze **Einstellungen → Weitere Rechneroptionen → pi-web-Läufe live im Terminal anzeigen** oder starte pi mit `--no-pi-web-live`.

## pi-web von pi aus verwalten

`/pi-web` zeigt an, ob pi-web läuft und unter welchen Adressen. Es gibt diese Unterbefehle:

| Befehl | Was er macht |
|---|---|
| `/pi-web status` | Zeigt den Status und die Adressen an, mit dem Token |
| `/pi-web start`, `stop`, `restart` | Startet, stoppt oder startet pi-web neu |
| `/pi-web install` | Installiert das Programm, wenn npm das nicht getan hat oder wenn es älter ist als das Paket. [Wann du das brauchst](install.md#with-npm-12) |
| `/pi-web update` | Installiert die neueste Version und startet neu, ohne vorher zu fragen |
| `/pi-web uninstall` | Fragt zuerst nach und entfernt dann pi-web. [Was erhalten bleibt](install.md#uninstall) |
| `/pi-web token` | Zeigt das Zugriffstoken an |
| `/pi-web set-token TOKEN` | Ändert es, wirksam nach einem Neustart |
| `/pi-web version`, `path` | Zeigt die Version an oder wo das Programm liegt |
| `/pi-web remote` | Dasselbe wie `/remote` |
