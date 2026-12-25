# ការដំឡើង និងការប្រើប្រាស់

## មុខងារ

### ការបញ្ជាពីចម្ងាយ

- បន្ត session ណាមួយពី browser ដោយភ្ជាប់អត្ថបទ ឬរូបភាព
- តម្រង់ទិសការឆ្លើយតបដែលកំពុងដំណើរការដោយសារបន្ថែម ឬដាក់សារក្នុងជួរដើម្បីផ្ញើនៅពេលវាបញ្ចប់
- ផ្ទាំង `/` សម្រាប់ prompt template និង skill ព្រមទាំងការបំពេញស្វ័យប្រវត្តិ `@` សម្រាប់ឯកសារ និងថតក្នុងគម្រោង
- ចាប់ផ្តើម session ថ្មីស្រឡាងលើ path គម្រោងណាមួយ ដោយផ្ទាល់ពី web UI
- ការប្តូរម៉ូដែលក្នុង browser និងឧបករណ៍ជ្រើសកម្រិតនៃការគិត សម្រាប់ session នីមួយៗ
- ស្ថានភាព worker សម្រាប់ session នីមួយៗ (ទំនេរ / កំពុងដំណើរការ / មានកំហុស) ជាមួយការស្តារឡើងវិញដោយស្វ័យប្រវត្តិពេលគាំង
- session ច្រើនដំណើរការស្របគ្នា — ចាប់ផ្តើមការងារក្នុង session មួយ ហើយមើល session មួយទៀតផ្សាយលទ្ធផលបន្តផ្ទាល់
- កាលវិភាគដែលដំណើរការ prompt តាមពេលកំណត់ (`/schedules`) ដោយការដំណើរការនីមួយៗស្ថិតក្នុង session ថ្មី
- ការជជែកចំហៀង btw បែបអណ្តែត សម្រាប់សំណួររហ័សនៅក្បែរ session
- ពិនិត្យ git diff ដែលមិនទាន់ commit បញ្ចេញមតិលើបន្ទាត់ ហើយផ្ញើការពិនិត្យទៅ pi
- `PI_WEB_TOKEN` សម្រាប់ការបើកឱ្យប្រើលើ LAN ដោយសុវត្ថិភាព — តម្រូវជាលំនាំដើមសម្រាប់ការ bind ទៅអាសយដ្ឋានមិនមែន loopback ណាមួយដែលបានបញ្ជាក់ច្បាស់លាស់

### ការអាន session

- រកមើល session តាមគម្រោង ស្វែងរកតាមឈ្មោះ និងរុករកមែកធាងសារទាំងមូល
- ប្តូរឈ្មោះ session និងទុកក្នុងប័ណ្ណសារ ឬលុប session ឬគម្រោងទាំងមូល ពីរបារចំហៀង
- ចំណងជើង session ដោយស្វ័យប្រវត្តិ
- ផ្ទាំង Artifacts សម្រាប់ឯកសារដែល agent បានសរសេរ និងប្លុកកូដធំៗ ព្រមទាំងកំណត់ចំណាំ និងចំណារពន្យល់ក្នុងរបារចំហៀងតែមួយ
- ការធ្វើបច្ចុប្បន្នភាពបន្តបន្ទាប់ផ្ទាល់ ខណៈ pi នៅតែដំណើរការ (តាមរយៈ fsnotify; ភាពយឺតយ៉ាវប្រហែល ms)
- របៀបតាមដាន សម្រាប់តាមមើល session ដែលសកម្ម
- តំណផ្ទាល់ទៅកាន់សារនីមួយៗ
- ការប្រើប្រាស់ token ថ្លៃចំណាយ និងម៉ូដែល សម្រាប់ session នីមួយៗ
- ការជូនដំណឹងដោយសំឡេង តាម browser និង push (តាម HTTPS) នៅពេលការឆ្លើយតបរួចរាល់
- ទាញយក session ជា JSONL
- ពាក្យបញ្ជា pi `/web`, `/remote`, `/refresh` និង `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) សម្រាប់បើក session, QR ពីចម្ងាយ, ការធ្វើសមកាលកម្ម session និងការគ្រប់គ្រង server ព្រមទាំង token របស់វា
- `/skill:pi-web` (`pi-web-ctl`) ដើម្បីឱ្យ session អាចបញ្ជា pi-web ជាភាសាធម្មជាតិ៖ បង្កើត ប្តូរឈ្មោះ និងផ្ញើសារទៅ session បន្ថែមគម្រោង និងគ្រប់គ្រងកាលវិភាគ scratchpad របស់គម្រោង និងការកំណត់

## តម្រូវការ

- [Go](https://go.dev) 1.25+ (សម្រាប់តែការ build ពី source)
- `pi` នៅលើ `PATH` របស់អ្នក សម្រាប់ការជជែក/ការប្តូរម៉ូដែលក្នុង browser
- ជាជម្រើស៖ `gh` ដើម្បីបង្ហាញ និងបើក pull request
- នៅលើ Windows៖ pi ត្រូវការ bash shell សម្រាប់ឧបករណ៍ shell របស់វា — [Git for Windows](https://git-scm.com/download/win) គឺគ្រប់គ្រាន់ហើយ (សូមមើលឯកសារ Windows របស់ pi)

## ដំឡើង

### កញ្ចប់ pi (ណែនាំ)

```bash
pi install npm:@ygncode/pi-web@beta
```

ពាក្យបញ្ជាតែមួយនេះ៖
- ដំឡើងកញ្ចប់ pi ពី npm នៅក្រោមថតកញ្ចប់របស់ pi
- ដំណើរការស្គ្រីប `postinstall` របស់កញ្ចប់ (`install.sh` ឬ `install.ps1` នៅលើ Windows)
- ទាញយក binary pi-web ដែលត្រូវនឹងកំណែកញ្ចប់ និងប្រព័ន្ធរបស់អ្នកពី GitHub Releases
- ដំឡើងវាទៅ `~/.pi/agent/bin/pi-web` (`pi-web.exe` នៅលើ Windows)
- រៀបចំការចាប់ផ្តើមស្វ័យប្រវត្តិពេលចូលប្រព័ន្ធ (launchd នៅលើ macOS, systemd នៅលើ Linux, កម្មវិធីបើកដំណើរការតាម Run-key នៅលើ Windows)
- ចុះឈ្មោះពាក្យបញ្ជា pi `/web`, `/remote`, `/refresh` និង `/pi-web` (ដំណើរការ `/pi-web help` ដើម្បីមើលពាក្យបញ្ជារងរបស់វា រួមទាំង `token` និង `set-token`)

ការដាក់ចំណងជើង session ដោយស្វ័យប្រវត្តិត្រូវបានបង្កប់ក្នុង pi-web (មិនមែនក្នុង extension ទេ) ហើយកំណត់រចនាសម្ព័ន្ធនៅលើទំព័រ `/settings`។ វាបើកជាលំនាំដើម៖ pi-web ដាក់ឈ្មោះ session ដោយស្វ័យប្រវត្តិ ដោយប្រើវិធីសាស្ត្រប៉ាន់ស្មានតាមពាក្យដែលភ្ជាប់មកជាមួយដោយឥតគិតថ្លៃ (គ្មាន AI) ហើយដាក់ចំណងជើងឡើងវិញរាល់ពេលមានសារថ្មី។ អ្នកអាចប្តូរទៅការដាក់ចំណងជើងម្តងក្នុងមួយ session និង/ឬជ្រើសម៉ូដែលមួយដើម្បីសរសេរចំណងជើងឆ្លាតជាងមុនជំនួសវិធីសាស្ត្រប៉ាន់ស្មាននោះ។

នៅលើ Linux ការចាប់ផ្តើមស្វ័យប្រវត្តិត្រូវបានកំណត់ជាសេវា systemd របស់អ្នកប្រើនៅ `~/.config/systemd/user/pi-web.service`។ កម្មវិធីដំឡើងសរសេរ `ExecStart` របស់វាឡើងវិញទៅជា path ពិតប្រាកដនៃ binary ដែលបានដំឡើង។ ប្រសិនបើ Tailscale អាចប្រើបាននៅពេលដំណើរការ pi-web នឹងផ្សព្វផ្សាយ server localhost តាមរយៈ Tailscale Serve HTTPS។ ប្រសិនបើ systemd របស់អ្នកប្រើមិនអាចប្រើបាន សូមដំណើរការវាដោយដៃជាមួយ `~/.pi/agent/bin/pi-web -o`។

ដើម្បីដំឡើងសម្រាប់តែគម្រោងជាក់លាក់មួយ (ចែករំលែកជាមួយក្រុមរបស់អ្នកតាមរយៈ `.pi/settings.json`)៖

```bash
pi install -l npm:@ygncode/pi-web@beta
```

បន្ទាប់មកចាប់ផ្តើម pi ឡើងវិញ (ឬដំណើរការ `/reload`) ហើយប្រើ `/web`, `/pi-web`, `/remote`, `/refresh`។ គ្រប់គ្រង token ចូលប្រើរបស់អ្នកដោយ `/pi-web token` និង `/pi-web set-token`។

ប្រសិនបើ npm បោះបង់ដោយកំហុស `ENOTEMPTY` ពេលកំពុងប្តូរឈ្មោះ `@ygncode/pi-web` សូមលុបថតបម្រុងទុកដែលលាក់ និងហួសសម័យរបស់ npm ចេញ ហើយដំឡើងឆានែល beta ឡើងវិញ៖

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### ដំឡើងរហ័ស (មិនត្រូវការឧបករណ៍ build ទេ)

macOS / Linux៖

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell)៖

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

វាទាញយក binary pi-web ចុងក្រោយបំផុត ដំឡើងវាទៅ `/usr/local/bin` (`~/.pi/agent/bin` នៅលើ Windows) និងរៀបចំការចាប់ផ្តើមស្វ័យប្រវត្តិពេលចូលប្រព័ន្ធ។ មិនត្រូវការ Go, Node ឬ pi ទេ។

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

### Build ពី source

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build   # builds the Vite bundle, then embeds it into the Go binary

# optional: put it on PATH
cp pi-web ~/.pi/agent/bin/
```

bundle របស់ frontend ត្រូវបានបង្កប់ដោយ `web/assets_embed.go` ដូច្នេះ `go build` ត្រូវការឱ្យ
`web/dist` មានជាមុនសិន។ `make build` ធ្វើជំហានទាំងពីរតាមលំដាប់។ ប្រសិនបើអ្នក build
ដោយដៃ សូមដំណើរការ `npm --prefix web install && npm --prefix web run build` មុន
`go build ./cmd/pi-web`។

### អភិវឌ្ឍទន្ទឹមនឹង instance ដែលបានដំឡើង

ទុកឱ្យ instance ដែលបានដំឡើងដំណើរការនៅលើ port `31415` បន្ទាប់មកចាប់ផ្តើម source
checkout ក្នុងរបៀបអភិវឌ្ឍន៍៖

```bash
make dev
```

បើក `http://127.0.0.1:31416`។ `make dev` កំណត់អថេរបរិស្ថានអភិវឌ្ឍន៍ផ្ទៃក្នុង `PI_WEB_DEV=1`
ដូច្នេះ source checkout ប្រើ session ការកំណត់ និងទិន្នន័យ
SQLite រួមគ្នាជាមួយ instance ដែលបានដំឡើង ខណៈរក្សា runtime lock និងឯកសារស្ថានភាព
សម្រាប់ការអភិវឌ្ឍដាច់ដោយឡែក។ instance ធម្មតាដែលបានដំឡើង និងដែលបើកដំណើរការដោយដៃ
មិនមានការផ្លាស់ប្តូរទេ ហើយរក្សាឥរិយាបថ instance តែមួយដូចដើម។

ដើម្បីទប់ស្កាត់ការងារស្វ័យប្រវត្តិស្ទួនគ្នា របៀបអភិវឌ្ឍន៍មិនដំណើរការ
រង្វិលជុំកាលវិភាគ កម្មវិធីបញ្ចេញជួរជជែក ការដាក់ចំណងជើងស្វ័យប្រវត្តិ ឬការជូនដំណឹង push ទេ។ សំណើ
ផ្ទាល់ដែលធ្វើតាម UI អភិវឌ្ឍន៍នៅតែដំណើរការ។ កុំបញ្ជា
session ជជែកតែមួយពី instance ទាំងពីរក្នុងពេលតែមួយ ព្រោះ process នីមួយៗមានកម្មវិធីគ្រប់គ្រង RPC worker
ផ្ទាល់ខ្លួន។

`make dev` ត្រូវការ [Air](https://github.com/air-verse/air) សម្រាប់ Go hot reload៖

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` គឺជាផ្នែកផ្ទៃក្នុងនៃឧបករណ៍អភិវឌ្ឍន៍ មិនមែនជារបៀប instance ច្រើន
ដែលគាំទ្រសម្រាប់ production ទេ។

## លុបការដំឡើង

```bash
pi remove npm:@ygncode/pi-web@beta
```

វាដំណើរការស្គ្រីប `preuninstall` របស់កញ្ចប់ (`uninstall.sh` ឬ `uninstall.ps1`
នៅលើ Windows) ដែលបញ្ឈប់ instance កំពុងដំណើរការ ហើយលុប៖

- binary pi-web (`~/.pi/agent/bin/pi-web` ឬ `/usr/local/bin/pi-web` សម្រាប់ការដំឡើងដាច់ដោយឡែក)
- ឯកសារកំណែ (`~/.pi/agent/pi-web-version`)
- ឯកសារស្ថានភាពពេលដំណើរការ (`~/.pi/agent/pi-web/pi-web-state.json`)
- ការកំណត់រចនាសម្ព័ន្ធចាប់ផ្តើមស្វ័យប្រវត្តិ (launchd plist នៅលើ macOS, សេវា systemd របស់អ្នកប្រើនៅលើ Linux, ធាតុ Run-key + ស្គ្រីបបើកដំណើរការនៅលើ Windows)

ទិន្នន័យរបស់អ្នកត្រូវបានរក្សាទុក ដូច្នេះការដំឡើងឡើងវិញនៅពេលក្រោយនឹងបន្តពីកន្លែងដែលអ្នកបានឈប់៖
`~/.pi/agent/pi-web.sqlite` ឯកសារ session របស់អ្នកនៅក្រោម `~/.pi/agent/sessions/`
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

តាមលំនាំដើម pi-web bind ទៅ `127.0.0.1`។ ប្រសិនបើ Tailscale កំពុងដំណើរការជាមួយ MagicDNS **ហើយ `PI_WEB_TOKEN` ត្រូវបានកំណត់** នោះ pi-web ក៏ដំណើរការ `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` និងបង្ហាញ URL HTTPS របស់ tailnet ផងដែរ។ បើគ្មាន token ទេ pi-web នៅតែលើ loopback ប៉ុណ្ណោះ ហើយរំលង Tailscale Serve ដូច្នេះឧបករណ៍ផ្សេងក្នុង tailnet មិនអាចចូលទៅដល់ agent ដោយគ្មានការផ្ទៀងផ្ទាត់ទេ។ ការ bind ទៅអាសយដ្ឋានមិនមែន loopback ណាមួយដែលបានបញ្ជាក់ច្បាស់លាស់ក៏តម្រូវឱ្យកំណត់ `PI_WEB_TOKEN` ដែរ។ សូមបញ្ជូន `--insecure` ដើម្បីរំលងតម្រូវការនេះសម្រាប់ការសាកល្បងក្នុងបណ្តាញមូលដ្ឋាន។

## ការចូលប្រើពីចម្ងាយ

ទុកឱ្យ pi-web ស្តាប់នៅក្នុងម៉ាស៊ីនមូលដ្ឋាន បន្ទាប់មកប្រើ URL HTTPS របស់ Tailscale ដែលបានបង្ហាញ ពីទូរសព្ទ ឬកុំព្យូទ័រយួរដៃរបស់អ្នកក្នុង tailnet។

នៅលើ macOS សូមដំឡើង និងបើក Tailscale ដោយផ្ទាល់ អនុម័តសំណើសិទ្ធិអ្នកគ្រប់គ្រង រួចចូលគណនី។ បន្ទាប់មកដំណើរការ `/pi-web restart` ហើយបន្តដោយ `/remote`។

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

> តាមលំនាំដើម pi-web បដិសេធមិន bind ទៅអាសយដ្ឋានមិនមែន loopback ទេ លុះត្រាតែ `PI_WEB_TOKEN` ត្រូវបានកំណត់ — បើមិនដូច្នេះទេ អ្នកណាក៏ដោយដែលអាចចូលដល់អាសយដ្ឋាននោះ អាចមើល session និងផ្ញើការណែនាំទៅ pi បាន។ ដើម្បីរំលងការការពារនេះសម្រាប់ការសាកល្បងក្នុងបណ្តាញមូលដ្ឋាន សូមបញ្ជូន `--insecure`។ **កុំប្រើ `--insecure` លើ Tailscale ឬអាសយដ្ឋានណាមួយដែលអាចចូលដល់ពីក្រៅម៉ាស៊ីនរបស់អ្នក។**
>
> client អាចបញ្ជូន token តាម header `Authorization: Bearer <token>`, header `X-Pi-Token` ឬម្តងតាម `?token=<token>` (ឬផ្ទាំងចូលប្រើ)។ នៅពេល token មកដល់តាម query string pi-web កំណត់ cookie `pi_token` ហើយបញ្ជូនបន្តទៅ URL ដដែលដោយដក token ចេញ ដូច្នេះវាមិននៅសល់ក្នុងរបារអាសយដ្ឋាន ឬប្រវត្តិ browser ទេ។ គួរប្រើទម្រង់ header សម្រាប់ស្គ្រីប និងស្វ័យប្រវត្តិកម្ម។

## ប្រើម៉ាស៊ីនផ្សេងទៀតរបស់អ្នក

pi-web តែមួយអាចបង្ហាញ និងបន្ត session pi នៅលើម៉ាស៊ីនផ្សេងទៀតរបស់អ្នក ឧទាហរណ៍ កុំព្យូទ័រលើតុ និង server នៅផ្ទះ។ អ្នកបើក pi-web នៅលើម៉ាស៊ីនមួយ ហើយវាភ្ជាប់ទៅម៉ាស៊ីនផ្សេងទៀតតាម Tailscale។ ម៉ាស៊ីននីមួយៗរក្សា session, repo, ឧបករណ៍ និងការចូលគណនីម៉ូដែលផ្ទាល់ខ្លួន។

> **សុវត្ថិភាព៖** អ្នកណាក៏ដោយដែលអាចប្រើ pi-web នេះ អាចដំណើរការពាក្យបញ្ជាលើគ្រប់ម៉ាស៊ីនដែលអ្នកបន្ថែមទៅវា។ សូមបន្ថែមតែម៉ាស៊ីនដែលអ្នកជាម្ចាស់ រក្សា token ទាំងពីរជាការសម្ងាត់ ហើយបន្ថែមវាទៅ pi-web ដែលអ្នកទុកចិត្តស្មើនឹងម៉ាស៊ីនទាំងនោះដែរ។ ការចូលប្រើគឺមានទិសដៅតែមួយ៖ ម៉ាស៊ីនដែលអ្នកបន្ថែមមិនអាចប្រើម៉ាស៊ីននេះបានទេ។

**នៅលើម៉ាស៊ីននីមួយៗដែលអ្នកចង់បន្ថែម៖**

1. ដំឡើង pi ហើយចូលគណនីអ្នកផ្តល់ម៉ូដែលមួយ។
2. ដំឡើង Tailscale ហើយចូលរួម tailnet តែមួយ។
3. ដំឡើង pi-web។ វាត្រូវតែជាកំណែដែលមាន **ការកំណត់ → ម៉ាស៊ីន**។
4. រក URL របស់វាដោយ `/pi-web status` និង token របស់វាដោយ `/pi-web token` ដោយទាំងពីរដំណើរការពីក្នុង pi។ ប្រើ URL `remote:` ហើយមិនយក `?token=` និងអ្វីៗទាំងអស់ដែលនៅបន្ទាប់ពីវាទេ។ វាគួរមានរាងដូច `https://machine.tailnet.ts.net:31415`។

**នៅលើម៉ាស៊ីនដែលអ្នកបើក pi-web៖**

1. ត្រូវប្រាកដថាវាមាន token ដែរ។ pi-web បដិសេធមិនបន្ថែមម៉ាស៊ីនទេ បើគ្មាន token។ ប្រសិនបើ `/pi-web token` មិនបង្ហាញ token ទេ សូមកំណត់មួយដោយ `/pi-web set-token <token>` បន្ទាប់មកដំណើរការ `/pi-web restart`។ ការចាប់ផ្តើមឡើងវិញនឹងបញ្ឈប់ session ណាដែលកំពុងដំណើរការ។
2. បើក **ការកំណត់ → ម៉ាស៊ីន** ហើយជ្រើស **បន្ថែមម៉ាស៊ីន**។
3. បញ្ចូល URL Tailscale និង token របស់ម៉ាស៊ីនផ្សេងនោះ ជ្រើស **សាកល្បងការតភ្ជាប់** រួចរក្សាទុក។

ឥឡូវនេះផ្នែកក្បាលទំព័រមានប៊ូតុងម៉ាស៊ីន។ វាចាប់ផ្តើមនៅ **ម៉ាស៊ីនទាំងអស់** ដែលបង្ហាញអ្វីៗទាំងអស់នៅកន្លែងតែមួយ៖

- របារចំហៀងរាយគម្រោង និង session របស់គ្រប់ម៉ាស៊ីន ដោយដាក់ជាក្រុមតាមម៉ាស៊ីន។
- **គ្រប់គ្រងគម្រោង** មានម៉ឺនុយ **ម៉ាស៊ីន** ដើម្បីជ្រើសម៉ាស៊ីនដែលអ្នកកំពុងកែប្រែ។
- ការស្វែងរក (`⌘K`) រក session នៅលើគ្រប់ម៉ាស៊ីន នៅពេលអ្នកវាយអក្សរ។

របារនៅក្រោមប្រអប់សារបង្ហាញថាម៉ាស៊ីនរបស់ session កំពុងប្រើ CPU និងអង្គចងចាំប៉ុន្មាន។ អ្នកអាចបិទវានៅក្រោម **ការកំណត់ → ការបង្ហាញ session**។

ដើម្បីមើលម៉ាស៊ីនម្តងមួយ សូមជ្រើសវាពីប៊ូតុងផ្នែកក្បាលទំព័រ។ pi-web ចងចាំជម្រើសរបស់អ្នកក្នុង browser នេះ។

session នីមួយៗនៅតែដំណើរការលើម៉ាស៊ីនផ្ទាល់របស់វា ហើយប្រអប់សារបង្ហាញថាជាម៉ាស៊ីនណា។ ឯកសារ, git, កំណត់ចំណាំ, ម៉ូដែល និង MCP server របស់ session ជារបស់ម៉ាស៊ីននោះ ហើយកាលវិភាគដែលអ្នកបើកពីវាក៏ដូចគ្នា។ រូបរាង ពុម្ពអក្សរ ភាសា និងសំឡេងរបស់អ្នកនៅដដែលលើម៉ាស៊ីនទាំងអស់។ អ្នកអាចបើក session ពីម៉ាស៊ីនផ្សេងៗគ្នាក្នុងផ្ទាំងផ្សេងៗគ្នា។ ដើម្បីបើកផ្ទាំង session ច្រើនក្នុងពេលតែមួយ សូមប្រើ URL HTTPS របស់ Tailscale៖ តាម `http://127.0.0.1` ផ្ទាំងទីបីអាចឈប់ផ្ទុក។

| ស្ថានភាព | អ្វីដែលត្រូវធ្វើ |
|---|---|
| រួចរាល់ | មិនចាំបាច់ធ្វើអ្វីទេ |
| ក្រៅបណ្តាញ | ម៉ាស៊ីនផ្សេងទៀតនៅតែដំណើរការ។ ពិនិត្យថាម៉ាស៊ីននោះបើក បានភ្ជាប់ទៅ Tailscale និងកំពុងដំណើរការ pi-web |
| token ត្រូវបានបដិសេធ | token របស់វាបានផ្លាស់ប្តូរ។ កែសម្រួលម៉ាស៊ីននោះ ហើយបញ្ចូល token ថ្មី |
| ត្រូវធ្វើបច្ចុប្បន្នភាព pi-web | ធ្វើបច្ចុប្បន្នភាព pi-web នៅលើម៉ាស៊ីននោះ |
| pi គ្មានម៉ូដែលដែលអាចប្រើបាន | ចូលគណនីអ្នកផ្តល់ម៉ូដែលក្នុង pi នៅលើម៉ាស៊ីននោះ |

ការដកម៉ាស៊ីនចេញគ្រាន់តែដកវាចេញពីបញ្ជីប៉ុណ្ណោះ ហើយ session របស់វានៅកន្លែងដដែល។ ដើម្បីដកហូតសិទ្ធិចូលប្រើ ឧទាហរណ៍ក្រោយពេលបាត់កុំព្យូទ័រយួរដៃ សូមប្តូរ `PI_WEB_TOKEN` នៅលើម៉ាស៊ីនដែលបានបន្ថែមទៅវា បន្ទាប់មកចាប់ផ្តើម pi-web ឡើងវិញនៅលើម៉ាស៊ីននីមួយៗ។

token ដែលអ្នកបញ្ចូលត្រូវបានរក្សាទុកក្នុង `~/.pi/agent/pi-web/machines.json` ដែលអាចអានបានតែដោយអ្នកប្រើរបស់អ្នកប៉ុណ្ណោះ។

## ការជជែកក្នុង browser

បើកទំព័រ session ហើយប្រើប្រអប់សរសេរសារនៅខាងក្រោម ដើម្បីបន្ត session នោះផ្ទាល់។

- `Enter` ផ្ញើសារ ហើយ `Shift+Enter` បញ្ចូលបន្ទាត់ថ្មី
- បិទភ្ជាប់រូបភាពដោយផ្ទាល់ក្នុងប្រអប់សរសេរសារ ឬជ្រើសវាដោយប៊ូតុងភ្ជាប់ឯកសារ
- ឧបករណ៍ជ្រើសម៉ូដែល និងកម្រិតនៃការគិតស្ថិតក្នុងរបារឧបករណ៍នៃប្រអប់សរសេរសារ — ការផ្លាស់ប្តូរមានប្រសិទ្ធភាពលើ pi worker ខាងក្រោយភ្លាមៗ
- ខណៈ pi កំពុងធ្វើការ `Enter` ដាក់សារក្នុងជួររហូតដល់ការដំណើរការបញ្ចប់ ហើយ `Ctrl+Enter` (ឬ `⌘Enter`) តម្រង់ទិសការឆ្លើយតបបច្ចុប្បន្ន។ នៅលើទូរសព្ទ សូមដាក់សារក្នុងជួរ ហើយចុចព្រួញនៅលើជួរដេករបស់វាដើម្បីតម្រង់ទិស។ ប៊ូតុងបញ្ឈប់បោះបង់ការដំណើរការ
- វាយ `/` នៅដើមសារសម្រាប់ prompt template និង skill ឬ `@` នៅកន្លែងណាក៏បានសម្រាប់ path ឯកសារ ឬថត
- session សកម្មនីមួយៗទទួលបាន worker `pi --mode rpc` ផ្ទាល់ខ្លួន ដូច្នេះ session ផ្សេងៗគ្នាមិនរារាំងគ្នាទេ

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

> ដើម្បីឱ្យសេវាចាប់ផ្តើមពេលបើកម៉ាស៊ីន (មុនពេលចូលប្រព័ន្ធ) សូមប្រើសេវាប្រព័ន្ធជំនួសវិញ៖
> ចម្លង `init/pi-web.service` ទៅ `/etc/systemd/system/` ហើយប្រើ `sudo systemctl`។

### Windows

កម្មវិធីដំឡើងកំណត់រចនាសម្ព័ន្ធនេះដោយស្វ័យប្រវត្តិ ដោយមិនត្រូវការសិទ្ធិអ្នកគ្រប់គ្រង៖ ធាតុ
`pi-web` នៅក្រោម `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`
បើកដំណើរការ `~/.config/pi-web/pi-web-start.vbs` ពេលចូលប្រព័ន្ធ ដែលចាប់ផ្តើម binary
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

មិនមានការត្រួតពិនិត្យសេវានៅលើ Windows ទេ៖ ប្រសិនបើ pi-web គាំង វានឹងនៅឈប់
រហូតដល់ការចូលប្រព័ន្ធលើកក្រោយ (launchd/systemd ចាប់ផ្តើមវាឡើងវិញដោយស្វ័យប្រវត្តិនៅលើ
ប្រព័ន្ធផ្សេងទៀត)។
