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

သင့် [pi](https://pi.dev) coding agent ကို ဖုန်း၊ တက်ဘလက် သို့မဟုတ် လက်ပ်တော့ကနေ ထိန်းချုပ်အသုံးပြုပါ — သင့်ကွန်ရက်အတွင်း ဘယ်နေရာကမဆို၊ ဒါမှမဟုတ် Tailscale မှတစ်ဆင့် အဝေးကနေ အသုံးပြုနိုင်ပါတယ်။

ဒါဟာ PWA အပြည့်အစုံဖြစ်လို့ ဘယ်စက်မှာမဆို ထည့်သွင်းပြီး native app တစ်ခုလို သုံးနိုင်ပါတယ်။ သင့်ကိုယ်ပိုင် AI လုပ်ငန်းခွင်တစ်ခုလို့ မြင်ကြည့်ပါ — Claude ရဲ့ Cowork လိုပါပဲ၊ ဒါပေမဲ့ မော်ဒယ်အမျိုးမျိုးနဲ့ပါ — မော်ဒယ်မျိုးစုံနဲ့ စကားပြောပါ၊ ဖုန်းကနေ ကုဒ်ရေးပါ၊ ဒါမှမဟုတ် သင့်စက်ပေါ်မှာ အမြဲရှိနေမယ့် [ကိုယ်ပိုင်လက်ထောက်](../en/personal-assistant.md) တစ်ယောက်အဖြစ် ပြောင်းလဲအသုံးပြုပါ။

သင့်စိတ်ကြိုက် ပြင်ဆင်ပါ — theme နဲ့ ဖောင့်တွေကို ပြောင်းနိုင်ပြီး သင့်ဘာသာစကားနဲ့ သုံးနိုင်ပါတယ်။ pi-web မှာ ဘာသာစကားမျိုးစုံ ပါဝင်ပြီး သင့်ဘာသာစကားကိုလည်း ကိုယ်တိုင် ထပ်ထည့်နိုင်ပါတယ်။ လုပ်ဆောင်ချက်အသစ်တွေ ထပ်လာဦးမှာဖြစ်ပေမဲ့ မလိုအပ်ဘဲ ဖောင်းပွလာမှာ မဟုတ်ပါဘူး — မလိုအပ်တာမှန်သမျှကို ဆက်တင်များထဲမှာ ပိတ်ထားနိုင်ပါတယ်။

</div>

> [!WARNING]
> pi-web သည် လက်ရှိတွင် **beta** အဆင့်မှာ ရှိနေပါသေးတယ်။ အပြောင်းအလဲတွေ ရှိလာမှာဖြစ်ပြီး ချို့ယွင်းမှုတွေလည်း ဖြစ်ပေါ်နိုင်ပါတယ်!

> [!TIP]
> အခုမှ စသုံးတာလား? လုပ်ဆောင်ချက်များ၊ ထည့်သွင်းပုံအဆင့်များနဲ့ အကြံပြုချက်များကို အပြည့်အစုံ လေ့လာဖို့ **[အသုံးပြုသူလမ်းညွှန်ကို ဖတ်ပါ →](../en/README.md)**။ ([အခြားဘာသာစကားများ →](../README.md))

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

- **pi** က အလုပ်လုပ်နေစဉ် စကားဝိုင်း JSONL ကို `~/.pi/agent/sessions/` ထဲသို့ ရေးသားပါတယ်။
- **pi-web** က အဲဒီဖိုင်တွေကို ဖတ်ပြီး ဘရောက်ဇာမှာ ပြသပေးကာ SSE မှတစ်ဆင့် တိုက်ရိုက်အပ်ဒိတ်တွေ ပို့ပေးတဲ့ Go ဆာဗာတစ်ခု ဖြစ်ပါတယ်။
- **pi --mode rpc** worker များက ဘရောက်ဇာကနေ စတင်တဲ့ စကားပြောမှုတွေကို ကိုင်တွယ်ပါတယ် — session တစ်ခုလျှင် worker တစ်ခုဖြစ်ပြီး ၁၀ မိနစ် အလုပ်မရှိဘဲ နေရင် ရပ်တန့်ဖယ်ရှားပါတယ်။
- **fsnotify** က sessions ဖိုင်တွဲကို စောင့်ကြည့်ပေးတာကြောင့် output အသစ်ထွက်ပြီး မီလီစက္ကန့်ပိုင်းအတွင်း ဘရောက်ဇာက ပြန်လည်ဖွင့်ပေးပါတယ်။
- **Tailscale Serve** က localhost ဆာဗာကို သင့် tailnet ပေါ်မှာ HTTPS endpoint တစ်ခုအဖြစ် ထုတ်လွှင့်ပေးပါတယ်။

## ထည့်သွင်းခြင်း

```bash
pi install npm:@ygncode/pi-web@beta
```

ဒါပါပဲ — ကိုက်ညီတဲ့ binary ကို ဒေါင်းလုဒ်လုပ်ပေးပြီး အလိုအလျောက်စတင်မှုကို သတ်မှတ်ပေးကာ `/web`၊ `/pi-web`၊ `/remote` နဲ့ `/refresh` command များကို မှတ်ပုံတင်ပေးပါတယ်။

ထည့်သွင်းပြီးတာနဲ့ ဘရောက်ဇာမှာ `http://127.0.0.1:31415` ကို ဖွင့်ပါ။ pi ထဲကနေ `/web` ကို သုံးပြီး လက်ရှိ session ကို ဘရောက်ဇာမှာ ချက်ချင်း ဖွင့်နိုင်ပါတယ်။ သင့်စက်မှာ Tailscale ဖွင့်ထားရင် pi-web က သင့် tailnet ပေါ်မှာ HTTPS endpoint တစ်ခုကို အလိုအလျောက် ထုတ်လွှင့်ပေးပါတယ် — သင့် tailnet ပေါ်က ဘယ်စက်အတွက်မဆို QR ကုဒ်နဲ့ URL ရယူဖို့ pi ထဲကနေ `/remote` ကို သုံးပါ။

> **macOS အဝေးမှ ချိတ်ဆက်အသုံးပြုခြင်း:** Tailscale ကို ကိုယ်တိုင် ထည့်သွင်းဖွင့်လှစ်ပြီး administrator ခွင့်ပြုချက်တောင်းခံမှုကို အတည်ပြုကာ အကောင့်ဝင်ပါ။ ထို့နောက် `/pi-web restart` ကို run ပြီး `/remote` ကို ဆက် run ပါ။

ကိုယ်တိုင်ထည့်သွင်းခြင်း၊ binary ဒေါင်းလုဒ်များ သို့မဟုတ် source မှ build လုပ်ခြင်းအတွက် [user-docs/install.md](../en/install.md) ကို ကြည့်ပါ။

## စက်အများအပြား

pi-web တစ်ခုတည်းကနေ သင့်အခြားစက်တွေပေါ်က pi session များကိုလည်း Tailscale မှတစ်ဆင့် သုံးနိုင်ပါတယ် — **ဆက်တင်များ → စက်များ** အောက်မှာ ထည့်ပါ၊ ပြီးရင် စက်အားလုံးရဲ့ project နဲ့ session တွေကို ဘေးဘားတစ်ခုတည်းမှာ ကြည့်ပါ၊ ဒါမှမဟုတ် ခေါင်းစီးကနေ စက်တစ်ခုကို ရွေးပါ။ အဲဒီ pi-web ရဲ့ **ဆက်တင်များ** က စက်အားလုံးကို စီမံပေးပါတယ်။ [သတ်မှတ်ပုံကို ကြည့်ပါ](../en/install.md#use-your-other-machines)။

> [!WARNING]
> pi-web တစ်ခုကို အသုံးပြုနိုင်သူ မည်သူမဆို ၎င်းထဲ ထည့်ထားတဲ့ စက်တိုင်းပေါ်မှာ command များ run နိုင်ပါတယ်။

## Pi နှင့် ပေါင်းစပ်အသုံးပြုခြင်း

`pi install npm:@ygncode/pi-web@beta` ကို run ပြီးရင် အောက်ပါတို့ကို ရရှိပါမယ်:

| Command | လုပ်ဆောင်ချက် |
|---------|--------------|
| `/web` | လက်ရှိ session ကို ဘရောက်ဇာမှာ ဖွင့်ပါ (SSH ကို သိရှိသည်: ဘရောက်ဇာမဖွင့်ဘဲ URL ကိုသာ ပြသည်) |
| `/pi-web` | အခြေအနေ၊ ဗားရှင်း သို့မဟုတ် binary လမ်းကြောင်းကို ပြရန်; ဆာဗာကို စတင်/ရပ်တန့်/ပြန်စရန်; access token ကို ပြရန် သို့မဟုတ် သတ်မှတ်ရန်; အပ်ဒိတ်လုပ်ရန် (`/pi-web help` က subcommand များကို စာရင်းပြသည်) |
| `/remote` | Tailscale မှတစ်ဆင့် အဝေးမှ ချိတ်ဆက်အသုံးပြုရန် QR ကုဒ်နှင့် URL ကို ပြပါ |
| `/refresh` | အဝေးရှိ ဘရောက်ဇာများမှ ရေးထားသော မက်ဆေ့ချ်အသစ်များကို terminal session ထဲသို့ ပြန်ယူပါ |

Session **အလိုအလျောက် ခေါင်းစဉ်တပ်ခြင်း** ကို pi-web ထဲမှာ တစ်ခါတည်း ထည့်သွင်းထားပြီး `/settings` စာမျက်နှာမှာ သတ်မှတ်နိုင်ပါတယ်။ ဒါကို **မူလကတည်းက ဖွင့်ထားပြီး** session များကို အလိုအလျောက် အမည်ပေးပါတယ်။ အောက်ပါတို့ကို ရွေးချယ်နိုင်ပါတယ်:

- **ခေါင်းစဉ်တပ်မည့်အချိန်** — session တစ်ခုလျှင် တစ်ကြိမ်၊ သို့မဟုတ် မက်ဆေ့ချ်အသစ်တိုင်းမှာ (မူလသတ်မှတ်ချက်)။
- **ခေါင်းစဉ်တပ်မည့် မော်ဒယ်** — မူလသတ်မှတ်ချက်အနေနဲ့ အခမဲ့၊ ချက်ချင်းရတဲ့ **တစ်ခါတည်းပါဝင်ပြီးသား စကားလုံးအခြေပြု နည်းလမ်း (AI မပါ)** ကို သုံးပါတယ်၊ ဒါမှမဟုတ် မော်ဒယ်က ရေးပေးတဲ့ ပိုကောင်းတဲ့ ခေါင်းစဉ်တွေအတွက် မော်ဒယ်တစ်ခု (ဥပမာ သေးငယ်/မြန်ဆန်တဲ့ မော်ဒယ်) ကို ရွေးပါ။

ဒီ package က pi-web binary ကို `~/.pi/agent/bin/pi-web` မှာလည်း ထည့်သွင်းပေးပြီး login ဝင်ချိန်မှာ အလိုအလျောက်စတင်ဖို့ သတ်မှတ်ပေးပါတယ်။

## Login ဝင်ချိန်တွင် အလိုအလျောက်စတင်ခြင်း

`pi install npm:@ygncode/pi-web@beta` command က ဒါကို အလိုအလျောက် သတ်မှတ်ပေးပါတယ်:

| OS | နည်းလမ်း |
|----|-----------|
| macOS | `~/Library/LaunchAgents/com.pi-web.plist` ရှိ launchd plist |
| Linux | `~/.config/systemd/user/pi-web.service` ရှိ systemd user service |
| Windows | `~/.config/pi-web/` ထဲရှိ ဝှက်ထားသော starter ကို ဖွင့်ပေးသည့် `HKCU` Run-key entry |

အဝေးမှ ချိတ်ဆက်အသုံးပြုဖို့ token သတ်မှတ်ရန် `~/.config/pi-web/env` ကို ဖန်တီးပါ:

```
PI_WEB_TOKEN=your-token-here
```

အသေးစိတ်အချက်အလက်များ (ကိုယ်တိုင်သတ်မှတ်ခြင်း၊ စိတ်ကြိုက် port များ၊ loopback မဟုတ်သော bind များ) အတွက် [user-docs/install.md](../en/install.md) ကို ကြည့်ပါ။

## ဖွံ့ဖြိုးရေး

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### သင့်ကိုယ်ပိုင် build ကို run ခြင်း

နောက်ဆုံးပေါ်ကုဒ်ကို မထုတ်ဝေမီ သုံးဖို့ ဒီ checkout ရဲ့ build ကို သင့်ရဲ့ အဓိက pi-web အဖြစ် run ပါ:

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

ဒါက ပုံမှန်ထည့်သွင်းမှုနဲ့ တူညီတဲ့ service၊ port၊ token နဲ့ ဒေတာတွေကို သုံးတာကြောင့် သင့် Tailscale URL က ဆက်လက် အလုပ်လုပ်နေပါမယ်။ ဗားရှင်းကို dev build အဖြစ် ပြသပြီး (ဥပမာ `v0.0.1-beta.40-3-gabc1234`) app အတွင်းက updater က dev build များကို မထိဘဲ ထားပါတယ်။ ပထမဆုံးအကြိမ် `make dev-install` က release binary ကို `~/.pi/agent/bin/pi-web.release` အဖြစ် သိမ်းထားပေးပါတယ်။ နောက်ပိုင်းမှာ `pi install npm:@ygncode/pi-web@beta` (သို့မဟုတ် `/pi-web update`) ကို run ရင် release binary ကို ပြန်ထည့်ပေးပါတယ်; သင့် build ကို ပြန်ပြောင်းဖို့ `make dev-install` ကို ထပ် run ပါ။
