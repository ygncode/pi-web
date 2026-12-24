# การติดตั้งและการใช้งาน

## ฟีเจอร์

### การควบคุมระยะไกล

- ดำเนินเซสชันใดก็ได้ต่อจากเบราว์เซอร์ด้วยข้อความหรือไฟล์แนบรูปภาพ
- ชี้แนวทางการตอบกลับที่กำลังทำงานด้วยข้อความติดตาม หรือจัดคิวข้อความไว้ส่งเมื่อทำงานเสร็จ
- พาเลตต์ `/` สำหรับเทมเพลตพรอมป์ต์และสกิล, การเติมข้อความอัตโนมัติ `@` สำหรับไฟล์และโฟลเดอร์ในโปรเจกต์
- เริ่มเซสชันใหม่ทั้งหมดกับพาธโปรเจกต์ใดก็ได้จาก UI บนเว็บโดยตรง
- สลับโมเดลและเลือกเลเวลการคิดในเบราว์เซอร์ แยกตามเซสชัน
- สถานะเวิร์กเกอร์แยกตามเซสชัน (idle / running / error) พร้อมกู้คืนอัตโนมัติเมื่อเวิร์กเกอร์ขัดข้อง
- หลายเซสชันทำงานแบบขนาน — เริ่มงานในเซสชันหนึ่งและดูอีกเซสชันสตรีมได้
- ตารางเวลาที่รันพรอมป์ต์ตามตัวจับเวลา (`/schedules`) โดยแต่ละครั้งรันในเซสชันใหม่
- แชตข้างเคียงแบบ btw ลอยตัวสำหรับคำถามด่วนข้างเซสชัน
- ตรวจสอบ git diff ที่ยังไม่คอมมิต แสดงความคิดเห็นบนบรรทัด และส่งรีวิวให้ pi
- `PI_WEB_TOKEN` สำหรับการเปิดให้เข้าถึงผ่าน LAN อย่างปลอดภัย — จำเป็นโดยค่าเริ่มต้นสำหรับการผูกกับที่อยู่ที่ไม่ใช่ loopback อย่างชัดเจนใด ๆ

### การอ่านเซสชัน

- เรียกดูเซสชันตามโปรเจกต์ ค้นหาตามชื่อ และนำทางผ่านแผนผังข้อความทั้งหมด
- เปลี่ยนชื่อเซสชัน และเก็บถาวรหรือลบเซสชันหรือทั้งโปรเจกต์จากแถบด้านข้าง
- ตั้งชื่อเซสชันอัตโนมัติ
- แท็บอาร์ติแฟกต์สำหรับไฟล์ที่เอเจนต์เขียนและบล็อกโค้ดขนาดใหญ่; บันทึกย่อและคำอธิบายประกอบอยู่ในแถบด้านข้างเดียวกัน
- อัปเดตแบบเพิ่มพูนสด ๆ ขณะ pi ยังทำงานอยู่ (ผ่าน fsnotify; ความหน่วง ~ms)
- โหมดติดตามสำหรับเฝ้าดูเซสชันที่กำลังทำงาน
- ลิงก์ตรงไปยังข้อความแต่ละรายการ
- โทเค็น ค่าใช้จ่าย และการใช้โมเดลแยกตามเซสชัน
- การแจ้งเตือนด้วยเสียง เบราว์เซอร์ และ (ผ่าน HTTPS) push เมื่อการตอบกลับพร้อม
- ดาวน์โหลดเซสชันเป็น JSONL
- แชร์สแนปช็อตแบบสแตติกเป็น GitHub Gist แบบลับ
- คำสั่ง pi `/web`, `/remote`, `/refresh` และ `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) สำหรับเปิดเซสชัน, QR ระยะไกล, ซิงก์เซสชัน และจัดการเซิร์ฟเวอร์กับโทเค็นของมัน
- `/skill:pi-web-schedule`, `/skill:pi-web-notes`, `/skill:pi-web-settings` (`pi-web-ctl`) เพื่อให้เซสชันจัดการตารางเวลา สมุดจดโปรเจกต์ และการตั้งค่าด้วยภาษาธรรมชาติได้

## ข้อกำหนด

- [Go](https://go.dev) 1.25+ (เฉพาะเมื่อสร้างจากซอร์ส)
- `pi` บน `PATH` ของคุณสำหรับแชตในเบราว์เซอร์/สลับโมเดล
- ไม่บังคับ: `gh` สำหรับการแชร์
- บน Windows: pi ต้องมีเชลล์ bash สำหรับเครื่องมือเชลล์ของมัน — [Git for Windows](https://git-scm.com/download/win) ก็เพียงพอ (ดูเอกสาร Windows ของ pi)

## การติดตั้ง

### แพ็กเกจ Pi (แนะนำ)

```bash
pi install npm:@ygncode/pi-web@beta
```

คำสั่งเดียวนี้:
- ติดตั้งแพ็กเกจ npm ของ pi ไว้ใต้ไดเรกทอรีแพ็กเกจของ pi
- รันสคริปต์ `postinstall` ของแพ็กเกจ (`install.sh` หรือ `install.ps1` บน Windows)
- ดาวน์โหลดไบนารี pi-web ที่ตรงกับเวอร์ชันแพ็กเกจและแพลตฟอร์มของคุณจาก GitHub Releases
- ติดตั้งไว้ที่ `~/.pi/agent/bin/pi-web` (`pi-web.exe` บน Windows)
- ตั้งค่าการเริ่มทำงานอัตโนมัติเมื่อเข้าสู่ระบบ (launchd บน macOS, systemd บน Linux, ตัวเรียกใช้ในคีย์ Run บน Windows)
- ลงทะเบียนคำสั่ง pi `/web`, `/remote`, `/refresh` และ `/pi-web` (รัน `/pi-web help` เพื่อดูคำสั่งย่อย รวมถึง `token` และ `set-token`)

การตั้งชื่อเซสชันอัตโนมัติถูกสร้างไว้ใน pi-web (ไม่ใช่ส่วนขยาย) และตั้งค่าบนหน้า `/settings` เปิดใช้งานโดยค่าเริ่มต้น: pi-web ตั้งชื่อเซสชันอัตโนมัติโดยใช้ฮิวริสติกแบบใช้คำในตัวที่ไม่เสียค่าใช้จ่าย (ไม่ใช้ AI) และตั้งชื่อใหม่ทุกครั้งที่มีข้อความใหม่ คุณสามารถเปลี่ยนไปตั้งชื่อเพียงครั้งเดียวต่อเซสชัน และ/หรือเลือกโมเดลเพื่อเขียนชื่อที่ชาญฉลาดขึ้นแทนการใช้ฮิวริสติก

บน Linux การเริ่มอัตโนมัติถูกตั้งค่าเป็นบริการ systemd ของผู้ใช้ที่ `~/.config/systemd/user/pi-web.service` ตัวติดตั้งจะเขียน `ExecStart` ใหม่ให้เป็นพาธไบนารีที่ติดตั้งจริง หากมี Tailscale ในขณะรัน pi-web จะเผยแพร่เซิร์ฟเวอร์ localhost ผ่าน Tailscale Serve HTTPS หากไม่มี systemd ของผู้ใช้ ให้รันเองด้วย `~/.pi/agent/bin/pi-web -o`

เพื่อติดตั้งเฉพาะโปรเจกต์ใดโปรเจกต์หนึ่ง (แชร์กับทีมผ่าน `.pi/settings.json`):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

จากนั้นรีสตาร์ต pi (หรือรัน `/reload`) แล้วใช้ `/web`, `/pi-web`, `/remote`, `/refresh` จัดการโทเค็นการเข้าถึงของคุณด้วย `/pi-web token` และ `/pi-web set-token`

หาก npm หยุดกลางทางด้วย `ENOTEMPTY` ขณะเปลี่ยนชื่อ `@ygncode/pi-web` ให้ลบไดเรกทอรีสำรองที่ซ่อนอยู่และค้างเก่าของ npm แล้วติดตั้งช่องทาง beta ใหม่:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### ติดตั้งด่วน (ไม่ต้องใช้เครื่องมือบิลด์)

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

สิ่งนี้จะดาวน์โหลดไบนารี pi-web ล่าสุด ติดตั้งไว้ที่ `/usr/local/bin` (`~/.pi/agent/bin` บน Windows) และตั้งค่าการเริ่มทำงานอัตโนมัติเมื่อเข้าสู่ระบบ ไม่ต้องใช้ Go, Node หรือ pi

### ดาวน์โหลดไบนารี

ไบนารีที่สร้างไว้ล่วงหน้าจะแนบอยู่ใน[รีลีสของ GitHub](https://github.com/ygncode/pi-web/releases) แต่ละรายการ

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

### สร้างจากซอร์ส

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build   # builds the Vite bundle, then embeds it into the Go binary

# optional: put it on PATH
cp pi-web ~/.pi/agent/bin/
```

ฟรอนต์เอนด์บันเดิลถูกฝังโดย `web/assets_embed.go` ดังนั้น `go build` จึงต้องมี `web/dist` อยู่ก่อน `make build` จะทำทั้งสองขั้นตอนตามลำดับ หากคุณสร้างเอง ให้รัน `npm --prefix web install && npm --prefix web run build` ก่อน `go build ./cmd/pi-web`

### พัฒนาควบคู่กับอินสแตนซ์ที่ติดตั้งไว้

ปล่อยอินสแตนซ์ที่ติดตั้งไว้ทำงานบนพอร์ต `31415` จากนั้นเริ่มซอร์สที่เช็กเอาต์มาในโหมดพัฒนา:

```bash
make dev
```

เปิด `http://127.0.0.1:31416` `make dev` ตั้งค่าสภาพแวดล้อมการพัฒนาภายใน `PI_WEB_DEV=1` ดังนั้นซอร์สที่เช็กเอาต์มาจะใช้เซสชัน การตั้งค่า และข้อมูล SQLite ร่วมกับอินสแตนซ์ที่ติดตั้งไว้ ขณะที่ยังมีล็อกการทำงานและไฟล์สถานะแยกต่างหากสำหรับการพัฒนา อินสแตนซ์ที่ติดตั้งตามปกติและที่เปิดใช้งานด้วยมือจะไม่เปลี่ยนแปลงและยังคงพฤติกรรมอินสแตนซ์เดียวแบบเดิมไว้

เพื่อป้องกันงานอัตโนมัติซ้อนกัน โหมดพัฒนาจะไม่รันลูปตารางเวลา ตัวระบายคิวแชต การตั้งชื่ออัตโนมัติ หรือการแจ้งเตือนแบบ push คำขอโดยตรงที่ส่งผ่าน UI การพัฒนายังคงทำงานได้ อย่าขับเคลื่อนเซสชันแชตเดียวกันจากทั้งสองอินสแตนซ์พร้อมกัน แต่ละโปรเซสมีตัวจัดการเวิร์กเกอร์ RPC ของตัวเอง

`make dev` ต้องใช้ [Air](https://github.com/air-verse/air) สำหรับการโหลด Go ใหม่แบบร้อน (hot reload):

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` เป็นกลไกฮาร์เนสสำหรับการพัฒนา ไม่ใช่โหมดหลายอินสแตนซ์สำหรับโปรดักชันที่รองรับ

## การถอนการติดตั้ง

```bash
pi remove npm:@ygncode/pi-web@beta
```

สิ่งนี้จะรันสคริปต์ `preuninstall` ของแพ็กเกจ (`uninstall.sh` หรือ `uninstall.ps1` บน Windows) ซึ่งจะหยุดอินสแตนซ์ที่กำลังทำงานและลบ:

- ไบนารี pi-web (`~/.pi/agent/bin/pi-web` หรือ `/usr/local/bin/pi-web` สำหรับการติดตั้งแบบสแตนด์อโลน)
- ไฟล์เวอร์ชัน (`~/.pi/agent/pi-web-version`)
- ไฟล์สถานะขณะทำงาน (`~/.pi/agent/pi-web/pi-web-state.json`)
- การตั้งค่าเริ่มอัตโนมัติ (launchd plist บน macOS, บริการ systemd ของผู้ใช้บน Linux, รายการคีย์ Run + สคริปต์ตัวเรียกใช้บน Windows)

ข้อมูลของคุณจะถูกเก็บรักษาไว้เพื่อให้การติดตั้งใหม่ภายหลังเริ่มต่อจากจุดที่คุณค้างไว้: `~/.pi/agent/pi-web.sqlite`, ไฟล์เซสชันของคุณใต้ `~/.pi/agent/sessions/` และ `~/.config/pi-web/env` (รวมถึง `PI_WEB_TOKEN`) ลบไฟล์เหล่านั้นด้วยมือหากคุณต้องการเริ่มต้นใหม่ทั้งหมด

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

โดยค่าเริ่มต้น pi-web จะผูกกับ `127.0.0.1` หาก Tailscale ทำงานอยู่พร้อม MagicDNS **และมีการตั้งค่า `PI_WEB_TOKEN`** pi-web จะรัน `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` ด้วยและพิมพ์ URL HTTPS ของ tailnet ออกมา หากไม่มีโทเค็น pi-web จะอยู่ในโหมด loopback เท่านั้นและข้าม Tailscale Serve ดังนั้นเครื่องอื่นใน tailnet จะไม่สามารถเข้าถึงเอเจนต์โดยไม่ผ่านการยืนยันตัวตนได้ การผูกกับที่อยู่ที่ไม่ใช่ loopback อย่างชัดเจนใด ๆ ก็ต้องตั้งค่า `PI_WEB_TOKEN` เช่นกัน ส่ง `--insecure` เพื่อข้ามการป้องกันนี้สำหรับการทดสอบในเครื่อง

## การเข้าถึงระยะไกล

เปิดให้ pi-web รับฟังในเครื่องไว้ จากนั้นใช้ URL HTTPS ของ Tailscale ที่พิมพ์ออกมาจากโทรศัพท์หรือแล็ปท็อปของคุณใน tailnet

บน macOS ให้ติดตั้งและเปิด Tailscale ในโหมดอินเทอร์แอกทีฟ อนุมัติพรอมป์ต์ผู้ดูแลระบบ แล้วลงชื่อเข้าใช้ จากนั้นรัน `/pi-web restart` ตามด้วย `/remote`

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

> โดยค่าเริ่มต้น pi-web จะปฏิเสธการผูกกับที่อยู่ที่ไม่ใช่ loopback เว้นแต่จะมีการตั้งค่า `PI_WEB_TOKEN` — มิฉะนั้นใครก็ตามที่เข้าถึงที่อยู่ที่ผูกไว้ได้อาจดูเซสชันและส่งคำสั่งถึง pi ได้ หากต้องการข้ามการป้องกันนี้สำหรับการทดสอบในเครือข่ายท้องถิ่น ให้ส่ง `--insecure` **อย่าใช้ `--insecure` บน Tailscale หรือที่อยู่ใดก็ตามที่เข้าถึงได้จากภายนอกเครื่องของคุณ**
>
> ไคลเอนต์สามารถส่งโทเค็นผ่านเฮดเดอร์ `Authorization: Bearer <token>` เฮดเดอร์ `X-Pi-Token` หรือส่งครั้งเดียวผ่าน `?token=<token>` (หรือพรอมป์ต์เข้าสู่ระบบ) เมื่อโทเค็นมาทางสตริงคิวรี pi-web จะตั้งคุกกี้ `pi_token` และเปลี่ยนเส้นทางไปยัง URL เดียวกันโดยตัดโทเค็นออก เพื่อไม่ให้ค้างอยู่ในแถบที่อยู่หรือประวัติเบราว์เซอร์ สำหรับสคริปต์และระบบอัตโนมัติควรใช้รูปแบบเฮดเดอร์มากกว่า

## แชตในเบราว์เซอร์

เปิดหน้าเซสชันและใช้ช่องเขียนข้อความด้านล่างเพื่อดำเนินเซสชันเดิมนั้นต่อ

- `Enter` ส่ง, `Shift+Enter` ขึ้นบรรทัดใหม่
- วางรูปภาพลงในช่องเขียนข้อความโดยตรง หรือเลือกรูปด้วยปุ่มแนบ
- ตัวเลือกโมเดลและตัวเลือกระดับการคิดอยู่ในแถบเครื่องมือของช่องเขียนข้อความ — การเปลี่ยนแปลงมีผลกับเวิร์กเกอร์ pi ที่อยู่เบื้องหลังทันที
- ขณะที่ pi กำลังทำงาน `Enter` จะชี้แนวทางการตอบกลับปัจจุบัน ส่วนปุ่ม Queue จะพักข้อความไว้จนกว่าการทำงานจะสิ้นสุด
- พิมพ์ `/` ที่ต้นข้อความสำหรับเทมเพลตพรอมป์ต์และสกิล หรือ `@` ที่ใดก็ได้สำหรับพาธไฟล์หรือโฟลเดอร์
- เซสชันที่ใช้งานอยู่แต่ละเซสชันมีเวิร์กเกอร์ `pi --mode rpc` เฉพาะของตัวเอง ดังนั้นเซสชันต่าง ๆ จึงไม่บล็อกกัน

## การแชร์เซสชัน

เปิดเมนูการดำเนินการของเซสชันในหน้าเซสชัน แล้วเลือก **แชร์** เพื่อสร้าง GitHub Gist แบบลับ

ข้อกำหนด:
- ติดตั้ง `gh` แล้ว
- ดำเนินการ `gh auth login` เสร็จแล้ว

การแชร์จะให้:
- URL ของ Gist แบบลับ
- URL ตัวอย่างที่ `https://pi.dev/session/#<gistId>`

Gist ที่แชร์เป็นสแนปช็อตและไม่อัปเดตแบบสด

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

> หากต้องการให้บริการเริ่มทำงานตอนบูต (ก่อนเข้าสู่ระบบ) ให้ใช้บริการระดับระบบแทน:
> คัดลอก `init/pi-web.service` ไปที่ `/etc/systemd/system/` และใช้ `sudo systemctl`

### Windows

ตัวติดตั้งจะตั้งค่าสิ่งนี้ให้อัตโนมัติโดยไม่ต้องใช้สิทธิ์ผู้ดูแลระบบ: รายการ `pi-web` ใต้ `HKCU\Software\Microsoft\Windows\CurrentVersion\Run` จะเรียก `~/.config/pi-web/pi-web-start.vbs` เมื่อเข้าสู่ระบบ ซึ่งจะเริ่มไบนารีแบบซ่อน (ไม่มีหน้าต่างคอนโซล) หลังจากโหลด `~/.config/pi-web/env` (`PI_WEB_TOKEN`, `PATH`, ...)

หากต้องการจัดการด้วยมือ:

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

บน Windows ไม่มีการกำกับดูแลบริการ: หาก pi-web ขัดข้อง มันจะหยุดทำงานจนกว่าจะเข้าสู่ระบบครั้งถัดไป (launchd/systemd จะรีสตาร์ตอัตโนมัติบนแพลตฟอร์มอื่น)
