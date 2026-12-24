# တပ်ဆင်ခြင်းနှင့် အသုံးပြုခြင်း

## လုပ်ဆောင်ချက်များ

### အဝေးမှ ထိန်းချုပ်ခြင်း

- မည်သည့်ဆက်ရှင်ကိုမဆို ဘရောက်ဇာမှ စာသား သို့မဟုတ် ပုံပူးတွဲဖိုင်များဖြင့် ဆက်လုပ်ပါ
- လုပ်ဆောင်နေသော တုံ့ပြန်မှုကို နောက်ဆက်တွဲဖြင့် လမ်းညွှန်ပါ၊ သို့မဟုတ် ၎င်းပြီးဆုံးသောအခါ ပို့ရန် မက်ဆေ့ချ်များကို တန်းစီထားပါ
- ပရောမ့်တ် နမူနာပုံစံများနှင့် ကျွမ်းကျင်မှုများအတွက် `/` ပါလက်စ်၊ ပရောဂျက်အတွင်းရှိ ဖိုင်များနှင့် ဖိုလ်ဒါများအတွက် `@` အလိုအလျောက်ဖြည့်စွက်ခြင်း
- ဝဘ် UI မှတိုက်ရိုက်ပင် မည်သည့်ပရောဂျက်လမ်းကြောင်းအတွက်မဆို အသစ်စက်စက် ဆက်ရှင်တစ်ခု စတင်ပါ
- ဆက်ရှင်တစ်ခုချင်းစီအတွက် ဘရောက်ဇာအတွင်း မော်ဒယ်ပြောင်းလဲခြင်းနှင့် တွေးခေါ်မှုအဆင့်ရွေးချယ်ကိရိယာ
- ဆက်ရှင်တစ်ခုချင်းစီအတွက် worker အခြေအနေ (အားလပ်နေ / လုပ်ဆောင်နေဆဲ / အမှား) နှင့် ပျက်ကျပါက အလိုအလျောက် ပြန်လည်ကုစားခြင်း
- ဆက်ရှင်များစွာကို တစ်ပြိုင်နက် လုပ်ဆောင်သည် — တစ်ခုတွင် အလုပ်စတင်ပြီး နောက်တစ်ခု၏ စီးဆင်းမှုကို ကြည့်ရှုပါ
- သတ်မှတ်ချိန်တွင် ပရောမ့်တ်တစ်ခုကို လုပ်ဆောင်ပေးသော အချိန်ဇယားများ (`/schedules`)၊ တစ်ကြိမ်စီကို ဆက်ရှင်အသစ်ဖြင့် လုပ်ဆောင်သည်
- ဆက်ရှင်ဘေးတွင် အမြန်မေးခွန်းများအတွက် မျောနေသော btw ဘေးချတ်များ
- မသိမ်းဆည်းရသေးသော git diff ကို ပြန်လည်စစ်ဆေးပါ၊ လိုင်းများတွင် မှတ်ချက်ရေးပါ၊ ပြီးလျှင် ပြန်လည်စစ်ဆေးမှုကို pi ထံ ပို့ပါ
- LAN ပေါ်တွင် လုံခြုံစွာ ဖော်ထုတ်ရန် `PI_WEB_TOKEN` — loopback မဟုတ်သော bind ကို တိကျစွာသတ်မှတ်သည့်အခါတိုင်း မူလအားဖြင့် လိုအပ်သည်

### ဆက်ရှင်များကို ဖတ်ရှုခြင်း

- ပရောဂျက်အလိုက် ဆက်ရှင်များကို ရှာဖွေကြည့်ရှုပါ၊ အမည်ဖြင့် ရှာပါ၊ မက်ဆေ့ချ်သစ်ပင်တစ်ခုလုံးကို သွားလာကြည့်ရှုပါ
- ဘေးဘက်အကန့်မှ ဆက်ရှင်များ အမည်ပြောင်းပါ၊ ဆက်ရှင်များ သို့မဟုတ် ပရောဂျက်တစ်ခုလုံးကို မော်ကွန်းတင်ပါ သို့မဟုတ် ဖျက်ပါ
- ဆက်ရှင် ခေါင်းစဉ်များ အလိုအလျောက်သတ်မှတ်ခြင်း
- အေးဂျင့်ရေးသားခဲ့သော ဖိုင်များနှင့် ပိုကြီးသော ကုဒ်တုံးများအတွက် Artifacts တဘ်၊ မှတ်စုများနှင့် မှတ်ချက်များသည် ထိုဘေးဘက်အကန့်တွင်ပင်
- pi လုပ်ဆောင်နေစဉ် တိုက်ရိုက် အဆင့်ဆင့်အပ်ဒိတ်များ (`fsnotify` မှတစ်ဆင့်၊ ကြာချိန် ~ms)
- တက်ကြွနေသော ဆက်ရှင်များကို နောက်ယှဉ်ကြည့်ရန် Follow မုဒ်
- မက်ဆေ့ချ်တစ်ခုချင်းစီသို့ deep link များ
- ဆက်ရှင်တစ်ခုချင်းစီအတွက် token၊ ကုန်ကျစရိတ်နှင့် မော်ဒယ်အသုံးပြုမှု
- တုံ့ပြန်မှုအဆင်သင့်ဖြစ်သောအခါ အသံ၊ ဘရောက်ဇာနှင့် (HTTPS မှတစ်ဆင့်) push အသိပေးချက်များ
- ဆက်ရှင်ကို JSONL အဖြစ် ဒေါင်းလုဒ်လုပ်ပါ
- တည်ငြိမ်သော လျှပ်တစ်ပြက်ပုံများကို secret GitHub Gist များအဖြစ် မျှဝေပါ
- ဆက်ရှင်များဖွင့်ရန်၊ အဝေးမှ QR၊ ဆက်ရှင်ထပ်တူပြုခြင်းနှင့် ဆာဗာနှင့် ၎င်း၏ token ကို စီမံရန်အတွက် `/web`၊ `/remote`၊ `/refresh` နှင့် `/pi-web` (`status`၊ `version`၊ `path`၊ `token`၊ `set-token`၊ `start`၊ `stop`၊ `restart`၊ `remote`၊ `update`) pi အမိန့်များ
- ဆက်ရှင်တစ်ခုက pi-web ကို သဘာဝဘာသာစကားဖြင့် မောင်းနှင်နိုင်ရန် `/skill:pi-web` (`pi-web-ctl`) — ဆက်ရှင်များ ဖန်တီးခြင်း၊ အမည်ပြောင်းခြင်းနှင့် မက်ဆေ့ချ်ပို့ခြင်း၊ ပရောဂျက်များထည့်ခြင်း၊ အချိန်ဇယားများ၊ ပရောဂျက် မှတ်စုစာအုပ်နှင့် ဆက်တင်များကို စီမံခြင်း

## လိုအပ်ချက်များ

- [Go](https://go.dev) 1.25+ (ရင်းမြစ်မှ တည်ဆောက်ရန်အတွက်သာ)
- ဘရောက်ဇာချတ်/မော်ဒယ်ပြောင်းလဲခြင်းအတွက် သင့် `PATH` တွင် `pi`
- ရွေးချယ်နိုင်သည်- မျှဝေရန် `gh`
- Windows တွင်- pi ၏ shell ကိရိယာအတွက် bash shell တစ်ခု လိုအပ်သည် — [Git for Windows](https://git-scm.com/download/win) လုံလောက်သည် (pi ၏ Windows စာတမ်းများကို ကြည့်ပါ)

## တပ်ဆင်ခြင်း

### Pi ပက်ကေ့ချ် (အကြံပြုထားသည်)

```bash
pi install npm:@ygncode/pi-web@beta
```

ဤအမိန့်တစ်ခုတည်းက-
- npm pi ပက်ကေ့ချ်ကို pi ၏ ပက်ကေ့ချ်လမ်းညွှန်အောက်တွင် တပ်ဆင်သည်
- ပက်ကေ့ချ်၏ `postinstall` စကရစ်ပ်ကို လုပ်ဆောင်သည် (`install.sh`၊ သို့မဟုတ် Windows တွင် `install.ps1`)
- သင့်ပက်ကေ့ချ်ဗားရှင်းနှင့် ပလက်ဖောင်းအတွက် ကိုက်ညီသော pi-web binary ကို GitHub Releases မှ ဒေါင်းလုဒ်လုပ်သည်
- ၎င်းကို `~/.pi/agent/bin/pi-web` (Windows တွင် `pi-web.exe`) သို့ တပ်ဆင်သည်
- အကောင့်ဝင်ပြီးချိန် အလိုအလျောက်စတင်ရန် သတ်မှတ်သည် (macOS တွင် launchd၊ Linux တွင် systemd၊ Windows တွင် Run-key launcher တစ်ခု)
- `/web`၊ `/remote`၊ `/refresh` နှင့် `/pi-web` pi အမိန့်များကို မှတ်ပုံတင်သည် (`/pi-web help` ကို လုပ်ဆောင်၍ ၎င်း၏ ခွဲအမိန့်များကို ကြည့်ပါ၊ `token` နှင့် `set-token` အပါအဝင်)

ဆက်ရှင် အလိုအလျောက် ခေါင်းစဉ်တပ်ခြင်းသည် pi-web တွင် ပါဝင်ထားပြီး (extension မဟုတ်ပါ) `/settings` စာမျက်နှာတွင် သတ်မှတ်နိုင်သည်။ ၎င်းသည် မူလအားဖြင့် ဖွင့်ထားသည်- pi-web သည် အခမဲ့ပါဝင်သော စကားလုံးအခြေခံ heuristic (AI မပါ) ကို အသုံးပြု၍ ဆက်ရှင်များကို အလိုအလျောက် အမည်ပေးပြီး မက်ဆေ့ချ်အသစ်တိုင်းတွင် ခေါင်းစဉ်ကို ပြန်လည်သတ်မှတ်သည်။ သင်သည် ဆက်ရှင်တစ်ခုလျှင် တစ်ကြိမ်သာ ခေါင်းစဉ်တပ်ခြင်းသို့ ပြောင်းနိုင်ပြီး/သို့မဟုတ် heuristic အစား ပိုမိုထက်မြက်သော ခေါင်းစဉ်များရေးရန် မော်ဒယ်တစ်ခုကို ရွေးချယ်နိုင်သည်။

Linux တွင် အလိုအလျောက်စတင်ခြင်းကို `~/.config/systemd/user/pi-web.service` ရှိ user systemd service အဖြစ် သတ်မှတ်ထားသည်။ တပ်ဆင်သူက ၎င်း၏ `ExecStart` ကို အမှန်တကယ် တပ်ဆင်ထားသော binary လမ်းကြောင်းသို့ ပြန်ရေးသည်။ လည်ပတ်စဉ် Tailscale ရနိုင်ပါက pi-web သည် localhost ဆာဗာကို Tailscale Serve HTTPS ဖြင့် ထုတ်ပြန်သည်။ user systemd မရနိုင်ပါက `~/.pi/agent/bin/pi-web -o` ဖြင့် ကိုယ်တိုင်လုပ်ဆောင်ပါ။

သီးခြားပရောဂျက်တစ်ခုအတွက်သာ တပ်ဆင်ရန် (`.pi/settings.json` မှတစ်ဆင့် သင့်အဖွဲ့နှင့် မျှဝေသည်):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

ထို့နောက် pi ကို ပြန်စတင်ပါ (သို့မဟုတ် `/reload` ကို လုပ်ဆောင်ပါ)၊ ပြီးလျှင် `/web`၊ `/pi-web`၊ `/remote`၊ `/refresh` တို့ကို အသုံးပြုပါ။ သင့်ဝင်ရောက်ခွင့် token ကို `/pi-web token` နှင့် `/pi-web set-token` ဖြင့် စီမံပါ။

`@ygncode/pi-web` ကို အမည်ပြောင်းနေစဉ် npm သည် `ENOTEMPTY` ဖြင့် ရပ်တန့်သွားပါက npm ၏ ခေတ်မမီတော့သော ဝှက်ထားသော backup လမ်းညွှန်များကို ဖျက်ပြီး beta channel ကို ပြန်လည်တပ်ဆင်ပါ-

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### အမြန်တပ်ဆင်ခြင်း (build tools မလိုအပ်ပါ)

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

ဤသည်က နောက်ဆုံးထွက် pi-web binary ကို ဒေါင်းလုဒ်လုပ်ပြီး `/usr/local/bin` (Windows တွင် `~/.pi/agent/bin`) သို့ တပ်ဆင်ကာ အကောင့်ဝင်ပြီးချိန် အလိုအလျောက်စတင်ရန် သတ်မှတ်ပေးသည်။ Go၊ Node သို့မဟုတ် pi မလိုအပ်ပါ။

### Binary ကို ဒေါင်းလုဒ်လုပ်ခြင်း

ကြိုတင်တည်ဆောက်ထားသော binary များကို [GitHub Release](https://github.com/ygncode/pi-web/releases) တစ်ခုစီတွင် ပူးတွဲထားသည်။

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

### ရင်းမြစ်မှ တည်ဆောက်ခြင်း

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build   # builds the Vite bundle, then embeds it into the Go binary

# optional: put it on PATH
cp pi-web ~/.pi/agent/bin/
```

frontend bundle ကို `web/assets_embed.go` မှ ထည့်သွင်းထားသောကြောင့် `go build` အတွက် `web/dist` ရှိနေရန် လိုအပ်သည်။ `make build` သည် အဆင့်နှစ်ဆင့်လုံးကို အစဉ်လိုက် လုပ်ဆောင်သည်။ ကိုယ်တိုင်တည်ဆောက်လျှင် `go build ./cmd/pi-web` မတိုင်မီ `npm --prefix web install && npm --prefix web run build` ကို လုပ်ဆောင်ပါ။

### တပ်ဆင်ထားသော instance နှင့်အတူ ဖွံ့ဖြိုးရန်

တပ်ဆင်ထားသော instance ကို port `31415` တွင် ဆက်လက်လည်ပတ်ထားပြီး ရင်းမြစ် checkout ကို development mode ဖြင့် စတင်ပါ-

```bash
make dev
```

`http://127.0.0.1:31416` ကို ဖွင့်ပါ။ `make dev` သည် အတွင်းပိုင်း `PI_WEB_DEV=1` development ပတ်ဝန်းကျင်ကို သတ်မှတ်ပေးသည်၊ ထို့ကြောင့် ရင်းမြစ် checkout သည် သီးခြား development runtime lock နှင့် state ဖိုင်ကို ထိန်းသိမ်းထားစဉ် တပ်ဆင်ထားသော instance နှင့် ဆက်ရှင်များ၊ ဆက်တင်များနှင့် SQLite ဒေတာကို မျှဝေအသုံးပြုသည်။ ပုံမှန်တပ်ဆင်ထားသော နှင့် ကိုယ်တိုင်စတင်ထားသော instance များသည် မပြောင်းလဲဘဲ မူလ single-instance အပြုအမူကို ထိန်းသိမ်းထားသည်။

အလိုအလျောက် အလုပ်များ ထပ်ပွားခြင်းကို တားဆီးရန် development mode သည် အချိန်ဇယား loop၊ chat-queue drainer၊ အလိုအလျောက်ခေါင်းစဉ်တပ်ခြင်း သို့မဟုတ် push အသိပေးချက်များကို မလုပ်ဆောင်ပါ။ development UI မှတစ်ဆင့် တိုက်ရိုက်တောင်းဆိုမှုများမှာ အလုပ်လုပ်နေဆဲဖြစ်သည်။ chat ဆက်ရှင်တစ်ခုတည်းကို instance နှစ်ခုမှ တစ်ပြိုင်နက် မမောင်းနှင်ပါနှင့်။ လုပ်ငန်းစဉ်တစ်ခုစီတွင် ၎င်း၏ RPC worker manager သီးခြားရှိသည်။

`make dev` အတွက် Go hot reload ရန် [Air](https://github.com/air-verse/air) လိုအပ်သည်-

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` သည် development harness ၏ နည်းပညာပိုင်းဆိုင်ရာ အစိတ်အပိုင်းဖြစ်ပြီး ပံ့ပိုးထားသော production multi-instance mode မဟုတ်ပါ။

## ဖယ်ရှားခြင်း

```bash
pi remove npm:@ygncode/pi-web@beta
```

ဤသည်က ပက်ကေ့ချ်၏ `preuninstall` စကရစ်ပ်ကို လုပ်ဆောင်သည် (`uninstall.sh`၊ သို့မဟုတ် Windows တွင် `uninstall.ps1`)၊ ၎င်းသည် လည်ပတ်နေသော instance ကို ရပ်ပြီး အောက်ပါတို့ကို ဖယ်ရှားသည်-

- pi-web binary (`~/.pi/agent/bin/pi-web`၊ သို့မဟုတ် standalone တပ်ဆင်မှုများအတွက် `/usr/local/bin/pi-web`)
- ဗားရှင်းဖိုင် (`~/.pi/agent/pi-web-version`)
- runtime state ဖိုင် (`~/.pi/agent/pi-web/pi-web-state.json`)
- အလိုအလျောက်စတင် ဆက်တင် (macOS တွင် launchd plist၊ Linux တွင် systemd user service၊ Windows တွင် Run-key entry + launcher scripts)

နောက်မှ ပြန်လည်တပ်ဆင်သောအခါ သင်ရပ်ခဲ့သည့်နေရာမှ ဆက်လုပ်နိုင်ရန် သင့်ဒေတာကို ထိန်းသိမ်းထားသည်- `~/.pi/agent/pi-web.sqlite`၊ `~/.pi/agent/sessions/` အောက်ရှိ သင့်ဆက်ရှင်ဖိုင်များနှင့် `~/.config/pi-web/env` (`PI_WEB_TOKEN` အပါအဝင်)။ အစမှ ပြန်လည်စတင်လိုပါက ၎င်းတို့ကို ကိုယ်တိုင်ဖျက်ပါ။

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

မူလအားဖြင့် pi-web သည် `127.0.0.1` နှင့် bind လုပ်သည်။ Tailscale သည် MagicDNS ဖြင့် လည်ပတ်နေပြီး **`PI_WEB_TOKEN` သတ်မှတ်ထားပါက** pi-web သည် `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` ကိုလည်း လုပ်ဆောင်ပြီး HTTPS tailnet URL ကို ပြသသည်။ token မရှိပါက pi-web သည် loopback-only ဖြစ်နေပြီး Tailscale Serve ကို ကျော်လွှားသည်၊ ထို့ကြောင့် tailnet ပတ်ဝန်းကျင်ရှိ အခြားစက်များသည် agent ကို အတည်ပြုချက်မပါဘဲ မရောက်နိုင်ပါ။ မည်သည့် non-loopback bind ကိုမဆို တိကျစွာသတ်မှတ်ပါက `PI_WEB_TOKEN` သတ်မှတ်ထားရန်လည်း လိုအပ်သည်။ စမ်းသပ်မှုအတွက် ဤကန့်သတ်ချက်ကို ကျော်ရန် `--insecure` ကို ပေးပါ။

## အဝေးမှ ဝင်ရောက်ခြင်း

pi-web ကို local တွင် ဆက်လက်နားထောင်နေစေပြီး tailnet ပေါ်ရှိ သင့်ဖုန်း သို့မဟုတ် laptop မှ ပြသထားသော Tailscale HTTPS URL ကို အသုံးပြုပါ။

macOS တွင် Tailscale ကို တပ်ဆင်ပြီး interactive အနေဖြင့် ဖွင့်ကာ administrator prompt ကို အတည်ပြုပြီး အကောင့်ဝင်ပါ။ ထို့နောက် `/pi-web restart` ကို လုပ်ဆောင်ပြီး `/remote` ကို ဆက်လုပ်ပါ။

Linux တွင် pi-web ကို မတပ်ဆင်/မလည်ပတ်မီ သင့်အသုံးပြုသူကို Tailscale စီမံခွင့်ပြုပါ၊ မဟုတ်ပါက `tailscale serve` အတွက် sudo လိုအပ်နိုင်ပြီး အလိုအလျောက်စတင်ခြင်း ကျရှုံးနိုင်သည်-

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> မူလအားဖြင့် pi-web သည် `PI_WEB_TOKEN` မသတ်မှတ်ထားပါက non-loopback လိပ်စာသို့ bind လုပ်ရန် ငြင်းပယ်သည် — သို့မဟုတ်ပါက bind ထားသော လိပ်စာသို့ ရောက်နိုင်သူမည်သူမဆို ဆက်ရှင်များကို ကြည့်ရှုပြီး pi ထံ ညွှန်ကြားချက်များ ပို့နိုင်မည်ဖြစ်သည်။ local-network စမ်းသပ်မှုအတွက် ဤအစောင့်အကြပ်ကို ကျော်ရန် `--insecure` ကို ပေးပါ။ **Tailscale သို့မဟုတ် သင့်စက်ပြင်ပမှ ရောက်နိုင်သော မည်သည့်လိပ်စာတွင်မဆို `--insecure` ကို အသုံးမပြုပါနှင့်။**
>
> client များသည် token ကို `Authorization: Bearer <token>` header၊ `X-Pi-Token` header သို့မဟုတ် `?token=<token>` မှတစ်ကြိမ် (သို့မဟုတ် အကောင့်ဝင်ရန် တောင်းဆိုချက်) မှတစ်ဆင့် ပေးပို့နိုင်သည်။ token သည် query string မှတစ်ဆင့် ရောက်လာသောအခါ pi-web သည် `pi_token` cookie ကို သတ်မှတ်ပြီး token ကို ဖယ်ရှားထားသော အလားတူ URL သို့ ပြန်လည်ညွှန်းပေးသည်၊ ထို့ကြောင့် ၎င်းသည် လိပ်စာဘား သို့မဟုတ် ဘရောက်ဇာမှတ်တမ်းတွင် ဆက်လက်မကျန်ရှိပါ။ စကရစ်ပ်များနှင့် အလိုအလျောက်လုပ်ဆောင်မှုများအတွက် header ပုံစံကို ပိုမိုနှစ်သက်ပါ။

## ဘရောက်ဇာ ချတ်

ဆက်ရှင်စာမျက်နှာတစ်ခုကို ဖွင့်ပြီး ထိုဆက်ရှင်အတိအကျကို ဆက်လုပ်ရန် အောက်ဆုံးရှိ စာတိုရေးကွက်ကို အသုံးပြုပါ။

- `Enter` ပို့သည်၊ `Shift+Enter` မျဉ်းအသစ်ထည့်သည်
- ပုံများကို စာတိုရေးကွက်ထဲသို့ တိုက်ရိုက်ကူးထည့်ပါ၊ သို့မဟုတ် ပူးတွဲရန် ခလုတ်ဖြင့် ရွေးပါ
- မော်ဒယ်ရွေးချယ်ကိရိယာနှင့် တွေးခေါ်မှုအဆင့် ရွေးချယ်ကိရိယာသည် စာတိုရေးကွက် toolbar တွင် ရှိသည် — ပြောင်းလဲမှုများသည် အောက်ခံ pi worker သို့ ချက်ချင်း သက်ရောက်သည်
- pi အလုပ်လုပ်နေစဉ် `Enter` သည် လက်ရှိတုံ့ပြန်မှုကို လမ်းညွှန်သည်။ Queue ခလုတ်သည် လုပ်ဆောင်မှုပြီးဆုံးသည်အထိ မက်ဆေ့ချ်ကို ထိန်းထားသည်
- မက်ဆေ့ချ်အစတွင် `/` ရိုက်ထည့်၍ ပရောမ့်တ် နမူနာပုံစံများနှင့် ကျွမ်းကျင်မှုများကို ရယူပါ၊ သို့မဟုတ် ဖိုင် သို့မဟုတ် ဖိုလ်ဒါလမ်းကြောင်းအတွက် နေရာမရွေး `@` ရိုက်ထည့်ပါ
- တက်ကြွနေသော ဆက်ရှင်တစ်ခုစီတွင် ၎င်း၏ သီးခြား `pi --mode rpc` worker ရှိသည်၊ ထို့ကြောင့် မတူညီသော ဆက်ရှင်များသည် တစ်ခုနှင့်တစ်ခု မပိတ်ဆို့ပါ

## ဆက်ရှင်များကို မျှဝေခြင်း

ဆက်ရှင်စာမျက်နှာရှိ ဆက်ရှင် လုပ်ဆောင်ချက်များ မီနူးကို ဖွင့်ပြီး secret GitHub Gist တစ်ခု ဖန်တီးရန် **မျှဝေပါ** ကို ရွေးပါ။

လိုအပ်ချက်များ-
- `gh` တပ်ဆင်ထားရမည်
- `gh auth login` ပြီးစီးထားရမည်

မျှဝေခြင်းက အောက်ပါတို့ကို ပြန်ပေးသည်-
- secret gist URL
- `https://pi.dev/session/#<gistId>` ရှိ အစမ်းကြည့် URL

မျှဝေထားသော gist များသည် လျှပ်တစ်ပြက်ပုံများဖြစ်ပြီး တိုက်ရိုက် အပ်ဒိတ်မဖြစ်ပါ။

## အကောင့်ဝင်ပြီးချိန် အလိုအလျောက်စတင်ခြင်း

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

> ဝန်ဆောင်မှုသည် စက်စတင်ချိန်တွင် (အကောင့်မဝင်မီ) စတင်ရန် စနစ်ဝန်ဆောင်မှုကို အစားအသုံးပြုပါ-
> `init/pi-web.service` ကို `/etc/systemd/system/` သို့ ကူးယူပြီး `sudo systemctl` ကို အသုံးပြုပါ။

### Windows

တပ်ဆင်သူက ၎င်းကို အလိုအလျောက် စီစဉ်ပေးသည်၊ admin ခွင့်ပြုချက် မလိုအပ်ပါ- `HKCU\Software\Microsoft\Windows\CurrentVersion\Run` အောက်ရှိ `pi-web` entry တစ်ခုသည် အကောင့်ဝင်ချိန်တွင် `~/.config/pi-web/pi-web-start.vbs` ကို လုပ်ဆောင်သည်၊ ၎င်းသည် `~/.config/pi-web/env` (`PI_WEB_TOKEN`၊ `PATH`၊ ...) ကို ဖွင့်ပြီးနောက် binary ကို ဝှက်ထားပြီး (console window မပါဘဲ) စတင်သည်။

ကိုယ်တိုင် စီမံရန်-

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Windows တွင် ဝန်ဆောင်မှုကြီးကြပ်မှု မရှိပါ- pi-web ပျက်ကျပါက နောက်တစ်ကြိမ် အကောင့်ဝင်သည်အထိ ရပ်နေမည်ဖြစ်သည် (အခြားပလက်ဖောင်းများတွင် launchd/systemd က ၎င်းကို အလိုအလျောက် ပြန်လည်စတင်ပေးသည်)။
