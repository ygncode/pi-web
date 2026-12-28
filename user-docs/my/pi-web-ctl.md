# pi ကို pi-web ထိန်းချုပ်ခွင့်ပေးခြင်း

pi က သင့်ကိုယ်စား pi-web ကို သုံးပေးနိုင်ပါတယ်။ ဘယ်ဆက်ရှင်မှာမဆို လိုချင်တာကို ပြောလိုက်ရုံပါပဲ-

- "~/blog မှာ ဆက်ရှင်တစ်ခု စပြီး ဒီအပတ်အတွက် ပို့စ်ကို မူကြမ်းရေးခိုင်းပါ။"
- "backup ကို စစ်ဖို့ စင်ကာပူအချိန် ည ၂ နာရီမှာ အချိန်ဇယားတစ်ခု ထည့်ပါ။"
- "ဒီဆက်ရှင်ကို inbox triage လို့ အမည်ပြောင်းပါ။"
- "ကျွန်တော့်စက်အားလုံးမှာ ဘာတွေ run နေလဲ။"
- "ဒါကို မှတ်စုထဲမှာ ရေးထားပါ။"

ဒါက [pi package](install.md) နဲ့အတူ ပါလာတဲ့ skill ကြောင့် အလုပ်လုပ်တာပါ။ pi က အဲဒီ skill ကို သူ့ဘာသာ သတိမရရင် သင့်စာကို `/skill:pi-web` နဲ့ စပါ။

## command line tool

skill က `pi-web-ctl` ကို သုံးပြီး သင့်ကိုယ်ပိုင် script တွေကလည်း သုံးလို့ရပါတယ်။ Python 3 နဲ့ run နေတဲ့ pi-web လိုအပ်ပါတယ်။ ၎င်းက `~/.pi/agent/bin` ထဲမှာ ရှိပါတယ်။ pi က အဲဒီနေရာကို သိပေမဲ့ သင့် terminal ကတော့ မသိနိုင်ပါဘူး။ ဒီ terminal အတွက် ဖိုလ်ဒါကို ထည့်ပါ၊ ဒါမှမဟုတ် အောက်ပါစာကြောင်းကို `~/.bashrc` သို့မဟုတ် `~/.zshrc` ထဲမှာ ထည့်ထားပါ-

```bash
export PATH="$HOME/.pi/agent/bin:$PATH"
```

ပြီးရင်-

```bash
pi-web-ctl --help
pi-web-ctl session --help
pi-web-ctl session send --help
```

help မှာ တခြားလို ပြောမထားရင် output က JSON ဖြစ်ပါတယ်။

### ဆက်ရှင်များ

```bash
pi-web-ctl session list --limit 5
pi-web-ctl session new --project ~/code/blog --message "Draft this week's post"
pi-web-ctl session send "blog post" --message "Make it shorter" --wait
pi-web-ctl session read "blog post" --last 4
```

ဆက်ရှင်ကို ခေါင်းစဉ် သို့မဟုတ် ခေါင်းစဉ်ရဲ့ တစ်စိတ်တစ်ပိုင်း၊ ID သို့မဟုတ် ID ရဲ့ ရှေ့ဆုံးစာလုံးအချို့နဲ့ ညွှန်းနိုင်ပါတယ်။ pi ထဲကနေဆိုရင် `current` လို့လည်း သုံးနိုင်ပါတယ်။ ကိုက်ညီတာ တစ်ခုထက်ပိုရင် ရွေးချယ်ဖို့ စာရင်းတစ်ခု ပြပါလိမ့်မယ်။

ဆက်ရှင်တွေ ဘယ်လို တွဲလုပ်ကြသလဲ၊ တစ်ခုက ကျန်တာတွေကို ဘယ်လို စီမံသလဲဆိုတာကို သီးသန့်စာမျက်နှာမှာ ဖော်ပြထားပါတယ်- [session တစ်ခုက အခြားများကို စီမံခြင်း](manage-sessions.md)။

`--wait` က အဖြေကို စောင့်ပြီး ထုတ်ပြပါတယ်။ `--queue` က လက်ရှိ run ပြီးဆုံးမှ စာကို ပို့ပါတယ်။

### အချိန်ဇယားများ

```bash
pi-web-ctl schedule create --name "Morning brief" --daily --hour 7 --timezone Europe/Berlin \
  --project ~/assistant --instructions "Read tasks.md and tell me what matters today."
pi-web-ctl schedule run "Morning brief"
pi-web-ctl schedule runs "Morning brief"
```

### ဆက်တင်၊ theme နဲ့ မှတ်စုများ

```bash
pi-web-ctl settings get
pi-web-ctl settings set theme nord
pi-web-ctl theme add forest --file forest.css --use
pi-web-ctl notes append --text "Ask Sam about the logo"
```

### အခြားစက်များ

[သင့်ရဲ့ အခြားစက်များ](machines.md) ထဲက တစ်ခုပေါ်မှာ command run ဖို့ `--machine NAME` ကို ထည့်ပါ။ `--machine all` ကို `session list` နဲ့ `project list` မှာ သုံးလို့ရပါတယ်။

```bash
pi-web-ctl machine list
pi-web-ctl session list --machine homelab
pi-web-ctl project list --machine all
```

## မလုပ်ခင် ဘာတွေကို မေးသလဲ

ဆက်ရှင်၊ ပရောဂျက် သို့မဟုတ် theme ဖျက်ခြင်း၊ စက်ဖယ်ရှားခြင်း၊ pi-web ကို update လုပ်ခြင်း သို့မဟုတ် restart လုပ်ခြင်းတို့အတွက် `--yes` လိုပါတယ်။ အချိန်ဇယား သို့မဟုတ် comment ဖျက်ဖို့တော့ မလိုပါဘူး။ အဲဒီလုပ်ဆောင်ချက် အတိအကျကို သင် သဘောတူပြီးမှသာ သုံးဖို့ skill က pi ကို ညွှန်ကြားထားပါတယ်။

ဒါပေမဲ့ pi က သူ့ tool တွေ ခွင့်ပြုသမျှကို လုပ်နိုင်နေဆဲပါပဲ။ `--yes` က အမှားတွေကနေ ကာကွယ်ပေးတာဖြစ်ပြီး သင့်ကွန်ပျူတာကို ဝင်သုံးနိုင်သူရဲ့ ရန်ကနေ ကာကွယ်ပေးတာ မဟုတ်ပါဘူး။

## အခြား endpoint များ

`pi-web-ctl api` က သင့်တိုကင်ကို သုံးပြီး HTTP API ကို တိုက်ရိုက် ခေါ်ပါတယ်-

```bash
pi-web-ctl api GET /api/version
```

[endpoint စာရင်း](https://github.com/ygncode/pi-web/blob/main/docs/architecture/backend.md#http-handler-map) က developer တွေအတွက် စာရွက်စာတမ်းထဲမှာ ပါပါတယ်။ version အလိုက် ပြောင်းလဲနိုင်ပါတယ်။
