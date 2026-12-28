# AI ကို သင့် ထည့်သွင်းမှု ပြင်ခိုင်းပါ

pi-web အလုပ်မလုပ်ပါက ထိုကွန်ပျူတာပေါ်ရှိ pi သို့မဟုတ် အခြား coding agent တစ်ခုက အကြောင်းရင်းကို မကြာခဏ ရှာပေးနိုင်သည်။ ၎င်းကို ဤစာ ပေးပါ-

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

ထိုကွန်ပျူတာတွင် command များ run နိုင်သော agent ဖြစ်ရမည်၊ ဥပမာ pi ကိုယ်တိုင်။ Chat ဝက်ဘ်ဆိုက်က ခန့်မှန်းရုံသာ တတ်နိုင်သည်။

## Agent အတွက် မှတ်ချက်များ

အသုံးပြုသူသည် `pi install npm:@ygncode/pi-web@beta` ဖြင့် pi-web ကို ထည့်သွင်းခဲ့သည်။ ၎င်းသည် [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh) ကို run သည်၊ Windows တွင်မူ [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1) ကို run သည်။ ဘာမှားနေသည်၊ ဘာလုပ်ချင်သည်ကို အသုံးပြုသူအား ပြောပြပြီး တစ်စုံတစ်ခု မပြောင်းလဲမီ သူ၏ သဘောတူညီချက်ကို စောင့်ပါ။ `PI_WEB_TOKEN` ၏ တန်ဖိုး သို့မဟုတ် environment ဖိုင်ထဲရှိ အခြား variable များ၏ တန်ဖိုးကို ဘယ်တော့မှ print မထုတ်ပါနှင့်။

**အလုပ်လုပ်နေသော ထည့်သွင်းမှုတွင် ရှိသည့်အရာများ**

- ပရိုဂရမ်- `~/.pi/agent/bin/pi-web`၊ သို့မဟုတ် pi မပါဘဲ ထည့်သွင်းထားပါက `/usr/local/bin/pi-web`။ `pi-web -version` က ၎င်း၏ ဗားရှင်းကို print ထုတ်ပေးသည်။
- Run နေစဉ် ရှိသော state ဖိုင်- `~/.pi/agent/pi-web/pi-web-state.json`၊ ထဲတွင် port၊ process ID နှင့် Tailscale လိပ်စာ ပါသည်။
- `http://127.0.0.1:31415` မှ တုံ့ပြန်မှု။ HTTP 401 ဆိုလျှင် ပြဿနာမရှိပါ- တိုကင် သတ်မှတ်ထားသည်ဟု ဆိုလိုသည်။
- `~/.pi/agent/sessions` ဖိုလ်ဒါ။ pi က ၎င်းကို မဖန်တီးမချင်း pi-web သည် error ဖြင့် ထွက်သွားမည်။
- `~/.config/pi-web/env` environment ဖိုင်၊ ထဲတွင် `PI_WEB_TOKEN` နှင့် `pi` ပါဝင်သော `PATH` ရှိသည်။

**ဘယ်လို စတင်သလဲ**

| စနစ် | စတင်ပေးသူ | Log |
|---|---|---|
| macOS | launchd၊ [com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | systemd user service၊ [pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | Run key၊ `~/.config/pi-web/pi-web-start.vbs` | မရှိ |

**စစ်ဆေးရန်များ၊ ဤအစဉ်အတိုင်း**

1. Process run နေသလား၊ log ၏ နောက်ဆုံးစာကြောင်းများက ဘာလဲ။
2. Port ကို pi-web က သုံးနေသလား၊ အခြားပရိုဂရမ်က သုံးနေသလား။
3. Service က `pi` ကို ရှာတွေ့နိုင်သလား။ Environment ဖိုင်ထဲရှိ `PATH` ကို `command -v pi` နှင့် နှိုင်းယှဉ်ပါ။
4. အခြားစက်ပစ္စည်းများသာ ချိတ်ဆက်မရပါက- `tailscale status` အလုပ်လုပ်သလား၊ `tailscale serve status` တွင် port ပါသလား၊ `https://login.tailscale.com/admin/dns` တွင် MagicDNS နှင့် HTTPS ဖွင့်ထားသလား။ Linux တွင် `tailscale serve` အတွက် `sudo tailscale set --operator=$USER` လိုအပ်နိုင်သည်။
5. Model တစ်ခု ပျောက်နေပါက- ၎င်း၏ login သည် shell ၏ ကိုယ်ပိုင်ဖိုင်များထဲတွင်သာ ရှိသော variable လား။ ဟုတ်လျှင် ၎င်းသည် environment ဖိုင်ထဲတွင်ပါ ရှိရမည်။

pi-web ကို restart လုပ်လျှင် ၎င်းစတင်ထားသော run များ ရပ်သွားသည်။ သင်သည် ထို run များထဲမှ တစ်ခုဖြစ်ပါက ၎င်းအစား `/pi-web restart` ဖြင့် restart လုပ်ရန် အသုံးပြုသူကို ပြောပါ။

ဖြေရှင်းနည်းများကို [အဖြစ်များသော ပြဿနာများ ပြင်ခြင်း](troubleshooting.md) တွင်၊ လမ်းကြောင်းအားလုံးကို [ရွေးချယ်စရာများ၊ variable များနှင့် ဖိုင်များ](configuration.md) တွင် ကြည့်ပါ။
