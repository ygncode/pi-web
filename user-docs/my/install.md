# ထည့်သွင်းခြင်းနှင့် အသုံးပြုခြင်း

## လုပ်ဆောင်ချက်များ

### အဝေးမှ ထိန်းချုပ်ခြင်း

- မည်သည့် session ကိုမဆို ဘရောက်ဇာမှ စာသား သို့မဟုတ် ပုံများ ပူးတွဲ၍ ဆက်လက်လုပ်ဆောင်နိုင်သည်
- ဖြေကြားနေဆဲ တုံ့ပြန်မှုကို နောက်ဆက်တွဲစာဖြင့် လမ်းကြောင်းပြောင်းနိုင်သည်၊ သို့မဟုတ် ပြီးဆုံးချိန်တွင် ပို့ရန် မက်ဆေ့ချ်များကို တန်းစီထားနိုင်သည်
- prompt template များနှင့် skill များအတွက် `/` palette၊ ပရောဂျက်အတွင်းရှိ ဖိုင်နှင့် ဖိုင်တွဲများအတွက် `@` အလိုအလျောက်ဖြည့်စွက်မှု
- မည်သည့် ပရောဂျက်လမ်းကြောင်းတွင်မဆို session အသစ်ကို web UI မှ တိုက်ရိုက် စတင်နိုင်သည်
- session တစ်ခုချင်းစီအတွက် ဘရောက်ဇာထဲတွင် model ပြောင်းခြင်းနှင့် thinking level ရွေးချယ်ခြင်း
- session တစ်ခုချင်းစီ၏ worker အခြေအနေ (အားလပ် / လုပ်ဆောင်နေ / အမှား) ကို ပြသပြီး crash ဖြစ်ပါက အလိုအလျောက် ပြန်လည်ကောင်းမွန်စေသည်
- session များစွာကို တစ်ပြိုင်နက် လုပ်ဆောင်နိုင်သည် — တစ်ခုတွင် အလုပ်စခိုင်းထားပြီး အခြားတစ်ခု၏ stream ကို ကြည့်နိုင်သည်
- prompt ကို အချိန်ဇယားအတိုင်း လုပ်ဆောင်ပေးသော အချိန်ဇယားများ (`/schedules`)၊ တစ်ကြိမ်လုပ်ဆောင်တိုင်း session အသစ်ဖြင့် လုပ်ဆောင်သည်
- session ဘေးတွင် အမြန်မေးခွန်းများ မေးရန် အပေါ်ထပ်ပေါ်နေသော btw ဘေးစကားပြောခန်းများ
- commit မလုပ်ရသေးသော git diff ကို သုံးသပ်ခြင်း၊ စာကြောင်းများတွင် မှတ်ချက်ပေးခြင်းနှင့် သုံးသပ်ချက်ကို pi ထံ ပို့ခြင်း
- LAN တွင် ဘေးကင်းစွာ ဖွင့်ပေးနိုင်ရန် `PI_WEB_TOKEN` — loopback မဟုတ်သော လိပ်စာကို အတိအလင်း bind လုပ်တိုင်း မူလသတ်မှတ်ချက်အရ လိုအပ်သည်

### Session များ ဖတ်ရှုခြင်း

- session များကို ပရောဂျက်အလိုက် ကြည့်ရှုခြင်း၊ အမည်ဖြင့် ရှာဖွေခြင်းနှင့် မက်ဆေ့ချ် tree တစ်ခုလုံးကို သွားလာကြည့်ရှုခြင်း
- ဘေးဘားမှ session များကို အမည်ပြောင်းခြင်း၊ session များ သို့မဟုတ် ပရောဂျက်တစ်ခုလုံးကို archive လုပ်ခြင်း သို့မဟုတ် ဖျက်ခြင်း
- အလိုအလျောက် session ခေါင်းစဉ်များ
- agent ရေးသားခဲ့သော ဖိုင်များနှင့် ပိုကြီးသော code block များအတွက် Artifacts တက်ဘ်၊ ထိုဘေးဘားထဲတွင်ပင် မှတ်စုများနှင့် annotation များ
- pi လုပ်ဆောင်နေစဉ် တိုက်ရိုက် တဖြည်းဖြည်း အပ်ဒိတ်ဖြစ်ခြင်း (fsnotify ဖြင့်၊ ကြန့်ကြာမှု ~ms)
- လက်ရှိလုပ်ဆောင်နေသော session များကို နောက်ဆုံးအထိ လိုက်ကြည့်ရန် Follow mode
- မက်ဆေ့ချ်တစ်ခုချင်းစီသို့ တိုက်ရိုက်လင့်ခ်များ
- session တစ်ခုချင်းစီ၏ token၊ ကုန်ကျစရိတ်နှင့် model အသုံးပြုမှု
- တုံ့ပြန်မှု အဆင်သင့်ဖြစ်ချိန်တွင် အသံ၊ ဘရောက်ဇာနှင့် (HTTPS မှတစ်ဆင့်) push အသိပေးချက်များ
- session ကို JSONL အဖြစ် ဒေါင်းလုဒ်လုပ်ခြင်း
- static snapshot များကို လျှို့ဝှက် GitHub Gist များအဖြစ် မျှဝေခြင်း
- session များဖွင့်ခြင်း၊ အဝေးမှဝင်ရန် QR၊ session ထပ်တူပြုခြင်းနှင့် ဆာဗာနှင့် ၎င်း၏ token ကို စီမံခြင်းတို့အတွက် `/web`၊ `/remote`၊ `/refresh` နှင့် `/pi-web` (`status`၊ `version`၊ `path`၊ `token`၊ `set-token`၊ `start`၊ `stop`၊ `restart`၊ `remote`၊ `update`) pi command များ
- session တစ်ခုက pi-web ကို သာမန်ဘာသာစကားဖြင့် ထိန်းချုပ်နိုင်ရန် `/skill:pi-web` (`pi-web-ctl`): session များ ဖန်တီးခြင်း၊ အမည်ပြောင်းခြင်းနှင့် မက်ဆေ့ချ်ပို့ခြင်း၊ ပရောဂျက်များ ထည့်ခြင်း၊ အချိန်ဇယားများ၊ ပရောဂျက် scratchpad နှင့် ဆက်တင်များကို စီမံခြင်း

## လိုအပ်ချက်များ

- [Go](https://go.dev) 1.25+ (source မှ build လုပ်ရန်အတွက်သာ)
- ဘရောက်ဇာမှ စကားပြောခြင်း/model ပြောင်းခြင်းအတွက် သင့် `PATH` ပေါ်တွင် `pi` ရှိရမည်
- မဖြစ်မနေမလိုအပ်: မျှဝေရန်အတွက် `gh`
- Windows တွင်: pi ၏ shell tool အတွက် bash shell လိုအပ်သည် — [Git for Windows](https://git-scm.com/download/win) ဖြင့် လုံလောက်သည် (pi ၏ Windows စာရွက်စာတမ်းများကို ကြည့်ပါ)

## ထည့်သွင်းခြင်း

### Pi package (အကြံပြုထားသည်)

```bash
pi install npm:@ygncode/pi-web@beta
```

ဤ command တစ်ခုတည်းက:
- npm pi package ကို pi ၏ package directory အောက်တွင် ထည့်သွင်းသည်
- package ၏ `postinstall` script (`install.sh`၊ Windows တွင် `install.ps1`) ကို လုပ်ဆောင်သည်
- သင့် package ဗားရှင်းနှင့် platform တို့နှင့် ကိုက်ညီသော pi-web binary ကို GitHub Releases မှ ဒေါင်းလုဒ်လုပ်သည်
- ၎င်းကို `~/.pi/agent/bin/pi-web` (Windows တွင် `pi-web.exe`) သို့ ထည့်သွင်းသည်
- login ဝင်ချိန်တွင် အလိုအလျောက်စတင်ရန် သတ်မှတ်ပေးသည် (macOS တွင် launchd၊ Linux တွင် systemd၊ Windows တွင် Run-key launcher)
- `/web`၊ `/remote`၊ `/refresh` နှင့် `/pi-web` pi command များကို မှတ်ပုံတင်သည် (`token` နှင့် `set-token` အပါအဝင် ၎င်း၏ subcommand များကို ကြည့်ရန် `/pi-web help` ကို run ပါ)

Session များကို အလိုအလျောက် ခေါင်းစဉ်တပ်ခြင်းသည် (extension တွင်မဟုတ်ဘဲ) pi-web ထဲတွင် ပါဝင်ပြီးဖြစ်ကာ `/settings` စာမျက်နှာတွင် ပြင်ဆင်သတ်မှတ်နိုင်သည်။ မူလအတိုင်း ဖွင့်ထားသည်- pi-web သည် အခမဲ့ ပါဝင်ပြီးသား စကားလုံးအခြေပြု heuristic (AI မသုံးပါ) ဖြင့် session များကို အလိုအလျောက် အမည်ပေးပြီး မက်ဆေ့ချ်အသစ်တိုင်းတွင် ခေါင်းစဉ်ပြန်တပ်သည်။ session တစ်ခုလျှင် တစ်ကြိမ်သာ ခေါင်းစဉ်တပ်ရန် ပြောင်းနိုင်ပြီး၊ heuristic အစား ပိုကောင်းသော ခေါင်းစဉ်များ ရေးပေးရန် model တစ်ခုကိုလည်း ရွေးချယ်နိုင်သည်။

Linux တွင် အလိုအလျောက်စတင်ခြင်းကို `~/.config/systemd/user/pi-web.service` ရှိ user systemd service အဖြစ် သတ်မှတ်ထားသည်။ installer သည် ၎င်း၏ `ExecStart` ကို အမှန်တကယ် ထည့်သွင်းထားသော binary လမ်းကြောင်းသို့ ပြင်ရေးပေးသည်။ လုပ်ဆောင်ချိန်တွင် Tailscale ရရှိနိုင်ပါက pi-web သည် localhost ဆာဗာကို Tailscale Serve HTTPS ဖြင့် ထုတ်လွှင့်ပေးသည်။ user systemd မရရှိနိုင်ပါက `~/.pi/agent/bin/pi-web -o` ဖြင့် ကိုယ်တိုင် run ပါ။

ပရောဂျက်တစ်ခုအတွက်သာ ထည့်သွင်းရန် (`.pi/settings.json` မှတစ်ဆင့် သင့်အဖွဲ့နှင့် မျှဝေသည်):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

ထို့နောက် pi ကို ပြန်လည်စတင်ပါ (သို့မဟုတ် `/reload` ကို run ပါ)၊ ပြီးလျှင် `/web`၊ `/pi-web`၊ `/remote`၊ `/refresh` တို့ကို အသုံးပြုပါ။ သင့် access token ကို `/pi-web token` နှင့် `/pi-web set-token` ဖြင့် စီမံပါ။

`@ygncode/pi-web` ကို အမည်ပြောင်းစဉ် npm သည် `ENOTEMPTY` ဖြင့် ရပ်သွားပါက npm ၏ ကျန်ရစ်နေသော ဝှက်ထားသည့် backup directory များကို ဖယ်ရှားပြီး beta channel ကို ပြန်လည်ထည့်သွင်းပါ:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### အမြန်ထည့်သွင်းခြင်း (build tool များ မလိုပါ)

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

၎င်းသည် နောက်ဆုံးထွက် pi-web binary ကို ဒေါင်းလုဒ်လုပ်ပြီး `/usr/local/bin` (Windows တွင် `~/.pi/agent/bin`) သို့ ထည့်သွင်းကာ login ဝင်ချိန်တွင် အလိုအလျောက်စတင်ရန် သတ်မှတ်ပေးသည်။ Go၊ Node သို့မဟုတ် pi မလိုအပ်ပါ။

### Binary ဒေါင်းလုဒ်လုပ်ခြင်း

ကြိုတင် build လုပ်ထားသော binary များကို [GitHub Release](https://github.com/ygncode/pi-web/releases) တစ်ခုချင်းစီတွင် ပူးတွဲထားသည်။

```bash
# macOS (Apple Silicon)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-darwin-arm64
chmod +x pi-web

# macOS (Intel)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-darwin-amd64
chmod +x pi-web

# Linux (amd64)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-linux-amd64
chmod +x pi-web

# Linux (arm64)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-linux-arm64
chmod +x pi-web
```

```powershell
# Windows (x64)
irm -OutFile pi-web.exe https://github.com/ygncode/pi-web/releases/latest/download/pi-web-windows-amd64.exe

# Windows (ARM64)
irm -OutFile pi-web.exe https://github.com/ygncode/pi-web/releases/latest/download/pi-web-windows-arm64.exe
```

ထို့နောက် ၎င်းကို သင့် PATH သို့ ရွှေ့ပါ:

```bash
cp pi-web ~/.pi/agent/bin/
# or system-wide:
sudo cp pi-web /usr/local/bin/
```

### Source မှ build လုပ်ခြင်း

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build   # builds the Vite bundle, then embeds it into the Go binary

# optional: put it on PATH
cp pi-web ~/.pi/agent/bin/
```

frontend bundle ကို `web/assets_embed.go` က embed လုပ်ထားသောကြောင့် `go build` အတွက်
`web/dist` ကြိုတင်ရှိနေရန် လိုအပ်သည်။ `make build` သည် အဆင့်နှစ်ဆင့်လုံးကို အစဉ်လိုက် လုပ်ဆောင်ပေးသည်။ ကိုယ်တိုင် build လုပ်ပါက
`go build ./cmd/pi-web` မတိုင်မီ `npm --prefix web install && npm --prefix web run build` ကို
run ပါ။

### ထည့်သွင်းထားသော instance နှင့်အတူ develop လုပ်ခြင်း

ထည့်သွင်းထားသော instance ကို port `31415` တွင် ဆက်လက် run ထားပြီး source
checkout ကို development mode ဖြင့် စတင်ပါ:

```bash
make dev
```

`http://127.0.0.1:31416` ကို ဖွင့်ပါ။ `make dev` သည် အတွင်းပိုင်းသုံး `PI_WEB_DEV=1`
development environment ကို သတ်မှတ်ပေးသောကြောင့် source checkout သည် session များ၊ ဆက်တင်များနှင့်
SQLite ဒေတာကို ထည့်သွင်းထားသော instance နှင့် မျှဝေသုံးစွဲပြီး development အတွက် runtime lock နှင့် state ဖိုင်ကိုမူ
သီးခြားထားရှိသည်။ ပုံမှန်ထည့်သွင်းထားသော instance များနှင့် ကိုယ်တိုင်စတင်ထားသော instance များမှာ
မပြောင်းလဲဘဲ မူလ instance တစ်ခုတည်းသာ run သည့် အပြုအမူကို ဆက်လက်ထိန်းထားသည်။

အလိုအလျောက်အလုပ်များ ထပ်နေခြင်းကို ကာကွယ်ရန် development mode သည်
အချိန်ဇယား loop၊ chat တန်းစီ ပို့ပေးသည့်အပိုင်း၊ အလိုအလျောက်ခေါင်းစဉ်တပ်ခြင်း သို့မဟုတ် push အသိပေးချက်များကို မလုပ်ဆောင်ပါ။ development UI မှတစ်ဆင့်
တိုက်ရိုက်ပြုလုပ်သော တောင်းဆိုမှုများမှာ ဆက်လက်အလုပ်လုပ်သည်။ chat session တစ်ခုတည်းကို
instance နှစ်ခုလုံးမှ တစ်ပြိုင်နက် မထိန်းချုပ်ပါနှင့်၊ process တစ်ခုစီတွင် ကိုယ်ပိုင် RPC worker
manager ရှိသည်။

`make dev` သည် Go hot reload အတွက် [Air](https://github.com/air-verse/air) လိုအပ်သည်:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` သည် development အတွက် အတွင်းပိုင်းယန္တရားသာဖြစ်ပြီး production တွင် instance များစွာ run ရန်
ပံ့ပိုးထားသော mode မဟုတ်ပါ။

## ဖယ်ရှားခြင်း

```bash
pi remove npm:@ygncode/pi-web@beta
```

၎င်းသည် package ၏ `preuninstall` script (`uninstall.sh`၊ Windows တွင် `uninstall.ps1`)
ကို လုပ်ဆောင်ပြီး run နေသော instance ကို ရပ်ကာ အောက်ပါတို့ကို ဖယ်ရှားသည်:

- pi-web binary (`~/.pi/agent/bin/pi-web`၊ သို့မဟုတ် သီးသန့်ထည့်သွင်းမှုများအတွက် `/usr/local/bin/pi-web`)
- ဗားရှင်းဖိုင် (`~/.pi/agent/pi-web-version`)
- runtime state ဖိုင် (`~/.pi/agent/pi-web/pi-web-state.json`)
- အလိုအလျောက်စတင်ခြင်း config (macOS တွင် launchd plist၊ Linux တွင် systemd user service၊ Windows တွင် Run-key entry နှင့် launcher script များ)

နောက်မှ ပြန်လည်ထည့်သွင်းပါက ရပ်ခဲ့သည့်နေရာမှ ဆက်နိုင်ရန် သင့်ဒေတာကို ထိန်းသိမ်းထားသည်:
`~/.pi/agent/pi-web.sqlite`၊ `~/.pi/agent/sessions/` အောက်ရှိ သင့် session ဖိုင်များနှင့်
`~/.config/pi-web/env` (`PI_WEB_TOKEN` အပါအဝင်)။ အားလုံးကို အစမှ ပြန်စလိုပါက ၎င်းတို့ကို ကိုယ်တိုင် ဖယ်ရှားပါ။

## အသုံးပြုခြင်း

```bash
# Start on the default port (31415)
pi-web

# Start and open a browser
pi-web -o

# Custom port
pi-web -p 8080

# Override bind host (loopback is unauthenticated by default)
pi-web --host 127.0.0.1

# Non-loopback bind requires a token — pi-web refuses to start otherwise
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web --host 192.168.1.50
```

မူလအတိုင်း pi-web သည် `127.0.0.1` သို့ bind လုပ်သည်။ Tailscale သည် MagicDNS ဖြင့် run နေပြီး **`PI_WEB_TOKEN` ကိုလည်း သတ်မှတ်ထားပါက** pi-web သည် `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` ကိုပါ run ပြီး HTTPS tailnet URL ကို ထုတ်ပြသည်။ token မရှိပါက pi-web သည် loopback တွင်သာ ရှိနေပြီး Tailscale Serve ကို ကျော်သွားသောကြောင့် tailnet ရှိ အခြားစက်များသည် အထောက်အထားမပြဘဲ agent ထံ မရောက်နိုင်ပါ။ loopback မဟုတ်သော လိပ်စာကို အတိအလင်း bind လုပ်တိုင်းတွင်လည်း `PI_WEB_TOKEN` သတ်မှတ်ထားရန် လိုအပ်သည်။ စက်တွင်း စမ်းသပ်ရန်အတွက် ၎င်းကို ကျော်လိုပါက `--insecure` ကို ထည့်ပါ။

## အဝေးမှ ဝင်ရောက်ခြင်း

pi-web ကို စက်တွင်း၌သာ listen လုပ်ထားစေပြီး tailnet ပေါ်ရှိ သင့်ဖုန်း သို့မဟုတ် လက်ပ်တော့မှ ထုတ်ပြထားသော Tailscale HTTPS URL ကို အသုံးပြုပါ။

macOS တွင် Tailscale ကို ကိုယ်တိုင် ထည့်သွင်းဖွင့်ပြီး administrator ခွင့်ပြုချက်တောင်းခံမှုကို လက်ခံကာ sign in ဝင်ပါ။ ထို့နောက် `/pi-web restart` ကို run ပြီး `/remote` ကို ဆက် run ပါ။

Linux တွင် pi-web ကို မထည့်သွင်း/မ run မီ သင့် user ကို Tailscale စီမံခွင့်ပေးပါ၊ သို့မဟုတ်ပါက `tailscale serve` သည် sudo လိုအပ်နိုင်ပြီး အလိုအလျောက်စတင်ခြင်း မအောင်မြင်နိုင်ပါ:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> မူလအတိုင်း `PI_WEB_TOKEN` ကို သတ်မှတ်မထားပါက pi-web သည် loopback မဟုတ်သော လိပ်စာသို့ bind လုပ်ရန် ငြင်းဆိုသည် — သို့မဟုတ်ပါက bind လုပ်ထားသော လိပ်စာကို ရောက်နိုင်သူတိုင်း session များကို ကြည့်နိုင်ပြီး pi ထံ ညွှန်ကြားချက်များ ပို့နိုင်မည်ဖြစ်သည်။ local network စမ်းသပ်မှုအတွက် ဤအကာအကွယ်ကို ကျော်လိုပါက `--insecure` ကို ထည့်ပါ။ **Tailscale တွင်ဖြစ်စေ၊ သင့်စက်ပြင်ပမှ ရောက်နိုင်သော မည်သည့်လိပ်စာတွင်ဖြစ်စေ `--insecure` ကို မသုံးပါနှင့်။**
>
> Client များသည် token ကို `Authorization: Bearer <token>` header၊ `X-Pi-Token` header တို့ဖြင့် သို့မဟုတ် `?token=<token>` (သို့မဟုတ် login တောင်းခံမှု) ဖြင့် တစ်ကြိမ် ပေးပို့နိုင်သည်။ token သည် query string မှတစ်ဆင့် ရောက်လာပါက pi-web သည် `pi_token` cookie ကို သတ်မှတ်ပြီး token ဖယ်ထားသော တူညီသည့် URL သို့ ပြန်ညွှန်းပေးသောကြောင့် လိပ်စာဘား သို့မဟုတ် ဘရောက်ဇာမှတ်တမ်းတွင် မကျန်ရစ်ပါ။ script များနှင့် အလိုအလျောက်လုပ်ဆောင်မှုများအတွက် header ပုံစံကို ဦးစားပေးသုံးပါ။

## သင့်အခြားစက်များကို အသုံးပြုခြင်း

pi-web တစ်ခုတည်းဖြင့် သင့်အခြားစက်များ (ဥပမာ desktop နှင့် အိမ်သုံးဆာဗာ) ပေါ်ရှိ pi session များကို ပြသပြီး ဆက်လက်လုပ်ဆောင်နိုင်သည်။ စက်တစ်လုံးတွင် pi-web ကို ဖွင့်လိုက်ပါက ၎င်းသည် အခြားစက်များသို့ Tailscale မှတစ်ဆင့် ချိတ်ဆက်သည်။ စက်တစ်လုံးစီသည် ကိုယ်ပိုင် session များ၊ repo များ၊ tool များနှင့် model login ကို ဆက်လက်ထားရှိသည်။

> **လုံခြုံရေး:** ဤ pi-web ကို အသုံးပြုနိုင်သူတိုင်းသည် ၎င်းတွင် သင်ထည့်ထားသော စက်တိုင်းပေါ်တွင် command များ run နိုင်သည်။ သင်ပိုင်ဆိုင်သော စက်များကိုသာ ထည့်ပါ၊ token နှစ်ခုလုံးကို လျှို့ဝှက်ထားပါ၊ ထို့ပြင် စက်များကိုယ်တိုင်ကဲ့သို့ပင် သင်ယုံကြည်ရသော pi-web တွင်သာ ၎င်းတို့ကို ထည့်ပါ။ ဝင်ရောက်ခွင့်သည် တစ်ဖက်သတ်ဖြစ်သည်- သင်ထည့်လိုက်သော စက်သည် ဤစက်ကို အသုံးမပြုနိုင်ပါ။

**သင်ထည့်လိုသော စက်တစ်လုံးစီတွင်:**

1. pi ကို ထည့်သွင်းပြီး model provider တစ်ခုသို့ login ဝင်ပါ။
2. Tailscale ကို ထည့်သွင်းပြီး တူညီသော tailnet သို့ ဝင်ပါ။
3. pi-web ကို ထည့်သွင်းပါ။ **ဆက်တင်များ → စက်များ** ပါဝင်သော ဗားရှင်း ဖြစ်ရမည်။
4. pi အတွင်းမှ `/pi-web status` ဖြင့် ၎င်း၏ URL ကိုလည်းကောင်း၊ `/pi-web token` ဖြင့် ၎င်း၏ token ကိုလည်းကောင်း ရှာပါ။ `remote:` URL ကို သုံးပြီး `?token=` နှင့် ၎င်းနောက်ရှိ အရာအားလုံးကို ချန်ထားခဲ့ပါ။ `https://machine.tailnet.ts.net:31415` ကဲ့သို့ ဖြစ်သင့်သည်။

**သင် pi-web ဖွင့်သည့် စက်တွင်:**

1. ဤစက်တွင်လည်း token ရှိကြောင်း သေချာပါစေ။ token မရှိပါက pi-web သည် စက်များထည့်ရန် ငြင်းဆိုသည်။ `/pi-web token` တွင် token မပြပါက `/pi-web set-token <token>` ဖြင့် သတ်မှတ်ပြီး `/pi-web restart` ကို run ပါ။ ပြန်လည်စတင်ခြင်းသည် လုပ်ဆောင်နေသော session များကို ရပ်တန့်စေသည်။
2. **ဆက်တင်များ → စက်များ** ကို ဖွင့်ပြီး **စက်ထည့်ရန်** ကို ရွေးပါ။
3. Tailscale URL နှင့် အခြားစက်၏ token ကို ထည့်ပါ၊ **ချိတ်ဆက်မှု စမ်းသပ်ရန်** ကို ရွေးပါ၊ ထို့နောက် သိမ်းဆည်းပါ။

ယခုအခါ header တွင် လက်ရှိစက်၏ အမည်ပါသော ခလုတ်တစ်ခု ရှိလာပြီဖြစ်သည်။ စာမျက်နှာပေါ်ရှိ အရာအားလုံးသည် ထိုစက်နှင့် သက်ဆိုင်သည်- ပရောဂျက်များ၊ session များ၊ ဖိုင်များ၊ git၊ အချိန်ဇယားများ၊ မှတ်စုများ၊ model များနှင့် MCP ဆာဗာများ။ သင့် theme၊ ဖောင့်များ၊ ဘာသာစကားနှင့် အသံများမှာ စက်အားလုံးတွင် အတူတူပင်ဖြစ်သည်။ မတူညီသော စက်များကို မတူညီသော တက်ဘ်များတွင် ဖွင့်ထားနိုင်သည်။ session တက်ဘ်များစွာကို တစ်ပြိုင်နက် ဖွင့်ထားရန် Tailscale HTTPS URL ကို သုံးပါ- `http://127.0.0.1` ဖြင့်ဆိုပါက တတိယမြောက်တက်ဘ်သည် load ဖြစ်ခြင်း ရပ်သွားနိုင်သည်။

| အခြေအနေ | လုပ်ဆောင်ရန် |
|---|---|
| အဆင်သင့် | ဘာမျှလုပ်ရန်မလိုပါ |
| အော့ဖ်လိုင်း | စက်ဖွင့်ထားကြောင်း၊ Tailscale သို့ ချိတ်ဆက်ထားကြောင်းနှင့် pi-web run နေကြောင်း စစ်ဆေးပါ |
| Token ကို ငြင်းပယ်ခဲ့သည် | ၎င်း၏ token ပြောင်းသွားပြီဖြစ်သည်။ စက်ကို တည်းဖြတ်ပြီး token အသစ်ကို ထည့်ပါ |
| pi-web အပ်ဒိတ် လိုအပ်သည် | ထိုစက်ပေါ်ရှိ pi-web ကို အပ်ဒိတ်လုပ်ပါ |
| pi တွင် အသုံးပြုနိုင်သော model မရှိပါ | ထိုစက်ပေါ်ရှိ pi တွင် model provider တစ်ခုသို့ login ဝင်ပါ |

စက်တစ်လုံးကို ဖယ်ရှားခြင်းသည် ၎င်းကို စာရင်းမှသာ ဖယ်ထုတ်ခြင်းဖြစ်ပြီး ၎င်း၏ session များမှာ မူလနေရာတွင်ပင် ရှိနေသည်။ ဝင်ရောက်ခွင့်ကို ရုပ်သိမ်းရန် (ဥပမာ လက်ပ်တော့ ပျောက်ဆုံးပြီးနောက်) ၎င်းတွင် ထည့်ထားခဲ့သော စက်များပေါ်ရှိ `PI_WEB_TOKEN` ကို ပြောင်းပြီး ထိုစက်တစ်လုံးစီတွင် pi-web ကို ပြန်လည်စတင်ပါ။

သင်ထည့်သော token များကို `~/.pi/agent/pi-web/machines.json` တွင် သိမ်းဆည်းထားပြီး သင့် user သာ ဖတ်နိုင်သည်။

## ဘရောက်ဇာမှ စကားပြောခြင်း

session စာမျက်နှာကို ဖွင့်ပြီး ထို session ကိုပင် ဆက်လက်လုပ်ဆောင်ရန် အောက်ခြေရှိ စာရေးကွက်ကို အသုံးပြုပါ။

- `Enter` သည် ပို့ပြီး `Shift+Enter` သည် စာကြောင်းအသစ် ထည့်သည်
- ပုံများကို စာရေးကွက်ထဲသို့ တိုက်ရိုက် paste လုပ်ပါ၊ သို့မဟုတ် ပူးတွဲရန်ခလုတ်ဖြင့် ရွေးပါ
- model ရွေးချယ်ကိရိယာနှင့် thinking level ရွေးချယ်ကိရိယာတို့သည် စာရေးကွက်၏ toolbar တွင် ရှိသည် — ပြောင်းလဲမှုများသည် နောက်ကွယ်ရှိ pi worker တွင် ချက်ချင်း သက်ရောက်သည်
- pi အလုပ်လုပ်နေစဉ် `Enter` သည် လုပ်ဆောင်မှုပြီးဆုံးသည်အထိ မက်ဆေ့ချ်ကို တန်းစီထားပြီး `Ctrl+Enter` (သို့မဟုတ် `⌘Enter`) သည် လက်ရှိတုံ့ပြန်မှုကို လမ်းကြောင်းပြောင်းပေးသည်။ ဖုန်းတွင် လမ်းကြောင်းပြောင်းရန် မက်ဆေ့ချ်ကို တန်းစီပြီး ၎င်း၏အတန်းရှိ မြှားကို နှိပ်ပါ။ ရပ်ရန်ခလုတ်သည် လုပ်ဆောင်မှုကို ပယ်ဖျက်သည်
- prompt template များနှင့် skill များအတွက် မက်ဆေ့ချ်အစတွင် `/` ကို ရိုက်ပါ၊ ဖိုင် သို့မဟုတ် ဖိုင်တွဲလမ်းကြောင်းအတွက် မည်သည့်နေရာတွင်မဆို `@` ကို ရိုက်ပါ
- လက်ရှိအသုံးပြုနေသော session တစ်ခုစီသည် သီးသန့် `pi --mode rpc` worker ကို ရရှိသောကြောင့် မတူညီသော session များသည် တစ်ခုနှင့်တစ်ခု မပိတ်ဆို့ပါ

## Session များ မျှဝေခြင်း

session စာမျက်နှာရှိ session လုပ်ဆောင်ချက်မီနူးကို ဖွင့်ပြီး လျှို့ဝှက် GitHub Gist ဖန်တီးရန် **မျှဝေရန်** ကို ရွေးပါ။

လိုအပ်ချက်များ:
- `gh` ထည့်သွင်းထားရမည်
- `gh auth login` ပြီးမြောက်ထားရမည်

မျှဝေပြီးပါက အောက်ပါတို့ကို ရရှိသည်:
- လျှို့ဝှက် gist URL
- `https://pi.dev/session/#<gistId>` ရှိ အစမ်းကြည့် URL

မျှဝေထားသော gist များသည် snapshot များဖြစ်ပြီး တိုက်ရိုက် အပ်ဒိတ်မဖြစ်ပါ။

## Login ဝင်ချိန်တွင် အလိုအလျောက်စတင်ခြင်း

### macOS

```bash
cp init/com.pi-web.plist ~/Library/LaunchAgents/
launchctl load ~/Library/LaunchAgents/com.pi-web.plist
```

### Linux (systemd)

```bash
# Install the systemd user service
mkdir -p ~/.config/systemd/user
cp init/pi-web.service ~/.config/systemd/user/

# Optional: set your PI_WEB_TOKEN for non-loopback binds
# (or use /pi-web set-token <token> from inside pi)
mkdir -p ~/.config/pi-web
echo 'PI_WEB_TOKEN=your-token-here' > ~/.config/pi-web/env

# Enable and start
systemctl --user daemon-reload
systemctl --user enable --now pi-web.service

# Check status
systemctl --user status pi-web.service

# View logs
journalctl --user -u pi-web.service -f
```

> service ကို စက်ဖွင့်ချိန် (login မဝင်မီ) တွင် စတင်စေလိုပါက system service ကို အစားထိုးသုံးပါ:
> `init/pi-web.service` ကို `/etc/systemd/system/` သို့ ကူးယူပြီး `sudo systemctl` ကို အသုံးပြုပါ။

### Windows

installer သည် admin ခွင့်ပြုချက် မလိုဘဲ ၎င်းကို အလိုအလျောက် သတ်မှတ်ပေးသည်-
`HKCU\Software\Microsoft\Windows\CurrentVersion\Run` အောက်ရှိ `pi-web` entry သည်
login ဝင်ချိန်တွင် `~/.config/pi-web/pi-web-start.vbs` ကို စတင်ပေးပြီး ၎င်းက
`~/.config/pi-web/env` (`PI_WEB_TOKEN`၊ `PATH`၊ ...) ကို load လုပ်ပြီးနောက် binary ကို
ဝှက်ထားသောပုံစံဖြင့် (console window မပါဘဲ) စတင်ပေးသည်။

ကိုယ်တိုင် စီမံရန်:

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Windows တွင် service ကို စောင့်ကြည့်ထိန်းသိမ်းပေးသည့် စနစ် မရှိပါ- pi-web crash ဖြစ်ပါက
နောက်တစ်ကြိမ် login ဝင်သည်အထိ ရပ်နေမည်ဖြစ်သည် (အခြား platform များတွင် launchd/systemd က
အလိုအလျောက် ပြန်လည်စတင်ပေးသည်)။
