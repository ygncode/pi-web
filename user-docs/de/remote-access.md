# pi-web von einem anderen Gerät öffnen

pi-web ist nur auf deinem eigenen Computer erreichbar. Um es von woanders zu öffnen, nimm einen dieser Wege:

| Weg | Gut für | HTTPS | Benachrichtigungen auf dem Handy |
|---|---|---|---|
| [Tailscale](#tailscale) (empfohlen) | Deine eigenen Geräte, überall | Ja | Ja |
| [Dein Netzwerk zu Hause oder im Büro](#your-local-network) | Ein kurzer Blick aus dem Nebenzimmer | Nein | Nein |
| [SSH-Tunnel](#ssh-tunnel) | Ein Server, den du schon über SSH erreichst | Nein | Nein |
| [Die Website piremotecontrol](#the-piremotecontrol-website) | Deine eigenen Geräte, ohne Tailscale | Ja | Ja. Auf einem iPhone oder iPad musst du zuerst [die Website zum Home-Bildschirm hinzufügen](phone.md#get-a-message-when-pi-is-done) |

> Wer pi-web öffnen kann, kann pi auf diesem Computer Befehle ausführen lassen. Halte das Token geheim und stelle pi-web nicht ins öffentliche Internet. [Mehr zur Sicherheit](security.md)

## Tailscale

[Tailscale](https://tailscale.com) verbindet deine Geräte in einem privaten Netzwerk. pi-web bekommt dort über **Tailscale Serve** eine HTTPS-Adresse, die nur Geräte in deinem Netzwerk öffnen können.

1. Installiere Tailscale auf beiden Geräten und melde dich an.
2. Aktiviere in den [DNS-Einstellungen der Admin-Konsole](https://login.tailscale.com/admin/dns) MagicDNS und HTTPS Certificates.
3. Gib in pi `/pi-web restart` ein.
4. Gib `/remote` ein, um einen Code zum Scannen zu bekommen, oder `/pi-web status` für die Adresse.
5. Wenn sich die Adresse nicht öffnen lässt, führe `tailscale serve status` in einem Terminal aus. Dort muss Port 31415 aufgeführt sein. Wenn nicht, fehlt einer der Schritte oben.

Die Adresse sieht so aus: `https://your-computer.your-network.ts.net:31415`. pi-web richtet sie bei jedem Start ein, solange Tailscale läuft und ein Token gesetzt ist. Das Installationsprogramm erstellt ein Token für dich.

**Unter macOS** öffnest du die Tailscale-App, erlaubst, worum sie bittet, und meldest dich an, bevor du pi-web neu startest.

**Unter Linux** braucht `tailscale serve` eventuell eine Berechtigung. Gib sie deinem Benutzer einmalig:

```bash
sudo tailscale set --operator=$USER
```

**Die Adresse bleibt in Tailscale bestehen, wenn pi-web stoppt.** Um sie zu entfernen, führe `tailscale serve --https=31415 off` aus. Beim nächsten Start mit einem Token fügt pi-web sie wieder hinzu.

**Der Port ist belegt?** Wenn Tailscale auf Port 31415 schon etwas anderes bereitstellt, lässt pi-web das unverändert und vermerkt es in seinem Log. [Ändere den Port von pi-web](configuration.md#change-the-port).

## Dein lokales Netzwerk

Starte pi-web mit einem Token auf der Adresse, die dein Computer im Netzwerk hat:

```bash
TOKEN=$(openssl rand -hex 16); echo "Token: $TOKEN"
PI_WEB_TOKEN=$TOKEN ~/.pi/agent/bin/pi-web --host 192.168.1.50
```

Öffne dann `http://192.168.1.50:31415` auf dem anderen Gerät und gib das Token ein.

- Ohne Token weigert sich pi-web, auf einer solchen Adresse zu starten. `--insecure` schaltet diese Prüfung aus. Dann kann jeder im Netzwerk Befehle auf deinem Computer ausführen, also nutze es nur für Tests. Öffne pi-web in diesem Fall über die IP-Adresse, den eigenen Namen des Computers oder seinen Tailscale-Namen. Ohne Token lehnt es andere Namen ab, zum Beispiel `mini.lan`.
- Die Verbindung ist nicht verschlüsselt. Mach das nur in einem Netzwerk, dem du vertraust.
- Stoppe zuerst das pi-web, das im Hintergrund läuft, mit `/pi-web stop`.

## SSH-Tunnel

Wenn du einen Computer über SSH erreichst, brauchst du sonst nichts:

```bash
ssh -L 31415:127.0.0.1:31415 you@your-server
```

Solange diese Verbindung offen ist, zeigt `http://127.0.0.1:31415` auf deinem Computer das pi-web des Servers. Wenn pi-web auf beiden läuft, nimm einen anderen ersten Port, zum Beispiel `-L 31500:127.0.0.1:31415`.

## Die Website piremotecontrol

Du kannst diesen Computer über [app.piremotecontrol.com](https://app.piremotecontrol.com) nutzen, ohne Tailscale und ohne offenen Port. pi-web baut die Verbindung zur Website selbst auf. Ohne die Schritte unten verbindet es sich nie dorthin.

**Du brauchst ein Konto auf der Website. Im Moment bekommst du es nur auf Einladung.**

> **Wer dein Konto dort nutzen kann, kann auf diesem Computer Chat, Shell-Befehle, Zeitpläne und Dateien nutzen, mit deinen Rechten.** Das ist keine Sandbox. Er kann hier auch [eine Aktualisierung von pi-web starten](#update-pi-web-from-the-website).
>
> **Die Website kann alles lesen, was durch sie hindurchgeht:** Chats, Antworten, Dateien und Ausgaben von Befehlen. Sie gibt an, nichts davon zu speichern, aber pi-web kann das nicht prüfen. Verbinde einen Computer nur, wenn du der Website vertraust. [Was sie speichert](https://app.piremotecontrol.com/privacy)

1. Öffne auf der Website **Einstellungen → Rechner** und füge einen Rechner hinzu.
2. Führe den angezeigten Befehl in einem Terminal auf diesem Computer aus.

Die Website kann auf diesem Computer auch [Dateien ändern](#change-files-through-the-website), [ein Terminal öffnen](#open-a-terminal-through-the-website) und [pi-web aktualisieren](#update-pi-web-from-the-website). Eine Vorschau von Dateien gibt es dort nicht.

Diese Befehle zeigen, welche Website diesen Computer nutzen darf, und beenden die Verbindung:

```bash
~/.pi/agent/bin/pi-web remote status
~/.pi/agent/bin/pi-web remote disconnect
```

Wenn du pi-web unter macOS oder Linux [ohne das pi-Paket](install.md#install-without-the-pi-package) installiert hast, schreibe `pi-web` statt `~/.pi/agent/bin/pi-web`.

`disconnect` nennt den Schlüssel, den es entfernt hat. Findet es keinen Schlüssel oder Schlüssel von mehreren pi-webs, entfernt es nichts und sagt das auch. Ergänze dann `--agent-dir` und den Agent-Ordner des pi-web, das du meinst, zum Beispiel `--agent-dir ~/.pi/agent`.

Entferne den Rechner nach dem Trennen auch auf der Website. Terminals, die über die Website geöffnet wurden, werden beendet, aber Antworten, Chat-Befehle und Zeitpläne laufen weiter. Stoppe sie in pi-web.

Unter Windows hat das noch niemand ausprobiert.

### Dateien über die Website ändern

Im Tab **Dateien** einer Sitzung kannst du Textdateien bearbeiten und speichern, Dateien und Ordner erstellen und umbenennen sowie jeweils eine Datei oder einen leeren Ordner löschen. **Das geschieht auf deinem Computer. Vor dem Löschen wirst du gefragt, und es ist endgültig.** Die Website weist dich in jedem Browser einmal darauf hin, bevor sie etwas davon anbietet.

Dafür braucht dieser Computer beta.59 oder neuer. Bei einem älteren pi-web zeigt die Website die Dateien, aber weder **Bearbeiten** noch **Verwalten**, und nennt den Grund nicht.

**Um das für einen Computer auszuschalten,** öffne pi-web auf diesem Computer selbst, nicht auf der Website. Schalte **Bearbeiten unter „Dateien“ erlauben** unter **Einstellungen → Weitere Rechneroptionen** aus. Damit sind auch Änderungen im dortigen Tab „Dateien“ ausgeschaltet. Die Website zeigt, ob die Einstellung an ist, kann sie aber nicht ändern.

> **Dieser Schalter verhindert nur Versehen.** Wer dein Konto nutzen kann, kann pi weiterhin über den Chat Dateien ändern lassen.

- Dateien, die meist Schlüssel enthalten, etwa `.env`, der Ordner `.git` und die Anmeldedateien von pi und pi-web lassen sich unter „Dateien“ weder öffnen noch ändern.
- Wenn sich die Datei auf dem Computer inzwischen geändert hat, wirst du gefragt, bevor dein Text sie ersetzt.
- Wenn die Verbindung beim Speichern abbricht, meldet die Seite, dass das Speichern nicht bestätigt werden konnte. Dein Text bleibt als Entwurf in diesem Browser-Tab. Kommt nach dem Erstellen, Umbenennen oder Löschen keine Antwort, lädt die Seite den Ordner einmal neu. Schlägt auch das fehl, aktualisiere die Liste, sobald die Verbindung wieder da ist.

### Ein Terminal über die Website öffnen

**Das Terminal ist für jeden verbundenen Computer standardmäßig an, auch für einen, den du vor dieser Aktualisierung verbunden hast.** Es öffnet eine Shell im Ordner der Sitzung, mit den Rechten deines Benutzers. pi protokolliert sie nicht und wendet seine Beschränkungen nicht auf sie an. Alles, was du dort eingibst, auch Passwörter, geht durch die Website.

Die Website warnt dich, wenn in diesem Browser zum ersten Mal ein Terminal für einen Computer verfügbar wird. Der Befehl, den sie zeigt, enthält den üblichen Ort des pi-Pakets unter macOS und Linux, `~/.pi/agent/bin/pi-web`, nicht den Pfad auf deinem Computer.

Führe nach der Aktualisierung `pi-web remote terminal off` auf dem verbundenen Computer aus, mit dem vollständigen Pfad zum aktualisierten Programm. In deinem Suchpfad kann eine ältere Kopie zuerst kommen. Wenn sich pi-web mit eingeschaltetem Terminal verbindet, steht der genaue Befehl in seinem Log auf diesem Computer. Auch `remote connect` gibt ihn vor dem Verbinden aus. In beta.52 und beta.53 gibt es diesen Befehl nicht.

Offene Terminals der Website enden innerhalb weniger Sekunden, auch wenn pi-web die Website nicht erreicht. Die Terminals bleiben auch nach einer Aktualisierung ausgeschaltet oder wenn du dich mit demselben Agent-Ordner neu verbindest. Terminals in deinem eigenen pi-web schaltet der Befehl nicht aus. Wenn du in diesem pi-web **Einstellungen → Terminal** ausschaltest, sind auch die Terminals der Website aus, solange die Einstellung aus ist.

Auch ohne Terminals der Website kann jemand mit Zugriff auf dein Konto weiterhin über den Chat Befehle ausführen. Computer, die du nicht verbunden hast, sind nicht betroffen.

### pi-web über die Website aktualisieren

**Einstellungen → Rechner** auf der Website zeigt, wann es für einen verbundenen Computer ein neueres pi-web gibt, und hat eine Schaltfläche zum Aktualisieren.

**Wer in deinem Konto angemeldet ist, kann eine Aktualisierung jedes verbundenen Computers starten,** auch eines Computers, den du früher verbunden hast. Es gibt keine Einstellung, die das ausschaltet. Wenn du das nicht willst, [trenne den Computer](#disconnect-a-computer).

**Eine Aktualisierung startet pi-web neu.** Das kann laufende Antworten stoppen und jedes offene Terminal beenden, auch solche, die du in deinem eigenen pi-web geöffnet hast. Programme, die pi im Hintergrund gestartet hat, etwa ein Dev-Server oder ein langer Build, können ebenfalls enden. Die Seite warnt dich davor. Hat der Computer beta.60 oder neuer, wartet **Aktualisieren, wenn sie fertig sind** auch auf Hintergrundjobs, die pi wecken sollen, wenn sie fertig sind. pi-web kennt nur die, die eine Erweiterung von pi meldet, und nur solange pi für sie offen ist, höchstens zwei Stunden nach seiner letzten Antwort. Auf andere Programme wartet es nicht.

Die Website kann eine Aktualisierung nur anfordern. Sie kann weder Version noch Quelle wählen. Dein Computer holt sich selbst unsere neueste veröffentlichte Version und prüft, ob sie aus dem eigenen Release-Prozess von pi-web stammt. Schlägt diese Prüfung fehl oder ist sie nicht möglich, wird nichts installiert. Das schränkt niemanden ein, der dein Konto hat: Er kann dort ohnehin über den Chat Befehle ausführen.

Das funktioniert ab beta.58. Aktualisiere ein älteres pi-web zuerst auf dem Computer selbst: [auf dem üblichen Weg](install.md#update) oder [mit diesem Befehl](#the-first-update-by-hand), wenn du es mit dem Befehl der Website eingerichtet hast.

1. Öffne auf der Website **Einstellungen → Rechner**. Lies beim ersten Mal in jedem Browser den Hinweis und bestätige ihn. Vorher gibt es keine Schaltfläche.
2. Wähle **Aktualisieren** neben einem Computer oder **Alle aktualisieren**.
3. Wenn dort Antworten laufen oder Terminals offen sind, nennt die Seite sie. Wähle, was mit ihnen geschieht:
   - **Aktualisieren, wenn sie fertig sind** ist zunächst ausgewählt. Es wartet bis zu 24 Stunden, bis nichts mehr läuft. **Nicht aktualisieren** beendet das Warten. Das tut auch ein Neustart von pi-web oder eine Aktualisierung, die du auf dem Computer selbst startest.
   - **Stoppen und jetzt aktualisieren** beendet sie.

Es zählt nur, was pi-web ausführt. Ein pi in einem eigenen Terminal läuft weiter, und die Aktualisierung wartet nicht darauf.

**Alle aktualisieren** gibt es, wenn für mehr als einen Computer eine Aktualisierung bereitsteht. Die Computer werden nacheinander aktualisiert. Schlägt eine Aktualisierung fehl oder schließt du die Seite, werden die übrigen nicht aktualisiert.

**Wenn die neue Version nicht startet,** kehrt der Computer nach etwa zwei Minuten von selbst zur alten zurück, und die Seite sagt das. Die Website kann diese Version dort nicht noch einmal starten. Warte auf die nächste Version oder aktualisiere auf dem Computer selbst.

- Eine Version, die startet und erst später stoppt, wird nicht zurückgenommen.
- Wenn der Computer direkt nach dem Neustart ausgeht und die neue Version nicht startet, wird sie nicht zurückgenommen. [Installiere pi-web dort neu](install.md).
- Wenn die Rückkehr zur alten Version fehlschlägt, bleibt pi-web aus, und die Website zeigt den Computer nur als offline.
- Auf einem Mac hat noch niemand eine Aktualisierung mit dieser Schaltfläche ausprobiert.

**Diese kann die Website nicht aktualisieren:**

| pi-web | Was du tun kannst |
|---|---|
| Unter Windows oder mit einem eigenen `npmCommand` in den Einstellungen von pi | Führe dort in pi `/pi-web update` aus |
| Mit dem [Skript installiert, ohne das pi-Paket](install.md#install-without-the-pi-package) | Führe das Skript dort noch einmal aus. `/pi-web update` ändert dieses Programm nicht |
| In einem anderen Agent-Ordner (`PI_CODING_AGENT_DIR`) | Aktualisiere es [mit dem Befehl dafür](#the-first-update-by-hand) |
| npm darf das Installationsprogramm von pi-web nicht ausführen (`allowScripts`) | Führe dort in pi `/pi-web update` aus, danach `/pi-web install` |
| Läuft nicht über einen Dienst, zum Beispiel von Hand gestartet | Aktualisiere es auf dem Computer selbst |
| In den Einstellungen von pi auf eine Version festgelegt | Führe dort in pi einmal `/pi-web update` aus. Danach geht es über die Website |

Die Website kann es auf jedem Computer höchstens dreimal pro Stunde versuchen. Auch fehlgeschlagene Versuche zählen.

#### Die erste Aktualisierung von Hand

Wie du aktualisierst, hängt davon ab, wie pi-web auf diesem Computer installiert wurde:

- **Mit dem [Installationsskript](install.md#install-without-the-pi-package), ohne das pi-Paket:** Führe das Skript noch einmal aus, im eigenen Terminal des Computers oder über SSH. Der Rest dieses Abschnitts betrifft dich nicht.
- **Mit dem pi-Paket:** Aktualisiere es [auf dem üblichen Weg](install.md#update).
- **Mit dem Einrichtungsbefehl der Website:** Lies weiter.

Der Einrichtungsbefehl installiert nur das Programm, ohne das pi-Paket. Deshalb kennt pi dort `/pi-web update` vielleicht nicht. Warte, bis keine Antwort mehr läuft und kein Terminal offen ist: Diese Aktualisierung stoppt sie, ohne zu fragen. Führe dann das auf dem Computer aus:

```bash
pi install npm:@ygncode/pi-web@beta
~/.pi/agent/bin/pi-web -version
```

- **Nutze das eigene Terminal des Computers oder SSH,** kein Terminal und keine Sitzung von pi-web. Dort würde sich die Aktualisierung auf halbem Weg selbst stoppen. Wenn das passiert ist, führe den Befehl in einem normalen Terminal noch einmal aus.
- **Wenn die zweite Zeile noch die alte Version zeigt,** hat npm 12 das Installationsprogramm nicht ausgeführt. Starte pi in einem Terminal und gib `/pi-web install` ein.
- **Ab beta.55** kannst du stattdessen die Schaltfläche zum Aktualisieren im eigenen pi-web dieses Computers nutzen. Bei einer älteren Version kann pi-web danach ausbleiben. Unter Linux startet `systemctl --user start pi-remote-control.service` es wieder.
- **Wenn du den Einrichtungsbefehl mit `PI_CODING_AGENT_DIR` ausgeführt hast,** liegt das Programm im Unterordner `bin` dieses Ordners. Nutze dann stattdessen diese Befehle mit dem Pfad dieses Ordners, sonst bekommst du ein zweites pi-web:

```bash
export PI_CODING_AGENT_DIR=/path/to/that/folder
export PI_WEB_INSTALL_DIR="$PI_CODING_AGENT_DIR/bin"
pi install npm:@ygncode/pi-web@beta
"$PI_CODING_AGENT_DIR/bin/pi-web" -version
```

Wenn das noch die alte Version zeigt, starte pi im selben Terminal und gib `/pi-web install` ein. Ohne `PI_WEB_INSTALL_DIR` findet es nichts zum Installieren.

Auf einem Mac hat diese erste Aktualisierung noch niemand ausprobiert.

### Einen Computer trennen

Entferne den Rechner auf der Website unter **Einstellungen → Rechner**. Oder führe das auf dem Computer aus und entferne ihn danach auf der Website:

```bash
~/.pi/agent/bin/pi-web remote disconnect
```

Wenn du pi-web mit dem Skript installiert hast, schreibe `pi-web` statt `~/.pi/agent/bin/pi-web`.

Das Trennen verwirft innerhalb von Sekunden auch eine Aktualisierung, die noch wartet. Wenn du den Rechner auf der Website entfernst, während er offline ist, geschieht das erst, wenn er sich wieder verbindet. Eine Aktualisierung, die schon begonnen hat, läuft weiter. [Mehr zu diesem Befehl](#the-piremotecontrol-website)

## Das Zugriffstoken

Das Token steht in `~/.config/pi-web/env` als `PI_WEB_TOKEN`.

| In pi | Was es tut |
|---|---|
| `/pi-web token` | Zeigt das Token |
| `/pi-web set-token NEW` | Ändert es. Führe danach `/pi-web restart` aus |

Ein Browser fragt einmal nach dem Token und merkt es sich 30 Tage lang. Nachdem du es geändert hast, muss auf jedem Gerät das neue eingegeben werden. So sorgst du auch dafür, dass ein verlorenes Handy pi-web nicht mehr öffnen kann.

**Ohne Token antwortet pi-web nur auf seinem eigenen Computer,** außer du nutzt `--insecure`. Es lehnt alles ab, was über Tailscale oder einen Proxy wie nginx oder Caddy kommt.

**Ein eigener Proxy** muss die Adresse weitergeben, unter der er aufgerufen wurde: den Header `Host`, mit dem Port. Sonst öffnet sich pi-web vielleicht, lehnt aber das eingegebene Token, Nachrichten, `!`-Befehle, neue Sitzungen und geänderte Einstellungen ab. Auch die Modellliste und Git können dann fehlschlagen.

Skripte können das Token als Header senden, `Authorization: Bearer TOKEN` oder `X-Pi-Token: TOKEN`. Für die meisten Skripte ist [pi-web-ctl](pi-web-ctl.md) einfacher.
