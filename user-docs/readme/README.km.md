<h1 align="center">pi-web (Remote Control Your Pi)</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dt/@ygncode/pi-web?label=downloads&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · **ភាសាខ្មែរ** · [ລາວ](README.lo.md)

</div>

<div align="center">

បញ្ជាភ្នាក់ងារសរសេរកូដ [pi](https://pi.dev) របស់អ្នកពីទូរសព្ទ ថេប្លេត ឬកុំព្យូទ័រយួរដៃ — ពីគ្រប់ទីកន្លែងលើបណ្ដាញរបស់អ្នក ឬពីចម្ងាយតាមរយៈ Tailscale។

វាជា PWA ពេញលេញ ដូច្នេះអ្នកអាចដំឡើង និងប្រើវាដូចកម្មវិធីដើមលើឧបករណ៍ណាក៏បាន។ សូមគិតថាវាជាកន្លែងធ្វើការ AI ផ្ទាល់ខ្លួនរបស់អ្នក — ដូច Cowork របស់ Claude ដែរ ប៉ុន្តែប្រើម៉ូដែលផ្សេងៗគ្នា — ជជែកជាមួយម៉ូដែលជាច្រើន សរសេរកូដពីទូរសព្ទ ឬប្រែក្លាយវាទៅជា[ជំនួយការផ្ទាល់ខ្លួន](../en/personal-assistant.md)ដែលរស់នៅលើម៉ាស៊ីនរបស់អ្នក។

កែវាតាមចិត្តអ្នក៖ ប្ដូររូបរាង និងពុម្ពអក្សរ ហើយប្រើវាជាភាសារបស់អ្នក — pi-web មានភាសាជាច្រើនស្រាប់ ហើយអ្នកអាចបន្ថែមភាសាផ្ទាល់ខ្លួនបាន។ មុខងារថ្មីៗជាច្រើនទៀតនឹងមកដល់ ប៉ុន្តែវានឹងមិនហើមធំឡើយ៖ អ្វីដែលអ្នកមិនត្រូវការ អាចបិទបាននៅក្នុងការកំណត់។

</div>

> [!WARNING]
> បច្ចុប្បន្ន pi-web ស្ថិតក្នុងដំណាក់កាល **beta**។ អ្វីៗនឹងផ្លាស់ប្ដូរ ហើយអាចខូច!

> [!TIP]
> ទើបមកដល់ថ្មីមែនទេ? **[អានការណែនាំសម្រាប់អ្នកប្រើ →](../en/README.md)** ដើម្បីស្វែងយល់ពេញលេញអំពីមុខងារ ជំហានដំឡើង និងគន្លឹះនានា។ ([ភាសាផ្សេងទៀត →](../README.md))

## រូបថតអេក្រង់

<div align="center">
  <img src="../assets/pi-web-desktop-screenshot.png" alt="Desktop" width="90%" /><br />
  <em>កុំព្យូទ័រ</em>
  <br /><br />
  <img src="../assets/pi-web-mobile-screenshot.png" alt="Mobile" width="90%" /><br />
  <em>ទូរសព្ទ</em>
</div>

## របៀបដែលផ្នែកនានាដំណើរការជាមួយគ្នា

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

- **pi** សរសេរការសន្ទនាជា JSONL ទៅក្នុង `~/.pi/agent/sessions/` ខណៈពេលវាធ្វើការ។
- **pi-web** ជាម៉ាស៊ីនមេ Go ដែលអានឯកសារទាំងនោះ បង្ហាញវានៅក្នុងកម្មវិធីរុករក និងផ្សាយបច្ចុប្បន្នភាពផ្ទាល់តាម SSE។
- worker **pi --mode rpc** ដោះស្រាយការជជែកដែលចាប់ផ្ដើមពីកម្មវិធីរុករក — មួយក្នុងមួយវគ្គ ហើយត្រូវបានបញ្ចប់បន្ទាប់ពីទំនេរ 10 នាទី។
- **fsnotify** តាមដានថតវគ្គ ដើម្បីឱ្យកម្មវិធីរុករកផ្ទុកឡើងវិញក្នុងរយៈពេលប៉ុន្មានមិល្លីវិនាទី នៅពេលមានលទ្ធផលថ្មី។
- **Tailscale Serve** ផ្សព្វផ្សាយម៉ាស៊ីនមេ localhost ជាចំណុចចូលប្រើ HTTPS លើ tailnet របស់អ្នក។

## ដំឡើង

```bash
pi install npm:@ygncode/pi-web@beta
```

រួចរាល់ហើយ — វាទាញយកប៊ីណារីដែលត្រូវនឹងម៉ាស៊ីនរបស់អ្នក រៀបចំការចាប់ផ្ដើមស្វ័យប្រវត្តិ និងចុះឈ្មោះពាក្យបញ្ជា `/web`, `/pi-web`, `/remote` និង `/refresh`។

ពេលដំឡើងរួច សូមបើក `http://127.0.0.1:31415` នៅក្នុងកម្មវិធីរុករករបស់អ្នក។ ពី pi សូមប្រើ `/web` ដើម្បីបើកវគ្គបច្ចុប្បន្ននៅក្នុងកម្មវិធីរុករកភ្លាមៗ។ ប្រសិនបើ Tailscale កំពុងដំណើរការលើម៉ាស៊ីនរបស់អ្នក pi-web នឹងផ្សព្វផ្សាយចំណុចចូលប្រើ HTTPS លើ tailnet របស់អ្នកដោយស្វ័យប្រវត្តិ — ប្រើ `/remote` ពី pi ដើម្បីទទួលបានកូដ QR និង URL សម្រាប់ឧបករណ៍ណាមួយលើ tailnet របស់អ្នក។

> **ការចូលប្រើពីចម្ងាយលើ macOS៖** ដំឡើង និងបើក Tailscale ដោយផ្ទាល់ យល់ព្រមលើសំណើសុំសិទ្ធិអ្នកគ្រប់គ្រង រួចចូលគណនី។ បន្ទាប់មកដំណើរការ `/pi-web restart` រួច `/remote`។

សម្រាប់ការដំឡើងដោយដៃ ការទាញយកប៊ីណារី ឬការ build ពីកូដប្រភព សូមមើល [user-docs/install.md](../en/install.md)។

## ម៉ាស៊ីនច្រើន

pi-web មួយក៏អាចប្រើវគ្គ pi លើម៉ាស៊ីនផ្សេងទៀតរបស់អ្នកតាមរយៈ Tailscale បានដែរ៖ បន្ថែមម៉ាស៊ីនទាំងនោះនៅក្រោម **Settings → Machines** រួចមើលគម្រោង និងវគ្គរបស់ម៉ាស៊ីនទាំងអស់នៅក្នុងរបារចំហៀងតែមួយ ឬជ្រើសរើសម៉ាស៊ីនមួយពីផ្នែកក្បាល។ សូមមើល[របៀបរៀបចំវា](../en/install.md#use-your-other-machines)។

> [!WARNING]
> អ្នកណាក៏ដោយដែលអាចប្រើ pi-web មួយ អាចដំណើរការពាក្យបញ្ជាលើគ្រប់ម៉ាស៊ីនដែលបានបន្ថែមទៅក្នុងវា។

## ការរួមបញ្ចូលជាមួយ Pi

បន្ទាប់ពី `pi install npm:@ygncode/pi-web@beta` អ្នកនឹងទទួលបាន៖

| ពាក្យបញ្ជា | មុខងារ |
|---------|--------------|
| `/web` | បើកវគ្គបច្ចុប្បន្ននៅក្នុងកម្មវិធីរុករករបស់អ្នក (ស្គាល់ SSH៖ រំលងកម្មវិធីរុករក ហើយបង្ហាញតែ URL) |
| `/pi-web` | បង្ហាញស្ថានភាព កំណែ ឬទីតាំងប៊ីណារី; ចាប់ផ្ដើម/បញ្ឈប់/ចាប់ផ្ដើមម៉ាស៊ីនមេឡើងវិញ; បង្ហាញ ឬកំណត់ថូខឹនចូលប្រើ; ធ្វើបច្ចុប្បន្នភាព (`/pi-web help` រាយពាក្យបញ្ជារង) |
| `/remote` | បង្ហាញកូដ QR និង URL សម្រាប់ការចូលប្រើពីចម្ងាយតាម Tailscale |
| `/refresh` | ទាញសារថ្មីដែលបានសរសេរពីកម្មវិធីរុករកពីចម្ងាយ ត្រឡប់មកក្នុងវគ្គ terminal វិញ |

**ការដាក់ចំណងជើងស្វ័យប្រវត្តិ**ដល់វគ្គមានភ្ជាប់មកក្នុង pi-web ផ្ទាល់ ហើយកំណត់រចនាសម្ព័ន្ធបាននៅទំព័រ `/settings`។ វា**បើកតាមលំនាំដើម** ហើយដាក់ឈ្មោះវគ្គដោយស្វ័យប្រវត្តិ។ អ្នកអាចជ្រើសរើស៖

- **ពេលណាត្រូវដាក់ចំណងជើង** — ម្ដងក្នុងមួយវគ្គ ឬរាល់ពេលមានសារថ្មី (លំនាំដើម)។
- **ម៉ូដែលដាក់ចំណងជើង** — តាមលំនាំដើម ប្រើ**វិធីសាស្ត្រវិភាគពាក្យដែលមានស្រាប់ (គ្មាន AI)** ដែលឥតគិតថ្លៃ និងរហ័សភ្លាមៗ ឬជ្រើសរើសម៉ូដែលមួយ (ឧ. ម៉ូដែលតូច/លឿន) សម្រាប់ចំណងជើងដែលឆ្លាតជាងមុន សរសេរដោយម៉ូដែល។

កញ្ចប់នេះក៏ដំឡើងប៊ីណារី pi-web ទៅ `~/.pi/agent/bin/pi-web` និងរៀបចំការចាប់ផ្ដើមស្វ័យប្រវត្តិពេលចូលប្រព័ន្ធផងដែរ។

## ចាប់ផ្ដើមស្វ័យប្រវត្តិពេលចូលប្រព័ន្ធ

ពាក្យបញ្ជា `pi install npm:@ygncode/pi-web@beta` រៀបចំវាដោយស្វ័យប្រវត្តិ៖

| ប្រព័ន្ធប្រតិបត្តិការ | យន្តការ |
|----|-----------|
| macOS | plist របស់ launchd នៅ `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | សេវាអ្នកប្រើ systemd នៅ `~/.config/systemd/user/pi-web.service` |
| Windows | ធាតុ Run-key ក្នុង `HKCU` ដែលបើកដំណើរការកម្មវិធីចាប់ផ្ដើមលាក់នៅក្នុង `~/.config/pi-web/` |

ដើម្បីកំណត់ថូខឹនសម្រាប់ការចូលប្រើពីចម្ងាយ សូមបង្កើត `~/.config/pi-web/env`៖

```
PI_WEB_TOKEN=your-token-here
```

សម្រាប់ព័ត៌មានលម្អិតបន្ថែម (ការរៀបចំដោយដៃ ច្រកផ្ទាល់ខ្លួន ការ bind ក្រៅពី loopback) សូមមើល [user-docs/install.md](../en/install.md)។

## ការអភិវឌ្ឍ

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### ដំណើរការ build ផ្ទាល់ខ្លួនរបស់អ្នក

ដើម្បីប្រើកូដចុងក្រោយបង្អស់មុនពេលវាត្រូវបានចេញផ្សាយ សូមដំណើរការ build នៃ checkout នេះជា pi-web ចម្បងរបស់អ្នក៖

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

វាប្រើសេវា ច្រក ថូខឹន និងទិន្នន័យដូចគ្នានឹងការដំឡើងធម្មតា ដូច្នេះ URL Tailscale របស់អ្នកនៅតែដំណើរការ។ កំណែបង្ហាញជា dev build (ឧទាហរណ៍ `v0.0.1-beta.40-3-gabc1234`) ហើយកម្មវិធីធ្វើបច្ចុប្បន្នភាពក្នុងកម្មវិធីមិនប៉ះពាល់ dev build ឡើយ។ `make dev-install` លើកដំបូងរក្សាទុកប៊ីណារីចេញផ្សាយជា `~/.pi/agent/bin/pi-web.release`។ ការដំណើរការ `pi install npm:@ygncode/pi-web@beta` (ឬ `/pi-web update`) នៅពេលក្រោយ នឹងដាក់ប៊ីណារីចេញផ្សាយមកវិញ; សូមដំណើរការ `make dev-install` ម្ដងទៀត ដើម្បីប្ដូរត្រឡប់ទៅ build របស់អ្នកវិញ។
