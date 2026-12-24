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

បញ្ជាការ coding agent [pi](https://pi.dev) របស់អ្នកពីទូរសព្ទ ថេប្លេត ឬកុំព្យូទ័រយួរដៃ — គ្រប់ទីកន្លែងក្នុងបណ្តាញរបស់អ្នក ឬពីចម្ងាយតាម Tailscale។

វាជា PWA ពេញលេញ ដូច្នេះអ្នកអាចដំឡើងវា ហើយប្រើវាដូចជា app ពិតនៅលើឧបករណ៍ណាមួយ។ សូមគិតថាវាជាកន្លែងធ្វើការ AI ផ្ទាល់ខ្លួនរបស់អ្នក — ដូចជា Cowork របស់ Claude ប៉ុន្តែជាមួយម៉ូដែលផ្សេងៗគ្នា — សន្ទនាឆ្លងម៉ូដែល សរសេរកូដពីទូរសព្ទរបស់អ្នក ឬបង្វែរវាទៅជា [ជំនួយការផ្ទាល់ខ្លួន](user-docs/en/personal-assistant.md) ដែលរស់នៅលើម៉ាស៊ីនរបស់អ្នក។

ធ្វើឱ្យវាជារបស់អ្នក៖ ប្តូររូបរាង និងពុម្ពអក្សរ ហើយប្រើវាជាភាសារបស់អ្នក — pi-web មានភាសាជាច្រើន ហើយអ្នកអាចបន្ថែមភាសាផ្ទាល់ខ្លួនបាន។ មុខងារបន្ថែមទៀតកំពុងមកដល់ ប៉ុន្តែវានឹងមិនហើមធំទេ៖ អ្វីដែលអ្នកមិនត្រូវការ អាចបិទបានក្នុងការកំណត់។

</div>

> [!WARNING]
> pi-web បច្ចុប្បន្នស្ថិតក្នុងដំណាក់កាល **beta**។ អ្វីៗនឹងផ្លាស់ប្តូរ និងអាចខូច!

> [!TIP]
> ថ្មីនៅទីនេះមែនទេ? **[អានការណែនាំអ្នកប្រើ →](user-docs/en/README.md)** សម្រាប់ការណែនាំពេញលេញអំពីមុខងារ ជំហានដំឡើង និងគន្លឹះ។ ([ភាសាផ្សេងទៀត →](../README.md))

## រូបថតអេក្រង់

<div align="center">
  <img src="../assets/pi-web-desktop-screenshot.png" alt="Desktop" width="90%" /><br />
  <em>កុំព្យូទ័រ</em>
  <br /><br />
  <img src="../assets/pi-web-mobile-screenshot.png" alt="Mobile" width="90%" /><br />
  <em>ទូរសព្ទ</em>
</div>

## របៀបដែលវាដំណើរការរួមគ្នា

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

- **pi** សរសេរការសន្ទនា JSONL ទៅ `~/.pi/agent/sessions/` ខណៈពេលវាដំណើរការ។
- **pi-web** គឺជាម៉ាស៊ីនមេ Go ដែលអានឯកសារទាំងនោះ បង្ហាញវាក្នុងកម្មវិធីរុករក ហើយបញ្ជូនបច្ចុប្បន្នភាពផ្ទាល់តាម SSE។
- worker **pi --mode rpc** គ្រប់គ្រងការសន្ទនាដែលចាប់ផ្តើមពីកម្មវិធីរុករក — មួយក្នុងមួយសម័យ ហើយបិទបន្ទាប់ពីទំនេរ 10 នាទី។
- **fsnotify** ឃ្លាំមើលថត sessions ដូច្នេះកម្មវិធីរុករកផ្ទុកឡើងវិញក្នុងរយៈពេលប៉ុន្មានមីលីវិនាទីបន្ទាប់ពីមានទិន្នផលថ្មី។
- **Tailscale Serve** បង្ហាញម៉ាស៊ីនមេ localhost ជា endpoint HTTPS នៅលើ tailnet របស់អ្នក។

## ការដំឡើង

```bash
pi install npm:@ygncode/pi-web@beta
```

គ្រាន់តែប៉ុណ្ណោះ — វាទាញយក binary ដែលត្រូវគ្នា រៀបចំការចាប់ផ្តើមស្វ័យប្រវត្តិ និងចុះឈ្មោះពាក្យបញ្ជា `/web`, `/pi-web`, `/remote`, និង `/refresh`។

បន្ទាប់ពីដំឡើងរួច សូមបើក `http://127.0.0.1:31415` ក្នុងកម្មវិធីរុករករបស់អ្នក។ ពី pi សូមប្រើ `/web` ដើម្បីបើកសម័យបច្ចុប្បន្នក្នុងកម្មវិធីរុករកភ្លាមៗ។ ប្រសិនបើ Tailscale កំពុងដំណើរការលើម៉ាស៊ីនរបស់អ្នក pi-web នឹងបង្ហាញ endpoint HTTPS ដោយស្វ័យប្រវត្តិនៅលើ tailnet របស់អ្នក — សូមប្រើ `/remote` ពី pi ដើម្បីទទួលបានកូដ QR និង URL សម្រាប់ឧបករណ៍ណាមួយនៅលើ tailnet របស់អ្នក។

> **ការចូលប្រើពីចម្ងាយលើ macOS:** ដំឡើង និងបើក Tailscale ដោយផ្ទាល់ អនុម័តការស្នើសុំរបស់អ្នកគ្រប់គ្រង ហើយចូលគណនី។ បន្ទាប់មកដំណើរការ `/pi-web restart` បន្ទាប់មក `/remote`។

សម្រាប់ការដំឡើងដោយដៃ ការទាញយក binary ឬការសាងសង់ពី source សូមមើល [user-docs/install.md](user-docs/en/install.md)។

## ការរួមបញ្ចូលជាមួយ pi

បន្ទាប់ពី `pi install npm:@ygncode/pi-web@beta` អ្នកនឹងទទួលបាន៖

| ពាក្យបញ្ជា | អ្វីដែលវាធ្វើ |
|---------|--------------|
| `/web` | បើកសម័យបច្ចុប្បន្នក្នុងកម្មវិធីរុករករបស់អ្នក (ដឹងពី SSH៖ រំលងកម្មវិធីរុករក ហើយបង្ហាញតែ URL) |
| `/pi-web` | បង្ហាញស្ថានភាព កំណែ ឬផ្លូវ binary; ចាប់ផ្តើម/បញ្ឈប់/ចាប់ផ្តើមឡើងវិញម៉ាស៊ីនមេ; បង្ហាញ ឬកំណត់ access token; ធ្វើបច្ចុប្បន្នភាព (`/pi-web help` រាយពាក្យបញ្ជារង) |
| `/remote` | បង្ហាញកូដ QR និង URL សម្រាប់ការចូលប្រើពីចម្ងាយតាម Tailscale |
| `/refresh` | ទាញយកសារថ្មីដែលបានសរសេរពីកម្មវិធីរុករកពីចម្ងាយ ត្រឡប់មកសម័យ terminal វិញ |

**ការដាក់ឈ្មោះសម័យដោយស្វ័យប្រវត្តិ** ត្រូវបានសាងសង់នៅក្នុង pi-web ផ្ទាល់ ហើយកំណត់នៅទំព័រ `/settings`។ វាមាន **លក្ខណៈបើកតាមលំនាំដើម** ហើយដាក់ឈ្មោះសម័យដោយស្វ័យប្រវត្តិ។ អ្នកអាចជ្រើសរើស៖

- **ពេលដាក់ឈ្មោះ** — ម្តងក្នុងមួយសម័យ ឬលើសារថ្មីរាល់សារ (លំនាំដើម)។
- **ម៉ូដែលដាក់ឈ្មោះ** — តាមលំនាំដើមជា **heuristic ពាក្យដែលសាងសង់ក្នុង (គ្មាន AI)** ឥតគិតថ្លៃ និងភ្លាមៗ ឬជ្រើសរើសម៉ូដែល (ឧ. មួយតូច/លឿន) សម្រាប់ឈ្មោះដែលឆ្លាតជាង សរសេរដោយម៉ូដែល។

package នេះក៏ដំឡើង binary របស់ pi-web ទៅ `~/.pi/agent/bin/pi-web` ហើយរៀបចំការចាប់ផ្តើមស្វ័យប្រវត្តិពេលចូលគណនី។

## ការចាប់ផ្តើមស្វ័យប្រវត្តិពេលចូលគណនី

ពាក្យបញ្ជា `pi install npm:@ygncode/pi-web@beta` រៀបចំវាដោយស្វ័យប្រវត្តិ៖

| OS | យន្តការ |
|----|-----------|
| macOS | launchd plist នៅ `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | systemd user service នៅ `~/.config/systemd/user/pi-web.service` |
| Windows | ធាតុ Run-key `HKCU` ចាប់ផ្តើម starter លាក់ក្នុង `~/.config/pi-web/` |

ដើម្បីកំណត់ token សម្រាប់ការចូលប្រើពីចម្ងាយ សូមបង្កើត `~/.config/pi-web/env`៖

```
PI_WEB_TOKEN=your-token-here
```

សម្រាប់ព័ត៌មានលម្អិតបន្ថែម (ការដំឡើងដោយដៃ ច្រកផ្ទាល់ខ្លួន ការភ្ជាប់ non-loopback) សូមមើល [user-docs/install.md](user-docs/en/install.md)។

## ការអភិវឌ្ឍន៍

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### ដំណើរការ build ផ្ទាល់ខ្លួនរបស់អ្នក

ដើម្បីប្រើកូដចុងក្រោយបំផុតមុនពេលចេញផ្សាយ សូមដំណើរការ build របស់ checkout នេះជា pi-web សំខាន់របស់អ្នក៖

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

វាប្រើ service ច្រក token និងទិន្នន័យដូចគ្នានឹងការដំឡើងធម្មតា ដូច្នេះ URL Tailscale របស់អ្នកនៅតែដំណើរការ។ កំណែបង្ហាញជា dev build (ឧទាហរណ៍ `v0.0.1-beta.40-3-gabc1234`) ហើយកម្មវិធីធ្វើបច្ចុប្បន្នភាពក្នុង app មិនប៉ះពាល់ dev build។ `make dev-install` លើកដំបូងរក្សា release binary ជា `~/.pi/agent/bin/pi-web.release`។ ការដំណើរការ `pi install npm:@ygncode/pi-web@beta` (ឬ `/pi-web update`) ក្រោយមកនឹងដាក់ release binary ត្រឡប់មកវិញ។ សូមដំណើរការ `make dev-install` ម្តងទៀត ដើម្បីប្តូរត្រឡប់ទៅ build របស់អ្នក។
