<h1 align="center">pi-web</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dw/@ygncode/pi-web?label=downloads/wk&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · **ລາວ**

</div>

pi-web ແມ່ນສ່ວນຕິດຕໍ່ຜູ້ໃຊ້ຜ່ານເວັບສຳລັບ [pi](https://pi.dev), coding agent ແບບ open-source. ມັນເຮັດວຽກຢູ່ໃນຄອມພິວເຕີຂອງທ່ານ, ຄຽງຄູ່ກັບ pi. ອ່ານ, ສືບຕໍ່ ແລະ ເລີ່ມຕົ້ນ session ຂອງ pi ໃນບຣາວເຊີ, ໃນໂທລະສັບຂອງທ່ານ, ຫຼື ໃນຄອມພິວເຕີເຄື່ອງອື່ນ.

<a href="https://ygncode.github.io/pi-web/">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../assets/media/run-readme-light.webp" />
    <img src="../assets/media/run-readme-dark.webp" width="100%" alt="A message is sent in pi-web, and the steps of the answer appear one by one in a panel on the right" />
  </picture>
</a>

**[ເວັບໄຊ](https://ygncode.github.io/pi-web/)** · **[ເອກະສານ](https://ygncode.github.io/pi-web/guide)** · **[ກຸ່ມ Telegram](https://t.me/+NJvFOTTa0wNjNTc9)**

> [!WARNING]
> pi-web ຢູ່ໃນຊ່ວງ **beta**. ສິ່ງຕ່າງໆອາດມີການປ່ຽນແປງ ແລະ ບາງຄັ້ງອາດເກີດຂໍ້ຜິດພາດໄດ້.

## ການຕິດຕັ້ງ

ທ່ານຕ້ອງມີ [pi](https://pi.dev). ຈາກນັ້ນໃຫ້ລັນຄຳສັ່ງ:

```bash
pi install npm:@ygncode/pi-web@beta
```

pi-web ຈະເລີ່ມເຮັດວຽກ ແລະ ຈະເລີ່ມຕົ້ນໃໝ່ທຸກຄັ້ງທີ່ເຂົ້າສູ່ລະບົບ. **ສຳລັບ npm 12,** ໃຫ້ເປີດ pi ແລ້ວພິມ `/pi-web install` ໜຶ່ງຄັ້ງ. ກວດສອບດ້ວຍ `npm -v`. [ເຫດຜົນ](../en/install.md#with-npm-12)

ເປີດ `http://127.0.0.1:31415`, ຫຼື ພິມ `/web` ໃນ pi. ມັນຮອງຮັບ macOS, Linux ແລະ Windows. [ວິທີການຕິດຕັ້ງອື່ນໆ](../en/install.md)

**ໃນໂທລະສັບຂອງທ່ານ:** ເຊື່ອມຕໍ່ທັງສອງອຸປະກອນເຂົ້າກັບ [Tailscale](https://tailscale.com), ພິມ `/remote` ໃນ pi ແລ້ວສະແກນໂຄ້ດ. [ຂັ້ນຕອນລະອຽດ](../en/phone.md)

> [!CAUTION]
> ໃຜກໍຕາມທີ່ສາມາດເປີດ pi-web ຂອງທ່ານໄດ້ ຈະສາມາດລັນຄຳສັ່ງຢູ່ໃນຄອມພິວເຕີຂອງທ່ານໄດ້. ໂດຍຄ່າເລີ່ມຕົ້ນ ມີພຽງຄອມພິວເຕີເຄື່ອງນັ້ນເອງທີ່ເປີດໄດ້. [ອ່ານກ່ຽວກັບຄວາມປອດໄພ](../en/security.md) ກ່ອນທີ່ທ່ານຈະປ່ຽນແປງການຕັ້ງຄ່ານັ້ນ.

## ສິ່ງທີ່ມັນເຮັດໄດ້

- **[ສະແດງຄຳຕອບກ່ອນ.](../en/follow-work.md)** ການເຮັດວຽກຂອງ agent ແຕ່ລະຄັ້ງຈະສະແດງເປັນໜຶ່ງແຖວ. ເປີດເບິ່ງເພື່ອກວດສອບທຸກຄຳສັ່ງ, ການແກ້ໄຂ ແລະ ຂະບວນການຄິດ.
- **[ໃຊ້ງານໃນໂທລະສັບຂອງທ່ານ.](../en/phone.md)** ເພີ່ມມັນໄວ້ໃນໜ້າຈໍຫຼັກ ແລະ ຮັບການແຈ້ງເຕືອນເມື່ອ pi ເຮັດວຽກສຳເລັດ.
- **[ໃຫ້ທ່ານປ່ຽນທິດທາງໄດ້.](../en/chat.md)** ຈັດຄິວຂໍ້ຄວາມຕໍ່ໄປ ຫຼື ຄວບຄຸມທິດທາງໃນຂະນະທີ່ pi ກຳລັງເຮັດວຽກ. ເພີ່ມຮູບພາບ, ໄຟລ໌ ແລະ ຄຳສັ່ງຕ່າງໆ.
- **[ກວດສອບໂຄ້ດ.](../en/review-changes.md)** ສະແດງຄວາມຄິດເຫັນໃນແຕ່ລະແຖວຂອງ diff, ສົ່ງການກວດສອບໃຫ້ pi, ຈາກນັ້ນ commit ແລະ ເປີດ pull request.
- **[ເຊື່ອມຕໍ່ຄອມພິວເຕີຂອງທ່ານ.](../en/machines.md)** ລວມ session ຂອງທຸກເຄື່ອງຂອງທ່ານໄວ້ໃນແຖບດ້ານຂ້າງອັນດຽວ.
- **[ໃຫ້ໜຶ່ງ session ຈັດການ session ອື່ນໆ.](../en/manage-sessions.md)** ມອບໝາຍຫຼາຍໜ້າວຽກໃຫ້ມັນ. ມັນຈະເລີ່ມ session ສຳລັບແຕ່ລະວຽກ, ກວດສອບວຽກ ແລະ ລາຍງານໃຫ້ທ່ານ.
- **[ເຮັດວຽກຕາມກຳນົດເວລາ.](../en/schedules.md)** ສົ່ງ prompt ທຸກເຊົ້າ, ຫຼື ກຳນົດດ້ວຍ cron expression.
- **[ແຊຣ໌ session ກັບ terminal.](../en/terminal.md)** ເລີ່ມຕົ້ນໃນບ່ອນໜຶ່ງ, ສືບຕໍ່ໃນອີກບ່ອນໜຶ່ງ.
- **[ຮັບຄຳສັ່ງຈາກ pi.](../en/pi-web-ctl.md)** "Start a session in ~/blog", "switch to dark mode": ພຽງແຕ່ບອກມັນ.
- **[ປັບແຕ່ງໜ້າຕາຕາມທີ່ທ່ານມັກ.](../en/customize.md)** ທີມຂອງທ່ານເອງ, ຟອນ ແລະ 14 ພາສາ.

## ພາບໜ້າຈໍ

| ກວດສອບການປ່ຽນແປງ | ທຸກເຄື່ອງໃນແຖບດ້ານຂ້າງອັນດຽວ |
|---|---|
| ![ສອງໄຟລ໌ທີ່ມີການປ່ຽນແປງວາງຄຽງຂ້າງກັນ ພ້ອມຄວາມຄິດເຫັນໃນແຖວໜຶ່ງ](../assets/media/diff-dark.webp) | ![ໂປຣເຈັກຂອງສອງເຄື່ອງໃນແຖບດ້ານຂ້າງອັນດຽວ](../assets/media/machines-dark.webp) |
| **ກຳນົດເວລາ** | **ໄຟລ໌ທີ່ pi ສ້າງ** |
| ![ສາມກຳນົດເວລາພ້ອມເວລາລັນຄັ້ງຕໍ່ໄປ](../assets/media/schedules-light.webp) | ![ຕົວຢ່າງໜ້າ HTML ທີ່ pi ສ້າງ](../assets/media/artifacts-light.webp) |

![pi-web ໃນໂທລະສັບ: ການສົນທະນາ, ຂັ້ນຕອນການລັນ ແລະ ລາຍຊື່ໂປຣເຈັກ](../assets/pi-web-mobile-screenshot.png)

## ຄຳສັ່ງໃນ pi

| ຄຳສັ່ງ | ໜ້າທີ່ |
|---|---|
| `/web` | ເປີດ session ປັດຈຸບັນໃນບຣາວເຊີ |
| `/remote` | ສະແດງໂຄ້ດເພື່ອເປີດໃນໂທລະສັບຂອງທ່ານ |
| `/pi-web` | ສະແດງສະຖານະ. `/pi-web help` ສະແດງລາຍຊື່ຄຳສັ່ງຍ່ອຍ: start, stop, restart, install, update, uninstall, token ແລະ ອື່ນໆ |
| `/refresh` | ໂຫຼດຂໍ້ຄວາມຈາກບຣາວເຊີເຂົ້າມາໃນ terminal session |

## ວິທີການເຮັດວຽກ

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

- **pi** ຂຽນແຕ່ລະ session ລົງໃນໄຟລ໌ທີ່ `~/.pi/agent/sessions/`. pi-web ອ່ານໄຟລ໌ດຽວກັນ, ດັ່ງນັ້ນ terminal ແລະ ບຣາວເຊີຈຶ່ງສະແດງ session ດຽວກັນ.
- ສຳລັບແຕ່ລະ session ທີ່ທ່ານສົນທະນາໃນບຣາວເຊີ, pi-web ຈະເລີ່ມໂປຣເຊສ **`pi --mode rpc`**. ໂປຣເຊສທີ່ບໍ່ໄດ້ໃຊ້ງານຈະປິດລົງຫຼັງຈາກ 10 ນາທີ.
- **Tailscale Serve** ໃຫ້ທີ່ຢູ່ HTTPS ແກ່ pi-web ເຊິ່ງມີພຽງອຸປະກອນຂອງທ່ານເອງເທົ່ານັ້ນທີ່ສາມາດເປີດໄດ້.

[ສະຖາປັດຕະຍະກຳ](../../docs/architecture/README.md) · [ການຕັ້ງຄ່າ](../en/configuration.md)

## ຄວາມຊ່ວຍເຫຼືອ

ເລີ່ມຕົ້ນທີ່ [ການແກ້ໄຂບັນຫາ](../en/troubleshooting.md). ຖາມໄດ້ໃນ [ກຸ່ມ Telegram](https://t.me/+NJvFOTTa0wNjNTc9), ຫຼື [ເປີດ issue](https://github.com/ygncode/pi-web/issues).

ຖ້າ pi-web ມີປະໂຫຍດຕໍ່ທ່ານ, ການໃຫ້ດາວຈະຊ່ວຍໃຫ້ຄົນອື່ນຄົ້ນພົບມັນໄດ້ງ່າຍຂຶ້ນ, ແລະ ການ [ສະໜັບສະໜູນ](https://github.com/sponsors/setkyar) ຫຼື [ລ້ຽງກາເຟ](https://buymeacoffee.com/setkyar) ຈະຊ່ວຍໃຫ້ໂຄງການດຳເນີນຕໍ່ໄປໄດ້.

## ການພັດທະນາ

pi-web ຍັງຢູ່ໃນໄລຍະເລີ່ມຕົ້ນ. ກະລຸນາ [ເປີດ issue](../../CONTRIBUTING.md) ກ່ອນທີ່ທ່ານຈະຂຽນໂຄ້ດ.

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### ລັນບິວຂອງທ່ານເອງ

ເພື່ອໃຊ້ໂຄ້ດຫຼ້າສຸດກ່ອນທີ່ຈະປ່ອຍອອກມາຢ່າງເປັນທາງການ, ໃຫ້ລັນບິວຈາກ checkout ນີ້ເປັນ pi-web ຫຼັກຂອງທ່ານ:

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

ມັນໃຊ້ service, ພອດ, token ແລະ ຂໍ້ມູນດຽວກັນກັບການຕິດຕັ້ງປົກກະຕິ, ດັ່ງນັ້ນ URL ຂອງ Tailscale ຂອງທ່ານຈະຍັງຄົງໃຊ້ງານໄດ້. ເວີຊັນຈະສະແດງເປັນ dev build (ຕົວຢ່າງ `v0.0.1-beta.40-3-gabc1234`), ແລະ ຕົວອັບເດດໃນແອັບຈະບໍ່ແຕະຕ້ອງ dev build. ການລັນ `make dev-install` ຄັ້ງທຳອິດຈະເກັບ binary ເວີຊັນ release ໄວ້ທີ່ `~/.pi/agent/bin/pi-web.release`. ການລັນ `pi install npm:@ygncode/pi-web@beta` (ຫຼື `/pi-web update`) ໃນພາຍຫຼັງຈະນຳ binary ເວີຊັນ release ກັບຄືນມາ; ລັນ `make dev-install` ອີກຄັ້ງເພື່ອສະຫຼັບກັບມາໃຊ້ບິວຂອງທ່ານ.

## ໃບອະນຸຍາດ

[MIT](../../LICENSE). pi-web ແມ່ນໂຄງການຂອງຊຸມຊົນ ແລະ ບໍ່ໄດ້ຂຶ້ນກັບ pi.
