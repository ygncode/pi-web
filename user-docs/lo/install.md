# ການຕິດຕັ້ງ ແລະ ການນຳໃຊ້

## ຄຸນສົມບັດ

### ການຄວບຄຸມທາງໄກ

- ສືບຕໍ່ເຊສຊັນໃດ Fortune ຈາກບຣາວເຊີດ້ວຍຂໍ້ຄວາມ ຫຼື ໄຟລ໌ຮູບພາບແນບ
- ເລີ່ມເຊສຊັນໃໝ່ສຳລັບເສັ້ນທາງໂປເຈັກໃດ Fortune ໄດ້ໂດຍກົງຈາກ web UI
- ການສະຫຼັບໂມເດວໃນບຣາວເຊີ ແລະ ຕົວເລືອກລະດັບການຄິດ, ຕໍ່ເຊສຊັນ
- ສະຖານະ worker ຕໍ່ເຊສຊັນ (idle / running / error) ພ້ອມການຟື້ນຕົວອັດຕະໂນມັດເມື່ອຂັດຂ້ອງ
- ຫຼາຍເຊສຊັນເຮັດວຽກຂະໜານກັນ — ເລີ່ມວຽກໃນເຊສຊັນໜຶ່ງ, ເບິ່ງອີກເຊສຊັນໜຶ່ງສະຕຣີມ
- `PI_WEB_TOKEN` ສຳລັບການເປີດເຜີຍ LAN ຢ່າງປອດໄພ — ຕ້ອງການໂດຍຄ່າເລີ່ມຕົ້ນສຳລັບການຜູກ non-loopback ໃດ Fortune

### ການອ່ານເຊສຊັນ

- ເບິ່ງເຊສຊັນຂ້າມໂປເຈັກດ້ວຍຕົວກອງ, ການຄົ້ນຫາ, ແລະ ການນຳທາງສາຂາແບບເຕັມ
- ການອັບເດດແບບເພີ່ມເຕີມສົດໆ ຂະນະທີ່ pi ຍັງເຮັດວຽກຢູ່ (ຜ່ານ fsnotify; ຄວາມໜ່ວງຊ້າ ~ms)
- ໂໝດຕິດຕາມສຳລັບການເບິ່ງເຊສຊັນທີ່ກຳລັງເຮັດວຽກ
- ລິ້ງເລິກໄປຫາຂໍ້ຄວາມແຕ່ລະຂໍ້
- ດາວໂຫຼດເຊສຊັນເປັນ JSONL
- ແບ່ງປັນສະແນັບຊັອດຄົງທີ່ເປັນ GitHub Gist ລັບ
- ສ່ວນຂະຫຍາຍ pi `/web`, `/remote`, `/refresh`, `/pi-web token` ແລະ `/pi-web set-token` ສຳລັບການເປີດເຊສຊັນ, QR ທາງໄກ, ການຊິງຄ໌ເຊສຊັນ, ແລະ ການຈັດການໂທເຄັນ
- `/skill:pi-web` (`pi-web-ctl`) ເພື່ອໃຫ້ເຊສຊັນຂັບຂີ່ pi-web ໄດ້ດ້ວຍພາສາທຳມະຊາດ: ສ້າງ, ປ່ຽນຊື່ ແລະ ສົ່ງຂໍ້ຄວາມຫາເຊສຊັນ, ເພີ່ມໂປເຈັກ, ແລະ ຈັດການກຳນົດເວລາ, ສະແກຣັດແພັດຂອງໂປເຈັກ ແລະ ການຕັ້ງຄ່າ

## ຂໍ້ກໍານົດ

- [Go](https://go.dev) 1.25+ (ສຳລັບການສ້າງຈາກຊອດເທົ່ານັ້ນ)
- `pi` ໃນ `PATH` ຂອງທ່ານ ສຳລັບການແຊັດ/ສະຫຼັບໂມເດວໃນບຣາວເຊີ
- ທາງເລືອກ: `gh` ສຳລັບການແບ່ງປັນ
- ເທິງ Windows: pi ຕ້ອງການເຊວ bash ສຳລັບເຄື່ອງມືເຊວຂອງມັນ — [Git for Windows](https://git-scm.com/download/win) ກໍພໍ (ເບິ່ງເອກະສານ Windows ຂອງ pi)

## ການຕິດຕັ້ງ

### ແພັກເກັດ Pi (ແນະນຳ)

```bash
pi install npm:@ygncode/pi-web@beta
```

ຄຳສັ່ງດຽວນີ້:
- ຕິດຕັ້ງແພັກເກັດ npm pi ໄວ້ໃນໄດເຣັກທໍຣີແພັກເກັດຂອງ pi
- ແລ່ນສະຄຣິບ `postinstall` ຂອງແພັກເກັດ (`install.sh`, ຫຼື `install.ps1` ເທິງ Windows)
- ດາວໂຫຼດໄບນາຣີ pi-web ທີ່ກົງກັບເວີຊັນແພັກເກັດ ແລະ ແພລດຟອມຂອງທ່ານຈາກ GitHub Releases
- ຕິດຕັ້ງມັນໄປທີ່ `~/.pi/agent/bin/pi-web` (`pi-web.exe` ເທິງ Windows)
- ຕັ້ງຄ່າເລີ່ມອັດຕະໂນມັດເມື່ອເຂົ້າສູ່ລະບົບ (launchd ເທິງ macOS, systemd ເທິງ Linux, ຕົວເປີດ Run-key ເທິງ Windows)
- ລົງທະບຽນຄຳສັ່ງ pi `/web`, `/remote`, `/refresh`, `/pi-web token`, ແລະ `/pi-web set-token`

ການຕັ້ງຊື່ເຊສຊັນອັດຕະໂນມັດຖືກສ້າງໄວ້ໃນ pi-web ເອງ (ບໍ່ແມ່ນສ່ວນຂະຫຍາຍ) ແລະ ຕັ້ງຄ່າໄດ້ໃນໜ້າ `/settings`. ມັນເປີດໃຊ້ໂດຍຄ່າເລີ່ມຕົ້ນ: pi-web ຕັ້ງຊື່ເຊສຊັນອັດຕະໂນມັດໂດຍໃຊ້ heuristic ຄຳສັບທີ່ມີໃນຕົວ (ບໍ່ໃຊ້ AI), ຕັ້ງຊື່ໃໝ່ທຸກຄັ້ງທີ່ມີຂໍ້ຄວາມໃໝ່. ທ່ານສາມາດປ່ຽນໄປຕັ້ງຊື່ຄັ້ງດຽວຕໍ່ເຊສຊັນ, ແລະ/ຫຼື ເລືອກໂມເດວເພື່ອຂຽນຊື່ທີ່ສະຫຼາດກວ່າແທນ heuristic.

ເພື່ອຕິດຕັ້ງສະເພາະໂປເຈັກໃດ Fortune (ແບ່ງປັນກັບທີມຂອງທ່ານຜ່ານ `.pi/settings.json`):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

ຈາກນັ້ນເລີ່ມ pi ໃໝ່ (ຫຼື ແລ່ນ `/reload`), ແລະ ໃຊ້ `/web`, `/pi-web`, `/remote`, `/refresh`. ຈັດການໂທເຄັນເຂົ້າເຖິງຂອງທ່ານດ້ວຍ `/pi-web token` ແລະ `/pi-web set-token`.

ຖ້າ npm ຍົກເລີກດ້ວຍ `ENOTEMPTY` ຂະນະປ່ຽນຊື່ `@ygncode/pi-web`, ໃຫ້ລຶບໄດເຣັກທໍຣີສຳຮອງທີ່ເຊື່ອງຢູ່ທີ່ຄ້າງຂອງ npm ແລະ ຕິດຕັ້ງຊ່ອງ beta ໃໝ່:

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

ອັນນີ້ດາວໂຫຼດໄບນາຣີ pi-web ລ່າສຸດ, ຕິດຕັ້ງໄປທີ່ `/usr/local/bin` (`~/.pi/agent/bin` ເທິງ Windows), ແລະ ຕັ້ງຄ່າເລີ່ມອັດຕະໂນມັດເມື່ອເຂົ້າສູ່ລະບົບ. ບໍ່ຕ້ອງການ Go, Node, ຫຼື pi.

### ດາວໂຫຼດໄບນາຣີ

ໄບນາຣີທີ່ສ້າງໄວ້ກ່ອນແລ້ວຖືກແນບໃສ່ [GitHub Release](https://github.com/ygncode/pi-web/releases) ແຕ່ລະອັນ.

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
# ຫຼື ທົ່ວລະບົບ:
sudo cp pi-web /usr/local/bin/
```

### ສ້າງຈາກຊອດ

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build   # builds the Vite bundle, then embeds it into the Go binary

# optional: put it on PATH
cp pi-web ~/.pi/agent/bin/
```

ບັນດາ frontend bundle ຖືກຝັງໂດຍ `web/assets_embed.go`, ດັ່ງນັ້ນ `go build` ຕ້ອງໃຫ້ `web/dist` ມີຢູ່ກ່ອນ. `make build` ເຮັດທັງສອງຂັ້ນຕອນຕາມລຳດັບ; ຖ້າທ່ານສ້າງເອງ, ໃຫ້ແລ່ນ `npm --prefix web install && npm --prefix web run build` ກ່ອນ `go build ./cmd/pi-web`.

### ພັດທະນາຄູ່ກັບອິນສະແຕນທີ່ຕິດຕັ້ງແລ້ວ

ປ່ອຍໃຫ້ອິນສະແຕນທີ່ຕິດຕັ້ງແລ້ວລັນຢູ່ທີ່ພອດ `31415`, ແລ້ວເລີ່ມ source checkout ໃນໂໝດພັດທະນາ:

```bash
make dev
```

ເປີດ `http://127.0.0.1:31416`. `make dev` ຕັ້ງສະພາບແວດລ້ອມພັດທະນາພາຍໃນ `PI_WEB_DEV=1`, ດັ່ງນັ້ນ source checkout ຈຶ່ງໃຊ້ເຊສຊັນ, ການຕັ້ງຄ່າ, ແລະ ຂໍ້ມູນ SQLite ຮ່ວມກັບອິນສະແຕນທີ່ຕິດຕັ້ງແລ້ວ ໃນຂະນະທີ່ຍັງມີ runtime lock ແລະ ໄຟລ໌ສະຖານະການພັດທະນາແຍກຕ່າງຫາກ. ອິນສະແຕນທີ່ຕິດຕັ້ງປົກກະຕິ ແລະ ທີ່ເລີ່ມດ້ວຍມືຍັງບໍ່ປ່ຽນແປງ ແລະ ຍັງຮັກສາພາກປະຕິບັດການ single-instance ແບບເດີມ.

ເພື່ອປ້ອງກັນວຽກອັດຕະໂນມັດທີ່ຊ້ຳຊ້ອນ, ໂໝດພັດທະນາບໍ່ແລ່ນ schedule loop, ຕົວດຶງຄິວແຊັດ, ການຕັ້ງຊື່ອັດຕະໂນມັດ, ຫຼື ການແຈ້ງເຕືອນແບບ push. ຄຳຮ້ອງຂໍກົງທີ່ເຮັດຜ່ານ UI ພັດທະນາຍັງເຮັດວຽກໄດ້ປົກກະຕິ. ຢ່າຂັບຂີ່ເຊສຊັນແຊັດດຽວກັນຈາກທັງສອງອິນສະແຕນພ້ອມກັນ; ແຕ່ລະກະບວນການມີ RPC worker manager ຂອງຕົນເອງ.

`make dev` ຕ້ອງການ [Air](https://github.com/air-verse/air) ສຳລັບ Go hot reload:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` ແມ່ນໂຄງຮ່າງຊ່ວຍສຳລັບການພັດທະນາ, ບໍ່ແມ່ນໂໝດ multi-instance ສຳລັບ production ທີ່ຮອງຮັບ.

## ການຖອນຕິດຕັ້ງ

```bash
pi remove npm:@ygncode/pi-web@beta
```

ອັນນີ້ແລ່ນສະຄຣິບ `preuninstall` ຂອງແພັກເກັດ (`uninstall.sh`, ຫຼື `uninstall.ps1` ເທິງ Windows), ເຊິ່ງຢຸດອິນສະແຕນທີ່ກຳລັງແລ່ນຢູ່ ແລະ ລຶບ:

- ໄບນາຣີ pi-web (`~/.pi/agent/bin/pi-web`, ຫຼື `/usr/local/bin/pi-web` ສຳລັບການຕິດຕັ້ງແບບດ່ຽວ)
- ໄຟລ໌ເວີຊັນ (`~/.pi/agent/pi-web-version`)
- ໄຟລ໌ສະຖານະ runtime (`~/.pi/agent/pi-web/pi-web-state.json`)
- ການຕັ້ງຄ່າເລີ່ມອັດຕະໂນມັດ (launchd plist ເທິງ macOS, systemd user service ເທິງ Linux, ລາຍການ Run-key + ສະຄຣິບເປີດເທິງ Windows)

ຂໍ້ມູນຂອງທ່ານຖືກເກັບຮັກສາໄວ້ ເພື່ອໃຫ້ການຕິດຕັ້ງໃໝ່ພາຍຫຼັງສືບຕໍ່ຈາກຈຸດທີ່ທ່ານຢຸດໄວ້: `~/.pi/agent/pi-web.sqlite`, ໄຟລ໌ເຊສຊັນຂອງທ່ານໃຕ້ `~/.pi/agent/sessions/`, ແລະ `~/.config/pi-web/env` (ລວມທັງ `PI_WEB_TOKEN`). ໃຫ້ລຶບສິ່ງເຫຼົ່ານັ້ນດ້ວຍມື ຖ້າທ່ານຕ້ອງການເລີ່ມໃໝ່ສະອາດ.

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

ໂດຍຄ່າເລີ່ມຕົ້ນ, pi-web ຜູກກັບ `127.0.0.1`. ຖ້າ Tailscale ກຳລັງແລ່ນດ້ວຍ MagicDNS **ແລະ `PI_WEB_TOKEN` ຖືກຕັ້ງໄວ້**, pi-web ຍັງແລ່ນ `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` ແລະ ພິມ URL tailnet ແບບ HTTPS. ຖ້າບໍ່ມີໂທເຄັນ, pi-web ຈະຢູ່ແບບ loopback-only ແລະ ຂ້າມ Tailscale Serve, ດັ່ງນັ້ນເພື່ອນຮ່ວມ tailnet ຈຶ່ງບໍ່ສາມາດເຂົ້າເຖິງ agent ໂດຍບໍ່ມີການພິສູດຕົວຕົນ. ການຜູກ non-loopback ໃດ Fortune ທີ່ລະບຸຊັດເຈນຍັງຕ້ອງການໃຫ້ຕັ້ງ `PI_WEB_TOKEN`; ຜ່ານ `--insecure` ເພື່ອຂ້າມການປ້ອງກັນນີ້ສຳລັບການທົດສອບໃນເຄືອຂ່າຍທ້ອງຖິ່ນ.

## ການເຂົ້າເຖິງທາງໄກ

ປ່ອຍໃຫ້ pi-web ຟັງຢູ່ທ້ອງຖິ່ນ, ແລ້ວໃຊ້ URL Tailscale HTTPS ທີ່ພິມອອກຈາກໂທລະສັບ ຫຼື ແລັບທັອບຂອງທ່ານທີ່ຢູ່ໃນ tailnet.

ເທິງ macOS, ຕິດຕັ້ງ ແລະ ເປີດ Tailscale ແບບ interactive, ອະນຸມັດການຖາມສິດຜູ້ດູແລລະບົບ, ແລະ ເຂົ້າສູ່ລະບົບ. ຈາກນັ້ນແລ່ນ `/pi-web restart`, ຕາມດ້ວຍ `/remote`.

ເທິງ Linux, ອະນຸຍາດໃຫ້ຜູ້ໃຊ້ຂອງທ່ານຈັດການ Tailscale ກ່ອນຕິດຕັ້ງ/ແລ່ນ pi-web, ບໍ່ດັ່ງນັ້ນ `tailscale serve` ອາດຕ້ອງການ sudo ແລະ ການເລີ່ມອັດຕະໂນມັດອາດລົ້ມເຫຼວ:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> ໂດຍຄ່າເລີ່ມຕົ້ນ, pi-web ປະຕິເສດການຜູກກັບທີ່ຢູ່ non-loopback ເວັ້ນເສຍແຕ່ `PI_WEB_TOKEN` ຖືກຕັ້ງໄວ້ — ຜູ້ໃດກໍຕາມທີ່ສາມາດເຂົ້າເຖິງທີ່ຢູ່ທີ່ຜູກນັ້ນອາດເບິ່ງເຊສຊັນ ແລະ ສົ່ງຄຳແນະນຳໄປຫາ pi ໄດ້. ເພື່ອຂ້າມການປ້ອງກັນນີ້ສຳລັບການທົດສອບໃນເຄືອຂ່າຍທ້ອງຖິ່ນ, ຜ່ານ `--insecure`. **ຢ່າໃຊ້ `--insecure` ບົນ Tailscale ຫຼື ທີ່ຢູ່ໃດ Fortune ທີ່ເຂົ້າເຖິງໄດ້ຈາກນອກເຄື່ອງຂອງທ່ານ.**
>
> ລູກຂ່າຍສາມາດສົ່ງໂທເຄັນຜ່ານຫົວຂໍ້ `Authorization: Bearer <token>`, ຫົວຂໍ້ `X-Pi-Token`, ຫຼື ຄັ້ງດຽວຜ່ານ `?token=<token>` (ຫຼື ໜ້າການເຂົ້າສູ່ລະບົບ). ເມື່ອໂທເຄັນມາທາງ query string, pi-web ຕັ້ງຄຸກກີ້ `pi_token` ແລະ ປ່ຽນເສັ້ນທາງໄປຫາ URL ດຽວກັນທີ່ຕັດໂທເຄັນອອກແລ້ວ, ດັ່ງນັ້ນມັນຈຶ່ງບໍ່ຄ້າງຢູ່ໃນແຖບທີ່ຢູ່ ຫຼື ປະຫວັດຂອງບຣາວເຊີ. ໃຫ້ໃຊ້ຮູບແບບຫົວຂໍ້ສຳລັບສະຄຣິບ ແລະ ການອັດຕະໂນມັດ.

## ແຊັດໃນບຣາວເຊີ

ເປີດໜ້າເຊສຊັນ ແລະ ໃຊ້ຊ່ອງພິມທີ່ຢູ່ດ້ານລຸ່ມເພື່ອສືບຕໍ່ເຊສຊັນນັ້ນຢ່າງຊັດເຈນ.

- `Enter` ສົ່ງ, `Shift+Enter` ແຊກບັນທັດໃໝ່
- ລາກແລ້ວວາງ ຫຼື ວາງຮູບພາບໂດຍກົງໃສ່ຊ່ອງພິມ
- ຕົວເລືອກໂມເດວ ແລະ ຕົວເລືອກລະດັບການຄິດຢູ່ໃນຫົວຂໍ້ — ການປ່ຽນແປງມີຜົນທັນທີກັບ worker ຂອງ pi ທີ່ຢູ່ຂ້າງຫຼັງ
- ແຕ່ລະເຊສຊັນທີ່ເຮັດວຽກຢູ່ໄດ້ຮັບ worker `pi --mode rpc` ຂອງຕົນເອງ, ດັ່ງນັ້ນເຊສຊັນຕ່າງໆຈຶ່ງບໍ່ກັນກີດກັນ.

## ການແບ່ງປັນເຊສຊັນ

ກົດ **Share** ໃນໜ້າເຊສຊັນເພື່ອສ້າງ GitHub Gist ລັບ.

ຂໍ້ກຳນົດ:
- ຕິດຕັ້ງ `gh` ແລ້ວ
- ສຳເລັດ `gh auth login` ແລ້ວ

ການແບ່ງປັນສົ່ງຄືນ:
- URL ຂອງ gist ລັບ
- URL ຕົວຢ່າງທີ່ `https://pi.dev/session/#<gistId>`

gist ທີ່ແບ່ງປັນແມ່ນສະແນັບຊັອດ ແລະ ບໍ່ອັບເດດສົດໆ.

## ເລີ່ມອັດຕະໂນມັດເມື່ອເຂົ້າສູ່ລະບົບ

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

> ເພື່ອໃຫ້ບໍລິການເລີ່ມຕອນ boot (ກ່ອນເຂົ້າສູ່ລະບົບ), ໃຫ້ໃຊ້ system service ແທນ:
> ຄັດລອກ `init/pi-web.service` ໄປທີ່ `/etc/systemd/system/` ແລະ ໃຊ້ `sudo systemctl`.

### Windows

ຕົວຕິດຕັ້ງຕັ້ງຄ່າອັນນີ້ໂດຍອັດຕະໂນມັດ, ໂດຍບໍ່ຕ້ອງການສິດຜູ້ດູແລລະບົບ: ລາຍການ `pi-web` ໃຕ້ `HKCU\Software\Microsoft\Windows\CurrentVersion\Run` ຈະເປີດ `~/.config/pi-web/pi-web-start.vbs` ຕອນເຂົ້າສູ່ລະບົບ, ເຊິ່ງເລີ່ມໄບນາຣີແບບລັບ (ບໍ່ມີໜ້າຕ່າງ console) ຫຼັງຈາກໂຫຼດ `~/.config/pi-web/env` (`PI_WEB_TOKEN`, `PATH`, ...).

ເພື່ອຈັດການດ້ວຍມື:

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

ບໍ່ມີການຕິດຕາມກວດສອບບໍລິການເທິງ Windows: ຖ້າ pi-web ຂັດຂ້ອງ ມັນຈະຢູ່ໃນສະພາບປິດຈົນກວ່າຈະເຂົ້າສູ່ລະບົບຄັ້ງຕໍ່ໄປ (launchd/systemd ເລີ່ມມັນໃໝ່ອັດຕະໂນມັດເທິງແພລດຟອມອື່ນ).
