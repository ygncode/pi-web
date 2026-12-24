# การติดตั้งและการใช้งาน

## ฟีเจอร์

### การควบคุมระยะไกล

- ทำเซสชันใดก็ได้ต่อจากเบราว์เซอร์ด้วยข้อความหรือไฟล์แนบรูปภาพ
- เริ่มเซสชันใหม่ทั้งหมดกับพาธโปรเจกต์ใดก็ได้โดยตรงจาก UI ของเว็บ
- การสลับโมเดลในเบราว์เซอร์และตัวเลือกระดับการคิด แยกตามเซสชัน
- สถานะเวิร์กเกอร์ต่อเซสชัน (ว่าง / กำลังทำงาน / ข้อผิดพลาด) พร้อมการกู้คืนอัตโนมัติเมื่อหยุดทำงานผิดพลาด
- หลายเซสชันทำงานพร้อมกัน — เริ่มงานในเซสชันหนึ่ง และดูอีกเซสชันสตรีม
- `PI_WEB_TOKEN` สำหรับการเปิดเผยบน LAN อย่างปลอดภัย — จำเป็นโดยค่าเริ่มต้นสำหรับการผูกแบบ non-loopback ที่ระบุชัดเจน

### การอ่านเซสชัน

- เรียกดูเซสชันข้ามโปรเจกต์ด้วยตัวกรอง การค้นหา และการนำทางสาขาแบบเต็มรูปแบบ
- การอัปเดตทีละน้อยแบบเรียลไทม์ขณะ pi ยังทำงานอยู่ (ผ่าน fsnotify; ความหน่วงระดับ ~ms)
- โหมดติดตามสำหรับตามดูเซสชันที่ใช้งานอยู่
- ลิงก์เจาะลึกไปยังข้อความแต่ละรายการ
- ดาวน์โหลดเซสชันเป็น JSONL
- แชร์สแนปช็อตแบบคงที่เป็น GitHub Gist แบบลับ
- ส่วนขยาย pi `/web`, `/remote`, `/refresh`, `/pi-web token` และ `/pi-web set-token` สำหรับเปิดเซสชัน, QR ระยะไกล, การซิงก์เซสชัน และการจัดการโทเคน
- `/skill:pi-web` (`pi-web-ctl`) เพื่อให้เซสชันสามารถควบคุม pi-web ด้วยภาษาธรรมชาติ: สร้าง เปลี่ยนชื่อ และส่งข้อความถึงเซสชัน เพิ่มโปรเจกต์ และจัดการตารางเวลา สมุดจดโปรเจกต์ และการตั้งค่า

## ข้อกำหนด

- [Go](https://go.dev) 1.25+ (เฉพาะสำหรับการบิลด์จากซอร์สโค้ด)
- `pi` ใน `PATH` ของคุณสำหรับแชตในเบราว์เซอร์/การสลับโมเดล
- ไม่บังคับ: `gh` สำหรับการแชร์
- บน Windows: pi ต้องใช้เชลล์ bash สำหรับเครื่องมือเชลล์ — [Git for Windows](https://git-scm.com/download/win) ก็เพียงพอ (ดูเอกสาร Windows ของ pi)

## การติดตั้ง

### แพ็กเกจ Pi (แนะนำ)

```bash
pi install npm:@ygncode/pi-web@beta
```

คำสั่งเดียวนี้:
- ติดตั้งแพ็กเกจ pi ของ npm ไว้ในไดเรกทอรีแพ็กเกจของ pi
- รันสคริปต์ `postinstall` ของแพ็กเกจ (`install.sh` หรือ `install.ps1` บน Windows)
- ดาวน์โหลดไบนารี pi-web ที่ตรงกับเวอร์ชันแพ็กเกจและแพลตฟอร์มของคุณจากรุ่นเผยแพร่ GitHub
- ติดตั้งไปที่ `~/.pi/agent/bin/pi-web` (`pi-web.exe` บน Windows)
- ตั้งค่าการเริ่มทำงานอัตโนมัติเมื่อเข้าสู่ระบบ (launchd บน macOS, systemd บน Linux, ตัวเรียกใช้คีย์ Run บน Windows)
- ลงทะเบียนคำสั่ง pi `/web`, `/remote`, `/refresh`, `/pi-web token` และ `/pi-web set-token`

การตั้งชื่อเซสชันอัตโนมัติถูกสร้างไว้ใน pi-web (ไม่ใช่ส่วนขยาย) และกำหนดค่าได้ที่หน้า `/settings` โดยค่าเริ่มต้นจะเปิดอยู่: pi-web ตั้งชื่อเซสชันโดยอัตโนมัติโดยใช้ฮิวริสติกจากคำที่มีมาในตัวแบบฟรี (ไม่ใช้ AI) และตั้งชื่อใหม่ทุกครั้งที่มีข้อความใหม่ คุณสามารถสลับไปตั้งชื่อเพียงครั้งเดียวต่อเซสชัน และ/หรือเลือกโมเดลเพื่อเขียนชื่อที่ชาญฉลาดกว่าแทนฮิวริสติกได้

บน Linux การเริ่มทำงานอัตโนมัติถูกกำหนดค่าเป็นบริการ systemd ระดับผู้ใช้ที่ `~/.config/systemd/user/pi-web.service` ตัวติดตั้งจะเขียน `ExecStart` ใหม่ให้เป็นพาธไบนารีที่ติดตั้งจริง หาก Tailscale พร้อมใช้งานขณะรัน pi-web จะเผยแพร่เซิร์ฟเวอร์ localhost ด้วย Tailscale Serve HTTPS หาก systemd ระดับผู้ใช้ไม่พร้อมใช้งาน ให้รันด้วยตนเองด้วย `~/.pi/agent/bin/pi-web -o`

หากต้องการติดตั้งเฉพาะโปรเจกต์ใดโปรเจกต์หนึ่ง (แชร์กับทีมของคุณผ่าน `.pi/settings.json`):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

จากนั้นรีสตาร์ต pi (หรือรัน `/reload`) และใช้ `/web`, `/pi-web`, `/remote`, `/refresh` จัดการโทเคนการเข้าถึงของคุณด้วย `/pi-web token` และ `/pi-web set-token`

หาก npm ยุติการทำงานด้วย `ENOTEMPTY` ขณะเปลี่ยนชื่อ `@ygncode/pi-web` ให้ลบไดเรกทอรีสำรองที่ซ่อนอยู่และค้างเก่าของ npm แล้วติดตั้งช่อง beta ใหม่อีกครั้ง:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### การติดตั้งด่วน (ไม่ต้องใช้เครื่องมือบิลด์)

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

ขั้นตอนนี้จะดาวน์โหลดไบนารี pi-web ล่าสุด ติดตั้งไปที่ `/usr/local/bin` (`~/.pi/agent/bin` บน Windows) และตั้งค่าการเริ่มทำงานอัตโนมัติเมื่อเข้าสู่ระบบ ไม่จำเป็นต้องมี Go, Node หรือ pi

### ดาวน์โหลดไบนารี

ไบนารีที่บิลด์ไว้ล่วงหน้าจะแนบมากับ [รุ่นเผยแพร่ GitHub](https://github.com/ygncode/pi-web/releases) แต่ละรายการ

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

### บิลด์จากซอร์สโค้ด

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build   # builds the Vite bundle, then embeds it into the Go binary

# optional: put it on PATH
cp pi-web ~/.pi/agent/bin/
```

บันเดิลฟรอนต์เอนด์ถูกฝังโดย `web/assets_embed.go` ดังนั้น `go build` จึงต้องมี
`web/dist` อยู่ก่อน `make build` จะทำทั้งสองขั้นตอนตามลำดับ หากคุณบิลด์
ด้วยตนเอง ให้รัน `npm --prefix web install && npm --prefix web run build` ก่อน
`go build ./cmd/pi-web`

### พัฒนาควบคู่กับอินสแตนซ์ที่ติดตั้งไว้

ปล่อยอินสแตนซ์ที่ติดตั้งไว้ให้ทำงานบนพอร์ต `31415` จากนั้นเริ่มซอร์สโค้ดที่เช็กเอาต์ในโหมดพัฒนา:

```bash
make dev
```

เปิด `http://127.0.0.1:31416` `make dev` ตั้งค่าสภาพแวดล้อมการพัฒนา
ภายใน `PI_WEB_DEV=1` ดังนั้นซอร์สโค้ดที่เช็กเอาต์จะแชร์เซสชัน การตั้งค่า และ
ข้อมูล SQLite กับอินสแตนซ์ที่ติดตั้งไว้ ขณะที่ยังคงมีล็อกขณะรันสำหรับการพัฒนา
และไฟล์สถานะแยกต่างหาก อินสแตนซ์ที่ติดตั้งตามปกติและที่เปิดใช้งานด้วยตนเองจะ
ไม่เปลี่ยนแปลง และยังคงพฤติกรรมแบบอินสแตนซ์เดียวเดิมไว้

เพื่อป้องกันงานอัตโนมัติที่ซ้ำซ้อน โหมดพัฒนาจะไม่รัน
ลูปตารางเวลา ตัวระบายคิวแชต การตั้งชื่ออัตโนมัติ หรือการแจ้งเตือนแบบพุช คำขอ
โดยตรงที่ส่งผ่าน UI การพัฒนายังคงทำงานได้ อย่าควบคุมเซสชันแชตเดียวกันจากทั้งสอง
อินสแตนซ์พร้อมกัน แต่ละโปรเซสมีตัวจัดการเวิร์กเกอร์ RPC ของตัวเอง

`make dev` ต้องใช้ [Air](https://github.com/air-verse/air) สำหรับการโหลดโค้ด Go ใหม่แบบทันที:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` เป็นกลไกภายในสำหรับการพัฒนา ไม่ใช่โหมดหลายอินสแตนซ์
สำหรับโปรดักชันที่รองรับ

## การถอนการติดตั้ง

```bash
pi remove npm:@ygncode/pi-web@beta
```

คำสั่งนี้จะรันสคริปต์ `preuninstall` ของแพ็กเกจ (`uninstall.sh` หรือ `uninstall.ps1` บน Windows) ซึ่งจะหยุดอินสแตนซ์ที่กำลังทำงานและลบ:

- ไบนารี pi-web (`~/.pi/agent/bin/pi-web` หรือ `/usr/local/bin/pi-web` สำหรับการติดตั้งแบบสแตนด์อโลน)
- ไฟล์เวอร์ชัน (`~/.pi/agent/pi-web-version`)
- ไฟล์สถานะขณะรัน (`~/.pi/agent/pi-web/pi-web-state.json`)
- การกำหนดค่าเริ่มทำงานอัตโนมัติ (launchd plist บน macOS, บริการ systemd ระดับผู้ใช้บน Linux, รายการคีย์ Run + สคริปต์ตัวเรียกใช้บน Windows)

ข้อมูลของคุณจะถูกเก็บรักษาไว้เพื่อให้การติดตั้งใหม่ครั้งหลังกลับมาทำต่อจากจุดที่คุณค้างไว้:
`~/.pi/agent/pi-web.sqlite`, ไฟล์เซสชันของคุณภายใต้ `~/.pi/agent/sessions/`,
และ `~/.config/pi-web/env` (รวมถึง `PI_WEB_TOKEN`) ลบไฟล์เหล่านั้นด้วยตนเองหากคุณต้องการเริ่มต้นใหม่ทั้งหมด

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

โดยค่าเริ่มต้น pi-web จะผูกกับ `127.0.0.1` หาก Tailscale กำลังทำงานพร้อม MagicDNS **และมีการตั้งค่า `PI_WEB_TOKEN`** pi-web จะรัน `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` ด้วย และพิมพ์ URL HTTPS ของ tailnet ออกมา หากไม่มีโทเคน pi-web จะอยู่ในโหมดเฉพาะ loopback และข้าม Tailscale Serve ดังนั้นเครื่องอื่นใน tailnet จึงไม่สามารถเข้าถึงเอเจนต์โดยไม่ผ่านการยืนยันตัวตนได้ การผูกแบบ non-loopback ที่ระบุชัดเจนใด ๆ ก็ต้องมีการตั้งค่า `PI_WEB_TOKEN` เช่นกัน ส่ง `--insecure` เพื่อข้ามข้อกำหนดนี้สำหรับการทดสอบในเครื่อง

## การเข้าถึงระยะไกล

ปล่อยให้ pi-web เปิดรับการเชื่อมต่อในเครื่อง จากนั้นใช้ URL HTTPS ของ Tailscale ที่พิมพ์ออกมาจากโทรศัพท์หรือแล็ปท็อปของคุณบน tailnet

บน macOS ให้ติดตั้งและเปิด Tailscale แบบโต้ตอบ อนุมัติพรอมต์ผู้ดูแลระบบ และลงชื่อเข้าใช้ จากนั้นรัน `/pi-web restart` ตามด้วย `/remote`

บน Linux อนุญาตให้ผู้ใช้ของคุณจัดการ Tailscale ก่อนติดตั้ง/รัน pi-web มิฉะนั้น `tailscale serve` อาจต้องใช้ sudo และการเริ่มทำงานอัตโนมัติอาจล้มเหลว:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> โดยค่าเริ่มต้น pi-web จะปฏิเสธการผูกกับที่อยู่แบบ non-loopback เว้นแต่จะมีการตั้งค่า `PI_WEB_TOKEN` — มิฉะนั้นใครก็ตามที่เข้าถึงที่อยู่ที่ผูกไว้ได้อาจดูเซสชันและส่งคำสั่งไปยัง pi ได้ หากต้องการข้ามการป้องกันนี้สำหรับการทดสอบบนเครือข่ายท้องถิ่น ให้ส่ง `--insecure` **อย่าใช้ `--insecure` บน Tailscale หรือที่อยู่ใดก็ตามที่เข้าถึงได้จากภายนอกเครื่องของคุณ**
>
> ไคลเอนต์สามารถส่งโทเคนผ่านเฮดเดอร์ `Authorization: Bearer <token>` เฮดเดอร์ `X-Pi-Token` หรือส่งครั้งเดียวผ่าน `?token=<token>` (หรือพรอมต์เข้าสู่ระบบ) เมื่อโทเคนมาทางสตริงคิวรี pi-web จะตั้งคุกกี้ `pi_token` และเปลี่ยนเส้นทางไปยัง URL เดียวกันโดยถอดโทเคนออก เพื่อไม่ให้โทเคนค้างอยู่ในแถบที่อยู่หรือประวัติเบราว์เซอร์ สำหรับสคริปต์และระบบอัตโนมัติ ควรใช้รูปแบบเฮดเดอร์มากกว่า

## แชตในเบราว์เซอร์

เปิดหน้าเซสชันและใช้ช่องเขียนข้อความด้านล่างเพื่อทำเซสชันนั้นต่อ

- `Enter` ส่ง, `Shift+Enter` แทรกบรรทัดใหม่
- ลากแล้ววางหรือวางรูปภาพลงในช่องเขียนข้อความได้โดยตรง
- ตัวเลือกโมเดลและตัวเลือกระดับการคิดอยู่ในส่วนหัว — การเปลี่ยนแปลงมีผลกับเวิร์กเกอร์ pi ที่อยู่เบื้องหลังทันที
- แต่ละเซสชันที่ใช้งานอยู่จะมีเวิร์กเกอร์ `pi --mode rpc` เฉพาะของตัวเอง ดังนั้นเซสชันต่าง ๆ จึงไม่บล็อกกัน

## การแชร์เซสชัน

คลิก **แชร์** บนหน้าเซสชันเพื่อสร้าง GitHub Gist แบบลับ

ข้อกำหนด:
- ติดตั้ง `gh` แล้ว
- เรียกใช้ `gh auth login` เสร็จสิ้นแล้ว

การแชร์จะคืนค่า:
- URL ของ gist แบบลับ
- URL ตัวอย่างที่ `https://pi.dev/session/#<gistId>`

gist ที่แชร์เป็นสแนปช็อตและไม่มีการอัปเดตแบบเรียลไทม์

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

> เพื่อให้บริการเริ่มทำงานตอนบูต (ก่อนเข้าสู่ระบบ) ให้ใช้บริการระดับระบบแทน:
> คัดลอก `init/pi-web.service` ไปยัง `/etc/systemd/system/` และใช้ `sudo systemctl`

### Windows

ตัวติดตั้งจะกำหนดค่านี้โดยอัตโนมัติโดยไม่ต้องใช้สิทธิ์ผู้ดูแลระบบ: รายการ
`pi-web` ใต้ `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`
จะเปิด `~/.config/pi-web/pi-web-start.vbs` เมื่อเข้าสู่ระบบ ซึ่งจะเริ่มไบนารี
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

ไม่มีระบบดูแลบริการบน Windows: หาก pi-web หยุดทำงานผิดพลาด ก็จะยังคงหยุดอยู่
จนกว่าจะเข้าสู่ระบบครั้งถัดไป (launchd/systemd จะรีสตาร์ตโดยอัตโนมัติบน
แพลตฟอร์มอื่น)
