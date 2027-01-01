# AI ကို သင့် တပ်ဆင်မှု ပြင်ခိုင်းပါ

pi-web အလုပ်မလုပ်ပါက ထိုကွန်ပျူတာပေါ်ရှိ pi သို့မဟုတ် အခြား coding agent တစ်ခုက အကြောင်းရင်းကို ရှာပေးနိုင်လေ့ရှိသည်။ ၎င်းကို ဤစာ ပေးလိုက်ပါ-

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

ထိုကွန်ပျူတာတွင် command များ run နိုင်သော agent ဖြစ်ရမည်၊ ဥပမာ pi ကိုယ်တိုင်။ chat ဝဘ်ဆိုက်တစ်ခုကမူ ခန့်မှန်းရုံသာ တတ်နိုင်သည်။

## Agent အတွက် မှတ်ချက်များ

အသုံးပြုသူသည် pi-web ကို `pi install npm:@ygncode/pi-web@beta` ဖြင့် တပ်ဆင်ခဲ့သည်။ ထို command က [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh) ကို၊ Windows တွင်မူ [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1) ကို run သည်။ သို့သော် **npm 12 ဖြင့်ဆိုလျှင် မ run ပါ**၊ အောက်တွင် ကြည့်ပါ။ ဘာမှားနေသည်နှင့် ၎င်းအတွက် သင် ဘာလုပ်လိုသည်ကို အသုံးပြုသူအား ပြောပြပါ၊ တစ်စုံတစ်ရာ မပြောင်းလဲမီ သူတို့ သဘောတူသည်အထိ စောင့်ပါ။ `PI_WEB_TOKEN` သို့မဟုတ် environment ဖိုင်ရှိ အခြား variable များ၏ တန်ဖိုးကို ဘယ်တော့မှ မထုတ်ပြပါနှင့်။

**အလုပ်လုပ်နေသော တပ်ဆင်မှုတွင် ရှိရမည့်အရာများ**

- ပရိုဂရမ်- `~/.pi/agent/bin/pi-web`၊ သို့မဟုတ် install script က 2027 ဇန်နဝါရီ မတိုင်မီ ထိုနေရာတွင် ထားခဲ့ပါက `/usr/local/bin/pi-web`။ `pi-web -version` က ၎င်း၏ ဗားရှင်းကို ပြသည်။
- ၎င်း run နေစဉ် ရှိသော state ဖိုင်- `~/.pi/agent/pi-web/pi-web-state.json`။ ၎င်းတွင် port၊ process ID နှင့် Tailscale လိပ်စာ ပါသည်။
- `http://127.0.0.1:31415` မှ တုံ့ပြန်ချက်။ HTTP 401 ဆိုလျှင် ပြဿနာမရှိပါ- တိုကင် သတ်မှတ်ထားသည်ဟု ဆိုလိုသည်။ Tailscale လိပ်စာတွင် "runs without a token" ပါသော HTTP 403 ရပါက `PI_WEB_TOKEN` မရှိဟု ဆိုလိုသည်။
- `~/.pi/agent/sessions` ဖိုလ်ဒါ။ beta.60 မှစ၍ ၎င်း မရှိပါက pi-web က ဖန်တီးပေးသည်။ ပိုဟောင်းသော ဗားရှင်းမူ pi က ၎င်းကို မဖန်တီးမချင်း error ဖြင့် ထွက်သွားသည်။ `PI_CODING_AGENT_DIR` သတ်မှတ်ထားပါက ထိုဖိုလ်ဒါ ရှိပြီးသား ဖြစ်ရမည်- pi-web က ၎င်းကို မဖန်တီးဘဲ ဖိုလ်ဒါအမည်ပါသော error ဖြင့် ထွက်သွားသည်။
- `~/.config/pi-web/env` environment ဖိုင်။ ၎င်းတွင် `PI_WEB_TOKEN` နှင့် `pi` ပါဝင်သော `PATH` ရှိရမည်။

**npm 12 ဖြင့် ပရိုဂရမ် မရှိခြင်း သို့မဟုတ် ဟောင်းနေခြင်း**

`npm -v` ကို စစ်ဆေးပါ။ pi က "Installed" ဟု ပြောသော်လည်း npm 12 သည် အသုံးပြုသူ ခွင့်မပြုမချင်း package ၏ installer ကို မ run ပါ။ အသုံးပြုသူကို terminal ထဲရှိ pi တွင် `/pi-web install` ဟု ရိုက်ခိုင်းပါ။ ၎င်းသည် beta.49 မှစ၍ အလုပ်လုပ်သည်၊ browser ဆက်ရှင်တွင် ဘာမျှ မလုပ်ပါ၊ ပရိုဂရမ်အဟောင်းကို အစားမထိုးမီ မေးသည်။

package က beta.48 သို့မဟုတ် ပိုဟောင်းပါက အောက်ပါ command များက ထိုဗားရှင်းကို ခွင့်ပြုပြီး ၎င်း၏ installer ကို run သည်-

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

pi-web run နေပါက ၎င်းတို့က ပြန်စပေးသည်။ `pi install -l` ဖြင့် တပ်ဆင်ထားလျှင် ပရောဂျက်၏ `.pi/npm` ဖိုလ်ဒါကို သုံးပါ။ ဤအရာအားလုံးကို Linux ပေါ်တွင်သာ စမ်းသပ်ထားသည်။

**၎င်းကို မည်သို့ စတင်သနည်း**

| စနစ် | စတင်ပေးသည့်အရာ | Log |
|---|---|---|
| macOS | launchd၊ [com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | systemd user service၊ [pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | Registry ၏ Run key၊ `~/.config/pi-web/pi-web-start.vbs` | မရှိ |

**စစ်ဆေးရန်များ၊ ဤအစဉ်အတိုင်း**

1. ပရိုဂရမ် ရှိသလား၊ ၎င်းသည် package ၏ ဗားရှင်းနှင့် တူသလား။ မဟုတ်ပါက npm 12 ဟုတ်မဟုတ် စစ်ဆေးပါ။
2. process run နေသလား၊ log ၏ နောက်ဆုံးစာကြောင်းများက ဘာပြောသလဲ။
3. port ကို pi-web က သုံးနေသလား၊ အခြားပရိုဂရမ်က သုံးနေသလား။
4. service က `pi` ကို ရှာတွေ့နိုင်သလား။ environment ဖိုင်ရှိ `PATH` ကို `command -v pi` နှင့် နှိုင်းယှဉ်ပါ။
5. အခြားစက်ပစ္စည်းများသာ ချိတ်ဆက်မရပါက- `tailscale status` အလုပ်လုပ်သလား၊ `tailscale serve status` တွင် port ပါသလား၊ `https://login.tailscale.com/admin/dns` တွင် MagicDNS နှင့် HTTPS ဖွင့်ထားသလား။ Linux တွင် `tailscale serve` အတွက် `sudo tailscale set --operator=$USER` လိုအပ်နိုင်သည်။
6. model တစ်ခု ပျောက်နေပါက- ၎င်း၏ login သည် shell ၏ ကိုယ်ပိုင်ဖိုင်များထဲတွင်သာ ရှိသော variable လား။ ထိုသို့ဆိုလျှင် environment ဖိုင်ထဲတွင်လည်း ရှိရမည်။

pi-web ကို ပြန်စလျှင် ၎င်း စတင်ထားသော လုပ်ဆောင်မှုများ ရပ်သွားသည်။ သင်သည် ထိုထဲမှ တစ်ခုဖြစ်ပါက အသုံးပြုသူကို `/pi-web restart` ဖြင့် ပြန်စရန် ပြောပါ။

ဖြေရှင်းနည်းများကို [အဖြစ်များသော ပြဿနာများ ဖြေရှင်းရန်](troubleshooting.md) တွင်၊ path အားလုံးကို [ရွေးချယ်စရာများ၊ variable များနှင့် ဖိုင်များ](configuration.md) တွင် ကြည့်ပါ။
