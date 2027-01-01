# pi-web von pi steuern lassen

pi kann pi-web für dich bedienen. Sag in einer beliebigen Sitzung, was du möchtest:

- „Starte eine Sitzung in ~/blog und lass sie den Beitrag für diese Woche entwerfen.“
- „Lege einen Zeitplan für 2 Uhr nachts Singapur-Zeit an, der das Backup prüft.“
- „Benenne diese Sitzung in Posteingang sortieren um.“
- „Was läuft gerade auf allen meinen Rechnern?“
- „Wie ausgelastet sind meine Rechner?“
- „Schreib das in die Notizen.“

Das funktioniert über einen Skill, der im [pi-Paket](install.md) enthalten ist. Wenn pi nicht von selbst darauf kommt, beginne deine Nachricht mit `/skill:pi-web`.

## Das Kommandozeilenwerkzeug

Der Skill verwendet `pi-web-ctl`, und auch deine eigenen Skripte können es nutzen. Es braucht Python 3 und ein laufendes pi-web. Es liegt in `~/.pi/agent/bin`. pi kennt diesen Ordner, dein Terminal aber vielleicht nicht. Füge den Ordner für dieses Terminal hinzu oder schreib die Zeile in `~/.bashrc` oder `~/.zshrc`:

```bash
export PATH="$HOME/.pi/agent/bin:$PATH"
```

Danach:

```bash
pi-web-ctl --help
pi-web-ctl session --help
pi-web-ctl session send --help
```

Die Ausgabe ist JSON, sofern die Hilfe nichts anderes angibt.

### Sitzungen

```bash
pi-web-ctl session list --limit 5
pi-web-ctl session new --project ~/code/blog --message "Draft this week's post"
pi-web-ctl session send "blog post" --message "Make it shorter" --wait
pi-web-ctl session read "blog post" --last 4
```

Du kannst eine Sitzung über ihren Titel oder einen Teil davon angeben, über ihre ID oder deren erste Zeichen oder, innerhalb von pi, als `current`. Passen mehrere, bekommst du eine Liste zur Auswahl.

Wie Sitzungen zusammenarbeiten und wie eine die anderen steuert, steht auf einer eigenen Seite: [Sitzung steuert Sitzungen](manage-sessions.md).

`--wait` wartet auf die Antwort und gibt sie aus. `--queue` sendet die Nachricht, sobald der aktuelle Durchlauf beendet ist.

### Zeitpläne

```bash
pi-web-ctl schedule create --name "Morning brief" --daily --hour 7 --timezone Europe/Berlin \
  --project ~/assistant --instructions "Read tasks.md and tell me what matters today."
pi-web-ctl schedule run "Morning brief"
pi-web-ctl schedule runs "Morning brief"
```

### Einstellungen, Designs und Notizen

```bash
pi-web-ctl settings get
pi-web-ctl settings set theme nord
pi-web-ctl theme add forest --file forest.css --use
pi-web-ctl notes append --text "Ask Sam about the logo"
```

### Andere Rechner

Mit `--machine NAME` führst du einen Befehl auf einem [deiner anderen Rechner](machines.md) aus. `--machine all` funktioniert bei `session list` und `project list`.

```bash
pi-web-ctl machine list
pi-web-ctl session list --machine homelab
pi-web-ctl project list --machine all
pi-web-ctl machine usage all
```

`machine usage` zeigt CPU, Arbeitsspeicher und freien Speicherplatz. Gib den Namen eines Rechners an oder `all`. Ohne Namen ist dieser Computer gemeint.

## Wann es vorher nachfragt

Um eine Sitzung, ein Projekt oder ein Design zu löschen, einen Rechner zu entfernen oder pi-web zu aktualisieren oder neu zu starten, ist `--yes` nötig. Beim Löschen eines Zeitplans oder eines Kommentars ist es nicht nötig. Mit `--machine` wird ein Update abgelehnt, solange dort Sitzungen laufen oder Terminals offen sind. Der Befehl listet sie auf, und du stimmst beidem einzeln zu: mit `--stop-sessions` und `--end-terminals`. Der Skill weist pi an, `--yes` nur zu verwenden, nachdem du genau dieser Aktion zugestimmt hast.

pi kann weiterhin alles tun, was seine Werkzeuge erlauben. `--yes` schützt vor Versehen, nicht vor jemandem, der Zugriff auf deinen Computer hat.

## Beliebige andere Endpunkte

`pi-web-ctl api` ruft die HTTP-API direkt mit deinem Token auf:

```bash
pi-web-ctl api GET /api/version
```

Die [Liste der Endpunkte](https://github.com/ygncode/pi-web/blob/main/docs/architecture/backend.md#http-handler-map) ist Teil der Dokumentation für Entwickler. Sie kann sich von Version zu Version ändern.
