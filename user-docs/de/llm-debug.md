# Lass eine KI deine Installation reparieren

Wenn pi-web nicht funktioniert, kann pi oder ein anderer Coding-Agent auf diesem Computer oft herausfinden, warum. Gib ihm diese Nachricht:

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

Es muss ein Agent sein, der dort Befehle ausführen kann, zum Beispiel pi selbst. Eine Chat-Website kann nur raten.

## Hinweise für den Agenten

Der Benutzer hat pi-web mit `pi install npm:@ygncode/pi-web@beta` installiert. Dabei läuft [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh), unter Windows [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1), aber **nicht mit npm 12**, siehe unten. Sag dem Benutzer, was nicht stimmt und was du dagegen tun willst, und warte auf seine Zustimmung, bevor du etwas änderst. Gib niemals den Wert von `PI_WEB_TOKEN` oder von anderen Variablen in der Umgebungsdatei aus.

**Was eine funktionierende Installation hat**

- Das Programm: `~/.pi/agent/bin/pi-web`, oder `/usr/local/bin/pi-web`, wenn das Installationsskript es vor Januar 2027 dort abgelegt hat. `pi-web -version` zeigt seine Version an.
- Eine Statusdatei, während es läuft: `~/.pi/agent/pi-web/pi-web-state.json`, mit dem Port, der Prozess-ID und der Tailscale-Adresse.
- Eine Antwort auf `http://127.0.0.1:31415`. HTTP 401 ist in Ordnung: Es bedeutet, dass ein Token gesetzt ist. HTTP 403 mit „runs without a token“ auf der Tailscale-Adresse bedeutet, dass `PI_WEB_TOKEN` fehlt.
- Den Ordner `~/.pi/agent/sessions`. Ab beta.60 legt pi-web ihn an, wenn er fehlt; eine ältere Version beendet sich mit einem Fehler, bis pi ihn angelegt hat. Wenn `PI_CODING_AGENT_DIR` gesetzt ist, muss dieser Ordner existieren: pi-web legt ihn nicht an und beendet sich mit einem Fehler, der ihn nennt.
- Die Umgebungsdatei `~/.config/pi-web/env`, mit `PI_WEB_TOKEN` und einem `PATH`, der `pi` enthält.

**Mit npm 12 fehlt das Programm oder ist veraltet**

Prüfe `npm -v`. npm 12 führt das Installationsprogramm eines Pakets erst aus, wenn der Benutzer es erlaubt, obwohl pi „Installed“ meldet. Bitte den Benutzer, in einem Terminal in pi `/pi-web install` einzugeben. Das funktioniert ab beta.49, bewirkt in einer Browsersitzung nichts und fragt nach, bevor es ein älteres Programm ersetzt.

Bei einem Paket mit beta.48 oder älter erlauben diese Befehle die Installation dieser Version und führen ihr Installationsprogramm aus:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Sie starten pi-web neu, falls es läuft. Bei einer Installation mit `pi install -l` nimm den Ordner `.pi/npm` des Projekts. All das wurde nur unter Linux getestet.

**Wie es gestartet wird**

| System | Gestartet von | Log |
|---|---|---|
| macOS | launchd, [com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | systemd-Benutzerdienst, [pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | Run-Schlüssel der Registry, `~/.config/pi-web/pi-web-start.vbs` | Keines |

**Prüfungen, in dieser Reihenfolge**

1. Ist das Programm vorhanden, und hat es die Version des Pakets? Wenn nicht, prüfe, ob npm 12 im Einsatz ist.
2. Läuft der Prozess, und was steht in den letzten Zeilen des Logs?
3. Gehört der Port zu pi-web oder zu einem anderen Programm?
4. Kann der Dienst `pi` finden? Vergleiche `PATH` in der Umgebungsdatei mit `command -v pi`.
5. Wenn nur andere Geräte keine Verbindung bekommen: Funktioniert `tailscale status`, führt `tailscale serve status` den Port auf, und sind MagicDNS und HTTPS unter `https://login.tailscale.com/admin/dns` aktiviert? Unter Linux kann `tailscale serve` ein `sudo tailscale set --operator=$USER` erfordern.
6. Wenn ein Modell fehlt: Sind seine Zugangsdaten eine Variable, die nur in den Konfigurationsdateien der Shell steht? Dann muss sie auch in der Umgebungsdatei stehen.

Ein Neustart von pi-web bricht die Ausführungen ab, die pi-web gestartet hat. Wenn du selbst eine davon bist, bitte stattdessen den Benutzer, pi-web mit `/pi-web restart` neu zu starten.

[Häufige Probleme beheben](troubleshooting.md) enthält die Lösungen, und [Optionen, Variablen und Dateien](configuration.md) alle Pfade.
