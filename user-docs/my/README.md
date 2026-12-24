# pi-web မှ ကြိုဆိုပါတယ် 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · **မြန်မာ** · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**pi-web ကို စမ်းကြည့်ဖို့ စဉ်းစားနေလား။ စမ်းကြည့်လိုက်ပါ — သင် ချစ်မိသွားမှာ သေချာပါတယ်။**

pi-web သည် open-source AI coding agent ဖြစ်သော [pi](https://pi.dev) အတွက် လှပသည့် web UI နှင့် PWA တစ်ခုဖြစ်သည်။ ၎င်းသည် မည်သည့် browser မှမဆို၊ မည်သည့် စက်ပစ္စည်းမှမဆို သင့် pi sessions များကို ကြည့်ရှုခြင်း၊ ဖတ်ရှုခြင်းနှင့် ဆက်လက်လုပ်ဆောင်ခြင်းတို့ကို ပြုလုပ်နိုင်စေပြီး၊ နေရာတိုင်းတွင် ဂရုတစိုက် စဉ်းစားထားသော features များ ပါဝင်သည်။

**pi-web သည် လူနှစ်မျိုးအတွက် တည်ဆောက်ထားသည်:**

- 🧑‍💻 **developer များအတွက်** — terminal ထဲတွင် နေထိုင်ကြသော်လည်း mobile မှ sessions များကို ဆက်လက်လုပ်ဆောင်လိုသူ၊ remote server သို့ လွှဲပြောင်းလိုသူ၊ သို့မဟုတ် ကြာရှည်လုပ်ဆောင်နေသော အလုပ်များကို မည်သည့်နေရာမှမဆို စောင့်ကြည့်လိုသူများအတွက်။
- ✨ **developer မဟုတ်သူများအတွက်** — အလုပ်လုပ်သော လှပသည့် AI app တစ်ခုကိုသာ လိုချင်သူများအတွက်။ ဖွင့်လိုက်၊ စာရိုက်လိုက်၊ သဘောကျလိုက်။ terminal မလို၊ SSH မလို၊ ရှုပ်ထွေးမှု မရှိ။ အသုံးပြုရ အဆင်ပြေဆုံး AI tools များကဲ့သို့ပင်၊ သို့သော် model ရွေးချယ်ခွင့်နှင့် open-source လွတ်လပ်မှုဖြင့်။

---

## ဘာကြောင့် pi-web လဲ။

သင်သည် terminal ထဲတွင် pi ဖြင့် အလုပ်ထဲ နက်နက်ရှိုင်းရှိုင်း နစ်မြုပ်နေပြီးသားဖြစ်သည်။ သင်စားပွဲမှ ခွာသွားသည့်အခါ pi-web က ထိုအရှိန်အဟုန်ကို ဆက်ထိန်းပေးသည်:

- **မည်သည့်နေရာမှမဆို ပြန်စလုပ်နိုင်ခြင်း** — သင့်ဖုန်း၊ tablet သို့မဟုတ် အခြား computer တစ်လုံးမှ session တစ်ခုကို ဆက်လုပ်ပါ။ SSH မလို၊ Termius မလို — browser ကို ဖွင့်လိုက်ရုံပါပဲ။
- **Multi-session အလုပ်နေရာ** — session တစ်ခုတွင် အလုပ်စလုပ်နေစဉ် အခြားတစ်ခု stream လာသည်ကို ကြည့်နိုင်သည်။ project အလိုက် ရှာဖွေပါ၊ အမည်ဖြင့် ရှာပါ၊ လိုအပ်သည်ကို လျင်မြန်စွာ ရှာတွေ့ပါ။
- **Open-source အခြေခံ** — pi သည် အပြည့်အဝ open source ဖြစ်ပြီး provider-agnostic ဖြစ်သည်။ သင် model တစ်ခုတည်း သို့မဟုတ် vendor တစ်ခုတည်းတွင် ပိတ်လှောင်ခံရခြင်း မရှိပါ။ pi-web သည်လည်း open source ဖြစ်သည်။
- **လုံခြုံသော remote access** — built-in token auth ပါသောကြောင့် သင်၏ LAN သို့မဟုတ် Tailscale တွင် စိတ်ပူစရာမလိုဘဲ ဖွင့်ထားနိုင်သည်။
- **သင့်အလုပ်ကို မျှဝေပါ** — session တစ်ခုကို secret GitHub Gist တွင် static snapshot အဖြစ် မျှဝေပါ၊ သို့မဟုတ် JSONL အဖြစ် download လုပ်ပါ။

> နောက်ခံအကြောင်း သိချင်ပါသလား။ [ဘာကြောင့် တည်ဆောက်ခဲ့လဲ ဖတ်ပါ →](why.md)

---

## သင့်ကိုယ်ပိုင် AI workspace အဖြစ် pi-web 🏠

pi-web သည် PWA (Progressive Web App) ဖြစ်သောကြောင့်၊ သင့် desktop၊ laptop၊ ဖုန်း သို့မဟုတ် tablet တွင် **native app တစ်ခုကဲ့သို့ install လုပ်နိုင်သည်** — app store မလိုအပ်ပါ။ Desktop တွင် ၎င်းသည် browser chrome မပါဘဲ ကိုယ်ပိုင် window တစ်ခုဖြင့် ဖွင့်သောကြောင့်၊ တကယ့် desktop application တစ်ခုကဲ့သို့ မြင်ရပြီး ခံစားရသည်။

၎င်းကို **သင့်ကိုယ်ပိုင် Claude Cowork** အဖြစ် စဉ်းစားကြည့်ပါ — သင့်စက်ပေါ်တွင် နေထိုင်သော ကိုယ်ပိုင် AI workspace တစ်ခု — သို့သော် ၎င်းသည် open source ဖြစ်ပြီး model-agnostic ဖြစ်သည်:

- **Stack ကို သင်ပိုင်ဆိုင်သည်။** မည်သည့် model ကိုမဆို ရွေးပါ၊ ကြိုက်သည့်အခါတိုင်း ပြောင်းပါ။ local တစ်ခုကို run လုပ်ပါက သင့် data သည် သင့်စက်မှ ဘယ်တော့မှ ထွက်မသွားပါ။
- **နည်းပညာမကျွမ်းသူများ အသုံးပြုနိုင်သည်။** သူတို့၏ စက်ပေါ်တွင် pi-web ကို set up လုပ်ပေးပါ၊ တစ်ကြိမ် အသုံးပြုပုံ ပြသပေးပါ၊ ပြီးပါပြီ။ သင့်မိဘများ၊ သင့်အဖော်၊ သင့် tech မကျွမ်းသော သူငယ်ချင်းများ — terminal မလို၊ SSH မလို၊ ရင်းနှီးနေသော chat interface တစ်ခုသာ။
- **Setup တစ်ခု၊ အသုံးပြုသူများစွာ။** သင့် desktop တွင် install လုပ်ပြီး သင့် screen ကို မျှဝေပါ၊ သို့မဟုတ် သင့်အိမ် network တွင် ဖွင့်ထားပြီး မိသားစုဝင်များကို ၎င်းတို့၏ စက်များပေါ်တွင် ဖွင့်ခွင့်ပေးပါ။

coding ထက်ပိုလိုချင်ပါသလား။ သင်မည်သူဖြစ်ကြောင်း သိပြီး သင့်စက်ပေါ်တွင် နေထိုင်သော သီးသန့် [personal assistant](personal-assistant.md) တစ်ခုအဖြစ် ပြောင်းလဲလိုက်ပါ — သင့်ကိုယ်ပိုင် OpenClaw သို့မဟုတ် Hermes ကဲ့သို့ပင်။

> 💡 **Pro tip:** pi-web ကို Chrome/Edge (address bar ရှိ install icon ကို နှိပ်ပါ) သို့မဟုတ် Safari (Share → Add to Dock) မှ PWA အဖြစ် install လုပ်ပါ။ ၎င်းသည် native app တစ်ခုနှင့် ခွဲခြားမရအောင် ဖြစ်သွားသည်။

---

## pi-web ဖြင့် သင်ဘာတွေလုပ်နိုင်လဲ

| | |
|---|---|
| 📱 **PWA** | pi-web ကို desktop၊ ဖုန်း သို့မဟုတ် tablet တွင် Progressive Web App အဖြစ် install လုပ်ပြီး native ခံစားမှုရယူပါ။ |
| 🔄 **Sessions များကို ဆက်လုပ်ပါ** | မည်သည့် conversation ကိုမဆို သင်ရပ်ထားခဲ့သည့်နေရာမှ ဆက်လုပ်ပါ — text၊ images၊ model နှင့် thinking-level ပြောင်းလဲခြင်း အားလုံးကို browser မှ။ |
| 🆕 **Session အသစ်များ စတင်ပါ** | မည်သည့် project path ကိုမဆို အခြေခံ၍ session အသစ်များကို web UI မှ တိုက်ရိုက် ဖန်တီးပါ။ |
| 📡 **Live streaming** | pi ၏ responses များကို ~ms latency ဖြင့် real time တွင် stream လာသည်ကို ကြည့်ပါ။ Follow mode က သင့်ကို နောက်ဆုံးအခြေအနေပေါ်တွင် ဆက်ထိန်းထားပေးသည်။ |
| 🎯 **Steer & queue** | pi အလုပ်လုပ်နေဆဲအချိန်တွင် follow-up ပို့ပြီး လက်ရှိ response ကို လမ်းညွှန်ပါ၊ သို့မဟုတ် ၎င်းပြီးဆုံးသည့်အခါ ပို့ရန် messages (images ပါ) ကို queue လုပ်ပါ။ Queued messages များကို server တွင် သိမ်းထားသောကြောင့် browser ပိတ်လိုက်လည်း ပို့ဆောင်သွားမည်ဖြစ်သည်။ |
| ⚡ **Slash commands & @mentions** | prompt template သို့မဟုတ် skill ရွေးရန် `/` ကို ရိုက်ပါ၊ သို့မဟုတ် project မှ file သို့မဟုတ် folder ကို autocomplete လုပ်ရန် `@` ကို ရိုက်ပါ။ |
| ❓ **Question cards** | pi က multiple-choice မေးခွန်း မေးသည့်အခါ ရွေးချယ်စရာတစ်ခုကို နှိပ်ပြီး ဖြေပါ။ |
| 🌲 **Tree view** | Outline tab ထဲတွင် pi ၏ native message tree ကို သွားလာပါ — conversation တည်ဆောက်ပုံ အပြည့်အစုံကို မြင်ရပြီး၊ မည်သည့် branch သို့မဆို ခုန်သွားနိုင်ကာ၊ filter လုပ်နိုင်ပြီး၊ ပြန်ရှာချင်သည့် entries များကို label လုပ်နိုင်သည်။ |
| 🔀 **Fork & clone** | သင့်နေရာကို မဆုံးရှုံးဘဲ မတူညီသော လမ်းကြောင်းကို စူးစမ်းရန် မည်သည့် message မှမဆို session တစ်ခုကို fork လုပ်ပါ၊ သို့မဟုတ် session တစ်ခုလုံးကို clone လုပ်ပါ။ |
| 🔍 **ကြည့်ရှု & ရှာဖွေပါ** | sidebar ထဲတွင် project အလိုက် sessions များကို ကြည့်ရှုပါ၊ အမည်ဖြင့် ရှာဖွေပါ၊ သို့မဟုတ် `⌘K` ဖြင့် ခုန်သွားပါ — သင့် session မှတ်တမ်း အပြည့်အစုံကို တစ်ချက်ကြည့်ရုံဖြင့်။ Manage Projects မှ မည်သည့် projects များ ပြသမည်ကို ရွေးပါ။ |
| 🗄️ **Rename, archive & delete** | sidebar မှ session တစ်ခုကို rename လုပ်ပါ၊ session တစ်ခု သို့မဟုတ် project တစ်ခုလုံးကို archive လုပ် သို့မဟုတ် delete လုပ်ပါ။ Archived sessions များသည် ပြန်လည်မရယူမချင်း Archive section တွင် ရှိနေမည်ဖြစ်သည်။ |
| 🏷️ **Auto-titles** | Sessions များက ကိုယ်တိုင် အမည်ပေးကြသည်။ အခမဲ့ built-in heuristic ဖြင့် default အနေဖြင့် ဖွင့်ထားပြီး၊ ပိုကောင်းသော titles အတွက် Settings တွင် model တစ်ခု ရွေးပါ။ |
| 🌿 **Git integration** | လက်ရှိ branch ကို ကြည့်ပြီး rename လုပ်ပါ၊ ပြီးနောက် pi ကို commit & push လုပ်ရန်၊ draft PR ဖွင့်ရန် သို့မဟုတ် merge လုပ်ရန် session viewer မှပင် ပြောပါ။ |
| 🧾 **Diff review** | မကော်မစ်ရသေးသော working-tree diff ကို (split သို့မဟုတ် unified) ဖွင့်ပါ၊ လိုင်းများပေါ်တွင် comments ထားပါ၊ review ကို pi ထံ ပို့ပါ။ |
| 📦 **Artifacts** | pi ရေးထားသော files များနှင့် ပိုကြီးသော code blocks များကို ဖတ်ရှုရန်၊ copy လုပ်ရန် သို့မဟုတ် download လုပ်ရန် sidebar tab တစ်ခုတွင် စုစည်းထားသည်။ HTML၊ SVG နှင့် Markdown တို့တွင် preview ရှိသည်။ |
| 📝 **Scratchpad** | app များ မပြောင်းဘဲ သင့် sessions များနှင့်အတူ notes၊ todos သို့မဟုတ် လျင်မြန်သော အတွေးများကို မှတ်သားပါ။ |
| 💬 **Annotations** | session တစ်ခု သို့မဟုတ် artifact ၏ မည်သည့်အပိုင်းကိုမဆို highlight လုပ်ပြီး comment ပေးပါ၊ ပြီးနောက် သင့် notes များကို pi ထံ ပို့ပါ — code review၊ feedback သို့မဟုတ် အရေးကြီးသော အခိုက်အတန့်များကို bookmark လုပ်ရန် အကောင်းဆုံးဖြစ်သည်။ |
| 🗨️ **btw chats** | သင်ရှိနေသော session ကို မနှောင့်ယှက်ဘဲ လျင်မြန်သော မေးခွန်းတစ်ခုအတွက် ပေါ်လာသည့် side chat တစ်ခု ဖွင့်ပါ။ |
| 📊 **Usage & context** | composer မှ context window မည်မျှ ပြည့်နေသည်ကို ကြည့်ပါ၊ session menu မှ session ၏ token၊ cost နှင့် per-model ခွဲခြမ်းစိတ်ဖြာမှုကို ကြည့်ပါ။ |
| 🗓️ **Schedules** | `/schedules` စာမျက်နှာမှ prompt တစ်ခုကို အချိန်သတ်မှတ်၍ run လုပ်ပါ — နာရီအလိုက်၊ နေ့စဉ်၊ အပတ်စဉ်ရက်များ၊ အပတ်စဉ် သို့မဟုတ် cron expression ဖြင့်။ Run တစ်ခုစီတိုင်းသည် session အသစ်တစ်ခုကို စတင်သည်။ |
| 🎨 **Themes & စိတ်ကြိုက်ပြင်ဆင်ခြင်း** | Dark၊ Light၊ Nord၊ Dracula သို့မဟုတ် သင့်ကိုယ်ပိုင် custom theme။ interface၊ content နှင့် code fonts များနှင့် ၎င်းတို့၏ အရွယ်အစားများကို ရွေးပါ၊ ပြီးနောက် thinking နှင့် tool calls များကို default အနေဖြင့် ပြမည်မပြမည် သတ်မှတ်ပါ — pi-web ကို *သင့်ကိုယ်ပိုင်* အဖြစ် ခံစားရအောင် လုပ်ပါ။ |
| 🌐 **Multi-language** | built-in ဘာသာစကား 14 မျိုး (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ)။ Settings မှ သင့်ကိုယ်ပိုင် custom ဘာသာစကားကို ထည့်ပါ။ |
| 🔌 **MCP servers** | `mcp.json` ကို ကိုယ်တိုင်တည်းဖြတ်မည့်အစား Settings မှ သင်၏ global MCP servers များကို ထည့်ခြင်း၊ တည်းဖြတ်ခြင်း၊ ပိတ်ခြင်း သို့မဟုတ် ဖယ်ရှားခြင်းတို့ကို ပြုလုပ်နိုင်သည်။ Sessions အသစ်များသည် ပြောင်းလဲမှုကို လက်ခံရရှိမည်ဖြစ်ပြီး လက်ရှိ run နေသော session တွင် `/reload` ကို ပို့ပါ။ |
| 🐱 **Wellness & pomodoro** | vibe coding အလွန်အကျွံလုပ်ခြင်းသည် ကျန်းမာရေးနှင့် မညီပါ။ ကြောင်အဖော်နှင့် sleep reminders ပါသော built-in pomodoro timer ဖြင့် သင့်ကို မျှတနေစေသည်။ |
| 📤 **Share & export** | session တစ်ခုကို JSONL အဖြစ် download လုပ်ပါ၊ သို့မဟုတ် `pi.dev` preview link ပါသော secret GitHub Gist အဖြစ် static snapshot မျှဝေပါ။ မည်သည့် message တစ်ခုတည်းအတွက်မဆို link ကို copy လုပ်ပါ။ |
| 🔔 **Notifications** | response အဆင်သင့်ဖြစ်သည့်အခါ အသံနှင့် notification တစ်ခု၊ chimes များထဲမှ ရွေးချယ်နိုင်သည် — pi-web က အခြား tab တွင် ရှိနေသည့်တိုင် အသိပေးချက်များကို ဆက်လက်ရရှိနေပါ။ HTTPS တွင် push notifications များလည်း ရရှိသည်။ |
| 🌍 **Remote access** | Tailscale HTTPS ဖြင့် သင့် tailnet ရှိ မည်သည့်စက်ပစ္စည်းမှမဆို pi-web ကို ရောက်ရှိနိုင်ပြီး token ဖြင့် ကာကွယ်ထားသည်။ pi ထဲရှိ `/remote` က စကင်န်ဖတ်ရန် QR code ကို ပြသသည်။ |
| 🖥️ **Terminal handoff** | session တစ်ခုကို terminal တွင် ဆက်လုပ်ရန် `pi --session` command ကို copy လုပ်ပါ။ တူညီသော session ပေါ်ရှိ terminal pi သည် pi-web ၏ အဖြေကို live stream လာသည်ကို ပြသပြီး၊ `/refresh` က browser မှ ရေးထားသော messages များကို ဆွဲယူပေးသည်။ |
| ⬆️ **In-app updates** | session menu မှ ဗားရှင်းအသစ်ကို စစ်ဆေးပြီး update လုပ်ကာ restart လုပ်ပါ (desktop)။ |
| ⌨️ **Keyboard shortcuts** | Vim-style navigation၊ လျင်မြန်သော လုပ်ဆောင်ချက်များ — [အပြည့်အစုံ ကိုးကား →](keyboard-shortcuts.md) |
| 🤖 **Personal assistant** | pi-web ကို သင့် computer ပေါ်တွင် နေထိုင်သော သင့်ကိုယ်ပိုင် AI assistant အဖြစ် ပြောင်းလဲပါ — OpenClaw သို့မဟုတ် Hermes ကဲ့သို့။ [Set up လုပ်ပါ →](personal-assistant.md) |
| 🗣️ **pi-web နှင့် စကားပြောပါ** | pi session တစ်ခုမှ “Singapore စံတော်ချိန် မနက် ၂ နာရီတွင် schedule တစ်ခု ထည့်ပါ …”၊ “ဒီ session ကို rename လုပ်ပါ”၊ “~/blog ထဲတွင် session တစ်ခု စတင်ပြီး … လုပ်ခိုင်းပါ”၊ “ဒါကို notes ထဲမှာ ရေးပါ” သို့မဟုတ် “dark mode သို့ ပြောင်းပါ” ဟု ပြောပါ — `/skill:pi-web`။ |

---

## အမြန်လမ်းညွှန်

| သင်ရှာဖွေနေသည်မှာ… | ဖတ်ရန် |
|---|---|
| pi-web ကို install လုပ်ခြင်း၊ configure လုပ်ခြင်းနှင့် အသုံးပြုနည်း | [install.md](install.md) |
| pi-web ကို personal assistant အဖြစ် အသုံးပြုခြင်း | [personal-assistant.md](personal-assistant.md) |
| Keyboard shortcuts ကိုးကား | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| pi-web ဘာကြောင့် တည်ရှိသလဲ | [why.md](why.md) |
| နောက်ထပ် ဘာတွေ လာမလဲ | [roadmap.md](roadmap.md) |
| install ပြဿနာ ရှိနေလား။ သင့် LLM ကို ပြင်ခိုင်းလိုက်ပါ — llm-debug.md link ကို သူတို့ဆီ ကူးထည့်ပေးပါ | [llm-debug.md](llm-debug.md) |

---

## စခရင်ရှော့များ

| ဒက်စ်တော့ပ် | မိုဘိုင်း |
|---|---|
| ![ဒက်စ်တော့ပ်](../assets/pi-web-desktop-screenshot.png) | ![မိုဘိုင်း](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Sponsor

pi-web ကို ချစ်ခြင်းမေတ္တာနှင့် ညနက်ပိုင်း အချိန်များစွာဖြင့် တည်ဆောက်ထားသည်။ ဤ project ဆက်လက်ရှင်သန်နိုင်ရန် coding plans (Claude Code, OpenCode, etc.) များကို ကိုယ့်အိတ်ထဲမှ ကုန်ကျခံပေးနေပါသည်။ pi-web က သင့်အတွက် အသုံးဝင်ခဲ့လျှင်၊ သင့်ထောက်ပံ့မှုသည် အလွန်တန်ဖိုးရှိပါသည်။

**ကူညီနိုင်သည့် နည်းလမ်းများ:**

- 💰 **[GitHub တွင် Sponsor လုပ်ပါ](https://github.com/sponsors/setkyar)** — ၎င်းကို ဖြစ်နိုင်စေသော tools များ၏ ကုန်ကျစရိတ်ကို ကူညီဖြည့်ဆည်းပေးပါ
- ☕ **[ကော်ဖီတစ်ခွက် လှူဒါန်းပါ](https://buymeacoffee.com/setkyar)** — နည်းနည်းစီတိုင်း အထောက်အကူဖြစ်သည်
- ⭐ **Repo ကို Star ပေးပါ** — ဘာမှ မကုန်ကျဘဲ လူများစွာ pi-web ကို ရှာဖွေတွေ့ရှိစေရန် ကူညီပေးသည်
- 📢 **သူငယ်ချင်းများနှင့် မိသားစုကို မျှဝေပါ** — pi-web ကို သဘောကျမည့်သူတစ်ဦးကို သိပါက သူတို့ဆီ ပို့ပေးလိုက်ပါ

Sponsor မလုပ်နိုင်ဘူးလား။ လုံးဝ စိတ်မပူပါနဲ့ — star တစ်ခုနှင့် share တစ်ခုက အများကြီး အထောက်အကူပြုပါတယ်။ ဒီမှာ ရှိနေပေးတဲ့အတွက် ကျေးဇူးတင်ပါတယ်။ 🙏

---

ပျော်ရွှင်စွာ coding လုပ်ပါ။ 🚀
