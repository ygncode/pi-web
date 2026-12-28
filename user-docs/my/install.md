# pi-web တပ်ဆင်ခြင်း

အမြန်ဆုံးနည်းလမ်းမှာ pi မှတစ်ဆင့် တပ်ဆင်ခြင်းဖြစ်သည်-

```bash
pi install npm:@ygncode/pi-web@beta
```

ထို့နောက် `http://127.0.0.1:31415` ကို ဖွင့်ပါ၊ သို့မဟုတ် pi ထဲတွင် `/web` ဟု ရိုက်ထည့်ပါ။

### npm 12 နှင့် အသုံးပြုခြင်း

`npm -v` ဖြင့် သင့်ဗားရှင်းကို စစ်ဆေးပါ။ npm 12 တွင် နောက်ထပ် အဆင့်တစ်ခု လိုအပ်သည်- terminal ထဲတွင် pi ကို ဖွင့်ပြီး ဤစာသားကို တစ်ကြိမ် ရိုက်ထည့်ပါ။

```text
/pi-web install
```

npm 12 သည် သင်ခွင့်ပြုချက် မပေးမချင်း package ၏ installer ကို အလုပ်မလုပ်စေပါ။ ထို့ကြောင့် pi က "Installed" ဟု ပြသော်လည်း pi-web ပရိုဂရမ်မှာ မရှိသေးပါ။ pi စတင်သည့်အခါ ယင်းအကြောင်းကို သင့်အား အသိပေးလိမ့်မည်။

**အပ်ဒိတ်များ-** beta.49 မှစ၍ အပ်ဒိတ်ခလုတ်နှင့် `/pi-web update` တို့အတွက် အပိုလုပ်ဆောင်စရာ မလိုတော့ပါ။ အောက်ပါအခြေအနေများ ပြီးနောက်တွင်မူ ပရိုဂရမ်အဟောင်း ကျန်ရှိနေဦးမည်-

- beta.48 သို့မဟုတ် ၎င်းထက်ဟောင်းသော ဗားရှင်းမှ အပ်ဒိတ်လုပ်ခြင်း
- `pi update` သို့မဟုတ် `pi install`

ထိုအခါ pi ကို ပြန်ဖွင့်ပြီး `/pi-web install` ဟု ရိုက်ထည့်ပါ။ ၎င်းသည် pi-web ကို ပြန်လည်စတင်ပြီး ၎င်းစတင်ထားသော လုပ်ဆောင်မှုများကို ရပ်တန့်မည်ဖြစ်သောကြောင့် ဦးစွာ မေးမြန်းလိမ့်မည်။

`/pi-web install` ကို မသိပါက သင့် package သည် beta.48 သို့မဟုတ် ၎င်းထက်ဟောင်းသော ဗားရှင်း ဖြစ်သည်။ ဤ command များဖြင့် ၎င်း၏ ပရိုဂရမ်ကို တပ်ဆင်ပါ-

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

`-l` ဖြင့် တပ်ဆင်ထားပါက ယင်းအစား ပရောဂျက်၏ `.pi/npm` ဖိုလ်ဒါကို အသုံးပြုပါ။

ဤနည်းလမ်းကို Linux ပေါ်တွင်သာ စမ်းသပ်ထားသည်။

## လိုအပ်ချက်များ

- **[pi](https://pi.dev)**၊ ဗားရှင်း 0.80.5 သို့မဟုတ် ၎င်းထက်အသစ်၊ model provider တစ်ခုသို့ ဝင်ရောက်ထားပြီးဖြစ်ရမည်။
- Intel/AMD သို့မဟုတ် ARM processor ပါရှိသော **macOS၊ Linux သို့မဟုတ် Windows**။
- **Windows ပေါ်တွင်** pi အတွက် bash shell တစ်ခု (ဥပမာ [Git for Windows](https://git-scm.com/download/win) မှ)။
- **ရွေးချယ်နိုင်သည်-** အခြားစက်ပစ္စည်းများတွင် pi-web ကို ဖွင့်ရန် [Tailscale](https://tailscale.com) နှင့် pull request များကို ကြည့်ရှုဖွင့်လှစ်ရန် GitHub CLI `gh`။

## Command က လုပ်ဆောင်သည့်အရာများ

npm 12 တွင် ပထမအချက်သုံးချက်သည် [`/pi-web install`](#with-npm-12) ပြီးမှသာ လုပ်ဆောင်သည်။

- သင့်ကွန်ပျူတာအတွက် pi-web ပရိုဂရမ်ကို `~/.pi/agent/bin` ထဲသို့ ဒေါင်းလုဒ်လုပ်သည်။
- သင့်တွင် ရှိနှင့်ပြီးသားမဟုတ်ပါက `~/.config/pi-web/env` တွင် ဝင်ရောက်ခွင့် တိုကင်တစ်ခု ဖန်တီးသည်။
- pi-web ကို စတင်ပြီး login ဝင်တိုင်း ပြန်လည်စတင်ပေးသည်။
- `/web`၊ `/remote`၊ `/refresh` နှင့် `/pi-web` command များကို pi ထဲသို့ ထည့်သွင်းပေးသည်။ ဖွင့်ထားပြီးသား pi ထဲတွင် ၎င်းတို့ကို ရရှိရန် `/reload` ကို လုပ်ဆောင်ပါ။

### ပရောဂျက်တစ်ခုတည်းအတွက် တပ်ဆင်ခြင်း

`-l` ဖြင့် တပ်ဆင်ပါက pi သည် လက်ရှိပရောဂျက်၏ `.pi/settings.json` ထဲတွင် package ကို မှတ်တမ်းတင်ထားပေးသဖြင့် ဤပရောဂျက်ကို အသုံးပြုသူအခြားသူများလည်း ရရှိမည်ဖြစ်သည်-

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## pi package မပါဘဲ တပ်ဆင်ခြင်း

ဤနည်းလမ်းသည် ပရိုဂရမ်ကိုသာ တပ်ဆင်ပြီး login ဝင်ချိန်တွင် စတင်ပေးသည်။ pi ထဲရှိ command များနှင့် `pi-web-ctl` တို့ မပါဝင်ပါ။

macOS နှင့် Linux-

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows၊ PowerShell ထဲတွင်-

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

၎င်းကို `/usr/local/bin` သို့မဟုတ် Windows ပေါ်တွင် `~/.pi/agent/bin` သို့ ထည့်သွင်းပေးသည်။

> pi-web သည် pi က ရေးသားထားသော ဆက်ရှင်များကို ဖတ်ရှုသည်။ ဤကွန်ပျူတာတွင် pi ကို တစ်ခါမျှ မသုံးဖူးသေးပါက တစ်ကြိမ်ဖွင့်ပြီး မက်ဆေ့ချ်တစ်စောင် ပို့ပါ။ ထိုသို့မလုပ်မချင်း pi-web သည် `sessions directory not found` ဖြင့် ရပ်တန့်နေမည်။

## ပရိုဂရမ်ကို ကိုယ်တိုင် ဒေါင်းလုဒ်လုပ်ခြင်း

[GitHub ပေါ်ရှိ release](https://github.com/ygncode/pi-web/releases) တိုင်းတွင် အောက်ပါဖိုင်များ ပါဝင်သည်-

| ကွန်ပျူတာ | ဖိုင် |
|---|---|
| Apple silicon ပါ Mac | `pi-web-darwin-arm64` |
| Intel ပါ Mac | `pi-web-darwin-amd64` |
| Linux၊ Intel သို့မဟုတ် AMD | `pi-web-linux-amd64` |
| Linux၊ ARM | `pi-web-linux-arm64` |
| Windows၊ Intel သို့မဟုတ် AMD | `pi-web-windows-amd64.exe` |
| Windows၊ ARM | `pi-web-windows-arm64.exe` |

macOS နှင့် Linux ပေါ်တွင် ဖိုင်ကို executable ဖြစ်အောင် ပြုလုပ်ပြီး စတင်ပါ-

```bash
chmod +x pi-web-linux-amd64
./pi-web-linux-amd64 -o
```

`-o` သည် browser ကို ဖွင့်ပေးသည်။ ဤနည်းလမ်းဖြင့် စတင်ထားသော pi-web သည် login ဝင်ချိန်တွင် အလိုအလျောက် ပြန်မစတင်ပါ။ [login ဝင်ချိန်တွင် စတင်ခြင်း](#start-at-login) ကို ကြည့်ပါ။

## Source မှ တည်ဆောက်ခြင်း

[Go](https://go.dev) 1.25 သို့မဟုတ် ၎င်းထက်အသစ်နှင့် Node.js တို့ လိုအပ်သည်။

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

`go build` တစ်ခုတည်း မသုံးဘဲ `make build` ကို အသုံးပြုပါ- ဝဘ်စာမျက်နှာများကို ဦးစွာ တည်ဆောက်ပြီး ပရိုဂရမ်၏ အစိတ်အပိုင်းအဖြစ် ထည့်သွင်းပေးသည်။ တပ်ဆင်ထားသော ပရိုဂရမ်အစား သင်ကိုယ်တိုင် တည်ဆောက်ထားသည်ကို အသုံးပြုရန် [သင်ကိုယ်တိုင် တည်ဆောက်ထားသည်ကို အသုံးပြုခြင်း](https://github.com/ygncode/pi-web#run-your-own-build) ကို ကြည့်ပါ။

## အပ်ဒိတ်လုပ်ခြင်း

pi-web သည် ခြောက်နာရီတိုင်း ဗားရှင်းအသစ် ရှိမရှိ စစ်ဆေးသည်။ ဗားရှင်းအသစ်ရှိပါက ဆက်ရှင်မီနူး (**⋯**) ထဲရှိ **ဗားရှင်း** တွင် အပ်ဒိတ်လုပ်ပြီး ပြန်လည်စတင်ရန် ခလုတ်နှင့်အတူ ပြသပေးသည်။ ဖုန်းပေါ်တွင် **ဆက်တင်များ → စက်များ** ကို အသုံးပြုပါ။ pi ထဲတွင် `/pi-web update` ကလည်း အလားတူ လုပ်ဆောင်ပေးသည်။

**npm 12 တွင်** beta.48 သို့မဟုတ် ၎င်းထက်ဟောင်းသော ဗားရှင်းမှ အပ်ဒိတ်လုပ်ပါက ပရိုဂရမ်အဟောင်း ဆက်လက်ကျန်ရှိနေမည်။ [လုပ်ဆောင်ရမည့်အရာ](#with-npm-12)

ဤနည်းလမ်းသည် pi မှတစ်ဆင့် တပ်ဆင်ထားသော pi-web အတွက် အလုပ်လုပ်သည်။ [pi package မပါသော script](#install-without-the-pi-package) ကို အသုံးပြုခဲ့ပါက ထို script ကို ပြန်လည်လုပ်ဆောင်ပါ။ ပရိုဂရမ်ကို ကိုယ်တိုင် ဒေါင်းလုဒ်လုပ်ခဲ့ခြင်း သို့မဟုတ် တည်ဆောက်ခဲ့ခြင်းဖြစ်ပါက ထိုအတိုင်း ပြန်လည်လုပ်ဆောင်ပါ။

အပ်ဒိတ်လုပ်ခြင်းသည် pi-web ကို ပြန်လည်စတင်စေသည်။ ယင်းကြောင့် pi-web စတင်ထားသော လုပ်ဆောင်မှုများ ရပ်တန့်သွားမည်ဖြစ်သော်လည်း ဆက်ရှင်များကိုမူ ဆက်လက်သိမ်းဆည်းထားသည်။

စက်များစွာ ရှိပါက **ဆက်တင်များ → စက်များ** မှတစ်ဆင့် အားလုံးကို အပ်ဒိတ်လုပ်ပါ။ [လုပ်ဆောင်ပုံ](machines.md#update-pi-web-on-your-machines)

## Login ဝင်ချိန်တွင် စတင်ခြင်း

Installer က ဤအရာကို တပ်ဆင်ပြီး ပြင်ဆင်သတ်မှတ်ပေးသည်-

| စနစ် | စတင်ပုံ |
|---|---|
| macOS | launchd၊ `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | systemd user service၊ `~/.config/systemd/user/pi-web.service` |
| Windows | registry ၏ Run key ထဲရှိ entry တစ်ခုဖြစ်ပြီး pi-web ကို ဝင်းဒိုးမပါဘဲ စတင်ပေးသည် |

macOS နှင့် Linux ပေါ်တွင် crash ဖြစ်ပြီးနောက်၌လည်း အလိုအလျောက် ပြန်စတင်ပေးသည်။ Windows ပေါ်တွင်မူ ထိုသို့မလုပ်ပါ။ စနစ်သုံးမျိုးလုံးတွင် pi-web မလုပ်ဆောင်နေပါက pi ဆက်ရှင်အသစ်တစ်ခု စတင်လိုက်သည်နှင့် pi-web ကို စတင်ပေးသည်။

`/pi-web start`၊ `/pi-web stop` နှင့် `/pi-web restart` တို့သည် စနစ်သုံးမျိုးလုံးတွင် အလုပ်လုပ်သည်။ ရပ်တန့်ပြီးနောက် နောက်တစ်ကြိမ် login မဝင်မချင်း သို့မဟုတ် pi ကို ပြန်မစတင်မချင်း pi-web သည် ပိတ်ထားဆဲ ဖြစ်နေမည်။ Linux ပေါ်တွင် systemd ကိုလည်း အသုံးပြုနိုင်သည်-

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

Linux user service သည် သင် login ဝင်သည့်အခါမှ စတင်သည်။ ဥပမာ ဆာဗာတစ်ခုပေါ်တွင် စက်ဖွင့်ချိန်မှစ၍ pi-web လုပ်ဆောင်နေစေရန် login မဝင်ဘဲ သင့် service များ အလုပ်လုပ်ခွင့် ပြုပါ-

```bash
sudo loginctl enable-linger $USER
```

## သင့်အခြားစက်များကို အသုံးပြုခြင်း

pi-web တစ်ခုတည်းဖြင့် သင့်အခြားကွန်ပျူတာများပေါ်ရှိ pi ဆက်ရှင်များကို ကြည့်ရှုပြီး ဆက်လက်လုပ်ဆောင်နိုင်သည်။ ယင်းအတွက် သီးသန့်စာမျက်နှာ ရှိသည်- [စက်များစွာ](machines.md)။

## ဖြုတ်ပစ်ခြင်း

terminal ထဲရှိ pi တွင် ဤစာသားကို ရိုက်ထည့်ပါ-

```text
/pi-web uninstall
```

၎င်းက ဦးစွာ မေးမြန်းလိမ့်မည်။ ထို့နောက် pi-web နှင့် ၎င်းစတင်ထားသော လုပ်ဆောင်မှုများကို ရပ်တန့်ပြီး ပရိုဂရမ်၊ login ဝင်ချိန်တွင် စတင်ခြင်းနှင့် pi package တို့ကို ဖယ်ရှားပေးသည်။ ၎င်း၏ pi-web command များပါ ပျောက်သွားစေရန် နောက်မှ pi ကို ပြန်လည်စတင်ပါ။

- npm သည် package တစ်ခု၏ ကိုယ်ပိုင် uninstall script ကို အလုပ်မလုပ်စေတော့သောကြောင့် `pi remove` တစ်ခုတည်းဖြင့် pi-web သည် ဆက်လက်လုပ်ဆောင်နေဦးမည်။
- Tailscale ကို အသုံးပြုခဲ့ပါက လိပ်စာကိုပါ ဖယ်ရှားပါ- `tailscale serve --https=31415 off`။

### beta.48 သို့မဟုတ် ၎င်းထက်ဟောင်းသော ဗားရှင်းများတွင်

ဤဗားရှင်းများတွင် `/pi-web uninstall` မပါဝင်ပါ။ ၎င်းတို့၏ uninstall script ကို ကိုယ်တိုင် လုပ်ဆောင်ပြီးမှ package ကို ဖယ်ရှားပါ။

macOS နှင့် Linux-

```bash
PI_WEB_INSTALL_DIR=~/.pi/agent/bin bash ~/.pi/agent/npm/node_modules/@ygncode/pi-web/uninstall.sh
pi remove npm:@ygncode/pi-web@beta
```

Windows၊ PowerShell ထဲတွင်-

```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\.pi\agent\npm\node_modules\@ygncode\pi-web\uninstall.ps1"
pi remove npm:@ygncode/pi-web@beta
```

### pi package မပါဘဲ တပ်ဆင်ထားပါက

macOS သို့မဟုတ် Linux ပေါ်တွင် [pi package မပါဘဲ တပ်ဆင်ထားပါက](#install-without-the-pi-package) ဤ command ကို လုပ်ဆောင်ပါ-

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/uninstall.sh | bash
```

### သင့်ဒေတာများ

မည်သည့်အခြေအနေတွင်မဆို သင့်ဒေတာများ ကျန်ရှိနေမည်- `~/.pi/agent/sessions` ထဲရှိ ဆက်ရှင်များ၊ `~/.pi/agent/pi-web.sqlite` ဒေတာဘေ့စ်နှင့် `~/.config/pi-web/env` ထဲရှိ တိုကင်တို့ ဖြစ်သည်။ ၎င်းတို့ကို မလိုအပ်တော့ပါက ကိုယ်တိုင် ဖျက်ပစ်ပါ။
