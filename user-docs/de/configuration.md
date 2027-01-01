# Optionen, Variablen und Dateien

Das meiste stellst du auf der Seite Settings ein. Hier steht, was du außerhalb davon festlegst.

## Befehlszeile

```bash
~/.pi/agent/bin/pi-web [options]
```

| Option | Standard | Was sie bewirkt |
|---|---|---|
| `-p PORT` | `31415` | Der Port, auf dem pi-web lauscht |
| `-host ADDRESS` | `127.0.0.1` | Die Adresse, auf der pi-web lauscht. Für alles außer diesem Computer ist ein Token nötig |
| `-o` | | Öffnet den Browser |
| `-headless` | | Liefert keine Webseiten aus, sondern nur, was [ein anderes pi-web](machines.md#turn-off-the-pages-of-a-machine) braucht |
| `-insecure` | | Erlaubt eine andere Adresse ohne Token. **Gefährlich**, nur für Tests. Funktioniert nur mit IP-Adressen und [Namen dieses Computers](remote-access.md#your-local-network) |
| `-version` | | Gibt die Version aus |

Es läuft immer nur ein pi-web gleichzeitig. Mit `-host` richtet pi-web Tailscale nicht ein.

[Vorschauen](preview.md) verwenden die Ports von 31420 bis 31519. Läuft pi-web auf einem anderen Port, beginnen sie 5 darüber.

### Den Port ändern

Bei dem pi-web, das bei der Anmeldung startet, steht der Port in der Datei, die es startet.

**Linux:** Führe `systemctl --user edit pi-web.service` aus, füge diese Zeilen ein und speichere. Gib dann in pi `/pi-web restart` ein.

```ini
[Service]
ExecStart=
ExecStart=%h/.pi/agent/bin/pi-web -p 31500
```

**macOS:** Ändere `31415` in `~/Library/LaunchAgents/com.pi-web.plist` und gib dann `/pi-web restart` ein. Eine neue Installation setzt den Wert zurück.

**Windows:** Dafür gibt es noch keine Einstellung.

## Umgebungsdatei

pi-web liest `~/.config/pi-web/env`, wenn es bei der Anmeldung startet, und gibt die Variablen an pi weiter. Auch das [Terminal](browser-terminal.md) bekommt sie, mit Ausnahme des Tokens. Jede Zeile hat die Form `NAME=value`, ohne `export`:

```text
PI_WEB_TOKEN=your-token
PI_WEB_HEADLESS=1
CLAUDE_CODE_OAUTH_TOKEN=your-provider-token
```

Gib nach einer Änderung in pi `/pi-web restart` ein. Ein pi-web, das du unter macOS oder Linux von Hand startest, liest diese Datei nicht. Es hat die Variablen des Terminals, aus dem du es startest.

| Variable | Was sie bewirkt |
|---|---|
| `PI_WEB_TOKEN` | Das Zugriffstoken. Ohne Token antwortet pi-web nur auf diesem Computer und lehnt alles ab, was über Tailscale oder einen Proxy kommt |
| `PI_WEB_HEADLESS` | `1` entspricht `-headless` |
| `PI_CODING_AGENT_DIR` | Wo pi seine Daten ablegt, falls nicht in `~/.pi/agent` |
| `PATH` | Wo `pi`, `git` und `gh` zu finden sind. Das Installationsprogramm speichert den Wert, den du bei der Installation hattest |

pi-web sucht Sitzungen im Ordner `sessions` im Datenordner von pi. Wenn du nur die Sitzungen mit `PI_CODING_AGENT_SESSION_DIR` oder `--session-dir` verschoben hast, findet pi-web sie nicht.

Für das Installationsprogramm legt `PI_WEB_INSTALL_DIR` fest, in welchen Ordner das Programm kommt.

## Dateien

| Pfad | Was darin steht |
|---|---|
| `~/.pi/agent/sessions/` | Deine Sitzungen. pi schreibt sie, pi-web ergänzt Namen und Labels |
| `~/.pi/agent/archives/` | Archivierte Sitzungen |
| `~/.pi/agent/pi-web.sqlite` | Einstellungen, Zeitpläne, Notizen, Anmerkungen und Nachrichten in der Warteschlange |
| `~/.pi/agent/pi-web/themes/` | Deine Designs |
| `~/.pi/agent/pi-web/machines.json` | Deine anderen Rechner und ihre Tokens |
| `~/.pi/agent/pi-web/session-key` | Der Schlüssel, mit dem deine Browser angemeldet bleiben. Ohne ihn müssen sich alle neu anmelden |
| `~/.pi/agent/pi-web/remote.json` | Der Schlüssel für die [Website piremotecontrol](remote-access.md#the-piremotecontrol-website), falls du diesen Computer damit verbunden hast. Halte ihn geheim |
| `~/.pi/agent/pi-web/previews.json` | Deine [Vorschauen](preview.md) |
| `~/.pi/agent/pi-web/pi-web-state.json` | Port und Adresse des laufenden pi-web |
| `~/.pi/agent/bin/pi-web` | Das Programm |
| `~/.config/pi-web/env` | Die Variablen von oben |

Kopiere für ein Backup `~/.pi/agent` und `~/.config/pi-web`. Darin stehen deine Tokens und Zugangsdaten, bewahre die Kopie also sicher auf.

## Grenzen

| Was | Grenze |
|---|---|
| Ein Bild | 10 MB |
| Eine Nachricht mit ihren Bildern | 32 MB |
| Bilder in der Warteschlange einer Sitzung | Etwa 48 MB |
| Nicht gesendete Nachrichten, die ein Browser aufbewahrt | Die 50 neuesten, bis zu 30 Tage lang |
| Gleichzeitig geöffnete Terminals | 8 |
| Eine Datei im [Tab „Dateien“](follow-work.md#look-through-the-files-of-a-project) | 1 MB Text |
| Eine Anfrage, [einen Diff zu erklären](review-changes.md#ask-for-an-explanation) | Etwa 24 KB |
| Untätiger pi-Prozess einer Sitzung | Endet nach 10 Minuten und startet mit der nächsten Nachricht wieder |
