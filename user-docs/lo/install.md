# ການຕິດຕັ້ງ ແລະ ການນຳໃຊ້

## ຄຸນສົມບັດ

### ການຄວບຄຸມທາງໄກ

- ສືຕໍ່ເຊັດຊັນໃດໆຈາກເບຣົາເຊີດ້ວຍຂໍ້ຄວາມ ຫຼືໄຟລ໌ແນບຮູບພາບ
- ຊີ້ນຳການຕອບສະໜອງທີ່ກຳລັງເຮັດວຽກດ້ວຍຂໍ້ຄວາມຕິດຕາມ ຫຼືຈັດຄິວຂໍ້ຄວາມເພື່ອສົ່ງເມື່ອມັນສຳເລັດ
- ພາເລດ `/` ສຳລັບແມ່ແບບພຣອມພຣັມ ແລະທັກສະ, `@` ສຳລັບການຕື່ມອັດຕະໂນມັດຂອງໄຟລ໌ ແລະໂຟນເດີໃນໂຄງການ
- ເລີ່ມເຊັດຊັນໃໝ່ສຳລັບເສັ້ນທາງໂຄງການໃດກໍໄດ້, ຈາກ UI ເວັບໂດຍກົງ
- ການສະຫຼັບໂມເດວໃນເບຣົາເຊີ ແລະຕົວເລືອກລະດັບຄວາມຄິດ, ຕໍ່ເຊັດຊັນ
- ສະຖານະຜູ້ປະຕິບັດງານຕໍ່ເຊັດຊັນ (ວ່າງ / ກຳລັງເຮັດວຽກ / ຂໍ້ຜິດພາດ) ພ້ອມການຟື້ນຟູອັດຕະໂນມັດເມື່ອຂັດຂ້ອງ
- ຫຼາຍເຊັດຊັນເຮັດວຽກຂະໜານກັນ — ເລີ່ມວຽກໃນໜຶ່ງ, ເບິ່ງອີກໜຶ່ງສະຕຣີມ
- ຕາຕະລາງເວລາທີ່ຮັນພຣອມພຣັມຕາມເວລາ (`/schedules`), ແຕ່ລະຄັ້ງຮັນໃນເຊັດຊັນໃໝ່
- ແຊັດຂ້າງ btw ແບບລອຍສຳລັບຄຳຖາມດ່ວນຂ້າງເຊັດຊັນ
- ກວດສອບ git diff ທີ່ຍັງບໍ່ໄດ້ commit, ສະແດງຄຳເຫັນໃສ່ແຖວ, ແລະສົ່ງການກວດສອບໃຫ້ pi
- `PI_WEB_TOKEN` ສຳລັບການເປີດເຜີຍໃນ LAN ຢ່າງປອດໄພ — ຕ້ອງມີໂດຍຄ່າເລີ່ມຕົ້ນສຳລັບການຜູກມັດທີ່ບໍ່ແມ່ນ loopback ທີ່ຊັດເຈນ

### ການອ່ານເຊັດຊັນ

- ເບິ່ງເຊັດຊັນຕາມໂຄງການ, ຄົ້ນຫາດ້ວຍຊື່, ແລະນຳທາງຜ່ານແຜນຜັງຂໍ້ຄວາມທັງໝົດ
- ປ່ຽນຊື່ເຊັດຊັນ, ແລະເກັບຖ້ຳ ຫຼືລຶບເຊັດຊັນ ຫຼືໂຄງການທັງໜ່ວຍ, ຈາກແຖບຂ້າງ
- ຫົວຂໍ້ເຊັດຊັນອັດຕະໂນມັດ
- ແທັບ Artifacts ສຳລັບໄຟລ໌ທີ່ເອີເຈນຂຽນ ແລະບລັອກໂຄ້ດທີ່ໃຫຍ່ກວ່າ; ບັນທຶກ ແລະຄຳອະທິບາຍໃນແຖບຂ້າງດຽວກັນ
- ການອັບເດດແບບເພີ່ມສະສົມແບບສົດໆຂະນະທີ່ pi ຍັງເຮັດວຽກຢູ່ (ຜ່ານ fsnotify; ຄວາມໜ່ວງຊ້າ ~ms)
- ໂໝດຕິດຕາມສຳລັບການເບິ່ງເຊັດຊັນທີ່ເຄື່ອນໄຫວ
- ລິ້ງເລິກໄປຫາແຕ່ລະຂໍ້ຄວາມ
- ໂທເຄັນ, ຄ່າໃຊ້ຈ່າຍ, ແລະການໃຊ້ໂມເດວຕໍ່ເຊັດຊັນ
- ການແຈ້ງເຕືອນສຽງ, ເບຣົາເຊີ, ແລະ (ຜ່ານ HTTPS) ການແຈ້ງເຕືອນແບບພຸຊເມື່ອການຕອບສະໜອງພ້ອມແລ້ວ
- ດາວໂຫຼດເຊັດຊັນເປັນ JSONL
- ແບ່ງປັນສະແນບສະຖິດເປັນ GitHub Gists ແບບລັບ
- ຄຳສັ່ງ pi `/web`, `/remote`, `/refresh`, ແລະ `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) ສຳລັບເປີດເຊັດຊັນ, QR ທາງໄກ, ການຊິງຄ໌ເຊັດຊັນ, ແລະການຈັດການເຊີບເວີ ແລະໂທເຄັນຂອງມັນ
- `/skill:pi-web-schedule`, `/skill:pi-web-notes`, `/skill:pi-web-settings` (`pi-web-ctl`) ເພື່ອໃຫ້ເຊັດຊັນຈັດການຕາຕະລາງເວລາ, ສະຄຣັດແພດຂອງໂຄງການ, ແລະການຕັ້ງຄ່າໃນພາສາທຳມະຊາດ

## ຂໍ້ກຳນົດ

- [Go](https://go.dev) 1.25+ (ສຳລັບການສ້າງຈາກຊອດໂຄດເທົ່ານັ້ນ)
- `pi` ໃນ `PATH` ຂອງທ່ານ ສຳລັບການສົນທະນາໃນເບຣົາເຊີ/ການສະຫຼັບໂມເດວ
- ທາງເລືອກ: `gh` ສຳລັບການແບ່ງປັນ
- ໃນ Windows: pi ຕ້ອງການເຊວ bash ສຳລັບເຄື່ອງມືເຊວຂອງມັນ — [Git for Windows](https://git-scm.com/download/win) ພຽງພໍ (ເບິ່ງເອກະສານ Windows ຂອງ pi)

## ການຕິດຕັ້ງ

### ແພັກເກັດ Pi (ແນະນຳ)

```bash
pi install npm:@ygncode/pi-web@beta
```

ຄຳສັ່ງດຽວນີ້:
- ຕິດຕັ້ງແພັກເກັດ npm pi ພາຍໃຕ້ໄດເລກະທໍຣີແພັກເກັດຂອງ pi
- ຮັນສະຄຣິບ `postinstall` ຂອງແພັກເກັດ (`install.sh`, ຫຼື `install.ps1` ໃນ Windows)
- ດາວໂຫຼດໄບນາຣີ pi-web ທີ່ກົງກັບເວີຊັນແພັກເກັດ ແລະແພລດຟອມຂອງທ່ານຈາກ GitHub Releases
- ຕິດຕັ້ງມັນໄປທີ່ `~/.pi/agent/bin/pi-web` (`pi-web.exe` ໃນ Windows)
- ຕັ້ງຄ່າເລີ່ມຕົ້ນອັດຕະໂນມັດເມື່ອເຂົ້າສູ່ລະບົບ (launchd ໃນ macOS, systemd ໃນ Linux, ຕົວເລີ່ມ Run-key ໃນ Windows)
- ລົງທະບຽນຄຳສັ່ງ pi `/web`, `/remote`, `/refresh`, ແລະ `/pi-web` (ຮັນ `/pi-web help` ສຳລັບຄຳສັ່ງຍ່ອຍ, ລວມທັງ `token` ແລະ `set-token`)

ການຕັ້ງຫົວຂໍ້ເຊັດຊັນອັດຕະໂນມັດຖືກສ້າງມາໃນ pi-web (ບໍ່ແມ່ນສ່ວນຂະຫຍາຍ) ແລະຕັ້ງຄ່າໃນໜ້າ `/settings`. ມັນເປີດໃຊ້ງານໂດຍຄ່າເລີ່ມຕົ້ນ: pi-web ຕັ້ງຊື່ເຊັດຊັນອັດຕະໂນມັດໂດຍໃຊ້ວິທີການຄຳສັບໃນຕົວທີ່ບໍ່ເສຍຄ່າ (ບໍ່ໃຊ້ AI), ຕັ້ງຫົວຂໍ້ໃໝ່ທຸກຄັ້ງທີ່ມີຂໍ້ຄວາມໃໝ່. ທ່ານສາມາດປ່ຽນໄປຕັ້ງຫົວຂໍ້ຄັ້ງດຽວຕໍ່ເຊັດຊັນ, ແລະ/ຫຼືເລືອກໂມເດວເພື່ອຂຽນຫົວຂໍ້ທີ່ສະຫຼາດກວ່າແທນວິທີການຄຳສັບ.

ໃນ Linux, ການເລີ່ມຕົ້ນອັດຕະໂນມັດຖືກຕັ້ງຄ່າເປັນບໍລິການ systemd ຂອງຜູ້ໃຊ້ທີ່ `~/.config/systemd/user/pi-web.service`. ຕົວຕິດຕັ້ງຂຽນ `ExecStart` ຄືນໃໝ່ເປັນເສັ້ນທາງໄບນາຣີທີ່ຕິດຕັ້ງຈິງ. ຖ້າ Tailscale ສາມາດໃຊ້ໄດ້ໃນຂະນະຮັນ, pi-web ເຜີຍແຜ່ເຊີບເວີ localhost ດ້ວຍ Tailscale Serve HTTPS. ຖ້າ systemd ຂອງຜູ້ໃຊ້ບໍ່ສາມາດໃຊ້ໄດ້, ຮັນມັນດ້ວຍມືດ້ວຍ `~/.pi/agent/bin/pi-web -o`.

ເພື່ອຕິດຕັ້ງສະເພາະໂຄງການໃດໜຶ່ງ (ແບ່ງປັນກັບທີມຂອງທ່ານຜ່ານ `.pi/settings.json`):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

ຈາກນັ້ນເລີ່ມ pi ຄືນໃໝ່ (ຫຼືຮັນ `/reload`), ແລະໃຊ້ `/web`, `/pi-web`, `/remote`, `/refresh`. ຈັດການໂທເຄັນການເຂົ້າເຖິງຂອງທ່ານດ້ວຍ `/pi-web token` ແລະ `/pi-web set-token`.

ຖ້າ npm ຢຸດດ້ວຍ `ENOTEMPTY` ຂະນະປ່ຽນຊື່ `@ygncode/pi-web`, ໃຫ້ລຶບໄດເລກະທໍຣີສຳຮອງທີ່ເຊື່ອງໄວ້ເກົ່າຂອງ npm ແລະຕິດຕັ້ງຊ່ອງທາງ beta ຄືນໃໝ່:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### ການຕິດຕັ້ງດ່ວນ (ບໍ່ຕ້ອງການເຄື່ອງມືສ້າງ)

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

ອັນນີ້ດາວໂຫຼດໄບນາຣີ pi-web ລ່າສຸດ, ຕິດຕັ້ງມັນໄປທີ່ `/usr/local/bin` (`~/.pi/agent/bin` ໃນ Windows), ແລະຕັ້ງຄ່າເລີ່ມຕົ້ນອັດຕະໂນມັດເມື່ອເຂົ້າສູ່ລະບົບ. ບໍ່ຈຳເປັນຕ້ອງມີ Go, Node, ຫຼື pi.

### ດາວໂຫຼດໄບນາຣີ

ໄບນາຣີທີ່ສ້າງໄວ້ກ່ອນແມ່ນແນບໃສ່ແຕ່ລະ [GitHub Release](https://github.com/ygncode/pi-web/releases).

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

ຈາກນັ້ນຍ້າຍມັນໄປທີ່ PATH ຂອງທ່ານ:

```bash
cp pi-web ~/.pi/agent/bin/
# or system-wide:
sudo cp pi-web /usr/local/bin/
```

### ສ້າງຈາກຊອດໂຄດ

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build   # builds the Vite bundle, then embeds it into the Go binary

# optional: put it on PATH
cp pi-web ~/.pi/agent/bin/
```

ຊຸດ frontend ຖືກຝັງໂດຍ `web/assets_embed.go`, ດັ່ງນັ້ນ `go build` ຕ້ອງມີ `web/dist` ຢູ່ກ່ອນ. `make build` ເຮັດທັງສອງຂັ້ນຕອນຕາມລຳດັບ; ຖ້າທ່ານສ້າງດ້ວຍມື, ໃຫ້ຮັນ `npm --prefix web install && npm --prefix web run build` ກ່ອນ `go build ./cmd/pi-web`.

### ພັດທະນາຄຽງຄູ່ກັບອິນສະແຕນທີ່ຕິດຕັ້ງແລ້ວ

ປ່ອຍໃຫ້ອິນສະແຕນທີ່ຕິດຕັ້ງແລ້ວເຮັດວຽກຢູ່ພອດ `31415`, ຈາກນັ້ນເລີ່ມ checkout ຂອງຊອດໃນໂໝດພັດທະນາ:

```bash
make dev
```

ເປີດ `http://127.0.0.1:31416`. `make dev` ຕັ້ງສະພາບແວດລ້ອມພັດທະນາພາຍໃນ `PI_WEB_DEV=1`, ດັ່ງນັ້ນ checkout ຂອງຊອດຈະແບ່ງປັນເຊັດຊັນ, ການຕັ້ງຄ່າ, ແລະຂໍ້ມູນ SQLite ກັບອິນສະແຕນທີ່ຕິດຕັ້ງແລ້ວ ຂະນະທີ່ຮັກສາລັອກ runtime ພັດທະນາ ແລະໄຟລ໌ສະຖານະແຍກຕ່າງຫາກ. ອິນສະແຕນທີ່ຕິດຕັ້ງຕາມປົກກະຕິ ແລະທີ່ເລີ່ມດ້ວຍມືບໍ່ມີການປ່ຽນແປງ ແລະຍັງຮັກສາພຶດຕິກຳອິນສະແຕນດຽວເໝືອນເດີມ.

ເພື່ອປ້ອງກັນວຽກອັດຕະໂນມັດຊ້ຳຊ້ອນ, ໂໝດພັດທະນາບໍ່ຮັນວົງຈອນຕາຕະລາງເວລາ, ຕົວລະບາຍຄິວການສົນທະນາ, ການຕັ້ງຫົວຂໍ້ອັດຕະໂນມັດ, ຫຼືການແຈ້ງເຕືອນແບບພຸຊ. ຄຳຂໍໂດຍກົງທີ່ເຮັດຜ່ານ UI ພັດທະນາຍັງເຮັດວຽກໄດ້. ຢ່າຂັບເຊັດຊັນການສົນທະນາດຽວກັນຈາກທັງສອງອິນສະແຕນພ້ອມກັນ; ແຕ່ລະຂະບວນການມີຕົວຈັດການ RPC worker ຂອງຕົນເອງ.

`make dev` ຕ້ອງການ [Air](https://github.com/air-verse/air) ສຳລັບ Go hot reload:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` ແມ່ນໂຄງສ້າງເຄື່ອງມືພັດທະນາ, ບໍ່ແມ່ນໂໝດຫຼາຍອິນສະແຕນໃນການຜະລິດທີ່ໄດ້ຮັບການສະໜັບສະໜູນ.

## ຖອນການຕິດຕັ້ງ

```bash
pi remove npm:@ygncode/pi-web@beta
```

ອັນນີ້ຮັນສະຄຣິບ `preuninstall` ຂອງແພັກເກັດ (`uninstall.sh`, ຫຼື `uninstall.ps1` ໃນ Windows), ເຊິ່ງຢຸດອິນສະແຕນທີ່ກຳລັງເຮັດວຽກ ແລະລຶບ:

- ໄບນາຣີ pi-web (`~/.pi/agent/bin/pi-web`, ຫຼື `/usr/local/bin/pi-web` ສຳລັບການຕິດຕັ້ງແບບຕັ້ງຢູ່ຕ່າງຫາກ)
- ໄຟລ໌ເວີຊັນ (`~/.pi/agent/pi-web-version`)
- ໄຟລ໌ສະຖານະ runtime (`~/.pi/agent/pi-web/pi-web-state.json`)
- ການຕັ້ງຄ່າເລີ່ມຕົ້ນອັດຕະໂນມັດ (launchd plist ໃນ macOS, systemd user service ໃນ Linux, ລາຍການ Run-key + ສະຄຣິບຕົວເລີ່ມໃນ Windows)

ຂໍ້ມູນຂອງທ່ານຖືກຮັກສາໄວ້ ດັ່ງນັ້ນການຕິດຕັ້ງຄືນໃໝ່ພາຍຫຼັງຈະເລີ່ມຕໍ່ຈາກຈຸດທີ່ທ່ານຢຸດໄວ້:
`~/.pi/agent/pi-web.sqlite`, ໄຟລ໌ເຊັດຊັນຂອງທ່ານພາຍໃຕ້ `~/.pi/agent/sessions/`,
ແລະ `~/.config/pi-web/env` (ລວມທັງ `PI_WEB_TOKEN`). ລຶບສິ່ງເຫຼົ່ານັ້ນດ້ວຍມື ຖ້າທ່ານຕ້ອງການເລີ່ມເປົ່າສະອາດ.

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

ໂດຍຄ່າເລີ່ມຕົ້ນ, pi-web ຜູກມັດກັບ `127.0.0.1`. ຖ້າ Tailscale ກຳລັງເຮັດວຽກກັບ MagicDNS **ແລະ `PI_WEB_TOKEN` ຖືກຕັ້ງ**, pi-web ຍັງຮັນ `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` ແລະພິມ URL tailnet HTTPS. ຖ້າບໍ່ມີໂທເຄັນ, pi-web ຈະຢູ່ພຽງ loopback ແລະຂ້າມ Tailscale Serve, ດັ່ງນັ້ນອຸປະກອນອື່ນໃນ tailnet ບໍ່ສາມາດເຂົ້າເຖິງເອີເຈນໂດຍບໍ່ມີການຢືນຢັນຕົວຕົນ. ການຜູກມັດທີ່ບໍ່ແມ່ນ loopback ທີ່ຊັດເຈນໃດກໍຕ້ອງການ `PI_WEB_TOKEN` ໃຫ້ຕັ້ງ; ສົ່ງ `--insecure` ເພື່ອຂ້າມ ສຳລັບການທົດສອບໃນເຄືອຂ່າຍທ້ອງຖິ່ນ.

## ການເຂົ້າເຖິງທາງໄກ

ປ່ອຍໃຫ້ pi-web ຟັງຢູ່ທ້ອງຖິ່ນ, ຈາກນັ້ນໃຊ້ URL Tailscale HTTPS ທີ່ພິມອອກມາຈາກໂທລະສັບ ຫຼືແລັບທັອບຂອງທ່ານໃນ tailnet.

ໃນ macOS, ຕິດຕັ້ງແລະເປີດ Tailscale ແບບກົດປະຕິສຳພັນ, ອະນຸມັດການຮ້ອງຂໍຜູ້ດູແລລະບົບ, ແລະເຂົ້າສູ່ລະບົບ. ຈາກນັ້ນຮັນ `/pi-web restart`, ຕາມດ້ວຍ `/remote`.

ໃນ Linux, ອະນຸຍາດໃຫ້ຜູ້ໃຊ້ຂອງທ່ານຈັດການ Tailscale ກ່ອນຕິດຕັ້ງ/ຮັນ pi-web, ບໍ່ດັ່ງນັ້ນ `tailscale serve` ອາດຕ້ອງການ sudo ແລະການເລີ່ມຕົ້ນອັດຕະໂນມັດອາດລົ້ມເຫຼວ:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> ໂດຍຄ່າເລີ່ມຕົ້ນ, pi-web ປະຕິເສດການຜູກມັດກັບທີ່ຢູ່ທີ່ບໍ່ແມ່ນ loopback ເວັ້ນເສຍແຕ່ `PI_WEB_TOKEN` ຖືກຕັ້ງ — ບໍ່ດັ່ງນັ້ນ ຜູ້ໃດກໍຕາມທີ່ເຂົ້າເຖິງທີ່ຢູ່ທີ່ຖືກຜູກມັດໄດ້ ອາດເບິ່ງເຊັດຊັນ ແລະສົ່ງຄຳແນະນຳໃຫ້ pi ໄດ້. ເພື່ອຂ້າມກົດປ້ອງກັນນີ້ສຳລັບການທົດສອບໃນເຄືອຂ່າຍທ້ອງຖິ່ນ, ສົ່ງ `--insecure`. **ຢ່າໃຊ້ `--insecure` ໃນ Tailscale ຫຼືທີ່ຢູ່ໃດກໍຕາມທີ່ເຂົ້າເຖິງໄດ້ຈາກພາຍນອກເຄື່ອງຂອງທ່ານ.**
>
> ລູກຂ່າຍສາມາດສົ່ງໂທເຄັນຜ່ານຫົວຂໍ້ `Authorization: Bearer <token>`, ຫົວຂໍ້ `X-Pi-Token`, ຫຼືຄັ້ງດຽວຜ່ານ `?token=<token>` (ຫຼືການຮ້ອງຂໍເຂົ້າສູ່ລະບົບ). ເມື່ອໂທເຄັນມາທາງ query string, pi-web ຕັ້ງຄຸກກີ້ `pi_token` ແລະປ່ຽນເສັ້ນທາງໄປ URL ດຽວກັນທີ່ຖອດໂທເຄັນອອກແລ້ວ, ດັ່ງນັ້ນມັນຈະບໍ່ຄ້າງຢູ່ໃນແຖບທີ່ຢູ່ ຫຼືປະຫວັດເບຣົາເຊີ. ໃຫ້ໃຊ້ຮູບແບບຫົວຂໍ້ສຳລັບສະຄຣິບ ແລະອັດຕະໂນມັດ.

## ການສົນທະນາໃນເບຣົາເຊີ

ເປີດໜ້າເຊັດຊັນ ແລະໃຊ້ຊ່ອງພິມຢູ່ດ້ານລຸ່ມເພື່ອສືຕໍ່ເຊັດຊັນນັ້ນໂດຍກົງ.

- `Enter` ສົ່ງ, `Shift+Enter` ໃສ່ຂຶ້ນແຖວໃໝ່
- ວາງຮູບພາບໂດຍກົງໃນຊ່ອງພິມ, ຫຼືເລືອກພວກມັນດ້ວຍປຸ່ມແນບ
- ຕົວເລືອກໂມເດວ ແລະຕົວເລືອກລະດັບຄວາມຄິດຢູ່ໃນແຖບເຄື່ອງມືຂອງຊ່ອງພິມ — ການປ່ຽນແປງຈະນຳໃຊ້ກັບ pi worker ທີ່ຢູ່ຂ້າງລຸ່ມທັນທີ
- ຂະນະທີ່ pi ກຳລັງເຮັດວຽກ, `Enter` ຊີ້ນຳການຕອບສະໜອງປັດຈຸບັນ; ປຸ່ມ Queue ຖືຂໍ້ຄວາມໄວ້ຈົນກວ່າການຮັນຈະສິ້ນສຸດ
- ພິມ `/` ຢູ່ຕົ້ນຂໍ້ຄວາມສຳລັບແມ່ແບບພຣອມພຣັມ ແລະທັກສະ, ຫຼື `@` ບ່ອນໃດກໍໄດ້ ສຳລັບເສັ້ນທາງໄຟລ໌ ຫຼືໂຟນເດີ
- ແຕ່ລະເຊັດຊັນທີ່ເຄື່ອນໄຫວໄດ້ຮັບ `pi --mode rpc` worker ຂອງຕົນເອງ, ດັ່ງນັ້ນເຊັດຊັນຕ່າງໆຈະບໍ່ຂັດຂວາງກັນ

## ການແບ່ງປັນເຊັດຊັນ

ເປີດເມນູການດຳເນີນການຂອງເຊັດຊັນໃນໜ້າເຊັດຊັນ ແລະເລືອກ **Share** ເພື່ອສ້າງ GitHub Gist ແບບລັບ.

ຂໍ້ກຳນົດ:
- ຕິດຕັ້ງ `gh` ແລ້ວ
- ເຮັດ `gh auth login` ແລ້ວ

ການແບ່ງປັນສົ່ງກັບຄືນ:
- URL ຂອງ gist ແບບລັບ
- URL ຕົວຢ່າງຢູ່ `https://pi.dev/session/#<gistId>`

gist ທີ່ແບ່ງປັນແມ່ນສະແນບສະຖິດ ແລະບໍ່ອັບເດດແບບສົດໆ.

## ການເລີ່ມຕົ້ນອັດຕະໂນມັດເມື່ອເຂົ້າສູ່ລະບົບ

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

> ເພື່ອໃຫ້ບໍລິການເລີ່ມຕົ້ນຕອນບູດ (ກ່ອນເຂົ້າສູ່ລະບົບ), ໃຫ້ໃຊ້ບໍລິການລະບົບແທນ:
> ຄັດລອກ `init/pi-web.service` ໄປທີ່ `/etc/systemd/system/` ແລະໃຊ້ `sudo systemctl`.

### Windows

ຕົວຕິດຕັ້ງຕັ້ງຄ່າອັນນີ້ໂດຍອັດຕະໂນມັດ, ໂດຍບໍ່ຕ້ອງການສິດຜູ້ດູແລລະບົບ: ລາຍການ
`pi-web` ພາຍໃຕ້ `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`
ເລີ່ມ `~/.config/pi-web/pi-web-start.vbs` ເມື່ອເຂົ້າສູ່ລະບົບ, ເຊິ່ງເລີ່ມໄບນາຣີແບບເຊື່ອງ
(ບໍ່ມີໜ້າຕ່າງ console) ຫຼັງຈາກໂຫຼດ `~/.config/pi-web/env`
(`PI_WEB_TOKEN`, `PATH`, ...).

ເພື່ອຈັດການດ້ວຍມື:

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

ບໍ່ມີການກຳກັບດູແລບໍລິການໃນ Windows: ຖ້າ pi-web ຂັດຂ້ອງ ມັນຈະຢູ່ໃນສະຖານະຢຸດຈົນກວ່າຈະເຂົ້າສູ່ລະບົບຄັ້ງຕໍ່ໄປ (launchd/systemd ເລີ່ມມັນຄືນໃໝ່ອັດຕະໂນມັດໃນແພລດຟອມອື່ນ).
