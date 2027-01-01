# pi-web von einem anderen Gerät aus öffnen

pi-web lauscht nur auf deinem eigenen Rechner. Um es von woanders zu öffnen, nimm einen dieser Wege:

| Weg | Gut für | HTTPS | Benachrichtigungen auf dem Handy |
|---|---|---|---|
| [Tailscale](#tailscale) (empfohlen) | Deine eigenen Geräte, überall | Ja | Ja |
| [Dein Heim- oder Büronetzwerk](#your-local-network) | Ein kurzer Blick aus dem Nebenzimmer | Nein | Nein |
| [SSH-Tunnel](#ssh-tunnel) | Einen Server, den du schon über SSH erreichst | Nein | Nein |
| [Die piremotecontrol-Website](#the-piremotecontrol-website) | Deine eigenen Geräte, ohne Tailscale | Ja | Ja. Auf einem iPhone oder iPad musst du zuerst [die Website zum Home-Bildschirm hinzufügen](phone.md#get-a-message-when-pi-is-done) |

> Wer pi-web öffnen kann, kann pi Befehle auf diesem Rechner ausführen lassen. Halte das Token geheim und stelle pi-web nicht ins öffentliche Internet. [Mehr zur Sicherheit](security.md)

## Tailscale

[Tailscale](https://tailscale.com) verbindet deine Geräte in einem privaten Netzwerk. pi-web nutzt **Tailscale Serve**, um dort eine HTTPS-Adresse zu bekommen, die nur Geräte in deinem Netzwerk öffnen können.

1. Installiere Tailscale auf beiden Geräten und melde dich an.
2. Aktiviere in den [DNS-Einstellungen der Admin-Konsole](https://login.tailscale.com/admin/dns) MagicDNS und HTTPS Certificates.
3. Gib in pi `/pi-web restart` ein.
4. Gib `/remote` ein, um einen Code zum Scannen zu bekommen, oder `/pi-web status` für die Adresse.
5. Wenn sich die Adresse nicht öffnen lässt, führe `tailscale serve status` in einem Terminal aus. Dort muss Port 31415 aufgeführt sein. Wenn nicht, fehlt einer der Schritte oben.

Die Adresse sieht so aus: `https://your-computer.your-network.ts.net:31415`. pi-web richtet sie bei jedem Start ein, solange Tailscale läuft und ein Token gesetzt ist. Das Installationsprogramm erstellt ein Token für dich.

**Unter macOS** öffne die Tailscale-App, erlaube, worum sie bittet, und melde dich an, bevor du pi-web neu startest.

**Unter Linux** kann `tailscale serve` eine Berechtigung brauchen. Gib sie deinem Benutzer einmalig:

```bash
sudo tailscale set --operator=$USER
```

**Die Adresse bleibt in Tailscale bestehen, wenn pi-web stoppt.** Um sie zu entfernen, führe `tailscale serve --https=31415 off` aus. pi-web fügt sie beim nächsten Start mit einem Token wieder hinzu.

**Der Port ist belegt?** Wenn Tailscale auf Port 31415 schon etwas anderes bereitstellt, lässt pi-web das unangetastet und vermerkt es in seinem Log. [Ändere den Port von pi-web](configuration.md#change-the-port).

## Dein lokales Netzwerk

Starte pi-web auf der Adresse, die dein Rechner im Netzwerk hat, mit einem Token:

```bash
TOKEN=$(openssl rand -hex 16); echo "Token: $TOKEN"
PI_WEB_TOKEN=$TOKEN ~/.pi/agent/bin/pi-web --host 192.168.1.50
```

Öffne dann auf dem anderen Gerät `http://192.168.1.50:31415` und gib das Token ein.

- Ohne Token weigert sich pi-web, auf einer solchen Adresse zu starten. `--insecure` schaltet diese Prüfung ab. Dann kann jeder im Netzwerk Befehle auf deinem Rechner ausführen, nutze das also nur zum Testen. Öffne pi-web dann über die IP-Adresse, den eigenen Namen des Rechners oder seinen Tailscale-Namen. Ohne Token lehnt es andere Namen wie `mini.lan` ab.
- Die Verbindung ist nicht verschlüsselt. Mach das nur in einem Netzwerk, dem du vertraust.
- Stoppe zuerst das pi-web, das im Hintergrund läuft, mit `/pi-web stop`.

## SSH-Tunnel

Wenn du einen Rechner über SSH erreichen kannst, brauchst du sonst nichts:

```bash
ssh -L 31415:127.0.0.1:31415 you@your-server
```

Solange diese Verbindung offen ist, zeigt `http://127.0.0.1:31415` auf deinem Rechner das pi-web des Servers. Wenn du pi-web auf beiden laufen hast, nimm einen anderen ersten Port, zum Beispiel `-L 31500:127.0.0.1:31415`.

## Die piremotecontrol-Website

Du kannst diesen Rechner über [app.piremotecontrol.com](https://app.piremotecontrol.com) nutzen, ohne Tailscale und ohne offenen Port. pi-web baut die Verbindung zur Website selbst auf. Ohne die Schritte unten verbindet es sich nie dorthin.

**Du brauchst ein Konto auf der Website. Im Moment bekommst du eines nur mit Einladung.**

> **Wer dein Konto dort nutzen kann, kann Chat, Shell-Befehle, Zeitpläne und Dateien auf diesem Rechner nutzen, mit deinen Rechten.** Das ist keine Sandbox. Er kann hier auch [ein Update von pi-web starten](#update-pi-web-from-the-website).
>
> **Die Website kann lesen, was über sie läuft:** Chats, Antworten, Dateien und Befehlsausgaben. Sie gibt an, nichts davon zu speichern, aber pi-web kann das nicht überprüfen. Verbinde einen Rechner nur, wenn du der Website vertraust. [Was sie speichert](https://app.piremotecontrol.com/privacy)

1. Öffne auf der Website **Einstellungen → Rechner** und füge einen Rechner hinzu.
2. Führe den angezeigten Befehl in einem Terminal auf diesem Rechner aus.

Die Website kann auf diesem Rechner auch [Dateien ändern](#change-files-through-the-website), [ein Terminal öffnen](#open-a-terminal-through-the-website) und [pi-web aktualisieren](#update-pi-web-from-the-website). Vorschauen gibt es dort nicht.

Diese Befehle zeigen, welche Website diesen Rechner nutzen darf, und beenden die Verbindung:

```bash
~/.pi/agent/bin/pi-web remote status
~/.pi/agent/bin/pi-web remote disconnect
```

Wenn dein pi-web in `/usr/local/bin` liegt, wohin es das [Installationsskript](install.md#install-without-the-pi-package) vor Januar 2027 gelegt hat, schreibe `pi-web` statt `~/.pi/agent/bin/pi-web`.

`disconnect` nennt den Schlüssel, den es entfernt hat. Wenn es keinen Schlüssel findet oder Schlüssel von mehreren pi-webs, entfernt es nichts und sagt das. Füge dann `--agent-dir` und den Agent-Ordner des gemeinten pi-web hinzu, zum Beispiel `--agent-dir ~/.pi/agent`.

Entferne nach dem Trennen den Rechner auch auf der Website. Über die Website geöffnete Terminals enden, aber Antworten, Chat-Befehle und Zeitpläne laufen weiter. Stoppe diese in pi-web.

Unter Windows hat das noch niemand ausprobiert.

### Dateien über die Website ändern

Im Tab **Dateien** einer Sitzung kannst du Textdateien bearbeiten und speichern, Dateien und Ordner anlegen, sie umbenennen und eine einzelne Datei oder einen leeren Ordner löschen. **Das passiert auf deinem Rechner. Vor dem Löschen wird nachgefragt, und gelöscht ist endgültig.** Die Website sagt dir das einmal in jedem Browser, bevor sie irgendetwas davon anbietet.

Dafür braucht der Rechner beta.59 oder neuer. Bei einem älteren pi-web zeigt die Website die Dateien an, aber weder **Bearbeiten** noch **Verwalten**, und sagt nicht, warum.

**Um das für einen Rechner abzuschalten,** öffne pi-web auf dem Rechner selbst, nicht auf der Website. Schalte **Bearbeiten unter „Dateien“ erlauben** unter **Einstellungen → Weitere Rechneroptionen** aus. Damit sind auch Änderungen im Tab „Dateien“ dort abgeschaltet. Die Website zeigt, ob es eingeschaltet ist, kann es aber nicht ändern.

> **Dieser Schalter verhindert nur Versehen.** Wer dein Konto nutzen kann, kann pi weiterhin über den Chat Dateien ändern lassen.

- Dateien, die normalerweise Schlüssel enthalten, wie `.env`, der Ordner `.git` und die Anmeldedateien von pi und pi-web lassen sich unter „Dateien“ weder öffnen noch ändern.
- Wenn sich die Datei inzwischen auf dem Rechner geändert hat, wirst du gefragt, bevor dein Text sie ersetzt.
- Wenn die Verbindung beim Speichern abbricht, meldet die Seite, dass das Speichern nicht bestätigt werden konnte. Dein Text bleibt als Entwurf in diesem Browser-Tab erhalten. Kommt keine Antwort, nachdem du etwas angelegt, umbenannt oder gelöscht hast, lädt die Seite den Ordner einmal neu. Wenn auch das fehlschlägt, aktualisiere die Liste, sobald die Verbindung wieder da ist.

### Ein Terminal über die Website öffnen

**Das Terminal ist für jeden verbundenen Rechner standardmäßig eingeschaltet, auch für einen, den du vor diesem Update verbunden hast.** Es öffnet eine Shell im Ordner der Sitzung mit den Rechten deines Benutzers. Pi protokolliert es nicht und wendet seine Einschränkungen nicht darauf an. Alles, was du dort eingibst, auch Passwörter, läuft über die Website.

Die Website warnt dich, wenn in diesem Browser zum ersten Mal ein Terminal für einen Rechner verfügbar wird. Ihr Befehl zeigt den üblichen Ort des pi-Pakets unter macOS und Linux, `~/.pi/agent/bin/pi-web`, nicht den Pfad auf deinem Rechner.

Führe nach dem Update auf dem verbundenen Rechner `pi-web remote terminal off` aus, und zwar mit dem vollständigen Pfad zum aktualisierten Programm. Eine ältere Kopie kann in deinem Suchpfad weiter vorne stehen. Wenn sich pi-web mit eingeschaltetem Terminal verbindet, gibt sein Log auf diesem Rechner den genauen Befehl aus. `remote connect` gibt ihn ebenfalls aus, bevor es sich verbindet. In beta.52 und beta.53 gibt es diesen Befehl nicht.

Offene Terminals der Website enden innerhalb weniger Sekunden, auch wenn pi-web die Website nicht erreicht. Die Einstellung bleibt nach einem Update oder einem erneuten Verbinden mit demselben Agent-Ordner ausgeschaltet. Terminals in deinem eigenen pi-web werden dadurch nicht abgeschaltet. Wenn du in diesem pi-web **Einstellungen → Terminal** ausschaltest, sind auch die Terminals der Website abgeschaltet, solange die Einstellung aus ist.

Das Abschalten der Website-Terminals hindert niemanden, der Zugriff auf dein Konto hat, daran, Befehle über den Chat auszuführen. Rechner, die du nicht verbunden hast, sind nicht betroffen.

### pi-web über die Website aktualisieren

**Einstellungen → Rechner** auf der Website zeigt, wann ein verbundener Rechner ein neueres pi-web bekommen kann, und hat einen Button, um es zu aktualisieren.

**Wer in deinem Konto angemeldet ist, kann ein Update jedes verbundenen Rechners starten,** auch eines Rechners, den du früher verbunden hast. Es gibt keine Einstellung, die das abschaltet. Wenn du das nicht willst, [trenne den Rechner](#disconnect-a-computer).

**Ein Update startet pi-web neu.** Das kann laufende Antworten stoppen und jedes offene Terminal beenden, auch die, die du in deinem eigenen pi-web geöffnet hast. Programme, die pi im Hintergrund gestartet hat, etwa ein Dev-Server oder ein langer Build, können ebenfalls enden. Die Seite warnt dich davor. Hat der Rechner beta.60 oder neuer, wartet **Aktualisieren, wenn sie fertig sind** auch auf Hintergrundjobs, die pi wecken sollen, wenn sie fertig sind. pi-web kennt nur die, die eine Erweiterung von pi meldet, und nur solange pi für sie geöffnet ist, höchstens zwei Stunden nach seiner letzten Antwort. Auf andere Programme wartet es nicht. [Unter Linux können Sitzungen und Terminals weiterlaufen](install.md#on-linux-sessions-go-on-while-pi-web-restarts), während ein Update läuft.

Die Website kann nur um ein Update bitten. Sie kann weder eine Version noch eine Quelle wählen. Dein Rechner holt sich unser neuestes veröffentlichtes Release selbst und prüft, ob der Release-Prozess von pi-web es gebaut hat. Wenn diese Prüfung fehlschlägt oder nicht durchgeführt werden kann, wird nichts installiert. Das schränkt niemanden ein, der dein Konto hat: Er kann dort ohnehin über den Chat Befehle ausführen.

Das funktioniert ab beta.58. Ein älteres pi-web aktualisierst du zuerst auf dem Rechner selbst: [auf dem üblichen Weg](install.md#update) oder [mit diesem Befehl](#the-first-update-by-hand), wenn du es mit dem Befehl der Website eingerichtet hast.

1. Öffne auf der Website **Einstellungen → Rechner**. Lies beim ersten Mal in jedem Browser den Hinweis und bestätige ihn. Vorher gibt es keinen Button.
2. Wähle **Aktualisieren** neben einem Rechner oder **Alle aktualisieren**.
3. Wenn dort Antworten laufen oder Terminals offen sind, nennt die Seite sie. Wähle, was mit ihnen passieren soll:
   - **Aktualisieren, wenn sie fertig sind** ist zunächst ausgewählt. Es wird bis zu 24 Stunden gewartet, bis nichts mehr läuft. **Nicht aktualisieren** beendet das Warten. Das tut auch ein Neustart von pi-web oder ein Update, das du auf dem Rechner selbst startest.
   - **Stoppen und jetzt aktualisieren** beendet sie.

Nur was pi-web ausführt, zählt. Ein pi in einem eigenen Terminal läuft weiter, und das Update wartet nicht darauf.

**Alle aktualisieren** gibt es, wenn für mehr als einen Rechner ein Update verfügbar ist. Die Rechner werden nacheinander aktualisiert. Wenn einer fehlschlägt oder du die Seite schließt, werden die übrigen nicht aktualisiert.

**Wenn die neue Version nicht startet,** kehrt der Rechner nach etwa zwei Minuten von selbst zur alten zurück, und die Seite sagt das. Die Website kann diese Version dort nicht noch einmal starten. Warte auf das nächste Release oder aktualisiere auf dem Rechner selbst.

- Eine Version, die startet und erst später stoppt, wird nicht zurückgenommen.
- Wenn der Rechner direkt nach dem Neustart ausgeht und die neue Version nicht startet, nimmt nichts sie zurück. [Installiere pi-web dort neu](install.md).
- Wenn die Rückkehr zur alten Version fehlschlägt, bleibt pi-web aus, und die Website zeigt den Rechner nur als offline an.
- Auf einem Mac hat noch niemand ein Update mit diesem Button ausprobiert.

**Automatisch aktualisieren,** in den Optionen jedes Rechners unter **Einstellungen → Rechner** (der Pfeil rechts), lässt diesen Rechner sich nachts selbst aktualisieren. Auf einem Rechner mit beta.64 oder neuer ist das eingeschaltet, solange du es nicht ausschaltest. Mindestens 24 Stunden vor dem ersten Update erscheint ein Hinweis darauf, auf der Website oder in pi-web auf diesem Rechner. Bei beta.63 ist es ausgeschaltet, bis du es einschaltest. [Wann aktualisiert wird und was danach gemeldet wird](install.md#update-automatically), ist genauso wie in pi-web selbst. Wir können den Schalter nicht für dich umlegen, und im Protokoll deines Kontos steht jede Änderung, die hier angefordert wurde. Wenn du einen Rechner trennst, bleibt der Schalter, wie er ist: Schalte ihn vorher aus oder in pi-web auf diesem Rechner. Ein älteres pi-web hat keinen solchen Schalter.

**Diese Fälle kann die Website nicht aktualisieren:**

| pi-web | Was zu tun ist |
|---|---|
| Unter Windows oder mit einem eigenen `npmCommand` in den Einstellungen von pi | Führe dort in pi `/pi-web update` aus |
| Installiert mit dem [Skript, ohne das pi-Paket](install.md#install-without-the-pi-package) | Führe dort das Skript erneut aus. `/pi-web update` ändert dieses Programm nicht |
| In einem anderen Agent-Ordner (`PI_CODING_AGENT_DIR`) | Aktualisiere es [mit dem Befehl dafür](#the-first-update-by-hand) |
| npm wurde angewiesen, das Installationsprogramm von pi-web nicht auszuführen (`allowScripts`) | Führe dort in pi `/pi-web update` und dann `/pi-web install` aus |
| Nicht von einem Dienst ausgeführt, zum Beispiel von Hand gestartet | Aktualisiere es auf dem Rechner selbst |
| In den Einstellungen von pi auf einer Version festgehalten | Führe dort in pi einmal `/pi-web update` aus. Danach funktioniert es über die Website |

Die Website kann es auf jedem Rechner höchstens dreimal pro Stunde versuchen. Fehlgeschlagene Versuche zählen mit.

#### Das erste Update von Hand

Wie du aktualisierst, hängt davon ab, wie pi-web auf dem Rechner installiert wurde:

- **Mit dem [Installationsskript](install.md#install-without-the-pi-package), ohne das pi-Paket:** Führe das Skript erneut aus, im Terminal des Rechners selbst oder über ssh. Der Rest dieses Abschnitts ist nicht für dich.
- **Mit dem pi-Paket:** Aktualisiere es [auf dem üblichen Weg](install.md#update).
- **Mit dem Einrichtungsbefehl der Website:** Lies weiter.

Frühere Versionen des Einrichtungsbefehls haben nur das Programm installiert, ohne das pi-Paket, daher kennt pi dort `/pi-web update` möglicherweise nicht. Der heutige Befehl fügt das Paket hinzu. Warte, bis keine Antwort mehr läuft und kein Terminal offen ist: Dieses Update stoppt sie, ohne zu fragen. Führe dann auf dem Rechner Folgendes aus:

```bash
pi install npm:@ygncode/pi-web@beta
~/.pi/agent/bin/pi-web -version
```

- **Nutze das Terminal des Rechners selbst oder ssh,** nicht ein Terminal oder eine Sitzung von pi-web. Dort würde das Update sich selbst mittendrin stoppen. Falls das passiert ist, führe den Befehl noch einmal in einem normalen Terminal aus.
- **Wenn die zweite Zeile noch die alte Version zeigt,** hat npm 12 das Installationsprogramm nicht ausgeführt. Starte pi in einem Terminal und gib `/pi-web install` ein.
- **Ab beta.55** kannst du stattdessen den Update-Button im eigenen pi-web dieses Rechners nutzen. Bei einer älteren Version kann pi-web nach diesem Button ausbleiben. Unter Linux startet `systemctl --user start pi-remote-control.service` es wieder.
- **Wenn du den Einrichtungsbefehl mit `PI_CODING_AGENT_DIR` ausgeführt hast,** liegt das Programm im Ordner `bin` dieses Ordners. Nimm dann stattdessen diese Befehle mit dem Pfad dieses Ordners, sonst bekommst du ein zweites pi-web:

```bash
export PI_CODING_AGENT_DIR=/path/to/that/folder
export PI_WEB_INSTALL_DIR="$PI_CODING_AGENT_DIR/bin"
pi install npm:@ygncode/pi-web@beta
"$PI_CODING_AGENT_DIR/bin/pi-web" -version
```

Wenn das noch die alte Version zeigt, starte pi im selben Terminal und gib `/pi-web install` ein. Ohne `PI_WEB_INSTALL_DIR` findet es nichts zu installieren.

Auf einem Mac hat dieses erste Update noch niemand ausprobiert.

### Einen Rechner trennen

Entferne den Rechner auf der Website unter **Einstellungen → Rechner**. Oder führe dies auf dem Rechner aus und entferne ihn danach auf der Website:

```bash
~/.pi/agent/bin/pi-web remote disconnect
```

Wenn dein pi-web in `/usr/local/bin` liegt, schreibe `pi-web` statt `~/.pi/agent/bin/pi-web`.

Das Trennen verwirft innerhalb von Sekunden auch ein Update, das noch wartet. Wenn du den Rechner auf der Website entfernst, während er offline ist, passiert das erst, wenn er sich wieder verbindet. Ein bereits begonnenes Update läuft weiter. [Mehr zu diesem Befehl](#the-piremotecontrol-website)

## Das Zugriffstoken

Das Token steht in `~/.config/pi-web/env` als `PI_WEB_TOKEN`.

| In pi | Was es tut |
|---|---|
| `/pi-web token` | Zeigt das Token an |
| `/pi-web set-token NEW` | Ändert es. Führe danach `/pi-web restart` aus |

Ein Browser fragt einmal nach dem Token und merkt es sich 30 Tage lang. Nachdem du es geändert hast, muss jedes Gerät das neue eingeben. So sperrst du auch ein verlorenes Handy aus.

**Ohne Token antwortet pi-web nur auf seinem eigenen Rechner,** außer du nutzt `--insecure`. Es lehnt alles ab, was über Tailscale oder einen Proxy wie nginx oder Caddy kommt.

**Ein eigener Proxy** muss die Adresse weitergeben, unter der er aufgerufen wurde: den `Host`-Header mit dem Port. Sonst lässt sich pi-web vielleicht öffnen, lehnt aber das eingegebene Token, Nachrichten, `!`-Befehle, neue Sitzungen und geänderte Einstellungen ab. Auch die Modellliste und git können fehlschlagen.

Skripte können das Token als Header senden, `Authorization: Bearer TOKEN` oder `X-Pi-Token: TOKEN`. Für die meisten Skripte ist [pi-web-ctl](pi-web-ctl.md) einfacher.
