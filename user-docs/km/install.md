# ការដំឡើង និងការប្រើប្រាស់

## មុខងារ

### ការបញ្ជាពីចម្ងាយ

- បន្ត session ណាមួយពី browser ដោយភ្ជាប់អត្ថបទ ឬរូបភាព
- តម្រង់ទិសចម្លើយដែលកំពុងដំណើរការដោយសារបន្ថែម ឬដាក់សារក្នុងជួរដើម្បីផ្ញើពេលវាបញ្ចប់
- ផ្ទាំង `/` សម្រាប់ prompt template និង skill, ការបំពេញស្វ័យប្រវត្តិ `@` សម្រាប់ឯកសារ និងថតក្នុងគម្រោង
- ចាប់ផ្តើម session ថ្មីទាំងស្រុងលើ path គម្រោងណាមួយ ដោយផ្ទាល់ពី web UI
- ប្តូរម៉ូដែលក្នុង browser និងជ្រើសកម្រិតនៃការគិត តាម session នីមួយៗ
- ស្ថានភាព worker តាម session (ទំនេរ / កំពុងដំណើរការ / មានកំហុស) ជាមួយការស្តារឡើងវិញស្វ័យប្រវត្តិពេលគាំង
- Session ច្រើនដំណើរការស្របគ្នា — ចាប់ផ្តើមការងារក្នុងមួយ ហើយមើលមួយទៀតកំពុង stream
- កាលវិភាគដែលដំណើរការ prompt តាមពេលកំណត់ (`/schedules`) ដោយលើកនីមួយៗដំណើរការក្នុង session ថ្មី
- ការជជែកចំហៀង btw ដែលអណ្តែត សម្រាប់សំណួររហ័សនៅក្បែរ session
- ពិនិត្យ git diff ដែលមិនទាន់ commit, ផ្តល់មតិលើបន្ទាត់ ហើយផ្ញើការពិនិត្យទៅ pi
- `PI_WEB_TOKEN` សម្រាប់ការបើកឱ្យចូលប្រើតាម LAN ដោយសុវត្ថិភាព — តម្រូវតាមលំនាំដើមសម្រាប់ការ bind ទៅអាសយដ្ឋានមិនមែន loopback ដែលបានកំណត់ច្បាស់លាស់

### ការអាន session

- រកមើល session តាមគម្រោង, ស្វែងរកតាមឈ្មោះ និងរុករកមែកធាងសារទាំងមូល
- ប្តូរឈ្មោះ session និងទុកក្នុងបណ្ណសារ ឬលុប session ឬគម្រោងទាំងមូល ពីរបារចំហៀង
- ចំណងជើង session ស្វ័យប្រវត្តិ
- ផ្ទាំង Artifacts សម្រាប់ឯកសារដែល agent បានសរសេរ និងប្លុកកូដធំៗ; កំណត់ចំណាំ និងចំណារពន្យល់នៅក្នុងរបារចំហៀងដដែល
- បច្ចុប្បន្នភាពបន្តផ្ទាល់ពេល pi នៅកំពុងដំណើរការ (តាម fsnotify; ពន្យារពេលប្រហែលមិល្លីវិនាទី)
- របៀបតាមដានសម្រាប់មើល session ដែលកំពុងសកម្ម
- តំណផ្ទាល់ទៅកាន់សារនីមួយៗ
- ការប្រើប្រាស់ token, ថ្លៃចំណាយ និងម៉ូដែល តាម session
- ការជូនដំណឹងដោយសំឡេង, browser និង push (តាម HTTPS) ពេលចម្លើយរួចរាល់
- ទាញយក session ជា JSONL
- ពាក្យបញ្ជា pi `/web`, `/remote`, `/refresh` និង `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) សម្រាប់បើក session, QR ពីចម្ងាយ, ធ្វើសមកាលកម្ម session និងគ្រប់គ្រង server និង token របស់វា
- `/skill:pi-web` (`pi-web-ctl`) ដើម្បីឱ្យ session អាចបញ្ជា pi-web ដោយភាសាធម្មជាតិ៖ បង្កើត ប្តូរឈ្មោះ និងផ្ញើសារទៅ session, បន្ថែមគម្រោង និងគ្រប់គ្រងកាលវិភាគ, scratchpad របស់គម្រោង និងការកំណត់

## តម្រូវការ

- [Go](https://go.dev) 1.25+ (សម្រាប់តែការ build ពីកូដប្រភព)
- `pi` នៅលើ `PATH` របស់អ្នក សម្រាប់ការជជែក/ប្តូរម៉ូដែលក្នុង browser
- ជម្រើស៖ `gh` ដើម្បីបង្ហាញ និងបើក pull request
- លើ Windows៖ pi ត្រូវការ bash shell សម្រាប់ឧបករណ៍ shell របស់វា — [Git សម្រាប់ Windows](https://git-scm.com/download/win) គឺគ្រប់គ្រាន់ហើយ (មើលឯកសារ Windows របស់ pi)

## ដំឡើង

### កញ្ចប់ Pi (ណែនាំ)

```bash
pi install npm:@ygncode/pi-web@beta
```

ពាក្យបញ្ជាតែមួយនេះ៖
- ដំឡើងកញ្ចប់ npm របស់ pi ក្នុងថតកញ្ចប់របស់ pi
- ដំណើរការស្គ្រីប `postinstall` របស់កញ្ចប់ (`install.sh` ឬ `install.ps1` លើ Windows)
- ទាញយក binary pi-web ដែលត្រូវនឹងកំណែកញ្ចប់ និងប្រព័ន្ធរបស់អ្នកពី GitHub Releases
- ដំឡើងវាទៅ `~/.pi/agent/bin/pi-web` (`pi-web.exe` លើ Windows)
- រៀបចំការចាប់ផ្តើមស្វ័យប្រវត្តិពេលចូលប្រព័ន្ធ (launchd លើ macOS, systemd លើ Linux, launcher តាម Run key លើ Windows)
- ចុះឈ្មោះពាក្យបញ្ជា pi `/web`, `/remote`, `/refresh` និង `/pi-web` (ដំណើរការ `/pi-web help` ដើម្បីមើលពាក្យបញ្ជារងរបស់វា រួមទាំង `token` និង `set-token`)

ការដាក់ចំណងជើង session ស្វ័យប្រវត្តិមានស្រាប់ក្នុង pi-web (មិនមែនក្នុង extension ទេ) ហើយកំណត់នៅលើទំព័រ `/settings`។ វាបើកតាមលំនាំដើម៖ pi-web ដាក់ឈ្មោះ session ដោយស្វ័យប្រវត្តិដោយប្រើវិធីវិភាគពាក្យសាមញ្ញដែលមានស្រាប់ និងឥតគិតថ្លៃ (គ្មាន AI) ហើយដាក់ចំណងជើងឡើងវិញរាល់ពេលមានសារថ្មី។ អ្នកអាចប្តូរទៅដាក់ចំណងជើងតែម្តងក្នុងមួយ session និង/ឬជ្រើសម៉ូដែលដើម្បីសរសេរចំណងជើងឆ្លាតវៃជាង ជំនួសវិធីវិភាគនោះ។

លើ Linux ការចាប់ផ្តើមស្វ័យប្រវត្តិត្រូវបានកំណត់ជា user systemd service នៅ `~/.config/systemd/user/pi-web.service`។ កម្មវិធីដំឡើងសរសេរ `ExecStart` របស់វាឡើងវិញទៅ path ពិតរបស់ binary ដែលបានដំឡើង។ បើ Tailscale អាចប្រើបានពេលដំណើរការ pi-web នឹងផ្សព្វផ្សាយ server localhost តាម Tailscale Serve HTTPS។ បើ user systemd មិនអាចប្រើបាន សូមដំណើរការវាដោយដៃជាមួយ `~/.pi/agent/bin/pi-web -o`។

ដើម្បីដំឡើងសម្រាប់តែគម្រោងជាក់លាក់មួយ (ចែករំលែកជាមួយក្រុមរបស់អ្នកតាម `.pi/settings.json`)៖

```bash
pi install -l npm:@ygncode/pi-web@beta
```

បន្ទាប់មកចាប់ផ្តើម pi ឡើងវិញ (ឬដំណើរការ `/reload`) ហើយប្រើ `/web`, `/pi-web`, `/remote`, `/refresh`។ គ្រប់គ្រង token ចូលប្រើរបស់អ្នកដោយ `/pi-web token` និង `/pi-web set-token`។

បើ npm បោះបង់ដោយមាន `ENOTEMPTY` ពេលកំពុងប្តូរឈ្មោះ `@ygncode/pi-web` សូមលុបថតបម្រុងទុកលាក់ចាស់ៗរបស់ npm ហើយដំឡើងឆានែល beta ឡើងវិញ៖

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

វាទាញយក binary pi-web ចុងក្រោយបំផុត, ដំឡើងទៅ `/usr/local/bin` (`~/.pi/agent/bin` លើ Windows) និងរៀបចំការចាប់ផ្តើមស្វ័យប្រវត្តិពេលចូលប្រព័ន្ធ។ មិនត្រូវការ Go, Node ឬ pi ទេ។

### ទាញយក binary

Binary ដែល build រួចត្រូវបានភ្ជាប់ជាមួយ [GitHub Release](https://github.com/ygncode/pi-web/releases) នីមួយៗ។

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

### Build ពីកូដប្រភព

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build   # builds the Vite bundle, then embeds it into the Go binary

# optional: put it on PATH
cp pi-web ~/.pi/agent/bin/
```

Bundle ផ្នែក frontend ត្រូវបានបង្កប់ដោយ `web/assets_embed.go` ដូច្នេះ `go build` ត្រូវការឱ្យ
`web/dist` មានជាមុនសិន។ `make build` ធ្វើជំហានទាំងពីរតាមលំដាប់; បើអ្នក build
ដោយដៃ សូមដំណើរការ `npm --prefix web install && npm --prefix web run build` មុន
`go build ./cmd/pi-web`។

### អភិវឌ្ឍទន្ទឹមនឹង instance ដែលបានដំឡើង

ទុកឱ្យ instance ដែលបានដំឡើងដំណើរការលើ port `31415` រួចចាប់ផ្តើម
កូដប្រភពដែលបាន checkout ក្នុងរបៀបអភិវឌ្ឍន៍៖

```bash
make dev
```

បើក `http://127.0.0.1:31416`។ `make dev` កំណត់អថេរបរិស្ថានអភិវឌ្ឍន៍ផ្ទៃក្នុង `PI_WEB_DEV=1`
ដូច្នេះកូដប្រភពដែលបាន checkout ប្រើ session, ការកំណត់ និង
ទិន្នន័យ SQLite រួមជាមួយ instance ដែលបានដំឡើង ខណៈរក្សា runtime lock និងឯកសារស្ថានភាព
សម្រាប់អភិវឌ្ឍន៍ដាច់ដោយឡែក។ Instance ដែលបានដំឡើងធម្មតា និងដែលបើកដោយដៃ
មិនផ្លាស់ប្តូរទេ ហើយរក្សាឥរិយាបថ instance តែមួយដូចដើម។

ដើម្បីការពារការងារស្វ័យប្រវត្តិកុំឱ្យស្ទួន របៀបអភិវឌ្ឍន៍មិនដំណើរការ
រង្វិលជុំកាលវិភាគ, ការបញ្ចេញជួរជជែក, ការដាក់ចំណងជើងស្វ័យប្រវត្តិ ឬការជូនដំណឹង push ទេ។ សំណើ
ផ្ទាល់ដែលធ្វើតាម UI អភិវឌ្ឍន៍នៅតែដំណើរការ។ កុំបញ្ជា session ជជែក
តែមួយពី instance ទាំងពីរក្នុងពេលតែមួយ; process នីមួយៗមានកម្មវិធីគ្រប់គ្រង RPC worker
ផ្ទាល់ខ្លួន។

`make dev` ត្រូវការ [Air](https://github.com/air-verse/air) សម្រាប់ Go hot reload៖

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` គឺជាយន្តការផ្ទៃក្នុងសម្រាប់ការអភិវឌ្ឍ មិនមែនជារបៀប instance ច្រើន
សម្រាប់ production ដែលមានការគាំទ្រទេ។

## លុបការដំឡើង

```bash
pi remove npm:@ygncode/pi-web@beta
```

វាដំណើរការស្គ្រីប `preuninstall` របស់កញ្ចប់ (`uninstall.sh` ឬ `uninstall.ps1`
លើ Windows) ដែលបញ្ឈប់ instance កំពុងដំណើរការ និងលុប៖

- binary pi-web (`~/.pi/agent/bin/pi-web` ឬ `/usr/local/bin/pi-web` សម្រាប់ការដំឡើងដាច់ដោយឡែក)
- ឯកសារកំណែ (`~/.pi/agent/pi-web-version`)
- ឯកសារស្ថានភាពពេលដំណើរការ (`~/.pi/agent/pi-web/pi-web-state.json`)
- ការកំណត់ចាប់ផ្តើមស្វ័យប្រវត្តិ (launchd plist លើ macOS, systemd user service លើ Linux, ធាតុ Run key + ស្គ្រីប launcher លើ Windows)

ទិន្នន័យរបស់អ្នកត្រូវបានរក្សាទុក ដើម្បីឱ្យការដំឡើងឡើងវិញនៅពេលក្រោយបន្តពីកន្លែងដែលអ្នកបានឈប់៖
`~/.pi/agent/pi-web.sqlite`, ឯកសារ session របស់អ្នកក្រោម `~/.pi/agent/sessions/`
និង `~/.config/pi-web/env` (រួមទាំង `PI_WEB_TOKEN`)។ លុបវាដោយដៃ បើអ្នកចង់ចាប់ផ្តើមថ្មីទាំងស្រុង។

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

តាមលំនាំដើម pi-web bind ទៅ `127.0.0.1`។ បើ Tailscale កំពុងដំណើរការជាមួយ MagicDNS **ហើយ `PI_WEB_TOKEN` ត្រូវបានកំណត់** pi-web ក៏ដំណើរការ `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` និងបង្ហាញ URL HTTPS របស់ tailnet ផងដែរ។ បើគ្មាន token ទេ pi-web នៅតែ loopback ប៉ុណ្ណោះ ហើយរំលង Tailscale Serve ដូច្នេះឧបករណ៍ផ្សេងក្នុង tailnet មិនអាចចូលដល់ agent ដោយគ្មានការផ្ទៀងផ្ទាត់បានទេ។ ការ bind ទៅអាសយដ្ឋានមិនមែន loopback ដែលបានកំណត់ច្បាស់លាស់ ក៏តម្រូវឱ្យកំណត់ `PI_WEB_TOKEN` ដែរ; ប្រើ `--insecure` ដើម្បីរំលងវាសម្រាប់ការសាកល្បងក្នុងម៉ាស៊ីន។

## ការចូលប្រើពីចម្ងាយ

ទុកឱ្យ pi-web ស្តាប់ក្នុងម៉ាស៊ីន រួចប្រើ URL Tailscale HTTPS ដែលបានបង្ហាញ ពីទូរសព្ទ ឬកុំព្យូទ័រយួរដៃរបស់អ្នកនៅលើ tailnet។

លើ macOS សូមដំឡើង និងបើក Tailscale ដោយផ្ទាល់, យល់ព្រមលើសំណើសិទ្ធិអ្នកគ្រប់គ្រង ហើយចូលគណនី។ បន្ទាប់មកដំណើរការ `/pi-web restart` រួចតាមដោយ `/remote`។

លើ Linux សូមអនុញ្ញាតឱ្យអ្នកប្រើរបស់អ្នកគ្រប់គ្រង Tailscale មុនពេលដំឡើង/ដំណើរការ pi-web បើមិនដូច្នេះទេ `tailscale serve` អាចត្រូវការ sudo ហើយការចាប់ផ្តើមស្វ័យប្រវត្តិអាចបរាជ័យ៖

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> តាមលំនាំដើម pi-web បដិសេធមិន bind ទៅអាសយដ្ឋានមិនមែន loopback ទេ លុះត្រាតែ `PI_WEB_TOKEN` ត្រូវបានកំណត់ — បើមិនដូច្នេះទេ អ្នកណាក៏ដោយដែលអាចចូលដល់អាសយដ្ឋាននោះ អាចមើល session និងផ្ញើការណែនាំទៅ pi បាន។ ដើម្បីរំលងការការពារនេះសម្រាប់ការសាកល្បងក្នុងបណ្តាញមូលដ្ឋាន សូមប្រើ `--insecure`។ **កុំប្រើ `--insecure` លើ Tailscale ឬអាសយដ្ឋានណាដែលអាចចូលដល់ពីក្រៅម៉ាស៊ីនរបស់អ្នក។**
>
> Client អាចផ្ញើ token តាម header `Authorization: Bearer <token>`, header `X-Pi-Token` ឬម្តងតាម `?token=<token>` (ឬប្រអប់ចូល)។ ពេល token មកដល់តាម query string, pi-web កំណត់ cookie `pi_token` ហើយបញ្ជូនបន្តទៅ URL ដដែលដោយដក token ចេញ ដូច្នេះវាមិននៅសល់ក្នុងរបារអាសយដ្ឋាន ឬប្រវត្តិ browser ទេ។ សម្រាប់ស្គ្រីប និងស្វ័យប្រវត្តិកម្ម គួរប្រើទម្រង់ header។

## ប្រើម៉ាស៊ីនផ្សេងទៀតរបស់អ្នក

pi-web មួយអាចបង្ហាញ និងបន្ត session របស់ pi លើម៉ាស៊ីនផ្សេងទៀតរបស់អ្នក ឧទាហរណ៍ កុំព្យូទ័រលើតុ និង server នៅផ្ទះ។ អ្នកបើក pi-web លើម៉ាស៊ីនមួយ ហើយវាភ្ជាប់ទៅម៉ាស៊ីនផ្សេងទៀតតាម Tailscale។ ម៉ាស៊ីននីមួយៗរក្សា session, repo, ឧបករណ៍ និងការចូលគណនីម៉ូដែលរបស់ខ្លួន។

> **សុវត្ថិភាព៖** អ្នកណាក៏ដោយដែលអាចប្រើ pi-web នេះ អាចដំណើរការពាក្យបញ្ជាលើគ្រប់ម៉ាស៊ីនដែលអ្នកបន្ថែមទៅវា។ បន្ថែមតែម៉ាស៊ីនដែលអ្នកជាម្ចាស់, រក្សា token ទាំងពីរជាសម្ងាត់ ហើយបន្ថែមវាទៅ pi-web ដែលអ្នកទុកចិត្តស្មើនឹងម៉ាស៊ីនទាំងនោះ។ ការចូលប្រើមានតែមួយទិស៖ ម៉ាស៊ីនដែលអ្នកបន្ថែមមិនអាចប្រើម៉ាស៊ីននេះបានទេ។

**លើម៉ាស៊ីននីមួយៗដែលអ្នកចង់បន្ថែម៖**

1. ដំឡើង pi ហើយចូលគណនីអ្នកផ្តល់សេវាម៉ូដែល។
2. ដំឡើង Tailscale ហើយចូលរួម tailnet ដដែល។
3. ដំឡើង pi-web។ វាត្រូវតែជាកំណែដែលមាន **Settings → Machines**។
4. រក URL របស់វាដោយ `/pi-web status` និង token របស់វាដោយ `/pi-web token` ទាំងពីរពីក្នុង pi។ ប្រើ URL `remote:` ហើយកុំយក `?token=` និងអ្វីៗទាំងអស់បន្ទាប់ពីវា។ វាគួរមានទម្រង់ដូច `https://machine.tailnet.ts.net:31415`។

**លើម៉ាស៊ីនដែលអ្នកបើក pi-web៖**

1. ត្រូវប្រាកដថាវាមាន token ដែរ។ pi-web បដិសេធមិនបន្ថែមម៉ាស៊ីនទេបើគ្មាន token។ បើ `/pi-web token` បង្ហាញថាគ្មាន សូមកំណត់មួយដោយ `/pi-web set-token <token>` រួចដំណើរការ `/pi-web restart`។ ការចាប់ផ្តើមឡើងវិញបញ្ឈប់ session ទាំងឡាយដែលកំពុងដំណើរការ។
2. បើក **Settings → Machines** ហើយជ្រើស **Add machine**។
3. បញ្ចូល URL Tailscale និង token របស់ម៉ាស៊ីនផ្សេងនោះ, ជ្រើស **Test connection** រួចរក្សាទុក។

ឥឡូវនេះផ្នែកក្បាលមានប៊ូតុងម៉ាស៊ីន។ វាចាប់ផ្តើមនៅ **All machines** ដែលបង្ហាញអ្វីៗទាំងអស់នៅកន្លែងតែមួយ៖

- របារចំហៀងរាយគម្រោង និង session របស់គ្រប់ម៉ាស៊ីន ដោយដាក់ជាក្រុមតាមម៉ាស៊ីន។
- **Manage Projects** មានម៉ឺនុយ **Machine** ដើម្បីជ្រើសថាអ្នកកំពុងផ្លាស់ប្តូរម៉ាស៊ីនណា។
- ការស្វែងរក (`⌘K`) រក session លើគ្រប់ម៉ាស៊ីន នៅពេលអ្នកចាប់ផ្តើមវាយ។

របារខាងក្រោមប្រអប់សារបង្ហាញថាម៉ាស៊ីនរបស់ session កំពុងប្រើ CPU និងអង្គចងចាំប៉ុន្មាន។ អ្នកអាចបិទវានៅក្រោម **Settings → Session Display**។

ដើម្បីមើលម៉ាស៊ីនម្តងមួយ សូមជ្រើសវាពីប៊ូតុងក្នុងផ្នែកក្បាល។ pi-web ចងចាំជម្រើសរបស់អ្នកក្នុង browser នេះ។

Session នីមួយៗនៅតែដំណើរការលើម៉ាស៊ីនរបស់វា ហើយប្រអប់សារបង្ហាញថាជាម៉ាស៊ីនណា។ ឯកសារ, git, កំណត់ចំណាំ, ម៉ូដែល និង MCP server របស់ session ជារបស់ម៉ាស៊ីននោះ ហើយកាលវិភាគរបស់វាក៏ដូចគ្នា។ រូបរាង, ពុម្ពអក្សរ, ភាសា និងសំឡេងរបស់អ្នកនៅដដែលលើម៉ាស៊ីនទាំងអស់។ អ្នកអាចបើក session ពីម៉ាស៊ីនផ្សេងៗក្នុងផ្ទាំងផ្សេងៗ។ ដើម្បីបើកផ្ទាំង session ច្រើនក្នុងពេលតែមួយ សូមប្រើ URL Tailscale HTTPS៖ តាម `http://127.0.0.1` ផ្ទាំងទីបីអាចឈប់ផ្ទុក។

### ការកំណត់សម្រាប់ម៉ាស៊ីនច្រើន

**Settings** លើ pi-web ដែលអ្នកបើក គ្រប់គ្រងម៉ាស៊ីនទាំងអស់របស់អ្នក។

- **មួយឈុតសម្រាប់ម៉ាស៊ីនទាំងអស់៖** រូបរាង, ពុម្ពអក្សរ, ភាសា, សំឡេង, ការជូនដំណឹង និងអ្វីដែល session បង្ហាញ។ ប្តូរវាម្តង ហើយវាអនុវត្តចំពោះ session របស់គ្រប់ម៉ាស៊ីន។
- **ដាច់ដោយឡែកសម្រាប់ម៉ាស៊ីននីមួយៗ៖** ម៉ូដែលលំនាំដើម, MCP server, កាលវិភាគ, ចំណងជើង session និងជម្រើសមួយចំនួនទៀត។ ជ្រើសម៉ាស៊ីននៅផ្នែកខាងលើនៃផ្នែកនោះ រួចប្តូរការកំណត់របស់វា។ **Schedules** រាយម៉ាស៊ីនទាំងអស់ក្នុងពេលតែមួយ។

ទំព័រ **Schedules** រាយកាលវិភាគរបស់គ្រប់ម៉ាស៊ីន។ កាលវិភាគនីមួយៗដំណើរការលើម៉ាស៊ីនដែលវាជាកម្មសិទ្ធិ ហើយតែពេល pi-web កំពុងដំណើរការនៅទីនោះប៉ុណ្ណោះ។

អ្នកមិនអាចប្តូរការកំណត់របស់ម៉ាស៊ីនមួយពេលវាក្រៅបណ្តាញបានទេ។ ម៉ាស៊ីនផ្សេងទៀតនៅតែដំណើរការ។

### ស្ថានភាពម៉ាស៊ីន

| ស្ថានភាព | អ្វីដែលត្រូវធ្វើ |
|---|---|
| រួចរាល់ | មិនបាច់ធ្វើអ្វីទេ |
| ក្រៅបណ្តាញ | ម៉ាស៊ីនផ្សេងទៀតនៅតែដំណើរការ។ ពិនិត្យថាម៉ាស៊ីនបើក, ភ្ជាប់ទៅ Tailscale និងកំពុងដំណើរការ pi-web |
| Token ត្រូវបានបដិសេធ | Token របស់វាបានផ្លាស់ប្តូរ។ កែម៉ាស៊ីននោះ ហើយបញ្ចូល token ថ្មី |
| ត្រូវការបច្ចុប្បន្នភាព pi-web | ធ្វើបច្ចុប្បន្នភាព pi-web លើម៉ាស៊ីននោះ |
| pi គ្មានម៉ូដែលដែលអាចប្រើបាន | ចូលគណនីអ្នកផ្តល់សេវាម៉ូដែលក្នុង pi លើម៉ាស៊ីននោះ |

ការដកម៉ាស៊ីនចេញគ្រាន់តែយកវាចេញពីបញ្ជីប៉ុណ្ណោះ; session របស់វានៅកន្លែងដដែល។ ដើម្បីដកហូតសិទ្ធិចូលប្រើ ឧទាហរណ៍ក្រោយបាត់កុំព្យូទ័រយួរដៃ សូមប្តូរ `PI_WEB_TOKEN` លើម៉ាស៊ីនដែលត្រូវបានបន្ថែមទៅវា រួចចាប់ផ្តើម pi-web ឡើងវិញលើម៉ាស៊ីននីមួយៗទាំងនោះ។

Token ដែលអ្នកបញ្ចូលត្រូវបានរក្សាទុកក្នុង `~/.pi/agent/pi-web/machines.json` ដែលមានតែអ្នកប្រើរបស់អ្នកប៉ុណ្ណោះអាចអានបាន។

### Headless៖ ម៉ាស៊ីនដែលគ្មានទំព័រ web ផ្ទាល់ខ្លួន

បើអ្នកប្រើម៉ាស៊ីនមួយតែតាមរយៈ pi-web ផ្សេង អ្នកអាចបិទទំព័រ web របស់វា។ នេះហៅថារបៀប headless។ វានៅតែជា pi-web ដដែល៖ session, កាលវិភាគ និងការកំណត់ដំណើរការដូចមុន ប៉ុន្តែតែពី pi-web ដែលម៉ាស៊ីននេះត្រូវបានបន្ថែមទៅប៉ុណ្ណោះ។ អាសយដ្ឋានរបស់ម៉ាស៊ីននោះមិនបង្ហាញទំព័រ និងទម្រង់ចូលទេ។

សូមបន្ថែមម៉ាស៊ីននោះទៅ pi-web មេរបស់អ្នកជាមុនសិន ហើយពិនិត្យថាស្ថានភាពរបស់វាគឺ **រួចរាល់**។

**បើកវា។** លើម៉ាស៊ីនដែលមិនគួរមានទំព័រ៖

1. បន្ថែមបន្ទាត់នេះទៅ `~/.config/pi-web/env`៖

   ```
   PI_WEB_HEADLESS=1
   ```

2. ដំណើរការ `/pi-web restart` ក្នុង pi។ វាបញ្ឈប់ session ដែលកំពុងដំណើរការលើម៉ាស៊ីននោះ។

**បិទវា។** លុបបន្ទាត់នោះ រួចដំណើរការ `/pi-web restart` ម្តងទៀត។

បើអ្នកចាប់ផ្តើម pi-web ដោយដៃ សូមប្រើ `pi-web --headless` ជំនួសវិញ។ របៀប headless ត្រូវការ token៖ pi-web មិនចាប់ផ្តើមទេបើគ្មានវា។

> ពេលម៉ាស៊ីនមួយស្ថិតក្នុងរបៀប headless ហើយ pi-web មេរបស់អ្នកបិទ អ្នកមិនអាចចូលដល់ម៉ាស៊ីននោះពី browser បានទេ។ អ្នកនៅតែអាចប្រើ pi ក្នុង terminal របស់វា។

## ការជជែកក្នុង browser

បើកទំព័រ session ហើយប្រើប្រអប់សរសេរនៅខាងក្រោម ដើម្បីបន្ត session នោះតែម្តង។

- `Enter` ផ្ញើ, `Shift+Enter` បញ្ចូលបន្ទាត់ថ្មី
- បិទភ្ជាប់រូបភាពដោយផ្ទាល់ក្នុងប្រអប់សរសេរ ឬជ្រើសវាដោយប៊ូតុងភ្ជាប់
- កម្មវិធីជ្រើសម៉ូដែល និងកម្រិតនៃការគិតស្ថិតក្នុងរបារឧបករណ៍នៃប្រអប់សរសេរ — ការផ្លាស់ប្តូរអនុវត្តចំពោះ pi worker ខាងក្រោយភ្លាមៗ
- ពេល pi កំពុងធ្វើការ `Enter` ដាក់សារក្នុងជួររហូតដល់ការដំណើរការបញ្ចប់ ហើយ `Ctrl+Enter` (ឬ `⌘Enter`) តម្រង់ទិសចម្លើយបច្ចុប្បន្ន។ លើទូរសព្ទ សូមដាក់សារក្នុងជួរ ហើយចុចព្រួញលើជួររបស់វាដើម្បីតម្រង់ទិស។ ប៊ូតុងឈប់បោះបង់ការដំណើរការ
- វាយ `/` នៅដើមសារសម្រាប់ prompt template និង skill ឬ `@` នៅកន្លែងណាក៏បានសម្រាប់ path ឯកសារ ឬថត
- Session សកម្មនីមួយៗទទួលបាន worker `pi --mode rpc` ផ្ទាល់ខ្លួន ដូច្នេះ session ផ្សេងៗមិនរារាំងគ្នាទេ

## ចាប់ផ្តើមស្វ័យប្រវត្តិពេលចូលប្រព័ន្ធ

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

> ដើម្បីឱ្យ service ចាប់ផ្តើមពេល boot (មុនពេលចូលប្រព័ន្ធ) សូមប្រើ system service ជំនួសវិញ៖
> ចម្លង `init/pi-web.service` ទៅ `/etc/systemd/system/` ហើយប្រើ `sudo systemctl`។

### Windows

កម្មវិធីដំឡើងកំណត់វាដោយស្វ័យប្រវត្តិ ដោយមិនត្រូវការសិទ្ធិអ្នកគ្រប់គ្រង៖ ធាតុ
`pi-web` ក្រោម `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`
បើក `~/.config/pi-web/pi-web-start.vbs` ពេលចូលប្រព័ន្ធ ដែលចាប់ផ្តើម binary
ដោយលាក់ (គ្មានបង្អួច console) បន្ទាប់ពីផ្ទុក `~/.config/pi-web/env`
(`PI_WEB_TOKEN`, `PATH`, ...)។

ដើម្បីគ្រប់គ្រងវាដោយដៃ៖

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

គ្មានការត្រួតពិនិត្យ service លើ Windows ទេ៖ បើ pi-web គាំង វានៅបិទ
រហូតដល់ការចូលប្រព័ន្ធលើកក្រោយ (launchd/systemd ចាប់ផ្តើមវាឡើងវិញដោយស្វ័យប្រវត្តិលើ
ប្រព័ន្ធផ្សេងទៀត)។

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
