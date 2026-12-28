<h1 align="center">pi-web</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dw/@ygncode/pi-web?label=downloads/wk&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [Filipino](README.fil.md) · **မြန်မာ** · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

pi-web သည် open-source coding agent ဖြစ်သော [pi](https://pi.dev) အတွက် ဝဘ်အင်တာဖေ့စ်တစ်ခု ဖြစ်ပါသည်။ ၎င်းသည် သင့်ကွန်ပျူတာပေါ်တွင် pi နှင့်အတူ အလုပ်လုပ်ပါသည်။ သင့် pi session များကို ဘရောက်ဆာ၊ သင့်ဖုန်း သို့မဟုတ် အခြားကွန်ပျူတာတစ်လုံးပေါ်တွင် ဖတ်ရှုနိုင်၊ ဆက်လက်လုပ်ဆောင်နိုင်ပြီး အသစ်စတင်နိုင်ပါသည်။

<a href="https://ygncode.github.io/pi-web/">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../assets/media/run-readme-light.webp" />
    <img src="../assets/media/run-readme-dark.webp" width="100%" alt="A message is sent in pi-web, and the steps of the answer appear one by one in a panel on the right" />
  </picture>
</a>

**[ဝဘ်ဆိုက်](https://ygncode.github.io/pi-web/)** · **[လမ်းညွှန်စာရွက်စာတမ်း](https://ygncode.github.io/pi-web/guide)** · **[Telegram အဖွဲ့](https://t.me/+NJvFOTTa0wNjNTc9)**

> [!WARNING]
> pi-web သည် **beta** အဆင့်တွင်သာ ရှိပါသေးသည်။ အပြောင်းအလဲများ ရှိနိုင်ပြီး တစ်ခါတစ်ရံ ချို့ယွင်းမှုများ ဖြစ်ပေါ်နိုင်ပါသည်။

## ထည့်သွင်းနည်း

သင့်တွင် [pi](https://pi.dev) ရှိရန် လိုအပ်ပါသည်။ ထို့နောက် အောက်ပါ command ကို run ပါ-

```bash
pi install npm:@ygncode/pi-web@beta
```

pi-web သည် အလိုအလျောက် စတင်မည်ဖြစ်ပြီး login ဝင်တိုင်း ပြန်လည်စတင်ပါမည်။ **npm 12 အသုံးပြုပါက** pi ကို ဖွင့်ပြီး `/pi-web install` ဟု တစ်ကြိမ် ရိုက်ထည့်ပါ။ `npm -v` ဖြင့် စစ်ဆေးနိုင်ပါသည်။ [အကြောင်းရင်း](../en/install.md#with-npm-12)

`http://127.0.0.1:31415` ကို ဖွင့်ပါ သို့မဟုတ် pi ထဲတွင် `/web` ဟု ရိုက်ထည့်ပါ။ macOS၊ Linux နှင့် Windows တို့တွင် အလုပ်လုပ်ပါသည်။ [အခြားထည့်သွင်းနည်းများ](../en/install.md)

**သင့်ဖုန်းပေါ်တွင်-** စက်နှစ်ခုလုံးကို [Tailscale](https://tailscale.com) နှင့် ချိတ်ဆက်ပြီး pi ထဲတွင် `/remote` ဟု ရိုက်ထည့်ကာ ကုဒ်ကို စကင်န်ဖတ်ပါ။ [အဆင့်ဆင့်လမ်းညွှန်](../en/phone.md)

> [!CAUTION]
> သင့် pi-web ကို ဖွင့်နိုင်သူတိုင်းသည် သင့်ကွန်ပျူတာပေါ်တွင် command များ run နိုင်ပါသည်။ ပုံမှန်အားဖြင့် သင့်ကွန်ပျူတာကိုယ်တိုင်ကသာ ဝင်ရောက်နိုင်ပါသည်။ ယင်းကို မပြောင်းလဲမီ [လုံခြုံရေးအကြောင်း ဖတ်ရှုပါ](../en/security.md)။

## လုပ်ဆောင်နိုင်ချက်များ

- **[အဖြေကို ဦးစွာပြသပေးခြင်း။](../en/follow-work.md)** agent ၏ လုပ်ဆောင်ချက်တစ်ခုစီကို စာကြောင်းတစ်ကြောင်းတည်းဖြင့် ပြသပေးပါသည်။ ၎င်းကို ဖွင့်ကြည့်ပါက command၊ တည်းဖြတ်မှုနှင့် တွေးခေါ်မှုအဆင့်တိုင်းကို မြင်တွေ့နိုင်ပါသည်။
- **[သင့်ဖုန်းပေါ်တွင် အသုံးပြုနိုင်ခြင်း။](../en/phone.md)** home screen သို့ ထည့်သွင်းထားနိုင်ပြီး pi အလုပ်ပြီးဆုံးသည့်အခါ အသိပေးချက် (notification) လက်ခံရရှိနိုင်ပါသည်။
- **[လမ်းကြောင်းပြောင်းလဲညွှန်ကြားနိုင်ခြင်း။](../en/chat.md)** pi အလုပ်လုပ်နေစဉ် နောက်ထပ်မက်ဆေ့ချ်များကို တန်းစီထားနိုင် သို့မဟုတ် လမ်းညွှန်ချက်ပြောင်းလဲနိုင်ပါသည်။ ပုံများ၊ ဖိုင်များနှင့် command များ ထည့်သွင်းနိုင်ပါသည်။
- **[ကုဒ်များကို ပြန်လည်စစ်ဆေးနိုင်ခြင်း။](../en/review-changes.md)** diff ရှိ စာကြောင်းများပေါ်တွင် မှတ်ချက်ပေးပြီး review ကို pi ထံ ပေးပို့ကာ commit လုပ်ပြီး pull request ဖွင့်နိုင်ပါသည်။
- **[သင့်ကွန်ပျူတာများကို ချိတ်ဆက်ပေးခြင်း။](../en/machines.md)** သင့်စက်အားလုံးရှိ session များကို sidebar တစ်ခုတည်းတွင် စုစည်းကြည့်ရှုနိုင်ပါသည်။
- **[session တစ်ခုက အခြား session များကို စီမံခန့်ခွဲနိုင်ခြင်း။](../en/manage-sessions.md)** အလုပ်များစွာကို တစ်ပြိုင်နက် ပေးအပ်နိုင်ပါသည်။ ၎င်းက အလုပ်တစ်ခုစီအတွက် session တစ်ခုစီ စတင်ပေးပြီး အလုပ်ကို စစ်ဆေးကာ သင့်ထံ ပြန်လည်အစီရင်ခံပါမည်။
- **[အချိန်ဇယားဖြင့် အလုပ်လုပ်ခြင်း။](../en/schedules.md)** မနက်တိုင်း သို့မဟုတ် cron expression ဖြင့် prompt များကို အလိုအလျောက် ပေးပို့နိုင်ပါသည်။
- **[terminal နှင့် session များကို မျှဝေအသုံးပြုခြင်း။](../en/terminal.md)** တစ်နေရာတွင် စတင်ပြီး အခြားတစ်နေရာတွင် ဆက်လက်လုပ်ဆောင်နိုင်ပါသည်။
- **[pi ထံမှ အမိန့်များကို လက်ခံလုပ်ဆောင်ခြင်း။](../en/pi-web-ctl.md)** "Start a session in ~/blog"၊ "switch to dark mode" စသည်ဖြင့် တိုက်ရိုက်ခိုင်းစေနိုင်ပါသည်။
- **[သင့်စိတ်ကြိုက် ပုံစံပြောင်းလဲနိုင်ခြင်း။](../en/customize.md)** ကိုယ်ပိုင် theme များ၊ ဖောင့်များနှင့် ဘာသာစကား ၁၄ မျိုး ပါဝင်ပါသည်။

## ဖန်သားပြင်ပုံရိပ်များ

| ပြောင်းလဲမှုများကို စစ်ဆေးခြင်း | စက်အားလုံးကို sidebar တစ်ခုတည်းတွင် ကြည့်ရှုခြင်း |
|---|---|
| ![စာကြောင်းတစ်ခုပေါ်တွင် မှတ်ချက်ပါရှိသော ပြောင်းလဲထားသည့် ဖိုင်နှစ်ခုကို ဘေးချင်းယှဉ်ပြထားပုံ](../assets/media/diff-dark.webp) | ![စက်နှစ်လုံး၏ ပရောဂျက်များကို sidebar တစ်ခုတည်းတွင် ပြထားပုံ](../assets/media/machines-dark.webp) |
| **အချိန်ဇယားများ** | **pi ဖန်တီးထားသော ဖိုင်များ** |
| ![နောက်တစ်ကြိမ် run မည့်အချိန်များနှင့်အတူ အချိန်ဇယားသုံးခု](../assets/media/schedules-light.webp) | ![pi ဖန်တီးထားသော HTML စာမျက်နှာ၏ အစမ်းကြည့်ရှုပုံ](../assets/media/artifacts-light.webp) |

![ဖုန်းပေါ်ရှိ pi-web - စကားပြောခန်း၊ လုပ်ဆောင်မှုအဆင့်များနှင့် ပရောဂျက်စာရင်း](../assets/pi-web-mobile-screenshot.png)

## pi အတွင်းရှိ Command များ

| Command | လုပ်ဆောင်ချက် |
|---|---|
| `/web` | လက်ရှိ session ကို ဘရောက်ဆာတွင် ဖွင့်ပေးသည် |
| `/remote` | သင့်ဖုန်းပေါ်တွင် ဖွင့်ရန် ကုဒ်တစ်ခု ပြသပေးသည် |
| `/pi-web` | အခြေအနေကို ပြသပေးသည်။ `/pi-web help` သည် start, stop, restart, install, update, uninstall, token နှင့် အခြား subcommand များကို စာရင်းပြပေးသည် |
| `/refresh` | ဘရောက်ဆာမှ မက်ဆေ့ချ်များကို terminal session ထဲသို့ ဖတ်ယူပေးသည် |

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

- **pi** သည် session တစ်ခုစီကို `~/.pi/agent/sessions/` အတွင်းရှိ ဖိုင်တစ်ခုတွင် ရေးသားသိမ်းဆည်းပါသည်။ pi-web သည် ထိုဖိုင်များကိုပင် ဖတ်ရှုသောကြောင့် terminal နှင့် ဘရောက်ဆာတွင် တူညီသော session များကို ပြသပေးပါသည်။
- ဘရောက်ဆာတွင် သင်စကားပြောနေသော session တစ်ခုစီအတွက် pi-web သည် **`pi --mode rpc`** process တစ်ခုကို စတင်ပေးပါသည်။ အသုံးမပြုဘဲ ၁၀ မိနစ်ကြာပါက ၎င်းသည် အလိုအလျောက် ပိတ်သွားပါမည်။
- **Tailscale Serve** သည် သင့်ကိုယ်ပိုင်စက်များသာ ဖွင့်နိုင်သော HTTPS လိပ်စာတစ်ခုကို pi-web အတွက် ပေးအပ်ပါသည်။

[ဗိသုကာပုံစံ](../../docs/architecture/README.md) · [ပြင်ဆင်သတ်မှတ်မှု](../en/configuration.md)

## အကူအညီ

[ပြဿနာဖြေရှင်းနည်း](../en/troubleshooting.md) ဖြင့် စတင်ကြည့်ရှုပါ။ [Telegram အဖွဲ့](https://t.me/+NJvFOTTa0wNjNTc9) တွင် မေးမြန်းနိုင်သည် သို့မဟုတ် [issue တစ်ခု ဖွင့်နိုင်ပါသည်](https://github.com/ygncode/pi-web/issues)။

pi-web သည် သင့်အတွက် အသုံးဝင်ပါက star ပေးခြင်းဖြင့် အခြားသူများ ရှာတွေ့ရန် ကူညီနိုင်ပြီး [ပံ့ပိုးကူညီမှု (sponsorship)](https://github.com/sponsors/setkyar) သို့မဟုတ် [ကော်ဖီတစ်ခွက်](https://buymeacoffee.com/setkyar) ဖြင့် ဆက်လက်ဖွံ့ဖြိုးတိုးတက်အောင် ကူညီနိုင်ပါသည်။

## ဖွံ့ဖြိုးတိုးတက်ရေး (Development)

pi-web သည် အစောပိုင်းအဆင့်တွင်သာ ရှိပါသေးသည်။ ကုဒ်မရေးသားမီ [issue တစ်ခု ဖွင့်ပေးပါ](../../CONTRIBUTING.md)။

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### သင့်ကိုယ်ပိုင် build ကို run ခြင်း

မထုတ်ဝေရသေးမီ နောက်ဆုံးပေါ်ကုဒ်ကို အသုံးပြုရန် ဤ checkout ၏ build ကို သင့်အဓိက pi-web အဖြစ် run နိုင်ပါသည်-

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

၎င်းသည် ပုံမှန်ထည့်သွင်းမှုနှင့် တူညီသော service၊ port၊ token နှင့် ဒေတာများကို အသုံးပြုသောကြောင့် သင့် Tailscale URL သည် ဆက်လက်အလုပ်လုပ်နေပါမည်။ ဗားရှင်းကို dev build အဖြစ် ပြသမည်ဖြစ်ပြီး (ဥပမာ `v0.0.1-beta.40-3-gabc1234`)၊ အက်ပ်အတွင်းရှိ updater သည် dev build များကို မထိခိုက်စေဘဲ ချန်ထားပါမည်။ ပထမဆုံး `make dev-install` သည် release binary ကို `~/.pi/agent/bin/pi-web.release` အဖြစ် သိမ်းဆည်းထားပါမည်။ နောက်ပိုင်းတွင် `pi install npm:@ygncode/pi-web@beta` (သို့မဟုတ် `/pi-web update`) ကို run ပါက release binary ကို ပြန်လည်ထည့်သွင်းပေးမည်ဖြစ်ပြီး သင့် build သို့ ပြန်ပြောင်းရန် `make dev-install` ကို ထပ်မံ run နိုင်ပါသည်။

## လိုင်စင်

[MIT](../../LICENSE)။ pi-web သည် community project တစ်ခုဖြစ်ပြီး pi နှင့် တရားဝင်ဆက်စပ်မှု မရှိပါ။
