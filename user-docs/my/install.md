# ထည့်သွင်းခြင်းနှင့် အသုံးပြုခြင်း

## လုပ်ဆောင်ချက်များ

### အဝေးမှ ထိန်းချုပ်ခြင်း

- မည်သည့် session ကိုမဆို browser မှ စာသား သို့မဟုတ် ပုံပူးတွဲမှုများဖြင့် ဆက်လက်လုပ်ဆောင်နိုင်သည်
- လုပ်ဆောင်နေသော response ကို follow-up ဖြင့် လမ်းညွှန်နိုင်သည်၊ သို့မဟုတ် ပြီးဆုံးသောအခါ ပို့ရန် မက်ဆေ့ချ်များကို တန်းစီထားနိုင်သည်
- prompt templates နှင့် skills အတွက် `/` palette၊ project အတွင်းရှိ files နှင့် folders အတွက် `@` autocomplete
- web UI မှတိုက်ရိုက် project path မည်သည့်တစ်ခုအတွက်မဆို session အသစ်စတင်နိုင်သည်
- session တစ်ခုချင်းစီအတွက် browser ထဲတွင် model ပြောင်းလဲခြင်းနှင့် thinking-level ရွေးချယ်မှု
- crash ဖြစ်ပါက အလိုအလျောက် ပြန်လည်ရယူမှုပါရှိသော session တစ်ခုချင်းစီ၏ worker အခြေအနေ (idle / running / error)
- session များစွာကို တစ်ပြိုင်နက် run နိုင်သည် — တစ်ခုတွင် အလုပ်စတင်ပြီး အခြားတစ်ခု၏ stream ကို ကြည့်ရှုနိုင်သည်
- timer ဖြင့် prompt တစ်ခုကို run စေသော Schedules များ (`/schedules`)， run တစ်ကြိမ်စီတွင် session အသစ်ဖြင့်
- session ဘေးတွင် အမြန်မေးခွန်းများအတွက် ပေါ်လာသော btw side chats
- မတင်ရသေးသော git diff ကို ပြန်လည်သုံးသပ်ပြီး လိုင်းများပေါ်တွင် မှတ်ချက်ပေး၍ သုံးသပ်ချက်ကို pi သို့ ပို့နိုင်သည်
- LAN ပေါ်တွင် ဘေးကင်းစွာ ဖော်ထုတ်ရန် `PI_WEB_TOKEN` — တိကျစွာ သတ်မှတ်ထားသော non-loopback bind အားလုံးအတွက် မူလအားဖြင့် လိုအပ်သည်

### Sessions များကို ဖတ်ရှုခြင်း

- project အလိုက် sessions များကို ကြည့်ရှုခြင်း၊ အမည်ဖြင့် ရှာဖွေခြင်းနှင့် message tree အပြည့်အစုံကို လမ်းညွှန်ခြင်း
- sidebar မှ session များကို အမည်ပြောင်းခြင်း၊ session များ သို့မဟုတ် project တစ်ခုလုံးကို archive လုပ်ခြင်း သို့မဟုတ် ဖျက်ခြင်း
- Session ခေါင်းစဉ်များ အလိုအလျောက်သတ်မှတ်ခြင်း
- agent ရေးသားထားသော files များနှင့် ပိုကြီးသော code blocks များအတွက် Artifacts tab၊ ထို့အပြင် sidebar တစ်ခုတည်းတွင် notes နှင့် annotations များ
- pi အလုပ်လုပ်နေစဉ်တွင် တိုက်ရိုက် အဆင့်ဆင့် update များ (fsnotify မှတစ်ဆင့်၊ ~ms ကြာချိန်)
- လက်ရှိ active sessions များကို နောက်ယောင်ခံကြည့်ရန် Follow mode
- message တစ်ခုချင်းစီသို့ deep links များ
- session တစ်ခုချင်းစီ၏ token၊ ကုန်ကျစရိတ်နှင့် model အသုံးပြုမှု
- response အဆင်သင့်ဖြစ်သောအခါ အသံ၊ browser နှင့် (HTTPS ဖြင့်) push notifications များ
- session ကို JSONL အဖြစ် ဒေါင်းလုဒ်လုပ်ခြင်း
- static snapshots များကို secret GitHub Gists အဖြစ် မျှဝေခြင်း
- session များဖွင့်ခြင်း၊ remote QR၊ session sync နှင့် server နှင့် ၎င်း၏ token ကို စီမံရန်အတွက် `/web`၊ `/remote`၊ `/refresh` နှင့် `/pi-web` (`status`၊ `version`၊ `path`၊ `token`၊ `set-token`၊ `start`၊ `stop`၊ `restart`၊ `remote`၊ `update`) pi commands များ
- session တစ်ခုက schedules များ၊ project scratchpad နှင့် settings များကို သဘာဝဘာသာစကားဖြင့် စီမံနိုင်ရန် `/skill:pi-web-schedule`၊ `/skill:pi-web-notes`၊ `/skill:pi-web-settings` (`pi-web-ctl`)

## လိုအပ်ချက်များ

- [Go](https://go.dev) 1.25+ (source မှ တည်ဆောက်ရန်သာ)
- browser chat/model switching အတွက် သင့် `PATH` တွင် `pi`
- ရွေးချယ်နိုင်သော — sharing အတွက် `gh`
- Windows တွင် — pi ၏ shell tool အတွက် bash shell လိုအပ်သည် — [Git for Windows](https://git-scm.com/download/win) လုံလောက်သည် (pi ၏ Windows docs ကို ကြည့်ပါ)

## ထည့်သွင်းခြင်း

### Pi package (အကြံပြုထားသည်)

```bash
pi install npm:@ygncode/pi-web@beta
```

ဤ command တစ်ခုတည်းက −
- pi ၏ package directory အောက်တွင် npm pi package ကို ထည့်သွင်းသည်
- package ၏ `postinstall` script (`install.sh`၊ သို့မဟုတ် Windows တွင် `install.ps1`) ကို run စေသည်
- သင့် package version နှင့် platform နှင့် ကိုက်ညီသော pi-web binary ကို GitHub Releases မှ ဒေါင်းလုဒ်လုပ်သည်
- ၎င်းကို `~/.pi/agent/bin/pi-web` (Windows တွင် `pi-web.exe`) သို့ ထည့်သွင်းသည်
- login ဝင်သောအခါ အလိုအလျောက်စတင်ရန် စီစဉ်သည် (macOS တွင် launchd၊ Linux တွင် systemd၊ Windows တွင် Run-key launcher)
- `/web`၊ `/remote`၊ `/refresh` နှင့် `/pi-web` pi commands များကို register လုပ်သည် (`token` နှင့် `set-token` အပါအဝင် ၎င်း၏ subcommands များအတွက် `/pi-web help` ကို run ပါ)

Session အလိုအလျောက် ခေါင်းစဉ်ပေးခြင်းသည် pi-web ထဲတွင် (extension မဟုတ်ဘဲ) ပါဝင်ပြီး `/settings` စာမျက်နှာတွင် ပြင်ဆင်နိုင်သည်။ ၎င်းသည် မူလအားဖြင့် ဖွင့်ထားသည် — pi-web သည် အခမဲ့ပါဝင်သော စကားလုံး heuristic (AI မပါ) ကို အသုံးပြု၍ session များကို အလိုအလျောက် အမည်ပေးပြီး မက်ဆေ့ချ်အသစ်တိုင်းတွင် ခေါင်းစဉ်ပြန်လည်သတ်မှတ်သည်။ session တစ်ခုလျှင် တစ်ကြိမ်သာ ခေါင်းစဉ်ပေးခြင်းသို့ ပြောင်းနိုင်သည်၊ နှင့်/သို့မဟုတ် heuristic အစား ပိုမိုထက်မြက်သော ခေါင်းစဉ်များရေးရန် model တစ်ခုကို ရွေးချယ်နိုင်သည်။

Linux တွင် auto-start ကို `~/.config/systemd/user/pi-web.service` ရှိ user systemd service အဖြစ် စီစဉ်ထားသည်။ installer သည် ၎င်း၏ `ExecStart` ကို အမှန်တကယ် ထည့်သွင်းထားသော binary path သို့ ပြန်လည်ရေးသည်။ runtime တွင် Tailscale ရနိုင်ပါက pi-web သည် localhost server ကို Tailscale Serve HTTPS ဖြင့် ထုတ်ပြန်သည်။ user systemd မရနိုင်ပါက `~/.pi/agent/bin/pi-web -o` ဖြင့် ကိုယ်တိုင် run ပါ။

သီးခြား project တစ်ခုအတွက်သာ ထည့်သွင်းရန် (`.pi/settings.json` မှတစ်ဆင့် သင့်အဖွဲ့နှင့် မျှဝေသည်) −

```bash
pi install -l npm:@ygncode/pi-web@beta
```

ထို့နောက် pi ကို restart လုပ်ပါ (သို့မဟုတ် `/reload` ကို run ပါ)၊ ပြီးနောက် `/web`၊ `/pi-web`၊ `/remote`၊ `/refresh` တို့ကို အသုံးပြုပါ။ သင့် access token ကို `/pi-web token` နှင့် `/pi-web set-token` ဖြင့် စီမံပါ။

npm သည် `@ygncode/pi-web` ကို အမည်ပြောင်းစဉ် `ENOTEMPTY` ဖြင့် ရပ်တန့်သွားပါက npm ၏ ဟောင်းနွမ်းသော hidden backup directories များကို ဖယ်ရှားပြီး beta channel ကို ပြန်လည်ထည့်သွင်းပါ −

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

ဤအရာသည် နောက်ဆုံးထွက် pi-web binary ကို ဒေါင်းလုဒ်လုပ်ပြီး `/usr/local/bin` (Windows တွင် `~/.pi/agent/bin`) သို့ ထည့်သွင်းကာ login ဝင်သောအခါ အလိုအလျောက်စတင်ရန် စီစဉ်ပေးသည်။ Go၊ Node သို့မဟုတ် pi မလိုအပ်ပါ။

### Binary ဒေါင်းလုဒ်လုပ်ခြင်း

ကြိုတင်တည်ဆောက်ထားသော binaries များကို [GitHub Release](https://github.com/ygncode/pi-web/releases) တစ်ခုစီတွင် ပူးတွဲထားသည်။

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

ထို့နောက် ၎င်းကို သင့် PATH သို့ ရွှေ့ပါ −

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

frontend bundle ကို `web/assets_embed.go` က embed လုပ်ထားသောကြောင့် `go build` အတွက် `web/dist` သည် အရင်ရှိနေရမည်။ `make build` သည် အဆင့်နှစ်ဆင့်လုံးကို အစဉ်လိုက်လုပ်ဆောင်သည်၊ ကိုယ်တိုင်တည်ဆောက်ပါက `go build ./cmd/pi-web` မတိုင်မီ `npm --prefix web install && npm --prefix web run build` ကို run ပါ။

### ထည့်သွင်းထားသော instance နှင့်အတူ develop လုပ်ခြင်း

ထည့်သွင်းထားသော instance ကို port `31415` တွင် run လက်ရှိထားပြီး source checkout ကို development mode ဖြင့် စတင်ပါ −

```bash
make dev
```

`http://127.0.0.1:31416` ကို ဖွင့်ပါ။ `make dev` သည် internal `PI_WEB_DEV=1` development environment ကို သတ်မှတ်ပေးသောကြောင့် source checkout သည် ထည့်သွင်းထားသော instance နှင့် sessions၊ settings နှင့် SQLite data များကို မျှဝေပြီး သီးခြား development runtime lock နှင့် state file ကို ထိန်းသိမ်းထားသည်။ ပုံမှန်ထည့်သွင်းထားသော instance များနှင့် ကိုယ်တိုင်စတင်ထားသော instance များသည် မပြောင်းလဲဘဲ မူလ single-instance အပြုအမူကို ဆက်လက်ထိန်းသိမ်းထားသည်။

ထပ်နေသော autonomous အလုပ်များကို တားဆီးရန် development mode သည် schedule loop၊ chat-queue drainer၊ auto-titling သို့မဟုတ် push notifications များကို မလုပ်ဆောင်ပါ။ development UI မှတစ်ဆင့် တိုက်ရိုက်တောင်းဆိုမှုများမှာ အလုပ်လုပ်ဆဲဖြစ်သည်။ chat session တစ်ခုတည်းကို instance နှစ်ခုမှ တစ်ချိန်တည်း drive မလုပ်ပါနှင့်၊ process တစ်ခုစီတွင် ၎င်း၏ RPC worker manager ရှိသည်။

`make dev` အတွက် Go hot reload အတွက် [Air](https://github.com/air-verse/air) လိုအပ်သည် −

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` သည် development harness အတွက် ဆက်သွယ်မှုသာဖြစ်ပြီး ပံ့ပိုးထားသော production multi-instance mode မဟုတ်ပါ။

## ဖျက်သိမ်းခြင်း

```bash
pi remove npm:@ygncode/pi-web@beta
```

ဤအရာသည် package ၏ `preuninstall` script (`uninstall.sh`၊ သို့မဟုတ် Windows တွင် `uninstall.ps1`) ကို run စေပြီး လက်ရှိ run နေသော instance ကို ရပ်တန့်ကာ အောက်ပါတို့ကို ဖယ်ရှားသည် −

- pi-web binary (`~/.pi/agent/bin/pi-web`၊ သို့မဟုတ် standalone install များအတွက် `/usr/local/bin/pi-web`)
- version file (`~/.pi/agent/pi-web-version`)
- runtime state file (`~/.pi/agent/pi-web/pi-web-state.json`)
- auto-start config (macOS တွင် launchd plist၊ Linux တွင် systemd user service၊ Windows တွင် Run-key entry + launcher scripts)

သင့်ဒေတာကို ထိန်းသိမ်းထားသောကြောင့် နောက်ပိုင်းပြန်လည်ထည့်သွင်းချိန်တွင် ရပ်ထားသည့်နေရာမှ ဆက်လက်လုပ်ဆောင်နိုင်သည် − `~/.pi/agent/pi-web.sqlite`၊ `~/.pi/agent/sessions/` အောက်ရှိ သင့် session files များနှင့် `~/.config/pi-web/env` (`PI_WEB_TOKEN` အပါအဝင်)။ လုံးဝအသစ်ပြန်စလိုပါက ၎င်းတို့ကို ကိုယ်တိုင်ဖယ်ရှားပါ။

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

မူလအားဖြင့် pi-web သည် `127.0.0.1` တွင် bind လုပ်သည်။ Tailscale သည် MagicDNS ဖြင့် run နေပြီး **`PI_WEB_TOKEN` သတ်မှတ်ထားပါက** pi-web သည် `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` ကိုလည်း run စေပြီး HTTPS tailnet URL ကို print ထုတ်သည်။ token မရှိပါက pi-web သည် loopback-only တွင်သာ ရှိနေပြီး Tailscale Serve ကို ကျော်သွားသည်၊ ထို့ကြောင့် tailnet peers များသည် အတည်ပြုချက်မပါဘဲ agent ကို မရောက်ရှိနိုင်ပါ။ တိကျစွာသတ်မှတ်ထားသော non-loopback bind မည်သည့်အရာမဆို `PI_WEB_TOKEN` သတ်မှတ်ရန် လိုအပ်သည်၊ local testing အတွက် override လုပ်ရန် `--insecure` ကို ပေးပါ။

## အဝေးမှ ဝင်ရောက်ခြင်း

pi-web ကို locally listening ထားပြီး print ထုတ်ထားသော Tailscale HTTPS URL ကို tailnet ပေါ်ရှိ သင့်ဖုန်း သို့မဟုတ် laptop မှ အသုံးပြုပါ။

macOS တွင် Tailscale ကို interactive အနေဖြင့် ထည့်သွင်းဖွင့်ပြီး administrator prompt ကို အတည်ပြုကာ sign in လုပ်ပါ။ ထို့နောက် `/pi-web restart` ကို run ပြီး၊ ဆက်လက်၍ `/remote` ကို run ပါ။

Linux တွင် pi-web ကို မထည့်သွင်း/မဖွင့်မီ သင့် user အား Tailscale ကို စီမံခွင့်ပြုပါ၊ မဟုတ်ပါက `tailscale serve` သည် sudo လိုအပ်နိုင်ပြီး auto-start မအောင်မြင်နိုင်ပါ −

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> မူလအားဖြင့် pi-web သည် `PI_WEB_TOKEN` မသတ်မှတ်ထားပါက non-loopback address သို့ bind လုပ်ရန် ငြင်းပယ်သည် — မဟုတ်ပါက bind လုပ်ထားသော address သို့ ရောက်ရှိနိုင်သူတိုင်း sessions များကို ကြည့်ရှုပြီး pi သို့ ညွှန်ကြားချက်များ ပို့နိုင်မည်ဖြစ်သည်။ local-network testing အတွက် ဤ guard ကို override လုပ်ရန် `--insecure` ကို ပေးပါ။ **Tailscale သို့မဟုတ် သင့်စက်ပြင်ပမှ ရောက်ရှိနိုင်သော မည်သည့် address တွင်မဆို `--insecure` ကို မသုံးပါနှင့်။**
>
> Clients များသည် token ကို `Authorization: Bearer <token>` header၊ `X-Pi-Token` header၊ သို့မဟုတ် တစ်ကြိမ် `?token=<token>` (သို့မဟုတ် login prompt) မှတစ်ဆင့် ပေးပို့နိုင်သည်။ token သည် query string မှတစ်ဆင့် ရောက်လာသောအခါ pi-web သည် `pi_token` cookie ကို သတ်မှတ်ပြီး token ဖယ်ရှားထားသော အလားတူ URL သို့ redirect လုပ်သည်၊ ထို့ကြောင့် address bar သို့မဟုတ် browser history တွင် ကျန်ရစ်မနေပါ။ scripts နှင့် automation အတွက် header ပုံစံကို ဦးစားပေးပါ။

## Browser မှ စကားပြောခြင်း

session စာမျက်နှာတစ်ခုကို ဖွင့်ပြီး ထို session အတိအကျကို ဆက်လက်လုပ်ဆောင်ရန် အောက်ခြေရှိ composer ကို အသုံးပြုပါ။

- `Enter` က ပို့သည်၊ `Shift+Enter` က စာကြောင်းအသစ်ထည့်သည်
- ပုံများကို composer ထဲသို့ တိုက်ရိုက် paste လုပ်ပါ၊ သို့မဟုတ် attach button ဖြင့် ရွေးပါ
- model picker နှင့် thinking-level selector သည် composer toolbar တွင် ရှိသည် — ပြောင်းလဲမှုများသည် အောက်ခံ pi worker သို့ ချက်ချင်းသက်ရောက်သည်
- pi အလုပ်လုပ်နေစဉ် `Enter` သည် လက်ရှိ response ကို လမ်းညွှန်သည်၊ Queue button သည် run မပြီးမချင်း မက်ဆေ့ချ်ကို ထိန်းထားသည်
- prompt templates နှင့် skills အတွက် မက်ဆေ့ချ်အစတွင် `/` ရိုက်ပါ၊ သို့မဟုတ် file သို့မဟုတ် folder path အတွက် မည်သည့်နေရာတွင်မဆို `@` ရိုက်ပါ
- active session တစ်ခုစီတွင် ၎င်း၏ သီးခြား `pi --mode rpc` worker ရှိသည်၊ ထို့ကြောင့် မတူညီသော sessions များသည် တစ်ခုနှင့်တစ်ခု မပိတ်ဆို့ပါ

## Sessions များ မျှဝေခြင်း

session စာမျက်နှာတွင် session actions menu ကို ဖွင့်ပြီး secret GitHub Gist ဖန်တီးရန် **Share** ကို ရွေးပါ။

လိုအပ်ချက်များ −
- `gh` ထည့်သွင်းထားရမည်
- `gh auth login` ပြီးစီးထားရမည်

မျှဝေခြင်းသည် အောက်ပါတို့ကို ပြန်ပေးသည် −
- secret gist URL
- `https://pi.dev/session/#<gistId>` ရှိ preview URL တစ်ခု

မျှဝေထားသော gists များသည် snapshots များဖြစ်ပြီး live-update မလုပ်ပါ။

## Login ဝင်သောအခါ အလိုအလျောက်စတင်ခြင်း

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

> service သည် boot တွင် (login မဝင်မီ) စတင်ရန်အတွက် system service ကို အစား အသုံးပြုပါ −
> `init/pi-web.service` ကို `/etc/systemd/system/` သို့ copy လုပ်ပြီး `sudo systemctl` ကို အသုံးပြုပါ။

### Windows

installer သည် admin အခွင့်အရေးမလိုဘဲ ၎င်းကို အလိုအလျောက် စီစဉ်ပေးသည် − `HKCU\Software\Microsoft\Windows\CurrentVersion\Run` အောက်ရှိ `pi-web` entry သည် login တွင် `~/.config/pi-web/pi-web-start.vbs` ကို စတင်ပေးပြီး ၎င်းသည် `~/.config/pi-web/env` (`PI_WEB_TOKEN`၊ `PATH`၊ ...) ကို load လုပ်ပြီးနောက် binary ကို hidden (console window မပါဘဲ) စတင်သည်။

ကိုယ်တိုင်စီမံရန် −

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Windows တွင် service supervision မရှိပါ − pi-web crash ဖြစ်ပါက နောက် login ဝင်သည်အထိ ရပ်နေမည် (အခြား platforms များတွင် launchd/systemd က အလိုအလျောက် restart လုပ်ပေးသည်)။
