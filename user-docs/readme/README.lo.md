<h1 align="center">pi-web</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dw/@ygncode/pi-web?label=downloads/wk&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · **ລາວ**

</div>

pi-web ແມ່ນໜ້າເວັບສຳລັບ [pi](https://pi.dev), coding agent ແບບ open-source. ມັນເຮັດວຽກຢູ່ໃນຄອມພິວເຕີຂອງທ່ານ ຄຽງຂ້າງກັບ pi. ທ່ານສາມາດອ່ານ, ສືບຕໍ່ ແລະ ເລີ່ມ session ຂອງ pi ໄດ້ໃນບຣາວເຊີ, ໃນໂທລະສັບ ຫຼື ໃນຄອມພິວເຕີເຄື່ອງອື່ນ.

<a href="https://ygncode.github.io/pi-web/">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../assets/media/run-readme-light.webp" />
    <img src="../assets/media/run-readme-dark.webp" width="100%" alt="A message is sent in pi-web, and the steps of the answer appear one by one in a panel on the right" />
  </picture>
</a>

**[ເວັບໄຊ](https://ygncode.github.io/pi-web/)** · **[ເອກະສານ](https://ygncode.github.io/pi-web/guide)** · **[ກຸ່ມ Telegram](https://t.me/+NJvFOTTa0wNjNTc9)**

> [!WARNING]
> pi-web ຍັງຢູ່ໃນຂັ້ນ **beta**. ສິ່ງຕ່າງໆອາດປ່ຽນແປງ ແລະ ບາງຄັ້ງອາດໃຊ້ງານບໍ່ໄດ້.

## ການຕິດຕັ້ງ

ໃນ macOS ແລະ Linux, ໃຫ້ພິມໃນ terminal:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

ໃນ Windows, ໃຫ້ພິມໃນ PowerShell:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

ຖ້າຍັງບໍ່ມີ [pi](https://pi.dev), ມັນຈະຖາມເພື່ອຕິດຕັ້ງໃຫ້. pi-web ຈະເລີ່ມເຮັດວຽກ ແລະ ເລີ່ມໃໝ່ທຸກຄັ້ງທີ່ທ່ານເຂົ້າສູ່ລະບົບ.

ຖ້າທ່ານມີ pi ຢູ່ແລ້ວ, `pi install npm:@ygncode/pi-web@beta` ກໍໃຫ້ຜົນຄືກັນ. **ຖ້າໃຊ້ npm 12,** ໃຫ້ເປີດ pi ແລ້ວພິມ `/pi-web install` ໜຶ່ງຄັ້ງ. ກວດສອບເວີຊັນດ້ວຍ `npm -v`. [ຍ້ອນຫຍັງ](../en/install.md#with-npm-12)

ເປີດ `http://127.0.0.1:31415` ຫຼື ພິມ `/web` ໃນ pi. ໃຊ້ໄດ້ໃນ macOS, Linux ແລະ Windows. [ວິທີຕິດຕັ້ງແບບອື່ນ](../en/install.md)

**ໃນໂທລະສັບຂອງທ່ານ:** ເຊື່ອມຕໍ່ທັງສອງອຸປະກອນເຂົ້າກັບ [Tailscale](https://tailscale.com), ພິມ `/remote` ໃນ pi ແລ້ວສະແກນລະຫັດ. [ຂັ້ນຕອນລະອຽດ](../en/phone.md)

> [!CAUTION]
> ໃຜກໍຕາມທີ່ເປີດ pi-web ຂອງທ່ານໄດ້ ກໍສາມາດສັ່ງຄຳສັ່ງໃນຄອມພິວເຕີຂອງທ່ານໄດ້. ຕາມຄ່າເລີ່ມຕົ້ນ ມີແຕ່ຄອມພິວເຕີເຄື່ອງນັ້ນເອງທີ່ເປີດໄດ້. [ອ່ານກ່ຽວກັບຄວາມປອດໄພ](../en/security.md) ກ່ອນທີ່ຈະປ່ຽນຄ່ານີ້.

## ມັນເຮັດຫຍັງໄດ້

- **[ສະແດງຄຳຕອບກ່ອນ.](../en/follow-work.md)** ການເຮັດວຽກແຕ່ລະຮອບຂອງ agent ຈະສະແດງເປັນແຖວດຽວ. ເປີດເບິ່ງເພື່ອເຫັນທຸກຄຳສັ່ງ, ການແກ້ໄຂ ແລະ ຄວາມຄິດ.
- **[ໃຊ້ໄດ້ໃນໂທລະສັບ.](../en/phone.md)** ເພີ່ມໃສ່ໜ້າຈໍຫຼັກ ແລ້ວຮັບການແຈ້ງເຕືອນເມື່ອ pi ເຮັດວຽກແລ້ວ, ຈາກເຄື່ອງໃດກໍໄດ້ຂອງທ່ານ.
- **[ໃຫ້ທ່ານປ່ຽນທິດທາງໄດ້.](../en/chat.md)** ຕໍ່ຄິວຂໍ້ຄວາມຖັດໄປ ຫຼື ຊີ້ນຳໃນຂະນະທີ່ pi ກຳລັງເຮັດວຽກ. ເພີ່ມຮູບພາບ ແລະ ໄຟລ໌ ຫຼື ສັ່ງຄຳສັ່ງດ້ວຍ `!`.
- **[ກວດທານໂຄດ.](../en/review-changes.md)** ອ່ານ diff ເທື່ອລະໄຟລ໌ ແລະ ໃຫ້ໂມເດວອະທິບາຍ. ຂຽນຄຳເຫັນໃສ່ແຕ່ລະແຖວ, ສົ່ງຜົນກວດທານໃຫ້ pi, ຈາກນັ້ນ commit ແລະ ເປີດ pull request. ອ່ານໄຟລ໌ອື່ນໆຂອງໂປຣເຈັກໄດ້ [ຢູ່ຂ້າງແຊັດ](../en/follow-work.md#look-through-the-files-of-a-project).
- **[ມີ terminal.](../en/browser-terminal.md)** ເປີດ shell ໃນໂຟນເດີຂອງ session, ເຮັດໄດ້ໃນໂທລະສັບຄືກັນ.
- **[ສະແດງແອັບຂອງທ່ານ.](../en/preview.md)** ເປີດ dev server ໃນຄອມພິວເຕີຂອງທ່ານຈາກອຸປະກອນໃດກໍໄດ້ຂອງທ່ານ.
- **[ເຊື່ອມຕໍ່ຄອມພິວເຕີຂອງທ່ານ.](../en/machines.md)** session ຂອງທຸກເຄື່ອງຢູ່ໃນແຖບຂ້າງດຽວ.
- **[ໃຫ້ session ໜຶ່ງຈັດການ session ອື່ນ.](../en/manage-sessions.md)** ມອບຫຼາຍວຽກໃຫ້ມັນ. ມັນຈະເລີ່ມ session ສຳລັບແຕ່ລະວຽກ, ກວດຜົນງານ ແລະ ລາຍງານໃຫ້ທ່ານ.
- **[ເຮັດວຽກຕາມກຳນົດເວລາ.](../en/schedules.md)** ສົ່ງ prompt ທຸກເຊົ້າ ຫຼື ຕາມ cron expression.
- **[ໃຊ້ session ຮ່ວມກັບ terminal.](../en/terminal.md)** ເລີ່ມຢູ່ບ່ອນໜຶ່ງ, ສືບຕໍ່ຢູ່ອີກບ່ອນໜຶ່ງ.
- **[ຮັບຄຳສັ່ງຈາກ pi.](../en/pi-web-ctl.md)** "ເລີ່ມ session ໃນ ~/blog", "ປ່ຽນເປັນໂໝດມືດ": ພຽງແຕ່ບອກ.
- **[ປັບໜ້າຕາໄດ້ຕາມໃຈ.](../en/customize.md)** ທີມຂອງທ່ານເອງ, ຟອນ ແລະ 14 ພາສາ.

## ພາບໜ້າຈໍ

ບາງຮູບມາຈາກເວີຊັນກ່ອນ ແລະ ຍັງສະແດງ **Schedules** ຢູ່ເທິງສຸດຂອງໜ້າ. ປັດຈຸບັນມັນຢູ່ໃນເມນູ session (**⋯**).

| ທຸກເຄື່ອງໃນແຖບຂ້າງດຽວ | ໄຟລ໌ທີ່ pi ສ້າງ |
|---|---|
| ![ໂປຣເຈັກຂອງສອງເຄື່ອງໃນແຖບຂ້າງດຽວ](../assets/media/machines-dark.webp) | ![ຕົວຢ່າງໜ້າ HTML ທີ່ pi ສ້າງ](../assets/media/artifacts-light.webp) |

![ສາມກຳນົດເວລາ ພ້ອມການເຮັດວຽກຮອບຖັດໄປ](../assets/media/schedules-light.webp)

![pi-web ໃນໂທລະສັບ: ແຊັດ, ຂັ້ນຕອນການເຮັດວຽກໜຶ່ງຮອບ ແລະ ລາຍຊື່ໂປຣເຈັກ](../assets/pi-web-mobile-screenshot.png)

## ຄຳສັ່ງໃນ pi

| ຄຳສັ່ງ | ໜ້າທີ່ |
|---|---|
| `/web` | ເປີດ session ປັດຈຸບັນໃນບຣາວເຊີ |
| `/remote` | ສະແດງລະຫັດເພື່ອເປີດໃນໂທລະສັບຂອງທ່ານ |
| `/pi-web` | ສະແດງສະຖານະ. `/pi-web help` ສະແດງລາຍຊື່ຄຳສັ່ງຍ່ອຍ: start, stop, restart, install, update, uninstall, token ແລະ ອື່ນໆ |
| `/refresh` | ໂຫຼດຂໍ້ຄວາມຈາກບຣາວເຊີເຂົ້າໄປໃນ session ຂອງ terminal |

## ມັນເຮັດວຽກແນວໃດ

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

- **pi** ບັນທຶກແຕ່ລະ session ລົງໄຟລ໌ໃນ `~/.pi/agent/sessions/`. pi-web ອ່ານໄຟລ໌ດຽວກັນ, ດັ່ງນັ້ນ terminal ແລະ ບຣາວເຊີຈຶ່ງສະແດງ session ດຽວກັນ.
- ສຳລັບແຕ່ລະ session ທີ່ທ່ານແຊັດໃນບຣາວເຊີ, pi-web ຈະເລີ່ມໂປຣເຊສ **`pi --mode rpc`**. ໂປຣເຊສທີ່ບໍ່ໄດ້ໃຊ້ງານຈະປິດຫຼັງຈາກ 10 ນາທີ.
- **Tailscale Serve** ໃຫ້ທີ່ຢູ່ HTTPS ແກ່ pi-web ເຊິ່ງມີແຕ່ອຸປະກອນຂອງທ່ານເອງທີ່ເປີດໄດ້.

[ສະຖາປັດຕະຍະກຳ](../../docs/architecture/README.md) · [ການຕັ້ງຄ່າ](../en/configuration.md)

## ການຊ່ວຍເຫຼືອ

ເລີ່ມຈາກ [ການແກ້ໄຂບັນຫາ](../en/troubleshooting.md). ສອບຖາມໃນ [ກຸ່ມ Telegram](https://t.me/+NJvFOTTa0wNjNTc9) ຫຼື [ເປີດ issue](https://github.com/ygncode/pi-web/issues).

ຖ້າ pi-web ມີປະໂຫຍດຕໍ່ທ່ານ, ການກົດດາວຈະຊ່ວຍໃຫ້ຄົນອື່ນພົບເຫັນມັນ, ແລະ [ການເປັນຜູ້ສະໜັບສະໜູນ](https://github.com/sponsors/setkyar) ຫຼື [ກາເຟຈັກຈອກ](https://buymeacoffee.com/setkyar) ຈະຊ່ວຍໃຫ້ໂຄງການດຳເນີນຕໍ່ໄປໄດ້.

## ການພັດທະນາ

pi-web ຍັງຢູ່ໃນໄລຍະເລີ່ມຕົ້ນ. ກະລຸນາ [ເປີດ issue](../../CONTRIBUTING.md) ກ່ອນທີ່ຈະຂຽນໂຄດ.

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### ໃຊ້ build ຂອງທ່ານເອງ

ເພື່ອໃຊ້ໂຄດຫຼ້າສຸດກ່ອນທີ່ຈະປ່ອຍອອກມາ, ໃຫ້ໃຊ້ build ຈາກ checkout ນີ້ເປັນ pi-web ຫຼັກຂອງທ່ານ:

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

ມັນໃຊ້ service, port, token ແລະ ຂໍ້ມູນດຽວກັນກັບການຕິດຕັ້ງປົກກະຕິ, ດັ່ງນັ້ນ URL Tailscale ຂອງທ່ານຈຶ່ງຍັງໃຊ້ໄດ້. ເວີຊັນຈະສະແດງເປັນ dev build (ຕົວຢ່າງ `v0.0.1-beta.40-3-gabc1234`), ແລະ ຕົວອັບເດດໃນແອັບຈະບໍ່ແຕະຕ້ອງ dev build. `make dev-install` ຄັ້ງທຳອິດຈະເກັບ binary ຂອງ release ໄວ້ເປັນ `~/.pi/agent/bin/pi-web.release`. ຖ້າພາຍຫຼັງທ່ານສັ່ງ `pi install npm:@ygncode/pi-web@beta` (ຫຼື `/pi-web update`), binary ຂອງ release ຈະຖືກນຳກັບຄືນມາ; ໃຫ້ສັ່ງ `make dev-install` ອີກຄັ້ງເພື່ອສະຫຼັບກັບໄປໃຊ້ build ຂອງທ່ານ.

## ໃບອະນຸຍາດ

[MIT](../../LICENSE). pi-web ເປັນໂຄງການຂອງຊຸມຊົນ ແລະ ບໍ່ມີສ່ວນກ່ຽວຂ້ອງກັບ pi.
