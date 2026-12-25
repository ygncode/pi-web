# Installation & Verwendung

## Funktionen

### Fernsteuerung

- Jede Sitzung im Browser fortsetzen, mit Text- oder Bildanhängen
- Eine laufende Antwort mit einer Folgenachricht lenken oder Nachrichten einreihen, die nach ihrem Abschluss gesendet werden
- `/`-Palette für Prompt-Vorlagen und Skills, `@`-Autovervollständigung für Dateien und Ordner im Projekt
- Eine ganz neue Sitzung für einen beliebigen Projektpfad starten, direkt aus der Weboberfläche
- Modellwechsel und Auswahl der Denkstufe im Browser, pro Sitzung
- Worker-Status pro Sitzung (inaktiv / läuft / Fehler) mit automatischer Wiederherstellung nach einem Absturz
- Mehrere Sitzungen laufen parallel – in einer Arbeit anstoßen, in einer anderen live zusehen
- Zeitpläne, die einen Prompt zeitgesteuert ausführen (`/schedules`), jeder Lauf in einer neuen Sitzung
- Schwebende btw-Nebenchats für schnelle Fragen neben einer Sitzung
- Den nicht committeten Git-Diff prüfen, Zeilen kommentieren und das Review an pi senden
- `PI_WEB_TOKEN` für sichere Freigabe im LAN – standardmäßig erforderlich für jede explizite Bindung an eine Nicht-Loopback-Adresse

### Sitzungen lesen

- Sitzungen nach Projekt durchstöbern, nach Namen suchen und im vollständigen Nachrichtenbaum navigieren
- Sitzungen umbenennen sowie Sitzungen oder ganze Projekte archivieren oder löschen, über die Seitenleiste
- Automatische Sitzungstitel
- Artefakte-Tab für vom Agenten geschriebene Dateien und größere Codeblöcke; Notizen und Anmerkungen in derselben Seitenleiste
- Inkrementelle Live-Aktualisierungen, während pi noch läuft (über fsnotify; Latenz im ms-Bereich)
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
- Unter Windows: pi benötigt für sein Shell-Tool eine bash-Shell – [Git for Windows](https://git-scm.com/download/win) genügt (siehe die Windows-Dokumentation von pi)

## Installieren

### Pi-Paket (empfohlen)

```bash
pi install npm:@ygncode/pi-web@beta
```

Dieser eine Befehl:
- Installiert das npm-Paket für pi im Paketverzeichnis von pi
- Führt das `postinstall`-Skript des Pakets aus (`install.sh` bzw. `install.ps1` unter Windows)
- Lädt die zu deiner Paketversion und Plattform passende pi-web-Binärdatei von GitHub Releases herunter
- Installiert sie nach `~/.pi/agent/bin/pi-web` (`pi-web.exe` unter Windows)
- Richtet den automatischen Start bei der Anmeldung ein (launchd unter macOS, systemd unter Linux, ein Run-Key-Launcher unter Windows)
- Registriert die pi-Befehle `/web`, `/remote`, `/refresh` und `/pi-web` (führe `/pi-web help` aus, um die Unterbefehle zu sehen, darunter `token` und `set-token`)

Die automatische Betitelung von Sitzungen ist in pi-web eingebaut (nicht in die Erweiterung) und wird auf der Seite `/settings` konfiguriert. Sie ist standardmäßig aktiviert: pi-web benennt Sitzungen automatisch mithilfe einer kostenlosen eingebauten Wortheuristik (ohne KI) und vergibt den Titel bei jeder neuen Nachricht neu. Du kannst auf eine einmalige Betitelung pro Sitzung umstellen und/oder ein Modell auswählen, das anstelle der Heuristik klügere Titel schreibt.

Unter Linux wird der automatische Start als systemd-Benutzerdienst unter `~/.config/systemd/user/pi-web.service` konfiguriert. Das Installationsprogramm schreibt dessen `ExecStart` auf den tatsächlichen Pfad der installierten Binärdatei um. Ist Tailscale zur Laufzeit verfügbar, veröffentlicht pi-web den localhost-Server über Tailscale Serve HTTPS. Ist systemd auf Benutzerebene nicht verfügbar, starte pi-web manuell mit `~/.pi/agent/bin/pi-web -o`.

So installierst du es nur für ein bestimmtes Projekt (über `.pi/settings.json` mit deinem Team geteilt):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

Starte pi danach neu (oder führe `/reload` aus) und verwende `/web`, `/pi-web`, `/remote`, `/refresh`. Dein Zugriffstoken verwaltest du mit `/pi-web token` und `/pi-web set-token`.

Falls npm beim Umbenennen von `@ygncode/pi-web` mit `ENOTEMPTY` abbricht, entferne die veralteten versteckten Backup-Verzeichnisse von npm und installiere den beta-Kanal neu:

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

Dies lädt die neueste pi-web-Binärdatei herunter, installiert sie nach `/usr/local/bin` (`~/.pi/agent/bin` unter Windows) und richtet den automatischen Start bei der Anmeldung ein. Weder Go noch Node noch pi sind erforderlich.

### Binärdatei herunterladen

Vorgefertigte Binärdateien sind jedem [GitHub Release](https://github.com/ygncode/pi-web/releases) beigefügt.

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

Verschiebe sie anschließend in deinen PATH:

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
`web/dist` vor `go build` bereits existieren. `make build` führt beide Schritte in der richtigen Reihenfolge aus; wenn du
von Hand baust, führe `npm --prefix web install && npm --prefix web run build` vor
`go build ./cmd/pi-web` aus.

### Neben einer installierten Instanz entwickeln

Lass die installierte Instanz auf Port `31415` laufen und starte dann den
Quellcode-Checkout im Entwicklungsmodus:

```bash
make dev
```

Öffne `http://127.0.0.1:31416`. `make dev` setzt die interne Entwicklungsumgebung
`PI_WEB_DEV=1`, sodass der Quellcode-Checkout Sitzungen, Einstellungen und
SQLite-Daten mit der installierten Instanz teilt, dabei aber eine eigene
Laufzeitsperre und Zustandsdatei für die Entwicklung behält. Regulär installierte und manuell gestartete Instanzen
bleiben unverändert und behalten das ursprüngliche Einzelinstanz-Verhalten.

Um doppelte autonome Arbeit zu vermeiden, führt der Entwicklungsmodus weder die
Zeitplan-Schleife noch die Abarbeitung der Chat-Warteschlange, die automatische Betitelung oder Push-Benachrichtigungen aus. Direkte
Anfragen über die Entwicklungsoberfläche funktionieren weiterhin. Steuere dieselbe
Chat-Sitzung nicht gleichzeitig aus beiden Instanzen; jeder Prozess hat seinen eigenen RPC-Worker-Manager.

`make dev` benötigt [Air](https://github.com/air-verse/air) für Go-Hot-Reload:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` ist interne Infrastruktur für die Entwicklung, kein unterstützter
Mehrinstanzmodus für den Produktivbetrieb.

## Deinstallieren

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
und `~/.config/pi-web/env` (einschließlich `PI_WEB_TOKEN`). Entferne sie manuell, wenn du ganz von vorn beginnen möchtest.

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

Standardmäßig bindet sich pi-web an `127.0.0.1`. Wenn Tailscale mit MagicDNS läuft **und `PI_WEB_TOKEN` gesetzt ist**, führt pi-web zusätzlich `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` aus und gibt die HTTPS-URL im Tailnet aus. Ohne Token bleibt pi-web auf Loopback beschränkt und überspringt Tailscale Serve, sodass andere Geräte im Tailnet den Agenten nicht ohne Authentifizierung erreichen können. Auch jede explizite Bindung an eine Nicht-Loopback-Adresse erfordert, dass `PI_WEB_TOKEN` gesetzt ist; mit `--insecure` kannst du das für lokale Tests außer Kraft setzen.

## Fernzugriff

Lass pi-web lokal lauschen und verwende dann die ausgegebene Tailscale-HTTPS-URL auf deinem Smartphone oder Laptop im Tailnet.

Unter macOS installierst und öffnest du Tailscale interaktiv, bestätigst die Administratorabfrage und meldest dich an. Führe danach `/pi-web restart` und anschließend `/remote` aus.

Unter Linux solltest du deinem Benutzer die Verwaltung von Tailscale erlauben, bevor du pi-web installierst/ausführst, sonst kann `tailscale serve` sudo erfordern und der automatische Start fehlschlagen:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> Standardmäßig weigert sich pi-web, sich an eine Nicht-Loopback-Adresse zu binden, solange `PI_WEB_TOKEN` nicht gesetzt ist – sonst könnte jeder, der die gebundene Adresse erreicht, Sitzungen ansehen und Anweisungen an pi senden. Um diesen Schutz für Tests im lokalen Netzwerk außer Kraft zu setzen, übergib `--insecure`. **Verwende `--insecure` nicht mit Tailscale oder einer Adresse, die von außerhalb deines Rechners erreichbar ist.**
>
> Clients können das Token über den Header `Authorization: Bearer <token>`, den Header `X-Pi-Token` oder einmalig über `?token=<token>` (oder die Anmeldeabfrage) übergeben. Kommt das Token über den Query-String an, setzt pi-web ein `pi_token`-Cookie und leitet auf dieselbe URL ohne Token weiter, damit es nicht in der Adressleiste oder im Browserverlauf verbleibt. Für Skripte und Automatisierung ist die Header-Variante vorzuziehen.

## Deine anderen Rechner verwenden

Ein einziges pi-web kann die pi-Sitzungen auf deinen anderen Rechnern anzeigen und fortsetzen, zum Beispiel auf einem Desktop und einem Heimserver. Du öffnest pi-web auf einem Rechner, und es verbindet sich über Tailscale mit den anderen. Jeder Rechner behält seine eigenen Sitzungen, Repos, Tools und seine eigene Modellanmeldung.

> **Sicherheit:** Jeder, der dieses pi-web verwenden kann, kann Befehle auf jedem Rechner ausführen, den du hinzufügst. Füge nur Rechner hinzu, die dir gehören, halte beide Tokens geheim und füge sie nur einem pi-web hinzu, dem du genauso vertraust wie den Rechnern selbst. Der Zugriff ist einseitig: Der hinzugefügte Rechner kann diesen hier nicht verwenden.

**Auf jedem Rechner, den du hinzufügen möchtest:**

1. Installiere pi und melde dich bei einem Modellanbieter an.
2. Installiere Tailscale und tritt demselben Tailnet bei.
3. Installiere pi-web. Es muss eine Version sein, die **Einstellungen → Rechner** enthält.
4. Ermittle die URL mit `/pi-web status` und das Token mit `/pi-web token`, beides innerhalb von pi. Verwende die `remote:`-URL und lass `?token=` und alles danach weg. Sie sollte so aussehen: `https://machine.tailnet.ts.net:31415`.

**Auf dem Rechner, auf dem du pi-web öffnest:**

1. Stelle sicher, dass auch er ein Token hat. Ohne Token weigert sich pi-web, Rechner hinzuzufügen. Wenn `/pi-web token` keines anzeigt, setze eines mit `/pi-web set-token <token>` und führe dann `/pi-web restart` aus. Der Neustart beendet alle laufenden Sitzungen.
2. Öffne **Einstellungen → Rechner** und wähle **Rechner hinzufügen**.
3. Gib die Tailscale-URL und das Token des anderen Rechners ein, wähle **Verbindung testen** und speichere dann.

Die Kopfzeile enthält jetzt eine Schaltfläche mit dem Namen des aktuellen Rechners. Alles auf der Seite gehört zu diesem Rechner: Projekte, Sitzungen, Dateien, Git, Zeitpläne, Notizen, Modelle und MCP-Server. Dein Design, deine Schriftarten, deine Sprache und deine Töne bleiben auf allen gleich. Du kannst verschiedene Rechner in verschiedenen Tabs geöffnet haben. Um mehrere Sitzungs-Tabs gleichzeitig offen zu halten, verwende die Tailscale-HTTPS-URL: Über `http://127.0.0.1` kann es passieren, dass ein dritter Tab nicht mehr lädt.

| Status | Was zu tun ist |
|---|---|
| Bereit | Nichts |
| Offline | Prüfe, ob der Rechner eingeschaltet und mit Tailscale verbunden ist und pi-web darauf läuft |
| Token abgelehnt | Sein Token hat sich geändert. Bearbeite den Rechner und gib das neue ein |
| Benötigt ein pi-web-Update | Aktualisiere pi-web auf diesem Rechner |
| pi hat kein nutzbares Modell | Melde dich in pi auf diesem Rechner bei einem Modellanbieter an |

Wenn du einen Rechner entfernst, verschwindet er nur aus der Liste; seine Sitzungen bleiben, wo sie sind. Um den Zugriff zu widerrufen, zum Beispiel nach dem Verlust eines Laptops, ändere `PI_WEB_TOKEN` auf den Rechnern, die ihm hinzugefügt wurden, und starte dann pi-web auf jedem von ihnen neu.

Die eingegebenen Tokens werden in `~/.pi/agent/pi-web/machines.json` gespeichert und sind nur für deinen Benutzer lesbar.

## Browser-Chat

Öffne eine Sitzungsseite und verwende das Eingabefeld unten, um genau diese Sitzung fortzusetzen.

- `Enter` sendet, `Shift+Enter` fügt einen Zeilenumbruch ein
- Füge Bilder direkt in das Eingabefeld ein oder wähle sie über die Anhang-Schaltfläche aus
- Die Modellauswahl und die Auswahl der Denkstufe befinden sich in der Symbolleiste des Eingabefelds – Änderungen wirken sich sofort auf den zugrunde liegenden pi-Worker aus
- Während pi arbeitet, reiht `Enter` eine Nachricht bis zum Ende des Laufs ein, und `Ctrl+Enter` (oder `⌘Enter`) lenkt die aktuelle Antwort. Auf dem Smartphone reihst du die Nachricht ein und tippst auf den Pfeil in ihrer Zeile, um zu lenken. Die Stopp-Schaltfläche bricht den Lauf ab
- Gib `/` am Anfang einer Nachricht ein, um Prompt-Vorlagen und Skills aufzurufen, oder `@` an beliebiger Stelle für einen Datei- oder Ordnerpfad
- Jede aktive Sitzung erhält ihren eigenen `pi --mode rpc`-Worker, sodass sich verschiedene Sitzungen nicht gegenseitig blockieren

## Sitzungen teilen

Öffne auf einer Sitzungsseite das Menü mit den Sitzungsaktionen und wähle **Teilen**, um einen geheimen GitHub Gist zu erstellen.

Voraussetzungen:
- `gh` installiert
- `gh auth login` abgeschlossen

Beim Teilen erhältst du:
- die URL des geheimen Gists
- eine Vorschau-URL unter `https://pi.dev/session/#<gistId>`

Geteilte Gists sind Snapshots und werden nicht live aktualisiert.

## Automatischer Start bei der Anmeldung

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

Das Installationsprogramm konfiguriert dies automatisch, ohne Administratorrechte zu benötigen: Ein
`pi-web`-Eintrag unter `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`
startet bei der Anmeldung `~/.config/pi-web/pi-web-start.vbs`, das die Binärdatei
versteckt (ohne Konsolenfenster) startet, nachdem `~/.config/pi-web/env`
geladen wurde (`PI_WEB_TOKEN`, `PATH`, ...).

So verwaltest du es von Hand:

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Unter Windows gibt es keine Dienstüberwachung: Stürzt pi-web ab, bleibt es bis zur
nächsten Anmeldung beendet (auf den anderen Plattformen starten launchd/systemd es
automatisch neu).
