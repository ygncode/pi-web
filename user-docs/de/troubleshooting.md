# Häufige Probleme beheben

Starte mit diesem Befehl in pi. Er zeigt, ob pi-web läuft, und die Adressen:

```text
/pi-web status
```

Oft steht die Ursache im Log:

| System | Log |
|---|---|
| macOS | `/tmp/pi-web.error.log` und `/tmp/pi-web.log` |
| Linux | `journalctl --user -u pi-web.service -n 50` |
| Linux, eingerichtet mit dem Befehl der [Website piremotecontrol](remote-access.md#the-piremotecontrol-website) | `journalctl --user -u pi-remote-control.service -n 50` |
| Windows | Keines. Starte `~/.pi/agent/bin/pi-web.exe` in einem Terminal, um die Meldungen zu sehen |

Meldet pi oder eine seiner Erweiterungen einen Fehler, steht im Log nur, was fehlgeschlagen ist, nicht die Fehlermeldung selbst, weil sie einen Schlüssel enthalten kann. Die Meldung findest du in der Sitzung in pi-web, oder du startest pi in einem Terminal im Ordner der Sitzung.

## Die Seite öffnet sich nicht

- **pi-web läuft nicht:** Gib `/pi-web start` ein.
- **„sessions directory not found“:** Das ist beta.59 oder älter, und pi hat auf diesem Rechner noch keine Sitzung gespeichert. Aktualisiere pi-web, oder starte `pi`, sende eine Nachricht und starte pi-web erneut.
- **„PI_CODING_AGENT_DIR is …, which is not a folder that pi-web can use“:** Den Ordner aus dieser Einstellung gibt es nicht. Stimmt die Einstellung, starte pi einmal damit oder lege den Ordner an. Andernfalls korrigiere sie in `~/.config/pi-web/env`. Schreib dort den vollständigen Pfad hin, ohne `~`. Starte dann pi-web erneut.
- **Das Installationsprogramm meldet „is installed, but it does not answer yet“:** Das Programm ist da, aber pi-web hat nicht geantwortet, während das Installationsprogramm darauf gewartet hat. Öffne die Seite noch einmal. Öffnet sie sich immer noch nicht, sieh in das Log oben. Führe unter Windows den Befehl aus, den das Installationsprogramm anzeigt: Dann siehst du die Meldungen in diesem Fenster.
- **Das Installationsprogramm meldet „nothing starts it on this computer“:** Auf diesem Linux läuft kein systemd für deinen Benutzer. Starte pi-web mit dem Befehl, den das Installationsprogramm anzeigt. Beim Anmelden startet es nicht von selbst wieder.
- **Ein anderes Programm belegt Port 31415:** [Ändere den Port](configuration.md#change-the-port).

## Es wird nach einem Token gefragt

Gib in pi `/pi-web token` ein und trage ein, was angezeigt wird. Das Installationsprogramm erstellt ein Token, damit sich andere Geräte verbinden können.

## „This pi-web runs without a token“

Du hast pi-web über Tailscale oder einen Proxy geöffnet, aber es hat kein Token. Gib in pi auf diesem Rechner `/pi-web set-token` mit einem eigenen langen, zufälligen Text ein und danach `/pi-web restart`.

## „pi-web does not know this address“

pi-web läuft ohne Token, und du hast es über einen Namen geöffnet, den es nicht kennt, etwa `mini.lan`. Mit `--insecure` verwendest du die IP-Adresse des Rechners. Ohne diese Option öffne `http://localhost:31415` auf dem Rechner selbst. Um einen beliebigen Namen zu verwenden, setze ein Token, wie oben beschrieben.

## Hinter einem Proxy werden Nachrichten nicht gesendet

pi-web öffnet sich, lehnt aber das eingegebene Token, Nachrichten, `!`-Befehle, neue Sitzungen und geänderte Einstellungen ab. Auch die Modellliste und Git können fehlschlagen. Dein Proxy muss die Adresse weitergeben, unter der er aufgerufen wurde: den `Host`-Header, mit Port. In nginx ist das `proxy_set_header Host $http_host;`.

## Eine Katze verdeckt die Seite

Das ist der Katzen-Wächter, der dich daran erinnert, Pausen zu machen und zu schlafen. pi arbeitet weiter. Unter **Einstellungen → Katzen-Wächter** kannst du ihn ausschalten oder die Zeiten ändern. Die Katze verdeckt nur Sitzungen, du kannst also `http://127.0.0.1:31415/settings?section=catGatekeeper` direkt öffnen. Oder führe aus:

```bash
~/.pi/agent/bin/pi-web-ctl settings set cat off
```

## Mein Handy kann die Adresse nicht öffnen

1. Ist Tailscale auf beiden Geräten eingeschaltet und verbunden?
2. Führe auf dem Rechner `tailscale serve status` in einem Terminal aus. Ist Port 31415 aufgeführt? Falls nicht, gib in pi `/pi-web restart` ein und sieh noch einmal nach. Die Adresse in `/pi-web status` allein beweist nicht, dass sie funktioniert.
3. Immer noch nicht da? Prüfe, ob MagicDNS und HTTPS in den [Tailscale-Einstellungen](https://login.tailscale.com/admin/dns) aktiviert sind.
4. Führe unter Linux einmal `sudo tailscale set --operator=$USER` aus und starte pi-web neu.
5. Ist der Rechner wach?

## Benachrichtigungen kommen nicht an

- Ist **Einstellungen → Benachrichtigungen** eingeschaltet, und hast du Benachrichtigungen im Browser erlaubt?
- Ein Handy braucht die HTTPS-Adresse von Tailscale. Auf einem iPhone oder iPad muss pi-web außerdem auf dem Home-Bildschirm liegen.
- Solange du die Sitzung ansiehst, die fertig geworden ist, hörst du einen Ton, bekommst aber keine Benachrichtigung. Überall sonst in pi-web bekommst du die Benachrichtigung.
- Eine Benachrichtigung ohne Ton? Es gibt höchstens alle 30 Sekunden einen Ton.
- Nichts von einem anderen Rechner? Aktualisiere pi-web dort und auf diesem. War die Verbindung unterbrochen, kommt eine Benachrichtigung noch bis zu 5 Minuten verspätet an. Danach entfällt sie.

## „pi did not take the last message“

Diese Zeile über dem Eingabefeld zeigt, was pi zu dem Problem gemeldet hat, zum Beispiel, dass Zugangsdaten fehlen. Behebe das und sende die Nachricht dann erneut. Mit der nächsten Nachricht verschwindet die Zeile. Sieh sie durch, bevor du sie veröffentlichst: Sie kann einen Schlüssel enthalten.

## Ein Modell fehlt

Funktioniert es in pi im Terminal, aber nicht in pi-web, sind die Zugangsdaten wahrscheinlich eine Variable in `~/.zshrc` oder `~/.bashrc`. Ein pi-web, das beim Anmelden startet, liest diese Dateien nicht. Trage die Variable auch in `~/.config/pi-web/env` ein, zum Beispiel:

```text
CLAUDE_CODE_OAUTH_TOKEN=your-token-here
```

Gib dann in pi `/pi-web restart` ein. Das bricht die Läufe ab, die pi-web gestartet hat. Wenn du die Variable später änderst, ändere sie an beiden Stellen.

**Wenn eine Erweiterung von pi das Modell hinzufügt,** braucht sie eventuell ein Programm wie `claude`. pi-web muss dieses Programm finden:

- Ab beta.64 sucht pi-web auch in `~/.local/bin` und unter Windows in `%APPDATA%\npm`. Mit einer älteren Version unter Windows kann `claude` aus diesem Grund fehlen. Aktualisiere pi-web.
- Liegt das Programm in einem anderen Ordner, füge diesen Ordner in `~/.config/pi-web/env` zu `PATH` hinzu und gib in pi `/pi-web restart` ein.
- Prüfe, ob du in dem Programm angemeldet bist. Lade dann die Liste mit der Schaltfläche oben im Modellmenü neu.

## Ich kann eine Sitzung lesen, aber nicht darin schreiben

Den Ordner der Sitzung gibt es nicht mehr, daher kann pi dort nicht arbeiten. Lege den Ordner wieder an, um die Sitzung fortzusetzen.

## Eine Sitzung fehlt

- Vielleicht ist ihr Projekt ausgeblendet: Öffne **Projekte verwalten** und sieh dir den Filter an.
- Vielleicht liegt sie im **Archiv** unten in der Seitenleiste.
- Wenn du Sitzungen an einem anderen Ort speicherst, lies [Umgebungsdatei](configuration.md#environment-file).

## Es gibt keine Terminal-Schaltfläche

- Vielleicht ist es unter **Einstellungen → Terminal** ausgeschaltet.
- Eine Sitzung auf einem anderen Rechner hat kein Terminal. Öffne das pi-web dieses Rechners.
- Auf einem Handy und auf einem Tablet im Hochformat findest du es im Sitzungsmenü (**⋯**).

## Der dritte Tab lädt nicht

Über `http://127.0.0.1` öffnet ein Browser nur wenige Verbindungen gleichzeitig, und jeder Tab hält einige davon offen. Schließe einen Tab oder verwende die HTTPS-Adresse von Tailscale, die diese Grenze nicht hat.

## pi-web fehlt oder ist nach der Installation veraltet

pi meldet „Installed“, aber es gibt kein pi-web, oder nach einem Update ist noch die alte Version da. npm 12 führt das Installationsprogramm eines Pakets erst aus, wenn du es erlaubst. Starte pi in einem Terminal und gib ein:

```text
/pi-web install
```

Ist dieser Befehl unbekannt, ist dein Paket beta.48 oder älter. [Verwende stattdessen diese Befehle](install.md#with-npm-12)

## Ein Update schlägt mit „this pi-web runs from“ fehl

pi-web kann nur das Programm aktualisieren, das mit dem pi-Paket gekommen ist. Deines wurde auf andere Weise installiert, zum Beispiel mit dem Skript für eine Installation ohne pi. Aktualisiere es auf demselben Weg: [Führe das Skript erneut aus](install.md#install-without-the-pi-package).

## Die Installation schlägt mit ENOTEMPTY fehl

npm hat Ordner von einem früheren Versuch zurückgelassen. Entferne sie und installiere erneut:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

## Etwas anderes

Lass [eine KI darauf schauen](llm-debug.md), frag in der [Telegram-Gruppe](https://t.me/+NJvFOTTa0wNjNTc9) oder [eröffne ein Issue](https://github.com/ygncode/pi-web/issues) mit deiner Version (`/pi-web version`), deinem System und den Zeilen aus dem Log. Logs von beta.49 und älter können Fehlermeldungen mit einem Schlüssel darin enthalten, sieh sie also vorher durch.
