# ထည့်သွင်းခြင်းနှင့် အသုံးပြုခြင်း

## လုပ်ဆောင်ချက်များ

### အဝေးမှ ထိန်းချုပ်ခြင်း

- မည်သည့် session ကိုမဆို browser မှ စာသား သို့မဟုတ် ပုံများ ပူးတွဲ၍ ဆက်လက်လုပ်ဆောင်နိုင်သည်
- လုပ်ဆောင်နေဆဲ တုံ့ပြန်မှုကို နောက်ဆက်တွဲ မက်ဆေ့ချ်ဖြင့် လမ်းကြောင်းပြောင်းပေးနိုင်သည်၊ သို့မဟုတ် ပြီးဆုံးချိန်တွင် ပို့ရန် မက်ဆေ့ချ်များကို တန်းစီထားနိုင်သည်
- prompt template များနှင့် skill များအတွက် `/` palette၊ ပရောဂျက်အတွင်းရှိ ဖိုင်နှင့် ဖိုဒါများအတွက် `@` autocomplete
- မည်သည့် ပရောဂျက် path အတွက်မဆို session အသစ်ကို web UI မှ တိုက်ရိုက် စတင်နိုင်သည်
- session တစ်ခုချင်းစီအလိုက် browser ထဲမှာပင် model ပြောင်းခြင်းနှင့် thinking level ရွေးချယ်ခြင်း
- session တစ်ခုချင်းစီ၏ worker အခြေအနေ (idle / running / error) ကို ပြသပြီး crash ဖြစ်ပါက အလိုအလျောက် ပြန်လည်ကောင်းမွန်စေသည်
- session အများအပြားကို တစ်ပြိုင်နက် လုပ်ဆောင်နိုင်သည် — တစ်ခုတွင် အလုပ်စခိုင်းထားပြီး အခြားတစ်ခု၏ stream ကို ကြည့်နိုင်သည်
- အချိန်ဇယားအတိုင်း prompt ကို လုပ်ဆောင်ပေးသော schedule များ (`/schedules`)၊ လုပ်ဆောင်မှုတိုင်းကို session အသစ်တွင် ပြုလုပ်သည်
- session ဘေးတွင် အမြန်မေးခွန်းများ မေးရန် floating btw side chat များ
- commit မလုပ်ရသေးသော git diff ကို ပြန်လည်သုံးသပ်ပြီး စာကြောင်းများတွင် မှတ်ချက်ပေးကာ သုံးသပ်ချက်ကို pi ထံ ပို့နိုင်သည်
- LAN တွင် ဘေးကင်းစွာ ဖွင့်ပေးရန် `PI_WEB_TOKEN` — loopback မဟုတ်သော လိပ်စာကို အတိအလင်း bind လုပ်တိုင်း ပုံသေအားဖြင့် လိုအပ်သည်

### Session များ ဖတ်ရှုခြင်း

- session များကို ပရောဂျက်အလိုက် ကြည့်ရှုခြင်း၊ အမည်ဖြင့် ရှာဖွေခြင်းနှင့် message tree တစ်ခုလုံးကို လှည့်လည်ကြည့်ရှုခြင်း
- sidebar မှ session များကို အမည်ပြောင်းနိုင်ပြီး session များ သို့မဟုတ် ပရောဂျက်တစ်ခုလုံးကို archive လုပ်ခြင်း၊ ဖျက်ခြင်း ပြုလုပ်နိုင်သည်
- အလိုအလျောက် session ခေါင်းစဉ်များ
- agent ရေးသားခဲ့သော ဖိုင်များနှင့် ပိုကြီးသော code block များအတွက် Artifacts tab၊ မှတ်စုများနှင့် annotation များလည်း ထို sidebar ထဲမှာပင် ရှိသည်
- pi လုပ်ဆောင်နေစဉ်မှာပင် တိုက်ရိုက် အဆင့်လိုက် အပ်ဒိတ်များ (fsnotify မှတစ်ဆင့်၊ ~ms latency)
- လုပ်ဆောင်နေသော session များကို နောက်ဆုံးအထိ လိုက်ကြည့်ရန် Follow mode
- မက်ဆေ့ချ်တစ်ခုချင်းစီသို့ deep link များ
- session တစ်ခုချင်းစီအလိုက် token၊ ကုန်ကျစရိတ်နှင့် model အသုံးပြုမှု
- တုံ့ပြန်မှု အဆင်သင့်ဖြစ်ချိန်တွင် အသံ၊ browser နှင့် (HTTPS မှတစ်ဆင့်) push အသိပေးချက်များ
- session ကို JSONL အဖြစ် ဒေါင်းလုဒ်လုပ်နိုင်သည်
- session များဖွင့်ရန်၊ အဝေးမှ ဝင်ရောက်ရန် QR ရယူရန်၊ session sync လုပ်ရန်နှင့် server နှင့် ၎င်း၏ token ကို စီမံရန် `/web`၊ `/remote`၊ `/refresh` နှင့် `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) pi command များ
- session တစ်ခုက pi-web ကို သဘာဝဘာသာစကားဖြင့် ထိန်းချုပ်နိုင်ရန် `/skill:pi-web` (`pi-web-ctl`) — session များ ဖန်တီးခြင်း၊ အမည်ပြောင်းခြင်း၊ မက်ဆေ့ချ်ပို့ခြင်း၊ ပရောဂျက်များ ထည့်ခြင်းနှင့် schedule များ၊ ပရောဂျက် scratchpad၊ ဆက်တင်များကို စီမံခြင်း

## လိုအပ်ချက်များ

- [Go](https://go.dev) 1.25+ (source မှ build လုပ်ရန်အတွက်သာ)
- browser chat နှင့် model ပြောင်းခြင်းအတွက် သင့် `PATH` ပေါ်တွင် `pi` ရှိရမည်
- မဖြစ်မနေ မဟုတ်ပါ- pull request များကို ပြသရန်နှင့် ဖွင့်ရန် `gh`
- Windows တွင်- pi ၏ shell tool အတွက် bash shell လိုအပ်သည် — [Git for Windows](https://git-scm.com/download/win) ဖြင့် လုံလောက်သည် (pi ၏ Windows docs ကို ကြည့်ပါ)

## ထည့်သွင်းခြင်း

### Pi package (အကြံပြုထားသည်)

```bash
pi install npm:@ygncode/pi-web@beta
```

ဤ command တစ်ခုတည်းက-
- npm pi package ကို pi ၏ package directory အောက်တွင် ထည့်သွင်းသည်
- package ၏ `postinstall` script ကို run သည် (`install.sh`၊ Windows တွင် `install.ps1`)
- သင့် package ဗားရှင်းနှင့် platform အတွက် ကိုက်ညီသော pi-web binary ကို GitHub Releases မှ ဒေါင်းလုဒ်လုပ်သည်
- ၎င်းကို `~/.pi/agent/bin/pi-web` တွင် ထည့်သွင်းသည် (Windows တွင် `pi-web.exe`)
- login ဝင်ချိန်တွင် အလိုအလျောက် စတင်ရန် သတ်မှတ်ပေးသည် (macOS တွင် launchd၊ Linux တွင် systemd၊ Windows တွင် Run-key launcher)
- `/web`၊ `/remote`၊ `/refresh` နှင့် `/pi-web` pi command များကို မှတ်ပုံတင်ပေးသည် (`token` နှင့် `set-token` အပါအဝင် subcommand များကို ကြည့်ရန် `/pi-web help` ကို run ပါ)

Session ခေါင်းစဉ် အလိုအလျောက်ပေးခြင်းသည် pi-web ထဲတွင် (extension ထဲတွင် မဟုတ်) တစ်ပါတည်း ပါဝင်ပြီး `/settings` စာမျက်နှာတွင် ပြင်ဆင်သတ်မှတ်နိုင်သည်။ ၎င်းကို ပုံသေအားဖြင့် ဖွင့်ထားသည်- pi-web သည် အခမဲ့ တစ်ပါတည်းပါဝင်သော စကားလုံးအခြေပြု heuristic (AI မသုံးပါ) ဖြင့် session များကို အလိုအလျောက် အမည်ပေးပြီး မက်ဆေ့ချ်အသစ်တိုင်းတွင် ခေါင်းစဉ် ပြန်ပေးသည်။ session တစ်ခုလျှင် တစ်ကြိမ်သာ ခေါင်းစဉ်ပေးရန် ပြောင်းနိုင်ပြီး၊ heuristic အစား ပိုကောင်းသော ခေါင်းစဉ်များ ရေးပေးရန် model တစ်ခုကိုလည်း ရွေးနိုင်သည်။

Linux တွင် အလိုအလျောက် စတင်ခြင်းကို `~/.config/systemd/user/pi-web.service` ရှိ user systemd service အဖြစ် သတ်မှတ်ထားသည်။ installer က ၎င်း၏ `ExecStart` ကို အမှန်တကယ် ထည့်သွင်းထားသော binary path အဖြစ် ပြင်ရေးပေးသည်။ run ချိန်တွင် Tailscale ရရှိနိုင်ပါက pi-web သည် localhost server ကို Tailscale Serve HTTPS ဖြင့် ထုတ်လွှင့်ပေးသည်။ user systemd မရရှိနိုင်ပါက `~/.pi/agent/bin/pi-web -o` ဖြင့် ကိုယ်တိုင် run ပါ။

ပရောဂျက်တစ်ခုအတွက်သာ ထည့်သွင်းရန် (`.pi/settings.json` မှတစ်ဆင့် သင့်အဖွဲ့နှင့် မျှဝေထားသည်)-

```bash
pi install -l npm:@ygncode/pi-web@beta
```

ထို့နောက် pi ကို ပြန်စတင်ပြီး (သို့မဟုတ် `/reload` ကို run ပြီး) `/web`၊ `/pi-web`၊ `/remote`၊ `/refresh` တို့ကို အသုံးပြုပါ။ သင့် access token ကို `/pi-web token` နှင့် `/pi-web set-token` ဖြင့် စီမံပါ။

`@ygncode/pi-web` ကို အမည်ပြောင်းနေစဉ် npm က `ENOTEMPTY` ဖြင့် ရပ်သွားပါက npm ၏ ကျန်ရစ်နေသော hidden backup directory များကို ဖယ်ရှားပြီး beta channel ကို ပြန်လည်ထည့်သွင်းပါ-

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### အမြန်ထည့်သွင်းခြင်း (build tool များ မလိုအပ်ပါ)

macOS / Linux-

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell)-

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

၎င်းသည် နောက်ဆုံးထွက် pi-web binary ကို ဒေါင်းလုဒ်လုပ်ပြီး `/usr/local/bin` (Windows တွင် `~/.pi/agent/bin`) တွင် ထည့်သွင်းကာ login ဝင်ချိန်တွင် အလိုအလျောက် စတင်ရန် သတ်မှတ်ပေးသည်။ Go၊ Node သို့မဟုတ် pi မလိုအပ်ပါ။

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

ထို့နောက် ၎င်းကို သင့် PATH သို့ ရွှေ့ပါ-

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
`web/dist` က အရင်ရှိနေရမည်။ `make build` က အဆင့်နှစ်ခုလုံးကို အစဉ်လိုက် လုပ်ဆောင်ပေးသည်။ ကိုယ်တိုင် build လုပ်ပါက
`go build ./cmd/pi-web` မတိုင်မီ
`npm --prefix web install && npm --prefix web run build` ကို run ပါ။

### ထည့်သွင်းထားသော instance နှင့်အတူ ယှဉ်တွဲ develop လုပ်ခြင်း

ထည့်သွင်းထားသော instance ကို port `31415` တွင် ဆက်လက် run ထားပြီး source
checkout ကို development mode ဖြင့် စတင်ပါ-

```bash
make dev
```

`http://127.0.0.1:31416` ကို ဖွင့်ပါ။ `make dev` သည် အတွင်းပိုင်းသုံး `PI_WEB_DEV=1`
development environment ကို သတ်မှတ်ပေးသောကြောင့် source checkout သည် session များ၊ ဆက်တင်များနှင့်
SQLite data ကို ထည့်သွင်းထားသော instance နှင့် မျှဝေသုံးစွဲပြီး development အတွက်
runtime lock နှင့် state file ကို သီးခြားထားရှိသည်။ ပုံမှန် ထည့်သွင်းထားသော instance များနှင့် ကိုယ်တိုင် ဖွင့်ထားသော instance များမှာ
မပြောင်းလဲဘဲ မူလ single-instance လုပ်ဆောင်ပုံအတိုင်း ရှိနေသည်။

အလိုအလျောက် လုပ်ဆောင်သော အလုပ်များ ထပ်မနေစေရန် development mode သည်
schedule loop၊ chat-queue drainer၊ ခေါင်းစဉ် အလိုအလျောက်ပေးခြင်း သို့မဟုတ် push အသိပေးချက်များကို မလုပ်ဆောင်ပါ။
development UI မှတစ်ဆင့် တိုက်ရိုက်ပြုလုပ်သော request များမှာ ဆက်လက် အလုပ်လုပ်သည်။ chat session တစ်ခုတည်းကို
instance နှစ်ခုလုံးမှ တစ်ပြိုင်နက် မထိန်းချုပ်ပါနှင့်။ process တစ်ခုစီတွင် ကိုယ်ပိုင် RPC worker
manager ရှိသည်။

`make dev` သည် Go hot reload အတွက် [Air](https://github.com/air-verse/air) လိုအပ်သည်-

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` သည် development အတွက် အတွင်းပိုင်း ချိတ်ဆက်မှုသာဖြစ်ပြီး ထောက်ပံ့ထားသော production
multi-instance mode မဟုတ်ပါ။

## ဖယ်ရှားခြင်း

```bash
pi remove npm:@ygncode/pi-web@beta
```

၎င်းသည် package ၏ `preuninstall` script (`uninstall.sh`၊ Windows တွင် `uninstall.ps1`)
ကို run ပြီး လုပ်ဆောင်နေသော instance ကို ရပ်ကာ အောက်ပါတို့ကို ဖယ်ရှားသည်-

- pi-web binary (`~/.pi/agent/bin/pi-web`၊ သို့မဟုတ် သီးခြား ထည့်သွင်းထားပါက `/usr/local/bin/pi-web`)
- ဗားရှင်းဖိုင် (`~/.pi/agent/pi-web-version`)
- runtime state ဖိုင် (`~/.pi/agent/pi-web/pi-web-state.json`)
- အလိုအလျောက် စတင်ရန် config (macOS တွင် launchd plist၊ Linux တွင် systemd user service၊ Windows တွင် Run-key entry နှင့် launcher script များ)

နောက်ပိုင်း ပြန်လည်ထည့်သွင်းသည့်အခါ ရပ်ခဲ့သည့်နေရာမှ ဆက်လုပ်နိုင်ရန် သင့် data များကို ထိန်းသိမ်းထားသည်-
`~/.pi/agent/pi-web.sqlite`၊ `~/.pi/agent/sessions/` အောက်ရှိ သင့် session ဖိုင်များ
နှင့် `~/.config/pi-web/env` (`PI_WEB_TOKEN` အပါအဝင်)။ အစမှ ပြန်စလိုပါက ၎င်းတို့ကို ကိုယ်တိုင် ဖယ်ရှားပါ။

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

ပုံသေအားဖြင့် pi-web သည် `127.0.0.1` တွင် bind လုပ်သည်။ Tailscale သည် MagicDNS ဖြင့် run နေပြီး **`PI_WEB_TOKEN` ကိုလည်း သတ်မှတ်ထားပါက** pi-web သည် `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` ကိုပါ run ပြီး HTTPS tailnet URL ကို ပြသပေးသည်။ token မရှိပါက pi-web သည် loopback တွင်သာ ရှိနေပြီး Tailscale Serve ကို ကျော်သွားသောကြောင့် tailnet ရှိ အခြားစက်များသည် အထောက်အထား မစစ်ဆေးဘဲ agent ထံ မရောက်နိုင်ပါ။ loopback မဟုတ်သော လိပ်စာကို အတိအလင်း bind လုပ်တိုင်းလည်း `PI_WEB_TOKEN` သတ်မှတ်ထားရန် လိုအပ်သည်။ local စမ်းသပ်မှုအတွက် ဤကန့်သတ်ချက်ကို ကျော်ရန် `--insecure` ကို ထည့်ပေးပါ။

## အဝေးမှ ဝင်ရောက်ခြင်း

pi-web ကို local တွင်သာ listen လုပ်ထားပြီး tailnet ပေါ်ရှိ သင့်ဖုန်း သို့မဟုတ် laptop မှ ပြသပေးထားသော Tailscale HTTPS URL ကို အသုံးပြုပါ။

macOS တွင် Tailscale ကို ကိုယ်တိုင် ထည့်သွင်းဖွင့်ပြီး administrator ခွင့်ပြုချက်တောင်းခံမှုကို အတည်ပြုကာ sign in ဝင်ပါ။ ထို့နောက် `/pi-web restart` ကို run ပြီး `/remote` ကို ဆက် run ပါ။

Linux တွင် pi-web ကို မထည့်သွင်းမီ/မ run မီ သင့် user အား Tailscale ကို စီမံခွင့် ပေးပါ။ သို့မဟုတ်ပါက `tailscale serve` က sudo လိုအပ်နိုင်ပြီး အလိုအလျောက် စတင်ခြင်း မအောင်မြင်နိုင်ပါ-

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> ပုံသေအားဖြင့် `PI_WEB_TOKEN` ကို သတ်မှတ်မထားပါက pi-web သည် loopback မဟုတ်သော လိပ်စာတွင် bind လုပ်ရန် ငြင်းဆန်သည် — သို့မဟုတ်ပါက bind လုပ်ထားသော လိပ်စာသို့ ရောက်နိုင်သူ မည်သူမဆို session များကို ကြည့်ရှုပြီး pi ထံ ညွှန်ကြားချက်များ ပို့နိုင်မည်ဖြစ်သည်။ local network တွင် စမ်းသပ်ရန် ဤအကာအကွယ်ကို ကျော်လိုပါက `--insecure` ကို ထည့်ပေးပါ။ **Tailscale သို့မဟုတ် သင့်စက်ပြင်ပမှ ရောက်နိုင်သော မည်သည့်လိပ်စာတွင်မျှ `--insecure` ကို မသုံးပါနှင့်။**
>
> client များသည် token ကို `Authorization: Bearer <token>` header၊ `X-Pi-Token` header ဖြင့် ပေးပို့နိုင်သည်၊ သို့မဟုတ် `?token=<token>` (သို့မဟုတ် login prompt) ဖြင့် တစ်ကြိမ် ပေးပို့နိုင်သည်။ token ကို query string မှတစ်ဆင့် ရရှိပါက pi-web သည် `pi_token` cookie ကို သတ်မှတ်ပြီး token ဖယ်ထားသော ထို URL သို့ပင် redirect လုပ်ပေးသောကြောင့် token သည် address bar သို့မဟုတ် browser history တွင် ကျန်မနေပါ။ script များနှင့် automation အတွက် header ပုံစံကို ဦးစားပေး သုံးပါ။

## သင့်အခြားစက်များကို အသုံးပြုခြင်း

pi-web တစ်ခုတည်းဖြင့် သင့်အခြားစက်များ (ဥပမာ desktop နှင့် home server) ပေါ်ရှိ pi session များကို ပြသပြီး ဆက်လက်လုပ်ဆောင်နိုင်သည်။ စက်တစ်လုံးတွင် pi-web ကို ဖွင့်လိုက်လျှင် ၎င်းက အခြားစက်များသို့ Tailscale မှတစ်ဆင့် ချိတ်ဆက်ပေးသည်။ စက်တစ်လုံးစီတွင် ကိုယ်ပိုင် session များ၊ repo များ၊ tool များနှင့် model login ရှိသည်။

> **လုံခြုံရေး-** ဤ pi-web ကို သုံးနိုင်သူ မည်သူမဆို သင်ထည့်ထားသော စက်တိုင်းတွင် command များ run နိုင်သည်။ သင်ပိုင်ဆိုင်သော စက်များကိုသာ ထည့်ပါ၊ token နှစ်ခုလုံးကို လျှို့ဝှက်ထားပါ၊ ထိုစက်များကို ယုံကြည်သလောက် ယုံကြည်ရသော pi-web တွင်သာ ထည့်ပါ။ ဝင်ရောက်ခွင့်သည် တစ်လမ်းသွားဖြစ်သည်- သင်ထည့်လိုက်သော စက်သည် ဤစက်ကို အသုံးမပြုနိုင်ပါ။

**ထည့်လိုသော စက်တစ်လုံးစီတွင်-**

1. pi ကို ထည့်သွင်းပြီး model provider တစ်ခုသို့ login ဝင်ပါ။
2. Tailscale ကို ထည့်သွင်းပြီး တူညီသော tailnet သို့ ဝင်ပါ။
3. pi-web ကို ထည့်သွင်းပါ။ **Settings → Machines** ပါဝင်သော ဗားရှင်း ဖြစ်ရမည်။
4. ၎င်း၏ URL ကို `/pi-web status` ဖြင့်လည်းကောင်း၊ token ကို `/pi-web token` ဖြင့်လည်းကောင်း ရှာပါ၊ နှစ်ခုလုံးကို pi အတွင်းမှ run ရမည်။ `remote:` URL ကို သုံးပြီး `?token=` နှင့် ၎င်းနောက်ရှိ အရာအားလုံးကို ချန်ထားပါ။ `https://machine.tailnet.ts.net:31415` ကဲ့သို့ ဖြစ်ရမည်။

**pi-web ကို ဖွင့်မည့် စက်တွင်-**

1. ၎င်းတွင်လည်း token ရှိကြောင်း သေချာပါစေ။ token မရှိပါက pi-web သည် စက်များ ထည့်ရန် ငြင်းဆန်သည်။ `/pi-web token` က token မရှိကြောင်း ပြပါက `/pi-web set-token <token>` ဖြင့် သတ်မှတ်ပြီး `/pi-web restart` ကို run ပါ။ ပြန်စတင်ခြင်းသည် လုပ်ဆောင်နေသော session များကို ရပ်တန့်စေသည်။
2. **Settings → Machines** ကို ဖွင့်ပြီး **Add machine** ကို ရွေးပါ။
3. Tailscale URL နှင့် အခြားစက်၏ token ကို ထည့်ပြီး **Test connection** ကို ရွေးကာ သိမ်းဆည်းပါ။

ယခုအခါ header တွင် လက်ရှိစက်၏ အမည်ပါသော ခလုတ်တစ်ခု ရှိလာပါမည်။ စာမျက်နှာပေါ်ရှိ အရာအားလုံးသည် ထိုစက်နှင့် သက်ဆိုင်သည်- ပရောဂျက်များ၊ session များ၊ ဖိုင်များ၊ git၊ schedule များ၊ မှတ်စုများ၊ model များနှင့် MCP server များ။ သင့် theme၊ font များ၊ ဘာသာစကားနှင့် အသံများမှာ စက်အားလုံးတွင် အတူတူပင် ဖြစ်သည်။ tab အသီးသီးတွင် မတူညီသော စက်များကို ဖွင့်ထားနိုင်သည်။ session tab အများအပြားကို တစ်ပြိုင်နက် ဖွင့်ထားရန် Tailscale HTTPS URL ကို သုံးပါ- `http://127.0.0.1` ဖြင့်ဆိုလျှင် တတိယမြောက် tab သည် load မဖြစ်တော့ခြင်းမျိုး ကြုံနိုင်သည်။

| အခြေအနေ | လုပ်ဆောင်ရန် |
|---|---|
| Ready | ဘာမှ လုပ်ရန်မလိုပါ |
| Offline | စက်ဖွင့်ထားခြင်း၊ Tailscale နှင့် ချိတ်ဆက်ထားခြင်းနှင့် pi-web run နေခြင်း ရှိမရှိ စစ်ဆေးပါ |
| Token rejected | ၎င်း၏ token ပြောင်းသွားပြီ။ စက်ကို ပြင်ဆင်ပြီး token အသစ်ကို ထည့်ပါ |
| Needs a pi-web update | ထိုစက်ပေါ်ရှိ pi-web ကို အပ်ဒိတ်လုပ်ပါ |
| pi has no usable model | ထိုစက်ပေါ်ရှိ pi တွင် model provider တစ်ခုသို့ login ဝင်ပါ |

စက်တစ်လုံးကို ဖယ်ရှားခြင်းသည် စာရင်းမှသာ ဖယ်ထုတ်ခြင်းဖြစ်ပြီး ၎င်း၏ session များမှာ မူလနေရာတွင်ပင် ရှိနေသည်။ ဝင်ရောက်ခွင့်ကို ရုပ်သိမ်းရန် (ဥပမာ laptop ပျောက်ဆုံးပြီးနောက်) ၎င်းတွင် ထည့်ထားခဲ့သော စက်များပေါ်ရှိ `PI_WEB_TOKEN` ကို ပြောင်းပြီး ထိုစက်တစ်လုံးစီတွင် pi-web ကို ပြန်စတင်ပါ။

သင်ထည့်သွင်းသော token များကို `~/.pi/agent/pi-web/machines.json` တွင် သိမ်းဆည်းထားပြီး သင့် user သာ ဖတ်နိုင်သည်။

## Browser Chat

session စာမျက်နှာကို ဖွင့်ပြီး ထို session ကိုပင် ဆက်လက်လုပ်ဆောင်ရန် အောက်ခြေရှိ composer ကို သုံးပါ။

- `Enter` က ပို့ပြီး `Shift+Enter` က စာကြောင်းအသစ် ထည့်ပေးသည်
- ပုံများကို composer ထဲသို့ တိုက်ရိုက် paste လုပ်ပါ၊ သို့မဟုတ် ပူးတွဲခလုတ်ဖြင့် ရွေးပါ
- model ရွေးချယ်မှုနှင့် thinking level ရွေးချယ်မှုတို့သည် composer toolbar တွင် ရှိသည် — ပြောင်းလဲမှုများသည် နောက်ကွယ်ရှိ pi worker တွင် ချက်ချင်း သက်ရောက်သည်
- pi အလုပ်လုပ်နေစဉ် `Enter` က မက်ဆေ့ချ်ကို လုပ်ဆောင်မှု ပြီးဆုံးသည်အထိ တန်းစီထားပြီး `Ctrl+Enter` (သို့မဟုတ် `⌘Enter`) က လက်ရှိ တုံ့ပြန်မှုကို လမ်းကြောင်းပြောင်းပေးသည်။ ဖုန်းတွင် မက်ဆေ့ချ်ကို တန်းစီထားပြီး လမ်းကြောင်းပြောင်းရန် ၎င်း၏ အတန်းရှိ မြှားကို နှိပ်ပါ။ ရပ်ရန်ခလုတ်က လုပ်ဆောင်မှုကို ပယ်ဖျက်သည်
- prompt template များနှင့် skill များအတွက် မက်ဆေ့ချ်၏ အစတွင် `/` ကို ရိုက်ပါ၊ ဖိုင် သို့မဟုတ် ဖိုဒါ path အတွက် မည်သည့်နေရာတွင်မဆို `@` ကို ရိုက်ပါ
- လုပ်ဆောင်နေသော session တစ်ခုစီတွင် ကိုယ်ပိုင် သီးသန့် `pi --mode rpc` worker ရှိသောကြောင့် မတူညီသော session များသည် တစ်ခုကိုတစ်ခု မပိတ်ဆို့ပါ

## Login ဝင်ချိန်တွင် အလိုအလျောက် စတင်ခြင်း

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

> service ကို boot တက်ချိန်တွင် (login မဝင်မီ) စတင်စေလိုပါက system service ကို အစားထိုး သုံးပါ-
> `init/pi-web.service` ကို `/etc/systemd/system/` သို့ ကူးယူပြီး `sudo systemctl` ကို သုံးပါ။

### Windows

installer က admin ခွင့်ပြုချက် မလိုဘဲ ၎င်းကို အလိုအလျောက် သတ်မှတ်ပေးသည်-
`HKCU\Software\Microsoft\Windows\CurrentVersion\Run` အောက်ရှိ `pi-web` entry က
login ဝင်ချိန်တွင် `~/.config/pi-web/pi-web-start.vbs` ကို ဖွင့်ပေးပြီး ၎င်းက `~/.config/pi-web/env`
(`PI_WEB_TOKEN`, `PATH`, ...) ကို load လုပ်ပြီးနောက် binary ကို
ဖျောက်ထားသည့်ပုံစံဖြင့် (console window မပါဘဲ) စတင်ပေးသည်။

ကိုယ်တိုင် စီမံရန်-

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Windows တွင် service ကို စောင့်ကြည့်ထိန်းသိမ်းပေးသည့် စနစ် မရှိပါ- pi-web crash ဖြစ်ပါက
နောက်တစ်ကြိမ် login ဝင်သည်အထိ ရပ်နေမည်ဖြစ်သည် (အခြား platform များတွင် launchd/systemd က
၎င်းကို အလိုအလျောက် ပြန်စတင်ပေးသည်)။
