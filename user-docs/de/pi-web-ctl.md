# pi pi-web steuern lassen

pi kann pi-web für dich bedienen. Sag in einer beliebigen Sitzung, was du möchtest:

- "Starte eine Sitzung in ~/blog und bitte sie, den Beitrag für diese Woche zu entwerfen."
- "Füge einen Zeitplan um 2 Uhr nachts Singapur-Zeit hinzu, der das Backup prüft."
- "Benenne diese Sitzung in Posteingang sortieren um."
- "Was läuft gerade auf all meinen Rechnern?"
- "Schreib das in die Notizen."

Das funktioniert über einen Skill, der im [pi-Paket](install.md) enthalten ist. Wenn pi nicht von selbst darauf kommt, beginne deine Nachricht mit `/skill:pi-web`.

## Das Kommandozeilenwerkzeug

Der Skill nutzt `pi-web-ctl`, und deine eigenen Skripte können es auch verwenden. Es braucht Python 3 und ein laufendes pi-web. Es liegt in `~/.pi/agent/bin`. pi kennt diesen Ordner, dein Terminal aber vielleicht nicht. Füge den Ordner für dieses Terminal hinzu oder trage die Zeile in `~/.bashrc` oder `~/.zshrc` ein:

```bash
export PATH="$HOME/.pi/agent/bin:$PATH"
```

Dann:

```bash
pi-web-ctl --help
pi-web-ctl session --help
pi-web-ctl session send --help
```

Die Ausgabe ist JSON, außer wo die Hilfe etwas anderes sagt.

### Sitzungen

```bash
pi-web-ctl session list --limit 5
pi-web-ctl session new --project ~/code/blog --message "Draft this week's post"
pi-web-ctl session send "blog post" --message "Make it shorter" --wait
pi-web-ctl session read "blog post" --last 4
```

Du kannst eine Sitzung über ihren Titel oder einen Teil davon angeben, über ihre ID oder die ersten Zeichen der ID, oder von innerhalb von pi als `current`. Passen mehrere, bekommst du eine Liste zur Auswahl.

Wie Sitzungen zusammenarbeiten und wie eine die anderen steuert, steht auf einer eigenen Seite: [Eine Sitzung steuert andere](manage-sessions.md).

`--wait` wartet auf die Antwort und gibt sie aus. `--queue` sendet die Nachricht, wenn der aktuelle Lauf beendet ist.

### Zeitpläne

```bash
pi-web-ctl schedule create --name "Morning brief" --daily --hour 7 --timezone Europe/Berlin \
  --project ~/assistant --instructions "Read tasks.md and tell me what matters today."
pi-web-ctl schedule run "Morning brief"
pi-web-ctl schedule runs "Morning brief"
```

### Einstellungen, Themes und Notizen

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
```

## Wann vorher nachgefragt wird

Das Löschen einer Sitzung, eines Projekts oder eines Themes, das Entfernen eines Rechners sowie das Aktualisieren oder Neustarten von pi-web erfordern `--yes`. Das Löschen eines Zeitplans oder eines Kommentars nicht. Der Skill weist pi an, es nur zu verwenden, nachdem du genau dieser Aktion zugestimmt hast.

pi kann trotzdem alles tun, was seine Werkzeuge erlauben. `--yes` schützt vor Fehlern, nicht vor jemandem, der Zugriff auf deinen Computer hat.

## Alle anderen Endpunkte

`pi-web-ctl api` ruft die HTTP-API direkt auf, mit deinem Token:

```bash
pi-web-ctl api GET /api/version
```

Die [Liste der Endpunkte](https://github.com/ygncode/pi-web/blob/main/docs/architecture/backend.md#http-handler-map) gehört zur Dokumentation für Entwickler. Sie kann sich von Version zu Version ändern.
