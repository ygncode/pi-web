<h1 align="center">pi-web (Remote Control Your Pi)</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dt/@ygncode/pi-web?label=downloads&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · **ไทย** · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

<div align="center">

ควบคุมเอเจนต์เขียนโค้ด [pi](https://pi.dev) ของคุณจากโทรศัพท์ แท็บเล็ต หรือแล็ปท็อป — ได้ทุกที่บนเครือข่ายของคุณ หรือจากระยะไกลผ่าน Tailscale

มันเป็น PWA แบบเต็มรูปแบบ คุณจึงติดตั้งและใช้งานได้เหมือนแอปเนทีฟบนอุปกรณ์ใดก็ได้ ลองคิดว่ามันเป็นพื้นที่ทำงาน AI ส่วนตัวของคุณ — คล้าย Cowork ของ Claude แต่ใช้โมเดลอื่นได้ — แชทข้ามโมเดล เขียนโค้ดจากโทรศัพท์ หรือเปลี่ยนให้เป็น [ผู้ช่วยส่วนตัว](user-docs/en/personal-assistant.md) ที่อยู่ในเครื่องของคุณ

ปรับให้เป็นของคุณ: เปลี่ยนธีมและแบบอักษร และใช้งานในภาษาของคุณเอง — pi-web มาพร้อมหลายภาษาและคุณเพิ่มภาษาเองได้ ยังมีฟีเจอร์ใหม่ ๆ ตามมา แต่จะไม่บวม: อะไรก็ตามที่คุณไม่ต้องการ ปิดได้ในการตั้งค่า

</div>

> [!WARNING]
> ขณะนี้ pi-web อยู่ในช่วง **beta** ทุกอย่างจะเปลี่ยนแปลงและอาจพังได้!

> [!TIP]
> เพิ่งเคยใช้? **[อ่านคู่มือผู้ใช้ →](user-docs/en/README.md)** เพื่อดูฟีเจอร์ทั้งหมด ขั้นตอนการติดตั้ง และเคล็ดลับ ([ภาษาอื่น ๆ →](../README.md))

## ภาพหน้าจอ

<div align="center">
  <img src="../assets/pi-web-desktop-screenshot.png" alt="Desktop" width="90%" /><br />
  <em>เดสก์ท็อป</em>
  <br /><br />
  <img src="../assets/pi-web-mobile-screenshot.png" alt="Mobile" width="90%" /><br />
  <em>มือถือ</em>
</div>

## ทุกส่วนทำงานร่วมกันอย่างไร

```
 pi (terminal)                 Browser (phone / tablet / laptop)
      │                                │
      │  writes JSONL                  │  HTTP + SSE
      ▼                                ▼
 ~/.pi/agent/sessions/  ←───  pi-web (Go HTTP server)
                                      │
                    ┌─────────────────┼─────────────────┐
                    │                 │                 │
              pi --mode rpc      fsnotify         tailscale serve
            (per‑session       (live reload)      (remote HTTPS
             chat worker)                           via MagicDNS)
```

- **pi** เขียน JSONL ของบทสนทนาไปที่ `~/.pi/agent/sessions/` ขณะทำงาน
- **pi-web** คือเซิร์ฟเวอร์ Go ที่อ่านไฟล์เหล่านั้น แสดงผลในเบราว์เซอร์ และสตรีมการอัปเดตสดผ่าน SSE
- **pi --mode rpc** เวิร์กเกอร์จัดการแชทที่เริ่มจากเบราว์เซอร์ — หนึ่งตัวต่อหนึ่งเซสชัน และถูกเก็บกวาดหลังไม่ได้ใช้งาน 10 นาที
- **fsnotify** เฝ้าดูโฟลเดอร์เซสชัน เพื่อให้เบราว์เซอร์รีโหลดภายในไม่กี่มิลลิวินาทีเมื่อมีเอาต์พุตใหม่
- **Tailscale Serve** เผยแพร่เซิร์ฟเวอร์บน localhost เป็นปลายทาง HTTPS บน tailnet ของคุณ

## การติดตั้ง

```bash
pi install npm:@ygncode/pi-web@beta
```

เท่านี้เอง — คำสั่งนี้จะดาวน์โหลดไบนารีที่ตรงกัน ตั้งค่าการเริ่มอัตโนมัติ และลงทะเบียนคำสั่ง `/web`, `/pi-web`, `/remote` และ `/refresh`

เมื่อติดตั้งแล้ว เปิด `http://127.0.0.1:31415` ในเบราว์เซอร์ จาก pi ใช้ `/web` เพื่อเปิดเซสชันปัจจุบันในเบราว์เซอร์ทันที หาก Tailscale ทำงานอยู่ในเครื่อง pi-web จะเผยแพร่ปลายทาง HTTPS บน tailnet ของคุณโดยอัตโนมัติ — ใช้ `/remote` จาก pi เพื่อดู QR โค้ดและ URL สำหรับอุปกรณ์ใดก็ได้บน tailnet ของคุณ

> **การเข้าถึงระยะไกลบน macOS:** ติดตั้งและเปิด Tailscale แบบอินเทอร์แอกทีฟ อนุมัติพรอมต์ผู้ดูแลระบบ แล้วลงชื่อเข้าใช้ จากนั้นรัน `/pi-web restart` ตามด้วย `/remote`

สำหรับการติดตั้งด้วยมือ การดาวน์โหลดไบนารี หรือการบิลด์จากซอร์สโค้ด ดูที่ [user-docs/install.md](user-docs/en/install.md)

## การผสานรวมกับ pi

หลังรัน `pi install npm:@ygncode/pi-web@beta` คุณจะได้:

| คำสั่ง | หน้าที่ |
|---------|--------------|
| `/web` | เปิดเซสชันปัจจุบันในเบราว์เซอร์ (รองรับ SSH: ข้ามการเปิดเบราว์เซอร์และแสดงเฉพาะ URL) |
| `/pi-web` | แสดงสถานะ เวอร์ชัน หรือพาธของไบนารี เริ่ม/หยุด/รีสตาร์ตเซิร์ฟเวอร์ แสดงหรือตั้งค่าโทเค็นการเข้าถึง อัปเดต (`/pi-web help` แสดงรายการคำสั่งย่อย) |
| `/remote` | แสดง QR โค้ดและ URL สำหรับการเข้าถึงระยะไกลผ่าน Tailscale |
| `/refresh` | ดึงข้อความใหม่ที่เขียนจากเบราว์เซอร์ระยะไกลกลับเข้าสู่เซสชันในเทอร์มินัล |

การ **ตั้งชื่อเซสชันอัตโนมัติ** ถูกสร้างไว้ใน pi-web เองและตั้งค่าได้ที่หน้า `/settings` โดย **เปิดไว้เป็นค่าเริ่มต้น** และตั้งชื่อเซสชันให้อัตโนมัติ คุณสามารถเลือกได้ว่า:

- **จะตั้งชื่อเมื่อใด** — ครั้งเดียวต่อเซสชัน หรือทุกข้อความใหม่ (ค่าเริ่มต้น)
- **โมเดลที่ใช้ตั้งชื่อ** — ค่าเริ่มต้นคือ **ฮิวริสติกแบบคำในตัว (ไม่ใช้ AI)** ที่ฟรีและเร็วทันที หรือเลือกโมเดล (เช่น รุ่นเล็ก/เร็ว) เพื่อให้ได้ชื่อที่เขียนโดยโมเดลและฉลาดขึ้น

แพ็กเกจนี้ยังติดตั้งไบนารี pi-web ไว้ที่ `~/.pi/agent/bin/pi-web` และตั้งค่าการเริ่มอัตโนมัติเมื่อเข้าสู่ระบบด้วย

## เริ่มอัตโนมัติเมื่อเข้าสู่ระบบ

คำสั่ง `pi install npm:@ygncode/pi-web@beta` ตั้งค่าส่วนนี้ให้โดยอัตโนมัติ:

| ระบบปฏิบัติการ | กลไก |
|----|-----------|
| macOS | launchd plist ที่ `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | systemd user service ที่ `~/.config/systemd/user/pi-web.service` |
| Windows | รายการในคีย์ `HKCU` Run ที่เรียกตัวเริ่มแบบซ่อนใน `~/.config/pi-web/` |

หากต้องการตั้งโทเค็นสำหรับการเข้าถึงระยะไกล ให้สร้าง `~/.config/pi-web/env`:

```
PI_WEB_TOKEN=your-token-here
```

สำหรับรายละเอียดเพิ่มเติม (การตั้งค่าด้วยมือ พอร์ตกำหนดเอง การผูกกับที่อยู่ที่ไม่ใช่ loopback) ดูที่ [user-docs/install.md](user-docs/en/install.md)

## การพัฒนา

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### เรียกใช้บิลด์ของคุณเอง

หากต้องการใช้โค้ดล่าสุดก่อนจะมีการเผยแพร่ ให้รันบิลด์จาก checkout นี้เป็น pi-web หลักของคุณ:

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

มันใช้บริการ พอร์ต โทเค็น และข้อมูลชุดเดียวกับการติดตั้งปกติ URL ของ Tailscale จึงยังใช้งานได้ เวอร์ชันจะแสดงเป็นบิลด์ dev (เช่น `v0.0.1-beta.40-3-gabc1234`) และตัวอัปเดตในแอปจะไม่แตะบิลด์ dev การรัน `make dev-install` ครั้งแรกจะเก็บไบนารีรุ่นเผยแพร่ไว้เป็น `~/.pi/agent/bin/pi-web.release` การรัน `pi install npm:@ygncode/pi-web@beta` (หรือ `/pi-web update`) ในภายหลังจะใส่ไบนารีรุ่นเผยแพร่กลับมา รัน `make dev-install` อีกครั้งเพื่อสลับกลับไปใช้บิลด์ของคุณ
