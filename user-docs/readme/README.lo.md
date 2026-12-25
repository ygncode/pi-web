<h1 align="center">pi-web (Remote Control Your Pi)</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dt/@ygncode/pi-web?label=downloads&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · **ລາວ**

</div>

<div align="center">

ຄວບຄຸມ coding agent [pi](https://pi.dev) ຂອງທ່ານຈາກໂທລະສັບ, ແທັບເລັດ ຫຼື ແລັບທັອບ — ຈາກທຸກບ່ອນໃນເຄືອຂ່າຍຂອງທ່ານ ຫຼື ຈາກໄລຍະໄກຜ່ານ Tailscale.

ມັນເປັນ PWA ເຕັມຮູບແບບ, ທ່ານຈຶ່ງສາມາດຕິດຕັ້ງ ແລະ ໃຊ້ມັນຄືກັບແອັບເນທີຟໃນທຸກອຸປະກອນ. ໃຫ້ຄິດວ່າມັນເປັນພື້ນທີ່ເຮັດວຽກ AI ສ່ວນຕົວຂອງທ່ານ — ຄືກັບ Cowork ຂອງ Claude, ແຕ່ໃຊ້ໄດ້ກັບໂມເດວທີ່ຫຼາກຫຼາຍ — ສົນທະນາກັບຫຼາຍໂມເດວ, ຂຽນໂຄດຈາກໂທລະສັບ ຫຼື ປ່ຽນມັນໃຫ້ເປັນ[ຜູ້ຊ່ວຍສ່ວນຕົວ](../en/personal-assistant.md)ທີ່ຢູ່ໃນເຄື່ອງຂອງທ່ານ.

ປັບແຕ່ງໃຫ້ເປັນຂອງທ່ານເອງ: ປ່ຽນທີມ ແລະ ຟອນ, ແລະ ໃຊ້ໃນພາສາຂອງທ່ານເອງ — pi-web ມາພ້ອມກັບຫຼາຍພາສາ ແລະ ທ່ານສາມາດເພີ່ມພາສາຂອງທ່ານເອງໄດ້. ຄຸນສົມບັດໃໝ່ໆກຳລັງຈະມາອີກ, ແຕ່ມັນຈະບໍ່ໜັກເກີນຄວາມຈຳເປັນ: ສິ່ງໃດທີ່ທ່ານບໍ່ຕ້ອງການ ກໍສາມາດປິດໄດ້ໃນການຕັ້ງຄ່າ.

</div>

> [!WARNING]
> ປັດຈຸບັນ pi-web ຢູ່ໃນຂັ້ນ **beta**. ສິ່ງຕ່າງໆຈະມີການປ່ຽນແປງ ແລະ ອາດໃຊ້ງານບໍ່ໄດ້!

> [!TIP]
> ຫາກໍມາໃໝ່ບໍ? **[ອ່ານຄູ່ມືຜູ້ໃຊ້ →](../en/README.md)** ເພື່ອເບິ່ງຄຸນສົມບັດທັງໝົດ, ຂັ້ນຕອນການຕິດຕັ້ງ ແລະ ຄຳແນະນຳຕ່າງໆ. ([ພາສາອື່ນໆ →](../README.md))

## ພາບໜ້າຈໍ

<div align="center">
  <img src="../assets/pi-web-desktop-screenshot.png" alt="Desktop" width="90%" /><br />
  <em>ເດັສທັອບ</em>
  <br /><br />
  <img src="../assets/pi-web-mobile-screenshot.png" alt="Mobile" width="90%" /><br />
  <em>ມືຖື</em>
</div>

## ແຕ່ລະສ່ວນເຮັດວຽກຮ່ວມກັນແນວໃດ

```
 pi (terminal)                 Browser (phone / tablet / laptop)
      │                                │
      │  writes JSONL                  │  HTTP + SSE
      ▼                                ▼
 ~/.pi/agent/sessions/  ←───  pi-web (Go HTTP server)
                                      │
                    ┌─────────────────┼─────────────────┐
                    │                 │                 │
              pi --mode rpc      fsnotify         tailscale serve
            (per‑session       (live reload)      (remote HTTPS
             chat worker)                           via MagicDNS)
```

- **pi** ຂຽນບົດສົນທະນາເປັນ JSONL ໃສ່ `~/.pi/agent/sessions/` ໃນຂະນະທີ່ມັນເຮັດວຽກ.
- **pi-web** ແມ່ນເຊີບເວີ Go ທີ່ອ່ານໄຟລ໌ເຫຼົ່ານັ້ນ, ສະແດງຜົນໃນບຣາວເຊີ ແລະ ສົ່ງການອັບເດດແບບສົດຜ່ານ SSE.
- Worker **pi --mode rpc** ຈັດການການສົນທະນາທີ່ເລີ່ມຈາກບຣາວເຊີ — ໜຶ່ງ worker ຕໍ່ເຊດຊັນ, ແລະ ຈະຖືກປິດຫຼັງຈາກບໍ່ມີການໃຊ້ງານ 10 ນາທີ.
- **fsnotify** ເຝົ້າເບິ່ງໂຟນເດີເຊດຊັນ ເພື່ອໃຫ້ບຣາວເຊີໂຫຼດໃໝ່ພາຍໃນບໍ່ເທົ່າໃດມິນລິວິນາທີຫຼັງຈາກມີຜົນລັບໃໝ່.
- **Tailscale Serve** ເຜີຍແຜ່ເຊີບເວີ localhost ເປັນ HTTPS endpoint ໃນ tailnet ຂອງທ່ານ.

## ການຕິດຕັ້ງ

```bash
pi install npm:@ygncode/pi-web@beta
```

ມີພຽງເທົ່ານີ້ — ມັນຈະດາວໂຫຼດໄບນາຣີທີ່ກົງກັບເຄື່ອງຂອງທ່ານ, ຕັ້ງຄ່າການເລີ່ມອັດຕະໂນມັດ ແລະ ລົງທະບຽນຄຳສັ່ງ `/web`, `/pi-web`, `/remote` ແລະ `/refresh`.

ເມື່ອຕິດຕັ້ງແລ້ວ, ໃຫ້ເປີດ `http://127.0.0.1:31415` ໃນບຣາວເຊີຂອງທ່ານ. ຈາກ pi, ໃຊ້ `/web` ເພື່ອເປີດເຊດຊັນປັດຈຸບັນໃນບຣາວເຊີໄດ້ທັນທີ. ຖ້າ Tailscale ກຳລັງເຮັດວຽກຢູ່ໃນເຄື່ອງຂອງທ່ານ, pi-web ຈະເຜີຍແຜ່ HTTPS endpoint ໃນ tailnet ຂອງທ່ານໂດຍອັດຕະໂນມັດ — ໃຊ້ `/remote` ຈາກ pi ເພື່ອຮັບລະຫັດ QR ແລະ URL ສຳລັບທຸກອຸປະກອນໃນ tailnet ຂອງທ່ານ.

> **ການເຂົ້າເຖິງຈາກໄລຍະໄກໃນ macOS:** ຕິດຕັ້ງ ແລະ ເປີດ Tailscale ດ້ວຍຕົນເອງ, ອະນຸມັດຄຳຂໍສິດຜູ້ດູແລລະບົບ ແລະ ເຂົ້າສູ່ລະບົບ. ຈາກນັ້ນແລ່ນ `/pi-web restart`, ຕາມດ້ວຍ `/remote`.

ສຳລັບການຕິດຕັ້ງດ້ວຍຕົນເອງ, ການດາວໂຫຼດໄບນາຣີ ຫຼື ການ build ຈາກຊອດໂຄດ, ເບິ່ງ [user-docs/install.md](../en/install.md).

## ຫຼາຍເຄື່ອງ

pi-web ໜຶ່ງອັນຍັງສາມາດໃຊ້ເຊດຊັນ pi ໃນເຄື່ອງອື່ນໆຂອງທ່ານຜ່ານ Tailscale ໄດ້ນຳ: ເພີ່ມເຄື່ອງເຫຼົ່ານັ້ນໃນ **ການຕັ້ງຄ່າ → ເຄື່ອງ**, ຈາກນັ້ນເບິ່ງໂປຣເຈັກ ແລະ ເຊດຊັນຂອງທຸກເຄື່ອງໃນແຖບຂ້າງດຽວ ຫຼື ເລືອກເຄື່ອງໃດໜຶ່ງຈາກສ່ວນຫົວ. ເບິ່ງ[ວິທີຕັ້ງຄ່າ](../en/install.md#use-your-other-machines).

> [!WARNING]
> ທຸກຄົນທີ່ສາມາດໃຊ້ pi-web ໄດ້ ຈະສາມາດແລ່ນຄຳສັ່ງໃນທຸກເຄື່ອງທີ່ເພີ່ມໃສ່ມັນ.

## ການເຊື່ອມໂຍງກັບ Pi

ຫຼັງຈາກ `pi install npm:@ygncode/pi-web@beta`, ທ່ານຈະໄດ້ຮັບ:

| ຄຳສັ່ງ | ໜ້າທີ່ |
|---------|--------------|
| `/web` | ເປີດເຊດຊັນປັດຈຸບັນໃນບຣາວເຊີ (ຮູ້ຈັກ SSH: ຂ້າມການເປີດບຣາວເຊີ ແລະ ສະແດງສະເພາະ URL) |
| `/pi-web` | ສະແດງສະຖານະ, ເວີຊັນ ຫຼື ພາທຂອງໄບນາຣີ; ເລີ່ມ/ຢຸດ/ຣີສະຕາດເຊີບເວີ; ສະແດງ ຫຼື ຕັ້ງໂທເຄັນການເຂົ້າເຖິງ; ອັບເດດ (`/pi-web help` ສະແດງລາຍການຄຳສັ່ງຍ່ອຍ) |
| `/remote` | ສະແດງລະຫັດ QR ແລະ URL ສຳລັບການເຂົ້າເຖິງຈາກໄລຍະໄກຜ່ານ Tailscale |
| `/refresh` | ດຶງຂໍ້ຄວາມໃໝ່ທີ່ຂຽນຈາກບຣາວເຊີໄລຍະໄກກັບເຂົ້າມາໃນເຊດຊັນເທີມິນອລ |

**ການຕັ້ງຊື່ອັດຕະໂນມັດ**ໃຫ້ເຊດຊັນ ມີຢູ່ໃນຕົວ pi-web ເອງ ແລະ ຕັ້ງຄ່າໄດ້ໃນໜ້າ `/settings`. ມັນ**ເປີດໄວ້ເປັນຄ່າເລີ່ມຕົ້ນ** ແລະ ຕັ້ງຊື່ເຊດຊັນໂດຍອັດຕະໂນມັດ. ທ່ານສາມາດເລືອກໄດ້:

- **ຕັ້ງຊື່ເມື່ອໃດ** — ເທື່ອດຽວຕໍ່ເຊດຊັນ ຫຼື ທຸກຄັ້ງທີ່ມີຂໍ້ຄວາມໃໝ່ (ຄ່າເລີ່ມຕົ້ນ).
- **ໂມເດວຕັ້ງຊື່** — ຄ່າເລີ່ມຕົ້ນແມ່ນ**ວິທີວິເຄາະຄຳສັບທີ່ມີໃນຕົວ (ບໍ່ໃຊ້ AI)** ເຊິ່ງຟຣີ ແລະ ໄວທັນທີ, ຫຼື ເລືອກໂມເດວ (ເຊັ່ນ ໂມເດວນ້ອຍ/ໄວ) ເພື່ອໃຫ້ໂມເດວຂຽນຊື່ທີ່ສະຫຼາດກວ່າ.

ແພັກເກດນີ້ຍັງຕິດຕັ້ງໄບນາຣີ pi-web ໄວ້ທີ່ `~/.pi/agent/bin/pi-web` ແລະ ຕັ້ງຄ່າໃຫ້ເລີ່ມອັດຕະໂນມັດເມື່ອເຂົ້າສູ່ລະບົບ.

## ເລີ່ມອັດຕະໂນມັດເມື່ອເຂົ້າສູ່ລະບົບ

ຄຳສັ່ງ `pi install npm:@ygncode/pi-web@beta` ຈະຕັ້ງຄ່ານີ້ໃຫ້ໂດຍອັດຕະໂນມັດ:

| ລະບົບປະຕິບັດການ | ກົນໄກ |
|----|-----------|
| macOS | launchd plist ທີ່ `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | ບໍລິການຜູ້ໃຊ້ systemd ທີ່ `~/.config/systemd/user/pi-web.service` |
| Windows | ລາຍການ Run-key ໃນ `HKCU` ທີ່ເປີດຕົວເລີ່ມແບບເຊື່ອງໄວ້ໃນ `~/.config/pi-web/` |

ເພື່ອຕັ້ງໂທເຄັນສຳລັບການເຂົ້າເຖິງຈາກໄລຍະໄກ, ໃຫ້ສ້າງ `~/.config/pi-web/env`:

```
PI_WEB_TOKEN=your-token-here
```

ສຳລັບລາຍລະອຽດເພີ່ມເຕີມ (ການຕັ້ງຄ່າດ້ວຍຕົນເອງ, ພອດກຳນົດເອງ, ການ bind ທີ່ບໍ່ແມ່ນ loopback), ເບິ່ງ [user-docs/install.md](../en/install.md).

## ການພັດທະນາ

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### ແລ່ນ build ຂອງທ່ານເອງ

ເພື່ອໃຊ້ໂຄດຫຼ້າສຸດກ່ອນທີ່ຈະຖືກປ່ອຍອອກມາ, ໃຫ້ແລ່ນ build ຂອງ checkout ນີ້ເປັນ pi-web ຫຼັກຂອງທ່ານ:

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

ມັນໃຊ້ບໍລິການ, ພອດ, ໂທເຄັນ ແລະ ຂໍ້ມູນອັນດຽວກັນກັບການຕິດຕັ້ງປົກກະຕິ, ດັ່ງນັ້ນ URL Tailscale ຂອງທ່ານຈຶ່ງຍັງໃຊ້ໄດ້ຕໍ່ໄປ. ເວີຊັນຈະສະແດງເປັນ dev build (ຕົວຢ່າງ `v0.0.1-beta.40-3-gabc1234`), ແລະ ຕົວອັບເດດໃນແອັບຈະບໍ່ແຕະຕ້ອງ dev build. ການແລ່ນ `make dev-install` ຄັ້ງທຳອິດຈະເກັບໄບນາຣີ release ໄວ້ເປັນ `~/.pi/agent/bin/pi-web.release`. ການແລ່ນ `pi install npm:@ygncode/pi-web@beta` (ຫຼື `/pi-web update`) ໃນພາຍຫຼັງຈະນຳໄບນາຣີ release ກັບຄືນມາ; ໃຫ້ແລ່ນ `make dev-install` ອີກຄັ້ງເພື່ອປ່ຽນກັບໄປໃຊ້ build ຂອງທ່ານ.
