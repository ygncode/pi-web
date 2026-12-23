<h1 align="center">pi-web (Remote Control Your Pi)</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dt/@ygncode/pi-web?label=downloads&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [Filipino](README.fil.md) · **မြန်မာ** · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

---
<div align="center">

သင့် [pi](https://pi.dev) coding agent ကို သင့်ဖုန်း၊ တက်ဘလက် သို့မဟုတ် လက်ပ်တော့ကနေ မောင်းနှင်ပါ — သင့်ကွန်ရက်ပေါ်မှာ ဘယ်နေရာကမဆို၊ သို့မဟုတ် Tailscale ကတစ်ဆင့် အဝေးကနေ။

၎င်းဟာ PWA အပြည့်အဝ ဖြစ်တာကြောင့် မည်သည့်စက်ပစ္စည်းမှာမဆို native app တစ်ခုလို ထည့်သွင်းပြီး အသုံးပြုနိုင်ပါတယ်။ ၎င်းကို သင့်ကိုယ်ပိုင် AI workspace တစ်ခုလို့ သဘောထားနိုင်ပါတယ် — Claude ရဲ့ Cowork နဲ့တူပေမယ့် မတူညီတဲ့ မော်ဒယ်တွေနဲ့ — မော်ဒယ်တွေကြားမှာ စကားပြောခြင်း၊ သင့်ဖုန်းကနေ ကုဒ်ရေးခြင်း၊ ဒါမှမဟုတ် သင့်စက်ပေါ်မှာ ရှင်သန်နေတဲ့ [ကိုယ်ပိုင်လက်ထောက်](user-docs/en/personal-assistant.md) အဖြစ် ပြောင်းလဲပါ။

သင့်အတွက် ဖြစ်အောင်လုပ်ပါ: အပြင်အဆင်တွေနဲ့ ဖောင့်တွေကို ပြောင်းပါ၊ သင့်ကိုယ်ပိုင်ဘာသာစကားနဲ့လည်း အသုံးပြုပါ — pi-web ဟာ ဘာသာစကားများစွာနဲ့ ပါလာပြီး သင့်ကိုယ်ပိုင် ဘာသာစကားကိုလည်း ထည့်နိုင်ပါတယ်။ နောက်ထပ် အင်္ဂါရပ်တွေ လာနေဆဲပါ၊ ဒါပေမယ့် ပွစိပွစိ ဖြစ်မှာမဟုတ်ပါဘူး: သင်မလိုအပ်တဲ့ အရာတိုင်းကို settings ထဲမှာ ပိတ်ထားနိုင်ပါတယ်။

</div>

> [!WARNING]
> pi-web ဟာ လက်ရှိ **beta** အဆင့်မှာပဲ ရှိပါသေးတယ်။ အရာတွေ ပြောင်းလဲပြီး ပျက်စီးနိုင်ပါတယ်။

> [!TIP]
> အသစ်ရောက်လာသူလား။ အင်္ဂါရပ်တွေ၊ ထည့်သွင်းနည်းအဆင့်တွေနဲ့ အကြံပြုချက်တွေရဲ့ အပြည့်အဝ ခရီးစဉ်အတွက် **[အသုံးပြုသူလမ်းညွှန်ကို ဖတ်ပါ →](user-docs/en/README.md)**။ ([အခြားဘာသာစကားများ →](../README.md))

## မျက်နှာပြင်ပုံများ

<div align="center">
  <img src="../assets/pi-web-desktop-screenshot.png" alt="Desktop" width="90%" /><br />
  <em>ဒက်စတော့</em>
  <br /><br />
  <img src="../assets/pi-web-mobile-screenshot.png" alt="Mobile" width="90%" /><br />
  <em>မိုဘိုင်း</em>
</div>

## ဘယ်လို ချိတ်ဆက်အလုပ်လုပ်သလဲ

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

- **pi** ဟာ အလုပ်လုပ်နေစဉ်မှာ စကားပြောခန်း JSONL ကို `~/.pi/agent/sessions/` ထဲကို ရေးသားပါတယ်။
- **pi-web** ဟာ အဲဒီဖိုင်တွေကို ဖတ်ပြီး၊ ဘရောက်ဆာမှာ ပြသကာ၊ SSE ကတစ်ဆင့် live updates တွေကို stream လုပ်ပေးတဲ့ Go server တစ်ခုဖြစ်ပါတယ်။
- **pi --mode rpc** worker တွေဟာ ဘရောက်ဆာကနေ စတင်တဲ့ စကားပြောခန်းကို ကိုင်တွယ်ပါတယ် — session တစ်ခုလျှင် တစ်ခု၊ ၁၀ မိနစ် အသုံးမပြုဘဲနေရင် ရပ်ဆိုင်းပစ်ပါတယ်။
- **fsnotify** ဟာ sessions directory ကို စောင့်ကြည့်ပြီး အထွက်အသစ်ထွက်တာနဲ့ မီလီစက္ကန့်အနည်းငယ်အတွင်း ဘရောက်ဆာက ပြန်တင်ပါတယ်။
- **Tailscale Serve** ဟာ localhost server ကို သင့် tailnet ပေါ်မှာ HTTPS endpoint တစ်ခုအဖြစ် ထုတ်ပြန်ပေးပါတယ်။

## ထည့်သွင်းခြင်း

```bash
pi install npm:@ygncode/pi-web@beta
```

ဒါပါပဲ — ၎င်းဟာ သင့်တော်တဲ့ binary ကို ဒေါင်းလုဒ်လုပ်ပြီး၊ auto-start ကို ပြင်ဆင်ကာ `/web`, `/pi-web`, `/remote` နဲ့ `/refresh` commands တွေကို မှတ်ပုံတင်ပေးပါတယ်။

ထည့်သွင်းပြီးတာနဲ့ သင့်ဘရောက်ဆာမှာ `http://127.0.0.1:31415` ကို ဖွင့်ပါ။ pi ကနေ၊ လက်ရှိ session ကို သင့်ဘရောက်ဆာမှာ ချက်ချင်းဖွင့်ဖို့ `/web` ကို အသုံးပြုပါ။ သင့်စက်မှာ Tailscale အလုပ်လုပ်နေရင်၊ pi-web ဟာ သင့် tailnet ပေါ်မှာ HTTPS endpoint တစ်ခုကို အလိုအလျောက် ထုတ်ပြန်ပေးပါတယ် — သင့် tailnet ပေါ်က မည်သည့်စက်ပစ္စည်းအတွက်မဆို QR code နဲ့ URL ရဖို့ pi ကနေ `/remote` ကို အသုံးပြုပါ။

> **macOS အဝေးသုံးစွဲမှု:** Tailscale ကို interactive နည်းနဲ့ ထည့်သွင်းပြီး ဖွင့်ပါ၊ administrator prompt ကို အတည်ပြုကာ ဝင်ရောက်ပါ။ ထို့နောက် `/pi-web restart` ကို run ပြီး၊ နောက်မှာ `/remote` ကို run ပါ။

လက်ဖြင့် ထည့်သွင်းခြင်း၊ binary ဒေါင်းလုဒ်များ သို့မဟုတ် source ကနေ build လုပ်ခြင်းအတွက် [user-docs/install.md](user-docs/en/install.md) ကို ကြည့်ပါ။

## Pi ပေါင်းစည်းမှု

`pi install npm:@ygncode/pi-web@beta` ပြီးနောက် သင်ရရှိမှာက:

| ကွန်မန့် | ဘာလုပ်ပေးသလဲ |
|---------|--------------|
| `/web` | လက်ရှိ session ကို သင့်ဘရောက်ဆာမှာ ဖွင့်ပါ (SSH-aware: ဘရောက်ဆာကို ကျော်ပြီး URL ကိုပဲ ပြသပါတယ်) |
| `/pi-web` | အခြေအနေ၊ ဗားရှင်း၊ server ကို start/stop/restart လုပ်ခြင်း၊ သို့မဟုတ် update လုပ်ခြင်းကို ပြသပါ |
| `/remote` | Tailscale ကတစ်ဆင့် အဝေးသုံးစွဲမှုအတွက် QR code နဲ့ URL ကို ပြသပါ |
| `/refresh` | အဝေးဘရောက်ဆာတွေကနေ ရေးသားထားတဲ့ မက်ဆေ့ခ်ျအသစ်တွေကို terminal session ထဲကို ပြန်ဆွဲယူပါ |

Session **အလိုအလျောက် ခေါင်းစဉ်ပေးခြင်း (auto-titling)** ဟာ pi-web ကိုယ်တိုင်မှာ တည်ဆောက်ထားပြီး `/settings` စာမျက်နှာမှာ ပြင်ဆင်နိုင်ပါတယ်။ ၎င်းဟာ **မူလအားဖြင့် ဖွင့်ထားပြီး** session တွေကို အလိုအလျောက် အမည်ပေးပါတယ်။ သင်ရွေးချယ်နိုင်တာတွေက:

- **ဘယ်အချိန်မှာ ခေါင်းစဉ်ပေးမလဲ** — session တစ်ခုလျှင် တစ်ကြိမ်၊ သို့မဟုတ် မက်ဆေ့ခ်ျအသစ်တိုင်းမှာ (မူလသတ်မှတ်ချက်)။
- **ခေါင်းစဉ်ပေးတဲ့ မော်ဒယ်** — မူလအားဖြင့် အခမဲ့၊ ချက်ချင်းရလဒ်ထွက်တဲ့ **built-in word heuristic (AI မပါ)** ဖြစ်ပြီး၊ ပိုစမတ်ကျတဲ့ မော်ဒယ်ရေးတဲ့ ခေါင်းစဉ်တွေအတွက် မော်ဒယ်တစ်ခုကို ရွေးချယ်နိုင်ပါတယ် (ဥပမာ သေးငယ်/မြန်ဆန်တဲ့တစ်ခု)။

ဒီ package ဟာ pi-web binary ကို `~/.pi/agent/bin/pi-web` မှာ ထည့်သွင်းပေးပြီး login လုပ်တဲ့အခါ auto-start ကိုလည်း ပြင်ဆင်ပေးပါတယ်။

## Login လုပ်တဲ့အခါ Auto-Start

`pi install npm:@ygncode/pi-web@beta` command က ဒါကို အလိုအလျောက် ပြင်ဆင်ပေးပါတယ်:

| OS | ယန္တရား |
|----|-----------|
| macOS | `~/Library/LaunchAgents/com.pi-web.plist` တွင် launchd plist |
| Linux | `~/.config/systemd/user/pi-web.service` တွင် systemd user service |
| Windows | `~/.config/pi-web/` ထဲမှာ hidden starter တစ်ခုကို ဖွင့်တဲ့ `HKCU` Run-key entry |

အဝေးသုံးစွဲမှုအတွက် token သတ်မှတ်ဖို့ `~/.config/pi-web/env` ကို ဖန်တီးပါ:

```
PI_WEB_TOKEN=your-token-here
```

အသေးစိတ်အတွက် (လက်ဖြင့်ပြင်ဆင်ခြင်း၊ စိတ်ကြိုက် ports၊ non-loopback binds) [user-docs/install.md](user-docs/en/install.md) ကို ကြည့်ပါ။

## ဖွံ့ဖြိုးရေး

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### သင့်ကိုယ်ပိုင် build ကို run ပါ

မထွက်သေးတဲ့ နောက်ဆုံးကုဒ်ကို အသုံးပြုဖို့၊ ဒီ checkout ရဲ့ build ကို သင့်အဓိက pi-web အဖြစ် run ပါ:

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

၎င်းဟာ ပုံမှန် install နဲ့ တူညီတဲ့ service, port, token နဲ့ data ကို အသုံးပြုတာကြောင့် သင့် Tailscale URL ဟာ ဆက်အလုပ်လုပ်နေပါတယ်။ ဗားရှင်းဟာ dev build အဖြစ် ပြသပါတယ် (ဥပမာ `v0.0.1-beta.40-3-gabc1234`), ပြီးတော့ in-app updater ဟာ dev builds တွေကို မထိပါဘူး။ ပထမ `make dev-install` ဟာ release binary ကို `~/.pi/agent/bin/pi-web.release` အဖြစ် သိမ်းထားပါတယ်။ နောက်ပိုင်း `pi install npm:@ygncode/pi-web@beta` (သို့မဟုတ် `/pi-web update`) ဟာ release binary ကို ပြန်ထည့်ပေးပါတယ်; သင့် build ကို ပြန်ပြောင်းဖို့ `make dev-install` ကို ထပ်မံ run ပါ။
