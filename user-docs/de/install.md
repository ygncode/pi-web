# pi-web installieren

Am schnellsten geht es über pi:

```bash
pi install npm:@ygncode/pi-web@beta
```

Öffne dann `http://127.0.0.1:31415` oder gib in pi `/web` ein.

### Mit npm 12

Prüfe deine Version mit `npm -v`. Mit npm 12 ist ein Schritt mehr nötig: Starte pi in einem Terminal und gib einmal Folgendes ein.

```text
/pi-web install
```

npm 12 führt das Installationsskript eines Pakets erst aus, wenn du es erlaubst. Deshalb meldet pi „Installed“, obwohl das Programm pi-web noch fehlt. pi sagt dir das beim Start.

**Updates:** Ab beta.49 brauchen der Update-Button und `/pi-web update` nichts Zusätzliches. Das alte Programm ist noch da nach

- einem Update von beta.48 oder älter
- `pi update` oder `pi install`

Starte dann pi neu und gib `/pi-web install` ein. Der Befehl fragt zuerst nach, weil er pi-web neu startet und die von pi-web gestarteten Durchläufe stoppt.

Wenn `/pi-web install` unbekannt ist, ist dein Paket beta.48 oder älter. Diese Befehle installieren das Programm dazu:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Wenn du mit `-l` installiert hast, nimm stattdessen den Ordner `.pi/npm` des Projekts.

Wir haben das nur unter Linux getestet.

## Was du brauchst

- **[pi](https://pi.dev)** in Version 0.80.5 oder neuer, bei einem Modellanbieter angemeldet.
- **macOS, Linux oder Windows** auf einem Intel/AMD- oder ARM-Prozessor.
- **Unter Windows** eine Bash-Shell für pi, zum Beispiel aus [Git for Windows](https://git-scm.com/download/win).
- **Optional:** [Tailscale](https://tailscale.com), um pi-web auf anderen Geräten zu öffnen, und die GitHub-CLI `gh`, um Pull Requests anzusehen und zu erstellen.

## Was der Befehl macht

Mit npm 12 passieren die ersten drei Punkte erst nach [`/pi-web install`](#with-npm-12).

- Er lädt das Programm pi-web für deinen Rechner nach `~/.pi/agent/bin` herunter.
- Er erstellt ein Zugriffstoken in `~/.config/pi-web/env`, falls du noch keines hast.
- Er startet pi-web und startet es bei jeder Anmeldung erneut.
- Er fügt pi die Befehle `/web`, `/remote`, `/refresh` und `/pi-web` hinzu. Läuft pi schon, führe dort `/reload` aus, um sie zu bekommen.

### Für ein einzelnes Projekt installieren

Mit `-l` trägt pi das Paket in die Datei `.pi/settings.json` des aktuellen Projekts ein, damit auch andere, die das Projekt nutzen, das Paket bekommen:

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## Ohne das pi-Paket installieren

So wird nur das Programm installiert und bei der Anmeldung gestartet. Die Befehle in pi und `pi-web-ctl` sind nicht dabei.

macOS und Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows, in PowerShell:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Das Programm landet in `/usr/local/bin`, unter Windows in `~/.pi/agent/bin`.

## Das Programm selbst herunterladen

Jedes [Release auf GitHub](https://github.com/ygncode/pi-web/releases) enthält diese Dateien:

| Rechner | Datei |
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

`-o` öffnet den Browser. Ein so gestartetes pi-web startet bei der nächsten Anmeldung nicht von selbst; siehe [Start bei der Anmeldung](#start-at-login).

## Aus dem Quellcode bauen

Du brauchst [Go](https://go.dev) 1.26 oder neuer und Node.js.

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

Nimm `make build`, nicht nur `go build`: Zuerst werden die Webseiten gebaut, die dann Teil des Programms werden. Wie du deinen Build anstelle der installierten Version ausführst, steht unter [Eigenen Build ausführen](https://github.com/ygncode/pi-web#run-your-own-build).

## Aktualisieren

pi-web sucht alle sechs Stunden nach einer neuen Version. Gibt es eine, zeigt **Version** im Sitzungsmenü (**⋯**) sie an, mit einem Button zum Aktualisieren und Neustarten. In pi macht `/pi-web update` dasselbe, fragt aber nicht vorher nach.

**Mit npm 12** bleibt bei einem Update von beta.48 oder älter das alte Programm bestehen. [Was du dann tun musst](#with-npm-12)

Das funktioniert bei einem pi-web, das du über pi installiert hast. Wenn du das [Skript ohne das pi-Paket](#install-without-the-pi-package) verwendet hast, führe das Skript erneut aus. Wenn du das Programm selbst heruntergeladen oder gebaut hast, mach das noch einmal.

Ein Update startet pi-web neu. Das stoppt die von pi-web gestarteten Durchläufe und beendet die offenen [Terminals](browser-terminal.md), außer [unter Linux, wo sie weiterlaufen](#on-linux-sessions-go-on-while-pi-web-restarts). Die Sitzungen selbst bleiben erhalten. Auch Programme, die pi im Hintergrund gestartet hat, können beendet werden. Bevor du den Button drückst, zeigt dir das Fenster, wie viele Durchläufe und Terminals es gibt und von wie vielen Hintergrundjobs es weiß. Startet in der Zwischenzeit ein neuer Durchlauf oder ein neues Terminal, startet pi-web nicht neu und fragt noch einmal.

Wenn du pi-web unter macOS oder Linux von Hand gestartet hast, kann es nach dem Update ausgeschaltet bleiben, bis du es wieder startest. Das Fenster warnt dich davor.

**Version** aktualisiert immer das pi-web, das du geöffnet hast, auch während du eine Sitzung auf einem anderen Rechner ansiehst. Bei mehreren Rechnern aktualisierst du alle unter **Einstellungen → Rechner**. [So funktioniert das](machines.md#update-pi-web-on-your-machines) Rechner, die du mit der piremotecontrol-Website verbunden hast, kannst du auch [von dort aus aktualisieren](remote-access.md#update-pi-web-from-the-website).

### Unter Linux laufen Sitzungen während eines Neustarts von pi-web weiter

Ab beta.64 laufen Antworten, Tool-Aufrufe und `!`-Befehle weiter, während pi-web neu startet, sich aktualisiert oder abstürzt. Das gilt auch für die Hintergrundjobs einer Sitzung. Danach zeigt die Seite sie wieder an. Dafür muss pi-web als systemd-Dienst laufen, so wie der Installer es einrichtet. [Bei Terminals ist es genauso](browser-terminal.md#on-linux-shells-go-on-while-pi-web-restarts).

- Das Update auf beta.64 selbst stoppt laufende Sitzungen noch, weil die ältere Version es durchführt. Terminals, die du in beta.63 geöffnet hast, laufen weiter.
- Das Fenster vor einem Update nennt nur das, was beendet wird.
- `/pi-web stop` und die Deinstallation beenden alles. Alles endet auch, wenn pi-web 10 Minuten lang nicht zurückkommt und wenn der Rechner neu startet.
- Gib `/pi-web stop` ein, bevor du von Hand eine ältere Version installierst. Sonst können zwei pi an derselben Sitzung arbeiten.

Unter macOS, unter Windows und bei einem von Hand gestarteten pi-web endet alles zusammen mit pi-web.

### Automatisch aktualisieren

pi-web aktualisiert sich nachts selbst. Das ist **an**, solange du es nicht ausschaltest, und zwar für jeden Rechner einzeln: **Einstellungen → Rechner → Automatisch aktualisieren** oder `pi-web-ctl server auto-update off`. Einmal ausgeschaltet, bleibt es aus.

**Vor dem ersten Update bekommst du Bescheid.** Ein Hinweis in pi-web sagt es dir einmal, mit einem Button zum Ausschalten. Das erste Update kommt frühestens 24 Stunden, nachdem du den Hinweis gesehen hast. Ein Rechner, dessen pi-web niemand öffnet, aktualisiert sich nicht selbst.

pi-web aktualisiert sich nur, wenn all das zutrifft:

- Auf dem Rechner ist es zwischen 02:00 und 05:00 Uhr, und der Rechner ist eingeschaltet.
- Seit 30 Minuten ist nichts gelaufen: keine Sitzung, kein Terminal und kein Hintergrundjob, von dem pi-web weiß. Es steht auch kein [Zeitplan](schedules.md) bald an.
- Die neue Version ist seit 12 Stunden veröffentlicht. Stellt sich in dieser Zeit heraus, dass sie fehlerhaft ist, können wir sie noch zurückziehen.

Wenn du pi-web das nächste Mal öffnest, sagt es dir einmal, welche Version es jetzt hat oder was schiefgegangen ist. Startet die neue Version nicht, kommt die alte zurück, und pi-web versucht es mit dieser Version nicht von selbst noch einmal. Lässt sie sich nicht installieren, zum Beispiel ohne Netzwerk, versucht pi-web es in höchstens drei Nächten. Dasselbe gilt, wenn auf dem Rechner jedes Mal etwas zu laufen beginnt.

Das funktioniert nicht unter Windows, wenn du pi-web von Hand gestartet hast, wenn die Einstellungen von pi pi-web auf einer Version festhalten oder wenn pi einen anderen Paketmanager als npm verwendet. Der Schalter zeigt dann den Grund an.

## Start bei der Anmeldung

Der Installer richtet Folgendes ein:

| System | So startet es |
|---|---|
| macOS | launchd, `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | systemd-Benutzerdienst, `~/.config/systemd/user/pi-web.service` |
| Windows | Ein Eintrag im Run-Schlüssel der Registry, der pi-web ohne Fenster startet |

Unter macOS und Linux startet pi-web auch nach einem Absturz neu. Unter Windows nicht. Auf allen drei Systemen startet eine neue pi-Sitzung pi-web, falls es nicht läuft.

`/pi-web start`, `/pi-web stop` und `/pi-web restart` funktionieren auf allen drei Systemen. Nach einem Stopp bleibt pi-web aus, bis du dich wieder anmeldest oder pi neu startest. Unter Linux kannst du auch systemd verwenden:

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

Ein Linux-Benutzerdienst startet, wenn du dich anmeldest. Soll pi-web schon ab dem Hochfahren laufen, zum Beispiel auf einem Server, erlaube deinen Diensten, ohne Anmeldung zu laufen:

```bash
sudo loginctl enable-linger $USER
```

## Deine anderen Rechner nutzen

Ein einziges pi-web kann die pi-Sitzungen auf deinen anderen Rechnern anzeigen und fortsetzen. Dazu gibt es eine eigene Seite: [Mehrere Rechner](machines.md).

## Deinstallieren

Gib in pi in einem Terminal Folgendes ein:

```text
/pi-web uninstall
```

Der Befehl fragt zuerst nach. Dann stoppt er pi-web, die von pi-web gestarteten Durchläufe und die offenen Terminals und entfernt das Programm, den Start bei der Anmeldung und das pi-Paket. Starte pi danach neu, damit auch die pi-web-Befehle verschwinden.

- Ab beta.64 kannst du das auch in einem Terminal von pi-web machen. Dieses Terminal wird als letzter Schritt beendet. Nimm mit beta.63 unter Linux ein anderes Terminal: Dort bleibt die Deinstallation sonst auf halbem Weg stehen.
- `pi remove` allein lässt pi-web weiterlaufen, weil npm das Deinstallationsskript eines Pakets nicht mehr ausführt.
- Wenn du Tailscale verwendet hast, entferne auch die Adresse: `tailscale serve --https=31415 off`.
- Wenn du die [piremotecontrol-Website](remote-access.md#the-piremotecontrol-website) verwendet hast, entfernt die Deinstallation deren Schlüssel auf diesem Rechner. Falls ein anderes pi-web auf diesem Rechner den Schlüssel vielleicht verwendet, bleibt er erhalten, und das Deinstallationsprogramm sagt dir, wo er liegt und wie du ihn entfernst. Entferne den Rechner auch auf der Website, unter **Einstellungen → Rechner**.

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

Deine Daten bleiben in jedem Fall erhalten: die Sitzungen in `~/.pi/agent/sessions`, die Datenbank `~/.pi/agent/pi-web.sqlite` und das Token in `~/.config/pi-web/env`. Lösche sie von Hand, wenn du sie nicht mehr brauchst.
