# pi ကို pi-web ထိန်းချုပ်ခိုင်းခြင်း

pi သည် သင့်ကိုယ်စား pi-web ကို အသုံးပြုပေးနိုင်သည်။ မည်သည့်ဆက်ရှင်တွင်မဆို သင်လိုချင်တာကို ပြောပါ-

- "~/blog မှာ ဆက်ရှင်တစ်ခု စပြီး ဒီအပတ်အတွက် ပို့စ်ကို မူကြမ်းရေးခိုင်းပါ။"
- "စင်ကာပူစံတော်ချိန် မနက် ၂ နာရီမှာ backup ကို စစ်ဆေးမယ့် အချိန်ဇယားတစ်ခု ထည့်ပါ။"
- "ဒီဆက်ရှင်ကို inbox triage လို့ အမည်ပြောင်းပါ။"
- "ငါ့စက်အားလုံးမှာ ဘာတွေ လုပ်ဆောင်နေလဲ။"
- "ငါ့စက်တွေ ဘယ်လောက် အလုပ်များနေလဲ။"
- "ဒါကို မှတ်စုထဲ ရေးထားပါ။"

ဤအရာသည် [pi package](install.md) နှင့်အတူ ပါလာသော skill တစ်ခုဖြင့် အလုပ်လုပ်သည်။ pi က ၎င်းကို သူ့ဘာသာ မသုံးမိပါက သင့်မက်ဆေ့ချ်ကို `/skill:pi-web` ဖြင့် စပါ။

## Command line ကိရိယာ

ဤ skill သည် `pi-web-ctl` ကို သုံးသည်။ သင့်ကိုယ်ပိုင် script များကလည်း ၎င်းကို သုံးနိုင်သည်။ Python 3 နှင့် လုပ်ဆောင်နေသော pi-web လိုအပ်သည်။ ၎င်းသည် `~/.pi/agent/bin` ထဲတွင် ရှိသည်။ ထိုဖိုလ်ဒါကို pi က သိသော်လည်း သင့် terminal က မသိနိုင်ပါ။ လက်ရှိ terminal အတွက် ဖိုလ်ဒါကို ထည့်ပါ၊ သို့မဟုတ် ဤစာကြောင်းကို `~/.bashrc` သို့မဟုတ် `~/.zshrc` ထဲတွင် ထည့်ပါ-

```bash
export PATH="$HOME/.pi/agent/bin:$PATH"
```

ထို့နောက်-

```bash
pi-web-ctl --help
pi-web-ctl session --help
pi-web-ctl session send --help
```

အကူအညီစာသားတွင် အခြားနည်း ဖော်ပြထားသည့်နေရာများမှလွဲ၍ ရလဒ်သည် JSON ဖြစ်သည်။

### ဆက်ရှင်များ

```bash
pi-web-ctl session list --limit 5
pi-web-ctl session new --project ~/code/blog --message "Draft this week's post"
pi-web-ctl session send "blog post" --message "Make it shorter" --wait
pi-web-ctl session read "blog post" --last 4
```

ဆက်ရှင်တစ်ခုကို ၎င်း၏ ခေါင်းစဉ် သို့မဟုတ် ခေါင်းစဉ်၏ အစိတ်အပိုင်းတစ်ခုဖြင့်၊ ID သို့မဟုတ် ID ၏ ရှေ့ဆုံးစာလုံးများဖြင့် ညွှန်းနိုင်သည်။ pi အတွင်းမှဆိုလျှင် `current` ဟုလည်း ညွှန်းနိုင်သည်။ ကိုက်ညီသည့် ဆက်ရှင် တစ်ခုထက်ပိုပါက ရွေးချယ်ရန် စာရင်းတစ်ခု ရမည်။

ဆက်ရှင်များ အတူတကွ အလုပ်လုပ်ပုံနှင့် ဆက်ရှင်တစ်ခုက အခြားဆက်ရှင်များကို စီမံပုံအတွက် သီးသန့်စာမျက်နှာ ရှိသည်- [ဆက်ရှင်တစ်ခုက အခြားဆက်ရှင်များကို စီမံခြင်း](manage-sessions.md)။

`--wait` သည် အဖြေကို စောင့်ပြီး ထုတ်ပြသည်။ `--queue` သည် လက်ရှိ လုပ်ဆောင်မှု ပြီးဆုံးသွားသောအခါ မက်ဆေ့ချ်ကို ပို့သည်။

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

[သင့်အခြားစက်များ](machines.md) ထဲမှ တစ်ခုတွင် command တစ်ခုကို လုပ်ဆောင်ရန် `--machine NAME` ထည့်ပါ။ `--machine all` ကို `session list` နှင့် `project list` တွင် သုံးနိုင်သည်။

```bash
pi-web-ctl machine list
pi-web-ctl session list --machine homelab
pi-web-ctl project list --machine all
pi-web-ctl machine usage all
```

`machine usage` သည် CPU၊ memory နှင့် disk နေရာလွတ်ကို ပြသည်။ စက်တစ်လုံး၏ အမည် သို့မဟုတ် `all` ကို ထည့်ပေးပါ။ အမည်မထည့်ပါက ဤကွန်ပျူတာကို ပြသည်။

## မလုပ်ဆောင်မီ မေးသည့်အရာများ

ဆက်ရှင်၊ ပရောဂျက် သို့မဟုတ် အပြင်အဆင်တစ်ခုကို ဖျက်ခြင်း၊ စက်တစ်လုံးကို စာရင်းမှ ဖယ်ရှားခြင်း၊ pi-web ကို အပ်ဒိတ်လုပ်ခြင်း သို့မဟုတ် ပြန်လည်စတင်ခြင်းတို့အတွက် `--yes` လိုအပ်သည်။ အချိန်ဇယား သို့မဟုတ် မှတ်ချက်တစ်ခုကို ဖျက်ရန် မလိုအပ်ပါ။ `--machine` ဖြင့် သုံးသောအခါ ထိုစက်တွင် ဆက်ရှင်များ လုပ်ဆောင်နေလျှင် သို့မဟုတ် terminal များ ဖွင့်ထားလျှင် အပ်ဒိတ်ကို ငြင်းပယ်သည်။ ၎င်းတို့ကို စာရင်းပြပေးပြီး ဆက်ရှင်များအတွက် `--stop-sessions`၊ terminal များအတွက် `--end-terminals` ဖြင့် သင်က တစ်ခုစီ သဘောတူပေးရသည်။ ထိုလုပ်ဆောင်ချက်ကိုပင် သင် တိတိကျကျ သဘောတူပြီးမှသာ ၎င်းကို သုံးရန် skill က pi ကို ညွှန်ကြားထားသည်။

pi သည် ၎င်း၏ ကိရိယာများက ခွင့်ပြုသမျှကို လုပ်နိုင်ဆဲဖြစ်သည်။ `--yes` သည် အမှားများကိုသာ ကာကွယ်ပေးပြီး သင့်ကွန်ပျူတာကို ဝင်ရောက်အသုံးပြုနိုင်သူတစ်ဦးကို မကာကွယ်ပေးနိုင်ပါ။

## အခြား endpoint များ

`pi-web-ctl api` သည် သင့်တိုကင်ကို သုံး၍ HTTP API ကို တိုက်ရိုက်ခေါ်သည်-

```bash
pi-web-ctl api GET /api/version
```

[endpoint များစာရင်း](https://github.com/ygncode/pi-web/blob/main/docs/architecture/backend.md#http-handler-map) သည် developer များအတွက် စာရွက်စာတမ်း၏ အစိတ်အပိုင်းဖြစ်သည်။ ဗားရှင်းတစ်ခုနှင့်တစ်ခုကြား ပြောင်းလဲနိုင်သည်။
