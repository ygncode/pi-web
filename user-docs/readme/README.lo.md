<h1 align="center">pi-web (Remote Control Your Pi)</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dt/@ygncode/pi-web?label=downloads&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · **ລາວ**

</div>

---
<div align="center">

ຂັບເຄື່ອນ [pi](https://pi.dev) ໂຕແທນການຂຽນໂຄ້ດຂອງທ່ານ ຈາກໂທລະສັບ, ແທັບເລັດ ຫຼື ແລັບທັອບ — ທຸກບ່ອນໃນເຄືອຂ່າຍຂອງທ່ານ, ຫຼື ຈາກໄລຍະໄກຜ່ານ Tailscale.

ມັນເປັນ PWA ເຕັມຮູບແບບ, ດັ່ງນັ້ນທ່ານສາມາດຕິດຕັ້ງ ແລະ ໃຊ້ມັນໄດ້ຄືກັບແອັບພື້ນເມືອງໃນອຸປະກອນໃດກໍໄດ້. ຄິດວ່າມັນເປັນພື້ນທີ່ເຮັດວຽກ AI ສ່ວນຕົວຂອງທ່ານ — ຄ້າຍຄື Claude's Cowork, ແຕ່ມີໂມເດວທີ່ແຕກຕ່າງກັນ — ສົນທະນາຂ້າມໂມເດວ, ຂຽນໂຄ້ດຈາກໂທລະສັບຂອງທ່ານ, ຫຼື ປ່ຽນມັນເປັນ [ຜູ້ຊ່ວຍສ່ວນຕົວ](user-docs/en/personal-assistant.md) ທີ່ຢູ່ໃນເຄື່ອງຂອງທ່ານ.

ເຮັດໃຫ້ມັນເປັນຂອງທ່ານ: ປ່ຽນຊຸດຮູບແບບ (themes) ແລະ ຟອນ, ແລະ ໃຊ້ມັນໃນພາສາຂອງທ່ານເອງ — pi-web ມາພ້ອມກັບຫຼາຍພາສາ ແລະ ທ່ານສາມາດເພີ່ມພາສາຂອງທ່ານເອງໄດ້. ຟີເຈີເພີ່ມເຕີມກຳລັງມາ, ແຕ່ມັນຈະບໍ່ອືດເຕັມໄປດ້ວຍສິ່ງທີ່ບໍ່ຈຳເປັນ: ສິ່ງໃດທີ່ທ່ານບໍ່ຕ້ອງການ ສາມາດປິດໄດ້ໃນການຕັ້ງຄ່າ.

</div>

> [!WARNING]
> pi-web ປັດຈຸບັນຢູ່ໃນສະຖານະ **beta**. ສິ່ງຕ່າງໆຈະປ່ຽນແປງ ແລະ ເສຍຫາຍ!

> [!TIP]
> ມາໃໝ່ບໍ? **[ອ່ານຄູ່ມືຜູ້ໃຊ້ →](user-docs/en/README.md)** ສຳລັບການແນະນຳຟີເຈີທັງໝົດ, ຂັ້ນຕອນການຕິດຕັ້ງ ແລະ ເຄັດລັບຕ່າງໆ. ([ພາສາອື່ນໆ →](../README.md))

## ພາບໜ້າຈໍ

<div align="center">
  <img src="../assets/pi-web-desktop-screenshot.png" alt="Desktop" width="90%" /><br />
  <em>ເດັສທັອບ</em>
  <br /><br />
  <img src="../assets/pi-web-mobile-screenshot.png" alt="Mobile" width="90%" /><br />
  <em>ໂມບາຍ</em>
</div>

## ມັນເຮັດວຽກຮ່ວມກັນແນວໃດ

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

- **pi** ຂຽນບົດສົນທະນາ JSONL ໄປທີ່ `~/.pi/agent/sessions/` ໃນຂະນະທີ່ມັນເຮັດວຽກ.
- **pi-web** ແມ່ນເຊີບເວີ Go ທີ່ອ່ານໄຟລ໌ເຫຼົ່ານັ້ນ, ສະແດງຜົນໃນບຣາວເຊີ, ແລະ ສະຕີມການອັບເດດແບບສົດໆຜ່ານ SSE.
- ຕົວເຮັດວຽກ **pi --mode rpc** ຈັດການການສົນທະນາທີ່ເລີ່ມຈາກບຣາວເຊີ — ໜຶ່ງຕົວຕໍ່ໜຶ່ງເຊສຊັນ, ຖືກປິດຫຼັງຈາກບໍ່ມີການໃຊ້ງານ 10 ນາທີ.
- **fsnotify** ເຝົ້າຕິດຕາມໂຟນເດີເຊສຊັນ ເພື່ອໃຫ້ບຣາວເຊີໂຫຼດໃໝ່ພາຍໃນມິນລິວິນາທີ ຫຼັງຈາກມີຜົນລັບໃໝ່.
- **Tailscale Serve** ເຜີຍແຜ່ເຊີບເວີ localhost ເປັນຈຸດເຊື່ອມຕໍ່ HTTPS ໃນ tailnet ຂອງທ່ານ.

## ການຕິດຕັ້ງ

```bash
pi install npm:@ygncode/pi-web@beta
```

ເທົ່ານັ້ນ — ມັນດາວໂຫຼດໄບນາຣີທີ່ເໝາະສົມ, ຕັ້ງຄ່າການເລີ່ມຕົ້ນອັດຕະໂນມັດ, ແລະ ລົງທະບຽນຄຳສັ່ງ `/web`, `/pi-web`, `/remote`, ແລະ `/refresh`.

ເມື່ອຕິດຕັ້ງແລ້ວ, ເປີດ `http://127.0.0.1:31415` ໃນບຣາວເຊີຂອງທ່ານ. ຈາກ pi, ໃຊ້ `/web` ເພື່ອເປີດເຊສຊັນປັດຈຸບັນໃນບຣາວເຊີຂອງທ່ານທັນທີ. ຖ້າ Tailscale ກຳລັງເຮັດວຽກຢູ່ໃນເຄື່ອງຂອງທ່ານ, pi-web ຈະເຜີຍແຜ່ຈຸດເຊື່ອມຕໍ່ HTTPS ໃນ tailnet ຂອງທ່ານໂດຍອັດຕະໂນມັດ — ໃຊ້ `/remote` ຈາກ pi ເພື່ອຮັບລະຫັດ QR ແລະ URL ສຳລັບອຸປະກອນໃດກໍໄດ້ໃນ tailnet ຂອງທ່ານ.

> **ການເຂົ້າເຖິງຈາກໄລຍະໄກຂອງ macOS:** ຕິດຕັ້ງ ແລະ ເປີດ Tailscale ແບບໂຕ້ຕອບ, ອະນຸມັດຂໍ້ຄວາມເຕືອນຂອງຜູ້ດູແລລະບົບ, ແລະ ເຂົ້າສູ່ລະບົບ. ຈາກນັ້ນແລ່ນ `/pi-web restart`, ຕາມດ້ວຍ `/remote`.

ສຳລັບການຕິດຕັ້ງແບບດ້ວຍຕົນເອງ, ການດາວໂຫຼດໄບນາຣີ, ຫຼື ການສ້າງຈາກຊອດໂຄ້ດ, ເບິ່ງ [user-docs/install.md](user-docs/en/install.md).

## ການເຊື່ອມໂຍງກັບ Pi

ຫຼັງຈາກ `pi install npm:@ygncode/pi-web@beta`, ທ່ານຈະໄດ້ຮັບ:

| ຄຳສັ່ງ | ມັນເຮັດຫຍັງ |
|---------|--------------|
| `/web` | ເປີດເຊສຊັນປັດຈຸບັນໃນບຣາວເຊີຂອງທ່ານ (ຮັບຮູ້ SSH: ຂ້າມບຣາວເຊີ ແລະ ສະແດງແຕ່ URL ເທົ່ານັ້ນ) |
| `/pi-web` | ສະແດງສະຖານະ, ເວີຊັນ, ເລີ່ມ/ຢຸດ/ຣີສະຕາດເຊີບເວີ, ຫຼື ອັບເດດ |
| `/remote` | ສະແດງລະຫັດ QR ແລະ URL ສຳລັບການເຂົ້າເຖິງຈາກໄລຍະໄກຜ່ານ Tailscale |
| `/refresh` | ດຶງຂໍ້ຄວາມໃໝ່ທີ່ຂຽນຈາກບຣາວເຊີໄລຍະໄກ ກັບເຂົ້າໄປໃນເຊສຊັນເທີມິນອນ |

ການ**ຕັ້ງຊື່ເຊສຊັນແບບອັດຕະໂນມັດ**ຖືກສ້າງໄວ້ໃນ pi-web ເອງ ແລະ ຕັ້ງຄ່າໄດ້ໃນໜ້າ `/settings`. ມັນ**ເປີດໃຊ້ຕາມຄ່າເລີ່ມຕົ້ນ** ແລະ ຕັ້ງຊື່ເຊສຊັນໂດຍອັດຕະໂນມັດ. ທ່ານສາມາດເລືອກໄດ້:

- **ເມື່ອໃດທີ່ຈະຕັ້ງຊື່** — ໜຶ່ງຄັ້ງຕໍ່ເຊສຊັນ, ຫຼື ທຸກໆຂໍ້ຄວາມໃໝ່ (ຄ່າເລີ່ມຕົ້ນ).
- **ໂມເດວຕັ້ງຊື່** — ໂດຍຄ່າເລີ່ມຕົ້ນແມ່ນ**ຮິວຣິສຕິກຄຳສັບໃນຕົວແບບຟຣີ ແລະ ທັນທີ (ບໍ່ໃຊ້ AI)**, ຫຼື ເລືອກໂມເດວ (ເຊັ່ນ ໂຕນ້ອຍ/ໄວ) ສຳລັບຊື່ທີ່ສະຫຼາດຂຶ້ນ ແລະ ຂຽນໂດຍໂມເດວ.

ແພັກເກດຍັງຕິດຕັ້ງໄບນາຣີ pi-web ໄປທີ່ `~/.pi/agent/bin/pi-web` ແລະ ຕັ້ງຄ່າການເລີ່ມຕົ້ນອັດຕະໂນມັດເມື່ອເຂົ້າສູ່ລະບົບ.

## ການເລີ່ມຕົ້ນອັດຕະໂນມັດເມື່ອເຂົ້າສູ່ລະບົບ

ຄຳສັ່ງ `pi install npm:@ygncode/pi-web@beta` ຕັ້ງຄ່າອັນນີ້ໂດຍອັດຕະໂນມັດ:

| OS | ກົນໄກ |
|----|-----------|
| macOS | launchd plist ທີ່ `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | systemd user service ທີ່ `~/.config/systemd/user/pi-web.service` |
| Windows | ລາຍການ Run-key ຂອງ `HKCU` ທີ່ເປີດຕົວ starter ແບບຊ່ອນຢູ່ໃນ `~/.config/pi-web/` |

ເພື່ອຕັ້ງ token ສຳລັບການເຂົ້າເຖິງຈາກໄລຍະໄກ, ສ້າງ `~/.config/pi-web/env`:

```
PI_WEB_TOKEN=your-token-here
```

ສຳລັບລາຍລະອຽດເພີ່ມເຕີມ (ການຕັ້ງຄ່າແບບດ້ວຍຕົນເອງ, ພອດທີ່ກຳນົດເອງ, ການຜູກມັດແບບ non-loopback), ເບິ່ງ [user-docs/install.md](user-docs/en/install.md).

## ການພັດທະນາ

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### ແລ່ນ build ຂອງທ່ານເອງ

ເພື່ອໃຊ້ໂຄ້ດຫຼ້າສຸດກ່ອນທີ່ມັນຈະຖືກປ່ອຍອອກມາ, ໃຫ້ແລ່ນ build ຂອງ checkout ນີ້ເປັນ pi-web ຫຼັກຂອງທ່ານ:

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

ມັນໃຊ້ບໍລິການ, ພອດ, token ແລະ ຂໍ້ມູນດຽວກັນກັບການຕິດຕັ້ງແບບປົກກະຕິ, ດັ່ງນັ້ນ URL Tailscale ຂອງທ່ານຈຶ່ງໃຊ້ງານໄດ້ຕໍ່ໄປ. ເວີຊັນຈະສະແດງເປັນ dev build (ຕົວຢ່າງເຊັ່ນ `v0.0.1-beta.40-3-gabc1234`), ແລະ ຕົວອັບເດດໃນແອັບຈະບໍ່ແຕະຕ້ອງ dev build. ການແລ່ນ `make dev-install` ຄັ້ງທຳອິດຈະເກັບໄບນາຣີ release ໄວ້ເປັນ `~/.pi/agent/bin/pi-web.release`. ການແລ່ນ `pi install npm:@ygncode/pi-web@beta` ໃນພາຍຫຼັງ (ຫຼື `/pi-web update`) ຈະເອົາໄບນາຣີ release ກັບມາ; ແລ່ນ `make dev-install` ອີກຄັ້ງເພື່ອສະຫຼັບກັບໄປໃຊ້ build ຂອງທ່ານ.
