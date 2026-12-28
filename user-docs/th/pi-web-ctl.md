# ให้ pi ควบคุม pi-web

pi ใช้ pi-web แทนคุณได้ ในเซสชันไหนก็ได้ แค่บอกว่าต้องการอะไร:

- "เริ่มเซสชันใน ~/blog แล้วให้ร่างโพสต์ของสัปดาห์นี้"
- "เพิ่มกำหนดการตอนตี 2 ตามเวลาสิงคโปร์ เพื่อตรวจสอบข้อมูลสำรอง"
- "เปลี่ยนชื่อเซสชันนี้เป็น inbox triage"
- "ตอนนี้มีอะไรกำลังรันอยู่บนเครื่องทั้งหมดของฉันบ้าง"
- "จดเรื่องนี้ลงในโน้ต"

ทั้งหมดนี้ทำได้ด้วย skill ที่มาพร้อมกับ [แพ็กเกจ pi](install.md) ถ้า pi ไม่ได้นึกถึง skill นี้เอง ให้ขึ้นต้นข้อความด้วย `/skill:pi-web`

## เครื่องมือบรรทัดคำสั่ง

skill นี้ใช้ `pi-web-ctl` และสคริปต์ของคุณเองก็ใช้ได้เหมือนกัน โดยต้องมี Python 3 และ pi-web ที่กำลังรันอยู่ ตัวเครื่องมืออยู่ใน `~/.pi/agent/bin` ซึ่ง pi รู้จัก แต่เทอร์มินัลของคุณอาจไม่รู้จัก ให้เพิ่มโฟลเดอร์นี้ในเทอร์มินัลปัจจุบัน หรือใส่บรรทัดนี้ไว้ใน `~/.bashrc` หรือ `~/.zshrc`:

```bash
export PATH="$HOME/.pi/agent/bin:$PATH"
```

จากนั้น:

```bash
pi-web-ctl --help
pi-web-ctl session --help
pi-web-ctl session send --help
```

ผลลัพธ์ที่ได้เป็น JSON ยกเว้นในกรณีที่ help ระบุเป็นอย่างอื่น

### เซสชัน

```bash
pi-web-ctl session list --limit 5
pi-web-ctl session new --project ~/code/blog --message "Draft this week's post"
pi-web-ctl session send "blog post" --message "Make it shorter" --wait
pi-web-ctl session read "blog post" --last 4
```

คุณระบุเซสชันได้ด้วยชื่อเต็มหรือบางส่วนของชื่อ ด้วย ID หรืออักขระตัวแรกๆ ของ ID หรือใช้ `current` เมื่อสั่งจากภายใน pi ถ้าตรงกันหลายเซสชัน จะมีรายการให้เลือก

เรื่องที่เซสชันทำงานร่วมกันอย่างไร และเซสชันหนึ่งจัดการเซสชันอื่นอย่างไร มีหน้าแยกต่างหาก: [เซสชันเดียวจัดการเซสชันอื่น](manage-sessions.md)

`--wait` จะรอคำตอบแล้วแสดงออกมา ส่วน `--queue` จะส่งข้อความเมื่อการรันปัจจุบันจบแล้ว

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

เพิ่ม `--machine NAME` เพื่อรันคำสั่งบน[เครื่องอื่นของคุณ](machines.md) ส่วน `--machine all` ใช้ได้กับ `session list` และ `project list`

```bash
pi-web-ctl machine list
pi-web-ctl session list --machine homelab
pi-web-ctl project list --machine all
```

## สิ่งที่ต้องถามก่อนทำ

การลบเซสชัน โปรเจกต์ หรือธีม การนำเครื่องออก และการอัปเดตหรือรีสตาร์ต pi-web ต้องใช้ `--yes` แต่การลบกำหนดการหรือความคิดเห็นไม่ต้องใช้ skill จะบอก pi ให้ใช้ตัวเลือกนี้ก็ต่อเมื่อคุณตกลงให้ทำสิ่งนั้นโดยเฉพาะแล้วเท่านั้น

pi ยังคงทำทุกอย่างที่เครื่องมือของมันอนุญาตได้ `--yes` ช่วยป้องกันความผิดพลาด ไม่ได้ป้องกันคนที่เข้าถึงคอมพิวเตอร์ของคุณได้

## endpoint อื่นๆ

`pi-web-ctl api` เรียก HTTP API โดยตรง โดยใช้โทเค็นของคุณ:

```bash
pi-web-ctl api GET /api/version
```

[รายการ endpoint](https://github.com/ygncode/pi-web/blob/main/docs/architecture/backend.md#http-handler-map) เป็นส่วนหนึ่งของเอกสารสำหรับนักพัฒนา และอาจเปลี่ยนแปลงได้ในแต่ละเวอร์ชัน
