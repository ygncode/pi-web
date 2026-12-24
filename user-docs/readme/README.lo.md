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

ຄວບຄຸມຕົວແທນການຂຽນໂຄດ [pi](https://pi.dev) ຂອງທ່ານຈາກໂທລະສັບ, ແທັບເລັດ, ຫຼື ແລັບທັອບ — ໄດ້ທຸກບ່ອນໃນເຄືອຂ່າຍຂອງທ່ານ, ຫຼື ຈາກທາງໄກຜ່ານ Tailscale.

ມັນເປັນ PWA ເຕັມຮູບແບບ, ດັ່ງນັ້ນທ່ານສາມາດຕິດຕັ້ງມັນ ແລະ ໃຊ້ມັນໄດ້ຄືກັບແອັບ native ໃນອຸປະກອນໃດໆ. ຄິດວ່າມັນເປັນພື້ນທີ່ເຮັດວຽກ AI ສ່ວນຕົວຂອງທ່ານເອງ — ຄືກັບ Cowork ຂອງ Claude, ແຕ່ມີແບບຈຳລອງທີ່ແຕກຕ່າງກັນ — ສົນທະນາຂ້າມແບບຈຳລອງ, ຂຽນໂຄດຈາກໂທລະສັບຂອງທ່ານ, ຫຼື ປ່ຽນມັນໃຫ້ເປັນ [ຜູ້ຊ່ວຍສ່ວນຕົວ](user-docs/en/personal-assistant.md) ທີ່ອາໄສຢູ່ໃນເຄື່ອງຂອງທ່ານ.

ເຮັດໃຫ້ມັນເປັນແບບຂອງທ່ານເອງ: ປ່ຽນເທມ ແລະ ຟອນ, ແລະ ໃຊ້ມັນເປັນພາສາຂອງທ່ານເອງ — pi-web ມາພ້ອມກັບຫຼາຍພາສາ ແລະ ທ່ານສາມາດເພີ່ມພາສາຂອງທ່ານເອງໄດ້. ຄຸນສົມບັດເພີ່ມເຕີມກຳລັງຈະມາ, ແຕ່ມັນຈະບໍ່ບວມໂປ້ງ: ສິ່ງໃດທີ່ທ່ານບໍ່ຕ້ອງການສາມາດປິດໄດ້ໃນການຕັ້ງຄ່າ.

</div>

> [!WARNING]
> pi-web ໃນປະຈຸບັນຢູ່ໃນ **beta**. ສິ່ງຕ່າງໆຈະປ່ຽນແປງ ແລະ ອາດພັງໄດ້!

> [!TIP]
> ມາໃໝ່ບໍ? **[ອ່ານຄູ່ມືຜູ້ໃຊ້ →](user-docs/en/README.md)** ສຳລັບການທ່ຽວຊົມຄຸນສົມບັດຢ່າງຄົບຖ້ວນ, ຂັ້ນຕອນການຕິດຕັ້ງ ແລະ ຄຳແນະນຳ. ([ພາສາອື່ນ →](../README.md))

## ຮູບໜ້າຈໍ

<div align="center">
  <img src="../assets/pi-web-desktop-screenshot.png" alt="Desktop" width="90%" /><br />
  <em>ຄອມພິວເຕີຕັ້ງໂຕະ</em>
  <br /><br />
  <img src="../assets/pi-web-mobile-screenshot.png" alt="Mobile" width="90%" /><br />
  <em>ມືຖື</em>
</div>

## ວິທີທີ່ມັນເຮັດວຽກຮ່ວມກັນ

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

- **pi** ຂຽນການສົນທະນາ JSONL ໄປທີ່ `~/.pi/agent/sessions/` ໃນຂະນະທີ່ມັນເຮັດວຽກ.
- **pi-web** ແມ່ນເຊີບເວີ Go ທີ່ອ່ານໄຟລ໌ເຫຼົ່ານັ້ນ, ສະແດງພວກມັນໃນບຣາວເຊີ, ແລະ ສົ່ງການອັບເດດແບບສົດໆຜ່ານ SSE.
- ຜູ້ເຮັດວຽກ **pi --mode rpc** ຈັດການການສົນທະນາທີ່ເລີ່ມຕົ້ນຈາກບຣາວເຊີ — ໜຶ່ງຕໍ່ session, ຖືກປິດເມື່ອບໍ່ໃຊ້ງານຄົບ 10 ນາທີ.
- **fsnotify** ເຝົ້າເບິ່ງໂຟນເດີ sessions ເພື່ອໃຫ້ບຣາວເຊີໂຫຼດໃໝ່ພາຍໃນບໍ່ຮອດມິລິວິນາທີຫຼັງຈາກມີຜົນລັບໃໝ່.
- **Tailscale Serve** ເຜີຍແຜ່ເຊີບເວີ localhost ເປັນຈຸດປາຍທາງ HTTPS ໃນ tailnet ຂອງທ່ານ.

## ການຕິດຕັ້ງ

```bash
pi install npm:@ygncode/pi-web@beta
```

ພຽງເທົ່ານີ້ — ມັນດາວໂຫຼດ binary ທີ່ເໝາະສົມ, ຕັ້ງຄ່າເລີ່ມຕົ້ນອັດຕະໂນມັດ, ແລະ ລົງທະບຽນຄຳສັ່ງ `/web`, `/pi-web`, `/remote`, ແລະ `/refresh`.

ເມື່ອຕິດຕັ້ງແລ້ວ, ໃຫ້ເປີດ `http://127.0.0.1:31415` ໃນບຣາວເຊີຂອງທ່ານ. ຈາກ pi, ໃຊ້ `/web` ເພື່ອເປີດ session ປັດຈຸບັນໃນບຣາວເຊີຂອງທ່ານໄດ້ທັນທີ. ຖ້າ Tailscale ກຳລັງເຮັດວຽກຢູ່ໃນເຄື່ອງຂອງທ່ານ, pi-web ຈະເຜີຍແຜ່ຈຸດປາຍທາງ HTTPS ໃນ tailnet ຂອງທ່ານໂດຍອັດຕະໂນມັດ — ໃຊ້ `/remote` ຈາກ pi ເພື່ອຮັບ QR code ແລະ URL ສຳລັບອຸປະກອນໃດໆໃນ tailnet ຂອງທ່ານ.

> **ການເຂົ້າເຖິງຈາກໄກບົນ macOS:** ຕິດຕັ້ງ ແລະ ເປີດ Tailscale ແບບໂຕ້ຕອບ, ອະນຸມັດການຖາມຂອງຜູ້ດູແລລະບົບ, ແລະ ເຂົ້າສູ່ລະບົບ. ແລ້ວຮັນ `/pi-web restart`, ຕາມດ້ວຍ `/remote`.

ສຳລັບການຕິດຕັ້ງດ້ວຍມື, ການດາວໂຫຼດ binary, ຫຼື ການສ້າງຈາກ source, ເບິ່ງ [user-docs/install.md](user-docs/en/install.md).

## ການເຊື່ອມໂຍງ Pi

ຫຼັງຈາກ `pi install npm:@ygncode/pi-web@beta`, ທ່ານຈະໄດ້ຮັບ:

| ຄຳສັ່ງ | ສິ່ງທີ່ມັນເຮັດ |
|---------|--------------|
| `/web` | ເປີດ session ປັດຈຸບັນໃນບຣາວເຊີຂອງທ່ານ (ຮັບຮູ້ SSH: ຂ້າມບຣາວເຊີ ແລະ ສະແດງພຽງ URL) |
| `/pi-web` | ສະແດງສະຖານະ, ເວີຊັນ, ຫຼື ເສັ້ນທາງ binary; ເລີ່ມ/ຢຸດ/ຣີສະຕາດເຊີບເວີ; ສະແດງ ຫຼື ຕັ້ງຄ່າ access token; ອັບເດດ (`/pi-web help` ສະແດງລາຍການ subcommand) |
| `/remote` | ສະແດງ QR code ແລະ URL ສຳລັບການເຂົ້າເຖິງຈາກໄກຜ່ານ Tailscale |
| `/refresh` | ດຶງຂໍ້ຄວາມໃໝ່ທີ່ຂຽນຈາກບຣາວເຊີທາງໄກກັບຄືນສູ່ session ໃນເທີມິນນອນ |

ການ **ຕັ້ງຊື່ອັດຕະໂນມັດ** ຂອງ session ຖືກສ້າງມາໃນ pi-web ເອງ ແລະ ຕັ້ງຄ່າໄດ້ໃນໜ້າ `/settings`. ມັນ **ເປີດໃຊ້ງານໂດຍຄ່າເລີ່ມຕົ້ນ** ແລະ ຕັ້ງຊື່ session ໃຫ້ອັດຕະໂນມັດ. ທ່ານສາມາດເລືອກໄດ້:

- **ເວລາທີ່ຈະຕັ້ງຊື່** — ໜຶ່ງເທື່ອຕໍ່ session, ຫຼື ໃນທຸກໆຂໍ້ຄວາມໃໝ່ (ຄ່າເລີ່ມຕົ້ນ).
- **ແບບຈຳລອງສຳລັບຫົວບົດ** — ໂດຍຄ່າເລີ່ມຕົ້ນແມ່ນ **ການຄາດເດົາຈາກຄຳທີ່ມີມາໃນຕົວ (ບໍ່ໃຊ້ AI)** ທີ່ຟຣີ ແລະ ທັນທີ, ຫຼື ເລືອກແບບຈຳລອງ (ເຊັ່ນ: ແບບຈຳລອງຂະໜາດນ້ອຍ/ໄວ) ເພື່ອໃຫ້ໄດ້ຫົວບົດທີ່ສະຫຼາດກວ່າ ທີ່ຂຽນໂດຍແບບຈຳລອງ.

ແພັກເກດນີ້ຍັງຕິດຕັ້ງ binary ຂອງ pi-web ໄປທີ່ `~/.pi/agent/bin/pi-web` ແລະ ຕັ້ງຄ່າເລີ່ມຕົ້ນອັດຕະໂນມັດເມື່ອເຂົ້າສູ່ລະບົບ.

## ການເລີ່ມຕົ້ນອັດຕະໂນມັດເມື່ອເຂົ້າສູ່ລະບົບ

ຄຳສັ່ງ `pi install npm:@ygncode/pi-web@beta` ຕັ້ງຄ່າສິ່ງນີ້ໃຫ້ອັດຕະໂນມັດ:

| OS | Mechanism |
|----|-----------|
| macOS | launchd plist ຢູ່ທີ່ `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | systemd user service ຢູ່ທີ່ `~/.config/systemd/user/pi-web.service` |
| Windows | ລາຍການ `HKCU` Run-key ທີ່ເປີດຕົວເລີ່ມທີ່ເຊື່ອງໄວ້ໃນ `~/.config/pi-web/` |

ເພື່ອຕັ້ງ token ສຳລັບການເຂົ້າເຖິງຈາກໄກ, ໃຫ້ສ້າງ `~/.config/pi-web/env`:

```
PI_WEB_TOKEN=your-token-here
```

ສຳລັບລາຍລະອຽດເພີ່ມເຕີມ (ການຕັ້ງຄ່າດ້ວຍມື, ພອດທີ່ກຳນົດເອງ, ການຜູກ non-loopback), ເບິ່ງ [user-docs/install.md](user-docs/en/install.md).

## ການພັດທະນາ

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### ຮັນບິວຂອງທ່ານເອງ

ເພື່ອໃຊ້ໂຄດລ່າສຸດກ່ອນທີ່ມັນຈະຖືກເຜີຍແຜ່, ໃຫ້ຮັນການ build ຂອງ checkout ນີ້ເປັນ pi-web ຫຼັກຂອງທ່ານ:

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

ມັນໃຊ້ service, ພອດ, token ແລະ ຂໍ້ມູນດຽວກັນກັບການຕິດຕັ້ງປົກກະຕິ, ດັ່ງນັ້ນ URL Tailscale ຂອງທ່ານຈະສືບຕໍ່ເຮັດວຽກໄດ້. ເວີຊັນຈະສະແດງເປັນ dev build (ຕົວຢ່າງ `v0.0.1-beta.40-3-gabc1234`), ແລະ ຕົວອັບເດດໃນແອັບຈະບໍ່ປ່ຽນແປງ dev build. `make dev-install` ຄັ້ງທຳອິດຈະເກັບ binary ຂອງ release ໄວ້ເປັນ `~/.pi/agent/bin/pi-web.release`. ການຮັນ `pi install npm:@ygncode/pi-web@beta` ໃນພາຍຫຼັງ (ຫຼື `/pi-web update`) ຈະໃສ່ binary release ກັບຄືນ; ໃຫ້ຮັນ `make dev-install` ອີກຄັ້ງເພື່ອກັບໄປໃຊ້ບິວຂອງທ່ານ.
