# ການຕິດຕັ້ງ ແລະ ການນຳໃຊ້

## ຄຸນສົມບັດ

### ຄວບຄຸມຈາກໄລຍະໄກ

- ສືບຕໍ່ session ໃດກໍໄດ້ຈາກ browser ດ້ວຍຂໍ້ຄວາມ ຫຼື ຮູບພາບທີ່ແນບ
- ຊີ້ນຳການຕອບທີ່ກຳລັງເຮັດວຽກດ້ວຍຂໍ້ຄວາມຕິດຕາມ, ຫຼື ຈັດຄິວຂໍ້ຄວາມໄວ້ສົ່ງເມື່ອມັນສຳເລັດ
- ລາຍການ `/` ສຳລັບ prompt templates ແລະ skills, ການຕື່ມຄຳອັດຕະໂນມັດ `@` ສຳລັບໄຟລ໌ ແລະ ໂຟນເດີໃນໂປຣເຈັກ
- ເລີ່ມ session ໃໝ່ກັບ path ໂປຣເຈັກໃດກໍໄດ້ ໂດຍກົງຈາກ web UI
- ສະຫຼັບ model ແລະ ເລືອກລະດັບການຄິດໄດ້ໃນ browser ແຍກຕາມ session
- ສະຖານະ worker ຂອງແຕ່ລະ session (idle / running / error) ພ້ອມການກູ້ຄືນອັດຕະໂນມັດເມື່ອລົ້ມ
- ຫຼາຍ session ເຮັດວຽກຂະໜານກັນໄດ້ — ເລີ່ມວຽກໃນອັນໜຶ່ງ ແລ້ວເບິ່ງອີກອັນໜຶ່ງ stream
- Schedules ທີ່ແລ່ນ prompt ຕາມເວລາ (`/schedules`), ແຕ່ລະຄັ້ງໃນ session ໃໝ່
- ໜ້າຕ່າງແຊັດ btw ແບບລອຍ ສຳລັບຖາມຄຳຖາມດ່ວນຂ້າງ session
- ກວດເບິ່ງ git diff ທີ່ຍັງບໍ່ທັນ commit, ໃສ່ຄວາມເຫັນຕາມແຖວ, ແລະ ສົ່ງຜົນກວດໃຫ້ pi
- `PI_WEB_TOKEN` ເພື່ອເປີດໃຊ້ໃນ LAN ຢ່າງປອດໄພ — ຕ້ອງມີຕາມຄ່າເລີ່ມຕົ້ນ ສຳລັບການ bind ໃດໆທີ່ລະບຸຊັດເຈນ ແລະ ບໍ່ແມ່ນ loopback

### ການອ່ານ session

- ເລືອກເບິ່ງ session ຕາມໂປຣເຈັກ, ຄົ້ນຫາຕາມຊື່, ແລະ ທ່ອງເບິ່ງ tree ຂໍ້ຄວາມທັງໝົດ
- ປ່ຽນຊື່ session, ແລະ ເກັບເຂົ້າຄັງ ຫຼື ລຶບ session ຫຼື ທັງໂປຣເຈັກ ຈາກ sidebar
- ຕັ້ງຊື່ session ອັດຕະໂນມັດ
- ແຖບ Artifacts ສຳລັບໄຟລ໌ທີ່ agent ຂຽນ ແລະ ບລັອກໂຄດຂະໜາດໃຫຍ່; ບັນທຶກ ແລະ annotations ຢູ່ໃນ sidebar ດຽວກັນ
- ມຸມມອງກິດຈະກຳ: ຄວາມຄິດ ແລະ ການເອີ້ນໃຊ້ tool ແຕ່ລະຊຸດ ຈະເປັນໜຶ່ງແຖວໃນແຊັດ; ກົດເພື່ອເບິ່ງຂັ້ນຕອນ. ປິດໄດ້ທີ່ **Settings → Session Display**
- ອັບເດດສົດແບບເພີ່ມທີລະສ່ວນ ຂະນະທີ່ pi ຍັງເຮັດວຽກຢູ່ (ຜ່ານ fsnotify; ຄວາມໜ່ວງລະດັບ ~ms)
- ໂໝດຕິດຕາມ (follow) ສຳລັບເບິ່ງສ່ວນທ້າຍຂອງ session ທີ່ກຳລັງເຮັດວຽກ
- ລິ້ງເຈາະຈົງໄປຫາຂໍ້ຄວາມແຕ່ລະອັນ
- ການໃຊ້ token, ຄ່າໃຊ້ຈ່າຍ, ແລະ model ຂອງແຕ່ລະ session
- ການແຈ້ງເຕືອນດ້ວຍສຽງ, browser, ແລະ push (ຜ່ານ HTTPS) ເມື່ອຄຳຕອບພ້ອມແລ້ວ
- ດາວໂຫຼດ session ເປັນ JSONL
- ຄຳສັ່ງ pi `/web`, `/remote`, `/refresh`, ແລະ `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) ສຳລັບເປີດ session, QR ສຳລັບໄລຍະໄກ, ຊິງຄ໌ session, ແລະ ຈັດການ server ກັບ token ຂອງມັນ
- `/skill:pi-web` (`pi-web-ctl`) ເພື່ອໃຫ້ session ສັ່ງງານ pi-web ດ້ວຍພາສາທຳມະຊາດ: ສ້າງ, ປ່ຽນຊື່ ແລະ ສົ່ງຂໍ້ຄວາມຫາ session, ເພີ່ມໂປຣເຈັກ, ແລະ ຈັດການ schedules, scratchpad ຂອງໂປຣເຈັກ ແລະ ການຕັ້ງຄ່າ

## ສິ່ງທີ່ຕ້ອງມີ

- [Go](https://go.dev) 1.25+ (ສະເພາະການ build ຈາກ source)
- `pi` ຢູ່ໃນ `PATH` ຂອງທ່ານ ສຳລັບແຊັດໃນ browser/ການສະຫຼັບ model
- ທາງເລືອກ: `gh` ເພື່ອສະແດງ ແລະ ເປີດ pull requests
- ເທິງ Windows: pi ຕ້ອງການ bash shell ສຳລັບ shell tool ຂອງມັນ — [Git for Windows](https://git-scm.com/download/win) ກໍພຽງພໍ (ເບິ່ງເອກະສານ Windows ຂອງ pi)

## ການຕິດຕັ້ງ

### Pi package (ແນະນຳ)

```bash
pi install npm:@ygncode/pi-web@beta
```

ຄຳສັ່ງດຽວນີ້:
- ຕິດຕັ້ງ npm pi package ໄວ້ໃນໄດເຣັກທໍຣີ package ຂອງ pi
- ແລ່ນສະຄຣິບ `postinstall` ຂອງ package (`install.sh`, ຫຼື `install.ps1` ເທິງ Windows)
- ດາວໂຫຼດ binary ຂອງ pi-web ທີ່ກົງກັບເວີຊັນ package ແລະ ແພລດຟອມຂອງທ່ານ ຈາກ GitHub Releases
- ຕິດຕັ້ງມັນໄວ້ທີ່ `~/.pi/agent/bin/pi-web` (`pi-web.exe` ເທິງ Windows)
- ຕັ້ງຄ່າໃຫ້ເລີ່ມອັດຕະໂນມັດເມື່ອ login (launchd ເທິງ macOS, systemd ເທິງ Linux, launcher ແບບ Run-key ເທິງ Windows)
- ລົງທະບຽນຄຳສັ່ງ pi `/web`, `/remote`, `/refresh`, ແລະ `/pi-web` (ແລ່ນ `/pi-web help` ເພື່ອເບິ່ງຄຳສັ່ງຍ່ອຍ, ລວມທັງ `token` ແລະ `set-token`)

ການຕັ້ງຊື່ session ອັດຕະໂນມັດແມ່ນມີຢູ່ໃນຕົວ pi-web (ບໍ່ແມ່ນຢູ່ໃນ extension) ແລະ ຕັ້ງຄ່າໄດ້ທີ່ໜ້າ `/settings`. ມັນເປີດໃຊ້ຕາມຄ່າເລີ່ມຕົ້ນ: pi-web ຕັ້ງຊື່ session ອັດຕະໂນມັດໂດຍໃຊ້ຫຼັກການຄັດເລືອກຄຳທີ່ມີຢູ່ໃນຕົວ ເຊິ່ງບໍ່ເສຍຄ່າ (ບໍ່ໃຊ້ AI), ແລະ ຕັ້ງຊື່ໃໝ່ທຸກຄັ້ງທີ່ມີຂໍ້ຄວາມໃໝ່. ທ່ານສາມາດປ່ຽນເປັນຕັ້ງຊື່ຄັ້ງດຽວຕໍ່ session, ແລະ/ຫຼື ເລືອກ model ໃຫ້ຂຽນຊື່ທີ່ສະຫຼາດກວ່າແທນຫຼັກການດັ່ງກ່າວ.

ເທິງ Linux, ການເລີ່ມອັດຕະໂນມັດຖືກຕັ້ງຄ່າເປັນ systemd service ລະດັບຜູ້ໃຊ້ ທີ່ `~/.config/systemd/user/pi-web.service`. ຕົວຕິດຕັ້ງຈະຂຽນ `ExecStart` ຂອງມັນໃໝ່ໃຫ້ຊີ້ໄປທີ່ path ຂອງ binary ທີ່ຕິດຕັ້ງຈິງ. ຖ້າມີ Tailscale ຕອນເຮັດວຽກ, pi-web ຈະເຜີຍແຜ່ server ໃນ localhost ດ້ວຍ Tailscale Serve HTTPS. ຖ້າໃຊ້ systemd ລະດັບຜູ້ໃຊ້ບໍ່ໄດ້, ໃຫ້ແລ່ນເອງດ້ວຍ `~/.pi/agent/bin/pi-web -o`.

ເພື່ອຕິດຕັ້ງສະເພາະໂປຣເຈັກໃດໜຶ່ງ (ແບ່ງປັນກັບທີມຂອງທ່ານຜ່ານ `.pi/settings.json`):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

ຈາກນັ້ນ restart pi (ຫຼື ແລ່ນ `/reload`), ແລ້ວໃຊ້ `/web`, `/pi-web`, `/remote`, `/refresh`. ຈັດການ access token ຂອງທ່ານດ້ວຍ `/pi-web token` ແລະ `/pi-web set-token`.

ຖ້າ npm ຢຸດດ້ວຍ `ENOTEMPTY` ຂະນະປ່ຽນຊື່ `@ygncode/pi-web`, ໃຫ້ລຶບໄດເຣັກທໍຣີສຳຮອງທີ່ເຊື່ອງໄວ້ ແລະ ຄ້າງຢູ່ຂອງ npm ອອກ ແລ້ວຕິດຕັ້ງ beta channel ຄືນໃໝ່:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### ຕິດຕັ້ງດ່ວນ (ບໍ່ຕ້ອງມີເຄື່ອງມື build)

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

ຄຳສັ່ງນີ້ຈະດາວໂຫຼດ binary ຂອງ pi-web ລຸ້ນລ່າສຸດ, ຕິດຕັ້ງໄວ້ທີ່ `/usr/local/bin` (`~/.pi/agent/bin` ເທິງ Windows), ແລະ ຕັ້ງຄ່າໃຫ້ເລີ່ມອັດຕະໂນມັດເມື່ອ login. ບໍ່ຕ້ອງມີ Go, Node, ຫຼື pi.

### ດາວໂຫຼດ binary

Binary ທີ່ build ໄວ້ແລ້ວ ແນບຢູ່ກັບ [GitHub Release](https://github.com/ygncode/pi-web/releases) ແຕ່ລະອັນ.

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

ຈາກນັ້ນຍ້າຍມັນໄປໄວ້ໃນ PATH ຂອງທ່ານ:

```bash
cp pi-web ~/.pi/agent/bin/
# or system-wide:
sudo cp pi-web /usr/local/bin/
```

### Build ຈາກ source

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build   # builds the Vite bundle, then embeds it into the Go binary

# optional: put it on PATH
cp pi-web ~/.pi/agent/bin/
```

bundle ຂອງ frontend ຖືກຝັງໂດຍ `web/assets_embed.go`, ດັ່ງນັ້ນ `go build` ຕ້ອງການໃຫ້ມີ
`web/dist` ກ່ອນ. `make build` ເຮັດທັງສອງຂັ້ນຕອນຕາມລຳດັບ; ຖ້າທ່ານ build
ດ້ວຍຕົນເອງ, ໃຫ້ແລ່ນ `npm --prefix web install && npm --prefix web run build` ກ່ອນ
`go build ./cmd/pi-web`.

### ພັດທະນາຄຽງຄູ່ກັບ instance ທີ່ຕິດຕັ້ງໄວ້

ປ່ອຍໃຫ້ instance ທີ່ຕິດຕັ້ງໄວ້ເຮັດວຽກຢູ່ port `31415`, ແລ້ວເລີ່ມ source
checkout ໃນໂໝດພັດທະນາ:

```bash
make dev
```

ເປີດ `http://127.0.0.1:31416`. `make dev` ຈະຕັ້ງຄ່າ environment ພັດທະນາພາຍໃນ
`PI_WEB_DEV=1`, ດັ່ງນັ້ນ source checkout ຈະໃຊ້ session, ການຕັ້ງຄ່າ ແລະ ຂໍ້ມູນ
SQLite ຮ່ວມກັບ instance ທີ່ຕິດຕັ້ງໄວ້ ໂດຍແຍກ runtime lock ແລະ ໄຟລ໌ state
ສຳລັບການພັດທະນາຕ່າງຫາກ. Instance ປົກກະຕິທີ່ຕິດຕັ້ງໄວ້ ແລະ ທີ່ເປີດດ້ວຍຕົນເອງ
ບໍ່ມີການປ່ຽນແປງ ແລະ ຍັງຄົງພຶດຕິກຳ single-instance ແບບເດີມ.

ເພື່ອປ້ອງກັນວຽກອັດຕະໂນມັດຊ້ຳກັນ, ໂໝດພັດທະນາຈະບໍ່ແລ່ນ
schedule loop, ຕົວລະບາຍຄິວແຊັດ, ການຕັ້ງຊື່ອັດຕະໂນມັດ ຫຼື push notifications. ຄຳຂໍ
ໂດຍກົງທີ່ສົ່ງຜ່ານ UI ພັດທະນາຍັງໃຊ້ໄດ້. ຢ່າສັ່ງງານ session ແຊັດດຽວກັນ
ຈາກທັງສອງ instance ພ້ອມກັນ; ແຕ່ລະ process ມີຕົວຈັດການ RPC worker
ຂອງຕົນເອງ.

`make dev` ຕ້ອງການ [Air](https://github.com/air-verse/air) ສຳລັບ Go hot reload:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` ເປັນກົນໄກສຳລັບການພັດທະນາ, ບໍ່ແມ່ນໂໝດ multi-instance
ທີ່ຮອງຮັບສຳລັບ production.

## ການຖອນການຕິດຕັ້ງ

```bash
pi remove npm:@ygncode/pi-web@beta
```

ຄຳສັ່ງນີ້ຈະແລ່ນສະຄຣິບ `preuninstall` ຂອງ package (`uninstall.sh`, ຫຼື `uninstall.ps1`
ເທິງ Windows), ເຊິ່ງຈະຢຸດ instance ທີ່ກຳລັງເຮັດວຽກ ແລະ ລຶບ:

- binary ຂອງ pi-web (`~/.pi/agent/bin/pi-web`, ຫຼື `/usr/local/bin/pi-web` ສຳລັບການຕິດຕັ້ງແບບ standalone)
- ໄຟລ໌ເວີຊັນ (`~/.pi/agent/pi-web-version`)
- ໄຟລ໌ state ຕອນເຮັດວຽກ (`~/.pi/agent/pi-web/pi-web-state.json`)
- ການຕັ້ງຄ່າເລີ່ມອັດຕະໂນມັດ (launchd plist ເທິງ macOS, systemd user service ເທິງ Linux, ລາຍການ Run-key + ສະຄຣິບ launcher ເທິງ Windows)

ຂໍ້ມູນຂອງທ່ານຍັງຖືກເກັບໄວ້ ເພື່ອໃຫ້ການຕິດຕັ້ງຄືນໃນພາຍຫຼັງ ສືບຕໍ່ຈາກບ່ອນເດີມໄດ້:
`~/.pi/agent/pi-web.sqlite`, ໄຟລ໌ session ຂອງທ່ານພາຍໃຕ້ `~/.pi/agent/sessions/`,
ແລະ `~/.config/pi-web/env` (ລວມທັງ `PI_WEB_TOKEN`). ໃຫ້ລຶບສິ່ງເຫຼົ່ານັ້ນດ້ວຍຕົນເອງ ຖ້າທ່ານຕ້ອງການເລີ່ມໃໝ່ໝົດ.

## ການນຳໃຊ້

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

ຕາມຄ່າເລີ່ມຕົ້ນ, pi-web bind ກັບ `127.0.0.1`. ຖ້າ Tailscale ກຳລັງເຮັດວຽກພ້ອມ MagicDNS **ແລະ ໄດ້ຕັ້ງ `PI_WEB_TOKEN` ໄວ້**, pi-web ຈະແລ່ນ `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` ນຳ ແລະ ພິມ URL HTTPS ຂອງ tailnet ອອກມາ. ຖ້າບໍ່ມີ token, pi-web ຈະຢູ່ແຕ່ໃນ loopback ແລະ ຂ້າມ Tailscale Serve, ດັ່ງນັ້ນເຄື່ອງອື່ນໃນ tailnet ຈະເຂົ້າຫາ agent ໂດຍບໍ່ຢືນຢັນຕົວຕົນບໍ່ໄດ້. ການ bind ໃດໆທີ່ລະບຸຊັດເຈນ ແລະ ບໍ່ແມ່ນ loopback ກໍຕ້ອງຕັ້ງ `PI_WEB_TOKEN` ເຊັ່ນກັນ; ໃຫ້ໃສ່ `--insecure` ເພື່ອຂ້າມຂໍ້ກຳນົດນີ້ສຳລັບການທົດສອບໃນເຄື່ອງ/ເຄືອຂ່າຍທ້ອງຖິ່ນ.

## ການເຂົ້າໃຊ້ຈາກໄລຍະໄກ

ປ່ອຍໃຫ້ pi-web ຮັບການເຊື່ອມຕໍ່ຢູ່ໃນເຄື່ອງ, ແລ້ວໃຊ້ URL HTTPS ຂອງ Tailscale ທີ່ພິມອອກມາ ຈາກໂທລະສັບ ຫຼື ແລັບທັອບຂອງທ່ານໃນ tailnet.

ເທິງ macOS, ຕິດຕັ້ງ ແລະ ເປີດ Tailscale ດ້ວຍຕົນເອງ, ອະນຸມັດການຂໍສິດຜູ້ດູແລລະບົບ, ແລະ ເຂົ້າສູ່ລະບົບ. ຈາກນັ້ນແລ່ນ `/pi-web restart`, ຕາມດ້ວຍ `/remote`.

ເທິງ Linux, ໃຫ້ອະນຸຍາດຜູ້ໃຊ້ຂອງທ່ານຈັດການ Tailscale ກ່ອນຕິດຕັ້ງ/ແລ່ນ pi-web, ບໍ່ດັ່ງນັ້ນ `tailscale serve` ອາດຕ້ອງການ sudo ແລະ ການເລີ່ມອັດຕະໂນມັດອາດລົ້ມເຫຼວ:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> ຕາມຄ່າເລີ່ມຕົ້ນ, pi-web ປະຕິເສດການ bind ກັບທີ່ຢູ່ທີ່ບໍ່ແມ່ນ loopback ເວັ້ນແຕ່ຈະຕັ້ງ `PI_WEB_TOKEN` ໄວ້ — ບໍ່ດັ່ງນັ້ນ ໃຜກໍຕາມທີ່ເຂົ້າຫາທີ່ຢູ່ນັ້ນໄດ້ ຈະສາມາດເບິ່ງ session ແລະ ສົ່ງຄຳສັ່ງໃຫ້ pi ໄດ້. ເພື່ອຂ້າມການປ້ອງກັນນີ້ສຳລັບການທົດສອບໃນເຄືອຂ່າຍທ້ອງຖິ່ນ, ໃຫ້ໃສ່ `--insecure`. **ຢ່າໃຊ້ `--insecure` ກັບ Tailscale ຫຼື ທີ່ຢູ່ໃດໆທີ່ເຂົ້າຫາໄດ້ຈາກພາຍນອກເຄື່ອງຂອງທ່ານ.**
>
> Client ສາມາດສົ່ງ token ຜ່ານ header `Authorization: Bearer <token>`, header `X-Pi-Token`, ຫຼື ຄັ້ງດຽວຜ່ານ `?token=<token>` (ຫຼື ໜ້າຂໍ login). ເມື່ອ token ມາທາງ query string, pi-web ຈະຕັ້ງ cookie `pi_token` ແລະ redirect ໄປ URL ເດີມໂດຍຕັດ token ອອກ, ເພື່ອບໍ່ໃຫ້ມັນຄ້າງຢູ່ໃນແຖບທີ່ຢູ່ ຫຼື ປະຫວັດ browser. ສຳລັບສະຄຣິບ ແລະ ລະບົບອັດຕະໂນມັດ ຄວນໃຊ້ແບບ header.

## ໃຊ້ເຄື່ອງອື່ນໆຂອງທ່ານ

pi-web ອັນດຽວສາມາດສະແດງ ແລະ ສືບຕໍ່ session ຂອງ pi ໃນເຄື່ອງອື່ນໆຂອງທ່ານໄດ້, ຕົວຢ່າງ ຄອມພິວເຕີຕັ້ງໂຕະ ແລະ server ຢູ່ເຮືອນ. ທ່ານເປີດ pi-web ໃນເຄື່ອງໜຶ່ງ, ແລ້ວມັນຈະເຊື່ອມຕໍ່ຫາເຄື່ອງອື່ນຜ່ານ Tailscale. ແຕ່ລະເຄື່ອງຍັງຄົງມີ session, repo, ເຄື່ອງມື ແລະ ການ login model ຂອງຕົນເອງ.

> **ຄວາມປອດໄພ:** ໃຜກໍຕາມທີ່ໃຊ້ pi-web ນີ້ໄດ້ ສາມາດແລ່ນຄຳສັ່ງໃນທຸກເຄື່ອງທີ່ທ່ານເພີ່ມເຂົ້າໃນມັນ. ເພີ່ມສະເພາະເຄື່ອງທີ່ທ່ານເປັນເຈົ້າຂອງ, ຮັກສາ token ທັງສອງໄວ້ເປັນຄວາມລັບ, ແລະ ເພີ່ມເຂົ້າໃນ pi-web ທີ່ທ່ານໄວ້ໃຈເທົ່າກັບຕົວເຄື່ອງເຫຼົ່ານັ້ນ. ການເຂົ້າໃຊ້ເປັນແບບທາງດຽວ: ເຄື່ອງທີ່ທ່ານເພີ່ມເຂົ້າມາ ຈະໃຊ້ເຄື່ອງນີ້ບໍ່ໄດ້.

**ໃນແຕ່ລະເຄື່ອງທີ່ທ່ານຕ້ອງການເພີ່ມ:**

1. ຕິດຕັ້ງ pi ແລະ login ເຂົ້າ provider ຂອງ model.
2. ຕິດຕັ້ງ Tailscale ແລະ ເຂົ້າຮ່ວມ tailnet ດຽວກັນ.
3. ຕິດຕັ້ງ pi-web. ຕ້ອງເປັນເວີຊັນທີ່ມີ **Settings → Machines**.
4. ຊອກຫາ URL ຂອງມັນດ້ວຍ `/pi-web status` ແລະ token ດ້ວຍ `/pi-web token`, ທັງສອງແລ່ນຈາກພາຍໃນ pi. ໃຊ້ URL `remote:`, ແລະ ຕັດ `?token=` ແລະ ທຸກຢ່າງທີ່ຢູ່ຫຼັງມັນອອກ. ມັນຄວນມີລັກສະນະຄື `https://machine.tailnet.ts.net:31415`.

**ໃນເຄື່ອງທີ່ທ່ານເປີດ pi-web:**

1. ກວດໃຫ້ແນ່ໃຈວ່າເຄື່ອງນີ້ກໍມີ token ເຊັ່ນກັນ. pi-web ຈະບໍ່ຍອມເພີ່ມເຄື່ອງຖ້າບໍ່ມີ token. ຖ້າ `/pi-web token` ບໍ່ສະແດງ token, ໃຫ້ຕັ້ງດ້ວຍ `/pi-web set-token <token>`, ແລ້ວແລ່ນ `/pi-web restart`. ການ restart ຈະຢຸດ session ທີ່ກຳລັງເຮັດວຽກຢູ່.
2. ເປີດ **Settings → Machines** ແລະ ເລືອກ **Add machine**.
3. ໃສ່ URL ຂອງ Tailscale ແລະ token ຂອງເຄື່ອງອື່ນ, ເລືອກ **Test connection**, ແລ້ວບັນທຶກ.

ຕອນນີ້ header ຈະມີປຸ່ມເລືອກເຄື່ອງ. ມັນເລີ່ມຕົ້ນທີ່ **All machines**, ເຊິ່ງສະແດງທຸກຢ່າງໃນບ່ອນດຽວ:

- sidebar ສະແດງໂປຣເຈັກ ແລະ session ຂອງທຸກເຄື່ອງ, ຈັດກຸ່ມຕາມເຄື່ອງ.
- **Manage Projects** ມີເມນູ **Machine** ເພື່ອເລືອກວ່າທ່ານກຳລັງປ່ຽນແປງເຄື່ອງໃດ.
- ການຄົ້ນຫາ (`⌘K`) ຈະຊອກຫາ session ໃນທຸກເຄື່ອງເມື່ອທ່ານພິມ.

ແຖບຢູ່ລຸ່ມກ່ອງຂໍ້ຄວາມ ສະແດງວ່າເຄື່ອງຂອງ session ນັ້ນກຳລັງໃຊ້ CPU ແລະ ໜ່ວຍຄວາມຈຳເທົ່າໃດ. ທ່ານປິດໄດ້ທີ່ **Settings → Session Display**.

ເພື່ອເບິ່ງເທື່ອລະເຄື່ອງ, ໃຫ້ເລືອກເຄື່ອງຈາກປຸ່ມໃນ header. pi-web ຈະຈື່ການເລືອກຂອງທ່ານໄວ້ໃນ browser ນີ້.

ແຕ່ລະ session ຍັງຄົງເຮັດວຽກໃນເຄື່ອງຂອງມັນເອງ, ແລະ ກ່ອງຂໍ້ຄວາມຈະສະແດງວ່າເປັນເຄື່ອງໃດ. ໄຟລ໌, git, ບັນທຶກ, model ແລະ MCP servers ຂອງ session ແມ່ນເປັນຂອງເຄື່ອງນັ້ນ, ລວມທັງ schedules ຂອງມັນນຳ. ຮູບແບບສີ, ຟອນ, ພາສາ ແລະ ສຽງຂອງທ່ານ ຈະຄືກັນໃນທຸກເຄື່ອງ. ທ່ານສາມາດເປີດ session ຈາກເຄື່ອງຕ່າງກັນໃນແຖບຕ່າງກັນໄດ້. ເພື່ອເປີດຫຼາຍແຖບ session ພ້ອມກັນ, ໃຫ້ໃຊ້ URL HTTPS ຂອງ Tailscale: ຖ້າໃຊ້ຜ່ານ `http://127.0.0.1` ແຖບທີສາມອາດໂຫຼດບໍ່ໄດ້.

### ການຕັ້ງຄ່າສຳລັບຫຼາຍເຄື່ອງ

**Settings** ໃນ pi-web ທີ່ທ່ານເປີດ ຈັດການໄດ້ທຸກເຄື່ອງຂອງທ່ານ.

- **ຊຸດດຽວສຳລັບທຸກເຄື່ອງ:** ຮູບແບບສີ, ຟອນ, ພາສາ, ສຽງ, ການແຈ້ງເຕືອນ ແລະ ສິ່ງທີ່ session ສະແດງ. ປ່ຽນຄັ້ງດຽວ ແລ້ວມີຜົນກັບ session ຂອງທຸກເຄື່ອງ.
- **ແຍກສຳລັບແຕ່ລະເຄື່ອງ:** model ເລີ່ມຕົ້ນ, MCP servers, schedules, ຊື່ session ແລະ ຕົວເລືອກອື່ນໆອີກຈຳນວນໜຶ່ງ. ເລືອກເຄື່ອງຢູ່ດ້ານເທິງຂອງໝວດ, ແລ້ວປ່ຽນການຕັ້ງຄ່າຂອງມັນ. **Schedules** ສະແດງລາຍການຂອງທຸກເຄື່ອງພ້ອມກັນ.

ໜ້າ **Schedules** ສະແດງ schedules ຂອງທຸກເຄື່ອງ. ແຕ່ລະອັນແລ່ນໃນເຄື່ອງທີ່ມັນສັງກັດ, ແລະ ສະເພາະເວລາທີ່ pi-web ກຳລັງເຮັດວຽກຢູ່ໃນເຄື່ອງນັ້ນ.

ທ່ານປ່ຽນການຕັ້ງຄ່າຂອງເຄື່ອງທີ່ອອບລາຍຢູ່ບໍ່ໄດ້. ເຄື່ອງອື່ນຍັງເຮັດວຽກຕໍ່ໄປ.

### ສະຖານະຂອງເຄື່ອງ

| ສະຖານະ | ຕ້ອງເຮັດຫຍັງ |
|---|---|
| Ready | ບໍ່ຕ້ອງເຮັດຫຍັງ |
| Offline | ເຄື່ອງອື່ນຍັງເຮັດວຽກຕໍ່ໄປ. ກວດວ່າເຄື່ອງເປີດຢູ່, ເຊື່ອມຕໍ່ Tailscale ແລະ ກຳລັງແລ່ນ pi-web |
| Token rejected | token ຂອງມັນປ່ຽນແລ້ວ. ແກ້ໄຂເຄື່ອງນັ້ນ ແລະ ໃສ່ token ໃໝ່ |
| Needs a pi-web update | ອັບເດດຈາກທີ່ນີ້, ເບິ່ງຂ້າງລຸ່ມ |
| pi has no usable model | login ເຂົ້າ provider ຂອງ model ໃນ pi ເທິງເຄື່ອງນັ້ນ |

### ອັບເດດ pi-web ໃນເຄື່ອງຂອງທ່ານ

**Settings → Machines** ສະແດງເວີຊັນຂອງທຸກເຄື່ອງ, ລວມທັງເຄື່ອງທີ່ທ່ານກຳລັງໃຊ້. **Check for updates** ຊອກຫາລຸ້ນໃໝ່. **Update** ອັບເດດເຄື່ອງດຽວ, ແລະ **Update all** ອັບເດດທຸກເຄື່ອງທີ່ຕ້ອງການ. ໃນລະຫວ່າງນັ້ນທ່ານປິດໜ້ານີ້ໄດ້.

- pi-web ຈະ restart ໃນແຕ່ລະເຄື່ອງຫຼັງຈາກອັບເດດ. **ການນີ້ຈະຢຸດ session ທີ່ pi-web ກຳລັງແລ່ນຢູ່ໃນເຄື່ອງນັ້ນ**, ແລະ pi-web ຈະບອກຈຳນວນກ່ອນທີ່ທ່ານຈະຢືນຢັນ. ຖ້າມີ session ອື່ນເລີ່ມໃນເຄື່ອງນັ້ນກ່ອນການ restart, pi-web ຈະບໍ່ restart: ເຄື່ອງນັ້ນຈະແລ່ນເວີຊັນເກົ່າຕໍ່ໄປ, ແລະ ທ່ານອັບເດດໃໝ່ພາຍຫຼັງໄດ້. ຂໍ້ຄວາມທີ່ສົ່ງໃນວິນາທີສຸດທ້າຍກ່ອນການ restart ຍັງອາດສູນຫາຍໄດ້, ດັ່ງນັ້ນຄວນຫຼີກລ່ຽງການເລີ່ມວຽກໃນເຄື່ອງທີ່ກຳລັງອັບເດດ.
- **Update all** ອັບເດດເຄື່ອງອື່ນກ່ອນ ແລະ ເຄື່ອງທີ່ທ່ານກຳລັງໃຊ້ເປັນອັນສຸດທ້າຍ. ຖ້າເຄື່ອງໜຶ່ງລົ້ມເຫຼວ, ມັນຈະຢຸດຢູ່ບ່ອນນັ້ນ ແລະ ສະແດງວ່າມີຫຍັງຜິດພາດ.
- ເຄື່ອງທີ່ປິດຢູ່, ປະຕິເສດ token ຂອງຕົນ ຫຼື ແລ່ນ build ສຳລັບການພັດທະນາ ຈະຖືກຂ້າມໄປ.
- ຖ້າທ່ານເປີດ pi-web ດ້ວຍຕົນເອງໃນເຄື່ອງໃດໜຶ່ງ, ຈະບໍ່ມີຫຍັງເປີດມັນຄືນໄດ້ຫຼັງການອັບເດດ. pi-web ຈະຕິດຕັ້ງການອັບເດດ ແລ້ວຂໍໃຫ້ທ່ານ restart ມັນໃນເຄື່ອງນັ້ນ. ເວີຊັນ beta.45 ແລະ ເກົ່າກວ່ານັ້ນ ກວດຫາກໍລະນີນີ້ບໍ່ໄດ້: pi-web ຈະຢຸດຢູ່ເຄື່ອງນັ້ນ, ແລະ ທ່ານຕ້ອງເປີດມັນຄືນເອງ.

ທ່ານສາມາດສັ່ງ pi ກໍໄດ້, ຕົວຢ່າງ "update pi-web on all my machines".

ການເອົາເຄື່ອງອອກ ພຽງແຕ່ຖອດມັນອອກຈາກລາຍການ; session ຂອງມັນຍັງຢູ່ບ່ອນເດີມ. ເພື່ອຖອນສິດເຂົ້າໃຊ້, ຕົວຢ່າງຫຼັງຈາກແລັບທັອບເສຍ, ໃຫ້ປ່ຽນ `PI_WEB_TOKEN` ໃນເຄື່ອງທີ່ເຄີຍຖືກເພີ່ມເຂົ້າໃນມັນ, ແລ້ວ restart pi-web ໃນແຕ່ລະເຄື່ອງ.

token ທີ່ທ່ານໃສ່ ຖືກເກັບໄວ້ໃນ `~/.pi/agent/pi-web/machines.json`, ເຊິ່ງອ່ານໄດ້ສະເພາະຜູ້ໃຊ້ຂອງທ່ານ.

### Headless: ເຄື່ອງທີ່ບໍ່ມີໜ້າເວັບຂອງຕົນເອງ

ຖ້າທ່ານໃຊ້ເຄື່ອງໃດໜຶ່ງຜ່ານ pi-web ອື່ນເທົ່ານັ້ນ, ທ່ານປິດໜ້າເວັບຂອງເຄື່ອງນັ້ນເອງໄດ້. ອັນນີ້ເອີ້ນວ່າໂໝດ headless. ມັນກໍແມ່ນ pi-web ອັນເດີມ: session, schedules ແລະ ການຕັ້ງຄ່າ ເຮັດວຽກຄືເກົ່າ, ແຕ່ໃຊ້ໄດ້ສະເພາະຈາກ pi-web ທີ່ເຄື່ອງນັ້ນຖືກເພີ່ມເຂົ້າ. ທີ່ຢູ່ຂອງເຄື່ອງນັ້ນເອງ ຈະບໍ່ສະແດງໜ້າໃດໆ ແລະ ບໍ່ມີແບບຟອມ login.

ໃຫ້ເພີ່ມເຄື່ອງເຂົ້າໃນ pi-web ຫຼັກຂອງທ່ານກ່ອນ ແລະ ກວດວ່າສະຖານະຂອງມັນເປັນ **Ready**.

**ການເປີດໃຊ້.** ໃນເຄື່ອງທີ່ບໍ່ຄວນມີໜ້າເວັບ:

1. ເພີ່ມແຖວນີ້ໃສ່ `~/.config/pi-web/env`:

   ```
   PI_WEB_HEADLESS=1
   ```

2. ແລ່ນ `/pi-web restart` ໃນ pi. ການນີ້ຈະຢຸດ session ທີ່ກຳລັງເຮັດວຽກໃນເຄື່ອງນັ້ນ.

**ການປິດ.** ລຶບແຖວນັ້ນອອກ, ແລ້ວແລ່ນ `/pi-web restart` ອີກຄັ້ງ.

ຖ້າທ່ານເປີດ pi-web ດ້ວຍຕົນເອງ, ໃຫ້ໃຊ້ `pi-web --headless` ແທນ. ໂໝດ headless ຕ້ອງການ token: pi-web ຈະບໍ່ເລີ່ມຖ້າບໍ່ມີ token.

> ຂະນະທີ່ເຄື່ອງໃດໜຶ່ງເປັນ headless ແລະ pi-web ຫຼັກຂອງທ່ານປິດຢູ່, ທ່ານຈະເຂົ້າຫາເຄື່ອງນັ້ນຈາກ browser ບໍ່ໄດ້. ທ່ານຍັງໃຊ້ pi ໃນ terminal ຂອງມັນໄດ້.

## ແຊັດໃນ Browser

ເປີດໜ້າ session ແລ້ວໃຊ້ຊ່ອງຂຽນຂໍ້ຄວາມຢູ່ດ້ານລຸ່ມ ເພື່ອສືບຕໍ່ session ນັ້ນໂດຍກົງ.

- `Enter` ສົ່ງ, `Shift+Enter` ຂຶ້ນແຖວໃໝ່
- ວາງຮູບພາບໃສ່ຊ່ອງຂຽນໂດຍກົງ, ຫຼື ເລືອກດ້ວຍປຸ່ມແນບ
- ຕົວເລືອກ model ແລະ ຕົວເລືອກລະດັບການຄິດ ຢູ່ໃນ toolbar ຂອງຊ່ອງຂຽນ — ການປ່ຽນແປງມີຜົນກັບ pi worker ທີ່ຢູ່ເບື້ອງຫຼັງທັນທີ
- ຂະນະທີ່ pi ກຳລັງເຮັດວຽກ, `Enter` ຈັດຄິວຂໍ້ຄວາມໄວ້ຈົນກວ່າການແລ່ນຈະຈົບ ແລະ `Ctrl+Enter` (ຫຼື `⌘Enter`) ຊີ້ນຳການຕອບປັດຈຸບັນ. ໃນໂທລະສັບ, ໃຫ້ຈັດຄິວຂໍ້ຄວາມ ແລ້ວແຕະລູກສອນໃນແຖວຂອງມັນເພື່ອຊີ້ນຳ. ປຸ່ມຢຸດຈະຍົກເລີກການແລ່ນ
- ພິມ `/` ຢູ່ຕົ້ນຂໍ້ຄວາມ ສຳລັບ prompt templates ແລະ skills, ຫຼື `@` ຢູ່ບ່ອນໃດກໍໄດ້ ສຳລັບ path ຂອງໄຟລ໌ ຫຼື ໂຟນເດີ
- ແຕ່ລະ session ທີ່ເຮັດວຽກຢູ່ ມີ worker `pi --mode rpc` ຂອງຕົນເອງ, ດັ່ງນັ້ນ session ຕ່າງກັນຈະບໍ່ກີດຂວາງກັນ

## ເລີ່ມອັດຕະໂນມັດເມື່ອ Login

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

> ເພື່ອໃຫ້ service ເລີ່ມຕອນເປີດເຄື່ອງ (ກ່ອນ login), ໃຫ້ໃຊ້ system service ແທນ:
> ຄັດລອກ `init/pi-web.service` ໄປທີ່ `/etc/systemd/system/` ແລະ ໃຊ້ `sudo systemctl`.

### Windows

ຕົວຕິດຕັ້ງຈະຕັ້ງຄ່າອັນນີ້ໃຫ້ອັດຕະໂນມັດ, ໂດຍບໍ່ຕ້ອງໃຊ້ສິດ admin: ລາຍການ
`pi-web` ພາຍໃຕ້ `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`
ຈະເປີດ `~/.config/pi-web/pi-web-start.vbs` ຕອນ login, ເຊິ່ງຈະເລີ່ມ binary
ແບບເຊື່ອງໄວ້ (ບໍ່ມີໜ້າຕ່າງ console) ຫຼັງຈາກໂຫຼດ `~/.config/pi-web/env`
(`PI_WEB_TOKEN`, `PATH`, ...).

ເພື່ອຈັດການດ້ວຍຕົນເອງ:

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

ເທິງ Windows ບໍ່ມີການຄວບຄຸມດູແລ service: ຖ້າ pi-web ລົ້ມ ມັນຈະບໍ່ເຮັດວຽກ
ຈົນກວ່າຈະ login ຄັ້ງຕໍ່ໄປ (ໃນແພລດຟອມອື່ນ launchd/systemd ຈະ restart ມັນ
ອັດຕະໂນມັດ).

## ການແກ້ໄຂບັນຫາ

### Provider ໃຊ້ໄດ້ໃນ terminal, ແຕ່ model ຂອງມັນບໍ່ປາກົດໃນ pi-web

provider ນັ້ນອາດໄດ້ຂໍ້ມູນ login ຈາກຕົວແປທີ່ທ່ານຕັ້ງໄວ້ໃນ `~/.zshrc` ຫຼື `~/.bashrc`. pi-web ທີ່ເລີ່ມຕອນ login ບໍ່ໄດ້ອ່ານໄຟລ໌ເຫຼົ່ານັ້ນ. ໃຫ້ໃສ່ຕົວແປນັ້ນໄວ້ໃນ `~/.config/pi-web/env` ນຳ.

ຕົວຢ່າງ, ຖ້າ Claude Code login ດ້ວຍ `CLAUDE_CODE_OAUTH_TOKEN`:

1. ເພີ່ມແຖວນີ້ໃສ່ `~/.config/pi-web/env`, ໂດຍບໍ່ມີ `export` ແລະ ບໍ່ມີເຄື່ອງໝາຍຄຳເວົ້າ:

   ```
   CLAUDE_CODE_OAUTH_TOKEN=your-token-here
   ```

2. ແລ່ນ `/pi-web restart` ໃນ pi. ການນີ້ຈະຢຸດ session ທີ່ pi-web ກຳລັງແລ່ນຢູ່.

ຈາກນັ້ນ model ຈະປາກົດໃນຕົວເລືອກ model. ຖ້າທ່ານປ່ຽນ token ພາຍຫຼັງ, ໃຫ້ປ່ຽນໃນໄຟລ໌ນີ້ນຳ, ແລ້ວ restart ອີກຄັ້ງ.

ເທິງ macOS ອັນນີ້ຕ້ອງໃຊ້ເວີຊັນທີ່ໃໝ່ກວ່າ beta.45. ຖ້າທ່ານເປີດ pi-web ດ້ວຍຕົນເອງເທິງ macOS ຫຼື Linux, ມັນຈະບໍ່ອ່ານໄຟລ໌ນີ້: ມັນໃຊ້ຕົວແປຂອງ terminal ທີ່ທ່ານໃຊ້ເປີດມັນ.
