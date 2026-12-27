# ການຕິດຕັ້ງ ແລະ ການນຳໃຊ້

## ຄຸນສົມບັດ

### ການຄວບຄຸມໄລຍະໄກ

- ສືບຕໍ່ session ໃດກໍໄດ້ຈາກ browser ພ້ອມແນບຂໍ້ຄວາມ ຫຼື ຮູບພາບ
- ຊີ້ນຳການຕອບທີ່ກຳລັງດຳເນີນຢູ່ດ້ວຍຂໍ້ຄວາມຕິດຕາມ ຫຼື ຈັດຄິວຂໍ້ຄວາມໄວ້ສົ່ງເມື່ອມັນເຮັດສຳເລັດ
- ເມນູ `/` ສຳລັບ prompt template ແລະ skill, ການຕື່ມອັດຕະໂນມັດດ້ວຍ `@` ສຳລັບໄຟລ໌ ແລະ ໂຟນເດີໃນໂປຣເຈັກ
- ເລີ່ມ session ໃໝ່ທັງໝົດກັບ path ຂອງໂປຣເຈັກໃດກໍໄດ້ ໂດຍກົງຈາກ web UI
- ສະຫຼັບ model ແລະ ເລືອກລະດັບ thinking ໃນ browser ແຍກຕາມແຕ່ລະ session
- ສະຖານະ worker ຂອງແຕ່ລະ session (idle / running / error) ພ້ອມການກູ້ຄືນອັດຕະໂນມັດເມື່ອລົ້ມ
- ຫຼາຍ session ເຮັດວຽກຂະໜານກັນ — ເລີ່ມວຽກໃນອັນໜຶ່ງ, ເບິ່ງອີກອັນ stream ໄປພ້ອມ
- ຕາຕະລາງເວລາທີ່ແລ່ນ prompt ຕາມໂມງ (`/schedules`), ແຕ່ລະຄັ້ງແລ່ນໃນ session ໃໝ່
- ແຊັດຂ້າງ btw ແບບລອຍ ສຳລັບຖາມຄຳຖາມສັ້ນໆຄຽງຂ້າງ session
- ກວດເບິ່ງ git diff ທີ່ຍັງບໍ່ໄດ້ commit, ຄຳເຫັນໃສ່ແຖວ, ແລະ ສົ່ງການກວດນັ້ນໃຫ້ pi
- `PI_WEB_TOKEN` ສຳລັບການເປີດໃຊ້ຜ່ານ LAN ຢ່າງປອດໄພ — ຕາມຄ່າເລີ່ມຕົ້ນ ຈຳເປັນຕ້ອງມີສຳລັບການ bind ແບບ non-loopback ທີ່ລະບຸໄວ້ຢ່າງຊັດເຈນທຸກກໍລະນີ

### ການອ່ານ session

- ຄົ້ນເບິ່ງ session ຕາມໂປຣເຈັກ, ຊອກຫາຕາມຊື່, ແລະ ເລື່ອນເບິ່ງໂຄງສ້າງຕົ້ນໄມ້ຂໍ້ຄວາມທັງໝົດ
- ປ່ຽນຊື່ session, ແລະ ເກັບເຂົ້າຄັງ ຫຼື ລຶບ session ຫຼື ທັງໂປຣເຈັກ ຈາກແຖບຂ້າງ
- ຕັ້ງຊື່ session ອັດຕະໂນມັດ
- ແຖບ Artifacts ສຳລັບໄຟລ໌ທີ່ agent ຂຽນ ແລະ ບລັອກໂຄ້ດຂະໜາດໃຫຍ່; ບັນທຶກ ແລະ ຄຳອະທິບາຍປະກອບຢູ່ໃນແຖບຂ້າງດຽວກັນ
- ອັບເດດເພີ່ມເຕີມແບບສົດໃນຂະນະທີ່ pi ຍັງເຮັດວຽກຢູ່ (ຜ່ານ fsnotify; ຄວາມໜ່ວງລະດັບ ms)
- ໂໝດຕິດຕາມ (follow mode) ສຳລັບຕາມເບິ່ງ session ທີ່ກຳລັງເຮັດວຽກ
- ລິ້ງໂດຍກົງໄປຫາຂໍ້ຄວາມແຕ່ລະອັນ
- ການໃຊ້ token, ຄ່າໃຊ້ຈ່າຍ, ແລະ model ຂອງແຕ່ລະ session
- ການແຈ້ງເຕືອນດ້ວຍສຽງ, browser, ແລະ push (ຜ່ານ HTTPS) ເມື່ອຄຳຕອບພ້ອມແລ້ວ
- ດາວໂຫຼດ session ເປັນ JSONL
- ຄຳສັ່ງ pi `/web`, `/remote`, `/refresh`, ແລະ `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) ສຳລັບເປີດ session, QR ໄລຍະໄກ, ຊິງຄ໌ session, ແລະ ຈັດການເຊີເວີ ແລະ token ຂອງມັນ
- `/skill:pi-web` (`pi-web-ctl`) ເພື່ອໃຫ້ session ສາມາດສັ່ງງານ pi-web ດ້ວຍພາສາທຳມະຊາດ: ສ້າງ, ປ່ຽນຊື່ ແລະ ສົ່ງຂໍ້ຄວາມຫາ session, ເພີ່ມໂປຣເຈັກ, ແລະ ຈັດການຕາຕະລາງເວລາ, scratchpad ຂອງໂປຣເຈັກ ແລະ ການຕັ້ງຄ່າ

## ຄວາມຕ້ອງການຂອງລະບົບ

- [Go](https://go.dev) 1.25+ (ສະເພາະການ build ຈາກ source ເທົ່ານັ້ນ)
- `pi` ຢູ່ໃນ `PATH` ຂອງທ່ານ ສຳລັບການແຊັດ/ສະຫຼັບ model ໃນ browser
- ທາງເລືອກ: `gh` ເພື່ອສະແດງ ແລະ ເປີດ pull request
- ເທິງ Windows: pi ຕ້ອງການ bash shell ສຳລັບ shell tool ຂອງມັນ — [Git for Windows](https://git-scm.com/download/win) ກໍພຽງພໍ (ເບິ່ງເອກະສານ Windows ຂອງ pi)

## ການຕິດຕັ້ງ

### Pi package (ແນະນຳ)

```bash
pi install npm:@ygncode/pi-web@beta
```

ຄຳສັ່ງດຽວນີ້:
- ຕິດຕັ້ງ npm pi package ໄວ້ໃນໂຟນເດີ package ຂອງ pi
- ແລ່ນສະຄຣິບ `postinstall` ຂອງ package (`install.sh`, ຫຼື `install.ps1` ເທິງ Windows)
- ດາວໂຫຼດ binary ຂອງ pi-web ທີ່ກົງກັບເວີຊັນ package ແລະ ແພລດຟອມຂອງທ່ານຈາກ GitHub Releases
- ຕິດຕັ້ງມັນໄປທີ່ `~/.pi/agent/bin/pi-web` (`pi-web.exe` ເທິງ Windows)
- ຕັ້ງຄ່າໃຫ້ເລີ່ມອັດຕະໂນມັດເມື່ອ login (launchd ເທິງ macOS, systemd ເທິງ Linux, launcher ແບບ Run-key ເທິງ Windows)
- ລົງທະບຽນຄຳສັ່ງ pi `/web`, `/remote`, `/refresh`, ແລະ `/pi-web` (ແລ່ນ `/pi-web help` ເພື່ອເບິ່ງຄຳສັ່ງຍ່ອຍ, ລວມທັງ `token` ແລະ `set-token`)

ການຕັ້ງຊື່ session ອັດຕະໂນມັດແມ່ນມີຢູ່ໃນຕົວ pi-web (ບໍ່ແມ່ນ extension) ແລະ ຕັ້ງຄ່າໄດ້ທີ່ໜ້າ `/settings`. ມັນເປີດໄວ້ຕາມຄ່າເລີ່ມຕົ້ນ: pi-web ຕັ້ງຊື່ session ອັດຕະໂນມັດໂດຍໃຊ້ຫຼັກການເລືອກຄຳແບບ heuristic ທີ່ມີໃນຕົວໂດຍບໍ່ເສຍຄ່າ (ບໍ່ໃຊ້ AI), ແລະ ຕັ້ງຊື່ຄືນທຸກຄັ້ງທີ່ມີຂໍ້ຄວາມໃໝ່. ທ່ານສາມາດປ່ຽນໄປຕັ້ງຊື່ພຽງຄັ້ງດຽວຕໍ່ session, ແລະ/ຫຼື ເລືອກ model ໃຫ້ຂຽນຊື່ທີ່ສະຫຼາດກວ່າແທນ heuristic.

ເທິງ Linux, ການເລີ່ມອັດຕະໂນມັດຖືກຕັ້ງຄ່າເປັນ user systemd service ຢູ່ທີ່ `~/.config/systemd/user/pi-web.service`. ຕົວຕິດຕັ້ງຈະຂຽນ `ExecStart` ຂອງມັນຄືນໃໝ່ເປັນ path ຂອງ binary ທີ່ຕິດຕັ້ງຈິງ. ຖ້າມີ Tailscale ໃຫ້ໃຊ້ໃນເວລາແລ່ນ, pi-web ຈະເຜີຍແຜ່ເຊີເວີ localhost ດ້ວຍ Tailscale Serve HTTPS. ຖ້າ user systemd ໃຊ້ບໍ່ໄດ້, ໃຫ້ແລ່ນເອງດ້ວຍ `~/.pi/agent/bin/pi-web -o`.

ເພື່ອຕິດຕັ້ງສະເພາະໂປຣເຈັກໃດໜຶ່ງ (ແບ່ງປັນກັບທີມຂອງທ່ານຜ່ານ `.pi/settings.json`):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

ຈາກນັ້ນ restart pi (ຫຼື ແລ່ນ `/reload`), ແລ້ວໃຊ້ `/web`, `/pi-web`, `/remote`, `/refresh`. ຈັດການ access token ຂອງທ່ານດ້ວຍ `/pi-web token` ແລະ `/pi-web set-token`.

ຖ້າ npm ຢຸດດ້ວຍ `ENOTEMPTY` ໃນຂະນະປ່ຽນຊື່ `@ygncode/pi-web`, ໃຫ້ລຶບໂຟນເດີສຳຮອງທີ່ເຊື່ອງໄວ້ ແລະ ຄ້າງຢູ່ຂອງ npm ອອກ ແລ້ວຕິດຕັ້ງຊ່ອງ beta ຄືນໃໝ່:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### ຕິດຕັ້ງດ່ວນ (ບໍ່ຕ້ອງໃຊ້ເຄື່ອງມື build)

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

ຄຳສັ່ງນີ້ຈະດາວໂຫຼດ binary ຂອງ pi-web ລຸ້ນຫຼ້າສຸດ, ຕິດຕັ້ງໄປທີ່ `/usr/local/bin` (`~/.pi/agent/bin` ເທິງ Windows), ແລະ ຕັ້ງຄ່າໃຫ້ເລີ່ມອັດຕະໂນມັດເມື່ອ login. ບໍ່ຕ້ອງມີ Go, Node, ຫຼື pi.

### ດາວໂຫຼດ binary

binary ທີ່ build ໄວ້ແລ້ວແມ່ນແນບຢູ່ໃນແຕ່ລະ [GitHub Release](https://github.com/ygncode/pi-web/releases).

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

ຊຸດ frontend ຖືກຝັງເຂົ້າໂດຍ `web/assets_embed.go`, ດັ່ງນັ້ນ `go build` ຈຶ່ງຕ້ອງການໃຫ້ມີ
`web/dist` ກ່ອນ. `make build` ເຮັດທັງສອງຂັ້ນຕອນຕາມລຳດັບ; ຖ້າທ່ານ build
ດ້ວຍຕົນເອງ, ໃຫ້ແລ່ນ `npm --prefix web install && npm --prefix web run build` ກ່ອນ
`go build ./cmd/pi-web`.

### ພັດທະນາຄຽງຄູ່ກັບ instance ທີ່ຕິດຕັ້ງແລ້ວ

ປ່ອຍໃຫ້ instance ທີ່ຕິດຕັ້ງແລ້ວແລ່ນຢູ່ port `31415`, ຈາກນັ້ນເລີ່ມ source
checkout ໃນໂໝດພັດທະນາ:

```bash
make dev
```

ເປີດ `http://127.0.0.1:31416`. `make dev` ຕັ້ງຄ່າສະພາບແວດລ້ອມການພັດທະນາພາຍໃນ
`PI_WEB_DEV=1`, ດັ່ງນັ້ນ source checkout ຈຶ່ງໃຊ້ session, ການຕັ້ງຄ່າ, ແລະ
ຂໍ້ມູນ SQLite ຮ່ວມກັບ instance ທີ່ຕິດຕັ້ງແລ້ວ ໃນຂະນະທີ່ຮັກສາ runtime lock ແລະ
ໄຟລ໌ສະຖານະຂອງການພັດທະນາໄວ້ແຍກຕ່າງຫາກ. instance ປົກກະຕິທີ່ຕິດຕັ້ງ ແລະ ເປີດດ້ວຍຕົນເອງ
ບໍ່ມີການປ່ຽນແປງ ແລະ ຍັງຄົງພຶດຕິກຳ single-instance ແບບເດີມ.

ເພື່ອປ້ອງກັນວຽກອັດຕະໂນມັດຊ້ຳຊ້ອນ, ໂໝດພັດທະນາຈະບໍ່ແລ່ນ
schedule loop, ຕົວລະບາຍຄິວແຊັດ, ການຕັ້ງຊື່ອັດຕະໂນມັດ, ຫຼື ການແຈ້ງເຕືອນ push. ຄຳຂໍ
ໂດຍກົງທີ່ສົ່ງຜ່ານ UI ການພັດທະນາຍັງໃຊ້ງານໄດ້. ຢ່າສັ່ງງານ
session ແຊັດດຽວກັນຈາກທັງສອງ instance ພ້ອມກັນ; ແຕ່ລະ process ມີຕົວຈັດການ RPC worker
ຂອງຕົນເອງ.

`make dev` ຕ້ອງການ [Air](https://github.com/air-verse/air) ສຳລັບ Go hot reload:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` ເປັນກົນໄກພາຍໃນສຳລັບການພັດທະນາ, ບໍ່ແມ່ນໂໝດ multi-instance
ທີ່ຮອງຮັບໃນ production.

## ການຖອນການຕິດຕັ້ງ

```bash
pi remove npm:@ygncode/pi-web@beta
```

ຄຳສັ່ງນີ້ຈະແລ່ນສະຄຣິບ `preuninstall` ຂອງ package (`uninstall.sh`, ຫຼື `uninstall.ps1`
ເທິງ Windows), ເຊິ່ງຈະຢຸດ instance ທີ່ກຳລັງແລ່ນ ແລະ ລຶບ:

- binary ຂອງ pi-web (`~/.pi/agent/bin/pi-web`, ຫຼື `/usr/local/bin/pi-web` ສຳລັບການຕິດຕັ້ງແບບ standalone)
- ໄຟລ໌ເວີຊັນ (`~/.pi/agent/pi-web-version`)
- ໄຟລ໌ສະຖານະ runtime (`~/.pi/agent/pi-web/pi-web-state.json`)
- ການຕັ້ງຄ່າເລີ່ມອັດຕະໂນມັດ (launchd plist ເທິງ macOS, systemd user service ເທິງ Linux, ລາຍການ Run-key + ສະຄຣິບ launcher ເທິງ Windows)

ຂໍ້ມູນຂອງທ່ານຈະຖືກເກັບໄວ້ ເພື່ອໃຫ້ການຕິດຕັ້ງຄືນພາຍຫຼັງສືບຕໍ່ຈາກບ່ອນທີ່ຄ້າງໄວ້:
`~/.pi/agent/pi-web.sqlite`, ໄຟລ໌ session ຂອງທ່ານພາຍໃຕ້ `~/.pi/agent/sessions/`,
ແລະ `~/.config/pi-web/env` (ລວມທັງ `PI_WEB_TOKEN`). ໃຫ້ລຶບສິ່ງເຫຼົ່ານັ້ນດ້ວຍຕົນເອງ ຖ້າທ່ານຕ້ອງການເລີ່ມຕົ້ນໃໝ່ທັງໝົດ.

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

ຕາມຄ່າເລີ່ມຕົ້ນ, pi-web ຈະ bind ກັບ `127.0.0.1`. ຖ້າ Tailscale ກຳລັງແລ່ນພ້ອມ MagicDNS **ແລະ ໄດ້ຕັ້ງ `PI_WEB_TOKEN` ແລ້ວ**, pi-web ຈະແລ່ນ `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` ນຳ ແລະ ພິມ URL HTTPS ຂອງ tailnet ອອກມາ. ຖ້າບໍ່ມີ token, pi-web ຈະຢູ່ສະເພາະ loopback ແລະ ຂ້າມ Tailscale Serve, ດັ່ງນັ້ນເຄື່ອງອື່ນໃນ tailnet ຈຶ່ງບໍ່ສາມາດເຂົ້າເຖິງ agent ໂດຍບໍ່ຜ່ານການຢືນຢັນຕົວຕົນໄດ້. ການ bind ແບບ non-loopback ທີ່ລະບຸໄວ້ຢ່າງຊັດເຈນທຸກກໍລະນີ ກໍຕ້ອງຕັ້ງ `PI_WEB_TOKEN` ເຊັ່ນກັນ; ໃສ່ `--insecure` ເພື່ອຂ້າມສຳລັບການທົດສອບໃນເຄື່ອງ.

## ການເຂົ້າເຖິງໄລຍະໄກ

ປ່ອຍໃຫ້ pi-web ຮັບການເຊື່ອມຕໍ່ຢູ່ໃນເຄື່ອງ, ຈາກນັ້ນໃຊ້ URL Tailscale HTTPS ທີ່ພິມອອກມາ ຈາກໂທລະສັບ ຫຼື ແລັບທັອບຂອງທ່ານໃນ tailnet.

ເທິງ macOS, ຕິດຕັ້ງ ແລະ ເປີດ Tailscale ດ້ວຍຕົນເອງ, ອະນຸມັດກ່ອງຖາມສິດຜູ້ດູແລລະບົບ, ແລະ ເຂົ້າສູ່ລະບົບ. ຈາກນັ້ນແລ່ນ `/pi-web restart`, ຕາມດ້ວຍ `/remote`.

ເທິງ Linux, ໃຫ້ອະນຸຍາດຜູ້ໃຊ້ຂອງທ່ານຈັດການ Tailscale ກ່ອນຕິດຕັ້ງ/ແລ່ນ pi-web, ຖ້າບໍ່ດັ່ງນັ້ນ `tailscale serve` ອາດຈະຕ້ອງການ sudo ແລະ ການເລີ່ມອັດຕະໂນມັດອາດລົ້ມເຫຼວ:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> ຕາມຄ່າເລີ່ມຕົ້ນ, pi-web ຈະປະຕິເສດການ bind ກັບ address ທີ່ບໍ່ແມ່ນ loopback ຖ້າບໍ່ໄດ້ຕັ້ງ `PI_WEB_TOKEN` — ຖ້າບໍ່ດັ່ງນັ້ນ ໃຜກໍຕາມທີ່ເຂົ້າເຖິງ address ທີ່ bind ໄວ້ ກໍສາມາດເບິ່ງ session ແລະ ສົ່ງຄຳສັ່ງຫາ pi ໄດ້. ເພື່ອຂ້າມການປ້ອງກັນນີ້ສຳລັບການທົດສອບໃນເຄືອຂ່າຍພາຍໃນ, ໃຫ້ໃສ່ `--insecure`. **ຢ່າໃຊ້ `--insecure` ເທິງ Tailscale ຫຼື address ໃດກໍຕາມທີ່ເຂົ້າເຖິງໄດ້ຈາກນອກເຄື່ອງຂອງທ່ານ.**
>
> ໄຄລເອັນສາມາດສົ່ງ token ຜ່ານ header `Authorization: Bearer <token>`, header `X-Pi-Token`, ຫຼື ຄັ້ງດຽວຜ່ານ `?token=<token>` (ຫຼື ກ່ອງ login). ເມື່ອ token ມາຜ່ານ query string, pi-web ຈະຕັ້ງ cookie `pi_token` ແລະ redirect ໄປ URL ເດີມໂດຍຕັດ token ອອກ, ເພື່ອບໍ່ໃຫ້ມັນຄ້າງຢູ່ໃນແຖບທີ່ຢູ່ ຫຼື ປະຫວັດ browser. ສຳລັບສະຄຣິບ ແລະ ລະບົບອັດຕະໂນມັດ ຄວນໃຊ້ຮູບແບບ header.

## ໃຊ້ເຄື່ອງອື່ນຂອງທ່ານ

pi-web ອັນດຽວສາມາດສະແດງ ແລະ ສືບຕໍ່ session ຂອງ pi ໃນເຄື່ອງອື່ນຂອງທ່ານໄດ້, ຕົວຢ່າງເຊັ່ນ ຄອມຕັ້ງໂຕະ ແລະ ເຊີເວີໃນເຮືອນ. ທ່ານເປີດ pi-web ໃນເຄື່ອງໜຶ່ງ, ແລ້ວມັນຈະເຊື່ອມຕໍ່ຫາເຄື່ອງອື່ນຜ່ານ Tailscale. ແຕ່ລະເຄື່ອງເກັບ session, repo, ເຄື່ອງມື ແລະ ການ login model ຂອງຕົນເອງ.

> **ຄວາມປອດໄພ:** ໃຜກໍຕາມທີ່ໃຊ້ pi-web ນີ້ໄດ້ ສາມາດແລ່ນຄຳສັ່ງໃນທຸກເຄື່ອງທີ່ທ່ານເພີ່ມເຂົ້າໄປ. ເພີ່ມສະເພາະເຄື່ອງທີ່ທ່ານເປັນເຈົ້າຂອງ, ເກັບ token ທັງສອງໄວ້ເປັນຄວາມລັບ, ແລະ ເພີ່ມເຄື່ອງເຂົ້າໃນ pi-web ທີ່ທ່ານໄວ້ໃຈເທົ່າກັບເຄື່ອງເຫຼົ່ານັ້ນເອງ. ການເຂົ້າເຖິງເປັນແບບທາງດຽວ: ເຄື່ອງທີ່ທ່ານເພີ່ມເຂົ້າມາ ບໍ່ສາມາດໃຊ້ເຄື່ອງນີ້ໄດ້.

**ໃນແຕ່ລະເຄື່ອງທີ່ທ່ານຕ້ອງການເພີ່ມ:**

1. ຕິດຕັ້ງ pi ແລະ login ເຂົ້າຜູ້ໃຫ້ບໍລິການ model.
2. ຕິດຕັ້ງ Tailscale ແລະ ເຂົ້າຮ່ວມ tailnet ດຽວກັນ.
3. ຕິດຕັ້ງ pi-web. ຕ້ອງເປັນເວີຊັນທີ່ມີ **Settings → Machines**.
4. ຊອກຫາ URL ຂອງມັນດ້ວຍ `/pi-web status` ແລະ token ດ້ວຍ `/pi-web token`, ທັງສອງຈາກພາຍໃນ pi. ໃຊ້ URL `remote:`, ແລະ ຕັດ `?token=` ແລະ ທຸກຢ່າງທີ່ຕາມຫຼັງອອກ. ມັນຄວນມີລັກສະນະເປັນ `https://machine.tailnet.ts.net:31415`.

**ໃນເຄື່ອງທີ່ທ່ານເປີດ pi-web:**

1. ກວດໃຫ້ແນ່ໃຈວ່າເຄື່ອງນີ້ກໍມີ token ເຊັ່ນກັນ. pi-web ຈະປະຕິເສດການເພີ່ມເຄື່ອງຖ້າບໍ່ມີ. ຖ້າ `/pi-web token` ບໍ່ສະແດງຫຍັງ, ໃຫ້ຕັ້ງດ້ວຍ `/pi-web set-token <token>`, ແລ້ວແລ່ນ `/pi-web restart`. ການ restart ຈະຢຸດ session ທີ່ກຳລັງແລ່ນຢູ່.
2. ເປີດ **Settings → Machines** ແລະ ເລືອກ **Add machine**.
3. ປ້ອນ URL Tailscale ແລະ token ຂອງເຄື່ອງອື່ນ, ເລືອກ **Test connection**, ແລ້ວບັນທຶກ.

ຕອນນີ້ສ່ວນຫົວຈະມີປຸ່ມເຄື່ອງ. ມັນເລີ່ມຕົ້ນທີ່ **All machines**, ເຊິ່ງສະແດງທຸກຢ່າງໄວ້ໃນບ່ອນດຽວ:

- ແຖບຂ້າງສະແດງໂປຣເຈັກ ແລະ session ຂອງທຸກເຄື່ອງ, ຈັດກຸ່ມຕາມເຄື່ອງ.
- **Manage Projects** ມີເມນູ **Machine** ເພື່ອເລືອກວ່າທ່ານກຳລັງປ່ຽນເຄື່ອງໃດ.
- ການຄົ້ນຫາ (`⌘K`) ຈະຊອກຫາ session ໃນທຸກເຄື່ອງເມື່ອທ່ານພິມ.

ແຖບຢູ່ລຸ່ມກ່ອງຂໍ້ຄວາມສະແດງວ່າເຄື່ອງຂອງ session ກຳລັງໃຊ້ CPU ແລະ ໜ່ວຍຄວາມຈຳເທົ່າໃດ. ທ່ານສາມາດປິດໄດ້ທີ່ **Settings → Session Display**.

ເພື່ອເບິ່ງເທື່ອລະເຄື່ອງ, ໃຫ້ເລືອກຈາກປຸ່ມຢູ່ສ່ວນຫົວ. pi-web ຈະຈື່ການເລືອກຂອງທ່ານໄວ້ໃນ browser ນີ້.

ແຕ່ລະ session ຍັງຄົງແລ່ນໃນເຄື່ອງຂອງມັນເອງ, ແລະ ກ່ອງຂໍ້ຄວາມຈະສະແດງວ່າເຄື່ອງໃດ. ໄຟລ໌, git, ບັນທຶກ, model ແລະ MCP server ຂອງ session ເປັນຂອງເຄື່ອງນັ້ນ, ລວມທັງຕາຕະລາງເວລາຂອງມັນ. ຊຸດສີ, ຟອນ, ພາສາ ແລະ ສຽງຂອງທ່ານຄືກັນໃນທຸກເຄື່ອງ. ທ່ານສາມາດເປີດ session ຈາກເຄື່ອງຕ່າງກັນໃນແທັບຕ່າງກັນໄດ້. ເພື່ອເປີດແທັບ session ຫຼາຍອັນພ້ອມກັນ, ໃຫ້ໃຊ້ URL Tailscale HTTPS: ຖ້າໃຊ້ຜ່ານ `http://127.0.0.1` ແທັບທີສາມອາດຈະຢຸດໂຫຼດ.

### ການຕັ້ງຄ່າສຳລັບຫຼາຍເຄື່ອງ

**Settings** ໃນ pi-web ທີ່ທ່ານເປີດ ຈັດການທຸກເຄື່ອງຂອງທ່ານ.

- **ຊຸດດຽວສຳລັບທຸກເຄື່ອງ:** ຊຸດສີ, ຟອນ, ພາສາ, ສຽງ, ການແຈ້ງເຕືອນ ແລະ ສິ່ງທີ່ session ສະແດງ. ປ່ຽນຄັ້ງດຽວ ແລ້ວມີຜົນກັບ session ຂອງທຸກເຄື່ອງ.
- **ແຍກຕາມແຕ່ລະເຄື່ອງ:** model ເລີ່ມຕົ້ນ, MCP server, ຕາຕະລາງເວລາ, ຊື່ session ແລະ ຕົວເລືອກອື່ນອີກຈຳນວນໜຶ່ງ. ເລືອກເຄື່ອງຢູ່ເທິງສຸດຂອງພາກສ່ວນ, ແລ້ວປ່ຽນການຕັ້ງຄ່າຂອງມັນ. **Schedules** ສະແດງທຸກເຄື່ອງພ້ອມກັນ.

ໜ້າ **Schedules** ສະແດງຕາຕະລາງເວລາຂອງທຸກເຄື່ອງ. ແຕ່ລະອັນແລ່ນໃນເຄື່ອງທີ່ມັນສັງກັດ, ແລະ ແລ່ນສະເພາະຕອນທີ່ pi-web ກຳລັງແລ່ນຢູ່ເຄື່ອງນັ້ນ.

ທ່ານບໍ່ສາມາດປ່ຽນການຕັ້ງຄ່າຂອງເຄື່ອງໃນຂະນະທີ່ມັນອອບລາຍໄດ້. ເຄື່ອງອື່ນຍັງຄົງເຮັດວຽກຕໍ່.

### ສະຖານະເຄື່ອງ

| ສະຖານະ | ສິ່ງທີ່ຕ້ອງເຮັດ |
|---|---|
| Ready | ບໍ່ຕ້ອງເຮັດຫຍັງ |
| Offline | ເຄື່ອງອື່ນຍັງເຮັດວຽກຕໍ່. ກວດວ່າເຄື່ອງເປີດຢູ່, ເຊື່ອມຕໍ່ກັບ Tailscale ແລະ ກຳລັງແລ່ນ pi-web |
| Token rejected | token ຂອງມັນໄດ້ປ່ຽນແລ້ວ. ແກ້ໄຂເຄື່ອງ ແລະ ປ້ອນ token ໃໝ່ |
| Needs a pi-web update | ອັບເດດຈາກທີ່ນີ້, ເບິ່ງຂ້າງລຸ່ມ |
| pi has no usable model | login ເຂົ້າຜູ້ໃຫ້ບໍລິການ model ໃນ pi ຢູ່ເຄື່ອງນັ້ນ |

### ອັບເດດ pi-web ໃນເຄື່ອງຂອງທ່ານ

**Settings → Machines** ສະແດງເວີຊັນຂອງທຸກເຄື່ອງ, ລວມທັງເຄື່ອງທີ່ທ່ານກຳລັງໃຊ້. **Check for updates** ຊອກຫາ release ໃໝ່. **Update** ອັບເດດເຄື່ອງດຽວ, ແລະ **Update all** ອັບເດດທຸກເຄື່ອງທີ່ຕ້ອງການ. ທ່ານສາມາດປິດໜ້ານີ້ໄດ້ໃນລະຫວ່າງນັ້ນ.

- pi-web ຈະ restart ໃນແຕ່ລະເຄື່ອງຫຼັງອັບເດດ. **ການນີ້ຈະຢຸດ session ທີ່ pi-web ກຳລັງແລ່ນຢູ່ເຄື່ອງນັ້ນ**, ແລະ pi-web ຈະບອກຈຳນວນກ່ອນທ່ານຢືນຢັນ. ຖ້າມີ session ອື່ນເລີ່ມຂຶ້ນຢູ່ເຄື່ອງນັ້ນກ່ອນ restart, pi-web ຈະບໍ່ restart: ເຄື່ອງນັ້ນຈະແລ່ນເວີຊັນເກົ່າຕໍ່ໄປ, ແລະ ທ່ານສາມາດອັບເດດອີກຄັ້ງພາຍຫຼັງ. ຂໍ້ຄວາມທີ່ສົ່ງໃນວິນາທີສຸດທ້າຍກ່ອນ restart ຍັງອາດຈະສູນຫາຍໄດ້, ສະນັ້ນໃຫ້ຫຼີກລ່ຽງການເລີ່ມວຽກໃນເຄື່ອງທີ່ກຳລັງອັບເດດ.
- **Update all** ຈະອັບເດດເຄື່ອງອື່ນກ່ອນ ແລະ ເຄື່ອງທີ່ທ່ານໃຊ້ຢູ່ເປັນອັນສຸດທ້າຍ. ຖ້າເຄື່ອງໃດລົ້ມເຫຼວ, ມັນຈະຢຸດຢູ່ນັ້ນ ແລະ ສະແດງວ່າເກີດຫຍັງຜິດພາດ.
- ເຄື່ອງທີ່ປິດຢູ່, ປະຕິເສດ token ຫຼື ກຳລັງແລ່ນ development build ຈະຖືກຂ້າມ.
- ຖ້າທ່ານເລີ່ມ pi-web ດ້ວຍຕົນເອງໃນເຄື່ອງໃດໜຶ່ງ, ຈະບໍ່ມີຫຍັງເລີ່ມມັນຄືນໄດ້ຫຼັງອັບເດດ. pi-web ຈະຕິດຕັ້ງອັບເດດ ແລະ ຂໍໃຫ້ທ່ານ restart ມັນຢູ່ເຄື່ອງນັ້ນ. ເວີຊັນ beta.45 ແລະ ເກົ່າກວ່າ ບໍ່ສາມາດກວດພົບກໍລະນີນີ້: pi-web ຈະຢຸດຢູ່ເຄື່ອງນັ້ນ, ແລະ ທ່ານຕ້ອງເລີ່ມມັນຄືນໃໝ່.

ທ່ານຍັງສາມາດຖາມ pi ໄດ້, ຕົວຢ່າງ "update pi-web on all my machines".

ການລຶບເຄື່ອງອອກ ພຽງແຕ່ເອົາມັນອອກຈາກລາຍການ; session ຂອງມັນຍັງຢູ່ບ່ອນເດີມ. ເພື່ອຖອນສິດການເຂົ້າເຖິງ, ຕົວຢ່າງຫຼັງຈາກແລັບທັອບເສຍ, ໃຫ້ປ່ຽນ `PI_WEB_TOKEN` ໃນເຄື່ອງທີ່ເຄີຍຖືກເພີ່ມເຂົ້າໃນແລັບທັອບນັ້ນ, ແລ້ວ restart pi-web ໃນແຕ່ລະເຄື່ອງ.

token ທີ່ທ່ານປ້ອນຈະຖືກເກັບໄວ້ໃນ `~/.pi/agent/pi-web/machines.json`, ອ່ານໄດ້ສະເພາະຜູ້ໃຊ້ຂອງທ່ານເທົ່ານັ້ນ.

### Headless: ເຄື່ອງທີ່ບໍ່ມີໜ້າເວັບຂອງຕົນເອງ

ຖ້າທ່ານໃຊ້ເຄື່ອງໃດໜຶ່ງຜ່ານ pi-web ອື່ນເທົ່ານັ້ນ, ທ່ານສາມາດປິດໜ້າເວັບຂອງເຄື່ອງນັ້ນເອງໄດ້. ອັນນີ້ເອີ້ນວ່າໂໝດ headless. ມັນຍັງເປັນ pi-web ອັນເດີມ: session, ຕາຕະລາງເວລາ ແລະ ການຕັ້ງຄ່າເຮັດວຽກຄືເກົ່າ, ແຕ່ໃຊ້ໄດ້ສະເພາະຈາກ pi-web ທີ່ເພີ່ມເຄື່ອງນີ້ເຂົ້າໄປ. address ຂອງເຄື່ອງນັ້ນເອງຈະບໍ່ສະແດງໜ້າໃດ ແລະ ບໍ່ມີແບບຟອມ login.

ໃຫ້ເພີ່ມເຄື່ອງເຂົ້າໃນ pi-web ຫຼັກຂອງທ່ານກ່ອນ ແລະ ກວດວ່າສະຖານະຂອງມັນເປັນ **Ready**.

**ເປີດໃຊ້.** ໃນເຄື່ອງທີ່ບໍ່ຄວນມີໜ້າເວັບ:

1. ເພີ່ມແຖວນີ້ໃສ່ `~/.config/pi-web/env`:

   ```
   PI_WEB_HEADLESS=1
   ```

2. ແລ່ນ `/pi-web restart` ໃນ pi. ການນີ້ຈະຢຸດ session ທີ່ກຳລັງແລ່ນຢູ່ເຄື່ອງນັ້ນ.

**ປິດໃຊ້.** ລຶບແຖວນັ້ນອອກ, ແລ້ວແລ່ນ `/pi-web restart` ອີກຄັ້ງ.

ຖ້າທ່ານເລີ່ມ pi-web ດ້ວຍຕົນເອງ, ໃຫ້ໃຊ້ `pi-web --headless` ແທນ. ໂໝດ headless ຕ້ອງມີ token: pi-web ຈະບໍ່ເລີ່ມຖ້າບໍ່ມີ.

> ໃນຂະນະທີ່ເຄື່ອງເປັນ headless ແລະ pi-web ຫຼັກຂອງທ່ານປິດຢູ່, ທ່ານຈະບໍ່ສາມາດເຂົ້າເຖິງເຄື່ອງນັ້ນຈາກ browser ໄດ້. ທ່ານຍັງໃຊ້ pi ໃນ terminal ຂອງມັນໄດ້.

## ແຊັດໃນ Browser

ເປີດໜ້າ session ແລະ ໃຊ້ກ່ອງຂຽນຂໍ້ຄວາມຢູ່ລຸ່ມສຸດ ເພື່ອສືບຕໍ່ session ນັ້ນໂດຍກົງ.

- `Enter` ສົ່ງ, `Shift+Enter` ຂຶ້ນແຖວໃໝ່
- ວາງຮູບພາບໃສ່ກ່ອງຂຽນໂດຍກົງ, ຫຼື ເລືອກດ້ວຍປຸ່ມແນບໄຟລ໌
- ຕົວເລືອກ model ແລະ ຕົວເລືອກລະດັບ thinking ຢູ່ໃນແຖບເຄື່ອງມືຂອງກ່ອງຂຽນ — ການປ່ຽນແປງມີຜົນກັບ pi worker ທີ່ຢູ່ເບື້ອງຫຼັງທັນທີ
- ໃນຂະນະທີ່ pi ກຳລັງເຮັດວຽກ, `Enter` ຈະຈັດຄິວຂໍ້ຄວາມໄວ້ຈົນກວ່າການແລ່ນຈະສິ້ນສຸດ ແລະ `Ctrl+Enter` (ຫຼື `⌘Enter`) ຈະຊີ້ນຳການຕອບປັດຈຸບັນ. ໃນໂທລະສັບ, ໃຫ້ຈັດຄິວຂໍ້ຄວາມ ແລ້ວແຕະລູກສອນໃນແຖວຂອງມັນເພື່ອຊີ້ນຳ. ປຸ່ມຢຸດຈະຍົກເລີກການແລ່ນ
- ພິມ `/` ຢູ່ຕົ້ນຂໍ້ຄວາມເພື່ອເອົາ prompt template ແລະ skill, ຫຼື `@` ຢູ່ບ່ອນໃດກໍໄດ້ເພື່ອເອົາ path ຂອງໄຟລ໌ ຫຼື ໂຟນເດີ
- ແຕ່ລະ session ທີ່ເຮັດວຽກຢູ່ຈະໄດ້ worker `pi --mode rpc` ສະເພາະຂອງຕົນເອງ, ດັ່ງນັ້ນ session ຕ່າງກັນຈຶ່ງບໍ່ກີດຂວາງກັນ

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

> ເພື່ອໃຫ້ service ເລີ່ມຕອນ boot (ກ່ອນ login), ໃຫ້ໃຊ້ system service ແທນ:
> ສຳເນົາ `init/pi-web.service` ໄປທີ່ `/etc/systemd/system/` ແລະ ໃຊ້ `sudo systemctl`.

### Windows

ຕົວຕິດຕັ້ງຈະຕັ້ງຄ່າອັນນີ້ໃຫ້ອັດຕະໂນມັດ, ໂດຍບໍ່ຕ້ອງໃຊ້ສິດ admin: ລາຍການ
`pi-web` ພາຍໃຕ້ `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`
ຈະເປີດ `~/.config/pi-web/pi-web-start.vbs` ຕອນ login, ເຊິ່ງຈະເລີ່ມ binary
ແບບເຊື່ອງ (ບໍ່ມີໜ້າຕ່າງ console) ຫຼັງຈາກໂຫຼດ `~/.config/pi-web/env`
(`PI_WEB_TOKEN`, `PATH`, ...).

ເພື່ອຈັດການດ້ວຍຕົນເອງ:

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

ເທິງ Windows ບໍ່ມີການກຳກັບດູແລ service: ຖ້າ pi-web ລົ້ມ ມັນຈະຢຸດຄ້າງຢູ່
ຈົນກວ່າຈະ login ຄັ້ງຕໍ່ໄປ (launchd/systemd ຈະ restart ມັນອັດຕະໂນມັດໃນ
ແພລດຟອມອື່ນ).

## ການແກ້ໄຂບັນຫາ

### ຜູ້ໃຫ້ບໍລິການໃຊ້ງານໄດ້ໃນເທີມິນອນ ແຕ່ໂມເດວຂອງມັນບໍ່ປາກົດໃນ pi-web

ຜູ້ໃຫ້ບໍລິການນັ້ນອາດຈະໄດ້ຂໍ້ມູນເຂົ້າສູ່ລະບົບຈາກຕົວແປທີ່ທ່ານຕັ້ງໄວ້ໃນ `~/.zshrc` ຫຼື `~/.bashrc`. pi-web ທີ່ເລີ່ມເຮັດວຽກຕອນເຂົ້າສູ່ລະບົບຈະບໍ່ອ່ານໄຟລ໌ເຫຼົ່ານັ້ນ. ໃຫ້ໃສ່ຕົວແປນັ້ນໄວ້ໃນ `~/.config/pi-web/env` ນຳ.

ຕົວຢ່າງ, ຖ້າ Claude Code ເຂົ້າສູ່ລະບົບດ້ວຍ `CLAUDE_CODE_OAUTH_TOKEN`:

1. ເພີ່ມແຖວນີ້ໃສ່ `~/.config/pi-web/env` ໂດຍບໍ່ຕ້ອງມີ `export` ແລະ ບໍ່ຕ້ອງມີເຄື່ອງໝາຍວົງຢືມ:

   ```
   CLAUDE_CODE_OAUTH_TOKEN=your-token-here
   ```

2. ແລ່ນ `/pi-web restart` ໃນ pi. ຄຳສັ່ງນີ້ຈະຢຸດເຊສຊັນທີ່ pi-web ກຳລັງແລ່ນຢູ່.

ຈາກນັ້ນ ໂມເດວຕ່າງໆຈະປາກົດໃນຕົວເລືອກໂມເດວ. ຖ້າທ່ານປ່ຽນໂທເຄັນໃນພາຍຫຼັງ, ໃຫ້ປ່ຽນໃນໄຟລ໌ນີ້ນຳ ແລ້ວຣີສະຕາດອີກຄັ້ງ.

ໃນ macOS, ວິທີນີ້ຕ້ອງໃຊ້ເວີຊັນທີ່ໃໝ່ກວ່າ beta.45. ຖ້າທ່ານເລີ່ມ pi-web ດ້ວຍຕົນເອງໃນ macOS ຫຼື Linux, ມັນຈະບໍ່ອ່ານໄຟລ໌ນີ້: ມັນຈະໃຊ້ຕົວແປຂອງເທີມິນອນທີ່ທ່ານໃຊ້ເລີ່ມມັນ.
