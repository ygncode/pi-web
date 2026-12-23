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

ควบคุม [pi](https://pi.dev) เอเจนต์เขียนโค้ดของคุณจากโทรศัพท์ แท็บเล็ต หรือแล็ปท็อป — ได้ทุกที่ในเครือข่ายของคุณ หรือจากระยะไกลผ่าน Tailscale

มันเป็น PWA แบบเต็มรูปแบบ คุณจึงติดตั้งและใช้งานได้เหมือนแอปเนทีฟบนทุกอุปกรณ์ คิดเสียว่าเป็นพื้นที่ทำงาน AI ส่วนตัวของคุณเอง — คล้าย Cowork ของ Claude แต่ใช้โมเดลที่แตกต่างกัน — แชทข้ามโมเดล เขียนโค้ดจากโทรศัพท์ หรือเปลี่ยนมันให้เป็น [ผู้ช่วยส่วนตัว](user-docs/en/personal-assistant.md) ที่อาศัยอยู่บนเครื่องของคุณ

ทำให้เป็นของคุณ: สลับธีมและฟอนต์ และใช้งานในภาษาของคุณเอง — pi-web มาพร้อมหลายภาษาและคุณเพิ่มภาษาของคุณเองได้ มีฟีเจอร์อีกมากกำลังจะมา แต่จะไม่รกจนเกินไป: อะไรที่คุณไม่ต้องการก็ปิดได้ในส่วนตั้งค่า

</div>

> [!WARNING]
> pi-web ยังอยู่ในสถานะ **beta** สิ่งต่าง ๆ จะมีการเปลี่ยนแปลงและอาจใช้งานไม่ได้!

> [!TIP]
> เพิ่งเริ่มใช้? **[อ่านคู่มือผู้ใช้ →](user-docs/en/README.md)** เพื่อทัวร์ฟีเจอร์ทั้งหมด ขั้นตอนการติดตั้ง และเคล็ดลับ ([ภาษาอื่น ๆ →](../README.md))

## ภาพหน้าจอ

<div align="center">
  <img src="../assets/pi-web-desktop-screenshot.png" alt="Desktop" width="90%" /><br />
  <em>เดสก์ท็อป</em>
  <br /><br />
  <img src="../assets/pi-web-mobile-screenshot.png" alt="Mobile" width="90%" /><br />
  <em>มือถือ</em>
</div>

## ส่วนต่าง ๆ ทำงานร่วมกันอย่างไร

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

- **pi** เขียนบทสนทนาเป็น JSONL ลงใน `~/.pi/agent/sessions/` ขณะทำงาน
- **pi-web** คือเซิร์ฟเวอร์ Go ที่อ่านไฟล์เหล่านั้น แสดงผลในเบราว์เซอร์ และสตรีมการอัปเดตแบบสดผ่าน SSE
- เวิร์กเกอร์ **pi --mode rpc** จัดการแชทที่เริ่มจากเบราว์เซอร์ — หนึ่งตัวต่อเซสชัน และจะถูกปิดเมื่อไม่ได้ใช้งานเกิน 10 นาที
- **fsnotify** เฝ้าดูไดเรกทอรี sessions เพื่อให้เบราว์เซอร์โหลดซ้ำภายในไม่กี่มิลลิวินาทีเมื่อมีเอาต์พุตใหม่
- **Tailscale Serve** เผยแพร่เซิร์ฟเวอร์ localhost เป็นเอนด์พอยต์ HTTPS บน tailnet ของคุณ

## การติดตั้ง

```bash
pi install npm:@ygncode/pi-web@beta
```

เพียงเท่านี้ — มันดาวน์โหลดไบนารีที่ตรงกัน ตั้งค่าการเริ่มอัตโนมัติ และลงทะเบียนคำสั่ง `/web`, `/pi-web`, `/remote` และ `/refresh`

เมื่อติดตั้งแล้ว ให้เปิด `http://127.0.0.1:31415` ในเบราว์เซอร์ของคุณ จาก pi ใช้ `/web` เพื่อเปิดเซสชันปัจจุบันในเบราว์เซอร์ของคุณทันที หาก Tailscale ทำงานอยู่บนเครื่องของคุณ pi-web จะเผยแพร่เอนด์พอยต์ HTTPS บน tailnet ของคุณโดยอัตโนมัติ — ใช้ `/remote` จาก pi เพื่อรับโค้ด QR และ URL สำหรับอุปกรณ์ใดก็ได้บน tailnet ของคุณ

> **การเข้าถึงระยะไกลบน macOS:** ติดตั้งและเปิด Tailscale แบบโต้ตอบ อนุมัติข้อความแจ้งของผู้ดูแลระบบ และลงชื่อเข้าใช้ จากนั้นรัน `/pi-web restart` ตามด้วย `/remote`

สำหรับการติดตั้งด้วยตนเอง การดาวน์โหลดไบนารี หรือการสร้างจากซอร์สโค้ด ดูที่ [user-docs/install.md](user-docs/en/install.md)

## การผสานรวมกับ Pi

หลังจาก `pi install npm:@ygncode/pi-web@beta` คุณจะได้:

| คำสั่ง | สิ่งที่มันทำ |
|---------|--------------|
| `/web` | เปิดเซสชันปัจจุบันในเบราว์เซอร์ของคุณ (รองรับ SSH: ข้ามการเปิดเบราว์เซอร์และแสดงเฉพาะ URL) |
| `/pi-web` | แสดงสถานะ เวอร์ชัน เริ่ม/หยุด/รีสตาร์ทเซิร์ฟเวอร์ หรืออัปเดต |
| `/remote` | แสดงโค้ด QR และ URL สำหรับการเข้าถึงระยะไกลผ่าน Tailscale |
| `/refresh` | ดึงข้อความใหม่ที่เขียนจากเบราว์เซอร์ระยะไกลกลับเข้ามาในเซสชันเทอร์มินัล |

การ**ตั้งชื่ออัตโนมัติ**ของเซสชันถูกสร้างไว้ในตัว pi-web และกำหนดค่าได้ที่หน้า `/settings` มัน**เปิดใช้งานเป็นค่าเริ่มต้น**และตั้งชื่อเซสชันให้โดยอัตโนมัติ คุณเลือกได้:

- **เมื่อใดที่จะตั้งชื่อ** — ครั้งเดียวต่อเซสชัน หรือทุกครั้งที่มีข้อความใหม่ (ค่าเริ่มต้น)
- **โมเดลตั้งชื่อ** — ใช้**ฮิวริสติกคำในตัว (ไม่ใช้ AI)** ที่ฟรีและทันทีเป็นค่าเริ่มต้น หรือเลือกโมเดล (เช่น โมเดลขนาดเล็ก/เร็ว) เพื่อให้ได้ชื่อที่ชาญฉลาดขึ้นซึ่งเขียนโดยโมเดล

แพ็กเกจยังติดตั้งไบนารี pi-web ไปที่ `~/.pi/agent/bin/pi-web` และตั้งค่าการเริ่มอัตโนมัติเมื่อเข้าสู่ระบบ

## การเริ่มอัตโนมัติเมื่อเข้าสู่ระบบ

คำสั่ง `pi install npm:@ygncode/pi-web@beta` จะตั้งค่าสิ่งนี้ให้โดยอัตโนมัติ:

| OS | กลไก |
|----|-----------|
| macOS | launchd plist ที่ `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | systemd user service ที่ `~/.config/systemd/user/pi-web.service` |
| Windows | รายการ Run-key `HKCU` ที่เปิดใช้สตาร์ทเตอร์แบบซ่อนใน `~/.config/pi-web/` |

ในการตั้งค่า token สำหรับการเข้าถึงระยะไกล ให้สร้าง `~/.config/pi-web/env`:

```
PI_WEB_TOKEN=your-token-here
```

สำหรับรายละเอียดเพิ่มเติม (การตั้งค่าด้วยตนเอง พอร์ตแบบกำหนดเอง การผูกที่ไม่ใช่ loopback) ดูที่ [user-docs/install.md](user-docs/en/install.md)

## การพัฒนา

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### รันบิลด์ของคุณเอง

ในการใช้โค้ดล่าสุดก่อนที่จะปล่อยออกมา ให้รันบิลด์ของ checkout นี้เป็น pi-web หลักของคุณ:

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

มันใช้บริการ พอร์ต token และข้อมูลเดียวกันกับการติดตั้งปกติ URL Tailscale ของคุณจึงยังใช้งานได้ต่อเนื่อง เวอร์ชันจะแสดงเป็น dev build (เช่น `v0.0.1-beta.40-3-gabc1234`) และตัวอัปเดตในแอปจะไม่ยุ่งกับ dev build ครั้งแรกที่รัน `make dev-install` จะเก็บไบนารี release ไว้เป็น `~/.pi/agent/bin/pi-web.release` หากภายหลังรัน `pi install npm:@ygncode/pi-web@beta` (หรือ `/pi-web update`) จะนำไบนารี release กลับมา รัน `make dev-install` อีกครั้งเพื่อสลับกลับไปใช้บิลด์ของคุณ
