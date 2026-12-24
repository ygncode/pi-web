# ការដំឡើង និងការប្រើប្រាស់

## មុខងារ

### ការបញ្ជាពីចម្ងាយ

- បន្ត session ណាមួយពីកម្មវិធីរុករក ដោយភ្ជាប់អត្ថបទ ឬរូបភាព
- តម្រង់ទិសការឆ្លើយតបដែលកំពុងដំណើរការដោយសារបន្ថែម ឬដាក់សារក្នុងជួរដើម្បីផ្ញើនៅពេលវាបញ្ចប់
- ផ្ទាំង `/` សម្រាប់ពុម្ព prompt និង skill, ការបំពេញស្វ័យប្រវត្តិ `@` សម្រាប់ឯកសារ និងថតក្នុងគម្រោង
- ចាប់ផ្តើម session ថ្មីស្រឡាងលើផ្លូវគម្រោងណាមួយ ដោយផ្ទាល់ពី web UI
- ការប្តូរម៉ូដែល និងឧបករណ៍ជ្រើសរើសកម្រិតនៃការគិតក្នុងកម្មវិធីរុករក សម្រាប់ session នីមួយៗ
- ស្ថានភាព worker សម្រាប់ session នីមួយៗ (ទំនេរ / កំពុងដំណើរការ / មានកំហុស) ជាមួយការស្តារឡើងវិញដោយស្វ័យប្រវត្តិពេលគាំង
- session ច្រើនដំណើរការស្របគ្នា — ចាប់ផ្តើមការងារក្នុង session មួយ ហើយមើល session មួយទៀតផ្សាយផ្ទាល់
- កាលវិភាគដែលដំណើរការ prompt តាមពេលកំណត់ (`/schedules`) ដោយការដំណើរការនីមួយៗនៅក្នុង session ថ្មី
- ការជជែកចំហៀង btw អណ្តែត សម្រាប់សំណួររហ័សនៅក្បែរ session
- ពិនិត្យ git diff ដែលមិនទាន់ commit, បញ្ចេញមតិលើបន្ទាត់ និងផ្ញើការពិនិត្យទៅ pi
- `PI_WEB_TOKEN` សម្រាប់ការបើកឱ្យប្រើលើ LAN ដោយសុវត្ថិភាព — តម្រូវតាមលំនាំដើមសម្រាប់ការ bind ទៅអាសយដ្ឋានមិនមែន loopback ដែលបានកំណត់ច្បាស់លាស់

### ការអាន session

- រុករក session តាមគម្រោង ស្វែងរកតាមឈ្មោះ និងរុករកមែកធាងសារទាំងមូល
- ប្តូរឈ្មោះ session និងទុកក្នុងប័ណ្ណសារ ឬលុប session ឬគម្រោងទាំងមូល ពីរបារចំហៀង
- ចំណងជើង session ដោយស្វ័យប្រវត្តិ
- ផ្ទាំង Artifacts សម្រាប់ឯកសារដែល agent បានសរសេរ និងប្លុកកូដធំៗ; កំណត់ចំណាំ និងចំណារពន្យល់នៅក្នុងរបារចំហៀងតែមួយ
- ការធ្វើបច្ចុប្បន្នភាពបន្ថែមបន្តផ្ទាល់ ខណៈពេល pi នៅកំពុងដំណើរការ (តាមរយៈ fsnotify; ភាពយឺតយ៉ាវប្រហែលមិល្លីវិនាទី)
- របៀបតាមដាន សម្រាប់តាមមើល session ដែលសកម្ម
- តំណស៊ីជម្រៅទៅកាន់សារនីមួយៗ
- ការប្រើប្រាស់ token, ថ្លៃចំណាយ និងម៉ូដែល សម្រាប់ session នីមួយៗ
- ការជូនដំណឹងជាសំឡេង តាមកម្មវិធីរុករក និង (លើ HTTPS) push នៅពេលការឆ្លើយតបរួចរាល់
- ទាញយក session ជា JSONL
- ចែករំលែករូបថតសភាពឋិតិវន្តជា GitHub Gist សម្ងាត់
- ពាក្យបញ្ជា pi `/web`, `/remote`, `/refresh` និង `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) សម្រាប់បើក session, QR ពីចម្ងាយ, ការធ្វើសមកាលកម្ម session និងការគ្រប់គ្រងម៉ាស៊ីនមេព្រមទាំង token របស់វា
- `/skill:pi-web` (`pi-web-ctl`) ដើម្បីឱ្យ session អាចបញ្ជា pi-web ដោយភាសាធម្មជាតិ៖ បង្កើត ប្តូរឈ្មោះ និងផ្ញើសារទៅ session, បន្ថែមគម្រោង និងគ្រប់គ្រងកាលវិភាគ ក្រដាសព្រាងរបស់គម្រោង និងការកំណត់

## តម្រូវការ

- [Go](https://go.dev) 1.25+ (សម្រាប់តែការ build ពីកូដប្រភព)
- `pi` នៅលើ `PATH` របស់អ្នក សម្រាប់ការជជែក/ការប្តូរម៉ូដែលក្នុងកម្មវិធីរុករក
- ជម្រើស៖ `gh` សម្រាប់ការចែករំលែក
- លើ Windows៖ pi ត្រូវការ bash shell សម្រាប់ឧបករណ៍ shell របស់វា — [Git for Windows](https://git-scm.com/download/win) គឺគ្រប់គ្រាន់ (សូមមើលឯកសារ Windows របស់ pi)

## ដំឡើង

### កញ្ចប់ Pi (ណែនាំ)

```bash
pi install npm:@ygncode/pi-web@beta
```

ពាក្យបញ្ជាតែមួយនេះ៖
- ដំឡើងកញ្ចប់ pi ពី npm ក្រោមថតកញ្ចប់របស់ pi
- ដំណើរការស្គ្រីប `postinstall` របស់កញ្ចប់ (`install.sh` ឬ `install.ps1` លើ Windows)
- ទាញយក binary pi-web ដែលត្រូវនឹងកំណែកញ្ចប់ និងប្រព័ន្ធរបស់អ្នកពី GitHub Releases
- ដំឡើងវាទៅ `~/.pi/agent/bin/pi-web` (`pi-web.exe` លើ Windows)
- រៀបចំការចាប់ផ្តើមស្វ័យប្រវត្តិពេលចូលប្រព័ន្ធ (launchd លើ macOS, systemd លើ Linux, កម្មវិធីបើកដំណើរការតាម Run-key លើ Windows)
- ចុះឈ្មោះពាក្យបញ្ជា pi `/web`, `/remote`, `/refresh` និង `/pi-web` (ដំណើរការ `/pi-web help` ដើម្បីមើលពាក្យបញ្ជារងរបស់វា រួមទាំង `token` និង `set-token`)

ការដាក់ចំណងជើង session ដោយស្វ័យប្រវត្តិត្រូវបានបង្កើតភ្ជាប់ក្នុង pi-web (មិនមែនក្នុងផ្នែកបន្ថែមទេ) ហើយកំណត់រចនាសម្ព័ន្ធនៅលើទំព័រ `/settings`។ វាបើកតាមលំនាំដើម៖ pi-web ដាក់ឈ្មោះ session ដោយស្វ័យប្រវត្តិ ដោយប្រើវិធីសាស្ត្រវិភាគពាក្យដែលភ្ជាប់មកស្រាប់និងឥតគិតថ្លៃ (គ្មាន AI) ហើយដាក់ចំណងជើងឡើងវិញរាល់ពេលមានសារថ្មី។ អ្នកអាចប្តូរទៅដាក់ចំណងជើងតែម្តងក្នុងមួយ session និង/ឬជ្រើសរើសម៉ូដែលដើម្បីសរសេរចំណងជើងឆ្លាតវៃជាងមុនជំនួសវិធីសាស្ត្រនោះ។

លើ Linux ការចាប់ផ្តើមស្វ័យប្រវត្តិត្រូវបានកំណត់ជាសេវា systemd របស់អ្នកប្រើនៅ `~/.config/systemd/user/pi-web.service`។ កម្មវិធីដំឡើងសរសេរ `ExecStart` របស់វាឡើងវិញទៅជាផ្លូវ binary ដែលបានដំឡើងពិតប្រាកដ។ ប្រសិនបើ Tailscale មាននៅពេលដំណើរការ pi-web នឹងផ្សព្វផ្សាយម៉ាស៊ីនមេ localhost ដោយប្រើ Tailscale Serve HTTPS។ ប្រសិនបើ systemd របស់អ្នកប្រើមិនមានទេ សូមដំណើរការវាដោយដៃជាមួយ `~/.pi/agent/bin/pi-web -o`។

ដើម្បីដំឡើងសម្រាប់តែគម្រោងជាក់លាក់មួយ (ចែករំលែកជាមួយក្រុមរបស់អ្នកតាមរយៈ `.pi/settings.json`)៖

```bash
pi install -l npm:@ygncode/pi-web@beta
```

បន្ទាប់មកចាប់ផ្តើម pi ឡើងវិញ (ឬដំណើរការ `/reload`) ហើយប្រើ `/web`, `/pi-web`, `/remote`, `/refresh`។ គ្រប់គ្រង token ចូលប្រើរបស់អ្នកដោយ `/pi-web token` និង `/pi-web set-token`។

ប្រសិនបើ npm បញ្ឈប់ដោយ `ENOTEMPTY` ខណៈពេលប្តូរឈ្មោះ `@ygncode/pi-web` សូមលុបថតបម្រុងទុកលាក់ចាស់ៗរបស់ npm ហើយដំឡើងឆានែល beta ឡើងវិញ៖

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

វាទាញយក binary pi-web ចុងក្រោយបំផុត ដំឡើងវាទៅ `/usr/local/bin` (`~/.pi/agent/bin` លើ Windows) និងរៀបចំការចាប់ផ្តើមស្វ័យប្រវត្តិពេលចូលប្រព័ន្ធ។ មិនត្រូវការ Go, Node ឬ pi ទេ។

### ទាញយក binary

binary ដែលបាន build រួចជាស្រេចត្រូវបានភ្ជាប់ជាមួយ [GitHub Release](https://github.com/ygncode/pi-web/releases) នីមួយៗ។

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

bundle ផ្នែកខាងមុខត្រូវបានបង្កប់ដោយ `web/assets_embed.go` ដូច្នេះ `go build` ត្រូវការឱ្យ
`web/dist` មានជាមុនសិន។ `make build` ធ្វើជំហានទាំងពីរតាមលំដាប់; ប្រសិនបើអ្នក build
ដោយដៃ សូមដំណើរការ `npm --prefix web install && npm --prefix web run build` មុន
`go build ./cmd/pi-web`។

### អភិវឌ្ឍក្បែរ instance ដែលបានដំឡើង

ទុកឱ្យ instance ដែលបានដំឡើងដំណើរការលើច្រក `31415` បន្ទាប់មកចាប់ផ្តើមកូដប្រភពដែលបាន
checkout ក្នុងរបៀបអភិវឌ្ឍន៍៖

```bash
make dev
```

បើក `http://127.0.0.1:31416`។ `make dev` កំណត់អថេរបរិស្ថានអភិវឌ្ឍន៍ផ្ទៃក្នុង `PI_WEB_DEV=1`
ដូច្នេះកូដប្រភពដែលបាន checkout ប្រើ session ការកំណត់ និងទិន្នន័យ
SQLite រួមគ្នាជាមួយ instance ដែលបានដំឡើង ខណៈរក្សា lock ពេលដំណើរការ
និងឯកសារស្ថានភាពសម្រាប់ការអភិវឌ្ឍដាច់ដោយឡែក។ instance ធម្មតាដែលបានដំឡើង និងដែលបើកដោយដៃ
មិនផ្លាស់ប្តូរទេ ហើយរក្សាឥរិយាបថ instance តែមួយដើមដដែល។

ដើម្បីការពារការងារស្វ័យប្រវត្តិស្ទួន របៀបអភិវឌ្ឍន៍មិនដំណើរការ
រង្វិលជុំកាលវិភាគ ការបញ្ចេញជួរសារជជែក ការដាក់ចំណងជើងស្វ័យប្រវត្តិ ឬការជូនដំណឹង push ទេ។ សំណើ
ផ្ទាល់ដែលធ្វើតាម UI អភិវឌ្ឍន៍នៅតែដំណើរការ។ កុំបញ្ជា session
ជជែកតែមួយពី instance ទាំងពីរក្នុងពេលតែមួយ; ដំណើរការនីមួយៗមានកម្មវិធីគ្រប់គ្រង worker RPC
ផ្ទាល់ខ្លួន។

`make dev` ត្រូវការ [Air](https://github.com/air-verse/air) សម្រាប់ Go hot reload៖

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` គឺជាយន្តការផ្ទៃក្នុងសម្រាប់ការអភិវឌ្ឍ មិនមែនជារបៀប instance ច្រើន
សម្រាប់ production ដែលត្រូវបានគាំទ្រទេ។

## លុបការដំឡើង

```bash
pi remove npm:@ygncode/pi-web@beta
```

វាដំណើរការស្គ្រីប `preuninstall` របស់កញ្ចប់ (`uninstall.sh` ឬ `uninstall.ps1`
លើ Windows) ដែលបញ្ឈប់ instance កំពុងដំណើរការ និងលុប៖

- binary pi-web (`~/.pi/agent/bin/pi-web` ឬ `/usr/local/bin/pi-web` សម្រាប់ការដំឡើងដាច់ដោយឡែក)
- ឯកសារកំណែ (`~/.pi/agent/pi-web-version`)
- ឯកសារស្ថានភាពពេលដំណើរការ (`~/.pi/agent/pi-web/pi-web-state.json`)
- ការកំណត់ចាប់ផ្តើមស្វ័យប្រវត្តិ (plist របស់ launchd លើ macOS, សេវា systemd របស់អ្នកប្រើលើ Linux, ធាតុ Run-key + ស្គ្រីបបើកដំណើរការលើ Windows)

ទិន្នន័យរបស់អ្នកត្រូវបានរក្សាទុក ដើម្បីឱ្យការដំឡើងឡើងវិញនៅពេលក្រោយបន្តពីកន្លែងដែលអ្នកបានឈប់៖
`~/.pi/agent/pi-web.sqlite`, ឯកសារ session របស់អ្នកក្រោម `~/.pi/agent/sessions/`
និង `~/.config/pi-web/env` (រួមទាំង `PI_WEB_TOKEN`)។ សូមលុបវាដោយដៃ ប្រសិនបើអ្នកចង់ចាប់ផ្តើមថ្មីទាំងស្រុង។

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

តាមលំនាំដើម pi-web bind ទៅ `127.0.0.1`។ ប្រសិនបើ Tailscale កំពុងដំណើរការជាមួយ MagicDNS **ហើយ `PI_WEB_TOKEN` ត្រូវបានកំណត់** pi-web ក៏ដំណើរការ `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` និងបង្ហាញ URL HTTPS របស់ tailnet ផងដែរ។ បើគ្មាន token ទេ pi-web នៅតែលើ loopback ប៉ុណ្ណោះ ហើយរំលង Tailscale Serve ដូច្នេះឧបករណ៍ផ្សេងក្នុង tailnet មិនអាចចូលដល់ agent ដោយគ្មានការផ្ទៀងផ្ទាត់បានទេ។ ការ bind ទៅអាសយដ្ឋានមិនមែន loopback ដែលបានកំណត់ច្បាស់លាស់ ក៏តម្រូវឱ្យកំណត់ `PI_WEB_TOKEN` ដែរ; សូមប្រើ `--insecure` ដើម្បីរំលងលក្ខខណ្ឌនេះសម្រាប់ការសាកល្បងក្នុងមូលដ្ឋាន។

## ការចូលប្រើពីចម្ងាយ

ទុកឱ្យ pi-web ស្តាប់ក្នុងមូលដ្ឋាន បន្ទាប់មកប្រើ URL HTTPS របស់ Tailscale ដែលបានបង្ហាញ ពីទូរសព្ទ ឬកុំព្យូទ័រយួរដៃរបស់អ្នកនៅលើ tailnet។

លើ macOS សូមដំឡើង និងបើក Tailscale ដោយផ្ទាល់ អនុម័តសំណើសិទ្ធិអ្នកគ្រប់គ្រង ហើយចូលគណនី។ បន្ទាប់មកដំណើរការ `/pi-web restart` រួចតាមដោយ `/remote`។

លើ Linux សូមអនុញ្ញាតឱ្យអ្នកប្រើរបស់អ្នកគ្រប់គ្រង Tailscale មុនពេលដំឡើង/ដំណើរការ pi-web បើមិនដូច្នោះទេ `tailscale serve` អាចត្រូវការ sudo ហើយការចាប់ផ្តើមស្វ័យប្រវត្តិអាចបរាជ័យ៖

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> តាមលំនាំដើម pi-web បដិសេធមិន bind ទៅអាសយដ្ឋានមិនមែន loopback ទេ លុះត្រាតែ `PI_WEB_TOKEN` ត្រូវបានកំណត់ — បើមិនដូច្នោះទេ អ្នកណាក៏ដោយដែលអាចចូលដល់អាសយដ្ឋាននោះ អាចមើល session និងផ្ញើការណែនាំទៅ pi បាន។ ដើម្បីរំលងការការពារនេះសម្រាប់ការសាកល្បងលើបណ្តាញមូលដ្ឋាន សូមប្រើ `--insecure`។ **កុំប្រើ `--insecure` លើ Tailscale ឬអាសយដ្ឋានណាមួយដែលអាចចូលដល់ពីខាងក្រៅម៉ាស៊ីនរបស់អ្នក។**
>
> កម្មវិធីភ្ញៀវអាចផ្ញើ token តាមរយៈ header `Authorization: Bearer <token>`, header `X-Pi-Token` ឬម្តងតាមរយៈ `?token=<token>` (ឬប្រអប់ចូលប្រើ)។ នៅពេល token មកតាម query string នោះ pi-web កំណត់ cookie `pi_token` ហើយបញ្ជូនបន្តទៅ URL ដដែលដោយដក token ចេញ ដូច្នេះវាមិននៅសល់ក្នុងរបារអាសយដ្ឋាន ឬប្រវត្តិកម្មវិធីរុករកទេ។ សម្រាប់ស្គ្រីប និងស្វ័យប្រវត្តិកម្ម គួរប្រើទម្រង់ header។

## ការជជែកក្នុងកម្មវិធីរុករក

បើកទំព័រ session ហើយប្រើប្រអប់សរសេរនៅខាងក្រោមដើម្បីបន្ត session នោះផ្ទាល់។

- `Enter` ផ្ញើ, `Shift+Enter` បញ្ចូលបន្ទាត់ថ្មី
- បិទភ្ជាប់រូបភាពដោយផ្ទាល់ក្នុងប្រអប់សរសេរ ឬជ្រើសរើសវាដោយប៊ូតុងភ្ជាប់
- ឧបករណ៍ជ្រើសរើសម៉ូដែល និងកម្រិតនៃការគិតស្ថិតនៅក្នុងរបារឧបករណ៍នៃប្រអប់សរសេរ — ការផ្លាស់ប្តូរអនុវត្តភ្លាមៗលើ worker pi ដែលនៅខាងក្រោយ
- ខណៈពេល pi កំពុងធ្វើការ `Enter` ដាក់សារក្នុងជួររហូតដល់ការដំណើរការបញ្ចប់ ហើយ `Ctrl+Enter` (ឬ `⌘Enter`) តម្រង់ទិសការឆ្លើយតបបច្ចុប្បន្ន។ លើទូរសព្ទ សូមដាក់សារក្នុងជួរ ហើយចុចព្រួញនៅលើជួរដេករបស់វាដើម្បីតម្រង់ទិស។ ប៊ូតុងបញ្ឈប់បោះបង់ការដំណើរការ
- វាយ `/` នៅដើមសារសម្រាប់ពុម្ព prompt និង skill ឬ `@` នៅកន្លែងណាក៏បានសម្រាប់ផ្លូវឯកសារ ឬថត
- session សកម្មនីមួយៗមាន worker `pi --mode rpc` ផ្ទាល់ខ្លួន ដូច្នេះ session ផ្សេងៗមិនរារាំងគ្នាទេ

## ការចែករំលែក session

បើកម៉ឺនុយសកម្មភាព session នៅលើទំព័រ session ហើយជ្រើសរើស **ចែករំលែក** ដើម្បីបង្កើត GitHub Gist សម្ងាត់។

តម្រូវការ៖
- បានដំឡើង `gh`
- បានបញ្ចប់ `gh auth login`

ការចែករំលែកផ្តល់មកវិញ៖
- URL របស់ gist សម្ងាត់
- URL មើលជាមុននៅ `https://pi.dev/session/#<gistId>`

gist ដែលបានចែករំលែកគឺជារូបថតសភាព ហើយមិនធ្វើបច្ចុប្បន្នភាពផ្ទាល់ទេ។

## ការចាប់ផ្តើមស្វ័យប្រវត្តិពេលចូលប្រព័ន្ធ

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

> ដើម្បីឱ្យសេវាចាប់ផ្តើមពេលបើកម៉ាស៊ីន (មុនពេលចូលប្រព័ន្ធ) សូមប្រើសេវាប្រព័ន្ធជំនួសវិញ៖
> ចម្លង `init/pi-web.service` ទៅ `/etc/systemd/system/` ហើយប្រើ `sudo systemctl`។

### Windows

កម្មវិធីដំឡើងកំណត់រចនាសម្ព័ន្ធនេះដោយស្វ័យប្រវត្តិ ដោយមិនត្រូវការសិទ្ធិអ្នកគ្រប់គ្រង៖ ធាតុ
`pi-web` ក្រោម `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`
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

មិនមានការត្រួតពិនិត្យសេវាលើ Windows ទេ៖ ប្រសិនបើ pi-web គាំង វានៅតែឈប់
រហូតដល់ការចូលប្រព័ន្ធលើកក្រោយ (launchd/systemd ចាប់ផ្តើមវាឡើងវិញដោយស្វ័យប្រវត្តិលើប្រព័ន្ធ
ផ្សេងទៀត)។
