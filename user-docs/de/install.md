# pi-web installieren

Eine Zeile installiert, was fehlt: pi, pi-web und die zugehörigen Befehle in pi. Bevor pi installiert wird, wirst du gefragt, und der Installer von pi kann Node.js mitbringen.

Unter macOS und Linux in einem Terminal:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Unter Windows in PowerShell, nicht als Administrator:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Öffne dann `http://127.0.0.1:31415`. Wenn pi auf diesem Computer neu ist, braucht es einmalig ein Modell: Öffne ein neues Terminal, starte `pi`, tippe `/login` ein und wähle einen Anbieter.

- Wenn auf einem neuen Linux `curl` fehlt, installiere es zuerst, zum Beispiel mit `sudo apt install curl`.
- Unter Windows wird dir auch Git for Windows angeboten, das pi für Shell-Befehle braucht.
- **Unter Windows mit beta.64** kann der Installer mit „is installed, but it does not answer yet“ enden, obwohl pi-web läuft. Öffne die Adresse oben, um das zu prüfen. Das nächste Release behebt das.
- Wir haben das auf frischen Testrechnern mit Linux, macOS (Apple Silicon), Windows Server 2025 und Windows 11 auf ARM ausprobiert. Windows 10 und Windows ohne Administratorrechte haben wir nicht ausprobiert.

### Mit pi

Wenn du pi schon hast, geht es auf allen Systemen gleich:

```bash
pi install npm:@ygncode/pi-web@beta
```

Öffne dann `http://127.0.0.1:31415` oder tippe `/web` in pi ein.

### Mit npm 12

Prüfe deine Version mit `npm -v`. Mit npm 12 braucht `pi install` einen Schritt mehr: Starte pi in einem Terminal und tippe einmal Folgendes ein.

```text
/pi-web install
```

npm 12 führt den Installer eines Pakets erst aus, wenn du ihn freigibst. Deshalb meldet pi „Installed“, aber das Programm pi-web fehlt noch. pi sagt dir das beim Start.

**Updates:** Ab beta.49 brauchen der Update-Button und `/pi-web update` nichts Zusätzliches. Das alte Programm bleibt aber bestehen nach

- einem Update von beta.48 oder älter
- `pi update` oder `pi install`

Starte dann pi neu und tippe `/pi-web install` ein. Du wirst vorher gefragt, weil dabei pi-web neu gestartet wird und die von pi-web gestarteten Durchläufe abgebrochen werden.

Wenn `/pi-web install` unbekannt ist, ist dein Paket beta.48 oder älter. Diese Befehle installieren das zugehörige Programm:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Wenn du mit `-l` installiert hast, verwende stattdessen den Ordner `.pi/npm` des Projekts.

Wir haben das nur unter Linux getestet.

## Was du brauchst

- **[pi](https://pi.dev)**, Version 0.80.5 oder neuer, bei einem Modellanbieter angemeldet. Die Zeile für einen neuen Computer kann pi installieren.
- **macOS, Linux oder Windows** auf einem Intel/AMD- oder ARM-Prozessor.
- **Unter Windows** eine Bash-Shell für pi, zum Beispiel aus [Git for Windows](https://git-scm.com/download/win).
- **Optional:** [Tailscale](https://tailscale.com), um pi-web auf anderen Geräten zu öffnen, und die GitHub CLI `gh`, um Pull Requests anzusehen und zu öffnen.

## Was der Befehl macht

Mit npm 12 passieren die ersten drei Punkte erst nach [`/pi-web install`](#with-npm-12).

- Er lädt das Programm pi-web für deinen Computer nach `~/.pi/agent/bin` herunter.
- Er erstellt ein Zugriffs-Token in `~/.config/pi-web/env`, falls du noch keines hast.
- Er startet pi-web und startet es bei jeder Anmeldung erneut.
- Er fügt pi die Befehle `/web`, `/remote`, `/refresh` und `/pi-web` hinzu. Wenn pi schon offen ist, führe dort `/reload` aus, um sie zu bekommen.

### Für ein einzelnes Projekt installieren

Mit `-l` trägt pi das Paket in die `.pi/settings.json` des aktuellen Projekts ein, sodass auch andere, die das Projekt nutzen, es bekommen:

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## Ohne das pi-Paket installieren

Bis Anfang Januar 2027 hat die Zeile für einen neuen Computer nur das Programm installiert: nach `/usr/local/bin` oder unter Windows nach `~/.pi/agent/bin`. Die Befehle in pi waren nicht dabei. Jetzt legt sie das Programm nach `~/.pi/agent/bin` und fügt das pi-Paket hinzu. Nur wenn pi fehlt und du nicht erlaubst, pi zu installieren, bekommst du das Programm allein.

Wenn du pi-web in `/usr/local/bin` hast, aktualisiert [dieselbe Zeile](#install-pi-web) es dort, ohne die Befehle in pi. Um sie zu bekommen, warte, bis nichts mehr läuft, entferne das Programm und führe dann [die Zeile](#install-pi-web) erneut aus:

```bash
sudo rm -f /usr/local/bin/pi-web /usr/local/bin/pi-web-ctl ~/.pi/agent/bin/pi-web
```

pi-web startet dann aus `~/.pi/agent/bin`. Deine Sitzungen, Einstellungen und dein Token bleiben erhalten. Mach dasselbe, wenn du `pi install` neben dem alten Programm ausgeführt hast: Sonst gibt es zwei, und die Zeile aktualisiert nur das alte.

## Das Programm selbst herunterladen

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

`-o` öffnet den Browser. Ein so gestartetes pi-web startet bei der Anmeldung nicht von selbst wieder; siehe [Bei der Anmeldung starten](#start-at-login).

## Aus dem Quellcode bauen

Du brauchst [Go](https://go.dev) 1.26 oder neuer und Node.js.

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

Verwende `make build`, nicht nur `go build`: Zuerst werden die Webseiten gebaut und dann Teil des Programms. Wie du deinen Build anstelle der installierten Version ausführst, steht unter [Run your own build](https://github.com/ygncode/pi-web#run-your-own-build).

## Aktualisieren

pi-web sucht alle sechs Stunden nach einer neuen Version. Gibt es eine, zeigt **Version** im Sitzungsmenü (**⋯**) sie an, mit einem Button zum Aktualisieren und Neustarten. In pi macht `/pi-web update` dasselbe, fragt aber nicht vorher.

**Mit npm 12** bleibt bei einem Update von beta.48 oder älter das alte Programm bestehen. [Was du tun musst](#with-npm-12)

Das funktioniert bei einem pi-web, das du über pi installiert hast. Wenn du das [Skript ohne das pi-Paket](#install-without-the-pi-package) verwendet hast, führe das Skript erneut aus. Wenn du das Programm selbst heruntergeladen oder gebaut hast, mach das noch einmal.

Ein Update startet pi-web neu. Das bricht die Durchläufe ab, die pi-web gestartet hat, und beendet die offenen [Terminals](browser-terminal.md), außer [unter Linux, wo sie weiterlaufen](#on-linux-sessions-go-on-while-pi-web-restarts). Die Sitzungen selbst bleiben erhalten. Auch Programme, die pi im Hintergrund gestartet hat, können beendet werden. Bevor du den Button drückst, zeigt das Fenster an, wie viele Durchläufe und Terminals es gibt und von wie vielen Hintergrundjobs es weiß. Startet in der Zwischenzeit ein neuer Durchlauf oder ein neues Terminal, startet pi-web nicht neu und fragt noch einmal.

Wenn du pi-web unter macOS oder Linux von Hand gestartet hast, kann es nach dem Update ausgeschaltet bleiben, bis du es wieder startest. Das Fenster warnt dich davor.

**Version** aktualisiert immer das pi-web, das du geöffnet hast, auch wenn du dir gerade eine Sitzung auf einem anderen Rechner ansiehst. Wenn du mehrere Rechner hast, aktualisiere alle über **Einstellungen → Rechner**. [So funktioniert das](machines.md#update-pi-web-on-your-machines) Computer, die du mit der piremotecontrol-Website verbunden hast, lassen sich auch [von dort aus aktualisieren](remote-access.md#update-pi-web-from-the-website).

### Unter Linux laufen Sitzungen weiter, während pi-web neu startet

Ab beta.64 laufen Antworten, die gerade entstehen, Tool-Aufrufe und `!`-Befehle weiter, während pi-web neu startet, aktualisiert wird oder abstürzt, ebenso die Hintergrundjobs einer Sitzung. Die Seite zeigt sie danach wieder an. Dafür muss pi-web als systemd-Dienst laufen, so wie der Installer es einrichtet. [Für Terminals gilt dasselbe](browser-terminal.md#on-linux-shells-go-on-while-pi-web-restarts).

- Das Update auf beta.64 selbst bricht laufende Sitzungen noch ab, weil die ältere Version es durchführt. Terminals, die du in beta.63 geöffnet hast, laufen weiter.
- Das Fenster vor einem Update nennt nur, was beendet wird.
- `/pi-web stop` und die Deinstallation beenden alles. Alles endet auch, wenn pi-web 10 Minuten lang wegbleibt und wenn der Computer neu startet.
- Bevor du von Hand eine ältere Version installierst, tippe `/pi-web stop` ein. Sonst können zwei pi an derselben Sitzung arbeiten.

Unter macOS, unter Windows und bei einem von Hand gestarteten pi-web endet alles zusammen mit pi-web.

### Automatisch aktualisieren

pi-web aktualisiert sich nachts selbst. Das ist **an**, solange du es nicht ausschaltest, und zwar für jeden Computer einzeln: **Einstellungen → Rechner → Automatisch aktualisieren** oder `pi-web-ctl server auto-update off`. Einmal ausgeschaltet, bleibt es aus.

**Vor dem ersten Update wirst du informiert.** Ein Hinweis in pi-web sagt es dir einmal, mit einem Button zum Ausschalten. Das erste Update kommt frühestens 24 Stunden, nachdem du den Hinweis gesehen hast. Ein Computer, dessen pi-web niemand öffnet, aktualisiert sich nicht selbst.

Aktualisiert wird nur, wenn all das zutrifft:

- Auf dem Computer ist es zwischen 02:00 und 05:00 Uhr, und er ist eingeschaltet.
- Seit 30 Minuten ist nichts gelaufen: keine Sitzung, kein Terminal, kein Hintergrundjob, von dem pi-web weiß. Auch ist kein [Zeitplan](schedules.md) bald fällig.
- Die neue Version ist seit 12 Stunden veröffentlicht. Stellt sich in dieser Zeit heraus, dass sie fehlerhaft ist, können wir sie noch zurückziehen.

Wenn du pi-web das nächste Mal öffnest, sagt es dir einmal, welche Version es jetzt hat oder was schiefgegangen ist. Startet die neue Version nicht, kommt die alte zurück, und pi-web probiert diese Version nicht von selbst noch einmal. Lässt sie sich nicht installieren, zum Beispiel ohne Netzwerk, versucht pi-web es in höchstens drei Nächten. Dasselbe gilt, wenn jedes Mal etwas auf dem Computer zu laufen beginnt.

Unter Windows funktioniert das nicht, ebenso wenig, wenn du pi-web von Hand gestartet hast, wenn die Einstellungen von pi pi-web auf einer Version festhalten oder wenn pi einen anderen Paketmanager als npm verwendet. Der Schalter zeigt dann den Grund an.

## Bei der Anmeldung starten

Der Installer richtet das ein:

| System | Wie es startet |
|---|---|
| macOS | launchd, `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | systemd-Benutzerdienst, `~/.config/systemd/user/pi-web.service` |
| Windows | Ein Eintrag im Run-Schlüssel der Registry, der pi-web ohne Fenster startet |

Unter macOS und Linux startet pi-web auch nach einem Absturz wieder. Unter Windows nicht. Auf allen drei Systemen startet eine neue pi-Sitzung pi-web, falls es nicht läuft.

`/pi-web start`, `/pi-web stop` und `/pi-web restart` funktionieren auf allen drei Systemen. Nach einem Stopp bleibt pi-web aus, bis du dich das nächste Mal anmeldest oder pi erneut startest. Unter Linux kannst du auch systemd verwenden:

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

Ein Linux-Benutzerdienst startet, wenn du dich anmeldest. Damit pi-web schon ab dem Hochfahren läuft, zum Beispiel auf einem Server, erlaube deinen Diensten, ohne Anmeldung zu laufen:

```bash
sudo loginctl enable-linger $USER
```

## Deine anderen Rechner nutzen

Ein pi-web kann die pi-Sitzungen auf deinen anderen Computern anzeigen und fortsetzen. Dazu gibt es eine eigene Seite: [Mehrere Rechner](machines.md).

## Deinstallieren

Tippe in pi, in einem Terminal, Folgendes ein:

```text
/pi-web uninstall
```

Du wirst vorher gefragt. Dann werden pi-web, die von ihm gestarteten Durchläufe und seine offenen Terminals beendet und das Programm, der Start bei der Anmeldung und das pi-Paket entfernt. Starte pi danach neu, damit auch die pi-web-Befehle verschwinden.

- Ab beta.64 kannst du das auch in einem Terminal von pi-web machen. Dieses Terminal wird als letzter Schritt beendet. Mit beta.63 unter Linux nimm ein anderes Terminal: Dort bleibt die Deinstallation sonst auf halbem Weg stehen.
- `pi remove` allein lässt pi-web weiterlaufen, weil npm das Deinstallationsskript eines Pakets nicht mehr ausführt.
- Wenn du Tailscale verwendet hast, entferne auch die Adresse: `tailscale serve --https=31415 off`.
- Wenn du die [piremotecontrol-Website](remote-access.md#the-piremotecontrol-website) verwendet hast, wird bei der Deinstallation ihr Schlüssel auf diesem Computer entfernt. Falls ein anderes pi-web auf diesem Computer den Schlüssel möglicherweise nutzt, bleibt er erhalten, und das Deinstallationsprogramm sagt dir, wo er liegt und wie du ihn entfernst. Entferne den Computer auch auf der Website, unter **Einstellungen → Rechner**.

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

Deine Daten bleiben in jedem Fall erhalten: die Sitzungen in `~/.pi/agent/sessions`, die Datenbank `~/.pi/agent/pi-web.sqlite` und das Token in `~/.config/pi-web/env`. Lösche sie von Hand, wenn du sie nicht mehr möchtest.
