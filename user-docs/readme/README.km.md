<h1 align="center">pi-web</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dw/@ygncode/pi-web?label=downloads/wk&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · **ភាសាខ្មែរ** · [ລາວ](README.lo.md)

</div>

pi-web គឺជាចំណុចប្រទាក់គេហទំព័រ (web interface) សម្រាប់ [pi](https://pi.dev) ដែលជាភ្នាក់ងារសរសេរកូដប្រភពបើកចំហ។ វាដំណើរការលើកុំព្យូទ័ររបស់អ្នក នៅក្បែរ pi។ អាន បន្ត និងចាប់ផ្តើមវគ្គ pi របស់អ្នកនៅក្នុងកម្មវិធីរុករក លើទូរស័ព្ទរបស់អ្នក ឬលើកុំព្យូទ័រផ្សេងទៀត។

<a href="https://ygncode.github.io/pi-web/">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../assets/media/run-readme-light.webp" />
    <img src="../assets/media/run-readme-dark.webp" width="100%" alt="A message is sent in pi-web, and the steps of the answer appear one by one in a panel on the right" />
  </picture>
</a>

**[គេហទំព័រ](https://ygncode.github.io/pi-web/)** · **[ឯកសារណែនាំ](https://ygncode.github.io/pi-web/guide)** · **[ក្រុម Telegram](https://t.me/+NJvFOTTa0wNjNTc9)**

> [!WARNING]
> pi-web កំពុងស្ថិតក្នុងដំណាក់កាល **beta**។ អ្វីៗអាចផ្លាស់ប្តូរ ហើយពេលខ្លះអាចមានបញ្ហា។

## ការដំឡើង

អ្នកត្រូវការ [pi](https://pi.dev)។ បន្ទាប់មកដំណើរការ៖

```bash
pi install npm:@ygncode/pi-web@beta
```

pi-web នឹងចាប់ផ្តើមដំណើរការ ហើយចាប់ផ្តើមម្តងទៀតរាល់ពេលចូលប្រព័ន្ធ។ **សម្រាប់ npm 12,** ចាប់ផ្តើម pi ហើយវាយ `/pi-web install` ម្តង។ ពិនិត្យមើលដោយប្រើ `npm -v`។ [ហេតុអ្វី](../en/install.md#with-npm-12)

បើក `http://127.0.0.1:31415` ឬវាយ `/web` ក្នុង pi។ វាដំណើរការលើ macOS, Linux និង Windows។ [វិធីដំឡើងផ្សេងទៀត](../en/install.md)

**លើទូរស័ព្ទរបស់អ្នក៖** ភ្ជាប់ឧបករណ៍ទាំងពីរទៅ [Tailscale](https://tailscale.com) វាយ `/remote` ក្នុង pi ហើយស្កេនកូដ។ [ជំហានម្តងមួយៗ](../en/phone.md)

> [!CAUTION]
> អ្នកណាដែលអាចបើក pi-web របស់អ្នក អាចដំណើរការពាក្យបញ្ជាលើកុំព្យូទ័ររបស់អ្នកបាន។ តាមលំនាំដើម មានតែកុំព្យូទ័រផ្ទាល់ប៉ុណ្ណោះដែលអាចបើកបាន។ [អានអំពីសុវត្ថិភាព](../en/security.md) មុនពេលអ្នកផ្លាស់ប្តូរការកំណត់នោះ។

## អ្វីដែលវាធ្វើបាន

- **[បង្ហាញចម្លើយជាមុន។](../en/follow-work.md)** រាល់ការដំណើរការការងាររបស់ភ្នាក់ងារគឺជាបន្ទាត់មួយ។ បើកវាដើម្បីមើលរាល់ពាក្យបញ្ជា ការកែសម្រួល និងការគិត។
- **[ដំណើរការលើទូរស័ព្ទរបស់អ្នក។](../en/phone.md)** បន្ថែមវាទៅអេក្រង់ដើម ហើយទទួលការជូនដំណឹងនៅពេល pi ធ្វើរួច។
- **[អនុញ្ញាតឱ្យអ្នកប្តូរទិសដៅ។](../en/chat.md)** ដាក់សារបន្ទាប់ក្នុងជួរ ឬកែសម្រួលទិសដៅខណៈពេល pi កំពុងដំណើរការ។ បន្ថែមរូបភាព ឯកសារ និងពាក្យបញ្ជា។
- **[ពិនិត្យកូដឡើងវិញ។](../en/review-changes.md)** បញ្ចេញមតិលើបន្ទាត់នៃ diff ផ្ញើការពិនិត្យទៅ pi រួច commit និងបើក pull request។
- **[ភ្ជាប់កុំព្យូទ័ររបស់អ្នក។](../en/machines.md)** វគ្គទាំងអស់នៃម៉ាស៊ីនរបស់អ្នកនៅក្នុងរបារចំហៀងតែមួយ។
- **[អនុញ្ញាតឱ្យវគ្គមួយគ្រប់គ្រងវគ្គផ្សេងទៀត។](../en/manage-sessions.md)** ផ្តល់ការងារជាច្រើនដល់វា។ វានឹងចាប់ផ្តើមវគ្គមួយសម្រាប់ការងារនីមួយៗ ពិនិត្យការងារ និងរាយការណ៍មកអ្នក។
- **[ដំណើរការតាមកាលវិភាគ។](../en/schedules.md)** ផ្ញើសំណើរាល់ព្រឹក ឬតាមរយៈ cron expression។
- **[ចែករំលែកវគ្គជាមួយ terminal។](../en/terminal.md)** ចាប់ផ្តើមក្នុងមួយ បន្តក្នុងមួយទៀត។
- **[ទទួលបញ្ជាពី pi។](../en/pi-web-ctl.md)** "Start a session in ~/blog", "switch to dark mode"៖ គ្រាន់តែសួរ។
- **[រចនាប័ទ្មតាមចិត្តអ្នក។](../en/customize.md)** ស្បែកផ្ទាល់ខ្លួន ពុម្ពអក្សរ និង 14 ភាសា។

## រូបភាពអេក្រង់

| ពិនិត្យការផ្លាស់ប្តូរ | ម៉ាស៊ីនទាំងអស់ក្នុងរបារចំហៀងតែមួយ |
|---|---|
| ![ឯកសារពីរដែលបានផ្លាស់ប្តូរនៅក្បែរគ្នា ជាមួយមតិយោបល់លើបន្ទាត់មួយ](../assets/media/diff-dark.webp) | ![គម្រោងនៃម៉ាស៊ីនពីរក្នុងរបារចំហៀងតែមួយ](../assets/media/machines-dark.webp) |
| **កាលវិភាគ** | **ឯកសារដែល pi បានបង្កើត** |
| ![កាលវិភាគបីជាមួយពេលដំណើរការបន្ទាប់](../assets/media/schedules-light.webp) | ![ការមើលជាមុននៃទំព័រ HTML ដែល pi បានបង្កើត](../assets/media/artifacts-light.webp) |

![pi-web លើទូរស័ព្ទ៖ ការជជែក ជំហាននៃការដំណើរការ និងបញ្ជីគម្រោង](../assets/pi-web-mobile-screenshot.png)

## ពាក្យបញ្ជាក្នុង pi

| ពាក្យបញ្ជា | អ្វីដែលវាធ្វើ |
|---|---|
| `/web` | បើកវគ្គបច្ចុប្បន្ននៅក្នុងកម្មវិធីរុករក |
| `/remote` | បង្ហាញកូដដើម្បីបើកវាលើទូរស័ព្ទរបស់អ្នក |
| `/pi-web` | បង្ហាញស្ថានភាព។ `/pi-web help` រាយបញ្ជីពាក្យបញ្ជារង៖ start, stop, restart, install, update, uninstall, token និងផ្សេងទៀត |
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

- **pi** សរសេរវគ្គនីមួយៗទៅក្នុងឯកសារមួយនៅក្នុង `~/.pi/agent/sessions/`។ pi-web អានឯកសារដូចគ្នា ដូច្នេះ terminal និងកម្មវិធីរុករកបង្ហាញវគ្គដូចគ្នា។
- សម្រាប់វគ្គនីមួយៗដែលអ្នកជជែកក្នុងកម្មវិធីរុករក pi-web ចាប់ផ្តើមដំណើរការ **`pi --mode rpc`** មួយ។ ដំណើរការដែលមិនសកម្មនឹងបញ្ចប់បន្ទាប់ពី 10 នាទី។
- **Tailscale Serve** ផ្តល់ឱ្យ pi-web នូវអាសយដ្ឋាន HTTPS ដែលមានតែឧបករណ៍ផ្ទាល់ខ្លួនរបស់អ្នកប៉ុណ្ណោះអាចបើកបាន។

[ស្ថាបត្យកម្ម](../../docs/architecture/README.md) · [ការកំណត់រចនាសម្ព័ន្ធ](../en/configuration.md)

## ជំនួយ

ចាប់ផ្តើមជាមួយ [ការដោះស្រាយបញ្ហា](../en/troubleshooting.md)។ សួរនៅក្នុង [ក្រុម Telegram](https://t.me/+NJvFOTTa0wNjNTc9) ឬ [បើកបញ្ហាថ្មី](https://github.com/ygncode/pi-web/issues)។

ប្រសិនបើ pi-web មានប្រយោជន៍សម្រាប់អ្នក ការផ្តល់ផ្កាយជួយឱ្យអ្នកដទៃរកឃើញវា ហើយការ [ឧបត្ថម្ភ](https://github.com/sponsors/setkyar) ឬ [កាហ្វេមួយកែវ](https://buymeacoffee.com/setkyar) ជួយឱ្យវាបន្តដំណើរការទៅមុខ។

## ការអភិវឌ្ឍ

pi-web ស្ថិតក្នុងដំណាក់កាលដំបូង។ សូម [បើកបញ្ហាថ្មី](../../CONTRIBUTING.md) មុនពេលអ្នកសរសេរកូដ។

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### ដំណើរការ build ផ្ទាល់ខ្លួនរបស់អ្នក

ដើម្បីប្រើកូដចុងក្រោយបំផុតមុនពេលវាត្រូវបានចេញផ្សាយ សូមដំណើរការ build នៃ checkout នេះជា pi-web ចម្បងរបស់អ្នក៖

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

វាប្រើសេវាកម្ម ច្រក token និងទិន្នន័យដូចគ្នានឹងការដំឡើងធម្មតា ដូច្នេះ URL របស់ Tailscale របស់អ្នកនៅតែដំណើរការ។ កំណែនឹងបង្ហាញជា dev build (ឧទាហរណ៍ `v0.0.1-beta.40-3-gabc1234`) ហើយកម្មវិធីធ្វើបច្ចុប្បន្នភាពក្នុងកម្មវិធីនឹងមិនប៉ះពាល់ដល់ dev build ទេ។ ការដំណើរការ `make dev-install` លើកដំបូងរក្សាទុក release binary ជា `~/.pi/agent/bin/pi-web.release`។ ការដំណើរការ `pi install npm:@ygncode/pi-web@beta` (ឬ `/pi-web update`) នៅពេលក្រោយ នឹងដាក់ release binary ត្រឡប់មកវិញ; ដំណើរការ `make dev-install` ម្តងទៀតដើម្បីប្តូរត្រឡប់ទៅ build របស់អ្នកវិញ។

## អាជ្ញាប័ណ្ណ

[MIT](../../LICENSE)។ pi-web គឺជាគម្រោងសហគមន៍ ហើយមិនមានទំនាក់ទំនងជាមួយ pi ទេ។
