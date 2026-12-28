# သင့် တပ်ဆင်မှုကို AI ဖြင့် ပြင်ဆင်ခိုင်းပါ

pi-web အလုပ်မလုပ်ပါက ထိုကွန်ပျူတာပေါ်ရှိ pi သို့မဟုတ် အခြား coding agent တစ်ခုက အကြောင်းရင်းကို ရှာဖွေပေးနိုင်လေ့ရှိသည်။ ၎င်းကို ဤမက်ဆေ့ချ် ပေးပို့ပါ-

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

pi ကိုယ်တိုင်ကဲ့သို့ ထိုစက်ပေါ်တွင် command များ run နိုင်သော agent ဖြစ်ရမည်။ Chat ဝဘ်ဆိုက်တစ်ခုကမူ ခန့်မှန်းရုံသာ လုပ်နိုင်သည်။

## Agent အတွက် မှတ်စုများ

အသုံးပြုသူသည် pi-web ကို `pi install npm:@ygncode/pi-web@beta` ဖြင့် တပ်ဆင်ထားသည်။ ၎င်းက [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh) ကို (သို့မဟုတ် Windows တွင် [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1) ကို) run ပေးသည်၊ သို့သော် **npm 12 တွင်မူ မဟုတ်ပါ**၊ အောက်တွင် ကြည့်ပါ။ ဘာမှားနေကြောင်းနှင့် ဘာလုပ်ချင်ကြောင်း အသုံးပြုသူကို ပြောပြပြီး တစ်စုံတစ်ရာ မပြောင်းလဲမီ ၎င်းတို့၏ သဘောတူညီချက်ကို စောင့်ပါ။ `PI_WEB_TOKEN` သို့မဟုတ် environment ဖိုင်ထဲရှိ အခြား variable များ၏ တန်ဖိုးကို မည်သည့်အခါမျှ မဖော်ပြပါနှင့်။

**ကောင်းမွန်စွာ အလုပ်လုပ်နေသော တပ်ဆင်မှုတစ်ခုတွင် ရှိရမည့်အရာများ**

- ပရိုဂရမ်- `~/.pi/agent/bin/pi-web`၊ သို့မဟုတ် pi မပါဘဲ တပ်ဆင်ထားပါက `/usr/local/bin/pi-web`။ `pi-web -version` က ၎င်း၏ ဗားရှင်းကို ပြပေးသည်။
- လုပ်ဆောင်နေစဉ် ရှိနေမည့် state ဖိုင်- `~/.pi/agent/pi-web/pi-web-state.json`၊ ၎င်းတွင် port၊ process ID နှင့် Tailscale လိပ်စာတို့ ပါဝင်သည်။
- `http://127.0.0.1:31415` မှ တုံ့ပြန်မှု။ HTTP 401 ဖြစ်နေလျှင် အဆင်ပြေသည်- တိုကင် သတ်မှတ်ထားကြောင်း ဆိုလိုသည်။
- `~/.pi/agent/sessions` ဖိုလ်ဒါ။ pi က ၎င်းကို မဖန်တီးရသေးမချင်း pi-web သည် အမှားတစ်ခုဖြင့် ပိတ်သွားမည်။
- `PI_WEB_TOKEN` နှင့် `pi` ပါဝင်သော `PATH` တို့ ရှိနေသည့် `~/.config/pi-web/env` environment ဖိုင်။

**npm 12 တွင် ပရိုဂရမ် ပျောက်နေခြင်း သို့မဟုတ် ဗားရှင်းဟောင်းနေခြင်း**

`npm -v` ကို စစ်ဆေးပါ။ pi က "Installed" ဟု ပြသော်လည်း npm 12 သည် အသုံးပြုသူက ခွင့်မပြုမချင်း package ၏ installer ကို run မပေးပါ။ Terminal ထဲရှိ pi တွင် `/pi-web install` ဟု ရိုက်ထည့်ရန် အသုံးပြုသူကို ပြောပါ။ ၎င်းသည် beta.49 မှစ၍ အလုပ်လုပ်ပြီး ဘရောက်ဆာ ဆက်ရှင်တွင် ဘာမျှ မလုပ်ပါ၊ ပရိုဂရမ်အဟောင်းကို အစားမထိုးမီလည်း မေးမြန်းသည်။

beta.48 သို့မဟုတ် ၎င်းထက် ဟောင်းသော package ဖြစ်ပါက ဤ command များက ထိုဗားရှင်းကို ခွင့်ပြုပြီး ၎င်း၏ installer ကို run ပေးသည်-

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

pi-web လုပ်ဆောင်နေပါက ၎င်းတို့က pi-web ကို ပြန်လည်စတင်ပေးသည်။ `pi install -l` ဖြင့် တပ်ဆင်ထားပါက ပရောဂျက်၏ `.pi/npm` ဖိုလ်ဒါကို အသုံးပြုပါ။ ဤအရာအားလုံးကို Linux တွင်သာ စမ်းသပ်ထားသည်။

**စတင်လုပ်ဆောင်ပုံ**

| စနစ် | စတင်ပေးသည့်အရာ | မှတ်တမ်း |
|---|---|---|
| macOS | launchd, [com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | systemd user service, [pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | Windows registry ရှိ Run key, `~/.config/pi-web/pi-web-start.vbs` | မရှိပါ |

**ဤအစီအစဉ်အတိုင်း စစ်ဆေးပါ**

1. ပရိုဂရမ် ရှိနေသလား၊ package ၏ ဗားရှင်းနှင့် ကိုက်ညီသလား။ မကိုက်ညီပါက npm 12 ဟုတ်မဟုတ် စစ်ဆေးပါ။
2. Process လုပ်ဆောင်နေသလား၊ မှတ်တမ်း၏ နောက်ဆုံးစာကြောင်းများတွင် ဘာတွေ ပါသလဲ။
3. ထို port ကို pi-web က သုံးနေသလား၊ အခြားပရိုဂရမ်တစ်ခုက သုံးနေသလား။
4. Service က `pi` ကို ရှာတွေ့နိုင်သလား။ Environment ဖိုင်ထဲရှိ `PATH` ကို `command -v pi` နှင့် နှိုင်းယှဉ်ကြည့်ပါ။
5. အခြားစက်များသာ ချိတ်ဆက်မရပါက- `tailscale status` အလုပ်လုပ်သလား၊ `tailscale serve status` တွင် ထို port ပါဝင်သလား၊ `https://login.tailscale.com/admin/dns` တွင် MagicDNS နှင့် HTTPS ကို ဖွင့်ထားသလား။ Linux တွင် `tailscale serve` အတွက် `sudo tailscale set --operator=$USER` လိုအပ်နိုင်သည်။
6. မော်ဒယ်တစ်ခု ပျောက်နေပါက- ၎င်း၏ ဝင်ရောက်ခွင့် အထောက်အထားသည် shell ၏ ကိုယ်ပိုင်ဖိုင်များထဲတွင်သာ ရှိသော variable တစ်ခု ဖြစ်နေသလား။ ထိုသို့ဖြစ်ပါက ၎င်းကို environment ဖိုင်ထဲတွင်လည်း ထည့်ထားရမည်။

pi-web ကို ပြန်လည်စတင်ပါက ၎င်းစတင်ထားသော လုပ်ဆောင်မှုများ ရပ်တန့်သွားမည်။ သင်သည် ၎င်းတို့ထဲမှ တစ်ခုဖြစ်ပါက ထိုအစား `/pi-web restart` ဖြင့် ပြန်လည်စတင်ရန် အသုံးပြုသူကို ပြောပါ။

[အဖြစ်များသော ပြဿနာများကို ဖြေရှင်းခြင်း](troubleshooting.md) တွင် ဖြေရှင်းနည်းများ ပါဝင်ပြီး [ရွေးချယ်စရာများ၊ variable များနှင့် ဖိုင်များ](configuration.md) တွင် ဖိုင်လမ်းကြောင်းအားလုံး ပါဝင်သည်။
