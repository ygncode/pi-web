# ให้ pi ควบคุม pi-web

pi ใช้งาน pi-web แทนคุณได้ ในเซสชันไหนก็ได้ แค่บอกสิ่งที่ต้องการ:

- "เริ่มเซสชันใน ~/blog แล้วให้ร่างโพสต์ของสัปดาห์นี้"
- "เพิ่มกำหนดการตอนตี 2 เวลาสิงคโปร์ ให้ตรวจสอบการสำรองข้อมูล"
- "เปลี่ยนชื่อเซสชันนี้เป็น inbox triage"
- "ตอนนี้มีอะไรกำลังรันอยู่บนเครื่องทั้งหมดของฉันบ้าง"
- "จดเรื่องนี้ลงในโน้ต"

ทั้งหมดนี้ทำงานผ่านสกิลที่มาพร้อมกับ[แพ็กเกจ pi](install.md) ถ้า pi ไม่ได้นึกถึงสกิลนี้เอง ให้ขึ้นต้นข้อความด้วย `/skill:pi-web`

## เครื่องมือบรรทัดคำสั่ง

สกิลนี้ใช้ `pi-web-ctl` และสคริปต์ของคุณเองก็ใช้ได้เช่นกัน ต้องมี Python 3 และ pi-web ที่กำลังรันอยู่ ตัวเครื่องมืออยู่ใน `~/.pi/agent/bin` ซึ่ง pi รู้จัก แต่เทอร์มินัลของคุณอาจไม่รู้จัก ให้เพิ่มโฟลเดอร์นี้สำหรับเทอร์มินัลปัจจุบัน หรือใส่บรรทัดนี้ไว้ใน `~/.bashrc` หรือ `~/.zshrc`:

```bash
export PATH="$HOME/.pi/agent/bin:$PATH"
```

จากนั้น:

```bash
pi-web-ctl --help
pi-web-ctl session --help
pi-web-ctl session send --help
```

ผลลัพธ์จะเป็น JSON ยกเว้นกรณีที่ help ระบุไว้เป็นอย่างอื่น

### เซสชัน

```bash
pi-web-ctl session list --limit 5
pi-web-ctl session new --project ~/code/blog --message "Draft this week's post"
pi-web-ctl session send "blog post" --message "Make it shorter" --wait
pi-web-ctl session read "blog post" --last 4
```

คุณระบุเซสชันได้ด้วยชื่อหรือบางส่วนของชื่อ ด้วย ID หรืออักขระตัวแรกๆ ของ ID หรือใช้ `current` เมื่อสั่งจากภายใน pi ถ้าตรงกันหลายเซสชัน จะมีรายการขึ้นมาให้เลือก

การทำงานร่วมกันของเซสชัน และวิธีที่เซสชันหนึ่งจัดการเซสชันอื่น มีหน้าแยกต่างหาก: [ให้เซสชันหนึ่งดูแลเซสชันอื่น](manage-sessions.md)

`--wait` จะรอคำตอบแล้วพิมพ์ออกมา ส่วน `--queue` จะส่งข้อความเมื่อการรันปัจจุบันจบแล้ว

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

การลบเซสชัน โปรเจกต์ หรือธีม การเอาเครื่องออกจากรายการ และการอัปเดตหรือรีสตาร์ต pi-web ต้องใช้ `--yes` ส่วนการลบกำหนดการหรือความคิดเห็นไม่ต้องใช้ สกิลจะบอก pi ให้ใช้ `--yes` ได้ก็ต่อเมื่อคุณตกลงให้ทำสิ่งนั้นโดยเฉพาะแล้วเท่านั้น

pi ยังคงทำอะไรก็ได้ตามที่เครื่องมือของมันอนุญาต `--yes` ช่วยป้องกันความผิดพลาด แต่ไม่ได้ป้องกันคนที่เข้าถึงคอมพิวเตอร์ของคุณได้

## endpoint อื่นๆ

`pi-web-ctl api` เรียก HTTP API โดยตรง โดยใช้โทเค็นของคุณ:

```bash
pi-web-ctl api GET /api/version
```

[รายการ endpoint](https://github.com/ygncode/pi-web/blob/main/docs/architecture/backend.md#http-handler-map) เป็นส่วนหนึ่งของเอกสารสำหรับนักพัฒนา และอาจเปลี่ยนแปลงได้ในแต่ละเวอร์ชัน
