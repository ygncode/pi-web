# ການຕິດຕັ້ງ ແລະ ການນຳໃຊ້

## ຄຸນສົມບັດ

### ການຄວບຄຸມທາງໄກ

- ສືບຕໍ່ເຊສຊັນໃດກໍໄດ້ຈາກບຣາວເຊີ ພ້ອມຂໍ້ຄວາມ ຫຼື ຮູບພາບແນບ
- ປັບທິດທາງຄຳຕອບທີ່ກຳລັງເຮັດວຽກຢູ່ດ້ວຍຂໍ້ຄວາມຕິດຕາມ ຫຼື ຈັດຄິວຂໍ້ຄວາມເພື່ອສົ່ງເມື່ອມັນສຳເລັດ
- ແຖບຄຳສັ່ງ `/` ສຳລັບແມ່ແບບ prompt ແລະ ສະກິວ, ການຕື່ມຂໍ້ຄວາມອັດຕະໂນມັດ `@` ສຳລັບໄຟລ໌ ແລະ ໂຟນເດີໃນໂປຣເຈັກ
- ເລີ່ມເຊສຊັນໃໝ່ກັບເສັ້ນທາງໂປຣເຈັກໃດກໍໄດ້ ໂດຍກົງຈາກໜ້າເວັບ
- ປ່ຽນໂມເດວ ແລະ ເລືອກລະດັບການຄິດໃນບຣາວເຊີ ແຍກຕາມແຕ່ລະເຊສຊັນ
- ສະຖານະ worker ຂອງແຕ່ລະເຊສຊັນ (ຫວ່າງ / ກຳລັງເຮັດວຽກ / ຜິດພາດ) ພ້ອມການກູ້ຄືນອັດຕະໂນມັດເມື່ອຂັດຂ້ອງ
- ຫຼາຍເຊສຊັນເຮັດວຽກຂະໜານກັນ — ເລີ່ມວຽກໃນເຊສຊັນໜຶ່ງ ແລ້ວເບິ່ງອີກເຊສຊັນສະຕຣີມ
- ຕາຕະລາງເວລາທີ່ເອີ້ນໃຊ້ prompt ຕາມເວລາທີ່ຕັ້ງໄວ້ (`/schedules`), ແຕ່ລະຄັ້ງຢູ່ໃນເຊສຊັນໃໝ່
- ແຊັດຂ້າງ btw ແບບລອຍ ສຳລັບຄຳຖາມສັ້ນໆຄຽງຄູ່ກັບເຊສຊັນ
- ກວດທານ git diff ທີ່ຍັງບໍ່ໄດ້ commit, ໃຫ້ຄຳເຫັນໃນແຕ່ລະແຖວ ແລະ ສົ່ງການກວດທານໄປໃຫ້ pi
- `PI_WEB_TOKEN` ສຳລັບການເປີດໃຊ້ເທິງ LAN ຢ່າງປອດໄພ — ຈຳເປັນຕ້ອງມີເປັນຄ່າເລີ່ມຕົ້ນ ສຳລັບການ bind ແບບລະບຸທີ່ບໍ່ແມ່ນ loopback

### ການອ່ານເຊສຊັນ

- ເບິ່ງເຊສຊັນຕາມໂປຣເຈັກ, ຄົ້ນຫາຕາມຊື່ ແລະ ນຳທາງໃນໂຄງສ້າງຕົ້ນໄມ້ຂໍ້ຄວາມທັງໝົດ
- ປ່ຽນຊື່ເຊສຊັນ ແລະ ເກັບເຂົ້າຄັງ ຫຼື ລຶບເຊສຊັນ ຫຼື ໂປຣເຈັກທັງໝົດ ຈາກແຖບຂ້າງ
- ຕັ້ງຊື່ເຊສຊັນອັດຕະໂນມັດ
- ແຖບ Artifacts ສຳລັບໄຟລ໌ທີ່ເອເຈນຂຽນ ແລະ ບລັອກໂຄ້ດຂະໜາດໃຫຍ່; ບັນທຶກ ແລະ ຄຳອະທິບາຍປະກອບຢູ່ໃນແຖບຂ້າງດຽວກັນ
- ອັບເດດສົດແບບເພີ່ມເຕີມໃນຂະນະທີ່ pi ຍັງເຮັດວຽກຢູ່ (ຜ່ານ fsnotify; ຄວາມໜ່ວງລະດັບ ~ms)
- ໂໝດຕິດຕາມ ສຳລັບການຕິດຕາມທ້າຍເຊສຊັນທີ່ກຳລັງເຄື່ອນໄຫວ
- ລິ້ງໂດຍກົງໄປຫາແຕ່ລະຂໍ້ຄວາມ
- ການໃຊ້ໂທເຄັນ, ຄ່າໃຊ້ຈ່າຍ ແລະ ໂມເດວ ຂອງແຕ່ລະເຊສຊັນ
- ການແຈ້ງເຕືອນດ້ວຍສຽງ, ບຣາວເຊີ ແລະ push (ຜ່ານ HTTPS) ເມື່ອຄຳຕອບພ້ອມແລ້ວ
- ດາວໂຫຼດເຊສຊັນເປັນ JSONL
- ແບ່ງປັນສະແນັບຊັອດແບບຄົງທີ່ເປັນ GitHub Gist ລັບ
- ຄຳສັ່ງ pi `/web`, `/remote`, `/refresh` ແລະ `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) ສຳລັບການເປີດເຊສຊັນ, QR ທາງໄກ, ການຊິ້ງເຊສຊັນ ແລະ ການຈັດການເຊີບເວີ ແລະ ໂທເຄັນຂອງມັນ
- `/skill:pi-web` (`pi-web-ctl`) ເພື່ອໃຫ້ເຊສຊັນສາມາດຄວບຄຸມ pi-web ດ້ວຍພາສາທຳມະຊາດ: ສ້າງ, ປ່ຽນຊື່ ແລະ ສົ່ງຂໍ້ຄວາມຫາເຊສຊັນ, ເພີ່ມໂປຣເຈັກ ແລະ ຈັດການຕາຕະລາງເວລາ, ກະດານບັນທຶກຂອງໂປຣເຈັກ ແລະ ການຕັ້ງຄ່າ

## ຄວາມຕ້ອງການ

- [Go](https://go.dev) 1.25+ (ສະເພາະການ build ຈາກຊອດໂຄ້ດ)
- `pi` ຢູ່ໃນ `PATH` ຂອງທ່ານ ສຳລັບການແຊັດ/ປ່ຽນໂມເດວໃນບຣາວເຊີ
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
- ດາວໂຫຼດໄບນາຣີ pi-web ທີ່ກົງກັບເວີຊັນແພັກເກດ ແລະ ແພລດຟອມຂອງທ່ານ ຈາກ GitHub Releases
- ຕິດຕັ້ງມັນໄວ້ທີ່ `~/.pi/agent/bin/pi-web` (`pi-web.exe` ໃນ Windows)
- ຕັ້ງຄ່າການເລີ່ມອັດຕະໂນມັດເມື່ອເຂົ້າສູ່ລະບົບ (launchd ໃນ macOS, systemd ໃນ Linux, ຕົວເປີດຜ່ານ Run-key ໃນ Windows)
- ລົງທະບຽນຄຳສັ່ງ pi `/web`, `/remote`, `/refresh` ແລະ `/pi-web` (ເອີ້ນໃຊ້ `/pi-web help` ເພື່ອເບິ່ງຄຳສັ່ງຍ່ອຍ ລວມທັງ `token` ແລະ `set-token`)

ການຕັ້ງຊື່ເຊສຊັນອັດຕະໂນມັດແມ່ນມີຢູ່ໃນຕົວ pi-web (ບໍ່ແມ່ນສ່ວນຂະຫຍາຍ) ແລະ ຕັ້ງຄ່າໄດ້ໃນໜ້າ `/settings`. ມັນເປີດໃຊ້ເປັນຄ່າເລີ່ມຕົ້ນ: pi-web ຕັ້ງຊື່ເຊສຊັນອັດຕະໂນມັດໂດຍໃຊ້ວິທີວິເຄາະຄຳທີ່ມີໃນຕົວແບບບໍ່ເສຍຄ່າ (ບໍ່ໃຊ້ AI) ແລະ ຕັ້ງຊື່ໃໝ່ທຸກຄັ້ງທີ່ມີຂໍ້ຄວາມໃໝ່. ທ່ານສາມາດປ່ຽນເປັນການຕັ້ງຊື່ຄັ້ງດຽວຕໍ່ເຊສຊັນ ແລະ/ຫຼື ເລືອກໂມເດວເພື່ອຂຽນຊື່ທີ່ສະຫຼາດກວ່າແທນວິທີວິເຄາະຄຳ.

ໃນ Linux, ການເລີ່ມອັດຕະໂນມັດຖືກຕັ້ງຄ່າເປັນບໍລິການ systemd ຂອງຜູ້ໃຊ້ທີ່ `~/.config/systemd/user/pi-web.service`. ຕົວຕິດຕັ້ງຈະຂຽນ `ExecStart` ຂອງມັນໃໝ່ໃຫ້ເປັນເສັ້ນທາງໄບນາຣີທີ່ຕິດຕັ້ງຈິງ. ຖ້າມີ Tailscale ໃນເວລາເຮັດວຽກ, pi-web ຈະເຜີຍແຜ່ເຊີບເວີ localhost ດ້ວຍ Tailscale Serve HTTPS. ຖ້າບໍ່ມີ systemd ຂອງຜູ້ໃຊ້, ໃຫ້ເອີ້ນໃຊ້ມັນດ້ວຍຕົນເອງດ້ວຍ `~/.pi/agent/bin/pi-web -o`.

ເພື່ອຕິດຕັ້ງສະເພາະໂປຣເຈັກໃດໜຶ່ງ (ແບ່ງປັນກັບທີມຂອງທ່ານຜ່ານ `.pi/settings.json`):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

ຈາກນັ້ນເລີ່ມ pi ໃໝ່ (ຫຼື ເອີ້ນໃຊ້ `/reload`) ແລະ ໃຊ້ `/web`, `/pi-web`, `/remote`, `/refresh`. ຈັດການໂທເຄັນການເຂົ້າເຖິງຂອງທ່ານດ້ວຍ `/pi-web token` ແລະ `/pi-web set-token`.

ຖ້າ npm ຢຸດດ້ວຍ `ENOTEMPTY` ໃນຂະນະທີ່ປ່ຽນຊື່ `@ygncode/pi-web`, ໃຫ້ລຶບໄດເຣັກທໍຣີສຳຮອງທີ່ເຊື່ອງໄວ້ເກົ່າຂອງ npm ແລ້ວຕິດຕັ້ງຊ່ອງ beta ຄືນໃໝ່:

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

ອັນນີ້ຈະດາວໂຫຼດໄບນາຣີ pi-web ລ່າສຸດ, ຕິດຕັ້ງມັນໄວ້ທີ່ `/usr/local/bin` (`~/.pi/agent/bin` ໃນ Windows) ແລະ ຕັ້ງຄ່າການເລີ່ມອັດຕະໂນມັດເມື່ອເຂົ້າສູ່ລະບົບ. ບໍ່ຈຳເປັນຕ້ອງມີ Go, Node ຫຼື pi.

### ດາວໂຫຼດໄບນາຣີ

ໄບນາຣີທີ່ build ໄວ້ລ່ວງໜ້າແມ່ນແນບຢູ່ກັບແຕ່ລະ [GitHub Release](https://github.com/ygncode/pi-web/releases).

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

ບັນເດີນ frontend ຖືກຝັງໂດຍ `web/assets_embed.go`, ດັ່ງນັ້ນ `go build` ຈຶ່ງຕ້ອງໃຫ້ມີ
`web/dist` ກ່ອນ. `make build` ເຮັດທັງສອງຂັ້ນຕອນຕາມລຳດັບ; ຖ້າທ່ານ build
ດ້ວຍຕົນເອງ, ໃຫ້ເອີ້ນໃຊ້ `npm --prefix web install && npm --prefix web run build` ກ່ອນ
`go build ./cmd/pi-web`.

### ພັດທະນາຄຽງຄູ່ກັບອິນສະແຕນທີ່ຕິດຕັ້ງໄວ້

ປ່ອຍໃຫ້ອິນສະແຕນທີ່ຕິດຕັ້ງໄວ້ເຮັດວຽກຢູ່ພອດ `31415`, ແລ້ວເລີ່ມຊອດໂຄ້ດ
ທີ່ checkout ໄວ້ໃນໂໝດພັດທະນາ:

```bash
make dev
```

ເປີດ `http://127.0.0.1:31416`. `make dev` ຕັ້ງຄ່າສະພາບແວດລ້ອມການພັດທະນາພາຍໃນ `PI_WEB_DEV=1`,
ດັ່ງນັ້ນຊອດໂຄ້ດທີ່ checkout ໄວ້ຈະໃຊ້ເຊສຊັນ, ການຕັ້ງຄ່າ ແລະ
ຂໍ້ມູນ SQLite ຮ່ວມກັບອິນສະແຕນທີ່ຕິດຕັ້ງໄວ້ ໃນຂະນະທີ່ຮັກສາໄຟລ໌ລັອກ runtime ແລະ
ໄຟລ໌ສະຖານະສຳລັບການພັດທະນາແຍກຕ່າງຫາກ. ອິນສະແຕນທົ່ວໄປທີ່ຕິດຕັ້ງໄວ້ ແລະ ທີ່ເປີດດ້ວຍຕົນເອງ
ບໍ່ມີການປ່ຽນແປງ ແລະ ຍັງຄົງພຶດຕິກຳອິນສະແຕນດຽວແບບເດີມ.

ເພື່ອປ້ອງກັນວຽກອັດຕະໂນມັດຊ້ຳຊ້ອນ, ໂໝດພັດທະນາຈະບໍ່ເອີ້ນໃຊ້
ລູບຕາຕະລາງເວລາ, ຕົວລະບາຍຄິວແຊັດ, ການຕັ້ງຊື່ອັດຕະໂນມັດ ຫຼື ການແຈ້ງເຕືອນ push. ຄຳຮ້ອງຂໍ
ໂດຍກົງທີ່ເຮັດຜ່ານ UI ການພັດທະນາຍັງໃຊ້ໄດ້ຢູ່. ຢ່າຄວບຄຸມ
ເຊສຊັນແຊັດດຽວກັນຈາກທັງສອງອິນສະແຕນພ້ອມກັນ; ແຕ່ລະໂປຣເຊສມີຕົວຈັດການ RPC worker
ຂອງຕົນເອງ.

`make dev` ຕ້ອງການ [Air](https://github.com/air-verse/air) ສຳລັບ hot reload ຂອງ Go:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` ແມ່ນກົນໄກພາຍໃນສຳລັບການພັດທະນາ, ບໍ່ແມ່ນໂໝດຫຼາຍອິນສະແຕນ
ທີ່ຮອງຮັບສຳລັບການໃຊ້ງານຈິງ.

## ຖອນການຕິດຕັ້ງ

```bash
pi remove npm:@ygncode/pi-web@beta
```

ອັນນີ້ຈະເອີ້ນໃຊ້ສະຄຣິບ `preuninstall` ຂອງແພັກເກດ (`uninstall.sh` ຫຼື `uninstall.ps1`
ໃນ Windows), ເຊິ່ງຈະຢຸດອິນສະແຕນທີ່ກຳລັງເຮັດວຽກ ແລະ ລຶບ:

- ໄບນາຣີ pi-web (`~/.pi/agent/bin/pi-web` ຫຼື `/usr/local/bin/pi-web` ສຳລັບການຕິດຕັ້ງແບບດ່ຽວ)
- ໄຟລ໌ເວີຊັນ (`~/.pi/agent/pi-web-version`)
- ໄຟລ໌ສະຖານະ runtime (`~/.pi/agent/pi-web/pi-web-state.json`)
- ການຕັ້ງຄ່າການເລີ່ມອັດຕະໂນມັດ (launchd plist ໃນ macOS, ບໍລິການ systemd ຂອງຜູ້ໃຊ້ໃນ Linux, ລາຍການ Run-key + ສະຄຣິບຕົວເປີດໃນ Windows)

ຂໍ້ມູນຂອງທ່ານຖືກຮັກສາໄວ້ ເພື່ອໃຫ້ການຕິດຕັ້ງຄືນໃໝ່ໃນພາຍຫຼັງສືບຕໍ່ຈາກບ່ອນທີ່ທ່ານຄ້າງໄວ້:
`~/.pi/agent/pi-web.sqlite`, ໄຟລ໌ເຊສຊັນຂອງທ່ານພາຍໃຕ້ `~/.pi/agent/sessions/`
ແລະ `~/.config/pi-web/env` (ລວມທັງ `PI_WEB_TOKEN`). ລຶບສິ່ງເຫຼົ່ານັ້ນດ້ວຍຕົນເອງ ຖ້າທ່ານຕ້ອງການເລີ່ມຕົ້ນໃໝ່ທັງໝົດ.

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

ໂດຍຄ່າເລີ່ມຕົ້ນ, pi-web ຈະ bind ກັບ `127.0.0.1`. ຖ້າ Tailscale ກຳລັງເຮັດວຽກພ້ອມ MagicDNS **ແລະ ໄດ້ຕັ້ງຄ່າ `PI_WEB_TOKEN` ໄວ້**, pi-web ຍັງຈະເອີ້ນໃຊ້ `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` ແລະ ພິມ HTTPS URL ຂອງ tailnet ອອກມາ. ຖ້າບໍ່ມີໂທເຄັນ, pi-web ຈະຢູ່ສະເພາະ loopback ແລະ ຂ້າມ Tailscale Serve, ດັ່ງນັ້ນເຄື່ອງອື່ນໃນ tailnet ຈຶ່ງບໍ່ສາມາດເຂົ້າເຖິງເອເຈນໂດຍບໍ່ຢືນຢັນຕົວຕົນໄດ້. ການ bind ແບບລະບຸທີ່ບໍ່ແມ່ນ loopback ກໍຕ້ອງຕັ້ງຄ່າ `PI_WEB_TOKEN` ເຊັ່ນກັນ; ໃສ່ `--insecure` ເພື່ອຂ້າມຂໍ້ກຳນົດນີ້ສຳລັບການທົດສອບໃນເຄື່ອງ.

## ການເຂົ້າເຖິງທາງໄກ

ປ່ອຍໃຫ້ pi-web ຮັບຟັງຢູ່ໃນເຄື່ອງ, ແລ້ວໃຊ້ Tailscale HTTPS URL ທີ່ພິມອອກມາ ຈາກໂທລະສັບ ຫຼື ແລັບທັອບຂອງທ່ານໃນ tailnet.

ໃນ macOS, ໃຫ້ຕິດຕັ້ງ ແລະ ເປີດ Tailscale ດ້ວຍຕົນເອງ, ອະນຸມັດຄຳຮ້ອງຂໍສິດຜູ້ດູແລລະບົບ ແລະ ເຂົ້າສູ່ລະບົບ. ຈາກນັ້ນເອີ້ນໃຊ້ `/pi-web restart` ຕາມດ້ວຍ `/remote`.

ໃນ Linux, ໃຫ້ອະນຸຍາດຜູ້ໃຊ້ຂອງທ່ານຈັດການ Tailscale ກ່ອນຕິດຕັ້ງ/ເອີ້ນໃຊ້ pi-web, ຖ້າບໍ່ດັ່ງນັ້ນ `tailscale serve` ອາດຕ້ອງໃຊ້ sudo ແລະ ການເລີ່ມອັດຕະໂນມັດອາດລົ້ມເຫຼວ:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> ໂດຍຄ່າເລີ່ມຕົ້ນ, pi-web ຈະປະຕິເສດການ bind ກັບທີ່ຢູ່ທີ່ບໍ່ແມ່ນ loopback ເວັ້ນເສຍແຕ່ໄດ້ຕັ້ງຄ່າ `PI_WEB_TOKEN` ໄວ້ — ຖ້າບໍ່ດັ່ງນັ້ນ ໃຜກໍຕາມທີ່ເຂົ້າເຖິງທີ່ຢູ່ທີ່ bind ໄວ້ໄດ້ ກໍອາດເບິ່ງເຊສຊັນ ແລະ ສົ່ງຄຳສັ່ງໄປຫາ pi ໄດ້. ເພື່ອຂ້າມການປ້ອງກັນນີ້ສຳລັບການທົດສອບໃນເຄືອຂ່າຍທ້ອງຖິ່ນ, ໃຫ້ໃສ່ `--insecure`. **ຢ່າໃຊ້ `--insecure` ໃນ Tailscale ຫຼື ທີ່ຢູ່ໃດໆທີ່ເຂົ້າເຖິງໄດ້ຈາກພາຍນອກເຄື່ອງຂອງທ່ານ.**
>
> ໄຄລເອນສາມາດສົ່ງໂທເຄັນຜ່ານ header `Authorization: Bearer <token>`, header `X-Pi-Token` ຫຼື ຄັ້ງດຽວຜ່ານ `?token=<token>` (ຫຼື ໜ້າເຂົ້າສູ່ລະບົບ). ເມື່ອໂທເຄັນມາທາງ query string, pi-web ຈະຕັ້ງຄຸກກີ `pi_token` ແລະ ປ່ຽນເສັ້ນທາງໄປ URL ເດີມທີ່ຕັດໂທເຄັນອອກແລ້ວ, ດັ່ງນັ້ນມັນຈຶ່ງບໍ່ຄ້າງຢູ່ໃນແຖບທີ່ຢູ່ ຫຼື ປະຫວັດຂອງບຣາວເຊີ. ຄວນໃຊ້ຮູບແບບ header ສຳລັບສະຄຣິບ ແລະ ລະບົບອັດຕະໂນມັດ.

## ໃຊ້ເຄື່ອງອື່ນຂອງທ່ານ

pi-web ໜຶ່ງອັນສາມາດສະແດງ ແລະ ສືບຕໍ່ເຊສຊັນ pi ໃນເຄື່ອງອື່ນຂອງທ່ານໄດ້, ຕົວຢ່າງ ເຄື່ອງຕັ້ງໂຕະ ແລະ ເຊີບເວີໃນເຮືອນ. ທ່ານເປີດ pi-web ໃນເຄື່ອງໜຶ່ງ ແລ້ວມັນຈະເຊື່ອມຕໍ່ກັບເຄື່ອງອື່ນຜ່ານ Tailscale. ແຕ່ລະເຄື່ອງເກັບຮັກສາເຊສຊັນ, repo, ເຄື່ອງມື ແລະ ການເຂົ້າສູ່ລະບົບໂມເດວຂອງຕົນເອງ.

> **ຄວາມປອດໄພ:** ໃຜກໍຕາມທີ່ໃຊ້ pi-web ນີ້ໄດ້ ສາມາດເອີ້ນໃຊ້ຄຳສັ່ງໃນທຸກເຄື່ອງທີ່ທ່ານເພີ່ມໃສ່ມັນ. ເພີ່ມສະເພາະເຄື່ອງທີ່ທ່ານເປັນເຈົ້າຂອງ, ຮັກສາໂທເຄັນທັງສອງໄວ້ເປັນຄວາມລັບ ແລະ ເພີ່ມພວກມັນໃສ່ pi-web ທີ່ທ່ານໄວ້ວາງໃຈເທົ່າກັບຕົວເຄື່ອງເອງ. ການເຂົ້າເຖິງແມ່ນທາງດຽວ: ເຄື່ອງທີ່ທ່ານເພີ່ມບໍ່ສາມາດໃຊ້ເຄື່ອງນີ້ໄດ້.

**ໃນແຕ່ລະເຄື່ອງທີ່ທ່ານຕ້ອງການເພີ່ມ:**

1. ຕິດຕັ້ງ pi ແລະ ເຂົ້າສູ່ລະບົບຜູ້ໃຫ້ບໍລິການໂມເດວ.
2. ຕິດຕັ້ງ Tailscale ແລະ ເຂົ້າຮ່ວມ tailnet ດຽວກັນ.
3. ຕິດຕັ້ງ pi-web. ມັນຕ້ອງເປັນເວີຊັນທີ່ມີ **ການຕັ້ງຄ່າ → ເຄື່ອງ**.
4. ຊອກຫາ URL ຂອງມັນດ້ວຍ `/pi-web status` ແລະ ໂທເຄັນຂອງມັນດ້ວຍ `/pi-web token`, ທັງສອງເອີ້ນໃຊ້ຈາກພາຍໃນ pi. ໃຊ້ URL ທີ່ `remote:` ແລະ ຕັດ `?token=` ແລະ ທຸກສິ່ງທີ່ຢູ່ຫຼັງມັນອອກ. ມັນຄວນມີລັກສະນະຄື `https://machine.tailnet.ts.net:31415`.

**ໃນເຄື່ອງທີ່ທ່ານເປີດ pi-web:**

1. ກວດໃຫ້ແນ່ໃຈວ່າມັນມີໂທເຄັນເຊັ່ນກັນ. pi-web ຈະປະຕິເສດການເພີ່ມເຄື່ອງຖ້າບໍ່ມີໂທເຄັນ. ຖ້າ `/pi-web token` ບໍ່ສະແດງໂທເຄັນ, ໃຫ້ຕັ້ງຄ່າດ້ວຍ `/pi-web set-token <token>` ແລ້ວເອີ້ນໃຊ້ `/pi-web restart`. ການເລີ່ມໃໝ່ຈະຢຸດທຸກເຊສຊັນທີ່ກຳລັງເຮັດວຽກຢູ່.
2. ເປີດ **ການຕັ້ງຄ່າ → ເຄື່ອງ** ແລະ ເລືອກ **ເພີ່ມເຄື່ອງ**.
3. ປ້ອນ Tailscale URL ແລະ ໂທເຄັນຂອງອີກເຄື່ອງ, ເລືອກ **ທົດສອບການເຊື່ອມຕໍ່** ແລ້ວບັນທຶກ.

ຕອນນີ້ສ່ວນຫົວຈະມີປຸ່ມທີ່ມີຊື່ຂອງເຄື່ອງປັດຈຸບັນ. ທຸກສິ່ງໃນໜ້ານັ້ນເປັນຂອງເຄື່ອງນັ້ນ: ໂປຣເຈັກ, ເຊສຊັນ, ໄຟລ໌, git, ຕາຕະລາງເວລາ, ບັນທຶກ, ໂມເດວ ແລະ ເຊີບເວີ MCP. ທີມ, ຟອນ, ພາສາ ແລະ ສຽງຂອງທ່ານຍັງຄືເກົ່າໃນທຸກເຄື່ອງ. ທ່ານສາມາດເປີດເຄື່ອງຕ່າງກັນໃນແຖບຕ່າງກັນໄດ້. ເພື່ອເປີດແຖບເຊສຊັນຫຼາຍແຖບໄວ້ພ້ອມກັນ, ໃຫ້ໃຊ້ Tailscale HTTPS URL: ຜ່ານ `http://127.0.0.1` ແຖບທີສາມອາດຢຸດໂຫຼດ.

| ສະຖານະ | ສິ່ງທີ່ຕ້ອງເຮັດ |
|---|---|
| ພ້ອມ | ບໍ່ຕ້ອງເຮັດຫຍັງ |
| ອອຟລາຍ | ກວດເບິ່ງວ່າເຄື່ອງເປີດຢູ່, ເຊື່ອມຕໍ່ກັບ Tailscale ແລະ ກຳລັງເອີ້ນໃຊ້ pi-web |
| ໂທເຄັນຖືກປະຕິເສດ | ໂທເຄັນຂອງມັນປ່ຽນແລ້ວ. ແກ້ໄຂເຄື່ອງ ແລະ ປ້ອນໂທເຄັນໃໝ່ |
| ຕ້ອງອັບເດດ pi-web | ອັບເດດ pi-web ໃນເຄື່ອງນັ້ນ |
| pi ບໍ່ມີໂມເດວທີ່ໃຊ້ໄດ້ | ເຂົ້າສູ່ລະບົບຜູ້ໃຫ້ບໍລິການໂມເດວໃນ pi ຢູ່ເຄື່ອງນັ້ນ |

ການລຶບເຄື່ອງພຽງແຕ່ເອົາມັນອອກຈາກລາຍຊື່; ເຊສຊັນຂອງມັນຍັງຢູ່ບ່ອນເກົ່າ. ເພື່ອຖອນສິດການເຂົ້າເຖິງ, ຕົວຢ່າງ ຫຼັງຈາກເຮັດແລັບທັອບເສຍ, ໃຫ້ປ່ຽນ `PI_WEB_TOKEN` ໃນເຄື່ອງທີ່ຖືກເພີ່ມໃສ່ມັນ ແລ້ວເລີ່ມ pi-web ໃໝ່ໃນແຕ່ລະເຄື່ອງນັ້ນ.

ໂທເຄັນທີ່ທ່ານປ້ອນຖືກເກັບໄວ້ໃນ `~/.pi/agent/pi-web/machines.json`, ອ່ານໄດ້ສະເພາະຜູ້ໃຊ້ຂອງທ່ານເທົ່ານັ້ນ.

## ແຊັດໃນບຣາວເຊີ

ເປີດໜ້າເຊສຊັນ ແລະ ໃຊ້ຊ່ອງຂຽນຂໍ້ຄວາມຢູ່ດ້ານລຸ່ມເພື່ອສືບຕໍ່ເຊສຊັນນັ້ນໂດຍກົງ.

- `Enter` ສົ່ງ, `Shift+Enter` ຂຶ້ນແຖວໃໝ່
- ວາງຮູບພາບໃສ່ຊ່ອງຂຽນຂໍ້ຄວາມໂດຍກົງ ຫຼື ເລືອກພວກມັນດ້ວຍປຸ່ມແນບ
- ຕົວເລືອກໂມເດວ ແລະ ຕົວເລືອກລະດັບການຄິດຢູ່ໃນແຖບເຄື່ອງມືຂອງຊ່ອງຂຽນຂໍ້ຄວາມ — ການປ່ຽນແປງມີຜົນກັບ pi worker ທີ່ຢູ່ເບື້ອງຫຼັງທັນທີ
- ໃນຂະນະທີ່ pi ກຳລັງເຮັດວຽກ, `Enter` ຈະຈັດຄິວຂໍ້ຄວາມໄວ້ຈົນກວ່າການເຮັດວຽກຈະສິ້ນສຸດ ແລະ `Ctrl+Enter` (ຫຼື `⌘Enter`) ຈະປັບທິດທາງຄຳຕອບປັດຈຸບັນ. ໃນໂທລະສັບ, ໃຫ້ຈັດຄິວຂໍ້ຄວາມ ແລ້ວແຕະລູກສອນໃນແຖວຂອງມັນເພື່ອປັບທິດທາງ. ປຸ່ມຢຸດຈະຍົກເລີກການເຮັດວຽກ
- ພິມ `/` ຢູ່ຕົ້ນຂໍ້ຄວາມສຳລັບແມ່ແບບ prompt ແລະ ສະກິວ ຫຼື `@` ຢູ່ບ່ອນໃດກໍໄດ້ສຳລັບເສັ້ນທາງໄຟລ໌ ຫຼື ໂຟນເດີ
- ແຕ່ລະເຊສຊັນທີ່ເຄື່ອນໄຫວຢູ່ມີ worker `pi --mode rpc` ສະເພາະຂອງຕົນເອງ, ດັ່ງນັ້ນເຊສຊັນຕ່າງໆຈຶ່ງບໍ່ກີດຂວາງກັນ

## ການແບ່ງປັນເຊສຊັນ

ເປີດເມນູການກະທຳຂອງເຊສຊັນໃນໜ້າເຊສຊັນ ແລະ ເລືອກ **ແບ່ງປັນ** ເພື່ອສ້າງ GitHub Gist ລັບ.

ຄວາມຕ້ອງການ:
- ຕິດຕັ້ງ `gh` ແລ້ວ
- ເຮັດ `gh auth login` ສຳເລັດແລ້ວ

ການແບ່ງປັນຈະສົ່ງຄືນ:
- URL ຂອງ gist ລັບ
- URL ຕົວຢ່າງທີ່ `https://pi.dev/session/#<gistId>`

Gist ທີ່ແບ່ງປັນແມ່ນສະແນັບຊັອດ ແລະ ບໍ່ອັບເດດສົດ.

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

> ເພື່ອໃຫ້ບໍລິການເລີ່ມຕອນເປີດເຄື່ອງ (ກ່ອນເຂົ້າສູ່ລະບົບ), ໃຫ້ໃຊ້ບໍລິການລະດັບລະບົບແທນ:
> ສຳເນົາ `init/pi-web.service` ໄປທີ່ `/etc/systemd/system/` ແລະ ໃຊ້ `sudo systemctl`.

### Windows

ຕົວຕິດຕັ້ງຈະຕັ້ງຄ່າສິ່ງນີ້ໂດຍອັດຕະໂນມັດ ໂດຍບໍ່ຕ້ອງໃຊ້ສິດຜູ້ດູແລລະບົບ: ລາຍການ
`pi-web` ພາຍໃຕ້ `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`
ຈະເປີດ `~/.config/pi-web/pi-web-start.vbs` ເມື່ອເຂົ້າສູ່ລະບົບ, ເຊິ່ງຈະເລີ່ມໄບນາຣີ
ແບບເຊື່ອງໄວ້ (ບໍ່ມີໜ້າຕ່າງຄອນໂຊນ) ຫຼັງຈາກໂຫຼດ `~/.config/pi-web/env`
(`PI_WEB_TOKEN`, `PATH`, ...).

ເພື່ອຈັດການມັນດ້ວຍຕົນເອງ:

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

ໃນ Windows ບໍ່ມີການເຝົ້າດູແລບໍລິການ: ຖ້າ pi-web ຂັດຂ້ອງ ມັນຈະຢຸດຢູ່ແນວນັ້ນ
ຈົນກວ່າຈະເຂົ້າສູ່ລະບົບຄັ້ງຕໍ່ໄປ (launchd/systemd ຈະເລີ່ມມັນໃໝ່ໂດຍອັດຕະໂນມັດໃນ
ແພລດຟອມອື່ນ).
