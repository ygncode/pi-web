<h1 align="center">pi-web</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dw/@ygncode/pi-web?label=downloads/wk&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · **ລາວ**

</div>

pi-web ແມ່ນໜ້າເວັບສຳລັບໃຊ້ [pi](https://pi.dev) ເຊິ່ງເປັນ coding agent ແບບ open-source. ມັນເຮັດວຽກຢູ່ໃນຄອມພິວເຕີຂອງທ່ານ ຄຽງຄູ່ກັບ pi. ທ່ານສາມາດອ່ານ, ສືບຕໍ່ ແລະ ເລີ່ມ session ຂອງ pi ໄດ້ໃນບຣາວເຊີ, ໃນໂທລະສັບ ຫຼື ໃນຄອມພິວເຕີເຄື່ອງອື່ນ.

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

ຖ້າຍັງບໍ່ມີ [pi](https://pi.dev), ມັນຈະຖາມເພື່ອຕິດຕັ້ງໃຫ້. pi-web ຈະເລີ່ມເຮັດວຽກ ແລະ ຈະເລີ່ມໃໝ່ທຸກຄັ້ງທີ່ທ່ານເຂົ້າສູ່ລະບົບ.

ຖ້າທ່ານມີ pi ຢູ່ແລ້ວ, `pi install npm:@ygncode/pi-web@beta` ກໍໃຫ້ຜົນຄືກັນ. **ຖ້າໃຊ້ npm 12,** ໃຫ້ເປີດ pi ແລ້ວພິມ `/pi-web install` ໜຶ່ງຄັ້ງ. ກວດເບິ່ງເວີຊັນດ້ວຍ `npm -v`. [ເປັນຫຍັງ](../en/install.md#with-npm-12)

ເປີດ `http://127.0.0.1:31415` ຫຼື ພິມ `/web` ໃນ pi. ໃຊ້ໄດ້ໃນ macOS, Linux ແລະ Windows. [ວິທີຕິດຕັ້ງແບບອື່ນ](../en/install.md)

**ໃນໂທລະສັບຂອງທ່ານ:** ເຊື່ອມຕໍ່ອຸປະກອນທັງສອງເຂົ້າກັບ [Tailscale](https://tailscale.com), ພິມ `/remote` ໃນ pi ແລ້ວສະແກນໂຄດ. [ຂັ້ນຕອນລະອຽດ](../en/phone.md)

> [!CAUTION]
> ໃຜກໍຕາມທີ່ເປີດ pi-web ຂອງທ່ານໄດ້ ກໍສາມາດສັ່ງຄຳສັ່ງໃນຄອມພິວເຕີຂອງທ່ານໄດ້. ຕາມຄ່າເລີ່ມຕົ້ນ ມີພຽງຄອມພິວເຕີເຄື່ອງນັ້ນເອງທີ່ເປີດໄດ້. [ອ່ານກ່ຽວກັບຄວາມປອດໄພ](../en/security.md) ກ່ອນທີ່ທ່ານຈະປ່ຽນຄ່ານີ້.

## ມັນເຮັດຫຍັງໄດ້ແດ່

- **[ສະແດງຄຳຕອບກ່ອນ.](../en/follow-work.md)** ການເຮັດວຽກແຕ່ລະຮອບຂອງ agent ຈະສະແດງເປັນແຖວດຽວ. ເປີດເບິ່ງເພື່ອເຫັນທຸກຄຳສັ່ງ, ການແກ້ໄຂ ແລະ ຄວາມຄິດ.
- **[ໃຊ້ໄດ້ໃນໂທລະສັບຂອງທ່ານ.](../en/phone.md)** ເພີ່ມໃສ່ໜ້າຈໍຫຼັກ ແລ້ວຮັບການແຈ້ງເຕືອນເມື່ອ pi ເຮັດວຽກສຳເລັດ ໃນເຄື່ອງໃດກໍໄດ້ຂອງທ່ານ.
- **[ໃຫ້ທ່ານປ່ຽນທິດທາງໄດ້.](../en/chat.md)** ຈັດຄິວຂໍ້ຄວາມຕໍ່ໄປ ຫຼື ຊີ້ນຳໃນຂະນະທີ່ pi ກຳລັງເຮັດວຽກ. ເພີ່ມຮູບພາບ ແລະ ໄຟລ໌ ຫຼື ສັ່ງຄຳສັ່ງດ້ວຍ `!`.
- **[ກວດທານໂຄດ.](../en/review-changes.md)** ອ່ານ diff ເທື່ອລະໄຟລ໌ ແລະ ໃຫ້ model ອະທິບາຍ. ໃສ່ຄຳເຫັນໃນແຕ່ລະແຖວ, ສົ່ງຜົນການກວດທານໃຫ້ pi, ຈາກນັ້ນ commit ແລະ ເປີດ pull request. ອ່ານໄຟລ໌ອື່ນຂອງໂປຣເຈັກໄດ້ [ຢູ່ຂ້າງໆແຊັດ](../en/follow-work.md#look-through-the-files-of-a-project).
- **[ມີ terminal.](../en/browser-terminal.md)** ເປີດ shell ໃນໂຟນເດີຂອງ session, ເຮັດໃນໂທລະສັບກໍໄດ້.
- **[ສະແດງແອັບຂອງທ່ານ.](../en/preview.md)** ເປີດ dev server ທີ່ຢູ່ໃນຄອມພິວເຕີຂອງທ່ານ ຈາກອຸປະກອນໃດກໍໄດ້ຂອງທ່ານ.
- **[ເຊື່ອມຕໍ່ຄອມພິວເຕີຂອງທ່ານ.](../en/machines.md)** ລວມ session ຈາກທຸກເຄື່ອງຂອງທ່ານໄວ້ໃນແຖບຂ້າງດຽວ.
- **[ໃຫ້ session ໜຶ່ງຈັດການ session ອື່ນໆ.](../en/manage-sessions.md)** ມອບວຽກໃຫ້ມັນຫຼາຍຢ່າງ. ມັນຈະເລີ່ມ session ສຳລັບແຕ່ລະວຽກ, ກວດຜົນງານ ແລ້ວລາຍງານໃຫ້ທ່ານ.
- **[ເຮັດວຽກຕາມກຳນົດເວລາ.](../en/schedules.md)** ສົ່ງ prompt ທຸກໆເຊົ້າ ຫຼື ຕາມ cron expression.
- **[ໃຊ້ session ຮ່ວມກັບ terminal.](../en/terminal.md)** ເລີ່ມຢູ່ບ່ອນໜຶ່ງ ແລ້ວສືບຕໍ່ຢູ່ອີກບ່ອນໜຶ່ງ.
- **[ຮັບຄຳສັ່ງຈາກ pi.](../en/pi-web-ctl.md)** "ເລີ່ມ session ໃນ ~/blog", "ປ່ຽນເປັນໂໝດມືດ": ພຽງແຕ່ບອກມັນ.
- **[ປັບໜ້າຕາໄດ້ຕາມໃຈທ່ານ.](../en/customize.md)** ສ້າງທີມຂອງທ່ານເອງ, ເລືອກຟອນ ແລະ ມີ 14 ພາສາ.

## ພາບໜ້າຈໍ

| ທຸກເຄື່ອງໃນແຖບຂ້າງດຽວ | ໄຟລ໌ທີ່ pi ສ້າງ |
|---|---|
| ![The projects of two machines in one sidebar](../assets/media/machines-dark.webp) | ![The preview of an HTML page that pi made](../assets/media/artifacts-light.webp) |

![Three schedules with their next run](../assets/media/schedules-light.webp)

![pi-web on a phone: a chat, the steps of a run, and the list of projects](../assets/pi-web-mobile-screenshot.png)

## ຄຳສັ່ງໃນ pi

| ຄຳສັ່ງ | ມັນເຮັດຫຍັງ |
|---|---|
| `/web` | ເປີດ session ປັດຈຸບັນໃນບຣາວເຊີ |
| `/remote` | ສະແດງໂຄດເພື່ອເປີດໃນໂທລະສັບຂອງທ່ານ |
| `/pi-web` | ສະແດງສະຖານະ. `/pi-web help` ຈະສະແດງລາຍການຄຳສັ່ງຍ່ອຍ: start, stop, restart, install, update, uninstall, token ແລະ ອື່ນໆ |
| `/refresh` | ໂຫຼດຂໍ້ຄວາມຈາກບຣາວເຊີເຂົ້າໃນ session ຂອງ terminal |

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

- **pi** ບັນທຶກແຕ່ລະ session ລົງໃນໄຟລ໌ຢູ່ `~/.pi/agent/sessions/`. pi-web ອ່ານໄຟລ໌ດຽວກັນ, ດັ່ງນັ້ນ terminal ແລະ ບຣາວເຊີຈຶ່ງສະແດງ session ຊຸດດຽວກັນ.
- ສຳລັບແຕ່ລະ session ທີ່ທ່ານແຊັດໃນບຣາວເຊີ, pi-web ຈະເລີ່ມ process **`pi --mode rpc`**. process ທີ່ບໍ່ມີການໃຊ້ງານຈະປິດຕົວລົງຫຼັງຈາກ 10 ນາທີ.
- **Tailscale Serve** ໃຫ້ທີ່ຢູ່ HTTPS ແກ່ pi-web ເຊິ່ງມີພຽງອຸປະກອນຂອງທ່ານເອງເທົ່ານັ້ນທີ່ເປີດໄດ້.

[ສະຖາປັດຕະຍະກຳ](../../docs/architecture/README.md) · [ການຕັ້ງຄ່າ](../en/configuration.md)

## ການຊ່ວຍເຫຼືອ

ເລີ່ມຈາກ [ການແກ້ໄຂບັນຫາ](../en/troubleshooting.md). ສອບຖາມໃນ [ກຸ່ມ Telegram](https://t.me/+NJvFOTTa0wNjNTc9) ຫຼື [ເປີດ issue](https://github.com/ygncode/pi-web/issues).

ຖ້າ pi-web ມີປະໂຫຍດຕໍ່ທ່ານ, ການກົດດາວຈະຊ່ວຍໃຫ້ຄົນອື່ນພົບເຫັນມັນ, ສ່ວນ [ການເປັນຜູ້ສະໜັບສະໜູນ](https://github.com/sponsors/setkyar) ຫຼື [ກາເຟຈັກຈອກ](https://buymeacoffee.com/setkyar) ຈະຊ່ວຍໃຫ້ໂປຣເຈັກນີ້ດຳເນີນຕໍ່ໄປໄດ້.

## ການພັດທະນາ

pi-web ຍັງຢູ່ໃນໄລຍະເລີ່ມຕົ້ນ. ກະລຸນາ [ເປີດ issue](../../CONTRIBUTING.md) ກ່ອນທີ່ທ່ານຈະຂຽນໂຄດ.

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### ໃຊ້ build ຂອງທ່ານເອງ

ເພື່ອໃຊ້ໂຄດຫຼ້າສຸດກ່ອນທີ່ມັນຈະຖືກປ່ອຍອອກມາ, ໃຫ້ໃຊ້ build ຈາກ checkout ນີ້ເປັນ pi-web ຫຼັກຂອງທ່ານ:

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

ມັນໃຊ້ service, port, token ແລະ ຂໍ້ມູນດຽວກັນກັບການຕິດຕັ້ງແບບປົກກະຕິ, ດັ່ງນັ້ນ URL Tailscale ຂອງທ່ານຍັງໃຊ້ໄດ້ຄືເກົ່າ. ເວີຊັນຈະສະແດງເປັນ dev build (ຕົວຢ່າງ `v0.0.1-beta.40-3-gabc1234`), ແລະ ຕົວອັບເດດໃນແອັບຈະບໍ່ແຕະຕ້ອງ dev build. ການໃຊ້ `make dev-install` ຄັ້ງທຳອິດຈະເກັບ binary ຂອງ release ໄວ້ເປັນ `~/.pi/agent/bin/pi-web.release`. ຖ້າຫຼັງຈາກນັ້ນທ່ານໃຊ້ `pi install npm:@ygncode/pi-web@beta` (ຫຼື `/pi-web update`), binary ຂອງ release ຈະຖືກນຳກັບມາໃສ່; ໃຫ້ໃຊ້ `make dev-install` ອີກຄັ້ງເພື່ອສະຫຼັບກັບໄປໃຊ້ build ຂອງທ່ານ.

## ສັນຍາອະນຸຍາດ

[MIT](../../LICENSE). pi-web ເປັນໂປຣເຈັກຂອງຊຸມຊົນ ແລະ ບໍ່ມີສ່ວນກ່ຽວຂ້ອງກັບ pi.
