# Lass eine KI deine Installation reparieren

Wenn pi-web nicht funktioniert, kann pi oder ein anderer Coding-Agent auf diesem Rechner oft herausfinden, woran es liegt. Gib ihm diese Nachricht:

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

Es muss ein Agent sein, der dort Befehle ausführen kann, zum Beispiel pi selbst. Eine Chat-Website kann nur raten.

## Hinweise für den Agenten

Der Nutzer hat pi-web mit `pi install npm:@ygncode/pi-web@beta` installiert. Das führt [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh) aus, unter Windows [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1), **aber nicht mit npm 12**, siehe unten. Sag dem Nutzer, was nicht stimmt und was du dagegen tun willst, und warte auf sein Einverständnis, bevor du etwas änderst. Gib niemals den Wert von `PI_WEB_TOKEN` oder anderer Variablen aus der Umgebungsdatei aus.

**Was eine funktionierende Installation hat**

- Das Programm: `~/.pi/agent/bin/pi-web`, oder `/usr/local/bin/pi-web` bei einer Installation ohne pi. `pi-web -version` gibt die Version aus.
- Eine Statusdatei, solange es läuft: `~/.pi/agent/pi-web/pi-web-state.json`, mit dem Port, der Prozess-ID und der Tailscale-Adresse.
- Eine Antwort auf `http://127.0.0.1:31415`. HTTP 401 ist in Ordnung: Es bedeutet, dass ein Token gesetzt ist.
- Den Ordner `~/.pi/agent/sessions`. pi-web beendet sich mit einem Fehler, bis pi ihn angelegt hat.
- Die Umgebungsdatei `~/.config/pi-web/env`, mit `PI_WEB_TOKEN` und einem `PATH`, der `pi` enthält.

**Bei npm 12 fehlt das Programm oder ist veraltet**

Prüfe `npm -v`. npm 12 führt das Installationsskript eines Pakets erst aus, wenn der Nutzer es freigegeben hat, auch wenn pi „Installed“ meldet. Bitte den Nutzer, in einem Terminal in pi `/pi-web install` einzugeben. Das funktioniert ab beta.49, bewirkt in einer Browser-Sitzung nichts und fragt nach, bevor es ein älteres Programm ersetzt.

Bei einem Paket ab beta.48 oder älter geben diese Befehle diese Version frei und führen ihr Installationsskript aus:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Sie starten pi-web neu, falls es läuft. Bei einer Installation mit `pi install -l` verwende den Ordner `.pi/npm` des Projekts. Das alles wurde nur unter Linux getestet.

**Wie es gestartet wird**

| System | Gestartet durch | Log |
|---|---|---|
| macOS | launchd, [com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | systemd-Benutzerdienst, [pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | Run-Schlüssel der Registry, `~/.config/pi-web/pi-web-start.vbs` | Keines |

**Prüfungen, in dieser Reihenfolge**

1. Ist das Programm da, und hat es die Version des Pakets? Wenn nicht, prüfe auf npm 12.
2. Läuft der Prozess, und wie lauten die letzten Zeilen des Logs?
3. Gehört der Port zu pi-web oder zu einem anderen Programm?
4. Findet der Dienst `pi`? Vergleiche `PATH` in der Umgebungsdatei mit `command -v pi`.
5. Wenn nur andere Geräte keine Verbindung bekommen: Funktioniert `tailscale status`, listet `tailscale serve status` den Port auf, und sind MagicDNS und HTTPS unter `https://login.tailscale.com/admin/dns` aktiviert? Unter Linux kann `tailscale serve` den Befehl `sudo tailscale set --operator=$USER` brauchen.
6. Wenn ein Modell fehlt: Ist sein Zugang (Key oder Token) eine Variable, die nur in den eigenen Dateien der Shell steht? Dann muss sie zusätzlich in der Umgebungsdatei stehen.

Ein Neustart von pi-web beendet die Durchläufe, die es gestartet hat. Wenn du selbst einer davon bist, sag dem Nutzer, er soll pi-web stattdessen mit `/pi-web restart` neu starten.

[Häufige Probleme beheben](troubleshooting.md) enthält die Lösungen, [Optionen, Variablen und Dateien](configuration.md) alle Pfade.
