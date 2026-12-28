# pi ကို pi-web ထိန်းချုပ်ခွင့်ပေးခြင်း

pi က သင့်ကိုယ်စား pi-web ကို သုံးပေးနိုင်ပါသည်။ မည်သည့် ဆက်ရှင်တွင်မဆို လိုချင်တာကို ပြောလိုက်ပါ:

- "~/blog တွင် ဆက်ရှင်တစ်ခု စပြီး ဒီအပတ် ပို့စ်ကို မူကြမ်းရေးခိုင်းပါ။"
- "စင်ကာပူအချိန် မနက် ၂ နာရီတွင် backup ကို စစ်ဆေးမည့် အချိန်ဇယားတစ်ခု ထည့်ပါ။"
- "ဒီဆက်ရှင်ကို inbox triage ဟု အမည်ပြောင်းပါ။"
- "ကျွန်ုပ်၏ စက်အားလုံးတွင် ဘာတွေ လုပ်ဆောင်နေလဲ။"
- "ဒါကို မှတ်စုများတွင် ရေးထားပါ။"

[pi package](install.md) နှင့်အတူ ပါလာသော skill တစ်ခုကြောင့် ဤသို့ လုပ်နိုင်ခြင်း ဖြစ်ပါသည်။ pi က ၎င်းကို သူ့ဘာသာ သတိမရပါက သင့်စာကို `/skill:pi-web` ဖြင့် စပါ။

## command line ကိရိယာ

skill က `pi-web-ctl` ကို သုံးပြီး သင့်ကိုယ်ပိုင် script များကလည်း ၎င်းကို သုံးနိုင်ပါသည်။ ၎င်းအတွက် Python 3 နှင့် လုပ်ဆောင်နေသော pi-web လိုအပ်ပါသည်။ ၎င်းသည် `~/.pi/agent/bin` ထဲတွင် ရှိပြီး pi က ထိုနေရာကို သိသော်လည်း သင့် terminal က မသိနိုင်ပါ။ ဤ terminal အတွက် ဖိုလ်ဒါကို ထည့်ပါ၊ သို့မဟုတ် ထိုစာကြောင်းကို `~/.bashrc` သို့မဟုတ် `~/.zshrc` ထဲတွင် ထည့်ပါ:

```bash
export PATH="$HOME/.pi/agent/bin:$PATH"
```

ထို့နောက်:

```bash
pi-web-ctl --help
pi-web-ctl session --help
pi-web-ctl session send --help
```

help တွင် အခြားနည်း ဖော်ပြထားခြင်း မရှိပါက output သည် JSON ဖြစ်ပါသည်။

### ဆက်ရှင်များ

```bash
pi-web-ctl session list --limit 5
pi-web-ctl session new --project ~/code/blog --message "Draft this week's post"
pi-web-ctl session send "blog post" --message "Make it shorter" --wait
pi-web-ctl session read "blog post" --last 4
```

ဆက်ရှင်ကို ၎င်း၏ ခေါင်းစဉ် သို့မဟုတ် ခေါင်းစဉ်၏ တစ်စိတ်တစ်ပိုင်း၊ ID သို့မဟုတ် ID ၏ ရှေ့ဆုံး စာလုံးအချို့ဖြင့် ညွှန်းနိုင်ပြီး pi အတွင်းမှဆိုလျှင် `current` ဟုလည်း ညွှန်းနိုင်ပါသည်။ တစ်ခုထက်ပို၍ ကိုက်ညီပါက ရွေးရန် စာရင်းတစ်ခု ရပါမည်။

ဆက်ရှင်များ အတူတကွ အလုပ်လုပ်ပုံနှင့် တစ်ခုက အခြားများကို စီမံပုံအတွက် သီးသန့်စာမျက်နှာ ရှိပါသည်: [ဆက်ရှင်တစ်ခုက အခြားများကို စီမံခြင်း](manage-sessions.md)။

`--wait` သည် အဖြေကို စောင့်ပြီး ထုတ်ပြပါသည်။ `--queue` သည် လက်ရှိ run ပြီးဆုံးမှ စာကို ပို့ပါသည်။

### အချိန်ဇယားများ

```bash
pi-web-ctl schedule create --name "Morning brief" --daily --hour 7 --timezone Europe/Berlin \
  --project ~/assistant --instructions "Read tasks.md and tell me what matters today."
pi-web-ctl schedule run "Morning brief"
pi-web-ctl schedule runs "Morning brief"
```

### ဆက်တင်များ၊ အပြင်အဆင်များနှင့် မှတ်စုများ

```bash
pi-web-ctl settings get
pi-web-ctl settings set theme nord
pi-web-ctl theme add forest --file forest.css --use
pi-web-ctl notes append --text "Ask Sam about the logo"
```

### အခြားစက်များ

[သင့် အခြားစက်များ](machines.md) ထဲမှ တစ်ခုပေါ်တွင် command ကို run ရန် `--machine NAME` ထည့်ပါ။ `--machine all` ကို `session list` နှင့် `project list` တို့တွင် သုံးနိုင်ပါသည်။

```bash
pi-web-ctl machine list
pi-web-ctl session list --machine homelab
pi-web-ctl project list --machine all
```

## မလုပ်မီ မေးသည့် အရာများ

ဆက်ရှင်၊ ပရောဂျက် သို့မဟုတ် အပြင်အဆင် ဖျက်ခြင်း၊ စက်ကို စာရင်းမှ ဖယ်ရှားခြင်း၊ pi-web ကို update လုပ်ခြင်း သို့မဟုတ် ပြန်စခြင်းတို့အတွက် `--yes` လိုအပ်ပါသည်။ အချိန်ဇယား သို့မဟုတ် comment ဖျက်ရန် မလိုပါ။ ထိုလုပ်ဆောင်ချက် အတိအကျကို သင် သဘောတူပြီးမှသာ ၎င်းကို သုံးရန် skill က pi ကို ညွှန်ကြားထားပါသည်။

pi သည် ၎င်း၏ tool များက ခွင့်ပြုသမျှကို လုပ်နိုင်ဆဲ ဖြစ်ပါသည်။ `--yes` သည် အမှားများမှ ကာကွယ်ပေးခြင်းသာ ဖြစ်ပြီး သင့်ကွန်ပျူတာကို ဝင်ရောက်ခွင့်ရှိသူ၏ ရန်မှ မကာကွယ်ပေးပါ။

## အခြား endpoint များ

`pi-web-ctl api` သည် သင့် တိုကင်ဖြင့် HTTP API ကို တိုက်ရိုက် ခေါ်ပါသည်:

```bash
pi-web-ctl api GET /api/version
```

[endpoint များ၏ စာရင်း](https://github.com/ygncode/pi-web/blob/main/docs/architecture/backend.md#http-handler-map) သည် developer များအတွက် documentation ၏ အစိတ်အပိုင်း ဖြစ်ပါသည်။ ၎င်းသည် version တစ်ခုနှင့်တစ်ခုကြား ပြောင်းလဲနိုင်ပါသည်။
