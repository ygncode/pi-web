<h1 align="center">pi-web</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dw/@ygncode/pi-web?label=downloads/wk&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [Filipino](README.fil.md) · **မြန်မာ** · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

pi-web သည် open-source coding agent ဖြစ်သော [pi](https://pi.dev) အတွက် web interface တစ်ခုဖြစ်သည်။ ၎င်းသည် သင့်ကွန်ပျူတာပေါ်တွင် pi နှင့်အတူ run ပါသည်။ သင်၏ pi session များကို browser၊ ဖုန်း သို့မဟုတ် အခြားကွန်ပျူတာတစ်လုံးမှ ဖတ်ရှုခြင်း၊ ဆက်လုပ်ခြင်းနှင့် အသစ်စတင်ခြင်းတို့ ပြုလုပ်နိုင်ပါသည်။

<a href="https://ygncode.github.io/pi-web/">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../assets/media/run-readme-light.webp" />
    <img src="../assets/media/run-readme-dark.webp" width="100%" alt="A message is sent in pi-web, and the steps of the answer appear one by one in a panel on the right" />
  </picture>
</a>

**[ဝဘ်ဆိုက်](https://ygncode.github.io/pi-web/)** · **[လမ်းညွှန်စာတမ်းများ](https://ygncode.github.io/pi-web/guide)** · **[Telegram အဖွဲ့](https://t.me/+NJvFOTTa0wNjNTc9)**

> [!WARNING]
> pi-web သည် **beta** အဆင့်တွင်သာ ရှိပါသေးသည်။ အပြောင်းအလဲများ ရှိနိုင်ပြီး တစ်ခါတစ်ရံ ချို့ယွင်းမှုများ ဖြစ်တတ်ပါသည်။

## ထည့်သွင်းခြင်း

macOS နှင့် Linux တွင် terminal ၌ -

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows တွင် PowerShell ၌ -

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

[pi](https://pi.dev) မရှိသေးပါက ထည့်သွင်းရန် မေးပါလိမ့်မည်။ pi-web သည် စတင် run ပြီး login ဝင်တိုင်း အလိုအလျောက် ပြန်စပါသည်။

pi ရှိပြီးသားဆိုလျှင် `pi install npm:@ygncode/pi-web@beta` ဖြင့်လည်း အတူတူပင် ဖြစ်ပါသည်။ **npm 12 ကို သုံးပါက** ထို့နောက် pi ကို ဖွင့်ပြီး `/pi-web install` ကို တစ်ကြိမ် ရိုက်ထည့်ပါ။ `npm -v` ဖြင့် စစ်ဆေးနိုင်ပါသည်။ [အဘယ်ကြောင့်နည်း](../en/install.md#with-npm-12)

`http://127.0.0.1:31415` ကို ဖွင့်ပါ သို့မဟုတ် pi တွင် `/web` ဟု ရိုက်ပါ။ macOS၊ Linux နှင့် Windows တို့တွင် အလုပ်လုပ်ပါသည်။ [အခြား ထည့်သွင်းနည်းများ](../en/install.md)

**ဖုန်းတွင် သုံးရန်:** စက်နှစ်ခုလုံးကို [Tailscale](https://tailscale.com) နှင့် ချိတ်ဆက်ပါ၊ pi တွင် `/remote` ဟု ရိုက်ပြီး code ကို scan ဖတ်ပါ။ [အဆင့်ဆင့် လမ်းညွှန်](../en/phone.md)

> [!CAUTION]
> သင်၏ pi-web ကို ဖွင့်နိုင်သူ မည်သူမဆို သင့်ကွန်ပျူတာပေါ်တွင် command များ run နိုင်ပါသည်။ ပုံမှန်အားဖြင့် ထိုကွန်ပျူတာကိုယ်တိုင်ကသာ ဖွင့်နိုင်ပါသည်။ ယင်းကို မပြောင်းလဲမီ [လုံခြုံရေးအကြောင်း ဖတ်ပါ](../en/security.md)။

## လုပ်ဆောင်နိုင်သည်များ

- **[အဖြေကို အရင်ပြသည်။](../en/follow-work.md)** agent ၏ အလုပ်လုပ်မှု တစ်ကြိမ်စီကို စာကြောင်းတစ်ကြောင်းဖြင့် ပြပါသည်။ ၎င်းကို ဖွင့်လိုက်လျှင် command၊ ပြင်ဆင်မှုနှင့် စဉ်းစားချက် အားလုံးကို မြင်ရပါသည်။
- **[ဖုန်းပေါ်တွင် အလုပ်လုပ်သည်။](../en/phone.md)** home screen တွင် ထည့်ထားပါက သင့်စက် မည်သည့်တစ်လုံးပေါ်တွင်မဆို pi အလုပ်ပြီးသည့်အခါ အသိပေးချက် ရရှိပါမည်။
- **[လမ်းကြောင်း ပြောင်းနိုင်သည်။](../en/chat.md)** pi အလုပ်လုပ်နေစဉ် နောက်ထပ် message ကို တန်းစီထားနိုင်သလို လမ်းကြောင်းလည်း ပြင်ပေးနိုင်ပါသည်။ ပုံနှင့် ဖိုင်များ ထည့်ပါ သို့မဟုတ် `!` ဖြင့် command run ပါ။
- **[Code ကို review လုပ်သည်။](../en/review-changes.md)** diff ကို ဖိုင်တစ်ခုချင်း ဖတ်ပြီး model တစ်ခုအား ရှင်းပြခိုင်းနိုင်ပါသည်။ စာကြောင်းများပေါ်တွင် မှတ်ချက်ရေးပြီး review ကို pi ထံ ပို့ပါ၊ ထို့နောက် commit လုပ်ပြီး pull request ဖွင့်ပါ။ project ၏ အခြားဖိုင်များကို [chat ဘေးတွင်](../en/follow-work.md#look-through-the-files-of-a-project) ဖတ်နိုင်ပါသည်။
- **[Terminal ပါဝင်သည်။](../en/browser-terminal.md)** session ၏ folder ထဲတွင် shell ဖွင့်နိုင်ပြီး ဖုန်းမှလည်း ရပါသည်။
- **[သင့် app ကို ပြသည်။](../en/preview.md)** သင့်ကွန်ပျူတာပေါ်ရှိ dev server ကို သင့်စက် မည်သည့်တစ်လုံးမှမဆို ဖွင့်ကြည့်ပါ။
- **[သင့်ကွန်ပျူတာများကို ချိတ်ဆက်ပေးသည်။](../en/machines.md)** သင့်စက်အားလုံး၏ session များကို sidebar တစ်ခုတည်းတွင် တွေ့ရပါသည်။
- **[Session တစ်ခုက အခြား session များကို စီမံနိုင်သည်။](../en/manage-sessions.md)** ၎င်းကို အလုပ်များစွာ ပေးလိုက်ပါ။ အလုပ်တစ်ခုစီအတွက် session တစ်ခု စတင်ပြီး လုပ်ဆောင်ချက်ကို စစ်ဆေးကာ သင့်ထံ ပြန်လည် အစီရင်ခံပါမည်။
- **[အချိန်ဇယားအတိုင်း run သည်။](../en/schedules.md)** မနက်တိုင်း သို့မဟုတ် cron expression ဖြင့် prompt ပို့ပါ။
- **[Terminal နှင့် session များ မျှဝေသုံးသည်။](../en/terminal.md)** တစ်ဖက်တွင် စပြီး အခြားတစ်ဖက်တွင် ဆက်လုပ်ပါ။
- **[pi ထံမှ အမိန့်ခံသည်။](../en/pi-web-ctl.md)** "~/blog တွင် session တစ်ခု စပါ"၊ "dark mode သို့ ပြောင်းပါ" ဟု ပြောလိုက်ရုံပင်။
- **[သင်ကြိုက်သလို ပုံစံပြင်နိုင်သည်။](../en/customize.md)** ကိုယ်ပိုင် theme များ၊ font များနှင့် ဘာသာစကား ၁၄ မျိုး။

## Screenshot များ

| စက်အားလုံး sidebar တစ်ခုတည်းတွင် | pi ဖန်တီးထားသော ဖိုင်များ |
|---|---|
| ![စက်နှစ်လုံး၏ project များကို sidebar တစ်ခုတည်းတွင် ပြထားပုံ](../assets/media/machines-dark.webp) | ![pi ဖန်တီးထားသော HTML စာမျက်နှာ၏ preview](../assets/media/artifacts-light.webp) |

![နောက်တစ်ကြိမ် run မည့်အချိန်ပါသော အချိန်ဇယား သုံးခု](../assets/media/schedules-light.webp)

![ဖုန်းပေါ်ရှိ pi-web: chat တစ်ခု၊ run တစ်ခု၏ အဆင့်များနှင့် project စာရင်း](../assets/pi-web-mobile-screenshot.png)

## pi အတွင်းရှိ command များ

| Command | လုပ်ဆောင်ချက် |
|---|---|
| `/web` | လက်ရှိ session ကို browser တွင် ဖွင့်သည် |
| `/remote` | ဖုန်းတွင် ဖွင့်ရန် code ကို ပြသည် |
| `/pi-web` | အခြေအနေကို ပြသည်။ `/pi-web help` က subcommand များကို စာရင်းပြသည်: start, stop, restart, install, update, uninstall, token နှင့် အခြားအရာများ |
| `/refresh` | browser မှ message များကို terminal session ထဲသို့ ယူသည် |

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

- **pi** သည် session တစ်ခုစီကို `~/.pi/agent/sessions/` ရှိ ဖိုင်တစ်ခုထဲသို့ ရေးသည်။ pi-web က ထိုဖိုင်များကိုပင် ဖတ်သောကြောင့် terminal နှင့် browser တွင် တူညီသော session များကို မြင်ရပါသည်။
- browser မှ chat လုပ်သော session တစ်ခုစီအတွက် pi-web သည် **`pi --mode rpc`** process တစ်ခု စတင်သည်။ အသုံးမပြုဘဲ ရှိနေသော process သည် ၁၀ မိနစ်အကြာတွင် ရပ်သွားပါသည်။
- **Tailscale Serve** သည် သင့်ကိုယ်ပိုင်စက်များသာ ဖွင့်နိုင်သော HTTPS လိပ်စာတစ်ခုကို pi-web အား ပေးသည်။

[တည်ဆောက်ပုံ](../../docs/architecture/README.md) · [ပြင်ဆင်သတ်မှတ်ခြင်း](../en/configuration.md)

## အကူအညီ

[ပြဿနာ ဖြေရှင်းနည်း](../en/troubleshooting.md) ဖြင့် စတင်ပါ။ [Telegram အဖွဲ့](https://t.me/+NJvFOTTa0wNjNTc9) တွင် မေးမြန်းပါ သို့မဟုတ် [issue ဖွင့်ပါ](https://github.com/ygncode/pi-web/issues)။

pi-web က သင့်အတွက် အသုံးဝင်ပါက star ပေးခြင်းဖြင့် အခြားသူများ ရှာတွေ့ရန် ကူညီနိုင်ပြီး [sponsor လုပ်ခြင်း](https://github.com/sponsors/setkyar) သို့မဟုတ် [ကော်ဖီတစ်ခွက်](https://buymeacoffee.com/setkyar) က ဤ project ဆက်လက်ရှင်သန်ရန် ကူညီပါသည်။

## Development

pi-web သည် အစောပိုင်းအဆင့်တွင် ရှိပါသေးသည်။ code မရေးမီ [issue ဖွင့်ပေးပါ](../../CONTRIBUTING.md)။

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### ကိုယ်ပိုင် build ကို run ခြင်း

release မထွက်သေးသော နောက်ဆုံးပေါ် code ကို အသုံးပြုရန် ဤ checkout ၏ build ကို သင့် အဓိက pi-web အဖြစ် run ပါ -

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

၎င်းသည် ပုံမှန် install နှင့် တူညီသော service၊ port၊ token နှင့် data ကို သုံးသောကြောင့် သင့် Tailscale URL ဆက်လက် အလုပ်လုပ်ပါသည်။ version ကို dev build အဖြစ် ပြပြီး (ဥပမာ `v0.0.1-beta.40-3-gabc1234`) app အတွင်းရှိ updater က dev build များကို မထိပါ။ ပထမဆုံး `make dev-install` လုပ်သည့်အခါ release binary ကို `~/.pi/agent/bin/pi-web.release` အဖြစ် သိမ်းထားပါသည်။ နောက်ပိုင်းတွင် `pi install npm:@ygncode/pi-web@beta` (သို့မဟုတ် `/pi-web update`) လုပ်ပါက release binary ပြန်ရောက်လာပါမည်။ သင့် build သို့ ပြန်ပြောင်းရန် `make dev-install` ကို ထပ် run ပါ။

## လိုင်စင်

[MIT](../../LICENSE)။ pi-web သည် community project တစ်ခုဖြစ်ပြီး pi နှင့် တရားဝင် ဆက်နွှယ်မှု မရှိပါ။
