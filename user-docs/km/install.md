# ការដំឡើង និងការប្រើប្រាស់

## មុខងារ

### ការគ្រប់គ្រងពីចម្ងាយ

- បន្តសម័យណាមួយពីកម្មវិធីរុករក ជាមួយឯកសារភ្ជាប់ជាអក្សរ ឬរូបភាព
- ណែនាំការឆ្លើយតបដែលកំពុងដំណើរការដោយសារតាមដានបន្ថែម ឬដាក់សារក្នុងជួរដើម្បីផ្ញើនៅពេលវាបញ្ចប់
- បន្ទះ `/` សម្រាប់ពុម្ព prompt និង skill ការបំពេញដោយស្វ័យប្រវត្តិ `@` សម្រាប់ឯកសារ និងថតក្នុងគម្រោង
- ចាប់ផ្តើមសម័យថ្មីទាំងស្រុងលើផ្លូវគម្រោងណាមួយ ដោយផ្ទាល់ពី UI វេប
- ការប្តូរម៉ូដែលក្នុងកម្មវិធីរុករក និងឧបករណ៍ជ្រើសកម្រិតគិត សម្រាប់សម័យនីមួយៗ
- ស្ថានភាព worker ប្រចាំសម័យ (ទំនេរ / កំពុងដំណើរការ / កំហុស) ជាមួយការស្តារឡើងវិញដោយស្វ័យប្រវត្តិនៅពេលគាំង
- សម័យជាច្រើនដំណើរការស្របគ្នា — ចាប់ផ្តើមការងារមួយ ហើយមើលសម័យផ្សេងទៀតផ្សាយផ្ទាល់
- កាលវិភាគដែលដំណើរការ prompt តាមកម្មវិធីកំណត់ពេល (`/schedules`) ដោយការដំណើរការនីមួយៗស្ថិតក្នុងសម័យថ្មី
- ការសន្ទនាចំហៀង btw អណ្តែត សម្រាប់សំណួររហ័សនៅក្បែរសម័យមួយ
- ពិនិត្យ git diff ដែលមិនទាន់ commit ផ្តល់មតិលើបន្ទាត់ ហើយផ្ញើការពិនិត្យទៅ pi
- `PI_WEB_TOKEN` សម្រាប់ការបង្ហាញក្នុង LAN ដោយសុវត្ថិភាព — ត្រូវការតាមលំនាំដើមសម្រាប់ការភ្ជាប់ទៅអាសយដ្ឋានមិនមែន loopback ណាមួយដែលបានបញ្ជាក់ច្បាស់

### ការអានសម័យ

- រកមើលសម័យតាមគម្រោង ស្វែងរកតាមឈ្មោះ និងរុករកដើមឈើសារពេញលេញ
- ប្តូរឈ្មោះសម័យ និងដាក់ក្នុងបណ្ណសារ ឬលុបសម័យ ឬគម្រោងទាំងមូល ពីរបារចំហៀង
- ចំណងជើងសម័យដោយស្វ័យប្រវត្តិ
- ផ្ទាំង Artifacts សម្រាប់ឯកសារដែល agent បានសរសេរ និងប្លុកកូដធំៗ; កំណត់ចំណាំ និងការចំណារពន្យល់ក្នុងរបារចំហៀងដដែល
- ការធ្វើបច្ចុប្បន្នភាពបន្តិចម្តងៗផ្ទាល់ ខណៈ pi នៅតែកំពុងដំណើរការ (តាមរយៈ fsnotify; ចំណាយពេល ~ms)
- របៀប Follow សម្រាប់តាមដានសម័យសកម្ម
- តំណជ្រៅទៅសារនីមួយៗ
- ការប្រើប្រាស់ token ការចំណាយ និងម៉ូដែលក្នុងសម័យនីមួយៗ
- សំឡេង ការជូនដំណឹងក្នុងកម្មវិធីរុករក និង (តាម HTTPS) ការជូនដំណឹង push នៅពេលការឆ្លើយតបរួចរាល់
- ទាញយកសម័យជា JSONL
- ចែករំលែករូបថតស្ថានភាពឋិតិវន្តជា GitHub Gist សម្ងាត់
- ពាក្យបញ្ជា pi `/web`, `/remote`, `/refresh`, និង `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) សម្រាប់បើកសម័យ QR ពីចម្ងាយ ការធ្វើសមកាលកម្មសម័យ និងការគ្រប់គ្រងម៉ាស៊ីនមេ និង token របស់វា
- `/skill:pi-web-schedule`, `/skill:pi-web-notes`, `/skill:pi-web-settings` (`pi-web-ctl`) ដើម្បីឱ្យសម័យមួយអាចគ្រប់គ្រងកាលវិភាគ កន្លែងកត់ត្រាគម្រោង និងការកំណត់ជាភាសាធម្មជាតិ

## តម្រូវការ

- [Go](https://go.dev) 1.25+ (សម្រាប់តែការសាងសង់ពីកូដប្រភពប៉ុណ្ណោះ)
- `pi` ក្នុង `PATH` របស់អ្នក សម្រាប់ការសន្ទនាក្នុងកម្មវិធីរុករក/ការប្តូរម៉ូដែល
- ជាជម្រើស៖ `gh` សម្រាប់ការចែករំលែក
- នៅលើ Windows៖ pi ត្រូវការ bash shell សម្រាប់ឧបករណ៍ shell របស់វា — [Git for Windows](https://git-scm.com/download/win) គឺគ្រប់គ្រាន់ (សូមមើលឯកសារ Windows របស់ pi)

## ការដំឡើង

### កញ្ចប់ pi (បានណែនាំ)

```bash
pi install npm:@ygncode/pi-web@beta
```

ពាក្យបញ្ជាតែមួយនេះ៖
- ដំឡើងកញ្ចប់ npm pi ក្រោមថតកញ្ចប់របស់ pi
- ដំណើរការស្គ្រីប `postinstall` របស់កញ្ចប់ (`install.sh` ឬ `install.ps1` នៅលើ Windows)
- ទាញយក binary pi-web ដែលត្រូវគ្នានឹងកំណែកញ្ចប់ និងវេទិការបស់អ្នកពី GitHub Releases
- ដំឡើងវាទៅ `~/.pi/agent/bin/pi-web` (`pi-web.exe` នៅលើ Windows)
- រៀបចំការចាប់ផ្តើមដោយស្វ័យប្រវត្តិនៅពេលចូល (launchd នៅលើ macOS, systemd នៅលើ Linux, កម្មវិធីបើកតាម Run-key នៅលើ Windows)
- ចុះឈ្មោះពាក្យបញ្ជា pi `/web`, `/remote`, `/refresh`, និង `/pi-web` (ដំណើរការ `/pi-web help` សម្រាប់ពាក្យបញ្ជារងរបស់វា រួមទាំង `token` និង `set-token`)

ការដាក់ចំណងជើងសម័យដោយស្វ័យប្រវត្តិត្រូវបានបញ្ចូលក្នុង pi-web (មិនមែនក្នុង extension) ហើយកំណត់នៅទំព័រ `/settings`។ វាបើកតាមលំនាំដើម៖ pi-web ដាក់ឈ្មោះសម័យដោយស្វ័យប្រវត្តិដោយប្រើ heuristic ពាក្យដែលបានបង្កើតភ្ជាប់មកជាមួយឥតគិតថ្លៃ (គ្មាន AI) ហើយដាក់ចំណងជើងឡើងវិញរាល់សារថ្មី។ អ្នកអាចប្តូរទៅដាក់ចំណងជើងម្តងក្នុងមួយសម័យ និង/ឬជ្រើសរើសម៉ូដែលដើម្បីសរសេរចំណងជើងឆ្លាតជាងមុនជំនួស heuristic។

នៅលើ Linux ការចាប់ផ្តើមដោយស្វ័យប្រវត្តិត្រូវបានកំណត់ជា user systemd service នៅ `~/.config/systemd/user/pi-web.service`។ កម្មវិធីដំឡើងសរសេរ `ExecStart` របស់វាឡើងវិញទៅផ្លូវ binary ដែលបានដំឡើងជាក់ស្តែង។ ប្រសិនបើ Tailscale មាននៅពេលដំណើរការ pi-web នឹងផ្សព្វផ្សាយម៉ាស៊ីនមេ localhost ជាមួយ Tailscale Serve HTTPS។ ប្រសិនបើ user systemd មិនមាន សូមដំណើរការវាដោយដៃជាមួយ `~/.pi/agent/bin/pi-web -o`។

ដើម្បីដំឡើងសម្រាប់តែគម្រោងជាក់លាក់មួយ (ចែករំលែកជាមួយក្រុមរបស់អ្នកតាមរយៈ `.pi/settings.json`):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

បន្ទាប់មកចាប់ផ្តើម pi ឡើងវិញ (ឬដំណើរការ `/reload`) ហើយប្រើ `/web`, `/pi-web`, `/remote`, `/refresh`។ គ្រប់គ្រង token ចូលដំណើរការរបស់អ្នកជាមួយ `/pi-web token` និង `/pi-web set-token`។

ប្រសិនបើ npm បោះបង់ដោយ `ENOTEMPTY` ខណៈប្តូរឈ្មោះ `@ygncode/pi-web` សូមលុបថតបម្រុងលាក់ដែលហួសសម័យរបស់ npm ហើយដំឡើងឆានែល beta ឡើងវិញ៖

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### ការដំឡើងរហ័ស (មិនត្រូវការឧបករណ៍សាងសង់ទេ)

macOS / Linux៖

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell)៖

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

វាទាញយក binary pi-web ចុងក្រោយបង្អស់ ដំឡើងវាទៅ `/usr/local/bin` (`~/.pi/agent/bin` នៅលើ Windows) និងរៀបចំការចាប់ផ្តើមដោយស្វ័យប្រវត្តិនៅពេលចូល។ មិនត្រូវការ Go, Node ឬ pi ទេ។

### ទាញយក binary

binary ដែលបានសាងសង់ជាមុនត្រូវបានភ្ជាប់ទៅនឹង [GitHub Release](https://github.com/ygncode/pi-web/releases) នីមួយៗ។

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

កញ្ចប់ frontend ត្រូវបានបញ្ចូលដោយ `web/assets_embed.go` ដូច្នេះ `go build` ត្រូវការ `web/dist` មានជាមុនសិន។ `make build` ធ្វើជំហានទាំងពីរតាមលំដាប់។ ប្រសិនបើអ្នកសាងសង់ដោយដៃ សូមដំណើរការ `npm --prefix web install && npm --prefix web run build` មុន `go build ./cmd/pi-web`។

### អភិវឌ្ឍន៍ជាមួយច្បាប់ចម្លងដែលបានដំឡើង

ទុកច្បាប់ចម្លងដែលបានដំឡើងឱ្យដំណើរការនៅច្រក `31415` បន្ទាប់មកចាប់ផ្តើម checkout កូដប្រភពក្នុងរបៀបអភិវឌ្ឍន៍៖

```bash
make dev
```

បើក `http://127.0.0.1:31416`។ `make dev` កំណត់បរិស្ថានអភិវឌ្ឍន៍ខាងក្នុង `PI_WEB_DEV=1` ដូច្នេះ checkout កូដប្រភពចែករំលែកសម័យ ការកំណត់ និងទិន្នន័យ SQLite ជាមួយច្បាប់ចម្លងដែលបានដំឡើង ខណៈរក្សាការចាក់សោ runtime អភិវឌ្ឍន៍ និងឯកសារស្ថានភាពដាច់ដោយឡែក។ ច្បាប់ចម្លងដែលបានដំឡើងធម្មតា និងដែលបានបើកដោយដៃមិនផ្លាស់ប្តូរទេ ហើយរក្សាឥរិយាបថដើមដែលមានច្បាប់ចម្លងតែមួយ។

ដើម្បីការពារការងារស្វ័យភាពស្ទួន របៀបអភិវឌ្ឍន៍មិនដំណើរការរង្វិលជុំកាលវិភាគ កម្មវិធីបង្ហូរជួរសន្ទនា ការដាក់ចំណងជើងដោយស្វ័យប្រវត្តិ ឬការជូនដំណឹង push ទេ។ សំណើផ្ទាល់ដែលធ្វើតាមរយៈ UI អភិវឌ្ឍន៍នៅតែដំណើរការ។ កុំបញ្ជាសម័យសន្ទនាតែមួយពីច្បាប់ចម្លងទាំងពីរក្នុងពេលតែមួយ។ ដំណើរការនីមួយៗមានអ្នកគ្រប់គ្រង worker RPC ផ្ទាល់ខ្លួន។

`make dev` ត្រូវការ [Air](https://github.com/air-verse/air) សម្រាប់ការផ្ទុកឡើងវិញភ្លាមៗរបស់ Go៖

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` គឺជាហេដ្ឋារចនាសម្ព័ន្ធជំនួយសម្រាប់ការអភិវឌ្ឍន៍ មិនមែនជារបៀបច្រើន instance ផលិតកម្មដែលគាំទ្រទេ។

## ការលុបចេញ

```bash
pi remove npm:@ygncode/pi-web@beta
```

វាដំណើរការស្គ្រីប `preuninstall` របស់កញ្ចប់ (`uninstall.sh` ឬ `uninstall.ps1` នៅលើ Windows) ដែលបញ្ឈប់ច្បាប់ចម្លងដែលកំពុងដំណើរការ ហើយលុប៖

- binary pi-web (`~/.pi/agent/bin/pi-web` ឬ `/usr/local/bin/pi-web` សម្រាប់ការដំឡើងដោយឡែក)
- ឯកសារកំណែ (`~/.pi/agent/pi-web-version`)
- ឯកសារស្ថានភាព runtime (`~/.pi/agent/pi-web/pi-web-state.json`)
- ការកំណត់ចាប់ផ្តើមដោយស្វ័យប្រវត្តិ (launchd plist នៅលើ macOS, user service របស់ systemd នៅលើ Linux, ធាតុ Run-key + ស្គ្រីបបើកកម្មវិធី នៅលើ Windows)

ទិន្នន័យរបស់អ្នកត្រូវបានរក្សាទុក ដូច្នេះការដំឡើងឡើងវិញពេលក្រោយនឹងបន្តពីកន្លែងដែលអ្នកបានឈប់៖ `~/.pi/agent/pi-web.sqlite` ឯកសារសម័យរបស់អ្នកនៅក្រោម `~/.pi/agent/sessions/` និង `~/.config/pi-web/env` (រួមទាំង `PI_WEB_TOKEN`)។ សូមលុបពួកវាដោយដៃ ប្រសិនបើអ្នកចង់ចាប់ផ្តើមពីសូន្យ។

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

តាមលំនាំដើម pi-web ភ្ជាប់ទៅ `127.0.0.1`។ ប្រសិនបើ Tailscale កំពុងដំណើរការជាមួយ MagicDNS **ហើយ `PI_WEB_TOKEN` ត្រូវបានកំណត់** pi-web ក៏ដំណើរការ `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` និងបង្ហាញ URL HTTPS របស់ tailnet។ បើគ្មាន token ទេ pi-web ស្នាក់នៅ loopback តែប៉ុណ្ណោះ ហើយរំលង Tailscale Serve ដូច្នេះឧបករណ៍ផ្សេងទៀតក្នុង tailnet មិនអាចចូលទៅ agent ដោយគ្មានការផ្ទៀងផ្ទាត់បានទេ។ ការភ្ជាប់ណាមួយដែលបញ្ជាក់ថាមិនមែន loopback ក៏ត្រូវការ `PI_WEB_TOKEN` ត្រូវបានកំណត់ដែរ។ សូមបញ្ជូន `--insecure` ដើម្បីឆ្លងកាត់ការការពារនេះសម្រាប់ការសាកល្បងក្នុងបណ្តាញមូលដ្ឋាន។

## ការចូលប្រើពីចម្ងាយ

ទុកឱ្យ pi-web ស្តាប់នៅមូលដ្ឋាន បន្ទាប់មកប្រើ URL HTTPS របស់ Tailscale ដែលបានបង្ហាញពីទូរសព្ទ ឬកុំព្យូទ័រយួរដៃរបស់អ្នកនៅលើ tailnet។

នៅលើ macOS សូមដំឡើង និងបើក Tailscale ដោយអន្តរកម្ម អនុម័តសារជម្រុញអ្នកគ្រប់គ្រង ហើយចូលគណនី។ បន្ទាប់មកដំណើរការ `/pi-web restart` បន្ទាប់មក `/remote`។

នៅលើ Linux សូមអនុញ្ញាតឱ្យអ្នកប្រើរបស់អ្នកគ្រប់គ្រង Tailscale មុនពេលដំឡើង/ដំណើរការ pi-web បើមិនដូច្នេះទេ `tailscale serve` អាចត្រូវការ sudo ហើយការចាប់ផ្តើមដោយស្វ័យប្រវត្តិអាចបរាជ័យ៖

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> តាមលំនាំដើម pi-web បដិសេធមិនភ្ជាប់ទៅអាសយដ្ឋានដែលមិនមែន loopback ទេ លុះត្រាតែ `PI_WEB_TOKEN` ត្រូវបានកំណត់ — បើមិនដូច្នេះទេ នរណាម្នាក់ដែលអាចចូលទៅអាសយដ្ឋានដែលបានភ្ជាប់នោះ អាចមើលសម័យ និងផ្ញើការណែនាំទៅ pi បាន។ ដើម្បីឆ្លងកាត់ការការពារនេះសម្រាប់ការសាកល្បងក្នុងបណ្តាញមូលដ្ឋាន សូមបញ្ជូន `--insecure`។ **កុំប្រើ `--insecure` លើ Tailscale ឬអាសយដ្ឋានណាមួយដែលអាចចូលបានពីក្រៅម៉ាស៊ីនរបស់អ្នក។**
>
> កម្មវិធីភ្ញៀវអាចបញ្ជូន token តាមរយៈបឋមកថា `Authorization: Bearer <token>` បឋមកថា `X-Pi-Token` ឬម្តងតាមរយៈ `?token=<token>` (ឬប្រអប់ចូល)។ នៅពេល token មកតាមរយៈ query string pi-web កំណត់ cookie `pi_token` ហើយប្តូរទិសទៅ URL ដូចគ្នាដោយបានដក token ចេញ ដូច្នេះវាមិនស្ថិតនៅក្នុងរបារអាសយដ្ឋាន ឬប្រវត្តិកម្មវិធីរុករកទេ។ សូមចូលចិត្តទម្រង់បឋមកថាសម្រាប់ស្គ្រីប និងស្វ័យប្រវត្តិកម្ម។

## ការសន្ទនាក្នុងកម្មវិធីរុករក

បើកទំព័រសម័យមួយ ហើយប្រើប្រអប់សរសេរនៅខាងក្រោមដើម្បីបន្តសម័យនោះដដែល។

- `Enter` ផ្ញើ `Shift+Enter` បញ្ចូលបន្ទាត់ថ្មី
- បិទភ្ជាប់រូបភាពដោយផ្ទាល់ក្នុងប្រអប់សរសេរ ឬជ្រើសពួកវាដោយប៊ូតុងភ្ជាប់
- ឧបករណ៍ជ្រើសម៉ូដែល និងឧបករណ៍ជ្រើសកម្រិតគិតស្ថិតនៅក្នុងរបារឧបករណ៍របស់ប្រអប់សរសេរ — ការផ្លាស់ប្តូរអនុវត្តភ្លាមៗទៅ worker pi ខាងក្រោម
- ខណៈ pi កំពុងធ្វើការ `Enter` ណែនាំការឆ្លើយតបបច្ចុប្បន្ន។ ប៊ូតុង Queue រក្សាសារទុករហូតដល់ការដំណើរការបញ្ចប់
- វាយ `/` នៅដើមសារសម្រាប់ពុម្ព prompt និង skill ឬ `@` គ្រប់កន្លែងសម្រាប់ផ្លូវឯកសារ ឬថត
- សម័យសកម្មនីមួយៗទទួលបាន worker `pi --mode rpc` ផ្ទាល់ខ្លួន ដូច្នេះសម័យផ្សេងគ្នាមិនរារាំងគ្នាទេ

## ការចែករំលែកសម័យ

បើកម៉ឺនុយសកម្មភាពសម័យនៅលើទំព័រសម័យ ហើយជ្រើស **Share** ដើម្បីបង្កើត GitHub Gist សម្ងាត់។

តម្រូវការ៖
- `gh` បានដំឡើង
- `gh auth login` បានបញ្ចប់

ការចែករំលែកត្រឡប់មកវិញ៖
- URL របស់ gist សម្ងាត់
- URL មើលជាមុននៅ `https://pi.dev/session/#<gistId>`

Gist ដែលបានចែករំលែកគឺជារូបថតស្ថានភាព ហើយមិនធ្វើបច្ចុប្បន្នភាពផ្ទាល់ទេ។

## ការចាប់ផ្តើមដោយស្វ័យប្រវត្តិនៅពេលចូល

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

> ដើម្បីឱ្យសេវាចាប់ផ្តើមពេលបើកម៉ាស៊ីន (មុនពេលចូល) សូមប្រើ system service ជំនួសវិញ៖
> ចម្លង `init/pi-web.service` ទៅ `/etc/systemd/system/` ហើយប្រើ `sudo systemctl`។

### Windows

កម្មវិធីដំឡើងកំណត់វាដោយស្វ័យប្រវត្តិ ដោយមិនត្រូវការសិទ្ធិអ្នកគ្រប់គ្រង៖ ធាតុ `pi-web` ក្រោម `HKCU\Software\Microsoft\Windows\CurrentVersion\Run` បើក `~/.config/pi-web/pi-web-start.vbs` ពេលចូល ដែលបើក binary ដោយលាក់ (គ្មានវិនដូ console) បន្ទាប់ពីផ្ទុក `~/.config/pi-web/env`
(`PI_WEB_TOKEN`, `PATH`, ...)។

ដើម្បីគ្រប់គ្រងវាដោយដៃ៖

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

នៅលើ Windows គ្មានការត្រួតពិនិត្យសេវាទេ៖ ប្រសិនបើ pi-web គាំង វានឹងបិទរហូតដល់ការចូលលើកបន្ទាប់ (launchd/systemd ចាប់ផ្តើមវាឡើងវិញដោយស្វ័យប្រវត្តិនៅលើវេទិកាផ្សេងទៀត)។
