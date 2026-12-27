# ការដំឡើង និងការប្រើប្រាស់

## មុខងារ

### ការបញ្ជាពីចម្ងាយ

- បន្ត session ណាមួយពី browser ដោយភ្ជាប់អត្ថបទ ឬរូបភាព
- ដឹកនាំចម្លើយដែលកំពុងដំណើរការ ដោយផ្ញើសារបន្ថែម ឬដាក់សារក្នុងជួរ ដើម្បីផ្ញើនៅពេលវាបញ្ចប់
- បញ្ជី `/` សម្រាប់ prompt template និង skill ហើយ `@` បំពេញស្វ័យប្រវត្តិសម្រាប់ file និង folder ក្នុង project
- ចាប់ផ្ដើម session ថ្មីទាំងស្រុងលើ path នៃ project ណាក៏បាន ដោយផ្ទាល់ពី web UI
- ប្ដូរ model និងជ្រើសកម្រិត thinking ក្នុង browser សម្រាប់ session នីមួយៗ
- ស្ថានភាព worker តាម session (idle / running / error) ជាមួយការស្ដារឡើងវិញស្វ័យប្រវត្តិពេលគាំង
- session ច្រើនដំណើរការស្របគ្នា — ចាប់ផ្ដើមការងារក្នុងមួយ ហើយមើលមួយទៀតបញ្ចេញលទ្ធផល
- schedule ដែលដំណើរការ prompt តាមពេលកំណត់ (`/schedules`) ដោយរាល់ការដំណើរការស្ថិតក្នុង session ថ្មី
- ផ្ទាំងជជែកចំហៀង btw ដែលអណ្ដែត សម្រាប់សួររហ័សនៅក្បែរ session
- ពិនិត្យ git diff ដែលមិនទាន់ commit ដាក់មតិលើបន្ទាត់ ហើយផ្ញើការពិនិត្យនោះទៅ pi
- `PI_WEB_TOKEN` សម្រាប់ការបើកឱ្យប្រើលើ LAN ដោយសុវត្ថិភាព — តម្រូវជាលំនាំដើមសម្រាប់ការ bind ណាមួយដែលកំណត់ច្បាស់ថាមិនមែន loopback

### ការអាន session

- រកមើល session តាម project ស្វែងរកតាមឈ្មោះ និងរុករកមែកធាងសារទាំងមូល
- ប្ដូរឈ្មោះ session ហើយ archive ឬលុប session ឬ project ទាំងមូល ពី sidebar
- ចំណងជើង session ស្វ័យប្រវត្តិ
- tab Artifacts សម្រាប់ file ដែល agent បានសរសេរ និងប្លុកកូដធំៗ; កំណត់ចំណាំ និង annotation ស្ថិតក្នុង sidebar តែមួយ
- ទិដ្ឋភាព Activity៖ ការគិត និងការហៅ tool នីមួយៗជាក្រុម បង្ហាញជាបន្ទាត់តែមួយក្នុងការជជែក; ចុចលើវាដើម្បីមើលជំហាន។ បិទវាបាននៅ **Settings → Session Display**
- ការធ្វើបច្ចុប្បន្នភាពបន្ថែមភ្លាមៗ ខណៈ pi នៅដំណើរការ (តាម fsnotify; ពន្យារពេលប្រហែល ms)
- របៀប Follow សម្រាប់តាមដាន session សកម្ម
- deep link ទៅកាន់សារនីមួយៗ
- ការប្រើប្រាស់ token ការចំណាយ និង model សម្រាប់ session នីមួយៗ
- ការជូនដំណឹងដោយសំឡេង ក្នុង browser និង push (តាម HTTPS) ពេលចម្លើយរួចរាល់
- ទាញយក session ជា JSONL
- ពាក្យបញ្ជា pi `/web`, `/remote`, `/refresh` និង `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) សម្រាប់បើក session, QR សម្រាប់ចូលពីចម្ងាយ, sync session និងគ្រប់គ្រង server ព្រមទាំង token របស់វា
- `/skill:pi-web` (`pi-web-ctl`) ដើម្បីឱ្យ session អាចបញ្ជា pi-web ដោយភាសាធម្មជាតិ៖ បង្កើត ប្ដូរឈ្មោះ និងផ្ញើសារទៅ session, បន្ថែម project និងគ្រប់គ្រង schedule, scratchpad របស់ project និងការកំណត់

## តម្រូវការ

- [Go](https://go.dev) 1.25+ (សម្រាប់តែការ build ពី source)
- `pi` ក្នុង `PATH` របស់អ្នក សម្រាប់ការជជែក/ប្ដូរ model ក្នុង browser
- ស្រេចចិត្ត៖ `gh` ដើម្បីបង្ហាញ និងបើក pull request
- លើ Windows៖ pi ត្រូវការ bash shell សម្រាប់ shell tool របស់វា — [Git for Windows](https://git-scm.com/download/win) គឺគ្រប់គ្រាន់ (សូមមើលឯកសារ Windows របស់ pi)

## ដំឡើង

### Pi package (បានណែនាំ)

```bash
pi install npm:@ygncode/pi-web@beta
```

ពាក្យបញ្ជាតែមួយនេះ៖
- ដំឡើង npm pi package ក្នុង directory package របស់ pi
- ដំណើរការ script `postinstall` របស់ package (`install.sh` ឬ `install.ps1` លើ Windows)
- ទាញយក pi-web binary ដែលត្រូវនឹងកំណែ package និង platform របស់អ្នកពី GitHub Releases
- ដំឡើងវាទៅ `~/.pi/agent/bin/pi-web` (`pi-web.exe` លើ Windows)
- រៀបចំការចាប់ផ្ដើមស្វ័យប្រវត្តិពេល login (launchd លើ macOS, systemd លើ Linux, launcher តាម Run-key លើ Windows)
- ចុះឈ្មោះពាក្យបញ្ជា pi `/web`, `/remote`, `/refresh` និង `/pi-web` (ដំណើរការ `/pi-web help` ដើម្បីមើល subcommand រួមទាំង `token` និង `set-token`)

ការដាក់ចំណងជើង session ស្វ័យប្រវត្តិមានស្រាប់ក្នុង pi-web (មិនមែនក្នុង extension ទេ) ហើយកំណត់រចនាសម្ព័ន្ធនៅទំព័រ `/settings`។ វាបើកជាលំនាំដើម៖ pi-web ដាក់ឈ្មោះ session ដោយស្វ័យប្រវត្តិ ដោយប្រើវិធីវិភាគពាក្យដែលមានស្រាប់ដោយឥតគិតថ្លៃ (មិនប្រើ AI) ហើយដាក់ចំណងជើងឡើងវិញរាល់ពេលមានសារថ្មី។ អ្នកអាចប្ដូរទៅដាក់ចំណងជើងតែម្ដងក្នុងមួយ session និង/ឬជ្រើសរើស model ដើម្បីសរសេរចំណងជើងឆ្លាតជាងជំនួសវិធីវិភាគពាក្យ។

លើ Linux ការចាប់ផ្ដើមស្វ័យប្រវត្តិត្រូវបានកំណត់ជា systemd service កម្រិត user នៅ `~/.config/systemd/user/pi-web.service`។ កម្មវិធីដំឡើងសរសេរ `ExecStart` របស់វាឡើងវិញ ទៅ path binary ដែលបានដំឡើងពិតប្រាកដ។ ប្រសិនបើ Tailscale អាចប្រើបាននៅពេលដំណើរការ pi-web នឹងផ្សាយ server localhost ជាមួយ Tailscale Serve HTTPS។ ប្រសិនបើ user systemd មិនអាចប្រើបាន សូមដំណើរការវាដោយដៃ ដោយប្រើ `~/.pi/agent/bin/pi-web -o`។

ដើម្បីដំឡើងសម្រាប់តែ project ជាក់លាក់មួយ (ចែករំលែកជាមួយក្រុមរបស់អ្នកតាម `.pi/settings.json`)៖

```bash
pi install -l npm:@ygncode/pi-web@beta
```

បន្ទាប់មក ចាប់ផ្ដើម pi ឡើងវិញ (ឬដំណើរការ `/reload`) ហើយប្រើ `/web`, `/pi-web`, `/remote`, `/refresh`។ គ្រប់គ្រង access token របស់អ្នកដោយ `/pi-web token` និង `/pi-web set-token`។

ប្រសិនបើ npm បញ្ឈប់ដោយ `ENOTEMPTY` ខណៈកំពុងប្ដូរឈ្មោះ `@ygncode/pi-web` សូមលុប directory បម្រុងលាក់ចាស់ៗរបស់ npm ហើយដំឡើង beta channel ឡើងវិញ៖

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### ដំឡើងរហ័ស (មិនត្រូវការ build tool)

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

វាទាញយក pi-web binary ចុងក្រោយបំផុត ដំឡើងវាទៅ `/usr/local/bin` (`~/.pi/agent/bin` លើ Windows) និងរៀបចំការចាប់ផ្ដើមស្វ័យប្រវត្តិពេល login។ មិនត្រូវការ Go, Node ឬ pi ទេ។

### ទាញយក binary

binary ដែល build រួចស្រាប់ត្រូវបានភ្ជាប់ជាមួយ [GitHub Release](https://github.com/ygncode/pi-web/releases) នីមួយៗ។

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

បន្ទាប់មក ផ្លាស់ទីវាទៅ PATH របស់អ្នក៖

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

bundle របស់ frontend ត្រូវបានបង្កប់ដោយ `web/assets_embed.go` ដូច្នេះ `go build` ត្រូវការ
`web/dist` ឱ្យមានជាមុនសិន។ `make build` ធ្វើជំហានទាំងពីរតាមលំដាប់; ប្រសិនបើអ្នក build
ដោយដៃ សូមដំណើរការ `npm --prefix web install && npm --prefix web run build` មុន
`go build ./cmd/pi-web`។

### អភិវឌ្ឍន៍ស្របគ្នាជាមួយ instance ដែលបានដំឡើង

ទុកឱ្យ instance ដែលបានដំឡើងបន្តដំណើរការលើ port `31415` រួចចាប់ផ្ដើម source
checkout ក្នុងរបៀបអភិវឌ្ឍន៍៖

```bash
make dev
```

បើក `http://127.0.0.1:31416`។ `make dev` កំណត់បរិស្ថានអភិវឌ្ឍន៍ខាងក្នុង `PI_WEB_DEV=1`
ដូច្នេះ source checkout ប្រើ session, ការកំណត់ និងទិន្នន័យ SQLite រួមគ្នាជាមួយ
instance ដែលបានដំឡើង ខណៈរក្សា runtime lock និង state file សម្រាប់ការអភិវឌ្ឍន៍
ដាច់ដោយឡែក។ instance ដែលបានដំឡើងធម្មតា និងដែលចាប់ផ្ដើមដោយដៃ មិនមានការផ្លាស់ប្ដូរ
ហើយរក្សាឥរិយាបថ instance តែមួយដូចដើម។

ដើម្បីការពារការងារស្វ័យប្រវត្តិស្ទួនគ្នា របៀបអភិវឌ្ឍន៍មិនដំណើរការ schedule loop,
កម្មវិធីដកសារចេញពីជួរជជែក, ការដាក់ចំណងជើងស្វ័យប្រវត្តិ ឬ push notification ទេ។
សំណើផ្ទាល់ដែលធ្វើតាម UI អភិវឌ្ឍន៍នៅតែដំណើរការ។ កុំបញ្ជា session ជជែកតែមួយពី
instance ទាំងពីរក្នុងពេលតែមួយ; process នីមួយៗមានកម្មវិធីគ្រប់គ្រង RPC worker
ផ្ទាល់ខ្លួន។

`make dev` ត្រូវការ [Air](https://github.com/air-verse/air) សម្រាប់ Go hot reload៖

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` គឺជាយន្តការខាងក្នុងសម្រាប់ការអភិវឌ្ឍន៍ មិនមែនជារបៀប
multi-instance ដែលគាំទ្រសម្រាប់ production ទេ។

## លុបការដំឡើង

```bash
pi remove npm:@ygncode/pi-web@beta
```

វាដំណើរការ script `preuninstall` របស់ package (`uninstall.sh` ឬ `uninstall.ps1`
លើ Windows) ដែលបញ្ឈប់ instance ដែលកំពុងដំណើរការ ហើយលុប៖

- pi-web binary (`~/.pi/agent/bin/pi-web` ឬ `/usr/local/bin/pi-web` សម្រាប់ការដំឡើងដាច់ដោយឡែក)
- file កំណែ (`~/.pi/agent/pi-web-version`)
- file ស្ថានភាព runtime (`~/.pi/agent/pi-web/pi-web-state.json`)
- ការកំណត់ចាប់ផ្ដើមស្វ័យប្រវត្តិ (launchd plist លើ macOS, systemd user service លើ Linux, ធាតុ Run-key + script launcher លើ Windows)

ទិន្នន័យរបស់អ្នកត្រូវបានរក្សាទុក ដូច្នេះការដំឡើងឡើងវិញនៅពេលក្រោយនឹងបន្តពីកន្លែងដែលអ្នកឈប់៖
`~/.pi/agent/pi-web.sqlite`, file session របស់អ្នកក្រោម `~/.pi/agent/sessions/`
និង `~/.config/pi-web/env` (រួមទាំង `PI_WEB_TOKEN`)។ លុបវាដោយដៃ ប្រសិនបើអ្នកចង់ចាប់ផ្ដើមពីសូន្យ។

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

ជាលំនាំដើម pi-web bind ទៅ `127.0.0.1`។ ប្រសិនបើ Tailscale កំពុងដំណើរការជាមួយ MagicDNS **ហើយ `PI_WEB_TOKEN` ត្រូវបានកំណត់** pi-web ក៏ដំណើរការ `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` ផងដែរ ហើយបង្ហាញ URL HTTPS របស់ tailnet។ បើគ្មាន token ទេ pi-web នៅតែប្រើបានតែលើ loopback ហើយរំលង Tailscale Serve ដូច្នេះម៉ាស៊ីនផ្សេងក្នុង tailnet មិនអាចចូលទៅកាន់ agent ដោយគ្មានការផ្ទៀងផ្ទាត់បានទេ។ ការ bind ណាមួយដែលកំណត់ច្បាស់ថាមិនមែន loopback ក៏តម្រូវឱ្យកំណត់ `PI_WEB_TOKEN` ដែរ; ប្រើ `--insecure` ដើម្បីរំលងលក្ខខណ្ឌនេះសម្រាប់ការសាកល្បងក្នុងស្រុក។

## ការចូលប្រើពីចម្ងាយ

ទុកឱ្យ pi-web ស្ដាប់ក្នុងម៉ាស៊ីន រួចប្រើ URL HTTPS របស់ Tailscale ដែលបានបង្ហាញ ពីទូរស័ព្ទ ឬ laptop របស់អ្នកក្នុង tailnet។

លើ macOS សូមដំឡើង និងបើក Tailscale ដោយផ្ទាល់ អនុម័តសំណើសិទ្ធិ administrator ហើយចូលគណនី។ បន្ទាប់មក ដំណើរការ `/pi-web restart` រួច `/remote`។

លើ Linux សូមអនុញ្ញាតឱ្យ user របស់អ្នកគ្រប់គ្រង Tailscale មុនពេលដំឡើង/ដំណើរការ pi-web បើមិនដូច្នោះទេ `tailscale serve` អាចត្រូវការ sudo ហើយការចាប់ផ្ដើមស្វ័យប្រវត្តិអាចបរាជ័យ៖

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> ជាលំនាំដើម pi-web បដិសេធមិន bind ទៅអាសយដ្ឋានដែលមិនមែន loopback ទេ លុះត្រាតែ `PI_WEB_TOKEN` ត្រូវបានកំណត់ — បើមិនដូច្នោះ អ្នកណាដែលអាចទៅដល់អាសយដ្ឋានដែលបាន bind អាចមើល session និងផ្ញើសេចក្ដីណែនាំទៅ pi បាន។ ដើម្បីរំលងការការពារនេះសម្រាប់ការសាកល្បងលើបណ្ដាញក្នុងស្រុក សូមប្រើ `--insecure`។ **កុំប្រើ `--insecure` លើ Tailscale ឬអាសយដ្ឋានណាដែលអាចចូលដល់ពីខាងក្រៅម៉ាស៊ីនរបស់អ្នក។**
>
> client អាចបញ្ជូន token តាម header `Authorization: Bearer <token>`, header `X-Pi-Token` ឬម្ដងតាម `?token=<token>` (ឬប្រអប់ login)។ ពេល token មកតាម query string pi-web កំណត់ cookie `pi_token` ហើយបញ្ជូនបន្តទៅ URL ដដែលដោយដក token ចេញ ដូច្នេះវាមិននៅសល់ក្នុងរបារអាសយដ្ឋាន ឬប្រវត្តិ browser ទេ។ សម្រាប់ script និងស្វ័យប្រវត្តិកម្ម គួរប្រើទម្រង់ header។

## ប្រើម៉ាស៊ីនផ្សេងទៀតរបស់អ្នក

pi-web តែមួយអាចបង្ហាញ និងបន្ត session pi លើម៉ាស៊ីនផ្សេងទៀតរបស់អ្នក ឧទាហរណ៍ កុំព្យូទ័រលើតុ និង server នៅផ្ទះ។ អ្នកបើក pi-web លើម៉ាស៊ីនមួយ ហើយវាភ្ជាប់ទៅម៉ាស៊ីនផ្សេងៗតាម Tailscale។ ម៉ាស៊ីននីមួយៗរក្សា session, repo, tool និងការចូលគណនី model ផ្ទាល់ខ្លួន។

> **សុវត្ថិភាព៖** អ្នកណាដែលអាចប្រើ pi-web នេះ អាចដំណើរការពាក្យបញ្ជាលើគ្រប់ម៉ាស៊ីនដែលអ្នកបន្ថែមទៅវា។ បន្ថែមតែម៉ាស៊ីនដែលអ្នកជាម្ចាស់ រក្សា token ទាំងពីរជាការសម្ងាត់ ហើយបន្ថែមវាទៅ pi-web ដែលអ្នកទុកចិត្តស្មើនឹងម៉ាស៊ីនទាំងនោះផ្ទាល់។ ការចូលប្រើគឺមួយទិស៖ ម៉ាស៊ីនដែលអ្នកបន្ថែមមិនអាចប្រើម៉ាស៊ីននេះបានទេ។

**លើម៉ាស៊ីននីមួយៗដែលអ្នកចង់បន្ថែម៖**

1. ដំឡើង pi ហើយចូលគណនីអ្នកផ្ដល់សេវា model។
2. ដំឡើង Tailscale ហើយចូលរួម tailnet តែមួយ។
3. ដំឡើង pi-web។ វាត្រូវតែជាកំណែដែលមាន **Settings → Machines**។
4. រក URL របស់វាដោយ `/pi-web status` និង token ដោយ `/pi-web token` ទាំងពីរពីក្នុង pi។ ប្រើ URL `remote:` ហើយដក `?token=` និងអ្វីៗបន្ទាប់ពីវាចេញ។ វាគួរមានរាងដូច `https://machine.tailnet.ts.net:31415`។

**លើម៉ាស៊ីនដែលអ្នកបើក pi-web៖**

1. ត្រូវប្រាកដថាវាមាន token ដែរ។ pi-web បដិសេធមិនបន្ថែមម៉ាស៊ីនបើគ្មាន token។ ប្រសិនបើ `/pi-web token` មិនបង្ហាញអ្វីទេ សូមកំណត់ដោយ `/pi-web set-token <token>` រួចដំណើរការ `/pi-web restart`។ ការចាប់ផ្ដើមឡើងវិញនឹងបញ្ឈប់ session ដែលកំពុងដំណើរការ។
2. បើក **Settings → Machines** ហើយជ្រើស **Add machine**។
3. បញ្ចូល URL Tailscale និង token របស់ម៉ាស៊ីនមួយទៀត ជ្រើស **Test connection** រួចរក្សាទុក។

ឥឡូវនេះ header មានប៊ូតុងម៉ាស៊ីន។ វាចាប់ផ្ដើមនៅ **All machines** ដែលបង្ហាញអ្វីៗទាំងអស់ក្នុងកន្លែងតែមួយ៖

- sidebar រាយ project និង session របស់គ្រប់ម៉ាស៊ីន ដោយដាក់ជាក្រុមតាមម៉ាស៊ីន។
- **Manage Projects** មានម៉ឺនុយ **Machine** ដើម្បីជ្រើសថាអ្នកកំពុងកែប្រែម៉ាស៊ីនមួយណា។
- Search (`⌘K`) រក session លើគ្រប់ម៉ាស៊ីន នៅពេលអ្នកវាយបញ្ចូល។

របារខាងក្រោមប្រអប់សារបង្ហាញថាម៉ាស៊ីនរបស់ session កំពុងប្រើ CPU និង memory ប៉ុន្មាន។ អ្នកអាចបិទវានៅ **Settings → Session Display**។

ដើម្បីមើលម៉ាស៊ីនម្ដងមួយ សូមជ្រើសវាពីប៊ូតុងលើ header។ pi-web ចងចាំជម្រើសរបស់អ្នកក្នុង browser នេះ។

session នីមួយៗនៅតែដំណើរការលើម៉ាស៊ីនរបស់វា ហើយប្រអប់សារបង្ហាញថាម៉ាស៊ីនមួយណា។ file, git, កំណត់ចំណាំ, model និង MCP server របស់ session ជារបស់ម៉ាស៊ីននោះ ហើយ schedule របស់វាក៏ដូចគ្នា។ theme, font, ភាសា និងសំឡេងរបស់អ្នក នៅដដែលលើម៉ាស៊ីនទាំងអស់។ អ្នកអាចបើក session ពីម៉ាស៊ីនផ្សេងគ្នាក្នុង tab ផ្សេងគ្នា។ ដើម្បីបើក tab session ច្រើនក្នុងពេលតែមួយ សូមប្រើ URL HTTPS របស់ Tailscale៖ តាម `http://127.0.0.1` tab ទីបីអាចឈប់ផ្ទុក។

### ការកំណត់សម្រាប់ម៉ាស៊ីនច្រើន

**Settings** លើ pi-web ដែលអ្នកបើក គ្រប់គ្រងម៉ាស៊ីនទាំងអស់របស់អ្នក។

- **ការកំណត់រួមសម្រាប់គ្រប់ម៉ាស៊ីន៖** theme, font, ភាសា, សំឡេង, ការជូនដំណឹង និងអ្វីដែល session បង្ហាញ។ ប្ដូរម្ដង ហើយវាអនុវត្តលើ session របស់គ្រប់ម៉ាស៊ីន។
- **ដាច់ដោយឡែកសម្រាប់ម៉ាស៊ីននីមួយៗ៖** model លំនាំដើម, MCP server, schedule, ចំណងជើង session និងជម្រើសមួយចំនួនទៀត។ ជ្រើសម៉ាស៊ីននៅខាងលើផ្នែកនោះ រួចប្ដូរការកំណត់របស់វា។ **Schedules** រាយគ្រប់ម៉ាស៊ីនក្នុងពេលតែមួយ។

ទំព័រ **Schedules** រាយ schedule របស់គ្រប់ម៉ាស៊ីន។ schedule នីមួយៗដំណើរការលើម៉ាស៊ីនដែលវាជារបស់ ហើយតែក្នុងពេល pi-web កំពុងដំណើរការនៅទីនោះប៉ុណ្ណោះ។

អ្នកមិនអាចប្ដូរការកំណត់របស់ម៉ាស៊ីនខណៈវា offline បានទេ។ ម៉ាស៊ីនផ្សេងទៀតនៅតែដំណើរការ។

### ស្ថានភាពម៉ាស៊ីន

| ស្ថានភាព | អ្វីដែលត្រូវធ្វើ |
|---|---|
| Ready | មិនត្រូវធ្វើអ្វីទេ |
| Offline | ម៉ាស៊ីនផ្សេងទៀតនៅតែដំណើរការ។ ពិនិត្យថាម៉ាស៊ីននេះបើក ភ្ជាប់ Tailscale ហើយកំពុងដំណើរការ pi-web |
| Token rejected | token របស់វាបានផ្លាស់ប្ដូរ។ កែម៉ាស៊ីននោះ ហើយបញ្ចូល token ថ្មី |
| Needs a pi-web update | ធ្វើបច្ចុប្បន្នភាពវាពីទីនេះ សូមមើលខាងក្រោម |
| pi has no usable model | ចូលគណនីអ្នកផ្ដល់សេវា model ក្នុង pi លើម៉ាស៊ីននោះ |

### ធ្វើបច្ចុប្បន្នភាព pi-web លើម៉ាស៊ីនរបស់អ្នក

**Settings → Machines** បង្ហាញកំណែរបស់គ្រប់ម៉ាស៊ីន រួមទាំងម៉ាស៊ីនដែលអ្នកកំពុងប្រើ។ **Check for updates** រកមើល release ថ្មី។ **Update** ធ្វើបច្ចុប្បន្នភាពម៉ាស៊ីនមួយ ហើយ **Update all** ធ្វើបច្ចុប្បន្នភាពគ្រប់ម៉ាស៊ីនដែលត្រូវការ។ អ្នកអាចបិទទំព័រនេះក្នុងពេលនោះបាន។

- pi-web ចាប់ផ្ដើមឡើងវិញលើម៉ាស៊ីននីមួយៗ បន្ទាប់ពីធ្វើបច្ចុប្បន្នភាព។ **វាបញ្ឈប់ session ដែល pi-web កំពុងដំណើរការនៅទីនោះ** ហើយ pi-web បង្ហាញចំនួន session ទាំងនោះមុនពេលអ្នកបញ្ជាក់។ ប្រសិនបើ session ផ្សេងចាប់ផ្ដើមនៅទីនោះមុនពេល restart pi-web នឹងមិន restart ទេ៖ ម៉ាស៊ីននោះបន្តដំណើរការកំណែចាស់ ហើយអ្នកអាចធ្វើបច្ចុប្បន្នភាពម្ដងទៀតនៅពេលក្រោយ។ សារដែលផ្ញើក្នុងប៉ុន្មានវិនាទីចុងក្រោយមុន restart នៅតែអាចបាត់បាន ដូច្នេះសូមជៀសវាងការចាប់ផ្ដើមការងារលើម៉ាស៊ីនខណៈវាកំពុងធ្វើបច្ចុប្បន្នភាព។
- **Update all** ធ្វើបច្ចុប្បន្នភាពម៉ាស៊ីនផ្សេងៗជាមុន ហើយម៉ាស៊ីនដែលអ្នកកំពុងប្រើជាចុងក្រោយ។ ប្រសិនបើមួយបរាជ័យ វាឈប់នៅទីនោះ ហើយបង្ហាញថាមានបញ្ហាអ្វី។
- ម៉ាស៊ីនដែលបិទ បដិសេធ token របស់ខ្លួន ឬដំណើរការ build សម្រាប់អភិវឌ្ឍន៍ ត្រូវបានទុកចោល។
- ប្រសិនបើអ្នកចាប់ផ្ដើម pi-web ដោយដៃលើម៉ាស៊ីនណាមួយ គ្មានអ្វីអាចចាប់ផ្ដើមវាឡើងវិញបន្ទាប់ពីធ្វើបច្ចុប្បន្នភាពទេ។ ក្នុងករណីនោះ pi-web ដំឡើងបច្ចុប្បន្នភាព ហើយសុំឱ្យអ្នក restart វានៅទីនោះ។ កំណែ beta.45 និងចាស់ជាងនេះមិនអាចរកឃើញករណីនេះទេ៖ pi-web ឈប់នៅទីនោះ ហើយអ្នកត្រូវចាប់ផ្ដើមវាម្ដងទៀត។

អ្នកក៏អាចប្រាប់ pi បានដែរ ឧទាហរណ៍ "update pi-web on all my machines"។

ការដកម៉ាស៊ីនចេញ គ្រាន់តែដកវាពីបញ្ជីប៉ុណ្ណោះ; session របស់វានៅកន្លែងដដែល។ ដើម្បីដកសិទ្ធិចូលប្រើ ឧទាហរណ៍បន្ទាប់ពីបាត់ laptop សូមប្ដូរ `PI_WEB_TOKEN` លើម៉ាស៊ីនដែលបានបន្ថែមទៅវា រួច restart pi-web លើម៉ាស៊ីននីមួយៗនោះ។

token ដែលអ្នកបញ្ចូលត្រូវបានរក្សាទុកក្នុង `~/.pi/agent/pi-web/machines.json` ដែលមានតែ user របស់អ្នកប៉ុណ្ណោះអាចអានបាន។

### Headless៖ ម៉ាស៊ីនដែលគ្មានទំព័រ web ផ្ទាល់ខ្លួន

ប្រសិនបើអ្នកប្រើម៉ាស៊ីនមួយតែតាម pi-web ផ្សេង អ្នកអាចបិទទំព័រ web ផ្ទាល់ខ្លួនរបស់វា។ នេះហៅថារបៀប headless។ វាជា pi-web ដដែល៖ session, schedule និងការកំណត់ដំណើរការដូចមុន ប៉ុន្តែតែពី pi-web ដែលម៉ាស៊ីននោះត្រូវបានបន្ថែមទៅប៉ុណ្ណោះ។ អាសយដ្ឋានផ្ទាល់របស់ម៉ាស៊ីនមិនបង្ហាញទំព័រ និងគ្មាន form login ទេ។

បន្ថែមម៉ាស៊ីននោះទៅ pi-web មេរបស់អ្នកជាមុនសិន ហើយពិនិត្យថាស្ថានភាពរបស់វាជា **Ready**។

**បើកវា។** លើម៉ាស៊ីនដែលមិនគួរមានទំព័រ៖

1. បន្ថែមបន្ទាត់នេះទៅ `~/.config/pi-web/env`៖

   ```
   PI_WEB_HEADLESS=1
   ```

2. ដំណើរការ `/pi-web restart` ក្នុង pi។ វាបញ្ឈប់ session ដែលកំពុងដំណើរការលើម៉ាស៊ីននោះ។

**បិទវា។** ដកបន្ទាត់នោះចេញ រួចដំណើរការ `/pi-web restart` ម្ដងទៀត។

ប្រសិនបើអ្នកចាប់ផ្ដើម pi-web ដោយដៃ សូមប្រើ `pi-web --headless` ជំនួសវិញ។ របៀប headless ត្រូវការ token៖ pi-web មិនចាប់ផ្ដើមបើគ្មាន token ទេ។

> ខណៈម៉ាស៊ីនស្ថិតក្នុងរបៀប headless ហើយ pi-web មេរបស់អ្នកបិទ អ្នកមិនអាចចូលទៅម៉ាស៊ីននោះពី browser បានទេ។ អ្នកនៅតែអាចប្រើ pi ក្នុង terminal របស់វាបាន។

## ការជជែកក្នុង Browser

បើកទំព័រ session ហើយប្រើប្រអប់សរសេរនៅខាងក្រោម ដើម្បីបន្ត session នោះផ្ទាល់។

- `Enter` ផ្ញើ, `Shift+Enter` ចុះបន្ទាត់ថ្មី
- បិទភ្ជាប់ (paste) រូបភាពដោយផ្ទាល់ក្នុងប្រអប់សរសេរ ឬជ្រើសវាដោយប៊ូតុងភ្ជាប់ file
- កម្មវិធីជ្រើស model និងកម្រិត thinking ស្ថិតក្នុង toolbar របស់ប្រអប់សរសេរ — ការផ្លាស់ប្ដូរអនុវត្តទៅ pi worker ខាងក្រោមភ្លាមៗ
- ខណៈ pi កំពុងធ្វើការ `Enter` ដាក់សារក្នុងជួររហូតដល់ការដំណើរការបញ្ចប់ ហើយ `Ctrl+Enter` (ឬ `⌘Enter`) ដឹកនាំចម្លើយបច្ចុប្បន្ន។ លើទូរស័ព្ទ សូមដាក់សារក្នុងជួរ រួចចុចព្រួញលើជួររបស់វាដើម្បីដឹកនាំ។ ប៊ូតុងបញ្ឈប់បោះបង់ការដំណើរការ
- វាយ `/` នៅដើមសារ សម្រាប់ prompt template និង skill ឬ `@` នៅកន្លែងណាក៏បាន សម្រាប់ path នៃ file ឬ folder
- session សកម្មនីមួយៗមាន worker `pi --mode rpc` ផ្ទាល់ខ្លួន ដូច្នេះ session ផ្សេងៗមិនរារាំងគ្នាទេ

## ចាប់ផ្ដើមស្វ័យប្រវត្តិពេល Login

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

> ដើម្បីឱ្យ service ចាប់ផ្ដើមពេល boot (មុន login) សូមប្រើ system service ជំនួសវិញ៖
> ចម្លង `init/pi-web.service` ទៅ `/etc/systemd/system/` ហើយប្រើ `sudo systemctl`។

### Windows

កម្មវិធីដំឡើងកំណត់រចនាសម្ព័ន្ធនេះដោយស្វ័យប្រវត្តិ ដោយមិនត្រូវការសិទ្ធិ admin៖ ធាតុ
`pi-web` ក្រោម `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`
ដំណើរការ `~/.config/pi-web/pi-web-start.vbs` ពេល login ដែលចាប់ផ្ដើម binary
ដោយលាក់ (គ្មាន console window) បន្ទាប់ពីផ្ទុក `~/.config/pi-web/env`
(`PI_WEB_TOKEN`, `PATH`, ...)។

ដើម្បីគ្រប់គ្រងវាដោយដៃ៖

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

លើ Windows គ្មានការត្រួតពិនិត្យ service ទេ៖ ប្រសិនបើ pi-web គាំង វានឹងនៅបិទ
រហូតដល់ការ login បន្ទាប់ (លើ platform ផ្សេងទៀត launchd/systemd ចាប់ផ្ដើមវាឡើងវិញ
ដោយស្វ័យប្រវត្តិ)។

## ការដោះស្រាយបញ្ហា

### អ្នកផ្ដល់សេវាដំណើរការក្នុង terminal ប៉ុន្តែ model របស់វាបាត់ក្នុង pi-web

អ្នកផ្ដល់សេវានោះប្រហែលជាទទួលព័ត៌មាន login ពីអថេរដែលអ្នកបានកំណត់ក្នុង `~/.zshrc` ឬ `~/.bashrc`។ pi-web ដែលចាប់ផ្ដើមពេល login មិនអាន file ទាំងនោះទេ។ សូមដាក់អថេរនោះក្នុង `~/.config/pi-web/env` ផងដែរ។

ឧទាហរណ៍ ប្រសិនបើ Claude Code ចូលគណនីដោយ `CLAUDE_CODE_OAUTH_TOKEN`៖

1. បន្ថែមបន្ទាត់នេះទៅ `~/.config/pi-web/env` ដោយគ្មាន `export` និងគ្មានសញ្ញាសម្រង់៖

   ```
   CLAUDE_CODE_OAUTH_TOKEN=your-token-here
   ```

2. ដំណើរការ `/pi-web restart` ក្នុង pi។ វាបញ្ឈប់ session ដែល pi-web កំពុងដំណើរការ។

បន្ទាប់មក model ទាំងនោះនឹងបង្ហាញក្នុងកម្មវិធីជ្រើស model។ ប្រសិនបើអ្នកប្ដូរ token នៅពេលក្រោយ សូមប្ដូរវាក្នុង file នេះផងដែរ ហើយ restart ម្ដងទៀត។

លើ macOS ការនេះត្រូវការកំណែថ្មីជាង beta.45។ ប្រសិនបើអ្នកចាប់ផ្ដើម pi-web ដោយដៃលើ macOS ឬ Linux វាមិនអាន file នេះទេ៖ វាប្រើអថេររបស់ terminal ដែលអ្នកចាប់ផ្ដើមវាចេញពីនោះ។
