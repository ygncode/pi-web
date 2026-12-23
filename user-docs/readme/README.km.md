<h1 align="center">pi-web (Remote Control Your Pi)</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dt/@ygncode/pi-web?label=downloads&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · **ភាសាខ្មែរ** · [ລາວ](README.lo.md)

</div>

---
<div align="center">

បញ្ជាភ្នាក់ងារសរសេរកូដ [pi](https://pi.dev) របស់អ្នកពីទូរស័ព្ទ ថេប្លេត ឬកុំព្យូទ័រយួរដៃ — គ្រប់ទីកន្លែងនៅលើបណ្តាញរបស់អ្នក ឬពីចម្ងាយតាម Tailscale។

វាជា PWA ពេញលេញ ដូច្នេះអ្នកអាចដំឡើងវា ហើយប្រើវាដូចកម្មវិធីដើមនៅលើឧបករណ៍ណាមួយ។ គិតថាវាជាកន្លែងធ្វើការ AI ផ្ទាល់ខ្លួនរបស់អ្នក — ដូច Cowork របស់ Claude ប៉ុន្តែមានម៉ូដែលផ្សេងៗ — ជជែកឆ្លងម៉ូដែល សរសេរកូដពីទូរស័ព្ទរបស់អ្នក ឬប្រែក្លាយវាទៅជា [ជំនួយការផ្ទាល់ខ្លួន](user-docs/en/personal-assistant.md) ដែលរស់នៅលើម៉ាស៊ីនរបស់អ្នក។

ធ្វើឱ្យវាជារបស់អ្នក៖ ប្តូរស្បែក និងពុម្ពអក្សរ ហើយប្រើវាជាភាសារបស់អ្នក — pi-web មកជាមួយភាសាច្រើន ហើយអ្នកអាចបន្ថែមភាសារបស់អ្នកបាន។ មុខងារបន្ថែមទៀតនឹងមកដល់ ប៉ុន្តែវានឹងមិនក្លាយជារបស់ធំពេកទេ៖ អ្វីដែលអ្នកមិនត្រូវការ អាចបិទបានក្នុងការកំណត់។

</div>

> [!WARNING]
> pi-web បច្ចុប្បន្នស្ថិតក្នុង **beta**។ អ្វីៗនឹងផ្លាស់ប្តូរ ហើយអាចខូច!

> [!TIP]
> ថ្មីនៅទីនេះមែនទេ? **[អានការណែនាំអ្នកប្រើប្រាស់ →](user-docs/en/README.md)** សម្រាប់ដំណើរទស្សនាពេញលេញអំពីមុខងារ ជំហានដំឡើង និងគន្លឹះ។ ([ភាសាផ្សេងទៀត →](../README.md))

## រូបថតអេក្រង់

<div align="center">
  <img src="../assets/pi-web-desktop-screenshot.png" alt="Desktop" width="90%" /><br />
  <em>កុំព្យូទ័រ</em>
  <br /><br />
  <img src="../assets/pi-web-mobile-screenshot.png" alt="Mobile" width="90%" /><br />
  <em>ទូរស័ព្ទ</em>
</div>

## របៀបដែលវាភ្ជាប់គ្នា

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

- **pi** សរសេរ JSONL នៃការសន្ទនាទៅកាន់ `~/.pi/agent/sessions/` នៅពេលវាដំណើរការ។
- **pi-web** គឺជាម៉ាស៊ីនមេ Go ដែលអានឯកសារទាំងនោះ បង្ហាញវាក្នុងកម្មវិធីរុករក ហើយបញ្ជូនការអាប់ដេតផ្ទាល់តាម SSE។
- **pi --mode rpc** ដំណើរការដោះស្រាយការជជែកដែលចាប់ផ្តើមពីកម្មវិធីរុករក — មួយក្នុងមួយសម័យ បិទបន្ទាប់ពីទំនេរ 10 នាទី។
- **fsnotify** ឃ្លាំមើលថត sessions ដើម្បីឱ្យកម្មវិធីរុករកផ្ទុកឡើងវិញក្នុងរយៈពេលមីលីវិនាទីបន្ទាប់ពីមានលទ្ធផលថ្មី។
- **Tailscale Serve** បោះពុម្ពម៉ាស៊ីនមេ localhost ជា HTTPS endpoint នៅលើ tailnet របស់អ្នក។

## ការដំឡើង

```bash
pi install npm:@ygncode/pi-web@beta
```

ប៉ុណ្ណឹងហើយ — វាទាញយក binary ដែលត្រូវគ្នា រៀបចំការចាប់ផ្តើមដោយស្វ័យប្រវត្តិ ហើយចុះឈ្មោះពាក្យបញ្ជា `/web`, `/pi-web`, `/remote`, និង `/refresh`។

បន្ទាប់ពីដំឡើងរួច បើក `http://127.0.0.1:31415` ក្នុងកម្មវិធីរុករករបស់អ្នក។ ពី pi ប្រើ `/web` ដើម្បីបើកសម័យបច្ចុប្បន្នក្នុងកម្មវិធីរុករករបស់អ្នកភ្លាមៗ។ ប្រសិនបើ Tailscale កំពុងដំណើរការលើម៉ាស៊ីនរបស់អ្នក pi-web នឹងបោះពុម្ព HTTPS endpoint នៅលើ tailnet របស់អ្នកដោយស្វ័យប្រវត្តិ — ប្រើ `/remote` ពី pi ដើម្បីទទួលបានកូដ QR និង URL សម្រាប់ឧបករណ៍ណាមួយនៅលើ tailnet របស់អ្នក។

> **ការចូលប្រើពីចម្ងាយលើ macOS:** ដំឡើង និងបើក Tailscale ដោយអន្តរកម្ម យល់ព្រមលើសំណួរអ្នកគ្រប់គ្រង ហើយចូល។ បន្ទាប់មកដំណើរការ `/pi-web restart` រួចអមដោយ `/remote`។

សម្រាប់ការដំឡើងដោយដៃ ការទាញយក binary ឬការសាងសង់ពីកូដដើម សូមមើល [user-docs/install.md](user-docs/en/install.md)។

## ការរួមបញ្ចូលជាមួយ Pi

បន្ទាប់ពី `pi install npm:@ygncode/pi-web@beta` អ្នកទទួលបាន៖

| ពាក្យបញ្ជា | អ្វីដែលវាធ្វើ |
|---------|--------------|
| `/web` | បើកសម័យបច្ចុប្បន្នក្នុងកម្មវិធីរុករករបស់អ្នក (ដឹងអំពី SSH៖ រំលងកម្មវិធីរុករក ហើយបង្ហាញតែ URL) |
| `/pi-web` | បង្ហាញស្ថានភាព កំណែ ចាប់ផ្តើម/បញ្ឈប់/ចាប់ផ្តើមឡើងវិញម៉ាស៊ីនមេ ឬធ្វើបច្ចុប្បន្នភាព |
| `/remote` | បង្ហាញកូដ QR និង URL សម្រាប់ការចូលប្រើពីចម្ងាយតាម Tailscale |
| `/refresh` | ទាញសារថ្មីដែលបានសរសេរពីកម្មវិធីរុករកពីចម្ងាយ មកកាន់សម័យ terminal វិញ |

**ការដាក់ចំណងជើងដោយស្វ័យប្រវត្តិ** នៃសម័យត្រូវបានបង្កប់ក្នុង pi-web ផ្ទាល់ ហើយកំណត់រចនាសម្ព័ន្ធនៅលើទំព័រ `/settings`។ វា **បើកតាមលំនាំដើម** ហើយដាក់ឈ្មោះសម័យដោយស្វ័យប្រវត្តិ។ អ្នកអាចជ្រើសរើស៖

- **ពេលណាត្រូវដាក់ចំណងជើង** — ម្តងក្នុងមួយសម័យ ឬរាល់សារថ្មី (លំនាំដើម)។
- **ម៉ូដែលដាក់ចំណងជើង** — **វិធីផ្អែកលើពាក្យដែលបង្កប់ (គ្មាន AI)** ដោយឥតគិតថ្លៃ និងភ្លាមៗ តាមលំនាំដើម ឬជ្រើសរើសម៉ូដែល (ឧ. តូច/លឿន) សម្រាប់ចំណងជើងដែលសរសេរដោយម៉ូដែលឆ្លាតជាង។

កញ្ចប់នេះក៏ដំឡើង binary របស់ pi-web ទៅ `~/.pi/agent/bin/pi-web` ហើយរៀបចំការចាប់ផ្តើមដោយស្វ័យប្រវត្តិនៅពេលចូល។

## ការចាប់ផ្តើមដោយស្វ័យប្រវត្តិនៅពេលចូល

ពាក្យបញ្ជា `pi install npm:@ygncode/pi-web@beta` រៀបចំវាដោយស្វ័យប្រវត្តិ៖

| OS | យន្តការ |
|----|-----------|
| macOS | launchd plist នៅ `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | សេវាអ្នកប្រើ systemd នៅ `~/.config/systemd/user/pi-web.service` |
| Windows | ធាតុ Run-key `HKCU` ដែលបើកដំណើរការ starter លាក់ក្នុង `~/.config/pi-web/` |

ដើម្បីកំណត់ token សម្រាប់ការចូលប្រើពីចម្ងាយ បង្កើត `~/.config/pi-web/env`៖

```
PI_WEB_TOKEN=your-token-here
```

សម្រាប់ព័ត៌មានលម្អិតបន្ថែម (ការរៀបចំដោយដៃ ច្រកផ្ទាល់ខ្លួន ការចងមិនមែន loopback) សូមមើល [user-docs/install.md](user-docs/en/install.md)។

## ការអភិវឌ្ឍន៍

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### ដំណើរការការសាងសង់របស់អ្នកផ្ទាល់

ដើម្បីប្រើកូដចុងក្រោយមុនពេលវាត្រូវបានចេញផ្សាយ ដំណើរការការសាងសង់របស់ checkout នេះជា pi-web ចម្បងរបស់អ្នក៖

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

វាប្រើសេវា ច្រក token និងទិន្នន័យដូចគ្នានឹងការដំឡើងធម្មតា ដូច្នេះ Tailscale URL របស់អ្នកនៅតែដំណើរការ។ កំណែបង្ហាញជា dev build (ឧទាហរណ៍ `v0.0.1-beta.40-3-gabc1234`) ហើយកម្មវិធីធ្វើបច្ចុប្បន្នភាពក្នុងកម្មវិធីនឹងទុក dev build ចោល។ `make dev-install` លើកដំបូងរក្សា binary ចេញផ្សាយជា `~/.pi/agent/bin/pi-web.release`។ ក្រោយមក `pi install npm:@ygncode/pi-web@beta` (ឬ `/pi-web update`) នឹងដាក់ binary ចេញផ្សាយវិញ; ដំណើរការ `make dev-install` ម្តងទៀតដើម្បីប្តូរមកការសាងសង់របស់អ្នកវិញ។
