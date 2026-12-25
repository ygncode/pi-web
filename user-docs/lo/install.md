# ການຕິດຕັ້ງ ແລະ ການນຳໃຊ້

## ຄຸນສົມບັດ

### ການຄວບຄຸມໄລຍະໄກ

- ສືບຕໍ່ເຊດຊັນໃດກໍໄດ້ຈາກບຣາວເຊີ ພ້ອມແນບຂໍ້ຄວາມ ຫຼື ຮູບພາບ
- ປັບທິດທາງຄຳຕອບທີ່ກຳລັງເຮັດວຽກດ້ວຍຂໍ້ຄວາມຕິດຕາມ ຫຼື ຈັດຄິວຂໍ້ຄວາມໄວ້ສົ່ງເມື່ອມັນສຳເລັດ
- ແຖບຄຳສັ່ງ `/` ສຳລັບແມ່ແບບ prompt ແລະ skill, ການຕື່ມຂໍ້ຄວາມອັດຕະໂນມັດ `@` ສຳລັບໄຟລ໌ ແລະ ໂຟນເດີໃນໂປຣເຈັກ
- ເລີ່ມເຊດຊັນໃໝ່ກັບພາທໂປຣເຈັກໃດກໍໄດ້ ໂດຍກົງຈາກໜ້າເວັບ
- ສະຫຼັບໂມເດວໃນບຣາວເຊີ ແລະ ຕົວເລືອກລະດັບການຄິດ ແຍກຕາມແຕ່ລະເຊດຊັນ
- ສະຖານະ worker ຂອງແຕ່ລະເຊດຊັນ (ຫວ່າງ / ກຳລັງເຮັດວຽກ / ຜິດພາດ) ພ້ອມກູ້ຄືນອັດຕະໂນມັດເມື່ອລົ້ມ
- ຫຼາຍເຊດຊັນເຮັດວຽກຂະໜານກັນ — ເລີ່ມວຽກໃນເຊດຊັນໜຶ່ງ ແລ້ວເບິ່ງອີກເຊດຊັນສະຕຣີມ
- ຕາຕະລາງເວລາທີ່ແລ່ນ prompt ຕາມເວລາທີ່ຕັ້ງໄວ້ (`/schedules`), ແຕ່ລະຄັ້ງແລ່ນໃນເຊດຊັນໃໝ່
- ແຊັດຂ້າງ btw ແບບລອຍ ສຳລັບຄຳຖາມດ່ວນຄຽງຄູ່ກັບເຊດຊັນ
- ກວດທານ git diff ທີ່ຍັງບໍ່ໄດ້ commit, ໃສ່ຄວາມຄິດເຫັນໃນແຕ່ລະແຖວ ແລະ ສົ່ງຜົນການກວດທານໃຫ້ pi
- `PI_WEB_TOKEN` ສຳລັບການເປີດໃຫ້ເຂົ້າເຖິງຜ່ານ LAN ຢ່າງປອດໄພ — ຈຳເປັນໂດຍຄ່າເລີ່ມຕົ້ນ ສຳລັບການ bind ທີ່ບໍ່ແມ່ນ loopback ທີ່ລະບຸຢ່າງຊັດເຈນ

### ການອ່ານເຊດຊັນ

- ເລືອກເບິ່ງເຊດຊັນຕາມໂປຣເຈັກ, ຄົ້ນຫາຕາມຊື່ ແລະ ນຳທາງໃນແຜນຜັງຂໍ້ຄວາມທັງໝົດ
- ປ່ຽນຊື່ເຊດຊັນ, ແລະ ເກັບເຂົ້າຄັງ ຫຼື ລຶບເຊດຊັນ ຫຼື ທັງໂປຣເຈັກ ຈາກແຖບຂ້າງ
- ຫົວຂໍ້ເຊດຊັນອັດຕະໂນມັດ
- ແຖບ Artifacts ສຳລັບໄຟລ໌ທີ່ agent ຂຽນ ແລະ ບລັອກໂຄດຂະໜາດໃຫຍ່; ບັນທຶກ ແລະ ຄຳອະທິບາຍປະກອບຢູ່ໃນແຖບຂ້າງດຽວກັນ
- ອັບເດດສົດແບບເພີ່ມເທື່ອລະສ່ວນໃນຂະນະທີ່ pi ຍັງເຮັດວຽກຢູ່ (ຜ່ານ fsnotify; ຄວາມໜ່ວງລະດັບ ~ms)
- ໂໝດຕິດຕາມ ສຳລັບຕິດຕາມທ້າຍເຊດຊັນທີ່ກຳລັງເຄື່ອນໄຫວ
- ລິ້ງເຈາະຈົງໄປຫາແຕ່ລະຂໍ້ຄວາມ
- ການໃຊ້ token, ຄ່າໃຊ້ຈ່າຍ ແລະ ໂມເດວ ຂອງແຕ່ລະເຊດຊັນ
- ການແຈ້ງເຕືອນດ້ວຍສຽງ, ບຣາວເຊີ ແລະ push (ຜ່ານ HTTPS) ເມື່ອຄຳຕອບພ້ອມແລ້ວ
- ດາວໂຫຼດເຊດຊັນເປັນ JSONL
- ຄຳສັ່ງ pi `/web`, `/remote`, `/refresh` ແລະ `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) ສຳລັບເປີດເຊດຊັນ, QR ໄລຍະໄກ, ຊິງຄ໌ເຊດຊັນ ແລະ ຈັດການເຊີບເວີພ້ອມ token ຂອງມັນ
- `/skill:pi-web` (`pi-web-ctl`) ເພື່ອໃຫ້ເຊດຊັນສາມາດຄວບຄຸມ pi-web ດ້ວຍພາສາທຳມະຊາດ: ສ້າງ, ປ່ຽນຊື່ ແລະ ສົ່ງຂໍ້ຄວາມຫາເຊດຊັນ, ເພີ່ມໂປຣເຈັກ, ແລະ ຈັດການຕາຕະລາງເວລາ, ກະດານບັນທຶກຂອງໂປຣເຈັກ ແລະ ການຕັ້ງຄ່າ

## ຄວາມຕ້ອງການຂອງລະບົບ

- [Go](https://go.dev) 1.25+ (ສະເພາະການ build ຈາກຊອດໂຄດ)
- `pi` ຢູ່ໃນ `PATH` ຂອງທ່ານ ສຳລັບການແຊັດ/ສະຫຼັບໂມເດວໃນບຣາວເຊີ
- ທາງເລືອກ: `gh` ເພື່ອສະແດງ ແລະ ເປີດ pull request
- ໃນ Windows: pi ຕ້ອງການ bash shell ສຳລັບເຄື່ອງມື shell ຂອງມັນ — [Git for Windows](https://git-scm.com/download/win) ກໍພຽງພໍແລ້ວ (ເບິ່ງເອກະສານ Windows ຂອງ pi)

## ຕິດຕັ້ງ

### ແພັກເກດ pi (ແນະນຳ)

```bash
pi install npm:@ygncode/pi-web@beta
```

ຄຳສັ່ງດຽວນີ້ຈະ:
- ຕິດຕັ້ງແພັກເກດ pi ຂອງ npm ໄວ້ໃນໄດເຣັກທໍຣີແພັກເກດຂອງ pi
- ແລ່ນສະຄຣິບ `postinstall` ຂອງແພັກເກດ (`install.sh`, ຫຼື `install.ps1` ໃນ Windows)
- ດາວໂຫຼດໄບນາຣີ pi-web ທີ່ກົງກັບເວີຊັນແພັກເກດ ແລະ ແພລດຟອມຂອງທ່ານຈາກ GitHub Releases
- ຕິດຕັ້ງມັນໄວ້ທີ່ `~/.pi/agent/bin/pi-web` (`pi-web.exe` ໃນ Windows)
- ຕັ້ງຄ່າການເລີ່ມອັດຕະໂນມັດເມື່ອເຂົ້າສູ່ລະບົບ (launchd ໃນ macOS, systemd ໃນ Linux, ຕົວເປີດຜ່ານ Run-key ໃນ Windows)
- ລົງທະບຽນຄຳສັ່ງ pi `/web`, `/remote`, `/refresh` ແລະ `/pi-web` (ແລ່ນ `/pi-web help` ເພື່ອເບິ່ງຄຳສັ່ງຍ່ອຍ, ລວມທັງ `token` ແລະ `set-token`)

ການຕັ້ງຫົວຂໍ້ເຊດຊັນອັດຕະໂນມັດມີຢູ່ໃນຕົວ pi-web (ບໍ່ແມ່ນໃນສ່ວນຂະຫຍາຍ) ແລະ ຕັ້ງຄ່າໄດ້ໃນໜ້າ `/settings`. ມັນເປີດໃຊ້ໂດຍຄ່າເລີ່ມຕົ້ນ: pi-web ຕັ້ງຊື່ເຊດຊັນໃຫ້ອັດຕະໂນມັດໂດຍໃຊ້ວິທີວິເຄາະຄຳສັບໃນຕົວທີ່ບໍ່ເສຍຄ່າ (ບໍ່ໃຊ້ AI), ແລະ ຕັ້ງຫົວຂໍ້ຄືນທຸກຄັ້ງທີ່ມີຂໍ້ຄວາມໃໝ່. ທ່ານສາມາດປ່ຽນເປັນຕັ້ງຫົວຂໍ້ຄັ້ງດຽວຕໍ່ເຊດຊັນ ແລະ/ຫຼື ເລືອກໂມເດວໃຫ້ຂຽນຫົວຂໍ້ທີ່ສະຫຼາດກວ່າແທນວິທີດັ່ງກ່າວ.

ໃນ Linux, ການເລີ່ມອັດຕະໂນມັດຖືກຕັ້ງຄ່າເປັນບໍລິການ systemd ຂອງຜູ້ໃຊ້ທີ່ `~/.config/systemd/user/pi-web.service`. ຕົວຕິດຕັ້ງຈະຂຽນ `ExecStart` ຂອງມັນຄືນໃໝ່ໃຫ້ເປັນພາທໄບນາຣີທີ່ຕິດຕັ້ງຈິງ. ຖ້າມີ Tailscale ໃນເວລາແລ່ນ, pi-web ຈະເຜີຍແຜ່ເຊີບເວີ localhost ດ້ວຍ Tailscale Serve HTTPS. ຖ້າບໍ່ມີ systemd ຂອງຜູ້ໃຊ້, ໃຫ້ແລ່ນມັນດ້ວຍຕົນເອງດ້ວຍ `~/.pi/agent/bin/pi-web -o`.

ເພື່ອຕິດຕັ້ງສະເພາະໂປຣເຈັກໃດໜຶ່ງ (ແບ່ງປັນກັບທີມຂອງທ່ານຜ່ານ `.pi/settings.json`):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

ຈາກນັ້ນເລີ່ມ pi ໃໝ່ (ຫຼື ແລ່ນ `/reload`), ແລ້ວໃຊ້ `/web`, `/pi-web`, `/remote`, `/refresh`. ຈັດການ token ການເຂົ້າເຖິງຂອງທ່ານດ້ວຍ `/pi-web token` ແລະ `/pi-web set-token`.

ຖ້າ npm ຢຸດດ້ວຍ `ENOTEMPTY` ໃນຂະນະປ່ຽນຊື່ `@ygncode/pi-web`, ໃຫ້ລຶບໄດເຣັກທໍຣີສຳຮອງທີ່ເຊື່ອງໄວ້ ແລະ ຄ້າງຢູ່ຂອງ npm ແລ້ວຕິດຕັ້ງຊ່ອງທາງ beta ຄືນໃໝ່:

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

ຄຳສັ່ງນີ້ຈະດາວໂຫຼດໄບນາຣີ pi-web ຫຼ້າສຸດ, ຕິດຕັ້ງມັນໄວ້ທີ່ `/usr/local/bin` (`~/.pi/agent/bin` ໃນ Windows) ແລະ ຕັ້ງຄ່າການເລີ່ມອັດຕະໂນມັດເມື່ອເຂົ້າສູ່ລະບົບ. ບໍ່ຈຳເປັນຕ້ອງມີ Go, Node ຫຼື pi.

### ດາວໂຫຼດໄບນາຣີ

ໄບນາຣີທີ່ build ໄວ້ແລ້ວແນບຢູ່ກັບແຕ່ລະ [GitHub Release](https://github.com/ygncode/pi-web/releases).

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

### Build ຈາກຊອດໂຄດ

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build   # builds the Vite bundle, then embeds it into the Go binary

# optional: put it on PATH
cp pi-web ~/.pi/agent/bin/
```

ບັນເດີນ frontend ຖືກຝັງໄວ້ໂດຍ `web/assets_embed.go`, ດັ່ງນັ້ນ `go build` ຈຶ່ງຕ້ອງການໃຫ້ມີ
`web/dist` ກ່ອນ. `make build` ເຮັດທັງສອງຂັ້ນຕອນຕາມລຳດັບ; ຖ້າທ່ານ build
ດ້ວຍຕົນເອງ, ໃຫ້ແລ່ນ `npm --prefix web install && npm --prefix web run build` ກ່ອນ
`go build ./cmd/pi-web`.

### ພັດທະນາຄຽງຄູ່ກັບອິນສະແຕນທີ່ຕິດຕັ້ງແລ້ວ

ປ່ອຍໃຫ້ອິນສະແຕນທີ່ຕິດຕັ້ງແລ້ວເຮັດວຽກຢູ່ພອດ `31415`, ແລ້ວເລີ່ມຊອດໂຄດທີ່
checkout ໄວ້ໃນໂໝດພັດທະນາ:

```bash
make dev
```

ເປີດ `http://127.0.0.1:31416`. `make dev` ຕັ້ງຄ່າສະພາບແວດລ້ອມພັດທະນາພາຍໃນ `PI_WEB_DEV=1`,
ດັ່ງນັ້ນຊອດໂຄດທີ່ checkout ໄວ້ຈຶ່ງໃຊ້ເຊດຊັນ, ການຕັ້ງຄ່າ ແລະ
ຂໍ້ມູນ SQLite ຮ່ວມກັບອິນສະແຕນທີ່ຕິດຕັ້ງແລ້ວ ໃນຂະນະທີ່ແຍກ
runtime lock ແລະ ໄຟລ໌ສະຖານະສຳລັບການພັດທະນາໄວ້ຕ່າງຫາກ. ອິນສະແຕນທີ່ຕິດຕັ້ງຕາມປົກກະຕິ ແລະ ທີ່ເປີດດ້ວຍຕົນເອງ
ບໍ່ມີການປ່ຽນແປງ ແລະ ຍັງຄົງພຶດຕິກຳອິນສະແຕນດຽວແບບເດີມ.

ເພື່ອປ້ອງກັນວຽກອັດຕະໂນມັດຊ້ຳຊ້ອນ, ໂໝດພັດທະນາຈະບໍ່ແລ່ນ
ລູບຕາຕະລາງເວລາ, ຕົວລະບາຍຄິວແຊັດ, ການຕັ້ງຫົວຂໍ້ອັດຕະໂນມັດ ຫຼື ການແຈ້ງເຕືອນ push. ຄຳຂໍ
ໂດຍກົງທີ່ສົ່ງຜ່ານ UI ພັດທະນາຍັງໃຊ້ໄດ້. ຢ່າຄວບຄຸມ
ເຊດຊັນແຊັດດຽວກັນຈາກທັງສອງອິນສະແຕນພ້ອມກັນ; ແຕ່ລະໂປຣເຊສມີຕົວຈັດການ RPC worker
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

ຄຳສັ່ງນີ້ແລ່ນສະຄຣິບ `preuninstall` ຂອງແພັກເກດ (`uninstall.sh`, ຫຼື `uninstall.ps1`
ໃນ Windows), ເຊິ່ງຈະຢຸດອິນສະແຕນທີ່ກຳລັງເຮັດວຽກ ແລະ ລຶບ:

- ໄບນາຣີ pi-web (`~/.pi/agent/bin/pi-web`, ຫຼື `/usr/local/bin/pi-web` ສຳລັບການຕິດຕັ້ງແບບດ່ຽວ)
- ໄຟລ໌ເວີຊັນ (`~/.pi/agent/pi-web-version`)
- ໄຟລ໌ສະຖານະ runtime (`~/.pi/agent/pi-web/pi-web-state.json`)
- ການຕັ້ງຄ່າເລີ່ມອັດຕະໂນມັດ (launchd plist ໃນ macOS, ບໍລິການ systemd ຂອງຜູ້ໃຊ້ໃນ Linux, ລາຍການ Run-key + ສະຄຣິບຕົວເປີດໃນ Windows)

ຂໍ້ມູນຂອງທ່ານຖືກຮັກສາໄວ້ ເພື່ອໃຫ້ການຕິດຕັ້ງຄືນໃນພາຍຫຼັງສືບຕໍ່ຈາກຈຸດເດີມໄດ້:
`~/.pi/agent/pi-web.sqlite`, ໄຟລ໌ເຊດຊັນຂອງທ່ານພາຍໃຕ້ `~/.pi/agent/sessions/`,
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

ໂດຍຄ່າເລີ່ມຕົ້ນ, pi-web ຈະ bind ກັບ `127.0.0.1`. ຖ້າ Tailscale ກຳລັງເຮັດວຽກພ້ອມ MagicDNS **ແລະ ໄດ້ຕັ້ງ `PI_WEB_TOKEN` ໄວ້**, pi-web ຈະແລ່ນ `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` ນຳ ແລະ ພິມ URL HTTPS ຂອງ tailnet ອອກມາ. ຖ້າບໍ່ມີ token, pi-web ຈະຢູ່ສະເພາະ loopback ແລະ ຂ້າມ Tailscale Serve, ດັ່ງນັ້ນເຄື່ອງອື່ນໃນ tailnet ຈຶ່ງບໍ່ສາມາດເຂົ້າເຖິງ agent ໂດຍບໍ່ຢືນຢັນຕົວຕົນ. ການ bind ທີ່ບໍ່ແມ່ນ loopback ທີ່ລະບຸຢ່າງຊັດເຈນກໍຕ້ອງຕັ້ງ `PI_WEB_TOKEN` ເຊັ່ນກັນ; ໃສ່ `--insecure` ເພື່ອຂ້າມຂໍ້ກຳນົດນີ້ສຳລັບການທົດສອບໃນເຄື່ອງ.

## ການເຂົ້າເຖິງໄລຍະໄກ

ປ່ອຍໃຫ້ pi-web ຮັບຟັງຢູ່ໃນເຄື່ອງ, ແລ້ວໃຊ້ URL HTTPS ຂອງ Tailscale ທີ່ພິມອອກມາ ຈາກໂທລະສັບ ຫຼື ແລັບທັອບຂອງທ່ານທີ່ຢູ່ໃນ tailnet.

ໃນ macOS, ໃຫ້ຕິດຕັ້ງ ແລະ ເປີດ Tailscale ດ້ວຍຕົນເອງ, ອະນຸມັດຄຳຂໍສິດຜູ້ດູແລລະບົບ ແລະ ເຂົ້າສູ່ລະບົບ. ຈາກນັ້ນແລ່ນ `/pi-web restart`, ຕາມດ້ວຍ `/remote`.

ໃນ Linux, ໃຫ້ອະນຸຍາດຜູ້ໃຊ້ຂອງທ່ານຈັດການ Tailscale ກ່ອນຕິດຕັ້ງ/ແລ່ນ pi-web, ບໍ່ດັ່ງນັ້ນ `tailscale serve` ອາດຕ້ອງການ sudo ແລະ ການເລີ່ມອັດຕະໂນມັດອາດລົ້ມເຫຼວ:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> ໂດຍຄ່າເລີ່ມຕົ້ນ, pi-web ປະຕິເສດການ bind ກັບທີ່ຢູ່ທີ່ບໍ່ແມ່ນ loopback ເວັ້ນແຕ່ຈະຕັ້ງ `PI_WEB_TOKEN` ໄວ້ — ບໍ່ດັ່ງນັ້ນໃຜກໍຕາມທີ່ເຂົ້າເຖິງທີ່ຢູ່ນັ້ນໄດ້ ອາດເບິ່ງເຊດຊັນ ແລະ ສົ່ງຄຳສັ່ງຫາ pi ໄດ້. ເພື່ອຂ້າມການປ້ອງກັນນີ້ສຳລັບການທົດສອບໃນເຄືອຂ່າຍທ້ອງຖິ່ນ, ໃຫ້ໃສ່ `--insecure`. **ຢ່າໃຊ້ `--insecure` ກັບ Tailscale ຫຼື ທີ່ຢູ່ໃດໆທີ່ເຂົ້າເຖິງໄດ້ຈາກພາຍນອກເຄື່ອງຂອງທ່ານ.**
>
> ໄຄລເອັນສາມາດສົ່ງ token ຜ່ານ header `Authorization: Bearer <token>`, header `X-Pi-Token`, ຫຼື ສົ່ງຄັ້ງດຽວຜ່ານ `?token=<token>` (ຫຼື ໜ້າເຂົ້າສູ່ລະບົບ). ເມື່ອ token ມາທາງ query string, pi-web ຈະຕັ້ງຄຸກກີ `pi_token` ແລະ ປ່ຽນເສັ້ນທາງໄປ URL ເດີມໂດຍຕັດ token ອອກ, ເພື່ອບໍ່ໃຫ້ມັນຄ້າງຢູ່ໃນແຖບທີ່ຢູ່ ຫຼື ປະຫວັດບຣາວເຊີ. ແນະນຳໃຫ້ໃຊ້ຮູບແບບ header ສຳລັບສະຄຣິບ ແລະ ລະບົບອັດຕະໂນມັດ.

## ໃຊ້ເຄື່ອງອື່ນຂອງທ່ານ

pi-web ອັນດຽວສາມາດສະແດງ ແລະ ສືບຕໍ່ເຊດຊັນ pi ໃນເຄື່ອງອື່ນຂອງທ່ານໄດ້, ຕົວຢ່າງ ຄອມພິວເຕີຕັ້ງໂຕະ ແລະ ເຊີບເວີທີ່ເຮືອນ. ທ່ານເປີດ pi-web ໃນເຄື່ອງໜຶ່ງ, ແລ້ວມັນຈະເຊື່ອມຕໍ່ກັບເຄື່ອງອື່ນຜ່ານ Tailscale. ແຕ່ລະເຄື່ອງເກັບເຊດຊັນ, repo, ເຄື່ອງມື ແລະ ການເຂົ້າສູ່ລະບົບໂມເດວຂອງຕົນເອງ.

> **ຄວາມປອດໄພ:** ໃຜກໍຕາມທີ່ໃຊ້ pi-web ນີ້ໄດ້ ສາມາດແລ່ນຄຳສັ່ງໃນທຸກເຄື່ອງທີ່ທ່ານເພີ່ມໃສ່ມັນ. ເພີ່ມສະເພາະເຄື່ອງທີ່ທ່ານເປັນເຈົ້າຂອງ, ຮັກສາ token ທັງສອງເປັນຄວາມລັບ, ແລະ ເພີ່ມພວກມັນໃສ່ pi-web ທີ່ທ່ານໄວ້ໃຈເທົ່າກັບຕົວເຄື່ອງເອງ. ການເຂົ້າເຖິງເປັນແບບທາງດຽວ: ເຄື່ອງທີ່ທ່ານເພີ່ມບໍ່ສາມາດໃຊ້ເຄື່ອງນີ້ໄດ້.

**ໃນແຕ່ລະເຄື່ອງທີ່ທ່ານຕ້ອງການເພີ່ມ:**

1. ຕິດຕັ້ງ pi ແລະ ເຂົ້າສູ່ລະບົບຜູ້ໃຫ້ບໍລິການໂມເດວ.
2. ຕິດຕັ້ງ Tailscale ແລະ ເຂົ້າຮ່ວມ tailnet ດຽວກັນ.
3. ຕິດຕັ້ງ pi-web. ຕ້ອງເປັນເວີຊັນທີ່ມີ **Settings → Machines**.
4. ຊອກຫາ URL ຂອງມັນດ້ວຍ `/pi-web status` ແລະ token ຂອງມັນດ້ວຍ `/pi-web token`, ທັງສອງຄຳສັ່ງແລ່ນຈາກພາຍໃນ pi. ໃຊ້ URL `remote:`, ແລະ ຕັດ `?token=` ພ້ອມທຸກຢ່າງຫຼັງຈາກນັ້ນອອກ. ມັນຄວນມີລັກສະນະຄື `https://machine.tailnet.ts.net:31415`.

**ໃນເຄື່ອງທີ່ທ່ານໃຊ້ເປີດ pi-web:**

1. ກວດໃຫ້ແນ່ໃຈວ່າມັນມີ token ເຊັ່ນກັນ. pi-web ປະຕິເສດການເພີ່ມເຄື່ອງຖ້າບໍ່ມີ token. ຖ້າ `/pi-web token` ບໍ່ສະແດງ token ໃດ, ໃຫ້ຕັ້ງດ້ວຍ `/pi-web set-token <token>`, ແລ້ວແລ່ນ `/pi-web restart`. ການເລີ່ມໃໝ່ຈະຢຸດເຊດຊັນທີ່ກຳລັງເຮັດວຽກຢູ່.
2. ເປີດ **Settings → Machines** ແລະ ເລືອກ **Add machine**.
3. ໃສ່ URL ຂອງ Tailscale ແລະ token ຂອງເຄື່ອງອື່ນ, ເລືອກ **Test connection**, ແລ້ວບັນທຶກ.

ຕອນນີ້ສ່ວນຫົວຈະມີປຸ່ມເຄື່ອງ. ມັນເລີ່ມຕົ້ນທີ່ **All machines**, ເຊິ່ງສະແດງທຸກຢ່າງໄວ້ບ່ອນດຽວ:

- ແຖບຂ້າງສະແດງໂປຣເຈັກ ແລະ ເຊດຊັນຂອງທຸກເຄື່ອງ, ຈັດກຸ່ມຕາມເຄື່ອງ.
- **Manage Projects** ມີເມນູ **Machine** ເພື່ອເລືອກວ່າທ່ານກຳລັງປ່ຽນແປງເຄື່ອງໃດ.
- ການຄົ້ນຫາ (`⌘K`) ຈະຊອກຫາເຊດຊັນໃນທຸກເຄື່ອງເມື່ອທ່ານພິມ.

ແຖບທີ່ຢູ່ລຸ່ມກ່ອງຂໍ້ຄວາມສະແດງວ່າເຄື່ອງຂອງເຊດຊັນກຳລັງໃຊ້ CPU ແລະ ໜ່ວຍຄວາມຈຳເທົ່າໃດ. ທ່ານສາມາດປິດມັນໄດ້ທີ່ **Settings → Session Display**.

ເພື່ອເບິ່ງເທື່ອລະເຄື່ອງ, ໃຫ້ເລືອກເຄື່ອງນັ້ນຈາກປຸ່ມໃນສ່ວນຫົວ. pi-web ຈະຈື່ຕົວເລືອກຂອງທ່ານໄວ້ໃນບຣາວເຊີນີ້.

ແຕ່ລະເຊດຊັນຍັງເຮັດວຽກຢູ່ໃນເຄື່ອງຂອງມັນເອງ, ແລະ ກ່ອງຂໍ້ຄວາມຈະສະແດງວ່າແມ່ນເຄື່ອງໃດ. ໄຟລ໌, git, ບັນທຶກ, ໂມເດວ ແລະ ເຊີບເວີ MCP ຂອງເຊດຊັນເປັນຂອງເຄື່ອງນັ້ນ, ລວມທັງຕາຕະລາງເວລາທີ່ທ່ານເປີດຈາກມັນ. ທີມ, ຟອນ, ພາສາ ແລະ ສຽງຂອງທ່ານຍັງຄືກັນໃນທຸກເຄື່ອງ. ທ່ານສາມາດເປີດເຊດຊັນຈາກເຄື່ອງຕ່າງກັນໃນແຖບຕ່າງກັນໄດ້. ເພື່ອເປີດຫຼາຍແຖບເຊດຊັນໄວ້ພ້ອມກັນ, ໃຫ້ໃຊ້ URL HTTPS ຂອງ Tailscale: ຜ່ານ `http://127.0.0.1` ແຖບທີສາມອາດຢຸດໂຫຼດ.

| ສະຖານະ | ສິ່ງທີ່ຕ້ອງເຮັດ |
|---|---|
| ພ້ອມ | ບໍ່ຕ້ອງເຮັດຫຍັງ |
| ອອບໄລນ໌ | ເຄື່ອງອື່ນຍັງເຮັດວຽກຕໍ່ໄປ. ກວດເບິ່ງວ່າເຄື່ອງເປີດຢູ່, ເຊື່ອມຕໍ່ກັບ Tailscale ແລະ ກຳລັງແລ່ນ pi-web |
| Token ຖືກປະຕິເສດ | Token ຂອງມັນປ່ຽນໄປແລ້ວ. ແກ້ໄຂເຄື່ອງ ແລະ ໃສ່ token ໃໝ່ |
| ຕ້ອງອັບເດດ pi-web | ອັບເດດ pi-web ໃນເຄື່ອງນັ້ນ |
| pi ບໍ່ມີໂມເດວທີ່ໃຊ້ໄດ້ | ເຂົ້າສູ່ລະບົບຜູ້ໃຫ້ບໍລິການໂມເດວໃນ pi ຢູ່ເຄື່ອງນັ້ນ |

ການລຶບເຄື່ອງພຽງແຕ່ເອົາມັນອອກຈາກລາຍການ; ເຊດຊັນຂອງມັນຍັງຢູ່ບ່ອນເດີມ. ເພື່ອຖອນສິດການເຂົ້າເຖິງ, ຕົວຢ່າງ ຫຼັງຈາກແລັບທັອບເສຍ, ໃຫ້ປ່ຽນ `PI_WEB_TOKEN` ໃນເຄື່ອງທີ່ເຄີຍເພີ່ມໃສ່ມັນ, ແລ້ວເລີ່ມ pi-web ໃໝ່ໃນແຕ່ລະເຄື່ອງ.

Token ທີ່ທ່ານໃສ່ຈະຖືກເກັບໄວ້ໃນ `~/.pi/agent/pi-web/machines.json`, ເຊິ່ງອ່ານໄດ້ສະເພາະຜູ້ໃຊ້ຂອງທ່ານ.

## ແຊັດໃນບຣາວເຊີ

ເປີດໜ້າເຊດຊັນ ແລະ ໃຊ້ກ່ອງຂຽນຂໍ້ຄວາມຢູ່ດ້ານລຸ່ມເພື່ອສືບຕໍ່ເຊດຊັນນັ້ນໂດຍກົງ.

- `Enter` ສົ່ງ, `Shift+Enter` ຂຶ້ນແຖວໃໝ່
- ວາງຮູບພາບໃສ່ກ່ອງຂຽນຂໍ້ຄວາມໂດຍກົງ, ຫຼື ເລືອກດ້ວຍປຸ່ມແນບ
- ຕົວເລືອກໂມເດວ ແລະ ຕົວເລືອກລະດັບການຄິດຢູ່ໃນແຖບເຄື່ອງມືຂອງກ່ອງຂຽນຂໍ້ຄວາມ — ການປ່ຽນແປງມີຜົນກັບ pi worker ທີ່ຢູ່ເບື້ອງຫຼັງທັນທີ
- ໃນຂະນະທີ່ pi ກຳລັງເຮັດວຽກ, `Enter` ຈະຈັດຄິວຂໍ້ຄວາມໄວ້ຈົນກວ່າການແລ່ນຈະສິ້ນສຸດ ແລະ `Ctrl+Enter` (ຫຼື `⌘Enter`) ຈະປັບທິດທາງຄຳຕອບປັດຈຸບັນ. ໃນໂທລະສັບ, ໃຫ້ຈັດຄິວຂໍ້ຄວາມ ແລ້ວແຕະລູກສອນໃນແຖວຂອງມັນເພື່ອປັບທິດທາງ. ປຸ່ມຢຸດຈະຍົກເລີກການແລ່ນ
- ພິມ `/` ຢູ່ຕົ້ນຂໍ້ຄວາມສຳລັບແມ່ແບບ prompt ແລະ skill, ຫຼື `@` ຢູ່ບ່ອນໃດກໍໄດ້ສຳລັບພາທໄຟລ໌ ຫຼື ໂຟນເດີ
- ແຕ່ລະເຊດຊັນທີ່ເຄື່ອນໄຫວຈະໄດ້ worker `pi --mode rpc` ສະເພາະຂອງຕົນເອງ, ດັ່ງນັ້ນເຊດຊັນຕ່າງໆຈຶ່ງບໍ່ຂັດຂວາງກັນ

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

> ເພື່ອໃຫ້ບໍລິການເລີ່ມຕອນບູດເຄື່ອງ (ກ່ອນເຂົ້າສູ່ລະບົບ), ໃຫ້ໃຊ້ບໍລິການລະບົບແທນ:
> ສຳເນົາ `init/pi-web.service` ໄປທີ່ `/etc/systemd/system/` ແລະ ໃຊ້ `sudo systemctl`.

### Windows

ຕົວຕິດຕັ້ງຕັ້ງຄ່າສິ່ງນີ້ໃຫ້ອັດຕະໂນມັດ, ໂດຍບໍ່ຕ້ອງມີສິດຜູ້ດູແລລະບົບ: ລາຍການ
`pi-web` ພາຍໃຕ້ `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`
ຈະເປີດ `~/.config/pi-web/pi-web-start.vbs` ເມື່ອເຂົ້າສູ່ລະບົບ, ເຊິ່ງຈະເລີ່ມໄບນາຣີ
ແບບເຊື່ອງໄວ້ (ບໍ່ມີໜ້າຕ່າງຄອນໂຊລ) ຫຼັງຈາກໂຫຼດ `~/.config/pi-web/env`
(`PI_WEB_TOKEN`, `PATH`, ...).

ເພື່ອຈັດການດ້ວຍຕົນເອງ:

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

ໃນ Windows ບໍ່ມີການເຝົ້າລະວັງບໍລິການ: ຖ້າ pi-web ລົ້ມ ມັນຈະຢຸດຢູ່ແບບນັ້ນ
ຈົນກວ່າຈະເຂົ້າສູ່ລະບົບຄັ້ງຕໍ່ໄປ (launchd/systemd ຈະເລີ່ມມັນໃໝ່ອັດຕະໂນມັດໃນ
ແພລດຟອມອື່ນ).
