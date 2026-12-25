# ការដំឡើង និងការប្រើប្រាស់

## មុខងារ

### ការបញ្ជាពីចម្ងាយ

- បន្តសេសសិនណាមួយពីកម្មវិធីរុករក ដោយភ្ជាប់អត្ថបទ ឬរូបភាព
- តម្រង់ទិសចម្លើយដែលកំពុងដំណើរការដោយសារបន្ត ឬដាក់សារក្នុងជួរដើម្បីផ្ញើនៅពេលវាបញ្ចប់
- ផ្ទាំង `/` សម្រាប់គំរូ prompt និង skills ព្រមទាំងការបំពេញស្វ័យប្រវត្តិ `@` សម្រាប់ឯកសារ និងថតក្នុងគម្រោង
- ចាប់ផ្តើមសេសសិនថ្មីស្រឡាងលើផ្លូវគម្រោងណាមួយ ដោយផ្ទាល់ពី web UI
- ការប្តូរម៉ូដែល និងឧបករណ៍ជ្រើសកម្រិតនៃការគិតក្នុងកម្មវិធីរុករក សម្រាប់សេសសិននីមួយៗ
- ស្ថានភាព worker សម្រាប់សេសសិននីមួយៗ (ទំនេរ / កំពុងដំណើរការ / កំហុស) ជាមួយការស្តារឡើងវិញដោយស្វ័យប្រវត្តិពេលគាំង
- សេសសិនច្រើនដំណើរការស្របគ្នា — ចាប់ផ្តើមការងារក្នុងសេសសិនមួយ ហើយមើលសេសសិនមួយទៀតផ្សាយលទ្ធផល
- កាលវិភាគដែលដំណើរការ prompt តាមពេលកំណត់ (`/schedules`) ដោយការដំណើរការនីមួយៗស្ថិតក្នុងសេសសិនថ្មី
- ការជជែកចំហៀង btw អណ្តែត សម្រាប់សំណួររហ័សនៅក្បែរសេសសិន
- ពិនិត្យ git diff ដែលមិនទាន់ commit បញ្ចេញមតិលើបន្ទាត់ ហើយផ្ញើការពិនិត្យទៅ pi
- `PI_WEB_TOKEN` សម្រាប់ការបើកឱ្យចូលប្រើតាម LAN ដោយសុវត្ថិភាព — តម្រូវតាមលំនាំដើមសម្រាប់ការ bind ទៅអាសយដ្ឋានមិនមែន loopback ដែលបានបញ្ជាក់ច្បាស់លាស់

### ការអានសេសសិន

- រុករកសេសសិនតាមគម្រោង ស្វែងរកតាមឈ្មោះ និងផ្លាស់ទីក្នុងមែកធាងសារពេញលេញ
- ប្តូរឈ្មោះសេសសិន និងទុកក្នុងប័ណ្ណសារ ឬលុបសេសសិន ឬគម្រោងទាំងមូល ពីរបារចំហៀង
- ចំណងជើងសេសសិនស្វ័យប្រវត្តិ
- ផ្ទាំង Artifacts សម្រាប់ឯកសារដែលភ្នាក់ងារបានសរសេរ និងប្លុកកូដធំៗ ព្រមទាំងកំណត់ចំណាំ និងចំណារពន្យល់ក្នុងរបារចំហៀងដដែល
- ការធ្វើបច្ចុប្បន្នភាពបន្ថែមបន្តផ្ទាល់ ខណៈពេល pi នៅកំពុងដំណើរការ (តាមរយៈ fsnotify; ភាពយឺតប្រហែលមិល្លីវិនាទី)
- របៀបតាមដាន សម្រាប់មើលបន្តសេសសិនសកម្ម
- តំណផ្ទាល់ទៅកាន់សារនីមួយៗ
- ការប្រើប្រាស់ token ថ្លៃចំណាយ និងម៉ូដែល សម្រាប់សេសសិននីមួយៗ
- ការជូនដំណឹងជាសំឡេង តាមកម្មវិធីរុករក និង (លើ HTTPS) push នៅពេលចម្លើយរួចរាល់
- ទាញយកសេសសិនជា JSONL
- ពាក្យបញ្ជា pi `/web`, `/remote`, `/refresh` និង `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) សម្រាប់បើកសេសសិន, QR ពីចម្ងាយ, ការធ្វើសមកាលកម្មសេសសិន និងការគ្រប់គ្រងម៉ាស៊ីនមេព្រមទាំង token របស់វា
- `/skill:pi-web` (`pi-web-ctl`) ដើម្បីឱ្យសេសសិនអាចបញ្ជា pi-web ដោយភាសាធម្មជាតិ៖ បង្កើត ប្តូរឈ្មោះ និងផ្ញើសារទៅសេសសិន បន្ថែមគម្រោង និងគ្រប់គ្រងកាលវិភាគ ក្រដាសព្រាងរបស់គម្រោង និងការកំណត់

## តម្រូវការ

- [Go](https://go.dev) 1.25+ (សម្រាប់តែការ build ពីកូដប្រភព)
- `pi` នៅក្នុង `PATH` របស់អ្នក សម្រាប់ការជជែក/ការប្តូរម៉ូដែលក្នុងកម្មវិធីរុករក
- ជាជម្រើស៖ `gh` ដើម្បីបង្ហាញ និងបើក pull request
- លើ Windows៖ pi ត្រូវការ bash shell សម្រាប់ឧបករណ៍ shell របស់វា — [Git for Windows](https://git-scm.com/download/win) គឺគ្រប់គ្រាន់ហើយ (សូមមើលឯកសារ Windows របស់ pi)

## ដំឡើង

### កញ្ចប់ pi (ណែនាំ)

```bash
pi install npm:@ygncode/pi-web@beta
```

ពាក្យបញ្ជាតែមួយនេះ៖
- ដំឡើងកញ្ចប់ npm របស់ pi នៅក្រោមថតកញ្ចប់របស់ pi
- ដំណើរការស្គ្រីប `postinstall` របស់កញ្ចប់ (`install.sh` ឬ `install.ps1` លើ Windows)
- ទាញយក binary របស់ pi-web ដែលត្រូវនឹងកំណែកញ្ចប់ និងប្រព័ន្ធរបស់អ្នកពី GitHub Releases
- ដំឡើងវាទៅ `~/.pi/agent/bin/pi-web` (`pi-web.exe` លើ Windows)
- រៀបចំការចាប់ផ្តើមស្វ័យប្រវត្តិពេលចូលប្រព័ន្ធ (launchd លើ macOS, systemd លើ Linux, កម្មវិធីចាប់ផ្តើម Run-key លើ Windows)
- ចុះឈ្មោះពាក្យបញ្ជា pi `/web`, `/remote`, `/refresh` និង `/pi-web` (ដំណើរការ `/pi-web help` ដើម្បីមើលពាក្យបញ្ជារងរបស់វា រួមទាំង `token` និង `set-token`)

ការដាក់ចំណងជើងសេសសិនស្វ័យប្រវត្តិត្រូវបានបញ្ចូលស្រាប់ក្នុង pi-web (មិនមែនក្នុងផ្នែកបន្ថែមទេ) ហើយកំណត់រចនាសម្ព័ន្ធនៅលើទំព័រ `/settings`។ វាបើកតាមលំនាំដើម៖ pi-web ដាក់ឈ្មោះសេសសិនដោយស្វ័យប្រវត្តិ ដោយប្រើវិធីសាស្ត្រវិភាគពាក្យដែលមានស្រាប់ និងឥតគិតថ្លៃ (គ្មាន AI) ហើយដាក់ចំណងជើងឡើងវិញរាល់ពេលមានសារថ្មី។ អ្នកអាចប្តូរទៅការដាក់ចំណងជើងម្តងក្នុងមួយសេសសិន និង/ឬជ្រើសម៉ូដែលមួយដើម្បីសរសេរចំណងជើងឆ្លាតវៃជាងមុនជំនួសវិធីសាស្ត្រនោះ។

លើ Linux ការចាប់ផ្តើមស្វ័យប្រវត្តិត្រូវបានកំណត់ជាសេវា systemd របស់អ្នកប្រើនៅ `~/.config/systemd/user/pi-web.service`។ កម្មវិធីដំឡើងសរសេរ `ExecStart` របស់វាឡើងវិញទៅជាផ្លូវ binary ដែលបានដំឡើងពិតប្រាកដ។ ប្រសិនបើ Tailscale អាចប្រើបាននៅពេលដំណើរការ pi-web នឹងផ្សព្វផ្សាយម៉ាស៊ីនមេ localhost តាមរយៈ Tailscale Serve HTTPS។ ប្រសិនបើ systemd របស់អ្នកប្រើមិនអាចប្រើបាន សូមដំណើរការវាដោយដៃជាមួយ `~/.pi/agent/bin/pi-web -o`។

ដើម្បីដំឡើងសម្រាប់តែគម្រោងជាក់លាក់មួយ (ចែករំលែកជាមួយក្រុមរបស់អ្នកតាមរយៈ `.pi/settings.json`)៖

```bash
pi install -l npm:@ygncode/pi-web@beta
```

បន្ទាប់មកចាប់ផ្តើម pi ឡើងវិញ (ឬដំណើរការ `/reload`) ហើយប្រើ `/web`, `/pi-web`, `/remote`, `/refresh`។ គ្រប់គ្រង token ចូលប្រើរបស់អ្នកដោយ `/pi-web token` និង `/pi-web set-token`។

ប្រសិនបើ npm បោះបង់ដោយមាន `ENOTEMPTY` ខណៈពេលប្តូរឈ្មោះ `@ygncode/pi-web` សូមលុបថតបម្រុងទុកលាក់ចាស់ៗរបស់ npm ហើយដំឡើងឆានែល beta ឡើងវិញ៖

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### ការដំឡើងរហ័ស (មិនត្រូវការឧបករណ៍ build ទេ)

macOS / Linux៖

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell)៖

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

វាទាញយក binary ចុងក្រោយបំផុតរបស់ pi-web ដំឡើងវាទៅ `/usr/local/bin` (`~/.pi/agent/bin` លើ Windows) និងរៀបចំការចាប់ផ្តើមស្វ័យប្រវត្តិពេលចូលប្រព័ន្ធ។ មិនតម្រូវឱ្យមាន Go, Node ឬ pi ទេ។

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

កញ្ចប់ frontend ត្រូវបានបង្កប់ដោយ `web/assets_embed.go` ដូច្នេះ `go build` ត្រូវការឱ្យមាន
`web/dist` ជាមុនសិន។ `make build` ធ្វើជំហានទាំងពីរតាមលំដាប់ ប្រសិនបើអ្នក build
ដោយដៃ សូមដំណើរការ `npm --prefix web install && npm --prefix web run build` មុន
`go build ./cmd/pi-web`។

### អភិវឌ្ឍទន្ទឹមនឹងកម្មវិធីដែលបានដំឡើង

ទុកឱ្យកម្មវិធីដែលបានដំឡើងដំណើរការនៅលើច្រក `31415` បន្ទាប់មកចាប់ផ្តើម
កូដប្រភពដែលបាន checkout ក្នុងរបៀបអភិវឌ្ឍន៍៖

```bash
make dev
```

បើក `http://127.0.0.1:31416`។ `make dev` កំណត់បរិស្ថានអភិវឌ្ឍន៍ផ្ទៃក្នុង `PI_WEB_DEV=1`
ដូច្នេះកូដប្រភពដែលបាន checkout ប្រើសេសសិន ការកំណត់ និង
ទិន្នន័យ SQLite រួមជាមួយកម្មវិធីដែលបានដំឡើង ខណៈពេលរក្សា runtime lock
និងឯកសារស្ថានភាពសម្រាប់ការអភិវឌ្ឍន៍ដាច់ដោយឡែក។ កម្មវិធីដែលបានដំឡើងធម្មតា និងដែលបើកដោយដៃ
មិនមានការផ្លាស់ប្តូរទេ ហើយរក្សាឥរិយាបថដើមដែលដំណើរការតែមួយ instance។

ដើម្បីទប់ស្កាត់ការងារស្វ័យប្រវត្តិស្ទួន របៀបអភិវឌ្ឍន៍មិនដំណើរការ
រង្វិលជុំកាលវិភាគ ការបញ្ចេញជួរសារជជែក ការដាក់ចំណងជើងស្វ័យប្រវត្តិ ឬការជូនដំណឹង push ទេ។ សំណើផ្ទាល់
ដែលធ្វើតាមរយៈ UI អភិវឌ្ឍន៍នៅតែដំណើរការ។ កុំបញ្ជា
សេសសិនជជែកដដែលពី instance ទាំងពីរក្នុងពេលតែមួយ ព្រោះដំណើរការនីមួយៗមានកម្មវិធីគ្រប់គ្រង RPC worker
ផ្ទាល់ខ្លួន។

`make dev` ត្រូវការ [Air](https://github.com/air-verse/air) សម្រាប់ hot reload របស់ Go៖

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` គឺជាយន្តការផ្ទៃក្នុងសម្រាប់ការអភិវឌ្ឍន៍ មិនមែនជារបៀប
ច្រើន instance ដែលគាំទ្រសម្រាប់ការប្រើប្រាស់ជាក់ស្តែងទេ។

## លុបការដំឡើង

```bash
pi remove npm:@ygncode/pi-web@beta
```

វាដំណើរការស្គ្រីប `preuninstall` របស់កញ្ចប់ (`uninstall.sh` ឬ `uninstall.ps1`
លើ Windows) ដែលបញ្ឈប់ instance ដែលកំពុងដំណើរការ និងលុប៖

- binary របស់ pi-web (`~/.pi/agent/bin/pi-web` ឬ `/usr/local/bin/pi-web` សម្រាប់ការដំឡើងដាច់ដោយឡែក)
- ឯកសារកំណែ (`~/.pi/agent/pi-web-version`)
- ឯកសារស្ថានភាពពេលដំណើរការ (`~/.pi/agent/pi-web/pi-web-state.json`)
- ការកំណត់ចាប់ផ្តើមស្វ័យប្រវត្តិ (launchd plist លើ macOS, សេវា systemd របស់អ្នកប្រើលើ Linux, ធាតុ Run-key + ស្គ្រីបចាប់ផ្តើមលើ Windows)

ទិន្នន័យរបស់អ្នកត្រូវបានរក្សាទុក ដើម្បីឱ្យការដំឡើងឡើងវិញនៅពេលក្រោយបន្តពីកន្លែងដែលអ្នកបានឈប់៖
`~/.pi/agent/pi-web.sqlite` ឯកសារសេសសិនរបស់អ្នកនៅក្រោម `~/.pi/agent/sessions/`
និង `~/.config/pi-web/env` (រួមទាំង `PI_WEB_TOKEN`)។ លុបវាដោយដៃ ប្រសិនបើអ្នកចង់ចាប់ផ្តើមថ្មីទាំងស្រុង។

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

តាមលំនាំដើម pi-web bind ទៅ `127.0.0.1`។ ប្រសិនបើ Tailscale កំពុងដំណើរការជាមួយ MagicDNS **ហើយ `PI_WEB_TOKEN` ត្រូវបានកំណត់** pi-web ក៏ដំណើរការ `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` និងបង្ហាញ URL HTTPS របស់ tailnet ផងដែរ។ បើគ្មាន token ទេ pi-web នៅតែប្រើបានតាម loopback ប៉ុណ្ណោះ ហើយរំលង Tailscale Serve ដូច្នេះឧបករណ៍ផ្សេងក្នុង tailnet មិនអាចចូលដល់ភ្នាក់ងារដោយគ្មានការផ្ទៀងផ្ទាត់បានទេ។ ការ bind ទៅអាសយដ្ឋានមិនមែន loopback ដែលបានបញ្ជាក់ច្បាស់លាស់ក៏តម្រូវឱ្យកំណត់ `PI_WEB_TOKEN` ដែរ។ ប្រើ `--insecure` ដើម្បីរំលងតម្រូវការនេះសម្រាប់ការសាកល្បងក្នុងបណ្តាញមូលដ្ឋាន។

## ការចូលប្រើពីចម្ងាយ

ទុកឱ្យ pi-web ស្តាប់ក្នុងម៉ាស៊ីនមូលដ្ឋាន បន្ទាប់មកប្រើ URL HTTPS របស់ Tailscale ដែលបានបង្ហាញ ពីទូរសព្ទ ឬកុំព្យូទ័រយួរដៃរបស់អ្នកក្នុង tailnet។

លើ macOS សូមដំឡើង និងបើក Tailscale ដោយផ្ទាល់ អនុញ្ញាតប្រអប់សុំសិទ្ធិអ្នកគ្រប់គ្រង ហើយចូលគណនី។ បន្ទាប់មកដំណើរការ `/pi-web restart` រួច `/remote`។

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

> តាមលំនាំដើម pi-web បដិសេធមិន bind ទៅអាសយដ្ឋានមិនមែន loopback ទេ លុះត្រាតែ `PI_WEB_TOKEN` ត្រូវបានកំណត់ — បើមិនដូច្នេះទេ អ្នកណាដែលអាចចូលដល់អាសយដ្ឋាននោះអាចមើលសេសសិន និងផ្ញើការណែនាំទៅ pi បាន។ ដើម្បីរំលងការការពារនេះសម្រាប់ការសាកល្បងក្នុងបណ្តាញមូលដ្ឋាន សូមប្រើ `--insecure`។ **កុំប្រើ `--insecure` លើ Tailscale ឬអាសយដ្ឋានណាដែលអាចចូលដល់ពីក្រៅម៉ាស៊ីនរបស់អ្នក។**
>
> កម្មវិធីភ្ញៀវអាចបញ្ជូន token តាមរយៈ header `Authorization: Bearer <token>`, header `X-Pi-Token` ឬម្តងតាមរយៈ `?token=<token>` (ឬប្រអប់ចូល)។ នៅពេល token មកតាម query string pi-web កំណត់ cookie `pi_token` ហើយបញ្ជូនបន្តទៅ URL ដដែលដោយដក token ចេញ ដូច្នេះវាមិននៅសល់ក្នុងរបារអាសយដ្ឋាន ឬប្រវត្តិកម្មវិធីរុករកទេ។ គួរប្រើទម្រង់ header សម្រាប់ស្គ្រីប និងស្វ័យប្រវត្តិកម្ម។

## ប្រើម៉ាស៊ីនផ្សេងទៀតរបស់អ្នក

pi-web តែមួយអាចបង្ហាញ និងបន្តសេសសិន pi នៅលើម៉ាស៊ីនផ្សេងទៀតរបស់អ្នក ឧទាហរណ៍ កុំព្យូទ័រលើតុ និងម៉ាស៊ីនមេនៅផ្ទះ។ អ្នកបើក pi-web លើម៉ាស៊ីនមួយ ហើយវាភ្ជាប់ទៅម៉ាស៊ីនផ្សេងទៀតតាម Tailscale។ ម៉ាស៊ីននីមួយៗរក្សាសេសសិន repo ឧបករណ៍ និងការចូលគណនីម៉ូដែលផ្ទាល់ខ្លួន។

> **សុវត្ថិភាព៖** អ្នកណាដែលអាចប្រើ pi-web នេះ អាចដំណើរការពាក្យបញ្ជាលើគ្រប់ម៉ាស៊ីនដែលអ្នកបន្ថែមទៅវា។ បន្ថែមតែម៉ាស៊ីនដែលអ្នកជាម្ចាស់ រក្សា token ទាំងពីរជាការសម្ងាត់ ហើយបន្ថែមវាទៅ pi-web ដែលអ្នកទុកចិត្តស្មើនឹងម៉ាស៊ីនទាំងនោះ។ ការចូលប្រើគឺមានតែមួយទិស៖ ម៉ាស៊ីនដែលអ្នកបន្ថែមមិនអាចប្រើម៉ាស៊ីននេះបានទេ។

**លើម៉ាស៊ីននីមួយៗដែលអ្នកចង់បន្ថែម៖**

1. ដំឡើង pi ហើយចូលគណនីអ្នកផ្តល់ម៉ូដែល។
2. ដំឡើង Tailscale ហើយចូលរួម tailnet ដដែល។
3. ដំឡើង pi-web។ វាត្រូវតែជាកំណែដែលមាន **ការកំណត់ → ម៉ាស៊ីន**។
4. រក URL របស់វាដោយ `/pi-web status` និង token របស់វាដោយ `/pi-web token` ទាំងពីរពីក្នុង pi។ ប្រើ URL `remote:` ហើយកុំយក `?token=` និងអ្វីៗទាំងអស់ដែលនៅបន្ទាប់ពីវា។ វាគួរមានទម្រង់ដូច `https://machine.tailnet.ts.net:31415`។

**លើម៉ាស៊ីនដែលអ្នកបើក pi-web៖**

1. ត្រូវប្រាកដថាវាមាន token ដែរ។ pi-web បដិសេធមិនបន្ថែមម៉ាស៊ីនទេបើគ្មាន token។ ប្រសិនបើ `/pi-web token` មិនបង្ហាញ token ណាមួយ សូមកំណត់មួយដោយ `/pi-web set-token <token>` បន្ទាប់មកដំណើរការ `/pi-web restart`។ ការចាប់ផ្តើមឡើងវិញនឹងបញ្ឈប់សេសសិនដែលកំពុងដំណើរការ។
2. បើក **ការកំណត់ → ម៉ាស៊ីន** ហើយជ្រើស **បន្ថែមម៉ាស៊ីន**។
3. បញ្ចូល URL Tailscale និង token របស់ម៉ាស៊ីនផ្សេងនោះ ជ្រើស **សាកល្បងការតភ្ជាប់** រួចរក្សាទុក។

ឥឡូវនេះផ្នែកក្បាលទំព័រមានប៊ូតុងដែលមានឈ្មោះម៉ាស៊ីនបច្ចុប្បន្ន។ អ្វីៗទាំងអស់លើទំព័រជារបស់ម៉ាស៊ីននោះ៖ គម្រោង សេសសិន ឯកសារ git កាលវិភាគ កំណត់ចំណាំ ម៉ូដែល និងម៉ាស៊ីនមេ MCP។ រូបរាង ពុម្ពអក្សរ ភាសា និងសំឡេងរបស់អ្នកនៅដដែលលើម៉ាស៊ីនទាំងអស់។ អ្នកអាចបើកម៉ាស៊ីនផ្សេងៗគ្នាក្នុងផ្ទាំងផ្សេងៗគ្នា។ ដើម្បីបើកផ្ទាំងសេសសិនច្រើនក្នុងពេលតែមួយ សូមប្រើ URL HTTPS របស់ Tailscale៖ តាម `http://127.0.0.1` ផ្ទាំងទីបីអាចឈប់ផ្ទុក។

| ស្ថានភាព | អ្វីដែលត្រូវធ្វើ |
|---|---|
| រួចរាល់ | មិនបាច់ធ្វើអ្វីទេ |
| ក្រៅបណ្តាញ | ពិនិត្យថាម៉ាស៊ីនបើក ភ្ជាប់ទៅ Tailscale និងកំពុងដំណើរការ pi-web |
| Token ត្រូវបានបដិសេធ | Token របស់វាបានផ្លាស់ប្តូរ។ កែសម្រួលម៉ាស៊ីន ហើយបញ្ចូល token ថ្មី |
| ត្រូវធ្វើបច្ចុប្បន្នភាព pi-web | ធ្វើបច្ចុប្បន្នភាព pi-web លើម៉ាស៊ីននោះ |
| pi គ្មានម៉ូដែលដែលអាចប្រើបាន | ចូលគណនីអ្នកផ្តល់ម៉ូដែលក្នុង pi លើម៉ាស៊ីននោះ |

ការដកម៉ាស៊ីនចេញគ្រាន់តែយកវាចេញពីបញ្ជីប៉ុណ្ណោះ សេសសិនរបស់វានៅកន្លែងដដែល។ ដើម្បីដកហូតសិទ្ធិចូលប្រើ ឧទាហរណ៍ បន្ទាប់ពីបាត់កុំព្យូទ័រយួរដៃ សូមប្តូរ `PI_WEB_TOKEN` លើម៉ាស៊ីនដែលត្រូវបានបន្ថែមទៅវា បន្ទាប់មកចាប់ផ្តើម pi-web ឡើងវិញលើម៉ាស៊ីននីមួយៗទាំងនោះ។

Token ដែលអ្នកបញ្ចូលត្រូវបានរក្សាទុកក្នុង `~/.pi/agent/pi-web/machines.json` ដែលអាចអានបានតែដោយអ្នកប្រើរបស់អ្នកប៉ុណ្ណោះ។

## ការជជែកក្នុងកម្មវិធីរុករក

បើកទំព័រសេសសិន ហើយប្រើប្រអប់សរសេរនៅខាងក្រោមដើម្បីបន្តសេសសិននោះដដែល។

- `Enter` ផ្ញើ, `Shift+Enter` បញ្ចូលបន្ទាត់ថ្មី
- បិទភ្ជាប់រូបភាពដោយផ្ទាល់ក្នុងប្រអប់សរសេរ ឬជ្រើសវាដោយប៊ូតុងភ្ជាប់
- ឧបករណ៍ជ្រើសម៉ូដែល និងឧបករណ៍ជ្រើសកម្រិតនៃការគិតស្ថិតក្នុងរបារឧបករណ៍នៃប្រអប់សរសេរ — ការផ្លាស់ប្តូរអនុវត្តទៅ pi worker ខាងក្រោយភ្លាមៗ
- ខណៈពេល pi កំពុងធ្វើការ `Enter` ដាក់សារក្នុងជួររហូតដល់ការដំណើរការបញ្ចប់ ហើយ `Ctrl+Enter` (ឬ `⌘Enter`) តម្រង់ទិសចម្លើយបច្ចុប្បន្ន។ លើទូរសព្ទ សូមដាក់សារក្នុងជួរ ហើយចុចព្រួញលើជួរដេករបស់វាដើម្បីតម្រង់ទិស។ ប៊ូតុងបញ្ឈប់បោះបង់ការដំណើរការ
- វាយ `/` នៅដើមសារសម្រាប់គំរូ prompt និង skills ឬ `@` នៅកន្លែងណាក៏បានសម្រាប់ផ្លូវឯកសារ ឬថត
- សេសសិនសកម្មនីមួយៗមាន worker `pi --mode rpc` ផ្ទាល់ខ្លួន ដូច្នេះសេសសិនផ្សេងៗគ្នាមិនរារាំងគ្នាទេ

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

> ដើម្បីឱ្យសេវាចាប់ផ្តើមនៅពេលបើកម៉ាស៊ីន (មុនពេលចូលប្រព័ន្ធ) សូមប្រើសេវាប្រព័ន្ធជំនួសវិញ៖
> ចម្លង `init/pi-web.service` ទៅ `/etc/systemd/system/` ហើយប្រើ `sudo systemctl`។

### Windows

កម្មវិធីដំឡើងកំណត់រចនាសម្ព័ន្ធនេះដោយស្វ័យប្រវត្តិ ដោយមិនត្រូវការសិទ្ធិអ្នកគ្រប់គ្រង៖ ធាតុ
`pi-web` នៅក្រោម `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`
បើកដំណើរការ `~/.config/pi-web/pi-web-start.vbs` ពេលចូលប្រព័ន្ធ ដែលចាប់ផ្តើម binary
ដោយលាក់ (គ្មានបង្អួចកុងសូល) បន្ទាប់ពីផ្ទុក `~/.config/pi-web/env`
(`PI_WEB_TOKEN`, `PATH`, ...)។

ដើម្បីគ្រប់គ្រងវាដោយដៃ៖

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

មិនមានការត្រួតពិនិត្យសេវាលើ Windows ទេ៖ ប្រសិនបើ pi-web គាំង វានឹងនៅឈប់
រហូតដល់ការចូលប្រព័ន្ធលើកក្រោយ (launchd/systemd ចាប់ផ្តើមវាឡើងវិញដោយស្វ័យប្រវត្តិលើប្រព័ន្ធ
ផ្សេងទៀត)។
