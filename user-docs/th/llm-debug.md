# ให้ AI ช่วยแก้การติดตั้งของคุณ

ถ้า pi-web ใช้งานไม่ได้ pi หรือเอเจนต์เขียนโค้ดตัวอื่นบนคอมพิวเตอร์เครื่องนั้นมักจะหาสาเหตุได้ ส่งข้อความนี้ให้มัน:

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

ต้องเป็นเอเจนต์ที่รันคำสั่งบนคอมพิวเตอร์เครื่องนั้นได้ เช่น pi เอง เว็บไซต์แชตทำได้แค่เดา

## หมายเหตุสำหรับเอเจนต์

ผู้ใช้ติดตั้ง pi-web ด้วย `pi install npm:@ygncode/pi-web@beta` ซึ่งจะรัน [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh) หรือ [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1) บน Windows แต่ **ถ้าใช้ npm 12 จะไม่รัน** ดูด้านล่าง บอกผู้ใช้ว่ามีอะไรผิดปกติและคุณต้องการทำอะไรกับมัน แล้วรอให้ผู้ใช้ตกลงก่อนจึงจะเปลี่ยนแปลงอะไรได้ ห้ามแสดงค่าของ `PI_WEB_TOKEN` หรือของตัวแปรอื่นในไฟล์ environment โดยเด็ดขาด

**การติดตั้งที่ใช้งานได้ต้องมีอะไรบ้าง**

- ตัวโปรแกรม: `~/.pi/agent/bin/pi-web` หรือ `/usr/local/bin/pi-web` ถ้าสคริปต์ติดตั้งวางไว้ที่นั่นก่อนเดือนมกราคม 2027 คำสั่ง `pi-web -version` จะแสดงเวอร์ชัน
- ไฟล์สถานะขณะที่โปรแกรมทำงาน: `~/.pi/agent/pi-web/pi-web-state.json` ซึ่งมีพอร์ต process ID และที่อยู่ Tailscale
- มีการตอบกลับที่ `http://127.0.0.1:31415` ถ้าได้ HTTP 401 ถือว่าปกติ หมายความว่าตั้งโทเค็นไว้แล้ว ถ้าได้ HTTP 403 พร้อมข้อความ "runs without a token" ที่ที่อยู่ Tailscale หมายความว่าไม่มี `PI_WEB_TOKEN`
- โฟลเดอร์ `~/.pi/agent/sessions` ตั้งแต่ beta.60 เป็นต้นไป pi-web จะสร้างให้ถ้ายังไม่มี ส่วนเวอร์ชันที่เก่ากว่านั้นจะจบการทำงานพร้อมข้อผิดพลาดจนกว่า pi จะสร้างโฟลเดอร์นี้ ถ้าตั้ง `PI_CODING_AGENT_DIR` ไว้ โฟลเดอร์ที่ระบุต้องมีอยู่แล้ว: pi-web จะไม่สร้างให้ และจะจบการทำงานพร้อมข้อผิดพลาดที่ระบุชื่อโฟลเดอร์นั้น
- ไฟล์ environment `~/.config/pi-web/env` ซึ่งมี `PI_WEB_TOKEN` และ `PATH` ที่มี `pi` อยู่

**ใช้ npm 12 แล้วไม่มีโปรแกรมหรือโปรแกรมเป็นเวอร์ชันเก่า**

ตรวจสอบด้วย `npm -v` npm 12 จะไม่รันตัวติดตั้งของแพ็กเกจจนกว่าผู้ใช้จะอนุมัติ ถึงแม้ pi จะขึ้นว่า "Installed" ก็ตาม ให้ผู้ใช้พิมพ์ `/pi-web install` ใน pi ในเทอร์มินัล คำสั่งนี้ใช้ได้ตั้งแต่ beta.49 เป็นต้นไป ไม่ทำอะไรเลยในเซสชันบนเบราว์เซอร์ และจะถามก่อนแทนที่โปรแกรมที่เก่ากว่า

ถ้าแพ็กเกจเป็น beta.48 หรือเก่ากว่า คำสั่งเหล่านี้จะอนุมัติเวอร์ชันนั้นและรันตัวติดตั้ง:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

คำสั่งเหล่านี้จะรีสตาร์ต pi-web ถ้ากำลังทำงานอยู่ สำหรับการติดตั้งด้วย `pi install -l` ให้ใช้โฟลเดอร์ `.pi/npm` ของโปรเจกต์ ทั้งหมดนี้ทดสอบบน Linux เท่านั้น

**โปรแกรมถูกสั่งให้เริ่มทำงานอย่างไร**

| ระบบ | เริ่มโดย | ล็อก |
|---|---|---|
| macOS | launchd, [com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | systemd user service, [pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | คีย์ Run ใน Registry, `~/.config/pi-web/pi-web-start.vbs` | ไม่มี |

**สิ่งที่ต้องตรวจ ตามลำดับนี้**

1. มีตัวโปรแกรมอยู่หรือไม่ และเป็นเวอร์ชันเดียวกับแพ็กเกจหรือไม่ ถ้าไม่ ให้ตรวจว่าใช้ npm 12 หรือเปล่า
2. โพรเซสกำลังทำงานอยู่หรือไม่ และบรรทัดท้าย ๆ ของล็อกว่าอย่างไร
3. พอร์ตนั้นเป็นของ pi-web หรือของโปรแกรมอื่น
4. เซอร์วิสหา `pi` เจอหรือไม่ เทียบ `PATH` ในไฟล์ environment กับผลของ `command -v pi`
5. ถ้ามีแค่อุปกรณ์อื่นที่เชื่อมต่อไม่ได้: `tailscale status` ใช้ได้หรือไม่ `tailscale serve status` แสดงพอร์ตนั้นหรือไม่ และเปิดใช้ MagicDNS กับ HTTPS ที่ `https://login.tailscale.com/admin/dns` แล้วหรือยัง บน Linux คำสั่ง `tailscale serve` อาจต้องใช้ `sudo tailscale set --operator=$USER`
6. ถ้ามีโมเดลหายไป: ข้อมูลล็อกอินของโมเดลนั้น (คีย์หรือโทเค็น) เป็นตัวแปรที่อยู่ในไฟล์ของเชลล์เท่านั้นหรือไม่ ถ้าใช่ ต้องใส่ไว้ในไฟล์ environment ด้วย

การรีสตาร์ต pi-web จะหยุดการรันที่ pi-web เป็นผู้เริ่ม ถ้าคุณเป็นหนึ่งในการรันเหล่านั้น ให้บอกผู้ใช้รีสตาร์ตด้วย `/pi-web restart` แทน

[แก้ปัญหาที่พบบ่อย](troubleshooting.md) มีวิธีแก้ ส่วน [ตัวเลือก ตัวแปร และไฟล์](configuration.md) มีพาธทั้งหมด
