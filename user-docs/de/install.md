# pi-web installieren

Eine Zeile installiert, was fehlt: pi, pi-web und die zugehörigen Befehle in pi. Bevor sie pi installiert, fragt sie nach. Der Installer von pi kann außerdem Node.js mitbringen.

Unter macOS und Linux in einem Terminal:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Unter Windows in PowerShell, nicht als Administrator:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Öffne dann `http://127.0.0.1:31415`. Ist pi neu auf diesem Computer, braucht es einmalig ein Modell: Öffne ein neues Terminal, starte `pi`, tippe `/login` und wähle einen Anbieter.

- Hat ein neues Linux kein `curl`, installiere das zuerst, zum Beispiel mit `sudo apt install curl`.
- Unter Windows bietet die Zeile auch Git for Windows an, das pi für Shell-Befehle braucht.
- Wir haben das auf frischen Testrechnern mit Linux, macOS (Apple Silicon), Windows Server 2025 und Windows 11 auf ARM ausprobiert. Windows 10 und Windows ohne Administratorrechte haben wir nicht ausprobiert.

### Mit pi

Wenn du pi schon hast, geht es auf allen Systemen gleich:

```bash
pi install npm:@ygncode/pi-web@beta
```

Öffne dann `http://127.0.0.1:31415` oder tippe `/web` in pi.

### Mit npm 12

Prüfe deine Version mit `npm -v`. Mit npm 12 braucht `pi install` noch einen Schritt: Starte pi in einem Terminal und tippe einmal Folgendes.

```text
/pi-web install
```

npm 12 führt den Installer eines Pakets erst aus, wenn du ihn freigibst. Deshalb meldet pi „Installed“, aber das Programm pi-web fehlt noch. pi sagt dir das beim Start.

**Updates:** Ab beta.49 brauchen der Update-Button und `/pi-web update` nichts Zusätzliches. Das alte Programm ist noch da nach

- einem Update von beta.48 oder älter
- `pi update` oder `pi install`

Starte dann pi neu und tippe `/pi-web install`. Der Befehl fragt zuerst nach, weil er pi-web neu startet und die von pi-web gestarteten Läufe stoppt.

Ist `/pi-web install` unbekannt, ist dein Paket beta.48 oder älter. Diese Befehle installieren das zugehörige Programm:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Wenn du mit `-l` installiert hast, nimm stattdessen den Ordner `.pi/npm` des Projekts.

Wir haben das nur unter Linux getestet.

## Was du brauchst

- **[pi](https://pi.dev)**, Version 0.80.5 oder neuer, bei einem Modellanbieter angemeldet. Die Zeile für einen neuen Computer kann pi installieren.
- **macOS, Linux oder Windows**, auf einem Intel/AMD- oder ARM-Prozessor.
- **Unter Windows** eine Bash-Shell für pi, zum Beispiel aus [Git for Windows](https://git-scm.com/download/win).
- **Optional:** [Tailscale](https://tailscale.com), um pi-web auf anderen Geräten zu öffnen, und die GitHub CLI `gh`, um Pull Requests anzusehen und zu öffnen.

## Was der Befehl macht

Mit npm 12 passieren die ersten drei Punkte erst nach [`/pi-web install`](#with-npm-12).

- Er lädt das Programm pi-web für deinen Computer nach `~/.pi/agent/bin` herunter.
- Er erstellt ein Zugriffstoken in `~/.config/pi-web/env`, falls du noch keines hast.
- Er startet pi-web und startet es danach bei jeder Anmeldung wieder.
- Er fügt pi die Befehle `/web`, `/remote`, `/refresh` und `/pi-web` hinzu. Ist pi schon offen, führe dort `/reload` aus, um sie zu bekommen.

### Für ein einzelnes Projekt installieren

Mit `-l` trägt pi das Paket in `.pi/settings.json` des aktuellen Projekts ein, sodass auch andere, die das Projekt nutzen, es bekommen:

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## Ohne das pi-Paket installieren

Bis Anfang Januar 2027 hat die Zeile für einen neuen Computer nur das Programm installiert: nach `/usr/local/bin`, unter Windows nach `~/.pi/agent/bin`. Die Befehle in pi waren nicht dabei. Jetzt legt sie das Programm nach `~/.pi/agent/bin` und fügt das pi-Paket hinzu. Nur wenn pi fehlt und du die Zeile pi nicht installieren lässt, bekommst du das Programm allein.

Liegt pi-web bei dir in `/usr/local/bin`, aktualisiert [dieselbe Zeile](#install-pi-web) es dort, ohne die Befehle in pi. Um sie zu bekommen, warte, bis nichts mehr läuft, entferne das Programm und führe dann [die Zeile](#install-pi-web) erneut aus:

```bash
sudo rm -f /usr/local/bin/pi-web /usr/local/bin/pi-web-ctl ~/.pi/agent/bin/pi-web
```

pi-web startet dann aus `~/.pi/agent/bin`. Deine Sitzungen, Einstellungen und dein Token bleiben erhalten. Mach dasselbe, wenn du neben dem alten Programm `pi install` ausgeführt hast: Sonst gibt es zwei, und die Zeile aktualisiert nur das alte.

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

`-o` öffnet den Browser. Ein so gestartetes pi-web startet nicht bei der Anmeldung wieder; siehe [Start bei der Anmeldung](#start-at-login).

## Aus dem Quellcode bauen

Du brauchst [Go](https://go.dev) 1.26 oder neuer und Node.js.

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

Nimm `make build`, nicht nur `go build`: Zuerst werden die Webseiten gebaut und dann Teil des Programms. Wie du deinen Build anstelle des installierten laufen lässt, steht unter [Eigenen Build ausführen](https://github.com/ygncode/pi-web#run-your-own-build).

## Aktualisieren

pi-web sucht alle sechs Stunden nach einer neuen Version. Gibt es eine, zeigt **Version** im Sitzungsmenü (**⋯**) sie an, mit einem Button zum Aktualisieren und Neustarten. In pi macht `/pi-web update` dasselbe, fragt aber nicht vorher nach.

**Mit npm 12** bleibt bei einem Update von beta.48 oder älter das alte Programm bestehen. [Was zu tun ist](#with-npm-12)

Das funktioniert für ein pi-web, das du über pi installiert hast. Hast du das [Skript ohne das pi-Paket](#install-without-the-pi-package) benutzt, führe das Skript erneut aus. Hast du das Programm selbst heruntergeladen oder gebaut, mach das noch einmal.

Ein Update startet pi-web neu. Das stoppt die von pi-web gestarteten Läufe und beendet die offenen [Terminals](browser-terminal.md), außer [unter Linux](#on-linux-sessions-go-on-while-pi-web-restarts) und [auf einem Mac](#on-a-mac-they-go-on-too), wo sie weiterlaufen können. Die Sitzungen selbst bleiben erhalten. Auch Programme, die pi im Hintergrund gestartet hat, können beendet werden. Bevor du den Button drückst, sagt dir das Fenster, wie viele Läufe und Terminals es gibt und von wie vielen Hintergrundjobs es weiß. Startet inzwischen ein neuer Lauf oder ein neues Terminal, startet pi-web nicht neu und fragt noch einmal.

Wenn du pi-web unter macOS oder Linux von Hand gestartet hast, kann es nach dem Update ausgeschaltet bleiben, bis du es wieder startest. Das Fenster warnt dich davor.

**Version** aktualisiert immer das pi-web, das du geöffnet hast, auch während du dir eine Sitzung auf einem anderen Rechner ansiehst. Bei mehreren Rechnern aktualisierst du alle unter **Einstellungen → Rechner**. [So funktioniert das](machines.md#update-pi-web-on-your-machines) Computer, die du mit der piremotecontrol-Website verbunden hast, lassen sich auch [von dort aus aktualisieren](remote-access.md#update-pi-web-from-the-website).

### Unter Linux laufen Sitzungen weiter, während pi-web neu startet

Ab beta.64 laufen Antworten, Tool-Aufrufe und `!`-Befehle weiter, während pi-web neu startet, sich aktualisiert oder abstürzt, ebenso die Hintergrundjobs einer Sitzung. Danach zeigt die Seite sie wieder an. Dafür muss pi-web als systemd-Dienst laufen, so wie der Installer es einrichtet. [Bei Terminals ist es genauso](browser-terminal.md#on-linux-shells-go-on-while-pi-web-restarts).

- Das Update auf beta.64 selbst stoppt laufende Sitzungen noch, weil die ältere Version es durchführt. Terminals, die du in beta.63 geöffnet hast, laufen weiter.
- Das Fenster vor einem Update nennt nur, was beendet wird.
- `/pi-web stop` und die Deinstallation beenden alles. Alles endet auch, wenn pi-web 10 Minuten lang wegbleibt und wenn der Computer neu startet.
- Bevor du von Hand eine ältere Version installierst, tippe `/pi-web stop`. Sonst können zwei pi an einer Sitzung arbeiten.

Unter Windows und bei einem von Hand gestarteten pi-web endet alles zusammen mit pi-web.

### Auf einem Mac laufen sie auch weiter

Ab beta.65 laufen auch auf einem Mac laufende Sitzungen und offene Terminals weiter, während pi-web neu startet, sich aktualisiert oder abstürzt. Die Punkte oben zu den 10 Minuten, `/pi-web stop`, Deinstallation und älteren Versionen gelten dort genauso.

- **Das Update auf beta.65 selbst beendet sie noch einmal.** Das Fenster nennt sie vorher.
- **Nicht in manchen Ordnern:** In Schreibtisch, Dokumente, Downloads, iCloud Drive, den Ordnern anderer Clouds und auf anderen Laufwerken enden sie wie bisher zusammen mit pi-web. macOS schützt diese Ordner, und deine Erlaubnis für pi-web gilt möglicherweise nicht für das, was ohne pi-web weiterläuft. Das Fenster vor einem Update nennt, was beendet wird.
- Öffnet eine Sitzung in einem anderen Ordner nach einem Neustart etwas in einem solchen Ordner, kann macOS das verweigern oder dich fragen.
- Wir haben weder einen Mac ausprobiert, der währenddessen in den Ruhezustand geht, noch einen, der wirklich nach dieser Erlaubnis fragt.

### Automatisch aktualisieren

pi-web aktualisiert sich nachts selbst. Das ist **an**, solange du es nicht ausschaltest, und zwar für jeden Computer einzeln: **Einstellungen → Rechner → Automatisch aktualisieren** oder `pi-web-ctl server auto-update off`. Einmal ausgeschaltet, bleibt es aus.

**Vor dem ersten Update erfährst du davon.** Ein Hinweis in pi-web sagt es einmal, mit einem Button zum Ausschalten. Das erste Update kommt frühestens 24 Stunden, nachdem du den Hinweis gesehen hast. Ein Computer, dessen pi-web niemand öffnet, aktualisiert sich nicht selbst.

Es aktualisiert sich nur, wenn all das zutrifft:

- Auf diesem Computer ist es zwischen 02:00 und 05:00 Uhr, und der Computer ist eingeschaltet.
- Seit 30 Minuten ist nichts gelaufen: keine Sitzung, kein Terminal, kein Hintergrundjob, von dem pi-web weiß. Auch kein [Zeitplan](schedules.md) ist bald fällig.
- Die neue Version ist seit 12 Stunden draußen. Stellt sich in dieser Zeit heraus, dass sie fehlerhaft ist, können wir sie noch zurückziehen.

Wenn du pi-web das nächste Mal öffnest, sagt es einmal, welche Version es jetzt hat oder was schiefgegangen ist. Startet die neue Version nicht, kommt die alte zurück, und pi-web versucht es mit dieser Version nicht noch einmal von selbst. Lässt sie sich nicht installieren, zum Beispiel ohne Netzwerk, versucht pi-web es höchstens in drei Nächten. Dasselbe gilt, wenn jedes Mal etwas auf dem Computer zu laufen beginnt.

Das funktioniert nicht unter Windows, wenn du pi-web von Hand gestartet hast, wenn die Einstellungen von pi pi-web auf einer Version halten oder wenn pi einen anderen Paketmanager als npm verwendet. Der Schalter sagt dann, warum.

## Start bei der Anmeldung

Der Installer richtet das ein:

| System | So startet es |
|---|---|
| macOS | launchd, `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | systemd-Benutzerdienst, `~/.config/systemd/user/pi-web.service` |
| Windows | Ein Eintrag im Run-Schlüssel der Registry, der pi-web ohne Fenster startet |

Unter macOS und Linux startet es auch nach einem Absturz wieder. Unter Windows nicht. Auf allen drei Systemen startet eine neue pi-Sitzung pi-web, falls es nicht läuft.

`/pi-web start`, `/pi-web stop` und `/pi-web restart` funktionieren auf allen drei Systemen. Nach einem Stopp bleibt pi-web aus, bis du dich das nächste Mal anmeldest oder pi wieder startest. Unter Linux kannst du auch systemd verwenden:

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

Ein Linux-Benutzerdienst startet, wenn du dich anmeldest. Soll pi-web schon ab dem Booten laufen, zum Beispiel auf einem Server, erlaube deinen Diensten, ohne Anmeldung zu laufen:

```bash
sudo loginctl enable-linger $USER
```

## Deine anderen Rechner nutzen

Ein pi-web kann die pi-Sitzungen auf deinen anderen Computern anzeigen und fortsetzen. Dazu gibt es eine eigene Seite: [Mehrere Rechner](machines.md).

## Deinstallieren

Tippe in einem Terminal Folgendes in pi:

```text
/pi-web uninstall
```

Der Befehl fragt zuerst nach. Dann stoppt er pi-web, die von pi-web gestarteten Läufe und die offenen Terminals und entfernt das Programm, den Start bei der Anmeldung und das pi-Paket. Starte pi danach neu, damit auch die pi-web-Befehle verschwinden.

- Ab beta.64 kannst du das auch in einem Terminal von pi-web machen. Dieses Terminal endet im letzten Schritt. Mit beta.63 unter Linux nimm ein anderes Terminal: Dort bleibt die Deinstallation auf halbem Weg stehen.
- `pi remove` allein lässt pi-web weiterlaufen, weil npm das Deinstallationsskript eines Pakets nicht mehr ausführt.
- Wenn du Tailscale benutzt hast, entferne auch die Adresse: `tailscale serve --https=31415 off`.
- Wenn du die [piremotecontrol-Website](remote-access.md#the-piremotecontrol-website) benutzt hast, entfernt die Deinstallation deren Schlüssel hier. Falls ein anderes pi-web auf diesem Computer den Schlüssel möglicherweise nutzt, bleibt er erhalten, und das Deinstallationsprogramm sagt, wo er liegt und wie du ihn entfernst. Entferne den Computer auch auf der Website, unter **Einstellungen → Rechner**.

### Mit beta.48 oder älter

Diese Versionen haben kein `/pi-web uninstall`. Führe ihr Deinstallationsskript selbst aus und entferne danach das Paket.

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

Wenn du unter macOS oder Linux [ohne das pi-Paket installiert](#install-without-the-pi-package) hast, führe dies aus:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/uninstall.sh | bash
```

### Deine Daten

Deine Daten bleiben in jedem Fall erhalten: die Sitzungen in `~/.pi/agent/sessions`, die Datenbank `~/.pi/agent/pi-web.sqlite` und das Token in `~/.config/pi-web/env`. Lösche sie von Hand, wenn du sie nicht mehr willst.
