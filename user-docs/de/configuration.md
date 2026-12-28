# Optionen, Variablen und Dateien

Das meiste stellst du auf der Einstellungsseite ein. Auf dieser Seite steht, was außerhalb davon eingestellt wird.

## Kommandozeile

```bash
~/.pi/agent/bin/pi-web [options]
```

| Option | Standard | Wirkung |
|---|---|---|
| `-p PORT` | `31415` | Der Port, auf dem pi-web lauscht |
| `-host ADDRESS` | `127.0.0.1` | Die Adresse, auf der pi-web lauscht. Für alles außer diesem Computer ist ein Token nötig |
| `-o` | | Öffnet den Browser |
| `-headless` | | Liefert keine Webseiten aus, nur das, was [ein anderes pi-web](machines.md#turn-off-the-pages-of-a-machine) braucht |
| `-insecure` | | Erlaubt eine andere Adresse ohne Token. **Gefährlich**, nur für Tests |
| `-version` | | Gibt die Version aus |

Es läuft immer nur ein pi-web gleichzeitig. Mit `-host` richtet pi-web Tailscale nicht ein.

### Den Port ändern

Bei dem pi-web, das bei der Anmeldung startet, steht der Port in der Datei, die es startet.

**Linux:** Führe `systemctl --user edit pi-web.service` aus, gib diese Zeilen ein und speichere. Gib danach in pi `/pi-web restart` ein.

```ini
[Service]
ExecStart=
ExecStart=%h/.pi/agent/bin/pi-web -p 31500
```

**macOS:** Ändere `31415` in `~/Library/LaunchAgents/com.pi-web.plist` und gib dann `/pi-web restart` ein. Eine Neuinstallation setzt den Wert zurück.

**Windows:** Dafür gibt es noch keine Einstellung.

## Umgebungsdatei

pi-web liest `~/.config/pi-web/env`, wenn es bei der Anmeldung startet, und gibt die Variablen an pi weiter. Jede Zeile hat die Form `NAME=value`, ohne `export`:

```text
PI_WEB_TOKEN=your-token
PI_WEB_HEADLESS=1
CLAUDE_CODE_OAUTH_TOKEN=your-provider-token
```

Gib nach einer Änderung in pi `/pi-web restart` ein. Ein pi-web, das du unter macOS oder Linux von Hand startest, liest diese Datei nicht. Es hat die Variablen des Terminals, aus dem du es startest.

| Variable | Wirkung |
|---|---|
| `PI_WEB_TOKEN` | Das Zugriffstoken. Ohne Token antwortet pi-web nur auf diesem Computer |
| `PI_WEB_HEADLESS` | `1` entspricht `-headless` |
| `PI_CODING_AGENT_DIR` | Wo pi seine Daten speichert, falls nicht in `~/.pi/agent` |
| `PATH` | Wo `pi`, `git` und `gh` zu finden sind. Das Installationsprogramm speichert den Wert, den du hattest |

pi-web sucht Sitzungen im Ordner `sessions` im Datenordner von pi. Wenn du nur die Sitzungen verschoben hast, mit `PI_CODING_AGENT_SESSION_DIR` oder `--session-dir`, findet pi-web sie nicht.

Für das Installationsprogramm legt `PI_WEB_INSTALL_DIR` fest, in welchen Ordner das Programm kommt.

## Dateien

| Pfad | Inhalt |
|---|---|
| `~/.pi/agent/sessions/` | Deine Sitzungen. pi schreibt sie; pi-web ergänzt Namen und Labels |
| `~/.pi/agent/archives/` | Archivierte Sitzungen |
| `~/.pi/agent/pi-web.sqlite` | Einstellungen, Zeitpläne, Notizen, Anmerkungen und Nachrichten in der Warteschlange |
| `~/.pi/agent/pi-web/themes/` | Deine Designs |
| `~/.pi/agent/pi-web/machines.json` | Deine anderen Rechner und ihre Token |
| `~/.pi/agent/pi-web/pi-web-state.json` | Port und Adresse des laufenden pi-web |
| `~/.pi/agent/bin/pi-web` | Das Programm |
| `~/.config/pi-web/env` | Die Variablen von oben |

Für ein Backup kopierst du `~/.pi/agent` und `~/.config/pi-web`. Sie enthalten deine Token und Anmeldedaten, also bewahre die Kopie sicher auf.

## Grenzen

| Was | Grenze |
|---|---|
| Ein Bild | 10 MB |
| Eine Nachricht mit ihren Bildern | 32 MB |
| Bilder, die in der Warteschlange einer Sitzung warten | Etwa 48 MB |
| Untätiger pi-Prozess einer Sitzung | Endet nach 10 Minuten und startet mit der nächsten Nachricht wieder |
