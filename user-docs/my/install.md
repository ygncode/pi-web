# ထည့်သွင်းခြင်းနှင့် အသုံးပြုခြင်း

## လုပ်ဆောင်ချက်များ

### အဝေးမှ ထိန်းချုပ်ခြင်း

- မည်သည့် session ကိုမဆို browser မှ စာသား သို့မဟုတ် ပုံ ပူးတွဲဖိုင်များဖြင့် ဆက်လုပ်နိုင်သည်
- ဖြေကြားနေဆဲ response ကို နောက်ဆက်တွဲ message ဖြင့် လမ်းကြောင်းပြောင်းနိုင်သည်၊ သို့မဟုတ် ပြီးသွားသည့်အခါ ပို့ရန် message များကို တန်းစီထားနိုင်သည်
- prompt template များနှင့် skill များအတွက် `/` palette၊ project ထဲရှိ ဖိုင်နှင့် folder များအတွက် `@` autocomplete
- မည်သည့် project path အတွက်မဆို session အသစ်ကို web UI မှ တိုက်ရိုက် စတင်နိုင်သည်
- session တစ်ခုချင်းစီအလိုက် browser ထဲတွင် model ပြောင်းခြင်းနှင့် thinking level ရွေးချယ်ခြင်း
- session တစ်ခုချင်းစီ၏ worker အခြေအနေ (idle / running / error) ကို ပြသပြီး crash ဖြစ်ပါက အလိုအလျောက် ပြန်လည်ကောင်းမွန်စေသည်
- session များစွာကို တစ်ပြိုင်နက် run နိုင်သည် — တစ်ခုတွင် အလုပ်စခိုင်းထားပြီး အခြားတစ်ခု stream ဖြစ်နေသည်ကို ကြည့်နိုင်သည်
- သတ်မှတ်ချိန်အလိုက် prompt ကို run ပေးသော schedule များ (`/schedules`)၊ run တိုင်းကို session အသစ်တစ်ခုတွင် လုပ်ဆောင်သည်
- session ဘေးတွင် အမြန်မေးခွန်းများ မေးရန် floating btw side chat များ
- commit မလုပ်ရသေးသော git diff ကို သုံးသပ်ပြီး စာကြောင်းများတွင် မှတ်ချက်ပေးကာ review ကို pi ထံ ပို့နိုင်သည်
- LAN တွင် ဘေးကင်းစွာ ဖွင့်ထားနိုင်ရန် `PI_WEB_TOKEN` — loopback မဟုတ်သော bind ကို အတိအလင်း သတ်မှတ်တိုင်း မူရင်းအတိုင်း လိုအပ်သည်

### Session များ ဖတ်ရှုခြင်း

- session များကို project အလိုက် ကြည့်ရှုနိုင်၊ အမည်ဖြင့် ရှာဖွေနိုင်ပြီး message tree တစ်ခုလုံးကို လှည့်လည်ကြည့်ရှုနိုင်သည်
- sidebar မှ session များကို အမည်ပြောင်းနိုင်ပြီး session များ သို့မဟုတ် project တစ်ခုလုံးကို archive လုပ်နိုင် သို့မဟုတ် ဖျက်နိုင်သည်
- session ခေါင်းစဉ်များကို အလိုအလျောက် ပေးသည်
- agent ရေးခဲ့သော ဖိုင်များနှင့် ပိုကြီးသော code block များအတွက် Artifacts tab၊ မှတ်စုများနှင့် annotation များကိုလည်း ထို sidebar တွင်ပင် တွေ့နိုင်သည်
- pi အလုပ်လုပ်နေဆဲတွင် တိုက်ရိုက် တိုးမြှင့် update များ (fsnotify မှတစ်ဆင့်၊ ~ms latency)
- အလုပ်လုပ်နေသော session များကို နောက်ဆုံးအထိ လိုက်ကြည့်ရန် follow mode
- message တစ်ခုချင်းစီသို့ တိုက်ရိုက်ရောက်သော deep link များ
- session တစ်ခုချင်းစီ၏ token၊ ကုန်ကျစရိတ်နှင့် model အသုံးပြုမှု
- response အဆင်သင့်ဖြစ်သည့်အခါ အသံ၊ browser နှင့် (HTTPS မှတစ်ဆင့်) push အသိပေးချက်များ
- session ကို JSONL အဖြစ် download လုပ်နိုင်သည်
- session များဖွင့်ရန်၊ အဝေးသုံး QR ပြရန်၊ session sync လုပ်ရန်နှင့် server နှင့် ၎င်း၏ token ကို စီမံရန် `/web`, `/remote`, `/refresh` နှင့် `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) pi command များ
- session တစ်ခုက pi-web ကို သာမန်ဘာသာစကားဖြင့် ထိန်းချုပ်နိုင်ရန် `/skill:pi-web` (`pi-web-ctl`) — session များ ဖန်တီးခြင်း၊ အမည်ပြောင်းခြင်းနှင့် message ပို့ခြင်း၊ project များ ထည့်ခြင်း၊ schedule များ၊ project scratchpad နှင့် setting များကို စီမံခြင်း

## လိုအပ်ချက်များ

- [Go](https://go.dev) 1.25+ (source မှ build လုပ်ရန်အတွက်သာ)
- browser chat/model ပြောင်းခြင်းအတွက် သင့် `PATH` ပေါ်တွင် `pi` ရှိရမည်
- မဖြစ်မနေမဟုတ်: pull request များကို ပြသရန်နှင့် ဖွင့်ရန် `gh`
- Windows တွင်: pi ၏ shell tool အတွက် bash shell လိုအပ်သည် — [Git for Windows](https://git-scm.com/download/win) ရှိလျှင် လုံလောက်သည် (pi ၏ Windows docs ကို ကြည့်ပါ)

## ထည့်သွင်းခြင်း

### Pi package (အကြံပြုထားသည်)

```bash
pi install npm:@ygncode/pi-web@beta
```

ဤ command တစ်ခုတည်းက:
- pi ၏ package directory အောက်တွင် npm pi package ကို ထည့်သွင်းသည်
- package ၏ `postinstall` script (`install.sh` သို့မဟုတ် Windows တွင် `install.ps1`) ကို run သည်
- သင့် package version နှင့် platform အတွက် ကိုက်ညီသော pi-web binary ကို GitHub Releases မှ download လုပ်သည်
- ၎င်းကို `~/.pi/agent/bin/pi-web` (Windows တွင် `pi-web.exe`) သို့ ထည့်သွင်းသည်
- login ဝင်ချိန်တွင် အလိုအလျောက် စတင်ရန် သတ်မှတ်ပေးသည် (macOS တွင် launchd၊ Linux တွင် systemd၊ Windows တွင် Run-key launcher)
- `/web`, `/remote`, `/refresh` နှင့် `/pi-web` pi command များကို မှတ်ပုံတင်ပေးသည် (`token` နှင့် `set-token` အပါအဝင် subcommand များကို ကြည့်ရန် `/pi-web help` ကို run ပါ)

Session ခေါင်းစဉ် အလိုအလျောက်ပေးခြင်းသည် (extension တွင်မဟုတ်ဘဲ) pi-web ထဲတွင် ပါဝင်ပြီး `/settings` စာမျက်နှာတွင် ပြင်ဆင်သတ်မှတ်နိုင်သည်။ မူရင်းအတိုင်း ဖွင့်ထားသည်: pi-web သည် အခမဲ့ပါဝင်ပြီးသား စကားလုံးအခြေပြု heuristic (AI မသုံးပါ) ဖြင့် session များကို အလိုအလျောက် အမည်ပေးပြီး message အသစ်တိုင်းတွင် ခေါင်းစဉ်ကို ပြန်ပေးသည်။ session တစ်ခုလျှင် တစ်ကြိမ်သာ ခေါင်းစဉ်ပေးရန် ပြောင်းနိုင်သည်၊ ထို့ပြင် သို့မဟုတ် ထိုအစား heuristic နေရာတွင် ပိုကောင်းသော ခေါင်းစဉ်များ ရေးရန် model တစ်ခုကို ရွေးနိုင်သည်။

Linux တွင် အလိုအလျောက် စတင်ခြင်းကို `~/.config/systemd/user/pi-web.service` ရှိ user systemd service အဖြစ် သတ်မှတ်ထားသည်။ installer သည် ၎င်း၏ `ExecStart` ကို အမှန်တကယ် ထည့်သွင်းထားသော binary path သို့ ပြန်ရေးပေးသည်။ run ချိန်တွင် Tailscale ရရှိနိုင်ပါက pi-web သည် localhost server ကို Tailscale Serve HTTPS ဖြင့် ထုတ်လွှင့်ပေးသည်။ user systemd မရရှိနိုင်ပါက `~/.pi/agent/bin/pi-web -o` ဖြင့် ကိုယ်တိုင် run ပါ။

project တစ်ခုတည်းအတွက်သာ ထည့်သွင်းရန် (`.pi/settings.json` မှတစ်ဆင့် သင့်အဖွဲ့နှင့် မျှဝေသည်):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

ထို့နောက် pi ကို ပြန်စပါ (သို့မဟုတ် `/reload` ကို run ပါ)၊ ပြီးလျှင် `/web`, `/pi-web`, `/remote`, `/refresh` ကို အသုံးပြုပါ။ သင့် access token ကို `/pi-web token` နှင့် `/pi-web set-token` ဖြင့် စီမံပါ။

`@ygncode/pi-web` ကို အမည်ပြောင်းစဉ် npm သည် `ENOTEMPTY` ဖြင့် ရပ်သွားပါက npm ၏ ကျန်နေသော hidden backup directory အဟောင်းများကို ဖယ်ရှားပြီး beta channel ကို ပြန်ထည့်သွင်းပါ:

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

ဤသည်က နောက်ဆုံးထွက် pi-web binary ကို download လုပ်ပြီး `/usr/local/bin` (Windows တွင် `~/.pi/agent/bin`) သို့ ထည့်သွင်းကာ login ဝင်ချိန်တွင် အလိုအလျောက် စတင်ရန် သတ်မှတ်ပေးသည်။ Go၊ Node သို့မဟုတ် pi မလိုအပ်ပါ။

### Binary ကို download လုပ်ခြင်း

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

frontend bundle ကို `web/assets_embed.go` က embed လုပ်ထားသောကြောင့် `go build` မလုပ်မီ
`web/dist` ရှိနေရန် လိုအပ်သည်။ `make build` သည် အဆင့်နှစ်ခုလုံးကို အစဉ်လိုက် လုပ်ဆောင်ပေးသည်။ ကိုယ်တိုင် build လုပ်ပါက
`go build ./cmd/pi-web` မတိုင်မီ `npm --prefix web install && npm --prefix web run build` ကို
run ပါ။

### ထည့်သွင်းထားသော instance နှင့် ယှဉ်တွဲ၍ develop လုပ်ခြင်း

ထည့်သွင်းထားသော instance ကို port `31415` တွင် ဆက် run ထားပြီး source
checkout ကို development mode ဖြင့် စတင်ပါ:

```bash
make dev
```

`http://127.0.0.1:31416` ကို ဖွင့်ပါ။ `make dev` သည် အတွင်းပိုင်းသုံး `PI_WEB_DEV=1`
development environment ကို သတ်မှတ်ပေးသောကြောင့် source checkout သည် session များ၊ setting များနှင့်
SQLite data ကို ထည့်သွင်းထားသော instance နှင့် မျှသုံးပြီး development
runtime lock နှင့် state file ကိုမူ သီးခြားထားရှိသည်။ ပုံမှန်ထည့်သွင်းထားသော instance များနှင့် ကိုယ်တိုင်ဖွင့်ထားသော instance များမှာ
မပြောင်းလဲဘဲ မူလ single-instance အပြုအမူအတိုင်း ရှိနေသည်။

အလိုအလျောက်လုပ်ငန်းများ နှစ်ထပ်မဖြစ်စေရန် development mode သည်
schedule loop၊ chat-queue drainer၊ ခေါင်းစဉ်အလိုအလျောက်ပေးခြင်း သို့မဟုတ် push အသိပေးချက်များကို မ run ပါ။ development UI မှ
တိုက်ရိုက်ပြုလုပ်သော request များမှာမူ အလုပ်လုပ်ဆဲဖြစ်သည်။ chat session တစ်ခုတည်းကို
instance နှစ်ခုလုံးမှ တစ်ပြိုင်နက် မထိန်းချုပ်ပါနှင့်။ process တစ်ခုချင်းစီတွင် ကိုယ်ပိုင် RPC worker
manager ရှိသည်။

`make dev` သည် Go hot reload အတွက် [Air](https://github.com/air-verse/air) လိုအပ်သည်:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` သည် development harness ၏ အတွင်းပိုင်းအစိတ်အပိုင်းသာဖြစ်ပြီး production အတွက် ပံ့ပိုးထားသော
multi-instance mode မဟုတ်ပါ။

## ဖယ်ရှားခြင်း

```bash
pi remove npm:@ygncode/pi-web@beta
```

ဤသည်က package ၏ `preuninstall` script (`uninstall.sh` သို့မဟုတ် Windows တွင် `uninstall.ps1`)
ကို run ပြီး၊ ၎င်းက run နေသော instance ကို ရပ်ကာ အောက်ပါတို့ကို ဖယ်ရှားသည်:

- pi-web binary (`~/.pi/agent/bin/pi-web` သို့မဟုတ် သီးခြားထည့်သွင်းမှုများအတွက် `/usr/local/bin/pi-web`)
- version ဖိုင် (`~/.pi/agent/pi-web-version`)
- runtime state ဖိုင် (`~/.pi/agent/pi-web/pi-web-state.json`)
- အလိုအလျောက် စတင်ရန် config (macOS တွင် launchd plist၊ Linux တွင် systemd user service၊ Windows တွင် Run-key entry နှင့် launcher script များ)

နောက်ပိုင်း ပြန်ထည့်သွင်းသည့်အခါ ရပ်ခဲ့သည့်နေရာမှ ဆက်နိုင်ရန် သင့် data ကို ထိန်းသိမ်းထားသည်:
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

မူရင်းအတိုင်း pi-web သည် `127.0.0.1` တွင် bind လုပ်သည်။ Tailscale ကို MagicDNS ဖြင့် run ထားပြီး **`PI_WEB_TOKEN` ကိုလည်း သတ်မှတ်ထားပါက** pi-web သည် `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` ကိုပါ run ပြီး HTTPS tailnet URL ကို ပုံနှိပ်ပြသည်။ token မရှိပါက pi-web သည် loopback တွင်သာ ဆက်ရှိပြီး Tailscale Serve ကို ကျော်သွားသောကြောင့် tailnet ရှိ အခြားစက်များက authentication မရှိဘဲ agent ကို မဝင်ရောက်နိုင်ပါ။ loopback မဟုတ်သော bind ကို အတိအလင်း သတ်မှတ်တိုင်းလည်း `PI_WEB_TOKEN` ကို သတ်မှတ်ထားရမည်။ local စမ်းသပ်မှုအတွက် ၎င်းကို ကျော်လိုပါက `--insecure` ကို ထည့်ပါ။

## အဝေးမှ ဝင်ရောက်ခြင်း

pi-web ကို local တွင် နားထောင်နေစေပြီး tailnet ပေါ်ရှိ သင့်ဖုန်း သို့မဟုတ် laptop မှ ပုံနှိပ်ပြထားသော Tailscale HTTPS URL ကို အသုံးပြုပါ။

macOS တွင် Tailscale ကို ကိုယ်တိုင် ထည့်သွင်းပြီး ဖွင့်ပါ၊ administrator ခွင့်ပြုချက်တောင်းခံမှုကို အတည်ပြုပြီး sign in ဝင်ပါ။ ထို့နောက် `/pi-web restart` ကို run ပြီး `/remote` ကို ဆက် run ပါ။

Linux တွင် pi-web ကို မထည့်သွင်းမီ/မ run မီ သင့် user ကို Tailscale စီမံခွင့် ပေးပါ။ သို့မဟုတ်ပါက `tailscale serve` သည် sudo လိုအပ်နိုင်ပြီး အလိုအလျောက် စတင်ခြင်း မအောင်မြင်နိုင်ပါ:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> မူရင်းအတိုင်း `PI_WEB_TOKEN` ကို မသတ်မှတ်ထားပါက pi-web သည် loopback မဟုတ်သော address တွင် bind လုပ်ရန် ငြင်းဆိုသည် — သို့မဟုတ်ပါက ထို address ကို ဝင်ရောက်နိုင်သူ မည်သူမဆို session များကို ကြည့်နိုင်ပြီး pi ထံ ညွှန်ကြားချက်များ ပို့နိုင်မည်ဖြစ်သည်။ local network စမ်းသပ်မှုအတွက် ဤအကာအကွယ်ကို ကျော်လိုပါက `--insecure` ကို ထည့်ပါ။ **Tailscale ပေါ်တွင် သို့မဟုတ် သင့်စက်ပြင်ပမှ ဝင်ရောက်နိုင်သော မည်သည့် address တွင်မဆို `--insecure` ကို မသုံးပါနှင့်။**
>
> Client များသည် token ကို `Authorization: Bearer <token>` header၊ `X-Pi-Token` header သို့မဟုတ် `?token=<token>` (သို့မဟုတ် login prompt) မှတစ်ဆင့် တစ်ကြိမ် ပေးပို့နိုင်သည်။ token သည် query string မှတစ်ဆင့် ရောက်လာပါက pi-web သည် `pi_token` cookie ကို သတ်မှတ်ပြီး token ဖယ်ထားသော URL တူသို့ redirect လုပ်သောကြောင့် address bar သို့မဟုတ် browser history တွင် မကျန်ရစ်ပါ။ script များနှင့် automation အတွက် header ပုံစံကို ဦးစားပေး သုံးပါ။

## သင့်အခြားစက်များကို အသုံးပြုခြင်း

pi-web တစ်ခုတည်းက သင့်အခြားစက်များပေါ်ရှိ pi session များကို ပြသပြီး ဆက်လုပ်နိုင်သည်၊ ဥပမာ desktop တစ်လုံးနှင့် home server တစ်လုံး။ စက်တစ်လုံးတွင် pi-web ကို ဖွင့်လိုက်လျှင် ၎င်းက အခြားစက်များသို့ Tailscale မှတစ်ဆင့် ချိတ်ဆက်သည်။ စက်တစ်လုံးချင်းစီသည် ကိုယ်ပိုင် session များ၊ repo များ၊ tool များနှင့် model login ကို ထိန်းသိမ်းထားသည်။

> **လုံခြုံရေး:** ဤ pi-web ကို အသုံးပြုနိုင်သူ မည်သူမဆို သင်ထည့်ထားသော စက်တိုင်းတွင် command များ run နိုင်သည်။ သင်ပိုင်ဆိုင်သော စက်များကိုသာ ထည့်ပါ၊ token နှစ်ခုလုံးကို လျှို့ဝှက်ထားပါ၊ ထိုစက်များကို ယုံကြည်သလောက် ယုံကြည်ရသော pi-web တွင်သာ ထည့်ပါ။ ဝင်ရောက်ခွင့်သည် တစ်ဖက်သတ်ဖြစ်သည်: သင်ထည့်လိုက်သော စက်က ဤစက်ကို အသုံးမပြုနိုင်ပါ။

**ထည့်လိုသော စက်တစ်လုံးချင်းစီတွင်:**

1. pi ကို ထည့်သွင်းပြီး model provider တစ်ခုသို့ login ဝင်ပါ။
2. Tailscale ကို ထည့်သွင်းပြီး တူညီသော tailnet သို့ ဝင်ပါ။
3. pi-web ကို ထည့်သွင်းပါ။ **Settings → Machines** ပါသော version ဖြစ်ရမည်။
4. ၎င်း၏ URL ကို `/pi-web status` ဖြင့်လည်းကောင်း၊ token ကို `/pi-web token` ဖြင့်လည်းကောင်း pi ထဲမှ ရှာပါ။ `remote:` URL ကို သုံးပြီး `?token=` နှင့် ၎င်းနောက်ရှိ အရာအားလုံးကို ချန်ထားပါ။ `https://machine.tailnet.ts.net:31415` ကဲ့သို့ ဖြစ်သင့်သည်။

**pi-web ကို ဖွင့်သည့် စက်တွင်:**

1. ၎င်းတွင်လည်း token ရှိကြောင်း သေချာပါစေ။ token မရှိပါက pi-web သည် စက်များထည့်ရန် ငြင်းဆိုသည်။ `/pi-web token` က မရှိကြောင်း ပြပါက `/pi-web set-token <token>` ဖြင့် သတ်မှတ်ပြီး `/pi-web restart` ကို run ပါ။ ပြန်စခြင်းသည် run နေသော session များကို ရပ်စေသည်။
2. **Settings → Machines** ကို ဖွင့်ပြီး **Add machine** ကို ရွေးပါ။
3. Tailscale URL နှင့် အခြားစက်၏ token ကို ထည့်ပြီး **Test connection** ကို ရွေးကာ သိမ်းပါ။

ယခု header တွင် စက်ရွေးခလုတ် ရှိလာပြီဖြစ်သည်။ အစတွင် **All machines** ဖြစ်ပြီး အရာအားလုံးကို တစ်နေရာတည်းတွင် ပြသည်:

- sidebar သည် စက်တိုင်း၏ project များနှင့် session များကို စက်အလိုက် အုပ်စုဖွဲ့၍ ပြသည်။
- **Manage Projects** တွင် မည်သည့်စက်ကို ပြောင်းလဲမည်ကို ရွေးရန် **Machine** menu ရှိသည်။
- စာရိုက်လိုက်သည်နှင့် ရှာဖွေမှု (`⌘K`) က စက်တိုင်းရှိ session များကို ရှာပေးသည်။

message box အောက်ရှိ bar သည် session ၏ စက်က CPU နှင့် memory မည်မျှ သုံးနေသည်ကို ပြသည်။ ၎င်းကို **Settings → Session Display** တွင် ပိတ်နိုင်သည်။

စက်တစ်လုံးချင်း ကြည့်လိုပါက header ခလုတ်မှ ရွေးပါ။ pi-web သည် သင့်ရွေးချယ်မှုကို ဤ browser တွင် မှတ်ထားသည်။

session တစ်ခုချင်းစီသည် ၎င်း၏ ကိုယ်ပိုင်စက်ပေါ်တွင်ပင် run ပြီး message box က မည်သည့်စက်ဖြစ်သည်ကို ပြသည်။ session ၏ ဖိုင်များ၊ git၊ မှတ်စုများ၊ model များနှင့် MCP server များသည် ထိုစက်နှင့် သက်ဆိုင်ပြီး ၎င်း၏ schedule များလည်း ထိုနည်းတူဖြစ်သည်။ သင့် theme၊ font များ၊ ဘာသာစကားနှင့် အသံများမှာမူ စက်အားလုံးတွင် အတူတူဖြစ်သည်။ မတူညီသော စက်များမှ session များကို tab အသီးသီးတွင် ဖွင့်ထားနိုင်သည်။ session tab များစွာကို တစ်ပြိုင်နက် ဖွင့်ထားရန် Tailscale HTTPS URL ကို သုံးပါ: `http://127.0.0.1` မှတစ်ဆင့်ဆိုပါက တတိယ tab သည် load မဖြစ်တော့ဘဲ ရပ်နေနိုင်သည်။

### စက်များစွာအတွက် setting များ

သင်ဖွင့်ထားသော pi-web ရှိ **Settings** က သင့်စက်အားလုံးကို စီမံသည်။

- **စက်အားလုံးအတွက် တစ်စုံတည်း:** theme၊ font များ၊ ဘာသာစကား၊ အသံများ၊ အသိပေးချက်များနှင့် session များတွင် ပြသမည့်အရာများ။ တစ်ကြိမ်ပြောင်းရုံဖြင့် စက်တိုင်း၏ session များတွင် သက်ရောက်သည်။
- **စက်တစ်လုံးချင်းစီအတွက် သီးခြား:** မူရင်း model၊ MCP server များ၊ schedule များ၊ session ခေါင်းစဉ်များနှင့် အခြားရွေးချယ်စရာအချို့။ section ၏ ထိပ်တွင် စက်တစ်လုံးကို ရွေးပြီး ၎င်း၏ setting များကို ပြောင်းပါ။ **Schedules** သည် စက်အားလုံးကို တစ်ပြိုင်နက် ပြသည်။

**Schedules** စာမျက်နှာသည် စက်တိုင်း၏ schedule များကို ပြသည်။ schedule တစ်ခုချင်းစီသည် ၎င်းပိုင်ဆိုင်ရာ စက်ပေါ်တွင် run ပြီး ထိုစက်တွင် pi-web run နေချိန်၌သာ အလုပ်လုပ်သည်။

စက်တစ်လုံး offline ဖြစ်နေချိန်တွင် ၎င်း၏ setting များကို ပြောင်း၍မရပါ။ ကျန်စက်များမှာ ဆက်အလုပ်လုပ်သည်။

### စက်အခြေအနေ

| အခြေအနေ | လုပ်ဆောင်ရန် |
|---|---|
| Ready | ဘာမှ လုပ်ရန်မလိုပါ |
| Offline | ကျန်စက်များ ဆက်အလုပ်လုပ်သည်။ ထိုစက် ဖွင့်ထားခြင်း၊ Tailscale နှင့် ချိတ်ဆက်ထားခြင်းနှင့် pi-web run နေခြင်း ရှိမရှိ စစ်ဆေးပါ |
| Token rejected | ၎င်း၏ token ပြောင်းသွားပြီ။ စက်ကို edit လုပ်ပြီး token အသစ်ကို ထည့်ပါ |
| Needs a pi-web update | ထိုစက်တွင် pi-web ကို update လုပ်ပါ |
| pi has no usable model | ထိုစက်ရှိ pi တွင် model provider တစ်ခုသို့ login ဝင်ပါ |

စက်တစ်လုံးကို ဖယ်ရှားခြင်းသည် ၎င်းကို စာရင်းမှသာ ဖယ်ထုတ်ခြင်းဖြစ်ပြီး ၎င်း၏ session များမှာ မူလနေရာတွင် ဆက်ရှိနေသည်။ ဝင်ရောက်ခွင့်ကို ရုပ်သိမ်းရန်၊ ဥပမာ laptop ပျောက်ဆုံးသွားပါက၊ ၎င်းတွင် ထည့်ထားခဲ့သော စက်များပေါ်ရှိ `PI_WEB_TOKEN` ကို ပြောင်းပြီး စက်တစ်လုံးချင်းစီတွင် pi-web ကို ပြန်စပါ။

သင်ထည့်သော token များကို `~/.pi/agent/pi-web/machines.json` တွင် သိမ်းထားပြီး သင့် user ကသာ ဖတ်နိုင်သည်။

### Headless: ကိုယ်ပိုင် web စာမျက်နှာများ မရှိသော စက်

စက်တစ်လုံးကို အခြား pi-web မှတစ်ဆင့်သာ အသုံးပြုပါက ၎င်း၏ ကိုယ်ပိုင် web စာမျက်နှာများကို ပိတ်ထားနိုင်သည်။ ၎င်းကို headless mode ဟု ခေါ်သည်။ pi-web မှာ အတူတူပင်ဖြစ်သည်: session များ၊ schedule များနှင့် setting များသည် ယခင်အတိုင်း အလုပ်လုပ်သော်လည်း ထိုစက်ကို ထည့်ထားသော pi-web မှသာ သုံးနိုင်သည်။ စက်၏ ကိုယ်ပိုင် address သည် စာမျက်နှာများနှင့် login form ကို မပြပါ။

ဦးစွာ စက်ကို သင့်အဓိက pi-web တွင် ထည့်ပြီး ၎င်း၏ အခြေအနေ **Ready** ဖြစ်ကြောင်း စစ်ဆေးပါ။

**ဖွင့်ရန်။** စာမျက်နှာများ မရှိစေလိုသော စက်တွင်:

1. ဤစာကြောင်းကို `~/.config/pi-web/env` တွင် ထည့်ပါ:

   ```
   PI_WEB_HEADLESS=1
   ```

2. pi ထဲတွင် `/pi-web restart` ကို run ပါ။ ၎င်းသည် ထိုစက်ပေါ်တွင် run နေသော session များကို ရပ်စေသည်။

**ပိတ်ရန်။** ထိုစာကြောင်းကို ဖယ်ရှားပြီး `/pi-web restart` ကို ထပ် run ပါ။

pi-web ကို ကိုယ်တိုင် စတင်ပါက ထိုအစား `pi-web --headless` ကို သုံးပါ။ Headless mode သည် token လိုအပ်သည်: token မရှိပါက pi-web မစတင်ပါ။

> စက်တစ်လုံးသည် headless ဖြစ်နေပြီး သင့်အဓိက pi-web ပိတ်ထားချိန်တွင် ထိုစက်ကို browser မှ ဝင်ရောက်၍မရပါ။ ၎င်း၏ terminal တွင်မူ pi ကို ဆက်သုံးနိုင်သည်။

## Browser Chat

session စာမျက်နှာတစ်ခုကို ဖွင့်ပြီး ထို session ကိုပင် ဆက်လုပ်ရန် အောက်ခြေရှိ composer ကို အသုံးပြုပါ။

- `Enter` က ပို့ပြီး `Shift+Enter` က စာကြောင်းအသစ် ထည့်သည်
- ပုံများကို composer ထဲသို့ တိုက်ရိုက် paste လုပ်ပါ သို့မဟုတ် ပူးတွဲခလုတ်ဖြင့် ရွေးပါ
- model ရွေးချယ်စရာနှင့် thinking level ရွေးချယ်စရာသည် composer toolbar တွင် ရှိသည် — ပြောင်းလဲမှုများသည် နောက်ကွယ်ရှိ pi worker တွင် ချက်ချင်း သက်ရောက်သည်
- pi အလုပ်လုပ်နေစဉ် `Enter` က run ပြီးဆုံးသည်အထိ message ကို တန်းစီထားပြီး `Ctrl+Enter` (သို့မဟုတ် `⌘Enter`) က လက်ရှိ response ကို လမ်းကြောင်းပြောင်းသည်။ ဖုန်းပေါ်တွင် message ကို တန်းစီထားပြီး လမ်းကြောင်းပြောင်းရန် ၎င်း၏ အတန်းရှိ မြှားကို နှိပ်ပါ။ ရပ်ရန်ခလုတ်က run ကို ပယ်ဖျက်သည်
- prompt template များနှင့် skill များအတွက် message ၏ အစတွင် `/` ကို ရိုက်ပါ သို့မဟုတ် ဖိုင် သို့မဟုတ် folder path အတွက် မည်သည့်နေရာတွင်မဆို `@` ကို ရိုက်ပါ
- အလုပ်လုပ်နေသော session တစ်ခုချင်းစီသည် သီးသန့် `pi --mode rpc` worker ကိုယ်စီ ရရှိသောကြောင့် session များ အချင်းချင်း မပိတ်ဆို့ပါ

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

> service ကို boot တက်ချိန် (login မဝင်မီ) တွင် စတင်စေလိုပါက ထိုအစား system service ကို သုံးပါ:
> `init/pi-web.service` ကို `/etc/systemd/system/` သို့ copy ကူးပြီး `sudo systemctl` ကို သုံးပါ။

### Windows

installer သည် admin ခွင့်ပြုချက် မလိုဘဲ ၎င်းကို အလိုအလျောက် သတ်မှတ်ပေးသည်:
`HKCU\Software\Microsoft\Windows\CurrentVersion\Run` အောက်ရှိ `pi-web` entry က
login ဝင်ချိန်တွင် `~/.config/pi-web/pi-web-start.vbs` ကို ဖွင့်ပြီး၊ ၎င်းက `~/.config/pi-web/env`
(`PI_WEB_TOKEN`, `PATH`, ...) ကို load လုပ်ပြီးနောက် binary ကို
ဖျောက်ထားလျက် (console window မပေါ်ဘဲ) စတင်သည်။

ကိုယ်တိုင် စီမံရန်:

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Windows တွင် service ကို စောင့်ကြည့်ထိန်းသိမ်းပေးခြင်း မရှိပါ: pi-web crash ဖြစ်ပါက
နောက်တစ်ကြိမ် login ဝင်သည်အထိ ရပ်နေမည် (အခြား platform များတွင် launchd/systemd က ၎င်းကို အလိုအလျောက်
ပြန်စပေးသည်)။

## ပြဿနာဖြေရှင်းခြင်း

### Provider တစ်ခုသည် terminal တွင် အလုပ်လုပ်သော်လည်း ၎င်း၏ model များကို pi-web တွင် မတွေ့ရခြင်း

ထို provider သည် သင် `~/.zshrc` သို့မဟုတ် `~/.bashrc` တွင် သတ်မှတ်ထားသော variable တစ်ခုမှ login အချက်အလက်ကို ရယူနေခြင်း ဖြစ်နိုင်ပါသည်။ Login ဝင်ချိန်တွင် အလိုအလျောက် စတင်သော pi-web သည် ထိုဖိုင်များကို မဖတ်ပါ။ ထို variable ကို `~/.config/pi-web/env` ထဲတွင်လည်း ထည့်ပါ။

ဥပမာ၊ Claude Code သည် `CLAUDE_CODE_OAUTH_TOKEN` ဖြင့် login ဝင်ပါက-

1. ဤစာကြောင်းကို `~/.config/pi-web/env` ထဲသို့ `export` မပါ၊ မျက်တောင်အဖွင့်အပိတ် (quotes) မပါဘဲ ထည့်ပါ-

   ```
   CLAUDE_CODE_OAUTH_TOKEN=your-token-here
   ```

2. pi တွင် `/pi-web restart` ကို run ပါ။ ၎င်းသည် pi-web က run နေသော session များကို ရပ်တန့်စေပါသည်။

ထို့နောက် model များသည် model ရွေးချယ်သည့်နေရာတွင် ပေါ်လာပါမည်။ နောက်ပိုင်းတွင် token ကို ပြောင်းလဲပါက ဤဖိုင်ထဲတွင်လည်း ပြောင်းပြီး ထပ်မံ restart လုပ်ပါ။

macOS တွင် ဤအရာအတွက် beta.45 ထက် ပိုသစ်သော version လိုအပ်ပါသည်။ macOS သို့မဟုတ် Linux တွင် pi-web ကို ကိုယ်တိုင် စတင်ပါက ၎င်းသည် ဤဖိုင်ကို မဖတ်ပါ၊ သင် စတင်လိုက်သော terminal ၏ variable များကို အသုံးပြုပါသည်။
