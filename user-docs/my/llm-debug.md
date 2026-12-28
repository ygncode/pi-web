# AI ကို သင့် installation ပြင်ခိုင်းပါ

pi-web အလုပ်မလုပ်လျှင် ထိုကွန်ပျူတာပေါ်ရှိ pi သို့မဟုတ် အခြား coding agent တစ်ခုက အကြောင်းရင်းကို မကြာခဏ ရှာပေးနိုင်သည်။ ဤစာကို ပေးလိုက်ပါ-

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

ထို agent သည် pi ကဲ့သို့ ထိုကွန်ပျူတာတွင် command များ run နိုင်သူ ဖြစ်ရမည်။ Chat ဝဘ်ဆိုက်တစ်ခုက ခန့်မှန်းရုံသာ တတ်နိုင်သည်။

## Agent အတွက် မှတ်ချက်များ

အသုံးပြုသူသည် `pi install npm:@ygncode/pi-web@beta` ဖြင့် pi-web ကို ထည့်သွင်းခဲ့သည်။ ၎င်းက [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh) ကို၊ Windows တွင်မူ [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1) ကို run သည်။ ဘာမှားနေသည်၊ ဘာလုပ်ချင်သည်ကို အသုံးပြုသူအား ပြောပြပြီး တစ်ခုခု မပြောင်းမီ သူ့သဘောတူချက်ကို စောင့်ပါ။ `PI_WEB_TOKEN` သို့မဟုတ် environment ဖိုင်ရှိ အခြား variable များ၏ တန်ဖိုးကို ဘယ်တော့မှ print မထုတ်ပါနှင့်။

**အလုပ်လုပ်နေသော installation တွင် ရှိသည့်အရာများ**

- ပရိုဂရမ်- `~/.pi/agent/bin/pi-web`၊ pi မပါဘဲ ထည့်သွင်းထားလျှင် `/usr/local/bin/pi-web`။ `pi-web -version` က ၎င်း၏ version ကို ပြသည်။
- Run နေစဉ် ရှိသော state ဖိုင်- `~/.pi/agent/pi-web/pi-web-state.json`။ Port၊ process ID နှင့် Tailscale လိပ်စာ ပါသည်။
- `http://127.0.0.1:31415` မှ တုံ့ပြန်ချက်။ HTTP 401 ဖြစ်လျှင် ပြဿနာမရှိပါ- တိုကင် သတ်မှတ်ထားသည်ဟု ဆိုလိုသည်။
- `~/.pi/agent/sessions` ဖိုလ်ဒါ။ pi က ၎င်းကို မဖန်တီးမချင်း pi-web သည် error ဖြင့် ထွက်သွားသည်။
- Environment ဖိုင် `~/.config/pi-web/env`။ ၎င်းတွင် `PI_WEB_TOKEN` နှင့် `pi` ပါဝင်သော `PATH` ရှိသည်။

**စတင်ပုံ**

| စနစ် | စတင်ပေးသူ | Log |
|---|---|---|
| macOS | launchd, [com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | systemd user service, [pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | Run key, `~/.config/pi-web/pi-web-start.vbs` | မရှိ |

**စစ်ဆေးရန်များ (ဤအစဉ်အတိုင်း)**

1. Process run နေသလား၊ log ၏ နောက်ဆုံးစာကြောင်းများက ဘာပြောသလဲ။
2. Port ကို pi-web က သုံးနေတာလား၊ အခြားပရိုဂရမ်က သုံးနေတာလား။
3. Service က `pi` ကို ရှာတွေ့သလား။ Environment ဖိုင်ရှိ `PATH` ကို `command -v pi` နှင့် နှိုင်းယှဉ်ပါ။
4. အခြား device များသာ ချိတ်ဆက်မရလျှင်- `tailscale status` အလုပ်လုပ်သလား၊ `tailscale serve status` တွင် port ပါသလား၊ `https://login.tailscale.com/admin/dns` တွင် MagicDNS နှင့် HTTPS ဖွင့်ထားသလား။ Linux တွင် `tailscale serve` အတွက် `sudo tailscale set --operator=$USER` လိုနိုင်သည်။
5. Model တစ်ခု ပျောက်နေလျှင်- ၎င်း၏ login သည် shell ကိုယ်ပိုင်ဖိုင်များထဲတွင်သာ ရှိသော variable ဖြစ်နေသလား။ ဖြစ်လျှင် environment ဖိုင်ထဲတွင်ပါ ထည့်ရမည်။

pi-web ကို restart လုပ်လျှင် ၎င်းစတင်ထားသော run များ ရပ်သွားသည်။ သင်သည် ထို run များထဲမှ တစ်ခုဖြစ်လျှင် `/pi-web restart` ဖြင့် restart လုပ်ရန် အသုံးပြုသူကို ပြောပါ။

ဖြေရှင်းနည်းများကို [အဖြစ်များသော ပြဿနာများ ဖြေရှင်းခြင်း](troubleshooting.md) တွင်၊ path အားလုံးကို [ရွေးချယ်စရာများ၊ variable များနှင့် ဖိုင်များ](configuration.md) တွင် ကြည့်ပါ။
