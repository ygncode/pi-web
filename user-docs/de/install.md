# pi-web installieren

Am schnellsten geht es über pi:

```bash
pi install npm:@ygncode/pi-web@beta
```

Öffne danach `http://127.0.0.1:31415` oder gib in pi `/web` ein.

### Mit npm 12

Prüfe deine Version mit `npm -v`. Mit npm 12 ist ein weiterer Schritt nötig: Starte pi in einem Terminal und gib einmalig Folgendes ein.

```text
/pi-web install
```

npm 12 führt das Installationsprogramm eines Pakets erst aus, wenn du es freigibst. Darum meldet pi „Installed“, aber das pi-web-Programm fehlt noch. pi weist beim Start darauf hin.

**Updates:** Ab beta.49 brauchen der Update-Button und `/pi-web update` nichts Zusätzliches. Das alte Programm bleibt weiterhin bestehen nach

- einem Update von beta.48 oder älter
- `pi update` oder `pi install`

Starte dann pi neu und gib `/pi-web install` ein. Der Befehl fragt zuerst nach, weil er pi-web neu startet und die Läufe beendet, die pi-web gestartet hat.

Wenn `/pi-web install` unbekannt ist, ist dein Paket beta.48 oder älter. Mit diesen Befehlen installierst du dessen Programm:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Wenn du mit `-l` installiert hast, nimm stattdessen den Ordner `.pi/npm` des Projekts.

Wir haben das nur unter Linux getestet.

## Was du brauchst

- **[pi](https://pi.dev)**, Version 0.80.5 oder neuer, angemeldet bei einem Modellanbieter.
- **macOS, Linux oder Windows**, mit Intel/AMD- oder ARM-Prozessor.
- **Unter Windows** eine Bash-Shell für pi, zum Beispiel von [Git for Windows](https://git-scm.com/download/win).
- **Optional:** [Tailscale](https://tailscale.com), um pi-web auf anderen Geräten zu öffnen, und die GitHub CLI `gh`, um Pull Requests zu sehen und zu öffnen.

## Was der Befehl macht

Mit npm 12 passieren die ersten drei Punkte erst nach [`/pi-web install`](#with-npm-12).

- Er lädt das pi-web-Programm für deinen Computer nach `~/.pi/agent/bin` herunter.
- Er legt in `~/.config/pi-web/env` ein Zugriffstoken an, falls du noch keins hast.
- Er startet pi-web und startet es bei jeder Anmeldung neu.
- Er fügt pi die Befehle `/web`, `/remote`, `/refresh` und `/pi-web` hinzu. In einem schon geöffneten pi gibst du `/reload` ein, um sie zu bekommen.

### Für ein Projekt installieren

Mit `-l` trägt pi das Paket in die `.pi/settings.json` des aktuellen Projekts ein, damit auch andere, die das Projekt nutzen, es bekommen:

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## Ohne das pi-Paket installieren

Das installiert nur das Programm und startet es bei der Anmeldung. Die Befehle in pi und `pi-web-ctl` sind nicht enthalten.

macOS und Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows, in PowerShell:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Es landet in `/usr/local/bin`, unter Windows in `~/.pi/agent/bin`.

> pi-web liest die Sitzungen, die pi schreibt. Wenn du pi auf diesem Computer noch nie benutzt hast, starte es einmal und sende eine Nachricht. Bis dahin bricht pi-web mit `sessions directory not found` ab.

## Programm selbst herunterladen

Jedes [Release auf GitHub](https://github.com/ygncode/pi-web/releases) enthält diese Dateien:

| Computer | Datei |
|---|---|
| Mac mit Apple Silicon | `pi-web-darwin-arm64` |
| Mac mit Intel | `pi-web-darwin-amd64` |
| Linux, Intel oder AMD | `pi-web-linux-amd64` |
| Linux, ARM | `pi-web-linux-arm64` |
| Windows, Intel oder AMD | `pi-web-windows-amd64.exe` |
| Windows, ARM | `pi-web-windows-arm64.exe` |

Unter macOS und Linux machst du die Datei ausführbar und startest sie:

```bash
chmod +x pi-web-linux-amd64
./pi-web-linux-amd64 -o
```

`-o` öffnet den Browser. Ein pi-web, das du so startest, startet bei der Anmeldung nicht neu; siehe [Beim Anmelden starten](#start-at-login).

## Aus dem Quellcode bauen

Du brauchst [Go](https://go.dev) 1.25 oder neuer und Node.js.

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

Nimm `make build`, nicht `go build` allein: Die Webseiten werden zuerst gebaut und werden Teil des Programms. Wie du deinen Build anstelle des installierten ausführst, steht unter [Eigenen Build ausführen](https://github.com/ygncode/pi-web#run-your-own-build).

## Update

pi-web sucht alle sechs Stunden nach einer neuen Version. Gibt es eine, zeigt sie **Version** im Sitzungsmenü (**⋯**) an, mit einem Button zum Aktualisieren und Neustarten. Auf dem Smartphone nimmst du **Einstellungen → Rechner**. In pi macht `/pi-web update` dasselbe.

**Mit npm 12** bleibt bei einem Update von beta.48 oder älter das alte Programm bestehen. [Was zu tun ist](#with-npm-12)

Das gilt für ein pi-web, das du über pi installiert hast. Wenn du das [Skript ohne das pi-Paket](#install-without-the-pi-package) benutzt hast, führe das Skript erneut aus. Wenn du das Programm selbst heruntergeladen oder gebaut hast, mache das erneut.

Ein Update startet pi-web neu. Dabei werden die Läufe beendet, die pi-web gestartet hat; die Sitzungen selbst bleiben erhalten.

Wenn du mehrere Rechner hast, aktualisiere alle unter **Einstellungen → Rechner**. [So funktioniert das](machines.md#update-pi-web-on-your-machines)

## Beim Anmelden starten

Das richtet das Installationsprogramm ein:

| System | So startet es |
|---|---|
| macOS | launchd, `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | systemd-Benutzerdienst, `~/.config/systemd/user/pi-web.service` |
| Windows | Ein Eintrag im Run-Schlüssel der Registry, der pi-web ohne Fenster startet |

Unter macOS und Linux startet es nach einem Absturz auch neu. Unter Windows nicht. Auf allen drei startet eine neue pi-Sitzung pi-web, wenn es nicht läuft.

`/pi-web start`, `/pi-web stop` und `/pi-web restart` funktionieren auf allen dreien. Nach einem Stopp bleibt pi-web aus, bis zur nächsten Anmeldung oder bis du pi erneut startest. Unter Linux kannst du auch systemd benutzen:

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

Ein Linux-Benutzerdienst startet, wenn du dich anmeldest. Damit pi-web schon beim Booten läuft, zum Beispiel auf einem Server, erlaube deinen Diensten, ohne Anmeldung zu laufen:

```bash
sudo loginctl enable-linger $USER
```

## Deine anderen Rechner nutzen

Ein pi-web kann die pi-Sitzungen auf deinen anderen Computern anzeigen und fortsetzen. Dafür gibt es eine eigene Seite: [Mehrere Rechner](machines.md).

## Deinstallieren

Gib das in pi in einem Terminal ein:

```text
/pi-web uninstall
```

Der Befehl fragt zuerst nach. Dann beendet er pi-web und die Läufe, die es gestartet hat, und entfernt das Programm, den Start bei der Anmeldung und das pi-Paket. Starte pi danach neu, damit auch die pi-web-Befehle in pi verschwinden.

- `pi remove` allein lässt pi-web weiterlaufen, weil npm das eigene Deinstallationsskript eines Pakets nicht mehr ausführt.
- Wenn du Tailscale benutzt hast, entferne auch die Adresse: `tailscale serve --https=31415 off`.

### Mit beta.48 oder älter

Diese Versionen haben kein `/pi-web uninstall`. Führe ihr Deinstallationsskript selbst aus und entferne dann das Paket.

macOS und Linux:

```bash
PI_WEB_INSTALL_DIR=~/.pi/agent/bin bash ~/.pi/agent/npm/node_modules/@ygncode/pi-web/uninstall.sh
pi remove npm:@ygncode/pi-web@beta
```

Windows, in PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\.pi\agent\npm\node_modules\@ygncode\pi-web\uninstall.ps1"
pi remove npm:@ygncode/pi-web@beta
```

### Ohne das pi-Paket

Wenn du unter macOS oder Linux [ohne das pi-Paket installiert](#install-without-the-pi-package) hast, führe Folgendes aus:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/uninstall.sh | bash
```

### Deine Daten

Deine Daten bleiben in jedem Fall erhalten: die Sitzungen in `~/.pi/agent/sessions`, die Datenbank `~/.pi/agent/pi-web.sqlite` und das Token in `~/.config/pi-web/env`. Lösche sie von Hand, wenn du sie nicht mehr willst.
