# ထည့်သွင်းခြင်းနှင့် အသုံးပြုခြင်း

## အင်္ဂါရပ်များ

### အဝေးမှ ထိန်းချုပ်ခြင်း

- မည်သည့် session ကိုမဆို browser မှ စာသား သို့မဟုတ် ပုံ ပူးတွဲဖိုင်များဖြင့် ဆက်လုပ်နိုင်ခြင်း
- လုပ်ဆောင်နေဆဲ အဖြေကို ထပ်ဆင့်စာဖြင့် လမ်းကြောင်းပြောင်းပေးခြင်း သို့မဟုတ် ပြီးဆုံးချိန်တွင် ပို့ရန် မက်ဆေ့ချ်များကို တန်းစီထားခြင်း
- prompt template များနှင့် skill များအတွက် `/` palette၊ project အတွင်းရှိ ဖိုင်နှင့် folder များအတွက် `@` autocomplete
- web UI မှ တိုက်ရိုက် မည်သည့် project လမ်းကြောင်းတွင်မဆို session အသစ်စတင်နိုင်ခြင်း
- session တစ်ခုချင်းစီအလိုက် browser ထဲမှ model ပြောင်းခြင်းနှင့် thinking-level ရွေးချယ်ခြင်း
- session တစ်ခုချင်းစီ၏ worker အခြေအနေ (idle / running / error) နှင့် crash ဖြစ်ပါက အလိုအလျောက် ပြန်လည်ထူထောင်ခြင်း
- session များစွာကို အပြိုင်လုပ်ဆောင်ခြင်း — တစ်ခုတွင် အလုပ်စတင်ထားပြီး အခြားတစ်ခု၏ stream ကို ကြည့်နိုင်သည်
- အချိန်သတ်မှတ်၍ prompt ကို run ပေးသော schedule များ (`/schedules`)၊ run တိုင်းသည် session အသစ်တစ်ခုတွင် ဖြစ်သည်
- session ဘေးတွင် မေးခွန်းတိုများ မေးရန် floating btw side chat များ
- commit မလုပ်ရသေးသော git diff ကို ပြန်လည်စစ်ဆေး၊ စာကြောင်းများပေါ်တွင် မှတ်ချက်ပေးပြီး review ကို pi ထံ ပို့နိုင်ခြင်း
- LAN ပေါ်တွင် ဘေးကင်းစွာ ဖွင့်ပေးရန် `PI_WEB_TOKEN` — loopback မဟုတ်သော bind ကို တိတိကျကျ သတ်မှတ်သည့်အခါတိုင်း ပုံသေအားဖြင့် လိုအပ်သည်

### Session များ ဖတ်ရှုခြင်း

- session များကို project အလိုက် ကြည့်ရှု၊ အမည်ဖြင့် ရှာဖွေပြီး message tree တစ်ခုလုံးကို လှည့်လည်ကြည့်ရှုနိုင်ခြင်း
- sidebar မှ session များကို အမည်ပြောင်းခြင်း၊ session သို့မဟုတ် project တစ်ခုလုံးကို archive လုပ်ခြင်း သို့မဟုတ် ဖျက်ခြင်း
- session ခေါင်းစဉ်များ အလိုအလျောက် ပေးခြင်း
- agent ရေးသားခဲ့သော ဖိုင်များနှင့် ပိုကြီးသော code block များအတွက် Artifacts tab၊ မှတ်စုများနှင့် annotation များကလည်း ထို sidebar ထဲတွင်ပင် ရှိသည်
- Activity view - အတွေးများနှင့် tool call များ၏ အစုတစ်ခုစီသည် chat ထဲတွင် စာကြောင်းတစ်ကြောင်းသာ ဖြစ်သည်၊ အဆင့်များကို ကြည့်ရန် ၎င်းကို နှိပ်ပါ။ **Settings → Session Display** အောက်တွင် ပိတ်နိုင်သည်
- pi လုပ်ဆောင်နေဆဲတွင် တိုက်ရိုက် အဆင့်လိုက် update များ (fsnotify မှတစ်ဆင့်၊ ~ms latency)
- လက်ရှိ active ဖြစ်နေသော session များကို လိုက်ကြည့်ရန် Follow mode
- မက်ဆေ့ချ်တစ်ခုချင်းစီသို့ deep link များ
- session တစ်ခုချင်းစီ၏ token၊ ကုန်ကျစရိတ်နှင့် model အသုံးပြုမှု
- အဖြေ အဆင်သင့်ဖြစ်သောအခါ အသံ၊ browser နှင့် (HTTPS မှတစ်ဆင့်) push အသိပေးချက်များ
- session ကို JSONL အဖြစ် download လုပ်ခြင်း
- session များ ဖွင့်ရန်၊ remote QR၊ session sync နှင့် server နှင့် ၎င်း၏ token ကို စီမံရန် `/web`၊ `/remote`၊ `/refresh` နှင့် `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) pi command များ
- session တစ်ခုက pi-web ကို သဘာဝဘာသာစကားဖြင့် မောင်းနှင်နိုင်ရန် `/skill:pi-web` (`pi-web-ctl`) - session များ ဖန်တီး၊ အမည်ပြောင်း၊ မက်ဆေ့ချ်ပို့ခြင်း၊ project များ ထည့်ခြင်း၊ schedule၊ project scratchpad နှင့် setting များကို စီမံခြင်း

## လိုအပ်ချက်များ

- [Go](https://go.dev) 1.25+ (source မှ build လုပ်ရန်အတွက်သာ)
- browser chat/model ပြောင်းခြင်းအတွက် သင့် `PATH` ပေါ်တွင် `pi` ရှိရန်
- မဖြစ်မနေ မဟုတ်ပါ - pull request များ ပြသရန်နှင့် ဖွင့်ရန် `gh`
- Windows တွင် - pi ၏ shell tool အတွက် bash shell လိုအပ်သည် — [Git for Windows](https://git-scm.com/download/win) ဖြင့် လုံလောက်ပါသည် (pi ၏ Windows docs ကို ကြည့်ပါ)

## ထည့်သွင်းခြင်း

### Pi package (အကြံပြုထားသည်)

```bash
pi install npm:@ygncode/pi-web@beta
```

ဤ command တစ်ခုတည်းက -
- npm pi package ကို pi ၏ package directory အောက်တွင် ထည့်သွင်းသည်
- package ၏ `postinstall` script (`install.sh`၊ Windows တွင် `install.ps1`) ကို run သည်
- သင့် package version နှင့် platform နှင့် ကိုက်ညီသော pi-web binary ကို GitHub Releases မှ download လုပ်သည်
- ၎င်းကို `~/.pi/agent/bin/pi-web` (Windows တွင် `pi-web.exe`) သို့ ထည့်သွင်းသည်
- login ဝင်ချိန်တွင် အလိုအလျောက် စတင်ရန် ပြင်ဆင်ပေးသည် (macOS တွင် launchd၊ Linux တွင် systemd၊ Windows တွင် Run-key launcher)
- `/web`၊ `/remote`၊ `/refresh` နှင့် `/pi-web` pi command များကို မှတ်ပုံတင်သည် (`token` နှင့် `set-token` အပါအဝင် ၎င်း၏ subcommand များအတွက် `/pi-web help` ကို run ပါ)

Session ခေါင်းစဉ် အလိုအလျောက်ပေးခြင်းသည် (extension တွင် မဟုတ်ဘဲ) pi-web ထဲတွင် ပါဝင်ပြီး `/settings` စာမျက်နှာတွင် ပြင်ဆင်နိုင်သည်။ ၎င်းသည် ပုံသေအားဖြင့် ဖွင့်ထားသည် - pi-web သည် အခမဲ့ built-in စကားလုံး heuristic (AI မဟုတ်) ကို အသုံးပြု၍ session များကို အလိုအလျောက် အမည်ပေးပြီး မက်ဆေ့ချ်အသစ်တိုင်းတွင် ခေါင်းစဉ်ပြန်ပေးသည်။ session တစ်ခုလျှင် တစ်ကြိမ်သာ ခေါင်းစဉ်ပေးရန် ပြောင်းနိုင်သလို၊ heuristic အစား ပိုမိုကောင်းမွန်သော ခေါင်းစဉ်များ ရေးပေးရန် model တစ်ခုကိုလည်း ရွေးနိုင်သည်။

Linux တွင် အလိုအလျောက်စတင်ခြင်းကို `~/.config/systemd/user/pi-web.service` ရှိ user systemd service အဖြစ် ပြင်ဆင်ထားသည်။ installer သည် ၎င်း၏ `ExecStart` ကို အမှန်တကယ် ထည့်သွင်းထားသော binary လမ်းကြောင်းသို့ ပြန်ရေးပေးသည်။ run နေချိန်တွင် Tailscale ရနိုင်ပါက pi-web သည် localhost server ကို Tailscale Serve HTTPS ဖြင့် ထုတ်လွှင့်ပေးသည်။ user systemd မရနိုင်ပါက `~/.pi/agent/bin/pi-web -o` ဖြင့် ကိုယ်တိုင် run ပါ။

project တစ်ခုတည်းအတွက်သာ ထည့်သွင်းရန် (`.pi/settings.json` မှတစ်ဆင့် သင့်အဖွဲ့နှင့် မျှဝေသည်) -

```bash
pi install -l npm:@ygncode/pi-web@beta
```

ထို့နောက် pi ကို restart လုပ်ပါ (သို့မဟုတ် `/reload` ကို run ပါ)၊ ပြီးလျှင် `/web`၊ `/pi-web`၊ `/remote`၊ `/refresh` ကို အသုံးပြုပါ။ သင့် access token ကို `/pi-web token` နှင့် `/pi-web set-token` ဖြင့် စီမံပါ။

`@ygncode/pi-web` ကို အမည်ပြောင်းနေစဉ် npm သည် `ENOTEMPTY` ဖြင့် ရပ်သွားပါက npm ၏ ဟောင်းနွမ်းကျန်ရစ်နေသော hidden backup directory များကို ဖယ်ရှားပြီး beta channel ကို ပြန်ထည့်သွင်းပါ -

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### အမြန်ထည့်သွင်းခြင်း (build tool မလိုပါ)

macOS / Linux -

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell) -

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

၎င်းသည် နောက်ဆုံးထွက် pi-web binary ကို download လုပ်ပြီး `/usr/local/bin` (Windows တွင် `~/.pi/agent/bin`) သို့ ထည့်သွင်းကာ login ဝင်ချိန်တွင် အလိုအလျောက် စတင်ရန် ပြင်ဆင်ပေးသည်။ Go၊ Node သို့မဟုတ် pi မလိုအပ်ပါ။

### Binary download လုပ်ခြင်း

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

ထို့နောက် ၎င်းကို သင့် PATH သို့ ရွှေ့ပါ -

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

frontend bundle ကို `web/assets_embed.go` က embed လုပ်သောကြောင့် `go build` အတွက်
`web/dist` အရင်ရှိနေရန် လိုအပ်သည်။ `make build` သည် အဆင့်နှစ်ခုလုံးကို အစဉ်လိုက် လုပ်ပေးသည်။ ကိုယ်တိုင်
build လုပ်ပါက `go build ./cmd/pi-web` မတိုင်မီ
`npm --prefix web install && npm --prefix web run build` ကို run ပါ။

### ထည့်သွင်းပြီးသား instance နှင့်အတူ develop လုပ်ခြင်း

ထည့်သွင်းထားသော instance ကို port `31415` ပေါ်တွင် ဆက်လက် run ထားပြီး source
checkout ကို development mode ဖြင့် စတင်ပါ -

```bash
make dev
```

`http://127.0.0.1:31416` ကို ဖွင့်ပါ။ `make dev` သည် အတွင်းပိုင်း `PI_WEB_DEV=1`
development environment ကို သတ်မှတ်သဖြင့် source checkout သည် ထည့်သွင်းထားသော instance နှင့် session၊ setting နှင့်
SQLite data များကို မျှဝေသုံးစွဲသော်လည်း သီးခြား development
runtime lock နှင့် state file ကို ထားရှိသည်။ ပုံမှန် ထည့်သွင်းထားသော နှင့် ကိုယ်တိုင်စတင်ထားသော instance များမှာ
မပြောင်းလဲဘဲ မူလ single-instance အပြုအမူကို ဆက်လက်ထိန်းသိမ်းထားသည်။

အလိုအလျောက်အလုပ်များ ထပ်မဖြစ်စေရန် development mode သည်
schedule loop၊ chat-queue drainer၊ ခေါင်းစဉ်အလိုအလျောက်ပေးခြင်း သို့မဟုတ် push အသိပေးချက်များကို မ run ပါ။
development UI မှတစ်ဆင့် တိုက်ရိုက်ပြုလုပ်သော request များမူ အလုပ်လုပ်ဆဲ ဖြစ်သည်။ chat session တစ်ခုတည်းကို
instance နှစ်ခုလုံးမှ တစ်ပြိုင်နက် မမောင်းနှင်ပါနှင့်။ process တစ်ခုစီတွင် ကိုယ်ပိုင် RPC worker
manager ရှိသည်။

`make dev` သည် Go hot reload အတွက် [Air](https://github.com/air-verse/air) လိုအပ်သည် -

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` သည် development အတွက် အထောက်အကူ ယန္တရားသာ ဖြစ်ပြီး production တွင် ပံ့ပိုးထားသော
multi-instance mode မဟုတ်ပါ။

## ဖြုတ်ချခြင်း

```bash
pi remove npm:@ygncode/pi-web@beta
```

၎င်းသည် package ၏ `preuninstall` script (`uninstall.sh`၊ Windows တွင် `uninstall.ps1`)
ကို run ပြီး၊ ထို script က လုပ်ဆောင်နေသော instance ကို ရပ်ကာ အောက်ပါတို့ကို ဖယ်ရှားသည် -

- pi-web binary (`~/.pi/agent/bin/pi-web`၊ သို့မဟုတ် standalone install များအတွက် `/usr/local/bin/pi-web`)
- version file (`~/.pi/agent/pi-web-version`)
- runtime state file (`~/.pi/agent/pi-web/pi-web-state.json`)
- အလိုအလျောက်စတင်ရေး config (macOS တွင် launchd plist၊ Linux တွင် systemd user service၊ Windows တွင် Run-key entry + launcher script များ)

နောက်ပိုင်း ပြန်ထည့်သွင်းသောအခါ ရပ်ခဲ့သည့်နေရာမှ ဆက်နိုင်ရန် သင့် data များကို ထိန်းသိမ်းထားသည် -
`~/.pi/agent/pi-web.sqlite`၊ `~/.pi/agent/sessions/` အောက်ရှိ သင့် session ဖိုင်များ
နှင့် `~/.config/pi-web/env` (`PI_WEB_TOKEN` အပါအဝင်)။ အားလုံး အသစ်ကနေ ပြန်စလိုပါက ၎င်းတို့ကို ကိုယ်တိုင် ဖယ်ရှားပါ။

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

ပုံသေအားဖြင့် pi-web သည် `127.0.0.1` သို့ bind လုပ်သည်။ Tailscale သည် MagicDNS ဖြင့် run နေပြီး **`PI_WEB_TOKEN` သတ်မှတ်ထားပါက** pi-web သည် `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` ကိုလည်း run ကာ HTTPS tailnet URL ကို print ထုတ်ပေးသည်။ token မရှိပါက pi-web သည် loopback တွင်သာ ရှိနေပြီး Tailscale Serve ကို ကျော်သွားသဖြင့် tailnet peer များသည် authentication မပါဘဲ agent ကို မရောက်ရှိနိုင်ပါ။ loopback မဟုတ်သော bind ကို တိတိကျကျ သတ်မှတ်ပါကလည်း `PI_WEB_TOKEN` သတ်မှတ်ထားရန် လိုအပ်သည်။ local စမ်းသပ်မှုအတွက် ကျော်လိုပါက `--insecure` ကို ထည့်ပါ။

## အဝေးမှ ချိတ်ဆက်အသုံးပြုခြင်း

pi-web ကို local တွင် listen လုပ်ထားပြီး၊ tailnet ပေါ်ရှိ သင့်ဖုန်း သို့မဟုတ် laptop မှ print ထုတ်ပေးသော Tailscale HTTPS URL ကို အသုံးပြုပါ။

macOS တွင် Tailscale ကို ထည့်သွင်းပြီး ကိုယ်တိုင်ဖွင့်ပါ၊ administrator prompt ကို ခွင့်ပြုပြီး sign in ဝင်ပါ။ ထို့နောက် `/pi-web restart` ကို run ပြီး `/remote` ကို ဆက် run ပါ။

Linux တွင် pi-web ကို ထည့်သွင်း/run မလုပ်မီ သင့် user ကို Tailscale စီမံခွင့် ပေးပါ၊ မဟုတ်ပါက `tailscale serve` သည် sudo လိုအပ်နိုင်ပြီး အလိုအလျောက်စတင်ခြင်း မအောင်မြင်နိုင်ပါ -

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> ပုံသေအားဖြင့် `PI_WEB_TOKEN` မသတ်မှတ်ထားပါက pi-web သည် loopback မဟုတ်သော address သို့ bind လုပ်ရန် ငြင်းဆိုသည် — မဟုတ်ပါက bind လုပ်ထားသော address ကို ရောက်ရှိနိုင်သူတိုင်း session များကို ကြည့်ရှုနိုင်ပြီး pi ထံ ညွှန်ကြားချက်များ ပို့နိုင်မည် ဖြစ်သည်။ local network စမ်းသပ်မှုအတွက် ဤအကာအကွယ်ကို ကျော်ရန် `--insecure` ကို ထည့်ပါ။ **Tailscale ပေါ်တွင် သို့မဟုတ် သင့်စက်အပြင်ဘက်မှ ရောက်ရှိနိုင်သော မည်သည့် address တွင်မဆို `--insecure` ကို မသုံးပါနှင့်။**
>
> Client များသည် token ကို `Authorization: Bearer <token>` header၊ `X-Pi-Token` header မှတစ်ဆင့်၊ သို့မဟုတ် `?token=<token>` (သို့မဟုတ် login prompt) မှတစ်ဆင့် တစ်ကြိမ် ပေးနိုင်သည်။ token သည် query string မှတစ်ဆင့် ရောက်လာသောအခါ pi-web သည် `pi_token` cookie ကို သတ်မှတ်ပြီး token ဖယ်ထားသော URL တူသို့ redirect လုပ်သဖြင့် address bar သို့မဟုတ် browser history တွင် ကျန်မနေပါ။ script နှင့် automation များအတွက် header ပုံစံကို ဦးစားပေးပါ။

## သင်၏ အခြားစက်များကို အသုံးပြုခြင်း

pi-web တစ်ခုက သင့်အခြားစက်များ (ဥပမာ desktop နှင့် home server) ပေါ်ရှိ pi session များကို ပြသပြီး ဆက်လုပ်နိုင်သည်။ သင်သည် စက်တစ်လုံးတွင် pi-web ကို ဖွင့်ပြီး ၎င်းက အခြားစက်များသို့ Tailscale မှတစ်ဆင့် ချိတ်ဆက်သည်။ စက်တစ်လုံးစီသည် ကိုယ်ပိုင် session၊ repo၊ tool နှင့် model login ကို ထားရှိသည်။

> **လုံခြုံရေး -** ဤ pi-web ကို အသုံးပြုနိုင်သူတိုင်း ၎င်းထဲသို့ သင်ထည့်ထားသော စက်တိုင်းပေါ်တွင် command များ run နိုင်သည်။ သင်ပိုင်ဆိုင်သော စက်များကိုသာ ထည့်ပါ၊ token နှစ်ခုလုံးကို လျှို့ဝှက်ထားပါ၊ ပြီးလျှင် စက်များကိုယ်တိုင်ကို ယုံကြည်သကဲ့သို့ ယုံကြည်ရသော pi-web ထဲသို့သာ ထည့်ပါ။ ဝင်ရောက်ခွင့်သည် တစ်လမ်းသွားဖြစ်သည် - သင်ထည့်လိုက်သော စက်က ဤစက်ကို အသုံးမပြုနိုင်ပါ။

**သင်ထည့်လိုသော စက်တိုင်းပေါ်တွင် -**

1. pi ကို ထည့်သွင်းပြီး model provider တစ်ခုသို့ log in ဝင်ပါ။
2. Tailscale ကို ထည့်သွင်းပြီး tailnet တူသို့ ဝင်ပါ။
3. pi-web ကို ထည့်သွင်းပါ။ **Settings → Machines** ပါရှိသော version ဖြစ်ရမည်။
4. ၎င်း၏ URL ကို `/pi-web status` ဖြင့်၊ token ကို `/pi-web token` ဖြင့် ရှာပါ၊ နှစ်ခုလုံးကို pi အတွင်းမှ run ပါ။ `remote:` URL ကို အသုံးပြုပြီး `?token=` နှင့် ၎င်းနောက်ရှိ အရာအားလုံးကို ချန်ထားပါ။ ၎င်းသည် `https://machine.tailnet.ts.net:31415` ကဲ့သို့ ဖြစ်သင့်သည်။

**သင် pi-web ဖွင့်သော စက်ပေါ်တွင် -**

1. ၎င်းတွင်လည်း token ရှိကြောင်း သေချာပါစေ။ token မရှိပါက pi-web သည် စက်များ ထည့်ရန် ငြင်းဆိုသည်။ `/pi-web token` က ဘာမျှ မပြပါက `/pi-web set-token <token>` ဖြင့် သတ်မှတ်ပြီး `/pi-web restart` ကို run ပါ။ restart လုပ်ခြင်းသည် run နေသော session များကို ရပ်စေသည်။
2. **Settings → Machines** ကို ဖွင့်ပြီး **Add machine** ကို ရွေးပါ။
3. Tailscale URL နှင့် အခြားစက်၏ token ကို ထည့်ပါ၊ **Test connection** ကို ရွေးပြီးနောက် သိမ်းပါ။

ယခု header တွင် machine ခလုတ် ပါလာမည်။ ၎င်းသည် အရာအားလုံးကို တစ်နေရာတည်းတွင် ပြသသော **All machines** မှ စတင်သည် -

- sidebar သည် စက်တိုင်း၏ project နှင့် session များကို စက်အလိုက် အုပ်စုဖွဲ့ ပြသည်။
- **Manage Projects** တွင် သင်ပြောင်းလဲနေသော စက်ကို ရွေးရန် **Machine** menu ရှိသည်။
- Search (`⌘K`) သည် သင်စာရိုက်သည်နှင့် စက်တိုင်းပေါ်ရှိ session များကို ရှာပေးသည်။

message box အောက်ရှိ bar သည် session ၏ စက်က CPU နှင့် memory မည်မျှ သုံးနေသည်ကို ပြသည်။ **Settings → Session Display** အောက်တွင် ပိတ်နိုင်သည်။

စက်တစ်လုံးချင်း ကြည့်ရန် header ခလုတ်မှ ရွေးပါ။ pi-web သည် သင့်ရွေးချယ်မှုကို ဤ browser တွင် မှတ်ထားသည်။

session တစ်ခုစီသည် ၎င်း၏ ကိုယ်ပိုင်စက်ပေါ်တွင်ပင် run ဆဲဖြစ်ပြီး မည်သည့်စက်ဖြစ်ကြောင်း message box က ပြသည်။ session ၏ ဖိုင်များ၊ git၊ မှတ်စုများ၊ model များနှင့် MCP server များသည် ထိုစက်နှင့် သက်ဆိုင်ပြီး schedule များလည်း ထိုနည်းတူ ဖြစ်သည်။ သင့် theme၊ font၊ ဘာသာစကားနှင့် အသံများသည် အားလုံးတွင် အတူတူပင် ဖြစ်နေမည်။ မတူသောစက်များမှ session များကို tab အသီးသီးတွင် ဖွင့်ထားနိုင်သည်။ session tab များစွာကို တစ်ပြိုင်နက် ဖွင့်ထားရန် Tailscale HTTPS URL ကို သုံးပါ - `http://127.0.0.1` မှတစ်ဆင့်ဆိုလျှင် တတိယ tab သည် load မဖြစ်တော့ဘဲ ရပ်သွားနိုင်သည်။

### စက်များစွာအတွက် Setting များ

သင်ဖွင့်ထားသော pi-web ရှိ **Settings** သည် သင့်စက်အားလုံးကို စီမံသည်။

- **စက်အားလုံးအတွက် တစ်စုံတည်း -** theme၊ font၊ ဘာသာစကား၊ အသံ၊ အသိပေးချက်များနှင့် session များက ပြသသည့်အရာများ။ တစ်ကြိမ်ပြောင်းလျှင် စက်တိုင်း၏ session များတွင် သက်ရောက်သည်။
- **စက်တစ်လုံးစီအတွက် သီးခြား -** ပုံသေ model၊ MCP server၊ schedule၊ session ခေါင်းစဉ်များနှင့် အခြား option အနည်းငယ်။ အပိုင်း၏ ထိပ်တွင် စက်တစ်လုံးကို ရွေးပြီးနောက် ၎င်း၏ setting များကို ပြောင်းပါ။ **Schedules** သည် စက်အားလုံးကို တစ်ပြိုင်နက် စာရင်းပြသည်။

**Schedules** စာမျက်နှာသည် စက်တိုင်း၏ schedule များကို စာရင်းပြသည်။ တစ်ခုစီသည် ၎င်းပိုင်ဆိုင်ရာ စက်ပေါ်တွင် run ပြီး ထိုစက်ပေါ်တွင် pi-web run နေစဉ်သာ ဖြစ်သည်။

စက်တစ်လုံး offline ဖြစ်နေစဉ် ၎င်း၏ setting များကို မပြောင်းနိုင်ပါ။ အခြားစက်များမူ ဆက်လက်အလုပ်လုပ်သည်။

### စက်၏ အခြေအနေ

| အခြေအနေ | လုပ်ရမည့်အရာ |
|---|---|
| Ready | ဘာမျှမလိုပါ |
| Offline | အခြားစက်များ ဆက်လက်အလုပ်လုပ်သည်။ စက်ဖွင့်ထားခြင်း၊ Tailscale ချိတ်ဆက်ထားခြင်းနှင့် pi-web run နေခြင်း ရှိမရှိ စစ်ဆေးပါ |
| Token rejected | ၎င်း၏ token ပြောင်းသွားပြီ။ စက်ကို edit လုပ်ပြီး token အသစ်ကို ထည့်ပါ |
| Needs a pi-web update | ဤနေရာမှ update လုပ်ပါ၊ အောက်တွင် ကြည့်ပါ |
| pi has no usable model | ထိုစက်ပေါ်ရှိ pi တွင် model provider တစ်ခုသို့ log in ဝင်ပါ |

### သင့်စက်များပေါ်ရှိ pi-web ကို update လုပ်ခြင်း

**Settings → Machines** သည် သင်ရှိနေသော စက်အပါအဝင် စက်တိုင်း၏ version ကို ပြသည်။ **Check for updates** သည် release အသစ်ကို ရှာသည်။ **Update** သည် စက်တစ်လုံးကို update လုပ်ပြီး **Update all** သည် လိုအပ်သော စက်တိုင်းကို update လုပ်သည်။ ထိုအတောအတွင်း စာမျက်နှာကို ပိတ်ထားနိုင်သည်။

- update ပြီးနောက် pi-web သည် စက်တစ်လုံးစီပေါ်တွင် restart ဖြစ်သည်။ **၎င်းသည် ထိုစက်ပေါ်တွင် pi-web run နေသော session များကို ရပ်စေသည်**၊ သင် အတည်မပြုမီ မည်မျှရှိသည်ကို pi-web က ဖော်ပြပေးသည်။ restart မတိုင်မီ ထိုစက်ပေါ်တွင် အခြား session တစ်ခု စတင်ပါက pi-web သည် restart မလုပ်ပါ - စက်သည် version ဟောင်းကို ဆက် run နေပြီး နောက်မှ ပြန် update လုပ်နိုင်သည်။ restart မတိုင်မီ နောက်ဆုံး စက္ကန့်အနည်းငယ်အတွင်း ပို့လိုက်သော မက်ဆေ့ချ်သည် ပျောက်ဆုံးနိုင်သေးသဖြင့် စက်တစ်လုံး update လုပ်နေစဉ် ၎င်းပေါ်တွင် အလုပ်အသစ် မစတင်ပါနှင့်။
- **Update all** သည် အခြားစက်များကို အရင် update လုပ်ပြီး သင်ရှိနေသော စက်ကို နောက်ဆုံးမှ လုပ်သည်။ တစ်ခု မအောင်မြင်ပါက ထိုနေရာတွင် ရပ်ပြီး ဘာမှားသွားသည်ကို ပြသည်။
- ပိတ်ထားသော၊ token ကို ငြင်းပယ်သော သို့မဟုတ် development build run နေသော စက်များကို ချန်လှပ်ထားသည်။
- စက်တစ်လုံးပေါ်တွင် pi-web ကို ကိုယ်တိုင် စတင်ထားပါက update ပြီးနောက် ၎င်းကို ဘယ်အရာကမျှ ပြန်မစတင်ပေးနိုင်ပါ။ ထိုအခါ pi-web သည် update ကို ထည့်သွင်းပြီး ထိုစက်တွင် restart လုပ်ရန် သင့်အား တောင်းဆိုသည်။ version beta.45 နှင့် ၎င်းထက်ဟောင်းသော version များသည် ဤအချက်ကို မသိနိုင်ပါ - pi-web သည် ထိုစက်တွင် ရပ်သွားပြီး သင် ပြန်စတင်ရမည်။

pi ကိုလည်း တောင်းဆိုနိုင်သည်၊ ဥပမာ "update pi-web on all my machines"။

စက်တစ်လုံးကို ဖယ်ရှားခြင်းသည် စာရင်းမှ ထုတ်ရုံသာ ဖြစ်ပြီး ၎င်း၏ session များ မူလနေရာတွင် ရှိနေသည်။ ဝင်ရောက်ခွင့် ရုပ်သိမ်းရန် (ဥပမာ laptop ပျောက်ဆုံးပြီးနောက်) ၎င်းထဲသို့ ထည့်ထားခဲ့သော စက်များပေါ်ရှိ `PI_WEB_TOKEN` ကို ပြောင်းပြီး တစ်လုံးစီတွင် pi-web ကို restart လုပ်ပါ။

သင်ထည့်သော token များကို `~/.pi/agent/pi-web/machines.json` တွင် သိမ်းဆည်းပြီး သင့် user သာ ဖတ်နိုင်သည်။

### Headless - ကိုယ်ပိုင် web စာမျက်နှာ မပါသော စက်

စက်တစ်လုံးကို အခြား pi-web မှတစ်ဆင့်သာ အသုံးပြုပါက ၎င်း၏ ကိုယ်ပိုင် web စာမျက်နှာများကို ပိတ်နိုင်သည်။ ၎င်းကို headless mode ဟု ခေါ်သည်။ ၎င်းသည် pi-web တူတူပင် ဖြစ်သည် - session၊ schedule နှင့် setting များ ယခင်အတိုင်း အလုပ်လုပ်သော်လည်း စက်ကို ထည့်ထားသော pi-web မှသာ ဖြစ်သည်။ စက်၏ ကိုယ်ပိုင် address သည် စာမျက်နှာနှင့် login form လုံးဝ မပြပါ။

စက်ကို သင့် အဓိက pi-web ထဲသို့ အရင်ထည့်ပြီး ၎င်း၏ အခြေအနေ **Ready** ဖြစ်ကြောင်း စစ်ဆေးပါ။

**ဖွင့်ရန်။** စာမျက်နှာများ မရှိစေလိုသော စက်ပေါ်တွင် -

1. ဤစာကြောင်းကို `~/.config/pi-web/env` သို့ ထည့်ပါ -

   ```
   PI_WEB_HEADLESS=1
   ```

2. pi တွင် `/pi-web restart` ကို run ပါ။ ၎င်းသည် ထိုစက်ပေါ်တွင် run နေသော session များကို ရပ်စေသည်။

**ပိတ်ရန်။** ထိုစာကြောင်းကို ဖယ်ရှားပြီး `/pi-web restart` ကို ထပ် run ပါ။

pi-web ကို ကိုယ်တိုင် စတင်ပါက ၎င်းအစား `pi-web --headless` ကို သုံးပါ။ headless mode သည် token လိုအပ်သည် - token မရှိဘဲ pi-web မစတင်ပါ။

> စက်တစ်လုံး headless ဖြစ်နေပြီး သင့် အဓိက pi-web ပိတ်ထားစဉ် ထိုစက်ကို browser မှ မရောက်ရှိနိုင်ပါ။ ၎င်း၏ terminal တွင် pi ကို အသုံးပြုနိုင်ဆဲ ဖြစ်သည်။

## Browser Chat

session စာမျက်နှာကို ဖွင့်ပြီး ထို session ကိုပင် ဆက်လုပ်ရန် အောက်ခြေရှိ composer ကို အသုံးပြုပါ။

- `Enter` က ပို့သည်၊ `Shift+Enter` က စာကြောင်းအသစ် ထည့်သည်
- ပုံများကို composer ထဲသို့ တိုက်ရိုက် paste လုပ်ပါ၊ သို့မဟုတ် attach ခလုတ်ဖြင့် ရွေးပါ
- model ရွေးချယ်ကိရိယာနှင့် thinking-level selector သည် composer toolbar တွင် ရှိသည် — ပြောင်းလဲမှုများသည် အောက်ခံ pi worker ပေါ်တွင် ချက်ချင်း သက်ရောက်သည်
- pi အလုပ်လုပ်နေစဉ် `Enter` သည် run ပြီးဆုံးသည်အထိ မက်ဆေ့ချ်ကို တန်းစီထားပြီး `Ctrl+Enter` (သို့မဟုတ် `⌘Enter`) သည် လက်ရှိအဖြေကို လမ်းကြောင်းပြောင်းပေးသည်။ ဖုန်းပေါ်တွင် မက်ဆေ့ချ်ကို တန်းစီထားပြီး ၎င်း၏ အတန်းပေါ်ရှိ မြှားကို နှိပ်၍ လမ်းကြောင်းပြောင်းပါ။ stop ခလုတ်က run ကို ပယ်ဖျက်သည်
- prompt template နှင့် skill များအတွက် မက်ဆေ့ချ်အစတွင် `/` ရိုက်ပါ၊ သို့မဟုတ် ဖိုင် သို့မဟုတ် folder လမ်းကြောင်းအတွက် မည်သည့်နေရာတွင်မဆို `@` ရိုက်ပါ
- active session တစ်ခုစီသည် ကိုယ်ပိုင် သီးသန့် `pi --mode rpc` worker ရရှိသဖြင့် မတူသော session များ တစ်ခုနှင့်တစ်ခု မပိတ်ဆို့ပါ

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

> service ကို boot တက်ချိန်တွင် (login မဝင်မီ) စတင်စေလိုပါက system service ကို အစားထိုးသုံးပါ -
> `init/pi-web.service` ကို `/etc/systemd/system/` သို့ ကူးပြီး `sudo systemctl` ကို သုံးပါ။

### Windows

installer သည် admin အခွင့်အရေး မလိုဘဲ ဤအရာကို အလိုအလျောက် ပြင်ဆင်ပေးသည် -
`HKCU\Software\Microsoft\Windows\CurrentVersion\Run` အောက်ရှိ `pi-web` entry က
login ဝင်ချိန်တွင် `~/.config/pi-web/pi-web-start.vbs` ကို ဖွင့်ပြီး၊ ၎င်းက
`~/.config/pi-web/env` (`PI_WEB_TOKEN`, `PATH`, ...) ကို load လုပ်ပြီးနောက် binary ကို
ဝှက်လျက် (console window မပါ) စတင်သည်။

ကိုယ်တိုင် စီမံရန် -

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Windows တွင် service ကြီးကြပ်မှု မရှိပါ - pi-web crash ဖြစ်ပါက နောက်တစ်ကြိမ်
login ဝင်သည်အထိ ရပ်နေမည် (အခြား platform များတွင် launchd/systemd က
အလိုအလျောက် restart လုပ်ပေးသည်)။

## ပြဿနာဖြေရှင်းခြင်း

### Provider တစ်ခုသည် terminal တွင် အလုပ်လုပ်သော်လည်း ၎င်း၏ model များ pi-web တွင် မပေါ်ပါ

ထို provider သည် သင် `~/.zshrc` သို့မဟုတ် `~/.bashrc` တွင် သတ်မှတ်ထားသော variable မှ ၎င်း၏ login ကို ရယူနေခြင်း ဖြစ်နိုင်သည်။ login ဝင်ချိန်တွင် စတင်သော pi-web သည် ထိုဖိုင်များကို မဖတ်ပါ။ variable ကို `~/.config/pi-web/env` တွင်လည်း ထည့်ပါ။

ဥပမာ Claude Code သည် `CLAUDE_CODE_OAUTH_TOKEN` ဖြင့် log in ဝင်ပါက -

1. ဤစာကြောင်းကို `export` မပါဘဲ၊ quote မပါဘဲ `~/.config/pi-web/env` သို့ ထည့်ပါ -

   ```
   CLAUDE_CODE_OAUTH_TOKEN=your-token-here
   ```

2. pi တွင် `/pi-web restart` ကို run ပါ။ ၎င်းသည် pi-web run နေသော session များကို ရပ်စေသည်။

ထို့နောက် model များသည် model ရွေးချယ်ကိရိယာတွင် ပေါ်လာမည်။ နောက်ပိုင်း token ပြောင်းပါက ဤဖိုင်တွင်လည်း ပြောင်းပြီး ထပ် restart လုပ်ပါ။

macOS တွင် ဤအရာအတွက် beta.45 ထက်သစ်သော version လိုအပ်သည်။ macOS သို့မဟုတ် Linux တွင် pi-web ကို ကိုယ်တိုင် စတင်ပါက ၎င်းသည် ဤဖိုင်ကို မဖတ်ပါ - သင် စတင်ခဲ့သော terminal ၏ variable များကို အသုံးပြုသည်။
