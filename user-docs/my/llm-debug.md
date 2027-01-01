# သင့် pi-web ကို AI အား ပြင်ခိုင်းခြင်း

pi-web အလုပ်မလုပ်ပါက ထိုကွန်ပျူတာပေါ်ရှိ pi သို့မဟုတ် အခြား coding agent တစ်ခုက အကြောင်းရင်းကို ရှာပေးနိုင်လေ့ရှိသည်။ ဤစာကို ပေးပို့ပါ။

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

pi ကဲ့သို့ ထိုကွန်ပျူတာပေါ်တွင် command များ run နိုင်သော agent ဖြစ်ရမည်။ Chat ဝဘ်ဆိုက်တစ်ခုကမူ ခန့်မှန်းရုံသာ တတ်နိုင်သည်။

## Agent အတွက် မှတ်စု

အသုံးပြုသူသည် pi-web ကို `pi install npm:@ygncode/pi-web@beta` ဖြင့် ထည့်သွင်းထားသည်။ ထို command က [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh) ကို run ပေးပြီး Windows တွင် [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1) ကို run ပေးသည်။ သို့သော် **npm 12 တွင် run မပေးပါ**၊ အောက်တွင် ကြည့်ပါ။ ဘာမှားနေသည်၊ မည်သို့ ပြင်လိုသည်ကို အသုံးပြုသူအား ပြောပြပါ။ သူ သဘောမတူမီ မည်သည့်အရာကိုမျှ မပြောင်းပါနှင့်။ `PI_WEB_TOKEN` ၏ တန်ဖိုးကိုဖြစ်စေ၊ environment ဖိုင်ထဲရှိ အခြား variable များ၏ တန်ဖိုးကိုဖြစ်စေ ဘယ်တော့မျှ ထုတ်မပြပါနှင့်။

**ကောင်းမွန်စွာ အလုပ်လုပ်သော pi-web တွင် ရှိရမည့်အရာများ**

- ပရိုဂရမ်: `~/.pi/agent/bin/pi-web`၊ pi မပါဘဲ ထည့်သွင်းထားပါက `/usr/local/bin/pi-web`။ `pi-web -version` က ၎င်း၏ ဗားရှင်းကို ပြသည်။
- အလုပ်လုပ်နေစဉ် ရှိသော state ဖိုင်: `~/.pi/agent/pi-web/pi-web-state.json`။ ၎င်းတွင် port၊ process ID နှင့် Tailscale လိပ်စာ ပါသည်။
- `http://127.0.0.1:31415` မှ တုံ့ပြန်မှု။ HTTP 401 ပြပါက ပြဿနာမရှိပါ၊ တိုကင် သတ်မှတ်ထားသည်ဟု ဆိုလိုသည်။ Tailscale လိပ်စာတွင် "runs without a token" ဟူသော စာနှင့်အတူ HTTP 403 ပြပါက `PI_WEB_TOKEN` မရှိဟု ဆိုလိုသည်။
- `~/.pi/agent/sessions` ဖိုလ်ဒါ။ beta.60 မှစ၍ ဤဖိုလ်ဒါ မရှိပါက pi-web က ဖန်တီးပေးသည်။ ပိုဟောင်းသော ဗားရှင်းကမူ pi က ဖန်တီးမပေးမချင်း error ပြပြီး ထွက်သွားသည်။ `PI_CODING_AGENT_DIR` ကို သတ်မှတ်ထားပါက ထိုဖိုလ်ဒါ ရှိနေရမည်။ pi-web က ၎င်းကို ဖန်တီးမပေးဘဲ ဖိုလ်ဒါအမည် ပါသော error ပြပြီး ထွက်သွားသည်။
- Environment ဖိုင် `~/.config/pi-web/env`။ ၎င်းတွင် `PI_WEB_TOKEN` နှင့် `pi` ရှိရာ နေရာပါသော `PATH` ပါရမည်။

**npm 12 တွင် ပရိုဂရမ် မရှိခြင်း သို့မဟုတ် ဟောင်းနေခြင်း**

`npm -v` ဖြင့် စစ်ဆေးပါ။ pi က "Installed" ဟု ပြသော်လည်း npm 12 သည် အသုံးပြုသူ ခွင့်မပြုမချင်း package ၏ installer ကို run မပေးပါ။ အသုံးပြုသူအား terminal ထဲရှိ pi တွင် `/pi-web install` ဟု ရိုက်ခိုင်းပါ။ ၎င်းကို beta.49 မှစ၍ သုံးနိုင်သည်။ ဘရောက်ဇာထဲက ဆက်ရှင်တွင် ရိုက်ပါက ဘာမျှ မဖြစ်ပါ။ ပရိုဂရမ်အဟောင်းကို အစားမထိုးမီ ခွင့်တောင်းသည်။

Package သည် beta.48 သို့မဟုတ် ပိုဟောင်းပါက အောက်ပါ command များက ထိုဗားရှင်းကို ခွင့်ပြုပေးပြီး ၎င်း၏ installer ကို run ပေးသည်။

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

pi-web အလုပ်လုပ်နေပါက ဤ command များက ၎င်းကို ပြန်စတင်စေသည်။ `pi install -l` ဖြင့် ထည့်သွင်းထားပါက ပရောဂျက်၏ `.pi/npm` ဖိုလ်ဒါကို သုံးပါ။ ဤအရာအားလုံးကို Linux တွင်သာ စမ်းသပ်ထားသည်။

**မည်သို့ စတင်သလဲ**

| စနစ် | စတင်ပေးသည့်အရာ | Log |
|---|---|---|
| macOS | launchd၊ [com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | systemd user service၊ [pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | Windows registry ၏ Run key၊ `~/.config/pi-web/pi-web-start.vbs` | မရှိပါ |

**ဤအစီအစဉ်အတိုင်း စစ်ဆေးပါ**

1. ပရိုဂရမ် ရှိသလား၊ package နှင့် ဗားရှင်း တူသလား။ မဟုတ်ပါက npm 12 ဖြစ်နေသလား စစ်ဆေးပါ။
2. Process အလုပ်လုပ်နေသလား၊ log ၏ နောက်ဆုံးစာကြောင်းများတွင် ဘာပါသလဲ။
3. Port ကို pi-web က သုံးနေသလား၊ အခြားပရိုဂရမ်က သုံးနေသလား။
4. Service က `pi` ကို ရှာတွေ့နိုင်သလား။ Environment ဖိုင်ထဲရှိ `PATH` ကို `command -v pi` ၏ ရလဒ်နှင့် နှိုင်းယှဉ်ပါ။
5. အခြားစက်များကသာ ချိတ်ဆက်၍မရပါက `tailscale status` အလုပ်လုပ်သလား၊ `tailscale serve status` တွင် ထို port ပါသလား၊ `https://login.tailscale.com/admin/dns` တွင် MagicDNS နှင့် HTTPS ကို ဖွင့်ထားသလား။ Linux တွင် `tailscale serve` အတွက် `sudo tailscale set --operator=$USER` လိုအပ်နိုင်သည်။
6. မော်ဒယ်တစ်ခု မပေါ်ပါက ၎င်း၏ key သို့မဟုတ် တိုကင်ကို shell ၏ ကိုယ်ပိုင်ဖိုင်များထဲတွင်သာ variable အဖြစ် ထားထားသလား။ ထိုသို့ဆိုပါက environment ဖိုင်ထဲတွင်လည်း ထည့်ထားရမည်။

pi-web ကို ပြန်စတင်ပါက ၎င်းက စတင်ပေးထားသော pi ၏ လုပ်ဆောင်မှုများ ရပ်သွားသည်။ သင်ကိုယ်တိုင်သည် ထိုလုပ်ဆောင်မှုများထဲမှ တစ်ခုဖြစ်ပါက ကိုယ်တိုင် ပြန်မစတင်ဘဲ အသုံးပြုသူအား `/pi-web restart` ဖြင့် ပြန်စတင်ရန် ပြောပါ။

ဖြေရှင်းနည်းများကို [အဖြစ်များသော ပြဿနာများကို ဖြေရှင်းခြင်း](troubleshooting.md) တွင်လည်းကောင်း၊ ဖိုင်လမ်းကြောင်းအားလုံးကို [ရွေးချယ်စရာများ၊ variable များနှင့် ဖိုင်များ](configuration.md) တွင်လည်းကောင်း ကြည့်နိုင်သည်။
