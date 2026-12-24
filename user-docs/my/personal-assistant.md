# pi-web ကို သင့်ကိုယ်ပိုင်လက်ထောက်အဖြစ် အသုံးပြုခြင်း

pi-web က coding အတွက်ပဲ မဟုတ်ပါဘူး — သင့်ကွန်ပျူတာထဲမှာ နေထိုင်တဲ့ **ကိုယ်ပိုင် AI လက်ထောက်** တစ်ဦးအဖြစ် ပြောင်းလဲအသုံးပြုနိုင်ပါတယ်၊ ကိုယ်ပိုင် OpenClaw ဒါမှမဟုတ် Hermes ရှိနေသလိုပါပဲ။

## ဘယ်လိုအလုပ်လုပ်သလဲ

သင့်စက်ထဲမှာ သီးသန့် folder တစ်ခု ဖန်တီးပါ — အဲဒီနေရာက သင့်လက်ထောက် နေထိုင်မယ့် နေရာပါ။ အထဲမှာ `APPEND_SYSTEM.md` ဖိုင်တစ်ခု ထည့်ပြီး သင့်လက်ထောက်က ဘယ်သူလဲ၊ ဘာတွေသိလဲ၊ ဘယ်လိုပြုမူရမလဲ ဆိုတာ သတ်မှတ်ပါ။ pi-web က ဘယ်စက်ကနေမဆို သူနဲ့ စကားပြောနိုင်ဖို့ လှပတဲ့ chat interface ကို ပေးပါတယ်။

## အဆင့်လိုက် လုပ်ဆောင်ပုံ

### ၁။ လက်ထောက်အတွက် folder ဖန်တီးပါ

သင့်ကွန်ပျူတာထဲက folder တစ်ခုကို ရွေးပါ။ ဥပမာ -

```
~/my-assistant/
```

### ၂။ သင့်လက်ထောက်ကို သတ်မှတ်ပါ

အဲဒီ folder ထဲမှာ `APPEND_SYSTEM.md` ဖိုင်တစ်ခု ဖန်တီးပါ။ ဒီနေရာမှာ pi ကို သင့်လက်ထောက်က ဘယ်သူလဲဆိုတာ ပြောပြရပါမယ် -

```markdown
# My Personal Assistant

You are Jarvis, my personal AI assistant. You help me with:

- Daily planning and reminders
- Research and summarization
- Drafting emails and messages
- Brainstorming ideas
- Keeping track of things I mention

## About me

- I'm a software engineer who works remotely
- I have a cat named Pixel
- I prefer short, direct answers
- My timezone is PST

## Rules

- Be concise — I value brevity
- If you don't know something, say so
- Proactively remind me of things I asked you to track
```

pi က ဒါကို စကားဝိုင်းတိုင်းရဲ့ system prompt မှာ အလိုအလျောက် ထပ်ပေါင်းထည့်ပေးတဲ့အတွက် သင့်လက်ထောက်က သင်ဘယ်သူလဲ၊ ဘယ်လိုကူညီရမလဲ ဆိုတာ အမြဲသိနေပါမယ်။

### ၃။ အဲဒီ folder ထဲမှာ session တစ်ခု စတင်ပါ

pi-web မှာ `~/my-assistant/` (သို့မဟုတ် သင်ပေးထားတဲ့ နာမည်) ကို ညွှန်ထားတဲ့ session အသစ်တစ်ခု ဖန်တီးပါ။ ဒါပါပဲ — သင့်ကိုယ်ပိုင်လက်ထောက်နဲ့ စကားပြောနေပါပြီ။

### ၄။ ဘယ်နေရာကနေမဆို အသုံးပြုပါ

pi-web ကို သင့်ဖုန်း၊ tablet သို့မဟုတ် laptop မှာ PWA အဖြစ် install လုပ်ပါ။ သင့်လက်ထောက်က အမြဲရှိနေပါတယ် — ဘာမဆို၊ ဘယ်အချိန်မဆို မေးနိုင်ပါတယ်။

## သင့်လက်ထောက်အတွက် အကြံဉာဏ်များ

| အခန်းကဏ္ဍ | APPEND_SYSTEM.md ထဲမှာ ထည့်ရမယ့်အရာ |
|---|---|
| 🧠 **ဘဝနည်းပြ** | သင့်ပန်းတိုင်များ၊ ပျိုးထောင်နေတဲ့ အလေ့အကျင့်များ၊ နေ့စဉ်မှတ်တမ်းရေးဖို့ မေးခွန်းများ |
| 🏠 **အိမ်မှုစီမံသူ** | ဈေးဝယ်စာရင်း ပုံစံ၊ မိသားစုဝင်များရဲ့ အကြိုက်များ၊ အစားအသောက် စီစဉ်ခြင်း |
| 💼 **အလုပ်ဖော်** | သင့်ရာထူးတာဝန်၊ လက်ရှိ project များ၊ အစည်းအဝေးမှတ်စု ပုံစံ၊ ကုမ္ပဏီဆိုင်ရာ အချက်အလက်များ |
| 📚 **စာလေ့လာဖော်** | သင်လေ့လာနေတဲ့အရာ၊ ကြိုက်တဲ့ ရှင်းပြပုံစံ၊ မေးခွန်းမေးပေးတဲ့ mode |
| ✍️ **စာရေးလက်ထောက်** | သင့်ရေးဟန်၊ လေသံအကြိုက်၊ အသုံးများတဲ့ ပုံစံများ |

## နောက်ခံအချက်အလက် ထပ်ထည့်ပါ

pi ကို ပိုအသုံးဝင်စေမယ့် ဘယ်အရာမဆို သင့်လက်ထောက် folder ထဲမှာ ထည့်ထားနိုင်ပါတယ် -

- `notes/` — သင့်လက်ထောက် ဖတ်နိုင်တဲ့ ကိုးကားဖိုင်များ
- `context.md` — သင့်ဘဝ သို့မဟုတ် အလုပ်နဲ့ပတ်သက်တဲ့ နောက်ခံအချက်အလက်များ
- `projects.md` — လက်ရှိ project များနဲ့ ၎င်းတို့ရဲ့ အခြေအနေ

pi က folder ထဲက ဖိုင်တွေကို ဖတ်နိုင်တဲ့အတွက် နောက်ခံအချက်အလက် များများပေးလေ၊ ပိုကောင်းလာလေပါပဲ။

## pi-web ကို အလုပ်တွေ ခိုင်းပါ

`pi install npm:@ygncode/pi-web@beta` လုပ်ပြီးရင် session တွေက pi-web ကိုယ်တိုင်နဲ့ ဆက်သွယ်နိုင်ပါပြီ။
ဒါတွေကို စမ်းကြည့်ပါ -

- “Add a schedule at 2am Singapore time to summarize my inbox”
- “List my pi-web schedules”
- “Pause the inbox schedule”
- “Write this down in the notes”
- “Switch pi-web to dark mode / turn auto-title off”
- “Make me a pi-web theme that looks like Solarized and switch to it”
- “Rename this session to ‘inbox triage’”
- “Start a session in ~/blog and ask it to draft this week's post”
- “Add ~/work/api as a project”

pi-web နဲ့အတူ ပါလာတဲ့ **/skill:pi-web** skill က ဒါတွေကို pi-web ရဲ့ ကိုယ်ပိုင် API ကနေ လုပ်ဆောင်ပေးတဲ့အတွက်
ရလဒ်က browser ထဲမှာ ကိုယ်တိုင်လုပ်တာနဲ့ အတူတူပါပဲ။ သူဖန်တီးတဲ့ schedule က တကယ့်
pi-web schedule ဖြစ်ပါတယ် (`/schedules` မှာ သင်ပြင်ဆင်တဲ့ schedule တွေနဲ့ အတူတူပါပဲ)။ အချိန်ကျလို့ run တိုင်း session **အသစ်**
တစ်ခု စတင်တာကြောင့် ညွှန်ကြားချက်တွေက သူ့ဘာသာသူ ပြည့်စုံနေရပါမယ် — “summarize unread mail in
~/inbox” ဆိုရင် အလုပ်ဖြစ်ပေမယ့် “continue what we were doing” ဆိုရင် အလုပ်မဖြစ်ပါဘူး။

Schedule တွေက pi-web run နေချိန်မှာပဲ အလုပ်လုပ်ပါတယ်။

---

> 💡 **အကြံပြုချက်:** ရိုးရိုးလေးနဲ့ စပါ။ သင်ဘယ်သူလဲ၊ လက်ထောက်ကို ဘယ်လိုပြုမူစေချင်လဲ ဆိုတာ စာကြောင်းအနည်းငယ်ရေးရုံနဲ့ ရပါပြီ။ ဘာက အဆင်ပြေသလဲ သိလာတာနဲ့အမျှ တဖြည်းဖြည်း ပြင်ဆင်သွားပါ။
