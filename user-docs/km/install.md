# ការដំឡើង និងការប្រើប្រាស់

## មុខងារ

### ការគ្រប់គ្រងពីចម្ងាយ

- បន្តសម័យណាមួយពីកម្មវិធីរុករកជាមួយអក្សរ ឬឯកសារភ្ជាប់រូបភាព
- ណែនាំចម្លើយដែលកំពុងដំណើរការជាមួយសារបន្ត ឬដាក់សារក្នុងជួរដើម្បីផ្ញើនៅពេលវាបញ្ចប់
- បន្ទះជម្រើស `/` សម្រាប់ពុម្ពសារជាគំរូ និងជំនាញ `@` autocomplete សម្រាប់ឯកសារ និងថតក្នុងគម្រោង
- ចាប់ផ្តើមសម័យថ្មីសម្រាប់ផ្លូវគម្រោងណាមួយ ត្រឹមតែពី UI គេហទំព័រ
- ការប្តូរម៉ូដែល និងកម្រិតគិតក្នុងកម្មវិធីរុករក សម្រាប់សម័យនីមួយៗ
- ស្ថានភាព worker ក្នុងមួយសម័យ (ទំនេរ / កំពុងដំណើរការ / កំហុស) ជាមួយការស្តារឡើងវិញដោយស្វ័យប្រវត្តិពេលគាំង
- សម័យជាច្រើនដំណើរការស្របគ្នា — ចាប់ផ្តើមការងារក្នុងមួយ មើលមួយទៀតកំពុង stream
- កាលវិភាគដែលដំណើរការ prompt តាមកម្មវិធីកំណត់ម៉ោង (`/schedules`) ការដំណើរការនីមួយៗក្នុងសម័យថ្មី
- ជជែកពីចំហៀង btw អណ្តែតសម្រាប់សំណួររហ័សក្បែរសម័យ
- ពិនិត្យ git diff ដែលមិនទាន់ commit ផ្តល់មតិលើបន្ទាត់ ហើយផ្ញើការពិនិត្យទៅ pi
- `PI_WEB_TOKEN` សម្រាប់ការបង្ហាញ LAN ដោយសុវត្ថិភាព — ត្រូវការតាមលំនាំដើមសម្រាប់ការភ្ជាប់ non-loopback ច្បាស់លាស់ណាមួយ

### ការអានសម័យ

- រកមើលសម័យតាមគម្រោង ស្វែងរកតាមឈ្មោះ និងរុករកមែកធាងសារទាំងមូល
- ប្តូរឈ្មោះសម័យ ហើយទុកដាក់ ឬលុបសម័យ ឬគម្រោងទាំងមូល ពីរបារចំហៀង
- ចំណងជើងសម័យស្វ័យប្រវត្តិ
- ផ្ទាំង Artifacts សម្រាប់ឯកសារដែល agent បានសរសេរ និងប្លុកកូដធំៗ; កំណត់ចំណាំ និងការកត់សម្គាល់នៅក្នុងរបារចំហៀងតែមួយ
- ការធ្វើបច្ចុប្បន្នភាពបន្ថែមផ្ទាល់ខ្លួនពេល pi កំពុងដំណើរការ (តាម fsnotify; យឺតប្រហែល ~ms)
- របៀប Follow សម្រាប់តាមដានសម័យសកម្ម
- តំណជ្រៅទៅសារនីមួយៗ
- token ការចំណាយ និងការប្រើប្រាស់ម៉ូដែលក្នុងមួយសម័យ
- ការជូនដំណឹងសំឡេង កម្មវិធីរុករក និង (តាម HTTPS) push នៅពេលចម្លើយរួចរាល់
- ទាញយកសម័យជា JSONL
- ចែករំលែករូបភាពឋិតិវន្តជា GitHub Gist សម្ងាត់
- ពាក្យបញ្ជា pi `/web`, `/remote`, `/refresh`, និង `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) សម្រាប់បើកសម័យ QR ពីចម្ងាយ ធ្វើសមកាលកម្មសម័យ និងគ្រប់គ្រងម៉ាស៊ីនមេ និង token របស់វា
- `/skill:pi-web` (`pi-web-ctl`) ដូច្នេះសម័យអាចបញ្ជា pi-web ដោយភាសាធម្មតា៖ បង្កើត ប្តូរឈ្មោះ និងផ្ញើសារទៅសម័យ បន្ថែមគម្រោង និងគ្រប់គ្រងកាលវិភាគ scratchpad គម្រោង និងការកំណត់

## តម្រូវការ

- [Go](https://go.dev) 1.25+ (សម្រាប់សាងសង់ពី source ប៉ុណ្ណោះ)
- `pi` នៅលើ `PATH` របស់អ្នកសម្រាប់ការជជែកក្នុងកម្មវិធីរុករក/ការប្តូរម៉ូដែល
- ជាជម្រើស៖ `gh` សម្រាប់ការចែករំលែក
- នៅលើ Windows៖ pi ត្រូវការ bash shell សម្រាប់ឧបករណ៍ shell របស់វា — [Git for Windows](https://git-scm.com/download/win) គ្រប់គ្រាន់ (មើលឯកសារ Windows របស់ pi)

## ដំឡើង

### កញ្ចប់ Pi (បានណែនាំ)

```bash
pi install npm:@ygncode/pi-web@beta
```

ពាក្យបញ្ជាតែមួយនេះ៖
- ដំឡើងកញ្ចប់ npm pi ក្រោមថតកញ្ចប់របស់ pi
- ដំណើរការ script `postinstall` របស់កញ្ចប់ (`install.sh` ឬ `install.ps1` នៅលើ Windows)
- ទាញយក binary pi-web ដែលត្រូវគ្នាសម្រាប់កំណែកញ្ចប់ និងវេទិការបស់អ្នកពី GitHub Releases
- ដំឡើងវាទៅ `~/.pi/agent/bin/pi-web` (`pi-web.exe` នៅលើ Windows)
- រៀបចំចាប់ផ្តើមស្វ័យប្រវត្តិនៅពេលចូល (launchd នៅលើ macOS, systemd នៅលើ Linux, កម្មវិធីបើកតាម Run-key នៅលើ Windows)
- ចុះឈ្មោះពាក្យបញ្ជា pi `/web`, `/remote`, `/refresh`, និង `/pi-web` (ដំណើរការ `/pi-web help` សម្រាប់ពាក្យបញ្ជារងរបស់វា រួមទាំង `token` និង `set-token`)

ការដាក់ចំណងជើងសម័យស្វ័យប្រវត្តិត្រូវបានសាងសង់ចូលក្នុង pi-web (មិនមែន extension) ហើយកំណត់នៅទំព័រ `/settings`។ វាបើកតាមលំនាំដើម៖ pi-web ដាក់ឈ្មោះសម័យដោយស្វ័យប្រវត្តិដោយប្រើ heuristic ពាក្យដែលភ្ជាប់មកជាមួយឥតគិតថ្លៃ (គ្មាន AI) ដោយដាក់ចំណងជើងឡើងវិញនៅសារថ្មីនីមួយៗ។ អ្នកអាចប្តូរទៅដាក់ចំណងជើងម្តងក្នុងមួយសម័យ និង/ឬជ្រើសរើសម៉ូដែលដើម្បីសរសេរចំណងជើងឆ្លាតជាងមុនជំនួស heuristic។

នៅលើ Linux ការចាប់ផ្តើមស្វ័យប្រវត្តិត្រូវបានកំណត់ជា systemd service របស់អ្នកប្រើនៅ `~/.config/systemd/user/pi-web.service`។ កម្មវិធីដំឡើងសរសេរ `ExecStart` របស់វាឡើងវិញទៅផ្លូវ binary ដែលបានដំឡើងជាក់ស្តែង។ ប្រសិនបើ Tailscale មាននៅពេលដំណើរការ pi-web ផ្សព្វផ្សាយម៉ាស៊ីនមេ localhost ជាមួយ Tailscale Serve HTTPS។ ប្រសិនបើ systemd អ្នកប្រើមិនមាន សូមដំណើរការវាដោយដៃជាមួយ `~/.pi/agent/bin/pi-web -o`។

ដើម្បីដំឡើងសម្រាប់តែគម្រោងជាក់លាក់មួយ (ចែករំលែកជាមួយក្រុមរបស់អ្នកតាម `.pi/settings.json`)៖

```bash
pi install -l npm:@ygncode/pi-web@beta
```

បន្ទាប់មកចាប់ផ្តើម pi ឡើងវិញ (ឬដំណើរការ `/reload`) ហើយប្រើ `/web`, `/pi-web`, `/remote`, `/refresh`។ គ្រប់គ្រង token ចូលប្រើរបស់អ្នកជាមួយ `/pi-web token` និង `/pi-web set-token`។

ប្រសិនបើ npm បញ្ឈប់ដោយ `ENOTEMPTY` ខណៈប្តូរឈ្មោះ `@ygncode/pi-web` សូមលុបថតបម្រុងដែលបិទបាំងចាស់របស់ npm ហើយដំឡើង beta channel ឡើងវិញ៖

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### ការដំឡើងរហ័ស (មិនត្រូវការឧបករណ៍សាងសង់)

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

នេះទាញយក binary pi-web ចុងក្រោយ ដំឡើងវាទៅ `/usr/local/bin` (`~/.pi/agent/bin` នៅលើ Windows) ហើយរៀបចំការចាប់ផ្តើមស្វ័យប្រវត្តិនៅពេលចូល។ មិនត្រូវការ Go, Node ឬ pi ទេ។

### ទាញយក binary

binary ដែលបានសាងសង់ជាមុនត្រូវបានភ្ជាប់ទៅ [GitHub Release](https://github.com/ygncode/pi-web/releases) នីមួយៗ។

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

បន្ទាប់មកផ្លាស់ទីវាទៅ PATH របស់អ្នក៖

```bash
cp pi-web ~/.pi/agent/bin/
# or system-wide:
sudo cp pi-web /usr/local/bin/
```

### សាងសង់ពី source

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build   # builds the Vite bundle, then embeds it into the Go binary

# optional: put it on PATH
cp pi-web ~/.pi/agent/bin/
```

frontend bundle ត្រូវបានបញ្ចូលដោយ `web/assets_embed.go` ដូច្នេះ `go build` ត្រូវការ `web/dist` មានជាមុនសិន។ `make build` ធ្វើជំហានទាំងពីរតាមលំដាប់។ ប្រសិនបើអ្នកសាងសង់ដោយដៃ សូមដំណើរការ `npm --prefix web install && npm --prefix web run build` មុន `go build ./cmd/pi-web`។

### អភិវឌ្ឍទន្ទឹមនឹងវត្ថុដែលបានដំឡើង

ទុកវត្ថុដែលបានដំឡើងឲ្យដំណើរការនៅ port `31415` បន្ទាប់មកចាប់ផ្តើម source checkout ក្នុងរបៀបអភិវឌ្ឍន៍៖

```bash
make dev
```

បើក `http://127.0.0.1:31416`។ `make dev` កំណត់បរិស្ថានអភិវឌ្ឍន៍ខាងក្នុង `PI_WEB_DEV=1` ដូច្នេះ source checkout ចែករំលែកសម័យ ការកំណត់ និងទិន្នន័យ SQLite ជាមួយវត្ថុដែលបានដំឡើង ខណៈរក្សា lock ពេលដំណើរការ និងឯកសារស្ថានភាពអភិវឌ្ឍន៍ដាច់ដោយឡែក។ វត្ថុដែលបានដំឡើងធម្មតា និងដំណើរការដោយដៃមិនផ្លាស់ប្តូរទេ ហើយរក្សាឥរិយាបថ single-instance ដើម។

ដើម្បីការពារការងារស្វ័យប្រវត្តិស្ទួន របៀបអភិវឌ្ឍន៍មិនដំណើរការ schedule loop, chat-queue drainer, auto-titling ឬ push notifications ទេ។ សំណើផ្ទាល់ដែលធ្វើតាម UI អភិវឌ្ឍន៍នៅតែដំណើរការ។ កុំបញ្ជាសម័យជជែកតែមួយពីវត្ថុទាំងពីរក្នុងពេលតែមួយ។ ដំណើរការនីមួយៗមាន RPC worker manager ផ្ទាល់ខ្លួន។

`make dev` ត្រូវការ [Air](https://github.com/air-verse/air) សម្រាប់ការផ្ទុកឡើងវិញ Go ភ្លាមៗ៖

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` គឺជាគ្រឿងបន្លាស់សម្រាប់ឧបករណ៍អភិវឌ្ឍន៍ មិនមែនជារបៀប multi-instance ផលិតកម្មដែលគាំទ្រទេ។

## លុបចេញ

```bash
pi remove npm:@ygncode/pi-web@beta
```

នេះដំណើរការ script `preuninstall` របស់កញ្ចប់ (`uninstall.sh` ឬ `uninstall.ps1` នៅលើ Windows) ដែលបញ្ឈប់វត្ថុដែលកំពុងដំណើរការ ហើយលុប៖

- binary pi-web (`~/.pi/agent/bin/pi-web` ឬ `/usr/local/bin/pi-web` សម្រាប់ការដំឡើងឯករាជ្យ)
- ឯកសារកំណែ (`~/.pi/agent/pi-web-version`)
- ឯកសារស្ថានភាពពេលដំណើរការ (`~/.pi/agent/pi-web/pi-web-state.json`)
- ការកំណត់ចាប់ផ្តើមស្វ័យប្រវត្តិ (launchd plist នៅលើ macOS, systemd user service នៅលើ Linux, Run-key entry + launcher scripts នៅលើ Windows)

ទិន្នន័យរបស់អ្នកត្រូវបានរក្សាទុក ដូច្នេះការដំឡើងឡើងវិញក្រោយមកនឹងបន្តពីកន្លែងដែលអ្នកបានឈប់៖
`~/.pi/agent/pi-web.sqlite` ឯកសារសម័យរបស់អ្នកក្រោម `~/.pi/agent/sessions/` និង `~/.config/pi-web/env` (រួមទាំង `PI_WEB_TOKEN`)។ លុបវាដោយដៃ ប្រសិនបើអ្នកចង់បានស្ថានភាពស្អាត។

## ការប្រើប្រាស់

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

តាមលំនាំដើម pi-web ភ្ជាប់ទៅ `127.0.0.1`។ ប្រសិនបើ Tailscale កំពុងដំណើរការជាមួយ MagicDNS **ហើយ `PI_WEB_TOKEN` ត្រូវបានកំណត់** pi-web ក៏ដំណើរការ `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` ហើយបោះពុម្ព URL HTTPS tailnet។ បើគ្មាន token pi-web នៅតែ loopback-only ហើយរំលង Tailscale Serve ដូច្នេះមិត្តភក្តិ tailnet មិនអាចឈានដល់ agent ដោយគ្មានការផ្ទៀងផ្ទាត់។ ការភ្ជាប់ non-loopback ច្បាស់លាស់ណាមួយក៏ត្រូវការ `PI_WEB_TOKEN` ត្រូវបានកំណត់ដែរ។ សូមបញ្ជូន `--insecure` ដើម្បីបដិសេធច្បាប់នេះសម្រាប់ការសាកល្បងក្នុងតំបន់។

## ការចូលប្រើពីចម្ងាយ

ទុក pi-web ស្តាប់ក្នុងតំបន់ បន្ទាប់មកប្រើ URL Tailscale HTTPS ដែលបានបោះពុម្ពពីទូរសព្ទ ឬកុំព្យូទ័រយួរដៃរបស់អ្នកនៅលើ tailnet។

នៅលើ macOS សូមដំឡើង និងបើក Tailscale ដោយអន្តរកម្ម អនុម័តសំណើអ្នកគ្រប់គ្រង ហើយចូល។ បន្ទាប់មកដំណើរការ `/pi-web restart` បន្ទាប់មក `/remote`។

នៅលើ Linux អនុញ្ញាតឱ្យអ្នកប្រើរបស់អ្នកគ្រប់គ្រង Tailscale មុនពេលដំឡើង/ដំណើរការ pi-web បើមិនដូច្នេះ `tailscale serve` អាចត្រូវការ sudo ហើយការចាប់ផ្តើមស្វ័យប្រវត្តិអាចបរាជ័យ៖

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> តាមលំនាំដើម pi-web បដិសេធមិនភ្ជាប់ទៅអាសយដ្ឋាន non-loopback ទេ លុះត្រាតែ `PI_WEB_TOKEN` ត្រូវបានកំណត់ — បើមិនដូច្នេះ នរណាម្នាក់ដែលអាចឈានដល់អាសយដ្ឋានដែលបានភ្ជាប់អាចមើលសម័យ និងផ្ញើការណែនាំទៅ pi។ ដើម្បីបដិសេធការការពារនេះសម្រាប់ការសាកល្បងបណ្តាញក្នុងតំបន់ សូមបញ្ជូន `--insecure`។ **កុំប្រើ `--insecure` លើ Tailscale ឬអាសយដ្ឋានណាមួយដែលអាចឈានដល់ពីក្រៅម៉ាស៊ីនរបស់អ្នក។**
>
> អតិថិជនអាចបញ្ជូន token តាមបឋមកថា `Authorization: Bearer <token>` បឋមកថា `X-Pi-Token` ឬម្តងតាម `?token=<token>` (ឬសំណើចូល)។ នៅពេល token មកតាម query string pi-web កំណត់ cookie `pi_token` ហើយបញ្ជូនបន្តទៅ URL ដូចគ្នាដោយបានដក token ចេញ ដូច្នេះវាមិននៅស្ថិតក្នុងរបារអាសយដ្ឋាន ឬប្រវត្តិកម្មវិធីរុករកទេ។ សូមប្រើទម្រង់បឋមកថាជាអាទិភាពសម្រាប់ script និងស្វ័យប្រវត្តិកម្ម។

## ជជែកក្នុងកម្មវិធីរុករក

បើកទំព័រសម័យ ហើយប្រើប្រអប់សរសេរនៅខាងក្រោមដើម្បីបន្តសម័យនោះយ៉ាងជាក់លាក់។

- `Enter` ផ្ញើ `Shift+Enter` បញ្ចូលបន្ទាត់ថ្មី
- បិទភ្ជាប់រូបភាពដោយផ្ទាល់ក្នុងប្រអប់សរសេរ ឬជ្រើសរើសវាជាមួយប៊ូតុងភ្ជាប់
- កម្មវិធីជ្រើសម៉ូដែល និងកម្មវិធីជ្រើសកម្រិតគិតស្ថិតនៅក្នុងរបារឧបករណ៍ប្រអប់សរសេរ — ការផ្លាស់ប្តូរអនុវត្តទៅ worker pi ខាងក្រោមភ្លាមៗ
- ខណៈ pi កំពុងធ្វើការ `Enter` ណែនាំចម្លើយបច្ចុប្បន្ន។ ប៊ូតុង Queue រក្សាសារទុករហូតដល់ការដំណើរការបញ្ចប់
- វាយ `/` នៅដើមសារសម្រាប់ពុម្ពសារជាគំរូ និងជំនាញ ឬ `@` គ្រប់ទីកន្លែងសម្រាប់ផ្លូវឯកសារ ឬថត
- សម័យសកម្មនីមួយៗទទួលបាន worker `pi --mode rpc` ផ្ទាល់ខ្លួន ដូច្នេះសម័យផ្សេងៗមិនរារាំងគ្នាទេ

## ការចែករំលែកសម័យ

បើកម៉ឺនុយសកម្មភាពសម័យនៅទំព័រសម័យ ហើយជ្រើស **Share** ដើម្បីបង្កើត GitHub Gist សម្ងាត់។

តម្រូវការ៖
- បានដំឡើង `gh`
- បានបញ្ចប់ `gh auth login`

ការចែករំលែកត្រឡប់មកវិញ៖
- URL gist សម្ងាត់
- URL មើលជាមុននៅ `https://pi.dev/session/#<gistId>`

gist ដែលបានចែករំលែកគឺជារូបភាពឋិតិវន្ត ហើយមិនធ្វើបច្ចុប្បន្នភាពផ្ទាល់ទេ។

## ចាប់ផ្តើមស្វ័យប្រវត្តិនៅពេលចូល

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

> ដើម្បីឱ្យសេវាចាប់ផ្តើមនៅពេលបើកម៉ាស៊ីន (មុនពេលចូល) សូមប្រើ system service ជំនួសវិញ៖
> ចម្លង `init/pi-web.service` ទៅ `/etc/systemd/system/` ហើយប្រើ `sudo systemctl`។

### Windows

កម្មវិធីដំឡើងកំណត់វាដោយស្វ័យប្រវត្តិ ដោយមិនត្រូវការសិទ្ធិអ្នកគ្រប់គ្រង៖
ធាតុ `pi-web` ក្រោម `HKCU\Software\Microsoft\Windows\CurrentVersion\Run` បើក `~/.config/pi-web/pi-web-start.vbs` នៅពេលចូល ដែលចាប់ផ្តើម binary ដោយលាក់ (គ្មានផ្ទាំង console) បន្ទាប់ពីផ្ទុក `~/.config/pi-web/env` (`PI_WEB_TOKEN`, `PATH`, ...)។

ដើម្បីគ្រប់គ្រងវាដោយដៃ៖

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

គ្មានការត្រួតពិនិត្យសេវានៅលើ Windows ទេ៖ ប្រសិនបើ pi-web គាំង វានៅឈប់រហូតដល់ការចូលលើកក្រោយ (launchd/systemd ចាប់ផ្តើមវាឡើងវិញដោយស្វ័យប្រវត្តិនៅលើវេទិកាផ្សេងទៀត)។
