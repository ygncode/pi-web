# ထည့်သွင်းခြင်းနှင့် အသုံးပြုခြင်း

## လုပ်ဆောင်ချက်များ

### အဝေးမှ ထိန်းချုပ်ခြင်း

- မည်သည့် session ကိုမဆို စာသား သို့မဟုတ် ပုံ ပူးတွဲဖိုင်များဖြင့် browser မှ ဆက်လက်လုပ်ဆောင်နိုင်သည်
- လုပ်ဆောင်နေဆဲ တုံ့ပြန်မှုကို နောက်ဆက်တွဲ မက်ဆေ့ချ်ဖြင့် လမ်းကြောင်းပြောင်းနိုင်သည်၊ သို့မဟုတ် ပြီးဆုံးချိန်တွင် ပို့ရန် မက်ဆေ့ချ်များကို တန်းစီထားနိုင်သည်
- prompt template များနှင့် skill များအတွက် `/` palette၊ project အတွင်းရှိ ဖိုင်နှင့် ဖိုဒါများအတွက် `@` အလိုအလျောက်ဖြည့်စွက်မှု
- မည်သည့် project path အတွက်မဆို session အသစ်ကို web UI မှ တိုက်ရိုက် စတင်နိုင်သည်
- session တစ်ခုချင်းစီအလိုက် browser အတွင်း model ပြောင်းလဲခြင်းနှင့် thinking level ရွေးချယ်ခြင်း
- session တစ်ခုချင်းစီ၏ worker အခြေအနေ (idle / running / error) ကို ပြသပြီး crash ဖြစ်ပါက အလိုအလျောက် ပြန်လည်ကောင်းမွန်စေသည်
- session များစွာကို အပြိုင် လုပ်ဆောင်နိုင်သည် — တစ်ခုတွင် အလုပ်စတင်ထားပြီး အခြားတစ်ခု၏ stream ကို ကြည့်ရှုနိုင်သည်
- သတ်မှတ်ချိန်အတိုင်း prompt ကို လုပ်ဆောင်ပေးသော အချိန်ဇယားများ (`/schedules`)၊ လုပ်ဆောင်မှုတိုင်းကို session အသစ်တွင် ပြုလုပ်သည်
- session တစ်ခု၏ ဘေးတွင် အမြန်မေးခွန်းများ မေးရန် btw side chat အပေါ်ထပ်ဝင်းဒိုးများ
- commit မလုပ်ရသေးသော git diff ကို စစ်ဆေးပြီး စာကြောင်းများတွင် မှတ်ချက်ပေးကာ review ကို pi ထံ ပို့နိုင်သည်
- LAN တွင် လုံခြုံစွာ ဖွင့်ပေးနိုင်ရန် `PI_WEB_TOKEN` — loopback မဟုတ်သော လိပ်စာကို အတိအလင်း bind လုပ်တိုင်း မူရင်းအားဖြင့် လိုအပ်သည်

### Session များကို ဖတ်ရှုခြင်း

- session များကို project အလိုက် ကြည့်ရှုခြင်း၊ အမည်ဖြင့် ရှာဖွေခြင်းနှင့် message tree အပြည့်အစုံကို လမ်းညွှန်ကြည့်ရှုခြင်း
- sidebar မှ session များကို အမည်ပြောင်းခြင်း၊ session များ သို့မဟုတ် project တစ်ခုလုံးကို archive လုပ်ခြင်း သို့မဟုတ် ဖျက်ခြင်း
- session ခေါင်းစဉ်များ အလိုအလျောက် ပေးခြင်း
- agent ရေးသားခဲ့သော ဖိုင်များနှင့် ပိုကြီးသော code block များအတွက် Artifacts tab၊ ထို sidebar ထဲတွင်ပင် မှတ်စုများနှင့် annotation များ
- pi လုပ်ဆောင်နေစဉ်အတွင်း တိုက်ရိုက် တဖြည်းဖြည်း အပ်ဒိတ်ဖြစ်ခြင်း (fsnotify မှတစ်ဆင့်၊ ~ms latency)
- လုပ်ဆောင်နေသော session များကို နောက်ဆုံးအခြေအနေအထိ လိုက်ကြည့်ရန် Follow mode
- မက်ဆေ့ချ်တစ်ခုချင်းစီသို့ တိုက်ရိုက် deep link များ
- session တစ်ခုချင်းစီ၏ token၊ ကုန်ကျစရိတ်နှင့် model အသုံးပြုမှု
- တုံ့ပြန်မှု အဆင်သင့်ဖြစ်ချိန်တွင် အသံ၊ browser နှင့် (HTTPS မှတစ်ဆင့်) push အသိပေးချက်များ
- session ကို JSONL အဖြစ် ဒေါင်းလုဒ်လုပ်ခြင်း
- static snapshot များကို လျှို့ဝှက် GitHub Gist များအဖြစ် မျှဝေခြင်း
- session များဖွင့်ရန်၊ အဝေးမှဝင်ရန် QR ပြရန်၊ session ကို sync လုပ်ရန်နှင့် server နှင့် ၎င်း၏ token ကို စီမံရန် `/web`၊ `/remote`၊ `/refresh` နှင့် `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) pi command များ
- session တစ်ခုမှ pi-web ကို သဘာဝဘာသာစကားဖြင့် ထိန်းချုပ်နိုင်ရန် `/skill:pi-web` (`pi-web-ctl`) — session များ ဖန်တီးခြင်း၊ အမည်ပြောင်းခြင်းနှင့် မက်ဆေ့ချ်ပို့ခြင်း၊ project များ ထည့်ခြင်း၊ အချိန်ဇယားများ၊ project scratchpad နှင့် ဆက်တင်များကို စီမံခြင်း

## လိုအပ်ချက်များ

- [Go](https://go.dev) 1.25+ (source မှ build လုပ်ရန်အတွက်သာ)
- browser chat/model ပြောင်းလဲခြင်းအတွက် သင့် `PATH` ပေါ်တွင် `pi` ရှိရမည်
- ရွေးချယ်နိုင်သည်- မျှဝေရန်အတွက် `gh`
- Windows တွင်- pi ၏ shell tool အတွက် bash shell လိုအပ်သည် — [Git for Windows](https://git-scm.com/download/win) ရှိလျှင် လုံလောက်သည် (pi ၏ Windows စာရွက်စာတမ်းများကို ကြည့်ပါ)

## ထည့်သွင်းခြင်း

### Pi package (အကြံပြုထားသည်)

```bash
pi install npm:@ygncode/pi-web@beta
```

ဤ command တစ်ခုတည်းက အောက်ပါတို့ကို လုပ်ဆောင်ပေးသည်-
- npm pi package ကို pi ၏ package directory အောက်တွင် ထည့်သွင်းသည်
- package ၏ `postinstall` script (`install.sh`၊ သို့မဟုတ် Windows တွင် `install.ps1`) ကို run သည်
- သင့် package ဗားရှင်းနှင့် platform အတွက် ကိုက်ညီသော pi-web binary ကို GitHub Releases မှ ဒေါင်းလုဒ်လုပ်သည်
- ၎င်းကို `~/.pi/agent/bin/pi-web` (Windows တွင် `pi-web.exe`) သို့ ထည့်သွင်းသည်
- login ဝင်ချိန်တွင် အလိုအလျောက်စတင်ရန် သတ်မှတ်ပေးသည် (macOS တွင် launchd၊ Linux တွင် systemd၊ Windows တွင် Run-key launcher)
- `/web`၊ `/remote`၊ `/refresh` နှင့် `/pi-web` pi command များကို မှတ်ပုံတင်ပေးသည် (`token` နှင့် `set-token` အပါအဝင် subcommand များကို ကြည့်ရန် `/pi-web help` ကို run ပါ)

Session ခေါင်းစဉ် အလိုအလျောက်ပေးခြင်းသည် (extension တွင်မဟုတ်ဘဲ) pi-web တွင် တစ်ပါတည်း ပါဝင်ပြီး `/settings` စာမျက်နှာတွင် ပြင်ဆင်သတ်မှတ်နိုင်သည်။ မူရင်းအားဖြင့် ဖွင့်ထားသည်- pi-web သည် အခမဲ့ တစ်ပါတည်းပါ စကားလုံးအခြေပြု heuristic (AI မပါ) ကို အသုံးပြု၍ session များကို အလိုအလျောက် အမည်ပေးပြီး မက်ဆေ့ချ်အသစ်တိုင်းတွင် ခေါင်းစဉ်ကို ပြန်လည်ပေးသည်။ session တစ်ခုလျှင် တစ်ကြိမ်သာ ခေါင်းစဉ်ပေးရန် ပြောင်းနိုင်ပြီး၊ heuristic အစား ပိုကောင်းသော ခေါင်းစဉ်များ ရေးရန် model တစ်ခုကိုလည်း ရွေးနိုင်သည်။

Linux တွင် အလိုအလျောက်စတင်ခြင်းကို `~/.config/systemd/user/pi-web.service` ရှိ user systemd service အဖြစ် ပြင်ဆင်သတ်မှတ်ထားသည်။ installer သည် ၎င်း၏ `ExecStart` ကို အမှန်တကယ် ထည့်သွင်းထားသော binary path သို့ ပြန်လည်ရေးသားပေးသည်။ run ချိန်တွင် Tailscale ရရှိနိုင်ပါက pi-web သည် localhost server ကို Tailscale Serve HTTPS ဖြင့် ထုတ်လွှင့်ပေးသည်။ user systemd မရရှိနိုင်ပါက `~/.pi/agent/bin/pi-web -o` ဖြင့် ကိုယ်တိုင် run ပါ။

သီးသန့် project တစ်ခုအတွက်သာ ထည့်သွင်းရန် (`.pi/settings.json` မှတစ်ဆင့် သင့်အဖွဲ့နှင့် မျှဝေထားသည်)-

```bash
pi install -l npm:@ygncode/pi-web@beta
```

ထို့နောက် pi ကို ပြန်လည်စတင်ပြီး (သို့မဟုတ် `/reload` ကို run ပြီး) `/web`၊ `/pi-web`၊ `/remote`၊ `/refresh` တို့ကို အသုံးပြုပါ။ သင့် access token ကို `/pi-web token` နှင့် `/pi-web set-token` ဖြင့် စီမံပါ။

`@ygncode/pi-web` ကို အမည်ပြောင်းစဉ် npm သည် `ENOTEMPTY` ဖြင့် ရပ်တန့်သွားပါက npm ၏ ကျန်နေခဲ့သော hidden backup directory များကို ဖယ်ရှားပြီး beta channel ကို ပြန်လည်ထည့်သွင်းပါ-

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### အမြန်ထည့်သွင်းခြင်း (build tool များ မလိုအပ်ပါ)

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
`web/dist` ဦးစွာ ရှိနေရန် လိုအပ်သည်။ `make build` သည် အဆင့်နှစ်ခုလုံးကို အစဉ်လိုက် လုပ်ဆောင်ပေးသည်။ ကိုယ်တိုင်
build လုပ်ပါက `go build ./cmd/pi-web` မတိုင်မီ
`npm --prefix web install && npm --prefix web run build` ကို run ပါ။

### ထည့်သွင်းထားသော instance နှင့် ယှဉ်တွဲ၍ develop လုပ်ခြင်း

ထည့်သွင်းထားသော instance ကို port `31415` တွင် ဆက်လက် run ထားပြီး source
checkout ကို development mode ဖြင့် စတင်ပါ-

```bash
make dev
```

`http://127.0.0.1:31416` ကို ဖွင့်ပါ။ `make dev` သည် အတွင်းပိုင်းသုံး `PI_WEB_DEV=1`
development environment ကို သတ်မှတ်ပေးသောကြောင့် source checkout သည် session များ၊ ဆက်တင်များနှင့်
SQLite ဒေတာကို ထည့်သွင်းထားသော instance နှင့် မျှဝေသုံးစွဲပြီး သီးခြား development
runtime lock နှင့် state ဖိုင်ကို ထားရှိသည်။ ပုံမှန်ထည့်သွင်းထားသော instance များနှင့် ကိုယ်တိုင်စတင်ထားသော instance များမှာ
ပြောင်းလဲမှုမရှိဘဲ မူလ single-instance အပြုအမူကို ဆက်လက်ထိန်းသိမ်းထားသည်။

အလိုအလျောက်လုပ်ငန်းများ ထပ်နေခြင်းကို ကာကွယ်ရန် development mode သည်
schedule loop၊ chat-queue drainer၊ ခေါင်းစဉ် အလိုအလျောက်ပေးခြင်း သို့မဟုတ် push အသိပေးချက်များကို မ run ပါ။ development UI မှတစ်ဆင့်
တိုက်ရိုက်ပြုလုပ်သော တောင်းဆိုမှုများမှာမူ ဆက်လက်အလုပ်လုပ်သည်။ chat session တစ်ခုတည်းကို
instance နှစ်ခုလုံးမှ တစ်ပြိုင်နက် မထိန်းချုပ်ပါနှင့်။ process တစ်ခုချင်းစီတွင် ကိုယ်ပိုင် RPC worker
manager ရှိသည်။

`make dev` သည် Go hot reload အတွက် [Air](https://github.com/air-verse/air) လိုအပ်သည်-

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` သည် development harness အတွက် အတွင်းပိုင်းစနစ်သာဖြစ်ပြီး ပံ့ပိုးထားသော production
multi-instance mode မဟုတ်ပါ။

## ဖယ်ရှားခြင်း

```bash
pi remove npm:@ygncode/pi-web@beta
```

၎င်းသည် package ၏ `preuninstall` script (`uninstall.sh`၊ သို့မဟုတ် Windows တွင်
`uninstall.ps1`) ကို run ပြီး လုပ်ဆောင်နေသော instance ကို ရပ်တန့်ကာ အောက်ပါတို့ကို ဖယ်ရှားသည်-

- pi-web binary (`~/.pi/agent/bin/pi-web`၊ သို့မဟုတ် သီးခြားထည့်သွင်းမှုများအတွက် `/usr/local/bin/pi-web`)
- ဗားရှင်းဖိုင် (`~/.pi/agent/pi-web-version`)
- runtime state ဖိုင် (`~/.pi/agent/pi-web/pi-web-state.json`)
- အလိုအလျောက်စတင်ခြင်း config (macOS တွင် launchd plist၊ Linux တွင် systemd user service၊ Windows တွင် Run-key entry + launcher script များ)

နောက်ပိုင်း ပြန်လည်ထည့်သွင်းသည့်အခါ ရပ်ထားခဲ့သည့်နေရာမှ ဆက်လုပ်နိုင်ရန် သင့်ဒေတာကို ထိန်းသိမ်းထားသည်-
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

မူရင်းအားဖြင့် pi-web သည် `127.0.0.1` သို့ bind လုပ်သည်။ Tailscale သည် MagicDNS ဖြင့် run နေပြီး **`PI_WEB_TOKEN` ကိုလည်း သတ်မှတ်ထားပါက** pi-web သည် `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` ကိုပါ run ပြီး HTTPS tailnet URL ကို ထုတ်ပြပေးသည်။ token မရှိပါက pi-web သည် loopback တွင်သာ ရှိနေပြီး Tailscale Serve ကို ကျော်သွားသောကြောင့် tailnet ရှိ အခြားစက်များသည် အထောက်အထားစိစစ်ခြင်းမရှိဘဲ agent ကို မဆက်သွယ်နိုင်ပါ။ loopback မဟုတ်သော လိပ်စာကို အတိအလင်း bind လုပ်တိုင်း `PI_WEB_TOKEN` ကို သတ်မှတ်ထားရန် လိုအပ်သည်။ local စမ်းသပ်မှုအတွက် ၎င်းကို ကျော်လွှားရန် `--insecure` ကို ထည့်ပါ။

## အဝေးမှ ဝင်ရောက်ခြင်း

pi-web ကို local တွင် နားထောင်နေစေပြီး ထုတ်ပြထားသော Tailscale HTTPS URL ကို tailnet ပေါ်ရှိ သင့်ဖုန်း သို့မဟုတ် laptop မှ အသုံးပြုပါ။

macOS တွင် Tailscale ကို ကိုယ်တိုင်ထည့်သွင်းဖွင့်လှစ်ပြီး administrator ခွင့်ပြုချက်တောင်းခံမှုကို အတည်ပြုကာ sign in ဝင်ပါ။ ထို့နောက် `/pi-web restart` ကို run ပြီး `/remote` ကို ဆက်လက် run ပါ။

Linux တွင် pi-web ကို မထည့်သွင်းမီ/မ run မီ သင့် user အား Tailscale ကို စီမံခွင့်ပေးပါ။ သို့မဟုတ်ပါက `tailscale serve` သည် sudo လိုအပ်နိုင်ပြီး အလိုအလျောက်စတင်ခြင်း မအောင်မြင်နိုင်ပါ-

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> မူရင်းအားဖြင့် `PI_WEB_TOKEN` ကို မသတ်မှတ်ထားပါက pi-web သည် loopback မဟုတ်သော လိပ်စာသို့ bind လုပ်ရန် ငြင်းဆိုသည် — သို့မဟုတ်ပါက bind လုပ်ထားသော လိပ်စာကို ဆက်သွယ်နိုင်သူ မည်သူမဆို session များကို ကြည့်ရှုနိုင်ပြီး pi ထံ ညွှန်ကြားချက်များ ပို့နိုင်မည်ဖြစ်သည်။ local network စမ်းသပ်မှုအတွက် ဤအကာအကွယ်ကို ကျော်လွှားရန် `--insecure` ကို ထည့်ပါ။ **Tailscale တွင် သို့မဟုတ် သင့်စက်ပြင်ပမှ ဆက်သွယ်နိုင်သော မည်သည့်လိပ်စာတွင်မဆို `--insecure` ကို မသုံးပါနှင့်။**
>
> Client များသည် token ကို `Authorization: Bearer <token>` header၊ `X-Pi-Token` header တို့မှတစ်ဆင့် သို့မဟုတ် `?token=<token>` (သို့မဟုတ် login prompt) မှတစ်ဆင့် တစ်ကြိမ် ပေးပို့နိုင်သည်။ token သည် query string မှတစ်ဆင့် ရောက်လာပါက pi-web သည် `pi_token` cookie ကို သတ်မှတ်ပြီး token ကို ဖယ်ထုတ်ထားသော တူညီသည့် URL သို့ redirect လုပ်သောကြောင့် ၎င်းသည် address bar သို့မဟုတ် browser history တွင် ကျန်မနေပါ။ script များနှင့် automation အတွက် header ပုံစံကို ဦးစားပေးသုံးပါ။

## Browser Chat

Session စာမျက်နှာတစ်ခုကို ဖွင့်ပြီး ထို session ကိုပင် ဆက်လက်လုပ်ဆောင်ရန် အောက်ခြေရှိ composer ကို အသုံးပြုပါ။

- `Enter` က ပို့ပြီး `Shift+Enter` က စာကြောင်းအသစ် ထည့်သည်
- ပုံများကို composer ထဲသို့ တိုက်ရိုက် paste လုပ်ပါ၊ သို့မဟုတ် ပူးတွဲရန်ခလုတ်ဖြင့် ရွေးပါ
- model ရွေးချယ်ကိရိယာနှင့် thinking level ရွေးချယ်ကိရိယာတို့သည် composer toolbar တွင် ရှိသည် — ပြောင်းလဲမှုများသည် နောက်ကွယ်ရှိ pi worker တွင် ချက်ချင်း သက်ရောက်သည်
- pi အလုပ်လုပ်နေစဉ် `Enter` သည် လုပ်ဆောင်မှုပြီးဆုံးသည်အထိ မက်ဆေ့ချ်ကို တန်းစီထားပြီး `Ctrl+Enter` (သို့မဟုတ် `⌘Enter`) သည် လက်ရှိတုံ့ပြန်မှုကို လမ်းကြောင်းပြောင်းပေးသည်။ ဖုန်းတွင် မက်ဆေ့ချ်ကို တန်းစီပြီး လမ်းကြောင်းပြောင်းရန် ၎င်း၏အတန်းရှိ မြှားကို နှိပ်ပါ။ ရပ်ရန်ခလုတ်သည် လုပ်ဆောင်မှုကို ပယ်ဖျက်သည်
- prompt template များနှင့် skill များအတွက် မက်ဆေ့ချ်အစတွင် `/` ကို ရိုက်ပါ၊ သို့မဟုတ် ဖိုင် သို့မဟုတ် ဖိုဒါ path အတွက် မည်သည့်နေရာတွင်မဆို `@` ကို ရိုက်ပါ
- လုပ်ဆောင်နေသော session တစ်ခုချင်းစီတွင် သီးသန့် `pi --mode rpc` worker ရှိသောကြောင့် မတူညီသော session များသည် တစ်ခုကိုတစ်ခု မပိတ်ဆို့ပါ

## Session များကို မျှဝေခြင်း

လျှို့ဝှက် GitHub Gist တစ်ခု ဖန်တီးရန် session စာမျက်နှာရှိ session actions menu ကို ဖွင့်ပြီး **မျှဝေရန်** ကို ရွေးပါ။

လိုအပ်ချက်များ-
- `gh` ထည့်သွင်းထားခြင်း
- `gh auth login` ပြီးစီးထားခြင်း

မျှဝေပြီးနောက် အောက်ပါတို့ကို ရရှိမည်-
- လျှို့ဝှက် gist URL
- `https://pi.dev/session/#<gistId>` ရှိ အစမ်းကြည့်ရှုရန် URL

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

> service ကို boot တက်ချိန်တွင် (login မဝင်မီ) စတင်စေလိုပါက system service ကို အစားထိုးသုံးပါ-
> `init/pi-web.service` ကို `/etc/systemd/system/` သို့ ကူးပြီး `sudo systemctl` ကို အသုံးပြုပါ။

### Windows

installer သည် admin ခွင့်ပြုချက် မလိုဘဲ ၎င်းကို အလိုအလျောက် ပြင်ဆင်သတ်မှတ်ပေးသည်-
`HKCU\Software\Microsoft\Windows\CurrentVersion\Run` အောက်ရှိ `pi-web` entry က
login ဝင်ချိန်တွင် `~/.config/pi-web/pi-web-start.vbs` ကို စတင်ပေးပြီး ၎င်းက
`~/.config/pi-web/env` (`PI_WEB_TOKEN`, `PATH`, ...) ကို load လုပ်ပြီးနောက် binary ကို
ဖျောက်ထားလျက် (console window မပေါ်ဘဲ) စတင်ပေးသည်။

ကိုယ်တိုင် စီမံရန်-

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Windows တွင် service ကို စောင့်ကြည့်ထိန်းသိမ်းပေးသည့်စနစ် မရှိပါ- pi-web crash ဖြစ်ပါက
နောက်တစ်ကြိမ် login ဝင်သည်အထိ ရပ်နေမည်ဖြစ်သည် (အခြား platform များတွင် launchd/systemd က
၎င်းကို အလိုအလျောက် ပြန်လည်စတင်ပေးသည်)။
