# Häufige Probleme beheben

Starte in pi mit diesem Befehl. Er zeigt, ob pi-web läuft, und nennt seine Adressen:

```text
/pi-web status
```

Das Log nennt oft die Ursache:

| System | Log |
|---|---|
| macOS | `/tmp/pi-web.error.log` und `/tmp/pi-web.log` |
| Linux | `journalctl --user -u pi-web.service -n 50` |
| Windows | Keines. Starte `~/.pi/agent/bin/pi-web.exe` in einem Terminal, um die Meldungen zu sehen |

## Die Seite öffnet sich nicht

- **pi-web läuft nicht:** Gib `/pi-web start` ein.
- **„sessions directory not found":** pi hat auf diesem Rechner noch keine Sitzung gespeichert. Starte `pi`, sende eine Nachricht und starte pi-web dann erneut.
- **Ein anderes Programm nutzt Port 31415:** [Ändere den Port](configuration.md#change-the-port).

## Es fragt nach einem Token

Gib in pi `/pi-web token` ein und trage ein, was angezeigt wird. Die Installation erstellt einen Token, damit sich andere Geräte verbinden können.

## Eine Katze verdeckt die Seite

Das ist der Katzen-Wächter. Er erinnert dich an Pausen und ans Schlafen. pi arbeitet weiter. Schalte ihn aus oder ändere die Zeiten unter **Einstellungen → Katzen-Wächter**. Die Katze verdeckt nur Sitzungen, du kannst also direkt `http://127.0.0.1:31415/settings?section=catGatekeeper` öffnen. Oder führe diesen Befehl aus:

```bash
~/.pi/agent/bin/pi-web-ctl settings set cat off
```

## Mein Handy kann die Adresse nicht öffnen

1. Ist Tailscale auf beiden Geräten eingeschaltet und verbunden?
2. Führe in einem Terminal auf dem Rechner `tailscale serve status` aus. Steht dort Port 31415? Wenn nicht, gib in pi `/pi-web restart` ein und prüfe erneut. Die Adresse in `/pi-web status` allein beweist nicht, dass sie funktioniert.
3. Immer noch nicht erreichbar? Prüfe, ob MagicDNS und HTTPS in den [Tailscale-Einstellungen](https://login.tailscale.com/admin/dns) aktiviert sind.
4. Führe unter Linux einmal `sudo tailscale set --operator=$USER` aus und starte pi-web neu.
5. Ist der Rechner eingeschaltet und nicht im Ruhezustand?

## Benachrichtigungen kommen nicht an

- Ist **Einstellungen → Benachrichtigungen** eingeschaltet und hast du Benachrichtigungen im Browser erlaubt?
- Ein Handy braucht die HTTPS-Adresse von Tailscale. Auf einem iPhone oder iPad muss pi-web außerdem auf dem Home-Bildschirm liegen.
- Solange du pi-web ansiehst, gibt es einen Ton, aber keine Benachrichtigung.

## Ein Modell fehlt

Wenn es in pi im Terminal funktioniert, aber nicht in pi-web, steht sein Zugangsschlüssel wahrscheinlich als Variable in `~/.zshrc` oder `~/.bashrc`. Ein pi-web, das bei der Anmeldung startet, liest diese Dateien nicht. Trage die Variable zusätzlich in `~/.config/pi-web/env` ein, zum Beispiel:

```text
CLAUDE_CODE_OAUTH_TOKEN=your-token-here
```

Gib danach in pi `/pi-web restart` ein. Das beendet die Durchläufe, die pi-web gestartet hat. Wenn du die Variable später änderst, ändere sie an beiden Stellen.

## Ich kann eine Sitzung lesen, aber nicht darin schreiben

Der Ordner der Sitzung existiert nicht mehr, deshalb kann pi dort nicht arbeiten. Lege den Ordner neu an, um die Sitzung fortzusetzen.

## Eine Sitzung fehlt

- Ihr Projekt ist vielleicht ausgeblendet: Öffne **Projekte verwalten** und sieh dir den Filter an.
- Sie liegt vielleicht im **Archiv** am unteren Rand der Seitenleiste.
- Wenn du Sitzungen an einem anderen Ort speicherst, siehe [Environment file](configuration.md#environment-file).

## Der dritte Tab lädt nicht

Über `http://127.0.0.1` öffnet ein Browser nur wenige Verbindungen gleichzeitig, und jeder Tab hält einige davon offen. Schließe einen Tab oder nutze die HTTPS-Adresse von Tailscale, die dieses Limit nicht hat.

## pi-web fehlt oder ist nach der Installation veraltet

pi meldet „Installed", aber es gibt kein pi-web oder nach einem Update noch die alte Version. npm 12 führt das Installationsprogramm eines Pakets erst aus, wenn du es freigibst. Starte pi in einem Terminal und gib ein:

```text
/pi-web install
```

Wenn dieser Befehl unbekannt ist, ist dein Paket beta.48 oder älter. [Nutze stattdessen diese Befehle](install.md#with-npm-12)

## Ein Update schlägt mit „this pi-web runs from" fehl

pi-web kann nur das Programm aktualisieren, das mit dem pi-Paket kam. Deines wurde anders installiert, zum Beispiel mit dem Skript für eine Installation ohne pi. Aktualisiere es auf demselben Weg: [Führe das Skript erneut aus](install.md#install-without-the-pi-package).

## Die Installation schlägt mit ENOTEMPTY fehl

npm hat Ordner von einem früheren Versuch zurückgelassen. Entferne sie und installiere erneut:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

## Etwas anderes

Lass [eine KI nachsehen](llm-debug.md), frage in der [Telegram-Gruppe](https://t.me/+NJvFOTTa0wNjNTc9) oder [eröffne ein Issue](https://github.com/ygncode/pi-web/issues) mit deiner Version (`/pi-web version`), deinem System und den Zeilen aus dem Log.
