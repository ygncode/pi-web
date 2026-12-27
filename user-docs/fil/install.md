# Pag-install at Paggamit

## Mga Feature

### Remote control

- Ituloy ang anumang session mula sa browser na may kasamang text o mga attachment na larawan
- Gabayan ang tumatakbong tugon gamit ang follow-up, o ipila ang mga mensaheng ipapadala kapag natapos ito
- `/` palette para sa mga prompt template at skill, `@` autocomplete para sa mga file at folder sa proyekto
- Magsimula ng bagong-bagong session sa anumang path ng proyekto, direkta mula sa web UI
- Pagpapalit ng model at pagpili ng thinking level sa loob ng browser, bawat session
- Status ng worker bawat session (idle / tumatakbo / error) na may awtomatikong pagbawi kapag nag-crash
- Maraming session ang sabay-sabay na tumatakbo — magsimula ng trabaho sa isa, panoorin ang pag-stream ng iba
- Mga schedule na nagpapatakbo ng prompt ayon sa timer (`/schedules`), bawat takbo ay sa bagong session
- Lumulutang na btw side chat para sa mabibilis na tanong sa tabi ng isang session
- Suriin ang hindi pa naka-commit na git diff, magkomento sa mga linya, at ipadala ang review sa pi
- `PI_WEB_TOKEN` para sa ligtas na pag-expose sa LAN — kinakailangan bilang default para sa anumang tahasang non-loopback bind

### Pagbabasa ng mga session

- I-browse ang mga session ayon sa proyekto, maghanap ayon sa pangalan, at mag-navigate sa buong message tree
- Palitan ang pangalan ng mga session, at i-archive o burahin ang mga session o buong proyekto, mula sa sidebar
- Awtomatikong mga pamagat ng session
- Tab na Artifacts para sa mga file na isinulat ng agent at mas malalaking code block; mga tala at anotasyon sa parehong sidebar
- Live na paunti-unting update habang tumatakbo pa ang pi (sa pamamagitan ng fsnotify; ~ms na latency)
- Follow mode para sa pagsubaybay sa mga aktibong session
- Mga deep link sa mga indibidwal na mensahe
- Token, gastos, at paggamit ng model bawat session
- Mga notification na tunog, browser, at push (sa HTTPS) kapag handa na ang tugon
- I-download ang session bilang JSONL
- `/web`, `/remote`, `/refresh`, at `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) na mga pi command para sa pagbubukas ng mga session, remote na QR, pag-sync ng session, at pamamahala sa server at sa token nito
- `/skill:pi-web` (`pi-web-ctl`) para mapatakbo ng isang session ang pi-web gamit ang natural na wika: gumawa, magpalit ng pangalan at magpadala ng mensahe sa mga session, magdagdag ng mga proyekto, at mamahala ng mga schedule, ng scratchpad ng proyekto at ng mga setting

## Mga Kinakailangan

- [Go](https://go.dev) 1.25+ (para lang sa pag-build mula sa source)
- `pi` sa iyong `PATH` para sa chat/pagpapalit ng model sa browser
- Opsyonal: `gh` para ipakita at buksan ang mga pull request
- Sa Windows: kailangan ng pi ng bash shell para sa shell tool nito — sapat na ang [Git for Windows](https://git-scm.com/download/win) (tingnan ang Windows docs ng pi)

## Pag-install

### Pi package (inirerekomenda)

```bash
pi install npm:@ygncode/pi-web@beta
```

Ang iisang command na ito ay:
- Nag-i-install ng npm pi package sa ilalim ng package directory ng pi
- Nagpapatakbo ng `postinstall` script ng package (`install.sh`, o `install.ps1` sa Windows)
- Nagda-download mula sa GitHub Releases ng pi-web binary na tugma sa bersyon ng iyong package at sa platform
- Nag-i-install nito sa `~/.pi/agent/bin/pi-web` (`pi-web.exe` sa Windows)
- Nagse-set up ng auto-start sa pag-login (launchd sa macOS, systemd sa Linux, Run-key launcher sa Windows)
- Nagrerehistro ng mga pi command na `/web`, `/remote`, `/refresh`, at `/pi-web` (patakbuhin ang `/pi-web help` para sa mga subcommand nito, kasama ang `token` at `set-token`)

Ang awtomatikong pagpapamagat ng session ay nakapaloob sa pi-web (hindi sa extension) at kino-configure sa pahinang `/settings`. Naka-on ito bilang default: awtomatikong pinapangalanan ng pi-web ang mga session gamit ang libreng built-in na word heuristic (walang AI), at muling pinapamagatan sa bawat bagong mensahe. Maaari mo itong gawing isang beses na pagpapamagat bawat session, at/o pumili ng model na susulat ng mas matalinong mga pamagat sa halip na ang heuristic.

Sa Linux, naka-configure ang auto-start bilang user systemd service sa `~/.config/systemd/user/pi-web.service`. Isinusulat muli ng installer ang `ExecStart` nito sa aktwal na path ng naka-install na binary. Kung available ang Tailscale habang tumatakbo, inilalathala ng pi-web ang localhost server gamit ang Tailscale Serve HTTPS. Kung hindi available ang user systemd, patakbuhin ito nang mano-mano gamit ang `~/.pi/agent/bin/pi-web -o`.

Para i-install lang para sa isang partikular na proyekto (ibinabahagi sa iyong team sa pamamagitan ng `.pi/settings.json`):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

Pagkatapos ay i-restart ang pi (o patakbuhin ang `/reload`), at gamitin ang `/web`, `/pi-web`, `/remote`, `/refresh`. Pamahalaan ang iyong access token gamit ang `/pi-web token` at `/pi-web set-token`.

Kung huminto ang npm na may `ENOTEMPTY` habang pinapalitan ang pangalan ng `@ygncode/pi-web`, alisin ang mga luma nang nakatagong backup directory ng npm at i-install muli ang beta channel:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### Mabilis na pag-install (walang kailangang build tool)

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Dina-download nito ang pinakabagong pi-web binary, ini-install sa `/usr/local/bin` (`~/.pi/agent/bin` sa Windows), at sine-set up ang auto-start sa pag-login. Hindi kailangan ng Go, Node, o pi.

### I-download ang binary

May nakalakip na mga pre-built binary sa bawat [GitHub Release](https://github.com/ygncode/pi-web/releases).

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

### Mag-build mula sa source

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build   # builds the Vite bundle, then embeds it into the Go binary

# optional: put it on PATH
cp pi-web ~/.pi/agent/bin/
```

Ang frontend bundle ay ine-embed ng `web/assets_embed.go`, kaya kailangang
umiral muna ang `web/dist` bago ang `go build`. Ginagawa ng `make build` ang
dalawang hakbang nang sunud-sunod; kung mano-mano kang nagbu-build, patakbuhin
ang `npm --prefix web install && npm --prefix web run build` bago ang
`go build ./cmd/pi-web`.

### Mag-develop kasabay ng naka-install na instance

Hayaang tumatakbo ang naka-install na instance sa port `31415`, pagkatapos ay
simulan ang source checkout sa development mode:

```bash
make dev
```

Buksan ang `http://127.0.0.1:31416`. Itinatakda ng `make dev` ang internal na
`PI_WEB_DEV=1` na development environment, kaya nagbabahagi ang source checkout
ng mga session, setting, at SQLite data sa naka-install na instance habang may
hiwalay na development runtime lock at state file. Hindi nagbabago ang mga
karaniwang naka-install at mano-manong inilunsad na instance at pinapanatili
ang orihinal na single-instance na pag-uugali.

Para maiwasan ang dobleng awtonomong trabaho, hindi pinapatakbo ng development
mode ang schedule loop, ang chat-queue drainer, ang awtomatikong pagpapamagat,
o ang mga push notification. Gumagana pa rin ang mga direktang kahilingang
ginawa sa development UI. Huwag patakbuhin ang iisang chat session mula sa
parehong instance nang sabay; ang bawat process ay may sariling RPC worker
manager.

Kailangan ng `make dev` ang [Air](https://github.com/air-verse/air) para sa Go
hot reload:

```bash
go install github.com/air-verse/air@latest
```

Ang `PI_WEB_DEV` ay panloob na gamit para sa development harness, hindi isang
suportadong multi-instance mode para sa production.

## Pag-uninstall

```bash
pi remove npm:@ygncode/pi-web@beta
```

Pinapatakbo nito ang `preuninstall` script ng package (`uninstall.sh`, o `uninstall.ps1`
sa Windows), na humihinto sa tumatakbong instance at nag-aalis ng:

- pi-web binary (`~/.pi/agent/bin/pi-web`, o `/usr/local/bin/pi-web` para sa mga standalone install)
- version file (`~/.pi/agent/pi-web-version`)
- runtime state file (`~/.pi/agent/pi-web/pi-web-state.json`)
- auto-start config (launchd plist sa macOS, systemd user service sa Linux, Run-key entry + mga launcher script sa Windows)

Pinapanatili ang iyong data para sa susunod na pag-install ay makapagpatuloy ka kung saan ka huminto:
`~/.pi/agent/pi-web.sqlite`, ang iyong mga session file sa ilalim ng `~/.pi/agent/sessions/`,
at `~/.config/pi-web/env` (kasama ang `PI_WEB_TOKEN`). Alisin ang mga iyon nang mano-mano kung gusto mong magsimula nang malinis.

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

Bilang default, nagba-bind ang pi-web sa `127.0.0.1`. Kung tumatakbo ang Tailscale na may MagicDNS **at nakatakda ang `PI_WEB_TOKEN`**, pinapatakbo rin ng pi-web ang `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` at ipini-print ang HTTPS tailnet URL. Kung walang token, nananatiling loopback-only ang pi-web at nilalaktawan ang Tailscale Serve, kaya hindi maaabot ng mga tailnet peer ang agent nang walang authentication. Kinakailangan din na nakatakda ang `PI_WEB_TOKEN` para sa anumang tahasang non-loopback bind; ipasa ang `--insecure` para i-override ito sa lokal na pagsubok.

## Remote Access

Hayaang nakikinig ang pi-web nang lokal, pagkatapos ay gamitin ang ipinrint na Tailscale HTTPS URL mula sa iyong telepono o laptop na nasa tailnet.

Sa macOS, i-install at buksan nang interactive ang Tailscale, aprubahan ang administrator prompt, at mag-sign in. Pagkatapos ay patakbuhin ang `/pi-web restart`, na susundan ng `/remote`.

Sa Linux, payagan ang iyong user na pamahalaan ang Tailscale bago i-install/patakbuhin ang pi-web, kung hindi ay maaaring mangailangan ng sudo ang `tailscale serve` at maaaring pumalya ang auto-start:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> Bilang default, tumatanggi ang pi-web na mag-bind sa isang non-loopback address maliban kung nakatakda ang `PI_WEB_TOKEN` — kung hindi, sinumang makaabot sa naka-bind na address ay maaaring makakita ng mga session at magpadala ng mga tagubilin sa pi. Para i-override ang proteksyong ito sa pagsubok sa lokal na network, ipasa ang `--insecure`. **Huwag gamitin ang `--insecure` sa Tailscale o sa anumang address na maaabot mula sa labas ng iyong machine.**
>
> Maaaring ipasa ng mga client ang token sa pamamagitan ng `Authorization: Bearer <token>` header, ng `X-Pi-Token` header, o isang beses sa pamamagitan ng `?token=<token>` (o ng login prompt). Kapag dumating ang token sa query string, nagtatakda ang pi-web ng `pi_token` cookie at nagre-redirect sa parehong URL na tinanggal ang token, para hindi ito manatili sa address bar o sa history ng browser. Mas mainam ang anyong header para sa mga script at automation.

## Gamitin ang Iba Mo Pang Machine

Maaaring ipakita at ituloy ng isang pi-web ang mga pi session sa iba mo pang machine, halimbawa isang desktop at isang home server. Binubuksan mo ang pi-web sa isang machine, at kumokonekta ito sa iba sa pamamagitan ng Tailscale. Pinapanatili ng bawat machine ang sarili nitong mga session, repo, tool at model login.

> **Seguridad:** sinumang makagagamit ng pi-web na ito ay maaaring magpatakbo ng mga command sa bawat machine na idinagdag mo rito. Magdagdag lang ng mga machine na pag-aari mo, panatilihing lihim ang parehong token, at idagdag ang mga ito sa isang pi-web na pinagkakatiwalaan mo gaya ng mismong mga machine. Isang direksyon lang ang access: hindi magagamit ng machine na idinagdag mo ang isang ito.

**Sa bawat machine na gusto mong idagdag:**

1. I-install ang pi at mag-log in sa isang model provider.
2. I-install ang Tailscale at sumali sa parehong tailnet.
3. I-install ang pi-web. Dapat ito ay bersyong may **Settings → Machines**.
4. Hanapin ang URL nito gamit ang `/pi-web status` at ang token nito gamit ang `/pi-web token`, parehong mula sa loob ng pi. Gamitin ang `remote:` URL, at huwag isama ang `?token=` at lahat ng kasunod nito. Dapat itong magmukhang `https://machine.tailnet.ts.net:31415`.

**Sa machine kung saan mo binubuksan ang pi-web:**

1. Tiyaking may token din ito. Tumatanggi ang pi-web na magdagdag ng mga machine kung wala nito. Kung walang ipinapakita ang `/pi-web token`, magtakda ng isa gamit ang `/pi-web set-token <token>`, pagkatapos ay patakbuhin ang `/pi-web restart`. Ang pag-restart ay humihinto sa anumang session na tumatakbo.
2. Buksan ang **Settings → Machines** at piliin ang **Add machine**.
3. Ilagay ang Tailscale URL at ang token ng kabilang machine, piliin ang **Test connection**, pagkatapos ay i-save.

May button na para sa machine sa header. Nagsisimula ito sa **All machines**, na nagpapakita ng lahat sa iisang lugar:

- Inililista ng sidebar ang mga proyekto at session ng bawat machine, naka-grupo ayon sa machine.
- May menu na **Machine** ang **Manage Projects** para piliin kung aling machine ang binabago mo.
- Nakakahanap ng mga session sa bawat machine ang paghahanap (`⌘K`) sa sandaling mag-type ka.

Ipinapakita ng bar sa ibaba ng message box kung gaano karaming CPU at memory ang ginagamit ng machine ng session. Maaari mo itong i-off sa ilalim ng **Settings → Session Display**.

Para makakita ng isang machine lang, piliin ito mula sa button sa header. Tinatandaan ng pi-web ang iyong pinili sa browser na ito.

Tumatakbo pa rin ang bawat session sa sarili nitong machine, at ipinapakita ng message box kung alin ito. Ang mga file, git, tala, model at MCP server ng session ay pag-aari ng machine na iyon, gayundin ang mga schedule nito. Pareho sa lahat ng mga ito ang iyong tema, font, wika at tunog. Maaari kang magkaroon ng mga session mula sa iba't ibang machine na bukas sa iba't ibang tab. Para mapanatiling bukas nang sabay ang ilang tab ng session, gamitin ang Tailscale HTTPS URL: sa `http://127.0.0.1`, maaaring huminto sa pag-load ang ikatlo.

### Mga setting para sa maraming machine

Pinamamahalaan ng **Settings** sa pi-web na binubuksan mo ang lahat ng iyong machine.

- **Isang hanay para sa lahat ng machine:** tema, mga font, wika, mga tunog, mga notification at kung ano ang ipinapakita ng mga session. Baguhin ito nang isang beses at ilalapat ito sa mga session ng bawat machine.
- **Hiwalay para sa bawat machine:** default na model, mga MCP server, mga schedule, mga pamagat ng session at ilan pang opsyon. Pumili ng machine sa itaas ng seksyon, pagkatapos ay baguhin ang mga setting nito. Inililista ng **Schedules** ang lahat ng machine nang sabay-sabay.

Inililista ng pahinang **Schedules** ang mga schedule ng bawat machine. Ang bawat isa ay tumatakbo sa machine na kinabibilangan nito, at habang tumatakbo lang doon ang pi-web.

Hindi mo mababago ang mga setting ng isang machine habang offline ito. Patuloy na gumagana ang iba.

### Status ng machine

| Status | Ano ang gagawin |
|---|---|
| Ready | Wala |
| Offline | Patuloy na gumagana ang ibang machine. Tiyaking naka-on ang machine, nakakonekta sa Tailscale at tumatakbo ang pi-web |
| Token rejected | Nagbago ang token nito. I-edit ang machine at ilagay ang bago |
| Needs a pi-web update | I-update ito mula rito, tingnan sa ibaba |
| pi has no usable model | Mag-log in sa isang model provider sa pi sa machine na iyon |

### I-update ang pi-web sa iyong mga machine

Ipinapakita ng **Settings → Machines** ang bersyon ng bawat machine, kasama ang kinaroroonan mo. Ang **Check for updates** ay naghahanap ng bagong release. Ina-update ng **Update** ang isang machine, at ina-update ng **Update all** ang bawat machine na nangangailangan nito. Maaari mong isara ang pahina habang ginagawa ito.

- Nagre-restart ang pi-web sa bawat machine pagkatapos ng update nito. **Pinahihinto nito ang mga session na pinapatakbo ng pi-web doon**, at inililista ng pi-web kung ilan bago ka magkumpirma. Kung may magsimulang isa pang session doon bago ang restart, hindi magre-restart ang pi-web: patuloy na patatakbuhin ng machine ang lumang bersyon, at maaari mo itong i-update muli sa ibang pagkakataon. Maaari pa ring mawala ang mensaheng ipinadala sa mga huling segundo bago ang restart, kaya iwasang magsimula ng trabaho sa isang machine habang nag-a-update ito.
- Ina-update muna ng **Update all** ang ibang machine at panghuli ang kinaroroonan mo. Kung pumalya ang isa, hihinto ito roon at ipapakita kung ano ang naging problema.
- Hindi isinasama ang mga machine na naka-off, tumatanggi sa kanilang token o nagpapatakbo ng development build.
- Kung mano-mano mong sinimulan ang pi-web sa isang machine, walang makapagsisimula nito muli pagkatapos ng update. Ini-install ng pi-web ang update at hinihiling sa iyong i-restart ito roon. Hindi ito matukoy ng bersyong beta.45 at mas luma: humihinto roon ang pi-web, at kailangan mo itong simulan muli.

Maaari mo ring hilingin sa pi, halimbawa "i-update ang pi-web sa lahat ng aking machine".

Ang pag-alis ng machine ay tinatanggal lang ito sa listahan; nananatili ang mga session nito kung nasaan sila. Para bawiin ang access, halimbawa pagkatapos mawala ang isang laptop, palitan ang `PI_WEB_TOKEN` sa mga machine na idinagdag dito, pagkatapos ay i-restart ang pi-web sa bawat isa sa mga ito.

Naka-imbak ang mga token na inilagay mo sa `~/.pi/agent/pi-web/machines.json`, na nababasa lang ng iyong user.

### Headless: machine na walang sariling mga web page

Kung ginagamit mo lang ang isang machine sa pamamagitan ng isa pang pi-web, maaari mong i-off ang sarili nitong mga web page. Tinatawag itong headless mode. Ito pa rin ang parehong pi-web: gumagana ang mga session, schedule at setting gaya ng dati, ngunit mula lang sa pi-web kung saan idinagdag ang machine. Ang sariling address ng machine ay hindi nagpapakita ng mga page at walang login form.

Idagdag muna ang machine sa iyong pangunahing pi-web at tiyaking **Ready** ang status nito.

**I-on ito.** Sa machine na dapat walang mga page:

1. Idagdag ang linyang ito sa `~/.config/pi-web/env`:

   ```
   PI_WEB_HEADLESS=1
   ```

2. Patakbuhin ang `/pi-web restart` sa pi. Pinahihinto nito ang mga session na tumatakbo sa machine na iyon.

**I-off ito.** Alisin ang linya, pagkatapos ay patakbuhin muli ang `/pi-web restart`.

Kung mano-mano mong sinisimulan ang pi-web, gamitin na lang ang `pi-web --headless`. Kailangan ng token ng headless mode: hindi nagsisimula ang pi-web kung wala nito.

> Habang headless ang isang machine at naka-off ang iyong pangunahing pi-web, hindi mo maaabot ang machine na iyon mula sa browser. Maaari mo pa ring gamitin ang pi sa terminal nito.

## Browser Chat

Magbukas ng pahina ng session at gamitin ang composer sa ibaba para ituloy ang mismong session na iyon.

- Nagpapadala ang `Enter`, naglalagay ng bagong linya ang `Shift+Enter`
- Direktang i-paste ang mga larawan sa composer, o piliin ang mga ito gamit ang attach button
- Nasa toolbar ng composer ang model picker at ang pagpili ng thinking level — agad na nailalapat ang mga pagbabago sa nakapailalim na pi worker
- Habang nagtatrabaho ang pi, ipinipila ng `Enter` ang mensahe hanggang matapos ang run at ginagabayan ng `Ctrl+Enter` (o `⌘Enter`) ang kasalukuyang tugon. Sa telepono, ipila ang mensahe at i-tap ang arrow sa row nito para gumabay. Kinakansela ng stop button ang run
- I-type ang `/` sa simula ng mensahe para sa mga prompt template at skill, o `@` saanman para sa path ng file o folder
- Ang bawat aktibong session ay may sariling nakalaang `pi --mode rpc` worker, kaya hindi naghaharangan ang iba't ibang session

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

> Para magsimula ang service sa boot (bago mag-login), gumamit ng system service:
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

Walang service supervision sa Windows: kung mag-crash ang pi-web, mananatili itong patay
hanggang sa susunod na pag-login (awtomatiko itong nire-restart ng launchd/systemd sa ibang
mga platform).

## Pag-troubleshoot

### Gumagana ang isang provider sa terminal, pero wala ang mga model nito sa pi-web

Malamang na kinukuha ng provider ang login nito mula sa isang variable na itinakda mo sa `~/.zshrc` o `~/.bashrc`. Hindi binabasa ng pi-web na nagsisimula sa pag-login ang mga file na iyon. Ilagay rin ang variable sa `~/.config/pi-web/env`.

Halimbawa, kung nagla-log in ang Claude Code gamit ang `CLAUDE_CODE_OAUTH_TOKEN`:

1. Idagdag ang linyang ito sa `~/.config/pi-web/env`, nang walang `export` at walang mga panipi:

   ```
   CLAUDE_CODE_OAUTH_TOKEN=your-token-here
   ```

2. Patakbuhin ang `/pi-web restart` sa pi. Ihihinto nito ang mga session na pinapatakbo ng pi-web.

Lalabas na ang mga model sa model picker. Kung papalitan mo ang token sa ibang pagkakataon, palitan din ito sa file na ito, at mag-restart ulit.

Sa macOS, kailangan nito ng bersyong mas bago sa beta.45. Kung mano-mano mong sinisimulan ang pi-web sa macOS o Linux, hindi nito binabasa ang file na ito: ginagamit nito ang mga variable ng terminal kung saan mo ito sinimulan.
