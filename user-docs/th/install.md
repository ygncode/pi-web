# ติดตั้ง pi-web

วิธีที่เร็วที่สุดคือติดตั้งผ่าน pi:

```bash
pi install npm:@ygncode/pi-web@beta
```

จากนั้นเปิด `http://127.0.0.1:31415` หรือพิมพ์ `/web` ใน pi

### เมื่อใช้ npm 12

ตรวจสอบเวอร์ชันของคุณด้วย `npm -v` หากใช้ npm 12 จะต้องทำเพิ่มอีกหนึ่งขั้นตอน ให้เปิด pi ในเทอร์มินัลแล้วพิมพ์คำสั่งนี้หนึ่งครั้ง

```text
/pi-web install
```

npm 12 จะไม่รันตัวติดตั้งของแพ็กเกจจนกว่าคุณจะอนุมัติ ดังนั้น pi จะแจ้งว่า "Installed" แต่ตัวโปรแกรม pi-web จะยังไม่มีอยู่ ซึ่ง pi จะแจ้งให้คุณทราบเมื่อเริ่มต้นทำงาน

**การอัปเดต:** ตั้งแต่ beta.49 เป็นต้นไป ปุ่มอัปเดตและ `/pi-web update` ไม่ต้องทำอะไรเพิ่มเติม แต่โปรแกรมเวอร์ชันเก่าจะยังคงอยู่หลังจาก

- อัปเดตจาก beta.48 หรือเก่ากว่า
- รัน `pi update` หรือ `pi install`

ให้เปิด pi ใหม่อีกครั้งแล้วพิมพ์ `/pi-web install` ระบบจะถามยืนยันก่อน เพราะขั้นตอนนี้จะรีสตาร์ต pi-web และหยุดการทำงานที่ pi-web เริ่มไว้

หากระบบไม่รู้จัก `/pi-web install` แสดงว่าแพ็กเกจของคุณเป็น beta.48 หรือเก่ากว่า ให้ใช้คำสั่งเหล่านี้เพื่อติดตั้งตัวโปรแกรม:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

หากคุณติดตั้งด้วย `-l` ให้ใช้โฟลเดอร์ `.pi/npm` ของโปรเจกต์แทน

เราทดสอบวิธีนี้บน Linux เท่านั้น

## สิ่งที่ต้องมี

- **[pi](https://pi.dev)** เวอร์ชัน 0.80.5 ขึ้นไป ที่ลงชื่อเข้าใช้กับผู้ให้บริการโมเดลแล้ว
- **macOS, Linux หรือ Windows** บนโปรเซสเซอร์ Intel/AMD หรือ ARM
- **บน Windows** ต้องมี bash shell สำหรับ pi เช่น จาก [Git for Windows](https://git-scm.com/download/win)
- **เพิ่มเติม (ไม่บังคับ):** [Tailscale](https://tailscale.com) สำหรับเปิด pi-web บนอุปกรณ์อื่น และ GitHub CLI `gh` สำหรับดูและเปิด pull request

## คำสั่งนี้ทำอะไรบ้าง

เมื่อใช้ npm 12 สามข้อแรกจะเกิดขึ้นหลังจากรัน [`/pi-web install`](#with-npm-12) เท่านั้น

- ดาวน์โหลดโปรแกรม pi-web สำหรับคอมพิวเตอร์ของคุณไปไว้ที่ `~/.pi/agent/bin`
- สร้างโทเค็นสำหรับเข้าใช้งานใน `~/.config/pi-web/env` หากคุณยังไม่มี
- เริ่มการทำงานของ pi-web และตั้งให้เริ่มอัตโนมัติทุกครั้งที่ล็อกอิน
- เพิ่มคำสั่ง `/web`, `/remote`, `/refresh` และ `/pi-web` ให้กับ pi หากมี pi ที่เปิดอยู่แล้ว ให้รัน `/reload` เพื่อให้คำสั่งเหล่านี้ใช้งานได้

### ติดตั้งเฉพาะโปรเจกต์เดียว

เมื่อใส่ `-l` ตัว pi จะบันทึกแพ็กเกจไว้ใน `.pi/settings.json` ของโปรเจกต์ปัจจุบัน เพื่อให้คนอื่นที่ใช้โปรเจกต์นี้ได้รับแพ็กเกจนี้ด้วย:

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## ติดตั้งโดยไม่ใช้แพ็กเกจ pi

วิธีนี้จะติดตั้งเฉพาะตัวโปรแกรมและตั้งให้เริ่มทำงานเมื่อล็อกอิน โดยจะไม่มีคำสั่งใน pi และ `pi-web-ctl`

macOS และ Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows ใน PowerShell:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

โปรแกรมจะถูกติดตั้งไว้ที่ `/usr/local/bin` หรือ `~/.pi/agent/bin` บน Windows

> pi-web จะอ่านเซสชันที่ pi สร้างไว้ หากคุณไม่เคยใช้ pi บนคอมพิวเตอร์เครื่องนี้มาก่อน ให้เปิด pi หนึ่งครั้งแล้วส่งข้อความเข้าไป มิฉะนั้น pi-web จะหยุดทำงานพร้อมข้อความ `sessions directory not found`

## ดาวน์โหลดโปรแกรมด้วยตัวเอง

ทุก [รุ่นที่เผยแพร่บน GitHub](https://github.com/ygncode/pi-web/releases) มีไฟล์เหล่านี้:

| คอมพิวเตอร์ | ไฟล์ |
|---|---|
| Mac ที่ใช้ Apple silicon | `pi-web-darwin-arm64` |
| Mac ที่ใช้ Intel | `pi-web-darwin-amd64` |
| Linux, Intel หรือ AMD | `pi-web-linux-amd64` |
| Linux, ARM | `pi-web-linux-arm64` |
| Windows, Intel หรือ AMD | `pi-web-windows-amd64.exe` |
| Windows, ARM | `pi-web-windows-arm64.exe` |

บน macOS และ Linux ให้กำหนดสิทธิ์รันไฟล์แล้วเริ่มทำงาน:

```bash
chmod +x pi-web-linux-amd64
./pi-web-linux-amd64 -o
```

`-o` จะเปิดเบราว์เซอร์ให้ด้วย การเริ่ม pi-web ด้วยวิธีนี้จะไม่เริ่มทำงานอัตโนมัติเมื่อล็อกอิน ดูเพิ่มเติมที่ [เริ่มทำงานเมื่อล็อกอิน](#start-at-login)

## บิลด์จากซอร์สโค้ด

คุณต้องมี [Go](https://go.dev) 1.25 ขึ้นไป และ Node.js

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

ให้ใช้ `make build` ไม่ใช่ `go build` อย่างเดียว เพราะต้องบิลด์หน้าเว็บก่อนเพื่อรวมเข้าไปในตัวโปรแกรม หากต้องการรันไฟล์ที่บิลด์เองแทนตัวที่ติดตั้งไว้ ดูได้ที่ [รันไฟล์ที่บิลด์เอง](https://github.com/ygncode/pi-web#run-your-own-build)

## อัปเดต

pi-web จะตรวจสอบเวอร์ชันใหม่ทุกหกชั่วโมง เมื่อมีเวอร์ชันใหม่ **เวอร์ชัน** ในเมนูเซสชัน (**⋯**) จะแสดงขึ้นมาพร้อมปุ่มสำหรับอัปเดตและรีสตาร์ต บนโทรศัพท์ให้ไปที่ **การตั้งค่า → เครื่อง** หรือพิมพ์ `/pi-web update` ใน pi ก็ให้ผลเหมือนกัน

**เมื่อใช้ npm 12** การอัปเดตจาก beta.48 หรือเก่ากว่าจะยังคงเหลือโปรแกรมเวอร์ชันเก่าไว้ [วิธีแก้ไข](#with-npm-12)

วิธีนี้ใช้ได้กับ pi-web ที่ติดตั้งผ่าน pi หากคุณติดตั้งด้วย[สคริปต์โดยไม่ใช้แพ็กเกจ pi](#install-without-the-pi-package) ให้รันสคริปต์นั้นอีกครั้ง หากดาวน์โหลดหรือบิลด์โปรแกรมเอง ให้ทำขั้นตอนเดิมซ้ำอีกครั้ง

การอัปเดตจะรีสตาร์ต pi-web ซึ่งจะหยุดการทำงานที่ pi-web เริ่มไว้ แต่ตัวเซสชันทั้งหมดจะยังคงอยู่

หากมีหลายเครื่อง สามารถอัปเดตทั้งหมดได้จาก **การตั้งค่า → เครื่อง** [ดูวิธีการทำงาน](machines.md#update-pi-web-on-your-machines)

## เริ่มทำงานเมื่อล็อกอิน

ตัวติดตั้งจะตั้งค่าส่วนนี้ให้ดังนี้:

| ระบบ | วิธีเริ่มทำงาน |
|---|---|
| macOS | launchd, `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | systemd user service, `~/.config/systemd/user/pi-web.service` |
| Windows | รายการในคีย์ Run ของ Registry ซึ่งจะเริ่ม pi-web โดยไม่เปิดหน้าต่าง |

บน macOS และ Linux โปรแกรมจะเริ่มใหม่เองหากเกิดข้อผิดพลาดจนปิดตัวลง แต่บน Windows จะไม่เริ่มใหม่ให้ ทั้งสามระบบจะเริ่ม pi-web ให้อัตโนมัติเมื่อเปิดเซสชัน pi ใหม่หาก pi-web ยังไม่ทำงาน

คำสั่ง `/pi-web start`, `/pi-web stop` และ `/pi-web restart` ใช้ได้บนทั้งสามระบบ หลังจากหยุดทำงาน pi-web จะยังคงปิดอยู่จนกว่าจะล็อกอินครั้งถัดไปหรือเปิด pi ใหม่อีกครั้ง บน Linux คุณยังใช้ systemd ได้ด้วย:

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

user service ของ Linux จะเริ่มเมื่อคุณล็อกอิน หากต้องการให้ pi-web ทำงานตั้งแต่เปิดเครื่อง เช่น บนเซิร์ฟเวอร์ ให้อนุญาตให้ service ของคุณทำงานได้โดยไม่ต้องล็อกอิน:

```bash
sudo loginctl enable-linger $USER
```

## ใช้งานเครื่องอื่นของคุณ

pi-web หนึ่งตัวสามารถแสดงและทำงานต่อในเซสชัน pi บนคอมพิวเตอร์เครื่องอื่นของคุณได้ ดูรายละเอียดในหน้า [หลายเครื่อง](machines.md)

## ถอนการติดตั้ง

พิมพ์คำสั่งนี้ใน pi บนเทอร์มินัล:

```text
/pi-web uninstall
```

ระบบจะถามยืนยันก่อน จากนั้นจะหยุด pi-web และการทำงานที่เริ่มไว้ แล้วลบตัวโปรแกรม การเริ่มทำงานเมื่อล็อกอิน และแพ็กเกจ pi ออก ให้รีสตาร์ต pi หลังจากนั้นเพื่อให้คำสั่ง pi-web หายไปด้วย

- การใช้ `pi remove` อย่างเดียวจะทำให้ pi-web ยังทำงานอยู่ เพราะ npm ไม่รันสคริปต์ถอนการติดตั้งของแพ็กเกจอีกต่อไป
- หากคุณใช้ Tailscale ให้ลบที่อยู่ออกด้วย: `tailscale serve --https=31415 off`

### เมื่อใช้ beta.48 หรือเก่ากว่า

เวอร์ชันเหล่านี้ยังไม่มี `/pi-web uninstall` ให้รันสคริปต์ถอนการติดตั้งด้วยตัวเอง แล้วค่อยลบแพ็กเกจ

macOS และ Linux:

```bash
PI_WEB_INSTALL_DIR=~/.pi/agent/bin bash ~/.pi/agent/npm/node_modules/@ygncode/pi-web/uninstall.sh
pi remove npm:@ygncode/pi-web@beta
```

Windows ใน PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\.pi\agent\npm\node_modules\@ygncode\pi-web\uninstall.ps1"
pi remove npm:@ygncode/pi-web@beta
```

### กรณีติดตั้งโดยไม่ใช้แพ็กเกจ pi

หากคุณ[ติดตั้งโดยไม่ใช้แพ็กเกจ pi](#install-without-the-pi-package) บน macOS หรือ Linux ให้รันคำสั่งนี้:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/uninstall.sh | bash
```

### ข้อมูลของคุณ

ข้อมูลของคุณจะยังคงอยู่ทุกกรณี ได้แก่ เซสชันใน `~/.pi/agent/sessions`, ฐานข้อมูล `~/.pi/agent/pi-web.sqlite` และโทเค็นใน `~/.config/pi-web/env` หากไม่ต้องการแล้วให้ลบไฟล์เหล่านี้ด้วยตัวเอง
