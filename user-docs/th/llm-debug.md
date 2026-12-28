# ให้ AI ช่วยแก้การติดตั้งของคุณ

ถ้า pi-web ใช้งานไม่ได้ pi หรือ coding agent ตัวอื่นบนคอมพิวเตอร์เครื่องนั้นมักจะหาสาเหตุได้ ส่งข้อความนี้ให้มัน:

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

ต้องเป็นเอเจนต์ที่รันคำสั่งบนเครื่องนั้นได้ เช่น pi เอง ส่วนเว็บแชตทำได้แค่เดา

## หมายเหตุสำหรับเอเจนต์

ผู้ใช้ติดตั้ง pi-web ด้วย `pi install npm:@ygncode/pi-web@beta` ซึ่งจะรัน [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh) หรือ [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1) บน Windows บอกผู้ใช้ว่ามีอะไรผิดปกติและคุณต้องการจะแก้อย่างไร แล้วรอให้ผู้ใช้ตกลงก่อนจึงจะเปลี่ยนแปลงสิ่งใดได้ ห้ามพิมพ์ค่าของ `PI_WEB_TOKEN` หรือตัวแปรอื่นในไฟล์ environment ออกมาเด็ดขาด

**การติดตั้งที่ใช้งานได้ต้องมีอะไรบ้าง**

- ตัวโปรแกรม: `~/.pi/agent/bin/pi-web` หรือ `/usr/local/bin/pi-web` สำหรับการติดตั้งแบบไม่มี pi คำสั่ง `pi-web -version` จะแสดงเวอร์ชัน
- ไฟล์สถานะขณะที่โปรแกรมทำงาน: `~/.pi/agent/pi-web/pi-web-state.json` ซึ่งมีพอร์ต process ID และที่อยู่ Tailscale
- มีการตอบกลับที่ `http://127.0.0.1:31415` ถ้าได้ HTTP 401 ก็ถือว่าปกติ แปลว่ามีการตั้งโทเค็นไว้
- โฟลเดอร์ `~/.pi/agent/sessions` โดย pi-web จะปิดตัวพร้อมข้อผิดพลาดจนกว่า pi จะสร้างโฟลเดอร์นี้
- ไฟล์ environment `~/.config/pi-web/env` ซึ่งมี `PI_WEB_TOKEN` และ `PATH` ที่มี `pi` อยู่

**โปรแกรมถูกเริ่มอย่างไร**

| ระบบ | เริ่มโดย | Log |
|---|---|---|
| macOS | launchd, [com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | systemd user service, [pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | Run key, `~/.config/pi-web/pi-web-start.vbs` | ไม่มี |

**สิ่งที่ต้องตรวจสอบ ตามลำดับนี้**

1. โปรเซสกำลังทำงานอยู่ไหม และ log บรรทัดท้ายๆ บอกว่าอะไร
2. พอร์ตนั้นเป็นของ pi-web หรือของโปรแกรมอื่น
3. service หา `pi` เจอไหม ให้เปรียบเทียบ `PATH` ในไฟล์ environment กับ `command -v pi`
4. ถ้ามีแค่อุปกรณ์อื่นที่เชื่อมต่อไม่ได้: `tailscale status` ทำงานไหม `tailscale serve status` แสดงพอร์ตนั้นไหม และเปิดใช้ MagicDNS กับ HTTPS ที่ `https://login.tailscale.com/admin/dns` แล้วหรือยัง บน Linux คำสั่ง `tailscale serve` อาจต้องรัน `sudo tailscale set --operator=$USER` ก่อน
5. ถ้าโมเดลหายไป: ข้อมูลล็อกอินของโมเดลนั้นเป็นตัวแปรที่มีอยู่แค่ในไฟล์ของ shell เองหรือเปล่า ถ้าใช่ ต้องใส่ไว้ในไฟล์ environment ด้วย

การรีสตาร์ต pi-web จะหยุด run ที่ pi-web เริ่มไว้ ถ้าคุณเป็นหนึ่งในนั้น ให้บอกผู้ใช้รีสตาร์ตด้วย `/pi-web restart` แทน

[แก้ปัญหาที่พบบ่อย](troubleshooting.md) มีวิธีแก้ไข ส่วน [ตัวเลือก ตัวแปร และไฟล์](configuration.md) มีพาธทั้งหมด
