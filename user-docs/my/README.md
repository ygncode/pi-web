# pi-web မှ ကြိုဆိုပါတယ် 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · **မြန်မာ** · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**pi-web ကို စမ်းကြည့်ဖို့ စဉ်းစားနေပါသလား။ စမ်းကြည့်လိုက်ပါ — သဘောကျသွားပါလိမ့်မယ်။**

pi-web သည် [pi](https://pi.dev) — open-source AI coding agent — အတွက် လှပသော web UI နှင့် PWA တစ်ခုဖြစ်ပါသည်။ မည်သည့် browser၊ မည်သည့် device မှမဆို သင်၏ pi session များကို ရှာဖွေကြည့်ရှု၊ ဖတ်ရှု၊ ဆက်လုပ်နိုင်ပြီး အဆင့်တိုင်းတွင် စေ့စပ်စွာ စဉ်းစားထားသော လုပ်ဆောင်ချက်များ ပါဝင်ပါသည်။

**pi-web ကို လူနှစ်မျိုးအတွက် ဖန်တီးထားပါသည်:**

- 🧑‍💻 **Developer များအတွက်** — terminal ထဲမှာ အချိန်ကုန်ဆုံးသော်လည်း mobile မှ session များ ဆက်လုပ်ချင်သူ၊ remote server သို့ လွှဲပြောင်းချင်သူ၊ သို့မဟုတ် ကြာရှည်လုပ်ဆောင်ရသော task များကို မည်သည့်နေရာမှမဆို စောင့်ကြည့်ချင်သူများ။
- ✨ **Developer မဟုတ်သူများအတွက်** — အလုပ်ဖြစ်သော လှပသည့် AI app တစ်ခုကိုသာ လိုချင်သူများ။ ဖွင့်၊ ရိုက်၊ ခံစားလိုက်ရုံပါပဲ။ terminal မလို၊ SSH မလို၊ ရှုပ်ထွေးမှု မရှိ။ အသုံးပြုရ အလွယ်ဆုံး AI tool များကဲ့သို့ဖြစ်ပြီး model ရွေးချယ်ခွင့်နှင့် open-source လွတ်လပ်မှုပါ ရရှိပါသည်။

---

## ဘာကြောင့် pi-web လဲ။

သင်သည် terminal ထဲတွင် pi နှင့်အတူ အလုပ်ထဲ စီးမျောနေပြီးသားဖြစ်ပါသည်။ စားပွဲမှ ထသွားသည့်အခါ pi-web က ထိုအရှိန်ကို ဆက်ထိန်းပေးပါသည်:

- **ဘယ်နေရာကမဆို ဆက်လုပ်ပါ** — ဖုန်း၊ tablet သို့မဟုတ် အခြား computer မှ session ကို ဆက်လုပ်ပါ။ SSH မလို၊ Termius မလို — browser ဖွင့်ရုံပါပဲ။
- **Session များစွာပါသော workspace** — session တစ်ခုတွင် အလုပ်စတင်ပြီး အခြားတစ်ခု၏ stream ကို စောင့်ကြည့်ပါ။ project အလိုက် ရှာဖွေကြည့်ရှု၊ အမည်ဖြင့် ရှာဖွေပြီး လိုအပ်သည်ကို မြန်မြန်ရှာပါ။
- **Open-source အခြေခံ** — pi သည် အပြည့်အဝ open source ဖြစ်ပြီး provider တစ်ခုတည်းပေါ် မမူတည်ပါ။ model သို့မဟုတ် vendor တစ်ခုတည်းတွင် ချည်နှောင်ခံရခြင်း မရှိပါ။ pi-web သည်လည်း open source ဖြစ်ပါသည်။
- **လုံခြုံသော remote access** — token auth ပါဝင်ပြီးသားဖြစ်၍ သင်၏ LAN သို့မဟုတ် Tailscale ပေါ်တွင် စိတ်ပူစရာမလိုဘဲ ဖွင့်ထားနိုင်ပါသည်။
- **သင်၏ session များကို သိမ်းထားပါ** — မည်သည့် session ကိုမဆို JSONL အဖြစ် download လုပ်ပါ။

> နောက်ခံဇာတ်လမ်းကို သိချင်ပါသလား။ [ကျွန်ုပ်တို့ ဘာကြောင့် ဖန်တီးခဲ့သည်ကို ဖတ်ပါ →](why.md)

---

## သင်၏ ကိုယ်ပိုင် AI workspace အဖြစ် pi-web 🏠

pi-web သည် PWA (Progressive Web App) ဖြစ်သောကြောင့် desktop၊ laptop၊ ဖုန်း သို့မဟုတ် tablet ပေါ်တွင် **native app ကဲ့သို့ install လုပ်နိုင်ပါသည်** — app store မလိုပါ။ desktop ပေါ်တွင် browser ဘောင်များမပါဘဲ သီးသန့် window ဖြင့် ပွင့်သောကြောင့် တကယ့် desktop application ကဲ့သို့ မြင်ရပြီး ခံစားရပါသည်။

၎င်းကို **သင်၏ ကိုယ်ပိုင် Claude Cowork** — သင့်စက်ပေါ်တွင် နေထိုင်သော ကိုယ်ပိုင် AI workspace — ဟု သဘောထားနိုင်ပါသည်။ ကွာခြားချက်မှာ open source ဖြစ်ပြီး model တစ်ခုတည်းပေါ် မမူတည်ခြင်းပင် ဖြစ်သည်:

- **Stack တစ်ခုလုံးကို သင်ပိုင်ပါသည်။** ကြိုက်သော model ကိုရွေး၊ အချိန်မရွေး ပြောင်းပါ။ local model ကို run လျှင် သင်၏ data သည် သင့်စက်မှ ဘယ်တော့မှ ထွက်မသွားပါ။
- **နည်းပညာနှင့် မရင်းနှီးသူများ အသုံးပြုနိုင်ပါသည်။** သူတို့၏စက်တွင် pi-web ကို setup လုပ်ပေးပြီး အသုံးပြုပုံကို တစ်ခါပြလိုက်လျှင် ရပါပြီ။ သင်၏ မိဘများ၊ အိမ်ထောင်ဖက်၊ နည်းပညာနှင့် မရင်းနှီးသော သူငယ်ချင်းများ — terminal မလို၊ SSH မလို၊ ရင်းနှီးပြီးသား chat interface တစ်ခုသာ။
- **တစ်ခါ setup၊ အသုံးပြုသူ အများအပြား။** desktop ပေါ်တွင် install လုပ်ပြီး screen ကို မျှဝေပါ၊ သို့မဟုတ် အိမ် network ပေါ်တွင် ဖွင့်ထားပြီး မိသားစုဝင်များကို ၎င်းတို့၏ device များမှ ဖွင့်ခွင့်ပေးပါ။

coding ထက်ပို၍ လိုချင်ပါသလား။ သင်ဘယ်သူဆိုတာ သိပြီး သင့်စက်ပေါ်တွင် နေထိုင်သော သီးသန့် [ကိုယ်ပိုင် assistant](personal-assistant.md) အဖြစ် ပြောင်းလိုက်ပါ — သင်၏ ကိုယ်ပိုင် OpenClaw သို့မဟုတ် Hermes ကဲ့သို့ပင်။

> 💡 **အကြံပြုချက်:** Chrome/Edge (address bar ရှိ install icon ကို နှိပ်ပါ) သို့မဟုတ် Safari (Share → Add to Dock) မှ pi-web ကို PWA အဖြစ် install လုပ်ပါ။ native app နှင့် ခွဲခြား၍မရအောင် ဖြစ်သွားပါလိမ့်မည်။

---

## pi-web ဖြင့် ဘာတွေလုပ်နိုင်သလဲ

| | |
|---|---|
| 📱 **PWA** | native app ခံစားမှုရရန် pi-web ကို desktop၊ ဖုန်း သို့မဟုတ် tablet ပေါ်တွင် Progressive Web App အဖြစ် install လုပ်ပါ။ |
| 🔄 **Session များ ဆက်လုပ်ခြင်း** | မည်သည့် စကားဝိုင်းကိုမဆို ရပ်ခဲ့သည့်နေရာမှ ဆက်လုပ်ပါ — စာသား၊ ပုံများ၊ model နှင့် thinking-level ပြောင်းခြင်း အားလုံးကို browser မှပင်။ |
| 🆕 **Session အသစ် စတင်ခြင်း** | မည်သည့် project path အတွက်မဆို session အသစ်ကို web UI မှ တိုက်ရိုက် ဖန်တီးပါ။ |
| 📡 **Live streaming** | pi ၏ အဖြေများ ~ms latency ဖြင့် အချိန်နှင့်တပြေးညီ stream ဖြစ်နေသည်ကို ကြည့်ပါ။ Follow mode က နောက်ဆုံးအကြောင်းအရာကို အမြဲမြင်ရအောင် ထိန်းပေးပါသည်။ |
| 🧭 **Activity view** | အတွေးများနှင့် tool call များ၏ အစုတစ်ခုစီကို chat ထဲတွင် "Ran 4 commands, read 2 files" ကဲ့သို့ စာကြောင်းတစ်ကြောင်းဖြင့် ပြပါသည်။ ၎င်းကို နှိပ်လျှင် အဆင့်များကို ဘေး panel တွင်၊ ဖုန်းပေါ်တွင်မူ sheet တွင် မြင်ရပါမည်။ session တစ်ခုအတွက် ပိတ်ရန် `A` ကို နှိပ်ပါ၊ သို့မဟုတ် Settings → Session Display တွင် မူလသတ်မှတ်ချက်ကို ပြောင်းပါ။ |
| 🎯 **Steer နှင့် queue** | pi အလုပ်လုပ်နေဆဲတွင် လက်ရှိအဖြေကို ဦးတည်ပြောင်းရန် နောက်ဆက်တွဲစာ ပို့ပါ၊ သို့မဟုတ် ပြီးသည့်အခါ ပို့ရန် message များ (ပုံများအပါအဝင်) ကို queue ထဲ ထည့်ထားပါ။ Queue ထဲရှိ message များကို server ပေါ်တွင် သိမ်းထားသောကြောင့် browser ပိတ်လိုက်လျှင်လည်း ပို့ပေးဆဲဖြစ်ပါသည်။ |
| ⚡ **Slash command များနှင့် @mentions** | prompt template သို့မဟုတ် skill ရွေးရန် `/` ရိုက်ပါ၊ project ထဲမှ file သို့မဟုတ် folder ကို autocomplete လုပ်ရန် `@` ရိုက်ပါ။ `/compact` သည် context ကို ကျစ်လျစ်အောင် လုပ်ပေးပါသည်။ အကျဉ်းချုပ်တွင် ဘာတွေ ချန်ထားရမည်ကို ပြောရန် ၎င်း၏နောက်တွင် ညွှန်ကြားချက် ထည့်ပါ။ |
| ❓ **Question card များ** | pi က ရွေးချယ်စရာပါသော မေးခွန်း မေးသည့်အခါ အဖြေတစ်ခုကို နှိပ်၍ ဖြေပါ။ |
| 🌲 **Tree view** | Outline tab တွင် pi ၏ native message tree ကို လှည့်လည်ကြည့်ရှုပါ — စကားဝိုင်းဖွဲ့စည်းပုံ အပြည့်အစုံကို ကြည့်၊ မည်သည့် branch သို့မဆို ခုန်သွား၊ filter လုပ်ပြီး ပြန်ရှာချင်သော entry များကို label တပ်ပါ။ |
| 🔀 **Fork နှင့် clone** | သင်၏နေရာ မပျောက်ဘဲ အခြားလမ်းကြောင်းကို စူးစမ်းရန် မည်သည့် message မှမဆို session ကို fork လုပ်ပါ၊ သို့မဟုတ် session တစ်ခုလုံးကို clone လုပ်ပါ။ |
| 🔍 **ကြည့်ရှုခြင်းနှင့် ရှာဖွေခြင်း** | sidebar တွင် project အလိုက် session များကို ကြည့်ပါ၊ အမည်ဖြင့် ရှာပါ၊ သို့မဟုတ် `⌘K` ဖြင့် ခုန်သွားပါ — သင်၏ session history အပြည့်အစုံကို တစ်ချက်ကြည့်ရုံဖြင့်။ မည်သည့် project များ ပေါ်မည်ကို Manage Projects မှ ရွေးပါ။ |
| 🗄️ **အမည်ပြောင်း၊ archive နှင့် ဖျက်ခြင်း** | sidebar မှ session ကို အမည်ပြောင်းပါ၊ session သို့မဟုတ် project တစ်ခုလုံးကို archive လုပ်ပါ သို့မဟုတ် ဖျက်ပါ။ Archive လုပ်ထားသော session များသည် သင် ပြန်ယူသည်အထိ Archive section တွင် ရှိနေပါမည်။ |
| 🏷️ **Auto-title များ** | Session များက ကိုယ်တိုင် အမည်ပေးကြပါသည်။ အခမဲ့ built-in heuristic ဖြင့် မူလကတည်းက ဖွင့်ထားပြီး ပိုကောင်းသော ခေါင်းစဉ်များအတွက် Settings တွင် model ရွေးနိုင်ပါသည်။ |
| 🌿 **Git integration** | လက်ရှိ branch ကို ကြည့်ပြီး အမည်ပြောင်းပါ၊ commit & push လုပ်ရန်၊ draft PR ဖွင့်ရန် သို့မဟုတ် merge လုပ်ရန် pi ကို ခိုင်းပါ — session viewer မှ တိုက်ရိုက်။ |
| 🧾 **Diff review** | commit မလုပ်ရသေးသော working-tree diff (split သို့မဟုတ် unified) ကို ဖွင့်ပါ၊ စာကြောင်းများတွင် comment ရေးပြီး review ကို pi ထံ ပို့ပါ။ |
| 📦 **Artifact များ** | pi ရေးခဲ့သော file များနှင့် ကြီးမားသော code block များကို sidebar tab တစ်ခုတွင် စုစည်းထားပြီး ဖတ်၊ copy ကူး သို့မဟုတ် download လုပ်နိုင်ပါသည်။ HTML၊ SVG နှင့် Markdown တို့တွင် preview ပါရှိပါသည်။ |
| 📝 **Scratchpad** | app မပြောင်းဘဲ session များဘေးတွင် မှတ်စုများ၊ todo များ သို့မဟုတ် ရုတ်တရက် ပေါ်လာသော အတွေးများကို ချရေးပါ။ |
| 💬 **Annotation များ** | session သို့မဟုတ် artifact ၏ မည်သည့်အပိုင်းကိုမဆို highlight လုပ်ပြီး comment ရေးကာ သင်၏မှတ်စုများကို pi ထံ ပို့ပါ — code review၊ feedback သို့မဟုတ် အရေးကြီးသော အချိန်များကို bookmark လုပ်ရန် အလွန်ကောင်းပါသည်။ |
| 🗨️ **btw chat များ** | လက်ရှိ session ကို မနှောင့်ယှက်ဘဲ မေးခွန်းတိုတစ်ခု မေးရန် floating ဘေး chat ကို ဖွင့်ပါ။ |
| 📊 **Usage နှင့် context** | context window မည်မျှ ပြည့်နေပြီကို composer မှ ကြည့်ပါ၊ session ၏ token၊ ကုန်ကျစရိတ်နှင့် model အလိုက် ခွဲခြမ်းချက်ကို session menu မှ ကြည့်ပါ။ context ring ကို နှိပ်ပြီး **Compact context** ကို ရွေးလျှင် အဟောင်း message များကို အကျဉ်းချုပ်၍ နေရာလွတ်စေပါသည်။ context ပြည့်လုနီးပါးဖြစ်လျှင် pi က ဤသို့ အလိုအလျောက်လည်း လုပ်ပါသည်။ |
| 🗓️ **Schedule များ** | `/schedules` page မှ prompt တစ်ခုကို အချိန်ဇယားဖြင့် run ပါ — နာရီတိုင်း၊ နေ့တိုင်း၊ ရုံးဖွင့်ရက်များ၊ အပတ်စဉ် သို့မဟုတ် cron expression ဖြင့်။ run တိုင်း session အသစ်တစ်ခု စတင်ပါသည်။ |
| 🎨 **Theme များနှင့် စိတ်ကြိုက်ပြင်ဆင်ခြင်း** | Dark၊ Light၊ Nord၊ Dracula၊ Christmas 2026၊ New Year 2027 သို့မဟုတ် သင်၏ ကိုယ်ပိုင် theme များ: Settings မှ ကြိုက်သလောက် ထည့်ပါ၊ folder တစ်ခုထဲ CSS file ချထည့်ပါ၊ သို့မဟုတ် pi ကို တစ်ခု ဖန်တီးခိုင်းပါ။ interface၊ content နှင့် code font များနှင့် ၎င်းတို့၏ အရွယ်အစားကို ရွေးပါ၊ thinking နှင့် tool call များကို မူလအတိုင်း ပြ/မပြ သတ်မှတ်ပါ — pi-web ကို *သင့်ဟာ* လို ခံစားရအောင် လုပ်ပါ။ |
| 🎉 **ရာသီအလိုက် နှုတ်ခွန်းဆက်စာများ** | နှစ်သစ်ကူးတွင် နှုတ်ခွန်းဆက်စာတိုတစ်ခုကို တစ်ကြိမ်သာ ပြပြီး စက္ကန့်အနည်းငယ်အတွင်း ပျောက်သွားပါသည်။ Settings → Appearance တွင် ပိတ်နိုင်ပါသည်။ |
| 🌐 **ဘာသာစကားမျိုးစုံ** | built-in ဘာသာစကား ၁၄ မျိုး (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ)။ Settings မှ သင်၏ ကိုယ်ပိုင်ဘာသာစကားကို ထည့်နိုင်ပါသည်။ |
| 🔌 **MCP server များ** | `mcp.json` ကို လက်ဖြင့် ပြင်မည့်အစား သင်၏ global MCP server များကို Settings မှ ထည့်၊ ပြင်၊ ပိတ် သို့မဟုတ် ဖယ်ရှားပါ။ session အသစ်များတွင် ပြောင်းလဲမှု အကျုံးဝင်ပြီး run နေပြီးသား session တွင်မူ `/reload` ပို့ပါ။ |
| 🐱 **ကျန်းမာရေးနှင့် pomodoro** | vibe coding အလွန်အကျွံလုပ်ခြင်းသည် ကျန်းမာရေးအတွက် မကောင်းပါ။ သင့်ကို မျှတစေရန် ကြောင်အဖော်ပါသော built-in pomodoro timer နှင့် အိပ်ချိန် သတိပေးချက်များ ပါရှိပါသည်။ |
| 📤 **Export** | session ကို JSONL အဖြစ် download လုပ်ပါ။ မည်သည့် message တစ်ခုချင်းစီ၏ link ကိုမဆို copy ကူးပါ။ |
| 🔔 **Notification များ** | အဖြေ အဆင်သင့်ဖြစ်သည့်အခါ အသံနှင့် notification ရပြီး chime အသံကို ရွေးနိုင်ပါသည် — pi-web သည် အခြား tab တွင် ရှိနေလျှင်ပင် အခြေအနေကို သိနေပါမည်။ HTTPS ပေါ်တွင် push notification များလည်း ရပါသည်။ |
| 🌍 **Remote access** | token ဖြင့် ကာကွယ်ထားသော Tailscale HTTPS မှတစ်ဆင့် သင်၏ tailnet ရှိ မည်သည့် device မှမဆို pi-web ကို ဝင်ရောက်ပါ။ pi ထဲရှိ `/remote` က scan ဖတ်ရန် QR code ကို ပြပါသည်။ |
| 🗄️ **စက်အများအပြား** | သင်၏ အခြားစက်များရှိ pi session များကို pi-web တစ်ခုတည်းမှ၊ sidebar တစ်ခုတည်းတွင် အားလုံး သို့မဟုတ် စက်တစ်လုံးချင်းစီ အသုံးပြုပါ။ [Setup လုပ်ရန် →](install.md#use-your-other-machines) |
| 🖥️ **Terminal သို့ လွှဲပြောင်းခြင်း** | terminal တွင် session ကို ဆက်လုပ်ရန် `pi --session` command ကို copy ကူးပါ။ session တူတစ်ခုပေါ်ရှိ terminal pi တွင် pi-web ၏ အဖြေ live stream ဖြစ်နေသည်ကို မြင်ရပြီး `/refresh` က browser မှ ရေးထားသော message များကို ဆွဲယူပါသည်။ |
| ⬆️ **App အတွင်းမှ update** | session menu (desktop) မှ version အသစ်ကို စစ်ဆေးပြီး update & restart လုပ်ပါ၊ သို့မဟုတ် [သင်၏ စက်အားလုံး](install.md#update-pi-web-on-your-machines) ရှိ pi-web ကို တစ်ပြိုင်နက် update လုပ်ပါ။ |
| ⌨️ **Keyboard shortcut များ** | Vim ပုံစံ navigation၊ အမြန်လုပ်ဆောင်ချက်များ — [အပြည့်အစုံ ကိုးကားရန် →](keyboard-shortcuts.md) |
| 🤖 **ကိုယ်ပိုင် assistant** | pi-web ကို OpenClaw သို့မဟုတ် Hermes ကဲ့သို့ သင့် computer ပေါ်တွင် နေထိုင်သော ကိုယ်ပိုင် AI assistant အဖြစ် ပြောင်းလိုက်ပါ။ [Setup လုပ်ရန် →](personal-assistant.md) |
| 🗣️ **pi-web ကို စကားပြောခိုင်းခြင်း** | pi session မှ “add a schedule at 2am Singapore time to …”၊ “rename this session”၊ “start a session in ~/blog and ask it to …”၊ “write this in the notes” သို့မဟုတ် “switch to dark mode” ဟု ပြောပါ — `/skill:pi-web`။ |

---

## အမြန်လမ်းညွှန်

| သင်ရှာနေသည်မှာ… | ဖတ်ရန် |
|---|---|
| pi-web ကို install၊ configure လုပ်ပုံနှင့် အသုံးပြုပုံ | [install.md](install.md) |
| pi-web ကို ကိုယ်ပိုင် assistant အဖြစ် အသုံးပြုခြင်း | [personal-assistant.md](personal-assistant.md) |
| Keyboard shortcut ကိုးကားချက် | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| pi-web ဘာကြောင့် ရှိလာသလဲ | [why.md](why.md) |
| နောက်ထပ် ဘာတွေ လာမလဲ | [roadmap.md](roadmap.md) |
| Install လုပ်ရာတွင် အခက်အခဲ ရှိပါသလား။ သင်၏ LLM ကို ဖြေရှင်းခိုင်းပါ — llm-debug.md link ကို ၎င်းထံ paste လုပ်ပါ | [llm-debug.md](llm-debug.md) |

---

## Screenshot များ

| Desktop | Mobile |
|---|---|
| ![Desktop](../assets/pi-web-desktop-screenshot.png) | ![Mobile](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Sponsor

pi-web ကို ချစ်ခြင်းမေတ္တာနှင့် ညဉ့်နက်သည်အထိ အလုပ်လုပ်ခဲ့သော ညများစွာဖြင့် ဖန်တီးထားပါသည်။ ဤ project ကို ရှေ့ဆက်နိုင်ရန် coding plan များ (Claude Code, OpenCode, စသည်) အတွက် ကျွန်ုပ် ကိုယ့်အိတ်ကပ်ထဲမှ ပေးချေပါသည်။ pi-web သည် သင့်အတွက် အသုံးဝင်ခဲ့လျှင် သင်၏ ထောက်ပံ့မှုသည် များစွာ အဓိပ္ပာယ်ရှိပါလိမ့်မည်။

**ကူညီနိုင်သော နည်းလမ်းများ:**

- 💰 **[GitHub တွင် Sponsor လုပ်ပါ](https://github.com/sponsors/setkyar)** — ဤအရာကို ဖြစ်နိုင်စေသော tool များ၏ ကုန်ကျစရိတ်ကို ကူညီပေးပါ
- ☕ **[ကော်ဖီတစ်ခွက် ဝယ်တိုက်ပါ](https://buymeacoffee.com/setkyar)** — နည်းနည်းချင်းစီတိုင်း အကူအညီဖြစ်ပါသည်
- ⭐ **Repo ကို Star ပေးပါ** — ဘာမှမကုန်ကျဘဲ လူပိုများများ pi-web ကို တွေ့ရှိနိုင်စေပါသည်
- 📢 **သူငယ်ချင်းနှင့် မိသားစုထံ မျှဝေပါ** — pi-web ကို သဘောကျမည့်သူ သိလျှင် ပို့ပေးလိုက်ပါ

Sponsor မလုပ်နိုင်ဘူးလား။ လုံးဝ စိတ်မပူပါနှင့် — star တစ်ခုနှင့် မျှဝေမှုတစ်ခုသည်ပင် အများကြီး အထောက်အကူဖြစ်ပါသည်။ ဤနေရာတွင် ရှိပေးသည့်အတွက် ကျေးဇူးတင်ပါသည်။ 🙏

---

Coding ပျော်ရွှင်ပါစေ! 🚀
