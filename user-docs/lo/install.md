# ຕິດຕັ້ງ pi-web

ວິທີທີ່ໄວທີ່ສຸດແມ່ນຜ່ານ pi:

```bash
pi install npm:@ygncode/pi-web@beta
```

ຈາກນັ້ນເປີດ `http://127.0.0.1:31415`, ຫຼື ພິມ `/web` ໃນ pi.

### ກັບ npm 12

ກວດສອບເວີຊັນຂອງເຈົ້າດ້ວຍ `npm -v`. ຖ້າໃຊ້ npm 12, ຕ້ອງເຮັດອີກຂັ້ນຕອນໜຶ່ງ: ເປີດ pi ໃນເທີມິນໍ ແລ້ວພິມຄຳສັ່ງນີ້ໜຶ່ງຄັ້ງ.

```text
/pi-web install
```

npm 12 ຈະບໍ່ແລ່ນຕົວຕິດຕັ້ງຂອງແພັກເກັດຈົນກວ່າເຈົ້າຈະອະນຸມັດກ່ອນ. ດັ່ງນັ້ນ pi ຈຶ່ງບອກວ່າ "Installed", ແຕ່ໂປຣແກຣມ pi-web ຍັງບໍ່ທັນມີ. pi ຈະແຈ້ງໃຫ້ເຈົ້າຮູ້ເມື່ອມັນເລີ່ມເຮັດວຽກ.

**ການອັບເດດ:** ຕັ້ງແຕ່ beta.49 ເປັນຕົ້ນໄປ, ປຸ່ມອັບເດດ ແລະ `/pi-web update` ບໍ່ຈຳເປັນຕ້ອງເຮັດຫຍັງເພີ່ມເຕີມ. ໂປຣແກຣມເວີຊັນເກົ່າຈະຍັງຢູ່ຄືເກົ່າຫຼັງຈາກ

- ການອັບເດດຈາກ beta.48 ຫຼື ເກົ່າກວ່າ
- `pi update` ຫຼື `pi install`

ຈາກນັ້ນໃຫ້ເປີດ pi ອີກຄັ້ງ ແລ້ວພິມ `/pi-web install`. ມັນຈະຖາມກ່ອນ, ເພາະວ່າມັນຈະຣີສະຕາດ pi-web ແລະ ຢຸດການເຮັດວຽກທີ່ມັນເລີ່ມໄວ້.

ຖ້າບໍ່ຮູ້ຈັກຄຳສັ່ງ `/pi-web install`, ແພັກເກັດຂອງເຈົ້າແມ່ນ beta.48 ຫຼື ເກົ່າກວ່າ. ຄຳສັ່ງເຫຼົ່ານີ້ຈະຕິດຕັ້ງໂປຣແກຣມຂອງມັນ:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

ຖ້າເຈົ້າຕິດຕັ້ງດ້ວຍ `-l`, ໃຫ້ໃຊ້ໂຟນເດີ `.pi/npm` ຂອງໂຄງການແທນ.

ພວກເຮົາໄດ້ທົດສອບອັນນີ້ໃນ Linux ເທົ່ານັ້ນ.

## ສິ່ງທີ່ເຈົ້າຕ້ອງມີ

- **[pi](https://pi.dev)**, ເວີຊັນ 0.80.5 ຫຼື ໃໝ່ກວ່າ, ທີ່ເຂົ້າສູ່ລະບົບຜູ້ໃຫ້ບໍລິການໂມເດວແລ້ວ.
- **macOS, Linux ຫຼື Windows**, ໃນຊິບປະມວນຜົນ Intel/AMD ຫຼື ARM.
- **ໃນ Windows**, ຕ້ອງມີ bash shell ສຳລັບ pi, ຕົວຢ່າງຈາກ [Git for Windows](https://git-scm.com/download/win).
- **ທາງເລືອກເພີ່ມເຕີມ:** [Tailscale](https://tailscale.com) ເພື່ອເປີດ pi-web ໃນອຸປະກອນອື່ນ, ແລະ GitHub CLI `gh` ເພື່ອເບິ່ງ ແລະ ເປີດ pull request.

## ສິ່ງທີ່ຄຳສັ່ງນີ້ເຮັດ

ກັບ npm 12, ສາມຂໍ້ທຳອິດຈະເກີດຂຶ້ນຫຼັງຈາກ [`/pi-web install`](#with-npm-12) ເທົ່ານັ້ນ.

- ມັນດາວໂຫຼດໂປຣແກຣມ pi-web ສຳລັບຄອມພິວເຕີຂອງເຈົ້າໄວ້ໃນ `~/.pi/agent/bin`.
- ມັນສ້າງໂທເຄັນສຳລັບເຂົ້າໃຊ້ໄວ້ໃນ `~/.config/pi-web/env`, ຍົກເວັ້ນວ່າເຈົ້າມີຢູ່ແລ້ວ.
- ມັນເລີ່ມ pi-web, ແລະ ເລີ່ມມັນອີກຄັ້ງທຸກເທື່ອທີ່ເຂົ້າສູ່ລະບົບ.
- ມັນເພີ່ມຄຳສັ່ງ `/web`, `/remote`, `/refresh` ແລະ `/pi-web` ເຂົ້າໃນ pi. ໃນ pi ທີ່ເປີດຢູ່ແລ້ວ, ໃຫ້ແລ່ນ `/reload` ເພື່ອຮັບຄຳສັ່ງເຫຼົ່ານີ້.

### ຕິດຕັ້ງສຳລັບໂຄງການດຽວ

ດ້ວຍ `-l`, pi ຈະບັນທຶກແພັກເກັດໄວ້ໃນ `.pi/settings.json` ຂອງໂຄງການປັດຈຸບັນ, ເພື່ອໃຫ້ຄົນອື່ນທີ່ໃຊ້ໂຄງການນີ້ໄດ້ຮັບມັນຄືກັນ:

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## ຕິດຕັ້ງໂດຍບໍ່ໃຊ້ແພັກເກັດ pi

ວິທີນີ້ຈະຕິດຕັ້ງສະເພາະໂປຣແກຣມ ແລະ ເລີ່ມມັນຕອນເຂົ້າສູ່ລະບົບ. ຄຳສັ່ງໃນ pi ແລະ `pi-web-ctl` ຈະບໍ່ລວມຢູ່ນຳ.

macOS ແລະ Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows, ໃນ PowerShell:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

ມັນຈະຖືກຕິດຕັ້ງໄວ້ໃນ `/usr/local/bin`, ຫຼື ໃນ `~/.pi/agent/bin` ສຳລັບ Windows.

> pi-web ອ່ານເຊດຊັນທີ່ pi ຂຽນໄວ້. ຖ້າເຈົ້າບໍ່ເຄີຍໃຊ້ pi ໃນຄອມພິວເຕີເຄື່ອງນີ້ມາກ່ອນ, ໃຫ້ເປີດມັນໜຶ່ງຄັ້ງແລ້ວສົ່ງຂໍ້ຄວາມ. ຈົນກວ່າຈະເຮັດແນວນັ້ນ pi-web ຈະຢຸດພ້ອມຂໍ້ຄວາມ `sessions directory not found`.

## ດາວໂຫຼດໂປຣແກຣມດ້ວຍຕົວເອງ

ທຸກ [release ໃນ GitHub](https://github.com/ygncode/pi-web/releases) ມີໄຟລ໌ເຫຼົ່ານີ້:

| ຄອມພິວເຕີ | ໄຟລ໌ |
|---|---|
| Mac ທີ່ໃຊ້ຊິບ Apple silicon | `pi-web-darwin-arm64` |
| Mac ທີ່ໃຊ້ຊິບ Intel | `pi-web-darwin-amd64` |
| Linux, Intel ຫຼື AMD | `pi-web-linux-amd64` |
| Linux, ARM | `pi-web-linux-arm64` |
| Windows, Intel ຫຼື AMD | `pi-web-windows-amd64.exe` |
| Windows, ARM | `pi-web-windows-arm64.exe` |

ໃນ macOS ແລະ Linux, ໃຫ້ຕັ້ງສິດໃຫ້ໄຟລ໌ສາມາດແລ່ນໄດ້ແລ້ວເລີ່ມມັນ:

```bash
chmod +x pi-web-linux-amd64
./pi-web-linux-amd64 -o
```

`-o` ຈະເປີດບຣາວເຊີ. pi-web ທີ່ເຈົ້າເລີ່ມດ້ວຍວິທີນີ້ຈະບໍ່ເລີ່ມອີກຄັ້ງຕອນເຂົ້າສູ່ລະບົບ; ເບິ່ງ [ເລີ່ມຕອນເຂົ້າສູ່ລະບົບ](#start-at-login).

## ສ້າງຈາກຊອດໂຄດ

ເຈົ້າຕ້ອງມີ [Go](https://go.dev) 1.25 ຫຼື ໃໝ່ກວ່າ, ແລະ Node.js.

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

ໃຫ້ໃຊ້ `make build`, ບໍ່ແມ່ນ `go build` ຢ່າງດຽວ: ໜ້າເວັບຈະຖືກສ້າງຂຶ້ນກ່ອນແລ້ວກາຍເປັນສ່ວນໜຶ່ງຂອງໂປຣແກຣມ. ເພື່ອແລ່ນຕົວທີ່ເຈົ້າສ້າງເອງແທນຕົວທີ່ຕິດຕັ້ງໄວ້, ເບິ່ງ [ແລ່ນຕົວທີ່ເຈົ້າສ້າງເອງ](https://github.com/ygncode/pi-web#run-your-own-build).

## ອັບເດດ

pi-web ຈະກວດຫາເວີຊັນໃໝ່ທຸກໆ ຫົກ ຊົ່ວໂມງ. ເມື່ອມີເວີຊັນໃໝ່, **ເວີຊັນ** ໃນເມນູເຊດຊັນ (**⋯**) ຈະສະແດງໃຫ້ເຫັນ, ພ້ອມປຸ່ມເພື່ອອັບເດດ ແລະ ຣີສະຕາດ. ໃນໂທລະສັບ, ໃຫ້ໃຊ້ **ການຕັ້ງຄ່າ → ເຄື່ອງ**. ໃນ pi, `/pi-web update` ກໍເຮັດວຽກຄືກັນ.

**ກັບ npm 12,** ການອັບເດດຈາກ beta.48 ຫຼື ເກົ່າກວ່າຈະຍັງຄົງໂປຣແກຣມເວີຊັນເກົ່າໄວ້ຄືເກົ່າ. [ສິ່ງທີ່ຕ້ອງເຮັດ](#with-npm-12)

ອັນນີ້ໃຊ້ໄດ້ກັບ pi-web ທີ່ເຈົ້າຕິດຕັ້ງຜ່ານ pi. ຖ້າເຈົ້າໃຊ້ [ສະຄຣິບໂດຍບໍ່ໃຊ້ແພັກເກັດ pi](#install-without-the-pi-package), ໃຫ້ແລ່ນສະຄຣິບນັ້ນອີກຄັ້ງ. ຖ້າເຈົ້າດາວໂຫຼດ ຫຼື ສ້າງໂປຣແກຣມເອງ, ໃຫ້ເຮັດແບບນັ້ນອີກຄັ້ງ.

ການອັບເດດຈະຣີສະຕາດ pi-web. ນັ້ນຈະຢຸດການເຮັດວຽກທີ່ pi-web ເລີ່ມໄວ້; ສ່ວນຕົວເຊດຊັນເອງຍັງຖືກເກັບໄວ້.

ຖ້າມີຫຼາຍເຄື່ອງ, ໃຫ້ອັບເດດທັງໝົດຈາກ **ການຕັ້ງຄ່າ → ເຄື່ອງ**. [ວິທີການເຮັດວຽກ](machines.md#update-pi-web-on-your-machines)

## ເລີ່ມຕອນເຂົ້າສູ່ລະບົບ

ຕົວຕິດຕັ້ງຈະຕັ້ງຄ່າອັນນີ້ໃຫ້:

| ລະບົບ | ວິທີທີ່ມັນເລີ່ມ |
|---|---|
| macOS | launchd, `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | ບໍລິການຜູ້ໃຊ້ systemd, `~/.config/systemd/user/pi-web.service` |
| Windows | ລາຍການໜຶ່ງໃນຄີ Run ຂອງ registry, ເຊິ່ງຈະເລີ່ມ pi-web ໂດຍບໍ່ມີໜ້າຕ່າງ |

ໃນ macOS ແລະ Linux ມັນຍັງເລີ່ມໃໝ່ອີກຄັ້ງຫຼັງຈາກເກີດຂໍ້ຜິດພາດ. ໃນ Windows ມັນຈະບໍ່ເລີ່ມໃໝ່. ໃນທັງສາມລະບົບ, ເຊດຊັນ pi ໃໝ່ຈະເລີ່ມ pi-web ຖ້າມັນຍັງບໍ່ທັນແລ່ນຢູ່.

`/pi-web start`, `/pi-web stop` ແລະ `/pi-web restart` ໃຊ້ໄດ້ໃນທັງສາມລະບົບ. ຫຼັງຈາກຢຸດແລ້ວ, pi-web ຈະປິດຢູ່ຈົນກວ່າຈະເຂົ້າສູ່ລະບົບຄັ້ງຕໍ່ໄປ ຫຼື ຈົນກວ່າເຈົ້າຈະເປີດ pi ອີກຄັ້ງ. ໃນ Linux ເຈົ້າຍັງສາມາດໃຊ້ systemd ໄດ້:

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

ບໍລິການຜູ້ໃຊ້ຂອງ Linux ຈະເລີ່ມເມື່ອເຈົ້າເຂົ້າສູ່ລະບົບ. ເພື່ອໃຫ້ pi-web ແລ່ນຕັ້ງແຕ່ເປີດເຄື່ອງ, ຕົວຢ່າງໃນເຊີບເວີ, ໃຫ້ອະນຸຍາດໃຫ້ບໍລິການຂອງເຈົ້າແລ່ນໄດ້ໂດຍບໍ່ຕ້ອງເຂົ້າສູ່ລະບົບ:

```bash
sudo loginctl enable-linger $USER
```

## ໃຊ້ເຄື່ອງອື່ນຂອງເຈົ້າ

pi-web ອັນດຽວສາມາດສະແດງ ແລະ ສືບຕໍ່ເຊດຊັນ pi ໃນຄອມພິວເຕີເຄື່ອງອື່ນຂອງເຈົ້າໄດ້. ເລື່ອງນີ້ມີໜ້າສະເພາະຂອງມັນ: [ຫຼາຍເຄື່ອງ](machines.md).

## ຖອນການຕິດຕັ້ງ

ພິມຄຳສັ່ງນີ້ໃນ pi, ໃນເທີມິນໍ:

```text
/pi-web uninstall
```

ມັນຈະຖາມກ່ອນ. ຈາກນັ້ນມັນຈະຢຸດ pi-web ແລະ ການເຮັດວຽກທີ່ມັນເລີ່ມໄວ້, ແລ້ວລຶບໂປຣແກຣມ, ການເລີ່ມຕອນເຂົ້າສູ່ລະບົບ ແລະ ແພັກເກັດ pi ອອກ. ຣີສະຕາດ pi ຫຼັງຈາກນັ້ນ, ເພື່ອໃຫ້ຄຳສັ່ງ pi-web ຂອງມັນຫາຍໄປນຳ.

- `pi remove` ຢ່າງດຽວຈະປ່ອຍໃຫ້ pi-web ຍັງແລ່ນຢູ່, ເພາະວ່າ npm ບໍ່ແລ່ນສະຄຣິບຖອນການຕິດຕັ້ງຂອງແພັກເກັດເອງອີກຕໍ່ໄປ.
- ຖ້າເຈົ້າໃຊ້ Tailscale, ໃຫ້ລຶບທີ່ຢູ່ອອກນຳ: `tailscale serve --https=31415 off`.

### ກັບ beta.48 ຫຼື ເກົ່າກວ່າ

ເວີຊັນເຫຼົ່ານີ້ບໍ່ມີ `/pi-web uninstall`. ໃຫ້ແລ່ນສະຄຣິບຖອນການຕິດຕັ້ງຂອງມັນດ້ວຍຕົວເອງ, ແລ້ວຈຶ່ງລຶບແພັກເກັດອອກ.

macOS ແລະ Linux:

```bash
PI_WEB_INSTALL_DIR=~/.pi/agent/bin bash ~/.pi/agent/npm/node_modules/@ygncode/pi-web/uninstall.sh
pi remove npm:@ygncode/pi-web@beta
```

Windows, ໃນ PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\.pi\agent\npm\node_modules\@ygncode\pi-web\uninstall.ps1"
pi remove npm:@ygncode/pi-web@beta
```

### ໂດຍບໍ່ມີແພັກເກັດ pi

ຖ້າເຈົ້າ [ຕິດຕັ້ງໂດຍບໍ່ໃຊ້ແພັກເກັດ pi](#install-without-the-pi-package) ໃນ macOS ຫຼື Linux, ໃຫ້ແລ່ນຄຳສັ່ງນີ້:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/uninstall.sh | bash
```

### ຂໍ້ມູນຂອງເຈົ້າ

ຂໍ້ມູນຂອງເຈົ້າຈະຍັງຄົງຢູ່ໃນທຸກກໍລະນີ: ເຊດຊັນໃນ `~/.pi/agent/sessions`, ຖານຂໍ້ມູນ `~/.pi/agent/pi-web.sqlite` ແລະ ໂທເຄັນໃນ `~/.config/pi-web/env`. ໃຫ້ລຶບໄຟລ໌ເຫຼົ່ານັ້ນດ້ວຍຕົວເອງຖ້າເຈົ້າບໍ່ຕ້ອງການແລ້ວ.
