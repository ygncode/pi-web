<h1 align="center">pi-web</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dw/@ygncode/pi-web?label=downloads/wk&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · **ไทย** · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

pi-web คือเว็บอินเทอร์เฟซสำหรับ [pi](https://pi.dev) ซึ่งเป็น coding agent แบบโอเพนซอร์ส ทำงานบนคอมพิวเตอร์ของคุณเคียงข้าง pi สามารถอ่าน ทำต่อ และเริ่มเซสชัน pi ของคุณได้ในเบราว์เซอร์ บนโทรศัพท์ หรือบนคอมพิวเตอร์เครื่องอื่น

<a href="https://ygncode.github.io/pi-web/">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../assets/media/run-readme-light.webp" />
    <img src="../assets/media/run-readme-dark.webp" width="100%" alt="A message is sent in pi-web, and the steps of the answer appear one by one in a panel on the right" />
  </picture>
</a>

**[เว็บไซต์](https://ygncode.github.io/pi-web/)** · **[เอกสารคู่มือ](https://ygncode.github.io/pi-web/guide)** · **[กลุ่ม Telegram](https://t.me/+NJvFOTTa0wNjNTc9)**

> [!WARNING]
> pi-web อยู่ในช่วง **beta** สิ่งต่างๆ อาจมีการเปลี่ยนแปลงและบางครั้งอาจทำงานผิดพลาดได้

## การติดตั้ง

คุณจำเป็นต้องมี [pi](https://pi.dev) จากนั้นรัน:

```bash
pi install npm:@ygncode/pi-web@beta
```

pi-web จะเริ่มต้นทำงาน และจะเริ่มทำงานใหม่ทุกครั้งที่เข้าสู่ระบบ **สำหรับ npm 12** ให้เริ่ม pi แล้วพิมพ์ `/pi-web install` หนึ่งครั้ง ตรวจสอบเวอร์ชันด้วย `npm -v` [ดูเหตุผล](../en/install.md#with-npm-12)

เปิด `http://127.0.0.1:31415` หรือพิมพ์ `/web` ใน pi ใช้งานได้บน macOS, Linux และ Windows [วิธีติดตั้งแบบอื่น](../en/install.md)

**บนโทรศัพท์ของคุณ:** เชื่อมต่ออุปกรณ์ทั้งสองเข้ากับ [Tailscale](https://tailscale.com) พิมพ์ `/remote` ใน pi แล้วสแกนโค้ด [ดูขั้นตอนทีละขั้น](../en/phone.md)

> [!CAUTION]
> ใครก็ตามที่สามารถเปิด pi-web ของคุณได้จะสามารถรันคำสั่งบนคอมพิวเตอร์ของคุณได้ โดยค่าเริ่มต้นจะมีเพียงคอมพิวเตอร์เครื่องนี้เท่านั้นที่เข้าถึงได้ [อ่านเกี่ยวกับความปลอดภัย](../en/security.md) ก่อนที่คุณจะเปลี่ยนแปลงการตั้งค่านี้

## ความสามารถ

- **[แสดงคำตอบก่อน](../en/follow-work.md)** การทำงานแต่ละรอบของ agent จะแสดงเป็นหนึ่งบรรทัด เปิดดูเพื่อเห็นทุกคำสั่ง การแก้ไข และกระบวนการคิด
- **[ใช้งานบนโทรศัพท์ได้](../en/phone.md)** เพิ่มไปยังหน้าจอหลักและรับการแจ้งเตือนเมื่อ pi ทำงานเสร็จ
- **[ให้คุณปรับทิศทางได้](../en/chat.md)** จัดคิวข้อความถัดไปหรือกำกับทิศทางระหว่างที่ pi กำลังทำงาน แนบรูปภาพ ไฟล์ และคำสั่งได้
- **[รีวิวโค้ด](../en/review-changes.md)** คอมเมนต์บนบรรทัดของ diff ส่งรีวิวให้ pi จากนั้น commit และเปิด pull request ได้เลย
- **[เชื่อมต่อคอมพิวเตอร์ของคุณ](../en/machines.md)** รวมเซสชันจากทุกเครื่องของคุณไว้ในแถบด้านข้างเดียว
- **[ให้หนึ่งเซสชันจัดการเซสชันอื่น](../en/manage-sessions.md)** มอบหมายงานหลายอย่างให้ ระบบจะเปิดเซสชันสำหรับแต่ละงาน ตรวจสอบงาน และรายงานผลให้คุณ
- **[ทำงานตามตารางเวลา](../en/schedules.md)** ส่งพรอมต์ทุกเช้า หรือกำหนดด้วย cron expression
- **[แชร์เซสชันร่วมกับเทอร์มินัล](../en/terminal.md)** เริ่มในที่หนึ่ง แล้วทำต่อในอีกที่หนึ่งได้
- **[รับคำสั่งจาก pi](../en/pi-web-ctl.md)** "เริ่มเซสชันใน ~/blog", "สลับเป็นโหมดมืด": แค่สั่งได้เลย
- **[ปรับแต่งหน้าตาได้ตามใจ](../en/customize.md)** ธีมของคุณเอง ฟอนต์ และรองรับ 14 ภาษา

## ภาพหน้าจอ

| รีวิวการเปลี่ยนแปลง | ทุกเครื่องในแถบด้านข้างเดียว |
|---|---|
| ![ไฟล์ที่เปลี่ยนแปลงสองไฟล์เคียงข้างกัน พร้อมคอมเมนต์บนบรรทัด](../assets/media/diff-dark.webp) | ![โปรเจกต์ของสองเครื่องในแถบด้านข้างเดียว](../assets/media/machines-dark.webp) |
| **ตารางเวลา** | **ไฟล์ที่ pi สร้าง** |
| ![ตารางเวลาสามรายการพร้อมรอบการทำงานถัดไป](../assets/media/schedules-light.webp) | ![ตัวอย่างหน้า HTML ที่ pi สร้างขึ้น](../assets/media/artifacts-light.webp) |

![pi-web บนโทรศัพท์: แชท ขั้นตอนการทำงาน และรายการโปรเจกต์](../assets/pi-web-mobile-screenshot.png)

## คำสั่งใน pi

| คำสั่ง | การทำงาน |
|---|---|
| `/web` | เปิดเซสชันปัจจุบันในเบราว์เซอร์ |
| `/remote` | แสดงโค้ดสำหรับเปิดบนโทรศัพท์ของคุณ |
| `/pi-web` | แสดงสถานะ `/pi-web help` จะแสดงคำสั่งย่อยทั้งหมด: start, stop, restart, install, update, uninstall, token และอื่นๆ |
| `/refresh` | โหลดข้อความจากเบราว์เซอร์เข้ามาในเซสชันเทอร์มินัล |

## วิธีการทำงาน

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

- **pi** เขียนแต่ละเซสชันลงในไฟล์ที่ `~/.pi/agent/sessions/` โดย pi-web จะอ่านไฟล์เดียวกันนี้ ทำให้เทอร์มินัลและเบราว์เซอร์แสดงเซสชันเดียวกัน
- สำหรับแต่ละเซสชันที่คุณแชทในเบราว์เซอร์ pi-web จะเริ่มโพรเซส **`pi --mode rpc`** โดยโพรเซสที่ไม่ได้ใช้งานจะปิดลงหลังจาก 10 นาที
- **Tailscale Serve** มอบที่อยู่ HTTPS ให้กับ pi-web ซึ่งมีเพียงอุปกรณ์ของคุณเท่านั้นที่เปิดได้

[สถาปัตยกรรม](../../docs/architecture/README.md) · [การตั้งค่า](../en/configuration.md)

## ความช่วยเหลือ

เริ่มต้นที่ [การแก้ไขปัญหา](../en/troubleshooting.md) สอบถามใน [กลุ่ม Telegram](https://t.me/+NJvFOTTa0wNjNTc9) หรือ [เปิด issue](https://github.com/ygncode/pi-web/issues)

หาก pi-web มีประโยชน์สำหรับคุณ การกดดาวจะช่วยให้คนอื่นค้นพบได้ง่ายขึ้น และการ [สนับสนุน](https://github.com/sponsors/setkyar) หรือเลี้ยง [กาแฟ](https://buymeacoffee.com/setkyar) จะช่วยให้โปรเจกต์เดินหน้าต่อไปได้

## การพัฒนา

pi-web ยังอยู่ในช่วงเริ่มต้น โปรด [เปิด issue](../../CONTRIBUTING.md) ก่อนที่คุณจะเขียนโค้ด

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### รันบิลด์ของคุณเอง

หากต้องการใช้โค้ดล่าสุดก่อนที่จะออกเวอร์ชัน ให้รันบิลด์จากโค้ดชุดนี้เป็น pi-web หลักของคุณ:

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

วิธีนี้จะใช้บริการ พอร์ต โทเค็น และข้อมูลชุดเดียวกับการติดตั้งปกติ ดังนั้น URL ของ Tailscale จะยังคงใช้งานได้ เวอร์ชันจะแสดงเป็น dev build (เช่น `v0.0.1-beta.40-3-gabc1234`) และตัวอัปเดตในแอปจะไม่เข้าไปยุ่งกับ dev build การรัน `make dev-install` ครั้งแรกจะเก็บไบนารีเวอร์ชัน release ไว้ที่ `~/.pi/agent/bin/pi-web.release` หากมีการรัน `pi install npm:@ygncode/pi-web@beta` (หรือ `/pi-web update`) ในภายหลัง ระบบจะนำไบนารีเวอร์ชัน release กลับมาใช้ ให้รัน `make dev-install` อีกครั้งเพื่อสลับกลับไปใช้บิลด์ของคุณ

## สัญญาอนุญาต

[MIT](../../LICENSE) pi-web เป็นโปรเจกต์ของชุมชนและไม่ได้มีส่วนเกี่ยวข้องกับ pi
