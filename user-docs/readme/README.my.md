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

သင့် [pi](https://pi.dev) coding agent ကို သင့်ဖုန်း၊ တက်ဘလက် သို့မဟုတ် လက်တော့ပ်မှ မောင်းနှင်ပါ — သင့်ကွန်ရက်ပေါ်ရှိ မည်သည့်နေရာမှမဆို၊ သို့မဟုတ် Tailscale မှတစ်ဆင့် အဝေးမှ။

၎င်းသည် အပြည့်အဝ PWA ဖြစ်သဖြင့် ထည့်သွင်းပြီး မည်သည့်စက်ပစ္စည်းတွင်မဆို native app ကဲ့သို့ အသုံးပြုနိုင်ပါသည်။ ၎င်းကို သင့်ကိုယ်ပိုင် AI အလုပ်ခွင်အဖြစ် စဉ်းစားပါ — Claude ၏ Cowork ကဲ့သို့ဖြစ်သော်လည်း မတူညီသော မော်ဒယ်များဖြင့် — မော်ဒယ်များအကြား စကားပြောပါ၊ သင့်ဖုန်းမှ ကုဒ်ရေးပါ၊ သို့မဟုတ် ၎င်းကို သင့်စက်ပေါ်တွင် နေထိုင်သော [ကိုယ်ပိုင်လက်ထောက်](user-docs/en/personal-assistant.md) အဖြစ် ပြောင်းလဲပါ။

သင့်ပုံစံဖြစ်အောင် လုပ်ပါ — theme နှင့် font များကို ပြောင်းပါ၊ သင့်ဘာသာစကားဖြင့် အသုံးပြုပါ — pi-web တွင် ဘာသာစကားများစွာ ပါရှိပြီး သင်ကိုယ်တိုင် ထပ်ထည့်နိုင်ပါသည်။ နောက်ထပ် အင်္ဂါရပ်များ လာမည်ဖြစ်သော်လည်း ၎င်းသည် ပိုလျှံကြီးထွားလာမည် မဟုတ်ပါ — သင်မလိုအပ်သည့် မည်သည့်အရာမဆို ဆက်တင်များတွင် ပိတ်ထားနိုင်ပါသည်။

</div>

> [!WARNING]
> pi-web သည် လောလောဆယ် **beta** တွင် ရှိပါသည်။ အရာများ ပြောင်းလဲပြီး ပျက်စီးနိုင်ပါသည်။

> [!TIP]
> ဤနေရာကို အသစ်ရောက်သူလား။ **[အသုံးပြုသူလမ်းညွှန်ကို ဖတ်ပါ →](user-docs/en/README.md)** အင်္ဂါရပ်များ၊ ထည့်သွင်းခြင်းအဆင့်များနှင့် အကြံပြုချက်များကို အပြည့်အစုံ ကြည့်ရှုရန်။ ([အခြားဘာသာစကားများ →](../README.md))

## ဖန်သားပြင်ဓာတ်ပုံများ

<div align="center">
  <img src="../assets/pi-web-desktop-screenshot.png" alt="Desktop" width="90%" /><br />
  <em>ဒက်စ်တော့</em>
  <br /><br />
  <img src="../assets/pi-web-mobile-screenshot.png" alt="Mobile" width="90%" /><br />
  <em>မိုဘိုင်း</em>
</div>

## အစိတ်အပိုင်းများ မည်သို့ ပေါင်းစပ်ထားသည်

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

- **pi** သည် အလုပ်လုပ်နေစဉ် စကားပြောမှတ်တမ်း JSONL ကို `~/.pi/agent/sessions/` သို့ ရေးသားသည်။
- **pi-web** သည် ထိုဖိုင်များကို ဖတ်ပြီး browser တွင် ဖော်ပြကာ SSE မှတစ်ဆင့် တိုက်ရိုက်မွမ်းမံမှုများကို stream လုပ်ပေးသော Go server ဖြစ်သည်။
- **pi --mode rpc** worker များသည် browser မှ အစပြုသော စကားပြောမှုကို ကိုင်တွယ်သည် — session တစ်ခုလျှင် တစ်ခု၊ 10 မိနစ် idle ဖြစ်ပြီးနောက် ဖယ်ရှားခံရသည်။
- **fsnotify** သည် sessions directory ကို စောင့်ကြည့်သဖြင့် output အသစ်ထွက်ပြီး မီလီစက္ကန့်ပိုင်းအတွင်း browser ပြန်လည် load ဖြစ်သည်။
- **Tailscale Serve** သည် localhost server ကို သင့် tailnet ပေါ်ရှိ HTTPS endpoint အဖြစ် ထုတ်ပြန်ပေးသည်။

## ထည့်သွင်းခြင်း

```bash
pi install npm:@ygncode/pi-web@beta
```

ဒါပဲ — ၎င်းသည် ကိုက်ညီသော binary ကို ဒေါင်းလုဒ်လုပ်ပြီး auto-start ကို စနစ်ထည့်ကာ `/web`၊ `/pi-web`၊ `/remote` နှင့် `/refresh` command များကို မှတ်ပုံတင်ပေးသည်။

ထည့်သွင်းပြီးပါက သင့် browser တွင် `http://127.0.0.1:31415` ကို ဖွင့်ပါ။ pi မှ `/web` ကို အသုံးပြုပြီး လက်ရှိ session ကို သင့် browser တွင် ချက်ချင်းဖွင့်နိုင်သည်။ သင့်စက်တွင် Tailscale လည်ပတ်နေပါက pi-web သည် သင့် tailnet ပေါ်တွင် HTTPS endpoint ကို အလိုအလျောက် ထုတ်ပြန်ပေးသည် — သင့် tailnet ပေါ်ရှိ မည်သည့်စက်အတွက်မဆို QR code နှင့် URL ရယူရန် pi မှ `/remote` ကို အသုံးပြုပါ။

> **macOS အဝေးမှအသုံးပြုခွင့်:** Tailscale ကို interactive ပုံစံဖြင့် ထည့်သွင်းဖွင့်ပါ၊ administrator prompt ကို အတည်ပြုပြီး sign in လုပ်ပါ။ ထို့နောက် `/pi-web restart` ကို run ပြီး၊ ဆက်လက်၍ `/remote` ကို run ပါ။

ကိုယ်တိုင်ထည့်သွင်းခြင်း၊ binary ဒေါင်းလုဒ်လုပ်ခြင်း သို့မဟုတ် source မှ build လုပ်ခြင်းအတွက် [user-docs/install.md](user-docs/en/install.md) ကို ကြည့်ပါ။

## Pi နှင့် ပေါင်းစပ်ခြင်း

`pi install npm:@ygncode/pi-web@beta` ပြီးနောက် သင်ရရှိမည်မှာ-

| Command | လုပ်ဆောင်ချက် |
|---------|--------------|
| `/web` | လက်ရှိ session ကို သင့် browser တွင် ဖွင့်ပါ (SSH-aware: browser ကို ကျော်ပြီး URL ကိုသာ ပြသည်) |
| `/pi-web` | အခြေအနေ၊ ဗားရှင်း သို့မဟုတ် binary path ကို ပြပါ။ server ကို စတင်/ရပ်/ပြန်လည်စတင်ပါ။ access token ကို ပြ/သတ်မှတ်ပါ။ update လုပ်ပါ (`/pi-web help` တွင် subcommand များကို စာရင်းပြသည်) |
| `/remote` | Tailscale မှတစ်ဆင့် အဝေးမှအသုံးပြုရန် QR code နှင့် URL ကို ပြပါ |
| `/refresh` | အဝေး browser များမှ ရေးသားထားသော မက်ဆေ့ချ်အသစ်များကို terminal session ထဲသို့ ပြန်လည်ဆွဲယူပါ |

Session **auto-titling** သည် pi-web ကိုယ်တွင်းတွင် ပါဝင်ပြီး `/settings` စာမျက်နှာတွင် ပြင်ဆင်သတ်မှတ်သည်။ ၎င်းသည် **မူလအားဖြင့် ဖွင့်ထားပြီး** session များကို အလိုအလျောက် အမည်ပေးသည်။ သင်ရွေးချယ်နိုင်သည်မှာ-

- **အမည်ပေးမည့်အချိန်** — session တစ်ခုလျှင် တစ်ကြိမ်၊ သို့မဟုတ် မက်ဆေ့ချ်အသစ်တိုင်း (မူလသတ်မှတ်ချက်)။
- **ခေါင်းစဉ်မော်ဒယ်** — မူလအားဖြင့် အခမဲ့ဖြစ်ပြီး ချက်ချင်းရသော **built-in word heuristic (AI မပါ)** ဖြစ်သည်၊ သို့မဟုတ် ပိုမိုထက်မြက်သော မော်ဒယ်ရေးသားသည့် ခေါင်းစဉ်များအတွက် မော်ဒယ်တစ်ခု (ဥပမာ သေးငယ်/မြန်သော မော်ဒယ်) ကို ရွေးပါ။

package သည် pi-web binary ကို `~/.pi/agent/bin/pi-web` သို့လည်း ထည့်သွင်းပြီး login ဝင်ချိန်တွင် အလိုအလျောက်စတင်မှုကို စနစ်ထည့်ပေးသည်။

## Login ဝင်ချိန် အလိုအလျောက်စတင်ခြင်း

`pi install npm:@ygncode/pi-web@beta` command သည် ဤအရာကို အလိုအလျောက် စနစ်ထည့်ပေးသည်-

| OS | နည်းလမ်း |
|----|-----------|
| macOS | `~/Library/LaunchAgents/com.pi-web.plist` ရှိ launchd plist |
| Linux | `~/.config/systemd/user/pi-web.service` ရှိ systemd user service |
| Windows | `~/.config/pi-web/` ရှိ hidden starter ကို စတင်ပေးသော `HKCU` Run-key entry |

အဝေးမှအသုံးပြုခွင့်အတွက် token သတ်မှတ်ရန် `~/.config/pi-web/env` ကို ဖန်တီးပါ-

```
PI_WEB_TOKEN=your-token-here
```

နောက်ထပ်အသေးစိတ်အချက်အလက်များ (ကိုယ်တိုင်စနစ်ထည့်ခြင်း၊ custom port များ၊ non-loopback bind များ) အတွက် [user-docs/install.md](user-docs/en/install.md) ကို ကြည့်ပါ။

## ဖွံ့ဖြိုးတည်ဆောက်ခြင်း

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### သင့်ကိုယ်ပိုင် build ကို run ခြင်း

ထွက်ရှိမည့်မတိုင်မီ နောက်ဆုံးပေါ် code ကို အသုံးပြုရန် ဤ checkout ၏ build ကို သင့်အဓိက pi-web အဖြစ် run ပါ-

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

၎င်းသည် ပုံမှန်ထည့်သွင်းမှုနှင့် တူညီသော service၊ port၊ token နှင့် data ကို အသုံးပြုသဖြင့် သင့် Tailscale URL ဆက်လက်အလုပ်လုပ်နေပါသည်။ ဗားရှင်းသည် dev build အဖြစ် ပြသမည် (ဥပမာ `v0.0.1-beta.40-3-gabc1234`)၊ ပြီးတော့ in-app updater သည် dev build များကို မထိဘဲ ထားသည်။ ပထမဆုံး `make dev-install` သည် release binary ကို `~/.pi/agent/bin/pi-web.release` အဖြစ် သိမ်းထားသည်။ နောက်ပိုင်း `pi install npm:@ygncode/pi-web@beta` (သို့မဟုတ် `/pi-web update`) က release binary ကို ပြန်လည်ထည့်ပေးမည်။ သင့် build သို့ ပြန်ပြောင်းရန် `make dev-install` ကို ထပ်မံ run ပါ။
