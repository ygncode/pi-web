# ကြိုဆိုပါတယ် pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · **မြန်မာ** · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**pi-web ကို စမ်းကြည့်ဖို့ စဉ်းစားနေပါသလား။ စမ်းသာစမ်းပါ — သေချာပေါက် သဘောကျသွားပါလိမ့်မယ်။**

pi-web ဆိုတာ [pi](https://pi.dev) (open-source AI coding agent) အတွက် လှပသေသပ်တဲ့ web UI နဲ့ PWA တစ်ခုပါ။ ဘယ် browser၊ ဘယ် device ကနေမဆို သင့် pi session တွေကို ရှာဖွေ၊ ဖတ်ရှု၊ ဆက်လုပ်နိုင်ပြီး အဆင့်တိုင်းမှာ စေ့စေ့စပ်စပ် စဉ်းစားထားတဲ့ feature တွေ ပါဝင်ပါတယ်။

**pi-web ကို လူနှစ်မျိုးအတွက် တည်ဆောက်ထားပါတယ် -**

- 🧑‍💻 **Developer တွေအတွက်** — terminal ထဲမှာပဲ အချိန်ကုန်ပေမယ့် ဖုန်းကနေ session တွေ ဆက်လုပ်ချင်သူ၊ remote server ဆီ လွှဲပေးချင်သူ၊ အချိန်ကြာတဲ့ task တွေကို နေရာမရွေး စောင့်ကြည့်ချင်သူတွေ။
- ✨ **Developer မဟုတ်သူတွေအတွက်** — လှပပြီး အလုပ်ဖြစ်တဲ့ AI app တစ်ခုပဲ လိုချင်သူတွေ။ ဖွင့်၊ ရိုက်၊ vibe လုပ်ရုံပါပဲ။ Terminal မလို၊ SSH မလို၊ ရှုပ်ထွေးစရာ မရှိပါဘူး။ အသုံးပြုရ အလွယ်ကူဆုံး AI tool တွေလိုပဲ၊ ဒါပေမဲ့ model ကို စိတ်ကြိုက်ရွေးနိုင်ပြီး open-source ရဲ့ လွတ်လပ်မှုပါ ရပါတယ်။

---

## ဘာကြောင့် pi-web လဲ။

သင်က terminal ထဲမှာ pi နဲ့ အရှိန်ရနေပြီးသားပါ။ စားပွဲကနေ ထသွားတဲ့အခါမှာလည်း pi-web က အဲဒီအရှိန်ကို မပြတ်စေပါဘူး -

- **နေရာမရွေး ပြန်ဆက်လုပ်ပါ** — ဖုန်း၊ tablet ဒါမှမဟုတ် တခြားကွန်ပျူတာကနေ session ကို ဆက်လုပ်ပါ။ SSH မလို၊ Termius မလို — browser ဖွင့်ရုံပါပဲ။
- **Session အများအပြားပါတဲ့ workspace** — session တစ်ခုမှာ အလုပ်စခိုင်းထားပြီး နောက်တစ်ခုရဲ့ stream ကို စောင့်ကြည့်ပါ။ Project အလိုက် ကြည့်ရှု၊ နာမည်နဲ့ ရှာပြီး လိုတာကို မြန်မြန် ရှာတွေ့ပါ။
- **Open-source အခြေခံ** — pi က လုံးဝ open source ဖြစ်ပြီး provider မရွေးပါဘူး။ Model ဒါမှမဟုတ် vendor တစ်ခုတည်းမှာ ချည်နှောင်ခံထားရတာ မရှိပါဘူး။ pi-web ကလည်း open source ပါပဲ။
- **ဘေးကင်းတဲ့ remote access** — token auth ပါပြီးသားမို့ LAN ဒါမှမဟုတ် Tailscale ပေါ်မှာ စိတ်ချလက်ချ ဖွင့်ပေးထားနိုင်ပါတယ်။
- **သင့်အလုပ်ကို မျှဝေပါ** — session ကို secret GitHub Gist ထဲမှာ static snapshot အဖြစ် မျှဝေပါ၊ ဒါမှမဟုတ် JSONL အဖြစ် download လုပ်ပါ။

> နောက်ကြောင်းဇာတ်လမ်းကို သိချင်ပါသလား။ [ဘာကြောင့် တည်ဆောက်ခဲ့တာလဲဆိုတာ ဖတ်ကြည့်ပါ →](why.md)

---

## သင့်ကိုယ်ပိုင် AI workspace အဖြစ် pi-web 🏠

pi-web က PWA (Progressive Web App) ဖြစ်တာမို့ desktop၊ laptop၊ ဖုန်း၊ tablet တွေမှာ **native app တစ်ခုလို install လုပ်နိုင်ပါတယ်** — app store မလိုပါဘူး။ Desktop မှာဆို browser ဘောင်တွေမပါဘဲ သီးသန့် window နဲ့ ပွင့်တာကြောင့် တကယ့် desktop application အတိုင်းပါပဲ။

**သင့်ကိုယ်ပိုင် Claude Cowork** — သင့်စက်ထဲမှာ နေတဲ့ ကိုယ်ပိုင် AI workspace — လို့ မှတ်ယူနိုင်ပါတယ်။ ကွာတာက ဒါက open source ဖြစ်ပြီး model မရွေးပါဘူး -

- **Stack တစ်ခုလုံးကို သင်ပိုင်ပါတယ်။** ကြိုက်တဲ့ model ကို ရွေး၊ ကြိုက်တဲ့အချိန် ပြောင်းပါ။ Local model သုံးရင် သင့် data က စက်ထဲကနေ ဘယ်တော့မှ အပြင်မထွက်ပါဘူး။
- **နည်းပညာနဲ့ မရင်းနှီးသူတွေလည်း သုံးနိုင်ပါတယ်။** သူတို့စက်မှာ pi-web ကို တပ်ဆင်ပေးပြီး သုံးပုံ တစ်ခါပြလိုက်ရင် ရပါပြီ။ မိဘ၊ အိမ်ထောင်ဖက်၊ နည်းပညာမကျွမ်းတဲ့ သူငယ်ချင်းတွေအတွက် terminal မလို၊ SSH မလို၊ ရင်းနှီးပြီးသား chat interface ပဲ ဖြစ်ပါတယ်။
- **တစ်ခါ setup လုပ်ရုံနဲ့ လူအများ သုံးနိုင်ပါတယ်။** Desktop မှာ install လုပ်ပြီး screen ကို share ပါ၊ ဒါမှမဟုတ် အိမ် network ပေါ်မှာ ဖွင့်ပေးထားပြီး မိသားစုဝင်တွေကို သူတို့ device တွေကနေ ဖွင့်သုံးခိုင်းပါ။

Coding ထက် ပိုလိုချင်ပါသလား။ သင် ဘယ်သူလဲဆိုတာ သိပြီး သင့်စက်ထဲမှာ နေတဲ့ သီးသန့် [ကိုယ်ရေးလက်ထောက်](personal-assistant.md) အဖြစ် ပြောင်းလိုက်ပါ — ကိုယ်ပိုင် OpenClaw ဒါမှမဟုတ် Hermes လိုမျိုးပေါ့။

> 💡 **အကြံပြုချက်:** pi-web ကို Chrome/Edge (address bar ထဲက install icon ကို နှိပ်ပါ) ဒါမှမဟုတ် Safari (Share → Add to Dock) ကနေ PWA အဖြစ် install လုပ်ပါ။ Native app နဲ့ ခွဲမရတော့ပါဘူး။

---

## pi-web နဲ့ ဘာတွေ လုပ်နိုင်လဲ

| | |
|---|---|
| 📱 **PWA** | pi-web ကို desktop၊ ဖုန်း၊ tablet တွေမှာ Progressive Web App အဖြစ် install လုပ်ပြီး native app လို ခံစားရပါ။ |
| 🔄 **Session ဆက်လုပ်ခြင်း** | ဘယ်စကားဝိုင်းကိုမဆို ရပ်ခဲ့တဲ့နေရာကနေ ဆက်ပါ — စာသား၊ ပုံ၊ model နဲ့ thinking-level ပြောင်းခြင်း အားလုံးကို browser ကနေ လုပ်နိုင်ပါတယ်။ |
| 🆕 **Session အသစ် စခြင်း** | ဘယ် project path အတွက်မဆို web UI ကနေ တိုက်ရိုက် session အသစ် ဖန်တီးပါ။ |
| 📡 **Live streaming** | pi ရဲ့ အဖြေတွေကို ~ms latency နဲ့ အချိန်နှင့်တပြေးညီ ကြည့်ပါ။ Follow mode က နောက်ဆုံးရစာကို အမြဲ လိုက်ပြပေးပါတယ်။ |
| 🎯 **Steer နဲ့ queue** | pi အလုပ်လုပ်နေတုန်း နောက်ဆက်တွဲ message ပို့ပြီး လက်ရှိအဖြေကို လမ်းကြောင်းပြင်ပါ၊ ဒါမှမဟုတ် ပြီးတဲ့အခါ ပို့ဖို့ message တွေ (ပုံတွေပါ) ကို queue ထဲ ထည့်ထားပါ။ Queue ထဲက message တွေကို server ပေါ်မှာ သိမ်းထားလို့ browser ပိတ်လိုက်လည်း ပို့သွားပါလိမ့်မယ်။ |
| ⚡ **Slash command နဲ့ @mention** | `/` ရိုက်ပြီး prompt template ဒါမှမဟုတ် skill ကို ရွေးပါ၊ `@` ရိုက်ပြီး project ထဲက file ဒါမှမဟုတ် folder ကို autocomplete လုပ်ပါ။ |
| ❓ **မေးခွန်းကတ်** | pi က ရွေးချယ်စရာမေးခွန်း မေးတဲ့အခါ option တစ်ခုကို နှိပ်ပြီး ဖြေပါ။ |
| 🌲 **Tree view** | Outline tab ထဲမှာ pi ရဲ့ native message tree ကို လျှောက်ကြည့်ပါ — စကားဝိုင်း ဖွဲ့စည်းပုံ အပြည့်အစုံကို ကြည့်၊ ကြိုက်တဲ့ branch ဆီ ခုန်သွား၊ filter လုပ်ပြီး ပြန်ရှာချင်တဲ့ entry တွေကို label တပ်ထားပါ။ |
| 🔀 **Fork နဲ့ clone** | ကိုယ့်နေရာ မပျောက်စေဘဲ တခြားလမ်းကြောင်းကို စမ်းဖို့ ဘယ် message ကနေမဆို session ကို fork လုပ်ပါ၊ ဒါမှမဟုတ် session တစ်ခုလုံးကို clone လုပ်ပါ။ |
| 🔍 **ကြည့်ရှုခြင်းနဲ့ ရှာဖွေခြင်း** | Sidebar မှာ project အလိုက် session တွေ ကြည့်၊ နာမည်နဲ့ ရှာ၊ ဒါမှမဟုတ် `⌘K` နဲ့ ခုန်သွားပါ — session history တစ်ခုလုံးကို တစ်ချက်ကြည့်ရုံနဲ့ မြင်ရပါတယ်။ ဘယ် project တွေ ပြမလဲဆိုတာ Manage Projects ကနေ ရွေးပါ။ |
| 🗄️ **နာမည်ပြောင်း၊ archive နဲ့ ဖျက်ခြင်း** | Sidebar ကနေ session နာမည်ပြောင်းပါ၊ session ဒါမှမဟုတ် project တစ်ခုလုံးကို archive လုပ်ပါ သို့မဟုတ် ဖျက်ပါ။ Archive လုပ်ထားတဲ့ session တွေက ပြန်မယူမချင်း Archive အပိုင်းထဲမှာ ရှိနေပါတယ်။ |
| 🏷️ **အလိုအလျောက် ခေါင်းစဉ်** | Session တွေက သူ့ဘာသာ နာမည်ပေးပါတယ်။ အခမဲ့ built-in heuristic နဲ့ မူလကတည်းက ဖွင့်ထားပြီး၊ ပိုကောင်းတဲ့ ခေါင်းစဉ်လိုချင်ရင် Settings မှာ model ရွေးပါ။ |
| 🌿 **Git ပေါင်းစပ်မှု** | လက်ရှိ branch ကို ကြည့်ပြီး နာမည်ပြောင်းပါ၊ pi ကို commit & push လုပ်ခိုင်း၊ draft PR ဖွင့်ခိုင်း၊ ဒါမှမဟုတ် merge ခိုင်းပါ — session viewer ကနေ တိုက်ရိုက်ပါပဲ။ |
| 🧾 **Diff review** | Commit မလုပ်ရသေးတဲ့ working-tree diff ကို (split သို့မဟုတ် unified) ဖွင့်၊ စာကြောင်းတွေပေါ်မှာ comment ရေးပြီး review ကို pi ဆီ ပို့ပါ။ |
| 📦 **Artifacts** | pi ရေးထားတဲ့ file တွေနဲ့ ကြီးမားတဲ့ code block တွေကို sidebar tab တစ်ခုမှာ စုထားလို့ ဖတ်၊ copy ကူး၊ download လုပ်နိုင်ပါတယ်။ HTML၊ SVG နဲ့ Markdown တို့ကို preview ကြည့်နိုင်ပါတယ်။ |
| 📝 **Scratchpad** | App ပြောင်းစရာမလိုဘဲ session တွေဘေးမှာ မှတ်စု၊ todo၊ ခဏတာ အတွေးတွေကို ချရေးပါ။ |
| 💬 **Annotations** | Session ဒါမှမဟုတ် artifact ရဲ့ ဘယ်အပိုင်းကိုမဆို highlight လုပ်ပြီး comment ရေးကာ မှတ်စုတွေကို pi ဆီ ပို့ပါ — code review၊ feedback၊ အရေးကြီးတဲ့ အချက်တွေ မှတ်ထားဖို့ အကောင်းဆုံးပါ။ |
| 🗨️ **btw chats** | လက်ရှိ session ကို မနှောင့်ယှက်ဘဲ မြန်မြန်မေးချင်တာအတွက် floating side chat ဖွင့်ပါ။ |
| 📊 **အသုံးပြုမှုနဲ့ context** | Context window ဘယ်လောက်ပြည့်နေပြီလဲကို composer ကနေ ကြည့်ပြီး၊ session ရဲ့ token၊ ကုန်ကျစရိတ်နဲ့ model အလိုက် ခွဲခြမ်းချက်ကို session menu ကနေ ကြည့်ပါ။ |
| 🗓️ **Schedules** | `/schedules` စာမျက်နှာကနေ prompt ကို အချိန်ဇယားနဲ့ run ပါ — နာရီတိုင်း၊ နေ့တိုင်း၊ ကြားရက်၊ အပတ်စဉ် ဒါမှမဟုတ် cron expression။ Run တိုင်း session အသစ်တစ်ခု စပါတယ်။ |
| 🎨 **Theme နဲ့ စိတ်ကြိုက်ပြင်ဆင်ခြင်း** | Dark၊ Light၊ Nord၊ Dracula၊ Christmas 2026၊ New Year 2027 ဒါမှမဟုတ် ကိုယ်ပိုင် theme တွေ: Settings ကနေ၊ folder ထဲ CSS file ထည့်ပြီး၊ ဒါမှမဟုတ် pi ကို ဖန်တီးခိုင်းပြီး ကြိုက်သလောက် ထည့်ပါ။ Interface၊ content နဲ့ code font တွေနဲ့ အရွယ်အစားကို ရွေးပြီး thinking နဲ့ tool call တွေကို မူလအတိုင်း ပြ/မပြ သတ်မှတ်ပါ — pi-web ကို *သင့်ဟာ* ဖြစ်အောင် လုပ်ပါ။ |
| 🌐 **ဘာသာစကားစုံ** | Built-in ဘာသာစကား ၁၄ မျိုး (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ)။ ကိုယ်ပိုင်ဘာသာစကားကို Settings ကနေ ထည့်နိုင်ပါတယ်။ |
| 🔌 **MCP servers** | `mcp.json` ကို လက်နဲ့ ပြင်မယ့်အစား global MCP server တွေကို Settings ကနေ ထည့်၊ ပြင်၊ ပိတ်၊ ဖယ်ရှားပါ။ Session အသစ်တွေမှာ ပြောင်းလဲမှုက အလိုလို အကျုံးဝင်ပြီး၊ run နေပြီးသား session မှာတော့ `/reload` ပို့ပါ။ |
| 🐱 **ကျန်းမာရေးနဲ့ pomodoro** | Vibe coding အလွန်အကျွံက ကျန်းမာရေးနဲ့ မညီညွတ်ပါဘူး။ မျှတစွာ နေနိုင်ဖို့ ကြောင်လေးအဖော်ပါတဲ့ built-in pomodoro timer နဲ့ အိပ်ချိန်သတိပေးချက်တွေ ပါပါတယ်။ |
| 📤 **Share နဲ့ export** | Session ကို JSONL အဖြစ် download လုပ်ပါ၊ ဒါမှမဟုတ် `pi.dev` preview link ပါတဲ့ secret GitHub Gist အဖြစ် static snapshot မျှဝေပါ။ Message တစ်ခုချင်းရဲ့ link ကိုလည်း copy ကူးနိုင်ပါတယ်။ |
| 🔔 **Notifications** | အဖြေ အဆင်သင့်ဖြစ်တဲ့အခါ အသံနဲ့ notification ရပြီး chime အသံကို ရွေးနိုင်ပါတယ် — pi-web က တခြား tab မှာ ရှိနေလည်း အသိမလွတ်ပါဘူး။ HTTPS ကနေဆို push notification ပါ ရပါတယ်။ |
| 🌍 **Remote access** | Tailscale HTTPS ကနေ သင့် tailnet ထဲက ဘယ် device ကမဆို pi-web ကို ဝင်သုံးပါ၊ token နဲ့ ကာကွယ်ထားပါတယ်။ pi ထဲမှာ `/remote` ရိုက်ရင် scan ဖတ်ဖို့ QR code ပြပါတယ်။ |
| 🖥️ **Terminal သို့ လွှဲပြောင်းခြင်း** | `pi --session` command ကို copy ကူးပြီး session ကို terminal မှာ ဆက်လုပ်ပါ။ Session တစ်ခုတည်းကို ဖွင့်ထားတဲ့ terminal pi က pi-web ရဲ့ အဖြေကို live stream အဖြစ် ပြပြီး၊ `/refresh` က browser ကနေ ရေးထားတဲ့ message တွေကို ဆွဲယူပေးပါတယ်။ |
| ⬆️ **App အတွင်း update** | Version အသစ် ရှိမရှိ စစ်ပြီး session menu (desktop) ကနေ update & restart လုပ်ပါ။ |
| ⌨️ **Keyboard shortcuts** | Vim ပုံစံ navigation၊ quick action တွေ — [အပြည့်အစုံ ကြည့်ရန် →](keyboard-shortcuts.md) |
| 🤖 **ကိုယ်ရေးလက်ထောက်** | pi-web ကို သင့်ကွန်ပျူတာထဲမှာ နေတဲ့ ကိုယ်ပိုင် AI လက်ထောက်အဖြစ် ပြောင်းပါ — OpenClaw ဒါမှမဟုတ် Hermes လိုမျိုးပေါ့။ [Setup လုပ်ရန် →](personal-assistant.md) |
| 🗣️ **pi-web ကို စကားပြောခိုင်းခြင်း** | pi session ကနေ “add a schedule at 2am Singapore time to …”၊ “rename this session”၊ “start a session in ~/blog and ask it to …”၊ “write this in the notes” ဒါမှမဟုတ် “switch to dark mode” လို့ ပြောပါ — `/skill:pi-web`။ |

---

## အမြန်လမ်းညွှန်

| ရှာနေတာက… | ဖတ်ရန် |
|---|---|
| pi-web ကို install၊ configure နဲ့ အသုံးပြုနည်း | [install.md](install.md) |
| pi-web ကို ကိုယ်ရေးလက်ထောက်အဖြစ် သုံးခြင်း | [personal-assistant.md](personal-assistant.md) |
| Keyboard shortcuts ရည်ညွှန်းချက် | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| pi-web ဘာကြောင့် ရှိလာတာလဲ | [why.md](why.md) |
| နောက်ထပ် ဘာတွေ လာဦးမလဲ | [roadmap.md](roadmap.md) |
| Install လုပ်ရာမှာ အခက်အခဲရှိပါသလား။ သင့် LLM ကို ပြင်ခိုင်းပါ — llm-debug.md link ကို paste လုပ်ပေးလိုက်ပါ | [llm-debug.md](llm-debug.md) |

---

## Screenshot များ

| Desktop | Mobile |
|---|---|
| ![Desktop](../assets/pi-web-desktop-screenshot.png) | ![Mobile](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Sponsor

pi-web ကို ချစ်မြတ်နိုးမှုနဲ့ ညဉ့်နက်အောင် အိပ်ရေးပျက်ခံပြီး တည်ဆောက်ထားတာပါ။ ဒီ project ရှေ့ဆက်နိုင်ဖို့ coding plan (Claude Code၊ OpenCode စသည်) တွေအတွက် ကိုယ့်အိတ်ထဲက စိုက်ပေးနေပါတယ်။ pi-web က သင့်အတွက် အသုံးဝင်ခဲ့ရင် သင့်ရဲ့ ထောက်ပံ့မှုက ကျွန်တော့်အတွက် အများကြီး အဓိပ္ပာယ်ရှိပါတယ်။

**ကူညီနိုင်တဲ့ နည်းလမ်းများ -**

- 💰 **[GitHub မှာ Sponsor လုပ်ပါ](https://github.com/sponsors/setkyar)** — ဒါကို ဖြစ်နိုင်စေတဲ့ tool တွေရဲ့ ကုန်ကျစရိတ်ကို ဝိုင်းကူပါ
- ☕ **[ကော်ဖီတစ်ခွက် တိုက်ပါ](https://buymeacoffee.com/setkyar)** — နည်းနည်းလေးကအစ အထောက်အကူ ဖြစ်ပါတယ်
- ⭐ **Repo ကို Star ပေးပါ** — ဘာမှ မကုန်ဘဲ pi-web ကို လူပိုများများ သိအောင် ကူညီပေးရာ ရောက်ပါတယ်
- 📢 **သူငယ်ချင်းနဲ့ မိသားစုကို မျှဝေပါ** — pi-web ကို သဘောကျမယ့်သူ သိရင် သူတို့ဆီ ပို့ပေးလိုက်ပါ

Sponsor မလုပ်နိုင်ဘူးလား။ လုံးဝ စိတ်မပူပါနဲ့ — star တစ်ခုနဲ့ share တစ်ချက်ကလည်း အများကြီး ခရီးရောက်ပါတယ်။ ဒီမှာ ရှိနေပေးတဲ့အတွက် ကျေးဇူးတင်ပါတယ်။ 🙏

---

ပျော်ရွှင်စွာ code ရေးနိုင်ပါစေ! 🚀
