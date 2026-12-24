# ການຕິດຕັ້ງ ແລະ ການນຳໃຊ້

## ຄຸນສົມບັດ

### ການຄວບຄຸມທາງໄກ

- ສືບຕໍ່ເຊສຊັນໃດກໍໄດ້ຈາກເບຣົາວເຊີດ້ວຍຂໍ້ຄວາມ ຫຼື ໄຟລ໌ແນບຮູບພາບ
- ຊີ້ນຳການຕອບສະໜອງທີ່ກຳລັງແລ່ນດ້ວຍຂໍ້ຄວາມຕິດຕາມ ຫຼື ຈັດຄິວຂໍ້ຄວາມໃຫ້ສົ່ງເມື່ອສຳເລັດ
- ຈານຄຳສັ່ງ `/` ສຳລັບແມ່ແບບພຣົມພຕ ແລະ ສະກິລ, ການຕື່ມອັດຕະໂນມັດ `@` ສຳລັບໄຟລ໌ ແລະ ໂຟນເດີໃນໂຄງການ
- ເລີ່ມເຊສຊັນໃໝ່ທັນທີສຳລັບເສັ້ນທາງໂຄງການໃດກໍໄດ້, ຈາກ UI ເວັບໂດຍກົງ
- ການສະຫຼັບໂມເດວ ແລະ ຕົວເລືອກລະດັບການຄິດໃນເບຣົາວເຊີ, ສຳລັບແຕ່ລະເຊສຊັນ
- ສະຖານະ worker ຂອງແຕ່ລະເຊສຊັນ (ວ່າງ / ກຳລັງແລ່ນ / ຂໍ້ຜິດພາດ) ພ້ອມການກູ້ຄືນອັດຕະໂນມັດເມື່ອເກີດການຂັດຂ້ອງ
- ຫຼາຍເຊສຊັນແລ່ນພ້ອມກັນ — ເລີ່ມວຽກໃນເຊສຊັນໜຶ່ງ, ເບິ່ງອີກເຊສຊັນຖ່າຍທອດ
- ການຕັ້ງກຳນົດເວລາທີ່ແລ່ນພຣົມພຕຕາມເວລາ (`/schedules`), ແຕ່ລະການແລ່ນໃນເຊສຊັນໃໝ່
- ການສົນທະນາຂ້າງທະນີດ btw ແບບລອຍ ສຳລັບຄຳຖາມດ່ວນຄຽງຂ້າງເຊສຊັນ
- ກວດສອບ git diff ທີ່ຍັງບໍ່ໄດ້ commit, ສະແດງຄຳເຫັນໃສ່ແຖວ, ແລະ ສົ່ງການກວດສອບໄປຫາ pi
- `PI_WEB_TOKEN` ສຳລັບການເປີດເຜີຍໃນ LAN ຢ່າງປອດໄພ — ຕ້ອງມີໂດຍຄ່າເລີ່ມຕົ້ນສຳລັບການຜູກກັບທີ່ບໍ່ແມ່ນ loopback ທີ່ລະບຸຢ່າງຊັດເຈນ

### ການອ່ານເຊສຊັນ

- ເບິ່ງເຊສຊັນຕາມໂຄງການ, ຄົ້ນຫາດ້ວຍຊື່, ແລະ ນຳທາງແຜນຜັງຂໍ້ຄວາມທັງໝົດ
- ປ່ຽນຊື່ເຊສຊັນ, ແລະ ເກັບຖາວອນ ຫຼື ລຶບເຊສຊັນ ຫຼື ໂຄງການທັງໝົດ, ຈາກແຖບຂ້າງ
- ຊື່ເຊສຊັນອັດຕະໂນມັດ
- ແຖບ Artifacts ສຳລັບໄຟລ໌ທີ່ agent ຂຽນ ແລະ ບລັອກໂຄດທີ່ໃຫຍ່ກວ່າ; ບັນທຶກ ແລະ ຄຳອະທິບາຍໃນແຖບຂ້າງດຽວກັນ
- ການອັບເດດແບບເພີ່ມເຕີມແບບສົດໆຂະນະ pi ຍັງແລ່ນຢູ່ (ຜ່ານ fsnotify; ຄວາມໜ່ວງຊ້າ ~ms)
- ໂໝດຕິດຕາມສຳລັບການເບິ່ງເຊສຊັນທີ່ເຄື່ອນໄຫວ
- ລິ້ງເລິກໄປຫາແຕ່ລະຂໍ້ຄວາມ
- ໂທເຄັນ, ຄ່າໃຊ້ຈ່າຍ, ແລະ ການນຳໃຊ້ໂມເດວຕໍ່ເຊສຊັນ
- ການແຈ້ງເຕືອນດ້ວຍສຽງ, ໃນເບຣົາວເຊີ, ແລະ (ຜ່ານ HTTPS) push ເມື່ອການຕອບສະໜອງພ້ອມ
- ດາວໂຫຼດເຊສຊັນເປັນ JSONL
- ແບ່ງປັນສະນັບຊອດຄົງທີ່ເປັນ GitHub Gists ແບບລັບ
- `/web`, `/remote`, `/refresh`, ແລະ `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) ຄຳສັ່ງ pi ສຳລັບເປີດເຊສຊັນ, QR ທາງໄກ, ການຊິງຄ໌ເຊສຊັນ, ແລະ ການຈັດການເຊີບເວີ ແລະ ໂທເຄັນຂອງມັນ
- `/skill:pi-web` (`pi-web-ctl`) ເພື່ອໃຫ້ເຊສຊັນສາມາດຂັບຂີ່ pi-web ດ້ວຍພາສາທຳມະຊາດ: ສ້າງ, ປ່ຽນຊື່ ແລະ ສົ່ງຂໍ້ຄວາມຫາເຊສຊັນ, ເພີ່ມໂຄງການ, ແລະ ຈັດການກຳນົດເວລາ, ບັນທຶກຂອງໂຄງການ ແລະ ການຕັ້ງຄ່າ

## ຂໍ້ກຳນົດ

- [Go](https://go.dev) 1.25+ (ສຳລັບການສ້າງຈາກຊອດສະເທົ່ານັ້ນ)
- `pi` ໃນ `PATH` ຂອງທ່ານສຳລັບການສົນທະນາໃນເບຣົາວເຊີ/ການສະຫຼັບໂມເດວ
- ທາງເລືອກ: `gh` ສຳລັບການແບ່ງປັນ
- ໃນ Windows: pi ຕ້ອງການ bash shell ສຳລັບເຄື່ອງມື shell ຂອງມັນ — [Git for Windows](https://git-scm.com/download/win) ພຽງພໍ (ເບິ່ງເອກະສານ Windows ຂອງ pi)

## ການຕິດຕັ້ງ

### ແພັກເກັດ pi (ແນະນຳ)

```bash
pi install npm:@ygncode/pi-web@beta
```

ຄຳສັ່ງດຽວນີ້:
- ຕິດຕັ້ງແພັກເກັດ npm pi ພາຍໃຕ້ໂດຍສານແພັກເກັດຂອງ pi
- ແລ່ນສະຄຣິບ `postinstall` ຂອງແພັກເກັດ (`install.sh`, ຫຼື `install.ps1` ໃນ Windows)
- ດາວໂຫຼດໄບນາລີ pi-web ທີ່ກົງກັນກັບເວີຊັນແພັກເກັດ ແລະ ແພລດຟອມຂອງທ່ານຈາກ GitHub Releases
- ຕິດຕັ້ງໄປທີ່ `~/.pi/agent/bin/pi-web` (`pi-web.exe` ໃນ Windows)
- ຕັ້ງຄ່າເລີ່ມຕົ້ນອັດຕະໂນມັດເມື່ອເຂົ້າສູ່ລະບົບ (launchd ໃນ macOS, systemd ໃນ Linux, ຕົວເລີ່ມ Run-key ໃນ Windows)
- ລົງທະບຽນຄຳສັ່ງ pi `/web`, `/remote`, `/refresh`, ແລະ `/pi-web` (ແລ່ນ `/pi-web help` ສຳລັບຄຳສັ່ງຍ່ອຍຂອງມັນ, ລວມທັງ `token` ແລະ `set-token`)

ການຕັ້ງຊື່ເຊສຊັນອັດຕະໂນມັດຖືກສ້າງເຂົ້າໃນ pi-web (ບໍ່ແມ່ນສ່ວນຂະຫຍາຍ) ແລະ ຕັ້ງຄ່າໃນໜ້າ `/settings`. ມັນເປີດໂດຍຄ່າເລີ່ມຕົ້ນ: pi-web ຕັ້ງຊື່ເຊສຊັນອັດຕະໂນມັດໂດຍໃຊ້ກົດເກນຄຳສັບໃນຕົວທີ່ບໍ່ເສຍຄ່າ (ບໍ່ໃຊ້ AI), ຕັ້ງຊື່ໃໝ່ທຸກຄັ້ງທີ່ມີຂໍ້ຄວາມໃໝ່. ທ່ານສາມາດປ່ຽນເປັນການຕັ້ງຊື່ຄັ້ງດຽວຕໍ່ເຊສຊັນ, ແລະ/ຫຼື ເລືອກໂມເດວເພື່ອຂຽນຊື່ທີ່ສະຫຼາດກວ່າແທນກົດເກນ.

ໃນ Linux, ການເລີ່ມຕົ້ນອັດຕະໂນມັດຖືກຕັ້ງຄ່າເປັນບໍລິການ systemd ຂອງຜູ້ໃຊ້ທີ່ `~/.config/systemd/user/pi-web.service`. ຕົວຕິດຕັ້ງຂຽນຄືນ `ExecStart` ຂອງມັນໃຫ້ເປັນເສັ້ນທາງໄບນາລີທີ່ຕິດຕັ້ງຈິງ. ຖ້າ Tailscale ມີໃນຂະນະແລ່ນ, pi-web ເຜີຍແຜ່ເຊີບເວີ localhost ດ້ວຍ Tailscale Serve HTTPS. ຖ້າ systemd ຂອງຜູ້ໃຊ້ບໍ່ມີ, ແລ່ນມັນດ້ວຍຕົນເອງດ້ວຍ `~/.pi/agent/bin/pi-web -o`.

ການຕິດຕັ້ງສຳລັບໂຄງການສະເພາະເທົ່ານັ້ນ (ແບ່ງປັນກັບທີມຂອງທ່ານຜ່ານ `.pi/settings.json`):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

ຈາກນັ້ນຣີສະຕາດ pi (ຫຼືແລ່ນ `/reload`), ແລະ ໃຊ້ `/web`, `/pi-web`, `/remote`, `/refresh`. ຈັດການໂທເຄັນການເຂົ້າເຖິງຂອງທ່ານດ້ວຍ `/pi-web token` ແລະ `/pi-web set-token`.

ຖ້າ npm ຢຸດເຮັດວຽກດ້ວຍ `ENOTEMPTY` ຂະນະປ່ຽນຊື່ `@ygncode/pi-web`, ໃຫ້ລຶບໂຟນເດີສຳຮອງທີ່ເຊື່ອງຢູ່ ແລະ ຄ້າງຢູ່ຂອງ npm ແລະ ຕິດຕັ້ງຊ່ອງ beta ໃໝ່:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### ການຕິດຕັ້ງດ່ວນ (ບໍ່ຕ້ອງການເຄື່ອງມື build)

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

ອັນນີ້ດາວໂຫຼດໄບນາລີ pi-web ລ່າສຸດ, ຕິດຕັ້ງໄປທີ່ `/usr/local/bin` (`~/.pi/agent/bin` ໃນ Windows), ແລະ ຕັ້ງຄ່າເລີ່ມຕົ້ນອັດຕະໂນມັດເມື່ອເຂົ້າລະບົບ. ບໍ່ຕ້ອງການ Go, Node, ຫຼື pi.

### ດາວໂຫຼດໄບນາລີ

ໄບນາລີທີ່ສ້າງໄວ້ກ່ອນແລ້ວຖືກແນບໃສ່ແຕ່ລະ [GitHub Release](https://github.com/ygncode/pi-web/releases).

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

ຈາກນັ້ນຍ້າຍມັນໄປຫາ PATH ຂອງທ່ານ:

```bash
cp pi-web ~/.pi/agent/bin/
# or system-wide:
sudo cp pi-web /usr/local/bin/
```

### ສ້າງຈາກຊອດສະ

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build   # builds the Vite bundle, then embeds it into the Go binary

# optional: put it on PATH
cp pi-web ~/.pi/agent/bin/
```

ບັນດາ frontend ຖືກຝັງໂດຍ `web/assets_embed.go`, ດັ່ງນັ້ນ `go build` ຕ້ອງມີ
`web/dist` ກ່ອນ. `make build` ເຮັດທັງສອງຂັ້ນຕອນຕາມລຳດັບ; ຖ້າທ່ານສ້າງ
ດ້ວຍມື, ໃຫ້ແລ່ນ `npm --prefix web install && npm --prefix web run build` ກ່ອນ
`go build ./cmd/pi-web`.

### ພັດທະນາຄຽງກັບອິນສະແຕນທີ່ຕິດຕັ້ງໄວ້

ປະໃຫ້ອິນສະແຕນທີ່ຕິດຕັ້ງໄວ້ແລ່ນຢູ່ໃນພອດ `31415`, ແລ້ວເລີ່ມຊອດສະທີ່ checkout ໄວ້ໃນໂໝດພັດທະນາ:

```bash
make dev
```

ເປີດ `http://127.0.0.1:31416`. `make dev` ຕັ້ງສະພາບແວດລ້ອມພັດທະນາ `PI_WEB_DEV=1` ພາຍໃນ, ດັ່ງນັ້ນຊອດສະຈະແບ່ງປັນເຊສຊັນ, ການຕັ້ງຄ່າ, ແລະ ຂໍ້ມູນ SQLite ກັບອິນສະແຕນທີ່ຕິດຕັ້ງໄວ້ ໃນຂະນະທີ່ຮັກສາ runtime lock ແລະ ໄຟລ໌ສະຖານະການພັດທະນາແຍກຕ່າງຫາກ. ອິນສະແຕນທີ່ຕິດຕັ້ງຕາມປົກກະຕິ ແລະ ທີ່ເລີ່ມດ້ວຍມືບໍ່ປ່ຽນແປງ ແລະ ຍັງຄົງພຶດຕິກຳໂອກາດດຽວເໝືອນເດີມ.

ເພື່ອປ້ອງກັນວຽກອັດຕະໂນມັດຊ້ຳຊ້ອນ, ໂໝດພັດທະນາຈະບໍ່ແລ່ນ schedule loop, ຕົວລະບາຍຄິວການສົນທະນາ, ການຕັ້ງຊື່ອັດຕະໂນມັດ, ຫຼື push notifications. ຄຳຂໍໂດຍກົງທີ່ເຮັດຜ່ານ UI ພັດທະນາຍັງເຮັດວຽກໄດ້. ຢ່າຂັບຂີ່ເຊສຊັນສົນທະນາໜຶ່ງດຽວກັນຈາກທັງສອງອິນສະແຕນພ້ອມກັນ; ແຕ່ລະກະບວນການມີຕົວຈັດການ RPC worker ຂອງຕົນເອງ.

`make dev` ຕ້ອງການ [Air](https://github.com/air-verse/air) ສຳລັບ Go hot reload:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` ແມ່ນພື້ນຖານເຄື່ອງມືພັດທະນາ, ບໍ່ແມ່ນໂໝດ multi-instance ສຳລັບການຜະລິດທີ່ຮອງຮັບ.

## ຖອນການຕິດຕັ້ງ

```bash
pi remove npm:@ygncode/pi-web@beta
```

ອັນນີ້ແລ່ນສະຄຣິບ `preuninstall` ຂອງແພັກເກັດ (`uninstall.sh`, ຫຼື `uninstall.ps1`
ໃນ Windows), ຊຶ່ງຢຸດອິນສະແຕນທີ່ກຳລັງແລ່ນ ແລະ ລຶບ:

- ໄບນາລີ pi-web (`~/.pi/agent/bin/pi-web`, ຫຼື `/usr/local/bin/pi-web` ສຳລັບການຕິດຕັ້ງແບບຢືນດ່ຽວ)
- ໄຟລ໌ເວີຊັນ (`~/.pi/agent/pi-web-version`)
- ໄຟລ໌ສະຖານະ runtime (`~/.pi/agent/pi-web/pi-web-state.json`)
- ການຕັ້ງຄ່າເລີ່ມຕົ້ນອັດຕະໂນມັດ (launchd plist ໃນ macOS, ບໍລິການ systemd ຂອງຜູ້ໃຊ້ໃນ Linux, ລາຍການ Run-key + ສະຄຣິບ launcher ໃນ Windows)

ຂໍ້ມູນຂອງທ່ານຖືກຮັກສາໄວ້ ເພື່ອໃຫ້ການຕິດຕັ້ງຄືນພາຍຫຼັງສືບຕໍ່ຈາກຈຸດທີ່ທ່ານຢຸດໄວ້:
`~/.pi/agent/pi-web.sqlite`, ໄຟລ໌ເຊສຊັນຂອງທ່ານພາຍໃຕ້ `~/.pi/agent/sessions/`,
ແລະ `~/.config/pi-web/env` (ລວມທັງ `PI_WEB_TOKEN`). ລຶບສິ່ງເຫຼົ່ານີ້ດ້ວຍມື ຖ້າທ່ານຕ້ອງການເລີ່ມສະຖານະສະອາດ.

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

ໂດຍຄ່າເລີ່ມຕົ້ນ, pi-web ຜູກກັບ `127.0.0.1`. ຖ້າ Tailscale ກຳລັງແລ່ນດ້ວຍ MagicDNS **ແລະ `PI_WEB_TOKEN` ຖືກຕັ້ງໄວ້**, pi-web ຍັງແລ່ນ `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` ແລະ ພິມ URL Tailscale HTTPS ອອກມາ. ຖ້າບໍ່ມີໂທເຄັນ, pi-web ຈະຢູ່ແຕ່ loopback ແລະ ຂ້າມ Tailscale Serve, ດັ່ງນັ້ນເຄືອຂ່າຍ tailnet ບໍ່ສາມາດເຂົ້າເຖິງ agent ໂດຍບໍ່ມີການຢືນຢັນ. ການຜູກກັບທີ່ບໍ່ແມ່ນ loopback ທີ່ລະບຸຢ່າງຊັດເຈນໃດໆ ຍັງຕ້ອງການ `PI_WEB_TOKEN` ທີ່ຖືກຕັ້ງໄວ້; ສົ່ງ `--insecure` ເພື່ອລົບລ້າງຂໍ້ຈຳກັດນີ້ສຳລັບການທົດສອບພາຍໃນ.

## ການເຂົ້າເຖິງທາງໄກ

ປະໃຫ້ pi-web ຮັບຟັງພາຍໃນເຄື່ອງ, ແລ້ວໃຊ້ URL Tailscale HTTPS ທີ່ພິມອອກມາຈາກໂທລະສັບ ຫຼື ແລັບທັອບຂອງທ່ານທີ່ຢູ່ໃນ tailnet.

ໃນ macOS, ຕິດຕັ້ງ ແລະ ເປີດ Tailscale ແບບໂຕ້ຕອບ, ອະນຸມັດການຖາມສິດຜູ້ດູແລລະບົບ, ແລະ ເຂົ້າສູ່ລະບົບ. ຈາກນັ້ນແລ່ນ `/pi-web restart`, ຕາມດ້ວຍ `/remote`.

ໃນ Linux, ອະນຸຍາດໃຫ້ຜູ້ໃຊ້ຂອງທ່ານຈັດການ Tailscale ກ່ອນຕິດຕັ້ງ/ແລ່ນ pi-web, ບໍ່ດັ່ງນັ້ນ `tailscale serve` ອາດຕ້ອງການ sudo ແລະ ການເລີ່ມຕົ້ນອັດຕະໂນມັດອາດລົ້ມເຫຼວ:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> ໂດຍຄ່າເລີ່ມຕົ້ນ, pi-web ປະຕິເສດການຜູກກັບທີ່ຢູ່ບໍ່ແມ່ນ loopback ເວັ້ນແຕ່ `PI_WEB_TOKEN` ຖືກຕັ້ງໄວ້ — ບໍ່ດັ່ງນັ້ນໃຜກໍຕາມທີ່ສາມາດເຂົ້າເຖິງທີ່ຢູ່ທີ່ຜູກໄວ້ ອາດເບິ່ງເຊສຊັນ ແລະ ສົ່ງຄຳແນະນຳໄປຫາ pi. ເພື່ອລົບລ້າງການປ້ອງກັນນີ້ສຳລັບການທົດສອບເຄືອຂ່າຍພາຍໃນ, ສົ່ງ `--insecure`. **ຢ່າໃຊ້ `--insecure` ເທິງ Tailscale ຫຼື ທີ່ຢູ່ໃດກໍຕາມທີ່ເຂົ້າເຖິງໄດ້ຈາກນອກເຄື່ອງຂອງທ່ານ.**
>
> ລູກຄ້າສາມາດສົ່ງໂທເຄັນຜ່ານ header `Authorization: Bearer <token>`, header `X-Pi-Token`, ຫຼື ຄັ້ງດຽວຜ່ານ `?token=<token>` (ຫຼື ການຖາມເຂົ້າສູ່ລະບົບ). ເມື່ອໂທເຄັນມາທາງ query string, pi-web ຕັ້ງ cookie `pi_token` ແລະ ເຮັດ redirect ໄປ URL ດຽວກັນໂດຍຕັດໂທເຄັນອອກ, ດັ່ງນັ້ນມັນຈະບໍ່ຄ້າງຢູ່ໃນແຖບທີ່ຢູ່ ຫຼື ປະຫວັດເບຣົາວເຊີ. ຄວນໃຊ້ຮູບແບບ header ສຳລັບສະຄຣິບ ແລະ ອັດຕະໂນມັດ.

## ການສົນທະນາໃນເບຣົາວເຊີ

ເປີດໜ້າເຊສຊັນ ແລະ ໃຊ້ຊ່ອງປ້ອນຂໍ້ຄວາມຢູ່ທາງລຸ່ມເພື່ອສືບຕໍ່ເຊສຊັນນັ້ນໂດຍກົງ.

- `Enter` ສົ່ງ, `Shift+Enter` ແຊກແຖວໃໝ່
- ວາງຮູບພາບໃສ່ຊ່ອງປ້ອນຂໍ້ຄວາມໂດຍກົງ, ຫຼື ເລືອກດ້ວຍປຸ່ມແນບ
- ຕົວເລືອກໂມເດວ ແລະ ຕົວເລືອກລະດັບການຄິດຢູ່ໃນແຖບເຄື່ອງມືຂອງຊ່ອງປ້ອນຂໍ້ຄວາມ — ການປ່ຽນແປງນຳໃຊ້ກັບ pi worker ທີ່ຢູ່ຂ້າງລຸ່ມທັນທີ
- ຂະນະ pi ກຳລັງເຮັດວຽກ, `Enter` ຊີ້ນຳການຕອບສະໜອງປັດຈຸບັນ; ປຸ່ມ Queue ຖືຂໍ້ຄວາມໄວ້ຈົນກວ່າການແລ່ນຈະສິ້ນສຸດ
- ພິມ `/` ໃນຕອນຕົ້ນຂອງຂໍ້ຄວາມສຳລັບແມ່ແບບພຣົມພຕ ແລະ ສະກິລ, ຫຼື `@` ບ່ອນໃດກໍໄດ້ສຳລັບເສັ້ນທາງໄຟລ໌ ຫຼື ໂຟນເດີ
- ແຕ່ລະເຊສຊັນທີ່ເຄື່ອນໄຫວຈະມີ pi worker ຂອງຕົນເອງ, ດັ່ງນັ້ນເຊສຊັນຕ່າງກັນຈະບໍ່ຂັດຂວາງກັນ

## ການແບ່ງປັນເຊສຊັນ

ເປີດເມນູການກະທຳຂອງເຊສຊັນໃນໜ້າເຊສຊັນ ແລະ ເລືອກ **ແບ່ງປັນ** ເພື່ອສ້າງ GitHub Gist ແບບລັບ.

ຂໍ້ກຳນົດ:
- ຕິດຕັ້ງ `gh` ແລ້ວ
- ສຳເລັດ `gh auth login` ແລ້ວ

ການແບ່ງປັນຈະສົ່ງຄືນ:
- URL gist ແບບລັບ
- URL ຕົວຢ່າງທີ່ `https://pi.dev/session/#<gistId>`

gist ທີ່ແບ່ງປັນແມ່ນສະນັບຊອດ ແລະ ບໍ່ອັບເດດສົດໆ.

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

> ເພື່ອໃຫ້ບໍລິການເລີ່ມຕົ້ນຕອນ boot (ກ່ອນເຂົ້າສູ່ລະບົບ), ໃຫ້ໃຊ້ບໍລິການລະບົບແທນ:
> ຄັດລອກ `init/pi-web.service` ໄປ `/etc/systemd/system/` ແລະ ໃຊ້ `sudo systemctl`.

### Windows

ຕົວຕິດຕັ້ງຕັ້ງຄ່າອັນນີ້ອັດຕະໂນມັດ, ໂດຍບໍ່ຕ້ອງການສິດຜູ້ດູແລລະບົບ: ລາຍການ `pi-web` ພາຍໃຕ້ `HKCU\Software\Microsoft\Windows\CurrentVersion\Run` ຈະເປີດ `~/.config/pi-web/pi-web-start.vbs` ເມື່ອເຂົ້າສູ່ລະບົບ, ຊຶ່ງເລີ່ມໄບນາລີແບບເຊື່ອງ (ບໍ່ມີໜ້າຕ່າງ console) ຫຼັງຈາກໂຫຼດ `~/.config/pi-web/env` (`PI_WEB_TOKEN`, `PATH`, ...).

ເພື່ອຈັດການດ້ວຍມື:

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

ບໍ່ມີການກຳກັບດູແລບໍລິການໃນ Windows: ຖ້າ pi-web ຂັດຂ້ອງ ມັນຈະຢູ່ສະພາບຢຸດຈົນກວ່າຈະເຂົ້າສູ່ລະບົບຄັ້ງຕໍ່ໄປ (launchd/systemd ຣີສະຕາດມັນອັດຕະໂນມັດໃນແພລດຟອມອື່ນ).
