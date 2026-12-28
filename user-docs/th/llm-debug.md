# ให้ AI ช่วยแก้การติดตั้งของคุณ

ถ้า pi-web ใช้งานไม่ได้ pi หรือ coding agent ตัวอื่นบนคอมพิวเตอร์เครื่องนั้นมักหาสาเหตุได้ ให้ส่งข้อความนี้ไป:

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

ต้องเป็น agent ที่รันคำสั่งบนเครื่องนั้นได้ เช่น pi เอง ส่วนเว็บแชตทำได้แค่เดา

## หมายเหตุสำหรับ agent

ผู้ใช้ติดตั้ง pi-web ด้วย `pi install npm:@ygncode/pi-web@beta` ซึ่งจะรัน [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh) หรือ [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1) บน Windows บอกผู้ใช้ว่ามีอะไรผิดปกติและคุณต้องการทำอะไรกับมัน แล้วรอให้ผู้ใช้ตกลงก่อนจะเปลี่ยนแปลงอะไรก็ตาม ห้ามพิมพ์ค่าของ `PI_WEB_TOKEN` หรือของตัวแปรอื่นในไฟล์ environment ออกมาเด็ดขาด

**การติดตั้งที่ใช้งานได้ต้องมีอะไรบ้าง**

- ตัวโปรแกรม: `~/.pi/agent/bin/pi-web` หรือ `/usr/local/bin/pi-web` สำหรับการติดตั้งแบบไม่มี pi ใช้ `pi-web -version` เพื่อแสดงเวอร์ชัน
- ไฟล์สถานะขณะที่โปรแกรมรันอยู่: `~/.pi/agent/pi-web/pi-web-state.json` ซึ่งมีพอร์ต, process ID และที่อยู่ Tailscale
- มีการตอบกลับที่ `http://127.0.0.1:31415` ถ้าได้ HTTP 401 ถือว่าปกติ เพราะแปลว่ามีการตั้งโทเค็นไว้
- โฟลเดอร์ `~/.pi/agent/sessions` pi-web จะปิดตัวพร้อม error จนกว่า pi จะสร้างโฟลเดอร์นี้
- ไฟล์ environment `~/.config/pi-web/env` ที่มี `PI_WEB_TOKEN` และ `PATH` ที่มี `pi` อยู่

**pi-web ถูกสั่งให้เริ่มทำงานอย่างไร**

| ระบบ | เริ่มโดย | ล็อก |
|---|---|---|
| macOS | launchd, [com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | systemd user service, [pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | Run key, `~/.config/pi-web/pi-web-start.vbs` | ไม่มี |

**สิ่งที่ต้องตรวจ ตามลำดับนี้**

1. โปรเซสรันอยู่หรือไม่ และบรรทัดท้าย ๆ ของล็อกบอกอะไร
2. พอร์ตนั้นเป็นของ pi-web หรือของโปรแกรมอื่น
3. service หา `pi` เจอหรือไม่ ให้เทียบ `PATH` ในไฟล์ environment กับ `command -v pi`
4. ถ้ามีแค่อุปกรณ์อื่นที่เชื่อมต่อไม่ได้: `tailscale status` ทำงานหรือไม่, `tailscale serve status` แสดงพอร์ตนั้นหรือไม่ และเปิดใช้ MagicDNS กับ HTTPS ที่ `https://login.tailscale.com/admin/dns` แล้วหรือยัง บน Linux คำสั่ง `tailscale serve` อาจต้องรัน `sudo tailscale set --operator=$USER` ก่อน
5. ถ้าโมเดลหายไป: ข้อมูลล็อกอินของโมเดลนั้นเป็นตัวแปรที่อยู่แค่ในไฟล์ของ shell เองหรือเปล่า ถ้าใช่ ต้องใส่ไว้ในไฟล์ environment ด้วย

การรีสตาร์ท pi-web จะหยุดงานที่ pi-web เป็นคนเริ่มไว้ ถ้าคุณเป็นหนึ่งในงานเหล่านั้น ให้บอกผู้ใช้ให้รีสตาร์ทด้วย `/pi-web restart` แทน

[แก้ปัญหาที่พบบ่อย](troubleshooting.md) มีวิธีแก้ไว้ให้ ส่วน[ตัวเลือก ตัวแปร และไฟล์](configuration.md) รวมพาธทั้งหมดไว้
