# pi-web မှ ကြိုဆိုပါတယ် 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · **မြန်မာ** · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**pi-web ကို စမ်းကြည့်ချင်နေပြီလား။ စမ်းကြည့်လိုက်ပါ — သင်ချစ်သွားပါလိမ့်မယ်။**

pi-web သည် [pi](https://pi.dev) — open-source AI coding agent အတွက် လှပသော web UI နှင့် PWA တစ်ခုဖြစ်သည်။ မည်သည့် browser၊ မည်သည့် device မှမဆို သင်၏ pi sessions များကို ကြည့်ရှုခြင်း၊ ဖတ်ခြင်းနှင့် ဆက်လက်လုပ်ဆောင်ခြင်းတို့ကို ပြုလုပ်နိုင်ပြီး အဆင့်တိုင်း၌ စဉ်းစားဆင်ခြင်ထားသော လုပ်ဆောင်ချက်များ ပါဝင်သည်။

**pi-web ကို လူနှစ်မျိုးအတွက် တည်ဆောက်ထားသည် —**

- 🧑‍💻 **Developer များအတွက်** — terminal ထဲမှာပဲ အချိန်ကုန်နေရသူများအတွက် mobile မှ sessions များကို ဆက်လက်လုပ်ဆောင်လိုသူ၊ remote server သို့ လွှဲပြောင်းလိုသူ၊ သို့မဟုတ် အချိန်ကြာမြင့်စွာ လုပ်ဆောင်နေသော အလုပ်များကို နေရာမရွေး စောင့်ကြည့်လိုသူများ။
- ✨ **Developer မဟုတ်သူများအတွက်** — အလုပ်ဖြစ်စေသော လှပသော AI app တစ်ခုကိုသာ လိုချင်သူများ။ ဖွင့်လိုက်၊ ရိုက်ထည့်လိုက်၊ အလွယ်တကူ သုံးလိုက်။ Terminal မလို၊ SSH မလို၊ ရှုပ်ထွေးမှုမလို။ အသုံးပြုရအလွယ်ကူဆုံး AI tools များကဲ့သို့ပင်၊ သို့သော် model ရွေးချယ်နိုင်ခွင့်နှင့် open-source လွတ်လပ်ခွင့်နှင့်အတူ။

---

## pi-web ကို ဘာကြောင့် သုံးသင့်သလဲ။

သင်ဟာ terminal ထဲတွင် pi နှင့် အလုပ်လုပ်ရင်း အရှိန်အဟုန်ကောင်းနေပြီဆိုပါစို့။ သင်စားပွဲပေါ်မှ ခွာသွားချိန်တွင်လည်း pi-web က ထိုအရှိန်အဟုန်ကို ဆက်လက်ထိန်းသိမ်းပေးသည် —

- **နေရာမရွေး ပြန်လည်ဆက်လက်** — သင်၏ ဖုန်း၊ tablet သို့မဟုတ် အခြားကွန်ပျူတာမှ session ကို ဆက်လက်လုပ်ဆောင်နိုင်သည်။ SSH မလို၊ Termius မလို — browser ကိုသာ ဖွင့်လိုက်ပါ။
- **Multi-session workspace** — session တစ်ခုတွင် အလုပ်စတင်ရင်း အခြား session တစ်ခု၏ stream ကို ကြည့်ရှုနိုင်သည်။ project အလိုက် ရှာဖွေခြင်း၊ အမည်ဖြင့် ရှာဖွေခြင်းဖြင့် လိုအပ်သည်ကို လျင်မြန်စွာ ရှာတွေ့နိုင်သည်။
- **Open-source အခြေခံ** — pi သည် အပြည့်အဝ open source ဖြစ်ပြီး provider မခွဲခြားပါ။ သင်သည် model တစ်ခု သို့မဟုတ် vendor တစ်ခုတည်းတွင် ချုပ်နှောင်ခံရမည်မဟုတ်ပါ။ pi-web သည်လည်း open source ဖြစ်သည်။
- **လုံခြုံသော remote access** — token auth ပါဝင်သောကြောင့် LAN သို့မဟုတ် Tailscale ပေါ်တွင် စိုးရိမ်စရာမလိုဘဲ ဖော်ထုတ်နိုင်သည်။
- **သင်၏ အလုပ်ကို မျှဝေပါ** — session တစ်ခုကို secret GitHub Gist တွင် static snapshot အနေဖြင့် မျှဝေနိုင်သည်၊ သို့မဟုတ် JSONL အဖြစ် download လုပ်နိုင်သည်။

> နောက်ခံသမိုင်းကို သိချင်ပါသလား။ [ကျွန်ုပ်တို့ ဘာကြောင့် တည်ဆောက်ခဲ့သည်ကို ဖတ်ရှုပါ →](why.md)

---

## သင်၏ ကိုယ်ပိုင် AI workspace အဖြစ် pi-web 🏠

pi-web သည် PWA (Progressive Web App) ဖြစ်သောကြောင့် desktop၊ laptop၊ ဖုန်း သို့မဟုတ် tablet တွင် **native app တစ်ခုကဲ့သို့ install လုပ်နိုင်သည်** — app store မလိုပါ။ Desktop တွင် browser chrome မပါဘဲ ကိုယ်ပိုင် window ဖြင့် ဖွင့်လှစ်သဖြင့် စစ်မှန်သော desktop application တစ်ခုကဲ့သို့ ပုံပေါက်ပြီး ခံစားရသည်။

၎င်းကို **သင်၏ ကိုယ်ပိုင် Claude Cowork** အဖြစ် မှတ်ယူပါ — သင်၏ machine ပေါ်တွင် တည်ရှိသော ကိုယ်ပိုင် AI workspace တစ်ခု — သို့သော် open source ဖြစ်ပြီး model မခွဲခြားပါ —

- **Stack ကို သင်ပိုင်ဆိုင်သည်။** မည်သည့် model မဆို ရွေးချယ်နိုင်ပြီး အချိန်မရွေး ပြောင်းလဲနိုင်သည်။ Local model တစ်ခုကို run လုပ်ပါက သင်၏ data သည် သင်၏ machine မှ ဘယ်တော့မှ ထွက်မသွားပါ။
- **နည်းပညာမကျွမ်းကျင်သူများလည်း သုံးနိုင်သည်။** သူတို့၏ machine တွင် pi-web ကို setup လုပ်ပေးပြီး တစ်ကြိမ်သာ အသုံးပြုပုံကို ပြသလိုက်ရုံဖြင့် သူတို့ ဆက်လက်အသုံးပြုနိုင်ပြီ။ သင်၏ မိဘများ၊ လက်တွဲဖော်၊ နည်းပညာမကျွမ်းကျင်သော မိတ်ဆွေများ — terminal မလို၊ SSH မလို၊ ရင်းနှီးပြီးသား chat interface တစ်ခုသာ။
- **Setup တစ်ခု၊ user များစွာ။** သင်၏ desktop တွင် install လုပ်ပြီး screen ကို မျှဝေနိုင်သည်၊ သို့မဟုတ် အိမ် network ပေါ်တွင် ဖော်ထုတ်ပြီး မိသားစုဝင်များကို သူတို့၏ ကိုယ်ပိုင် device များမှ ဖွင့်ခွင့်ပြုနိုင်သည်။

Coding ထက် ပိုမိုလိုချင်ပါသလား။ သင်၏ machine ပေါ်တွင် တည်ရှိပြီး သင်မည်သူဖြစ်သည်ကို သိသော သီးသန့် [ကိုယ်ပိုင် assistant](personal-assistant.md) အဖြစ် ပြောင်းလဲနိုင်သည် — သင်၏ ကိုယ်ပိုင် OpenClaw သို့မဟုတ် Hermes ကဲ့သို့။

> 💡 **Pro tip:** pi-web ကို Chrome/Edge (address bar ရှိ install icon ကို နှိပ်ပါ) သို့မဟုတ် Safari (Share → Add to Dock) မှ PWA အဖြစ် install လုပ်ပါ။ ၎င်းသည် native app နှင့် ခွဲခြားမရနိုင်တော့ပါ။

---

## pi-web ဖြင့် လုပ်ဆောင်နိုင်သည်များ

| | |
|---|---|
| 📱 **PWA** | Native ခံစားချက်ရရှိရန် pi-web ကို desktop၊ ဖုန်း သို့မဟုတ် tablet တွင် Progressive Web App အဖြစ် install လုပ်ပါ။ |
| 🔄 **Sessions ဆက်လက်လုပ်ဆောင်ခြင်း** | မည်သည့် စကားဝိုင်းကိုမဆို သင်ရပ်ခဲ့သည့်နေရာမှ ပြန်လည်စတင်နိုင်သည် — text၊ ပုံများ၊ model နှင့် thinking-level ပြောင်းလဲခြင်းအားလုံးကို browser မှတစ်ဆင့်။ |
| 🆕 **Session အသစ်များ စတင်ခြင်း** | web UI မှတိုက်ရိုက် မည်သည့် project path တွင်မဆို session အသစ်များ ဖန်တီးနိုင်သည်။ |
| 📡 **Live streaming** | pi ၏ တုံ့ပြန်ချက်များကို ~ms latency ဖြင့် real time တွင် stream ဖြစ်နေသည်ကို ကြည့်ရှုနိုင်သည်။ Follow mode က နောက်ဆုံးအချက်အလက်ပေါ်တွင် သင့်ကို ဆက်ထိန်းထားပေးသည်။ |
| 🎯 **Steer & queue** | pi အလုပ်လုပ်နေဆဲဖြစ်စဉ် follow-up ပို့၍ လက်ရှိတုံ့ပြန်ချက်ကို လမ်းညွှန်နိုင်သည်၊ သို့မဟုတ် ၎င်းပြီးဆုံးသောအခါ ပို့ရန် မက်ဆေ့ချ်များ (ပုံများနှင့်တကွ) ကို queue လုပ်နိုင်သည်။ Queue လုပ်ထားသော မက်ဆေ့ချ်များကို server တွင် သိမ်းဆည်းထားသဖြင့် browser ကို ပိတ်လိုက်လည်း ၎င်းတို့ ဆက်လက်ပို့ဆောင်နေမည်ဖြစ်သည်။ |
| ⚡ **Slash commands နှင့် @mentions** | Prompt template သို့မဟုတ် skill ရွေးရန် `/` ကို ရိုက်ထည့်ပါ၊ သို့မဟုတ် project မှ file သို့မဟုတ် folder ကို autocomplete လုပ်ရန် `@` ကို ရိုက်ထည့်ပါ။ |
| ❓ **မေးခွန်း card များ** | pi က ရွေးချယ်စရာမေးခွန်းမေးသောအခါ ရွေးချယ်စရာတစ်ခုကို နှိပ်၍ ဖြေဆိုနိုင်သည်။ |
| 🌲 **Tree view** | Outline tab တွင် pi ၏ native message tree ကို လမ်းညွှန်နိုင်သည် — စကားဝိုင်းဖွဲ့စည်းပုံအပြည့်အစုံကို ကြည့်ရှုခြင်း၊ မည်သည့် branch သို့မဆို ခုန်ကူးခြင်း၊ filter လုပ်ခြင်း၊ ပြန်လည်ရှာတွေ့လိုသော entries များကို label တပ်ခြင်း။ |
| 🔀 **Fork & clone** | သင်၏ နေရာကို မဆုံးရှုံးဘဲ မတူညီသော လမ်းကြောင်းကို စူးစမ်းရန် မည်သည့် message မှမဆို session ကို fork လုပ်နိုင်သည်၊ သို့မဟုတ် session တစ်ခုလုံးကို clone လုပ်နိုင်သည်။ |
| 🔍 **Browse & search** | Sidebar တွင် project အလိုက် sessions များကို ရှာဖွေခြင်း၊ အမည်ဖြင့် ရှာဖွေခြင်း၊ သို့မဟုတ် `⌘K` ဖြင့် ခုန်ကူးခြင်း — သင်၏ session history အပြည့်အစုံကို တစ်ချက်တည်းကြည့်ရှုနိုင်သည်။ Manage Projects မှ မည်သည့် projects များ ပြသမည်ကို ရွေးချယ်နိုင်သည်။ |
| 🗄️ **Rename, archive & delete** | Sidebar မှ session အမည်ပြောင်းခြင်း၊ session သို့မဟုတ် project တစ်ခုလုံးကို archive သို့မဟုတ် delete လုပ်ခြင်းတို့ကို ပြုလုပ်နိုင်သည်။ Archive လုပ်ထားသော sessions များသည် သင် ပြန်လည် restore လုပ်သည်အထိ Archive section တွင် ရှိနေမည်ဖြစ်သည်။ |
| 🏷️ **Auto-titles** | Sessions များသည် အမည်ကို ကိုယ်တိုင်ပေးသည်။ အခမဲ့ built-in heuristic ဖြင့် default အနေဖြင့် ဖွင့်ထားသည်၊ ပိုမိုထက်မြက်သော title များအတွက် Settings တွင် model ရွေးချယ်နိုင်သည်။ |
| 🌿 **Git integration** | လက်ရှိ branch ကို ကြည့်ရှုခြင်းနှင့် အမည်ပြောင်းခြင်း၊ pi ကို commit & push လုပ်ရန်၊ draft PR ဖွင့်ရန် သို့မဟုတ် merge လုပ်ရန် တောင်းဆိုခြင်း — session viewer မှတိုက်ရိုက်။ |
| 🧾 **Diff review** | Commit မလုပ်ရသေးသော working-tree diff ကို ဖွင့်ခြင်း (split သို့မဟုတ် unified)၊ လိုင်းများပေါ်တွင် comment ချန်ခြင်းနှင့် review ကို pi ထံ ပို့ခြင်း။ |
| 📦 **Artifacts** | pi ရေးခဲ့သော files များနှင့် ပိုကြီးသော code blocks များကို ဖတ်ရှုခြင်း၊ copy လုပ်ခြင်း သို့မဟုတ် download လုပ်ခြင်းအတွက် sidebar tab တစ်ခုတွင် စုစည်းထားသည်။ HTML၊ SVG နှင့် Markdown များတွင် preview ရှိသည်။ |
| 📝 **Scratchpad** | App ပြောင်းစရာမလိုဘဲ သင်၏ sessions များဘေးတွင် မှတ်စုများ၊ todos များ သို့မဟုတ် အတွေးအကြံများကို ချရေးထားနိုင်သည်။ |
| 💬 **Annotations** | Session သို့မဟုတ် artifact ၏ မည်သည့်အပိုင်းကိုမဆို highlight လုပ်ပြီး comment ရေးကာ သင်၏ မှတ်စုများကို pi ထံ ပို့နိုင်သည် — code review၊ feedback သို့မဟုတ် အရေးကြီးသော အခိုက်အတန့်များကို bookmark လုပ်ရန် ကောင်းမွန်သည်။ |
| 🗨️ **btw chats** | သင် ရောက်ရှိနေသော session ကို အနှောင့်အယှက်မဖြစ်စေဘဲ အမြန်မေးခွန်းတစ်ခုမေးရန် ရေပေါ်နေသော side chat တစ်ခုကို ဖွင့်နိုင်သည်။ |
| 📊 **Usage & context** | Composer မှ context window မည်မျှပြည့်နေသည်ကို ကြည့်ရှုနိုင်ပြီး session menu မှ session ၏ token၊ ကုန်ကျစရိတ်နှင့် model အလိုက် ခွဲခြမ်းစိတ်ဖြာမှုကို ကြည့်ရှုနိုင်သည်။ |
| 🗓️ **Schedules** | `/schedules` စာမျက်နှာမှ prompt တစ်ခုကို အချိန်သတ်မှတ်၍ run လုပ်နိုင်သည် — နာရီအလိုက်၊ နေ့စဉ်၊ အပတ်စဉ်ရက်များ၊ အပတ်စဉ် သို့မဟုတ် cron expression ဖြင့်။ Run တစ်ကြိမ်စီတွင် session အသစ်တစ်ခု စတင်သည်။ |
| 🎨 **Themes & customization** | Dark၊ Light၊ Nord၊ Dracula သို့မဟုတ် သင်၏ ကိုယ်ပိုင် custom theme။ Interface၊ content နှင့် code fonts များနှင့် ၎င်းတို့၏ အရွယ်အစားများကို ရွေးချယ်နိုင်ပြီး thinking နှင့် tool calls များကို default အနေဖြင့် ပြသမည်နှင့် မပြသမည်ကို သတ်မှတ်နိုင်သည် — pi-web ကို *သင်၏* ပုံစံဖြစ်စေပါ။ |
| 🌐 **Multi-language** | Built-in ဘာသာစကား 14 မျိုး (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ)။ Settings မှ သင်၏ ကိုယ်ပိုင် custom ဘာသာစကားကို ထည့်နိုင်သည်။ |
| 🔌 **MCP servers** | `mcp.json` ကို ကိုယ်တိုင်တည်းဖြတ်မည့်အစား Settings မှ သင်၏ global MCP servers များကို ထည့်ခြင်း၊ တည်းဖြတ်ခြင်း၊ ပိတ်ခြင်း သို့မဟုတ် ဖယ်ရှားခြင်းတို့ကို ပြုလုပ်နိုင်သည်။ Sessions အသစ်များသည် ပြောင်းလဲမှုကို လက်ခံရရှိမည်ဖြစ်ပြီး လက်ရှိ run နေသော session တွင် `/reload` ကို ပို့ပါ။ |
| 🐱 **Wellness & pomodoro** | Vibe coding အလွန်အကျွံလုပ်ခြင်းသည် ကျန်းမာရေးနှင့် မညီပါ။ ဟန်ချက်ညီစေရန် cat companion နှင့် sleep reminders ပါဝင်သော built-in pomodoro timer။ |
| 📤 **Share & export** | Session တစ်ခုကို JSONL အဖြစ် download လုပ်နိုင်သည်၊ သို့မဟုတ် `pi.dev` preview link ဖြင့် secret GitHub Gist တွင် static snapshot အဖြစ် မျှဝေနိုင်သည်။ မည်သည့် message တစ်ခုတည်းအတွက်မဆို link ကို copy လုပ်နိုင်သည်။ |
| 🔔 **Notifications** | တုံ့ပြန်ချက် အဆင်သင့်ဖြစ်သောအခါ အသံနှင့် notification တစ်ခု၊ chimes ရွေးချယ်စရာများနှင့်အတူ — pi-web သည် အခြား tab တွင်ရှိနေလည်း အခြေအနေကို ဆက်လက်သိရှိနိုင်သည်။ HTTPS ပေါ်တွင် push notifications လည်း ရရှိသည်။ |
| 🌍 **Remote access** | Tailscale HTTPS မှတစ်ဆင့် သင်၏ tailnet ပေါ်ရှိ မည်သည့် device မှမဆို token ဖြင့် ကာကွယ်ထားသော pi-web ကို ရောက်ရှိနိုင်သည်။ pi တွင် `/remote` သည် စကင်ဖတ်ရန် QR code ကို ပြသသည်။ |
| 🖥️ **Terminal handoff** | Session ကို terminal တွင် ပြန်လည်စတင်ရန် `pi --session` command ကို copy လုပ်ပါ။ တူညီသော session ပေါ်ရှိ terminal pi သည် pi-web ၏ အဖြေကို live stream ဖြစ်နေသည်ကို ပြသမည်ဖြစ်ပြီး `/refresh` သည် browser မှ ရေးသားခဲ့သော မက်ဆေ့ချ်များကို ဆွဲယူပေးသည်။ |
| ⬆️ **In-app updates** | Version အသစ်ကို စစ်ဆေးပြီး session menu မှ update လုပ်ကာ restart လုပ်နိုင်သည် (desktop)။ |
| ⌨️ **Keyboard shortcuts** | Vim-style navigation၊ အမြန်လုပ်ဆောင်ချက်များ — [ကိုးကားချက်အပြည့်အစုံ →](keyboard-shortcuts.md) |
| 🤖 **ကိုယ်ပိုင် assistant** | pi-web ကို သင်၏ ကွန်ပျူတာပေါ်တွင် တည်ရှိသော သင်၏ ကိုယ်ပိုင် AI assistant အဖြစ် ပြောင်းလဲနိုင်သည် — OpenClaw သို့မဟုတ် Hermes ကဲ့သို့။ [Setup လုပ်ပါ →](personal-assistant.md) |
| 🗓️ **Schedules များနှင့် စကားပြောခြင်း** | pi session မှ “add a schedule at 2am Singapore time to …” ဟု ပြောလိုက်ရုံဖြင့် — `/skill:pi-web-schedule`။ |
| 📝 **Notes & settings များနှင့် စကားပြောခြင်း** | “Write this in the notes” (`/skill:pi-web-notes`) သို့မဟုတ် “switch to dark mode” (`/skill:pi-web-settings`)။ |

---

## အမြန်လမ်းညွှန်

| သင်ရှာဖွေနေသည်မှာ… | ဖတ်ရှုပါ |
|---|---|
| pi-web ကို install၊ configure နှင့် အသုံးပြုပုံ | [install.md](install.md) |
| pi-web ကို ကိုယ်ပိုင် assistant အဖြစ် အသုံးပြုခြင်း | [personal-assistant.md](personal-assistant.md) |
| Keyboard shortcuts ကိုးကားချက် | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| pi-web ဖြစ်ပေါ်လာရသည့် အကြောင်းရင်း | [why.md](why.md) |
| နောက်လာမည့်အရာများ | [roadmap.md](roadmap.md) |
| Install ပြဿနာတွေ့နေပါသလား။ သင်၏ LLM ကို ပြင်စေပါ — llm-debug.md link ကို သူတို့ထံ paste လုပ်ပါ | [llm-debug.md](llm-debug.md) |

---

## Screenshots

| Desktop | Mobile |
|---|---|
| ![Desktop](../assets/pi-web-desktop-screenshot.png) | ![Mobile](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Sponsor

pi-web ကို ချစ်ခြင်းမေတ္တာနှင့် ညနက်သန်းခေါင်များစွာဖြင့် တည်ဆောက်ထားသည်။ ဤ project ကို ဆက်လက်လည်ပတ်စေရန် coding plans များ (Claude Code, OpenCode, စသည်) ကို ကျွန်ုပ်၏ ကိုယ်ပိုင်ငွေဖြင့် ပေးချေနေသည်။ pi-web သည် သင့်အတွက် အသုံးဝင်ခဲ့ပါက သင်၏ ပံ့ပိုးမှုသည် အလွန်အမင်း တန်ဖိုးရှိပါလိမ့်မည်။

**ကူညီနိုင်သည့် နည်းလမ်းများ —**

- 💰 **[GitHub တွင် Sponsor လုပ်ပါ](https://github.com/sponsors/setkyar)** — ဤအရာကို ဖြစ်မြောက်စေသော tools များ၏ ကုန်ကျစရိတ်ကို ကူညီထောက်ပံ့ပါ
- ☕ **[ကော်ဖီတစ်ခွက် ဝယ်ပေးပါ](https://buymeacoffee.com/setkyar)** — အနည်းငယ်မဆို အထောက်အကူဖြစ်သည်
- ⭐ **Repo ကို Star လုပ်ပါ** — ဘာမှကုန်ကျမှုမရှိဘဲ pi-web ကို ပိုမိုသောသူများ ရှာတွေ့စေရန် ကူညီသည်
- 📢 **မိတ်ဆွေများနှင့် မိသားစုထံ မျှဝေပါ** — pi-web ကို နှစ်သက်မည့်သူတစ်ဦးကို သိပါက သူတို့ထံ ပေးပို့လိုက်ပါ

Sponsor မလုပ်နိုင်ပါသလား။ လုံးဝစိုးရိမ်စရာမလိုပါ — star တစ်ခုနှင့် share တစ်ခုက များစွာ အထောက်အကူဖြစ်သည်။ ဒီမှာ ရှိနေပေးသည့်အတွက် ကျေးဇူးတင်ပါတယ်။ 🙏

---

Happy coding! 🚀
