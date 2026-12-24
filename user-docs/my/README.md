# pi-web မှ ကြိုဆိုပါတယ် 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · **မြန်မာ** · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**pi-web ကို စမ်းကြည့်ချင်နေပြီလား။ စမ်းကြည့်လိုက်ပါ — ချစ်သွားပါလိမ့်မယ်။**

pi-web ဆိုတာ [pi](https://pi.dev) — open-source AI coding agent အတွက် လှပတဲ့ web UI နဲ့ PWA တစ်ခု ဖြစ်ပါတယ်။ ဘယ် browser၊ ဘယ် device ကနေမဆို သင့် pi sessions တွေကို ရှာဖွေ၊ ဖတ်၊ ဆက်လက်လုပ်ဆောင်နိုင်စေပြီး နေရာတိုင်းမှာ စဉ်းစားထားတဲ့ features တွေ ပါဝင်ပါတယ်။

**pi-web ကို လူနှစ်မျိုးအတွက် တည်ဆောက်ထားပါတယ်:**

- 🧑‍💻 **Developer များအတွက်** — terminal ထဲမှာ အလုပ်လုပ်နေကြပေမယ့် mobile ကနေ sessions ဆက်လုပ်ချင်၊ remote server ဆီ hand off လုပ်ချင်၊ ဒါမှမဟုတ် ကြာရှည်နေတဲ့ tasks တွေကို ဘယ်နေရာကမဆို စောင့်ကြည့်ချင်သူများ။
- ✨ **Developer မဟုတ်သူများအတွက်** — အလုပ်ဖြစ်တဲ့ လှပတဲ့ AI app တစ်ခုကိုပဲ လိုချင်သူများ။ ဖွင့်လိုက်၊ ရိုက်ထည့်လိုက်၊ ခံစားလိုက်။ terminal မလို၊ SSH မလို၊ ရှုပ်ထွေးမှု မလို။ အသုံးပြုရအလွယ်ကူဆုံး AI tools တွေလိုပဲ၊ ဒါပေမယ့် model ရွေးချယ်ခွင့်နဲ့ open-source လွတ်လပ်ခွင့် ပါဝင်ပါတယ်။

---

## pi-web ကို ဘာကြောင့် သုံးသင့်တာလဲ။

သင်ဟာ terminal ထဲမှာ pi နဲ့ အလုပ်လုပ်ရင်း flow ထဲ နက်နက်ရှိုင်းရှိုင်း ရောက်နေပြီးသားပါ။ pi-web က သင့်စားပွဲကနေ ခွာလာတဲ့အခါ အဲဒီ momentum ကို ဆက်ထိန်းထားပေးပါတယ်:

- **ဘယ်နေရာကမဆို ပြန်စနိုင်ခြင်း** — ဖုန်း၊ tablet ဒါမှမဟုတ် အခြား computer တစ်ခုကနေ session ကို ဆက်လုပ်ပါ။ SSH မလို၊ Termius မလို — browser ဖွင့်လိုက်ရုံပါပဲ။
- **Multi-session dashboard** — session တစ်ခုမှာ အလုပ်စလုပ်နေရင်း နောက်တစ်ခုကို stream ကြည့်နိုင်ပါတယ်။ projects တွေတစ်လျှောက် ရှာဖွေ၊ branch အလိုက် filter လုပ်၊ လိုတာကို အမြန်ရှာပါ။
- **Open-source အခြေခံ** — pi ဟာ အပြည့်အဝ open source ဖြစ်ပြီး provider-agnostic ဖြစ်ပါတယ်။ သင်ဟာ model တစ်ခုတည်း ဒါမှမဟုတ် vendor တစ်ခုတည်းမှာ ချုပ်နှောင်ခံရမှာ မဟုတ်ပါဘူး။ pi-web လည်း open source ဖြစ်ပါတယ်။
- **လုံခြုံတဲ့ remote access** — built-in token auth ပါဝင်တာကြောင့် LAN သို့မဟုတ် Tailscale ပေါ်မှာ စိတ်ချစွာ expose လုပ်နိုင်ပါတယ်။
- **သင့်အလုပ်ကို မျှဝေခြင်း** — sessions တွေကို static snapshots အဖြစ် ဒါမှမဟုတ် secret GitHub Gists အဖြစ် တစ်ချက်နှိပ်တည်း export လုပ်နိုင်ပါတယ်။

> နောက်ခံသမိုင်းကြောင်း သိချင်လား။ [ကျွန်တော်တို့ ဘာကြောင့် တည်ဆောက်ခဲ့တာလဲ ဖတ်ပါ →](why.md)

---

## သင့်ကိုယ်ပိုင် AI workspace အဖြစ် pi-web 🏠

pi-web ဟာ PWA (Progressive Web App) ဖြစ်တာကြောင့် သင့် desktop၊ laptop၊ ဖုန်း ဒါမှမဟုတ် tablet ပေါ်မှာ **native app တစ်ခုလို install လုပ်နိုင်ပါတယ်** — app store မလိုပါဘူး။ Desktop ပေါ်မှာ browser chrome မပါဘဲ သီးခြား window နဲ့ ပွင့်တာကြောင့် တကယ့် desktop application တစ်ခုလို ပုံစံနဲ့ ခံစားမှု ရှိပါတယ်။

ဒါကို **သင့်ကိုယ်ပိုင် Claude Cowork** — သင့်စက်ပေါ်မှာ နေထိုင်တဲ့ ကိုယ်ပိုင် AI workspace တစ်ခုလို့ မှတ်ယူပါ — ဒါပေမယ့် open source ဖြစ်ပြီး model-agnostic ဖြစ်ပါတယ်:

- **Stack ကို သင်ပိုင်ပါတယ်။** ဘယ် model မဆို ရွေးပါ၊ ကြိုက်တဲ့အချိန် ပြောင်းပါ။ local model တစ်ခု run လုပ်ရင် သင့်ဒေတာတွေ သင့်စက်ကနေ ဘယ်တော့မှ မထွက်ပါဘူး။
- **နည်းပညာမကျွမ်းကျင်သူတွေလည်း သုံးနိုင်ပါတယ်။** သူတို့စက်ပေါ်မှာ pi-web ထည့်သွင်းပေး၊ တစ်ခါတည်း အသုံးပြုပုံ ပြပေး၊ ပြီးရင် အဆင်ပြေသွားပါပြီ။ သင့်မိဘတွေ၊ သင့်အိမ်ထောင်ဖက်၊ နည်းပညာမကျွမ်းကျင်တဲ့ သူငယ်ချင်းတွေ — terminal မလို၊ SSH မလို၊ ရင်းနှီးပြီးသား chat interface တစ်ခုပါပဲ။
- **တစ်ခါ setup၊ အသုံးပြုသူ အများကြီး။** သင့် desktop ပေါ်မှာ install လုပ်ပြီး screen ကို share လုပ်ပါ၊ ဒါမှမဟုတ် အိမ် network ပေါ်မှာ expose လုပ်ပြီး မိသားစုဝင်တွေကို သူတို့ device တွေကနေ ဖွင့်ခွင့်ပြုပါ။

Coding ထက်ပိုတာကို လိုချင်လား။ သင့်စက်ပေါ်မှာ နေထိုင်ပြီး သင်ဘယ်သူဆိုတာ သိတဲ့ [ကိုယ်ပိုင် assistant](personal-assistant.md) တစ်ခုအဖြစ် ပြောင်းလဲနိုင်ပါတယ် — သင့်ကိုယ်ပိုင် OpenClaw ဒါမှမဟုတ် Hermes လိုပါပဲ။

> 💡 **Pro tip:** Chrome/Edge ကနေ pi-web ကို PWA အဖြစ် install လုပ်ပါ (address bar ထဲက install icon ကို နှိပ်ပါ) ဒါမှမဟုတ် Safari ကနေ (Share → Add to Dock)။ native app နဲ့ ခွဲခြားလို့ မရတော့ပါဘူး။

---

## pi-web နဲ့ လုပ်နိုင်တာတွေ

| | |
|---|---|
| 📱 **PWA** | pi-web ကို desktop၊ ဖုန်း ဒါမှမဟုတ် tablet ပေါ်မှာ Progressive Web App အဖြစ် install လုပ်ပြီး native ခံစားမှု ရယူပါ။ |
| 🔄 **Sessions ဆက်လုပ်ခြင်း** | ရပ်ထားခဲ့တဲ့ နေရာကနေ ဆက်လုပ်ပါ — text၊ image၊ model ပြောင်းလဲခြင်း အားလုံး browser ကနေပါပဲ။ |
| 🆕 **Session အသစ်စတင်ခြင်း** | web UI ကနေတည်း ဘယ် project path မဆိုအတွက် session အသစ်တွေ ဖန်တီးပါ။ |
| 📡 **Live streaming** | pi ရဲ့ တုံ့ပြန်ချက်တွေကို ~ms latency နဲ့ real time ကြည့်ရှုပါ။ Follow mode က နောက်ဆုံးအချက်ကို အမြဲလိုက်ပေးထားပါတယ်။ |
| 🌲 **Tree view** | pi ရဲ့ native message tree ကို လိုက်လျှောက်ပါ — စကားပြောစဉ် တစ်ခုလုံးရဲ့ ဖွဲ့စည်းပုံကို မြင်ပါ၊ ဘယ် branch မဆို ခုန်ကူးပါ၊ ဘယ်အချက်ကမဆို fork လုပ်ပါ။ |
| 🔀 **Sessions fork လုပ်ခြင်း** | message တစ်ခုခု ဒါမှမဟုတ် tool call တစ်ခုကနေတောင် session ကို fork လုပ်ပါ — လုပ်နေတဲ့နေရာ မဆုံးရှုံးဘဲ လမ်းကြောင်းအမျိုးမျိုး စူးစမ်းပါ။ |
| 🔍 **ရှာဖွေခြင်း** | projects တွေတစ်လျှောက် sessions ကို filter လုပ်၊ အမည်နဲ့ ရှာ၊ branches တွေ လိုက်လျှောက် — သင့် session မှတ်တမ်း တစ်ခုလုံးကို တစ်ချက်ကြည့်နဲ့ မြင်ပါ။ |
| 🌿 **Git ပေါင်းစည်းမှု** | လက်ရှိ branch ကို ကြည့်ပြီး session viewer ကနေတည်း GitHub PR ဖွင့်ပါ။ |
| 📝 **Scratchpad** | app ပြောင်းစရာမလိုဘဲ sessions နဲ့အတူ မှတ်စုတွေ၊ todo တွေ ဒါမှမဟုတ် ချက်ချင်းစိတ်ကူးတွေ ရေးမှတ်ပါ။ |
| 💬 **Annotations** | session တစ်ခုရဲ့ ဘယ်အပိုင်းမဆို highlight လုပ်ပြီး မှတ်ချက်ရေးပါ — code review၊ feedback ဒါမှမဟုတ် အရေးကြီးတဲ့ အခိုက်အတန့်တွေကို bookmark လုပ်ဖို့ ကောင်းပါတယ်။ |
| 🎨 **Themes နဲ့ စိတ်ကြိုက်ပြင်ဆင်ခြင်း** | dark နဲ့ light mode ကြား ပြောင်းပါ၊ UI ကို စိတ်ကြိုက် ချိန်ညှိပါ — pi-web ကို *သင်ပိုင်တဲ့* ပုံစံ ဖြစ်အောင် လုပ်ပါ။ |
| 🌐 **ဘာသာစကား အမျိုးမျိုး** | built-in ဘာသာစကား 14 မျိုး (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ)။ Settings ကနေ သင့်ကိုယ်ပိုင် ဘာသာစကား ထပ်ထည့်နိုင်ပါတယ်။ |
| 🐱 **Wellness နဲ့ pomodoro** | vibe coding အလွန်အကျွံ လုပ်တာ ကျန်းမာရေးနဲ့ မညီပါဘူး။ ကြောင်အဖော်နဲ့ အိပ်ရေးဝအောင် သတိပေးချက်တွေ ပါဝင်တဲ့ built-in pomodoro timer က သင့်ကို ဟန်ချက်ညီအောင် ထိန်းပေးပါတယ်။ |
| 📤 **မျှဝေခြင်းနဲ့ export လုပ်ခြင်း** | JSONL ကို download လုပ်၊ pi ရဲ့ native `pi.dev` ပုံစံနဲ့ render လုပ်ထားတဲ့ static snapshots တွေ export လုပ်၊ ဒါမှမဟုတ် private GitHub Gists အဖြစ် မျှဝေပါ — အားလုံး client-side မှာ render လုပ်ပါတယ်။ |
| 🔔 **အသိပေးသံများ** | session ဖြစ်ရပ်တွေအတွက် စိတ်ကြိုက်ပြင်နိုင်တဲ့ အသိပေးသံများ — pi-web က အခြား tab ထဲမှာ ရှိနေတာတောင် အခြေအနေကို ဆက်သိထားနိုင်ပါတယ်။ |
| ⌨️ **Keyboard shortcuts** | Vim ပုံစံ navigation၊ အမြန်လုပ်ဆောင်ချက်များ — [အပြည့်အစုံ ကြည့်ရန် →](keyboard-shortcuts.md) |
| 🤖 **ကိုယ်ပိုင် assistant** | pi-web ကို သင့်ကွန်ပျူတာပေါ်မှာ နေထိုင်တဲ့ သင့်ကိုယ်ပိုင် AI assistant အဖြစ် ပြောင်းလဲပါ — OpenClaw ဒါမှမဟုတ် Hermes လိုပါပဲ။ [ထည့်သွင်းရန် →](personal-assistant.md) |
| 🗣️ **pi-web နဲ့ စကားပြောပါ** | pi session ကနေ “ည ၂ နာရီ Singapore အချိန်မှာ schedule ထည့်ပါ …”၊ “ဒီ session ကို အမည်ပြောင်းပါ”၊ “~/blog မှာ session စပြီး … လုပ်ခိုင်းပါ”၊ “ဒါကို notes ထဲမှာ ရေးပါ” ဒါမှမဟုတ် “dark mode ပြောင်းပါ” လို့ ပြောပါ — `/skill:pi-web`။ |

---

## အမြန်လမ်းညွှန်

| သင်ရှာနေတာက… | ဖတ်ပါ |
|---|---|
| pi-web ကို install၊ configure နဲ့ အသုံးပြုပုံ | [install.md](install.md) |
| pi-web ကို ကိုယ်ပိုင် assistant အဖြစ် အသုံးပြုခြင်း | [personal-assistant.md](personal-assistant.md) |
| Keyboard shortcuts ကိုးကားချက် | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| pi-web ဘာကြောင့် ရှိတာလဲ | [why.md](why.md) |
| နောက်လာမယ့်အရာများ | [roadmap.md](roadmap.md) |
| Install ပြဿနာတက်နေလား။ သင့် LLM ကို ပြင်ခိုင်းလိုက်ပါ — llm-debug.md link ကို paste ပေးပါ | [llm-debug.md](llm-debug.md) |

---

## Screenshots

| Desktop | Mobile |
|---|---|
| ![Desktop](../assets/pi-web-desktop-screenshot.png) | ![Mobile](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Sponsor

pi-web ကို ချစ်ခြင်းမေတ္တာနဲ့ ညလေးတွေ အများကြီး အိပ်ရေးပျက်ပြီး တည်ဆောက်ထားတာပါ။ ဒီ project ဆက်လက်လည်ပတ်နိုင်ဖို့ coding plans (Claude Code, OpenCode စသည်) တွေကို ကျွန်တော်ကိုယ်တိုင် ပိုက်ဆံထုတ်ဝယ်နေပါတယ်။ pi-web က သင့်အတွက် အသုံးဝင်ခဲ့တယ်ဆိုရင် သင့်ရဲ့ ပံ့ပိုးမှုဟာ အလွန်အဓိပ္ပာယ်ရှိပါတယ်။

**ကူညီနိုင်တဲ့ နည်းလမ်းများ:**

- 💰 **[GitHub မှာ Sponsor လုပ်ပါ](https://github.com/sponsors/setkyar)** — ဒီအရာကို ဖြစ်မြောက်စေတဲ့ tools တွေအတွက် ကုန်ကျစရိတ် ကူညီပါ
- ☕ **[ကော်ဖီ တစ်ခွက် ဝယ်ပေးပါ](https://buymeacoffee.com/setkyar)** — အနည်းငယ်ဆိုတာလည်း အကူအညီ ဖြစ်ပါတယ်
- ⭐ **Repo ကို Star လုပ်ပါ** — ဘာမှ ကုန်ကျစရိတ် မရှိဘဲ pi-web ကို လူပိုများများ သိလာစေပါတယ်
- 📢 **သူငယ်ချင်းနဲ့ မိသားစုကို မျှဝေပါ** — pi-web ကို နှစ်သက်မယ့်သူ သိလား၊ သူတို့ဆီ ပို့ပေးလိုက်ပါ

Sponsor မလုပ်နိုင်ဘူးလား။ ပြဿနာ မရှိပါဘူး — star တစ်ခုနဲ့ share တစ်ခုက အများကြီး အထောက်အကူ ဖြစ်ပါတယ်။ ဒီမှာ ရှိနေတဲ့အတွက် ကျေးဇူးတင်ပါတယ်။ 🙏

---

Happy coding! 🚀
