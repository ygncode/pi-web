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

ควบคุม coding agent [pi](https://pi.dev) ของคุณจากโทรศัพท์ แท็บเล็ต หรือแล็ปท็อป — ได้จากทุกที่บนเครือข่ายของคุณ หรือจากระยะไกลผ่าน Tailscale

เป็น PWA เต็มรูปแบบ คุณจึงติดตั้งและใช้งานได้เหมือนแอปเนทีฟบนทุกอุปกรณ์ ลองนึกภาพว่าเป็นพื้นที่ทำงาน AI ส่วนตัวของคุณ — คล้ายกับ Cowork ของ Claude แต่ใช้ได้กับหลากหลายโมเดล — แชตข้ามโมเดล เขียนโค้ดจากโทรศัพท์ หรือเปลี่ยนให้เป็น[ผู้ช่วยส่วนตัว](../en/personal-assistant.md)ที่อยู่บนเครื่องของคุณ

ปรับให้เป็นสไตล์ของคุณ: เปลี่ยนธีมและฟอนต์ และใช้งานในภาษาของคุณเอง — pi-web มาพร้อมหลายภาษา และคุณเพิ่มภาษาของตัวเองได้ ฟีเจอร์ใหม่ ๆ กำลังทยอยมา แต่จะไม่ทำให้โปรแกรมบวมเทอะทะ: อะไรที่คุณไม่ต้องการก็ปิดได้ในการตั้งค่า

</div>

> [!WARNING]
> ขณะนี้ pi-web อยู่ในช่วง **beta** สิ่งต่าง ๆ จะมีการเปลี่ยนแปลงและอาจใช้งานไม่ได้!

> [!TIP]
> เพิ่งเริ่มใช้งานใช่ไหม? **[อ่านคู่มือผู้ใช้ →](../en/README.md)** เพื่อดูภาพรวมฟีเจอร์ทั้งหมด ขั้นตอนการติดตั้ง และเคล็ดลับต่าง ๆ ([ภาษาอื่น ๆ →](../README.md))

## ภาพหน้าจอ

<div align="center">
  <img src="../assets/pi-web-desktop-screenshot.png" alt="Desktop" width="90%" /><br />
  <em>เดสก์ท็อป</em>
  <br /><br />
  <img src="../assets/pi-web-mobile-screenshot.png" alt="Mobile" width="90%" /><br />
  <em>มือถือ</em>
</div>

## แต่ละส่วนทำงานร่วมกันอย่างไร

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

- **pi** เขียนบทสนทนาในรูปแบบ JSONL ลงใน `~/.pi/agent/sessions/` ระหว่างทำงาน
- **pi-web** เป็นเซิร์ฟเวอร์ Go ที่อ่านไฟล์เหล่านั้น แสดงผลในเบราว์เซอร์ และสตรีมการอัปเดตแบบสดผ่าน SSE
- เวิร์กเกอร์ **pi --mode rpc** จัดการแชตที่เริ่มจากเบราว์เซอร์ — หนึ่งตัวต่อหนึ่งเซสชัน และจะถูกปิดหลังไม่มีการใช้งาน 10 นาที
- **fsnotify** เฝ้าดูไดเรกทอรีเซสชัน เพื่อให้เบราว์เซอร์รีโหลดภายในไม่กี่มิลลิวินาทีเมื่อมีเอาต์พุตใหม่
- **Tailscale Serve** เผยแพร่เซิร์ฟเวอร์ localhost เป็นเอนด์พอยต์ HTTPS บน tailnet ของคุณ

## การติดตั้ง

```bash
pi install npm:@ygncode/pi-web@beta
```

เพียงเท่านี้ — คำสั่งนี้จะดาวน์โหลดไบนารีที่ตรงกับเครื่องของคุณ ตั้งค่าการเริ่มทำงานอัตโนมัติ และลงทะเบียนคำสั่ง `/web`, `/pi-web`, `/remote` และ `/refresh`

เมื่อติดตั้งแล้ว ให้เปิด `http://127.0.0.1:31415` ในเบราว์เซอร์ จาก pi ให้ใช้ `/web` เพื่อเปิดเซสชันปัจจุบันในเบราว์เซอร์ได้ทันที หาก Tailscale ทำงานอยู่บนเครื่องของคุณ pi-web จะเผยแพร่เอนด์พอยต์ HTTPS บน tailnet ของคุณโดยอัตโนมัติ — ใช้ `/remote` จาก pi เพื่อรับ QR code และ URL สำหรับอุปกรณ์ใดก็ได้บน tailnet ของคุณ

> **การเข้าถึงจากระยะไกลบน macOS:** ติดตั้งและเปิด Tailscale ด้วยตนเอง อนุมัติข้อความขอสิทธิ์ผู้ดูแลระบบ แล้วลงชื่อเข้าใช้ จากนั้นรัน `/pi-web restart` ตามด้วย `/remote`

สำหรับการติดตั้งด้วยตนเอง การดาวน์โหลดไบนารี หรือการบิลด์จากซอร์ส ดูที่ [user-docs/install.md](../en/install.md)

## หลายเครื่อง

pi-web เพียงตัวเดียวสามารถใช้เซสชัน pi บนเครื่องอื่น ๆ ของคุณผ่าน Tailscale ได้ด้วย: เพิ่มเครื่องเหล่านั้นที่ **การตั้งค่า → เครื่อง** แล้วดูโปรเจกต์และเซสชันของทุกเครื่องได้ในแถบด้านข้างเดียว หรือเลือกเครื่องใดเครื่องหนึ่งจากส่วนหัว **การตั้งค่า** บน pi-web ตัวนั้นใช้จัดการได้ทุกเครื่อง ดู[วิธีตั้งค่า](../en/install.md#use-your-other-machines)

> [!WARNING]
> ทุกคนที่ใช้ pi-web ได้ จะสามารถรันคำสั่งบนทุกเครื่องที่เพิ่มไว้ใน pi-web นั้นได้

## การผสานการทำงานกับ Pi

หลังจากรัน `pi install npm:@ygncode/pi-web@beta` คุณจะได้:

| คำสั่ง | หน้าที่ |
|---------|--------------|
| `/web` | เปิดเซสชันปัจจุบันในเบราว์เซอร์ (รองรับ SSH: ข้ามการเปิดเบราว์เซอร์และแสดงเฉพาะ URL) |
| `/pi-web` | แสดงสถานะ เวอร์ชัน หรือพาธของไบนารี; เริ่ม/หยุด/รีสตาร์ตเซิร์ฟเวอร์; แสดงหรือตั้งค่าโทเค็นการเข้าถึง; อัปเดต (`/pi-web help` แสดงรายการคำสั่งย่อย) |
| `/remote` | แสดง QR code และ URL สำหรับการเข้าถึงจากระยะไกลผ่าน Tailscale |
| `/refresh` | ดึงข้อความใหม่ที่เขียนจากเบราว์เซอร์ระยะไกลกลับเข้ามาในเซสชันเทอร์มินัล |

**การตั้งชื่ออัตโนมัติ** ให้เซสชันมีอยู่ในตัว pi-web เอง และกำหนดค่าได้ที่หน้า `/settings` ฟีเจอร์นี้**เปิดไว้เป็นค่าเริ่มต้น**และตั้งชื่อเซสชันให้โดยอัตโนมัติ คุณเลือกได้ว่า:

- **ตั้งชื่อเมื่อใด** — ครั้งเดียวต่อเซสชัน หรือทุกครั้งที่มีข้อความใหม่ (ค่าเริ่มต้น)
- **โมเดลสำหรับตั้งชื่อ** — ค่าเริ่มต้นคือ**การวิเคราะห์คำแบบฮิวริสติกในตัว (ไม่ใช้ AI)** ซึ่งฟรีและได้ผลทันที หรือเลือกโมเดล (เช่น โมเดลขนาดเล็ก/เร็ว) เพื่อให้ได้ชื่อที่ฉลาดขึ้นซึ่งเขียนโดยโมเดล

แพ็กเกจนี้ยังติดตั้งไบนารี pi-web ไว้ที่ `~/.pi/agent/bin/pi-web` และตั้งค่าให้เริ่มทำงานอัตโนมัติเมื่อเข้าสู่ระบบ

## เริ่มทำงานอัตโนมัติเมื่อเข้าสู่ระบบ

คำสั่ง `pi install npm:@ygncode/pi-web@beta` จะตั้งค่าส่วนนี้ให้โดยอัตโนมัติ:

| ระบบปฏิบัติการ | กลไก |
|----|-----------|
| macOS | launchd plist ที่ `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | บริการผู้ใช้ systemd ที่ `~/.config/systemd/user/pi-web.service` |
| Windows | รายการ Run key ใน `HKCU` ที่เรียกตัวเริ่มแบบซ่อนใน `~/.config/pi-web/` |

หากต้องการตั้งค่าโทเค็นสำหรับการเข้าถึงจากระยะไกล ให้สร้าง `~/.config/pi-web/env`:

```
PI_WEB_TOKEN=your-token-here
```

สำหรับรายละเอียดเพิ่มเติม (การตั้งค่าด้วยตนเอง พอร์ตที่กำหนดเอง การ bind ที่ไม่ใช่ loopback) ดูที่ [user-docs/install.md](../en/install.md)

## การพัฒนา

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### รันบิลด์ของคุณเอง

หากต้องการใช้โค้ดล่าสุดก่อนที่จะเผยแพร่ ให้รันบิลด์จาก checkout นี้เป็น pi-web หลักของคุณ:

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

บิลด์นี้ใช้บริการ พอร์ต โทเค็น และข้อมูลเดียวกับการติดตั้งปกติ ดังนั้น URL ของ Tailscale จึงยังใช้งานได้ต่อไป เวอร์ชันจะแสดงเป็น dev build (เช่น `v0.0.1-beta.40-3-gabc1234`) และตัวอัปเดตในแอปจะไม่แตะต้อง dev build การรัน `make dev-install` ครั้งแรกจะเก็บไบนารีรุ่นเผยแพร่ไว้เป็น `~/.pi/agent/bin/pi-web.release` หากรัน `pi install npm:@ygncode/pi-web@beta` (หรือ `/pi-web update`) ในภายหลัง ไบนารีรุ่นเผยแพร่จะถูกนำกลับมาใช้ ให้รัน `make dev-install` อีกครั้งเพื่อสลับกลับไปใช้บิลด์ของคุณ
