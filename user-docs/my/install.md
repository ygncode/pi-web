# ထည့်သွင်းခြင်းနှင့် အသုံးပြုခြင်း

## အင်္ဂါရပ်များ

### အဝေးမှ ထိန်းချုပ်ခြင်း

- ဘရောက်ဇာမှ မည်သည့်ဆက်ရှင်ကိုမဆို စာသား သို့မဟုတ် ပုံပူးတွဲများဖြင့် ဆက်လက်လုပ်ဆောင်နိုင်ခြင်း
- ပရောဂျက် path မည်သည့်တစ်ခုအတွက်မဆို web UI မှတိုက်ရိုက် ဆက်ရှင်အသစ်တစ်ခု စတင်နိုင်ခြင်း
- ဆက်ရှင်တစ်ခုချင်းစီအတွက် ဘရောက်ဇာတွင်း model ပြောင်းလဲခြင်းနှင့် thinking-level ရွေးချယ်ကိရိယာ
- ဆက်ရှင်တစ်ခုချင်းစီ၏ worker အခြေအနေ (idle / running / error) နှင့် crash ဖြစ်ပါက အလိုအလျောက် ပြန်လည်ကောင်းမွန်စေခြင်း
- ဆက်ရှင်များစွာကို တစ်ပြိုင်နက် လည်ပတ်စေခြင်း — တစ်ခုတွင် အလုပ်စတင်ပြီး အခြားတစ်ခု၏ stream ကို ကြည့်ရှုနိုင်ခြင်း
- လုံခြုံသော LAN ဖော်ထုတ်အသုံးပြုမှုအတွက် `PI_WEB_TOKEN` — တိကျစွာ သတ်မှတ်ထားသော non-loopback bind မည်သည့်တစ်ခုအတွက်မဆို မူလအတိုင်း လိုအပ်သည်

### ဆက်ရှင်များကို ဖတ်ရှုခြင်း

- စစ်ထုတ်ခြင်း၊ ရှာဖွေခြင်းနှင့် ဘရန်ခွဲများ အပြည့်အစုံ လှည့်ကြည့်ခြင်းတို့ဖြင့် ပရောဂျက်များတစ်လျှောက် ဆက်ရှင်များကို ရှာဖွေကြည့်ရှုနိုင်ခြင်း
- pi လည်ပတ်နေစဉ် တိုက်ရိုက် အဆင့်ဆင့် အပ်ဒိတ်များ (fsnotify မှတစ်ဆင့်; ~ms ကြာချိန်)
- လက်ရှိလည်ပတ်နေသော ဆက်ရှင်များကို နောက်ယောင်ခံကြည့်ရန် Follow mode
- မက်ဆေ့ချ်တစ်ခုချင်းစီသို့ Deep links
- ဆက်ရှင်တစ်ခုကို JSONL အဖြစ် ဒေါင်းလုဒ်လုပ်ခြင်း
- static snapshot များကို secret GitHub Gist များအဖြစ် မျှဝေခြင်း
- ဆက်ရှင်များဖွင့်ခြင်း၊ remote QR၊ ဆက်ရှင်ထပ်တူပြုခြင်းနှင့် token စီမံခြင်းတို့အတွက် `/web`, `/remote`, `/refresh`, `/pi-web token` နှင့် `/pi-web set-token` pi extension များ
- ဆက်ရှင်တစ်ခုက pi-web ကို သဘာဝဘာသာစကားဖြင့် မောင်းနှင်နိုင်ရန် `/skill:pi-web` (`pi-web-ctl`) — ဆက်ရှင်များ ဖန်တီးခြင်း၊ အမည်ပြောင်းခြင်းနှင့် မက်ဆေ့ချ်ပို့ခြင်း၊ ပရောဂျက်များ ထည့်ခြင်း၊ အစီအစဉ်များ၊ ပရောဂျက် scratchpad နှင့် ဆက်တင်များကို စီမံခြင်း

## လိုအပ်ချက်များ

- [Go](https://go.dev) 1.25+ (source မှ တည်ဆောက်ရန်အတွက်သာ)
- ဘရောက်ဇာ chat/model ပြောင်းလဲခြင်းအတွက် သင့် `PATH` တွင် `pi` ရှိရမည်
- ရွေးချယ်နိုင်သည်− မျှဝေခြင်းအတွက် `gh`
- Windows တွင်− pi ၏ shell tool အတွက် bash shell တစ်ခု လိုအပ်သည် — [Git for Windows](https://git-scm.com/download/win) လုံလောက်သည် (pi ၏ Windows docs ကို ကြည့်ပါ)

## ထည့်သွင်းခြင်း

### Pi package (အကြံပြုထားသည်)

```bash
pi install npm:@ygncode/pi-web@beta
```

ဤ command တစ်ခုတည်းဖြင့်−
- npm pi package ကို pi ၏ package directory အောက်တွင် ထည့်သွင်းသည်
- package ၏ `postinstall` script (`install.sh`၊ သို့မဟုတ် Windows တွင် `install.ps1`) ကို လုပ်ဆောင်သည်
- သင့် package version နှင့် platform အတွက် ကိုက်ညီသော pi-web binary ကို GitHub Releases မှ ဒေါင်းလုဒ်လုပ်သည်
- ၎င်းကို `~/.pi/agent/bin/pi-web` (Windows တွင် `pi-web.exe`) သို့ ထည့်သွင်းသည်
- လော့ဂ်အင်ဝင်ချိန် အလိုအလျောက်စတင်မှုကို စီစဉ်သည် (macOS တွင် launchd၊ Linux တွင် systemd၊ Windows တွင် Run-key launcher)
- `/web`, `/remote`, `/refresh`, `/pi-web token`, နှင့် `/pi-web set-token` pi command များကို မှတ်ပုံတင်သည်

ဆက်ရှင် အလိုအလျောက် ခေါင်းစဉ်ပေးခြင်းသည် pi-web တွင် ထည့်သွင်းထားပြီး (extension မဟုတ်ပါ) `/settings` စာမျက်နှာတွင် ပြင်ဆင်နိုင်သည်။ ၎င်းသည် မူလအတိုင်း ဖွင့်ထားသည် — pi-web သည် အခမဲ့ built-in စကားလုံးအခြေခံ heuristic (AI မပါ) ကို အသုံးပြု၍ ဆက်ရှင်များကို အလိုအလျောက် အမည်ပေးပြီး မက်ဆေ့ချ်အသစ်တိုင်းတွင် ခေါင်းစဉ်ကို ပြန်လည်ပေးသည်။ သင်သည် ဆက်ရှင်တစ်ခုလျှင် တစ်ကြိမ်သာ ခေါင်းစဉ်ပေးခြင်းသို့ ပြောင်းနိုင်ပြီး နှင့်/သို့မဟုတ် heuristic အစား ပိုမိုကောင်းမွန်သော ခေါင်းစဉ်များ ရေးသားရန် model တစ်ခုကို ရွေးချယ်နိုင်သည်။

Linux တွင် အလိုအလျောက်စတင်မှုကို `~/.config/systemd/user/pi-web.service` ရှိ user systemd service အဖြစ် စီစဉ်ထားသည်။ ထည့်သွင်းသူ (installer) သည် ၎င်း၏ `ExecStart` ကို အမှန်တကယ် ထည့်သွင်းထားသော binary path သို့ ပြန်လည်ရေးသည်။ Tailscale သည် runtime တွင် ရရှိနိုင်ပါက pi-web သည် localhost server ကို Tailscale Serve HTTPS ဖြင့် ဖော်ထုတ်သည်။ user systemd မရရှိပါက `~/.pi/agent/bin/pi-web -o` ဖြင့် ကိုယ်တိုင်လည်ပတ်ပါ။

သီးခြားပရောဂျက်တစ်ခုအတွက်သာ ထည့်သွင်းရန် (`.pi/settings.json` မှတစ်ဆင့် သင့်အဖွဲ့နှင့် မျှဝေသည်):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

ထို့နောက် pi ကို ပြန်လည်စတင်ပါ (သို့မဟုတ် `/reload` ကို လုပ်ဆောင်ပါ)၊ ပြီးနောက် `/web`, `/pi-web`, `/remote`, `/refresh` တို့ကို အသုံးပြုပါ။ သင့် access token ကို `/pi-web token` နှင့် `/pi-web set-token` ဖြင့် စီမံပါ။

npm သည် `@ygncode/pi-web` ကို အမည်ပြောင်းနေစဉ် `ENOTEMPTY` ဖြင့် ရပ်တန့်သွားပါက npm ၏ မလိုအပ်တော့သော hidden backup directory များကို ဖယ်ရှားပြီး beta channel ကို ပြန်လည်ထည့်သွင်းပါ−

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### အမြန်ထည့်သွင်းခြင်း (build tools မလိုအပ်ပါ)

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

ဤသည်မှာ နောက်ဆုံး pi-web binary ကို ဒေါင်းလုဒ်လုပ်ပြီး `/usr/local/bin` (Windows တွင် `~/.pi/agent/bin`) သို့ ထည့်သွင်းကာ လော့ဂ်အင်ဝင်ချိန် အလိုအလျောက်စတင်မှုကို စီစဉ်သည်။ Go၊ Node၊ သို့မဟုတ် pi မလိုအပ်ပါ။

### Binary ဒေါင်းလုဒ်လုပ်ခြင်း

Pre-built binary များကို [GitHub ထုတ်ဝေမှု](https://github.com/ygncode/pi-web/releases) တစ်ခုစီတွင် ပူးတွဲထားသည်။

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

ထို့နောက် ၎င်းကို သင့် PATH သို့ ရွှေ့ပါ−

```bash
cp pi-web ~/.pi/agent/bin/
# or system-wide:
sudo cp pi-web /usr/local/bin/
```

### Source မှ တည်ဆောက်ခြင်း

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build   # builds the Vite bundle, then embeds it into the Go binary

# optional: put it on PATH
cp pi-web ~/.pi/agent/bin/
```

frontend bundle ကို `web/assets_embed.go` က embed လုပ်ထားသောကြောင့် `go build` အတွက်
`web/dist` ရှိပြီးသား ဖြစ်ရန် လိုအပ်သည်။ `make build` သည် အဆင့်နှစ်ဆင့်စလုံးကို အစဉ်လိုက်
လုပ်ဆောင်သည်။ ကိုယ်တိုင်တည်ဆောက်ပါက `go build ./cmd/pi-web` မတိုင်မီ
`npm --prefix web install && npm --prefix web run build` ကို လုပ်ဆောင်ပါ။

### ထည့်သွင်းထားသော instance နှင့်အတူ ဖွံ့ဖြိုးတည်ဆောက်ခြင်း

ထည့်သွင်းထားသော instance ကို port `31415` တွင် လည်ပတ်ထားပြီး source
checkout ကို development mode ဖြင့် စတင်ပါ−

```bash
make dev
```

`http://127.0.0.1:31416` ကို ဖွင့်ပါ။ `make dev` သည် internal `PI_WEB_DEV=1`
development environment ကို သတ်မှတ်ပေးသောကြောင့် source checkout သည် သီးခြား development
runtime lock နှင့် state file ကို ထိန်းသိမ်းထားစဉ် ထည့်သွင်းထားသော instance နှင့် ဆက်ရှင်များ၊ ဆက်တင်များနှင့်
SQLite data များကို မျှဝေအသုံးပြုသည်။ ပုံမှန် ထည့်သွင်းထားသော instance များနှင့် ကိုယ်တိုင်စတင်ထားသော instance
များသည် မပြောင်းလဲဘဲ မူလ single-instance အပြုအမူကို ထိန်းသိမ်းထားသည်။

ထပ်နေသော autonomous အလုပ်များ မဖြစ်ပေါ်စေရန် development mode သည်
schedule loop၊ chat-queue drainer၊ auto-titling သို့မဟုတ် push notification များကို မလုပ်ဆောင်ပါ။
development UI မှတစ်ဆင့် တိုက်ရိုက်ပြုလုပ်သော request များမူ ဆက်လက်အလုပ်လုပ်သည်။ chat session တစ်ခုတည်းကို
instance နှစ်ခုမှ တစ်ပြိုင်နက် မမောင်းနှင်ပါနှင့် — process တစ်ခုစီတွင် ကိုယ်ပိုင် RPC worker
manager ရှိသည်။

`make dev` တွင် Go hot reload အတွက် [Air](https://github.com/air-verse/air) လိုအပ်သည်−

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` သည် development harness အတွက် ချိတ်ဆက်မှုသာဖြစ်ပြီး ပံ့ပိုးထားသော production
multi-instance mode မဟုတ်ပါ။

## ဖယ်ရှားခြင်း

```bash
pi remove npm:@ygncode/pi-web@beta
```

ဤသည်မှာ package ၏ `preuninstall` script (`uninstall.sh`၊ သို့မဟုတ် Windows တွင် `uninstall.ps1`)
ကို လုပ်ဆောင်ပြီး လည်ပတ်နေသော instance ကို ရပ်ပြီး အောက်ပါတို့ကို ဖယ်ရှားသည်−

- pi-web binary (`~/.pi/agent/bin/pi-web`၊ သို့မဟုတ် standalone ထည့်သွင်းမှုများအတွက် `/usr/local/bin/pi-web`)
- ဗားရှင်းဖိုင် (`~/.pi/agent/pi-web-version`)
- runtime state ဖိုင် (`~/.pi/agent/pi-web/pi-web-state.json`)
- အလိုအလျောက်စတင်မှု config (macOS တွင် launchd plist၊ Linux တွင် systemd user service၊ Windows တွင် Run-key entry + launcher scripts)

သင့်ဒေတာကို ထိန်းသိမ်းထားသောကြောင့် နောက်ပိုင်း ပြန်လည်ထည့်သွင်းပါက သင်ရပ်ထားသည့်နေရာမှ ဆက်လက်လုပ်ဆောင်နိုင်သည်−
`~/.pi/agent/pi-web.sqlite`, `~/.pi/agent/sessions/` အောက်ရှိ သင့်ဆက်ရှင်ဖိုင်များနှင့်
`~/.config/pi-web/env` (`PI_WEB_TOKEN` အပါအဝင်)။ လုံးဝ အသစ်ပြန်လည်စတင်လိုပါက ၎င်းတို့ကို ကိုယ်တိုင်ဖယ်ရှားပါ။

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

မူလအားဖြင့် pi-web သည် `127.0.0.1` သို့ bind လုပ်သည်။ Tailscale သည် MagicDNS နှင့်အတူ လည်ပတ်နေပြီး **`PI_WEB_TOKEN` သတ်မှတ်ထားပါက** pi-web သည် `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` ကိုလည်း လုပ်ဆောင်ပြီး HTTPS tailnet URL ကို ပြသသည်။ Token မပါပါက pi-web သည် loopback-only သာဖြစ်နေပြီး Tailscale Serve ကို ကျော်သွားမည်ဖြစ်သောကြောင့် tailnet peers များသည် agent ကို authentication မပါဘဲ မရောက်ရှိနိုင်ပါ။ တိကျစွာ သတ်မှတ်ထားသော non-loopback bind တိုင်းအတွက်လည်း `PI_WEB_TOKEN` သတ်မှတ်ထားရန် လိုအပ်သည်။ စက်တွင်းစမ်းသပ်မှုအတွက် ကျော်လွှားရန် `--insecure` ကို ပေးနိုင်သည်။

## အဝေးမှ ဝင်ရောက်ခြင်း

pi-web ကို local တွင် နားထောင်နေစေပြီး tailnet ပေါ်ရှိ သင့်ဖုန်း သို့မဟုတ် laptop မှ ပြသထားသော Tailscale HTTPS URL ကို အသုံးပြုပါ။

macOS တွင် Tailscale ကို interactive အနေဖြင့် ထည့်သွင်းဖွင့်ပြီး administrator prompt ကို အတည်ပြုကာ sign in လုပ်ပါ။ ထို့နောက် `/pi-web restart` ကို လုပ်ဆောင်ပြီး ဆက်လက်၍ `/remote` ကို လုပ်ဆောင်ပါ။

Linux တွင် pi-web ကို မထည့်သွင်း/မလည်ပတ်မီ သင့် user အား Tailscale ကို စီမံခွင့်ပြုထားပါ၊ မဟုတ်ပါက `tailscale serve` သည် sudo လိုအပ်နိုင်ပြီး အလိုအလျောက်စတင်မှု မအောင်မြင်နိုင်ပါ−

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> မူလအားဖြင့် pi-web သည် `PI_WEB_TOKEN` သတ်မှတ်ထားခြင်းမရှိပါက non-loopback address သို့ bind လုပ်ရန် ငြင်းပယ်သည် — မဟုတ်ပါက bind လုပ်ထားသော address ကို ရောက်ရှိနိုင်သူတိုင်းသည် ဆက်ရှင်များကို ကြည့်ရှုနိုင်ပြီး pi သို့ ညွှန်ကြားချက်များ ပို့နိုင်မည်ဖြစ်သည်။ local-network စမ်းသပ်မှုအတွက် ဤ guard ကို ကျော်လွှားရန် `--insecure` ကို ပေးနိုင်သည်။ **Tailscale သို့မဟုတ် သင့်စက်ပြင်ပမှ ရောက်ရှိနိုင်သော မည်သည့် address တွင်မဆို `--insecure` ကို မသုံးပါနှင့်။**
>
> client များသည် token ကို `Authorization: Bearer <token>` header၊ `X-Pi-Token` header၊ သို့မဟုတ် `?token=<token>` မှတစ်ကြိမ် (သို့မဟုတ် login prompt) ဖြင့် ပေးပို့နိုင်သည်။ token သည် query string မှတစ်ဆင့် ရောက်ရှိလာသောအခါ pi-web သည် `pi_token` cookie ကို သတ်မှတ်ပြီး token ကို ဖယ်ရှားထားသော အလားတူ URL သို့ redirect လုပ်ပေးသောကြောင့် ၎င်းသည် address bar သို့မဟုတ် browser history တွင် ကျန်ရစ်မနေတော့ပါ။ script များနှင့် automation အတွက် header ပုံစံကို ပိုနှစ်သက်ပါ။

## ဘရောက်ဇာ Chat

ဆက်ရှင်စာမျက်နှာတစ်ခုကို ဖွင့်ပြီး ထိုဆက်ရှင်ကို ဆက်လက်အသုံးပြုရန် အောက်ခြေရှိ composer ကို အသုံးပြုပါ။

- `Enter` က ပို့သည်၊ `Shift+Enter` က စာကြောင်းအသစ် ထည့်သည်
- ပုံများကို composer ထဲသို့ တိုက်ရိုက် drag-and-drop လုပ်ခြင်း သို့မဟုတ် paste လုပ်ခြင်း
- model picker နှင့် thinking-level selector သည် header တွင် ရှိသည် — အပြောင်းအလဲများသည် အောက်ခံ pi worker သို့ ချက်ချင်း သက်ရောက်သည်
- တက်ကြွနေသော ဆက်ရှင်တစ်ခုစီတွင် ကိုယ်ပိုင် `pi --mode rpc` worker သီးသန့်ရှိသောကြောင့် မတူညီသော ဆက်ရှင်များသည် တစ်ခုနှင့်တစ်ခု ပိတ်ဆို့မနေပါ

## ဆက်ရှင်များ မျှဝေခြင်း

ဆက်ရှင်စာမျက်နှာတွင် **Share** ကို နှိပ်ပြီး secret GitHub Gist တစ်ခု ဖန်တီးပါ။

လိုအပ်ချက်များ−
- `gh` ထည့်သွင်းထားရမည်
- `gh auth login` ပြီးမြောက်ထားရမည်

မျှဝေခြင်းသည် အောက်ပါတို့ကို ပြန်ပေးသည်−
- secret gist URL
- `https://pi.dev/session/#<gistId>` ရှိ preview URL

မျှဝေထားသော gist များသည် snapshot များဖြစ်ပြီး live-update မလုပ်ပါ။

## လော့ဂ်အင်ဝင်ချိန်တွင် အလိုအလျောက်စတင်ခြင်း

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

> service သည် boot လုပ်ချိန်တွင် (လော့ဂ်အင်မဝင်မီ) စတင်ရန်အတွက် system service ကို အစား အသုံးပြုပါ−
> `init/pi-web.service` ကို `/etc/systemd/system/` သို့ ကူးယူပြီး `sudo systemctl` ကို အသုံးပြုပါ။

### Windows

ထည့်သွင်းသူသည် ၎င်းကို admin အခွင့်အရေးမလိုဘဲ အလိုအလျောက် စီစဉ်ပေးသည် — `HKCU\Software\Microsoft\Windows\CurrentVersion\Run` အောက်ရှိ `pi-web` entry တစ်ခုသည် လော့ဂ်အင်ဝင်ချိန်တွင် `~/.config/pi-web/pi-web-start.vbs` ကို စတင်ပေးပြီး ၎င်းသည် `~/.config/pi-web/env` (`PI_WEB_TOKEN`, `PATH`, ...) ကို ဖွင့်ပြီးနောက် binary ကို console window မပါဘဲ hidden အနေဖြင့် စတင်သည်။

ကိုယ်တိုင် စီမံရန်−

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Windows တွင် service supervision မရှိပါ — pi-web crash ဖြစ်ပါက နောက်တစ်ကြိမ် လော့ဂ်အင်ဝင်သည်အထိ ရပ်နေမည်ဖြစ်သည် (အခြား platform များတွင် launchd/systemd က ၎င်းကို အလိုအလျောက် ပြန်လည်စတင်ပေးသည်)။
