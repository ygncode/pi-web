# Pag-install at Paggamit

## Mga Feature

### Remote control

- Ipagpatuloy ang anumang session mula sa browser gamit ang text o mga kalakip na larawan
- Gabayan ang tumatakbong tugon gamit ang follow-up, o ipila ang mga mensaheng ipapadala kapag natapos na ito
- `/` palette para sa mga prompt template at skill, `@` autocomplete para sa mga file at folder sa proyekto
- Magsimula ng bagong session sa anumang path ng proyekto, direkta mula sa web UI
- Pagpapalit ng model at pagpili ng antas ng pag-iisip sa loob ng browser, para sa bawat session
- Status ng worker sa bawat session (idle / tumatakbo / error) na may awtomatikong pag-recover kapag nag-crash
- Sabay-sabay na tumatakbo ang maraming session — magsimula ng trabaho sa isa habang pinapanood ang stream ng iba
- Mga iskedyul na nagpapatakbo ng prompt ayon sa timer (`/schedules`), bawat takbo ay nasa bagong session
- Mga lumulutang na btw side chat para sa mabibilis na tanong sa tabi ng isang session
- Suriin ang hindi pa naka-commit na git diff, magkomento sa mga linya, at ipadala ang review sa pi
- `PI_WEB_TOKEN` para sa ligtas na paglalantad sa LAN — kinakailangan bilang default para sa anumang tahasang non-loopback bind

### Pagbabasa ng mga session

- Mag-browse ng mga session ayon sa proyekto, maghanap ayon sa pangalan, at mag-navigate sa buong message tree
- Palitan ang pangalan ng mga session, at i-archive o burahin ang mga session o buong proyekto, mula sa sidebar
- Awtomatikong mga pamagat ng session
- Artifacts tab para sa mga file na isinulat ng agent at mas malalaking code block; mga tala at anotasyon sa parehong sidebar
- Mga live na incremental na update habang tumatakbo pa ang pi (sa pamamagitan ng fsnotify; ~ms na latency)
- Follow mode para sa pagsubaybay sa mga aktibong session
- Mga deep link sa mga indibidwal na mensahe
- Paggamit ng token, gastos, at model sa bawat session
- Tunog, browser, at (sa HTTPS) push notification kapag handa na ang tugon
- I-download ang isang session bilang JSONL
- Mga pi command na `/web`, `/remote`, `/refresh`, at `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) para sa pagbubukas ng mga session, remote QR, pag-sync ng session, at pamamahala ng server at ng token nito
- `/skill:pi-web` (`pi-web-ctl`) para mapatakbo ng isang session ang pi-web gamit ang natural na wika: gumawa, magpalit ng pangalan at magpadala ng mensahe sa mga session, magdagdag ng mga proyekto, at mamahala ng mga iskedyul, ng scratchpad ng proyekto at ng mga setting

## Mga Kinakailangan

- [Go](https://go.dev) 1.25+ (para lamang sa pag-build mula sa source)
- `pi` sa iyong `PATH` para sa chat/pagpapalit ng model sa browser
- Opsyonal: `gh` para ipakita at buksan ang mga pull request
- Sa Windows: kailangan ng pi ng bash shell para sa shell tool nito — sapat na ang [Git for Windows](https://git-scm.com/download/win) (tingnan ang Windows docs ng pi)

## Pag-install

### Pi package (inirerekomenda)

```bash
pi install npm:@ygncode/pi-web@beta
```

Ang nag-iisang command na ito ay:
- Nag-i-install ng npm pi package sa ilalim ng package directory ng pi
- Nagpapatakbo ng `postinstall` script ng package (`install.sh`, o `install.ps1` sa Windows)
- Nagda-download ng katugmang pi-web binary para sa bersyon ng iyong package at platform mula sa GitHub Releases
- Nag-i-install nito sa `~/.pi/agent/bin/pi-web` (`pi-web.exe` sa Windows)
- Nagse-set up ng auto-start sa pag-login (launchd sa macOS, systemd sa Linux, isang Run-key launcher sa Windows)
- Nagrerehistro ng mga pi command na `/web`, `/remote`, `/refresh`, at `/pi-web` (patakbuhin ang `/pi-web help` para sa mga subcommand nito, kabilang ang `token` at `set-token`)

Ang awtomatikong pagpapamagat ng session ay nakapaloob sa pi-web (hindi sa extension) at kino-configure sa pahinang `/settings`. Naka-on ito bilang default: awtomatikong pinapangalanan ng pi-web ang mga session gamit ang libreng built-in na word heuristic (walang AI), at muling nagpapamagat sa bawat bagong mensahe. Maaari kang lumipat sa pagpapamagat nang isang beses bawat session, at/o pumili ng model na susulat ng mas matatalinong pamagat sa halip na ang heuristic.

Sa Linux, naka-configure ang auto-start bilang user systemd service sa `~/.config/systemd/user/pi-web.service`. Isinusulat muli ng installer ang `ExecStart` nito para tumugma sa aktwal na path ng naka-install na binary. Kung available ang Tailscale sa runtime, inilalathala ng pi-web ang localhost server gamit ang Tailscale Serve HTTPS. Kung hindi available ang user systemd, patakbuhin ito nang mano-mano gamit ang `~/.pi/agent/bin/pi-web -o`.

Para mag-install lamang para sa isang partikular na proyekto (ibinabahagi sa iyong team sa pamamagitan ng `.pi/settings.json`):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

Pagkatapos ay i-restart ang pi (o patakbuhin ang `/reload`), at gamitin ang `/web`, `/pi-web`, `/remote`, `/refresh`. Pamahalaan ang iyong access token gamit ang `/pi-web token` at `/pi-web set-token`.

Kung huminto ang npm dahil sa `ENOTEMPTY` habang pinapalitan ang pangalan ng `@ygncode/pi-web`, alisin ang mga luma at nakatagong backup directory ng npm at i-install muli ang beta channel:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### Mabilis na pag-install (hindi kailangan ng build tools)

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Dina-download nito ang pinakabagong pi-web binary, ini-install ito sa `/usr/local/bin` (`~/.pi/agent/bin` sa Windows), at sine-set up ang auto-start sa pag-login. Hindi kailangan ng Go, Node, o pi.

### I-download ang binary

Nakalakip ang mga pre-built na binary sa bawat [GitHub Release](https://github.com/ygncode/pi-web/releases).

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

Pagkatapos ay ilipat ito sa iyong PATH:

```bash
cp pi-web ~/.pi/agent/bin/
# or system-wide:
sudo cp pi-web /usr/local/bin/
```

### Pag-build mula sa source

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build   # builds the Vite bundle, then embeds it into the Go binary

# optional: put it on PATH
cp pi-web ~/.pi/agent/bin/
```

Ang frontend bundle ay ini-embed ng `web/assets_embed.go`, kaya kailangan ng `go build` na
umiiral muna ang `web/dist`. Ginagawa ng `make build` ang dalawang hakbang nang sunod; kung magbi-build ka
nang mano-mano, patakbuhin ang `npm --prefix web install && npm --prefix web run build` bago ang
`go build ./cmd/pi-web`.

### Mag-develop kasabay ng naka-install na instance

Hayaang tumakbo ang naka-install na instance sa port `31415`, pagkatapos ay simulan ang source
checkout sa development mode:

```bash
make dev
```

Buksan ang `http://127.0.0.1:31416`. Itinatakda ng `make dev` ang internal na `PI_WEB_DEV=1`
development environment, kaya kabahagi ng source checkout ang mga session, setting, at
SQLite data ng naka-install na instance habang may hiwalay na development
runtime lock at state file. Ang mga karaniwang naka-install at mano-manong inilunsad na instance
ay hindi nagbabago at nananatili ang orihinal na single-instance na gawi.

Para maiwasan ang dobleng autonomous na trabaho, hindi pinapatakbo ng development mode ang
schedule loop, chat-queue drainer, awtomatikong pagpapamagat, o mga push notification. Gumagana pa rin ang mga direktang
request na ginagawa sa development UI. Huwag patakbuhin ang iisang
chat session mula sa dalawang instance nang sabay; may sariling RPC worker
manager ang bawat process.

Kailangan ng `make dev` ang [Air](https://github.com/air-verse/air) para sa Go hot reload:

```bash
go install github.com/air-verse/air@latest
```

Ang `PI_WEB_DEV` ay bahagi ng panloob na mekanismo para sa development, hindi isang suportadong production
multi-instance mode.

## Pag-uninstall

```bash
pi remove npm:@ygncode/pi-web@beta
```

Pinapatakbo nito ang `preuninstall` script ng package (`uninstall.sh`, o `uninstall.ps1`
sa Windows), na nagpapahinto sa tumatakbong instance at nag-aalis ng:

- pi-web binary (`~/.pi/agent/bin/pi-web`, o `/usr/local/bin/pi-web` para sa mga standalone na install)
- version file (`~/.pi/agent/pi-web-version`)
- runtime state file (`~/.pi/agent/pi-web/pi-web-state.json`)
- auto-start config (launchd plist sa macOS, systemd user service sa Linux, Run-key entry + mga launcher script sa Windows)

Pinapanatili ang iyong data para makapagpatuloy ka kung saan ka tumigil kapag nag-install kang muli:
`~/.pi/agent/pi-web.sqlite`, ang iyong mga session file sa ilalim ng `~/.pi/agent/sessions/`,
at `~/.config/pi-web/env` (kabilang ang `PI_WEB_TOKEN`). Alisin ang mga iyon nang mano-mano kung gusto mong magsimula sa malinis na estado.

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

Bilang default, nagba-bind ang pi-web sa `127.0.0.1`. Kung tumatakbo ang Tailscale na may MagicDNS **at nakatakda ang `PI_WEB_TOKEN`**, pinapatakbo rin ng pi-web ang `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` at ipinapakita ang HTTPS tailnet URL. Kung walang token, nananatiling loopback-only ang pi-web at nilalaktawan ang Tailscale Serve, kaya hindi maaabot ng mga tailnet peer ang agent nang walang authentication. Kinakailangan din ng anumang tahasang non-loopback bind na nakatakda ang `PI_WEB_TOKEN`; ipasa ang `--insecure` para i-override ito sa lokal na pagsubok.

## Remote na Access

Hayaang lokal na nakikinig ang pi-web, pagkatapos ay gamitin ang ipinakitang Tailscale HTTPS URL mula sa iyong telepono o laptop na nasa tailnet.

Sa macOS, i-install at buksan ang Tailscale nang interaktibo, aprubahan ang administrator prompt, at mag-sign in. Pagkatapos ay patakbuhin ang `/pi-web restart`, na susundan ng `/remote`.

Sa Linux, pahintulutan ang iyong user na mamahala ng Tailscale bago i-install/patakbuhin ang pi-web, kung hindi ay maaaring mangailangan ng sudo ang `tailscale serve` at mabigo ang auto-start:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> Bilang default, tumatanggi ang pi-web na mag-bind sa non-loopback address maliban kung nakatakda ang `PI_WEB_TOKEN` — kung hindi, sinumang makakaabot sa naka-bind na address ay maaaring tumingin ng mga session at magpadala ng mga instruksyon sa pi. Para i-override ang proteksyong ito sa pagsubok sa lokal na network, ipasa ang `--insecure`. **Huwag gamitin ang `--insecure` sa Tailscale o sa anumang address na naaabot mula sa labas ng iyong machine.**
>
> Maaaring ipasa ng mga client ang token sa pamamagitan ng `Authorization: Bearer <token>` header, ng `X-Pi-Token` header, o nang isang beses sa pamamagitan ng `?token=<token>` (o ng login prompt). Kapag dumating ang token sa query string, nagtatakda ang pi-web ng `pi_token` cookie at nagre-redirect sa parehong URL na inalisan na ng token, para hindi ito manatili sa address bar o sa history ng browser. Mas mainam ang header para sa mga script at automation.

## Gamitin ang Iba Mo Pang Machine

Kayang ipakita at ipagpatuloy ng isang pi-web ang mga pi session sa iba mo pang machine, halimbawa isang desktop at isang home server. Binubuksan mo ang pi-web sa isang machine, at kumokonekta ito sa iba sa pamamagitan ng Tailscale. Pinapanatili ng bawat machine ang sarili nitong mga session, repo, tool at login sa model.

> **Seguridad:** sinumang makakagamit ng pi-web na ito ay makakapagpatakbo ng mga command sa bawat machine na idaragdag mo rito. Magdagdag lamang ng mga machine na pag-aari mo, panatilihing lihim ang parehong token, at idagdag ang mga ito sa isang pi-web na pinagkakatiwalaan mo gaya ng sa mga machine mismo. Isang direksyon lang ang access: hindi magagamit ng machine na idinagdag mo ang machine na ito.

**Sa bawat machine na gusto mong idagdag:**

1. I-install ang pi at mag-log in sa isang model provider.
2. I-install ang Tailscale at sumali sa parehong tailnet.
3. I-install ang pi-web. Dapat ay bersyon ito na may **Settings → Machines**.
4. Hanapin ang URL nito gamit ang `/pi-web status` at ang token nito gamit ang `/pi-web token`, parehong mula sa loob ng pi. Gamitin ang `remote:` URL, at huwag isama ang `?token=` at ang lahat ng kasunod nito. Dapat ganito ang hitsura nito: `https://machine.tailnet.ts.net:31415`.

**Sa machine kung saan mo binubuksan ang pi-web:**

1. Tiyaking may token din ito. Tumatanggi ang pi-web na magdagdag ng mga machine kung wala nito. Kung walang ipinapakita ang `/pi-web token`, magtakda ng isa gamit ang `/pi-web set-token <token>`, pagkatapos ay patakbuhin ang `/pi-web restart`. Ihihinto ng pag-restart ang anumang tumatakbong session.
2. Buksan ang **Settings → Machines** at piliin ang **Add machine**.
3. Ilagay ang Tailscale URL at ang token ng kabilang machine, piliin ang **Test connection**, pagkatapos ay i-save.

May button na ngayon ang header na may pangalan ng kasalukuyang machine. Lahat ng nasa pahina ay pag-aari ng machine na iyon: mga proyekto, session, file, git, iskedyul, tala, model at MCP server. Nananatiling pareho sa lahat ng ito ang iyong tema, mga font, wika at mga tunog. Maaari kang magbukas ng iba't ibang machine sa iba't ibang tab. Para panatilihing bukas nang sabay ang ilang session tab, gamitin ang Tailscale HTTPS URL: sa `http://127.0.0.1`, maaaring huminto sa pag-load ang ikatlo.

| Status | Ano ang gagawin |
|---|---|
| Handa | Wala |
| Offline | Tingnan kung naka-on ang machine, nakakonekta sa Tailscale at nagpapatakbo ng pi-web |
| Tinanggihan ang token | Nagbago ang token nito. I-edit ang machine at ilagay ang bago |
| Kailangan ng update sa pi-web | I-update ang pi-web sa machine na iyon |
| Walang magagamit na model ang pi | Mag-log in sa isang model provider sa pi sa machine na iyon |

Ang pag-alis ng machine ay nag-aalis lamang nito sa listahan; mananatili ang mga session nito kung nasaan ang mga ito. Para bawiin ang access, halimbawa pagkatapos mawala ang isang laptop, palitan ang `PI_WEB_TOKEN` sa mga machine na idinagdag dito, pagkatapos ay i-restart ang pi-web sa bawat isa sa mga ito.

Ang mga token na inilalagay mo ay nakaimbak sa `~/.pi/agent/pi-web/machines.json`, na nababasa lamang ng iyong user.

## Chat sa Browser

Magbukas ng pahina ng session at gamitin ang composer sa ibaba para ipagpatuloy ang mismong session na iyon.

- Nagpapadala ang `Enter`, naglalagay ng bagong linya ang `Shift+Enter`
- Direktang mag-paste ng mga larawan sa composer, o piliin ang mga ito gamit ang attach button
- Nasa toolbar ng composer ang tagapili ng model at ng antas ng pag-iisip — agad na inilalapat ang mga pagbabago sa pinagbabatayang pi worker
- Habang gumagana ang pi, ipinipila ng `Enter` ang isang mensahe hanggang matapos ang takbo at ginagabayan ng `Ctrl+Enter` (o `⌘Enter`) ang kasalukuyang tugon. Sa telepono, ipila ang mensahe at i-tap ang arrow sa row nito para gumabay. Kinakansela ng stop button ang takbo
- I-type ang `/` sa simula ng mensahe para sa mga prompt template at skill, o ang `@` kahit saan para sa path ng file o folder
- May sariling nakalaang `pi --mode rpc` worker ang bawat aktibong session, kaya hindi nagkakaharangan ang magkakaibang session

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

> Para magsimula ang service sa pag-boot (bago mag-login), gumamit na lang ng system service:
> kopyahin ang `init/pi-web.service` sa `/etc/systemd/system/` at gamitin ang `sudo systemctl`.

### Windows

Awtomatiko itong kino-configure ng installer, nang hindi nangangailangan ng admin rights: isang
`pi-web` entry sa ilalim ng `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`
ang naglulunsad ng `~/.config/pi-web/pi-web-start.vbs` sa pag-login, na nagsisimula sa binary
nang nakatago (walang console window) pagkatapos i-load ang `~/.config/pi-web/env`
(`PI_WEB_TOKEN`, `PATH`, ...).

Para pamahalaan ito nang mano-mano:

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Walang service supervision sa Windows: kung mag-crash ang pi-web, mananatili itong nakahinto
hanggang sa susunod na pag-login (awtomatiko itong nire-restart ng launchd/systemd sa ibang mga
platform).
