# ให้ AI ช่วยแก้ปัญหาการติดตั้งของคุณ

ถ้า pi-web ใช้งานไม่ได้ pi หรือ coding agent ตัวอื่นบนเครื่องนั้นมักจะช่วยหาสาเหตุได้ ลองส่งข้อความนี้ให้มันดู:

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

ต้องเป็น agent ที่รันคำสั่งบนเครื่องนั้นได้ เช่น ตัว pi เอง เพราะเว็บแชตทั่วไปทำได้แค่เดา

## หมายเหตุสำหรับ agent

ผู้ใช้ติดตั้ง pi-web ด้วยคำสั่ง `pi install npm:@ygncode/pi-web@beta` ซึ่งจะรัน [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh) หรือ [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1) บน Windows แต่**จะไม่รันเมื่อใช้ npm 12** (ดูรายละเอียดด้านล่าง) ให้บอกผู้ใช้ก่อนว่าพบปัญหาอะไรและจะแก้อย่างไร แล้วรอให้ผู้ใช้ตกลงก่อนจึงค่อยเปลี่ยนแปลงอะไร ห้ามแสดงค่าของ `PI_WEB_TOKEN` หรือตัวแปรอื่น ๆ ในไฟล์ environment เด็ดขาด

**สิ่งที่การติดตั้งที่สมบูรณ์ควรมี**

- ตัวโปรแกรม: `~/.pi/agent/bin/pi-web` หรือ `/usr/local/bin/pi-web` สำหรับการติดตั้งแบบไม่มี pi โดย `pi-web -version` จะแสดงเลขเวอร์ชัน
- ไฟล์สถานะขณะทำงาน: `~/.pi/agent/pi-web/pi-web-state.json` ซึ่งเก็บพอร์ต, process ID และที่อยู่ Tailscale
- การตอบกลับที่ `http://127.0.0.1:31415` ถ้าได้ HTTP 401 ถือว่าปกติ หมายความว่ามีการตั้งค่าโทเค็นไว้แล้ว
- โฟลเดอร์ `~/.pi/agent/sessions` หาก pi ยังไม่ได้สร้างโฟลเดอร์นี้ pi-web จะปิดตัวพร้อมข้อผิดพลาด
- ไฟล์ environment `~/.config/pi-web/env` ที่มี `PI_WEB_TOKEN` และ `PATH` ซึ่งชี้ไปยัง `pi`

**เมื่อใช้ npm 12 ตัวโปรแกรมอาจหายไปหรือเป็นเวอร์ชันเก่า**

ตรวจสอบด้วย `npm -v` ตัว npm 12 จะไม่รันตัวติดตั้งของแพ็กเกจจนกว่าผู้ใช้จะอนุญาต แม้ pi จะขึ้นว่า "Installed" ก็ตาม ให้บอกผู้ใช้พิมพ์ `/pi-web install` ใน pi ผ่านเทอร์มินัล คำสั่งนี้ใช้ได้ตั้งแต่ beta.49 ขึ้นไป จะไม่ทำงานในเซสชันบนเบราว์เซอร์ และจะถามก่อนเขียนทับโปรแกรมเวอร์ชันเก่า

สำหรับแพ็กเกจเวอร์ชัน beta.48 หรือเก่ากว่า คำสั่งเหล่านี้จะอนุญาตเวอร์ชันนั้นและรันตัวติดตั้ง:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

คำสั่งเหล่านี้จะรีสตาร์ต pi-web ให้ด้วยถ้ากำลังทำงานอยู่ หากติดตั้งด้วย `pi install -l` ให้ใช้โฟลเดอร์ `.pi/npm` ของโปรเจกต์แทน ทั้งหมดนี้ทดสอบบน Linux เท่านั้น

**วิธีเริ่มทำงาน**

| ระบบ | เริ่มทำงานโดย | ล็อก |
|---|---|---|
| macOS | launchd, [com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | systemd user service, [pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | คีย์ Run ในรีจิสทรีของ Windows, `~/.config/pi-web/pi-web-start.vbs` | ไม่มี |

**ขั้นตอนการตรวจสอบตามลำดับ**

1. มีตัวโปรแกรมอยู่ไหม และเป็นเวอร์ชันเดียวกับแพ็กเกจหรือเปล่า? ถ้าไม่ ให้ตรวจสอบว่าใช้ npm 12 อยู่หรือไม่
2. โปรเซสกำลังทำงานอยู่ไหม และบรรทัดท้าย ๆ ของล็อกเขียนว่าอะไร?
3. พอร์ตนั้นเป็นของ pi-web หรือมีโปรแกรมอื่นใช้อยู่?
4. เซอร์วิสหา `pi` เจอไหม? ลองเทียบ `PATH` ในไฟล์ environment กับผลจาก `command -v pi`
5. ถ้ามีแค่อุปกรณ์อื่นที่เชื่อมต่อไม่ได้: `tailscale status` ทำงานปกติไหม `tailscale serve status` แสดงพอร์ตอยู่หรือเปล่า และเปิด MagicDNS กับ HTTPS ไว้ที่ `https://login.tailscale.com/admin/dns` แล้วหรือยัง? บน Linux คำสั่ง `tailscale serve` อาจต้องใช้ `sudo tailscale set --operator=$USER`
6. ถ้าโมเดลหายไป: ข้อมูลยืนยันตัวตน (เช่น คีย์หรือโทเค็น) ของโมเดลนั้นเป็นตัวแปรที่อยู่ในไฟล์ของ shell เท่านั้นหรือเปล่า? ถ้าใช่ ต้องนำมาใส่ไว้ในไฟล์ environment ด้วย

การรีสตาร์ต pi-web จะหยุดการทำงานทั้งหมดที่ pi-web เริ่มไว้ หากคุณคือหนึ่งในนั้น ให้บอกผู้ใช้รีสตาร์ตด้วย `/pi-web restart` แทน

ดูวิธีแก้ไขได้ที่ [แก้ปัญหาที่พบบ่อย](troubleshooting.md) และดูพาธทั้งหมดได้ที่ [ตัวเลือก ตัวแปร และไฟล์](configuration.md)
