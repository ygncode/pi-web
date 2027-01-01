<h1 align="center">pi-web</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dw/@ygncode/pi-web?label=downloads/wk&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · **ไทย** · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

pi-web คือเว็บอินเทอร์เฟซสำหรับ [pi](https://pi.dev) ซึ่งเป็น coding agent แบบโอเพนซอร์ส โดยทำงานบนคอมพิวเตอร์ของคุณเคียงข้าง pi คุณสามารถอ่าน ทำต่อ และเริ่มเซสชัน pi ได้จากเบราว์เซอร์ โทรศัพท์ หรือคอมพิวเตอร์เครื่องอื่น

<a href="https://ygncode.github.io/pi-web/">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../assets/media/run-readme-light.webp" />
    <img src="../assets/media/run-readme-dark.webp" width="100%" alt="A message is sent in pi-web, and the steps of the answer appear one by one in a panel on the right" />
  </picture>
</a>

**[เว็บไซต์](https://ygncode.github.io/pi-web/)** · **[เอกสารประกอบ](https://ygncode.github.io/pi-web/guide)** · **[กลุ่ม Telegram](https://t.me/+NJvFOTTa0wNjNTc9)**

> [!WARNING]
> pi-web ยังอยู่ในช่วง **beta** จึงมีการเปลี่ยนแปลงอยู่เรื่อย ๆ และบางครั้งอาจมีข้อผิดพลาด

## การติดตั้ง

บน macOS และ Linux ให้รันในเทอร์มินัล:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

บน Windows ให้รันใน PowerShell:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

หากยังไม่มี [pi](https://pi.dev) ตัวติดตั้งจะถามว่าต้องการติดตั้งหรือไม่ จากนั้น pi-web จะเริ่มทำงาน และจะเริ่มเองอีกทุกครั้งที่คุณเข้าสู่ระบบ

หากคุณมี pi อยู่แล้ว คำสั่ง `pi install npm:@ygncode/pi-web@beta` ก็ให้ผลเหมือนกัน **สำหรับ npm 12** หลังจากนั้นให้เปิด pi แล้วพิมพ์ `/pi-web install` หนึ่งครั้ง ตรวจสอบเวอร์ชันได้ด้วย `npm -v` [เหตุผล](../en/install.md#with-npm-12)

เปิด `http://127.0.0.1:31415` หรือพิมพ์ `/web` ใน pi ใช้งานได้ทั้งบน macOS, Linux และ Windows [วิธีติดตั้งแบบอื่น](../en/install.md)

**บนโทรศัพท์ของคุณ:** เชื่อมต่ออุปกรณ์ทั้งสองเข้ากับ [Tailscale](https://tailscale.com) พิมพ์ `/remote` ใน pi แล้วสแกนโค้ด [ขั้นตอนโดยละเอียด](../en/phone.md)

> [!CAUTION]
> ใครก็ตามที่เปิด pi-web ของคุณได้ จะสามารถรันคำสั่งบนคอมพิวเตอร์ของคุณได้ โดยค่าเริ่มต้นมีเพียงคอมพิวเตอร์เครื่องนั้นเองที่เปิดได้ [อ่านเรื่องความปลอดภัย](../en/security.md) ก่อนเปลี่ยนการตั้งค่านี้

## ทำอะไรได้บ้าง

- **[แสดงคำตอบก่อน](../en/follow-work.md)** การทำงานของ agent แต่ละรอบจะสรุปเป็นหนึ่งบรรทัด เปิดดูเพื่อเห็นทุกคำสั่ง ทุกการแก้ไข และทุกความคิด
- **[ใช้งานบนโทรศัพท์ได้](../en/phone.md)** เพิ่มลงในหน้าจอโฮม แล้วรับการแจ้งเตือนเมื่อ pi ทำงานเสร็จ ไม่ว่าจะบนเครื่องใดของคุณ
- **[เปลี่ยนทิศทางได้ระหว่างทาง](../en/chat.md)** ต่อคิวข้อความถัดไปหรือกำกับทิศทางขณะที่ pi กำลังทำงาน เพิ่มรูปภาพและไฟล์ หรือรันคำสั่งด้วย `!`
- **[รีวิวโค้ด](../en/review-changes.md)** อ่าน diff ทีละไฟล์และให้โมเดลช่วยอธิบาย คอมเมนต์รายบรรทัด ส่งผลรีวิวให้ pi จากนั้น commit และเปิด pull request อ่านไฟล์อื่น ๆ ของโปรเจกต์ได้ [ข้างหน้าต่างแชต](../en/follow-work.md#look-through-the-files-of-a-project)
- **[มีเทอร์มินัลในตัว](../en/browser-terminal.md)** เปิด shell ในโฟลเดอร์ของเซสชันได้ บนโทรศัพท์ก็ทำได้
- **[แสดงแอปของคุณ](../en/preview.md)** เปิด dev server บนคอมพิวเตอร์ของคุณจากอุปกรณ์ใดก็ได้ที่คุณมี
- **[เชื่อมต่อคอมพิวเตอร์ของคุณ](../en/machines.md)** รวมเซสชันจากทุกเครื่องไว้ในแถบด้านข้างเดียว
- **[ให้เซสชันหนึ่งจัดการเซสชันอื่น](../en/manage-sessions.md)** มอบงานหลายอย่างให้มัน แล้วมันจะเริ่มเซสชันสำหรับแต่ละงาน ตรวจผลงาน และรายงานให้คุณ
- **[ทำงานตามกำหนดเวลา](../en/schedules.md)** ส่ง prompt ทุกเช้า หรือตาม cron expression
- **[ใช้เซสชันร่วมกับเทอร์มินัล](../en/terminal.md)** เริ่มจากที่หนึ่ง แล้วไปทำต่อในอีกที่หนึ่ง
- **[รับคำสั่งจาก pi](../en/pi-web-ctl.md)** "เริ่มเซสชันใน ~/blog" หรือ "สลับเป็นโหมดมืด" เพียงแค่บอก
- **[ปรับหน้าตาได้ตามใจ](../en/customize.md)** ธีมที่คุณสร้างเอง ฟอนต์ และ 14 ภาษา

## ภาพหน้าจอ

ภาพบางภาพมาจากเวอร์ชันก่อนหน้า จึงยังแสดง **Schedules** ไว้ที่ด้านบนของหน้า ปัจจุบันเมนูนี้ย้ายไปอยู่ในเมนูเซสชัน (**⋯**) แล้ว

| ทุกเครื่องในแถบด้านข้างเดียว | ไฟล์ที่ pi สร้าง |
|---|---|
| ![โปรเจกต์ของสองเครื่องในแถบด้านข้างเดียว](../assets/media/machines-dark.webp) | ![ตัวอย่างหน้า HTML ที่ pi สร้าง](../assets/media/artifacts-light.webp) |

![กำหนดการสามรายการพร้อมเวลาที่จะทำงานครั้งถัดไป](../assets/media/schedules-light.webp)

![pi-web บนโทรศัพท์: แชต ขั้นตอนของการทำงานหนึ่งรอบ และรายการโปรเจกต์](../assets/pi-web-mobile-screenshot.png)

## คำสั่งใน pi

| คำสั่ง | หน้าที่ |
|---|---|
| `/web` | เปิดเซสชันปัจจุบันในเบราว์เซอร์ |
| `/remote` | แสดงโค้ดสำหรับเปิดบนโทรศัพท์ |
| `/pi-web` | แสดงสถานะ ส่วน `/pi-web help` จะแสดงคำสั่งย่อย ได้แก่ start, stop, restart, install, update, uninstall, token และอื่น ๆ |
| `/refresh` | โหลดข้อความจากเบราว์เซอร์เข้าสู่เซสชันในเทอร์มินัล |

## หลักการทำงาน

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

- **pi** บันทึกแต่ละเซสชันเป็นไฟล์ใน `~/.pi/agent/sessions/` และ pi-web อ่านจากไฟล์ชุดเดียวกัน เทอร์มินัลกับเบราว์เซอร์จึงแสดงเซสชันเดียวกัน
- สำหรับแต่ละเซสชันที่คุณแชตในเบราว์เซอร์ pi-web จะเริ่มโปรเซส **`pi --mode rpc`** หนึ่งโปรเซส โปรเซสที่ไม่มีการใช้งานจะสิ้นสุดลงหลังผ่านไป 10 นาที
- **Tailscale Serve** ให้ที่อยู่ HTTPS แก่ pi-web ซึ่งเปิดได้เฉพาะจากอุปกรณ์ของคุณเองเท่านั้น

[สถาปัตยกรรม](../../docs/architecture/README.md) · [การตั้งค่า](../en/configuration.md)

## ความช่วยเหลือ

เริ่มจาก [การแก้ปัญหา](../en/troubleshooting.md) สอบถามได้ใน [กลุ่ม Telegram](https://t.me/+NJvFOTTa0wNjNTc9) หรือ [เปิด issue](https://github.com/ygncode/pi-web/issues)

หาก pi-web มีประโยชน์กับคุณ การกดดาวจะช่วยให้คนอื่นค้นพบโปรเจกต์นี้ และ [การเป็นสปอนเซอร์](https://github.com/sponsors/setkyar) หรือ [เลี้ยงกาแฟสักแก้ว](https://buymeacoffee.com/setkyar) จะช่วยให้โปรเจกต์เดินหน้าต่อไปได้

## การพัฒนา

pi-web ยังอยู่ในระยะเริ่มต้น กรุณา [เปิด issue](../../CONTRIBUTING.md) ก่อนเริ่มเขียนโค้ด

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### รันบิลด์ของคุณเอง

หากต้องการใช้โค้ดล่าสุดก่อนที่จะออกรีลีส ให้รันบิลด์จาก checkout นี้เป็น pi-web ตัวหลักของคุณ:

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

บิลด์นี้ใช้ service, พอร์ต, token และข้อมูลชุดเดียวกับการติดตั้งปกติ URL ของ Tailscale จึงยังใช้งานได้ตามเดิม เวอร์ชันจะแสดงเป็น dev build (เช่น `v0.0.1-beta.40-3-gabc1234`) และตัวอัปเดตในแอปจะไม่ยุ่งกับ dev build การรัน `make dev-install` ครั้งแรกจะเก็บไบนารีรุ่นรีลีสไว้ที่ `~/.pi/agent/bin/pi-web.release` หากภายหลังรัน `pi install npm:@ygncode/pi-web@beta` (หรือ `/pi-web update`) ไบนารีรุ่นรีลีสจะถูกนำกลับมาใช้ ให้รัน `make dev-install` อีกครั้งเพื่อสลับกลับไปใช้บิลด์ของคุณ

## สัญญาอนุญาต

[MIT](../../LICENSE) pi-web เป็นโปรเจกต์ของชุมชนและไม่มีส่วนเกี่ยวข้องกับ pi
