# ការដំឡើង និងការប្រើប្រាស់

## មុខងារ

### ការគ្រប់គ្រងពីចម្ងាយ

- បន្តសម័យណាមួយពីកម្មវិធីរុករកដោយភ្ជាប់អត្ថបទ ឬរូបភាព
- ចាប់ផ្តើមសម័យថ្មីទាំងស្រុងសម្រាប់ផ្លូវគម្រោងណាមួយ ដោយផ្ទាល់ពីចំណុចប្រទាក់អ្នកប្រើប្រាស់វែប
- ការប្តូរម៉ូដែល និងជម្រើសកម្រិតគិតក្នុងកម្មវិធីរុករក សម្រាប់សម័យនីមួយៗ
- ស្ថានភាពកម្មករសម្រាប់សម័យនីមួយៗ (ទំនេរ / កំពុងដំណើរការ / កំហុស) ជាមួយការស្តារឡើងវិញស្វ័យប្រវត្តិនៅពេលគាំង
- សម័យជាច្រើនដំណើរការស្របគ្នា — ចាប់ផ្តើមការងារនៅក្នុងមួយ ហើយមើលការផ្សាយរបស់មួយផ្សេងទៀត
- `PI_WEB_TOKEN` សម្រាប់ការបង្ហាញ LAN ដោយសុវត្ថិភាព — ត្រូវការតាមលំនាំដើមសម្រាប់ការភ្ជាប់ទៅ non-loopback ជាក់លាក់ណាមួយ

### ការអានសម័យ

- រកមើលសម័យនៅទូទាំងគម្រោងជាមួយតម្រង ការស្វែងរក និងការរុករកសាខាពេញលេញ
- ការធ្វើបច្ចុប្បន្នភាពបន្ថែមផ្ទាល់ខណៈ pi កំពុងដំណើរការ (តាមរយៈ fsnotify; ភាពយឺត ~ms)
- របៀបតាមដានសម្រាប់ការតាមដានសម័យសកម្ម
- តំណជ្រៅទៅសារនីមួយៗ
- ទាញយកសម័យជា JSONL
- ចែករំលែករូបថតស្ថានភាពឋិតិវន្តជា GitHub Gists សម្ងាត់
- `/web`, `/remote`, `/refresh`, `/pi-web token` និង `/pi-web set-token` ជាផ្នែកបន្ថែម pi សម្រាប់បើកសម័យ, QR ពីចម្ងាយ, ការធ្វើសមកាលកម្មសម័យ និងការគ្រប់គ្រងថូខិន
- `/skill:pi-web` (`pi-web-ctl`) ដើម្បីឱ្យសម័យមួយអាចគ្រប់គ្រង pi-web ដោយភាសាធម្មជាតិ៖ បង្កើត ប្តូរឈ្មោះ និងផ្ញើសារទៅសម័យ បន្ថែមគម្រោង និងគ្រប់គ្រងកាលវិភាគ កំណត់ចំណាំគម្រោង និងការកំណត់

## តម្រូវការ

- [Go](https://go.dev) 1.25+ (សម្រាប់តែការសាងសង់ពីកូដប្រភពប៉ុណ្ណោះ)
- `pi` នៅលើ `PATH` របស់អ្នក សម្រាប់ការជជែកក្នុងកម្មវិធីរុករក/ការប្តូរម៉ូដែល
- ជាជម្រើស៖ `gh` សម្រាប់ការចែករំលែក
- នៅលើ Windows៖ pi ត្រូវការសែល bash សម្រាប់ឧបករណ៍សែលរបស់វា — [Git for Windows](https://git-scm.com/download/win) គឺគ្រប់គ្រាន់ (សូមមើលឯកសារ Windows របស់ pi)

## ការដំឡើង

### កញ្ចប់ Pi (បានណែនាំ)

```bash
pi install npm:@ygncode/pi-web@beta
```

ពាក្យបញ្ជាតែមួយនេះ៖
- ដំឡើងកញ្ចប់ npm pi នៅក្រោមថតកញ្ចប់របស់ pi
- ដំណើរការស្គ្រីប `postinstall` របស់កញ្ចប់ (`install.sh` ឬ `install.ps1` នៅលើ Windows)
- ទាញយក binary pi-web ដែលត្រូវគ្នាសម្រាប់កំណែកញ្ចប់ និងវេទិការបស់អ្នកពី GitHub Releases
- ដំឡើងវាទៅ `~/.pi/agent/bin/pi-web` (`pi-web.exe` នៅលើ Windows)
- រៀបចំការចាប់ផ្តើមស្វ័យប្រវត្តិនៅពេលចូល (launchd នៅលើ macOS, systemd នៅលើ Linux, កម្មវិធីចាប់ផ្តើម Run-key នៅលើ Windows)
- ចុះឈ្មោះពាក្យបញ្ជា pi `/web`, `/remote`, `/refresh`, `/pi-web token` និង `/pi-web set-token`

ការដាក់ចំណងជើងសម័យស្វ័យប្រវត្តិត្រូវបានបង្កើតភ្ជាប់ក្នុង pi-web (មិនមែនជាផ្នែកបន្ថែមទេ) ហើយកំណត់នៅលើទំព័រ `/settings`។ វាបើកតាមលំនាំដើម៖ pi-web ដាក់ឈ្មោះសម័យដោយស្វ័យប្រវត្តិដោយប្រើវិធីសាស្ត្រពាក្យដែលមានស្រាប់ដោយឥតគិតថ្លៃ (គ្មាន AI) ដោយដាក់ចំណងជើងឡើងវិញរាល់សារថ្មី។ អ្នកអាចប្តូរទៅដាក់ចំណងជើងម្តងក្នុងមួយសម័យ និង/ឬជ្រើសរើសម៉ូដែលដើម្បីសរសេរចំណងជើងឆ្លាតជាងមុនជំនួសវិធីសាស្ត្រពាក្យ។

នៅលើ Linux ការចាប់ផ្តើមស្វ័យប្រវត្តិត្រូវបានកំណត់ជាសេវាកម្ម systemd របស់អ្នកប្រើនៅ `~/.config/systemd/user/pi-web.service`។ កម្មវិធីដំឡើងសរសេរ `ExecStart` របស់វាឡើងវិញទៅជាផ្លូវ binary ដែលបានដំឡើងជាក់ស្តែង។ ប្រសិនបើ Tailscale មាននៅពេលដំណើរការ pi-web បង្ហាញម៉ាស៊ីនមេ localhost តាមរយៈ Tailscale Serve HTTPS។ ប្រសិនបើ systemd របស់អ្នកប្រើមិនអាចប្រើបាន សូមដំណើរការវាដោយដៃជាមួយ `~/.pi/agent/bin/pi-web -o`។

ដើម្បីដំឡើងសម្រាប់តែគម្រោងជាក់លាក់មួយ (ចែករំលែកជាមួយក្រុមរបស់អ្នកតាមរយៈ `.pi/settings.json`)៖

```bash
pi install -l npm:@ygncode/pi-web@beta
```

បន្ទាប់មកចាប់ផ្តើម pi ឡើងវិញ (ឬដំណើរការ `/reload`) ហើយប្រើ `/web`, `/pi-web`, `/remote`, `/refresh`។ គ្រប់គ្រងថូខិនចូលប្រើរបស់អ្នកជាមួយ `/pi-web token` និង `/pi-web set-token`។

ប្រសិនបើ npm បញ្ឈប់ដោយ `ENOTEMPTY` ពេលប្តូរឈ្មោះ `@ygncode/pi-web` សូមលុបថតបម្រុងលាក់ដែលលែងប្រើរបស់ npm ហើយដំឡើងឆានែល beta ឡើងវិញ៖

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### ការដំឡើងរហ័ស (មិនត្រូវការឧបករណ៍សាងសង់)

macOS / Linux៖

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell)៖

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

វាទាញយក binary pi-web ចុងក្រោយបំផុត ដំឡើងវាទៅ `/usr/local/bin` (`~/.pi/agent/bin` នៅលើ Windows) និងរៀបចំការចាប់ផ្តើមស្វ័យប្រវត្តិនៅពេលចូល។ មិនត្រូវការ Go, Node ឬ pi ទេ។

### ទាញយក binary

binary ដែលបានសាងសង់រួចត្រូវបានភ្ជាប់ជាមួយ [GitHub Release](https://github.com/ygncode/pi-web/releases) នីមួយៗ។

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

### សាងសង់ពីកូដប្រភព

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build   # builds the Vite bundle, then embeds it into the Go binary

# optional: put it on PATH
cp pi-web ~/.pi/agent/bin/
```

កញ្ចប់ frontend ត្រូវបានបញ្ចូលដោយ `web/assets_embed.go` ដូច្នេះ `go build` ត្រូវការឱ្យ `web/dist` មានជាមុនសិន។ `make build` ធ្វើជំហានទាំងពីរតាមលំដាប់។ ប្រសិនបើអ្នកសាងសង់ដោយដៃ សូមដំណើរការ `npm --prefix web install && npm --prefix web run build` មុន `go build ./cmd/pi-web`។

### អភិវឌ្ឍន៍ជាមួយអ៊ីនស្តង់ដែលបានដំឡើង

ទុកឱ្យអ៊ីនស្តង់ដែលបានដំឡើងដំណើរការនៅច្រក `31415` បន្ទាប់មកចាប់ផ្តើមកូដប្រភពក្នុងរបៀបអភិវឌ្ឍន៍៖

```bash
make dev
```

បើក `http://127.0.0.1:31416`។ `make dev` កំណត់បរិស្ថានអភិវឌ្ឍន៍ខាងក្នុង `PI_WEB_DEV=1` ដូច្នេះកូដប្រភពចែករំលែកសម័យ ការកំណត់ និងទិន្នន័យ SQLite ជាមួយអ៊ីនស្តង់ដែលបានដំឡើង ខណៈពេលរក្សាសោរពេលដំណើរការ និងឯកសារស្ថានភាពអភិវឌ្ឍន៍ដាច់ដោយឡែក។ អ៊ីនស្តង់ដែលបានដំឡើងធម្មតា និងដែលបានចាប់ផ្តើមដោយដៃមិនផ្លាស់ប្តូរទេ ហើយរក្សាឥរិយាបថអ៊ីនស្តង់តែមួយដើម។

ដើម្បីការពារការងារស្វ័យប្រវត្តិស្ទួន របៀបអភិវឌ្ឍន៍មិនដំណើរការរង្វិលជុំកាលវិភាគ កម្មវិធីបញ្ចេញជួរជជែក ការដាក់ចំណងជើងស្វ័យប្រវត្តិ ឬការជូនដំណឹងរុញទេ។ សំណើផ្ទាល់ដែលធ្វើតាមរយៈចំណុចប្រទាក់អភិវឌ្ឍន៍នៅតែដំណើរការ។ កុំបញ្ជាសម័យជជែកដូចគ្នាពីអ៊ីនស្តង់ទាំងពីរក្នុងពេលតែមួយ។ ដំណើរការនីមួយៗមានអ្នកគ្រប់គ្រងកម្មករ RPC ផ្ទាល់ខ្លួន។

`make dev` ត្រូវការ [Air](https://github.com/air-verse/air) សម្រាប់ការផ្ទុកឡើងវិញភ្លាមៗរបស់ Go៖

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` គឺជាហេដ្ឋារចនាសម្ព័ន្ធជំនួយសម្រាប់ការអភិវឌ្ឍន៍ មិនមែនជារបៀបអ៊ីនស្តង់ច្រើនសម្រាប់ផលិតកម្មដែលគាំទ្រទេ។

## ការលុបការដំឡើង

```bash
pi remove npm:@ygncode/pi-web@beta
```

វាដំណើរការស្គ្រីប `preuninstall` របស់កញ្ចប់ (`uninstall.sh` ឬ `uninstall.ps1` នៅលើ Windows) ដែលបញ្ឈប់អ៊ីនស្តង់ដែលកំពុងដំណើរការ ហើយលុប៖

- binary របស់ pi-web (`~/.pi/agent/bin/pi-web` ឬ `/usr/local/bin/pi-web` សម្រាប់ការដំឡើងដាច់ដោយឡែក)
- ឯកសារកំណែ (`~/.pi/agent/pi-web-version`)
- ឯកសារស្ថានភាពពេលដំណើរការ (`~/.pi/agent/pi-web/pi-web-state.json`)
- ការកំណត់ចាប់ផ្តើមស្វ័យប្រវត្តិ (launchd plist នៅលើ macOS, សេវាកម្ម systemd របស់អ្នកប្រើនៅលើ Linux, ធាតុ Run-key + ស្គ្រីបចាប់ផ្តើមនៅលើ Windows)

ទិន្នន័យរបស់អ្នកត្រូវបានរក្សាទុក ដូច្នេះការដំឡើងឡើងវិញនៅពេលក្រោយនឹងបន្តពីកន្លែងដែលអ្នកបានឈប់៖
`~/.pi/agent/pi-web.sqlite`, ឯកសារសម័យរបស់អ្នកនៅក្រោម `~/.pi/agent/sessions/`,
និង `~/.config/pi-web/env` (រួមទាំង `PI_WEB_TOKEN`)។ សូមលុបវាដោយដៃ ប្រសិនបើអ្នកចង់បានស្ថានភាពស្អាត។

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

តាមលំនាំដើម pi-web ភ្ជាប់ទៅ `127.0.0.1`។ ប្រសិនបើ Tailscale កំពុងដំណើរការជាមួយ MagicDNS **ហើយ `PI_WEB_TOKEN` ត្រូវបានកំណត់** pi-web ក៏ដំណើរការ `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` និងបង្ហាញ URL tailnet HTTPS ផងដែរ។ បើគ្មានថូខិនទេ pi-web នៅតែកំណត់ត្រឹម loopback ប៉ុណ្ណោះ ហើយរំលង Tailscale Serve ដូច្នេះឧបករណ៍ផ្សេងទៀតនៅក្នុង tailnet មិនអាចឈានដល់ agent ដោយគ្មានការផ្ទៀងផ្ទាត់បានទេ។ ការភ្ជាប់ទៅ non-loopback ជាក់លាក់ណាមួយក៏ត្រូវការឱ្យ `PI_WEB_TOKEN` ត្រូវបានកំណត់ផងដែរ។ សូមបញ្ជូន `--insecure` ដើម្បីឆ្លងកាត់ការការពារនេះសម្រាប់ការសាកល្បងក្នុងតំបន់។

## ការចូលប្រើពីចម្ងាយ

ទុកឱ្យ pi-web ស្តាប់នៅក្នុងតំបន់ បន្ទាប់មកប្រើ URL Tailscale HTTPS ដែលបានបង្ហាញពីទូរសព្ទ ឬកុំព្យូទ័រយួរដៃរបស់អ្នកនៅលើ tailnet។

នៅលើ macOS សូមដំឡើង និងបើក Tailscale ដោយអន្តរកម្ម អនុម័តសំណើសុំសិទ្ធិអ្នកគ្រប់គ្រង ហើយចូល។ បន្ទាប់មកដំណើរការ `/pi-web restart` បន្តដោយ `/remote`។

នៅលើ Linux សូមអនុញ្ញាតឱ្យអ្នកប្រើរបស់អ្នកគ្រប់គ្រង Tailscale មុនពេលដំឡើង/ដំណើរការ pi-web បើមិនដូច្នេះទេ `tailscale serve` អាចត្រូវការ sudo ហើយការចាប់ផ្តើមស្វ័យប្រវត្តិអាចបរាជ័យ៖

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> តាមលំនាំដើម pi-web បដិសេធមិនភ្ជាប់ទៅអាសយដ្ឋាន non-loopback ទេ លុះត្រាតែ `PI_WEB_TOKEN` ត្រូវបានកំណត់ — បើមិនដូច្នេះទេ នរណាម្នាក់ដែលអាចឈានដល់អាសយដ្ឋានដែលបានភ្ជាប់អាចមើលសម័យ និងផ្ញើការណែនាំទៅ pi បាន។ ដើម្បីឆ្លងកាត់ការការពារនេះសម្រាប់ការសាកល្បងបណ្តាញក្នុងតំបន់ សូមបញ្ជូន `--insecure`។ **កុំប្រើ `--insecure` នៅលើ Tailscale ឬអាសយដ្ឋានណាមួយដែលអាចឈានដល់បានពីខាងក្រៅម៉ាស៊ីនរបស់អ្នក។**
>
> កម្មវិធីភ្ញៀវអាចផ្ញើថូខិនតាមរយៈបឋមកថា `Authorization: Bearer <token>` បឋមកថា `X-Pi-Token` ឬម្តងតាមរយៈ `?token=<token>` (ឬប្រអប់សុំចូល)។ នៅពេលថូខិនមកដល់តាមរយៈ query string pi-web កំណត់ខូគី `pi_token` ហើយបញ្ជូនបន្តទៅ URL ដូចគ្នាដោយបានដកថូខិនចេញ ដូច្នេះវាមិននៅសល់ក្នុងរបារអាសយដ្ឋាន ឬប្រវត្តិកម្មវិធីរុករកទេ។ សូមប្រើទម្រង់បឋមកថាជាអាទិភាពសម្រាប់ស្គ្រីប និងស្វ័យប្រវត្តិកម្ម។

## ការជជែកក្នុងកម្មវិធីរុករក

បើកទំព័រសម័យ ហើយប្រើប្រអប់សរសេរនៅខាងក្រោម ដើម្បីបន្តសម័យនោះដូចគ្នា។

- `Enter` ផ្ញើ, `Shift+Enter` បញ្ចូលបន្ទាត់ថ្មី
- អូស និងទម្លាក់ ឬបិទភ្ជាប់រូបភាពដោយផ្ទាល់ទៅក្នុងប្រអប់សរសេរ
- កម្មវិធីជ្រើសម៉ូដែល និងជម្រើសកម្រិតគិតមាននៅក្នុងក្បាលទំព័រ — ការផ្លាស់ប្តូរអនុវត្តភ្លាមៗទៅកម្មករ pi មូលដ្ឋាន
- សម័យសកម្មនីមួយៗទទួលបានកម្មករ `pi --mode rpc` ផ្ទាល់ខ្លួន ដូច្នេះសម័យផ្សេងៗគ្នាមិនរារាំងគ្នាទៅវិញទៅមកទេ

## ការចែករំលែកសម័យ

ចុច **Share** នៅលើទំព័រសម័យ ដើម្បីបង្កើត GitHub Gist សម្ងាត់។

តម្រូវការ៖
- បានដំឡើង `gh`
- បានបញ្ចប់ `gh auth login`

ការចែករំលែកត្រឡប់មកវិញ៖
- URL gist សម្ងាត់
- URL មើលជាមុននៅ `https://pi.dev/session/#<gistId>`

gist ដែលបានចែករំលែកគឺជារូបថតស្ថានភាព ហើយមិនធ្វើបច្ចុប្បន្នភាពផ្ទាល់ទេ។

## ការចាប់ផ្តើមស្វ័យប្រវត្តិនៅពេលចូល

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

> ដើម្បីឱ្យសេវាកម្មចាប់ផ្តើមនៅពេលបើកម៉ាស៊ីន (មុនពេលចូល) សូមប្រើសេវាកម្មប្រព័ន្ធជំនួសវិញ៖
> ចម្លង `init/pi-web.service` ទៅ `/etc/systemd/system/` ហើយប្រើ `sudo systemctl`។

### Windows

កម្មវិធីដំឡើងកំណត់វាដោយស្វ័យប្រវត្តិ ដោយមិនត្រូវការសិទ្ធិអ្នកគ្រប់គ្រង៖ ធាតុ `pi-web` នៅក្រោម `HKCU\Software\Microsoft\Windows\CurrentVersion\Run` ចាប់ផ្តើម `~/.config/pi-web/pi-web-start.vbs` នៅពេលចូល ដែលចាប់ផ្តើម binary ដោយលាក់ (គ្មានផ្ទាំង console) បន្ទាប់ពីផ្ទុក `~/.config/pi-web/env` (`PI_WEB_TOKEN`, `PATH`, ...)។

ដើម្បីគ្រប់គ្រងវាដោយដៃ៖

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

មិនមានការត្រួតពិនិត្យសេវាកម្មនៅលើ Windows ទេ៖ ប្រសិនបើ pi-web គាំង វានឹងនៅបិទរហូតដល់ការចូលលើកក្រោយ (launchd/systemd ចាប់ផ្តើមវាឡើងវិញដោយស្វ័យប្រវត្តិនៅលើវេទិកាផ្សេងទៀត)។
