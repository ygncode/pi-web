# ให้ pi ควบคุม pi-web

pi ใช้งาน pi-web แทนคุณได้ ในเซสชันใดก็ได้ แค่บอกสิ่งที่คุณต้องการ:

- "เริ่มเซสชันใน ~/blog แล้วให้ร่างโพสต์ของสัปดาห์นี้"
- "เพิ่มกำหนดการตอนตี 2 ตามเวลาสิงคโปร์ ให้ตรวจสอบข้อมูลสำรอง"
- "เปลี่ยนชื่อเซสชันนี้เป็น คัดแยกกล่องจดหมาย"
- "ตอนนี้มีอะไรกำลังรันอยู่บ้างในทุกเครื่องของฉัน"
- "เครื่องของฉันทำงานหนักแค่ไหน"
- "เขียนเรื่องนี้ลงในโน้ต"

ความสามารถนี้ทำงานผ่านสกิลที่มากับ[แพ็กเกจ pi](install.md) ถ้า pi ไม่ได้นึกถึงสกิลนี้เอง ให้ขึ้นต้นข้อความด้วย `/skill:pi-web`

## เครื่องมือบรรทัดคำสั่ง

สกิลนี้ใช้ `pi-web-ctl` และสคริปต์ของคุณเองก็ใช้ได้เช่นกัน โดยต้องมี Python 3 และ pi-web ที่กำลังรันอยู่ เครื่องมือนี้อยู่ใน `~/.pi/agent/bin` ซึ่ง pi รู้จัก แต่เทอร์มินัลของคุณอาจไม่รู้จัก ให้เพิ่มโฟลเดอร์นี้สำหรับเทอร์มินัลปัจจุบัน หรือใส่บรรทัดนี้ใน `~/.bashrc` หรือ `~/.zshrc`:

```bash
export PATH="$HOME/.pi/agent/bin:$PATH"
```

จากนั้น:

```bash
pi-web-ctl --help
pi-web-ctl session --help
pi-web-ctl session send --help
```

ผลลัพธ์เป็น JSON ยกเว้นกรณีที่ข้อความช่วยเหลือระบุไว้เป็นอย่างอื่น

### เซสชัน

```bash
pi-web-ctl session list --limit 5
pi-web-ctl session new --project ~/code/blog --message "Draft this week's post"
pi-web-ctl session send "blog post" --message "Make it shorter" --wait
pi-web-ctl session read "blog post" --last 4
```

คุณระบุเซสชันได้ด้วยชื่อหรือบางส่วนของชื่อ ด้วย ID หรืออักขระแรก ๆ ของ ID หรือด้วย `current` เมื่อเรียกจากภายใน pi ถ้ามีหลายเซสชันที่ตรงกัน คุณจะได้รายการให้เลือก

วิธีที่เซสชันทำงานร่วมกัน และวิธีที่เซสชันหนึ่งจัดการเซสชันอื่น มีหน้าแยกต่างหาก: [เซสชันเดียวจัดการเซสชันอื่น](manage-sessions.md)

`--wait` จะรอคำตอบแล้วแสดงออกมา ส่วน `--queue` จะส่งข้อความเมื่อการรันปัจจุบันสิ้นสุดแล้ว

### กำหนดการ

```bash
pi-web-ctl schedule create --name "Morning brief" --daily --hour 7 --timezone Europe/Berlin \
  --project ~/assistant --instructions "Read tasks.md and tell me what matters today."
pi-web-ctl schedule run "Morning brief"
pi-web-ctl schedule runs "Morning brief"
```

### การตั้งค่า ธีม และโน้ต

```bash
pi-web-ctl settings get
pi-web-ctl settings set theme nord
pi-web-ctl theme add forest --file forest.css --use
pi-web-ctl notes append --text "Ask Sam about the logo"
```

### เครื่องอื่น

เพิ่ม `--machine NAME` เพื่อรันคำสั่งบน[เครื่องอื่นของคุณ](machines.md)เครื่องใดเครื่องหนึ่ง ส่วน `--machine all` ใช้ได้กับ `session list` และ `project list`

```bash
pi-web-ctl machine list
pi-web-ctl session list --machine homelab
pi-web-ctl project list --machine all
pi-web-ctl machine usage all
```

`machine usage` แสดงการใช้ CPU หน่วยความจำ และพื้นที่ว่างในดิสก์ ให้ระบุชื่อเครื่องหรือ `all` ถ้าไม่ระบุชื่อ จะหมายถึงคอมพิวเตอร์เครื่องนี้

## สิ่งที่ต้องยืนยันก่อนทำ

การลบเซสชัน โปรเจกต์ หรือธีม การนำเครื่องออกจากรายการ และการอัปเดตหรือรีสตาร์ต pi-web ต้องใช้ `--yes` ส่วนการลบกำหนดการหรือความคิดเห็นไม่ต้องใช้ เมื่อใช้ `--machine` การอัปเดตจะถูกปฏิเสธหากบนเครื่องนั้นมีเซสชันกำลังรันหรือมีเทอร์มินัลเปิดอยู่ คำสั่งจะแสดงรายการเหล่านั้น และคุณต้องยินยอมแต่ละอย่างด้วย `--stop-sessions` และ `--end-terminals` สกิลนี้กำหนดให้ pi ใช้ตัวเลือกดังกล่าวได้ก็ต่อเมื่อคุณยินยอมให้ทำสิ่งนั้นโดยเฉพาะแล้วเท่านั้น

pi ยังคงทำทุกอย่างที่เครื่องมือของมันอนุญาตได้ `--yes` ช่วยป้องกันความผิดพลาด แต่ไม่ได้ป้องกันคนที่เข้าถึงคอมพิวเตอร์ของคุณได้

## เอนด์พอยต์อื่น ๆ

`pi-web-ctl api` เรียก HTTP API โดยตรงด้วยโทเค็นของคุณ:

```bash
pi-web-ctl api GET /api/version
```

[รายการเอนด์พอยต์](https://github.com/ygncode/pi-web/blob/main/docs/architecture/backend.md#http-handler-map)เป็นส่วนหนึ่งของเอกสารสำหรับนักพัฒนา และอาจเปลี่ยนแปลงได้ในแต่ละเวอร์ชัน
