<h1 align="center">pi-web</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dw/@ygncode/pi-web?label=downloads/wk&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · **ភាសាខ្មែរ** · [ລາວ](README.lo.md)

</div>

pi-web គឺជាចំណុចប្រទាក់វេបសម្រាប់ [pi](https://pi.dev) ដែលជាភ្នាក់ងារសរសេរកូដប្រភពបើកចំហ។ វាដំណើរការនៅលើកុំព្យូទ័ររបស់អ្នក នៅក្បែរ pi។ អ្នកអាចអាន បន្ត និងចាប់ផ្ដើម session របស់ pi នៅក្នុងកម្មវិធីរុករក នៅលើទូរសព្ទ ឬនៅលើកុំព្យូទ័រផ្សេងទៀត។

<a href="https://ygncode.github.io/pi-web/">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../assets/media/run-readme-light.webp" />
    <img src="../assets/media/run-readme-dark.webp" width="100%" alt="A message is sent in pi-web, and the steps of the answer appear one by one in a panel on the right" />
  </picture>
</a>

**[គេហទំព័រ](https://ygncode.github.io/pi-web/)** · **[ឯកសារណែនាំ](https://ygncode.github.io/pi-web/guide)** · **[ក្រុម Telegram](https://t.me/+NJvFOTTa0wNjNTc9)**

> [!WARNING]
> pi-web ស្ថិតក្នុងដំណាក់កាល **beta**។ អ្វីៗអាចផ្លាស់ប្ដូរ ហើយពេលខ្លះអាចខូច។

## ការដំឡើង

នៅលើ macOS និង Linux ក្នុង terminal៖

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

នៅលើ Windows ក្នុង PowerShell៖

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

វានឹងសួរដើម្បីដំឡើង [pi](https://pi.dev) ប្រសិនបើមិនទាន់មាន។ pi-web ចាប់ផ្ដើមដំណើរការ ហើយចាប់ផ្ដើមឡើងវិញរាល់ពេលអ្នកចូលប្រព័ន្ធ។

ប្រសិនបើអ្នកមាន pi ហើយ ពាក្យបញ្ជា `pi install npm:@ygncode/pi-web@beta` ក៏ធ្វើបានដូចគ្នា។ **ជាមួយ npm 12** បន្ទាប់មកត្រូវបើក pi ហើយវាយ `/pi-web install` ម្ដង។ ពិនិត្យកំណែដោយ `npm -v`។ [ហេតុអ្វី](../en/install.md#with-npm-12)

បើក `http://127.0.0.1:31415` ឬវាយ `/web` ក្នុង pi។ វាដំណើរការលើ macOS, Linux និង Windows។ [វិធីដំឡើងផ្សេងទៀត](../en/install.md)

**នៅលើទូរសព្ទរបស់អ្នក៖** ភ្ជាប់ឧបករណ៍ទាំងពីរទៅ [Tailscale](https://tailscale.com) វាយ `/remote` ក្នុង pi ហើយស្កេនកូដ។ [មួយជំហានម្ដងៗ](../en/phone.md)

> [!CAUTION]
> អ្នកណាដែលអាចបើក pi-web របស់អ្នកបាន អាចដំណើរការពាក្យបញ្ជានៅលើកុំព្យូទ័ររបស់អ្នក។ តាមលំនាំដើម មានតែកុំព្យូទ័រនោះផ្ទាល់ប៉ុណ្ណោះដែលអាចបើកបាន។ [អានអំពីសុវត្ថិភាព](../en/security.md) មុនពេលអ្នកផ្លាស់ប្ដូរការកំណត់នេះ។

## អ្វីដែលវាធ្វើបាន

- **[បង្ហាញចម្លើយមុនគេ។](../en/follow-work.md)** ការងាររបស់ភ្នាក់ងារម្ដងៗ បង្ហាញជាមួយបន្ទាត់។ បើកវាដើម្បីមើលពាក្យបញ្ជា ការកែសម្រួល និងការគិតទាំងអស់។
- **[ដំណើរការលើទូរសព្ទរបស់អ្នក។](../en/phone.md)** បន្ថែមវាទៅអេក្រង់ដើម ហើយទទួលការជូនដំណឹងនៅពេល pi ធ្វើរួច ពីម៉ាស៊ីនណាមួយរបស់អ្នក។
- **[អនុញ្ញាតឱ្យអ្នកប្ដូរទិសដៅ។](../en/chat.md)** ដាក់សារបន្ទាប់ក្នុងជួរ ឬណែនាំតម្រង់ទិសខណៈ pi កំពុងធ្វើការ។ បន្ថែមរូបភាព និងឯកសារ ឬដំណើរការពាក្យបញ្ជាដោយប្រើ `!`។
- **[ត្រួតពិនិត្យកូដ។](../en/review-changes.md)** អាន diff ម្ដងមួយឯកសារ ហើយឱ្យ model ពន្យល់វា។ ដាក់មតិលើបន្ទាត់កូដ ផ្ញើការត្រួតពិនិត្យទៅ pi បន្ទាប់មក commit ហើយបើក pull request។ អានឯកសារផ្សេងទៀតរបស់គម្រោង [នៅក្បែរការជជែក](../en/follow-work.md#look-through-the-files-of-a-project)។
- **[មាន terminal។](../en/browser-terminal.md)** បើក shell ក្នុងថតរបស់ session ណាមួយ សូម្បីតែនៅលើទូរសព្ទ។
- **[បង្ហាញកម្មវិធីរបស់អ្នក។](../en/preview.md)** បើក dev server ដែលនៅលើកុំព្យូទ័ររបស់អ្នក ពីឧបករណ៍ណាមួយរបស់អ្នក។
- **[ភ្ជាប់កុំព្យូទ័ររបស់អ្នក។](../en/machines.md)** session ពីម៉ាស៊ីនទាំងអស់របស់អ្នក ស្ថិតក្នុងរបារចំហៀងតែមួយ។
- **[អនុញ្ញាតឱ្យ session មួយគ្រប់គ្រង session ផ្សេងទៀត។](../en/manage-sessions.md)** ប្រគល់ការងារជាច្រើនឱ្យវា។ វានឹងចាប់ផ្ដើម session មួយសម្រាប់ការងារនីមួយៗ ពិនិត្យលទ្ធផល ហើយរាយការណ៍ប្រាប់អ្នក។
- **[ដំណើរការតាមកាលវិភាគ។](../en/schedules.md)** ផ្ញើ prompt រៀងរាល់ព្រឹក ឬតាម cron expression។
- **[ចែករំលែក session ជាមួយ terminal។](../en/terminal.md)** ចាប់ផ្ដើមនៅកន្លែងមួយ ហើយបន្តនៅកន្លែងមួយទៀត។
- **[ទទួលបញ្ជាពី pi។](../en/pi-web-ctl.md)** "ចាប់ផ្ដើម session ក្នុង ~/blog" ឬ "ប្ដូរទៅរចនាប័ទ្មងងឹត"៖ គ្រាន់តែប្រាប់វា។
- **[មានរូបរាងតាមចិត្តអ្នក។](../en/customize.md)** រចនាប័ទ្មផ្ទាល់ខ្លួន ពុម្ពអក្សរ និង ១៤ ភាសា។

## រូបថតអេក្រង់

រូបភាពខ្លះថតពីកំណែមុន ហើយនៅតែបង្ហាញ **Schedules** នៅផ្នែកខាងលើនៃទំព័រ។ ឥឡូវនេះ វាស្ថិតនៅក្នុងម៉ឺនុយ session (**⋯**)។

| ម៉ាស៊ីនទាំងអស់ក្នុងរបារចំហៀងតែមួយ | ឯកសារដែល pi បានបង្កើត |
|---|---|
| ![គម្រោងពីម៉ាស៊ីនពីរក្នុងរបារចំហៀងតែមួយ](../assets/media/machines-dark.webp) | ![ការមើលជាមុននូវទំព័រ HTML ដែល pi បានបង្កើត](../assets/media/artifacts-light.webp) |

![កាលវិភាគបី ជាមួយពេលដំណើរការបន្ទាប់](../assets/media/schedules-light.webp)

![pi-web នៅលើទូរសព្ទ៖ ការជជែក ជំហាននៃការងារម្ដង និងបញ្ជីគម្រោង](../assets/pi-web-mobile-screenshot.png)

## ពាក្យបញ្ជាក្នុង pi

| ពាក្យបញ្ជា | អ្វីដែលវាធ្វើ |
|---|---|
| `/web` | បើក session បច្ចុប្បន្នក្នុងកម្មវិធីរុករក |
| `/remote` | បង្ហាញកូដសម្រាប់បើកវានៅលើទូរសព្ទរបស់អ្នក |
| `/pi-web` | បង្ហាញស្ថានភាព។ `/pi-web help` រាយពាក្យបញ្ជារង៖ start, stop, restart, install, update, uninstall, token និងផ្សេងៗទៀត |
| `/refresh` | ផ្ទុកសារពីកម្មវិធីរុករកចូលទៅក្នុង session លើ terminal |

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

- **pi** សរសេរ session នីមួយៗទៅក្នុងឯកសារមួយក្នុង `~/.pi/agent/sessions/`។ pi-web អានឯកសារដដែលនោះ ដូច្នេះ terminal និងកម្មវិធីរុករកបង្ហាញ session ដូចគ្នា។
- សម្រាប់ session នីមួយៗដែលអ្នកជជែកក្នុងកម្មវិធីរុករក pi-web ចាប់ផ្ដើម process **`pi --mode rpc`** មួយ។ process ដែលទំនេរនឹងបញ្ចប់បន្ទាប់ពី ១០ នាទី។
- **Tailscale Serve** ផ្ដល់ឱ្យ pi-web នូវអាសយដ្ឋាន HTTPS ដែលមានតែឧបករណ៍ផ្ទាល់ខ្លួនរបស់អ្នកប៉ុណ្ណោះអាចបើកបាន។

[ស្ថាបត្យកម្ម](../../docs/architecture/README.md) · [ការកំណត់រចនាសម្ព័ន្ធ](../en/configuration.md)

## ជំនួយ

ចាប់ផ្ដើមពី [ការដោះស្រាយបញ្ហា](../en/troubleshooting.md)។ សួរនៅក្នុង [ក្រុម Telegram](https://t.me/+NJvFOTTa0wNjNTc9) ឬ [បើក issue](https://github.com/ygncode/pi-web/issues)។

ប្រសិនបើ pi-web មានប្រយោជន៍សម្រាប់អ្នក ការដាក់ផ្កាយជួយឱ្យអ្នកផ្សេងរកឃើញវា ហើយ[ការឧបត្ថម្ភ](https://github.com/sponsors/setkyar) ឬ[កាហ្វេមួយកែវ](https://buymeacoffee.com/setkyar) ជួយឱ្យគម្រោងនេះបន្តទៅមុខ។

## ការអភិវឌ្ឍ

pi-web ស្ថិតក្នុងដំណាក់កាលដំបូង។ សូម[បើក issue](../../CONTRIBUTING.md) មុនពេលអ្នកសរសេរកូដ។

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### ដំណើរការ build ផ្ទាល់ខ្លួនរបស់អ្នក

ដើម្បីប្រើកូដចុងក្រោយបំផុតមុនពេលវាត្រូវបានចេញផ្សាយ សូមដំណើរការ build ពី checkout នេះជា pi-web ចម្បងរបស់អ្នក៖

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

វាប្រើ service, port, token និងទិន្នន័យដូចការដំឡើងធម្មតា ដូច្នេះ URL Tailscale របស់អ្នកនៅតែដំណើរការ។ កំណែបង្ហាញជា dev build (ឧទាហរណ៍ `v0.0.1-beta.40-3-gabc1234`) ហើយកម្មវិធីធ្វើបច្ចុប្បន្នភាពក្នុង app មិនប៉ះពាល់ dev build ទេ។ `make dev-install` លើកដំបូងរក្សាទុក binary ដែលបានចេញផ្សាយជា `~/.pi/agent/bin/pi-web.release`។ ការដំណើរការ `pi install npm:@ygncode/pi-web@beta` (ឬ `/pi-web update`) នៅពេលក្រោយ នឹងដាក់ binary ដែលបានចេញផ្សាយត្រឡប់មកវិញ។ ដំណើរការ `make dev-install` ម្ដងទៀត ដើម្បីប្ដូរត្រឡប់ទៅ build របស់អ្នក។

## អាជ្ញាបណ្ណ

[MIT](../../LICENSE)។ pi-web គឺជាគម្រោងសហគមន៍ ហើយមិនមានទំនាក់ទំនងជាផ្លូវការជាមួយ pi ទេ។
