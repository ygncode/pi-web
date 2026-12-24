# การติดตั้งและการใช้งาน

## คุณสมบัติ

### การควบคุมระยะไกล

- ทำต่อเซสชันใดก็ได้จากเบราว์เซอร์ด้วยข้อความหรือไฟล์แนบรูปภาพ
- บังคับทิศทางการตอบกลับที่กำลังทำงานด้วยข้อความติดตาม หรือจัดคิวข้อความเพื่อส่งเมื่อการตอบกลับเสร็จสิ้น
- พาเลต `/` สำหรับเทมเพลตพรอมต์และสกิล, การเติมข้อความอัตโนมัติด้วย `@` สำหรับไฟล์และโฟลเดอร์ในโปรเจกต์
- เริ่มเซสชันใหม่เอี่ยมกับพาธโปรเจกต์ใดก็ได้ จาก UI เว็บโดยตรง
- สลับโมเดลและเลือกเลเวลการคิดในเบราว์เซอร์ แยกตามเซสชัน
- สถานะเวิร์กเกอร์รายเซสชัน (idle / running / error) พร้อมการกู้คืนอัตโนมัติเมื่อเกิดข้อขัดข้อง
- หลายเซสชันทำงานพร้อมกัน — เริ่มงานในเซสชันหนึ่งและดูสตรีมของอีกเซสชัน
- ตารางเวลาที่รันพรอมต์ตามตัวจับเวลา (`/schedules`) โดยแต่ละครั้งรันในเซสชันใหม่
- แชตด้านข้างแบบลอยสำหรับคำถามด่วนข้างเซสชัน
- ตรวจสอบ git diff ที่ยังไม่ได้คอมมิต แสดงความเห็นในบรรทัด และส่งรีวิวไปยัง pi
- `PI_WEB_TOKEN` สำหรับการเปิดเผยใน LAN อย่างปลอดภัย — จำเป็นโดยค่าเริ่มต้นสำหรับการผูกกับที่อยู่แบบ non-loopback ใดๆ

### การอ่านเซสชัน

- เรียกดูเซสชันตามโปรเจกต์ ค้นหาตามชื่อ และนำทางในแผนผังข้อความทั้งหมด
- เปลี่ยนชื่อเซสชัน และเก็บถาวรหรือลบเซสชันหรือทั้งโปรเจกต์ได้จากแถบด้านข้าง
- ชื่อเซสชันอัตโนมัติ
- แท็บ Artifacts สำหรับไฟล์ที่เอเจนต์เขียนและบล็อกโค้ดขนาดใหญ่; โน้ตและคำอธิบายประกอบในแถบด้านข้างเดียวกัน
- การอัปเดตแบบเพิ่มทีละส่วนแบบสดขณะที่ pi ยังทำงานอยู่ (ผ่าน fsnotify; ความหน่วงระดับ ~ms)
- โหมด Follow สำหรับติดตามเซสชันที่กำลังทำงาน
- ลิงก์ตรงไปยังข้อความแต่ละข้อความ
- การใช้โทเคน ค่าใช้จ่าย และโมเดลรายเซสชัน
- การแจ้งเตือนด้วยเสียง เบราว์เซอร์ และ (ผ่าน HTTPS) push เมื่อการตอบกลับพร้อม
- ดาวน์โหลดเซสชันเป็น JSONL
- แชร์สแนปช็อตแบบสแตติกเป็น GitHub Gist แบบลับ
- คำสั่ง pi `/web`, `/remote`, `/refresh` และ `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) สำหรับการเปิดเซสชัน, QR ระยะไกล, การซิงก์เซสชัน และการจัดการเซิร์ฟเวอร์และโทเคนของมัน
- `/skill:pi-web` (`pi-web-ctl`) เพื่อให้เซสชันสามารถสั่งงาน pi-web ด้วยภาษาธรรมชาติ: สร้าง เปลี่ยนชื่อ และส่งข้อความถึงเซสชัน เพิ่มโปรเจกต์ และจัดการตารางเวลา แผ่นจดบันทึกของโปรเจกต์ และการตั้งค่า

## ข้อกำหนด

- [Go](https://go.dev) 1.25+ (ใช้เฉพาะเมื่อสร้างจากซอร์สโค้ด)
- `pi` ใน `PATH` ของคุณสำหรับแชตในเบราว์เซอร์และการสลับโมเดล
- ไม่บังคับ: `gh` สำหรับการแชร์
- บน Windows: pi ต้องใช้เชลล์ bash สำหรับเครื่องมือเชลล์ของมัน — [Git for Windows](https://git-scm.com/download/win) ก็เพียงพอ (ดูเอกสาร Windows ของ pi)

## การติดตั้ง

### แพ็กเกจ Pi (แนะนำ)

```bash
pi install npm:@ygncode/pi-web@beta
```

คำสั่งเดียวนี้:
- ติดตั้งแพ็กเกจ npm ของ pi ไว้ในไดเรกทอรีแพ็กเกจของ pi
- รันสคริปต์ `postinstall` ของแพ็กเกจ (`install.sh`, หรือ `install.ps1` บน Windows)
- ดาวน์โหลดไบนารี pi-web ที่ตรงกับเวอร์ชันแพ็กเกจและแพลตฟอร์มของคุณจาก GitHub Releases
- ติดตั้งไปที่ `~/.pi/agent/bin/pi-web` (`pi-web.exe` บน Windows)
- ตั้งค่าการเริ่มทำงานอัตโนมัติเมื่อเข้าสู่ระบบ (launchd บน macOS, systemd บน Linux, ตัวเรียกใช้ผ่านคีย์ Run บน Windows)
- ลงทะเบียนคำสั่ง pi `/web`, `/remote`, `/refresh` และ `/pi-web` (รัน `/pi-web help` เพื่อดูคำสั่งย่อย รวมถึง `token` และ `set-token`)

การตั้งชื่อเซสชันอัตโนมัติสร้างไว้ใน pi-web (ไม่ใช่ส่วนขยาย) และตั้งค่าได้ที่หน้า `/settings` เปิดใช้งานเป็นค่าเริ่มต้น: pi-web ตั้งชื่อเซสชันโดยอัตโนมัติด้วยฮิวริสติกการจับคำที่มีมาให้โดยไม่เสียค่าใช้จ่าย (ไม่ใช้ AI) และเปลี่ยนชื่อใหม่ทุกครั้งที่มีข้อความใหม่ คุณสามารถเปลี่ยนเป็นตั้งชื่อครั้งเดียวต่อเซสชัน และ/หรือเลือกโมเดลเพื่อเขียนชื่อที่ฉลาดขึ้นแทนฮิวริสติกได้

บน Linux การเริ่มทำงานอัตโนมัติถูกตั้งค่าเป็นบริการ systemd ของผู้ใช้ที่ `~/.config/systemd/user/pi-web.service` ตัวติดตั้งจะเขียน `ExecStart` ใหม่ให้เป็นพาธไบนารีที่ติดตั้งจริง หากมี Tailscale ในขณะรัน pi-web จะเผยแพร่เซิร์ฟเวอร์ localhost ด้วย Tailscale Serve HTTPS หากไม่มี systemd ของผู้ใช้ ให้รันด้วยตนเองด้วย `~/.pi/agent/bin/pi-web -o`

หากต้องการติดตั้งเฉพาะโปรเจกต์ใดโปรเจกต์หนึ่ง (แชร์กับทีมผ่าน `.pi/settings.json`):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

จากนั้นรีสตาร์ต pi (หรือรัน `/reload`) และใช้ `/web`, `/pi-web`, `/remote`, `/refresh` จัดการโทเคนการเข้าถึงของคุณด้วย `/pi-web token` และ `/pi-web set-token`

หาก npm หยุดกลางคันด้วย `ENOTEMPTY` ขณะเปลี่ยนชื่อ `@ygncode/pi-web` ให้ลบไดเรกทอรีสำรองที่ซ่อนอยู่และค้างของ npm แล้วติดตั้งช่อง beta ใหม่:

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

คำสั่งนี้ดาวน์โหลดไบนารี pi-web ล่าสุด ติดตั้งไปที่ `/usr/local/bin` (`~/.pi/agent/bin` บน Windows) และตั้งค่าการเริ่มทำงานอัตโนมัติเมื่อเข้าสู่ระบบ ไม่ต้องใช้ Go, Node หรือ pi

### ดาวน์โหลดไบนารี

ไบนารีที่สร้างไว้ล่วงหน้าแนบอยู่ในแต่ละ [GitHub Release](https://github.com/ygncode/pi-web/releases)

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

### สร้างจากซอร์สโค้ด

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build   # builds the Vite bundle, then embeds it into the Go binary

# optional: put it on PATH
cp pi-web ~/.pi/agent/bin/
```

บันเดิลส่วนหน้าถูกฝังโดย `web/assets_embed.go` ดังนั้น `go build` จึงต้องมี
`web/dist` อยู่ก่อน `make build` จะทำทั้งสองขั้นตอนตามลำดับ; หากคุณบิลด์เอง ให้รัน
`npm --prefix web install && npm --prefix web run build` ก่อน
`go build ./cmd/pi-web`

### พัฒนาควบคู่กับอินสแตนซ์ที่ติดตั้งไว้

ปล่อยให้อินสแตนซ์ที่ติดตั้งทำงานอยู่บนพอร์ต `31415` แล้วเริ่มซอร์สโค้ดที่เช็กเอาต์ในโหมดพัฒนา:

```bash
make dev
```

เปิด `http://127.0.0.1:31416` `make dev` ตั้งค่าสภาพแวดล้อมการพัฒนาภายใน `PI_WEB_DEV=1` ดังนั้นซอร์สโค้ดที่เช็กเอาต์จะแชร์เซสชัน การตั้งค่า และข้อมูล SQLite กับอินสแตนซ์ที่ติดตั้งไว้ ขณะที่ยังมีล็อกและไฟล์สถานะของรันไทม์การพัฒนาแยกต่างหาก อินสแตนซ์ที่ติดตั้งตามปกติและที่เปิดด้วยตนเองไม่เปลี่ยนแปลง และยังคงพฤติกรรมอินสแตนซ์เดียวแบบเดิม

เพื่อป้องกันงานอัตโนมัติที่ซ้ำซ้อน โหมดพัฒนาจะไม่รันลูปตารางเวลา ตัวระบายคิวแชต การตั้งชื่ออัตโนมัติ หรือการแจ้งเตือนแบบ push คำขอโดยตรงที่ส่งผ่าน UI การพัฒนายังคงทำงานได้ อย่าขับเคลื่อนเซสชันแชตเดียวกันจากทั้งสองอินสแตนซ์พร้อมกัน แต่ละโปรเซสมีตัวจัดการเวิร์กเกอร์ RPC ของตัวเอง

`make dev` ต้องใช้ [Air](https://github.com/air-verse/air) สำหรับการโหลดซ้ำแบบ hot reload ของ Go:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` เป็นกลไกโครงสร้างสำหรับการพัฒนา ไม่ใช่โหมดหลายอินสแตนซ์สำหรับโปรดักชันที่รองรับ

## การถอนการติดตั้ง

```bash
pi remove npm:@ygncode/pi-web@beta
```

คำสั่งนี้รันสคริปต์ `preuninstall` ของแพ็กเกจ (`uninstall.sh` หรือ `uninstall.ps1`
บน Windows) ซึ่งจะหยุดอินสแตนซ์ที่กำลังทำงานและลบ:

- ไบนารี pi-web (`~/.pi/agent/bin/pi-web` หรือ `/usr/local/bin/pi-web` สำหรับการติดตั้งแบบสแตนด์อโลน)
- ไฟล์เวอร์ชัน (`~/.pi/agent/pi-web-version`)
- ไฟล์สถานะรันไทม์ (`~/.pi/agent/pi-web/pi-web-state.json`)
- การตั้งค่าการเริ่มอัตโนมัติ (launchd plist บน macOS, บริการ systemd ของผู้ใช้บน Linux, รายการคีย์ Run + สคริปต์ตัวเรียกใช้บน Windows)

ข้อมูลของคุณจะถูกเก็บไว้เพื่อให้การติดตั้งใหม่ในภายหลังทำต่อจากจุดที่คุณค้างไว้:
`~/.pi/agent/pi-web.sqlite`, ไฟล์เซสชันของคุณภายใต้ `~/.pi/agent/sessions/`
และ `~/.config/pi-web/env` (รวมถึง `PI_WEB_TOKEN`) ลบไฟล์เหล่านั้นด้วยตนเองหากต้องการเริ่มต้นใหม่ทั้งหมด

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

โดยค่าเริ่มต้น pi-web ผูกกับ `127.0.0.1` หาก Tailscale ทำงานอยู่พร้อม MagicDNS **และตั้งค่า `PI_WEB_TOKEN` ไว้** pi-web จะรัน `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` ด้วย และพิมพ์ URL HTTPS ของ tailnet หากไม่มีโทเคน pi-web จะทำงานเฉพาะบนลูปแบ็กและข้าม Tailscale Serve ดังนั้นเพียร์ใน tailnet จึงไม่สามารถเข้าถึงเอเจนต์โดยไม่มีการยืนยันตัวตนได้ การผูกกับที่อยู่แบบ non-loopback ใดๆ ที่ระบุชัดเจนก็ต้องตั้งค่า `PI_WEB_TOKEN` เช่นกัน ใช้ `--insecure` เพื่อข้ามการป้องกันนี้สำหรับการทดสอบในเครื่อง

## การเข้าถึงระยะไกล

ปล่อยให้ pi-web รอฟังในเครื่องไว้ แล้วใช้ URL HTTPS ของ Tailscale ที่พิมพ์ออกมาจากโทรศัพท์หรือแล็ปท็อปของคุณบน tailnet

บน macOS ให้ติดตั้งและเปิด Tailscale แบบอินเทอร์แอกทีฟ อนุมัติพรอมต์ผู้ดูแลระบบ และลงชื่อเข้าใช้ จากนั้นรัน `/pi-web restart` ตามด้วย `/remote`

บน Linux ให้อนุญาตให้ผู้ใช้ของคุณจัดการ Tailscale ก่อนติดตั้ง/รัน pi-web มิฉะนั้น `tailscale serve` อาจต้องใช้ sudo และการเริ่มทำงานอัตโนมัติอาจล้มเหลว:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> โดยค่าเริ่มต้น pi-web จะปฏิเสธการผูกกับที่อยู่แบบ non-loopback เว้นแต่ตั้งค่า `PI_WEB_TOKEN` ไว้ — มิฉะนั้นใครก็ตามที่เข้าถึงที่อยู่ที่ผูกไว้ได้อาจดูเซสชันและส่งคำสั่งไปยัง pi ได้ ใช้ `--insecure` เพื่อข้ามการป้องกันนี้สำหรับการทดสอบในเครือข่ายท้องถิ่น **อย่าใช้ `--insecure` บน Tailscale หรือที่อยู่ใดก็ตามที่เข้าถึงได้จากภายนอกเครื่องของคุณ**
>
> ไคลเอนต์สามารถส่งโทเคนผ่านเฮดเดอร์ `Authorization: Bearer <token>`, เฮดเดอร์ `X-Pi-Token` หรือครั้งเดียวผ่าน `?token=<token>` (หรือพรอมต์เข้าสู่ระบบ) เมื่อโทเคนมาทางสตริงคิวรี pi-web จะตั้งคุกกี้ `pi_token` และเปลี่ยนเส้นทางไปยัง URL เดียวกันโดยตัดโทเคนออก เพื่อไม่ให้ค้างอยู่ในแถบที่อยู่หรือประวัติเบราว์เซอร์ ควรใช้รูปแบบเฮดเดอร์สำหรับสคริปต์และระบบอัตโนมัติ

## แชตในเบราว์เซอร์

เปิดหน้าเซสชันและใช้ช่องเขียนข้อความด้านล่างเพื่อทำต่อเซสชันนั้นโดยตรง

- `Enter` ส่ง, `Shift+Enter` แทรกบรรทัดใหม่
- วางรูปภาพลงในช่องเขียนข้อความได้โดยตรง หรือเลือกรูปภาพด้วยปุ่มแนบ
- ตัวเลือกโมเดลและตัวเลือกระดับการคิดอยู่ในแถบเครื่องมือของช่องเขียนข้อความ — การเปลี่ยนแปลงมีผลกับเวิร์กเกอร์ pi ที่อยู่เบื้องหลังทันที
- ขณะที่ pi กำลังทำงาน `Enter` จะบังคับทิศทางการตอบกลับปัจจุบัน ส่วนปุ่ม Queue จะเก็บข้อความไว้จนกว่าการรันจะสิ้นสุด
- พิมพ์ `/` ที่ต้นข้อความเพื่อใช้เทมเพลตพรอมต์และสกิล หรือพิมพ์ `@` ที่ใดก็ได้เพื่อเลือกพาธไฟล์หรือโฟลเดอร์
- เซสชันที่ทำงานแต่ละเซสชันมีเวิร์กเกอร์ `pi --mode rpc` ของตัวเองโดยเฉพาะ ดังนั้นเซสชันต่างๆ จึงไม่บล็อกกัน

## การแชร์เซสชัน

เปิดเมนูการกระทำของเซสชันในหน้าเซสชันและเลือก **Share** เพื่อสร้าง GitHub Gist แบบลับ

ข้อกำหนด:
- ติดตั้ง `gh` แล้ว
- ทำ `gh auth login` เสร็จแล้ว

การแชร์จะคืนค่า:
- URL ของ gist แบบลับ
- URL ตัวอย่างที่ `https://pi.dev/session/#<gistId>`

gist ที่แชร์เป็นสแนปช็อตและไม่มีการอัปเดตแบบสด

## เริ่มทำงานอัตโนมัติเมื่อเข้าสู่ระบบ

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

> เพื่อให้บริการเริ่มทำงานตอนบูต (ก่อนเข้าสู่ระบบ) ให้ใช้บริการของระบบแทน:
> คัดลอก `init/pi-web.service` ไปที่ `/etc/systemd/system/` และใช้ `sudo systemctl`

### Windows

ตัวติดตั้งตั้งค่านี้ให้อัตโนมัติโดยไม่ต้องใช้สิทธิ์ผู้ดูแลระบบ: รายการ `pi-web` ภายใต้
`HKCU\Software\Microsoft\Windows\CurrentVersion\Run`
จะเรียก `~/.config/pi-web/pi-web-start.vbs` เมื่อเข้าสู่ระบบ ซึ่งจะเริ่มไบนารี
แบบซ่อนหน้าต่าง (ไม่มีหน้าต่างคอนโซล) หลังจากโหลด `~/.config/pi-web/env`
(`PI_WEB_TOKEN`, `PATH`, ...)

หากต้องการจัดการด้วยตนเอง:

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

บน Windows ไม่มีการดูแลบริการ: หาก pi-web ขัดข้องก็จะหยุดไปจนกว่าจะเข้าสู่ระบบครั้งถัดไป (launchd/systemd จะรีสตาร์ตให้อัตโนมัติบนแพลตฟอร์มอื่น)
