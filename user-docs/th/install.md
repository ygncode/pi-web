# การติดตั้งและการใช้งาน

## ฟีเจอร์

### การควบคุมจากระยะไกล

- ทำงานต่อในเซสชันใดก็ได้จากเบราว์เซอร์ พร้อมแนบข้อความหรือรูปภาพ
- ปรับทิศทางคำตอบที่กำลังทำงานอยู่ด้วยข้อความติดตาม หรือเข้าคิวข้อความไว้ส่งเมื่อทำงานเสร็จ
- แผงคำสั่ง `/` สำหรับเทมเพลตพรอมต์และสกิล และการเติมข้อความอัตโนมัติ `@` สำหรับไฟล์และโฟลเดอร์ในโปรเจกต์
- เริ่มเซสชันใหม่กับพาธโปรเจกต์ใดก็ได้ จาก web UI โดยตรง
- สลับโมเดลและเลือกระดับการคิดได้ในเบราว์เซอร์ แยกตามเซสชัน
- สถานะ worker แยกตามเซสชัน (ว่าง / กำลังทำงาน / ข้อผิดพลาด) พร้อมกู้คืนอัตโนมัติเมื่อแครช
- หลายเซสชันทำงานขนานกันได้ — สั่งงานในเซสชันหนึ่ง แล้วดูอีกเซสชันสตรีมไปพร้อมกัน
- กำหนดเวลาที่รันพรอมต์ตามเวลาที่ตั้งไว้ (`/schedules`) โดยแต่ละครั้งรันในเซสชันใหม่
- แชตด้านข้าง btw แบบลอย สำหรับคำถามสั้น ๆ ข้างเซสชัน
- รีวิว git diff ที่ยังไม่ได้คอมมิต แสดงความคิดเห็นในแต่ละบรรทัด แล้วส่งรีวิวให้ pi
- `PI_WEB_TOKEN` สำหรับการเปิดให้เข้าถึงผ่าน LAN อย่างปลอดภัย — จำเป็นโดยค่าเริ่มต้นสำหรับการ bind แบบ non-loopback ที่ระบุอย่างชัดเจนทุกกรณี

### การอ่านเซสชัน

- เรียกดูเซสชันตามโปรเจกต์ ค้นหาตามชื่อ และนำทางในแผนผังข้อความทั้งหมด
- เปลี่ยนชื่อเซสชัน และเก็บถาวรหรือลบเซสชันหรือทั้งโปรเจกต์ได้จากแถบด้านข้าง
- ตั้งชื่อเซสชันอัตโนมัติ
- แท็บอาร์ติแฟกต์สำหรับไฟล์ที่เอเจนต์เขียนและบล็อกโค้ดขนาดใหญ่ พร้อมโน้ตและคำอธิบายประกอบในแถบด้านข้างเดียวกัน
- อัปเดตสดแบบเพิ่มทีละส่วนขณะที่ pi ยังทำงานอยู่ (ผ่าน fsnotify; เวลาแฝงระดับ ~ms)
- โหมดติดตามสำหรับเฝ้าดูท้ายเซสชันที่กำลังทำงาน
- ลิงก์ตรงไปยังข้อความแต่ละรายการ
- การใช้โทเค็น ค่าใช้จ่าย และโมเดลแยกตามเซสชัน
- การแจ้งเตือนด้วยเสียง ผ่านเบราว์เซอร์ และแบบพุช (ผ่าน HTTPS) เมื่อคำตอบพร้อม
- ดาวน์โหลดเซสชันเป็น JSONL
- แชร์สแนปช็อตแบบคงที่เป็น GitHub Gist แบบลับ
- คำสั่ง pi `/web`, `/remote`, `/refresh` และ `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) สำหรับเปิดเซสชัน, QR ระยะไกล, ซิงค์เซสชัน และจัดการเซิร์ฟเวอร์กับโทเค็นของเซิร์ฟเวอร์
- `/skill:pi-web` (`pi-web-ctl`) เพื่อให้เซสชันสั่งงาน pi-web ด้วยภาษาธรรมชาติได้: สร้าง เปลี่ยนชื่อ และส่งข้อความถึงเซสชัน เพิ่มโปรเจกต์ และจัดการกำหนดเวลา สมุดโน้ตของโปรเจกต์ และการตั้งค่า

## ข้อกำหนด

- [Go](https://go.dev) 1.25+ (เฉพาะเมื่อ build จากซอร์ส)
- `pi` ใน `PATH` ของคุณ สำหรับการแชต/สลับโมเดลผ่านเบราว์เซอร์
- ไม่บังคับ: `gh` สำหรับการแชร์
- บน Windows: pi ต้องใช้ bash shell สำหรับเครื่องมือ shell — [Git for Windows](https://git-scm.com/download/win) ก็เพียงพอ (ดูเอกสาร Windows ของ pi)

## ติดตั้ง

### แพ็กเกจ pi (แนะนำ)

```bash
pi install npm:@ygncode/pi-web@beta
```

คำสั่งเดียวนี้จะ:
- ติดตั้งแพ็กเกจ pi จาก npm ไว้ใต้ไดเรกทอรีแพ็กเกจของ pi
- รันสคริปต์ `postinstall` ของแพ็กเกจ (`install.sh` หรือ `install.ps1` บน Windows)
- ดาวน์โหลดไบนารี pi-web ที่ตรงกับเวอร์ชันแพ็กเกจและแพลตฟอร์มของคุณจาก GitHub Releases
- ติดตั้งไปที่ `~/.pi/agent/bin/pi-web` (`pi-web.exe` บน Windows)
- ตั้งค่าให้เริ่มอัตโนมัติเมื่อเข้าสู่ระบบ (launchd บน macOS, systemd บน Linux, ตัวเรียกใช้ผ่าน Run key บน Windows)
- ลงทะเบียนคำสั่ง pi `/web`, `/remote`, `/refresh` และ `/pi-web` (รัน `/pi-web help` เพื่อดูคำสั่งย่อย รวมถึง `token` และ `set-token`)

การตั้งชื่อเซสชันอัตโนมัติมีอยู่ในตัว pi-web (ไม่ใช่ในส่วนขยาย) และตั้งค่าได้ในหน้า `/settings` โดยเปิดใช้งานเป็นค่าเริ่มต้น: pi-web ตั้งชื่อเซสชันอัตโนมัติด้วยวิธีวิเคราะห์คำแบบฮิวริสติกในตัวที่ไม่มีค่าใช้จ่าย (ไม่ใช้ AI) และตั้งชื่อใหม่ทุกครั้งที่มีข้อความใหม่ คุณสามารถเปลี่ยนให้ตั้งชื่อเพียงครั้งเดียวต่อเซสชัน และ/หรือเลือกโมเดลเพื่อเขียนชื่อที่ฉลาดขึ้นแทนฮิวริสติกได้

บน Linux การเริ่มอัตโนมัติจะตั้งค่าเป็นบริการ systemd ของผู้ใช้ที่ `~/.config/systemd/user/pi-web.service` ตัวติดตั้งจะเขียน `ExecStart` ใหม่ให้เป็นพาธจริงของไบนารีที่ติดตั้ง หากมี Tailscale ให้ใช้ขณะรัน pi-web จะเผยแพร่เซิร์ฟเวอร์ localhost ด้วย Tailscale Serve HTTPS หากใช้ systemd ของผู้ใช้ไม่ได้ ให้รันเองด้วย `~/.pi/agent/bin/pi-web -o`

หากต้องการติดตั้งเฉพาะโปรเจกต์ใดโปรเจกต์หนึ่ง (แชร์กับทีมผ่าน `.pi/settings.json`):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

จากนั้นรีสตาร์ต pi (หรือรัน `/reload`) แล้วใช้ `/web`, `/pi-web`, `/remote`, `/refresh` จัดการโทเค็นการเข้าถึงของคุณด้วย `/pi-web token` และ `/pi-web set-token`

หาก npm ยกเลิกการทำงานด้วย `ENOTEMPTY` ขณะเปลี่ยนชื่อ `@ygncode/pi-web` ให้ลบไดเรกทอรีสำรองที่ซ่อนอยู่ซึ่ง npm ทิ้งค้างไว้ แล้วติดตั้งช่องทาง beta ใหม่:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### ติดตั้งด่วน (ไม่ต้องใช้เครื่องมือ build)

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

คำสั่งนี้จะดาวน์โหลดไบนารี pi-web ล่าสุด ติดตั้งไปที่ `/usr/local/bin` (`~/.pi/agent/bin` บน Windows) และตั้งค่าให้เริ่มอัตโนมัติเมื่อเข้าสู่ระบบ ไม่ต้องมี Go, Node หรือ pi

### ดาวน์โหลดไบนารี

ไบนารีที่ build ไว้ล่วงหน้าแนบอยู่กับ [GitHub Release](https://github.com/ygncode/pi-web/releases) แต่ละรายการ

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

จากนั้นย้ายไปไว้ใน PATH ของคุณ:

```bash
cp pi-web ~/.pi/agent/bin/
# or system-wide:
sudo cp pi-web /usr/local/bin/
```

### Build จากซอร์ส

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build   # builds the Vite bundle, then embeds it into the Go binary

# optional: put it on PATH
cp pi-web ~/.pi/agent/bin/
```

บันเดิลฟรอนต์เอนด์ถูกฝังโดย `web/assets_embed.go` ดังนั้น `go build` จึงต้องมี
`web/dist` อยู่ก่อน `make build` ทำทั้งสองขั้นตอนตามลำดับให้ หากคุณ build
เอง ให้รัน `npm --prefix web install && npm --prefix web run build` ก่อน
`go build ./cmd/pi-web`

### พัฒนาควบคู่กับอินสแตนซ์ที่ติดตั้งไว้

ปล่อยให้อินสแตนซ์ที่ติดตั้งไว้ทำงานบนพอร์ต `31415` ต่อไป แล้วเริ่มซอร์ส
ที่เช็กเอาต์ไว้ในโหมดพัฒนา:

```bash
make dev
```

เปิด `http://127.0.0.1:31416` คำสั่ง `make dev` จะตั้งค่าสภาพแวดล้อมการพัฒนาภายใน
`PI_WEB_DEV=1` ดังนั้นซอร์สที่เช็กเอาต์ไว้จะใช้เซสชัน การตั้งค่า และ
ข้อมูล SQLite ร่วมกับอินสแตนซ์ที่ติดตั้งไว้ โดยแยกไฟล์ล็อกรันไทม์และไฟล์สถานะ
สำหรับการพัฒนาออกต่างหาก อินสแตนซ์ที่ติดตั้งตามปกติและที่เปิดด้วยตนเอง
จะไม่เปลี่ยนแปลงและยังคงพฤติกรรมแบบอินสแตนซ์เดียวตามเดิม

เพื่อป้องกันงานอัตโนมัติซ้ำซ้อน โหมดพัฒนาจะไม่รันลูปกำหนดเวลา
ตัวระบายคิวแชต การตั้งชื่ออัตโนมัติ หรือการแจ้งเตือนแบบพุช ส่วนคำขอ
โดยตรงที่ส่งผ่าน UI สำหรับการพัฒนายังคงทำงานได้ อย่าสั่งงานเซสชันแชต
เดียวกันจากทั้งสองอินสแตนซ์พร้อมกัน เพราะแต่ละโปรเซสมีตัวจัดการ RPC worker
ของตัวเอง

`make dev` ต้องใช้ [Air](https://github.com/air-verse/air) สำหรับ hot reload ของ Go:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` เป็นกลไกภายในสำหรับชุดเครื่องมือพัฒนา ไม่ใช่โหมดหลายอินสแตนซ์
ที่รองรับสำหรับการใช้งานจริง

## ถอนการติดตั้ง

```bash
pi remove npm:@ygncode/pi-web@beta
```

คำสั่งนี้จะรันสคริปต์ `preuninstall` ของแพ็กเกจ (`uninstall.sh` หรือ `uninstall.ps1`
บน Windows) ซึ่งจะหยุดอินสแตนซ์ที่กำลังทำงานและลบ:

- ไบนารี pi-web (`~/.pi/agent/bin/pi-web` หรือ `/usr/local/bin/pi-web` สำหรับการติดตั้งแบบสแตนด์อโลน)
- ไฟล์เวอร์ชัน (`~/.pi/agent/pi-web-version`)
- ไฟล์สถานะรันไทม์ (`~/.pi/agent/pi-web/pi-web-state.json`)
- การตั้งค่าเริ่มอัตโนมัติ (launchd plist บน macOS, บริการ systemd ของผู้ใช้บน Linux, รายการ Run key และสคริปต์ตัวเรียกใช้บน Windows)

ข้อมูลของคุณจะถูกเก็บไว้ เพื่อให้การติดตั้งใหม่ในภายหลังทำงานต่อจากที่ค้างไว้ได้:
`~/.pi/agent/pi-web.sqlite`, ไฟล์เซสชันของคุณใต้ `~/.pi/agent/sessions/`
และ `~/.config/pi-web/env` (รวมถึง `PI_WEB_TOKEN`) หากต้องการเริ่มใหม่ทั้งหมด ให้ลบรายการเหล่านี้ด้วยตนเอง

## การใช้งาน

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

โดยค่าเริ่มต้น pi-web จะ bind กับ `127.0.0.1` หาก Tailscale ทำงานอยู่พร้อม MagicDNS **และตั้งค่า `PI_WEB_TOKEN` ไว้** pi-web จะรัน `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` ด้วย และพิมพ์ URL HTTPS ของ tailnet ออกมา หากไม่มีโทเค็น pi-web จะอยู่เฉพาะบน loopback และข้าม Tailscale Serve เพื่อให้เครื่องอื่นใน tailnet เข้าถึงเอเจนต์โดยไม่ยืนยันตัวตนไม่ได้ การ bind แบบ non-loopback ที่ระบุอย่างชัดเจนทุกกรณีต้องตั้งค่า `PI_WEB_TOKEN` ด้วยเช่นกัน ส่ง `--insecure` เพื่อข้ามข้อกำหนดนี้สำหรับการทดสอบภายในเครื่อง

## การเข้าถึงจากระยะไกล

ปล่อยให้ pi-web รับการเชื่อมต่อภายในเครื่อง แล้วใช้ URL HTTPS ของ Tailscale ที่พิมพ์ออกมาจากโทรศัพท์หรือแล็ปท็อปของคุณบน tailnet

บน macOS ให้ติดตั้งและเปิด Tailscale แบบโต้ตอบ อนุมัติข้อความแจ้งขอสิทธิ์ผู้ดูแลระบบ แล้วลงชื่อเข้าใช้ จากนั้นรัน `/pi-web restart` ตามด้วย `/remote`

บน Linux ให้อนุญาตผู้ใช้ของคุณจัดการ Tailscale ก่อนติดตั้ง/รัน pi-web มิฉะนั้น `tailscale serve` อาจต้องใช้ sudo และการเริ่มอัตโนมัติอาจล้มเหลว:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> โดยค่าเริ่มต้น pi-web จะปฏิเสธการ bind กับที่อยู่แบบ non-loopback เว้นแต่จะตั้งค่า `PI_WEB_TOKEN` ไว้ — มิฉะนั้นใครก็ตามที่เข้าถึงที่อยู่ที่ bind ไว้ได้จะสามารถดูเซสชันและส่งคำสั่งให้ pi ได้ หากต้องการข้ามการป้องกันนี้เพื่อทดสอบในเครือข่ายภายใน ให้ส่ง `--insecure` **อย่าใช้ `--insecure` บน Tailscale หรือที่อยู่ใด ๆ ที่เข้าถึงได้จากภายนอกเครื่องของคุณ**
>
> ไคลเอนต์สามารถส่งโทเค็นผ่านเฮดเดอร์ `Authorization: Bearer <token>`, เฮดเดอร์ `X-Pi-Token` หรือส่งครั้งเดียวผ่าน `?token=<token>` (หรือหน้าขอเข้าสู่ระบบ) เมื่อโทเค็นมาทาง query string pi-web จะตั้งคุกกี้ `pi_token` และเปลี่ยนเส้นทางไปยัง URL เดิมที่ตัดโทเค็นออกแล้ว เพื่อไม่ให้โทเค็นค้างอยู่ในแถบที่อยู่หรือประวัติเบราว์เซอร์ แนะนำให้ใช้แบบเฮดเดอร์สำหรับสคริปต์และระบบอัตโนมัติ

## แชตผ่านเบราว์เซอร์

เปิดหน้าเซสชันแล้วใช้ช่องเขียนข้อความด้านล่างเพื่อทำงานต่อในเซสชันนั้นโดยตรง

- `Enter` ส่งข้อความ, `Shift+Enter` ขึ้นบรรทัดใหม่
- วางรูปภาพลงในช่องเขียนข้อความโดยตรง หรือเลือกด้วยปุ่มแนบไฟล์
- ตัวเลือกโมเดลและตัวเลือกระดับการคิดอยู่ในแถบเครื่องมือของช่องเขียนข้อความ — การเปลี่ยนแปลงจะมีผลกับ pi worker เบื้องหลังทันที
- ขณะที่ pi กำลังทำงาน `Enter` จะเข้าคิวข้อความไว้จนกว่าการรันจะสิ้นสุด และ `Ctrl+Enter` (หรือ `⌘Enter`) จะปรับทิศทางคำตอบปัจจุบัน บนโทรศัพท์ ให้เข้าคิวข้อความแล้วแตะลูกศรในแถวของข้อความนั้นเพื่อปรับทิศทาง ปุ่มหยุดใช้ยกเลิกการรัน
- พิมพ์ `/` ที่ต้นข้อความเพื่อเรียกเทมเพลตพรอมต์และสกิล หรือพิมพ์ `@` ที่ใดก็ได้เพื่อใส่พาธไฟล์หรือโฟลเดอร์
- แต่ละเซสชันที่ใช้งานอยู่จะมี worker `pi --mode rpc` เฉพาะของตัวเอง เซสชันต่าง ๆ จึงไม่ขัดขวางกัน

## การแชร์เซสชัน

เปิดเมนูการดำเนินการของเซสชันในหน้าเซสชัน แล้วเลือก **แชร์** เพื่อสร้าง GitHub Gist แบบลับ

ข้อกำหนด:
- ติดตั้ง `gh` แล้ว
- ทำ `gh auth login` เสร็จแล้ว

การแชร์จะส่งคืน:
- URL ของ gist แบบลับ
- URL แสดงตัวอย่างที่ `https://pi.dev/session/#<gistId>`

Gist ที่แชร์เป็นสแนปช็อตและไม่อัปเดตสด

## เริ่มอัตโนมัติเมื่อเข้าสู่ระบบ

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

> หากต้องการให้บริการเริ่มตอนบูต (ก่อนเข้าสู่ระบบ) ให้ใช้บริการระดับระบบแทน:
> คัดลอก `init/pi-web.service` ไปที่ `/etc/systemd/system/` แล้วใช้ `sudo systemctl`

### Windows

ตัวติดตั้งจะตั้งค่านี้ให้อัตโนมัติโดยไม่ต้องใช้สิทธิ์ผู้ดูแลระบบ: รายการ
`pi-web` ใต้ `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`
จะเรียก `~/.config/pi-web/pi-web-start.vbs` เมื่อเข้าสู่ระบบ ซึ่งจะเริ่มไบนารี
แบบซ่อน (ไม่มีหน้าต่างคอนโซล) หลังจากโหลด `~/.config/pi-web/env`
(`PI_WEB_TOKEN`, `PATH`, ...)

หากต้องการจัดการด้วยตนเอง:

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

บน Windows ไม่มีระบบกำกับดูแลบริการ: หาก pi-web แครช จะหยุดทำงานไป
จนกว่าจะเข้าสู่ระบบครั้งถัดไป (launchd/systemd จะรีสตาร์ตให้อัตโนมัติบน
แพลตฟอร์มอื่น)
