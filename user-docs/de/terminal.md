# Zwischen Terminal und Browser wechseln

pi-web und pi im Terminal verwenden dieselben Sitzungsdateien. Du kannst in einem von beiden anfangen und im anderen weitermachen.

## Vom Terminal zum Browser

Gib in pi einen dieser Befehle ein:

| Befehl | Was er macht |
|---|---|
| `/web` | Öffnet diese Sitzung im Browser. Über SSH zeigt er stattdessen die Adresse an |
| `/remote` | Zeigt einen Code zum Scannen, um diese Sitzung auf [deinem Handy](phone.md) zu öffnen |

Oder öffne pi-web und wähle die Sitzung in der Seitenleiste. Neue Nachrichten aus dem Terminal siehst du, sobald sie ankommen.

## Vom Browser zum Terminal

Wähle im Sitzungsmenü (**⋯**) **Im Terminal fortsetzen**. Das kopiert einen Befehl wie diesen, mit der ID der Sitzung:

```bash
pi --session 019e3ac3-0c51-75d2-a0bc-eea64c863983
```

Führe ihn im Projektordner auf dem Rechner aus, auf dem die Sitzung liegt.

## Dieselbe Sitzung in beiden

Du kannst eine Sitzung an beiden Orten offen lassen:

- Wenn pi-web einen Lauf ausführt, zeigt das Terminal die Antwort über dem Eingabefeld an, während sie geschrieben wird. Danach gehören die Nachrichten auch zur Terminal-Sitzung.
- Wenn das Terminal einen Lauf ausführt, zeigt pi-web den Fortschritt an. Eine Nachricht, die du im Browser sendest, wartet in der Warteschlange, bis dieser Lauf beendet ist.
- Wenn du im Terminal eine Nachricht sendest, während pi-web antwortet, behält pi deinen Text im Editor und bittet dich zu warten. So überschreiben sich die beiden nicht gegenseitig.

`/refresh` in pi lädt Nachrichten aus dem Browser von Hand, falls du das einmal brauchst.

Um die Live-Antwort im Terminal auszuschalten, nutze **Einstellungen → Weitere Rechneroptionen → pi-web-Läufe live im Terminal anzeigen** oder starte pi mit `--no-pi-web-live`.

## pi-web von pi aus verwalten

`/pi-web` zeigt, ob pi-web läuft, und nennt die Adressen. Es hat diese Unterbefehle:

| Befehl | Was er macht |
|---|---|
| `/pi-web status` | Zeigt den Status und die Adressen, mit dem Token |
| `/pi-web start`, `stop`, `restart` | Startet, stoppt oder startet pi-web neu |
| `/pi-web install` | Installiert das Programm, falls npm es nicht installiert hat oder falls es älter als das Paket ist. [Wann du das brauchst](install.md#with-npm-12) |
| `/pi-web update` | Installiert die neueste Version und startet neu |
| `/pi-web uninstall` | Fragt zuerst nach und entfernt dann pi-web. [Was erhalten bleibt](install.md#uninstall) |
| `/pi-web token` | Zeigt den Zugriffstoken |
| `/pi-web set-token TOKEN` | Ändert ihn, nach einem Neustart |
| `/pi-web version`, `path` | Zeigt die Version oder den Speicherort des Programms |
| `/pi-web remote` | Dasselbe wie `/remote` |
