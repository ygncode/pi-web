# ການຕິດຕັ້ງ ແລະ ການນຳໃຊ້

## ຄວາມສາມາດ

### ການຄວບຄຸມທາງໄກ

- ສືບຕໍ່ເຊດຊັນໃດກໍໄດ້ຈາກບຣາວເຊີ ໂດຍແນບຂໍ້ຄວາມ ຫຼື ຮູບພາບໄດ້
- ປັບທິດທາງຄຳຕອບທີ່ກຳລັງແລ່ນຢູ່ດ້ວຍຂໍ້ຄວາມຕິດຕາມ ຫຼື ຈັດຄິວຂໍ້ຄວາມໄວ້ສົ່ງເມື່ອມັນສຳເລັດ
- ແຖບຄຳສັ່ງ `/` ສຳລັບແມ່ແບບພຣອມ ແລະ ສະກິວ, ການຕື່ມຂໍ້ຄວາມອັດຕະໂນມັດ `@` ສຳລັບໄຟລ໌ ແລະ ໂຟນເດີໃນໂປຣເຈັກ
- ເລີ່ມເຊດຊັນໃໝ່ກັບພາທໂປຣເຈັກໃດກໍໄດ້ ໂດຍກົງຈາກໜ້າເວັບ
- ສະຫຼັບໂມເດລ ແລະ ເລືອກລະດັບການຄິດໃນບຣາວເຊີ ແຍກຕາມແຕ່ລະເຊດຊັນ
- ສະຖານະ worker ຂອງແຕ່ລະເຊດຊັນ (ວ່າງ / ກຳລັງແລ່ນ / ຜິດພາດ) ພ້ອມການກູ້ຄືນອັດຕະໂນມັດເມື່ອລົ້ມ
- ຫຼາຍເຊດຊັນແລ່ນພ້ອມກັນໄດ້ — ເລີ່ມວຽກໃນເຊດຊັນໜຶ່ງ ແລ້ວເບິ່ງອີກເຊດຊັນໜຶ່ງສະຕຣີມ
- ຕາຕະລາງເວລາທີ່ແລ່ນພຣອມຕາມເວລາທີ່ກຳນົດ (`/schedules`), ແຕ່ລະຄັ້ງແລ່ນໃນເຊດຊັນໃໝ່
- ແຊັດຂ້າງ btw ແບບລອຍ ສຳລັບຄຳຖາມສັ້ນໆຄຽງຄູ່ກັບເຊດຊັນ
- ກວດທານ git diff ທີ່ຍັງບໍ່ໄດ້ commit, ໃຫ້ຄຳເຫັນໃນແຕ່ລະແຖວ ແລະ ສົ່ງການກວດທານໄປຫາ pi
- `PI_WEB_TOKEN` ສຳລັບການເປີດໃຫ້ເຂົ້າເຖິງຜ່ານ LAN ຢ່າງປອດໄພ — ຈຳເປັນໂດຍຄ່າເລີ່ມຕົ້ນສຳລັບທຸກການ bind ທີ່ລະບຸທີ່ຢູ່ທີ່ບໍ່ແມ່ນ loopback

### ການອ່ານເຊດຊັນ

- ເບິ່ງເຊດຊັນຕາມໂປຣເຈັກ, ຄົ້ນຫາຕາມຊື່ ແລະ ນຳທາງໃນແຜນຜັງຂໍ້ຄວາມທັງໝົດ
- ປ່ຽນຊື່ເຊດຊັນ ແລະ ເກັບເຂົ້າຄັງ ຫຼື ລຶບເຊດຊັນ ຫຼື ທັງໂປຣເຈັກ ຈາກແຖບຂ້າງ
- ຕັ້ງຫົວຂໍ້ເຊດຊັນອັດຕະໂນມັດ
- ແຖບ Artifacts ສຳລັບໄຟລ໌ທີ່ເອເຈນຂຽນ ແລະ ບລັອກໂຄ້ດຂະໜາດໃຫຍ່; ບັນທຶກ ແລະ ຄຳອະທິບາຍປະກອບຢູ່ໃນແຖບຂ້າງດຽວກັນ
- ອັບເດດສົດແບບເພີ່ມເທື່ອລະສ່ວນ ໃນຂະນະທີ່ pi ຍັງແລ່ນຢູ່ (ຜ່ານ fsnotify; ຄວາມໜ່ວງລະດັບ ~ms)
- ໂໝດຕິດຕາມ ສຳລັບຕິດຕາມເຊດຊັນທີ່ກຳລັງເຄື່ອນໄຫວ
- ລິ້ງໂດຍກົງໄປຫາແຕ່ລະຂໍ້ຄວາມ
- ການໃຊ້ໂທເຄັນ, ຄ່າໃຊ້ຈ່າຍ ແລະ ໂມເດລ ຂອງແຕ່ລະເຊດຊັນ
- ການແຈ້ງເຕືອນດ້ວຍສຽງ, ຜ່ານບຣາວເຊີ ແລະ ແບບ push (ຜ່ານ HTTPS) ເມື່ອຄຳຕອບພ້ອມແລ້ວ
- ດາວໂຫຼດເຊດຊັນເປັນ JSONL
- ຄຳສັ່ງ pi `/web`, `/remote`, `/refresh` ແລະ `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) ສຳລັບເປີດເຊດຊັນ, QR ທາງໄກ, ຊິງເຊດຊັນ ແລະ ຈັດການເຊີບເວີພ້ອມໂທເຄັນຂອງມັນ
- `/skill:pi-web` (`pi-web-ctl`) ເພື່ອໃຫ້ເຊດຊັນຄວບຄຸມ pi-web ດ້ວຍພາສາທຳມະຊາດໄດ້: ສ້າງ, ປ່ຽນຊື່ ແລະ ສົ່ງຂໍ້ຄວາມຫາເຊດຊັນ, ເພີ່ມໂປຣເຈັກ ແລະ ຈັດການຕາຕະລາງເວລາ, ກະດານບັນທຶກຂອງໂປຣເຈັກ ແລະ ການຕັ້ງຄ່າ

## ຄວາມຕ້ອງການ

- [Go](https://go.dev) 1.25+ (ສະເພາະການ build ຈາກຊອດໂຄ້ດ)
- `pi` ຢູ່ໃນ `PATH` ຂອງທ່ານ ສຳລັບການແຊັດ/ສະຫຼັບໂມເດລໃນບຣາວເຊີ
- ທາງເລືອກ: `gh` ເພື່ອສະແດງ ແລະ ເປີດ pull request
- ໃນ Windows: pi ຕ້ອງການ bash shell ສຳລັບເຄື່ອງມື shell ຂອງມັນ — [Git for Windows](https://git-scm.com/download/win) ກໍພຽງພໍແລ້ວ (ເບິ່ງເອກະສານ Windows ຂອງ pi)

## ຕິດຕັ້ງ

### ແພັກເກດ pi (ແນະນຳ)

```bash
pi install npm:@ygncode/pi-web@beta
```

ຄຳສັ່ງດຽວນີ້ຈະ:
- ຕິດຕັ້ງແພັກເກດ npm ຂອງ pi ໄວ້ໃນໄດເຣັກທໍຣີແພັກເກດຂອງ pi
- ແລ່ນສະຄຣິບ `postinstall` ຂອງແພັກເກດ (`install.sh` ຫຼື `install.ps1` ໃນ Windows)
- ດາວໂຫຼດໄບນາຣີ pi-web ທີ່ກົງກັບເວີຊັນແພັກເກດ ແລະ ແພລດຟອມຂອງທ່ານ ຈາກ GitHub Releases
- ຕິດຕັ້ງມັນໄວ້ທີ່ `~/.pi/agent/bin/pi-web` (`pi-web.exe` ໃນ Windows)
- ຕັ້ງຄ່າໃຫ້ເລີ່ມອັດຕະໂນມັດເມື່ອເຂົ້າສູ່ລະບົບ (launchd ໃນ macOS, systemd ໃນ Linux, ຕົວເປີດຜ່ານ Run-key ໃນ Windows)
- ລົງທະບຽນຄຳສັ່ງ pi `/web`, `/remote`, `/refresh` ແລະ `/pi-web` (ແລ່ນ `/pi-web help` ເພື່ອເບິ່ງຄຳສັ່ງຍ່ອຍ ລວມທັງ `token` ແລະ `set-token`)

ການຕັ້ງຫົວຂໍ້ເຊດຊັນອັດຕະໂນມັດມີຢູ່ໃນຕົວ pi-web (ບໍ່ແມ່ນໃນສ່ວນຂະຫຍາຍ) ແລະ ຕັ້ງຄ່າໄດ້ໃນໜ້າ `/settings`. ມັນເປີດໄວ້ໂດຍຄ່າເລີ່ມຕົ້ນ: pi-web ຕັ້ງຊື່ເຊດຊັນອັດຕະໂນມັດໂດຍໃຊ້ heuristic ຄຳສັບໃນຕົວແບບຟຣີ (ບໍ່ມີ AI) ແລະ ຕັ້ງຫົວຂໍ້ຄືນໃໝ່ທຸກຄັ້ງທີ່ມີຂໍ້ຄວາມໃໝ່. ທ່ານສາມາດປ່ຽນເປັນຕັ້ງຫົວຂໍ້ຄັ້ງດຽວຕໍ່ເຊດຊັນ ແລະ/ຫຼື ເລືອກໂມເດລເພື່ອຂຽນຫົວຂໍ້ທີ່ສະຫຼາດກວ່າແທນ heuristic ໄດ້.

ໃນ Linux, ການເລີ່ມອັດຕະໂນມັດຖືກຕັ້ງຄ່າເປັນບໍລິການ systemd ຂອງຜູ້ໃຊ້ທີ່ `~/.config/systemd/user/pi-web.service`. ຕົວຕິດຕັ້ງຈະຂຽນ `ExecStart` ຂອງມັນຄືນໃໝ່ໃຫ້ເປັນພາທໄບນາຣີທີ່ຕິດຕັ້ງຈິງ. ຖ້າມີ Tailscale ໃຫ້ໃຊ້ໃນຂະນະແລ່ນ, pi-web ຈະເຜີຍແຜ່ເຊີບເວີ localhost ດ້ວຍ Tailscale Serve HTTPS. ຖ້າ systemd ຂອງຜູ້ໃຊ້ບໍ່ສາມາດໃຊ້ໄດ້, ໃຫ້ແລ່ນມັນເອງດ້ວຍ `~/.pi/agent/bin/pi-web -o`.

ເພື່ອຕິດຕັ້ງສະເພາະໂປຣເຈັກໃດໜຶ່ງ (ແບ່ງປັນກັບທີມຂອງທ່ານຜ່ານ `.pi/settings.json`):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

ຈາກນັ້ນຣີສະຕາດ pi (ຫຼື ແລ່ນ `/reload`) ແລ້ວໃຊ້ `/web`, `/pi-web`, `/remote`, `/refresh`. ຈັດການໂທເຄັນການເຂົ້າເຖິງຂອງທ່ານດ້ວຍ `/pi-web token` ແລະ `/pi-web set-token`.

ຖ້າ npm ຢຸດດ້ວຍ `ENOTEMPTY` ໃນຂະນະປ່ຽນຊື່ `@ygncode/pi-web`, ໃຫ້ລຶບໄດເຣັກທໍຣີສຳຮອງເກົ່າທີ່ເຊື່ອງໄວ້ຂອງ npm ແລ້ວຕິດຕັ້ງຊ່ອງທາງ beta ຄືນໃໝ່:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### ຕິດຕັ້ງແບບໄວ (ບໍ່ຕ້ອງມີເຄື່ອງມື build)

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

ຄຳສັ່ງນີ້ຈະດາວໂຫຼດໄບນາຣີ pi-web ຫຼ້າສຸດ, ຕິດຕັ້ງໄວ້ທີ່ `/usr/local/bin` (`~/.pi/agent/bin` ໃນ Windows) ແລະ ຕັ້ງຄ່າໃຫ້ເລີ່ມອັດຕະໂນມັດເມື່ອເຂົ້າສູ່ລະບົບ. ບໍ່ຕ້ອງມີ Go, Node ຫຼື pi.

### ດາວໂຫຼດໄບນາຣີ

ໄບນາຣີທີ່ build ໄວ້ແລ້ວແນບມາກັບແຕ່ລະ [GitHub Release](https://github.com/ygncode/pi-web/releases).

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

ຈາກນັ້ນຍ້າຍມັນໄປໃສ່ PATH ຂອງທ່ານ:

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

ບັນເດິລຝັ່ງໜ້າເວັບຖືກຝັງໂດຍ `web/assets_embed.go`, ດັ່ງນັ້ນ `go build` ຈຶ່ງຕ້ອງມີ
`web/dist` ຢູ່ກ່ອນ. `make build` ເຮັດທັງສອງຂັ້ນຕອນຕາມລຳດັບ; ຖ້າທ່ານ build
ດ້ວຍຕົນເອງ, ໃຫ້ແລ່ນ `npm --prefix web install && npm --prefix web run build` ກ່ອນ
`go build ./cmd/pi-web`.

### ພັດທະນາຄຽງຄູ່ກັບອິນສະແຕນທີ່ຕິດຕັ້ງໄວ້

ປ່ອຍໃຫ້ອິນສະແຕນທີ່ຕິດຕັ້ງໄວ້ແລ່ນຢູ່ພອດ `31415`, ຈາກນັ້ນເລີ່ມຊອດໂຄ້ດທີ່
checkout ມາໃນໂໝດພັດທະນາ:

```bash
make dev
```

ເປີດ `http://127.0.0.1:31416`. `make dev` ຕັ້ງຄ່າສະພາບແວດລ້ອມພັດທະນາພາຍໃນ
`PI_WEB_DEV=1`, ດັ່ງນັ້ນຊອດໂຄ້ດທີ່ checkout ມາຈຶ່ງໃຊ້ເຊດຊັນ, ການຕັ້ງຄ່າ ແລະ
ຂໍ້ມູນ SQLite ຮ່ວມກັບອິນສະແຕນທີ່ຕິດຕັ້ງໄວ້ ໃນຂະນະທີ່ແຍກໄຟລ໌ລັອກຂະນະແລ່ນ
ແລະ ໄຟລ໌ສະຖານະສຳລັບການພັດທະນາອອກຕ່າງຫາກ. ອິນສະແຕນທີ່ຕິດຕັ້ງຕາມປົກກະຕິ ແລະ ທີ່ເປີດເອງ
ບໍ່ມີການປ່ຽນແປງ ແລະ ຍັງຄົງພຶດຕິກຳອິນສະແຕນດຽວແບບເດີມ.

ເພື່ອປ້ອງກັນວຽກອັດຕະໂນມັດຊ້ຳຊ້ອນ, ໂໝດພັດທະນາຈະບໍ່ແລ່ນ
ລູບຕາຕະລາງເວລາ, ຕົວລະບາຍຄິວແຊັດ, ການຕັ້ງຫົວຂໍ້ອັດຕະໂນມັດ ຫຼື ການແຈ້ງເຕືອນແບບ push. ຄຳຮ້ອງຂໍໂດຍກົງ
ທີ່ເຮັດຜ່ານ UI ພັດທະນາຍັງໃຊ້ໄດ້. ຢ່າຄວບຄຸມ
ເຊດຊັນແຊັດດຽວກັນຈາກທັງສອງອິນສະແຕນພ້ອມກັນ; ແຕ່ລະໂປຣເຊສມີຕົວຈັດການ RPC worker
ຂອງຕົນເອງ.

`make dev` ຕ້ອງໃຊ້ [Air](https://github.com/air-verse/air) ສຳລັບ hot reload ຂອງ Go:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` ເປັນກົນໄກພາຍໃນສຳລັບການພັດທະນາ, ບໍ່ແມ່ນໂໝດຫຼາຍອິນສະແຕນ
ທີ່ຮອງຮັບສຳລັບການໃຊ້ງານຈິງ.

## ຖອນການຕິດຕັ້ງ

```bash
pi remove npm:@ygncode/pi-web@beta
```

ຄຳສັ່ງນີ້ຈະແລ່ນສະຄຣິບ `preuninstall` ຂອງແພັກເກດ (`uninstall.sh` ຫຼື `uninstall.ps1`
ໃນ Windows), ເຊິ່ງຈະຢຸດອິນສະແຕນທີ່ກຳລັງແລ່ນຢູ່ ແລະ ລຶບ:

- ໄບນາຣີ pi-web (`~/.pi/agent/bin/pi-web` ຫຼື `/usr/local/bin/pi-web` ສຳລັບການຕິດຕັ້ງແບບດ່ຽວ)
- ໄຟລ໌ເວີຊັນ (`~/.pi/agent/pi-web-version`)
- ໄຟລ໌ສະຖານະຂະນະແລ່ນ (`~/.pi/agent/pi-web/pi-web-state.json`)
- ການຕັ້ງຄ່າເລີ່ມອັດຕະໂນມັດ (launchd plist ໃນ macOS, ບໍລິການ systemd ຂອງຜູ້ໃຊ້ໃນ Linux, ລາຍການ Run-key + ສະຄຣິບຕົວເປີດໃນ Windows)

ຂໍ້ມູນຂອງທ່ານຈະຖືກຮັກສາໄວ້ ເພື່ອໃຫ້ການຕິດຕັ້ງຄືນໃໝ່ພາຍຫຼັງສືບຕໍ່ຈາກຈຸດທີ່ທ່ານຢຸດໄວ້:
`~/.pi/agent/pi-web.sqlite`, ໄຟລ໌ເຊດຊັນຂອງທ່ານໃນ `~/.pi/agent/sessions/`
ແລະ `~/.config/pi-web/env` (ລວມທັງ `PI_WEB_TOKEN`). ລຶບສິ່ງເຫຼົ່ານັ້ນເອງ ຖ້າທ່ານຕ້ອງການເລີ່ມຕົ້ນໃໝ່ທັງໝົດ.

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

ໂດຍຄ່າເລີ່ມຕົ້ນ, pi-web ຈະ bind ກັບ `127.0.0.1`. ຖ້າ Tailscale ກຳລັງແລ່ນພ້ອມ MagicDNS **ແລະ ໄດ້ຕັ້ງ `PI_WEB_TOKEN` ໄວ້**, pi-web ຈະແລ່ນ `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` ນຳ ແລະ ພິມ URL ຂອງ tailnet ແບບ HTTPS ອອກມາ. ຖ້າບໍ່ມີໂທເຄັນ, pi-web ຈະຢູ່ສະເພາະ loopback ແລະ ຂ້າມ Tailscale Serve, ດັ່ງນັ້ນເຄື່ອງອື່ນໃນ tailnet ຈຶ່ງບໍ່ສາມາດເຂົ້າເຖິງເອເຈນໂດຍບໍ່ຢືນຢັນຕົວຕົນໄດ້. ທຸກການ bind ທີ່ລະບຸທີ່ຢູ່ທີ່ບໍ່ແມ່ນ loopback ກໍຕ້ອງຕັ້ງ `PI_WEB_TOKEN` ເຊັ່ນກັນ; ໃສ່ `--insecure` ເພື່ອຂ້າມຂໍ້ກຳນົດນີ້ສຳລັບການທົດສອບໃນເຄື່ອງ.

## ການເຂົ້າເຖິງທາງໄກ

ປ່ອຍໃຫ້ pi-web ຮັບຟັງຢູ່ພາຍໃນເຄື່ອງ, ຈາກນັ້ນໃຊ້ URL ຂອງ Tailscale ແບບ HTTPS ທີ່ພິມອອກມາ ຈາກໂທລະສັບ ຫຼື ແລັບທັອບຂອງທ່ານໃນ tailnet.

ໃນ macOS, ໃຫ້ຕິດຕັ້ງ ແລະ ເປີດ Tailscale ດ້ວຍຕົນເອງ, ອະນຸມັດຄຳຮ້ອງຂໍສິດຜູ້ດູແລລະບົບ ແລະ ເຂົ້າສູ່ລະບົບ. ຈາກນັ້ນແລ່ນ `/pi-web restart` ຕາມດ້ວຍ `/remote`.

ໃນ Linux, ໃຫ້ອະນຸຍາດໃຫ້ຜູ້ໃຊ້ຂອງທ່ານຈັດການ Tailscale ກ່ອນຕິດຕັ້ງ/ແລ່ນ pi-web, ບໍ່ດັ່ງນັ້ນ `tailscale serve` ອາດຕ້ອງໃຊ້ sudo ແລະ ການເລີ່ມອັດຕະໂນມັດອາດລົ້ມເຫຼວ:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> ໂດຍຄ່າເລີ່ມຕົ້ນ, pi-web ປະຕິເສດທີ່ຈະ bind ກັບທີ່ຢູ່ທີ່ບໍ່ແມ່ນ loopback ເວັ້ນແຕ່ຈະຕັ້ງ `PI_WEB_TOKEN` ໄວ້ — ບໍ່ດັ່ງນັ້ນ ໃຜກໍຕາມທີ່ເຂົ້າເຖິງທີ່ຢູ່ນັ້ນໄດ້ ກໍຈະສາມາດເບິ່ງເຊດຊັນ ແລະ ສົ່ງຄຳສັ່ງຫາ pi ໄດ້. ເພື່ອຂ້າມການປ້ອງກັນນີ້ສຳລັບການທົດສອບໃນເຄືອຂ່າຍທ້ອງຖິ່ນ, ໃຫ້ໃສ່ `--insecure`. **ຢ່າໃຊ້ `--insecure` ໃນ Tailscale ຫຼື ທີ່ຢູ່ໃດກໍຕາມທີ່ເຂົ້າເຖິງໄດ້ຈາກນອກເຄື່ອງຂອງທ່ານ.**
>
> ໄຄລເອັນສາມາດສົ່ງໂທເຄັນຜ່ານ header `Authorization: Bearer <token>`, header `X-Pi-Token` ຫຼື ຄັ້ງດຽວຜ່ານ `?token=<token>` (ຫຼື ໜ້າເຂົ້າສູ່ລະບົບ). ເມື່ອໂທເຄັນມາທາງ query string, pi-web ຈະຕັ້ງຄຸກກີ `pi_token` ແລະ ປ່ຽນເສັ້ນທາງໄປ URL ເດີມໂດຍຕັດໂທເຄັນອອກ, ດັ່ງນັ້ນມັນຈຶ່ງບໍ່ຄ້າງຢູ່ໃນແຖບທີ່ຢູ່ ຫຼື ປະຫວັດບຣາວເຊີ. ຄວນໃຊ້ຮູບແບບ header ສຳລັບສະຄຣິບ ແລະ ລະບົບອັດຕະໂນມັດ.

## ໃຊ້ເຄື່ອງອື່ນຂອງທ່ານ

pi-web ໜຶ່ງດຽວສາມາດສະແດງ ແລະ ສືບຕໍ່ເຊດຊັນ pi ໃນເຄື່ອງອື່ນຂອງທ່ານໄດ້, ຕົວຢ່າງ ຄອມພິວເຕີຕັ້ງໂຕະ ແລະ ເຊີບເວີໃນບ້ານ. ທ່ານເປີດ pi-web ໃນເຄື່ອງໜຶ່ງ ແລ້ວມັນຈະເຊື່ອມຕໍ່ຫາເຄື່ອງອື່ນຜ່ານ Tailscale. ແຕ່ລະເຄື່ອງເກັບເຊດຊັນ, repo, ເຄື່ອງມື ແລະ ການເຂົ້າສູ່ລະບົບໂມເດລຂອງຕົນເອງໄວ້.

> **ຄວາມປອດໄພ:** ທຸກຄົນທີ່ໃຊ້ pi-web ນີ້ໄດ້ ສາມາດແລ່ນຄຳສັ່ງໃນທຸກເຄື່ອງທີ່ທ່ານເພີ່ມໃສ່ມັນ. ເພີ່ມສະເພາະເຄື່ອງທີ່ທ່ານເປັນເຈົ້າຂອງ, ຮັກສາໂທເຄັນທັງສອງໄວ້ເປັນຄວາມລັບ ແລະ ເພີ່ມເຄື່ອງໃສ່ pi-web ທີ່ທ່ານໄວ້ໃຈເທົ່າກັບຕົວເຄື່ອງເອງເທົ່ານັ້ນ. ການເຂົ້າເຖິງເປັນແບບທາງດຽວ: ເຄື່ອງທີ່ທ່ານເພີ່ມບໍ່ສາມາດໃຊ້ເຄື່ອງນີ້ໄດ້.

**ໃນແຕ່ລະເຄື່ອງທີ່ທ່ານຕ້ອງການເພີ່ມ:**

1. ຕິດຕັ້ງ pi ແລະ ເຂົ້າສູ່ລະບົບຜູ້ໃຫ້ບໍລິການໂມເດລ.
2. ຕິດຕັ້ງ Tailscale ແລະ ເຂົ້າຮ່ວມ tailnet ດຽວກັນ.
3. ຕິດຕັ້ງ pi-web. ຕ້ອງເປັນເວີຊັນທີ່ມີ **ການຕັ້ງຄ່າ → ເຄື່ອງ**.
4. ຊອກຫາ URL ຂອງມັນດ້ວຍ `/pi-web status` ແລະ ໂທເຄັນຂອງມັນດ້ວຍ `/pi-web token`, ທັງສອງແລ່ນຈາກໃນ pi. ໃຊ້ URL `remote:` ໂດຍຕັດ `?token=` ແລະ ທຸກຢ່າງທີ່ຢູ່ຫຼັງມັນອອກ. ມັນຄວນມີໜ້າຕາຄື `https://machine.tailnet.ts.net:31415`.

**ໃນເຄື່ອງທີ່ທ່ານໃຊ້ເປີດ pi-web:**

1. ກວດໃຫ້ແນ່ໃຈວ່າມັນມີໂທເຄັນເຊັ່ນກັນ. pi-web ປະຕິເສດທີ່ຈະເພີ່ມເຄື່ອງຖ້າບໍ່ມີໂທເຄັນ. ຖ້າ `/pi-web token` ບໍ່ສະແດງໂທເຄັນ, ໃຫ້ຕັ້ງດ້ວຍ `/pi-web set-token <token>` ແລ້ວແລ່ນ `/pi-web restart`. ການຣີສະຕາດຈະຢຸດທຸກເຊດຊັນທີ່ກຳລັງແລ່ນຢູ່.
2. ເປີດ **ການຕັ້ງຄ່າ → ເຄື່ອງ** ແລະ ເລືອກ **ເພີ່ມເຄື່ອງ**.
3. ປ້ອນ URL ຂອງ Tailscale ແລະ ໂທເຄັນຂອງອີກເຄື່ອງໜຶ່ງ, ເລືອກ **ທົດສອບການເຊື່ອມຕໍ່**, ແລ້ວບັນທຶກ.

ຕອນນີ້ສ່ວນຫົວຈະມີປຸ່ມທີ່ສະແດງຊື່ເຄື່ອງປັດຈຸບັນ. ທຸກຢ່າງໃນໜ້ານັ້ນເປັນຂອງເຄື່ອງນັ້ນ: ໂປຣເຈັກ, ເຊດຊັນ, ໄຟລ໌, git, ຕາຕະລາງເວລາ, ບັນທຶກ, ໂມເດລ ແລະ ເຊີບເວີ MCP. ທີມ, ຟອນ, ພາສາ ແລະ ສຽງຂອງທ່ານຍັງຄືເກົ່າໃນທຸກເຄື່ອງ. ທ່ານສາມາດເປີດເຄື່ອງຕ່າງກັນໃນແຖບຕ່າງກັນໄດ້. ເພື່ອເປີດແຖບເຊດຊັນຫຼາຍແຖບພ້ອມກັນ, ໃຫ້ໃຊ້ URL ຂອງ Tailscale ແບບ HTTPS: ຖ້າຜ່ານ `http://127.0.0.1` ແຖບທີສາມອາດໂຫຼດບໍ່ຂຶ້ນ.

| ສະຖານະ | ສິ່ງທີ່ຕ້ອງເຮັດ |
|---|---|
| ພ້ອມ | ບໍ່ຕ້ອງເຮັດຫຍັງ |
| ອອບລາຍ | ກວດວ່າເຄື່ອງເປີດຢູ່, ເຊື່ອມຕໍ່ກັບ Tailscale ແລະ ກຳລັງແລ່ນ pi-web |
| ໂທເຄັນຖືກປະຕິເສດ | ໂທເຄັນຂອງມັນປ່ຽນໄປແລ້ວ. ແກ້ໄຂເຄື່ອງ ແລະ ປ້ອນໂທເຄັນໃໝ່ |
| ຕ້ອງອັບເດດ pi-web | ອັບເດດ pi-web ໃນເຄື່ອງນັ້ນ |
| pi ບໍ່ມີໂມເດລທີ່ໃຊ້ໄດ້ | ເຂົ້າສູ່ລະບົບຜູ້ໃຫ້ບໍລິການໂມເດລໃນ pi ໃນເຄື່ອງນັ້ນ |

ການເອົາເຄື່ອງອອກພຽງແຕ່ເອົາມັນອອກຈາກລາຍການ; ເຊດຊັນຂອງມັນຍັງຢູ່ບ່ອນເກົ່າ. ເພື່ອຖອນສິດການເຂົ້າເຖິງ, ຕົວຢ່າງ ຫຼັງຈາກເຮັດແລັບທັອບເສຍ, ໃຫ້ປ່ຽນ `PI_WEB_TOKEN` ໃນເຄື່ອງທີ່ເຄີຍຖືກເພີ່ມໃສ່ແລັບທັອບນັ້ນ, ແລ້ວຣີສະຕາດ pi-web ໃນແຕ່ລະເຄື່ອງ.

ໂທເຄັນທີ່ທ່ານປ້ອນຈະຖືກເກັບໄວ້ໃນ `~/.pi/agent/pi-web/machines.json`, ເຊິ່ງມີແຕ່ຜູ້ໃຊ້ຂອງທ່ານເທົ່ານັ້ນທີ່ອ່ານໄດ້.

## ແຊັດໃນບຣາວເຊີ

ເປີດໜ້າເຊດຊັນ ແລະ ໃຊ້ຊ່ອງຂຽນຂໍ້ຄວາມຢູ່ລຸ່ມສຸດເພື່ອສືບຕໍ່ເຊດຊັນນັ້ນ.

- `Enter` ສົ່ງ, `Shift+Enter` ຂຶ້ນແຖວໃໝ່
- ວາງຮູບພາບໃສ່ຊ່ອງຂຽນຂໍ້ຄວາມໂດຍກົງ ຫຼື ເລືອກດ້ວຍປຸ່ມແນບ
- ຕົວເລືອກໂມເດລ ແລະ ຕົວເລືອກລະດັບການຄິດຢູ່ໃນແຖບເຄື່ອງມືຂອງຊ່ອງຂຽນຂໍ້ຄວາມ — ການປ່ຽນແປງມີຜົນກັບ pi worker ທີ່ຢູ່ເບື້ອງຫຼັງທັນທີ
- ໃນຂະນະທີ່ pi ກຳລັງເຮັດວຽກ, `Enter` ຈະຈັດຄິວຂໍ້ຄວາມໄວ້ຈົນກວ່າການແລ່ນຈະຈົບ ແລະ `Ctrl+Enter` (ຫຼື `⌘Enter`) ຈະປັບທິດທາງຄຳຕອບປັດຈຸບັນ. ໃນໂທລະສັບ, ໃຫ້ຈັດຄິວຂໍ້ຄວາມ ແລ້ວແຕະລູກສອນໃນແຖວຂອງມັນເພື່ອປັບທິດທາງ. ປຸ່ມຢຸດຈະຍົກເລີກການແລ່ນ
- ພິມ `/` ຢູ່ຕົ້ນຂໍ້ຄວາມສຳລັບແມ່ແບບພຣອມ ແລະ ສະກິວ ຫຼື `@` ຢູ່ບ່ອນໃດກໍໄດ້ສຳລັບພາທໄຟລ໌ ຫຼື ໂຟນເດີ
- ແຕ່ລະເຊດຊັນທີ່ເຄື່ອນໄຫວມີ worker `pi --mode rpc` ສະເພາະຂອງຕົນເອງ, ດັ່ງນັ້ນເຊດຊັນຕ່າງໆຈຶ່ງບໍ່ກີດຂວາງກັນ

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

> ເພື່ອໃຫ້ບໍລິການເລີ່ມຕອນບູດເຄື່ອງ (ກ່ອນເຂົ້າສູ່ລະບົບ), ໃຫ້ໃຊ້ບໍລິການລະດັບລະບົບແທນ:
> ສຳເນົາ `init/pi-web.service` ໄປທີ່ `/etc/systemd/system/` ແລະ ໃຊ້ `sudo systemctl`.

### Windows

ຕົວຕິດຕັ້ງຈະຕັ້ງຄ່ານີ້ໃຫ້ອັດຕະໂນມັດ ໂດຍບໍ່ຕ້ອງມີສິດຜູ້ດູແລລະບົບ: ລາຍການ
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

ບໍ່ມີການເຝົ້າດູແລບໍລິການໃນ Windows: ຖ້າ pi-web ລົ້ມ ມັນຈະຢຸດຢູ່ແນວນັ້ນ
ຈົນກວ່າຈະເຂົ້າສູ່ລະບົບຄັ້ງຕໍ່ໄປ (launchd/systemd ຈະຣີສະຕາດມັນອັດຕະໂນມັດໃນ
ແພລດຟອມອື່ນ).
