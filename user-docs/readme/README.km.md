<h1 align="center">pi-web</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dw/@ygncode/pi-web?label=downloads/wk&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · **ភាសាខ្មែរ** · [ລາວ](README.lo.md)

</div>

pi-web គឺជាចំណុចប្រទាក់វេបសម្រាប់ [pi](https://pi.dev) ដែលជាភ្នាក់ងារសរសេរកូដប្រភពបើកចំហ។ វាដំណើរការលើកុំព្យូទ័ររបស់អ្នក នៅក្បែរ pi។ អ្នកអាចអាន បន្ត និងចាប់ផ្ដើមវគ្គ pi របស់អ្នកនៅក្នុងកម្មវិធីរុករក លើទូរសព្ទ ឬលើកុំព្យូទ័រផ្សេងទៀត។

<a href="https://ygncode.github.io/pi-web/">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../assets/media/run-readme-light.webp" />
    <img src="../assets/media/run-readme-dark.webp" width="100%" alt="A message is sent in pi-web, and the steps of the answer appear one by one in a panel on the right" />
  </picture>
</a>

**[គេហទំព័រ](https://ygncode.github.io/pi-web/)** · **[ឯកសារណែនាំ](https://ygncode.github.io/pi-web/guide)** · **[ក្រុម Telegram](https://t.me/+NJvFOTTa0wNjNTc9)**

> [!WARNING]
> pi-web ស្ថិតក្នុងដំណាក់កាល **beta**។ អ្វីៗមានការផ្លាស់ប្ដូរ ហើយពេលខ្លះអាចមានបញ្ហា។

## ការដំឡើង

លើ macOS និង Linux ក្នុង terminal៖

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

លើ Windows ក្នុង PowerShell៖

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

វានឹងសួរដើម្បីដំឡើង [pi](https://pi.dev) ប្រសិនបើមិនទាន់មាន។ pi-web ចាប់ផ្ដើមដំណើរការ ហើយចាប់ផ្ដើមម្ដងទៀតរាល់ពេលអ្នកចូលប្រើប្រព័ន្ធ។

ប្រសិនបើអ្នកមាន pi រួចហើយ ពាក្យបញ្ជា `pi install npm:@ygncode/pi-web@beta` ក៏ធ្វើការដូចគ្នា។ **ជាមួយ npm 12** បន្ទាប់មកចាប់ផ្ដើម pi ហើយវាយ `/pi-web install` ម្ដង។ ពិនិត្យកំណែដោយប្រើ `npm -v`។ [ហេតុអ្វី](../en/install.md#with-npm-12)

បើក `http://127.0.0.1:31415` ឬវាយ `/web` ក្នុង pi។ វាដំណើរការលើ macOS, Linux និង Windows។ [វិធីដំឡើងផ្សេងទៀត](../en/install.md)

**លើទូរសព្ទរបស់អ្នក៖** ភ្ជាប់ឧបករណ៍ទាំងពីរទៅ [Tailscale](https://tailscale.com) វាយ `/remote` ក្នុង pi ហើយស្កេនកូដ។ [ណែនាំមួយជំហានម្ដងៗ](../en/phone.md)

> [!CAUTION]
> អ្នកណាដែលអាចបើក pi-web របស់អ្នកបាន ក៏អាចដំណើរការពាក្យបញ្ជាលើកុំព្យូទ័ររបស់អ្នកបានដែរ។ តាមលំនាំដើម មានតែកុំព្យូទ័រនោះផ្ទាល់ប៉ុណ្ណោះដែលអាចបើកបាន។ [អានអំពីសុវត្ថិភាព](../en/security.md) មុនពេលអ្នកផ្លាស់ប្ដូរការកំណត់នោះ។

## អ្វីដែលវាធ្វើបាន

- **[បង្ហាញចម្លើយមុនគេ។](../en/follow-work.md)** ការងាររបស់ភ្នាក់ងារនីមួយៗត្រូវបានបង្ហាញជាមួយបន្ទាត់។ បើកវាដើម្បីមើលរាល់ពាក្យបញ្ជា ការកែសម្រួល និងការគិត។
- **[ដំណើរការលើទូរសព្ទរបស់អ្នក។](../en/phone.md)** បន្ថែមវាទៅអេក្រង់ដើម ហើយទទួលការជូនដំណឹងនៅពេល pi ធ្វើការរួច លើម៉ាស៊ីនណាមួយរបស់អ្នក។
- **[អនុញ្ញាតឱ្យអ្នកប្ដូរទិសដៅ។](../en/chat.md)** ដាក់សារបន្ទាប់ចូលជួរ ឬតម្រង់ទិសខណៈ pi កំពុងធ្វើការ។ បន្ថែមរូបភាព និងឯកសារ ឬដំណើរការពាក្យបញ្ជាដោយប្រើ `!`។
- **[ពិនិត្យកូដ។](../en/review-changes.md)** អាន diff ម្ដងមួយឯកសារ ហើយឱ្យម៉ូដែលពន្យល់វា។ ដាក់មតិលើបន្ទាត់កូដ ផ្ញើការពិនិត្យទៅ pi បន្ទាប់មក commit និងបើក pull request។ អានឯកសារផ្សេងទៀតរបស់គម្រោង [នៅក្បែរការជជែក](../en/follow-work.md#look-through-the-files-of-a-project)។
- **[មាន terminal។](../en/browser-terminal.md)** បើក shell ក្នុងថតរបស់វគ្គ សូម្បីតែលើទូរសព្ទរបស់អ្នក។
- **[បង្ហាញកម្មវិធីរបស់អ្នក។](../en/preview.md)** បើក dev server ដែលនៅលើកុំព្យូទ័ររបស់អ្នក ពីឧបករណ៍ណាមួយរបស់អ្នក។
- **[ភ្ជាប់កុំព្យូទ័ររបស់អ្នក។](../en/machines.md)** វគ្គពីម៉ាស៊ីនទាំងអស់របស់អ្នកនៅក្នុងរបារចំហៀងតែមួយ។
- **[អនុញ្ញាតឱ្យវគ្គមួយគ្រប់គ្រងវគ្គផ្សេងៗ។](../en/manage-sessions.md)** ប្រគល់ការងារច្រើនឱ្យវា។ វាចាប់ផ្ដើមវគ្គមួយសម្រាប់ការងារនីមួយៗ ពិនិត្យការងារ ហើយរាយការណ៍ប្រាប់អ្នក។
- **[ដំណើរការតាមកាលវិភាគ។](../en/schedules.md)** ផ្ញើ prompt រៀងរាល់ព្រឹក ឬតាមកន្សោម cron។
- **[ចែករំលែកវគ្គជាមួយ terminal។](../en/terminal.md)** ចាប់ផ្ដើមនៅកន្លែងមួយ ហើយបន្តនៅកន្លែងមួយទៀត។
- **[ទទួលបញ្ជាពី pi។](../en/pi-web-ctl.md)** «ចាប់ផ្ដើមវគ្គមួយក្នុង ~/blog», «ប្ដូរទៅរបៀបងងឹត»៖ គ្រាន់តែប្រាប់វា។
- **[មានរូបរាងតាមចិត្តអ្នក។](../en/customize.md)** ស្បែកផ្ទាល់ខ្លួន ពុម្ពអក្សរ និង 14 ភាសា។

## រូបថតអេក្រង់

| ម៉ាស៊ីនទាំងអស់ក្នុងរបារចំហៀងតែមួយ | ឯកសារដែល pi បានបង្កើត |
|---|---|
| ![គម្រោងរបស់ម៉ាស៊ីនពីរក្នុងរបារចំហៀងតែមួយ](../assets/media/machines-dark.webp) | ![ការមើលជាមុននូវទំព័រ HTML ដែល pi បានបង្កើត](../assets/media/artifacts-light.webp) |

![កាលវិភាគបី ជាមួយពេលដំណើរការបន្ទាប់របស់វា](../assets/media/schedules-light.webp)

![pi-web លើទូរសព្ទ៖ ការជជែក ជំហាននៃការដំណើរការមួយ និងបញ្ជីគម្រោង](../assets/pi-web-mobile-screenshot.png)

## ពាក្យបញ្ជាក្នុង pi

| ពាក្យបញ្ជា | អ្វីដែលវាធ្វើ |
|---|---|
| `/web` | បើកវគ្គបច្ចុប្បន្នក្នុងកម្មវិធីរុករក |
| `/remote` | បង្ហាញកូដដើម្បីបើកវាលើទូរសព្ទរបស់អ្នក |
| `/pi-web` | បង្ហាញស្ថានភាព។ `/pi-web help` រាយពាក្យបញ្ជារង៖ start, stop, restart, install, update, uninstall, token និងផ្សេងៗទៀត |
| `/refresh` | ផ្ទុកសារពីកម្មវិធីរុករកចូលទៅក្នុងវគ្គ terminal |

## របៀបដែលវាដំណើរការ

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

- **pi** សរសេរវគ្គនីមួយៗទៅក្នុងឯកសារមួយក្នុង `~/.pi/agent/sessions/`។ pi-web អានឯកសារដដែលនោះ ដូច្នេះ terminal និងកម្មវិធីរុករកបង្ហាញវគ្គដូចគ្នា។
- សម្រាប់វគ្គនីមួយៗដែលអ្នកជជែកក្នុងកម្មវិធីរុករក pi-web ចាប់ផ្ដើមដំណើរការ **`pi --mode rpc`** មួយ។ ដំណើរការដែលនៅទំនេរនឹងបញ្ចប់បន្ទាប់ពី 10 នាទី។
- **Tailscale Serve** ផ្ដល់ឱ្យ pi-web នូវអាសយដ្ឋាន HTTPS ដែលមានតែឧបករណ៍ផ្ទាល់ខ្លួនរបស់អ្នកប៉ុណ្ណោះអាចបើកបាន។

[ស្ថាបត្យកម្ម](../../docs/architecture/README.md) · [ការកំណត់រចនាសម្ព័ន្ធ](../en/configuration.md)

## ជំនួយ

ចាប់ផ្ដើមពី [ការដោះស្រាយបញ្ហា](../en/troubleshooting.md)។ សួរក្នុង [ក្រុម Telegram](https://t.me/+NJvFOTTa0wNjNTc9) ឬ [បើក issue](https://github.com/ygncode/pi-web/issues)។

ប្រសិនបើ pi-web មានប្រយោជន៍ចំពោះអ្នក ការផ្ដល់ផ្កាយជួយឱ្យអ្នកផ្សេងរកឃើញវា ហើយ [ការឧបត្ថម្ភ](https://github.com/sponsors/setkyar) ឬ [កាហ្វេមួយកែវ](https://buymeacoffee.com/setkyar) ជួយឱ្យគម្រោងនេះបន្តទៅមុខបាន។

## ការអភិវឌ្ឍ

pi-web ស្ថិតក្នុងដំណាក់កាលដំបូង។ សូម [បើក issue](../../CONTRIBUTING.md) មុនពេលអ្នកសរសេរកូដ។

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### ដំណើរការកំណែដែលអ្នក build ដោយខ្លួនឯង

ដើម្បីប្រើកូដចុងក្រោយបំផុតមុនពេលវាត្រូវបានចេញផ្សាយ សូមដំណើរការ build ពី checkout នេះជា pi-web ចម្បងរបស់អ្នក៖

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

វាប្រើ service, port, token និងទិន្នន័យដូចគ្នានឹងការដំឡើងធម្មតា ដូច្នេះ URL Tailscale របស់អ្នកនៅតែដំណើរការ។ កំណែនឹងបង្ហាញជា dev build (ឧទាហរណ៍ `v0.0.1-beta.40-3-gabc1234`) ហើយមុខងារអាប់ដេតក្នុងកម្មវិធីមិនប៉ះពាល់ dev build ទេ។ ការដំណើរការ `make dev-install` លើកដំបូងរក្សាទុក binary ចេញផ្សាយជា `~/.pi/agent/bin/pi-web.release`។ ការដំណើរការ `pi install npm:@ygncode/pi-web@beta` (ឬ `/pi-web update`) នៅពេលក្រោយ នឹងដាក់ binary ចេញផ្សាយត្រឡប់មកវិញ។ ដំណើរការ `make dev-install` ម្ដងទៀត ដើម្បីប្ដូរត្រឡប់ទៅ build របស់អ្នក។

## អាជ្ញាបណ្ណ

[MIT](../../LICENSE)។ pi-web គឺជាគម្រោងសហគមន៍ ហើយមិនមានការពាក់ព័ន្ធជាមួយ pi ទេ។
