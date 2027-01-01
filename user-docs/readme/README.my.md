<h1 align="center">pi-web</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dw/@ygncode/pi-web?label=downloads/wk&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [Filipino](README.fil.md) · **မြန်မာ** · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

pi-web သည် open-source coding agent ဖြစ်သော [pi](https://pi.dev) အတွက် web interface တစ်ခု ဖြစ်ပါသည်။ ၎င်းသည် သင့်ကွန်ပျူတာပေါ်တွင် pi နှင့်အတူ run ပါသည်။ သင့် pi session များကို browser၊ ဖုန်း သို့မဟုတ် အခြားကွန်ပျူတာတစ်လုံးမှ ဖတ်ရှုခြင်း၊ ဆက်လုပ်ခြင်းနှင့် အသစ်စတင်ခြင်းတို့ ပြုလုပ်နိုင်ပါသည်။

<a href="https://ygncode.github.io/pi-web/">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../assets/media/run-readme-light.webp" />
    <img src="../assets/media/run-readme-dark.webp" width="100%" alt="A message is sent in pi-web, and the steps of the answer appear one by one in a panel on the right" />
  </picture>
</a>

**[ဝဘ်ဆိုက်](https://ygncode.github.io/pi-web/)** · **[လမ်းညွှန်စာတမ်း](https://ygncode.github.io/pi-web/guide)** · **[Telegram အဖွဲ့](https://t.me/+NJvFOTTa0wNjNTc9)**

> [!WARNING]
> pi-web သည် **beta** အဆင့်တွင် ရှိပါသေးသည်။ အပြောင်းအလဲများ ရှိနိုင်ပြီး တစ်ခါတစ်ရံ ချို့ယွင်းမှုများ ဖြစ်တတ်ပါသည်။

## ထည့်သွင်းခြင်း

macOS နှင့် Linux တွင် terminal ၌ -

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows တွင် PowerShell ၌ -

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

[pi](https://pi.dev) မရှိသေးပါက ထည့်သွင်းရန် မေးပါလိမ့်မည်။ pi-web စတင် run ပြီး login ဝင်တိုင်း အလိုအလျောက် ပြန်စပါသည်။

pi ရှိပြီးသားဆိုလျှင် `pi install npm:@ygncode/pi-web@beta` ဖြင့်လည်း အတူတူပင် ရပါသည်။ **npm 12 ဖြစ်ပါက** ထို့နောက် pi ကို ဖွင့်ပြီး `/pi-web install` ကို တစ်ကြိမ် ရိုက်ထည့်ပါ။ `npm -v` ဖြင့် စစ်ဆေးနိုင်ပါသည်။ [အကြောင်းရင်း](../en/install.md#with-npm-12)

`http://127.0.0.1:31415` ကို ဖွင့်ပါ သို့မဟုတ် pi တွင် `/web` ဟု ရိုက်ပါ။ macOS၊ Linux နှင့် Windows တို့တွင် အသုံးပြုနိုင်ပါသည်။ [အခြားထည့်သွင်းနည်းများ](../en/install.md)

**သင့်ဖုန်းတွင် သုံးရန် -** စက်နှစ်ခုလုံးကို [Tailscale](https://tailscale.com) နှင့် ချိတ်ဆက်ပြီး pi တွင် `/remote` ဟု ရိုက်ကာ code ကို scan ဖတ်ပါ။ [အဆင့်လိုက် လမ်းညွှန်](../en/phone.md)

> [!CAUTION]
> သင့် pi-web ကို ဖွင့်နိုင်သူ မည်သူမဆို သင့်ကွန်ပျူတာပေါ်တွင် command များ run နိုင်ပါသည်။ ပုံမှန်အားဖြင့် ထိုကွန်ပျူတာကိုယ်တိုင်ကသာ ဖွင့်နိုင်ပါသည်။ ဤသတ်မှတ်ချက်ကို မပြောင်းမီ [လုံခြုံရေးအကြောင်း ဖတ်ပါ](../en/security.md)။

## ဘာတွေ လုပ်ပေးနိုင်သလဲ

- **[အဖြေကို အရင်ပြပါသည်။](../en/follow-work.md)** agent ၏ လုပ်ဆောင်မှုတစ်ကြိမ်စီကို စာကြောင်းတစ်ကြောင်းဖြင့် ပြပါသည်။ ၎င်းကို ဖွင့်ပြီး command၊ ပြင်ဆင်ချက်နှင့် စဉ်းစားချက်တိုင်းကို ကြည့်နိုင်ပါသည်။
- **[သင့်ဖုန်းပေါ်တွင် အလုပ်လုပ်ပါသည်။](../en/phone.md)** home screen သို့ ထည့်ထားလျှင် မည်သည့်စက်ပေါ်တွင်မဆို pi ပြီးဆုံးသည့်အခါ အသိပေးချက် ရရှိပါမည်။
- **[လမ်းကြောင်း ပြောင်းနိုင်ပါသည်။](../en/chat.md)** pi အလုပ်လုပ်နေစဉ် နောက် message ကို တန်းစီထားနိုင်သလို လမ်းညွှန်ပြင်ဆင်မှုလည်း ပေးနိုင်ပါသည်။ ပုံနှင့် ဖိုင်များ ထည့်ပါ သို့မဟုတ် `!` ဖြင့် command run ပါ။
- **[Code ကို review လုပ်ပါသည်။](../en/review-changes.md)** diff ကို ဖိုင်တစ်ခုချင်း ဖတ်ပြီး model ကို ရှင်းပြခိုင်းနိုင်ပါသည်။ စာကြောင်းများပေါ်တွင် မှတ်ချက်ရေးကာ review ကို pi ထံ ပို့ပါ၊ ထို့နောက် commit လုပ်ပြီး pull request ဖွင့်ပါ။ project ၏ အခြားဖိုင်များကို [chat ဘေးတွင်](../en/follow-work.md#look-through-the-files-of-a-project) ဖတ်နိုင်ပါသည်။
- **[Terminal ပါဝင်ပါသည်။](../en/browser-terminal.md)** session ၏ folder ထဲတွင် shell ဖွင့်နိုင်ပြီး ဖုန်းမှလည်း ရပါသည်။
- **[သင့် app ကို ပြပေးပါသည်။](../en/preview.md)** သင့်ကွန်ပျူတာပေါ်ရှိ dev server ကို သင့်စက် မည်သည့်တစ်ခုမှမဆို ဖွင့်နိုင်ပါသည်။
- **[သင့်ကွန်ပျူတာများကို ချိတ်ဆက်ပေးပါသည်။](../en/machines.md)** စက်အားလုံး၏ session များကို sidebar တစ်ခုတည်းတွင် တွေ့ရပါမည်။
- **[Session တစ်ခုက အခြား session များကို စီမံနိုင်ပါသည်။](../en/manage-sessions.md)** အလုပ်အတော်များများ ပေးလိုက်ပါ။ အလုပ်တစ်ခုစီအတွက် session တစ်ခု စတင်ပြီး ရလဒ်ကို စစ်ဆေးကာ သင့်ထံ အစီရင်ခံပါမည်။
- **[အချိန်ဇယားအတိုင်း run ပါသည်။](../en/schedules.md)** prompt တစ်ခုကို မနက်တိုင်း သို့မဟုတ် cron expression အတိုင်း ပို့နိုင်ပါသည်။
- **[Terminal နှင့် session များကို မျှဝေသုံးပါသည်။](../en/terminal.md)** တစ်နေရာတွင် စပြီး အခြားတစ်နေရာတွင် ဆက်လုပ်ပါ။
- **[pi ထံမှ ညွှန်ကြားချက် လက်ခံပါသည်။](../en/pi-web-ctl.md)** "~/blog မှာ session တစ်ခု စပါ"၊ "dark mode ပြောင်းပါ" စသည်ဖြင့် ပြောလိုက်ရုံသာ ဖြစ်ပါသည်။
- **[သင်ကြိုက်သလို ပြင်ဆင်နိုင်ပါသည်။](../en/customize.md)** ကိုယ်ပိုင် theme များ၊ font များနှင့် ဘာသာစကား 14 မျိုး ရရှိနိုင်ပါသည်။

## Screenshot များ

အချို့ပုံများသည် ယခင် version မှ ဖြစ်သောကြောင့် စာမျက်နှာထိပ်တွင် **Schedules** ကို ပြနေဆဲ ဖြစ်ပါသည်။ ယခုအခါ ၎င်းသည် session menu (**⋯**) ထဲတွင် ရှိပါသည်။

| စက်အားလုံး sidebar တစ်ခုတည်းတွင် | pi ဖန်တီးခဲ့သော ဖိုင်များ |
|---|---|
| ![The projects of two machines in one sidebar](../assets/media/machines-dark.webp) | ![The preview of an HTML page that pi made](../assets/media/artifacts-light.webp) |

![Three schedules with their next run](../assets/media/schedules-light.webp)

![pi-web on a phone: a chat, the steps of a run, and the list of projects](../assets/pi-web-mobile-screenshot.png)

## pi ရှိ command များ

| Command | လုပ်ဆောင်ချက် |
|---|---|
| `/web` | လက်ရှိ session ကို browser တွင် ဖွင့်ပေးသည် |
| `/remote` | ဖုန်းပေါ်တွင် ဖွင့်ရန် code ကို ပြပေးသည် |
| `/pi-web` | အခြေအနေကို ပြပေးသည်။ `/pi-web help` သည် subcommand များဖြစ်သော start, stop, restart, install, update, uninstall, token စသည်တို့ကို စာရင်းပြပေးသည် |
| `/refresh` | browser မှ message များကို terminal session ထဲသို့ ဆွဲယူပေးသည် |

## အလုပ်လုပ်ပုံ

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

- **pi** သည် session တစ်ခုစီကို `~/.pi/agent/sessions/` ရှိ ဖိုင်တစ်ခုထဲသို့ ရေးပါသည်။ pi-web က ထိုဖိုင်များကိုပင် ဖတ်သောကြောင့် terminal နှင့် browser တွင် တူညီသော session များကို တွေ့ရပါသည်။
- browser တွင် သင် chat လုပ်သော session တစ်ခုစီအတွက် pi-web က **`pi --mode rpc`** process တစ်ခု စတင်ပါသည်။ အသုံးမပြုဘဲ ရှိနေသော process သည် 10 မိနစ်အကြာတွင် ရပ်သွားပါသည်။
- **Tailscale Serve** သည် pi-web အတွက် သင့်ကိုယ်ပိုင်စက်များသာ ဖွင့်နိုင်သော HTTPS လိပ်စာတစ်ခု ပေးပါသည်။

[Architecture](../../docs/architecture/README.md) · [Configuration](../en/configuration.md)

## အကူအညီ

[ပြဿနာဖြေရှင်းနည်း](../en/troubleshooting.md) မှ စတင်ပါ။ [Telegram အဖွဲ့](https://t.me/+NJvFOTTa0wNjNTc9) တွင် မေးမြန်းနိုင်သလို [issue ဖွင့်နိုင်ပါသည်](https://github.com/ygncode/pi-web/issues)။

pi-web က သင့်အတွက် အသုံးဝင်ပါက star ပေးခြင်းဖြင့် အခြားသူများ ရှာတွေ့ရန် ကူညီနိုင်ပြီး [sponsor လုပ်ခြင်း](https://github.com/sponsors/setkyar) သို့မဟုတ် [ကော်ဖီတစ်ခွက်](https://buymeacoffee.com/setkyar) ဖြင့် project ဆက်လက်ရှင်သန်ရန် ကူညီနိုင်ပါသည်။

## Development

pi-web သည် အစောပိုင်းအဆင့်တွင် ရှိပါသေးသည်။ code မရေးမီ [issue ဖွင့်ပေးပါ](../../CONTRIBUTING.md)။

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### ကိုယ်ပိုင် build ကို run ခြင်း

release မထွက်သေးသော နောက်ဆုံးရ code ကို သုံးလိုပါက ဤ checkout ၏ build ကို သင့်အဓိက pi-web အဖြစ် run ပါ -

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

၎င်းသည် ပုံမှန်ထည့်သွင်းမှုနှင့် တူညီသော service၊ port၊ token နှင့် data ကို သုံးသောကြောင့် သင့် Tailscale URL ဆက်လက်အလုပ်လုပ်ပါသည်။ version ကို dev build အဖြစ် ပြပါမည် (ဥပမာ `v0.0.1-beta.40-3-gabc1234`)၊ app အတွင်းရှိ updater ကလည်း dev build များကို မထိပါ။ ပထမဆုံးအကြိမ် `make dev-install` လုပ်သောအခါ release binary ကို `~/.pi/agent/bin/pi-web.release` အဖြစ် သိမ်းထားပါသည်။ နောက်ပိုင်းတွင် `pi install npm:@ygncode/pi-web@beta` (သို့မဟုတ် `/pi-web update`) လုပ်ပါက release binary ပြန်ဝင်လာပါမည်။ သင့် build သို့ ပြန်ပြောင်းရန် `make dev-install` ကို ထပ် run ပါ။

## လိုင်စင်

[MIT](../../LICENSE)။ pi-web သည် community project တစ်ခုဖြစ်ပြီး pi နှင့် တရားဝင် ဆက်နွှယ်မှု မရှိပါ။
