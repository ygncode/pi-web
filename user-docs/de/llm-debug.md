# Lass eine KI deine Installation reparieren

Wenn pi-web nicht funktioniert, kann pi oder ein anderer Coding-Agent auf diesem Computer oft herausfinden, woran es liegt. Gib ihm diese Nachricht:

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

Es muss ein Agent sein, der dort Befehle ausführen kann, zum Beispiel pi selbst. Eine Chat-Website kann nur raten.

## Hinweise für den Agenten

Der Benutzer hat pi-web mit `pi install npm:@ygncode/pi-web@beta` installiert. Das führt [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh) aus, unter Windows [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1), aber **nicht mit npm 12**, siehe unten. Sag dem Benutzer, was nicht stimmt und was du dagegen tun willst, und warte auf seine Zustimmung, bevor du etwas änderst. Gib niemals den Wert von `PI_WEB_TOKEN` oder von anderen Variablen in der Umgebungsdatei aus.

**Was zu einer funktionierenden Installation gehört**

- Das Programm: `~/.pi/agent/bin/pi-web`, oder `/usr/local/bin/pi-web` bei einer Installation ohne pi. `pi-web -version` gibt die Version aus.
- Eine Statusdatei, solange es läuft: `~/.pi/agent/pi-web/pi-web-state.json`, mit dem Port, der Prozess-ID und der Tailscale-Adresse.
- Eine Antwort auf `http://127.0.0.1:31415`. HTTP 401 ist in Ordnung: Es bedeutet, dass ein Token gesetzt ist. HTTP 403 mit „runs without a token“ auf der Tailscale-Adresse bedeutet, dass `PI_WEB_TOKEN` fehlt.
- Der Ordner `~/.pi/agent/sessions`. Ab beta.60 legt pi-web ihn an, wenn er fehlt; eine ältere Version bricht mit einem Fehler ab, bis pi ihn angelegt hat. Wenn `PI_CODING_AGENT_DIR` gesetzt ist, muss dieser Ordner existieren: pi-web legt ihn nicht an und bricht mit einem Fehler ab, der ihn nennt.
- Die Umgebungsdatei `~/.config/pi-web/env`, mit `PI_WEB_TOKEN` und einem `PATH`, der `pi` enthält.

**Mit npm 12 fehlt das Programm oder ist veraltet**

Prüfe `npm -v`. npm 12 führt das Installationsprogramm eines Pakets erst aus, wenn der Benutzer es genehmigt, obwohl pi „Installed“ meldet. Bitte den Benutzer, in pi in einem Terminal `/pi-web install` einzugeben. Das funktioniert ab beta.49, bewirkt in einer Browser-Sitzung nichts und fragt nach, bevor es ein älteres Programm ersetzt.

Bei einem Paket mit beta.48 oder älter genehmigen diese Befehle die jeweilige Version und führen ihr Installationsprogramm aus:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Sie starten pi-web neu, falls es läuft. Bei einer Installation mit `pi install -l` verwende den Ordner `.pi/npm` des Projekts. All das wurde nur unter Linux getestet.

**Wie es gestartet wird**

| System | Gestartet durch | Log |
|---|---|---|
| macOS | launchd, [com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | systemd-Benutzerdienst, [pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | Run-Schlüssel in der Registry, `~/.config/pi-web/pi-web-start.vbs` | Keines |

**Prüfungen, in dieser Reihenfolge**

1. Ist das Programm vorhanden, und hat es dieselbe Version wie das Paket? Wenn nicht, prüfe, ob npm 12 im Einsatz ist.
2. Läuft der Prozess, und was steht in den letzten Zeilen des Logs?
3. Gehört der Port zu pi-web oder zu einem anderen Programm?
4. Findet der Dienst `pi`? Vergleiche `PATH` in der Umgebungsdatei mit `command -v pi`.
5. Wenn nur andere Geräte keine Verbindung herstellen können: Funktioniert `tailscale status`, führt `tailscale serve status` den Port auf, und sind MagicDNS und HTTPS unter `https://login.tailscale.com/admin/dns` aktiviert? Unter Linux kann für `tailscale serve` der Befehl `sudo tailscale set --operator=$USER` nötig sein.
6. Wenn ein Modell fehlt: Stehen seine Zugangsdaten in einer Variablen, die nur in den eigenen Dateien der Shell gesetzt ist? Dann muss sie auch in der Umgebungsdatei stehen.

Ein Neustart von pi-web bricht die Ausführungen ab, die es gestartet hat. Wenn du selbst eine davon bist, sag dem Benutzer stattdessen, dass er pi-web mit `/pi-web restart` neu starten soll.

Lösungen findest du unter [Häufige Probleme beheben](troubleshooting.md), alle Pfade unter [Optionen, Variablen und Dateien](configuration.md).
