# Installation & Verwendung

## Funktionen

### Fernsteuerung

- Jede Sitzung im Browser fortsetzen, mit Text- oder Bildanhängen
- Eine laufende Antwort mit einer Folgenachricht steuern oder Nachrichten in die Warteschlange stellen, die nach dem Abschluss gesendet werden
- `/`-Palette für Prompt-Vorlagen und Skills, `@`-Autovervollständigung für Dateien und Ordner im Projekt
- Eine ganz neue Sitzung für einen beliebigen Projektpfad starten, direkt aus der Weboberfläche
- Modellwechsel und Auswahl der Denkstufe im Browser, pro Sitzung
- Worker-Status pro Sitzung (inaktiv / läuft / Fehler) mit automatischer Wiederherstellung nach einem Absturz
- Mehrere Sitzungen laufen parallel — in einer die Arbeit anstoßen, in einer anderen den Stream verfolgen
- Zeitpläne, die einen Prompt zeitgesteuert ausführen (`/schedules`), jede Ausführung in einer neuen Sitzung
- Schwebende btw-Nebenchats für schnelle Fragen neben einer Sitzung
- Den nicht committeten Git-Diff prüfen, Zeilen kommentieren und das Review an pi senden
- `PI_WEB_TOKEN` für sichere Freigabe im LAN — standardmäßig erforderlich für jede explizite Bindung außerhalb von Loopback

### Sitzungen lesen

- Sitzungen nach Projekt durchsuchen, nach Namen suchen und im vollständigen Nachrichtenbaum navigieren
- Sitzungen umbenennen sowie Sitzungen oder ganze Projekte archivieren oder löschen, direkt in der Seitenleiste
- Automatische Sitzungstitel
- Artefakte-Tab für vom Agenten geschriebene Dateien und größere Codeblöcke; Notizen und Anmerkungen in derselben Seitenleiste
- Inkrementelle Live-Aktualisierungen, während pi noch läuft (über fsnotify; Latenz im Millisekundenbereich)
- Folgemodus zum Mitverfolgen aktiver Sitzungen
- Deep Links zu einzelnen Nachrichten
- Token-, Kosten- und Modellnutzung pro Sitzung
- Ton-, Browser- und (über HTTPS) Push-Benachrichtigungen, wenn eine Antwort bereit ist
- Eine Sitzung als JSONL herunterladen
- Statische Snapshots als geheime GitHub Gists teilen
- Die pi-Befehle `/web`, `/remote`, `/refresh` und `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) zum Öffnen von Sitzungen, für den Remote-QR-Code, zur Sitzungssynchronisierung und zur Verwaltung des Servers und seines Tokens
- `/skill:pi-web` (`pi-web-ctl`), damit eine Sitzung pi-web in natürlicher Sprache steuern kann: Sitzungen erstellen, umbenennen und ihnen Nachrichten senden, Projekte hinzufügen sowie Zeitpläne, den Projekt-Notizblock und Einstellungen verwalten

## Voraussetzungen

- [Go](https://go.dev) 1.25+ (nur zum Bauen aus dem Quellcode)
- `pi` in deinem `PATH` für Browser-Chat/Modellwechsel
- Optional: `gh` zum Teilen
- Unter Windows: pi benötigt für sein Shell-Tool eine Bash-Shell — [Git for Windows](https://git-scm.com/download/win) reicht aus (siehe die Windows-Dokumentation von pi)

## Installation

### Pi-Paket (empfohlen)

```bash
pi install npm:@ygncode/pi-web@beta
```

Dieser eine Befehl:
- Installiert das npm-pi-Paket im Paketverzeichnis von pi
- Führt das `postinstall`-Skript des Pakets aus (`install.sh` bzw. `install.ps1` unter Windows)
- Lädt die zu deiner Paketversion und Plattform passende pi-web-Binärdatei von GitHub Releases herunter
- Installiert sie unter `~/.pi/agent/bin/pi-web` (`pi-web.exe` unter Windows)
- Richtet den Autostart bei der Anmeldung ein (launchd unter macOS, systemd unter Linux, ein Run-Key-Launcher unter Windows)
- Registriert die pi-Befehle `/web`, `/remote`, `/refresh` und `/pi-web` (`/pi-web help` zeigt die Unterbefehle, darunter `token` und `set-token`)

Die automatische Betitelung von Sitzungen ist in pi-web integriert (nicht in die Erweiterung) und wird auf der Seite `/settings` konfiguriert. Sie ist standardmäßig aktiviert: pi-web benennt Sitzungen automatisch mithilfe einer kostenlosen integrierten Wortheuristik (keine KI) und vergibt bei jeder neuen Nachricht einen neuen Titel. Du kannst auf eine einmalige Betitelung pro Sitzung umstellen und/oder ein Modell auswählen, das anstelle der Heuristik intelligentere Titel schreibt.

Unter Linux wird der Autostart als systemd-Benutzerdienst unter `~/.config/systemd/user/pi-web.service` konfiguriert. Der Installer schreibt dessen `ExecStart` auf den tatsächlichen Pfad der installierten Binärdatei um. Wenn Tailscale zur Laufzeit verfügbar ist, veröffentlicht pi-web den localhost-Server über Tailscale Serve HTTPS. Wenn systemd für Benutzer nicht verfügbar ist, starte pi-web manuell mit `~/.pi/agent/bin/pi-web -o`.

So installierst du nur für ein bestimmtes Projekt (über `.pi/settings.json` mit deinem Team geteilt):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

Starte pi anschließend neu (oder führe `/reload` aus) und verwende `/web`, `/pi-web`, `/remote`, `/refresh`. Verwalte dein Zugriffstoken mit `/pi-web token` und `/pi-web set-token`.

Wenn npm beim Umbenennen von `@ygncode/pi-web` mit `ENOTEMPTY` abbricht, entferne die veralteten versteckten Backup-Verzeichnisse von npm und installiere den beta-Kanal neu:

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

Dies lädt die neueste pi-web-Binärdatei herunter, installiert sie nach `/usr/local/bin` (`~/.pi/agent/bin` unter Windows) und richtet den Autostart bei der Anmeldung ein. Weder Go noch Node noch pi sind erforderlich.

### Binärdatei herunterladen

Vorkompilierte Binärdateien sind jedem [GitHub Release](https://github.com/ygncode/pi-web/releases) beigefügt.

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

Verschiebe sie dann in deinen PATH:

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
`web/dist` vorhanden sein, bevor `go build` ausgeführt wird. `make build` erledigt beide Schritte in der richtigen Reihenfolge; wenn du
von Hand baust, führe `npm --prefix web install && npm --prefix web run build` vor
`go build ./cmd/pi-web` aus.

### Parallel zu einer installierten Instanz entwickeln

Lass die installierte Instanz auf Port `31415` laufen und starte dann den
Quellcode-Checkout im Entwicklungsmodus:

```bash
make dev
```

Öffne `http://127.0.0.1:31416`. `make dev` setzt die interne Entwicklungsumgebung
`PI_WEB_DEV=1`, sodass der Quellcode-Checkout Sitzungen, Einstellungen und
SQLite-Daten mit der installierten Instanz teilt, aber eine separate Laufzeitsperre
und Zustandsdatei für die Entwicklung verwendet. Regulär installierte und manuell gestartete Instanzen
bleiben unverändert und behalten das ursprüngliche Einzelinstanz-Verhalten bei.

Um doppelte autonome Arbeit zu vermeiden, führt der Entwicklungsmodus weder die
Zeitplan-Schleife noch die Abarbeitung der Chat-Warteschlange, die automatische Betitelung oder Push-Benachrichtigungen aus. Direkte
Anfragen über die Entwicklungsoberfläche funktionieren weiterhin. Steuere dieselbe
Chat-Sitzung nicht gleichzeitig aus beiden Instanzen; jeder Prozess hat seinen eigenen RPC-Worker-Manager.

`make dev` benötigt [Air](https://github.com/air-verse/air) für Go-Hot-Reload:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` ist interne Infrastruktur für die Entwicklungsumgebung, kein unterstützter
Mehrinstanzmodus für den Produktivbetrieb.

## Deinstallation

```bash
pi remove npm:@ygncode/pi-web@beta
```

Dies führt das `preuninstall`-Skript des Pakets aus (`uninstall.sh` bzw. `uninstall.ps1`
unter Windows), das die laufende Instanz stoppt und Folgendes entfernt:

- die pi-web-Binärdatei (`~/.pi/agent/bin/pi-web` oder `/usr/local/bin/pi-web` bei eigenständigen Installationen)
- die Versionsdatei (`~/.pi/agent/pi-web-version`)
- die Laufzeit-Zustandsdatei (`~/.pi/agent/pi-web/pi-web-state.json`)
- die Autostart-Konfiguration (launchd-plist unter macOS, systemd-Benutzerdienst unter Linux, Run-Key-Eintrag + Launcher-Skripte unter Windows)

Deine Daten bleiben erhalten, sodass eine spätere Neuinstallation dort weitermacht, wo du aufgehört hast:
`~/.pi/agent/pi-web.sqlite`, deine Sitzungsdateien unter `~/.pi/agent/sessions/`
und `~/.config/pi-web/env` (einschließlich `PI_WEB_TOKEN`). Entferne diese manuell, wenn du ganz von vorn beginnen möchtest.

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

Standardmäßig bindet sich pi-web an `127.0.0.1`. Wenn Tailscale mit MagicDNS läuft **und `PI_WEB_TOKEN` gesetzt ist**, führt pi-web außerdem `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` aus und gibt die HTTPS-Tailnet-URL aus. Ohne Token bleibt pi-web auf Loopback beschränkt und überspringt Tailscale Serve, sodass Tailnet-Peers den Agenten nicht ohne Authentifizierung erreichen können. Auch jede explizite Bindung außerhalb von Loopback erfordert, dass `PI_WEB_TOKEN` gesetzt ist; übergib `--insecure`, um dies für lokale Tests zu umgehen.

## Fernzugriff

Lass pi-web lokal lauschen und verwende dann die ausgegebene Tailscale-HTTPS-URL auf deinem Smartphone oder Laptop im Tailnet.

Unter macOS installierst und öffnest du Tailscale interaktiv, bestätigst die Administratorabfrage und meldest dich an. Führe dann `/pi-web restart` aus, gefolgt von `/remote`.

Unter Linux erlaubst du deinem Benutzer die Verwaltung von Tailscale, bevor du pi-web installierst/ausführst, da `tailscale serve` sonst möglicherweise sudo erfordert und der Autostart fehlschlagen kann:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> Standardmäßig weigert sich pi-web, sich an eine Adresse außerhalb von Loopback zu binden, sofern `PI_WEB_TOKEN` nicht gesetzt ist — andernfalls könnte jeder, der die gebundene Adresse erreichen kann, Sitzungen einsehen und Anweisungen an pi senden. Um diesen Schutz für Tests im lokalen Netzwerk zu umgehen, übergib `--insecure`. **Verwende `--insecure` nicht mit Tailscale oder einer Adresse, die von außerhalb deines Rechners erreichbar ist.**
>
> Clients können das Token über den Header `Authorization: Bearer <token>`, den Header `X-Pi-Token` oder einmalig über `?token=<token>` (oder die Anmeldeaufforderung) übergeben. Wenn das Token über den Query-String ankommt, setzt pi-web ein `pi_token`-Cookie und leitet auf dieselbe URL ohne das Token weiter, damit es nicht in der Adressleiste oder im Browserverlauf verbleibt. Bevorzuge für Skripte und Automatisierung die Header-Variante.

## Browser-Chat

Öffne eine Sitzungsseite und verwende das Eingabefeld am unteren Rand, um genau diese Sitzung fortzusetzen.

- `Enter` sendet, `Shift+Enter` fügt einen Zeilenumbruch ein
- Füge Bilder direkt in das Eingabefeld ein oder wähle sie über die Anhängen-Schaltfläche aus
- Die Modellauswahl und die Auswahl der Denkstufe befinden sich in der Symbolleiste des Eingabefelds — Änderungen wirken sich sofort auf den zugrunde liegenden pi-Worker aus
- Während pi arbeitet, stellt `Enter` eine Nachricht bis zum Ende des Laufs in die Warteschlange, und `Ctrl+Enter` (oder `⌘Enter`) steuert die aktuelle Antwort. Auf dem Smartphone stellst du die Nachricht in die Warteschlange und tippst zum Steuern auf den Pfeil in ihrer Zeile. Die Stopp-Schaltfläche bricht den Lauf ab
- Gib am Anfang einer Nachricht `/` für Prompt-Vorlagen und Skills ein oder an beliebiger Stelle `@` für einen Datei- oder Ordnerpfad
- Jede aktive Sitzung erhält ihren eigenen dedizierten `pi --mode rpc`-Worker, sodass sich verschiedene Sitzungen nicht gegenseitig blockieren

## Sitzungen teilen

Öffne auf einer Sitzungsseite das Menü mit den Sitzungsaktionen und wähle **Teilen**, um einen geheimen GitHub Gist zu erstellen.

Voraussetzungen:
- `gh` ist installiert
- `gh auth login` ist abgeschlossen

Das Teilen liefert:
- die URL des geheimen Gists
- eine Vorschau-URL unter `https://pi.dev/session/#<gistId>`

Geteilte Gists sind Snapshots und werden nicht live aktualisiert.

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

> Damit der Dienst beim Systemstart (vor der Anmeldung) startet, verwende stattdessen einen Systemdienst:
> Kopiere `init/pi-web.service` nach `/etc/systemd/system/` und verwende `sudo systemctl`.

### Windows

Der Installer konfiguriert dies automatisch, ohne dass Administratorrechte nötig sind: Ein
`pi-web`-Eintrag unter `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`
startet bei der Anmeldung `~/.config/pi-web/pi-web-start.vbs`, das die Binärdatei
versteckt (ohne Konsolenfenster) startet, nachdem `~/.config/pi-web/env`
(`PI_WEB_TOKEN`, `PATH`, ...) geladen wurde.

So verwaltest du es von Hand:

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Unter Windows gibt es keine Dienstüberwachung: Wenn pi-web abstürzt, bleibt es
bis zur nächsten Anmeldung beendet (auf den anderen Plattformen starten launchd/systemd
es automatisch neu).
