# Installation & Verwendung

## Funktionen

### Fernsteuerung

- Jede Sitzung im Browser mit Text- oder Bildanhängen fortsetzen
- Eine laufende Antwort mit einer Folgenachricht lenken oder Nachrichten in die Warteschlange stellen, die nach Abschluss gesendet werden
- `/`-Palette für Prompt-Vorlagen und Skills, `@`-Autovervollständigung für Dateien und Ordner im Projekt
- Eine völlig neue Sitzung für einen beliebigen Projektpfad direkt aus der Web-Oberfläche starten
- Modellwechsel und Auswahl der Thinking-Stufe im Browser, pro Sitzung
- Worker-Status pro Sitzung (bereit / läuft / Fehler) mit automatischer Wiederherstellung nach einem Absturz
- Mehrere Sitzungen laufen parallel — in einer die Arbeit anstoßen, eine andere beim Streamen beobachten
- Zeitpläne, die einen Prompt zeitgesteuert ausführen (`/schedules`), jeder Lauf in einer neuen Sitzung
- Schwebende btw-Nebenchats für schnelle Fragen neben einer Sitzung
- Den nicht committeten Git-Diff prüfen, Zeilen kommentieren und das Review an pi senden
- `PI_WEB_TOKEN` für eine sichere Freigabe im LAN — standardmäßig erforderlich bei jeder expliziten Bindung an eine Nicht-Loopback-Adresse

### Sitzungen lesen

- Sitzungen nach Projekt durchsuchen, nach Namen suchen und durch den vollständigen Nachrichtenbaum navigieren
- Sitzungen in der Seitenleiste umbenennen sowie Sitzungen oder ganze Projekte archivieren oder löschen
- Automatische Sitzungstitel
- Tab „Artefakte“ für vom Agenten geschriebene Dateien und größere Codeblöcke; Notizen und Anmerkungen in derselben Seitenleiste
- Aktivitätsansicht: Jede Abfolge von Gedanken und Tool-Aufrufen ist eine Zeile im Chat; ein Klick darauf zeigt die einzelnen Schritte. Abschaltbar unter **Settings → Session Display**
- Inkrementelle Live-Aktualisierungen, während pi noch läuft (über fsnotify; Latenz im ms-Bereich)
- Follow-Modus zum Mitverfolgen aktiver Sitzungen
- Deep Links zu einzelnen Nachrichten
- Token-, Kosten- und Modellnutzung pro Sitzung
- Ton-, Browser- und (über HTTPS) Push-Benachrichtigungen, wenn eine Antwort bereit ist
- Eine Sitzung als JSONL herunterladen
- Die pi-Befehle `/web`, `/remote`, `/refresh` und `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) zum Öffnen von Sitzungen, für den Remote-QR-Code, die Sitzungssynchronisierung und die Verwaltung des Servers und seines Tokens
- `/skill:pi-web` (`pi-web-ctl`), damit eine Sitzung pi-web in natürlicher Sprache steuern kann: Sitzungen erstellen, umbenennen und ihnen Nachrichten senden, Projekte hinzufügen sowie Zeitpläne, den Notizblock des Projekts und Einstellungen verwalten

## Voraussetzungen

- [Go](https://go.dev) 1.25+ (nur zum Bauen aus dem Quellcode)
- `pi` in Ihrem `PATH` für den Browser-Chat und den Modellwechsel
- Optional: `gh`, um Pull Requests anzuzeigen und zu öffnen
- Unter Windows: pi benötigt für sein Shell-Tool eine bash-Shell — [Git for Windows](https://git-scm.com/download/win) genügt (siehe die Windows-Dokumentation von pi)

## Installation

### Pi-Paket (empfohlen)

```bash
pi install npm:@ygncode/pi-web@beta
```

Dieser eine Befehl:
- Installiert das npm-Paket für pi im Paketverzeichnis von pi
- Führt das `postinstall`-Skript des Pakets aus (`install.sh` bzw. `install.ps1` unter Windows)
- Lädt das zu Ihrer Paketversion und Plattform passende pi-web-Binary aus den GitHub Releases herunter
- Installiert es nach `~/.pi/agent/bin/pi-web` (`pi-web.exe` unter Windows)
- Richtet den Autostart bei der Anmeldung ein (launchd unter macOS, systemd unter Linux, ein Run-Key-Launcher unter Windows)
- Registriert die pi-Befehle `/web`, `/remote`, `/refresh` und `/pi-web` (`/pi-web help` zeigt die Unterbefehle, darunter `token` und `set-token`)

Die automatische Betitelung von Sitzungen ist in pi-web selbst integriert (nicht in der Erweiterung) und wird auf der Seite `/settings` konfiguriert. Sie ist standardmäßig aktiviert: pi-web benennt Sitzungen automatisch mit einer kostenlosen integrierten Wortheuristik (ohne KI) und vergibt bei jeder neuen Nachricht einen neuen Titel. Sie können auf eine einmalige Betitelung pro Sitzung umstellen und/oder ein Modell wählen, das anstelle der Heuristik intelligentere Titel schreibt.

Unter Linux wird der Autostart als systemd-Benutzerdienst unter `~/.config/systemd/user/pi-web.service` konfiguriert. Das Installationsprogramm schreibt dessen `ExecStart` auf den tatsächlichen Pfad des installierten Binarys um. Ist Tailscale zur Laufzeit verfügbar, veröffentlicht pi-web den localhost-Server mit Tailscale Serve über HTTPS. Falls systemd für Benutzer nicht verfügbar ist, starten Sie es manuell mit `~/.pi/agent/bin/pi-web -o`.

So installieren Sie nur für ein bestimmtes Projekt (über `.pi/settings.json` mit Ihrem Team geteilt):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

Starten Sie dann pi neu (oder führen Sie `/reload` aus) und verwenden Sie `/web`, `/pi-web`, `/remote`, `/refresh`. Ihr Zugriffstoken verwalten Sie mit `/pi-web token` und `/pi-web set-token`.

Falls npm beim Umbenennen von `@ygncode/pi-web` mit `ENOTEMPTY` abbricht, entfernen Sie die veralteten versteckten Sicherungsverzeichnisse von npm und installieren Sie den Beta-Kanal erneut:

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

Damit wird das neueste pi-web-Binary heruntergeladen, nach `/usr/local/bin` (`~/.pi/agent/bin` unter Windows) installiert und der Autostart bei der Anmeldung eingerichtet. Weder Go noch Node oder pi sind erforderlich.

### Binary herunterladen

Vorkompilierte Binarys sind an jedes [GitHub Release](https://github.com/ygncode/pi-web/releases) angehängt.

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

Verschieben Sie es dann in Ihren PATH:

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

Das Frontend-Bundle wird durch `web/assets_embed.go` eingebettet, daher muss `web/dist`
vor `go build` vorhanden sein. `make build` führt beide Schritte in der richtigen Reihenfolge aus; wenn Sie
von Hand bauen, führen Sie `npm --prefix web install && npm --prefix web run build` vor
`go build ./cmd/pi-web` aus.

### Parallel zu einer installierten Instanz entwickeln

Lassen Sie die installierte Instanz auf Port `31415` weiterlaufen und starten Sie dann den
Quellcode-Checkout im Entwicklungsmodus:

```bash
make dev
```

Öffnen Sie `http://127.0.0.1:31416`. `make dev` setzt die interne Entwicklungsumgebung
`PI_WEB_DEV=1`, sodass der Quellcode-Checkout Sitzungen, Einstellungen und
SQLite-Daten mit der installierten Instanz teilt, aber eine eigene Laufzeitsperre
und Statusdatei für die Entwicklung verwendet. Regulär installierte und manuell gestartete Instanzen
bleiben unverändert und behalten das ursprüngliche Einzelinstanz-Verhalten bei.

Um doppelte autonome Arbeit zu vermeiden, führt der Entwicklungsmodus weder die
Zeitplanschleife noch die Abarbeitung der Chat-Warteschlange, die automatische Betitelung oder Push-Benachrichtigungen aus. Direkte
Anfragen über die Entwicklungsoberfläche funktionieren weiterhin. Steuern Sie dieselbe
Chat-Sitzung nicht gleichzeitig aus beiden Instanzen; jeder Prozess hat seinen eigenen Manager für
RPC-Worker.

`make dev` benötigt [Air](https://github.com/air-verse/air) für das Hot Reload von Go:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` ist Infrastruktur für die Entwicklung und kein unterstützter Mehrinstanzmodus
für den Produktivbetrieb.

## Deinstallation

```bash
pi remove npm:@ygncode/pi-web@beta
```

Dabei wird das `preuninstall`-Skript des Pakets ausgeführt (`uninstall.sh` bzw. `uninstall.ps1`
unter Windows), das die laufende Instanz beendet und Folgendes entfernt:

- das pi-web-Binary (`~/.pi/agent/bin/pi-web` bzw. `/usr/local/bin/pi-web` bei eigenständigen Installationen)
- die Versionsdatei (`~/.pi/agent/pi-web-version`)
- die Laufzeit-Statusdatei (`~/.pi/agent/pi-web/pi-web-state.json`)
- die Autostart-Konfiguration (launchd-plist unter macOS, systemd-Benutzerdienst unter Linux, Run-Key-Eintrag + Launcher-Skripte unter Windows)

Ihre Daten bleiben erhalten, sodass eine spätere Neuinstallation dort weitermacht, wo Sie aufgehört haben:
`~/.pi/agent/pi-web.sqlite`, Ihre Sitzungsdateien unter `~/.pi/agent/sessions/`
und `~/.config/pi-web/env` (einschließlich `PI_WEB_TOKEN`). Entfernen Sie diese manuell, wenn Sie ganz von vorn beginnen möchten.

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

Standardmäßig bindet sich pi-web an `127.0.0.1`. Wenn Tailscale mit MagicDNS läuft **und `PI_WEB_TOKEN` gesetzt ist**, führt pi-web außerdem `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` aus und gibt die HTTPS-URL des Tailnets aus. Ohne Token bleibt pi-web auf Loopback beschränkt und überspringt Tailscale Serve, sodass andere Geräte im Tailnet den Agenten nicht ohne Authentifizierung erreichen können. Auch jede explizite Bindung an eine Nicht-Loopback-Adresse setzt `PI_WEB_TOKEN` voraus; mit `--insecure` können Sie dies für lokale Tests übergehen.

## Fernzugriff

Lassen Sie pi-web lokal lauschen und verwenden Sie dann die ausgegebene Tailscale-HTTPS-URL auf Ihrem Smartphone oder Laptop im Tailnet.

Unter macOS installieren und öffnen Sie Tailscale interaktiv, bestätigen Sie die Administratorabfrage und melden Sie sich an. Führen Sie dann `/pi-web restart` und anschließend `/remote` aus.

Unter Linux erlauben Sie Ihrem Benutzer die Verwaltung von Tailscale, bevor Sie pi-web installieren bzw. ausführen. Andernfalls benötigt `tailscale serve` möglicherweise sudo und der Autostart kann fehlschlagen:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> Standardmäßig verweigert pi-web die Bindung an eine Nicht-Loopback-Adresse, sofern `PI_WEB_TOKEN` nicht gesetzt ist — andernfalls könnte jeder, der die gebundene Adresse erreicht, Sitzungen einsehen und Anweisungen an pi senden. Um diesen Schutz für Tests im lokalen Netzwerk zu umgehen, übergeben Sie `--insecure`. **Verwenden Sie `--insecure` nicht mit Tailscale oder mit einer Adresse, die von außerhalb Ihres Rechners erreichbar ist.**
>
> Clients können das Token über den Header `Authorization: Bearer <token>`, den Header `X-Pi-Token` oder einmalig über `?token=<token>` (oder die Anmeldeabfrage) übergeben. Kommt das Token über den Query-String an, setzt pi-web ein Cookie `pi_token` und leitet auf dieselbe URL ohne Token weiter, damit es nicht in der Adressleiste oder im Browserverlauf zurückbleibt. Für Skripte und Automatisierung sollten Sie die Header-Variante bevorzugen.

## Ihre anderen Rechner verwenden

Ein einziges pi-web kann die pi-Sitzungen auf Ihren anderen Rechnern anzeigen und fortsetzen, zum Beispiel auf einem Desktop-PC und einem Heimserver. Sie öffnen pi-web auf einem Rechner, und dieses verbindet sich über Tailscale mit den anderen. Jeder Rechner behält seine eigenen Sitzungen, Repos, Tools und seine eigene Modellanmeldung.

> **Sicherheit:** Jeder, der dieses pi-web benutzen kann, kann auf jedem Rechner, den Sie hinzufügen, Befehle ausführen. Fügen Sie nur Rechner hinzu, die Ihnen gehören, halten Sie beide Tokens geheim und fügen Sie sie nur zu einem pi-web hinzu, dem Sie ebenso vertrauen wie den Rechnern selbst. Der Zugriff gilt nur in eine Richtung: Der hinzugefügte Rechner kann diesen hier nicht nutzen.

**Auf jedem Rechner, den Sie hinzufügen möchten:**

1. Installieren Sie pi und melden Sie sich bei einem Modellanbieter an.
2. Installieren Sie Tailscale und treten Sie demselben Tailnet bei.
3. Installieren Sie pi-web. Es muss eine Version sein, die **Settings → Machines** bietet.
4. Ermitteln Sie die URL mit `/pi-web status` und das Token mit `/pi-web token`, beides innerhalb von pi. Verwenden Sie die `remote:`-URL und lassen Sie `?token=` samt allem Folgenden weg. Sie sollte so aussehen: `https://machine.tailnet.ts.net:31415`.

**Auf dem Rechner, auf dem Sie pi-web öffnen:**

1. Stellen Sie sicher, dass auch dieser ein Token hat. Ohne Token verweigert pi-web das Hinzufügen von Rechnern. Wenn `/pi-web token` keines anzeigt, legen Sie mit `/pi-web set-token <token>` eines fest und führen Sie dann `/pi-web restart` aus. Der Neustart beendet alle laufenden Sitzungen.
2. Öffnen Sie **Settings → Machines** und wählen Sie **Add machine**.
3. Geben Sie die Tailscale-URL und das Token des anderen Rechners ein, wählen Sie **Test connection** und speichern Sie dann.

In der Kopfzeile gibt es nun eine Schaltfläche für Rechner. Zu Beginn steht sie auf **All machines**, womit alles an einem Ort angezeigt wird:

- Die Seitenleiste listet die Projekte und Sitzungen aller Rechner auf, nach Rechner gruppiert.
- **Manage Projects** enthält ein Menü **Machine**, in dem Sie wählen, welchen Rechner Sie ändern.
- Die Suche (`⌘K`) findet Sitzungen auf allen Rechnern, sobald Sie tippen.

Die Leiste unter dem Nachrichtenfeld zeigt, wie viel CPU und Arbeitsspeicher der Rechner der Sitzung belegt. Sie können sie unter **Settings → Session Display** ausschalten.

Um jeweils nur einen Rechner zu sehen, wählen Sie ihn über die Schaltfläche in der Kopfzeile aus. pi-web merkt sich Ihre Wahl in diesem Browser.

Jede Sitzung läuft weiterhin auf ihrem eigenen Rechner, und das Nachrichtenfeld zeigt an, auf welchem. Die Dateien, Git, Notizen, Modelle und MCP-Server der Sitzung gehören zu diesem Rechner, ebenso seine Zeitpläne. Design, Schriftarten, Sprache und Töne bleiben auf allen gleich. Sie können Sitzungen verschiedener Rechner in verschiedenen Tabs geöffnet haben. Um mehrere Sitzungs-Tabs gleichzeitig offen zu halten, verwenden Sie die Tailscale-HTTPS-URL: Über `http://127.0.0.1` kann es vorkommen, dass ein dritter Tab nicht mehr lädt.

### Einstellungen für mehrere Rechner

Über **Settings** in dem pi-web, das Sie öffnen, verwalten Sie alle Ihre Rechner.

- **Ein Satz für alle Rechner:** Design, Schriftarten, Sprache, Töne, Benachrichtigungen und was Sitzungen anzeigen. Einmal geändert, gilt es für die Sitzungen aller Rechner.
- **Getrennt für jeden Rechner:** Standardmodell, MCP-Server, Zeitpläne, Sitzungstitel und einige weitere Optionen. Wählen Sie oben im Abschnitt einen Rechner und ändern Sie dann seine Einstellungen. **Schedules** listet alle Rechner gleichzeitig auf.

Die Seite **Schedules** listet die Zeitpläne aller Rechner auf. Jeder läuft auf dem Rechner, zu dem er gehört, und nur, solange dort pi-web läuft.

Die Einstellungen eines Rechners können Sie nicht ändern, während er offline ist. Die anderen funktionieren weiterhin.

### Rechnerstatus

| Status | Was zu tun ist |
|---|---|
| Ready | Nichts |
| Offline | Die anderen Rechner funktionieren weiterhin. Prüfen Sie, ob der Rechner eingeschaltet und mit Tailscale verbunden ist und pi-web ausführt |
| Token rejected | Sein Token hat sich geändert. Bearbeiten Sie den Rechner und geben Sie das neue ein |
| Needs a pi-web update | Aktualisieren Sie ihn von hier aus, siehe unten |
| pi has no usable model | Melden Sie sich in pi auf diesem Rechner bei einem Modellanbieter an |

### pi-web auf Ihren Rechnern aktualisieren

**Settings → Machines** zeigt die Version jedes Rechners an, auch des Rechners, auf dem Sie sich befinden. **Check for updates** sucht nach einem neuen Release. **Update** aktualisiert einen Rechner, und **Update all** aktualisiert alle Rechner, bei denen es nötig ist. Sie können die Seite währenddessen schließen.

- pi-web startet auf jedem Rechner nach dessen Update neu. **Dabei werden die Sitzungen beendet, die pi-web dort ausführt**, und pi-web zeigt vor Ihrer Bestätigung an, wie viele es sind. Startet dort vor dem Neustart eine weitere Sitzung, startet pi-web nicht neu: Der Rechner läuft weiter mit der alten Version, und Sie können ihn später erneut aktualisieren. Eine Nachricht, die in den letzten Sekunden vor einem Neustart gesendet wird, kann dennoch verloren gehen. Beginnen Sie daher keine Arbeit auf einem Rechner, während er aktualisiert wird.
- **Update all** aktualisiert zuerst die anderen Rechner und zuletzt den, auf dem Sie sich befinden. Schlägt einer fehl, wird dort abgebrochen und angezeigt, was schiefgelaufen ist.
- Rechner, die ausgeschaltet sind, ihr Token ablehnen oder einen Entwicklungs-Build ausführen, werden ausgelassen.
- Wenn Sie pi-web auf einem Rechner von Hand gestartet haben, kann es nach dem Update durch nichts wieder gestartet werden. pi-web installiert dann das Update und bittet Sie, es dort neu zu starten. Version beta.45 und älter können dies nicht erkennen: pi-web beendet sich dort, und Sie müssen es erneut starten.

Sie können auch pi darum bitten, zum Beispiel mit „update pi-web on all my machines“.

Das Entfernen eines Rechners nimmt ihn nur aus der Liste; seine Sitzungen bleiben, wo sie sind. Um den Zugriff zu widerrufen, etwa nach dem Verlust eines Laptops, ändern Sie `PI_WEB_TOKEN` auf den Rechnern, die zu ihm hinzugefügt wurden, und starten Sie dann pi-web auf jedem davon neu.

Die eingegebenen Tokens werden in `~/.pi/agent/pi-web/machines.json` gespeichert und sind nur für Ihren Benutzer lesbar.

### Headless: ein Rechner ohne eigene Webseiten

Wenn Sie einen Rechner nur über ein anderes pi-web verwenden, können Sie seine eigenen Webseiten ausschalten. Das nennt sich Headless-Modus. Es ist dasselbe pi-web: Sitzungen, Zeitpläne und Einstellungen funktionieren wie zuvor, aber nur über das pi-web, zu dem der Rechner hinzugefügt wurde. Die eigene Adresse des Rechners zeigt keine Seiten und kein Anmeldeformular.

Fügen Sie den Rechner zuerst zu Ihrem Haupt-pi-web hinzu und prüfen Sie, dass sein Status **Ready** ist.

**Einschalten.** Auf dem Rechner, der keine Seiten anzeigen soll:

1. Fügen Sie diese Zeile zu `~/.config/pi-web/env` hinzu:

   ```
   PI_WEB_HEADLESS=1
   ```

2. Führen Sie `/pi-web restart` in pi aus. Dabei werden die Sitzungen beendet, die auf diesem Rechner laufen.

**Ausschalten.** Entfernen Sie die Zeile und führen Sie dann erneut `/pi-web restart` aus.

Wenn Sie pi-web von Hand starten, verwenden Sie stattdessen `pi-web --headless`. Der Headless-Modus benötigt ein Token: Ohne Token startet pi-web nicht.

> Solange ein Rechner headless ist und Ihr Haupt-pi-web ausgeschaltet ist, können Sie diesen Rechner nicht über einen Browser erreichen. Sie können pi weiterhin in seinem Terminal verwenden.

## Browser-Chat

Öffnen Sie eine Sitzungsseite und verwenden Sie das Eingabefeld unten, um genau diese Sitzung fortzusetzen.

- `Enter` sendet, `Shift+Enter` fügt einen Zeilenumbruch ein
- Fügen Sie Bilder direkt in das Eingabefeld ein oder wählen Sie sie über die Anhang-Schaltfläche aus
- Die Modellauswahl und die Auswahl der Thinking-Stufe befinden sich in der Werkzeugleiste des Eingabefelds — Änderungen wirken sich sofort auf den zugrunde liegenden pi-Worker aus
- Während pi arbeitet, stellt `Enter` eine Nachricht in die Warteschlange, bis der Lauf endet, und `Ctrl+Enter` (oder `⌘Enter`) lenkt die aktuelle Antwort. Auf dem Smartphone stellen Sie die Nachricht in die Warteschlange und tippen zum Lenken auf den Pfeil in ihrer Zeile. Die Stopp-Schaltfläche bricht den Lauf ab
- Geben Sie `/` am Anfang einer Nachricht für Prompt-Vorlagen und Skills ein oder an beliebiger Stelle `@` für einen Datei- oder Ordnerpfad
- Jede aktive Sitzung erhält einen eigenen `pi --mode rpc`-Worker, sodass sich verschiedene Sitzungen nicht gegenseitig blockieren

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

> Damit der Dienst schon beim Booten (vor der Anmeldung) startet, verwenden Sie stattdessen einen Systemdienst:
> Kopieren Sie `init/pi-web.service` nach `/etc/systemd/system/` und verwenden Sie `sudo systemctl`.

### Windows

Das Installationsprogramm richtet dies automatisch ein, ohne Administratorrechte zu benötigen: Ein
`pi-web`-Eintrag unter `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`
startet bei der Anmeldung `~/.config/pi-web/pi-web-start.vbs`, das zuerst
`~/.config/pi-web/env` (`PI_WEB_TOKEN`, `PATH`, ...) lädt und dann das Binary
versteckt (ohne Konsolenfenster) startet.

So verwalten Sie es von Hand:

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

## Fehlerbehebung

### Ein Anbieter funktioniert im Terminal, aber seine Modelle fehlen in pi-web

Der Anbieter bezieht seine Anmeldedaten wahrscheinlich aus einer Variable, die Sie in `~/.zshrc` oder `~/.bashrc` gesetzt haben. Das pi-web, das bei der Anmeldung startet, liest diese Dateien nicht. Tragen Sie die Variable zusätzlich in `~/.config/pi-web/env` ein.

Wenn sich zum Beispiel Claude Code mit `CLAUDE_CODE_OAUTH_TOKEN` anmeldet:

1. Fügen Sie diese Zeile zu `~/.config/pi-web/env` hinzu, ohne `export` und ohne Anführungszeichen:

   ```
   CLAUDE_CODE_OAUTH_TOKEN=your-token-here
   ```

2. Führen Sie `/pi-web restart` in pi aus. Dabei werden die Sitzungen beendet, die pi-web ausführt.

Die Modelle erscheinen dann in der Modellauswahl. Wenn Sie das Token später ändern, ändern Sie es auch in dieser Datei und starten Sie erneut neu.

Unter macOS ist dafür eine neuere Version als beta.45 erforderlich. Wenn Sie pi-web unter macOS oder Linux von Hand starten, liest es diese Datei nicht: Es verwendet die Variablen des Terminals, aus dem Sie es starten.
