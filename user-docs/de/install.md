# Installation & Nutzung

## Funktionen

### Fernbedienung

- Setze jede Session im Browser mit Text- oder Bildanhängen fort
- Lenke eine laufende Antwort mit einer Nachricht nach, oder stelle Nachrichten in die Warteschlange, die gesendet werden, sobald sie fertig ist
- `/` Palette für Prompt-Vorlagen und Skills, `@` Autovervollständigung für Dateien und Ordner im Projekt
- Starte eine brandneue Session für jeden Projektpfad direkt aus der Web-UI
- Modellwechsel und Auswahl der Denkstufe im Browser, pro Session
- Worker-Status pro Session (idle / running / error) mit automatischer Wiederherstellung nach einem Absturz
- Mehrere Sessions laufen parallel — starte Arbeit in einer und beobachte, wie eine andere streamt
- Zeitpläne, die einen Prompt zeitgesteuert ausführen (`/schedules`), jeder Lauf in einer neuen Session
- Schwebende btw-Seitenchats für schnelle Fragen neben einer Session
- Prüfe den nicht committeten git-Diff, kommentiere Zeilen und sende das Review an pi
- `PI_WEB_TOKEN` für sichere LAN-Freigabe — standardmäßig erforderlich für jede explizite Bindung außerhalb von Loopback

### Sessions lesen

- Durchsuche Sessions nach Projekt, suche nach Namen und navigiere durch den vollständigen Nachrichtenbaum
- Benenne Sessions um und archiviere oder lösche Sessions oder ganze Projekte über die Seitenleiste
- Automatische Session-Titel
- Artefakt-Tab für Dateien, die der Agent geschrieben hat, und größere Codeblöcke; Notizen und Anmerkungen in derselben Seitenleiste
- Live-Inkrementelle Aktualisierungen, während pi noch läuft (über fsnotify; ~ms Latenz)
- Folgemodus zum Mitlesen aktiver Sessions
- Deeplinks zu einzelnen Nachrichten
- Token-, Kosten- und Modellnutzung pro Session
- Sound-, Browser- und (über HTTPS) Push-Benachrichtigungen, wenn eine Antwort bereit ist
- Lade eine Session als JSONL herunter
- Teile statische Snapshots als geheime GitHub Gists
- `/web`, `/remote`, `/refresh` und `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) pi-Befehle zum Öffnen von Sessions, für Remote-QR, Session-Synchronisierung und zur Verwaltung des Servers und seines Tokens
- `/skill:pi-web-schedule`, `/skill:pi-web-notes`, `/skill:pi-web-settings` (`pi-web-ctl`), damit eine Session Zeitpläne, das Projekt-Scratchpad und Einstellungen in natürlicher Sprache verwalten kann

## Voraussetzungen

- [Go](https://go.dev) 1.25+ (nur für den Build aus dem Quellcode)
- `pi` in deinem `PATH` für Browser-Chat/Modellwechsel
- Optional: `gh` zum Teilen
- Unter Windows: pi benötigt eine Bash-Shell für sein Shell-Tool — [Git for Windows](https://git-scm.com/download/win) reicht aus (siehe pis Windows-Dokumentation)

## Installation

### Pi-Paket (empfohlen)

```bash
pi install npm:@ygncode/pi-web@beta
```

Dieser einzelne Befehl:
- Installiert das npm-pi-Paket im Paketverzeichnis von pi
- Führt das `postinstall`-Skript des Pakets aus (`install.sh`, oder `install.ps1` unter Windows)
- Lädt die passende pi-web-Binärdatei für deine Paketversion und Plattform von GitHub Releases herunter
- Installiert sie nach `~/.pi/agent/bin/pi-web` (`pi-web.exe` unter Windows)
- Richtet den Autostart bei der Anmeldung ein (launchd unter macOS, systemd unter Linux, ein Run-Key-Launcher unter Windows)
- Registriert die pi-Befehle `/web`, `/remote`, `/refresh` und `/pi-web` (führe `/pi-web help` aus, um seine Unterbefehle zu sehen, einschließlich `token` und `set-token`)

Die automatische Session-Titulierung ist in pi-web eingebaut (nicht in der Extension) und wird auf der Seite `/settings` konfiguriert. Sie ist standardmäßig aktiviert: pi-web benennt Sessions automatisch mithilfe einer kostenlosen integrierten Wortheuristik (ohne KI) und tituliert bei jeder neuen Nachricht neu. Du kannst auf eine einmalige Titulierung pro Session umschalten und/oder ein Modell auswählen, das intelligentere Titel statt der Heuristik schreibt.

Unter Linux wird der Autostart als Benutzer-systemd-Dienst unter `~/.config/systemd/user/pi-web.service` konfiguriert. Der Installer schreibt dessen `ExecStart` auf den tatsächlichen Pfad der installierten Binärdatei um. Wenn Tailscale zur Laufzeit verfügbar ist, veröffentlicht pi-web den localhost-Server mit Tailscale Serve HTTPS. Wenn Benutzer-systemd nicht verfügbar ist, führe es manuell mit `~/.pi/agent/bin/pi-web -o` aus.

Um nur für ein bestimmtes Projekt zu installieren (mit deinem Team über `.pi/settings.json` geteilt):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

Starte dann pi neu (oder führe `/reload` aus) und verwende `/web`, `/pi-web`, `/remote`, `/refresh`. Verwalte deinen Zugriffstoken mit `/pi-web token` und `/pi-web set-token`.

Wenn npm mit `ENOTEMPTY` beim Umbenennen von `@ygncode/pi-web` abbricht, entferne die veralteten versteckten Backup-Verzeichnisse von npm und installiere den Beta-Kanal erneut:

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

Dies lädt die neueste pi-web-Binärdatei herunter, installiert sie nach `/usr/local/bin` (`~/.pi/agent/bin` unter Windows) und richtet den Autostart bei der Anmeldung ein. Kein Go, Node oder pi erforderlich.

### Binärdatei herunterladen

Vorgebaute Binärdateien sind an jedes [GitHub Release](https://github.com/ygncode/pi-web/releases) angehängt.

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

Das Frontend-Bundle wird von `web/assets_embed.go` eingebettet, daher benötigt `go build`, dass `web/dist` zuerst existiert. `make build` führt beide Schritte der Reihe nach aus; wenn du von Hand baust, führe `npm --prefix web install && npm --prefix web run build` vor `go build ./cmd/pi-web` aus.

### Entwickeln neben einer installierten Instanz

Lass die installierte Instanz auf Port `31415` laufen und starte dann den Quellcode-Checkout im Entwicklungsmodus:

```bash
make dev
```

Öffne `http://127.0.0.1:31416`. `make dev` setzt die interne Entwicklungsumgebung `PI_WEB_DEV=1`, sodass der Quellcode-Checkout Sessions, Einstellungen und SQLite-Daten mit der installierten Instanz teilt, während er eine separate Entwicklungs-Runtime-Sperre und -Zustandsdatei beibehält. Regulär installierte und manuell gestartete Instanzen bleiben unverändert und behalten das ursprüngliche Single-Instance-Verhalten.

Um doppelte autonome Arbeit zu verhindern, führt der Entwicklungsmodus weder die Zeitplan-Schleife noch den Chat-Queue-Abfluss, die automatische Titulierung oder Push-Benachrichtigungen aus. Direkte Anfragen über die Entwicklungs-UI funktionieren weiterhin. Steuere nicht dieselbe Chat-Session gleichzeitig von beiden Instanzen aus; jeder Prozess hat seinen eigenen RPC-Worker-Manager.

`make dev` benötigt [Air](https://github.com/air-verse/air) für Go-Hot-Reload:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` ist Entwicklungs-Harness-Infrastruktur, kein unterstützter Produktions-Multi-Instance-Modus.

## Deinstallation

```bash
pi remove npm:@ygncode/pi-web@beta
```

Dies führt das `preuninstall`-Skript des Pakets aus (`uninstall.sh`, oder `uninstall.ps1` unter Windows), das die laufende Instanz stoppt und entfernt:

- die pi-web-Binärdatei (`~/.pi/agent/bin/pi-web`, oder `/usr/local/bin/pi-web` bei Standalone-Installationen)
- die Versionsdatei (`~/.pi/agent/pi-web-version`)
- die Runtime-Zustandsdatei (`~/.pi/agent/pi-web/pi-web-state.json`)
- die Autostart-Konfiguration (launchd-Plist unter macOS, systemd-Benutzerdienst unter Linux, Run-Key-Eintrag + Launcher-Skripte unter Windows)

Deine Daten bleiben erhalten, damit eine spätere Neuinstallation dort weitermacht, wo du aufgehört hast: `~/.pi/agent/pi-web.sqlite`, deine Session-Dateien unter `~/.pi/agent/sessions/` und `~/.config/pi-web/env` (einschließlich `PI_WEB_TOKEN`). Entferne diese manuell, wenn du ein sauberes Blatt möchtest.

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

Standardmäßig bindet pi-web an `127.0.0.1`. Wenn Tailscale mit MagicDNS läuft **und `PI_WEB_TOKEN` gesetzt ist**, führt pi-web zusätzlich `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` aus und gibt die HTTPS-Tailnet-URL aus. Ohne Token bleibt pi-web nur auf Loopback und überspringt Tailscale Serve, sodass Tailnet-Peers den Agenten nicht unauthentifiziert erreichen können. Auch jede explizite Bindung außerhalb von Loopback erfordert, dass `PI_WEB_TOKEN` gesetzt ist; übergib `--insecure`, um dies für lokale Tests zu umgehen.

## Remote-Zugriff

Lass pi-web lokal lauschen und verwende dann die ausgegebene Tailscale-HTTPS-URL von deinem Telefon oder Laptop im Tailnet.

Unter macOS installiere und öffne Tailscale interaktiv, bestätige die Administratorabfrage und melde dich an. Führe dann `/pi-web restart` und danach `/remote` aus.

Unter Linux erlaube deinem Benutzer, Tailscale zu verwalten, bevor du pi-web installierst/ausführst, andernfalls kann `tailscale serve` sudo erfordern und der Autostart kann fehlschlagen:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> Standardmäßig verweigert pi-web die Bindung an eine Nicht-Loopback-Adresse, solange `PI_WEB_TOKEN` nicht gesetzt ist — jeder, der die gebundene Adresse erreichen kann, könnte sonst Sessions einsehen und Anweisungen an pi senden. Um diese Schutzvorkehrung für Tests im lokalen Netzwerk zu umgehen, übergib `--insecure`. **Verwende `--insecure` nicht mit Tailscale oder einer beliebigen Adresse, die von außerhalb deines Rechners erreichbar ist.**
>
> Clients können den Token über den `Authorization: Bearer <token>`-Header, den `X-Pi-Token`-Header oder einmalig über `?token=<token>` (oder die Login-Abfrage) übergeben. Wenn der Token über die Query-Zeichenkette ankommt, setzt pi-web ein `pi_token`-Cookie und leitet auf dieselbe URL um, bei der der Token entfernt wurde, sodass er nicht in der Adressleiste oder im Browserverlauf bleibt. Bevorzuge die Header-Form für Skripte und Automatisierung.

## Browser-Chat

Öffne eine Session-Seite und verwende den Composer unten, um genau diese Session fortzusetzen.

- `Enter` sendet, `Shift+Enter` fügt einen Zeilenumbruch ein
- Füge Bilder direkt in den Composer ein oder wähle sie über die Anhang-Schaltfläche aus
- Die Modellauswahl und die Auswahl der Denkstufe befinden sich in der Composer-Symbolleiste — Änderungen werden sofort auf den zugrunde liegenden pi-Worker angewendet
- Während pi arbeitet, lenkt `Enter` die aktuelle Antwort; die Queue-Schaltfläche hält eine Nachricht zurück, bis der Lauf beendet ist
- Gib `/` am Anfang einer Nachricht ein für Prompt-Vorlagen und Skills, oder `@` an beliebiger Stelle für einen Datei- oder Ordnerpfad
- Jede aktive Session erhält ihren eigenen dedizierten `pi --mode rpc`-Worker, sodass verschiedene Sessions sich nicht gegenseitig blockieren

## Sessions teilen

Öffne das Session-Aktionen-Menü auf einer Session-Seite und wähle **Teilen**, um einen geheimen GitHub Gist zu erstellen.

Voraussetzungen:
- `gh` installiert
- `gh auth login` abgeschlossen

Das Teilen liefert:
- die URL des geheimen Gists
- eine Vorschau-URL unter `https://pi.dev/session/#<gistId>`

Geteilte Gists sind Snapshots und aktualisieren sich nicht live.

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

> Damit der Dienst beim Booten (vor der Anmeldung) startet, verwende stattdessen einen Systemdienst:
> Kopiere `init/pi-web.service` nach `/etc/systemd/system/` und verwende `sudo systemctl`.

### Windows

Der Installer konfiguriert dies automatisch, ohne Administratorrechte zu benötigen: Ein Eintrag `pi-web` unter `HKCU\Software\Microsoft\Windows\CurrentVersion\Run` startet `~/.config/pi-web/pi-web-start.vbs` bei der Anmeldung, der die Binärdatei nach dem Laden von `~/.config/pi-web/env` (`PI_WEB_TOKEN`, `PATH`, ...) versteckt startet (kein Konsolenfenster).

Zur manuellen Verwaltung:

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Unter Windows gibt es keine Dienstüberwachung: Wenn pi-web abstürzt, bleibt es unten, bis zur nächsten Anmeldung (launchd/systemd starten es auf den anderen Plattformen automatisch neu).
