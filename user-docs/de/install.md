# Installation & Verwendung

## Funktionen

### Fernsteuerung

- Setze jede Sitzung im Browser fort, mit Text- oder Bildanhängen
- Lenke eine laufende Antwort mit einer Folgenachricht oder reihe Nachrichten ein, die nach ihrem Abschluss gesendet werden
- `/`-Palette für Prompt-Vorlagen und Skills, `@`-Autovervollständigung für Dateien und Ordner im Projekt
- Starte direkt aus der Weboberfläche eine ganz neue Sitzung für einen beliebigen Projektpfad
- Modellwechsel und Auswahl der Denkstufe im Browser, pro Sitzung
- Worker-Status pro Sitzung (idle / running / error) mit automatischer Wiederherstellung nach einem Absturz
- Mehrere Sitzungen laufen parallel — stoße in einer die Arbeit an und verfolge in einer anderen die Ausgabe
- Zeitpläne, die einen Prompt zeitgesteuert ausführen (`/schedules`), jede Ausführung in einer neuen Sitzung
- Schwebende btw-Nebenchats für kurze Fragen neben einer Sitzung
- Prüfe den noch nicht committeten Git-Diff, kommentiere Zeilen und sende das Review an pi
- `PI_WEB_TOKEN` für die sichere Freigabe im LAN — standardmäßig erforderlich bei jedem expliziten Binding an eine Nicht-Loopback-Adresse

### Sitzungen lesen

- Durchsuche Sitzungen nach Projekt, suche nach Namen und navigiere durch den gesamten Nachrichtenbaum
- Benenne Sitzungen um und archiviere oder lösche Sitzungen oder ganze Projekte über die Seitenleiste
- Automatische Sitzungstitel
- Artefakte-Tab für vom Agenten geschriebene Dateien und größere Codeblöcke; Notizen und Anmerkungen in derselben Seitenleiste
- Inkrementelle Live-Updates, während pi noch läuft (über fsnotify; Latenz im ms-Bereich)
- Folgemodus zum Mitverfolgen aktiver Sitzungen
- Deep Links zu einzelnen Nachrichten
- Token-, Kosten- und Modellnutzung pro Sitzung
- Ton-, Browser- und (über HTTPS) Push-Benachrichtigungen, wenn eine Antwort bereit ist
- Lade eine Sitzung als JSONL herunter
- Die pi-Befehle `/web`, `/remote`, `/refresh` und `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) zum Öffnen von Sitzungen, für den Remote-QR-Code, die Sitzungssynchronisierung und die Verwaltung des Servers und seines Tokens
- `/skill:pi-web` (`pi-web-ctl`), damit eine Sitzung pi-web in natürlicher Sprache steuern kann: Sitzungen erstellen, umbenennen und ihnen Nachrichten senden, Projekte hinzufügen sowie Zeitpläne, den Projekt-Notizblock und Einstellungen verwalten

## Voraussetzungen

- [Go](https://go.dev) 1.25+ (nur zum Bauen aus dem Quellcode)
- `pi` in deinem `PATH` für den Browser-Chat und den Modellwechsel
- Optional: `gh`, um Pull Requests anzuzeigen und zu öffnen
- Unter Windows: pi benötigt für sein Shell-Tool eine bash-Shell — [Git for Windows](https://git-scm.com/download/win) genügt (siehe die Windows-Dokumentation von pi)

## Installation

### Pi-Paket (empfohlen)

```bash
pi install npm:@ygncode/pi-web@beta
```

Dieser eine Befehl:
- Installiert das npm-pi-Paket im Paketverzeichnis von pi
- Führt das `postinstall`-Skript des Pakets aus (`install.sh`, unter Windows `install.ps1`)
- Lädt das zu deiner Paketversion und Plattform passende pi-web-Binary aus den GitHub Releases herunter
- Installiert es nach `~/.pi/agent/bin/pi-web` (`pi-web.exe` unter Windows)
- Richtet den Autostart bei der Anmeldung ein (launchd unter macOS, systemd unter Linux, ein Run-Key-Launcher unter Windows)
- Registriert die pi-Befehle `/web`, `/remote`, `/refresh` und `/pi-web` (mit `/pi-web help` siehst du die Unterbefehle, darunter `token` und `set-token`)

Die automatische Betitelung von Sitzungen ist in pi-web selbst eingebaut (nicht in der Erweiterung) und wird auf der Seite `/settings` konfiguriert. Sie ist standardmäßig aktiviert: pi-web benennt Sitzungen automatisch mit einer kostenlosen, eingebauten Wortheuristik (ohne KI) und vergibt bei jeder neuen Nachricht einen neuen Titel. Du kannst auf eine einmalige Betitelung pro Sitzung umstellen und/oder ein Modell auswählen, das anstelle der Heuristik intelligentere Titel schreibt.

Unter Linux wird der Autostart als systemd-Benutzerdienst unter `~/.config/systemd/user/pi-web.service` eingerichtet. Das Installationsprogramm schreibt dessen `ExecStart` auf den tatsächlichen Pfad des installierten Binarys um. Wenn Tailscale zur Laufzeit verfügbar ist, veröffentlicht pi-web den localhost-Server über Tailscale Serve HTTPS. Wenn systemd für Benutzer nicht verfügbar ist, starte es manuell mit `~/.pi/agent/bin/pi-web -o`.

So installierst du nur für ein bestimmtes Projekt (über `.pi/settings.json` mit deinem Team geteilt):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

Starte dann pi neu (oder führe `/reload` aus) und verwende `/web`, `/pi-web`, `/remote`, `/refresh`. Dein Zugriffstoken verwaltest du mit `/pi-web token` und `/pi-web set-token`.

Wenn npm beim Umbenennen von `@ygncode/pi-web` mit `ENOTEMPTY` abbricht, entferne die veralteten versteckten Sicherungsverzeichnisse von npm und installiere den Beta-Kanal erneut:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### Schnellinstallation (keine Build-Tools nötig)

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Dies lädt das neueste pi-web-Binary herunter, installiert es nach `/usr/local/bin` (unter Windows `~/.pi/agent/bin`) und richtet den Autostart bei der Anmeldung ein. Go, Node oder pi sind nicht erforderlich.

### Binary herunterladen

Vorgefertigte Binaries sind an jedes [GitHub Release](https://github.com/ygncode/pi-web/releases) angehängt.

```bash
# macOS (Apple Silicon)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-darwin-arm64
chmod +x pi-web

# macOS (Intel)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-darwin-amd64
chmod +x pi-web

# Linux (amd64)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-linux-amd64
chmod +x pi-web

# Linux (arm64)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-linux-arm64
chmod +x pi-web
```

```powershell
# Windows (x64)
irm -OutFile pi-web.exe https://github.com/ygncode/pi-web/releases/latest/download/pi-web-windows-amd64.exe

# Windows (ARM64)
irm -OutFile pi-web.exe https://github.com/ygncode/pi-web/releases/latest/download/pi-web-windows-arm64.exe
```

Verschiebe es dann in deinen PATH:

```bash
cp pi-web ~/.pi/agent/bin/
# or system-wide:
sudo cp pi-web /usr/local/bin/
```

### Aus dem Quellcode bauen

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build   # builds the Vite bundle, then embeds it into the Go binary

# optional: put it on PATH
cp pi-web ~/.pi/agent/bin/
```

Das Frontend-Bundle wird durch `web/assets_embed.go` eingebettet, daher muss
`web/dist` für `go build` bereits existieren. `make build` führt beide Schritte
in der richtigen Reihenfolge aus; wenn du von Hand baust, führe
`npm --prefix web install && npm --prefix web run build` vor
`go build ./cmd/pi-web` aus.

### Neben einer installierten Instanz entwickeln

Lass die installierte Instanz auf Port `31415` weiterlaufen und starte dann den
Quellcode-Checkout im Entwicklungsmodus:

```bash
make dev
```

Öffne `http://127.0.0.1:31416`. `make dev` setzt die interne
Entwicklungsumgebung `PI_WEB_DEV=1`, sodass sich der Quellcode-Checkout
Sitzungen, Einstellungen und SQLite-Daten mit der installierten Instanz teilt,
aber eine eigene Laufzeitsperre und Zustandsdatei für die Entwicklung behält.
Regulär installierte und manuell gestartete Instanzen bleiben unverändert und
behalten das ursprüngliche Einzelinstanz-Verhalten bei.

Um doppelte autonome Arbeit zu verhindern, führt der Entwicklungsmodus weder die
Zeitplan-Schleife noch die Abarbeitung der Chat-Warteschlange, die automatische
Betitelung oder Push-Benachrichtigungen aus. Direkte Anfragen über die
Entwicklungsoberfläche funktionieren weiterhin. Steuere nicht dieselbe
Chat-Sitzung aus beiden Instanzen gleichzeitig; jeder Prozess hat seine eigene
RPC-Worker-Verwaltung.

`make dev` benötigt [Air](https://github.com/air-verse/air) für das Hot Reload
von Go:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` ist interne Infrastruktur für die Entwicklung und kein
unterstützter Mehrinstanzmodus für den Produktivbetrieb.

## Deinstallation

```bash
pi remove npm:@ygncode/pi-web@beta
```

Dies führt das `preuninstall`-Skript des Pakets aus (`uninstall.sh`, unter
Windows `uninstall.ps1`), das die laufende Instanz stoppt und Folgendes
entfernt:

- das pi-web-Binary (`~/.pi/agent/bin/pi-web`, bzw. `/usr/local/bin/pi-web` bei eigenständigen Installationen)
- die Versionsdatei (`~/.pi/agent/pi-web-version`)
- die Laufzeit-Zustandsdatei (`~/.pi/agent/pi-web/pi-web-state.json`)
- die Autostart-Konfiguration (launchd-plist unter macOS, systemd-Benutzerdienst unter Linux, Run-Key-Eintrag + Launcher-Skripte unter Windows)

Deine Daten bleiben erhalten, sodass eine spätere Neuinstallation dort
weitermacht, wo du aufgehört hast: `~/.pi/agent/pi-web.sqlite`, deine
Sitzungsdateien unter `~/.pi/agent/sessions/` und `~/.config/pi-web/env`
(einschließlich `PI_WEB_TOKEN`). Entferne diese manuell, wenn du ganz von vorne
beginnen möchtest.

## Verwendung

```bash
# Start on the default port (31415)
pi-web

# Start and open a browser
pi-web -o

# Custom port
pi-web -p 8080

# Override bind host (loopback is unauthenticated by default)
pi-web --host 127.0.0.1

# Non-loopback bind requires a token — pi-web refuses to start otherwise
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web --host 192.168.1.50
```

Standardmäßig bindet sich pi-web an `127.0.0.1`. Wenn Tailscale mit MagicDNS läuft **und `PI_WEB_TOKEN` gesetzt ist**, führt pi-web außerdem `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` aus und gibt die HTTPS-URL im Tailnet aus. Ohne Token bleibt pi-web auf Loopback beschränkt und überspringt Tailscale Serve, sodass andere Geräte im Tailnet den Agenten nicht ohne Authentifizierung erreichen können. Auch jedes explizite Binding an eine Nicht-Loopback-Adresse setzt voraus, dass `PI_WEB_TOKEN` gesetzt ist; mit `--insecure` kannst du dies für lokale Tests übergehen.

## Fernzugriff

Lass pi-web lokal lauschen und verwende dann die ausgegebene Tailscale-HTTPS-URL von deinem Smartphone oder Laptop im Tailnet aus.

Unter macOS installierst und öffnest du Tailscale interaktiv, bestätigst die Administratorabfrage und meldest dich an. Führe dann `/pi-web restart` und anschließend `/remote` aus.

Unter Linux solltest du deinem Benutzer erlauben, Tailscale zu verwalten, bevor du pi-web installierst oder ausführst. Andernfalls kann `tailscale serve` sudo erfordern und der Autostart fehlschlagen:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> Standardmäßig verweigert pi-web das Binding an eine Nicht-Loopback-Adresse, sofern `PI_WEB_TOKEN` nicht gesetzt ist — andernfalls könnte jeder, der die gebundene Adresse erreicht, Sitzungen ansehen und Anweisungen an pi senden. Um diese Schutzmaßnahme für Tests im lokalen Netzwerk zu übergehen, übergib `--insecure`. **Verwende `--insecure` nicht mit Tailscale oder mit einer Adresse, die von außerhalb deines Rechners erreichbar ist.**
>
> Clients können das Token über den Header `Authorization: Bearer <token>`, den Header `X-Pi-Token` oder einmalig über `?token=<token>` (bzw. die Anmeldeabfrage) übergeben. Kommt das Token über den Query-String an, setzt pi-web ein `pi_token`-Cookie und leitet auf dieselbe URL ohne Token weiter, sodass es nicht in der Adressleiste oder im Browserverlauf verbleibt. Für Skripte und Automatisierung ist die Header-Variante vorzuziehen.

## Deine anderen Rechner nutzen

Ein einziges pi-web kann die pi-Sitzungen auf deinen anderen Rechnern anzeigen und fortsetzen, zum Beispiel auf einem Desktop-PC und einem Heimserver. Du öffnest pi-web auf einem Rechner, und es verbindet sich über Tailscale mit den anderen. Jeder Rechner behält seine eigenen Sitzungen, Repositorys, Werkzeuge und seine eigene Modellanmeldung.

> **Sicherheit:** Wer dieses pi-web nutzen kann, kann auf jedem Rechner, den du hinzufügst, Befehle ausführen. Füge nur Rechner hinzu, die dir gehören, halte beide Tokens geheim und füge sie nur zu einem pi-web hinzu, dem du genauso vertraust wie den Rechnern selbst. Der Zugriff ist einseitig: Der hinzugefügte Rechner kann diesen nicht nutzen.

**Auf jedem Rechner, den du hinzufügen möchtest:**

1. Installiere pi und melde dich bei einem Modellanbieter an.
2. Installiere Tailscale und tritt demselben Tailnet bei.
3. Installiere pi-web. Es muss eine Version sein, die **Einstellungen → Rechner** enthält.
4. Ermittle die URL mit `/pi-web status` und das Token mit `/pi-web token`, beides innerhalb von pi. Verwende die `remote:`-URL und lass `?token=` und alles danach weg. Sie sollte so aussehen: `https://machine.tailnet.ts.net:31415`.

**Auf dem Rechner, auf dem du pi-web öffnest:**

1. Stelle sicher, dass auch er ein Token hat. Ohne Token verweigert pi-web das Hinzufügen von Rechnern. Wenn `/pi-web token` keines anzeigt, setze eines mit `/pi-web set-token <token>` und führe dann `/pi-web restart` aus. Ein Neustart beendet alle laufenden Sitzungen.
2. Öffne **Einstellungen → Rechner** und wähle **Rechner hinzufügen**.
3. Gib die Tailscale-URL und das Token des anderen Rechners ein, wähle **Verbindung testen** und speichere dann.

In der Kopfzeile gibt es jetzt eine Rechner-Schaltfläche. Sie steht zunächst auf **Alle Rechner**, womit alles an einem Ort angezeigt wird:

- Die Seitenleiste listet die Projekte und Sitzungen aller Rechner auf, nach Rechner gruppiert.
- **Projekte verwalten** hat ein Menü **Rechner**, mit dem du auswählst, welchen Rechner du änderst.
- Die Suche (`⌘K`) findet Sitzungen auf allen Rechnern, sobald du tippst.

Die Leiste unter dem Nachrichtenfeld zeigt, wie viel CPU und Arbeitsspeicher der Rechner der Sitzung gerade nutzt. Du kannst sie unter **Einstellungen → Sitzungsanzeige** ausschalten.

Um nur einen Rechner auf einmal zu sehen, wähle ihn über die Schaltfläche in der Kopfzeile aus. pi-web merkt sich deine Wahl in diesem Browser.

Jede Sitzung läuft weiterhin auf ihrem eigenen Rechner, und das Nachrichtenfeld zeigt an, auf welchem. Dateien, Git, Notizen, Modelle und MCP-Server der Sitzung gehören zu diesem Rechner, ebenso seine Zeitpläne. Design, Schriftarten, Sprache und Töne bleiben auf allen gleich. Du kannst Sitzungen von verschiedenen Rechnern in verschiedenen Tabs geöffnet haben. Um mehrere Sitzungs-Tabs gleichzeitig offen zu halten, verwende die Tailscale-HTTPS-URL: Über `http://127.0.0.1` kann ein dritter Tab aufhören zu laden.

### Einstellungen für mehrere Rechner

Unter **Einstellungen** in dem pi-web, das du öffnest, verwaltest du alle deine Rechner.

- **Gemeinsam für alle Rechner:** Design, Schriftarten, Sprache, Töne, Benachrichtigungen und was Sitzungen anzeigen. Du änderst es einmal, und es gilt für die Sitzungen aller Rechner.
- **Separat für jeden Rechner:** Standardmodell, MCP-Server, Zeitpläne, Sitzungstitel und einige weitere Optionen. Wähle oben im Abschnitt einen Rechner aus und ändere dann seine Einstellungen. **Zeitpläne** listet alle Rechner gleichzeitig auf.

Die Seite **Zeitpläne** listet die Zeitpläne aller Rechner auf. Jeder läuft auf dem Rechner, zu dem er gehört, und nur solange dort pi-web läuft.

Die Einstellungen eines Rechners kannst du nicht ändern, solange er offline ist. Die anderen funktionieren weiterhin.

### Rechnerstatus

| Status | Was zu tun ist |
|---|---|
| Bereit | Nichts |
| Offline | Die anderen Rechner funktionieren weiterhin. Prüfe, ob der Rechner eingeschaltet und mit Tailscale verbunden ist und ob pi-web darauf läuft |
| Token abgelehnt | Sein Token hat sich geändert. Bearbeite den Rechner und gib das neue ein |
| pi-web-Update erforderlich | Aktualisiere ihn von hier aus, siehe unten |
| pi hat kein nutzbares Modell | Melde dich auf diesem Rechner in pi bei einem Modellanbieter an |

### pi-web auf deinen Rechnern aktualisieren

**Einstellungen → Rechner** zeigt die Version jedes Rechners an, auch die des Rechners, auf dem du gerade bist. **Nach Updates suchen** prüft, ob es ein neues Release gibt. **Aktualisieren** aktualisiert einen Rechner, und **Alle aktualisieren** aktualisiert jeden Rechner, der es benötigt. Du kannst die Seite währenddessen schließen.

- pi-web startet auf jedem Rechner nach dessen Update neu. **Dies beendet die Sitzungen, die pi-web dort ausführt**, und pi-web zeigt vor deiner Bestätigung an, wie viele es sind. Wird dort vor dem Neustart eine weitere Sitzung gestartet, startet pi-web nicht neu: Der Rechner führt weiterhin die alte Version aus, und du kannst ihn später erneut aktualisieren. Eine Nachricht, die in den letzten Sekunden vor einem Neustart gesendet wird, kann dennoch verloren gehen. Beginne daher keine Arbeit auf einem Rechner, während er aktualisiert wird.
- **Alle aktualisieren** aktualisiert zuerst die anderen Rechner und zuletzt den, auf dem du bist. Schlägt einer fehl, wird dort abgebrochen und angezeigt, was schiefgelaufen ist.
- Rechner, die ausgeschaltet sind, ihr Token ablehnen oder einen Entwicklungs-Build ausführen, werden ausgelassen.
- Wenn du pi-web auf einem Rechner von Hand gestartet hast, kann es nach dem Update durch nichts wieder gestartet werden. pi-web installiert dann das Update und bittet dich, es dort neu zu starten. Version beta.45 und älter können dies nicht erkennen: pi-web wird dort beendet, und du musst es erneut starten.

Du kannst auch pi darum bitten, zum Beispiel mit „update pi-web on all my machines“.

Wenn du einen Rechner entfernst, wird er nur aus der Liste genommen; seine Sitzungen bleiben, wo sie sind. Um den Zugriff zu widerrufen, etwa nach dem Verlust eines Laptops, ändere `PI_WEB_TOKEN` auf den Rechnern, die zu ihm hinzugefügt waren, und starte dann pi-web auf jedem davon neu.

Die eingegebenen Tokens werden in `~/.pi/agent/pi-web/machines.json` gespeichert, die nur dein Benutzer lesen kann.

### Headless: ein Rechner ohne eigene Webseiten

Wenn du einen Rechner nur über ein anderes pi-web nutzt, kannst du seine eigenen Webseiten abschalten. Dies wird als Headless-Modus bezeichnet. Es ist dasselbe pi-web: Sitzungen, Zeitpläne und Einstellungen funktionieren wie zuvor, aber nur über das pi-web, zu dem der Rechner hinzugefügt wurde. Die eigene Adresse des Rechners zeigt weder Seiten noch ein Anmeldeformular.

Füge den Rechner zuerst zu deinem Haupt-pi-web hinzu und prüfe, ob sein Status **Bereit** ist.

**Einschalten.** Auf dem Rechner, der keine Seiten haben soll:

1. Füge diese Zeile zu `~/.config/pi-web/env` hinzu:

   ```
   PI_WEB_HEADLESS=1
   ```

2. Führe `/pi-web restart` in pi aus. Dies beendet die Sitzungen, die auf diesem Rechner laufen.

**Ausschalten.** Entferne die Zeile und führe dann erneut `/pi-web restart` aus.

Wenn du pi-web von Hand startest, verwende stattdessen `pi-web --headless`. Der Headless-Modus benötigt ein Token: Ohne Token startet pi-web nicht.

> Solange ein Rechner headless ist und dein Haupt-pi-web ausgeschaltet ist, kannst du diesen Rechner nicht über einen Browser erreichen. Du kannst pi weiterhin in seinem Terminal verwenden.

## Browser-Chat

Öffne eine Sitzungsseite und verwende das Eingabefeld am unteren Rand, um genau diese Sitzung fortzusetzen.

- `Enter` sendet, `Shift+Enter` fügt einen Zeilenumbruch ein
- Füge Bilder direkt in das Eingabefeld ein oder wähle sie über die Anhang-Schaltfläche aus
- Die Modellauswahl und die Auswahl der Denkstufe befinden sich in der Symbolleiste des Eingabefelds — Änderungen wirken sich sofort auf den zugrunde liegenden pi-Worker aus
- Während pi arbeitet, reiht `Enter` eine Nachricht bis zum Ende des Durchlaufs ein, und `Ctrl+Enter` (oder `⌘Enter`) lenkt die aktuelle Antwort. Auf dem Smartphone reihst du die Nachricht ein und tippst zum Lenken auf den Pfeil in ihrer Zeile. Die Stopp-Schaltfläche bricht den Durchlauf ab
- Tippe `/` am Anfang einer Nachricht für Prompt-Vorlagen und Skills oder `@` an beliebiger Stelle für einen Datei- oder Ordnerpfad
- Jede aktive Sitzung erhält ihren eigenen `pi --mode rpc`-Worker, sodass sich verschiedene Sitzungen nicht gegenseitig blockieren

## Autostart bei der Anmeldung

### macOS

```bash
cp init/com.pi-web.plist ~/Library/LaunchAgents/
launchctl load ~/Library/LaunchAgents/com.pi-web.plist
```

### Linux (systemd)

```bash
# Install the systemd user service
mkdir -p ~/.config/systemd/user
cp init/pi-web.service ~/.config/systemd/user/

# Optional: set your PI_WEB_TOKEN for non-loopback binds
# (or use /pi-web set-token <token> from inside pi)
mkdir -p ~/.config/pi-web
echo 'PI_WEB_TOKEN=your-token-here' > ~/.config/pi-web/env

# Enable and start
systemctl --user daemon-reload
systemctl --user enable --now pi-web.service

# Check status
systemctl --user status pi-web.service

# View logs
journalctl --user -u pi-web.service -f
```

> Damit der Dienst schon beim Booten (vor der Anmeldung) startet, verwende stattdessen einen Systemdienst:
> Kopiere `init/pi-web.service` nach `/etc/systemd/system/` und verwende `sudo systemctl`.

### Windows

Das Installationsprogramm richtet dies automatisch ein, ohne Administratorrechte
zu benötigen: Ein Eintrag `pi-web` unter
`HKCU\Software\Microsoft\Windows\CurrentVersion\Run` startet bei der Anmeldung
`~/.config/pi-web/pi-web-start.vbs`, das nach dem Laden von
`~/.config/pi-web/env` (`PI_WEB_TOKEN`, `PATH`, ...) das Binary verborgen (ohne
Konsolenfenster) startet.

So verwaltest du es von Hand:

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Unter Windows gibt es keine Dienstüberwachung: Wenn pi-web abstürzt, bleibt es
bis zur nächsten Anmeldung beendet (auf den anderen Plattformen starten
launchd/systemd es automatisch neu).

## Fehlerbehebung

### Ein Provider funktioniert im Terminal, aber seine Modelle fehlen in pi-web

Der Provider bezieht seine Anmeldedaten vermutlich aus einer Variable, die du in `~/.zshrc` oder `~/.bashrc` gesetzt hast. Das pi-web, das bei der Anmeldung startet, liest diese Dateien nicht. Trage die Variable zusätzlich in `~/.config/pi-web/env` ein.

Wenn sich zum Beispiel Claude Code mit `CLAUDE_CODE_OAUTH_TOKEN` anmeldet:

1. Füge diese Zeile in `~/.config/pi-web/env` ein, ohne `export` und ohne Anführungszeichen:

   ```
   CLAUDE_CODE_OAUTH_TOKEN=your-token-here
   ```

2. Führe `/pi-web restart` in pi aus. Dadurch werden die Sitzungen beendet, die pi-web gerade ausführt.

Die Modelle erscheinen dann in der Modellauswahl. Wenn du das Token später änderst, ändere es auch in dieser Datei und starte erneut neu.

Unter macOS ist dafür eine neuere Version als beta.45 erforderlich. Wenn du pi-web unter macOS oder Linux von Hand startest, liest es diese Datei nicht: Es verwendet die Variablen des Terminals, aus dem du es startest.
