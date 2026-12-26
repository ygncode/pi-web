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

បញ្ជា [pi](https://pi.dev) coding agent របស់អ្នកពីទូរសព្ទ ថេប្លេត ឬកុំព្យូទ័រយួរដៃ — ពីគ្រប់ទីកន្លែងក្នុងបណ្ដាញរបស់អ្នក ឬពីចម្ងាយតាមរយៈ Tailscale។

វាជា PWA ពេញលេញ ដូច្នេះអ្នកអាចដំឡើងវា ហើយប្រើវាដូចកម្មវិធីដើមនៅលើឧបករណ៍ណាក៏បាន។ ចាត់ទុកវាជាកន្លែងធ្វើការ AI ផ្ទាល់ខ្លួនរបស់អ្នក — ដូច Cowork របស់ Claude ដែរ ប៉ុន្តែប្រើម៉ូដែលផ្សេងៗគ្នាបាន — ជជែកជាមួយម៉ូដែលជាច្រើន សរសេរកូដពីទូរសព្ទ ឬប្រែក្លាយវាទៅជា[ជំនួយការផ្ទាល់ខ្លួន](../en/personal-assistant.md)ដែលស្ថិតនៅលើម៉ាស៊ីនរបស់អ្នក។

កែវាតាមចិត្តអ្នក៖ ប្ដូររូបរាង និងពុម្ពអក្សរ ហើយប្រើវាជាភាសារបស់អ្នក — pi-web មានភាសាជាច្រើនភ្ជាប់មកជាមួយ ហើយអ្នកអាចបន្ថែមភាសាផ្ទាល់ខ្លួនបាន។ មុខងារថ្មីៗនឹងមានបន្ថែមទៀត ប៉ុន្តែវានឹងមិនធ្វើឱ្យកម្មវិធីធំស្មុគស្មាញឡើយ៖ អ្វីដែលអ្នកមិនត្រូវការ អាចបិទបាននៅក្នុងការកំណត់។

</div>

> [!WARNING]
> បច្ចុប្បន្ន pi-web ស្ថិតក្នុងដំណាក់កាល **beta**។ អ្វីៗនឹងផ្លាស់ប្ដូរ ហើយអាចខូចដំណើរការ!

> [!TIP]
> ទើបមកដល់ថ្មីមែនទេ? **[អានមគ្គុទ្ទេសក៍អ្នកប្រើ →](../en/README.md)** ដើម្បីស្វែងយល់ពេញលេញអំពីមុខងារ ជំហានដំឡើង និងគន្លឹះនានា។ ([ភាសាផ្សេងទៀត →](../README.md))

## រូបថតអេក្រង់

<div align="center">
  <img src="../assets/pi-web-desktop-screenshot.png" alt="Desktop" width="90%" /><br />
  <em>កុំព្យូទ័រ</em>
  <br /><br />
  <img src="../assets/pi-web-mobile-screenshot.png" alt="Mobile" width="90%" /><br />
  <em>ទូរសព្ទ</em>
</div>

## របៀបដែលផ្នែកនីមួយៗដំណើរការជាមួយគ្នា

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

- **pi** សរសេរការសន្ទនាជា JSONL ទៅក្នុង `~/.pi/agent/sessions/` ខណៈពេលវាកំពុងធ្វើការ។
- **pi-web** គឺជាម៉ាស៊ីនមេ Go ដែលអានឯកសារទាំងនោះ បង្ហាញវានៅក្នុងកម្មវិធីរុករក និងផ្សាយបច្ចុប្បន្នភាពផ្ទាល់តាមរយៈ SSE។
- worker **pi --mode rpc** ទទួលបន្ទុកការជជែកដែលចាប់ផ្ដើមពីកម្មវិធីរុករក — មួយសម្រាប់សម័យនីមួយៗ ហើយត្រូវបានបិទបន្ទាប់ពីទំនេរ 10 នាទី។
- **fsnotify** តាមដានថតសម័យ ដើម្បីឱ្យកម្មវិធីរុករកផ្ទុកឡើងវិញក្នុងរយៈពេលប៉ុន្មានមិល្លីវិនាទី បន្ទាប់ពីមានលទ្ធផលថ្មី។
- **Tailscale Serve** ផ្សព្វផ្សាយម៉ាស៊ីនមេ localhost ជា HTTPS endpoint នៅលើ tailnet របស់អ្នក។

## ការដំឡើង

```bash
pi install npm:@ygncode/pi-web@beta
```

រួចរាល់ហើយ — វាទាញយក binary ដែលត្រូវនឹងម៉ាស៊ីនរបស់អ្នក រៀបចំការចាប់ផ្ដើមស្វ័យប្រវត្តិ និងចុះឈ្មោះពាក្យបញ្ជា `/web`, `/pi-web`, `/remote` និង `/refresh`។

ពេលដំឡើងរួច សូមបើក `http://127.0.0.1:31415` ក្នុងកម្មវិធីរុករករបស់អ្នក។ ពី pi សូមប្រើ `/web` ដើម្បីបើកសម័យបច្ចុប្បន្នក្នុងកម្មវិធីរុករកភ្លាមៗ។ ប្រសិនបើ Tailscale កំពុងដំណើរការលើម៉ាស៊ីនរបស់អ្នក pi-web នឹងផ្សព្វផ្សាយ HTTPS endpoint នៅលើ tailnet របស់អ្នកដោយស្វ័យប្រវត្តិ — ប្រើ `/remote` ពី pi ដើម្បីទទួលបានកូដ QR និង URL សម្រាប់ឧបករណ៍ណាមួយនៅលើ tailnet របស់អ្នក។

> **ការចូលប្រើពីចម្ងាយលើ macOS៖** ដំឡើង និងបើក Tailscale ដោយផ្ទាល់ យល់ព្រមលើសំណើសុំសិទ្ធិអ្នកគ្រប់គ្រង រួចចូលគណនី។ បន្ទាប់មកដំណើរការ `/pi-web restart` រួច `/remote`។

សម្រាប់ការដំឡើងដោយដៃ ការទាញយក binary ឬការ build ពីកូដប្រភព សូមមើល [user-docs/install.md](../en/install.md)។

## ម៉ាស៊ីនច្រើន

pi-web មួយក៏អាចប្រើសម័យ pi នៅលើម៉ាស៊ីនផ្សេងទៀតរបស់អ្នកតាមរយៈ Tailscale បានដែរ៖ បន្ថែមម៉ាស៊ីនទាំងនោះនៅក្រោម **ការកំណត់ → ម៉ាស៊ីន** រួចមើលគម្រោង និងសម័យរបស់ម៉ាស៊ីនទាំងអស់ក្នុងរបារចំហៀងតែមួយ ឬជ្រើសរើសម៉ាស៊ីនមួយពីផ្នែកក្បាល។ **ការកំណត់** នៅលើ pi-web នោះគ្រប់គ្រងម៉ាស៊ីនទាំងអស់។ សូមមើល[របៀបរៀបចំវា](../en/install.md#use-your-other-machines)។

> [!WARNING]
> អ្នកណាក៏ដោយដែលអាចប្រើ pi-web មួយ អាចដំណើរការពាក្យបញ្ជានៅលើគ្រប់ម៉ាស៊ីនដែលបានបន្ថែមទៅក្នុងវា។

## ការរួមបញ្ចូលជាមួយ Pi

បន្ទាប់ពី `pi install npm:@ygncode/pi-web@beta` អ្នកនឹងទទួលបាន៖

| ពាក្យបញ្ជា | អ្វីដែលវាធ្វើ |
|---------|--------------|
| `/web` | បើកសម័យបច្ចុប្បន្នក្នុងកម្មវិធីរុករករបស់អ្នក (ស្គាល់ SSH៖ រំលងការបើកកម្មវិធីរុករក ហើយបង្ហាញតែ URL) |
| `/pi-web` | បង្ហាញស្ថានភាព កំណែ ឬទីតាំង binary; ចាប់ផ្ដើម/បញ្ឈប់/ចាប់ផ្ដើមម៉ាស៊ីនមេឡើងវិញ; បង្ហាញ ឬកំណត់ access token; ធ្វើបច្ចុប្បន្នភាព (`/pi-web help` រាយពាក្យបញ្ជារង) |
| `/remote` | បង្ហាញកូដ QR និង URL សម្រាប់ការចូលប្រើពីចម្ងាយតាមរយៈ Tailscale |
| `/refresh` | ទាញសារថ្មីៗដែលបានសរសេរពីកម្មវិធីរុករកពីចម្ងាយ ត្រឡប់មកក្នុងសម័យ terminal វិញ |

**ការដាក់ចំណងជើងស្វ័យប្រវត្តិ**សម្រាប់សម័យ មានស្រាប់នៅក្នុង pi-web ហើយកំណត់រចនាសម្ព័ន្ធបាននៅលើទំព័រ `/settings`។ វា**បើកតាមលំនាំដើម** ហើយដាក់ឈ្មោះសម័យដោយស្វ័យប្រវត្តិ។ អ្នកអាចជ្រើសរើស៖

- **ពេលណាត្រូវដាក់ចំណងជើង** — ម្ដងក្នុងមួយសម័យ ឬរាល់ពេលមានសារថ្មី (លំនាំដើម)។
- **ម៉ូដែលដាក់ចំណងជើង** — តាមលំនាំដើមប្រើ**វិធីវិភាគពាក្យដែលមានស្រាប់ (គ្មាន AI)** ដែលឥតគិតថ្លៃ និងរហ័សភ្លាមៗ ឬជ្រើសរើសម៉ូដែលមួយ (ឧ. ម៉ូដែលតូច/លឿន) ដើម្បីបានចំណងជើងឆ្លាតវៃជាងមុនដែលសរសេរដោយម៉ូដែល។

កញ្ចប់នេះក៏ដំឡើង binary របស់ pi-web ទៅ `~/.pi/agent/bin/pi-web` និងរៀបចំការចាប់ផ្ដើមស្វ័យប្រវត្តិពេលចូលគណនីផងដែរ។

## ចាប់ផ្ដើមស្វ័យប្រវត្តិពេលចូលគណនី

ពាក្យបញ្ជា `pi install npm:@ygncode/pi-web@beta` រៀបចំវាដោយស្វ័យប្រវត្តិ៖

| ប្រព័ន្ធប្រតិបត្តិការ | យន្តការ |
|----|-----------|
| macOS | launchd plist នៅ `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | សេវាអ្នកប្រើ systemd នៅ `~/.config/systemd/user/pi-web.service` |
| Windows | ធាតុ Run-key ក្នុង `HKCU` ដែលបើកដំណើរការកម្មវិធីចាប់ផ្ដើមលាក់ក្នុង `~/.config/pi-web/` |

ដើម្បីកំណត់ token សម្រាប់ការចូលប្រើពីចម្ងាយ សូមបង្កើត `~/.config/pi-web/env`៖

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

វាប្រើសេវា ច្រក token និងទិន្នន័យដូចគ្នានឹងការដំឡើងធម្មតា ដូច្នេះ URL Tailscale របស់អ្នកនៅតែដំណើរការ។ កំណែបង្ហាញជា dev build (ឧទាហរណ៍ `v0.0.1-beta.40-3-gabc1234`) ហើយកម្មវិធីធ្វើបច្ចុប្បន្នភាពក្នុងកម្មវិធីមិនប៉ះពាល់ dev build ឡើយ។ ការដំណើរការ `make dev-install` លើកដំបូងរក្សាទុក binary ចេញផ្សាយជា `~/.pi/agent/bin/pi-web.release`។ ការដំណើរការ `pi install npm:@ygncode/pi-web@beta` (ឬ `/pi-web update`) នៅពេលក្រោយ នឹងដាក់ binary ចេញផ្សាយត្រឡប់មកវិញ; សូមដំណើរការ `make dev-install` ម្ដងទៀតដើម្បីប្ដូរទៅ build របស់អ្នកវិញ។
