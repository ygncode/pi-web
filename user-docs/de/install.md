# pi-web installieren

Am schnellsten geht es über pi:

```bash
pi install npm:@ygncode/pi-web@beta
```

Öffne danach `http://127.0.0.1:31415` oder gib in pi `/web` ein.

### Mit npm 12

Prüfe deine Version mit `npm -v`. Mit npm 12 ist ein weiterer Schritt nötig: Starte pi in einem Terminal und gib einmal Folgendes ein.

```text
/pi-web install
```

npm 12 führt das Installationsprogramm eines Pakets erst aus, wenn du es erlaubst. Deshalb meldet pi „Installed“, aber das Programm pi-web fehlt noch. pi weist dich beim Start darauf hin.

**Updates:** Ab beta.49 brauchen die Update-Schaltfläche und `/pi-web update` keinen zusätzlichen Schritt. Das alte Programm ist noch da nach

- einem Update von beta.48 oder älter
- `pi update` oder `pi install`

Starte pi dann neu und gib `/pi-web install` ein. Der Befehl fragt zuerst nach, weil er pi-web neu startet und die Ausführungen beendet, die pi-web gestartet hat.

Wenn `/pi-web install` unbekannt ist, hast du das Paket in Version beta.48 oder älter. Diese Befehle installieren das zugehörige Programm:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Wenn du mit `-l` installiert hast, nimm stattdessen den Ordner `.pi/npm` des Projekts.

Wir haben das nur unter Linux getestet.

## Was du brauchst

- **[pi](https://pi.dev)**, Version 0.80.5 oder neuer, angemeldet bei einem Modellanbieter.
- **macOS, Linux oder Windows** auf einem Intel-/AMD- oder ARM-Prozessor.
- **Unter Windows** eine Bash-Shell für pi, zum Beispiel aus [Git for Windows](https://git-scm.com/download/win).
- **Optional:** [Tailscale](https://tailscale.com), um pi-web auf anderen Geräten zu öffnen, und die GitHub CLI `gh`, um Pull Requests zu sehen und zu öffnen.

## Was der Befehl macht

Mit npm 12 passieren die ersten drei Punkte erst nach [`/pi-web install`](#with-npm-12).

- Er lädt das Programm pi-web für deinen Computer nach `~/.pi/agent/bin` herunter.
- Er erstellt ein Zugriffstoken in `~/.config/pi-web/env`, falls du noch keines hast.
- Er startet pi-web, und danach bei jeder Anmeldung erneut.
- Er fügt pi die Befehle `/web`, `/remote`, `/refresh` und `/pi-web` hinzu. Wenn pi schon geöffnet ist, führe dort `/reload` aus, um sie zu bekommen.

### Für ein einzelnes Projekt installieren

Mit `-l` trägt pi das Paket in `.pi/settings.json` des aktuellen Projekts ein, damit auch andere, die das Projekt nutzen, es bekommen:

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## Ohne das pi-Paket installieren

Das installiert nur das Programm und startet es bei der Anmeldung. Die Befehle in pi und `pi-web-ctl` sind nicht dabei.

macOS und Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows, in der PowerShell:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Das Programm landet in `/usr/local/bin`, unter Windows in `~/.pi/agent/bin`.

## Das Programm selbst herunterladen

Jedes [Release auf GitHub](https://github.com/ygncode/pi-web/releases) enthält diese Dateien:

| Computer | Datei |
|---|---|
| Mac mit Apple-Chip | `pi-web-darwin-arm64` |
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

`-o` öffnet den Browser. Wenn du pi-web so startest, startet es bei der nächsten Anmeldung nicht von selbst; siehe [Start bei der Anmeldung](#start-at-login).

## Aus dem Quellcode bauen

Du brauchst [Go](https://go.dev) 1.26 oder neuer und Node.js.

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

Nimm `make build`, nicht nur `go build`: Die Webseiten werden zuerst gebaut und dann Teil des Programms. Wie du deinen eigenen Build anstelle des installierten Programms verwendest, steht unter [Eigenen Build verwenden](https://github.com/ygncode/pi-web#run-your-own-build).

## Aktualisieren

pi-web sucht alle sechs Stunden nach einer neuen Version. Gibt es eine, zeigt **Version** im Sitzungsmenü (**⋯**) sie an, mit einer Schaltfläche zum Aktualisieren und Neustarten. In pi macht `/pi-web update` dasselbe, fragt aber vorher nicht nach.

**Mit npm 12** bleibt nach einem Update von beta.48 oder älter das alte Programm bestehen. [Was du dann tun musst](#with-npm-12)

Das funktioniert, wenn du pi-web über pi installiert hast. Hast du das [Skript ohne das pi-Paket](#install-without-the-pi-package) verwendet, führe das Skript noch einmal aus. Hast du das Programm selbst heruntergeladen oder gebaut, mach das noch einmal.

Ein Update startet pi-web neu. Das beendet die Ausführungen, die pi-web gestartet hat, und schließt die offenen [Terminals](browser-terminal.md). Die Sitzungen selbst bleiben erhalten. Auch Programme, die pi im Hintergrund gestartet hat, können dabei beendet werden. Bevor du auf die Schaltfläche klickst, zeigt das Fenster, wie viele Ausführungen und Terminals es gibt und von wie vielen Hintergrundjobs es weiß. Startet in der Zwischenzeit eine neue Ausführung oder ein neues Terminal, startet pi-web nicht neu und fragt noch einmal nach.

Wenn du pi-web unter macOS oder Linux von Hand gestartet hast, kann es nach dem Update ausbleiben, bis du es wieder startest. Das Fenster warnt dich davor.

**Version** aktualisiert immer das pi-web, das du geöffnet hast, auch wenn du gerade eine Sitzung auf einem anderen Rechner ansiehst. Hast du mehrere Rechner, aktualisiere sie alle unter **Einstellungen → Rechner**. [So funktioniert das](machines.md#update-pi-web-on-your-machines) Computer, die du mit der piremotecontrol-Website verbunden hast, kannst du auch [von dort aus aktualisieren](remote-access.md#update-pi-web-from-the-website).

### Automatisch aktualisieren

pi-web kann sich nachts auch selbst aktualisieren. Das ist **aus**, bis du es einschaltest, und zwar für jeden Computer einzeln: **Einstellungen → Rechner → Automatisch aktualisieren** oder `pi-web-ctl server auto-update on`.

Es aktualisiert sich nur, wenn all das zutrifft:

- Auf diesem Computer ist es zwischen 02:00 und 05:00 Uhr, und der Computer ist eingeschaltet.
- Seit 30 Minuten ist nichts gelaufen: keine Sitzung, kein Terminal, kein Hintergrundjob, von dem pi-web weiß. Es steht auch kein [Zeitplan](schedules.md) kurz bevor.
- Die neue Version ist seit 12 Stunden veröffentlicht. Stellt sich in dieser Zeit heraus, dass sie fehlerhaft ist, können wir sie noch zurückziehen.

Wenn du pi-web das nächste Mal öffnest, sagt es dir einmal, welche Version es jetzt hat oder was schiefgegangen ist. Startet die neue Version nicht, kommt die alte zurück, und pi-web versucht es mit dieser Version nicht noch einmal von selbst. Lässt sie sich nicht installieren, zum Beispiel ohne Netzwerk, versucht pi-web es in höchstens drei Nächten. Dasselbe gilt, wenn auf dem Computer jedes Mal etwas zu laufen beginnt.

Das funktioniert nicht unter Windows, nicht, wenn du pi-web von Hand gestartet hast, nicht, wenn die Einstellungen von pi pi-web auf eine Version festlegen, und nicht, wenn pi einen anderen Paketmanager als npm verwendet. Die Seite nennt dann den Grund.

## Start bei der Anmeldung

Das Installationsprogramm richtet das ein:

| System | So startet es |
|---|---|
| macOS | launchd, `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | systemd-Benutzerdienst, `~/.config/systemd/user/pi-web.service` |
| Windows | Ein Eintrag im Run-Schlüssel der Registry, der pi-web ohne Fenster startet |

Unter macOS und Linux startet es auch nach einem Absturz neu. Unter Windows nicht. Auf allen drei Systemen startet eine neue pi-Sitzung pi-web, wenn es nicht läuft.

`/pi-web start`, `/pi-web stop` und `/pi-web restart` funktionieren auf allen drei Systemen. Nach einem Stopp bleibt pi-web aus, bis du dich das nächste Mal anmeldest oder pi neu startest. Unter Linux kannst du auch systemd verwenden:

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

Ein Linux-Benutzerdienst startet, wenn du dich anmeldest. Soll pi-web schon ab dem Systemstart laufen, zum Beispiel auf einem Server, erlaube deinen Diensten, ohne Anmeldung zu laufen:

```bash
sudo loginctl enable-linger $USER
```

## Deine anderen Rechner nutzen

Ein einziges pi-web kann die pi-Sitzungen auf deinen anderen Computern anzeigen und fortsetzen. Dafür gibt es eine eigene Seite: [Mehrere Rechner](machines.md).

## Deinstallieren

Gib das in pi in einem Terminal ein:

```text
/pi-web uninstall
```

Der Befehl fragt zuerst nach. Dann beendet er pi-web und die Ausführungen, die es gestartet hat, und entfernt das Programm, den Start bei der Anmeldung und das pi-Paket. Starte pi danach neu, damit auch die pi-web-Befehle dort verschwinden.

- Mit `pi remove` allein läuft pi-web weiter, weil npm das Deinstallationsskript eines Pakets nicht mehr ausführt.
- Wenn du Tailscale verwendet hast, entferne auch die Adresse: `tailscale serve --https=31415 off`.
- Wenn du die [piremotecontrol-Website](remote-access.md#the-piremotecontrol-website) verwendet hast, entfernt die Deinstallation ihren Schlüssel auf diesem Computer. Falls ein anderes pi-web auf diesem Computer den Schlüssel möglicherweise verwendet, bleibt er erhalten, und das Deinstallationsprogramm sagt dir, wo er liegt und wie du ihn entfernst. Entferne den Computer auch auf der Website, unter **Einstellungen → Rechner**.

### Mit beta.48 oder älter

Diese Versionen haben kein `/pi-web uninstall`. Führe ihr Deinstallationsskript selbst aus und entferne danach das Paket.

macOS und Linux:

```bash
PI_WEB_INSTALL_DIR=~/.pi/agent/bin bash ~/.pi/agent/npm/node_modules/@ygncode/pi-web/uninstall.sh
pi remove npm:@ygncode/pi-web@beta
```

Windows, in der PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\.pi\agent\npm\node_modules\@ygncode\pi-web\uninstall.ps1"
pi remove npm:@ygncode/pi-web@beta
```

### Ohne das pi-Paket

Wenn du pi-web unter macOS oder Linux [ohne das pi-Paket installiert](#install-without-the-pi-package) hast, führe das aus:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/uninstall.sh | bash
```

### Deine Daten

Deine Daten bleiben in jedem Fall erhalten: die Sitzungen in `~/.pi/agent/sessions`, die Datenbank `~/.pi/agent/pi-web.sqlite` und das Token in `~/.config/pi-web/env`. Lösche sie von Hand, wenn du sie nicht mehr haben möchtest.
