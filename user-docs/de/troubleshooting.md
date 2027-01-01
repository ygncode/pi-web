# Häufige Probleme beheben

Beginne mit diesem Befehl in pi. Er zeigt, ob pi-web läuft und unter welchen Adressen:

```text
/pi-web status
```

Oft steht die Ursache im Log:

| System | Log |
|---|---|
| macOS | `/tmp/pi-web.error.log` und `/tmp/pi-web.log` |
| Linux | `journalctl --user -u pi-web.service -n 50` |
| Windows | Keines. Starte `~/.pi/agent/bin/pi-web.exe` in einem Terminal, um die Meldungen zu sehen |

Wenn pi oder eine seiner Erweiterungen einen Fehler meldet, steht im Log nur, was fehlgeschlagen ist, nicht die Meldung selbst, denn sie kann einen Schlüssel enthalten. Du findest die Meldung in der Sitzung in pi-web. Oder starte pi in einem Terminal im Ordner der Sitzung.

## Die Seite öffnet sich nicht

- **pi-web läuft nicht:** Gib `/pi-web start` ein.
- **„sessions directory not found“:** Du hast beta.59 oder älter, und pi hat auf diesem Computer noch keine Sitzung gespeichert. Aktualisiere pi-web, oder starte `pi`, sende eine Nachricht und starte pi-web dann noch einmal.
- **„PI_CODING_AGENT_DIR is …, which is not a folder that pi-web can use“:** Den Ordner in dieser Einstellung gibt es nicht. Wenn die Einstellung stimmt, starte pi einmal damit oder lege den Ordner an. Andernfalls korrigiere sie in `~/.config/pi-web/env`. Starte pi-web danach noch einmal.
- **Das Installationsprogramm meldet „is installed, but it does not answer yet“:** Das Programm ist da, aber pi-web hat nicht geantwortet, während das Installationsprogramm darauf gewartet hat. Öffne die Seite noch einmal. Wenn sie sich immer noch nicht öffnet, sieh im oben genannten Log nach. Unter Windows führst du den Befehl aus, den das Installationsprogramm anzeigt: Dann siehst du die Meldungen in diesem Fenster.
- **Das Installationsprogramm meldet „nothing starts it on this computer“:** Auf diesem Linux läuft kein systemd für deinen Benutzer. Starte pi-web mit dem Befehl, den das Installationsprogramm anzeigt. Bei der nächsten Anmeldung startet es nicht von selbst wieder.
- **Ein anderes Programm verwendet Port 31415:** [Ändere den Port](configuration.md#change-the-port).

## pi-web fragt nach einem Token

Gib in pi `/pi-web token` ein und trage dann ein, was angezeigt wird. Das Installationsprogramm erstellt ein Token, damit sich andere Geräte verbinden können.

## „This pi-web runs without a token“

Du hast pi-web über Tailscale oder einen Proxy geöffnet, aber es hat kein Token. Gib in pi auf diesem Computer `/pi-web set-token` mit einem langen, zufälligen Text deiner Wahl ein und danach `/pi-web restart`.

## „pi-web does not know this address“

pi-web läuft ohne Token, und du hast es über einen Namen geöffnet, den es nicht kennt, zum Beispiel `mini.lan`. Mit `--insecure` verwendest du die IP-Adresse des Computers. Ohne diese Option öffnest du `http://localhost:31415` auf dem Computer selbst. Wenn du einen beliebigen Namen verwenden willst, lege ein Token fest, wie oben beschrieben.

## Hinter einem Proxy werden Nachrichten nicht gesendet

pi-web öffnet sich, lehnt aber das eingegebene Token, Nachrichten, `!`-Befehle, neue Sitzungen und geänderte Einstellungen ab. Auch die Modellliste und Git können fehlschlagen. Dein Proxy muss die Adresse weitergeben, über die er aufgerufen wurde: den `Host`-Header, mit Port. In nginx ist das `proxy_set_header Host $http_host;`.

## Eine Katze verdeckt die Seite

Das ist der Katzen-Wächter, der dich daran erinnert, Pausen zu machen und zu schlafen. pi arbeitet weiter. Unter **Einstellungen → Katzen-Wächter** kannst du ihn ausschalten oder die Zeiten ändern. Die Katze verdeckt nur Sitzungen, deshalb kannst du `http://127.0.0.1:31415/settings?section=catGatekeeper` direkt öffnen. Oder führe diesen Befehl aus:

```bash
~/.pi/agent/bin/pi-web-ctl settings set cat off
```

## Mein Handy kann die Adresse nicht öffnen

1. Ist Tailscale auf beiden Geräten eingeschaltet und verbunden?
2. Führe auf dem Computer `tailscale serve status` in einem Terminal aus. Wird Port 31415 aufgeführt? Wenn nicht, gib in pi `/pi-web restart` ein und sieh noch einmal nach. Die Adresse in `/pi-web status` allein beweist nicht, dass es funktioniert.
3. Immer noch nicht da? Prüfe, ob MagicDNS und HTTPS in den [Tailscale-Einstellungen](https://login.tailscale.com/admin/dns) aktiviert sind.
4. Unter Linux führst du einmal `sudo tailscale set --operator=$USER` aus und startest pi-web neu.
5. Ist der Computer wach?

## Benachrichtigungen kommen nicht an

- Ist **Einstellungen → Benachrichtigungen** eingeschaltet, und hast du Benachrichtigungen im Browser erlaubt?
- Ein Handy braucht die HTTPS-Adresse von Tailscale. Auf einem iPhone oder iPad muss pi-web außerdem auf dem Home-Bildschirm liegen.
- Wenn du gerade die Sitzung ansiehst, die fertig geworden ist, hörst du einen Ton, bekommst aber keine Benachrichtigung. Überall sonst in pi-web bekommst du die Benachrichtigung.
- Eine Benachrichtigung ohne Ton? Es gibt höchstens einen Ton alle 30 Sekunden.
- Von einem anderen Rechner kommt nichts? Aktualisiere pi-web dort und auf diesem Rechner. Wenn die Verbindung unterbrochen war, kommt eine Benachrichtigung bis zu 5 Minuten später. Danach entfällt sie.

## „pi did not take the last message“

Diese Zeile über dem Nachrichtenfeld zeigt, was pi zu dem Problem gemeldet hat, zum Beispiel, dass Zugangsdaten fehlen. Behebe das Problem und sende die Nachricht dann noch einmal. Die Zeile verschwindet mit der nächsten Nachricht. Sieh sie durch, bevor du sie irgendwo veröffentlichst: Sie kann einen Schlüssel enthalten.

## Ein Modell fehlt

Wenn es in pi im Terminal funktioniert, aber nicht in pi-web, stehen seine Zugangsdaten wahrscheinlich als Variable in `~/.zshrc` oder `~/.bashrc`. Ein pi-web, das bei der Anmeldung startet, liest diese Dateien nicht. Trage die Variable auch in `~/.config/pi-web/env` ein, zum Beispiel:

```text
CLAUDE_CODE_OAUTH_TOKEN=your-token-here
```

Gib dann in pi `/pi-web restart` ein. Das bricht die Ausführungen ab, die pi-web gestartet hat. Wenn du die Variable später änderst, ändere sie an beiden Stellen.

## Ich kann eine Sitzung lesen, aber nicht darin schreiben

Den Ordner der Sitzung gibt es nicht mehr, deshalb kann pi dort nicht arbeiten. Lege den Ordner wieder an, um die Sitzung fortzusetzen.

## Eine Sitzung fehlt

- Vielleicht ist ihr Projekt ausgeblendet: Öffne **Projekte verwalten** und sieh dir den Filter an.
- Vielleicht liegt sie im **Archiv** unten in der Seitenleiste.
- Wenn du Sitzungen an einem anderen Ort speicherst, lies [Umgebungsdatei](configuration.md#environment-file).

## Es gibt keinen Terminal-Button

- Vielleicht ist das Terminal unter **Einstellungen → Terminal** ausgeschaltet.
- Eine Sitzung auf einem anderen Rechner hat kein Terminal. Öffne das pi-web dieses Rechners.
- Auf einem Handy und auf einem Tablet im Hochformat findest du es im Sitzungsmenü (**⋯**).

## Der dritte Tab lädt nicht

Über `http://127.0.0.1` öffnet ein Browser nur wenige Verbindungen gleichzeitig, und jeder Tab belegt einige davon. Schließe einen Tab oder verwende die HTTPS-Adresse von Tailscale, bei der es diese Grenze nicht gibt.

## pi-web fehlt nach der Installation oder ist veraltet

pi meldet „Installed“, aber pi-web ist nicht da, oder nach einem Update läuft noch die alte Version. npm 12 führt das Installationsprogramm eines Pakets erst aus, wenn du es genehmigst. Starte pi in einem Terminal und gib Folgendes ein:

```text
/pi-web install
```

Wenn dieser Befehl unbekannt ist, hast du Paketversion beta.48 oder älter. [Verwende stattdessen diese Befehle](install.md#with-npm-12)

## Ein Update schlägt mit „this pi-web runs from“ fehl

pi-web kann nur das Programm aktualisieren, das mit dem pi-Paket kam. Deines wurde auf andere Weise installiert, zum Beispiel mit dem Skript für eine Installation ohne pi. Aktualisiere es auf demselben Weg: [Führe das Skript noch einmal aus](install.md#install-without-the-pi-package).

## Die Installation schlägt mit ENOTEMPTY fehl

npm hat von einem früheren Versuch Ordner zurückgelassen. Entferne sie und installiere noch einmal:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

## Etwas anderes

Lass [eine KI danach sehen](llm-debug.md), frag in der [Telegram-Gruppe](https://t.me/+NJvFOTTa0wNjNTc9) oder [erstelle ein Issue](https://github.com/ygncode/pi-web/issues) mit deiner Version (`/pi-web version`), deinem System und den Zeilen aus dem Log. Logs von beta.49 und älter können Fehlermeldungen enthalten, in denen ein Schlüssel steht. Sieh sie deshalb vorher durch.
