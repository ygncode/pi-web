# Installation & Nutzung

## Funktionen

### Fernsteuerung

- Jede Sitzung über den Browser mit Text- oder Bildanhängen fortsetzen
- Eine völlig neue Sitzung für einen beliebigen Projektpfad direkt über die Weboberfläche starten
- Modellwechsel und Denkstufen-Auswahl im Browser, pro Sitzung
- Worker-Status pro Sitzung (inaktiv / läuft / Fehler) mit automatischer Wiederherstellung nach einem Absturz
- Mehrere Sitzungen laufen parallel — starte Arbeit in der einen, beobachte den Stream einer anderen
- `PI_WEB_TOKEN` für sichere LAN-Bereitstellung — standardmäßig erforderlich für jede explizite Nicht-Loopback-Bindung

### Sitzungen lesen

- Sitzungen projektübergreifend durchsuchen mit Filtern, Suche und vollständiger Branch-Navigation
- Live-inkrementelle Aktualisierungen, während pi noch läuft (via fsnotify; ~ms Latenz)
- Folgemodus zum Mitlesen aktiver Sitzungen
- Deep Links zu einzelnen Nachrichten
- Eine Sitzung als JSONL herunterladen
- Statische Snapshots als geheime GitHub Gists teilen
- pi-Erweiterungen `/web`, `/remote`, `/refresh`, `/pi-web token` und `/pi-web set-token` zum Öffnen von Sitzungen, für Remote-QR, Sitzungssynchronisierung und Token-Verwaltung
- `/skill:pi-web` (`pi-web-ctl`), damit eine Sitzung pi-web in natürlicher Sprache steuern kann: Sitzungen erstellen, umbenennen und ihnen Nachrichten senden, Projekte hinzufügen sowie Zeitpläne, den Projekt-Scratchpad und Einstellungen verwalten

## Anforderungen

- [Go](https://go.dev) 1.25+ (nur für den Build aus dem Quellcode)
- `pi` in deinem `PATH` für Browser-Chat/Modellwechsel
- Optional: `gh` zum Teilen
- Unter Windows: pi benötigt eine Bash-Shell für sein Shell-Tool — [Git für Windows](https://git-scm.com/download/win) reicht aus (siehe die Windows-Dokumentation von pi)

## Installation

### Pi-Paket (empfohlen)

```bash
pi install npm:@ygncode/pi-web@beta
```

Dieser einzelne Befehl:
- installiert das npm-Pi-Paket im Paketverzeichnis von pi
- führt das `postinstall`-Skript des Pakets aus (`install.sh`, oder `install.ps1` unter Windows)
- lädt die passende pi-web-Binary für deine Paketversion und Plattform von GitHub Releases herunter
- installiert sie nach `~/.pi/agent/bin/pi-web` (`pi-web.exe` unter Windows)
- richtet den Autostart bei der Anmeldung ein (launchd unter macOS, systemd unter Linux, ein Run-Key-Launcher unter Windows)
- registriert die pi-Befehle `/web`, `/remote`, `/refresh`, `/pi-web token` und `/pi-web set-token`

Die automatische Sitzungstitelvergabe ist in pi-web integriert (nicht in der Erweiterung) und wird auf der Seite `/settings` konfiguriert. Sie ist standardmäßig aktiv: pi-web benennt Sitzungen automatisch mit einer einfachen integrierten Wortheuristik (ohne KI) und vergibt bei jeder neuen Nachricht einen neuen Titel. Du kannst umstellen auf einmalige Titelvergabe pro Sitzung und/oder ein Modell auswählen, das intelligentere Titel schreibt statt der Heuristik.

Unter Linux ist der Autostart als systemd-Benutzerdienst unter `~/.config/systemd/user/pi-web.service` eingerichtet. Der Installer schreibt dessen `ExecStart` auf den tatsächlichen Installationspfad der Binary um. Wenn Tailscale zur Laufzeit verfügbar ist, veröffentlicht pi-web den localhost-Server mit Tailscale Serve HTTPS. Wenn systemd für Benutzer nicht verfügbar ist, starte es manuell mit `~/.pi/agent/bin/pi-web -o`.

Um nur für ein bestimmtes Projekt zu installieren (mit deinem Team über `.pi/settings.json` geteilt):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

Starte danach pi neu (oder führe `/reload` aus) und verwende `/web`, `/pi-web`, `/remote`, `/refresh`. Verwalte dein Zugriffstoken mit `/pi-web token` und `/pi-web set-token`.

Wenn npm beim Umbenennen von `@ygncode/pi-web` mit `ENOTEMPTY` abbricht, entferne die veralteten versteckten Backup-Verzeichnisse von npm und installiere den Beta-Kanal erneut:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### Schnellinstallation (keine Build-Tools erforderlich)

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Dies lädt die neueste pi-web-Binary herunter, installiert sie nach `/usr/local/bin` (`~/.pi/agent/bin` unter Windows) und richtet den Autostart bei der Anmeldung ein. Kein Go, Node oder pi erforderlich.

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

Das Frontend-Bundle wird von `web/assets_embed.go` eingebettet, daher benötigt `go build`, dass `web/dist` zuerst existiert. `make build` erledigt beide Schritte nacheinander; wenn du von Hand baust, führe `npm --prefix web install && npm --prefix web run build` vor `go build ./cmd/pi-web` aus.

### Neben einer installierten Instanz entwickeln

Lass die installierte Instanz auf Port `31415` laufen und starte dann den Quellcode-Checkout im Entwicklungsmodus:

```bash
make dev
```

Öffne `http://127.0.0.1:31416`. `make dev` setzt die interne Entwicklungsumgebung `PI_WEB_DEV=1`, sodass der Quellcode-Checkout Sitzungen, Einstellungen und SQLite-Daten mit der installierten Instanz teilt, während er einen separaten Entwicklungs-Runtime-Lock und eine separate State-Datei führt. Regulär installierte und manuell gestartete Instanzen bleiben unverändert und behalten das ursprüngliche Single-Instance-Verhalten.

Um doppelte autonome Arbeit zu verhindern, führt der Entwicklungsmodus nicht die Zeitplan-Schleife, den Chat-Queue-Drainer, die automatische Titelvergabe oder Push-Benachrichtigungen aus. Direkte Anfragen über die Entwicklungs-UI funktionieren weiterhin. Steuere dieselbe Chat-Sitzung nicht von beiden Instanzen gleichzeitig; jeder Prozess hat seinen eigenen RPC-Worker-Manager.

`make dev` benötigt [Air](https://github.com/air-verse/air) für Go-Hot-Reload:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` ist Entwicklungshilfswerkzeug, kein unterstützter Produktions-Multinstanz-Modus.

## Deinstallation

```bash
pi remove npm:@ygncode/pi-web@beta
```

Dies führt das `preuninstall`-Skript des Pakets aus (`uninstall.sh`, oder `uninstall.ps1` unter Windows), das die laufende Instanz stoppt und entfernt:

- die pi-web-Binary (`~/.pi/agent/bin/pi-web`, oder `/usr/local/bin/pi-web` für eigenständige Installationen)
- die Versionsdatei (`~/.pi/agent/pi-web-version`)
- die Runtime-State-Datei (`~/.pi/agent/pi-web/pi-web-state.json`)
- die Autostart-Konfiguration (launchd-Plist unter macOS, systemd-Benutzerdienst unter Linux, Run-Key-Eintrag + Launcher-Skripte unter Windows)

Deine Daten bleiben erhalten, sodass eine spätere Neuinstallation dort weitermacht, wo du aufgehört hast: `~/.pi/agent/pi-web.sqlite`, deine Sitzungsdateien unter `~/.pi/agent/sessions/` und `~/.config/pi-web/env` (einschließlich `PI_WEB_TOKEN`). Entferne diese manuell, wenn du einen sauberen Neuanfang möchtest.

## Nutzung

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

Standardmäßig bindet sich pi-web an `127.0.0.1`. Wenn Tailscale mit MagicDNS läuft **und `PI_WEB_TOKEN` gesetzt ist**, führt pi-web außerdem `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` aus und gibt die HTTPS-Tailnet-URL aus. Ohne Token bleibt pi-web nur auf Loopback und überspringt Tailscale Serve, sodass Tailnet-Peers den Agenten nicht unauthentifiziert erreichen können. Jede explizite Nicht-Loopback-Bindung erfordert ebenfalls, dass `PI_WEB_TOKEN` gesetzt ist; übergib `--insecure`, um dies für lokale Tests zu umgehen.

## Remote-Zugriff

Lass pi-web lokal lauschen und verwende dann die ausgegebene Tailscale-HTTPS-URL von deinem Telefon oder Laptop im Tailnet.

Unter macOS installiere und öffne Tailscale interaktiv, bestätige die Administratoraufforderung und melde dich an. Führe dann `/pi-web restart` aus, gefolgt von `/remote`.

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

> Standardmäßig weigert sich pi-web, sich an eine Nicht-Loopback-Adresse zu binden, es sei denn `PI_WEB_TOKEN` ist gesetzt — jeder, der die gebundene Adresse erreichen kann, könnte sonst Sitzungen einsehen und Anweisungen an pi senden. Um diese Schutzmaßnahme für Tests im lokalen Netz zu umgehen, übergib `--insecure`. **Verwende `--insecure` nicht mit Tailscale oder einer Adresse, die von außerhalb deines Rechners erreichbar ist.**
>
> Clients können das Token über den Header `Authorization: Bearer <token>`, den Header `X-Pi-Token` oder einmalig über `?token=<token>` (oder die Anmeldeaufforderung) übergeben. Wenn das Token über die Query-Zeichenkette ankommt, setzt pi-web ein `pi_token`-Cookie und leitet zur selben URL mit entferntem Token weiter, damit es nicht in der Adressleiste oder im Browserverlauf verbleibt. Bevorzuge für Skripte und Automatisierung die Header-Variante.

## Browser-Chat

Öffne eine Sitzungsseite und verwende den Composer unten, um genau diese Sitzung fortzusetzen.

- `Enter` sendet, `Shift+Enter` fügt einen Zeilenumbruch ein
- Ziehe Bilder per Drag-and-Drop in den Composer oder füge sie direkt ein
- Die Modellauswahl und die Denkstufen-Auswahl befinden sich im Header — Änderungen werden sofort auf den zugrundeliegenden pi-Worker angewendet
- Jede aktive Sitzung erhält ihren eigenen dedizierten `pi --mode rpc`-Worker, sodass verschiedene Sitzungen sich nicht gegenseitig blockieren

## Sitzungen teilen

Klicke auf einer Sitzungsseite auf **Teilen**, um einen geheimen GitHub Gist zu erstellen.

Anforderungen:
- `gh` installiert
- `gh auth login` abgeschlossen

Das Teilen liefert:
- die geheime Gist-URL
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

> Damit der Dienst beim Booten (vor der Anmeldung) startet, verwende stattdessen einen Systemdienst: kopiere `init/pi-web.service` nach `/etc/systemd/system/` und verwende `sudo systemctl`.

### Windows

Der Installer richtet dies automatisch ein, ohne Administratorrechte zu benötigen: Ein `pi-web`-Eintrag unter `HKCU\Software\Microsoft\Windows\CurrentVersion\Run` startet bei der Anmeldung `~/.config/pi-web/pi-web-start.vbs`, das die Binary nach dem Laden von `~/.config/pi-web/env` (`PI_WEB_TOKEN`, `PATH`, ...) versteckt startet (ohne Konsolenfenster).

Zur manuellen Verwaltung:

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Unter Windows gibt es keine Dienstüberwachung: Wenn pi-web abstürzt, bleibt es bis zur nächsten Anmeldung down (launchd/systemd starten es auf den anderen Plattformen automatisch neu).
