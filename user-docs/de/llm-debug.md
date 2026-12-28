# Lass eine KI deine Installation reparieren

Wenn pi-web nicht funktioniert, kann pi oder ein anderer Coding-Agent auf diesem Computer oft herausfinden, woran es liegt. Gib ihm diese Nachricht:

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

Es muss ein Agent sein, der dort Befehle ausführen kann, zum Beispiel pi selbst. Eine Chat-Website kann nur raten.

## Hinweise für den Agenten

Der Benutzer hat pi-web mit `pi install npm:@ygncode/pi-web@beta` installiert. Dabei wird [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh) ausgeführt, unter Windows [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1). Sag dem Benutzer, was nicht stimmt und was du dagegen tun willst, und warte auf seine Zustimmung, bevor du etwas änderst. Gib niemals den Wert von `PI_WEB_TOKEN` oder von anderen Variablen aus der Umgebungsdatei aus.

**Was eine funktionierende Installation hat**

- Das Programm: `~/.pi/agent/bin/pi-web`, oder `/usr/local/bin/pi-web` bei einer Installation ohne pi. `pi-web -version` gibt die Version aus.
- Eine Statusdatei, während es läuft: `~/.pi/agent/pi-web/pi-web-state.json`, mit dem Port, der Prozess-ID und der Tailscale-Adresse.
- Eine Antwort auf `http://127.0.0.1:31415`. HTTP 401 ist in Ordnung: Es bedeutet, dass ein Token gesetzt ist.
- Den Ordner `~/.pi/agent/sessions`. pi-web beendet sich mit einem Fehler, solange pi ihn nicht angelegt hat.
- Die Umgebungsdatei `~/.config/pi-web/env`, mit `PI_WEB_TOKEN` und einem `PATH`, der `pi` enthält.

**Wie es gestartet wird**

| System | Gestartet von | Log |
|---|---|---|
| macOS | launchd, [com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | systemd-Benutzerdienst, [pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | Run-Schlüssel, `~/.config/pi-web/pi-web-start.vbs` | Keines |

**Prüfungen, in dieser Reihenfolge**

1. Läuft der Prozess, und was steht in den letzten Zeilen des Logs?
2. Gehört der Port zu pi-web oder zu einem anderen Programm?
3. Findet der Dienst `pi`? Vergleiche `PATH` in der Umgebungsdatei mit `command -v pi`.
4. Wenn nur andere Geräte keine Verbindung bekommen: Funktioniert `tailscale status`, führt `tailscale serve status` den Port auf, und sind MagicDNS und HTTPS unter `https://login.tailscale.com/admin/dns` aktiviert? Unter Linux kann `tailscale serve` `sudo tailscale set --operator=$USER` erfordern.
5. Wenn ein Modell fehlt: Ist sein Login eine Variable, die nur in den eigenen Dateien der Shell steht? Dann muss sie auch in der Umgebungsdatei stehen.

Ein Neustart von pi-web beendet die Läufe, die es gestartet hat. Wenn du selbst einer davon bist, sag dem Benutzer, dass er stattdessen mit `/pi-web restart` neu starten soll.

[Häufige Probleme beheben](troubleshooting.md) enthält die Lösungen und [Optionen, Variablen und Dateien](configuration.md) alle Pfade.
