# တပ်ဆင်ခြင်းနှင့် အသုံးပြုခြင်း

## လုပ်ဆောင်ချက်များ

### အဝေးမှ ထိန်းချုပ်ခြင်း

- မည်သည့် session ကိုမဆို browser မှ စာသား သို့မဟုတ် ပုံ ပူးတွဲဖိုင်များဖြင့် ဆက်လက်လုပ်ဆောင်နိုင်သည်
- ဖြေကြားနေဆဲ တုံ့ပြန်မှုကို နောက်ဆက်တွဲ message ဖြင့် လမ်းကြောင်းပြောင်းနိုင်သည်၊ သို့မဟုတ် ပြီးဆုံးချိန်တွင် ပို့ရန် message များကို တန်းစီထားနိုင်သည်
- prompt template များနှင့် skill များအတွက် `/` palette၊ project အတွင်းရှိ ဖိုင်နှင့် folder များအတွက် `@` autocomplete
- web UI မှ တိုက်ရိုက် မည်သည့် project path တွင်မဆို session အသစ် စတင်နိုင်သည်
- session တစ်ခုချင်းစီအလိုက် browser အတွင်း model ပြောင်းလဲခြင်းနှင့် thinking-level ရွေးချယ်ခြင်း
- session တစ်ခုချင်းစီ၏ worker အခြေအနေ (idle / running / error) ကို ပြသပြီး crash ဖြစ်ပါက အလိုအလျောက် ပြန်လည်ကောင်းမွန်စေသည်
- session အများအပြားကို တစ်ပြိုင်နက် လုပ်ဆောင်နိုင်သည် — တစ်ခုတွင် အလုပ်စတင်ထားပြီး အခြားတစ်ခု၏ stream ကို ကြည့်နိုင်သည်
- အချိန်ဇယားအတိုင်း prompt ကို run ပေးသော schedule များ (`/schedules`)၊ run တစ်ကြိမ်စီသည် session အသစ်တွင် ဖြစ်သည်
- session ဘေးတွင် အမြန်မေးခွန်းများ မေးရန် floating btw side chat များ
- commit မလုပ်ရသေးသော git diff ကို စစ်ဆေးပြီး လိုင်းများတွင် မှတ်ချက်ပေးကာ review ကို pi ထံ ပို့နိုင်သည်
- LAN တွင် ဘေးကင်းစွာ ဖွင့်ပေးနိုင်ရန် `PI_WEB_TOKEN` — loopback မဟုတ်သော bind ကို အတိအလင်း သတ်မှတ်တိုင်း မူလအတိုင်း လိုအပ်သည်

### Session များကို ဖတ်ရှုခြင်း

- session များကို project အလိုက် ကြည့်ရှုခြင်း၊ အမည်ဖြင့် ရှာဖွေခြင်းနှင့် message tree အပြည့်အစုံကို လမ်းညွှန်ကြည့်ရှုခြင်း
- sidebar မှ session များကို အမည်ပြောင်းခြင်း၊ session များ သို့မဟုတ် project တစ်ခုလုံးကို archive လုပ်ခြင်း သို့မဟုတ် ဖျက်ခြင်း
- အလိုအလျောက် session ခေါင်းစဉ်များ
- agent ရေးသားခဲ့သော ဖိုင်များနှင့် ပိုကြီးသော code block များအတွက် Artifacts tab၊ တူညီသော sidebar တွင် မှတ်စုများနှင့် annotation များ
- pi အလုပ်လုပ်နေဆဲတွင် တိုက်ရိုက် အပိုင်းလိုက် update များ (fsnotify မှတစ်ဆင့်၊ ~ms latency)
- လုပ်ဆောင်နေဆဲ session များကို လိုက်ကြည့်ရန် Follow mode
- message တစ်ခုချင်းစီသို့ deep link များ
- session တစ်ခုချင်းစီ၏ token၊ ကုန်ကျစရိတ်နှင့် model အသုံးပြုမှု
- တုံ့ပြန်မှု အဆင်သင့်ဖြစ်ချိန်တွင် အသံ၊ browser နှင့် (HTTPS မှတစ်ဆင့်) push အသိပေးချက်များ
- session ကို JSONL အဖြစ် download လုပ်နိုင်သည်
- session များ ဖွင့်ခြင်း၊ အဝေးမှ ဝင်ရန် QR၊ session sync နှင့် server နှင့် ၎င်း၏ token ကို စီမံခြင်းတို့အတွက် `/web`၊ `/remote`၊ `/refresh` နှင့် `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) pi command များ
- session တစ်ခုက pi-web ကို သဘာဝဘာသာစကားဖြင့် ထိန်းချုပ်နိုင်ရန် `/skill:pi-web` (`pi-web-ctl`) — session များ ဖန်တီးခြင်း၊ အမည်ပြောင်းခြင်းနှင့် message ပို့ခြင်း၊ project များ ထည့်ခြင်း၊ schedule များ၊ project scratchpad နှင့် setting များကို စီမံခြင်း

## လိုအပ်ချက်များ

- [Go](https://go.dev) 1.25+ (source မှ build လုပ်ရန်အတွက်သာ)
- browser chat/model ပြောင်းလဲခြင်းအတွက် သင့် `PATH` ပေါ်တွင် `pi` ရှိရမည်
- ရွေးချယ်နိုင်သည်- pull request များကို ပြသရန်နှင့် ဖွင့်ရန် `gh`
- Windows တွင်- pi ၏ shell tool အတွက် bash shell လိုအပ်သည် — [Git for Windows](https://git-scm.com/download/win) ဖြင့် လုံလောက်သည် (pi ၏ Windows docs ကို ကြည့်ပါ)

## တပ်ဆင်ခြင်း

### Pi package (အကြံပြုထားသည်)

```bash
pi install npm:@ygncode/pi-web@beta
```

ဤ command တစ်ခုတည်းက-
- npm pi package ကို pi ၏ package directory အောက်တွင် တပ်ဆင်သည်
- package ၏ `postinstall` script (`install.sh`၊ Windows တွင် `install.ps1`) ကို run သည်
- သင့် package version နှင့် platform နှင့် ကိုက်ညီသော pi-web binary ကို GitHub Releases မှ download လုပ်သည်
- ၎င်းကို `~/.pi/agent/bin/pi-web` (Windows တွင် `pi-web.exe`) သို့ တပ်ဆင်သည်
- login ဝင်ချိန်တွင် အလိုအလျောက် စတင်ရန် ပြင်ဆင်ပေးသည် (macOS တွင် launchd၊ Linux တွင် systemd၊ Windows တွင် Run-key launcher)
- `/web`၊ `/remote`၊ `/refresh` နှင့် `/pi-web` pi command များကို မှတ်ပုံတင်သည် (`token` နှင့် `set-token` အပါအဝင် subcommand များအတွက် `/pi-web help` ကို run ပါ)

Session ခေါင်းစဉ် အလိုအလျောက်ပေးခြင်းသည် pi-web တွင် ပါဝင်ပြီးဖြစ်ကာ (extension တွင် မဟုတ်ပါ) `/settings` စာမျက်နှာတွင် ပြင်ဆင်သတ်မှတ်နိုင်သည်။ မူလအတိုင်း ဖွင့်ထားသည်- pi-web သည် အခမဲ့ built-in word heuristic (AI မပါ) ကို သုံးကာ session များကို အလိုအလျောက် အမည်ပေးပြီး message အသစ်တိုင်းတွင် ခေါင်းစဉ်ကို ပြန်လည်ပေးသည်။ session တစ်ခုလျှင် တစ်ကြိမ်သာ ခေါင်းစဉ်ပေးရန် ပြောင်းနိုင်သည်၊ heuristic အစား ပိုကောင်းသော ခေါင်းစဉ်များ ရေးရန် model တစ်ခုကိုလည်း ရွေးနိုင်သည်။

Linux တွင် အလိုအလျောက်စတင်ခြင်းကို `~/.config/systemd/user/pi-web.service` ရှိ user systemd service အဖြစ် ပြင်ဆင်ထားသည်။ installer က ၎င်း၏ `ExecStart` ကို အမှန်တကယ် တပ်ဆင်ထားသော binary path သို့ ပြန်ရေးပေးသည်။ run နေချိန်တွင် Tailscale ရရှိနိုင်ပါက pi-web သည် localhost server ကို Tailscale Serve HTTPS ဖြင့် ထုတ်လွှင့်ပေးသည်။ user systemd မရရှိနိုင်ပါက `~/.pi/agent/bin/pi-web -o` ဖြင့် ကိုယ်တိုင် run ပါ။

သီးခြား project တစ်ခုအတွက်သာ တပ်ဆင်ရန် (`.pi/settings.json` မှတစ်ဆင့် သင့်အဖွဲ့နှင့် မျှဝေထားသည်)-

```bash
pi install -l npm:@ygncode/pi-web@beta
```

ထို့နောက် pi ကို ပြန်လည်စတင်ပါ (သို့မဟုတ် `/reload` ကို run ပါ)၊ ပြီးလျှင် `/web`၊ `/pi-web`၊ `/remote`၊ `/refresh` ကို အသုံးပြုပါ။ သင့် access token ကို `/pi-web token` နှင့် `/pi-web set-token` ဖြင့် စီမံပါ။

`@ygncode/pi-web` ကို အမည်ပြောင်းနေစဉ် npm သည် `ENOTEMPTY` ဖြင့် ရပ်သွားပါက npm ၏ ကျန်နေသော hidden backup directory များကို ဖယ်ရှားပြီး beta channel ကို ပြန်လည်တပ်ဆင်ပါ-

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### အမြန်တပ်ဆင်ခြင်း (build tool များ မလိုအပ်ပါ)

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

ဤသည်က နောက်ဆုံးထွက် pi-web binary ကို download လုပ်ပြီး `/usr/local/bin` (Windows တွင် `~/.pi/agent/bin`) သို့ တပ်ဆင်ကာ login ဝင်ချိန်တွင် အလိုအလျောက်စတင်ရန် ပြင်ဆင်ပေးသည်။ Go၊ Node သို့မဟုတ် pi မလိုအပ်ပါ။

### Binary ကို download လုပ်ခြင်း

ကြိုတင် build လုပ်ထားသော binary များကို [GitHub Release](https://github.com/ygncode/pi-web/releases) တစ်ခုစီတွင် ပူးတွဲထားသည်။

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
`web/dist` ကြိုတင်ရှိနေရန် လိုအပ်သည်။ `make build` က အဆင့်နှစ်ခုလုံးကို အစဉ်လိုက် လုပ်ဆောင်ပေးသည်။ ကိုယ်တိုင်
build လုပ်ပါက `go build ./cmd/pi-web` မတိုင်မီ
`npm --prefix web install && npm --prefix web run build` ကို run ပါ။

### တပ်ဆင်ထားသော instance နှင့်အတူ develop လုပ်ခြင်း

တပ်ဆင်ထားသော instance ကို port `31415` တွင် ဆက်လက် run ထားပြီး source
checkout ကို development mode ဖြင့် စတင်ပါ-

```bash
make dev
```

`http://127.0.0.1:31416` ကို ဖွင့်ပါ။ `make dev` သည် အတွင်းပိုင်းသုံး `PI_WEB_DEV=1`
development environment ကို သတ်မှတ်ပေးသောကြောင့် source checkout သည် session များ၊ setting များနှင့်
SQLite data ကို တပ်ဆင်ထားသော instance နှင့် မျှဝေသုံးစွဲပြီး development အတွက် runtime lock နှင့်
state ဖိုင်ကို သီးခြားထားရှိသည်။ ပုံမှန် တပ်ဆင်ထားသော instance များနှင့် ကိုယ်တိုင် စတင်ထားသော instance များသည်
မပြောင်းလဲဘဲ မူလ single-instance အပြုအမူကို ဆက်လက်ထိန်းသိမ်းထားသည်။

အလိုအလျောက် လုပ်ဆောင်မှုများ ထပ်နေခြင်းကို ကာကွယ်ရန် development mode သည်
schedule loop၊ chat-queue drainer၊ auto-titling သို့မဟုတ် push အသိပေးချက်များကို မ run ပါ။ development UI မှတစ်ဆင့်
တိုက်ရိုက်ပြုလုပ်သော request များမှာ ဆက်လက်အလုပ်လုပ်သည်။ တူညီသော
chat session ကို instance နှစ်ခုလုံးမှ တစ်ပြိုင်နက် မထိန်းချုပ်ပါနှင့်။ process တစ်ခုစီတွင် ကိုယ်ပိုင် RPC worker
manager ရှိသည်။

`make dev` သည် Go hot reload အတွက် [Air](https://github.com/air-verse/air) လိုအပ်သည်-

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` သည် development harness အတွင်းပိုင်း ချိတ်ဆက်မှုသာဖြစ်ပြီး ပံ့ပိုးထားသော production
multi-instance mode မဟုတ်ပါ။

## ဖယ်ရှားခြင်း

```bash
pi remove npm:@ygncode/pi-web@beta
```

ဤသည်က package ၏ `preuninstall` script (`uninstall.sh`၊ Windows တွင် `uninstall.ps1`)
ကို run ပြီး လုပ်ဆောင်နေသော instance ကို ရပ်ကာ အောက်ပါတို့ကို ဖယ်ရှားသည်-

- pi-web binary (`~/.pi/agent/bin/pi-web`၊ သို့မဟုတ် standalone တပ်ဆင်မှုများအတွက် `/usr/local/bin/pi-web`)
- version ဖိုင် (`~/.pi/agent/pi-web-version`)
- runtime state ဖိုင် (`~/.pi/agent/pi-web/pi-web-state.json`)
- အလိုအလျောက်စတင်ရန် config (macOS တွင် launchd plist၊ Linux တွင် systemd user service၊ Windows တွင် Run-key entry + launcher script များ)

နောက်မှ ပြန်လည်တပ်ဆင်ပါက ရပ်ခဲ့သည့်နေရာမှ ဆက်လုပ်နိုင်ရန် သင့် data ကို ထိန်းသိမ်းထားသည်-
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

မူလအတိုင်း pi-web သည် `127.0.0.1` သို့ bind လုပ်သည်။ Tailscale သည် MagicDNS ဖြင့် run နေပြီး **`PI_WEB_TOKEN` ကိုလည်း သတ်မှတ်ထားပါက** pi-web သည် `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` ကိုပါ run ပြီး HTTPS tailnet URL ကို ပြသပေးသည်။ token မရှိပါက pi-web သည် loopback တွင်သာ နေပြီး Tailscale Serve ကို ကျော်သွားသောကြောင့် tailnet peer များသည် authentication မပါဘဲ agent ထံ မရောက်နိုင်ပါ။ loopback မဟုတ်သော bind ကို အတိအလင်း သတ်မှတ်တိုင်း `PI_WEB_TOKEN` ကိုလည်း သတ်မှတ်ထားရန် လိုအပ်သည်။ local စမ်းသပ်မှုအတွက် ဤကန့်သတ်ချက်ကို ကျော်ရန် `--insecure` ကို ထည့်ပါ။

## အဝေးမှ ဝင်ရောက်ခြင်း

pi-web ကို local တွင်သာ listen လုပ်ထားစေပြီး tailnet ပေါ်ရှိ သင့်ဖုန်း သို့မဟုတ် laptop မှ ပြသထားသော Tailscale HTTPS URL ကို အသုံးပြုပါ။

macOS တွင် Tailscale ကို ကိုယ်တိုင် တပ်ဆင်ဖွင့်ပြီး administrator prompt ကို ခွင့်ပြုကာ sign in ဝင်ပါ။ ထို့နောက် `/pi-web restart` ကို run ပြီး `/remote` ကို ဆက် run ပါ။

Linux တွင် pi-web ကို မတပ်ဆင်မီ/မ run မီ သင့် user ကို Tailscale စီမံခွင့် ပေးပါ၊ သို့မဟုတ်ပါက `tailscale serve` သည် sudo လိုအပ်နိုင်ပြီး အလိုအလျောက်စတင်ခြင်း မအောင်မြင်နိုင်ပါ-

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> မူလအတိုင်း `PI_WEB_TOKEN` ကို မသတ်မှတ်ထားပါက pi-web သည် loopback မဟုတ်သော address သို့ bind လုပ်ရန် ငြင်းဆန်သည် — သို့မဟုတ်ပါက bind လုပ်ထားသော address သို့ ရောက်နိုင်သူ မည်သူမဆို session များကို ကြည့်နိုင်ပြီး pi ထံ ညွှန်ကြားချက်များ ပို့နိုင်မည်ဖြစ်သည်။ local network စမ်းသပ်မှုအတွက် ဤအကာအကွယ်ကို ကျော်ရန် `--insecure` ကို ထည့်ပါ။ **`--insecure` ကို Tailscale သို့မဟုတ် သင့်စက်ပြင်ပမှ ရောက်နိုင်သော မည်သည့် address တွင်မျှ မသုံးပါနှင့်။**
>
> client များသည် token ကို `Authorization: Bearer <token>` header၊ `X-Pi-Token` header မှတစ်ဆင့် သို့မဟုတ် `?token=<token>` (သို့မဟုတ် login prompt) မှတစ်ဆင့် တစ်ကြိမ် ပေးပို့နိုင်သည်။ token သည် query string မှတစ်ဆင့် ရောက်လာပါက pi-web သည် `pi_token` cookie ကို သတ်မှတ်ပြီး token ဖယ်ထုတ်ထားသော တူညီသည့် URL သို့ redirect လုပ်သောကြောင့် ၎င်းသည် address bar သို့မဟုတ် browser history တွင် ကျန်မနေပါ။ script များနှင့် automation အတွက် header ပုံစံကို ဦးစားပေးသုံးပါ။

## သင့်အခြားစက်များကို အသုံးပြုခြင်း

pi-web တစ်ခုတည်းက သင့်အခြားစက်များ (ဥပမာ desktop နှင့် home server) ပေါ်ရှိ pi session များကို ပြသပြီး ဆက်လက်လုပ်ဆောင်နိုင်သည်။ စက်တစ်လုံးတွင် pi-web ကို ဖွင့်လိုက်လျှင် ၎င်းက အခြားစက်များသို့ Tailscale မှတစ်ဆင့် ချိတ်ဆက်သည်။ စက်တစ်လုံးစီသည် ကိုယ်ပိုင် session များ၊ repo များ၊ tool များနှင့် model login ကို ဆက်လက်ထားရှိသည်။

> **လုံခြုံရေး-** ဤ pi-web ကို အသုံးပြုနိုင်သူ မည်သူမဆို ၎င်းတွင် သင်ထည့်ထားသော စက်တိုင်းပေါ်တွင် command များ run နိုင်သည်။ သင်ပိုင်ဆိုင်သော စက်များကိုသာ ထည့်ပါ၊ token နှစ်ခုလုံးကို လျှို့ဝှက်ထားပါ၊ ထိုစက်များကို စက်များကိုယ်တိုင်ကဲ့သို့ပင် သင်ယုံကြည်ရသော pi-web တွင်သာ ထည့်ပါ။ ဝင်ရောက်ခွင့်သည် တစ်ဖက်သတ်ဖြစ်သည်- သင်ထည့်လိုက်သော စက်က ဤစက်ကို အသုံးမပြုနိုင်ပါ။

**သင်ထည့်လိုသော စက်တစ်လုံးစီတွင်-**

1. pi ကို တပ်ဆင်ပြီး model provider တစ်ခုသို့ login ဝင်ပါ။
2. Tailscale ကို တပ်ဆင်ပြီး တူညီသော tailnet သို့ ဝင်ပါ။
3. pi-web ကို တပ်ဆင်ပါ။ **Settings → Machines** ပါဝင်သော version ဖြစ်ရမည်။
4. pi အတွင်းမှ `/pi-web status` ဖြင့် ၎င်း၏ URL ကိုလည်းကောင်း၊ `/pi-web token` ဖြင့် ၎င်း၏ token ကိုလည်းကောင်း ရှာပါ။ `remote:` URL ကို သုံးပြီး `?token=` နှင့် ၎င်းနောက်ရှိ အရာအားလုံးကို ချန်ထားပါ။ `https://machine.tailnet.ts.net:31415` ကဲ့သို့ ဖြစ်သင့်သည်။

**သင် pi-web ကို ဖွင့်သည့် စက်တွင်-**

1. ၎င်းတွင်လည်း token ရှိကြောင်း သေချာပါစေ။ token မရှိပါက pi-web သည် စက်များ ထည့်ရန် ငြင်းဆန်သည်။ `/pi-web token` က token မရှိကြောင်း ပြပါက `/pi-web set-token <token>` ဖြင့် သတ်မှတ်ပြီး `/pi-web restart` ကို run ပါ။ ပြန်လည်စတင်ခြင်းသည် လုပ်ဆောင်နေသော session များကို ရပ်စေသည်။
2. **Settings → Machines** ကို ဖွင့်ပြီး **Add machine** ကို ရွေးပါ။
3. Tailscale URL နှင့် အခြားစက်၏ token ကို ထည့်ပါ၊ **Test connection** ကို ရွေးပြီးနောက် သိမ်းဆည်းပါ။

ယခု header တွင် စက်ခလုတ်တစ်ခု ပေါ်လာမည်။ ၎င်းသည် **All machines** ဖြင့် စတင်ပြီး အရာအားလုံးကို တစ်နေရာတည်းတွင် ပြသည်-

- sidebar သည် စက်တိုင်း၏ project များနှင့် session များကို စက်အလိုက် အုပ်စုဖွဲ့၍ ပြသည်။
- **Manage Projects** တွင် သင်ပြောင်းလဲနေသော စက်ကို ရွေးရန် **Machine** menu ရှိသည်။
- ရှာဖွေခြင်း (`⌘K`) သည် သင်စာရိုက်လိုက်သည်နှင့် စက်တိုင်းပေါ်ရှိ session များကို ရှာပေးသည်။

message box အောက်ရှိ bar သည် session ၏ စက်က CPU နှင့် memory မည်မျှ သုံးနေသည်ကို ပြသည်။ ၎င်းကို **Settings → Session Display** အောက်တွင် ပိတ်နိုင်သည်။

စက်တစ်လုံးချင်းစီကို ကြည့်ရန် header ခလုတ်မှ ရွေးပါ။ pi-web သည် သင့်ရွေးချယ်မှုကို ဤ browser တွင် မှတ်ထားသည်။

session တစ်ခုစီသည် ၎င်း၏ ကိုယ်ပိုင်စက်ပေါ်တွင်သာ ဆက်လက် run ပြီး message box က မည်သည့်စက်ဖြစ်ကြောင်း ပြသည်။ session ၏ ဖိုင်များ၊ git၊ မှတ်စုများ၊ model များနှင့် MCP server များသည် ထိုစက်နှင့် သက်ဆိုင်ပြီး ၎င်းမှ သင်ဖွင့်သော schedule များလည်း ထိုနည်းတူဖြစ်သည်။ သင့် theme၊ font များ၊ ဘာသာစကားနှင့် အသံများသည် စက်အားလုံးတွင် အတူတူပင် ဖြစ်သည်။ စက်အမျိုးမျိုးမှ session များကို tab အမျိုးမျိုးတွင် ဖွင့်ထားနိုင်သည်။ session tab အများအပြားကို တစ်ပြိုင်နက် ဖွင့်ထားရန် Tailscale HTTPS URL ကို သုံးပါ- `http://127.0.0.1` မှတစ်ဆင့်ဆိုလျှင် တတိယမြောက် tab သည် load မလုပ်တော့ခြင်း ဖြစ်နိုင်သည်။

| အခြေအနေ | လုပ်ဆောင်ရန် |
|---|---|
| Ready | ဘာမှ လုပ်ရန်မလိုပါ |
| Offline | အခြားစက်များ ဆက်လက်အလုပ်လုပ်သည်။ ထိုစက် ဖွင့်ထားခြင်း၊ Tailscale သို့ ချိတ်ဆက်ထားခြင်းနှင့် pi-web run နေခြင်း ရှိမရှိ စစ်ဆေးပါ |
| Token rejected | ၎င်း၏ token ပြောင်းသွားပြီ။ စက်ကို edit လုပ်ပြီး token အသစ်ကို ထည့်ပါ |
| Needs a pi-web update | ထိုစက်ပေါ်ရှိ pi-web ကို update လုပ်ပါ |
| pi has no usable model | ထိုစက်ပေါ်ရှိ pi တွင် model provider တစ်ခုသို့ login ဝင်ပါ |

စက်တစ်လုံးကို ဖယ်ရှားခြင်းသည် စာရင်းမှသာ ဖယ်ထုတ်ခြင်းဖြစ်ပြီး ၎င်း၏ session များသည် မူလနေရာတွင်ပင် ရှိနေသည်။ ဝင်ရောက်ခွင့်ကို ရုပ်သိမ်းရန် (ဥပမာ laptop ပျောက်ဆုံးပြီးနောက်) ၎င်းတွင် ထည့်ထားခဲ့သော စက်များပေါ်ရှိ `PI_WEB_TOKEN` ကို ပြောင်းပြီး ထိုစက်တစ်လုံးစီတွင် pi-web ကို ပြန်လည်စတင်ပါ။

သင်ထည့်သော token များကို `~/.pi/agent/pi-web/machines.json` တွင် သိမ်းဆည်းထားပြီး သင့် user သာ ဖတ်နိုင်သည်။

## Browser Chat

session စာမျက်နှာတစ်ခုကို ဖွင့်ပြီး ထို session ကိုပင် ဆက်လက်လုပ်ဆောင်ရန် အောက်ခြေရှိ composer ကို သုံးပါ။

- `Enter` က ပို့ပြီး `Shift+Enter` က လိုင်းအသစ် ထည့်သည်
- ပုံများကို composer ထဲသို့ တိုက်ရိုက် paste လုပ်ပါ၊ သို့မဟုတ် attach ခလုတ်ဖြင့် ရွေးပါ
- model picker နှင့် thinking-level selector တို့သည် composer toolbar တွင် ရှိသည် — ပြောင်းလဲမှုများသည် နောက်ကွယ်ရှိ pi worker တွင် ချက်ချင်း သက်ရောက်သည်
- pi အလုပ်လုပ်နေစဉ် `Enter` က run ပြီးဆုံးသည်အထိ message ကို တန်းစီထားပြီး `Ctrl+Enter` (သို့မဟုတ် `⌘Enter`) က လက်ရှိတုံ့ပြန်မှုကို လမ်းကြောင်းပြောင်းပေးသည်။ ဖုန်းတွင် message ကို တန်းစီထားပြီး လမ်းကြောင်းပြောင်းရန် ၎င်း၏ အတန်းရှိ မြှားကို နှိပ်ပါ။ stop ခလုတ်က run ကို ပယ်ဖျက်သည်
- prompt template များနှင့် skill များအတွက် message အစတွင် `/` ကို ရိုက်ပါ၊ ဖိုင် သို့မဟုတ် folder path အတွက် မည်သည့်နေရာတွင်မဆို `@` ကို ရိုက်ပါ
- လုပ်ဆောင်နေသော session တစ်ခုစီတွင် ကိုယ်ပိုင် သီးသန့် `pi --mode rpc` worker ရှိသောကြောင့် မတူညီသော session များသည် တစ်ခုကိုတစ်ခု မပိတ်ဆို့ပါ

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
> `init/pi-web.service` ကို `/etc/systemd/system/` သို့ copy ကူးပြီး `sudo systemctl` ကို သုံးပါ။

### Windows

installer က admin ခွင့်ပြုချက် မလိုဘဲ ဤအရာကို အလိုအလျောက် ပြင်ဆင်ပေးသည်-
`HKCU\Software\Microsoft\Windows\CurrentVersion\Run` အောက်ရှိ `pi-web` entry က
login ဝင်ချိန်တွင် `~/.config/pi-web/pi-web-start.vbs` ကို ဖွင့်ပြီး ၎င်းက `~/.config/pi-web/env`
(`PI_WEB_TOKEN`, `PATH`, ...) ကို load လုပ်ပြီးနောက် binary ကို
ဖျောက်ထားသည့်ပုံစံဖြင့် (console window မပါဘဲ) စတင်သည်။

ကိုယ်တိုင် စီမံရန်-

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Windows တွင် service ကြီးကြပ်မှု မရှိပါ- pi-web crash ဖြစ်ပါက နောက်တစ်ကြိမ် login ဝင်သည်အထိ
ရပ်နေမည်ဖြစ်သည် (အခြား platform များတွင် launchd/systemd က ၎င်းကို အလိုအလျောက်
ပြန်လည်စတင်ပေးသည်)။
