# တပ်ဆင်ခြင်းနှင့် အသုံးပြုခြင်း

## လုပ်ဆောင်ချက်များ

### အဝေးထိန်းချုပ်ခြင်း

- မည်သည့် session ကိုမဆို browser မှ စာသား သို့မဟုတ် ရုပ်ပုံ ပူးတွဲဖိုင်များဖြင့် ဆက်လုပ်နိုင်သည်
- လက်ရှိထွက်နေသော အဖြေကို နောက်ဆက်တွဲ message ဖြင့် လမ်းကြောင်းပြောင်းနိုင်သည်၊ သို့မဟုတ် ပြီးမှ ပို့ရန် message များကို တန်းစီထားနိုင်သည်
- prompt template နှင့် skill များအတွက် `/` palette၊ project ထဲရှိ ဖိုင်နှင့် folder များအတွက် `@` autocomplete
- web UI မှ တိုက်ရိုက် မည်သည့် project path တွင်မဆို session အသစ် စတင်နိုင်သည်
- session တစ်ခုချင်းအလိုက် browser ထဲမှ model ပြောင်းခြင်းနှင့် thinking level ရွေးချယ်ခြင်း
- session တစ်ခုချင်း၏ worker အခြေအနေ (idle / running / error) ကို ပြသပြီး crash ဖြစ်ပါက အလိုအလျောက် ပြန်ကောင်းစေသည်
- session များစွာ တစ်ပြိုင်နက် run နိုင်သည် — တစ်ခုတွင် အလုပ်စခိုင်းထားပြီး နောက်တစ်ခု၏ stream ကို ကြည့်နိုင်သည်
- အချိန်သတ်မှတ်၍ prompt တစ်ခုကို run ပေးသော schedule များ (`/schedules`)၊ run တိုင်း session အသစ်တွင် ဖြစ်သည်
- session ဘေးတွင် မေးခွန်းတိုများ မေးရန် floating btw side chat များ
- commit မလုပ်ရသေးသော git diff ကို စစ်ဆေးပြီး လိုင်းများပေါ်တွင် comment ရေးကာ review ကို pi သို့ ပို့နိုင်သည်
- LAN ပေါ်တွင် လုံခြုံစွာ ဖွင့်ပေးရန် `PI_WEB_TOKEN` — loopback မဟုတ်သော bind ကို တိတိကျကျ သတ်မှတ်တိုင်း ပုံမှန်အားဖြင့် လိုအပ်သည်

### Session များ ဖတ်ရှုခြင်း

- project အလိုက် session များကို ကြည့်ရှုခြင်း၊ အမည်ဖြင့် ရှာခြင်း၊ message tree တစ်ခုလုံးကို လှည့်လည်ကြည့်ရှုခြင်း
- sidebar မှ session များကို အမည်ပြောင်းခြင်း၊ session သို့မဟုတ် project တစ်ခုလုံးကို archive သို့မဟုတ် ဖျက်ခြင်း
- session ခေါင်းစဉ် အလိုအလျောက် ပေးခြင်း
- agent ရေးခဲ့သော ဖိုင်များနှင့် ပိုကြီးသော code block များအတွက် Artifacts tab၊ မှတ်စုနှင့် annotation များလည်း sidebar တစ်ခုတည်းတွင် ရှိသည်
- pi run နေဆဲတွင် တိုက်ရိုက် အဆင့်ဆင့် update ဖြစ်ခြင်း (fsnotify ဖြင့်၊ ~ms latency)
- လက်ရှိ active ဖြစ်နေသော session များကို လိုက်ကြည့်ရန် follow mode
- message တစ်ခုချင်းသို့ deep link များ
- session တစ်ခုချင်း၏ token၊ ကုန်ကျစရိတ်နှင့် model အသုံးပြုမှု
- အဖြေ အဆင်သင့်ဖြစ်သောအခါ အသံ၊ browser နှင့် (HTTPS ဖြင့်) push notification များ
- session ကို JSONL အဖြစ် download လုပ်ခြင်း
- session ဖွင့်ခြင်း၊ remote QR၊ session sync လုပ်ခြင်း၊ server နှင့် ၎င်း၏ token ကို စီမံခြင်းတို့အတွက် `/web`၊ `/remote`၊ `/refresh` နှင့် `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) pi command များ
- session တစ်ခုက pi-web ကို သဘာဝဘာသာစကားဖြင့် မောင်းနှင်နိုင်ရန် `/skill:pi-web` (`pi-web-ctl`)- session များ ဖန်တီးခြင်း၊ အမည်ပြောင်းခြင်းနှင့် message ပို့ခြင်း၊ project ထည့်ခြင်း၊ schedule၊ project scratchpad နှင့် setting များ စီမံခြင်း

## လိုအပ်ချက်များ

- [Go](https://go.dev) 1.25+ (source မှ build လုပ်ရန်အတွက်သာ)
- browser chat / model ပြောင်းရန်အတွက် သင့် `PATH` ပေါ်တွင် `pi` ရှိရမည်
- မဖြစ်မနေ မဟုတ်: pull request များကို ပြရန်နှင့် ဖွင့်ရန် `gh`
- Windows တွင်: pi ၏ shell tool အတွက် bash shell လိုအပ်သည် — [Git for Windows](https://git-scm.com/download/win) ဖြင့် လုံလောက်သည် (pi ၏ Windows docs ကို ကြည့်ပါ)

## တပ်ဆင်ခြင်း

### Pi package (အကြံပြုထားသည်)

```bash
pi install npm:@ygncode/pi-web@beta
```

ဤ command တစ်ခုတည်းက:
- npm pi package ကို pi ၏ package directory အောက်တွင် တပ်ဆင်သည်
- package ၏ `postinstall` script (`install.sh`၊ Windows တွင် `install.ps1`) ကို run သည်
- သင့် package version နှင့် platform နှင့် ကိုက်ညီသော pi-web binary ကို GitHub Releases မှ download လုပ်သည်
- ၎င်းကို `~/.pi/agent/bin/pi-web` (Windows တွင် `pi-web.exe`) သို့ တပ်ဆင်သည်
- login ဝင်ချိန်တွင် အလိုအလျောက် စတင်ရန် သတ်မှတ်ပေးသည် (macOS တွင် launchd၊ Linux တွင် systemd၊ Windows တွင် Run-key launcher)
- `/web`၊ `/remote`၊ `/refresh` နှင့် `/pi-web` pi command များကို register လုပ်သည် (`token` နှင့် `set-token` အပါအဝင် ၎င်း၏ subcommand များအတွက် `/pi-web help` ကို run ပါ)

Session ခေါင်းစဉ် အလိုအလျောက်ပေးခြင်းသည် (extension တွင်မဟုတ်ဘဲ) pi-web ထဲတွင် ပါဝင်ပြီး `/settings` စာမျက်နှာတွင် သတ်မှတ်နိုင်သည်။ ၎င်းကို ပုံမှန်အားဖြင့် ဖွင့်ထားသည်- pi-web သည် အခမဲ့ built-in စကားလုံး heuristic (AI မပါ) ကို သုံး၍ session များကို အလိုအလျောက် အမည်ပေးပြီး message အသစ်တိုင်းတွင် ခေါင်းစဉ် ပြန်ပေးသည်။ session တစ်ခုလျှင် တစ်ကြိမ်သာ ခေါင်းစဉ်ပေးရန် ပြောင်းနိုင်သလို၊ heuristic အစား ပိုကောင်းသော ခေါင်းစဉ်များ ရေးပေးရန် model တစ်ခုကိုလည်း ရွေးနိုင်သည်။

Linux တွင် auto-start ကို `~/.config/systemd/user/pi-web.service` ရှိ user systemd service အဖြစ် သတ်မှတ်သည်။ installer သည် ၎င်း၏ `ExecStart` ကို အမှန်တကယ် တပ်ဆင်ထားသော binary path သို့ ပြန်ရေးပေးသည်။ run ချိန်တွင် Tailscale ရနိုင်ပါက pi-web သည် localhost server ကို Tailscale Serve HTTPS ဖြင့် ထုတ်ပြန်ပေးသည်။ user systemd မရနိုင်ပါက `~/.pi/agent/bin/pi-web -o` ဖြင့် ကိုယ်တိုင် run ပါ။

သတ်မှတ်ထားသော project တစ်ခုအတွက်သာ တပ်ဆင်ရန် (`.pi/settings.json` မှတစ်ဆင့် သင့်အဖွဲ့နှင့် မျှဝေသည်):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

ထို့နောက် pi ကို restart လုပ်ပါ (သို့မဟုတ် `/reload` ကို run ပါ)၊ ပြီးလျှင် `/web`၊ `/pi-web`၊ `/remote`၊ `/refresh` တို့ကို သုံးပါ။ သင့် access token ကို `/pi-web token` နှင့် `/pi-web set-token` ဖြင့် စီမံပါ။

`@ygncode/pi-web` ကို အမည်ပြောင်းနေစဉ် npm သည် `ENOTEMPTY` ဖြင့် ရပ်သွားပါက npm ၏ ကျန်နေသော hidden backup directory များကို ဖယ်ရှားပြီး beta channel ကို ပြန်တပ်ဆင်ပါ:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### အမြန်တပ်ဆင်ခြင်း (build tool မလိုပါ)

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

၎င်းသည် နောက်ဆုံးထွက် pi-web binary ကို download လုပ်ပြီး `/usr/local/bin` (Windows တွင် `~/.pi/agent/bin`) သို့ တပ်ဆင်ကာ login ဝင်ချိန်တွင် အလိုအလျောက် စတင်ရန် သတ်မှတ်ပေးသည်။ Go၊ Node သို့မဟုတ် pi မလိုအပ်ပါ။

### Binary download လုပ်ခြင်း

ကြိုတင် build ထားသော binary များကို [GitHub Release](https://github.com/ygncode/pi-web/releases) တစ်ခုချင်းတွင် ပူးတွဲထားသည်။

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

ထို့နောက် သင့် PATH သို့ ရွှေ့ပါ:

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

frontend bundle ကို `web/assets_embed.go` က embed လုပ်သောကြောင့် `go build` မလုပ်မီ
`web/dist` ရှိနေရန် လိုအပ်သည်။ `make build` သည် အဆင့်နှစ်ခုလုံးကို အစဉ်လိုက် လုပ်ပေးသည်။ ကိုယ်တိုင်
build လုပ်ပါက `go build ./cmd/pi-web` မတိုင်မီ `npm --prefix web install && npm --prefix web run build` ကို
run ပါ။

### တပ်ဆင်ထားသော instance နှင့်အတူ develop လုပ်ခြင်း

တပ်ဆင်ထားသော instance ကို port `31415` တွင် ဆက် run ထားပြီး source
checkout ကို development mode ဖြင့် စတင်ပါ:

```bash
make dev
```

`http://127.0.0.1:31416` ကို ဖွင့်ပါ။ `make dev` သည် internal `PI_WEB_DEV=1`
development environment ကို သတ်မှတ်ပေးသဖြင့် source checkout သည် session များ၊ setting များနှင့်
SQLite data ကို တပ်ဆင်ထားသော instance နှင့် မျှဝေသုံးစွဲပြီး development runtime lock နှင့်
state file ကိုမူ သီးခြားထားသည်။ ပုံမှန် တပ်ဆင်ထားသော instance နှင့် ကိုယ်တိုင် စတင်သော
instance များသည် မပြောင်းလဲဘဲ မူလ single-instance အပြုအမူကို ဆက်ထိန်းထားသည်။

အလိုအလျောက်လုပ်သော အလုပ်များ နှစ်ထပ်မဖြစ်စေရန် development mode သည် schedule loop၊
chat-queue drainer၊ auto-titling သို့မဟုတ် push notification များကို မ run ပါ။
development UI မှ တိုက်ရိုက် တောင်းဆိုမှုများမူ အလုပ်လုပ်ဆဲ ဖြစ်သည်။ instance နှစ်ခုလုံးမှ
chat session တစ်ခုတည်းကို တစ်ပြိုင်နက် မမောင်းနှင်ပါနှင့်။ process တစ်ခုချင်းတွင်
ကိုယ်ပိုင် RPC worker manager ရှိသည်။

`make dev` သည် Go hot reload အတွက် [Air](https://github.com/air-verse/air) လိုအပ်သည်:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` သည် development အတွက် အတွင်းပိုင်း ကိရိယာသာဖြစ်ပြီး production တွင်
instance များစွာ run ရန် ထောက်ပံ့ထားသော mode မဟုတ်ပါ။

## ဖယ်ရှားခြင်း

```bash
pi remove npm:@ygncode/pi-web@beta
```

၎င်းသည် package ၏ `preuninstall` script (`uninstall.sh`၊ Windows တွင် `uninstall.ps1`)
ကို run ပြီး run နေသော instance ကို ရပ်ကာ အောက်ပါတို့ကို ဖယ်ရှားသည်:

- pi-web binary (`~/.pi/agent/bin/pi-web`၊ standalone တပ်ဆင်မှုများတွင် `/usr/local/bin/pi-web`)
- version file (`~/.pi/agent/pi-web-version`)
- runtime state file (`~/.pi/agent/pi-web/pi-web-state.json`)
- auto-start config (macOS တွင် launchd plist၊ Linux တွင် systemd user service၊ Windows တွင် Run-key entry နှင့် launcher script များ)

နောက်တစ်ကြိမ် ပြန်တပ်ဆင်သည့်အခါ ရပ်ခဲ့သည့်နေရာမှ ဆက်လုပ်နိုင်ရန် သင့် data ကို သိမ်းထားပေးသည်:
`~/.pi/agent/pi-web.sqlite`၊ `~/.pi/agent/sessions/` အောက်ရှိ သင့် session file များနှင့်
`~/.config/pi-web/env` (`PI_WEB_TOKEN` အပါအဝင်)။ အားလုံး အသစ်ကနေ စလိုပါက ၎င်းတို့ကို ကိုယ်တိုင် ဖယ်ရှားပါ။

## အသုံးပြုပုံ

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

ပုံမှန်အားဖြင့် pi-web သည် `127.0.0.1` သို့ bind လုပ်သည်။ Tailscale သည် MagicDNS နှင့်အတူ run နေပြီး **`PI_WEB_TOKEN` သတ်မှတ်ထားပါက** pi-web သည် `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` ကိုပါ run ပြီး HTTPS tailnet URL ကို ထုတ်ပြသည်။ token မရှိပါက pi-web သည် loopback တွင်သာ ရှိနေပြီး Tailscale Serve ကို ကျော်သွားသဖြင့် tailnet ရှိ အခြားစက်များက agent ကို authentication မပါဘဲ မရောက်နိုင်ပါ။ loopback မဟုတ်သော bind ကို တိတိကျကျ သတ်မှတ်တိုင်းလည်း `PI_WEB_TOKEN` သတ်မှတ်ထားရန် လိုအပ်သည်။ local စမ်းသပ်ရန် ကျော်လိုပါက `--insecure` ကို ထည့်ပါ။

## အဝေးမှ ဝင်ရောက်ခြင်း

pi-web ကို local တွင် listen လုပ်ထားပြီး tailnet ပေါ်ရှိ သင့်ဖုန်း သို့မဟုတ် laptop မှ ထုတ်ပြထားသော Tailscale HTTPS URL ကို သုံးပါ။

macOS တွင် Tailscale ကို တပ်ဆင်ပြီး ဖွင့်ပါ၊ administrator prompt ကို ခွင့်ပြုပြီး sign in လုပ်ပါ။ ထို့နောက် `/pi-web restart` ကို run ပြီး `/remote` ကို ဆက် run ပါ။

Linux တွင် pi-web ကို တပ်ဆင်/run မလုပ်မီ သင့် user ကို Tailscale စီမံခွင့် ပေးပါ။ မဟုတ်ပါက `tailscale serve` သည် sudo လိုအပ်နိုင်ပြီး auto-start မအောင်မြင်နိုင်ပါ:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> ပုံမှန်အားဖြင့် `PI_WEB_TOKEN` မသတ်မှတ်ထားပါက pi-web သည် loopback မဟုတ်သော address သို့ bind လုပ်ရန် ငြင်းဆန်သည် — မဟုတ်ပါက bind ထားသော address ကို ရောက်နိုင်သူတိုင်း session များကို ကြည့်ပြီး pi သို့ ညွှန်ကြားချက်များ ပို့နိုင်မည် ဖြစ်သည်။ local network စမ်းသပ်ရန် ဤကာကွယ်မှုကို ကျော်လိုပါက `--insecure` ကို ထည့်ပါ။ **Tailscale ပေါ်တွင် သို့မဟုတ် သင့်စက်ပြင်ပမှ ရောက်နိုင်သော မည်သည့် address တွင်မဆို `--insecure` ကို မသုံးပါနှင့်။**
>
> client များသည် token ကို `Authorization: Bearer <token>` header၊ `X-Pi-Token` header သို့မဟုတ် `?token=<token>` (သို့မဟုတ် login prompt) ဖြင့် တစ်ကြိမ် ပေးပို့နိုင်သည်။ token သည် query string မှ ရောက်လာသောအခါ pi-web က `pi_token` cookie ကို သတ်မှတ်ပြီး token ကို ဖယ်ထားသော URL တူသို့ redirect လုပ်သဖြင့် address bar သို့မဟုတ် browser history တွင် token မကျန်ခဲ့ပါ။ script နှင့် automation များအတွက် header ပုံစံကို ဦးစားပေးပါ။

## သင့်အခြားစက်များကို အသုံးပြုခြင်း

pi-web တစ်ခုက သင့်အခြားစက်များ (ဥပမာ desktop နှင့် home server) ပေါ်ရှိ pi session များကို ပြသပြီး ဆက်လုပ်နိုင်သည်။ စက်တစ်လုံးပေါ်တွင် pi-web ကို ဖွင့်လိုက်ရုံဖြင့် ၎င်းသည် Tailscale မှတစ်ဆင့် ကျန်စက်များသို့ ချိတ်ဆက်သည်။ စက်တစ်လုံးချင်းသည် ကိုယ်ပိုင် session များ၊ repo များ၊ tool များနှင့် model login ကို ဆက်ထားရှိသည်။

> **လုံခြုံရေး:** ဤ pi-web ကို သုံးနိုင်သူတိုင်း သင်ထည့်ထားသော စက်တိုင်းပေါ်တွင် command များ run နိုင်သည်။ သင်ပိုင်ဆိုင်သော စက်များကိုသာ ထည့်ပါ၊ token နှစ်ခုလုံးကို လျှို့ဝှက်ထားပါ၊ စက်များကိုယ်တိုင်ကို ယုံကြည်သလောက် ယုံကြည်ရသော pi-web တွင်သာ ထည့်ပါ။ ဝင်ရောက်ခွင့်သည် တစ်လမ်းသွားဖြစ်သည်- သင်ထည့်လိုက်သော စက်က ဤစက်ကို သုံး၍မရပါ။

**ထည့်လိုသော စက်တစ်လုံးချင်းပေါ်တွင်:**

1. pi ကို တပ်ဆင်ပြီး model provider တစ်ခုသို့ log in ဝင်ပါ။
2. Tailscale ကို တပ်ဆင်ပြီး tailnet တစ်ခုတည်းသို့ ဝင်ပါ။
3. pi-web ကို တပ်ဆင်ပါ။ ၎င်းသည် **Settings → Machines** ပါဝင်သော version ဖြစ်ရမည်။
4. pi အတွင်းမှ `/pi-web status` ဖြင့် ၎င်း၏ URL ကိုလည်းကောင်း၊ `/pi-web token` ဖြင့် token ကိုလည်းကောင်း ရှာပါ။ `remote:` URL ကို သုံးပြီး `?token=` နှင့် ၎င်းနောက်က အားလုံးကို ချန်ထားပါ။ ၎င်းသည် `https://machine.tailnet.ts.net:31415` ပုံစံ ဖြစ်သင့်သည်။

**pi-web ကို ဖွင့်သုံးမည့် စက်ပေါ်တွင်:**

1. ဤစက်တွင်လည်း token ရှိကြောင်း သေချာပါစေ။ token မရှိပါက pi-web သည် စက်ထည့်ခြင်းကို ငြင်းဆန်သည်။ `/pi-web token` က token မရှိဟု ပြပါက `/pi-web set-token <token>` ဖြင့် သတ်မှတ်ပြီး `/pi-web restart` ကို run ပါ။ restart လုပ်ခြင်းသည် run နေသော session များကို ရပ်စေသည်။
2. **Settings → Machines** ကို ဖွင့်ပြီး **Add machine** ကို ရွေးပါ။
3. Tailscale URL နှင့် အခြားစက်၏ token ကို ထည့်ပြီး **Test connection** ကို ရွေးကာ save လုပ်ပါ။

ယခု header တွင် machine ခလုတ် ပါလာပါမည်။ ၎င်းသည် အရာအားလုံးကို တစ်နေရာတည်းတွင် ပြသော **All machines** ဖြင့် စတင်သည်:

- sidebar သည် စက်အားလုံး၏ project များနှင့် session များကို စက်အလိုက် အုပ်စုဖွဲ့၍ ဖော်ပြသည်။
- **Manage Projects** တွင် မည်သည့်စက်ကို ပြောင်းလဲနေသည်ကို ရွေးရန် **Machine** menu ပါရှိသည်။
- Search (`⌘K`) သည် သင် စာရိုက်လိုက်သည်နှင့် စက်တိုင်းပေါ်ရှိ session များကို ရှာပေးသည်။

message box အောက်ရှိ bar သည် session ၏ စက်က CPU နှင့် memory မည်မျှ သုံးနေသည်ကို ပြသည်။ **Settings → Session Display** အောက်တွင် ၎င်းကို ပိတ်နိုင်သည်။

စက်တစ်လုံးချင်း ကြည့်လိုပါက header ခလုတ်မှ ရွေးပါ။ pi-web သည် သင့်ရွေးချယ်မှုကို ဤ browser တွင် မှတ်ထားသည်။

session တစ်ခုချင်းသည် ၎င်း၏ ကိုယ်ပိုင်စက်ပေါ်တွင်သာ run နေပြီး message box က မည်သည့်စက်ဖြစ်သည်ကို ပြသည်။ session ၏ ဖိုင်များ၊ git၊ မှတ်စုများ၊ model များနှင့် MCP server များသည် ထိုစက်ပိုင် ဖြစ်ပြီး schedule များလည်း ထိုနည်းတူ ဖြစ်သည်။ သင့် theme၊ font၊ ဘာသာစကားနှင့် အသံများသည် စက်အားလုံးတွင် အတူတူ ဖြစ်သည်။ စက်အမျိုးမျိုးမှ session များကို tab အသီးသီးတွင် ဖွင့်ထားနိုင်သည်။ session tab များစွာကို တစ်ပြိုင်နက် ဖွင့်ထားရန် Tailscale HTTPS URL ကို သုံးပါ- `http://127.0.0.1` ဖြင့်ဆိုလျှင် တတိယ tab သည် load မဖြစ်တော့နိုင်ပါ။

### စက်များစွာအတွက် setting များ

သင်ဖွင့်ထားသော pi-web ရှိ **Settings** သည် သင့်စက်အားလုံးကို စီမံသည်။

- **စက်အားလုံးအတွက် တစ်စုံတည်း:** theme၊ font၊ ဘာသာစကား၊ အသံ၊ notification နှင့် session များတွင် ပြသည့်အရာများ။ တစ်ကြိမ်ပြောင်းလျှင် စက်တိုင်း၏ session များအတွက် သက်ရောက်သည်။
- **စက်တစ်လုံးချင်းအလိုက် သီးခြား:** default model၊ MCP server၊ schedule၊ session ခေါင်းစဉ်နှင့် အခြား option အချို့။ section ၏ ထိပ်တွင် စက်ကို ရွေးပြီးမှ setting များကို ပြောင်းပါ။ **Schedules** သည် စက်အားလုံးကို တစ်ပြိုင်နက် ဖော်ပြသည်။

**Schedules** စာမျက်နှာသည် စက်တိုင်း၏ schedule များကို ဖော်ပြသည်။ တစ်ခုချင်းစီသည် ၎င်းပိုင်ဆိုင်ရာ စက်ပေါ်တွင်သာ run ပြီး ထိုစက်တွင် pi-web run နေစဉ်သာ ဖြစ်သည်။

စက်တစ်လုံး offline ဖြစ်နေစဉ် ၎င်း၏ setting များကို ပြောင်း၍မရပါ။ ကျန်စက်များ ဆက်အလုပ်လုပ်သည်။

### စက်အခြေအနေ

| အခြေအနေ | လုပ်ရမည့်အရာ |
|---|---|
| Ready | ဘာမှမလိုပါ |
| Offline | ကျန်စက်များ ဆက်အလုပ်လုပ်သည်။ ထိုစက် ဖွင့်ထားခြင်း၊ Tailscale ချိတ်ဆက်ထားခြင်းနှင့် pi-web run နေခြင်း ရှိမရှိ စစ်ဆေးပါ |
| Token rejected | ၎င်း၏ token ပြောင်းသွားပြီ။ စက်ကို edit လုပ်ပြီး token အသစ် ထည့်ပါ |
| pi-web update လိုအပ်သည် | ဤနေရာမှ update လုပ်ပါ၊ အောက်တွင် ကြည့်ပါ |
| pi တွင် သုံး၍ရသော model မရှိပါ | ထိုစက်ပေါ်ရှိ pi တွင် model provider တစ်ခုသို့ log in ဝင်ပါ |

### သင့်စက်များပေါ်ရှိ pi-web ကို update လုပ်ခြင်း

**Settings → Machines** သည် သင်ရောက်နေသော စက်အပါအဝင် စက်တိုင်း၏ version ကို ပြသည်။ **Check for updates** က release အသစ်ကို ရှာသည်။ **Update** က စက်တစ်လုံးကို update လုပ်ပြီး **Update all** က လိုအပ်သော စက်အားလုံးကို update လုပ်သည်။ ထိုအတောအတွင်း စာမျက်နှာကို ပိတ်ထားနိုင်သည်။

- စက်တစ်လုံးချင်းတွင် update ပြီးနောက် pi-web restart ဖြစ်သည်။ **ဤအရာက ထိုစက်တွင် pi-web run နေသော session များကို ရပ်စေသည်**၊ သင် အတည်မပြုမီ pi-web က အရေအတွက်ကို ဖော်ပြပေးသည်။ restart မတိုင်မီ ထိုစက်တွင် နောက်ထပ် session တစ်ခု စတင်ပါက pi-web သည် restart မလုပ်ပါ- စက်သည် version အဟောင်းကို ဆက် run နေပြီး နောက်မှ ထပ် update နိုင်သည်။ restart မတိုင်မီ နောက်ဆုံး စက္ကန့်ပိုင်းအတွင်း ပို့သော message သည် ပျောက်နိုင်သေးသဖြင့် update လုပ်နေစဉ် ထိုစက်တွင် အလုပ်မစပါနှင့်။
- **Update all** သည် အခြားစက်များကို အရင် update လုပ်ပြီး သင်ရောက်နေသော စက်ကို နောက်ဆုံးမှ လုပ်သည်။ တစ်ခု မအောင်မြင်ပါက ထိုနေရာတွင် ရပ်ပြီး ဘာမှားသွားသည်ကို ပြသည်။
- ပိတ်ထားသော၊ token ကို ငြင်းပယ်သော သို့မဟုတ် development build ကို run နေသော စက်များကို ချန်ထားခဲ့သည်။
- စက်တစ်လုံးတွင် pi-web ကို ကိုယ်တိုင် စတင်ထားပါက update ပြီးနောက် မည်သည့်အရာကမျှ ၎င်းကို ပြန်မစတင်နိုင်ပါ။ ထိုအခါ pi-web သည် update ကို တပ်ဆင်ပြီး ထိုစက်တွင် restart လုပ်ရန် သင့်ကို တောင်းဆိုသည်။ Version beta.45 နှင့် ပိုဟောင်းသော version များသည် ဤအခြေအနေကို မသိရှိနိုင်ပါ- pi-web သည် ထိုစက်တွင် ရပ်သွားပြီး သင် ပြန်စတင်ပေးရမည်။

pi ကိုလည်း မေးနိုင်သည်၊ ဥပမာ "update pi-web on all my machines"။

စက်တစ်လုံးကို ဖယ်ရှားခြင်းသည် စာရင်းမှ ဖယ်ရုံသာဖြစ်ပြီး ၎င်း၏ session များသည် မူလနေရာတွင်ပင် ရှိနေသည်။ ဝင်ရောက်ခွင့်ကို ရုပ်သိမ်းရန် (ဥပမာ laptop ပျောက်ပြီးနောက်) ၎င်းတွင် ထည့်ထားခဲ့သော စက်များ၌ `PI_WEB_TOKEN` ကို ပြောင်းပြီး စက်တစ်လုံးချင်းတွင် pi-web ကို restart လုပ်ပါ။

သင်ထည့်လိုက်သော token များကို `~/.pi/agent/pi-web/machines.json` တွင် သိမ်းထားပြီး သင့် user သာ ဖတ်နိုင်သည်။

### Headless: ကိုယ်ပိုင် web page မပါသော စက်

စက်တစ်လုံးကို အခြား pi-web မှတစ်ဆင့်သာ သုံးပါက ၎င်း၏ ကိုယ်ပိုင် web page များကို ပိတ်ထားနိုင်သည်။ ၎င်းကို headless mode ဟု ခေါ်သည်။ pi-web အတူတူပင်ဖြစ်သည်- session၊ schedule နှင့် setting များ ယခင်အတိုင်း အလုပ်လုပ်သော်လည်း စက်ကို ထည့်ထားသော pi-web မှသာ ရသည်။ ထိုစက်၏ ကိုယ်ပိုင် address တွင် page လည်းမပြ၊ login form လည်း မရှိပါ။

စက်ကို သင့် အဓိက pi-web သို့ အရင်ထည့်ပြီး ၎င်း၏ အခြေအနေ **Ready** ဖြစ်ကြောင်း စစ်ပါ။

**ဖွင့်ရန်။** page မလိုသော စက်ပေါ်တွင်:

1. ဤလိုင်းကို `~/.config/pi-web/env` သို့ ထည့်ပါ:

   ```
   PI_WEB_HEADLESS=1
   ```

2. pi တွင် `/pi-web restart` ကို run ပါ။ ၎င်းသည် ထိုစက်ပေါ်တွင် run နေသော session များကို ရပ်စေသည်။

**ပိတ်ရန်။** ထိုလိုင်းကို ဖယ်ရှားပြီး `/pi-web restart` ကို ထပ် run ပါ။

pi-web ကို ကိုယ်တိုင် စတင်ပါက ၎င်းအစား `pi-web --headless` ကို သုံးပါ။ headless mode သည် token လိုအပ်သည်- token မရှိပါက pi-web မစတင်ပါ။

> စက်တစ်လုံး headless ဖြစ်နေပြီး သင့် အဓိက pi-web ပိတ်ထားစဉ် ထိုစက်ကို browser မှ မရောက်နိုင်ပါ။ ၎င်း၏ terminal တွင် pi ကို သုံးနိုင်ဆဲ ဖြစ်သည်။

## Browser Chat

session စာမျက်နှာကို ဖွင့်ပြီး အောက်ခြေရှိ composer ကို သုံး၍ ထို session ကိုပင် ဆက်လုပ်ပါ။

- `Enter` က ပို့ပြီး `Shift+Enter` က လိုင်းအသစ် ထည့်သည်
- ရုပ်ပုံများကို composer ထဲသို့ တိုက်ရိုက် paste လုပ်ပါ၊ သို့မဟုတ် attach ခလုတ်ဖြင့် ရွေးပါ
- model picker နှင့် thinking level ရွေးချယ်ကိရိယာသည် composer toolbar တွင် ရှိသည် — ပြောင်းလဲမှုများသည် အောက်ခံ pi worker သို့ ချက်ချင်း သက်ရောက်သည်
- pi အလုပ်လုပ်နေစဉ် `Enter` သည် run ပြီးသည်အထိ message ကို တန်းစီထားပြီး `Ctrl+Enter` (သို့မဟုတ် `⌘Enter`) သည် လက်ရှိအဖြေကို လမ်းကြောင်းပြောင်းပေးသည်။ ဖုန်းတွင် message ကို တန်းစီထားပြီး ၎င်း၏ row ပေါ်ရှိ မြှားကို နှိပ်၍ လမ်းကြောင်းပြောင်းပါ။ stop ခလုတ်က run ကို ပယ်ဖျက်သည်
- prompt template နှင့် skill များအတွက် message အစတွင် `/` ရိုက်ပါ၊ ဖိုင် သို့မဟုတ် folder path အတွက် မည်သည့်နေရာတွင်မဆို `@` ရိုက်ပါ
- active session တစ်ခုချင်းသည် ကိုယ်ပိုင် `pi --mode rpc` worker ရသဖြင့် session အမျိုးမျိုးသည် တစ်ခုကိုတစ်ခု မပိတ်ဆို့ပါ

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

> service ကို boot တက်ချိန်တွင် (login မဝင်မီ) စတင်လိုပါက system service ကို အစားထိုးသုံးပါ:
> `init/pi-web.service` ကို `/etc/systemd/system/` သို့ copy ကူးပြီး `sudo systemctl` ကို သုံးပါ။

### Windows

installer သည် admin ခွင့် မလိုဘဲ ဤအရာကို အလိုအလျောက် သတ်မှတ်ပေးသည်:
`HKCU\Software\Microsoft\Windows\CurrentVersion\Run` အောက်ရှိ `pi-web` entry က
login ဝင်ချိန်တွင် `~/.config/pi-web/pi-web-start.vbs` ကို launch လုပ်ပြီး ၎င်းက
`~/.config/pi-web/env` (`PI_WEB_TOKEN`၊ `PATH`၊ ...) ကို load လုပ်ပြီးနောက် binary ကို
ဝှက်လျက် (console window မပါဘဲ) စတင်ပေးသည်။

ကိုယ်တိုင် စီမံရန်:

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Windows တွင် service ကြီးကြပ်မှု မရှိပါ- pi-web crash ဖြစ်ပါက နောက်တစ်ကြိမ် login
ဝင်သည်အထိ ရပ်နေမည် ဖြစ်သည် (အခြား platform များတွင် launchd/systemd က ၎င်းကို
အလိုအလျောက် ပြန်စတင်ပေးသည်)။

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
