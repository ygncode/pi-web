# Pag-install at Paggamit

## Mga Feature

### Remote control

- Ituloy ang anumang session mula sa browser gamit ang text o mga kalakip na larawan
- Gabayan ang tumatakbong tugon gamit ang follow-up, o i-queue ang mga mensaheng ipapadala kapag natapos na ito
- `/` palette para sa mga prompt template at skill, `@` autocomplete para sa mga file at folder sa project
- Magsimula ng bagong session sa anumang project path, direkta mula sa web UI
- Pagpapalit ng model sa loob ng browser at selector ng thinking level, per session
- Status ng worker per session (idle / running / error) na may awtomatikong pag-recover kapag nag-crash
- Maraming session ang sabay-sabay na tumatakbo — magsimula ng trabaho sa isa, panoorin ang pag-stream ng iba
- Mga schedule na nagpapatakbo ng prompt ayon sa timer (`/schedules`), bawat takbo ay nasa bagong session
- Mga lumulutang na btw side chat para sa mabilisang tanong sa tabi ng session
- I-review ang hindi pa naka-commit na git diff, magkomento sa mga linya, at ipadala ang review sa pi
- `PI_WEB_TOKEN` para sa ligtas na pag-expose sa LAN — kinakailangan bilang default para sa anumang tahasang non-loopback bind

### Pagbabasa ng mga session

- Mag-browse ng mga session ayon sa project, maghanap ayon sa pangalan, at mag-navigate sa buong message tree
- Palitan ang pangalan ng mga session, at i-archive o burahin ang mga session o buong project, mula sa sidebar
- Awtomatikong mga pamagat ng session
- Artifacts tab para sa mga file na isinulat ng agent at mas malalaking code block; mga note at annotation sa parehong sidebar
- Activity view: ang bawat sunod-sunod na thought at tool call ay isang linya sa chat; i-click ito para makita ang mga hakbang. I-off ito sa **Settings → Session Display**
- Live na incremental update habang tumatakbo pa ang pi (sa pamamagitan ng fsnotify; ~ms na latency)
- Follow mode para sa pagsubaybay sa mga aktibong session
- Mga deep link sa mga indibidwal na mensahe
- Token, gastos, at paggamit ng model per session
- Tunog, browser, at (sa HTTPS) push notification kapag handa na ang tugon
- Mag-download ng session bilang JSONL
- Mga pi command na `/web`, `/remote`, `/refresh`, at `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) para sa pagbubukas ng mga session, remote QR, pag-sync ng session, at pamamahala ng server at ng token nito
- `/skill:pi-web` (`pi-web-ctl`) para mapatakbo ng isang session ang pi-web gamit ang natural na wika: gumawa, magpalit ng pangalan at magpadala ng mensahe sa mga session, magdagdag ng mga project, at mamahala ng mga schedule, project scratchpad at mga setting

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

Ang isang command na ito ay:
- Nag-i-install ng npm pi package sa ilalim ng package directory ng pi
- Nagpapatakbo ng `postinstall` script ng package (`install.sh`, o `install.ps1` sa Windows)
- Nagda-download mula sa GitHub Releases ng pi-web binary na tumutugma sa iyong bersyon ng package at platform
- Ini-install ito sa `~/.pi/agent/bin/pi-web` (`pi-web.exe` sa Windows)
- Nagse-set up ng auto-start sa pag-login (launchd sa macOS, systemd sa Linux, isang Run-key launcher sa Windows)
- Nagrerehistro ng mga pi command na `/web`, `/remote`, `/refresh`, at `/pi-web` (patakbuhin ang `/pi-web help` para sa mga subcommand nito, kabilang ang `token` at `set-token`)

Ang auto-titling ng session ay built-in sa pi-web (hindi sa extension) at kino-configure sa page na `/settings`. Naka-on ito bilang default: awtomatikong pinapangalanan ng pi-web ang mga session gamit ang libreng built-in na word heuristic (walang AI), at pinapalitan ang pamagat sa bawat bagong mensahe. Maaari mong itakda na isang beses lang mag-title kada session, at/o pumili ng model na susulat ng mas matalinong pamagat kapalit ng heuristic.

Sa Linux, naka-configure ang auto-start bilang user systemd service sa `~/.config/systemd/user/pi-web.service`. Isinusulat muli ng installer ang `ExecStart` nito sa aktuwal na path ng naka-install na binary. Kung available ang Tailscale habang tumatakbo, inilalathala ng pi-web ang localhost server gamit ang Tailscale Serve HTTPS. Kung hindi available ang user systemd, patakbuhin ito nang manual gamit ang `~/.pi/agent/bin/pi-web -o`.

Para mag-install para lang sa isang partikular na project (ibinabahagi sa iyong team sa pamamagitan ng `.pi/settings.json`):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

Pagkatapos ay i-restart ang pi (o patakbuhin ang `/reload`), at gamitin ang `/web`, `/pi-web`, `/remote`, `/refresh`. Pamahalaan ang iyong access token gamit ang `/pi-web token` at `/pi-web set-token`.

Kung mag-abort ang npm nang may `ENOTEMPTY` habang pinapalitan ang pangalan ng `@ygncode/pi-web`, burahin ang mga luma at nakatagong backup directory ng npm at i-install muli ang beta channel:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### Mabilisang pag-install (hindi kailangan ng build tools)

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Dina-download nito ang pinakabagong pi-web binary, ini-install sa `/usr/local/bin` (`~/.pi/agent/bin` sa Windows), at nagse-set up ng auto-start sa pag-login. Hindi kailangan ng Go, Node, o pi.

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

Ang frontend bundle ay ini-embed ng `web/assets_embed.go`, kaya kailangan munang
umiral ang `web/dist` bago ang `go build`. Ginagawa ng `make build` ang dalawang
hakbang nang sunod-sunod; kung manual kang magbu-build, patakbuhin ang `npm --prefix web install && npm --prefix web run build` bago ang
`go build ./cmd/pi-web`.

### Mag-develop kasabay ng naka-install na instance

Hayaang tumatakbo ang naka-install na instance sa port `31415`, pagkatapos ay
simulan ang source checkout sa development mode:

```bash
make dev
```

Buksan ang `http://127.0.0.1:31416`. Itinatakda ng `make dev` ang internal na
development environment na `PI_WEB_DEV=1`, kaya nakikibahagi ang source checkout
sa mga session, setting, at SQLite data ng naka-install na instance habang may
hiwalay na development runtime lock at state file. Ang mga karaniwang naka-install
at manual na pinatakbong instance ay walang pagbabago at pinananatili ang orihinal
na single-instance na gawi.

Para maiwasan ang dobleng awtonomong trabaho, hindi pinapatakbo ng development
mode ang schedule loop, chat-queue drainer, auto-titling, o push notification.
Gumagana pa rin ang mga direktang request na ginawa sa development UI. Huwag
patakbuhin ang iisang chat session mula sa dalawang instance nang sabay; ang
bawat proseso ay may sariling RPC worker manager.

Kailangan ng `make dev` ang [Air](https://github.com/air-verse/air) para sa Go hot reload:

```bash
go install github.com/air-verse/air@latest
```

Ang `PI_WEB_DEV` ay panloob na kagamitan para sa development, hindi isang
suportadong multi-instance mode para sa production.

## Pag-uninstall

```bash
pi remove npm:@ygncode/pi-web@beta
```

Pinapatakbo nito ang `preuninstall` script ng package (`uninstall.sh`, o
`uninstall.ps1` sa Windows), na humihinto sa tumatakbong instance at nag-aalis ng:

- pi-web binary (`~/.pi/agent/bin/pi-web`, o `/usr/local/bin/pi-web` para sa mga standalone na install)
- version file (`~/.pi/agent/pi-web-version`)
- runtime state file (`~/.pi/agent/pi-web/pi-web-state.json`)
- auto-start config (launchd plist sa macOS, systemd user service sa Linux, Run-key entry at mga launcher script sa Windows)

Napapanatili ang iyong data para maituloy mo kung saan ka huminto kapag
nag-install ka ulit: `~/.pi/agent/pi-web.sqlite`, ang iyong mga session file sa
ilalim ng `~/.pi/agent/sessions/`, at `~/.config/pi-web/env` (kasama ang
`PI_WEB_TOKEN`). Burahin ang mga iyon nang manual kung gusto mong magsimula nang malinis.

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

Bilang default, nagba-bind ang pi-web sa `127.0.0.1`. Kung tumatakbo ang Tailscale na may MagicDNS **at nakatakda ang `PI_WEB_TOKEN`**, pinapatakbo rin ng pi-web ang `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` at ipini-print ang HTTPS tailnet URL. Kapag walang token, nananatiling loopback-only ang pi-web at nilalaktawan ang Tailscale Serve, kaya hindi maaabot ng mga tailnet peer ang agent nang walang authentication. Kailangan ding nakatakda ang `PI_WEB_TOKEN` para sa anumang tahasang non-loopback bind; ipasa ang `--insecure` para i-override ito sa lokal na pagsubok.

## Remote Access

Hayaang nakikinig ang pi-web nang lokal, pagkatapos ay gamitin ang ipini-print na Tailscale HTTPS URL mula sa iyong telepono o laptop na nasa tailnet.

Sa macOS, i-install at buksan ang Tailscale nang interactive, aprubahan ang administrator prompt, at mag-sign in. Pagkatapos ay patakbuhin ang `/pi-web restart`, na susundan ng `/remote`.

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

> Bilang default, tumatanggi ang pi-web na mag-bind sa non-loopback address maliban kung nakatakda ang `PI_WEB_TOKEN` — kung hindi, sinumang makaaabot sa naka-bind na address ay makakatingin ng mga session at makapagpapadala ng mga utos sa pi. Para i-override ang proteksyong ito sa pagsubok sa lokal na network, ipasa ang `--insecure`. **Huwag gamitin ang `--insecure` sa Tailscale o sa anumang address na maaabot mula sa labas ng iyong makina.**
>
> Maaaring ipasa ng mga client ang token sa pamamagitan ng `Authorization: Bearer <token>` header, ng `X-Pi-Token` header, o isang beses gamit ang `?token=<token>` (o ang login prompt). Kapag dumating ang token sa query string, nagtatakda ang pi-web ng `pi_token` cookie at nagre-redirect sa parehong URL na tinanggalan ng token, para hindi ito manatili sa address bar o history ng browser. Mas mainam ang header na paraan para sa mga script at automation.

## Gamitin ang Iba Mo Pang Makina

Maaaring ipakita at ituloy ng isang pi-web ang mga pi session sa iba mo pang makina, halimbawa isang desktop at isang home server. Binubuksan mo ang pi-web sa isang makina, at kumokonekta ito sa iba sa pamamagitan ng Tailscale. Pinananatili ng bawat makina ang sarili nitong mga session, repo, tool at model login.

> **Seguridad:** sinumang makagagamit ng pi-web na ito ay makapagpapatakbo ng mga command sa bawat makinang idinagdag mo rito. Idagdag lang ang mga makinang pag-aari mo, panatilihing lihim ang parehong token, at idagdag ang mga ito sa isang pi-web na pinagkakatiwalaan mo gaya ng mismong mga makina. Isang direksyon lang ang access: hindi magagamit ng makinang idinagdag mo ang makinang ito.

**Sa bawat makinang gusto mong idagdag:**

1. I-install ang pi at mag-log in sa isang model provider.
2. I-install ang Tailscale at sumali sa parehong tailnet.
3. I-install ang pi-web. Dapat ay bersyon itong may **Settings → Machines**.
4. Hanapin ang URL nito gamit ang `/pi-web status` at ang token gamit ang `/pi-web token`, parehong mula sa loob ng pi. Gamitin ang `remote:` URL, at huwag isama ang `?token=` at lahat ng kasunod nito. Dapat ay ganito ang itsura: `https://machine.tailnet.ts.net:31415`.

**Sa makinang pagbubuksan mo ng pi-web:**

1. Tiyaking may token din ito. Tumatanggi ang pi-web na magdagdag ng mga makina kapag wala nito. Kung walang ipinapakita ang `/pi-web token`, magtakda gamit ang `/pi-web set-token <token>`, pagkatapos ay patakbuhin ang `/pi-web restart`. Ang pag-restart ay humihinto sa anumang tumatakbong session.
2. Buksan ang **Settings → Machines** at piliin ang **Add machine**.
3. Ilagay ang Tailscale URL at ang token ng kabilang makina, piliin ang **Test connection**, pagkatapos ay i-save.

May button na ng makina ang header ngayon. Nagsisimula ito sa **All machines**, na nagpapakita ng lahat sa iisang lugar:

- Inililista ng sidebar ang mga project at session ng bawat makina, nakagrupo ayon sa makina.
- May **Machine** menu ang **Manage Projects** para piliin kung aling makina ang binabago mo.
- Nahahanap ng Search (`⌘K`) ang mga session sa bawat makina kapag nag-type ka na.

Ipinapakita ng bar sa ibaba ng message box kung gaano karaming CPU at memory ang ginagamit ng makina ng session. Maaari mo itong i-off sa **Settings → Session Display**.

Para makita ang isang makina lang, piliin ito mula sa button sa header. Tinatandaan ng pi-web ang iyong pinili sa browser na ito.

Tumatakbo pa rin ang bawat session sa sarili nitong makina, at ipinapakita ng message box kung alin ito. Ang mga file, git, note, model at MCP server ng session ay pag-aari ng makinang iyon, gayundin ang mga schedule nito. Ang iyong theme, font, wika at tunog ay nananatiling pareho sa lahat. Maaari kang magbukas ng mga session mula sa iba't ibang makina sa magkakaibang tab. Para mapanatiling bukas ang ilang session tab nang sabay-sabay, gamitin ang Tailscale HTTPS URL: sa `http://127.0.0.1`, maaaring tumigil sa pag-load ang ikatlo.

### Mga setting para sa maraming makina

Pinamamahalaan ng **Settings** sa pi-web na binuksan mo ang lahat ng iyong makina.

- **Iisang set para sa lahat ng makina:** theme, font, wika, tunog, notification at kung ano ang ipinapakita ng mga session. Baguhin ito nang isang beses at ilalapat ito sa mga session ng bawat makina.
- **Hiwalay para sa bawat makina:** default na model, mga MCP server, schedule, pamagat ng session at ilan pang opsyon. Pumili ng makina sa itaas ng seksyon, pagkatapos ay baguhin ang mga setting nito. Inililista ng **Schedules** ang lahat ng makina nang sabay-sabay.

Inililista ng page na **Schedules** ang mga schedule ng bawat makina. Ang bawat isa ay tumatakbo sa makinang kinabibilangan nito, at habang tumatakbo lang doon ang pi-web.

Hindi mo mababago ang mga setting ng isang makina habang offline ito. Patuloy na gumagana ang iba.

### Status ng makina

| Status | Ano ang gagawin |
|---|---|
| Ready | Wala |
| Offline | Patuloy na gumagana ang ibang makina. Tiyaking naka-on ang makina, nakakonekta sa Tailscale at pinapatakbo ang pi-web |
| Token rejected | Nagbago na ang token nito. I-edit ang makina at ilagay ang bago |
| Needs a pi-web update | I-update ito mula rito, tingnan sa ibaba |
| pi has no usable model | Mag-log in sa isang model provider sa pi sa makinang iyon |

### I-update ang pi-web sa iyong mga makina

Ipinapakita ng **Settings → Machines** ang bersyon ng bawat makina, kasama ang ginagamit mo. Naghahanap ang **Check for updates** ng bagong release. Ina-update ng **Update** ang isang makina, at ina-update ng **Update all** ang bawat makinang nangangailangan nito. Maaari mong isara ang page habang ginagawa ito.

- Nagre-restart ang pi-web sa bawat makina pagkatapos ng update nito. **Hinihinto nito ang mga session na pinapatakbo ng pi-web doon**, at inililista ng pi-web kung ilan bago ka mag-confirm. Kung may ibang session na magsimula roon bago ang restart, hindi magre-restart ang pi-web: patuloy na tatakbo ang makina sa lumang bersyon, at maaari mo itong i-update ulit sa ibang pagkakataon. Ang mensaheng ipinadala sa mga huling segundo bago ang restart ay maaari pa ring mawala, kaya iwasang magsimula ng trabaho sa isang makina habang nag-a-update ito.
- Inuuna ng **Update all** ang ibang makina at inihuhuli ang ginagamit mo. Kung may pumalya, doon ito titigil at ipapakita kung ano ang nagkaproblema.
- Hindi isinasama ang mga makinang naka-off, tumatanggi sa kanilang token o nagpapatakbo ng development build.
- Kung manual mong pinatakbo ang pi-web sa isang makina, walang makapagpapatakbo ulit nito pagkatapos ng update. Sa ganitong kaso, ini-install ng pi-web ang update at hinihiling sa iyong i-restart ito roon. Hindi ito matukoy ng bersyong beta.45 at mas luma: titigil doon ang pi-web, at kailangan mo itong patakbuhin ulit.

Maaari mo ring hilingin sa pi, halimbawa "update pi-web on all my machines".

Ang pag-alis ng makina ay nagtatanggal lang nito sa listahan; nananatili ang mga session nito kung nasaan ang mga ito. Para bawiin ang access, halimbawa pagkatapos mawalan ng laptop, palitan ang `PI_WEB_TOKEN` sa mga makinang idinagdag dito, pagkatapos ay i-restart ang pi-web sa bawat isa sa mga iyon.

Ang mga token na inilalagay mo ay naka-store sa `~/.pi/agent/pi-web/machines.json`, na ang iyong user lang ang makababasa.

### Headless: isang makinang walang sariling web page

Kung ginagamit mo lang ang isang makina sa pamamagitan ng ibang pi-web, maaari mong i-off ang sarili nitong mga web page. Tinatawag itong headless mode. Ito pa rin ang parehong pi-web: gumagana ang mga session, schedule at setting gaya ng dati, ngunit mula lang sa pi-web kung saan idinagdag ang makina. Walang ipinapakitang page at walang login form ang sariling address ng makina.

Idagdag muna ang makina sa iyong pangunahing pi-web at tiyaking **Ready** ang status nito.

**I-on ito.** Sa makinang dapat walang page:

1. Idagdag ang linyang ito sa `~/.config/pi-web/env`:

   ```
   PI_WEB_HEADLESS=1
   ```

2. Patakbuhin ang `/pi-web restart` sa pi. Hinihinto nito ang mga session na tumatakbo sa makinang iyon.

**I-off ito.** Alisin ang linya, pagkatapos ay patakbuhin ulit ang `/pi-web restart`.

Kung manual mong pinapatakbo ang pi-web, gamitin na lang ang `pi-web --headless`. Kailangan ng token ng headless mode: hindi magsisimula ang pi-web kung wala nito.

> Habang headless ang isang makina at naka-off ang iyong pangunahing pi-web, hindi mo maaabot ang makinang iyon mula sa browser. Magagamit mo pa rin ang pi sa terminal nito.

## Browser Chat

Magbukas ng session page at gamitin ang composer sa ibaba para ituloy ang mismong session na iyon.

- `Enter` para magpadala, `Shift+Enter` para magsingit ng bagong linya
- Direktang mag-paste ng mga larawan sa composer, o pumili gamit ang attach button
- Nasa toolbar ng composer ang model picker at selector ng thinking level — agad na nailalapat ang mga pagbabago sa pinagbabatayang pi worker
- Habang nagtatrabaho ang pi, ang `Enter` ay nag-qu-queue ng mensahe hanggang matapos ang run at ang `Ctrl+Enter` (o `⌘Enter`) ay gumagabay sa kasalukuyang tugon. Sa telepono, i-queue ang mensahe at i-tap ang arrow sa row nito para gumabay. Kinakansela ng stop button ang run
- I-type ang `/` sa simula ng mensahe para sa mga prompt template at skill, o `@` kahit saan para sa path ng file o folder
- Ang bawat aktibong session ay may sariling nakalaang `pi --mode rpc` worker, kaya hindi naghaharangan ang magkakaibang session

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

Awtomatiko itong kino-configure ng installer, nang hindi nangangailangan ng admin
rights: isang `pi-web` entry sa ilalim ng `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`
ang nagpapatakbo ng `~/.config/pi-web/pi-web-start.vbs` sa pag-login, na
nagsisimula sa binary nang nakatago (walang console window) pagkatapos i-load ang
`~/.config/pi-web/env` (`PI_WEB_TOKEN`, `PATH`, ...).

Para pamahalaan ito nang manual:

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Walang service supervision sa Windows: kung mag-crash ang pi-web, mananatili
itong nakahinto hanggang sa susunod na pag-login (awtomatiko itong nire-restart
ng launchd/systemd sa ibang mga platform).

## Pag-troubleshoot

### Gumagana ang isang provider sa terminal, pero wala ang mga model nito sa pi-web

Malamang na kinukuha ng provider ang login nito mula sa variable na itinakda mo sa `~/.zshrc` o `~/.bashrc`. Hindi binabasa ng pi-web na nagsisimula sa pag-login ang mga file na iyon. Ilagay rin ang variable sa `~/.config/pi-web/env`.

Halimbawa, kung nagla-log in ang Claude Code gamit ang `CLAUDE_CODE_OAUTH_TOKEN`:

1. Idagdag ang linyang ito sa `~/.config/pi-web/env`, nang walang `export` at walang mga quote:

   ```
   CLAUDE_CODE_OAUTH_TOKEN=your-token-here
   ```

2. Patakbuhin ang `/pi-web restart` sa pi. Hinihinto nito ang mga session na pinapatakbo ng pi-web.

Lilitaw na ang mga model sa model picker. Kung papalitan mo ang token sa hinaharap, palitan din ito sa file na ito, at mag-restart ulit.

Sa macOS, nangangailangan ito ng bersyong mas bago sa beta.45. Kung manual mong pinapatakbo ang pi-web sa macOS o Linux, hindi nito binabasa ang file na ito: ginagamit nito ang mga variable ng terminal kung saan mo ito pinatakbo.
