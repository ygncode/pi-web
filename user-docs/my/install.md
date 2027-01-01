# pi-web ထည့်သွင်းခြင်း

အမြန်ဆုံးနည်းကတော့ pi ကနေ ထည့်သွင်းတာပါ။

```bash
pi install npm:@ygncode/pi-web@beta
```

ပြီးရင် `http://127.0.0.1:31415` ကို ဖွင့်ပါ၊ ဒါမှမဟုတ် pi ထဲမှာ `/web` လို့ ရိုက်ပါ။

### npm 12 သုံးရင်

`npm -v` နဲ့ သင့်ဗားရှင်းကို စစ်ပါ။ npm 12 ဆိုရင် အဆင့်တစ်ဆင့် ထပ်လိုပါတယ်။ terminal ထဲမှာ pi ကို စတင်ပြီး ဒါကို တစ်ကြိမ် ရိုက်ပါ။

```text
/pi-web install
```

npm 12 က သင် ခွင့်မပြုမချင်း package ရဲ့ installer ကို မ run ပါဘူး။ ဒါကြောင့် pi က "Installed" လို့ ပြပေမယ့် pi-web ပရိုဂရမ် မရှိသေးပါဘူး။ pi စတင်တဲ့အခါ ဒါကို ပြောပြပါတယ်။

**အပ်ဒိတ်များ:** beta.49 ကစပြီး အပ်ဒိတ်ခလုတ်နဲ့ `/pi-web update` အတွက် ဘာမှ ထပ်လုပ်စရာ မလိုပါဘူး။ အောက်ပါတို့ပြီးနောက်မှာတော့ ပရိုဂရမ်အဟောင်း ကျန်နေဆဲပါ။

- beta.48 သို့မဟုတ် ပိုဟောင်းတဲ့ ဗားရှင်းကနေ အပ်ဒိတ်လုပ်ခြင်း
- `pi update` သို့မဟုတ် `pi install`

အဲဒီအခါ pi ကို ပြန်စတင်ပြီး `/pi-web install` လို့ ရိုက်ပါ။ pi-web ကို ပြန်စတင်ပြီး သူ စတင်ခဲ့တဲ့ လုပ်ဆောင်မှုတွေကို ရပ်မှာဖြစ်လို့ အရင် မေးပါလိမ့်မယ်။

`/pi-web install` ကို မသိဘူးဆိုရင် သင့် package က beta.48 သို့မဟုတ် ပိုဟောင်းတာပါ။ ဒီ command တွေက သူ့ပရိုဂရမ်ကို ထည့်သွင်းပေးပါတယ်။

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

`-l` နဲ့ ထည့်သွင်းထားရင် ပရောဂျက်ရဲ့ `.pi/npm` ဖိုလ်ဒါကို အစားထိုးသုံးပါ။

ဒါကို Linux ပေါ်မှာပဲ စမ်းသပ်ထားပါတယ်။

## လိုအပ်တာများ

- **[pi](https://pi.dev)** ဗားရှင်း 0.80.5 သို့မဟုတ် ပိုသစ်တာ၊ model provider တစ်ခုမှာ login ဝင်ထားရပါမယ်။
- **macOS, Linux သို့မဟုတ် Windows**၊ Intel/AMD သို့မဟုတ် ARM processor ပေါ်မှာ။
- **Windows ပေါ်မှာ** pi အတွက် bash shell တစ်ခု၊ ဥပမာ [Git for Windows](https://git-scm.com/download/win) က ရနိုင်ပါတယ်။
- **မဖြစ်မနေ မလိုပါ:** pi-web ကို တခြားစက်တွေကနေ ဖွင့်ဖို့ [Tailscale](https://tailscale.com)၊ pull request တွေ ကြည့်ဖို့နဲ့ ဖွင့်ဖို့ GitHub CLI `gh`။

## command က ဘာလုပ်သလဲ

npm 12 ဆိုရင် ပထမ သုံးချက်က [`/pi-web install`](#with-npm-12) ပြီးမှသာ ဖြစ်ပါတယ်။

- သင့်ကွန်ပျူတာအတွက် pi-web ပရိုဂရမ်ကို `~/.pi/agent/bin` ထဲ ဒေါင်းလုဒ်လုပ်ပါတယ်။
- access token မရှိသေးရင် `~/.config/pi-web/env` မှာ တစ်ခု ဖန်တီးပါတယ်။
- pi-web ကို စတင်ပြီး login ဝင်တိုင်း ပြန်စတင်ပေးပါတယ်။
- pi ထဲကို `/web`, `/remote`, `/refresh` နဲ့ `/pi-web` command တွေ ထည့်ပေးပါတယ်။ ဖွင့်ထားပြီးသား pi မှာ ဒါတွေရဖို့ `/reload` ကို run ပါ။

### ပရောဂျက်တစ်ခုအတွက် ထည့်သွင်းခြင်း

`-l` သုံးရင် pi က package ကို လက်ရှိပရောဂျက်ရဲ့ `.pi/settings.json` မှာ မှတ်ထားလို့ ပရောဂျက်ကို သုံးတဲ့ တခြားသူတွေလည်း ရပါတယ်။

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## pi package မပါဘဲ ထည့်သွင်းခြင်း

ဒါက ပရိုဂရမ်ကိုပဲ ထည့်သွင်းပြီး login ဝင်ချိန်မှာ စတင်ပေးပါတယ်။ pi ထဲက command တွေနဲ့ `pi-web-ctl` မပါဝင်ပါဘူး။

macOS နှင့် Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows၊ PowerShell ထဲမှာ:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

ပရိုဂရမ်က `/usr/local/bin` ထဲ၊ Windows မှာဆို `~/.pi/agent/bin` ထဲ ရောက်ပါတယ်။

## ပရိုဂရမ်ကို ကိုယ်တိုင် ဒေါင်းလုဒ်လုပ်ခြင်း

[GitHub ပေါ်က release](https://github.com/ygncode/pi-web/releases) တိုင်းမှာ ဒီဖိုင်တွေ ပါပါတယ်။

| ကွန်ပျူတာ | ဖိုင် |
|---|---|
| Apple silicon ပါ Mac | `pi-web-darwin-arm64` |
| Intel ပါ Mac | `pi-web-darwin-amd64` |
| Linux၊ Intel သို့မဟုတ် AMD | `pi-web-linux-amd64` |
| Linux၊ ARM | `pi-web-linux-arm64` |
| Windows၊ Intel သို့မဟုတ် AMD | `pi-web-windows-amd64.exe` |
| Windows၊ ARM | `pi-web-windows-arm64.exe` |

macOS နဲ့ Linux မှာ ဖိုင်ကို executable လုပ်ပြီး စတင်ပါ။

```bash
chmod +x pi-web-linux-amd64
./pi-web-linux-amd64 -o
```

`-o` က browser ကို ဖွင့်ပေးပါတယ်။ ဒီနည်းနဲ့ စတင်တဲ့ pi-web က login ဝင်ချိန်မှာ ပြန်မစတင်ပါဘူး။ [Login ဝင်ချိန်မှာ စတင်ခြင်း](#start-at-login) ကို ကြည့်ပါ။

## source ကနေ build လုပ်ခြင်း

[Go](https://go.dev) 1.26 သို့မဟုတ် ပိုသစ်တာနဲ့ Node.js လိုပါတယ်။

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

`go build` တစ်ခုတည်း မသုံးဘဲ `make build` ကို သုံးပါ။ ဝဘ်စာမျက်နှာတွေကို အရင် build လုပ်ပြီးမှ ပရိုဂရမ်ထဲ ထည့်ပါတယ်။ ထည့်သွင်းထားတဲ့ ပရိုဂရမ်အစား သင် build လုပ်ထားတာကို run ဖို့ [ကိုယ်ပိုင် build ကို run ခြင်း](https://github.com/ygncode/pi-web#run-your-own-build) ကို ကြည့်ပါ။

## အပ်ဒိတ်လုပ်ခြင်း

pi-web က ခြောက်နာရီတစ်ကြိမ် ဗားရှင်းအသစ် ရှာပါတယ်။ ရှိရင် ဆက်ရှင် menu (**⋯**) ထဲက **ဗားရှင်း** မှာ ပြပြီး အပ်ဒိတ်လုပ်ကာ ပြန်စတင်ဖို့ ခလုတ်လည်း ပါပါတယ်။ pi ထဲမှာ `/pi-web update` ကလည်း ဒီအတိုင်းပဲ လုပ်ပေမယ့် အရင် မမေးပါဘူး။

**npm 12 ဆိုရင်** beta.48 သို့မဟုတ် ပိုဟောင်းတဲ့ ဗားရှင်းကနေ အပ်ဒိတ်လုပ်တဲ့အခါ ပရိုဂရမ်အဟောင်း ကျန်နေပါတယ်။ [ဘာလုပ်ရမလဲ](#with-npm-12)

ဒါက pi ကနေ ထည့်သွင်းထားတဲ့ pi-web အတွက် အလုပ်လုပ်ပါတယ်။ [pi package မပါတဲ့ script](#install-without-the-pi-package) ကို သုံးခဲ့ရင် အဲဒီ script ကို ထပ် run ပါ။ ပရိုဂရမ်ကို ကိုယ်တိုင် ဒေါင်းလုဒ်လုပ်ခဲ့ရင် ဒါမှမဟုတ် build လုပ်ခဲ့ရင် အဲဒါကို ထပ်လုပ်ပါ။

အပ်ဒိတ်လုပ်ရင် pi-web ပြန်စတင်ပါတယ်။ ဒါကြောင့် pi-web စတင်ခဲ့တဲ့ လုပ်ဆောင်မှုတွေ ရပ်ပြီး ဖွင့်ထားတဲ့ [terminal](browser-terminal.md) တွေ ပိတ်သွားပါတယ်။ [Linux ပေါ်မှာတော့ ဒါတွေ ဆက်သွားပါတယ်](#on-linux-sessions-go-on-while-pi-web-restarts)။ ဆက်ရှင်တွေကိုယ်တိုင်ကတော့ ကျန်ရှိနေပါတယ်။ pi က နောက်ကွယ်မှာ စတင်ထားတဲ့ ပရိုဂရမ်တွေလည်း ရပ်သွားနိုင်ပါတယ်။ ခလုတ်မနှိပ်ခင် window က လုပ်ဆောင်မှုနဲ့ terminal ဘယ်နှခုရှိလဲ၊ သူသိတဲ့ background job ဘယ်နှခုရှိလဲ ပြောပြပါတယ်။ အဲဒီကြားထဲ လုပ်ဆောင်မှု ဒါမှမဟုတ် terminal အသစ် စတင်ရင် pi-web က ပြန်မစတင်ဘဲ ထပ်မေးပါတယ်။

macOS ဒါမှမဟုတ် Linux မှာ pi-web ကို ကိုယ်တိုင် စတင်ထားရင် အပ်ဒိတ်ပြီးနောက် သင် ပြန်မစတင်မချင်း ပိတ်နေနိုင်ပါတယ်။ window က သတိပေးပါလိမ့်မယ်။

**ဗားရှင်း** က တခြားစက်ပေါ်က ဆက်ရှင်ကို ကြည့်နေရင်တောင် သင်ဖွင့်ထားတဲ့ pi-web ကိုပဲ အမြဲ အပ်ဒိတ်လုပ်ပါတယ်။ စက်များစွာ ရှိရင် **ဆက်တင်များ → စက်များ** ကနေ အားလုံးကို အပ်ဒိတ်လုပ်ပါ။ [ဘယ်လို အလုပ်လုပ်သလဲ](machines.md#update-pi-web-on-your-machines) piremotecontrol ဝဘ်ဆိုက်နဲ့ ချိတ်ဆက်ထားတဲ့ ကွန်ပျူတာတွေကို [အဲဒီကနေလည်း အပ်ဒိတ်လုပ်နိုင်ပါတယ်](remote-access.md#update-pi-web-from-the-website)။

### Linux ပေါ်မှာ pi-web ပြန်စတင်နေချိန် ဆက်ရှင်တွေ ဆက်သွားပါတယ်

beta.64 ကစပြီး pi-web ပြန်စတင်တာ၊ အပ်ဒိတ်လုပ်တာ ဒါမှမဟုတ် crash ဖြစ်တာတွေအတွင်း ထုတ်နေဆဲ အဖြေ၊ tool call နဲ့ `!` command တွေ ဆက်လုပ်နေပြီး ဆက်ရှင်ရဲ့ background job တွေလည်း ဆက်သွားပါတယ်။ ပြီးရင် စာမျက်နှာက ဒါတွေကို ပြန်ပြပါတယ်။ ဒါအတွက် installer က set up လုပ်ပေးသလို systemd service အနေနဲ့ run နေတဲ့ pi-web လိုပါတယ်။ [terminal တွေလည်း ဒီအတိုင်းပါပဲ](browser-terminal.md#on-linux-shells-go-on-while-pi-web-restarts)။

- beta.64 ကို အပ်ဒိတ်လုပ်တဲ့ အကြိမ်မှာတော့ ဗားရှင်းအဟောင်းက လုပ်ဆောင်တာဖြစ်လို့ run နေတဲ့ ဆက်ရှင်တွေ ရပ်ပါဦးမယ်။ beta.63 မှာ ဖွင့်ထားတဲ့ terminal တွေက ဆက်သွားပါတယ်။
- အပ်ဒိတ်မလုပ်ခင် ပေါ်တဲ့ window က ရပ်သွားမယ့်အရာတွေကိုပဲ ဖော်ပြပါတယ်။
- `/pi-web stop` နဲ့ ဖယ်ရှားခြင်း (uninstall) က အားလုံးကို ရပ်ပါတယ်။ pi-web ၁၀ မိနစ်ကြာ ပြန်မရောက်လာရင်နဲ့ ကွန်ပျူတာ ပြန်စတင်ရင်လည်း အားလုံး ရပ်ပါတယ်။
- ဗားရှင်းအဟောင်းကို ကိုယ်တိုင် မထည့်သွင်းခင် `/pi-web stop` လို့ ရိုက်ပါ။ မဟုတ်ရင် pi နှစ်ခုက ဆက်ရှင်တစ်ခုတည်းပေါ်မှာ အလုပ်လုပ်မိနိုင်ပါတယ်။

macOS၊ Windows နဲ့ ကိုယ်တိုင် စတင်ထားတဲ့ pi-web မှာတော့ pi-web နဲ့အတူ အားလုံး ရပ်ပါတယ်။

### အလိုအလျောက် အပ်ဒိတ်လုပ်ရန်

pi-web က ညဘက်မှာ သူ့ဘာသာ အပ်ဒိတ်လုပ်ပါတယ်။ သင် မပိတ်မချင်း ဒါက **ဖွင့်** ထားပြီး ကွန်ပျူတာတစ်လုံးချင်းအတွက် သီးသန့်ပါ။ **ဆက်တင်များ → စက်များ → အလိုအလျောက် အပ်ဒိတ်လုပ်ရန်** ကနေ ဒါမှမဟုတ် `pi-web-ctl server auto-update off` နဲ့ ပိတ်နိုင်ပါတယ်။ တစ်ခါ ပိတ်ပြီးရင် ပိတ်လျက်ပဲ နေပါတယ်။

**ပထမဆုံး အပ်ဒိတ်မတိုင်ခင် သင့်ကို အသိပေးပါတယ်။** pi-web ထဲမှာ အသိပေးချက်တစ်ခုက တစ်ကြိမ် ပြောပြပြီး ပိတ်ဖို့ ခလုတ်လည်း ပါပါတယ်။ သင် အဲဒါကို မြင်ပြီး အနည်းဆုံး ၂၄ နာရီကြာမှ ပထမဆုံး အပ်ဒိတ် လုပ်ပါတယ်။ pi-web ကို ဘယ်သူမှ မဖွင့်တဲ့ ကွန်ပျူတာက သူ့ဘာသာ အပ်ဒိတ်မလုပ်ပါဘူး။

အောက်ပါ အချက်အားလုံး ကိုက်ညီမှသာ အပ်ဒိတ်လုပ်ပါတယ်။

- အဲဒီကွန်ပျူတာပေါ်မှာ အချိန်က 02:00 နဲ့ 05:00 ကြားဖြစ်ပြီး ကွန်ပျူတာ ဖွင့်ထားရပါမယ်။
- မိနစ် ၃၀ ကြာ ဘာမှ မ run ထားရပါဘူး။ ဆက်ရှင်၊ terminal၊ pi-web သိတဲ့ background job တစ်ခုမှ မရှိရပါဘူး။ မကြာခင် run ရမယ့် [အချိန်ဇယား](schedules.md) လည်း မရှိရပါဘူး။
- ဗားရှင်းအသစ် ထွက်တာ ၁၂ နာရီ ရှိပြီဖြစ်ရပါမယ်။ အဲဒီအချိန်အတွင်း ပျက်နေတာ တွေ့ရင် ကျွန်ုပ်တို့ ပြန်ရုပ်သိမ်းနိုင်ပါသေးတယ်။

နောက်တစ်ကြိမ် pi-web ကို ဖွင့်တဲ့အခါ အခု ဘယ်ဗားရှင်း ရောက်နေလဲ၊ ဒါမှမဟုတ် ဘာမှားသွားလဲ တစ်ကြိမ် ပြောပြပါတယ်။ ဗားရှင်းအသစ် မစတင်နိုင်ရင် အဟောင်း ပြန်ရောက်လာပြီး pi-web က အဲဒီဗားရှင်းကို သူ့ဘာသာ ထပ်မစမ်းတော့ပါဘူး။ ဥပမာ network မရှိလို့ ထည့်သွင်းမရရင် pi-web က အများဆုံး ညသုံးည စမ်းကြည့်ပါတယ်။ အကြိမ်တိုင်း ကွန်ပျူတာပေါ်မှာ တစ်ခုခု စ run နေရင်လည်း ဒီအတိုင်းပါပဲ။

Windows ပေါ်မှာ၊ pi-web ကို ကိုယ်တိုင် စတင်ထားရင်၊ pi ရဲ့ ဆက်တင်က pi-web ကို ဗားရှင်းတစ်ခုတည်းမှာ ထားရင်၊ ဒါမှမဟုတ် pi က npm မဟုတ်တဲ့ တခြား package manager သုံးရင် ဒါက အလုပ်မလုပ်ပါဘူး။ အဲဒီအခါ ခလုတ်က အကြောင်းရင်းကို ပြောပြပါတယ်။

## Login ဝင်ချိန်မှာ စတင်ခြင်း

installer က ဒါကို set up လုပ်ပေးပါတယ်။

| စနစ် | ဘယ်လို စတင်သလဲ |
|---|---|
| macOS | launchd, `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | systemd user service, `~/.config/systemd/user/pi-web.service` |
| Windows | registry ရဲ့ Run key ထဲက entry တစ်ခု၊ pi-web ကို window မပါဘဲ စတင်ပေးသည် |

macOS နဲ့ Linux မှာ crash ဖြစ်ပြီးနောက်လည်း ပြန်စတင်ပါတယ်။ Windows မှာတော့ ပြန်မစတင်ပါဘူး။ သုံးမျိုးလုံးမှာ pi-web run မနေရင် pi ဆက်ရှင်အသစ်က စတင်ပေးပါတယ်။

`/pi-web start`, `/pi-web stop` နဲ့ `/pi-web restart` က သုံးမျိုးလုံးမှာ အလုပ်လုပ်ပါတယ်။ ရပ်လိုက်ရင် နောက်တစ်ကြိမ် login ဝင်တဲ့အထိ ဒါမှမဟုတ် pi ကို ပြန်စတင်တဲ့အထိ pi-web ပိတ်နေပါတယ်။ Linux မှာ systemd ကိုလည်း သုံးနိုင်ပါတယ်။

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

Linux user service က သင် login ဝင်မှ စတင်ပါတယ်။ ဥပမာ server ပေါ်မှာလို boot တက်ကတည်းက pi-web run စေချင်ရင် သင့် service တွေကို login မဝင်ဘဲ run ခွင့်ပေးပါ။

```bash
sudo loginctl enable-linger $USER
```

## သင့်တခြားစက်များကို သုံးခြင်း

pi-web တစ်ခုက သင့်တခြားကွန်ပျူတာတွေပေါ်က pi ဆက်ရှင်တွေကို ပြပြီး ဆက်လုပ်နိုင်ပါတယ်။ ဒါအတွက် သီးသန့်စာမျက်နှာ ရှိပါတယ်: [စက်များစွာ](machines.md)။

## ဖယ်ရှားခြင်း (Uninstall)

terminal ထဲက pi မှာ ဒါကို ရိုက်ပါ။

```text
/pi-web uninstall
```

အရင် မေးပါတယ်။ ပြီးရင် pi-web၊ သူ စတင်ခဲ့တဲ့ လုပ်ဆောင်မှုတွေနဲ့ ဖွင့်ထားတဲ့ terminal တွေကို ရပ်ပြီး ပရိုဂရမ်၊ login ဝင်ချိန် စတင်မှုနဲ့ pi package ကို ဖယ်ရှားပါတယ်။ pi-web command တွေပါ ပျောက်သွားအောင် ပြီးရင် pi ကို ပြန်စတင်ပါ။

- beta.64 ကစပြီး ဒါကို pi-web ရဲ့ terminal ထဲမှာလည်း လုပ်နိုင်ပါတယ်။ အဲဒီ terminal က နောက်ဆုံးအဆင့်မှာ ပိတ်သွားပါတယ်။ Linux ပေါ်က beta.63 ဆိုရင် တခြား terminal ကို သုံးပါ။ အဲဒီမှာ ဖယ်ရှားခြင်းက တစ်ဝက်တင် ရပ်သွားပါတယ်။
- `pi remove` တစ်ခုတည်းဆိုရင် pi-web ဆက် run နေပါတယ်။ npm က package ရဲ့ ကိုယ်ပိုင် uninstall script ကို မ run တော့လို့ပါ။
- Tailscale သုံးခဲ့ရင် လိပ်စာကိုလည်း ဖယ်ရှားပါ: `tailscale serve --https=31415 off`။
- [piremotecontrol ဝဘ်ဆိုက်](remote-access.md#the-piremotecontrol-website) ကို သုံးခဲ့ရင် ဖယ်ရှားခြင်းက ဒီကွန်ပျူတာပေါ်က သူ့ key ကို ဖျက်ပါတယ်။ ဒီကွန်ပျူတာပေါ်က တခြား pi-web တစ်ခုက အဲဒီ key ကို သုံးနေနိုင်ရင် key ကျန်ရစ်ပြီး ဘယ်မှာရှိလဲ၊ ဘယ်လိုဖယ်ရှားရမလဲ uninstaller က ပြောပြပါတယ်။ ဝဘ်ဆိုက်ပေါ်ကနေလည်း **ဆက်တင်များ → စက်များ** မှာ ကွန်ပျူတာကို ဖယ်ရှားပါ။

### beta.48 သို့မဟုတ် ပိုဟောင်းတဲ့ ဗားရှင်း

ဒီဗားရှင်းတွေမှာ `/pi-web uninstall` မရှိပါဘူး။ သူတို့ရဲ့ uninstall script ကို ကိုယ်တိုင် run ပြီးမှ package ကို ဖယ်ရှားပါ။

macOS နှင့် Linux:

```bash
PI_WEB_INSTALL_DIR=~/.pi/agent/bin bash ~/.pi/agent/npm/node_modules/@ygncode/pi-web/uninstall.sh
pi remove npm:@ygncode/pi-web@beta
```

Windows၊ PowerShell ထဲမှာ:

```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\.pi\agent\npm\node_modules\@ygncode\pi-web\uninstall.ps1"
pi remove npm:@ygncode/pi-web@beta
```

### pi package မပါဘဲ ထည့်သွင်းထားရင်

macOS ဒါမှမဟုတ် Linux မှာ [pi package မပါဘဲ ထည့်သွင်းခဲ့](#install-without-the-pi-package) ရင် ဒါကို run ပါ။

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/uninstall.sh | bash
```

### သင့်ဒေတာ

ဘယ်အခြေအနေမှာမဆို သင့်ဒေတာ ကျန်ရှိနေပါတယ်: `~/.pi/agent/sessions` ထဲက ဆက်ရှင်တွေ၊ `~/.pi/agent/pi-web.sqlite` database နဲ့ `~/.config/pi-web/env` ထဲက တိုကင်။ မလိုချင်တော့ရင် ကိုယ်တိုင် ဖျက်ပါ။
