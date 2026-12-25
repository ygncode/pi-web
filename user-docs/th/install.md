# การติดตั้งและการใช้งาน

## ฟีเจอร์

### การควบคุมจากระยะไกล

- ทำงานต่อในเซสชันใดก็ได้จากเบราว์เซอร์ พร้อมแนบข้อความหรือรูปภาพ
- ปรับทิศทางคำตอบที่กำลังทำงานอยู่ด้วยข้อความติดตาม หรือจัดคิวข้อความไว้ส่งเมื่อทำงานเสร็จ
- พาเลต `/` สำหรับเทมเพลตพรอมต์และสกิล และการเติมข้อความอัตโนมัติด้วย `@` สำหรับไฟล์และโฟลเดอร์ในโปรเจกต์
- เริ่มเซสชันใหม่กับพาธโปรเจกต์ใดก็ได้ จากเว็บ UI โดยตรง
- สลับโมเดลและเลือกระดับการคิดได้ในเบราว์เซอร์ แยกตามเซสชัน
- สถานะ worker แยกตามเซสชัน (ว่าง / กำลังทำงาน / ข้อผิดพลาด) พร้อมการกู้คืนอัตโนมัติเมื่อแครช
- หลายเซสชันทำงานขนานกันได้ — เริ่มงานในเซสชันหนึ่ง แล้วดูอีกเซสชันสตรีมไปพร้อมกัน
- กำหนดการที่รันพรอมต์ตามเวลา (`/schedules`) โดยแต่ละครั้งจะรันในเซสชันใหม่
- แชทข้าง btw แบบลอย สำหรับถามคำถามสั้นๆ ข้างเซสชัน
- รีวิว git diff ที่ยังไม่ได้คอมมิต แสดงความคิดเห็นในแต่ละบรรทัด แล้วส่งรีวิวให้ pi
- `PI_WEB_TOKEN` สำหรับการเปิดให้เข้าถึงผ่าน LAN อย่างปลอดภัย — จำเป็นต้องมีโดยค่าเริ่มต้นสำหรับการ bind ที่ไม่ใช่ loopback ซึ่งระบุไว้อย่างชัดเจน

### การอ่านเซสชัน

- เรียกดูเซสชันตามโปรเจกต์ ค้นหาตามชื่อ และสำรวจแผนผังข้อความทั้งหมด
- เปลี่ยนชื่อเซสชัน และเก็บถาวรหรือลบเซสชันหรือทั้งโปรเจกต์ได้จากแถบด้านข้าง
- ตั้งชื่อเซสชันอัตโนมัติ
- แท็บ Artifacts สำหรับไฟล์ที่เอเจนต์เขียนและบล็อกโค้ดขนาดใหญ่ พร้อมโน้ตและคำอธิบายประกอบในแถบด้านข้างเดียวกัน
- อัปเดตสดแบบเพิ่มทีละส่วนขณะที่ pi ยังทำงานอยู่ (ผ่าน fsnotify; เวลาแฝงระดับ ~ms)
- โหมดติดตามสำหรับเฝ้าดูเซสชันที่กำลังทำงาน
- ลิงก์ตรงไปยังข้อความแต่ละข้อความ
- การใช้โทเค็น ค่าใช้จ่าย และการใช้โมเดล แยกตามเซสชัน
- การแจ้งเตือนด้วยเสียง ผ่านเบราว์เซอร์ และแบบพุช (ผ่าน HTTPS) เมื่อคำตอบพร้อม
- ดาวน์โหลดเซสชันเป็น JSONL
- แชร์สแนปช็อตแบบคงที่เป็น GitHub Gist แบบลับ
- คำสั่ง pi `/web`, `/remote`, `/refresh` และ `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) สำหรับเปิดเซสชัน แสดง QR สำหรับเข้าถึงจากระยะไกล ซิงค์เซสชัน และจัดการเซิร์ฟเวอร์กับโทเค็นของเซิร์ฟเวอร์
- `/skill:pi-web` (`pi-web-ctl`) เพื่อให้เซสชันควบคุม pi-web ด้วยภาษาธรรมชาติได้: สร้าง เปลี่ยนชื่อ และส่งข้อความถึงเซสชัน เพิ่มโปรเจกต์ และจัดการกำหนดการ กระดาษทดของโปรเจกต์ และการตั้งค่า

## ข้อกำหนด

- [Go](https://go.dev) 1.25+ (เฉพาะสำหรับการบิลด์จากซอร์ส)
- `pi` บน `PATH` ของคุณ สำหรับแชทและการสลับโมเดลในเบราว์เซอร์
- ไม่บังคับ: `gh` สำหรับการแชร์
- บน Windows: pi ต้องใช้เชลล์ bash สำหรับเครื่องมือเชลล์ของมัน — [Git for Windows](https://git-scm.com/download/win) ก็เพียงพอ (ดูเอกสาร Windows ของ pi)

## ติดตั้ง

### แพ็กเกจ pi (แนะนำ)

```bash
pi install npm:@ygncode/pi-web@beta
```

คำสั่งเดียวนี้จะ:
- ติดตั้งแพ็กเกจ pi จาก npm ไว้ใต้ไดเรกทอรีแพ็กเกจของ pi
- รันสคริปต์ `postinstall` ของแพ็กเกจ (`install.sh` หรือ `install.ps1` บน Windows)
- ดาวน์โหลดไบนารี pi-web ที่ตรงกับเวอร์ชันแพ็กเกจและแพลตฟอร์มของคุณจาก GitHub Releases
- ติดตั้งไบนารีไปที่ `~/.pi/agent/bin/pi-web` (`pi-web.exe` บน Windows)
- ตั้งค่าให้เริ่มอัตโนมัติเมื่อเข้าสู่ระบบ (launchd บน macOS, systemd บน Linux, ตัวเรียกใช้ผ่าน Run key บน Windows)
- ลงทะเบียนคำสั่ง pi `/web`, `/remote`, `/refresh` และ `/pi-web` (รัน `/pi-web help` เพื่อดูคำสั่งย่อย รวมถึง `token` และ `set-token`)

การตั้งชื่อเซสชันอัตโนมัติมีอยู่ใน pi-web เอง (ไม่ใช่ในส่วนขยาย) และกำหนดค่าได้ที่หน้า `/settings` โดยเปิดใช้งานเป็นค่าเริ่มต้น: pi-web จะตั้งชื่อเซสชันโดยอัตโนมัติด้วยฮิวริสติกจากคำที่มีมาให้ในตัวและใช้ฟรี (ไม่ใช้ AI) และตั้งชื่อใหม่ทุกครั้งที่มีข้อความใหม่ คุณสามารถเปลี่ยนเป็นตั้งชื่อครั้งเดียวต่อเซสชัน และ/หรือเลือกโมเดลเพื่อเขียนชื่อที่ฉลาดขึ้นแทนฮิวริสติกได้

บน Linux การเริ่มอัตโนมัติถูกกำหนดค่าเป็นบริการ systemd ระดับผู้ใช้ที่ `~/.config/systemd/user/pi-web.service` ตัวติดตั้งจะเขียน `ExecStart` ใหม่ให้เป็นพาธจริงของไบนารีที่ติดตั้ง หาก Tailscale พร้อมใช้งานขณะรัน pi-web จะเผยแพร่เซิร์ฟเวอร์ localhost ด้วย HTTPS ของ Tailscale Serve หาก systemd ระดับผู้ใช้ไม่พร้อมใช้งาน ให้รันด้วยตนเองโดยใช้ `~/.pi/agent/bin/pi-web -o`

หากต้องการติดตั้งเฉพาะสำหรับโปรเจกต์ใดโปรเจกต์หนึ่ง (แชร์กับทีมของคุณผ่าน `.pi/settings.json`):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

จากนั้นรีสตาร์ท pi (หรือรัน `/reload`) แล้วใช้ `/web`, `/pi-web`, `/remote`, `/refresh` จัดการโทเค็นการเข้าถึงของคุณด้วย `/pi-web token` และ `/pi-web set-token`

หาก npm หยุดทำงานด้วยข้อผิดพลาด `ENOTEMPTY` ขณะเปลี่ยนชื่อ `@ygncode/pi-web` ให้ลบไดเรกทอรีสำรองที่ซ่อนอยู่ซึ่ง npm ทิ้งค้างไว้ แล้วติดตั้งช่องทาง beta ใหม่:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### ติดตั้งแบบรวดเร็ว (ไม่ต้องใช้เครื่องมือบิลด์)

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

คำสั่งนี้จะดาวน์โหลดไบนารี pi-web ล่าสุด ติดตั้งไปที่ `/usr/local/bin` (`~/.pi/agent/bin` บน Windows) และตั้งค่าให้เริ่มอัตโนมัติเมื่อเข้าสู่ระบบ โดยไม่ต้องมี Go, Node หรือ pi

### ดาวน์โหลดไบนารี

ไบนารีที่บิลด์ไว้ล่วงหน้าแนบอยู่กับ [GitHub Release](https://github.com/ygncode/pi-web/releases) แต่ละรายการ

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

### บิลด์จากซอร์ส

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

ปล่อยให้อินสแตนซ์ที่ติดตั้งไว้ทำงานบนพอร์ต `31415` ต่อไป แล้วเริ่มซอร์ส
ที่เช็กเอาต์ไว้ในโหมดพัฒนา:

```bash
make dev
```

เปิด `http://127.0.0.1:31416` `make dev` จะตั้งค่าสภาพแวดล้อมการพัฒนาภายใน
`PI_WEB_DEV=1` เพื่อให้ซอร์สที่เช็กเอาต์ไว้ใช้เซสชัน การตั้งค่า และ
ข้อมูล SQLite ร่วมกับอินสแตนซ์ที่ติดตั้งไว้ โดยยังคงแยก
ล็อกรันไทม์และไฟล์สถานะสำหรับการพัฒนาไว้ต่างหาก อินสแตนซ์ปกติที่ติดตั้งไว้และที่เปิดด้วยตนเอง
จะไม่เปลี่ยนแปลงและยังคงพฤติกรรมแบบอินสแตนซ์เดียวตามเดิม

เพื่อป้องกันงานอัตโนมัติซ้ำซ้อน โหมดพัฒนาจะไม่รัน
ลูปกำหนดการ ตัวระบายคิวแชท การตั้งชื่ออัตโนมัติ หรือการแจ้งเตือนแบบพุช คำขอโดยตรง
ที่ส่งผ่าน UI สำหรับการพัฒนายังคงใช้งานได้ อย่าควบคุม
เซสชันแชทเดียวกันจากทั้งสองอินสแตนซ์พร้อมกัน เพราะแต่ละโปรเซสมีตัวจัดการ RPC worker
ของตัวเอง

`make dev` ต้องใช้ [Air](https://github.com/air-verse/air) สำหรับ hot reload ของ Go:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` เป็นกลไกภายในสำหรับการพัฒนา ไม่ใช่โหมดหลายอินสแตนซ์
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
- การกำหนดค่าเริ่มอัตโนมัติ (launchd plist บน macOS, บริการผู้ใช้ systemd บน Linux, รายการ Run key และสคริปต์ตัวเรียกใช้บน Windows)

ข้อมูลของคุณจะถูกเก็บรักษาไว้ เพื่อให้การติดตั้งใหม่ในภายหลังทำงานต่อจากจุดที่คุณค้างไว้ได้:
`~/.pi/agent/pi-web.sqlite`, ไฟล์เซสชันของคุณใต้ `~/.pi/agent/sessions/`
และ `~/.config/pi-web/env` (รวมถึง `PI_WEB_TOKEN`) หากต้องการเริ่มต้นใหม่ทั้งหมด ให้ลบรายการเหล่านั้นด้วยตนเอง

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

โดยค่าเริ่มต้น pi-web จะ bind กับ `127.0.0.1` หาก Tailscale ทำงานอยู่พร้อม MagicDNS **และตั้งค่า `PI_WEB_TOKEN` ไว้** pi-web จะรัน `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` ด้วย และแสดง URL HTTPS ของ tailnet หากไม่มีโทเค็น pi-web จะอยู่บน loopback เท่านั้นและข้าม Tailscale Serve ดังนั้นเครื่องอื่นใน tailnet จึงไม่สามารถเข้าถึงเอเจนต์โดยไม่ยืนยันตัวตนได้ การ bind ที่ไม่ใช่ loopback ซึ่งระบุไว้อย่างชัดเจนก็ต้องตั้งค่า `PI_WEB_TOKEN` ด้วยเช่นกัน ส่ง `--insecure` เพื่อข้ามข้อกำหนดนี้สำหรับการทดสอบในเครื่อง

## การเข้าถึงจากระยะไกล

ปล่อยให้ pi-web รอรับการเชื่อมต่อภายในเครื่อง แล้วใช้ URL HTTPS ของ Tailscale ที่แสดงไว้จากโทรศัพท์หรือแล็ปท็อปของคุณบน tailnet

บน macOS ให้ติดตั้งและเปิด Tailscale แบบโต้ตอบ อนุมัติข้อความแจ้งขอสิทธิ์ผู้ดูแลระบบ และลงชื่อเข้าใช้ จากนั้นรัน `/pi-web restart` ตามด้วย `/remote`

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

> โดยค่าเริ่มต้น pi-web จะปฏิเสธการ bind กับที่อยู่ที่ไม่ใช่ loopback เว้นแต่จะตั้งค่า `PI_WEB_TOKEN` ไว้ — มิฉะนั้นใครก็ตามที่เข้าถึงที่อยู่ที่ bind ไว้ได้ก็จะดูเซสชันและส่งคำสั่งถึง pi ได้ หากต้องการข้ามการป้องกันนี้สำหรับการทดสอบในเครือข่ายภายใน ให้ส่ง `--insecure` **อย่าใช้ `--insecure` บน Tailscale หรือที่อยู่ใดๆ ที่เข้าถึงได้จากภายนอกเครื่องของคุณ**
>
> ไคลเอนต์สามารถส่งโทเค็นผ่านเฮดเดอร์ `Authorization: Bearer <token>`, เฮดเดอร์ `X-Pi-Token` หรือส่งครั้งเดียวผ่าน `?token=<token>` (หรือหน้าขอเข้าสู่ระบบ) เมื่อโทเค็นมาทาง query string pi-web จะตั้งคุกกี้ `pi_token` และเปลี่ยนเส้นทางไปยัง URL เดิมที่ตัดโทเค็นออกแล้ว เพื่อไม่ให้โทเค็นค้างอยู่ในแถบที่อยู่หรือประวัติเบราว์เซอร์ สำหรับสคริปต์และระบบอัตโนมัติ ควรใช้รูปแบบเฮดเดอร์

## ใช้เครื่องอื่นของคุณ

pi-web ตัวเดียวสามารถแสดงและทำงานต่อในเซสชัน pi บนเครื่องอื่นของคุณได้ เช่น เดสก์ท็อปและโฮมเซิร์ฟเวอร์ คุณเปิด pi-web บนเครื่องหนึ่ง แล้วมันจะเชื่อมต่อกับเครื่องอื่นๆ ผ่าน Tailscale แต่ละเครื่องยังคงมีเซสชัน รีโพ เครื่องมือ และการเข้าสู่ระบบโมเดลเป็นของตัวเอง

> **ความปลอดภัย:** ใครก็ตามที่ใช้ pi-web นี้ได้ จะสามารถรันคำสั่งบนทุกเครื่องที่คุณเพิ่มเข้ามาได้ เพิ่มเฉพาะเครื่องที่คุณเป็นเจ้าของ เก็บโทเค็นทั้งสองไว้เป็นความลับ และเพิ่มเครื่องเข้ากับ pi-web ที่คุณไว้วางใจเท่ากับตัวเครื่องเหล่านั้นเอง การเข้าถึงเป็นแบบทางเดียว: เครื่องที่คุณเพิ่มจะใช้เครื่องนี้ไม่ได้

**บนแต่ละเครื่องที่คุณต้องการเพิ่ม:**

1. ติดตั้ง pi และเข้าสู่ระบบผู้ให้บริการโมเดล
2. ติดตั้ง Tailscale และเข้าร่วม tailnet เดียวกัน
3. ติดตั้ง pi-web โดยต้องเป็นเวอร์ชันที่มี **การตั้งค่า → เครื่อง**
4. หา URL ของเครื่องด้วย `/pi-web status` และโทเค็นด้วย `/pi-web token` โดยรันทั้งสองคำสั่งจากภายใน pi ใช้ URL ที่ `remote:` และตัด `?token=` กับทุกอย่างหลังจากนั้นออก ควรมีลักษณะเป็น `https://machine.tailnet.ts.net:31415`

**บนเครื่องที่คุณใช้เปิด pi-web:**

1. ตรวจสอบให้แน่ใจว่าเครื่องนี้มีโทเค็นด้วย pi-web จะปฏิเสธการเพิ่มเครื่องหากไม่มีโทเค็น หาก `/pi-web token` ไม่แสดงโทเค็น ให้ตั้งค่าด้วย `/pi-web set-token <token>` แล้วรัน `/pi-web restart` การรีสตาร์ทจะหยุดเซสชันทั้งหมดที่กำลังทำงานอยู่
2. เปิด **การตั้งค่า → เครื่อง** แล้วเลือก **เพิ่มเครื่อง**
3. ป้อน URL ของ Tailscale และโทเค็นของอีกเครื่อง เลือก **ทดสอบการเชื่อมต่อ** แล้วบันทึก

ตอนนี้ส่วนหัวจะมีปุ่มที่แสดงชื่อเครื่องปัจจุบัน ทุกอย่างในหน้าเป็นของเครื่องนั้น: โปรเจกต์ เซสชัน ไฟล์ git กำหนดการ โน้ต โมเดล และเซิร์ฟเวอร์ MCP ส่วนธีม ฟอนต์ ภาษา และเสียงของคุณจะเหมือนกันในทุกเครื่อง คุณสามารถเปิดเครื่องต่างกันในแท็บต่างกันได้ หากต้องการเปิดแท็บเซสชันหลายแท็บพร้อมกัน ให้ใช้ URL HTTPS ของ Tailscale: เมื่อใช้ผ่าน `http://127.0.0.1` แท็บที่สามอาจโหลดไม่ขึ้น

| สถานะ | สิ่งที่ต้องทำ |
|---|---|
| พร้อม | ไม่ต้องทำอะไร |
| ออฟไลน์ | ตรวจสอบว่าเครื่องเปิดอยู่ เชื่อมต่อกับ Tailscale และกำลังรัน pi-web |
| โทเค็นถูกปฏิเสธ | โทเค็นของเครื่องเปลี่ยนไปแล้ว แก้ไขเครื่องและป้อนโทเค็นใหม่ |
| ต้องอัปเดต pi-web | อัปเดต pi-web บนเครื่องนั้น |
| pi ไม่มีโมเดลที่ใช้งานได้ | เข้าสู่ระบบผู้ให้บริการโมเดลใน pi บนเครื่องนั้น |

การลบเครื่องเป็นเพียงการนำออกจากรายการเท่านั้น เซสชันของเครื่องยังคงอยู่ที่เดิม หากต้องการเพิกถอนการเข้าถึง เช่น หลังทำแล็ปท็อปหาย ให้เปลี่ยน `PI_WEB_TOKEN` บนเครื่องที่เคยเพิ่มเข้ากับแล็ปท็อปนั้น แล้วรีสตาร์ท pi-web บนแต่ละเครื่อง

โทเค็นที่คุณป้อนจะถูกเก็บไว้ใน `~/.pi/agent/pi-web/machines.json` ซึ่งอ่านได้เฉพาะผู้ใช้ของคุณเท่านั้น

## แชทในเบราว์เซอร์

เปิดหน้าเซสชันและใช้ช่องเขียนข้อความด้านล่างเพื่อทำงานต่อในเซสชันนั้นโดยตรง

- `Enter` ส่งข้อความ, `Shift+Enter` ขึ้นบรรทัดใหม่
- วางรูปภาพลงในช่องเขียนข้อความได้โดยตรง หรือเลือกด้วยปุ่มแนบ
- ตัวเลือกโมเดลและตัวเลือกระดับการคิดอยู่ในแถบเครื่องมือของช่องเขียนข้อความ — การเปลี่ยนแปลงจะมีผลกับ pi worker เบื้องหลังทันที
- ขณะที่ pi กำลังทำงาน `Enter` จะจัดคิวข้อความไว้จนกว่าการทำงานจะสิ้นสุด และ `Ctrl+Enter` (หรือ `⌘Enter`) จะปรับทิศทางคำตอบปัจจุบัน บนโทรศัพท์ ให้จัดคิวข้อความแล้วแตะลูกศรในแถวของข้อความนั้นเพื่อปรับทิศทาง ปุ่มหยุดจะยกเลิกการทำงาน
- พิมพ์ `/` ที่ต้นข้อความเพื่อเรียกเทมเพลตพรอมต์และสกิล หรือ `@` ที่ใดก็ได้เพื่อใส่พาธไฟล์หรือโฟลเดอร์
- แต่ละเซสชันที่ใช้งานอยู่จะมี worker `pi --mode rpc` เฉพาะของตัวเอง ดังนั้นเซสชันต่างๆ จึงไม่ขัดขวางกัน

## การแชร์เซสชัน

เปิดเมนูการดำเนินการของเซสชันในหน้าเซสชัน แล้วเลือก **แชร์** เพื่อสร้าง GitHub Gist แบบลับ

ข้อกำหนด:
- ติดตั้ง `gh` แล้ว
- ทำ `gh auth login` เสร็จแล้ว

การแชร์จะส่งคืน:
- URL ของ gist แบบลับ
- URL ตัวอย่างที่ `https://pi.dev/session/#<gistId>`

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

> หากต้องการให้บริการเริ่มทำงานตอนบูต (ก่อนเข้าสู่ระบบ) ให้ใช้บริการระดับระบบแทน:
> คัดลอก `init/pi-web.service` ไปที่ `/etc/systemd/system/` และใช้ `sudo systemctl`

### Windows

ตัวติดตั้งจะกำหนดค่านี้ให้โดยอัตโนมัติ โดยไม่ต้องใช้สิทธิ์ผู้ดูแลระบบ: รายการ
`pi-web` ใต้ `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`
จะเรียกใช้ `~/.config/pi-web/pi-web-start.vbs` เมื่อเข้าสู่ระบบ ซึ่งจะเริ่มไบนารี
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

บน Windows ไม่มีการเฝ้าดูแลบริการ: หาก pi-web แครช มันจะหยุดทำงานไป
จนกว่าจะเข้าสู่ระบบครั้งถัดไป (launchd/systemd จะรีสตาร์ทให้โดยอัตโนมัติบน
แพลตฟอร์มอื่น)
