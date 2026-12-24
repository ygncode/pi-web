# Pag-install at Paggamit

## Mga Tampok

### Malayuang kontrol

- Ipagpatuloy ang anumang session mula sa browser gamit ang teksto o mga attachment na larawan
- Gabayan ang isang tumatakbong tugon gamit ang follow-up, o pumila ng mga mensahe na ipapadala kapag natapos ito
- `/` palette para sa mga prompt template at skill, `@` autocomplete para sa mga file at folder sa proyekto
- Magsimula ng bagong session para sa anumang path ng proyekto, diretso mula sa web UI
- Paglipat ng model sa loob ng browser at tagapili ng antas ng pag-iisip, bawat session
- Katayuan ng worker bawat session (idle / running / error) na may auto-recovery kapag nag-crash
- Maraming session ang tumatakbo nang sabay-sabay — magsimula ng trabaho sa isa, manood ng isa pang stream
- Mga schedule na nagpapatakbo ng prompt sa timer (`/schedules`), bawat takbo sa bagong session
- Lumulutang na btw side chat para sa mabilisang tanong sa tabi ng isang session
- Suriin ang hindi pa naka-commit na git diff, magkomento sa mga linya, at ipadala ang review sa pi
- `PI_WEB_TOKEN` para sa ligtas na LAN exposure — kailangan bilang default para sa anumang tahasang non-loopback bind

### Pagbabasa ng mga session

- Mag-browse ng mga session ayon sa proyekto, maghanap ayon sa pangalan, at mag-navigate sa buong puno ng mga mensahe
- Palitan ang pangalan ng mga session, at i-archive o tanggalin ang mga session o buong proyekto, mula sa sidebar
- Awtomatikong titulo ng session
- Tab ng Artifacts para sa mga file na isinulat ng agent at mas malalaking code block; mga note at annotation sa parehong sidebar
- Live na incremental na update habang tumatakbo pa ang pi (via fsnotify; ~ms latency)
- Follow mode para sa pag-tail sa mga aktibong session
- Mga deep link sa mga indibidwal na mensahe
- Token, gastos, at paggamit ng model bawat session
- Tunog, browser, at (sa HTTPS) push notification kapag handa na ang tugon
- I-download ang isang session bilang JSONL
- Ibahagi ang mga static na snapshot bilang secret GitHub Gist
- Mga utos ng pi na `/web`, `/remote`, `/refresh`, at `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) para sa pagbubukas ng mga session, remote QR, session sync, at pamamahala sa server at token nito
- `/skill:pi-web-schedule`, `/skill:pi-web-notes`, `/skill:pi-web-settings` (`pi-web-ctl`) upang ang isang session ay makapamahala ng mga schedule, project scratchpad, at mga setting sa natural na wika

## Mga Kinakailangan

- [Go](https://go.dev) 1.25+ (para lamang sa pag-build mula sa source)
- `pi` sa iyong `PATH` para sa browser chat/paglipat ng model
- Opsyonal: `gh` para sa pagbabahagi
- Sa Windows: kailangan ng pi ang bash shell para sa shell tool nito — sapat na ang [Git for Windows](https://git-scm.com/download/win) (tingnan ang Windows docs ng pi)

## Pag-install

### Pi package (inirerekomenda)

```bash
pi install npm:@ygncode/pi-web@beta
```

Ang isang utos na ito:
- Ini-install ang npm pi package sa ilalim ng package directory ng pi
- Pinapatakbo ang `postinstall` script ng package (`install.sh`, o `install.ps1` sa Windows)
- Dinodownload ang tumutugmang pi-web binary para sa bersyon ng iyong package at platform mula sa GitHub Releases
- Ini-install ito sa `~/.pi/agent/bin/pi-web` (`pi-web.exe` sa Windows)
- Nagse-set up ng auto-start sa pag-login (launchd sa macOS, systemd sa Linux, isang Run-key launcher sa Windows)
- Nirerehistro ang mga utos ng pi na `/web`, `/remote`, `/refresh`, at `/pi-web` (patakbuhin ang `/pi-web help` para sa mga subcommand nito, kasama ang `token` at `set-token`)

Ang auto-titling ng session ay built in sa pi-web (hindi sa extension) at kino-configure sa `/settings` page. Naka-on ito bilang default: awtomatikong pinapangalanan ng pi-web ang mga session gamit ang libreng built-in na word heuristic (walang AI), na muling pinapamagatan sa bawat bagong mensahe. Maaari kang lumipat sa pagpapamagat nang isang beses bawat session, at/o pumili ng model para sumulat ng mas matalinong titulo sa halip na heuristic.

Sa Linux, ang auto-start ay kino-configure bilang user systemd service sa `~/.config/systemd/user/pi-web.service`. Isinusulat muli ng installer ang `ExecStart` nito sa aktwal na naka-install na path ng binary. Kung available ang Tailscale sa runtime, ine-publish ng pi-web ang localhost server gamit ang Tailscale Serve HTTPS. Kung hindi available ang user systemd, patakbuhin ito nang manu-mano gamit ang `~/.pi/agent/bin/pi-web -o`.

Upang mag-install lamang para sa isang partikular na proyekto (ibinabahagi sa iyong team sa pamamagitan ng `.pi/settings.json`):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

Pagkatapos, i-restart ang pi (o patakbuhin ang `/reload`), at gamitin ang `/web`, `/pi-web`, `/remote`, `/refresh`. Pamahalaan ang iyong access token gamit ang `/pi-web token` at `/pi-web set-token`.

Kung mag-abort ang npm na may `ENOTEMPTY` habang pinapalitan ang pangalan ng `@ygncode/pi-web`, tanggalin ang mga luma at nakatagong backup directory ng npm at i-install muli ang beta channel:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### Mabilis na pag-install (walang kailangang build tools)

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Dinodownload nito ang pinakabagong pi-web binary, ini-install ito sa `/usr/local/bin` (`~/.pi/agent/bin` sa Windows), at nagse-set up ng auto-start sa pag-login. Hindi kailangan ang Go, Node, o pi.

### I-download ang binary

Ang mga pre-built na binary ay nakalakip sa bawat [GitHub Release](https://github.com/ygncode/pi-web/releases).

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

Pagkatapos, ilipat ito sa iyong PATH:

```bash
cp pi-web ~/.pi/agent/bin/
# or system-wide:
sudo cp pi-web /usr/local/bin/
```

### I-build mula sa source

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build   # builds the Vite bundle, then embeds it into the Go binary

# optional: put it on PATH
cp pi-web ~/.pi/agent/bin/
```

Ang frontend bundle ay naka-embed ng `web/assets_embed.go`, kaya kailangan ng `go build` na umiiral muna ang `web/dist`. Ginagawa ng `make build` ang dalawang hakbang nang sunod-sunod; kung ikaw mismo ang mag-build, patakbuhin ang `npm --prefix web install && npm --prefix web run build` bago ang `go build ./cmd/pi-web`.

### Mag-develop kasabay ng isang naka-install na instance

Iwanang tumatakbo ang naka-install na instance sa port `31415`, pagkatapos ay simulan ang source checkout sa development mode:

```bash
make dev
```

Buksan ang `http://127.0.0.1:31416`. Nagse-set ang `make dev` ng internal na `PI_WEB_DEV=1` development environment, kaya ang source checkout ay nagbabahagi ng sessions, settings, at SQLite data sa naka-install na instance habang nagtatago ng hiwalay na development runtime lock at state file. Ang mga regular na naka-install at manu-manong inilunsad na instance ay hindi nagbabago at pinapanatili ang orihinal na single-instance behavior.

Upang maiwasan ang dobleng autonomous na trabaho, hindi pinapatakbo ng development mode ang schedule loop, chat-queue drainer, auto-titling, o push notifications. Gumagana pa rin ang mga direktang request na ginagawa sa development UI. Huwag magmaneho ng parehong chat session mula sa dalawang instance nang sabay; bawat proseso ay may sarili nitong RPC worker manager.

Kinakailangan ng `make dev` ang [Air](https://github.com/air-verse/air) para sa Go hot reload:

```bash
go install github.com/air-verse/air@latest
```

Ang `PI_WEB_DEV` ay development harness plumbing, hindi isang sinusuportahang production multi-instance mode.

## Pag-uninstall

```bash
pi remove npm:@ygncode/pi-web@beta
```

Pinapatakbo nito ang `preuninstall` script ng package (`uninstall.sh`, o `uninstall.ps1` sa Windows), na humihinto sa tumatakbong instance at nagtatanggal ng:

- ang pi-web binary (`~/.pi/agent/bin/pi-web`, o `/usr/local/bin/pi-web` para sa standalone na install)
- ang version file (`~/.pi/agent/pi-web-version`)
- ang runtime state file (`~/.pi/agent/pi-web/pi-web-state.json`)
- ang auto-start config (launchd plist sa macOS, systemd user service sa Linux, Run-key entry + launcher scripts sa Windows)

Ang iyong data ay pinapanatili upang ang susunod na reinstall ay magpatuloy kung saan ka tumigil: `~/.pi/agent/pi-web.sqlite`, ang iyong mga session file sa ilalim ng `~/.pi/agent/sessions/`, at `~/.config/pi-web/env` (kasama ang `PI_WEB_TOKEN`). Manu-manong tanggalin ang mga ito kung gusto mo ng malinis na simula.

## Paggamit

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

Bilang default, naka-bind ang pi-web sa `127.0.0.1`. Kung tumatakbo ang Tailscale na may MagicDNS **at naka-set ang `PI_WEB_TOKEN`**, pinapatakbo rin ng pi-web ang `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` at ipinapakita ang HTTPS tailnet URL. Kung walang token, nananatiling loopback-only ang pi-web at nilalaktawan ang Tailscale Serve, kaya hindi maaabot ng mga tailnet peer ang agent nang walang authentication. Ang anumang tahasang non-loopback bind ay nangangailangan din na naka-set ang `PI_WEB_TOKEN`; ipasa ang `--insecure` upang i-override para sa lokal na pagsubok.

## Malayuang Pag-access

Iwanang nakikinig nang lokal ang pi-web, pagkatapos ay gamitin ang naka-print na Tailscale HTTPS URL mula sa iyong telepono o laptop sa tailnet.

Sa macOS, i-install at buksan ang Tailscale nang interactive, aprubahan ang administrator prompt, at mag-sign in. Pagkatapos ay patakbuhin ang `/pi-web restart`, na sinusundan ng `/remote`.

Sa Linux, payagan ang iyong user na pamahalaan ang Tailscale bago mag-install/magpatakbo ng pi-web, kung hindi ay maaaring mangailangan ng sudo ang `tailscale serve` at maaaring mabigo ang auto-start:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> Bilang default, tumatanggi ang pi-web na mag-bind sa isang non-loopback address maliban kung naka-set ang `PI_WEB_TOKEN` — sinumang makakaabot sa naka-bind na address ay maaaring makakita ng mga session at magpadala ng mga instruksiyon sa pi. Upang i-override ang guard na ito para sa local-network testing, ipasa ang `--insecure`. **Huwag gamitin ang `--insecure` sa Tailscale o anumang address na maaabot mula sa labas ng iyong machine.**
>
> Maaaring ipasa ng mga client ang token sa pamamagitan ng `Authorization: Bearer <token>` header, ang `X-Pi-Token` header, o isang beses sa pamamagitan ng `?token=<token>` (o ang login prompt). Kapag dumating ang token sa query string, nagse-set ang pi-web ng `pi_token` cookie at nagre-redirect sa parehong URL na inalis ang token, upang hindi ito manatili sa address bar o browser history. Mas mainam ang header form para sa mga script at automation.

## Chat sa Browser

Buksan ang isang session page at gamitin ang composer sa ibaba upang ipagpatuloy ang eksaktong session na iyon.

- Nagpapadala ang `Enter`, naglalagay ng bagong linya ang `Shift+Enter`
- I-paste ang mga larawan nang direkta sa composer, o piliin ang mga ito gamit ang attach button
- Ang model picker at thinking-level selector ay nasa composer toolbar — agad na inilalapat ang mga pagbabago sa underlying pi worker
- Habang nagtatrabaho ang pi, ginagabayan ng `Enter` ang kasalukuyang tugon; ang Queue button ay nagtatago ng mensahe hanggang matapos ang run
- Mag-type ng `/` sa simula ng mensahe para sa mga prompt template at skill, o `@` kahit saan para sa path ng file o folder
- Ang bawat aktibong session ay may sarili nitong dedikadong `pi --mode rpc` worker, kaya hindi nagsasagabal ang iba't ibang session sa isa't isa

## Pagbabahagi ng mga Session

Buksan ang menu ng mga aksiyon ng session sa isang session page at piliin ang **Share** upang gumawa ng secret GitHub Gist.

Mga kinakailangan:
- naka-install ang `gh`
- natapos ang `gh auth login`

Ibinabalik ng pagbabahagi:
- ang secret gist URL
- isang preview URL sa `https://pi.dev/session/#<gistId>`

Ang mga ibinahaging gist ay mga snapshot at hindi nagla-live update.

## Auto-Start sa Pag-login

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

> Para magsimula ang serbisyo sa boot (bago mag-login), gumamit ng system service sa halip:
> kopyahin ang `init/pi-web.service` sa `/etc/systemd/system/` at gamitin ang `sudo systemctl`.

### Windows

Awtomatikong kino-configure ito ng installer, nang hindi kailangan ng admin rights: isang
`pi-web` entry sa ilalim ng `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`
ang naglulunsad ng `~/.config/pi-web/pi-web-start.vbs` sa pag-login, na nagpapatakbo sa binary
nang nakatago (walang console window) pagkatapos i-load ang `~/.config/pi-web/env`
(`PI_WEB_TOKEN`, `PATH`, ...).

Upang pamahalaan ito nang manu-mano:

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Walang service supervision sa Windows: kung mag-crash ang pi-web, nananatili itong down
hanggang sa susunod na pag-login (awtomatikong ni-re-restart ito ng launchd/systemd sa ibang
mga platform).
