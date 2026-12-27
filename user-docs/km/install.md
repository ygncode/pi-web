# ការដំឡើង និងការប្រើប្រាស់

## មុខងារ

### ការបញ្ជាពីចម្ងាយ

- បន្ត session ណាមួយពី browser ដោយភ្ជាប់អត្ថបទ ឬរូបភាព
- តម្រង់ទិសចម្លើយដែលកំពុងដំណើរការដោយសារបន្ថែម ឬដាក់សារក្នុងជួរដើម្បីផ្ញើនៅពេលវាបញ្ចប់
- ផ្ទាំង `/` សម្រាប់ prompt templates និង skills ព្រមទាំងការបំពេញស្វ័យប្រវត្តិ `@` សម្រាប់ឯកសារ និងថតក្នុង project
- ចាប់ផ្តើម session ថ្មីទាំងស្រុងលើផ្លូវ project ណាមួយ ដោយផ្ទាល់ពី web UI
- ប្តូរ model និងជ្រើសរើសកម្រិត thinking ក្នុង browser ដាច់ដោយឡែកសម្រាប់ session នីមួយៗ
- ស្ថានភាព worker របស់ session នីមួយៗ (ទំនេរ / កំពុងដំណើរការ / មានកំហុស) ជាមួយការស្តារឡើងវិញដោយស្វ័យប្រវត្តិពេលគាំង
- session ច្រើនដំណើរការស្របគ្នា — ចាប់ផ្តើមការងារក្នុងមួយ ហើយមើលមួយទៀតបង្ហាញលទ្ធផលជាបន្តបន្ទាប់
- កាលវិភាគដែលដំណើរការ prompt តាមពេលកំណត់ (`/schedules`) ដោយការរត់នីមួយៗស្ថិតក្នុង session ថ្មី
- ការជជែក btw អណ្តែតនៅចំហៀង សម្រាប់សួរសំណួរខ្លីៗក្បែរ session
- ពិនិត្យ git diff ដែលមិនទាន់ commit, បញ្ចេញមតិលើបន្ទាត់ ហើយផ្ញើការពិនិត្យនោះទៅ pi
- `PI_WEB_TOKEN` សម្រាប់បើកឱ្យប្រើក្នុង LAN ដោយសុវត្ថិភាព — ត្រូវការតាមលំនាំដើមសម្រាប់ការ bind ណាមួយដែលបញ្ជាក់ច្បាស់ថាមិនមែន loopback

### ការអាន session

- រកមើល session តាម project, ស្វែងរកតាមឈ្មោះ និងរុករកមែកធាងសារទាំងមូល
- ប្តូរឈ្មោះ session, ព្រមទាំងទុកក្នុងប័ណ្ណសារ ឬលុប session ឬ project ទាំងមូល ពី sidebar
- ចំណងជើង session ស្វ័យប្រវត្តិ
- ផ្ទាំង Artifacts សម្រាប់ឯកសារដែល agent បានសរសេរ និងប្លុកកូដធំៗ; ចំណាំ និង annotations ក្នុង sidebar ដដែល
- ការអាប់ដេតបន្ថែមភ្លាមៗ ខណៈ pi នៅកំពុងដំណើរការ (តាមរយៈ fsnotify; ពន្យារពេលប្រហែលជាមីលីវិនាទី)
- របៀបតាមដាន (follow mode) សម្រាប់មើល session ដែលកំពុងសកម្ម
- តំណផ្ទាល់ទៅកាន់សារនីមួយៗ
- ការប្រើប្រាស់ token, ថ្លៃចំណាយ និង model របស់ session នីមួយៗ
- ការជូនដំណឹងដោយសំឡេង, តាម browser និង (លើ HTTPS) push នៅពេលចម្លើយរួចរាល់
- ទាញយក session ជា JSONL
- ពាក្យបញ្ជា pi `/web`, `/remote`, `/refresh` និង `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) សម្រាប់បើក session, QR សម្រាប់ប្រើពីចម្ងាយ, ធ្វើសមកាលកម្ម session និងគ្រប់គ្រង server ព្រមទាំង token របស់វា
- `/skill:pi-web` (`pi-web-ctl`) ដើម្បីឱ្យ session អាចបញ្ជា pi-web ដោយភាសាធម្មជាតិ៖ បង្កើត ប្តូរឈ្មោះ និងផ្ញើសារទៅ session, បន្ថែម project និងគ្រប់គ្រងកាលវិភាគ, scratchpad របស់ project និងការកំណត់

## តម្រូវការ

- [Go](https://go.dev) 1.25+ (សម្រាប់តែការ build ពី source ប៉ុណ្ណោះ)
- `pi` នៅក្នុង `PATH` របស់អ្នក សម្រាប់ការជជែក/ប្តូរ model ក្នុង browser
- ជាជម្រើស៖ `gh` ដើម្បីបង្ហាញ និងបើក pull requests
- លើ Windows៖ pi ត្រូវការ bash shell សម្រាប់ shell tool របស់វា — [Git for Windows](https://git-scm.com/download/win) គឺគ្រប់គ្រាន់ហើយ (មើលឯកសារ Windows របស់ pi)

## ដំឡើង

### កញ្ចប់ Pi (ណែនាំ)

```bash
pi install npm:@ygncode/pi-web@beta
```

ពាក្យបញ្ជាតែមួយនេះ៖
- ដំឡើងកញ្ចប់ npm pi នៅក្រោមថតកញ្ចប់របស់ pi
- ដំណើរការស្គ្រីប `postinstall` របស់កញ្ចប់ (`install.sh` ឬ `install.ps1` លើ Windows)
- ទាញយក binary របស់ pi-web ដែលត្រូវនឹងកំណែកញ្ចប់ និងប្រព័ន្ធរបស់អ្នក ពី GitHub Releases
- ដំឡើងវាទៅ `~/.pi/agent/bin/pi-web` (`pi-web.exe` លើ Windows)
- រៀបចំការចាប់ផ្តើមដោយស្វ័យប្រវត្តិពេល login (launchd លើ macOS, systemd លើ Linux, launcher តាម Run-key លើ Windows)
- ចុះឈ្មោះពាក្យបញ្ជា pi `/web`, `/remote`, `/refresh` និង `/pi-web` (ដំណើរការ `/pi-web help` ដើម្បីមើលពាក្យបញ្ជារងរបស់វា រួមទាំង `token` និង `set-token`)

ការដាក់ចំណងជើង session ស្វ័យប្រវត្តិ ត្រូវបានបង្កប់ក្នុង pi-web (មិនមែនក្នុង extension ទេ) ហើយកំណត់នៅទំព័រ `/settings`។ វាបើកតាមលំនាំដើម៖ pi-web ដាក់ឈ្មោះ session ដោយស្វ័យប្រវត្តិ ដោយប្រើវិធីវិភាគពាក្យបង្កប់ស្រាប់ដោយឥតគិតថ្លៃ (គ្មាន AI) ហើយដាក់ចំណងជើងឡើងវិញរាល់ពេលមានសារថ្មី។ អ្នកអាចប្តូរទៅដាក់ចំណងជើងតែម្តងក្នុងមួយ session និង/ឬជ្រើសរើស model ឱ្យសរសេរចំណងជើងដែលឆ្លាតជាង ជំនួសវិធីវិភាគពាក្យនោះ។

លើ Linux ការចាប់ផ្តើមដោយស្វ័យប្រវត្តិ ត្រូវបានកំណត់ជា user systemd service នៅ `~/.config/systemd/user/pi-web.service`។ កម្មវិធីដំឡើងសរសេរ `ExecStart` របស់វាឡើងវិញ ទៅជាផ្លូវ binary ដែលបានដំឡើងពិតប្រាកដ។ ប្រសិនបើមាន Tailscale ពេលដំណើរការ pi-web នឹងផ្សាយ server localhost ដោយប្រើ Tailscale Serve HTTPS។ ប្រសិនបើគ្មាន user systemd ទេ សូមដំណើរការវាដោយដៃជាមួយ `~/.pi/agent/bin/pi-web -o`។

ដើម្បីដំឡើងសម្រាប់ project ជាក់លាក់មួយប៉ុណ្ណោះ (ចែករំលែកជាមួយក្រុមរបស់អ្នកតាមរយៈ `.pi/settings.json`)៖

```bash
pi install -l npm:@ygncode/pi-web@beta
```

បន្ទាប់មកចាប់ផ្តើម pi ឡើងវិញ (ឬដំណើរការ `/reload`) ហើយប្រើ `/web`, `/pi-web`, `/remote`, `/refresh`។ គ្រប់គ្រង access token របស់អ្នកដោយ `/pi-web token` និង `/pi-web set-token`។

ប្រសិនបើ npm បោះបង់ដោយកំហុស `ENOTEMPTY` ខណៈកំពុងប្តូរឈ្មោះ `@ygncode/pi-web` សូមលុបថតបម្រុងទុកលាក់ដែលនៅសល់របស់ npm ហើយដំឡើងកំណែ beta ឡើងវិញ៖

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### ដំឡើងរហ័ស (មិនត្រូវការឧបករណ៍ build)

macOS / Linux៖

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell)៖

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

វិធីនេះទាញយក binary pi-web ចុងក្រោយបំផុត ដំឡើងវាទៅ `/usr/local/bin` (`~/.pi/agent/bin` លើ Windows) ហើយរៀបចំការចាប់ផ្តើមដោយស្វ័យប្រវត្តិពេល login។ មិនត្រូវការ Go, Node ឬ pi ទេ។

### ទាញយក binary

binary ដែល build ជាស្រេច ត្រូវបានភ្ជាប់ជាមួយ [GitHub Release](https://github.com/ygncode/pi-web/releases) នីមួយៗ។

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

បន្ទាប់មកផ្លាស់ទីវាទៅក្នុង PATH របស់អ្នក៖

```bash
cp pi-web ~/.pi/agent/bin/
# or system-wide:
sudo cp pi-web /usr/local/bin/
```

### Build ពី source

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build   # builds the Vite bundle, then embeds it into the Go binary

# optional: put it on PATH
cp pi-web ~/.pi/agent/bin/
```

bundle របស់ frontend ត្រូវបានបង្កប់ដោយ `web/assets_embed.go` ដូច្នេះ `go build` ត្រូវការឱ្យ
`web/dist` មានជាមុនសិន។ `make build` ធ្វើជំហានទាំងពីរតាមលំដាប់; ប្រសិនបើអ្នក build
ដោយដៃ សូមដំណើរការ `npm --prefix web install && npm --prefix web run build` មុន
`go build ./cmd/pi-web`។

### អភិវឌ្ឍន៍ទន្ទឹមនឹង instance ដែលបានដំឡើង

ទុកឱ្យ instance ដែលបានដំឡើងដំណើរការលើ port `31415` បន្ទាប់មកចាប់ផ្តើម source
checkout ក្នុងរបៀបអភិវឌ្ឍន៍៖

```bash
make dev
```

បើក `http://127.0.0.1:31416`។ `make dev` កំណត់បរិស្ថានអភិវឌ្ឍន៍ខាងក្នុង `PI_WEB_DEV=1`
ដូច្នេះ source checkout ចែករំលែក session, ការកំណត់ និងទិន្នន័យ
SQLite ជាមួយ instance ដែលបានដំឡើង ខណៈរក្សា runtime lock និងឯកសារ state
សម្រាប់ការអភិវឌ្ឍន៍ដាច់ដោយឡែក។ instance ដែលបានដំឡើងធម្មតា និងដែលបើកដោយដៃ
មិនផ្លាស់ប្តូរទេ ហើយនៅតែរក្សាឥរិយាបថ single-instance ដើម។

ដើម្បីការពារការងារស្វ័យប្រវត្តិស្ទួនគ្នា របៀបអភិវឌ្ឍន៍មិនដំណើរការ
schedule loop, chat-queue drainer, ការដាក់ចំណងជើងស្វ័យប្រវត្តិ ឬ push notifications ទេ។ សំណើ
ផ្ទាល់ដែលធ្វើតាមរយៈ UI អភិវឌ្ឍន៍ នៅតែដំណើរការ។ កុំបញ្ជា chat session
ដដែលពី instance ទាំងពីរក្នុងពេលតែមួយ; process នីមួយៗមានកម្មវិធីគ្រប់គ្រង RPC worker
ផ្ទាល់ខ្លួន។

`make dev` ត្រូវការ [Air](https://github.com/air-verse/air) សម្រាប់ Go hot reload៖

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` គឺជាយន្តការខាងក្នុងសម្រាប់ការអភិវឌ្ឍន៍ មិនមែនជារបៀប
multi-instance ដែលគាំទ្រសម្រាប់ production ទេ។

## ការលុបការដំឡើង

```bash
pi remove npm:@ygncode/pi-web@beta
```

វានឹងដំណើរការស្គ្រីប `preuninstall` របស់កញ្ចប់ (`uninstall.sh` ឬ `uninstall.ps1`
លើ Windows) ដែលបញ្ឈប់ instance កំពុងដំណើរការ ហើយលុប៖

- binary pi-web (`~/.pi/agent/bin/pi-web` ឬ `/usr/local/bin/pi-web` សម្រាប់ការដំឡើងដាច់ដោយឡែក)
- ឯកសារកំណែ (`~/.pi/agent/pi-web-version`)
- ឯកសារ state ពេលដំណើរការ (`~/.pi/agent/pi-web/pi-web-state.json`)
- ការកំណត់ចាប់ផ្តើមដោយស្វ័យប្រវត្តិ (launchd plist លើ macOS, systemd user service លើ Linux, ធាតុ Run-key + ស្គ្រីប launcher លើ Windows)

ទិន្នន័យរបស់អ្នកត្រូវបានរក្សាទុក ដើម្បីឱ្យការដំឡើងឡើងវិញនៅពេលក្រោយបន្តពីកន្លែងដែលអ្នកឈប់៖
`~/.pi/agent/pi-web.sqlite`, ឯកសារ session របស់អ្នកនៅក្រោម `~/.pi/agent/sessions/`
និង `~/.config/pi-web/env` (រួមទាំង `PI_WEB_TOKEN`)។ លុបវាដោយដៃ ប្រសិនបើអ្នកចង់ចាប់ផ្តើមពីស្អាតទាំងស្រុង។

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

តាមលំនាំដើម pi-web bind ទៅ `127.0.0.1`។ ប្រសិនបើ Tailscale កំពុងដំណើរការជាមួយ MagicDNS **ហើយ `PI_WEB_TOKEN` ត្រូវបានកំណត់** pi-web ក៏ដំណើរការ `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` ផងដែរ ហើយបង្ហាញ URL HTTPS របស់ tailnet។ បើគ្មាន token ទេ pi-web នៅត្រឹម loopback ប៉ុណ្ណោះ និងរំលង Tailscale Serve ដូច្នេះម៉ាស៊ីនផ្សេងក្នុង tailnet មិនអាចចូលដល់ agent ដោយគ្មានការផ្ទៀងផ្ទាត់បានឡើយ។ ការ bind ណាមួយដែលបញ្ជាក់ច្បាស់ថាមិនមែន loopback ក៏តម្រូវឱ្យកំណត់ `PI_WEB_TOKEN` ដែរ; ប្រើ `--insecure` ដើម្បីរំលងសម្រាប់ការសាកល្បងក្នុងម៉ាស៊ីន/បណ្តាញមូលដ្ឋាន។

## ការចូលប្រើពីចម្ងាយ

ទុកឱ្យ pi-web ស្តាប់ក្នុងម៉ាស៊ីនមូលដ្ឋាន បន្ទាប់មកប្រើ URL Tailscale HTTPS ដែលបានបង្ហាញ ពីទូរស័ព្ទ ឬកុំព្យូទ័រយួរដៃរបស់អ្នកក្នុង tailnet។

លើ macOS សូមដំឡើង និងបើក Tailscale ដោយផ្ទាល់ អនុម័តសំណើសិទ្ធិអ្នកគ្រប់គ្រង ហើយចូលគណនី។ បន្ទាប់មកដំណើរការ `/pi-web restart` រួចតាមដោយ `/remote`។

លើ Linux សូមអនុញ្ញាតឱ្យ user របស់អ្នកគ្រប់គ្រង Tailscale មុនពេលដំឡើង/ដំណើរការ pi-web បើមិនដូច្នេះទេ `tailscale serve` អាចត្រូវការ sudo ហើយការចាប់ផ្តើមដោយស្វ័យប្រវត្តិអាចបរាជ័យ៖

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> តាមលំនាំដើម pi-web បដិសេធមិន bind ទៅអាសយដ្ឋានដែលមិនមែន loopback ទេ លុះត្រាតែ `PI_WEB_TOKEN` ត្រូវបានកំណត់ — បើមិនដូច្នេះ អ្នកណាក៏ដោយដែលអាចចូលដល់អាសយដ្ឋាននោះ អាចមើល session និងផ្ញើការណែនាំទៅ pi បាន។ ដើម្បីរំលងការការពារនេះសម្រាប់ការសាកល្បងក្នុងបណ្តាញមូលដ្ឋាន សូមបន្ថែម `--insecure`។ **កុំប្រើ `--insecure` លើ Tailscale ឬអាសយដ្ឋានណាដែលអាចចូលដល់ពីខាងក្រៅម៉ាស៊ីនរបស់អ្នក។**
>
> client អាចបញ្ជូន token តាម header `Authorization: Bearer <token>`, header `X-Pi-Token` ឬម្តងតាម `?token=<token>` (ឬតាមប្រអប់ login)។ នៅពេល token មកតាម query string, pi-web កំណត់ cookie `pi_token` ហើយបញ្ជូនបន្តទៅ URL ដដែលដោយដក token ចេញ ដូច្នេះវាមិននៅសល់ក្នុងរបារអាសយដ្ឋាន ឬប្រវត្តិ browser ទេ។ សម្រាប់ស្គ្រីប និងស្វ័យប្រវត្តិកម្ម គួរប្រើទម្រង់ header។

## ប្រើម៉ាស៊ីនផ្សេងទៀតរបស់អ្នក

pi-web តែមួយអាចបង្ហាញ និងបន្ត pi session នៅលើម៉ាស៊ីនផ្សេងទៀតរបស់អ្នក ឧទាហរណ៍ កុំព្យូទ័រលើតុ និង server នៅផ្ទះ។ អ្នកបើក pi-web លើម៉ាស៊ីនមួយ ហើយវាភ្ជាប់ទៅម៉ាស៊ីនផ្សេងតាម Tailscale។ ម៉ាស៊ីននីមួយៗរក្សា session, repo, ឧបករណ៍ និងការចូលគណនី model ផ្ទាល់ខ្លួន។

> **សុវត្ថិភាព៖** អ្នកណាក៏ដោយដែលអាចប្រើ pi-web នេះ អាចដំណើរការពាក្យបញ្ជានៅលើគ្រប់ម៉ាស៊ីនដែលអ្នកបន្ថែមចូលវា។ បន្ថែមតែម៉ាស៊ីនដែលអ្នកជាម្ចាស់ រក្សា token ទាំងពីរជាសម្ងាត់ ហើយបន្ថែមវាទៅ pi-web ដែលអ្នកទុកចិត្តស្មើនឹងម៉ាស៊ីនទាំងនោះផ្ទាល់។ ការចូលប្រើគឺតែមួយទិស៖ ម៉ាស៊ីនដែលអ្នកបន្ថែម មិនអាចប្រើម៉ាស៊ីននេះបានទេ។

**លើម៉ាស៊ីននីមួយៗដែលអ្នកចង់បន្ថែម៖**

1. ដំឡើង pi ហើយចូលគណនីអ្នកផ្តល់ model។
2. ដំឡើង Tailscale ហើយចូលរួម tailnet ដដែល។
3. ដំឡើង pi-web។ វាត្រូវតែជាកំណែដែលមាន **Settings → Machines**។
4. ស្វែងរក URL របស់វាដោយ `/pi-web status` និង token ដោយ `/pi-web token` ទាំងពីរពីក្នុង pi។ ប្រើ URL `remote:` ហើយដក `?token=` និងអ្វីៗទាំងអស់បន្ទាប់ពីវាចេញ។ វាគួរមានរាងដូច `https://machine.tailnet.ts.net:31415`។

**លើម៉ាស៊ីនដែលអ្នកបើក pi-web៖**

1. ត្រូវប្រាកដថាវាក៏មាន token ដែរ។ pi-web បដិសេធមិនបន្ថែមម៉ាស៊ីនបើគ្មាន token។ ប្រសិនបើ `/pi-web token` មិនបង្ហាញអ្វីទេ សូមកំណត់មួយដោយ `/pi-web set-token <token>` បន្ទាប់មកដំណើរការ `/pi-web restart`។ ការ restart នឹងបញ្ឈប់ session ណាដែលកំពុងដំណើរការ។
2. បើក **Settings → Machines** ហើយជ្រើសរើស **Add machine**។
3. បញ្ចូល URL Tailscale និង token របស់ម៉ាស៊ីនមួយទៀត ជ្រើសរើស **Test connection** បន្ទាប់មករក្សាទុក។

ឥឡូវ header មានប៊ូតុងម៉ាស៊ីនមួយ។ វាចាប់ផ្តើមនៅ **All machines** ដែលបង្ហាញអ្វីៗទាំងអស់ក្នុងកន្លែងតែមួយ៖

- sidebar រាយ project និង session របស់គ្រប់ម៉ាស៊ីន ដោយដាក់ជាក្រុមតាមម៉ាស៊ីន។
- **Manage Projects** មានម៉ឺនុយ **Machine** ដើម្បីជ្រើសរើសថាអ្នកកំពុងផ្លាស់ប្តូរម៉ាស៊ីនណា។
- ការស្វែងរក (`⌘K`) រក session នៅលើគ្រប់ម៉ាស៊ីន នៅពេលអ្នកវាយអក្សរ។

របារខាងក្រោមប្រអប់សារបង្ហាញថា ម៉ាស៊ីនរបស់ session កំពុងប្រើ CPU និង memory ប៉ុន្មាន។ អ្នកអាចបិទវានៅក្រោម **Settings → Session Display**។

ដើម្បីមើលម៉ាស៊ីនម្តងមួយ សូមជ្រើសរើសវាពីប៊ូតុងក្នុង header។ pi-web ចងចាំជម្រើសរបស់អ្នកក្នុង browser នេះ។

session នីមួយៗនៅតែដំណើរការលើម៉ាស៊ីនរបស់វា ហើយប្រអប់សារបង្ហាញថាជាម៉ាស៊ីនណា។ ឯកសារ, git, ចំណាំ, model និង MCP server របស់ session ជាកម្មសិទ្ធិរបស់ម៉ាស៊ីននោះ ហើយកាលវិភាគរបស់វាក៏ដូចគ្នា។ theme, ពុម្ពអក្សរ, ភាសា និងសំឡេងរបស់អ្នកនៅដដែលលើទាំងអស់។ អ្នកអាចបើក session ពីម៉ាស៊ីនផ្សេងៗក្នុង tab ផ្សេងៗគ្នា។ ដើម្បីបើក tab session ច្រើនក្នុងពេលតែមួយ សូមប្រើ URL Tailscale HTTPS៖ លើ `http://127.0.0.1` tab ទីបីអាចឈប់ផ្ទុក។

### ការកំណត់សម្រាប់ម៉ាស៊ីនច្រើន

**Settings** នៅលើ pi-web ដែលអ្នកបើក គ្រប់គ្រងម៉ាស៊ីនទាំងអស់របស់អ្នក។

- **មួយឈុតសម្រាប់គ្រប់ម៉ាស៊ីន៖** theme, ពុម្ពអក្សរ, ភាសា, សំឡេង, ការជូនដំណឹង និងអ្វីដែល session បង្ហាញ។ ផ្លាស់ប្តូរម្តង ហើយវាអនុវត្តលើ session របស់គ្រប់ម៉ាស៊ីន។
- **ដាច់ដោយឡែកសម្រាប់ម៉ាស៊ីននីមួយៗ៖** model លំនាំដើម, MCP server, កាលវិភាគ, ចំណងជើង session និងជម្រើសមួយចំនួនទៀត។ ជ្រើសរើសម៉ាស៊ីននៅផ្នែកខាងលើនៃផ្នែកនោះ បន្ទាប់មកផ្លាស់ប្តូរការកំណត់របស់វា។ **Schedules** រាយគ្រប់ម៉ាស៊ីនក្នុងពេលតែមួយ។

ទំព័រ **Schedules** រាយកាលវិភាគរបស់គ្រប់ម៉ាស៊ីន។ កាលវិភាគនីមួយៗដំណើរការលើម៉ាស៊ីនដែលវាស្ថិតនៅ ហើយតែខណៈ pi-web កំពុងដំណើរការនៅទីនោះ។

អ្នកមិនអាចផ្លាស់ប្តូរការកំណត់របស់ម៉ាស៊ីនបានទេ ខណៈវា offline។ ម៉ាស៊ីនផ្សេងទៀតនៅតែដំណើរការ។

### ស្ថានភាពម៉ាស៊ីន

| ស្ថានភាព | អ្វីដែលត្រូវធ្វើ |
|---|---|
| Ready | មិនចាំបាច់ធ្វើអ្វី |
| Offline | ម៉ាស៊ីនផ្សេងទៀតនៅតែដំណើរការ។ ពិនិត្យថាម៉ាស៊ីនបើក ភ្ជាប់ Tailscale ហើយកំពុងដំណើរការ pi-web |
| Token rejected | token របស់វាបានផ្លាស់ប្តូរ។ កែប្រែម៉ាស៊ីននោះ ហើយបញ្ចូល token ថ្មី |
| ត្រូវការអាប់ដេត pi-web | អាប់ដេតវាពីទីនេះ សូមមើលខាងក្រោម |
| pi គ្មាន model ដែលប្រើបាន | ចូលគណនីអ្នកផ្តល់ model ក្នុង pi លើម៉ាស៊ីននោះ |

### អាប់ដេត pi-web លើម៉ាស៊ីនរបស់អ្នក

**Settings → Machines** បង្ហាញកំណែរបស់គ្រប់ម៉ាស៊ីន រួមទាំងម៉ាស៊ីនដែលអ្នកកំពុងប្រើ។ **Check for updates** រកមើល release ថ្មី។ **Update** អាប់ដេតម៉ាស៊ីនមួយ ហើយ **Update all** អាប់ដេតគ្រប់ម៉ាស៊ីនដែលត្រូវការ។ អ្នកអាចបិទទំព័រក្នុងពេលនោះបាន។

- pi-web ចាប់ផ្តើមឡើងវិញលើម៉ាស៊ីននីមួយៗ បន្ទាប់ពីអាប់ដេត។ **វាបញ្ឈប់ session ដែល pi-web កំពុងដំណើរការនៅទីនោះ** ហើយ pi-web រាយចំនួន session ទាំងនោះមុនពេលអ្នកបញ្ជាក់។ ប្រសិនបើមាន session មួយទៀតចាប់ផ្តើមនៅទីនោះមុនពេល restart, pi-web នឹងមិន restart ទេ៖ ម៉ាស៊ីននោះបន្តដំណើរការកំណែចាស់ ហើយអ្នកអាចអាប់ដេតវាម្តងទៀតនៅពេលក្រោយ។ សារដែលផ្ញើក្នុងប៉ុន្មានវិនាទីចុងក្រោយមុន restart នៅតែអាចបាត់ ដូច្នេះជៀសវាងចាប់ផ្តើមការងារលើម៉ាស៊ីនខណៈវាកំពុងអាប់ដេត។
- **Update all** អាប់ដេតម៉ាស៊ីនផ្សេងទៀតជាមុន ហើយម៉ាស៊ីនដែលអ្នកកំពុងប្រើជាចុងក្រោយ។ ប្រសិនបើមួយបរាជ័យ វាឈប់ត្រង់នោះ ហើយបង្ហាញថាមានបញ្ហាអ្វី។
- ម៉ាស៊ីនដែលបិទ, បដិសេធ token របស់វា ឬដំណើរការ development build ត្រូវបានរំលង។
- ប្រសិនបើអ្នកបានចាប់ផ្តើម pi-web ដោយដៃលើម៉ាស៊ីនណាមួយ គ្មានអ្វីអាចចាប់ផ្តើមវាឡើងវិញបន្ទាប់ពីអាប់ដេតទេ។ ក្នុងករណីនោះ pi-web ដំឡើងការអាប់ដេត ហើយស្នើឱ្យអ្នក restart វានៅទីនោះ។ កំណែ beta.45 និងចាស់ជាងនេះមិនអាចរកឃើញករណីនេះទេ៖ pi-web ឈប់នៅទីនោះ ហើយអ្នកត្រូវចាប់ផ្តើមវាម្តងទៀត។

អ្នកក៏អាចស្នើ pi បានដែរ ឧទាហរណ៍ "update pi-web on all my machines"។

ការដកម៉ាស៊ីនចេញ គ្រាន់តែលុបវាចេញពីបញ្ជីប៉ុណ្ណោះ; session របស់វានៅកន្លែងដដែល។ ដើម្បីដកសិទ្ធិចូលប្រើ ឧទាហរណ៍បន្ទាប់ពីបាត់កុំព្យូទ័រយួរដៃ សូមផ្លាស់ប្តូរ `PI_WEB_TOKEN` លើម៉ាស៊ីនដែលត្រូវបានបន្ថែមទៅវា បន្ទាប់មក restart pi-web លើម៉ាស៊ីននីមួយៗនោះ។

token ដែលអ្នកបញ្ចូល ត្រូវបានរក្សាទុកក្នុង `~/.pi/agent/pi-web/machines.json` ដែលមានតែ user របស់អ្នកទេអាចអានបាន។

### Headless៖ ម៉ាស៊ីនដែលគ្មានទំព័រ web ផ្ទាល់ខ្លួន

ប្រសិនបើអ្នកប្រើម៉ាស៊ីនមួយតាមរយៈ pi-web ផ្សេងប៉ុណ្ណោះ អ្នកអាចបិទទំព័រ web ផ្ទាល់របស់វា។ នេះហៅថារបៀប headless។ វាជា pi-web ដដែល៖ session, កាលវិភាគ និងការកំណត់ ដំណើរការដូចមុន ប៉ុន្តែតែពី pi-web ដែលម៉ាស៊ីននេះត្រូវបានបន្ថែមទៅប៉ុណ្ណោះ។ អាសយដ្ឋានផ្ទាល់របស់ម៉ាស៊ីននេះមិនបង្ហាញទំព័រ ឬទម្រង់ login ទេ។

បន្ថែមម៉ាស៊ីននោះទៅ pi-web មេរបស់អ្នកជាមុន ហើយពិនិត្យថាស្ថានភាពរបស់វាជា **Ready**។

**បើកវា។** លើម៉ាស៊ីនដែលមិនគួរមានទំព័រ៖

1. បន្ថែមបន្ទាត់នេះទៅ `~/.config/pi-web/env`៖

   ```
   PI_WEB_HEADLESS=1
   ```

2. ដំណើរការ `/pi-web restart` ក្នុង pi។ វាបញ្ឈប់ session ដែលកំពុងដំណើរការលើម៉ាស៊ីននោះ។

**បិទវា។** លុបបន្ទាត់នោះចេញ បន្ទាប់មកដំណើរការ `/pi-web restart` ម្តងទៀត។

ប្រសិនបើអ្នកចាប់ផ្តើម pi-web ដោយដៃ សូមប្រើ `pi-web --headless` ជំនួសវិញ។ របៀប headless ត្រូវការ token៖ pi-web មិនចាប់ផ្តើមទេបើគ្មាន token។

> ខណៈម៉ាស៊ីនមួយស្ថិតក្នុងរបៀប headless ហើយ pi-web មេរបស់អ្នកបិទ អ្នកមិនអាចចូលដល់ម៉ាស៊ីននោះពី browser បានទេ។ អ្នកនៅតែអាចប្រើ pi ក្នុង terminal របស់វា។

## ការជជែកក្នុង Browser

បើកទំព័រ session ហើយប្រើប្រអប់សរសេរសារនៅខាងក្រោម ដើម្បីបន្ត session នោះផ្ទាល់។

- `Enter` ផ្ញើ, `Shift+Enter` ចុះបន្ទាត់ថ្មី
- បិទភ្ជាប់រូបភាពដោយផ្ទាល់ទៅក្នុងប្រអប់សរសេរ ឬជ្រើសរើសវាដោយប៊ូតុងភ្ជាប់
- ប្រអប់ជ្រើស model និងកម្រិត thinking ស្ថិតក្នុងរបារឧបករណ៍នៃប្រអប់សរសេរ — ការផ្លាស់ប្តូរអនុវត្តលើ pi worker ខាងក្រោមភ្លាមៗ
- ខណៈ pi កំពុងធ្វើការ `Enter` ដាក់សារក្នុងជួររហូតដល់ការរត់បញ្ចប់ ហើយ `Ctrl+Enter` (ឬ `⌘Enter`) តម្រង់ទិសចម្លើយបច្ចុប្បន្ន។ លើទូរស័ព្ទ ដាក់សារក្នុងជួរ ហើយចុចព្រួញនៅជួររបស់វាដើម្បីតម្រង់ទិស។ ប៊ូតុងបញ្ឈប់ បោះបង់ការរត់
- វាយ `/` នៅដើមសារសម្រាប់ prompt templates និង skills ឬ `@` នៅកន្លែងណាក៏បាន សម្រាប់ផ្លូវឯកសារ ឬថត
- session សកម្មនីមួយៗទទួលបាន worker `pi --mode rpc` ផ្ទាល់ខ្លួន ដូច្នេះ session ផ្សេងៗមិនរាំងស្ទះគ្នាទេ

## ចាប់ផ្តើមដោយស្វ័យប្រវត្តិពេល Login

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

> ដើម្បីឱ្យ service ចាប់ផ្តើមពេល boot (មុន login) សូមប្រើ system service ជំនួសវិញ៖
> ចម្លង `init/pi-web.service` ទៅ `/etc/systemd/system/` ហើយប្រើ `sudo systemctl`។

### Windows

កម្មវិធីដំឡើងកំណត់រឿងនេះដោយស្វ័យប្រវត្តិ ដោយមិនត្រូវការសិទ្ធិ admin ទេ៖ ធាតុ
`pi-web` នៅក្រោម `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`
បើក `~/.config/pi-web/pi-web-start.vbs` ពេល login ដែលចាប់ផ្តើម binary
ដោយលាក់ (គ្មានផ្ទាំង console) បន្ទាប់ពីផ្ទុក `~/.config/pi-web/env`
(`PI_WEB_TOKEN`, `PATH`, ...)។

ដើម្បីគ្រប់គ្រងវាដោយដៃ៖

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

លើ Windows គ្មានការត្រួតពិនិត្យ service ទេ៖ ប្រសិនបើ pi-web គាំង វានៅបិទ
រហូតដល់ login លើកក្រោយ (លើប្រព័ន្ធផ្សេងទៀត launchd/systemd ចាប់ផ្តើមវាឡើងវិញ
ដោយស្វ័យប្រវត្តិ)។

## ការដោះស្រាយបញ្ហា

### Provider មួយដំណើរការក្នុង terminal ប៉ុន្តែម៉ូដែលរបស់វាមិនបង្ហាញក្នុង pi-web

Provider នោះប្រហែលជាទទួលព័ត៌មានចូលគណនីពីអថេរដែលអ្នកបានកំណត់ក្នុង `~/.zshrc` ឬ `~/.bashrc`។ pi-web ដែលចាប់ផ្តើមនៅពេលអ្នកចូលប្រព័ន្ធ មិនអានឯកសារទាំងនោះទេ។ សូមដាក់អថេរនោះក្នុង `~/.config/pi-web/env` ផងដែរ។

ឧទាហរណ៍ ប្រសិនបើ Claude Code ចូលគណនីដោយប្រើ `CLAUDE_CODE_OAUTH_TOKEN`៖

1. បន្ថែមបន្ទាត់នេះទៅក្នុង `~/.config/pi-web/env` ដោយគ្មាន `export` និងគ្មានសញ្ញាសម្រង់៖

   ```
   CLAUDE_CODE_OAUTH_TOKEN=your-token-here
   ```

2. ដំណើរការ `/pi-web restart` ក្នុង pi។ វានឹងបញ្ឈប់ session ទាំងឡាយដែល pi-web កំពុងដំណើរការ។

បន្ទាប់មក ម៉ូដែលទាំងនោះនឹងបង្ហាញក្នុងឧបករណ៍ជ្រើសរើសម៉ូដែល។ ប្រសិនបើអ្នកប្តូរ token នៅពេលក្រោយ សូមប្តូរវាក្នុងឯកសារនេះផងដែរ រួចចាប់ផ្តើមឡើងវិញម្តងទៀត។

នៅលើ macOS មុខងារនេះត្រូវការកំណែដែលថ្មីជាង beta.45។ ប្រសិនបើអ្នកចាប់ផ្តើម pi-web ដោយដៃនៅលើ macOS ឬ Linux វាមិនអានឯកសារនេះទេ៖ វាប្រើអថេររបស់ terminal ដែលអ្នកចាប់ផ្តើមវា។
