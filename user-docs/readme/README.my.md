<h1 align="center">pi-web (Remote Control Your Pi)</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dt/@ygncode/pi-web?label=downloads&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [Filipino](README.fil.md) · **မြန်မာ** · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

<div align="center">

သင့် [pi](https://pi.dev) coding agent ကို ဖုန်း၊ တက်ဘလက် သို့မဟုတ် လက်ပ်တော့မှ မောင်းနှင်ပါ — သင့်ကွန်ရက်အတွင်း ဘယ်နေရာကမဆို၊ သို့မဟုတ် Tailscale မှတစ်ဆင့် အဝေးကနေ အသုံးပြုနိုင်ပါသည်။

၎င်းသည် PWA အပြည့်အစုံဖြစ်သောကြောင့် မည်သည့်စက်တွင်မဆို ထည့်သွင်းပြီး native app တစ်ခုကဲ့သို့ အသုံးပြုနိုင်သည်။ သင့်ကိုယ်ပိုင် AI လုပ်ငန်းခွင်တစ်ခုဟု မှတ်ယူနိုင်ပါသည် — Claude ၏ Cowork နှင့် ဆင်တူသော်လည်း မော်ဒယ်အမျိုးမျိုးကို သုံးနိုင်သည် — မော်ဒယ်မျိုးစုံဖြင့် စကားပြောပါ၊ ဖုန်းမှ ကုဒ်ရေးပါ၊ သို့မဟုတ် သင့်စက်ပေါ်တွင် နေထိုင်သော [ကိုယ်ပိုင်လက်ထောက်](user-docs/en/personal-assistant.md) တစ်ဦးအဖြစ် ပြောင်းလဲလိုက်ပါ။

သင့်စိတ်ကြိုက် ပြင်ဆင်ပါ — theme နှင့် ဖောင့်များကို ပြောင်းလဲပြီး သင့်ကိုယ်ပိုင်ဘာသာစကားဖြင့် အသုံးပြုပါ။ pi-web တွင် ဘာသာစကားများစွာ ပါဝင်ပြီး သင့်ဘာသာစကားကိုလည်း ထပ်ထည့်နိုင်သည်။ လုပ်ဆောင်ချက်အသစ်များ ထပ်မံလာဦးမည်ဖြစ်သော်လည်း ဖောင်းပွလာမည်မဟုတ်ပါ — မလိုအပ်သည့်အရာမှန်သမျှကို ဆက်တင်များတွင် ပိတ်ထားနိုင်ပါသည်။

</div>

> [!WARNING]
> pi-web သည် လက်ရှိတွင် **beta** အဆင့်၌ ရှိနေပါသည်။ အရာများ ပြောင်းလဲနိုင်ပြီး ပျက်စီးမှုများ ရှိလာနိုင်ပါသည်။

> [!TIP]
> အသစ်ရောက်လာသူလား။ လုပ်ဆောင်ချက်များ၊ ထည့်သွင်းပုံအဆင့်ဆင့်နှင့် အကြံပြုချက်များကို အပြည့်အစုံ လေ့လာရန် **[အသုံးပြုသူလမ်းညွှန်ကို ဖတ်ပါ →](user-docs/en/README.md)**။ ([အခြားဘာသာစကားများ →](../README.md))

## ဖန်သားပြင်ပုံများ

<div align="center">
  <img src="../assets/pi-web-desktop-screenshot.png" alt="Desktop" width="90%" /><br />
  <em>ဒက်စ်တော့</em>
  <br /><br />
  <img src="../assets/pi-web-mobile-screenshot.png" alt="Mobile" width="90%" /><br />
  <em>မိုဘိုင်း</em>
</div>

## အစိတ်အပိုင်းများ ချိတ်ဆက်အလုပ်လုပ်ပုံ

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

- **pi** သည် အလုပ်လုပ်နေစဉ် စကားဝိုင်း JSONL ကို `~/.pi/agent/sessions/` ထဲသို့ ရေးသည်။
- **pi-web** သည် ထိုဖိုင်များကို ဖတ်ပြီး ဘရောက်ဇာတွင် ပြသကာ SSE မှတစ်ဆင့် တိုက်ရိုက်အပ်ဒိတ်များ ပေးပို့သော Go ဆာဗာဖြစ်သည်။
- **pi --mode rpc** worker များသည် ဘရောက်ဇာမှ စတင်သော chat ကို ကိုင်တွယ်သည် — session တစ်ခုလျှင် တစ်ခုဖြစ်ပြီး ၁၀ မိနစ် အသုံးမပြုဘဲနေပါက ရပ်သိမ်းသည်။
- **fsnotify** သည် sessions ဖိုင်တွဲကို စောင့်ကြည့်သောကြောင့် output အသစ်ထွက်ပြီး မီလီစက္ကန့်ပိုင်းအတွင်း ဘရောက်ဇာက ပြန်လည်ဖွင့်ပေးသည်။
- **Tailscale Serve** သည် localhost ဆာဗာကို သင့် tailnet ပေါ်တွင် HTTPS endpoint အဖြစ် ထုတ်လွှင့်ပေးသည်။

## ထည့်သွင်းခြင်း

```bash
pi install npm:@ygncode/pi-web@beta
```

ဒါပါပဲ — ၎င်းသည် ကိုက်ညီသော binary ကို ဒေါင်းလုဒ်လုပ်ပြီး အလိုအလျောက်စတင်ခြင်းကို သတ်မှတ်ကာ `/web`၊ `/pi-web`၊ `/remote` နှင့် `/refresh` command များကို မှတ်ပုံတင်ပေးသည်။

ထည့်သွင်းပြီးပါက ဘရောက်ဇာတွင် `http://127.0.0.1:31415` ကို ဖွင့်ပါ။ လက်ရှိ session ကို ဘရောက်ဇာတွင် ချက်ချင်းဖွင့်ရန် pi မှ `/web` ကို သုံးပါ။ သင့်စက်တွင် Tailscale အလုပ်လုပ်နေပါက pi-web သည် သင့် tailnet ပေါ်တွင် HTTPS endpoint တစ်ခုကို အလိုအလျောက် ထုတ်လွှင့်ပေးသည် — သင့် tailnet ပေါ်ရှိ မည်သည့်စက်အတွက်မဆို QR ကုဒ်နှင့် URL ရယူရန် pi မှ `/remote` ကို သုံးပါ။

> **macOS အဝေးမှ ဝင်ရောက်ခြင်း-** Tailscale ကို ကိုယ်တိုင်ထည့်သွင်းဖွင့်လှစ်ပြီး administrator ခွင့်ပြုချက်တောင်းခံမှုကို အတည်ပြုကာ အကောင့်ဝင်ပါ။ ထို့နောက် `/pi-web restart` ကို run ပြီး `/remote` ကို ဆက်လက် run ပါ။

ကိုယ်တိုင်ထည့်သွင်းခြင်း၊ binary ဒေါင်းလုဒ်များ သို့မဟုတ် source မှ build လုပ်ခြင်းအတွက် [user-docs/install.md](user-docs/en/install.md) ကို ကြည့်ပါ။

## စက်အများအပြား

pi-web တစ်ခုတည်းဖြင့် သင့်အခြားစက်များပေါ်ရှိ pi session များကိုလည်း Tailscale မှတစ်ဆင့် အသုံးပြုနိုင်သည် — ၎င်းတို့ကို **Settings → Machines** အောက်တွင် ထည့်ပြီး header မှ တစ်ခုနှင့်တစ်ခု ပြောင်းသုံးပါ။ [သတ်မှတ်ပုံ](user-docs/en/install.md#use-your-other-machines) ကို ကြည့်ပါ။

> [!WARNING]
> pi-web တစ်ခုကို အသုံးပြုခွင့်ရှိသူ မည်သူမဆို ၎င်းတွင် ထည့်ထားသော စက်တိုင်းပေါ်၌ command များကို run နိုင်သည်။

## Pi နှင့် ပေါင်းစပ်ခြင်း

`pi install npm:@ygncode/pi-web@beta` ပြီးနောက် အောက်ပါတို့ကို ရရှိမည်-

| Command | လုပ်ဆောင်ချက် |
|---------|--------------|
| `/web` | လက်ရှိ session ကို ဘရောက်ဇာတွင် ဖွင့်သည် (SSH ကို သိရှိသည်- ဘရောက်ဇာမဖွင့်ဘဲ URL ကိုသာ ပြသည်) |
| `/pi-web` | အခြေအနေ၊ ဗားရှင်း သို့မဟုတ် binary path ကို ပြသည်၊ ဆာဗာကို စတင်/ရပ်တန့်/ပြန်လည်စတင်သည်၊ access token ကို ပြသည် သို့မဟုတ် သတ်မှတ်သည်၊ အပ်ဒိတ်လုပ်သည် (`/pi-web help` က subcommand များကို စာရင်းပြသည်) |
| `/remote` | Tailscale မှတစ်ဆင့် အဝေးမှ ဝင်ရောက်ရန် QR ကုဒ်နှင့် URL ကို ပြသည် |
| `/refresh` | အဝေးရှိ ဘရောက်ဇာများမှ ရေးထားသော မက်ဆေ့ချ်အသစ်များကို terminal session ထဲသို့ ပြန်ဆွဲယူသည် |

Session **ခေါင်းစဉ်အလိုအလျောက်တပ်ခြင်း** သည် pi-web ထဲတွင် တစ်ပါတည်းပါဝင်ပြီး `/settings` စာမျက်နှာတွင် ချိန်ညှိနိုင်သည်။ ၎င်းကို **မူလအတိုင်း ဖွင့်ထားပြီး** session များကို အလိုအလျောက် အမည်ပေးသည်။ အောက်ပါတို့ကို ရွေးချယ်နိုင်သည်-

- **ခေါင်းစဉ်တပ်မည့်အချိန်** — session တစ်ခုလျှင် တစ်ကြိမ်၊ သို့မဟုတ် မက်ဆေ့ချ်အသစ်တိုင်းတွင် (မူလသတ်မှတ်ချက်)။
- **ခေါင်းစဉ်မော်ဒယ်** — မူလအားဖြင့် အခမဲ့၊ ချက်ချင်းရသော **တစ်ပါတည်းပါ စကားလုံးအခြေပြုနည်းလမ်း (AI မပါ)** ကို သုံးသည်၊ သို့မဟုတ် မော်ဒယ်က ရေးပေးသော ပိုမိုကောင်းမွန်သည့် ခေါင်းစဉ်များအတွက် မော်ဒယ်တစ်ခု (ဥပမာ သေးငယ်/မြန်ဆန်သော မော်ဒယ်) ကို ရွေးပါ။

ဤ package သည် pi-web binary ကို `~/.pi/agent/bin/pi-web` တွင် ထည့်သွင်းပေးပြီး login ဝင်ချိန်တွင် အလိုအလျောက်စတင်ရန်လည်း သတ်မှတ်ပေးသည်။

## Login ဝင်ချိန်တွင် အလိုအလျောက်စတင်ခြင်း

`pi install npm:@ygncode/pi-web@beta` command သည် ၎င်းကို အလိုအလျောက် သတ်မှတ်ပေးသည်-

| OS | လုပ်ဆောင်ပုံစနစ် |
|----|-----------|
| macOS | `~/Library/LaunchAgents/com.pi-web.plist` ရှိ launchd plist |
| Linux | `~/.config/systemd/user/pi-web.service` ရှိ systemd အသုံးပြုသူ service |
| Windows | `~/.config/pi-web/` ထဲရှိ နောက်ကွယ်မှ အလုပ်လုပ်သော starter ကို ဖွင့်ပေးသည့် `HKCU` Run-key entry |

အဝေးမှ ဝင်ရောက်ရန် token သတ်မှတ်လိုပါက `~/.config/pi-web/env` ကို ဖန်တီးပါ-

```
PI_WEB_TOKEN=your-token-here
```

နောက်ထပ်အသေးစိတ်များ (ကိုယ်တိုင်သတ်မှတ်ခြင်း၊ စိတ်ကြိုက် port များ၊ loopback မဟုတ်သော bind များ) အတွက် [user-docs/install.md](user-docs/en/install.md) ကို ကြည့်ပါ။

## ဖွံ့ဖြိုးရေး

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### သင့်ကိုယ်ပိုင် build ကို run ခြင်း

နောက်ဆုံးပေါ်ကုဒ်ကို ထုတ်ပြန်ခြင်းမပြုမီ အသုံးပြုရန် ဤ checkout ၏ build ကို သင့်အဓိက pi-web အဖြစ် run ပါ-

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

၎င်းသည် ပုံမှန်ထည့်သွင်းမှုနှင့် တူညီသော service၊ port၊ token နှင့် ဒေတာကို သုံးသောကြောင့် သင့် Tailscale URL သည် ဆက်လက်အလုပ်လုပ်မည်။ ဗားရှင်းကို dev build အဖြစ် ပြသပြီး (ဥပမာ `v0.0.1-beta.40-3-gabc1234`) app အတွင်းရှိ updater သည် dev build များကို မထိပါ။ ပထမဆုံး `make dev-install` သည် release binary ကို `~/.pi/agent/bin/pi-web.release` အဖြစ် သိမ်းထားသည်။ နောက်ပိုင်းတွင် `pi install npm:@ygncode/pi-web@beta` (သို့မဟုတ် `/pi-web update`) ကို run ပါက release binary ကို ပြန်ထည့်ပေးမည်ဖြစ်ပြီး သင့် build သို့ ပြန်ပြောင်းရန် `make dev-install` ကို ထပ်မံ run ပါ။
