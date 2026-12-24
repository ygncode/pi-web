# Installation & Nutzung

## Funktionen

### Fernsteuerung

- Setze jede Session im Browser mit Text oder Bildanhängen fort
- Lenke eine laufende Antwort mit einem Follow-up oder stelle Nachrichten in die Warteschlange, um sie nach Abschluss zu senden
- `/`-Palette für Prompt-Vorlagen und Skills, `@`-Autovervollständigung für Dateien und Ordner im Projekt
- Starte eine brandneue Session für einen beliebigen Projektpfad direkt in der Web-Oberfläche
- Modellwechsel und Auswahl der Denkstufe im Browser, pro Session
- Worker-Status pro Session (inaktiv / läuft / Fehler) mit automatischer Wiederherstellung nach einem Absturz
- Mehrere Sessions laufen parallel — starte Arbeit in der einen, beobachte den Stream einer anderen
- Zeitpläne, die einen Prompt per Timer ausführen (`/schedules`), jeder Lauf in einer neuen Session
- Schwebende btw-Nebenchats für schnelle Fragen neben einer Session
- Prüfe den nicht committeten Git-Diff, kommentiere Zeilen und sende das Review an pi
- `PI_WEB_TOKEN` für sichere LAN-Bereitstellung — standardmäßig erforderlich für jede explizite Nicht-Loopback-Bindung

### Sessions lesen

- Durchsuche Sessions nach Projekt, suche nach Namen und navigiere durch den vollständigen Nachrichtenbaum
- Benenne Sessions um und archiviere oder lösche Sessions oder ganze Projekte in der Seitenleiste
- Automatische Session-Titel
- Tab „Artefakte“ für vom Agenten geschriebene Dateien und größere Codeblöcke; Notizen und Anmerkungen in derselben Seitenleiste
- Live-inkrementelle Aktualisierungen, während pi noch läuft (via fsnotify; ~ms Latenz)
- Folgemodus zum Mitverfolgen aktiver Sessions
- Deeplinks zu einzelnen Nachrichten
- Token-, Kosten- und Modellnutzung pro Session
- Ton-, Browser- und (über HTTPS) Push-Benachrichtigungen, wenn eine Antwort fertig ist
- Lade eine Session als JSONL herunter
- Teile statische Snapshots als geheime GitHub Gists
- pi-Befehle `/web`, `/remote`, `/refresh` und `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) zum Öffnen von Sessions, für Remote-QR, Session-Synchronisierung sowie zur Verwaltung des Servers und seines Tokens
- `/skill:pi-web` (`pi-web-ctl`), damit eine Session pi-web in natürlicher Sprache steuern kann: Sessions erstellen, umbenennen und Nachrichten senden, Projekte hinzufügen sowie Zeitpläne, den Projekt-Scratchpad und Einstellungen verwalten

## Voraussetzungen

- [Go](https://go.dev) 1.25+ (nur für den Build aus dem Quellcode)
- `pi` in deinem `PATH` für Browser-Chat/Modellwechsel
- Optional: `gh` zum Teilen
- Unter Windows: pi benötigt eine Bash-Shell für sein Shell-Tool — [Git for Windows](https://git-scm.com/download/win) reicht aus (siehe pi's Windows-Dokumentation)

## Installation

### Pi-Paket (empfohlen)

```bash
pi install npm:@ygncode/pi-web@beta
```

Dieser einzelne Befehl:
- Installiert das npm-Paket pi unter pi's Paketverzeichnis
- Führt das `postinstall`-Skript des Pakets aus (`install.sh`, unter Windows `install.ps1`)
- Lädt die passende pi-web-Binärdatei für deine Paketversion und Plattform von GitHub Releases herunter
- Installiert sie nach `~/.pi/agent/bin/pi-web` (unter Windows `pi-web.exe`)
- Richtet den Autostart bei der Anmeldung ein (launchd unter macOS, systemd unter Linux, ein Run-Key-Launcher unter Windows)
- Registriert die pi-Befehle `/web`, `/remote`, `/refresh` und `/pi-web` (führe `/pi-web help` aus für die Unterbefehle, einschließlich `token` und `set-token`)

Die automatische Session-Titelvergabe ist in pi-web eingebaut (nicht in der Extension) und wird auf der `/settings`-Seite konfiguriert. Sie ist standardmäßig aktiv: pi-web benennt Sessions automatisch mit einer kostenlosen integrierten Wort-Heuristik (keine KI) und benennt sie bei jeder neuen Nachricht neu. Du kannst auf eine Titelvergabe einmal pro Session umstellen und/oder ein Modell auswählen, das intelligentere Titel anstelle der Heuristik schreibt.

Unter Linux ist der Autostart als systemd-Benutzerdienst unter `~/.config/systemd/user/pi-web.service` konfiguriert. Der Installer schreibt dessen `ExecStart` auf den tatsächlichen Installationspfad der Binärdatei um. Wenn Tailscale zur Laufzeit verfügbar ist, veröffentlicht pi-web den Localhost-Server mit Tailscale Serve HTTPS. Wenn systemd für Benutzer nicht verfügbar ist, starte es manuell mit `~/.pi/agent/bin/pi-web -o`.

Um nur für ein bestimmtes Projekt zu installieren (mit deinem Team über `.pi/settings.json` geteilt):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

Starte dann pi neu (oder führe `/reload` aus) und verwende `/web`, `/pi-web`, `/remote`, `/refresh`. Verwalte dein Zugriffstoken mit `/pi-web token` und `/pi-web set-token`.

Wenn npm beim Umbenennen von `@ygncode/pi-web` mit `ENOTEMPTY` abbricht, entferne die veralteten versteckten Backup-Verzeichnisse von npm und installiere den Beta-Kanal neu:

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

Dadurch wird die neueste pi-web-Binärdatei heruntergeladen, nach `/usr/local/bin` installiert (unter Windows `~/.pi/agent/bin`) und der Autostart bei der Anmeldung eingerichtet. Go, Node oder pi sind nicht erforderlich.

### Binärdatei herunterladen

Vorkompilierte Binärdateien sind an jedes [GitHub Release](https://github.com/ygncode/pi-web/releases) angehängt.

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
# oder systemweit:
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

Das Frontend-Bundle wird von `web/assets_embed.go` eingebettet, daher muss `web/dist` vor `go build` existieren. `make build` führt beide Schritte in dieser Reihenfolge aus; wenn du manuell baust, führe `npm --prefix web install && npm --prefix web run build` vor `go build ./cmd/pi-web` aus.

### Entwicklung neben einer installierten Instanz

Lass die installierte Instanz auf Port `31415` laufen und starte dann den Quellcode-Checkout im Entwicklungsmodus:

```bash
make dev
```

Öffne `http://127.0.0.1:31416`. `make dev` setzt die interne Entwicklungsumgebung `PI_WEB_DEV=1`, sodass der Quellcode-Checkout Sessions, Einstellungen und SQLite-Daten mit der installierten Instanz teilt, während ein separater Entwicklungs-Laufzeit-Lock und eine separate Zustandsdatei beibehalten werden. Reguläre installierte und manuell gestartete Instanzen bleiben unverändert und behalten das ursprüngliche Einzelinstanz-Verhalten bei.

Um doppelte autonome Arbeit zu verhindern, führt der Entwicklungsmodus weder die Zeitplanschleife noch den Chat-Queue-Ablauf, die automatische Titelvergabe oder Push-Benachrichtigungen aus. Direkte Anfragen über die Entwicklungs-UI funktionieren weiterhin. Steuere dieselbe Chat-Session nicht gleichzeitig aus beiden Instanzen; jeder Prozess hat seinen eigenen RPC-Worker-Manager.

`make dev` erfordert [Air](https://github.com/air-verse/air) für den Go-Hot-Reload:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` ist Entwicklungs-Harness-Infrastruktur und kein unterstützter Produktionsmodus für mehrere Instanzen.

## Deinstallation

```bash
pi remove npm:@ygncode/pi-web@beta
```

Dadurch wird das `preuninstall`-Skript des Pakets ausgeführt (`uninstall.sh`, unter Windows `uninstall.ps1`), welches die laufende Instanz stoppt und Folgendes entfernt:

- die pi-web-Binärdatei (`~/.pi/agent/bin/pi-web` oder `/usr/local/bin/pi-web` für eigenständige Installationen)
- die Versionsdatei (`~/.pi/agent/pi-web-version`)
- die Laufzeit-Zustandsdatei (`~/.pi/agent/pi-web/pi-web-state.json`)
- die Autostart-Konfiguration (launchd-Plist unter macOS, systemd-Benutzerdienst unter Linux, Run-Key-Eintrag + Launcher-Skripte unter Windows)

Deine Daten bleiben erhalten, sodass eine spätere Neuinstallation dort weitermacht, wo du aufgehört hast: `~/.pi/agent/pi-web.sqlite`, deine Session-Dateien unter `~/.pi/agent/sessions/` und `~/.config/pi-web/env` (einschließlich `PI_WEB_TOKEN`). Entferne diese manuell, wenn du mit einem sauberen Stand beginnen möchtest.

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

Standardmäßig bindet pi-web an `127.0.0.1`. Wenn Tailscale mit MagicDNS läuft **und `PI_WEB_TOKEN` gesetzt ist**, führt pi-web zusätzlich `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` aus und gibt die HTTPS-Tailnet-URL aus. Ohne Token bleibt pi-web auf Loopback beschränkt und überspringt Tailscale Serve, sodass Tailnet-Peers den Agenten nicht unauthentifiziert erreichen können. Auch jede explizite Nicht-Loopback-Bindung erfordert ein gesetztes `PI_WEB_TOKEN`; übergib `--insecure`, um dies für lokale Tests zu umgehen.

## Remote-Zugriff

Lass pi-web lokal lauschen und verwende dann die ausgegebene Tailscale-HTTPS-URL von deinem Smartphone oder Laptop im Tailnet.

Unter macOS installiere und öffne Tailscale interaktiv, bestätige die Administratoraufforderung und melde dich an. Führe dann `/pi-web restart` und danach `/remote` aus.

Unter Linux erlaube deinem Benutzer, Tailscale zu verwalten, bevor du pi-web installierst/ausführst, da `tailscale serve` sonst sudo erfordern und der Autostart fehlschlagen kann:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> Standardmäßig verweigert pi-web die Bindung an eine Nicht-Loopback-Adresse, sofern `PI_WEB_TOKEN` nicht gesetzt ist — jeder, der die gebundene Adresse erreichen kann, könnte sonst Sessions einsehen und pi Anweisungen senden. Um diese Schutzmaßnahme für lokale Netzwerktests zu umgehen, übergib `--insecure`. **Verwende `--insecure` nicht mit Tailscale oder einer von außerhalb deines Rechners erreichbaren Adresse.**
>
> Clients können das Token über den Header `Authorization: Bearer <token>`, den Header `X-Pi-Token` oder einmalig über `?token=<token>` (oder die Anmeldeaufforderung) übergeben. Wenn das Token über den Query-String kommt, setzt pi-web ein `pi_token`-Cookie und leitet auf dieselbe URL ohne Token um, damit es nicht in der Adressleiste oder im Browserverlauf verbleibt. Bevorzuge für Skripte und Automatisierung die Header-Form.

## Browser-Chat

Öffne eine Session-Seite und verwende den Composer unten, um genau diese Session fortzusetzen.

- `Enter` sendet, `Shift+Enter` fügt einen Zeilenumbruch ein
- Füge Bilder direkt in den Composer ein oder wähle sie mit der Anhang-Schaltfläche aus
- Die Modellauswahl und die Auswahl der Denkstufe befinden sich in der Composer-Symbolleiste — Änderungen werden sofort auf den zugrunde liegenden pi-Worker angewendet
- Während pi arbeitet, steuert `Enter` die aktuelle Antwort; die Queue-Schaltfläche hält eine Nachricht zurück, bis der Lauf beendet ist
- Tippe `/` am Anfang einer Nachricht für Prompt-Vorlagen und Skills oder `@` an beliebiger Stelle für einen Datei- oder Ordnerpfad
- Jede aktive Session erhält ihren eigenen dedizierten `pi --mode rpc`-Worker, sodass sich verschiedene Sessions nicht gegenseitig blockieren

## Sessions teilen

Öffne das Aktionsmenü der Session auf einer Session-Seite und wähle **Teilen**, um einen geheimen GitHub Gist zu erstellen.

Voraussetzungen:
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

> Damit der Dienst beim Booten (vor der Anmeldung) startet, verwende stattdessen einen Systemdienst:
> kopiere `init/pi-web.service` nach `/etc/systemd/system/` und verwende `sudo systemctl`.

### Windows

Der Installer konfiguriert dies automatisch und ohne Administratorrechte: Ein Eintrag `pi-web` unter `HKCU\Software\Microsoft\Windows\CurrentVersion\Run` startet bei der Anmeldung `~/.config/pi-web/pi-web-start.vbs`, welches die Binärdatei versteckt startet (kein Konsolenfenster), nachdem `~/.config/pi-web/env` geladen wurde (`PI_WEB_TOKEN`, `PATH`, ...).

So verwaltest du es manuell:

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Unter Windows gibt es keine Dienstüberwachung: Wenn pi-web abstürzt, bleibt es bis zur nächsten Anmeldung aus (launchd/systemd starten es auf den anderen Plattformen automatisch neu).
