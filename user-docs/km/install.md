# ការដំឡើង និងការប្រើប្រាស់

## មុខងារ

### ការបញ្ជាពីចម្ងាយ

- បន្ត session ណាមួយពី browser ដោយភ្ជាប់អត្ថបទ ឬរូបភាព
- តម្រង់ទិសការឆ្លើយតបដែលកំពុងដំណើរការដោយសារបន្ថែម ឬដាក់សារក្នុងជួរដើម្បីផ្ញើពេលវាបញ្ចប់
- ផ្ទាំង `/` សម្រាប់ prompt template និង skill, ការបំពេញស្វ័យប្រវត្តិ `@` សម្រាប់ឯកសារ និងថតក្នុងគម្រោង
- ចាប់ផ្ដើម session ថ្មីស្រឡាងលើផ្លូវគម្រោងណាមួយ ដោយផ្ទាល់ពី web UI
- ប្ដូរ model និងជ្រើសកម្រិតនៃការគិតក្នុង browser តាម session នីមួយៗ
- ស្ថានភាព worker តាម session នីមួយៗ (ទំនេរ / កំពុងដំណើរការ / មានបញ្ហា) ព្រមទាំងការស្ដារឡើងវិញដោយស្វ័យប្រវត្តិពេលគាំង
- session ច្រើនដំណើរការស្របគ្នា — ចាប់ផ្ដើមការងារក្នុង session មួយ ហើយមើល session មួយទៀតបញ្ចេញលទ្ធផលផ្ទាល់
- កាលវិភាគដែលដំណើរការ prompt តាមពេលកំណត់ (`/schedules`) ដោយការដំណើរការនីមួយៗស្ថិតក្នុង session ថ្មី
- ការជជែកចំហៀង btw បែបអណ្ដែត សម្រាប់សំណួររហ័សនៅក្បែរ session
- ពិនិត្យ git diff ដែលមិនទាន់ commit, ផ្ដល់មតិលើបន្ទាត់ និងផ្ញើការពិនិត្យទៅ pi
- `PI_WEB_TOKEN` សម្រាប់ការបើកឱ្យចូលប្រើតាម LAN ដោយសុវត្ថិភាព — តម្រូវតាមលំនាំដើមសម្រាប់ការ bind ដែលមិនមែន loopback ដោយជាក់លាក់ណាមួយ

### ការអាន session

- រកមើល session តាមគម្រោង, ស្វែងរកតាមឈ្មោះ និងរុករកមែកធាងសារទាំងមូល
- ប្ដូរឈ្មោះ session និងទុកក្នុងប័ណ្ណសារ ឬលុប session ឬគម្រោងទាំងមូល ពីរបារចំហៀង
- ចំណងជើង session ដោយស្វ័យប្រវត្តិ
- ផ្ទាំង Artifacts សម្រាប់ឯកសារដែល agent បានសរសេរ និងប្លុកកូដធំៗ; កំណត់ចំណាំ និងចំណារពន្យល់ក្នុងរបារចំហៀងដដែល
- បច្ចុប្បន្នភាពផ្ទាល់បន្តបន្ទាប់ ខណៈ pi នៅកំពុងដំណើរការ (តាមរយៈ fsnotify; ភាពយឺតប្រហែលមិល្លីវិនាទី)
- របៀបតាមដានសម្រាប់មើលផ្នែកចុងក្រោយនៃ session សកម្ម
- តំណផ្ទាល់ទៅកាន់សារនីមួយៗ
- ការប្រើប្រាស់ token, ថ្លៃចំណាយ និង model តាម session នីមួយៗ
- ការជូនដំណឹងតាមសំឡេង, browser និង push (តាម HTTPS) ពេលការឆ្លើយតបរួចរាល់
- ទាញយក session ជា JSONL
- ចែករំលែក snapshot ឋិតិវន្តជា GitHub Gist សម្ងាត់
- ពាក្យបញ្ជា pi `/web`, `/remote`, `/refresh` និង `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) សម្រាប់បើក session, QR ពីចម្ងាយ, ធ្វើសមកាលកម្ម session និងគ្រប់គ្រង server ព្រមទាំង token របស់វា
- `/skill:pi-web` (`pi-web-ctl`) ដើម្បីឱ្យ session អាចបញ្ជា pi-web ដោយភាសាធម្មជាតិ៖ បង្កើត ប្ដូរឈ្មោះ និងផ្ញើសារទៅ session, បន្ថែមគម្រោង និងគ្រប់គ្រងកាលវិភាគ, scratchpad របស់គម្រោង និងការកំណត់

## តម្រូវការ

- [Go](https://go.dev) 1.25+ (សម្រាប់តែការ build ពីកូដប្រភពប៉ុណ្ណោះ)
- `pi` នៅលើ `PATH` របស់អ្នក សម្រាប់ការជជែក/ការប្ដូរ model ក្នុង browser
- ជាជម្រើស៖ `gh` សម្រាប់ការចែករំលែក
- លើ Windows៖ pi ត្រូវការ bash shell សម្រាប់ឧបករណ៍ shell របស់វា — [Git for Windows](https://git-scm.com/download/win) គឺគ្រប់គ្រាន់ (មើលឯកសារ Windows របស់ pi)

## ដំឡើង

### កញ្ចប់ Pi (ណែនាំ)

```bash
pi install npm:@ygncode/pi-web@beta
```

ពាក្យបញ្ជាតែមួយនេះ៖
- ដំឡើងកញ្ចប់ pi ពី npm ក្រោមថតកញ្ចប់របស់ pi
- ដំណើរការស្គ្រីប `postinstall` របស់កញ្ចប់ (`install.sh` ឬ `install.ps1` លើ Windows)
- ទាញយក binary pi-web ដែលត្រូវនឹងកំណែកញ្ចប់ និង platform របស់អ្នកពី GitHub Releases
- ដំឡើងវាទៅ `~/.pi/agent/bin/pi-web` (`pi-web.exe` លើ Windows)
- រៀបចំការចាប់ផ្ដើមស្វ័យប្រវត្តិពេលចូលប្រព័ន្ធ (launchd លើ macOS, systemd លើ Linux, launcher តាម Run-key លើ Windows)
- ចុះឈ្មោះពាក្យបញ្ជា pi `/web`, `/remote`, `/refresh` និង `/pi-web` (ដំណើរការ `/pi-web help` ដើម្បីមើលពាក្យបញ្ជារងរបស់វា រួមទាំង `token` និង `set-token`)

ការដាក់ចំណងជើង session ដោយស្វ័យប្រវត្តិមានស្រាប់ក្នុង pi-web (មិនមែនក្នុង extension ទេ) ហើយកំណត់រចនាសម្ព័ន្ធនៅទំព័រ `/settings`។ វាបើកតាមលំនាំដើម៖ pi-web ដាក់ឈ្មោះ session ដោយស្វ័យប្រវត្តិ ដោយប្រើវិធីសាស្ត្រផ្អែកលើពាក្យដែលមានស្រាប់ និងឥតគិតថ្លៃ (គ្មាន AI) ហើយដាក់ចំណងជើងឡើងវិញរាល់ពេលមានសារថ្មី។ អ្នកអាចប្ដូរទៅដាក់ចំណងជើងតែម្ដងក្នុងមួយ session និង/ឬជ្រើស model ដើម្បីសរសេរចំណងជើងឆ្លាតវៃជាងជំនួសវិធីសាស្ត្រនោះ។

លើ Linux ការចាប់ផ្ដើមស្វ័យប្រវត្តិត្រូវបានកំណត់ជាសេវា systemd របស់អ្នកប្រើនៅ `~/.config/systemd/user/pi-web.service`។ កម្មវិធីដំឡើងសរសេរ `ExecStart` របស់វាឡើងវិញទៅជាផ្លូវ binary ដែលបានដំឡើងពិតប្រាកដ។ ប្រសិនបើ Tailscale មាននៅពេលដំណើរការ pi-web នឹងផ្សព្វផ្សាយ server localhost តាម Tailscale Serve HTTPS។ ប្រសិនបើ systemd របស់អ្នកប្រើមិនមានទេ សូមដំណើរការវាដោយដៃតាម `~/.pi/agent/bin/pi-web -o`។

ដើម្បីដំឡើងសម្រាប់តែគម្រោងជាក់លាក់មួយ (ចែករំលែកជាមួយក្រុមរបស់អ្នកតាម `.pi/settings.json`)៖

```bash
pi install -l npm:@ygncode/pi-web@beta
```

បន្ទាប់មកចាប់ផ្ដើម pi ឡើងវិញ (ឬដំណើរការ `/reload`) ហើយប្រើ `/web`, `/pi-web`, `/remote`, `/refresh`។ គ្រប់គ្រង token ចូលប្រើរបស់អ្នកដោយ `/pi-web token` និង `/pi-web set-token`។

ប្រសិនបើ npm បញ្ឈប់ដោយ `ENOTEMPTY` ពេលប្ដូរឈ្មោះ `@ygncode/pi-web` សូមលុបថតបម្រុងទុកលាក់ចាស់ៗរបស់ npm ហើយដំឡើងឆានែល beta ឡើងវិញ៖

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### ការដំឡើងរហ័ស (មិនត្រូវការឧបករណ៍ build)

macOS / Linux៖

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell)៖

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

វាទាញយក binary pi-web ចុងក្រោយបំផុត, ដំឡើងវាទៅ `/usr/local/bin` (`~/.pi/agent/bin` លើ Windows) និងរៀបចំការចាប់ផ្ដើមស្វ័យប្រវត្តិពេលចូលប្រព័ន្ធ។ មិនត្រូវការ Go, Node ឬ pi ទេ។

### ទាញយក binary

binary ដែលបាន build រួចត្រូវបានភ្ជាប់ជាមួយ [GitHub Release](https://github.com/ygncode/pi-web/releases) នីមួយៗ។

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

bundle របស់ frontend ត្រូវបានបង្កប់ដោយ `web/assets_embed.go` ដូច្នេះ `go build` ត្រូវការឱ្យ
`web/dist` មានជាមុនសិន។ `make build` ធ្វើជំហានទាំងពីរតាមលំដាប់; ប្រសិនបើអ្នក build
ដោយដៃ សូមដំណើរការ `npm --prefix web install && npm --prefix web run build` មុន
`go build ./cmd/pi-web`។

### អភិវឌ្ឍក្បែរ instance ដែលបានដំឡើង

ទុកឱ្យ instance ដែលបានដំឡើងដំណើរការលើ port `31415` រួចចាប់ផ្ដើម checkout នៃកូដប្រភព
ក្នុងរបៀបអភិវឌ្ឍន៍៖

```bash
make dev
```

បើក `http://127.0.0.1:31416`។ `make dev` កំណត់បរិស្ថានអភិវឌ្ឍន៍ផ្ទៃក្នុង `PI_WEB_DEV=1`
ដូច្នេះ checkout នៃកូដប្រភពប្រើ session, ការកំណត់ និងទិន្នន័យ SQLite រួមជាមួយ instance ដែលបានដំឡើង
ខណៈរក្សាឯកសារ lock និងឯកសារស្ថានភាពពេលដំណើរការសម្រាប់ការអភិវឌ្ឍដាច់ដោយឡែក។
instance ធម្មតាដែលបានដំឡើង និងដែលបើកដោយដៃ
មិនមានការផ្លាស់ប្ដូរទេ ហើយរក្សាឥរិយាបថ instance តែមួយដូចដើម។

ដើម្បីការពារការងារស្វ័យប្រវត្តិស្ទួន របៀបអភិវឌ្ឍន៍មិនដំណើរការ
រង្វិលជុំកាលវិភាគ, កម្មវិធីបញ្ចេញជួរជជែក, ការដាក់ចំណងជើងស្វ័យប្រវត្តិ ឬការជូនដំណឹង push ទេ។ សំណើ
ផ្ទាល់ដែលធ្វើតាម UI អភិវឌ្ឍន៍នៅតែដំណើរការ។ កុំបញ្ជា
session ជជែកតែមួយពី instance ទាំងពីរក្នុងពេលតែមួយ; process នីមួយៗមានកម្មវិធីគ្រប់គ្រង RPC worker
ផ្ទាល់ខ្លួន។

`make dev` ត្រូវការ [Air](https://github.com/air-verse/air) សម្រាប់ Go hot reload៖

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` ជាយន្តការផ្ទៃក្នុងសម្រាប់ការអភិវឌ្ឍ មិនមែនជារបៀប instance ច្រើន
សម្រាប់ production ដែលមានការគាំទ្រទេ។

## លុបការដំឡើង

```bash
pi remove npm:@ygncode/pi-web@beta
```

វាដំណើរការស្គ្រីប `preuninstall` របស់កញ្ចប់ (`uninstall.sh` ឬ `uninstall.ps1`
លើ Windows) ដែលបញ្ឈប់ instance កំពុងដំណើរការ ហើយលុប៖

- binary pi-web (`~/.pi/agent/bin/pi-web` ឬ `/usr/local/bin/pi-web` សម្រាប់ការដំឡើងដាច់ដោយឡែក)
- ឯកសារកំណែ (`~/.pi/agent/pi-web-version`)
- ឯកសារស្ថានភាពពេលដំណើរការ (`~/.pi/agent/pi-web/pi-web-state.json`)
- ការកំណត់ការចាប់ផ្ដើមស្វ័យប្រវត្តិ (launchd plist លើ macOS, សេវា systemd របស់អ្នកប្រើលើ Linux, ធាតុ Run-key + ស្គ្រីប launcher លើ Windows)

ទិន្នន័យរបស់អ្នកត្រូវបានរក្សាទុក ដូច្នេះការដំឡើងឡើងវិញពេលក្រោយនឹងបន្តពីកន្លែងដែលអ្នកបានឈប់៖
`~/.pi/agent/pi-web.sqlite`, ឯកសារ session របស់អ្នកក្រោម `~/.pi/agent/sessions/`
និង `~/.config/pi-web/env` (រួមទាំង `PI_WEB_TOKEN`)។ លុបវាដោយដៃ ប្រសិនបើអ្នកចង់ចាប់ផ្ដើមថ្មីទាំងស្រុង។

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

តាមលំនាំដើម pi-web bind ទៅ `127.0.0.1`។ ប្រសិនបើ Tailscale កំពុងដំណើរការជាមួយ MagicDNS **ហើយ `PI_WEB_TOKEN` ត្រូវបានកំណត់** pi-web ក៏ដំណើរការ `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` និងបង្ហាញ URL HTTPS របស់ tailnet ផងដែរ។ បើគ្មាន token ទេ pi-web នៅតែលើ loopback ប៉ុណ្ណោះ ហើយរំលង Tailscale Serve ដូច្នេះឧបករណ៍ផ្សេងក្នុង tailnet មិនអាចចូលដល់ agent ដោយគ្មានការផ្ទៀងផ្ទាត់ទេ។ ការ bind ដែលមិនមែន loopback ដោយជាក់លាក់ណាមួយក៏តម្រូវឱ្យកំណត់ `PI_WEB_TOKEN` ដែរ; បញ្ជូន `--insecure` ដើម្បីរំលងតម្រូវការនេះសម្រាប់ការសាកល្បងក្នុងម៉ាស៊ីន។

## ការចូលប្រើពីចម្ងាយ

ទុកឱ្យ pi-web ស្ដាប់ក្នុងម៉ាស៊ីន រួចប្រើ URL HTTPS របស់ Tailscale ដែលបានបង្ហាញ ពីទូរស័ព្ទ ឬ laptop របស់អ្នកនៅលើ tailnet។

លើ macOS សូមដំឡើង និងបើក Tailscale តាមអន្តរកម្ម, អនុម័តប្រអប់សុំសិទ្ធិអ្នកគ្រប់គ្រង ហើយចូលគណនី។ បន្ទាប់មកដំណើរការ `/pi-web restart` រួច `/remote`។

លើ Linux សូមអនុញ្ញាតឱ្យអ្នកប្រើរបស់អ្នកគ្រប់គ្រង Tailscale មុនដំឡើង/ដំណើរការ pi-web បើមិនដូច្នេះទេ `tailscale serve` អាចត្រូវការ sudo ហើយការចាប់ផ្ដើមស្វ័យប្រវត្តិអាចបរាជ័យ៖

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> តាមលំនាំដើម pi-web បដិសេធមិន bind ទៅអាសយដ្ឋានដែលមិនមែន loopback ទេ លុះត្រាតែ `PI_WEB_TOKEN` ត្រូវបានកំណត់ — បើមិនដូច្នេះទេ អ្នកណាដែលអាចចូលដល់អាសយដ្ឋាននោះអាចមើល session និងផ្ញើការណែនាំទៅ pi បាន។ ដើម្បីរំលងការការពារនេះសម្រាប់ការសាកល្បងក្នុងបណ្ដាញមូលដ្ឋាន សូមបញ្ជូន `--insecure`។ **កុំប្រើ `--insecure` លើ Tailscale ឬអាសយដ្ឋានណាមួយដែលអាចចូលដល់ពីក្រៅម៉ាស៊ីនរបស់អ្នក។**
>
> client អាចបញ្ជូន token តាម header `Authorization: Bearer <token>`, header `X-Pi-Token` ឬម្ដងតាម `?token=<token>` (ឬប្រអប់ចូលប្រើ)។ ពេល token មកដល់តាម query string, pi-web កំណត់ cookie `pi_token` ហើយបញ្ជូនបន្តទៅ URL ដដែលដោយដក token ចេញ ដូច្នេះវាមិននៅសល់ក្នុងរបារអាសយដ្ឋាន ឬប្រវត្តិ browser ទេ។ គួរប្រើទម្រង់ header សម្រាប់ស្គ្រីប និងស្វ័យប្រវត្តិកម្ម។

## ប្រើម៉ាស៊ីនផ្សេងទៀតរបស់អ្នក

pi-web តែមួយអាចបង្ហាញ និងបន្ត session pi នៅលើម៉ាស៊ីនផ្សេងទៀតរបស់អ្នក ឧទាហរណ៍ កុំព្យូទ័រលើតុ និង server នៅផ្ទះ។ អ្នកបើក pi-web លើម៉ាស៊ីនមួយ ហើយវាភ្ជាប់ទៅម៉ាស៊ីនផ្សេងទៀតតាម Tailscale។ ម៉ាស៊ីននីមួយៗរក្សា session, repo, ឧបករណ៍ និងការចូលគណនី model ផ្ទាល់ខ្លួន។

> **សុវត្ថិភាព៖** អ្នកណាដែលអាចប្រើ pi-web នេះ អាចដំណើរការពាក្យបញ្ជាលើគ្រប់ម៉ាស៊ីនដែលអ្នកបន្ថែមទៅវា។ បន្ថែមតែម៉ាស៊ីនដែលអ្នកជាម្ចាស់, រក្សា token ទាំងពីរជាសម្ងាត់ ហើយបន្ថែមវាទៅ pi-web ដែលអ្នកទុកចិត្តស្មើនឹងម៉ាស៊ីនទាំងនោះផ្ទាល់។ ការចូលប្រើមានតែមួយទិស៖ ម៉ាស៊ីនដែលអ្នកបន្ថែមមិនអាចប្រើម៉ាស៊ីននេះបានទេ។

**លើម៉ាស៊ីននីមួយៗដែលអ្នកចង់បន្ថែម៖**

1. ដំឡើង pi ហើយចូលគណនីអ្នកផ្ដល់ model។
2. ដំឡើង Tailscale ហើយចូលរួម tailnet តែមួយ។
3. ដំឡើង pi-web។ វាត្រូវតែជាកំណែដែលមាន **Settings → Machines**។
4. រក URL របស់វាដោយ `/pi-web status` និង token របស់វាដោយ `/pi-web token` ដោយដំណើរការទាំងពីរពីក្នុង pi។ ប្រើ URL `remote:` ហើយមិនយក `?token=` និងអ្វីៗទាំងអស់បន្ទាប់ពីវា។ វាគួរមានទម្រង់ដូច `https://machine.tailnet.ts.net:31415`។

**លើម៉ាស៊ីនដែលអ្នកបើក pi-web៖**

1. ត្រូវប្រាកដថាវាមាន token ដែរ។ pi-web បដិសេធមិនបន្ថែមម៉ាស៊ីនទេ បើគ្មាន token។ ប្រសិនបើ `/pi-web token` បង្ហាញថាគ្មាន សូមកំណត់មួយដោយ `/pi-web set-token <token>` រួចដំណើរការ `/pi-web restart`។ ការចាប់ផ្ដើមឡើងវិញនឹងបញ្ឈប់ session ណាដែលកំពុងដំណើរការ។
2. បើក **Settings → Machines** ហើយជ្រើស **Add machine**។
3. បញ្ចូល URL Tailscale និង token របស់ម៉ាស៊ីនផ្សេងនោះ, ជ្រើស **Test connection** រួចរក្សាទុក។

ឥឡូវនេះ header មានប៊ូតុងដែលបង្ហាញឈ្មោះម៉ាស៊ីនបច្ចុប្បន្ន។ អ្វីៗទាំងអស់លើទំព័រជារបស់ម៉ាស៊ីននោះ៖ គម្រោង, session, ឯកសារ, git, កាលវិភាគ, កំណត់ចំណាំ, model និង MCP server។ រូបរាង, ពុម្ពអក្សរ, ភាសា និងសំឡេងរបស់អ្នកនៅដដែលលើម៉ាស៊ីនទាំងអស់។ អ្នកអាចបើកម៉ាស៊ីនផ្សេងគ្នាក្នុងផ្ទាំងផ្សេងគ្នា។ ដើម្បីបើកផ្ទាំង session ច្រើនក្នុងពេលតែមួយ សូមប្រើ URL HTTPS របស់ Tailscale៖ តាម `http://127.0.0.1` ផ្ទាំងទីបីអាចឈប់ផ្ទុក។

| ស្ថានភាព | អ្វីដែលត្រូវធ្វើ |
|---|---|
| រួចរាល់ | មិនបាច់ធ្វើអ្វីទេ |
| ក្រៅបណ្ដាញ | ពិនិត្យថាម៉ាស៊ីនបើក, បានភ្ជាប់ Tailscale និងកំពុងដំណើរការ pi-web |
| Token ត្រូវបានបដិសេធ | token របស់វាបានផ្លាស់ប្ដូរ។ កែសម្រួលម៉ាស៊ីន ហើយបញ្ចូល token ថ្មី |
| ត្រូវការធ្វើបច្ចុប្បន្នភាព pi-web | ធ្វើបច្ចុប្បន្នភាព pi-web លើម៉ាស៊ីននោះ |
| pi គ្មាន model ដែលអាចប្រើបាន | ចូលគណនីអ្នកផ្ដល់ model ក្នុង pi លើម៉ាស៊ីននោះ |

ការដកម៉ាស៊ីនចេញគ្រាន់តែយកវាចេញពីបញ្ជីប៉ុណ្ណោះ; session របស់វានៅកន្លែងដដែល។ ដើម្បីដកហូតសិទ្ធិចូលប្រើ ឧទាហរណ៍ បន្ទាប់ពីបាត់ laptop សូមប្ដូរ `PI_WEB_TOKEN` លើម៉ាស៊ីនដែលត្រូវបានបន្ថែមទៅវា រួចចាប់ផ្ដើម pi-web ឡើងវិញលើម៉ាស៊ីននីមួយៗទាំងនោះ។

token ដែលអ្នកបញ្ចូលត្រូវបានរក្សាទុកក្នុង `~/.pi/agent/pi-web/machines.json` ដែលមានតែអ្នកប្រើរបស់អ្នកប៉ុណ្ណោះអាចអានបាន។

## ការជជែកក្នុង Browser

បើកទំព័រ session ហើយប្រើប្រអប់សរសេរនៅខាងក្រោម ដើម្បីបន្ត session នោះផ្ទាល់។

- `Enter` ផ្ញើ, `Shift+Enter` បញ្ចូលបន្ទាត់ថ្មី
- បិទភ្ជាប់រូបភាពដោយផ្ទាល់ក្នុងប្រអប់សរសេរ ឬជ្រើសវាដោយប៊ូតុងភ្ជាប់
- ឧបករណ៍ជ្រើស model និងកម្រិតនៃការគិតស្ថិតក្នុងរបារឧបករណ៍នៃប្រអប់សរសេរ — ការផ្លាស់ប្ដូរអនុវត្តទៅ pi worker ខាងក្រោយភ្លាមៗ
- ពេល pi កំពុងធ្វើការ `Enter` ដាក់សារក្នុងជួររហូតដល់ការដំណើរការបញ្ចប់ ហើយ `Ctrl+Enter` (ឬ `⌘Enter`) តម្រង់ទិសការឆ្លើយតបបច្ចុប្បន្ន។ លើទូរស័ព្ទ សូមដាក់សារក្នុងជួរ ហើយចុចព្រួញលើជួរដេករបស់វាដើម្បីតម្រង់ទិស។ ប៊ូតុងឈប់បោះបង់ការដំណើរការ
- វាយ `/` នៅដើមសារសម្រាប់ prompt template និង skill ឬ `@` នៅកន្លែងណាក៏បានសម្រាប់ផ្លូវឯកសារ ឬថត
- session សកម្មនីមួយៗមាន worker `pi --mode rpc` ផ្ទាល់ខ្លួន ដូច្នេះ session ផ្សេងៗមិនរារាំងគ្នាទេ

## ការចែករំលែក Session

បើកម៉ឺនុយសកម្មភាព session លើទំព័រ session ហើយជ្រើស **Share** ដើម្បីបង្កើត GitHub Gist សម្ងាត់។

តម្រូវការ៖
- បានដំឡើង `gh`
- បានបញ្ចប់ `gh auth login`

ការចែករំលែកផ្ដល់មកវិញ៖
- URL របស់ gist សម្ងាត់
- URL មើលជាមុននៅ `https://pi.dev/session/#<gistId>`

gist ដែលបានចែករំលែកជា snapshot ហើយមិនធ្វើបច្ចុប្បន្នភាពផ្ទាល់ទេ។

## ចាប់ផ្ដើមស្វ័យប្រវត្តិពេលចូលប្រព័ន្ធ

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

> ដើម្បីឱ្យសេវាចាប់ផ្ដើមពេលបើកម៉ាស៊ីន (មុនចូលប្រព័ន្ធ) សូមប្រើសេវាប្រព័ន្ធជំនួសវិញ៖
> ចម្លង `init/pi-web.service` ទៅ `/etc/systemd/system/` ហើយប្រើ `sudo systemctl`។

### Windows

កម្មវិធីដំឡើងកំណត់រចនាសម្ព័ន្ធនេះដោយស្វ័យប្រវត្តិ ដោយមិនត្រូវការសិទ្ធិ admin៖ ធាតុ
`pi-web` ក្រោម `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`
បើក `~/.config/pi-web/pi-web-start.vbs` ពេលចូលប្រព័ន្ធ ដែលចាប់ផ្ដើម binary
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

គ្មានការត្រួតពិនិត្យសេវាលើ Windows ទេ៖ ប្រសិនបើ pi-web គាំង វានឹងនៅបិទ
រហូតដល់ការចូលប្រព័ន្ធលើកក្រោយ (launchd/systemd ចាប់ផ្ដើមវាឡើងវិញដោយស្វ័យប្រវត្តិលើ
platform ផ្សេងទៀត)។
