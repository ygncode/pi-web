# ການຕິດຕັ້ງ ແລະ ການນຳໃຊ້

## ຄຸນສົມບັດ

### ການຄວບຄຸມທາງໄກ

- ສືບຕໍ່ເຊສຊັນໃດກໍໄດ້ຈາກບຣາວເຊີ ພ້ອມຂໍ້ຄວາມ ຫຼື ຮູບພາບແນບ
- ຊີ້ນຳການຕອບທີ່ກຳລັງດຳເນີນຢູ່ດ້ວຍຂໍ້ຄວາມຕິດຕາມ ຫຼື ຈັດຄິວຂໍ້ຄວາມໄວ້ສົ່ງເມື່ອມັນສຳເລັດ
- ແຖບຄຳສັ່ງ `/` ສຳລັບແມ່ແບບພຣອມ ແລະ ສະກິວ, ການຕື່ມຂໍ້ຄວາມອັດຕະໂນມັດ `@` ສຳລັບໄຟລ໌ ແລະ ໂຟນເດີໃນໂປຣເຈັກ
- ເລີ່ມເຊສຊັນໃໝ່ທັງໝົດກັບພາດໂປຣເຈັກໃດກໍໄດ້ ໂດຍກົງຈາກໜ້າເວັບ
- ການສະຫຼັບໂມເດລ ແລະ ຕົວເລືອກລະດັບການຄິດໃນບຣາວເຊີ ແຍກຕາມແຕ່ລະເຊສຊັນ
- ສະຖານະ worker ແຍກຕາມແຕ່ລະເຊສຊັນ (ວ່າງ / ກຳລັງເຮັດວຽກ / ຜິດພາດ) ພ້ອມການກູ້ຄືນອັດຕະໂນມັດເມື່ອຂັດຂ້ອງ
- ຫຼາຍເຊສຊັນເຮັດວຽກຂະໜານກັນ — ເລີ່ມວຽກໃນເຊສຊັນໜຶ່ງ ແລ້ວເບິ່ງອີກເຊສຊັນສະຕຣີມ
- ຕາຕະລາງເວລາທີ່ເອີ້ນໃຊ້ພຣອມຕາມເວລາ (`/schedules`) ໂດຍແຕ່ລະຄັ້ງເຮັດວຽກໃນເຊສຊັນໃໝ່
- ແຊັດຂ້າງ btw ແບບລອຍ ສຳລັບຄຳຖາມດ່ວນຄຽງຂ້າງເຊສຊັນ
- ກວດທານ git diff ທີ່ຍັງບໍ່ໄດ້ commit, ໃຫ້ຄຳເຫັນໃນແຕ່ລະແຖວ ແລະ ສົ່ງການກວດທານໄປຫາ pi
- `PI_WEB_TOKEN` ສຳລັບການເປີດໃຊ້ໃນ LAN ຢ່າງປອດໄພ — ຈຳເປັນຕາມຄ່າເລີ່ມຕົ້ນສຳລັບການ bind ທີ່ບໍ່ແມ່ນ loopback ທຸກກໍລະນີທີ່ລະບຸຊັດເຈນ

### ການອ່ານເຊສຊັນ

- ເບິ່ງເຊສຊັນຕາມໂປຣເຈັກ, ຄົ້ນຫາຕາມຊື່ ແລະ ທ່ອງໄປໃນໂຄງສ້າງຕົ້ນໄມ້ຂໍ້ຄວາມທັງໝົດ
- ປ່ຽນຊື່ເຊສຊັນ ແລະ ເກັບເຂົ້າຄັງ ຫຼື ລຶບເຊສຊັນ ຫຼື ໂປຣເຈັກທັງໝົດ ຈາກແຖບຂ້າງ
- ຊື່ເຊສຊັນອັດຕະໂນມັດ
- ແທັບ Artifacts ສຳລັບໄຟລ໌ທີ່ເອເຈນຂຽນ ແລະ ບລັອກໂຄ້ດຂະໜາດໃຫຍ່; ບັນທຶກ ແລະ ຄຳອະທິບາຍປະກອບຢູ່ໃນແຖບຂ້າງດຽວກັນ
- ການອັບເດດສົດແບບເພີ່ມເທື່ອລະໜ້ອຍໃນຂະນະທີ່ pi ຍັງເຮັດວຽກຢູ່ (ຜ່ານ fsnotify; ຄວາມໜ່ວງລະດັບ ~ms)
- ໂໝດຕິດຕາມ ສຳລັບຕິດຕາມທ້າຍເຊສຊັນທີ່ກຳລັງເຄື່ອນໄຫວ
- ລິ້ງໂດຍກົງໄປຫາຂໍ້ຄວາມແຕ່ລະອັນ
- ການນຳໃຊ້ໂທເຄັນ, ຄ່າໃຊ້ຈ່າຍ ແລະ ໂມເດລ ແຍກຕາມແຕ່ລະເຊສຊັນ
- ການແຈ້ງເຕືອນດ້ວຍສຽງ, ບຣາວເຊີ ແລະ push (ຜ່ານ HTTPS) ເມື່ອຄຳຕອບພ້ອມແລ້ວ
- ດາວໂຫຼດເຊສຊັນເປັນ JSONL
- ແບ່ງປັນສະແນັບຊັອດແບບຄົງທີ່ເປັນ GitHub Gist ລັບ
- ຄຳສັ່ງ pi `/web`, `/remote`, `/refresh` ແລະ `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) ສຳລັບເປີດເຊສຊັນ, QR ທາງໄກ, ການຊິ້ງເຊສຊັນ ແລະ ການຈັດການເຊີບເວີພ້ອມໂທເຄັນຂອງມັນ
- `/skill:pi-web` (`pi-web-ctl`) ເພື່ອໃຫ້ເຊສຊັນສາມາດຄວບຄຸມ pi-web ດ້ວຍພາສາທຳມະຊາດ: ສ້າງ, ປ່ຽນຊື່ ແລະ ສົ່ງຂໍ້ຄວາມຫາເຊສຊັນ, ເພີ່ມໂປຣເຈັກ ແລະ ຈັດການຕາຕະລາງເວລາ, ກະດານບັນທຶກຂອງໂປຣເຈັກ ແລະ ການຕັ້ງຄ່າ

## ຄວາມຕ້ອງການຂອງລະບົບ

- [Go](https://go.dev) 1.25+ (ສະເພາະການ build ຈາກຊອດໂຄ້ດ)
- `pi` ຢູ່ໃນ `PATH` ຂອງທ່ານ ສຳລັບການແຊັດ/ສະຫຼັບໂມເດລໃນບຣາວເຊີ
- ທາງເລືອກ: `gh` ສຳລັບການແບ່ງປັນ
- ໃນ Windows: pi ຕ້ອງການ bash shell ສຳລັບເຄື່ອງມື shell ຂອງມັນ — [Git for Windows](https://git-scm.com/download/win) ກໍພຽງພໍແລ້ວ (ເບິ່ງເອກະສານ Windows ຂອງ pi)

## ຕິດຕັ້ງ

### ແພັກເກດ pi (ແນະນຳ)

```bash
pi install npm:@ygncode/pi-web@beta
```

ຄຳສັ່ງດຽວນີ້ຈະ:
- ຕິດຕັ້ງແພັກເກດ pi ຂອງ npm ໄວ້ໃນໄດເຣັກທໍຣີແພັກເກດຂອງ pi
- ເອີ້ນໃຊ້ສະຄຣິບ `postinstall` ຂອງແພັກເກດ (`install.sh` ຫຼື `install.ps1` ໃນ Windows)
- ດາວໂຫຼດໄບນາຣີ pi-web ທີ່ກົງກັບເວີຊັນແພັກເກດ ແລະ ແພລດຟອມຂອງທ່ານຈາກ GitHub Releases
- ຕິດຕັ້ງມັນໄປທີ່ `~/.pi/agent/bin/pi-web` (`pi-web.exe` ໃນ Windows)
- ຕັ້ງຄ່າການເລີ່ມອັດຕະໂນມັດເມື່ອເຂົ້າສູ່ລະບົບ (launchd ໃນ macOS, systemd ໃນ Linux, ຕົວເປີດຜ່ານ Run-key ໃນ Windows)
- ລົງທະບຽນຄຳສັ່ງ pi `/web`, `/remote`, `/refresh` ແລະ `/pi-web` (ເອີ້ນໃຊ້ `/pi-web help` ເພື່ອເບິ່ງຄຳສັ່ງຍ່ອຍ ລວມທັງ `token` ແລະ `set-token`)

ການຕັ້ງຊື່ເຊສຊັນອັດຕະໂນມັດມີຢູ່ໃນຕົວ pi-web (ບໍ່ແມ່ນສ່ວນຂະຫຍາຍ) ແລະ ຕັ້ງຄ່າໄດ້ໃນໜ້າ `/settings`. ມັນເປີດໃຊ້ຕາມຄ່າເລີ່ມຕົ້ນ: pi-web ຕັ້ງຊື່ເຊສຊັນໂດຍອັດຕະໂນມັດດ້ວຍວິທີວິເຄາະຄຳສັບໃນຕົວທີ່ບໍ່ເສຍຄ່າ (ບໍ່ໃຊ້ AI) ແລະ ຕັ້ງຊື່ໃໝ່ທຸກຄັ້ງທີ່ມີຂໍ້ຄວາມໃໝ່. ທ່ານສາມາດປ່ຽນເປັນຕັ້ງຊື່ຄັ້ງດຽວຕໍ່ເຊສຊັນ ແລະ/ຫຼື ເລືອກໂມເດລເພື່ອຂຽນຊື່ທີ່ສະຫຼາດກວ່າແທນວິທີດັ່ງກ່າວ.

ໃນ Linux, ການເລີ່ມອັດຕະໂນມັດຖືກຕັ້ງຄ່າເປັນບໍລິການ systemd ຂອງຜູ້ໃຊ້ທີ່ `~/.config/systemd/user/pi-web.service`. ຕົວຕິດຕັ້ງຈະຂຽນ `ExecStart` ຂອງມັນໃໝ່ໃຫ້ເປັນພາດໄບນາຣີທີ່ຕິດຕັ້ງຈິງ. ຖ້າ Tailscale ພ້ອມໃຊ້ໃນຂະນະເຮັດວຽກ, pi-web ຈະເຜີຍແຜ່ເຊີບເວີ localhost ດ້ວຍ Tailscale Serve HTTPS. ຖ້າ systemd ຂອງຜູ້ໃຊ້ບໍ່ພ້ອມໃຊ້, ໃຫ້ເອີ້ນໃຊ້ດ້ວຍຕົນເອງດ້ວຍ `~/.pi/agent/bin/pi-web -o`.

ເພື່ອຕິດຕັ້ງສະເພາະໂປຣເຈັກໃດໜຶ່ງ (ແບ່ງປັນກັບທີມຂອງທ່ານຜ່ານ `.pi/settings.json`):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

ຈາກນັ້ນເລີ່ມ pi ໃໝ່ (ຫຼື ເອີ້ນໃຊ້ `/reload`) ແລະ ໃຊ້ `/web`, `/pi-web`, `/remote`, `/refresh`. ຈັດການໂທເຄັນການເຂົ້າເຖິງຂອງທ່ານດ້ວຍ `/pi-web token` ແລະ `/pi-web set-token`.

ຖ້າ npm ຢຸດດ້ວຍ `ENOTEMPTY` ໃນຂະນະປ່ຽນຊື່ `@ygncode/pi-web`, ໃຫ້ລຶບໄດເຣັກທໍຣີສຳຮອງທີ່ເຊື່ອງໄວ້ ແລະ ຄ້າງຢູ່ຂອງ npm ແລ້ວຕິດຕັ້ງຊ່ອງ beta ໃໝ່:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### ຕິດຕັ້ງດ່ວນ (ບໍ່ຕ້ອງການເຄື່ອງມື build)

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

ຄຳສັ່ງນີ້ດາວໂຫຼດໄບນາຣີ pi-web ຫຼ້າສຸດ, ຕິດຕັ້ງມັນໄປທີ່ `/usr/local/bin` (`~/.pi/agent/bin` ໃນ Windows) ແລະ ຕັ້ງຄ່າການເລີ່ມອັດຕະໂນມັດເມື່ອເຂົ້າສູ່ລະບົບ. ບໍ່ຈຳເປັນຕ້ອງມີ Go, Node ຫຼື pi.

### ດາວໂຫຼດໄບນາຣີ

ໄບນາຣີທີ່ build ໄວ້ລ່ວງໜ້າແນບຢູ່ໃນແຕ່ລະ [GitHub Release](https://github.com/ygncode/pi-web/releases).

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

### Build ຈາກຊອດໂຄ້ດ

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build   # builds the Vite bundle, then embeds it into the Go binary

# optional: put it on PATH
cp pi-web ~/.pi/agent/bin/
```

ບັນເດິລ frontend ຖືກຝັງໂດຍ `web/assets_embed.go`, ດັ່ງນັ້ນ `go build` ຕ້ອງການໃຫ້ມີ
`web/dist` ກ່ອນ. `make build` ເຮັດທັງສອງຂັ້ນຕອນຕາມລຳດັບ; ຖ້າທ່ານ build
ດ້ວຍຕົນເອງ, ໃຫ້ເອີ້ນໃຊ້ `npm --prefix web install && npm --prefix web run build` ກ່ອນ
`go build ./cmd/pi-web`.

### ພັດທະນາຄຽງຄູ່ກັບອິນສະແຕນທີ່ຕິດຕັ້ງແລ້ວ

ປ່ອຍໃຫ້ອິນສະແຕນທີ່ຕິດຕັ້ງແລ້ວເຮັດວຽກຢູ່ພອດ `31415` ຈາກນັ້ນເລີ່ມຊອດໂຄ້ດທີ່
checkout ໄວ້ໃນໂໝດພັດທະນາ:

```bash
make dev
```

ເປີດ `http://127.0.0.1:31416`. `make dev` ຕັ້ງຄ່າຕົວແປສະພາບແວດລ້ອມການພັດທະນາພາຍໃນ
`PI_WEB_DEV=1` ດັ່ງນັ້ນຊອດໂຄ້ດທີ່ checkout ໄວ້ຈະໃຊ້ເຊສຊັນ, ການຕັ້ງຄ່າ ແລະ
ຂໍ້ມູນ SQLite ຮ່ວມກັບອິນສະແຕນທີ່ຕິດຕັ້ງແລ້ວ ໂດຍຍັງຮັກສາໄຟລ໌ລັອກ runtime ແລະ
ໄຟລ໌ສະຖານະສຳລັບການພັດທະນາແຍກຕ່າງຫາກ. ອິນສະແຕນທີ່ຕິດຕັ້ງຕາມປົກກະຕິ ແລະ ທີ່ເປີດດ້ວຍຕົນເອງ
ບໍ່ມີການປ່ຽນແປງ ແລະ ຍັງຄົງພຶດຕິກຳອິນສະແຕນດຽວແບບເດີມ.

ເພື່ອປ້ອງກັນວຽກອັດຕະໂນມັດຊ້ຳຊ້ອນ, ໂໝດພັດທະນາບໍ່ເອີ້ນໃຊ້
ລູບຕາຕະລາງເວລາ, ຕົວລະບາຍຄິວແຊັດ, ການຕັ້ງຊື່ອັດຕະໂນມັດ ຫຼື ການແຈ້ງເຕືອນ push. ຄຳຂໍ
ໂດຍກົງທີ່ເຮັດຜ່ານ UI ການພັດທະນາຍັງໃຊ້ໄດ້. ຢ່າຄວບຄຸມ
ເຊສຊັນແຊັດດຽວກັນຈາກທັງສອງອິນສະແຕນພ້ອມກັນ; ແຕ່ລະໂປຣເຊສມີຕົວຈັດການ RPC worker
ຂອງຕົນເອງ.

`make dev` ຕ້ອງການ [Air](https://github.com/air-verse/air) ສຳລັບ hot reload ຂອງ Go:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` ເປັນກົນໄກພາຍໃນສຳລັບການພັດທະນາ, ບໍ່ແມ່ນໂໝດຫຼາຍອິນສະແຕນ
ທີ່ຮອງຮັບສຳລັບການໃຊ້ງານຈິງ.

## ຖອນການຕິດຕັ້ງ

```bash
pi remove npm:@ygncode/pi-web@beta
```

ຄຳສັ່ງນີ້ເອີ້ນໃຊ້ສະຄຣິບ `preuninstall` ຂອງແພັກເກດ (`uninstall.sh` ຫຼື `uninstall.ps1`
ໃນ Windows) ເຊິ່ງຢຸດອິນສະແຕນທີ່ກຳລັງເຮັດວຽກ ແລະ ລຶບ:

- ໄບນາຣີ pi-web (`~/.pi/agent/bin/pi-web` ຫຼື `/usr/local/bin/pi-web` ສຳລັບການຕິດຕັ້ງແບບດ່ຽວ)
- ໄຟລ໌ເວີຊັນ (`~/.pi/agent/pi-web-version`)
- ໄຟລ໌ສະຖານະ runtime (`~/.pi/agent/pi-web/pi-web-state.json`)
- ການຕັ້ງຄ່າການເລີ່ມອັດຕະໂນມັດ (launchd plist ໃນ macOS, ບໍລິການ systemd ຂອງຜູ້ໃຊ້ໃນ Linux, ລາຍການ Run-key + ສະຄຣິບຕົວເປີດໃນ Windows)

ຂໍ້ມູນຂອງທ່ານຖືກຮັກສາໄວ້ ເພື່ອໃຫ້ການຕິດຕັ້ງໃໝ່ໃນພາຍຫຼັງສືບຕໍ່ຈາກຈຸດທີ່ທ່ານຄ້າງໄວ້:
`~/.pi/agent/pi-web.sqlite`, ໄຟລ໌ເຊສຊັນຂອງທ່ານພາຍໃຕ້ `~/.pi/agent/sessions/`
ແລະ `~/.config/pi-web/env` (ລວມທັງ `PI_WEB_TOKEN`). ລຶບສິ່ງເຫຼົ່ານັ້ນດ້ວຍຕົນເອງຖ້າທ່ານຕ້ອງການເລີ່ມໃໝ່ທັງໝົດ.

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

ຕາມຄ່າເລີ່ມຕົ້ນ, pi-web bind ກັບ `127.0.0.1`. ຖ້າ Tailscale ກຳລັງເຮັດວຽກພ້ອມ MagicDNS **ແລະ `PI_WEB_TOKEN` ຖືກຕັ້ງໄວ້**, pi-web ຈະເອີ້ນໃຊ້ `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` ແລະ ສະແດງ URL HTTPS ຂອງ tailnet ນຳ. ຖ້າບໍ່ມີໂທເຄັນ, pi-web ຈະຢູ່ແຕ່ໃນ loopback ແລະ ຂ້າມ Tailscale Serve ດັ່ງນັ້ນເຄື່ອງອື່ນໃນ tailnet ຈຶ່ງບໍ່ສາມາດເຂົ້າເຖິງເອເຈນໂດຍບໍ່ມີການຢືນຢັນຕົວຕົນ. ການ bind ທີ່ບໍ່ແມ່ນ loopback ທີ່ລະບຸຊັດເຈນທຸກກໍລະນີກໍຕ້ອງຕັ້ງ `PI_WEB_TOKEN` ເຊັ່ນກັນ; ໃສ່ `--insecure` ເພື່ອຂ້າມຂໍ້ກຳນົດນີ້ສຳລັບການທົດສອບພາຍໃນ.

## ການເຂົ້າເຖິງທາງໄກ

ປ່ອຍໃຫ້ pi-web ຮັບຟັງພາຍໃນເຄື່ອງ ຈາກນັ້ນໃຊ້ URL HTTPS ຂອງ Tailscale ທີ່ສະແດງອອກມາ ຈາກໂທລະສັບ ຫຼື ແລັບທັອບຂອງທ່ານໃນ tailnet.

ໃນ macOS, ໃຫ້ຕິດຕັ້ງ ແລະ ເປີດ Tailscale ແບບໂຕ້ຕອບ, ອະນຸມັດຂໍ້ຄວາມຂໍສິດຜູ້ດູແລລະບົບ ແລະ ເຂົ້າສູ່ລະບົບ. ຈາກນັ້ນເອີ້ນໃຊ້ `/pi-web restart` ຕາມດ້ວຍ `/remote`.

ໃນ Linux, ໃຫ້ອະນຸຍາດຜູ້ໃຊ້ຂອງທ່ານຈັດການ Tailscale ກ່ອນຕິດຕັ້ງ/ເອີ້ນໃຊ້ pi-web, ບໍ່ດັ່ງນັ້ນ `tailscale serve` ອາດຕ້ອງການ sudo ແລະ ການເລີ່ມອັດຕະໂນມັດອາດລົ້ມເຫຼວ:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> ຕາມຄ່າເລີ່ມຕົ້ນ, pi-web ປະຕິເສດການ bind ກັບທີ່ຢູ່ທີ່ບໍ່ແມ່ນ loopback ເວັ້ນແຕ່ `PI_WEB_TOKEN` ຖືກຕັ້ງໄວ້ — ບໍ່ດັ່ງນັ້ນ ໃຜກໍຕາມທີ່ເຂົ້າເຖິງທີ່ຢູ່ນັ້ນໄດ້ ຈະສາມາດເບິ່ງເຊສຊັນ ແລະ ສົ່ງຄຳສັ່ງໄປຫາ pi ໄດ້. ເພື່ອຂ້າມການປ້ອງກັນນີ້ສຳລັບການທົດສອບໃນເຄືອຂ່າຍພາຍໃນ, ໃຫ້ໃສ່ `--insecure`. **ຢ່າໃຊ້ `--insecure` ໃນ Tailscale ຫຼື ທີ່ຢູ່ໃດໆທີ່ເຂົ້າເຖິງໄດ້ຈາກພາຍນອກເຄື່ອງຂອງທ່ານ.**
>
> ໄຄລເອັນສາມາດສົ່ງໂທເຄັນຜ່ານ header `Authorization: Bearer <token>`, header `X-Pi-Token` ຫຼື ຄັ້ງດຽວຜ່ານ `?token=<token>` (ຫຼື ໜ້າຂໍເຂົ້າສູ່ລະບົບ). ເມື່ອໂທເຄັນມາທາງ query string, pi-web ຈະຕັ້ງຄຸກກີ້ `pi_token` ແລະ ປ່ຽນເສັ້ນທາງໄປ URL ເດີມໂດຍຕັດໂທເຄັນອອກ ເພື່ອບໍ່ໃຫ້ມັນຄ້າງຢູ່ໃນແຖບທີ່ຢູ່ ຫຼື ປະຫວັດຂອງບຣາວເຊີ. ແນະນຳໃຫ້ໃຊ້ຮູບແບບ header ສຳລັບສະຄຣິບ ແລະ ລະບົບອັດຕະໂນມັດ.

## ແຊັດໃນບຣາວເຊີ

ເປີດໜ້າເຊສຊັນ ແລະ ໃຊ້ຊ່ອງຂຽນຂໍ້ຄວາມຢູ່ດ້ານລຸ່ມເພື່ອສືບຕໍ່ເຊສຊັນນັ້ນໂດຍກົງ.

- `Enter` ສົ່ງ, `Shift+Enter` ຂຶ້ນແຖວໃໝ່
- ວາງຮູບພາບໃສ່ຊ່ອງຂຽນຂໍ້ຄວາມໂດຍກົງ ຫຼື ເລືອກດ້ວຍປຸ່ມແນບໄຟລ໌
- ຕົວເລືອກໂມເດລ ແລະ ຕົວເລືອກລະດັບການຄິດຢູ່ໃນແຖບເຄື່ອງມືຂອງຊ່ອງຂຽນຂໍ້ຄວາມ — ການປ່ຽນແປງມີຜົນກັບ pi worker ທີ່ຢູ່ເບື້ອງຫຼັງທັນທີ
- ໃນຂະນະທີ່ pi ກຳລັງເຮັດວຽກ, `Enter` ຈັດຄິວຂໍ້ຄວາມໄວ້ຈົນກວ່າການເຮັດວຽກຈະສິ້ນສຸດ ແລະ `Ctrl+Enter` (ຫຼື `⌘Enter`) ຊີ້ນຳການຕອບປັດຈຸບັນ. ໃນໂທລະສັບ, ໃຫ້ຈັດຄິວຂໍ້ຄວາມ ແລ້ວແຕະລູກສອນໃນແຖວຂອງມັນເພື່ອຊີ້ນຳ. ປຸ່ມຢຸດຈະຍົກເລີກການເຮັດວຽກ
- ພິມ `/` ຢູ່ຕົ້ນຂໍ້ຄວາມສຳລັບແມ່ແບບພຣອມ ແລະ ສະກິວ ຫຼື `@` ຢູ່ບ່ອນໃດກໍໄດ້ສຳລັບພາດຂອງໄຟລ໌ ຫຼື ໂຟນເດີ
- ແຕ່ລະເຊສຊັນທີ່ເຄື່ອນໄຫວຢູ່ມີ worker `pi --mode rpc` ສະເພາະຂອງຕົນເອງ ດັ່ງນັ້ນເຊສຊັນຕ່າງໆຈຶ່ງບໍ່ກີດຂວາງກັນ

## ການແບ່ງປັນເຊສຊັນ

ເປີດເມນູການດຳເນີນການຂອງເຊສຊັນໃນໜ້າເຊສຊັນ ແລະ ເລືອກ **ແບ່ງປັນ** ເພື່ອສ້າງ GitHub Gist ລັບ.

ຄວາມຕ້ອງການ:
- ຕິດຕັ້ງ `gh` ແລ້ວ
- ເຮັດ `gh auth login` ສຳເລັດແລ້ວ

ການແບ່ງປັນຈະສົ່ງຄືນ:
- URL ຂອງ gist ລັບ
- URL ສຳລັບເບິ່ງຕົວຢ່າງທີ່ `https://pi.dev/session/#<gistId>`

Gist ທີ່ແບ່ງປັນເປັນສະແນັບຊັອດ ແລະ ບໍ່ອັບເດດສົດ.

## ການເລີ່ມອັດຕະໂນມັດເມື່ອເຂົ້າສູ່ລະບົບ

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

> ເພື່ອໃຫ້ບໍລິການເລີ່ມຕອນເປີດເຄື່ອງ (ກ່ອນເຂົ້າສູ່ລະບົບ), ໃຫ້ໃຊ້ບໍລິການລະດັບລະບົບແທນ:
> ສຳເນົາ `init/pi-web.service` ໄປທີ່ `/etc/systemd/system/` ແລະ ໃຊ້ `sudo systemctl`.

### Windows

ຕົວຕິດຕັ້ງຕັ້ງຄ່າສິ່ງນີ້ໂດຍອັດຕະໂນມັດ ໂດຍບໍ່ຕ້ອງການສິດຜູ້ດູແລລະບົບ: ລາຍການ
`pi-web` ພາຍໃຕ້ `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`
ເປີດ `~/.config/pi-web/pi-web-start.vbs` ເມື່ອເຂົ້າສູ່ລະບົບ ເຊິ່ງເລີ່ມໄບນາຣີ
ແບບເຊື່ອງໄວ້ (ບໍ່ມີໜ້າຕ່າງຄອນໂຊນ) ຫຼັງຈາກໂຫຼດ `~/.config/pi-web/env`
(`PI_WEB_TOKEN`, `PATH`, ...).

ເພື່ອຈັດການດ້ວຍຕົນເອງ:

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

ບໍ່ມີການເຝົ້າດູແລບໍລິການໃນ Windows: ຖ້າ pi-web ຂັດຂ້ອງ ມັນຈະຢຸດຢູ່ແບບນັ້ນ
ຈົນກວ່າຈະເຂົ້າສູ່ລະບົບຄັ້ງຕໍ່ໄປ (launchd/systemd ເລີ່ມມັນໃໝ່ໂດຍອັດຕະໂນມັດໃນ
ແພລດຟອມອື່ນ).
