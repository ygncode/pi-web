<h1 align="center">pi-web</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dw/@ygncode/pi-web?label=downloads/wk&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · **ไทย** · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

pi-web คือเว็บอินเทอร์เฟซสำหรับ [pi](https://pi.dev) ซึ่งเป็น coding agent แบบโอเพนซอร์ส pi-web รันอยู่บนคอมพิวเตอร์ของคุณเคียงข้างกับ pi คุณจึงอ่าน ทำต่อ และเริ่มเซสชัน pi ได้จากเบราว์เซอร์ โทรศัพท์ หรือคอมพิวเตอร์เครื่องอื่น

<a href="https://ygncode.github.io/pi-web/">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../assets/media/run-readme-light.webp" />
    <img src="../assets/media/run-readme-dark.webp" width="100%" alt="A message is sent in pi-web, and the steps of the answer appear one by one in a panel on the right" />
  </picture>
</a>

**[เว็บไซต์](https://ygncode.github.io/pi-web/)** · **[เอกสารประกอบ](https://ygncode.github.io/pi-web/guide)** · **[กลุ่ม Telegram](https://t.me/+NJvFOTTa0wNjNTc9)**

> [!WARNING]
> pi-web ยังอยู่ในช่วง **beta** สิ่งต่าง ๆ อาจเปลี่ยนแปลงได้ และบางครั้งก็อาจใช้งานไม่ได้

## การติดตั้ง

บน macOS และ Linux ให้รันในเทอร์มินัล:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

บน Windows ให้รันใน PowerShell:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

ตัวติดตั้งจะถามว่าต้องการติดตั้ง [pi](https://pi.dev) หรือไม่ หากยังไม่มี จากนั้น pi-web จะเริ่มทำงาน และจะเริ่มใหม่ทุกครั้งที่คุณเข้าสู่ระบบ

หากคุณมี pi อยู่แล้ว คำสั่ง `pi install npm:@ygncode/pi-web@beta` ก็ให้ผลเหมือนกัน **หากใช้ npm 12** ให้เปิด pi แล้วพิมพ์ `/pi-web install` หนึ่งครั้ง ตรวจสอบเวอร์ชันได้ด้วย `npm -v` [เหตุผล](../en/install.md#with-npm-12)

เปิด `http://127.0.0.1:31415` หรือพิมพ์ `/web` ใน pi ใช้งานได้บน macOS, Linux และ Windows [วิธีติดตั้งแบบอื่น](../en/install.md)

**บนโทรศัพท์:** เชื่อมต่ออุปกรณ์ทั้งสองเข้ากับ [Tailscale](https://tailscale.com) พิมพ์ `/remote` ใน pi แล้วสแกนโค้ด [ดูทีละขั้นตอน](../en/phone.md)

> [!CAUTION]
> ใครก็ตามที่เปิด pi-web ของคุณได้ ก็สามารถรันคำสั่งบนคอมพิวเตอร์ของคุณได้ โดยค่าเริ่มต้นจะเปิดได้จากคอมพิวเตอร์เครื่องนั้นเท่านั้น [อ่านเรื่องความปลอดภัย](../en/security.md) ก่อนเปลี่ยนการตั้งค่านี้

## ทำอะไรได้บ้าง

- **[แสดงคำตอบก่อน](../en/follow-work.md)** การทำงานแต่ละรอบของเอเจนต์จะแสดงเป็นบรรทัดเดียว เปิดดูได้ทุกคำสั่ง การแก้ไข และความคิด
- **[ใช้งานบนโทรศัพท์ได้](../en/phone.md)** เพิ่มลงในหน้าจอโฮม แล้วรับการแจ้งเตือนเมื่อ pi ทำงานเสร็จ ไม่ว่าจะเป็นเครื่องไหนของคุณ
- **[เปลี่ยนทิศทางระหว่างทางได้](../en/chat.md)** ต่อคิวข้อความถัดไปหรือปรับทิศทางขณะที่ pi กำลังทำงาน แนบรูปภาพและไฟล์ หรือรันคำสั่งด้วย `!`
- **[รีวิวโค้ด](../en/review-changes.md)** อ่าน diff ทีละไฟล์และให้โมเดลช่วยอธิบาย คอมเมนต์รายบรรทัด ส่งรีวิวให้ pi แล้ว commit และเปิด pull request อ่านไฟล์อื่น ๆ ในโปรเจกต์ได้[ข้าง ๆ แชต](../en/follow-work.md#look-through-the-files-of-a-project)
- **[มีเทอร์มินัลในตัว](../en/browser-terminal.md)** เปิดเชลล์ในโฟลเดอร์ของเซสชันได้ รวมถึงบนโทรศัพท์
- **[แสดงแอปของคุณ](../en/preview.md)** เปิด dev server ที่รันบนคอมพิวเตอร์ของคุณจากอุปกรณ์เครื่องใดก็ได้
- **[เชื่อมต่อคอมพิวเตอร์ของคุณ](../en/machines.md)** รวมเซสชันจากทุกเครื่องไว้ในแถบด้านข้างเดียว
- **[ให้เซสชันหนึ่งจัดการเซสชันอื่นได้](../en/manage-sessions.md)** มอบงานหลายอย่างให้ แล้วเซสชันนั้นจะเริ่มเซสชันใหม่สำหรับแต่ละงาน ตรวจสอบผลงาน และรายงานให้คุณ
- **[ทำงานตามกำหนดเวลา](../en/schedules.md)** ส่ง prompt ทุกเช้า หรือตาม cron expression
- **[ใช้เซสชันร่วมกับเทอร์มินัล](../en/terminal.md)** เริ่มที่ฝั่งหนึ่ง แล้วทำต่อที่อีกฝั่งได้
- **[รับคำสั่งจาก pi](../en/pi-web-ctl.md)** "เริ่มเซสชันใน ~/blog" หรือ "เปลี่ยนเป็นโหมดมืด" แค่บอกก็พอ
- **[ปรับหน้าตาได้ตามใจชอบ](../en/customize.md)** สร้างธีมของคุณเอง เลือกฟอนต์ และรองรับ 14 ภาษา

## ภาพหน้าจอ

| ทุกเครื่องในแถบด้านข้างเดียว | ไฟล์ที่ pi สร้าง |
|---|---|
| ![โปรเจกต์จากสองเครื่องในแถบด้านข้างเดียว](../assets/media/machines-dark.webp) | ![ตัวอย่างหน้า HTML ที่ pi สร้าง](../assets/media/artifacts-light.webp) |

![กำหนดเวลาสามรายการพร้อมเวลาที่จะรันครั้งถัดไป](../assets/media/schedules-light.webp)

![pi-web บนโทรศัพท์: แชต ขั้นตอนของการทำงานหนึ่งรอบ และรายการโปรเจกต์](../assets/pi-web-mobile-screenshot.png)

## คำสั่งใน pi

| คำสั่ง | ทำอะไร |
|---|---|
| `/web` | เปิดเซสชันปัจจุบันในเบราว์เซอร์ |
| `/remote` | แสดงโค้ดสำหรับเปิดบนโทรศัพท์ |
| `/pi-web` | แสดงสถานะ ใช้ `/pi-web help` เพื่อดูคำสั่งย่อย: start, stop, restart, install, update, uninstall, token และอื่น ๆ |
| `/refresh` | โหลดข้อความจากเบราว์เซอร์เข้าสู่เซสชันในเทอร์มินัล |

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

- **pi** เขียนแต่ละเซสชันลงในไฟล์ภายใต้ `~/.pi/agent/sessions/` และ pi-web อ่านไฟล์ชุดเดียวกันนี้ เทอร์มินัลและเบราว์เซอร์จึงแสดงเซสชันเดียวกัน
- สำหรับแต่ละเซสชันที่คุณแชตผ่านเบราว์เซอร์ pi-web จะเริ่มโปรเซส **`pi --mode rpc`** หนึ่งตัว โปรเซสที่ไม่มีการใช้งานจะจบการทำงานหลังผ่านไป 10 นาที
- **Tailscale Serve** ให้ที่อยู่ HTTPS แก่ pi-web ซึ่งมีเพียงอุปกรณ์ของคุณเท่านั้นที่เปิดได้

[สถาปัตยกรรม](../../docs/architecture/README.md) · [การตั้งค่า](../en/configuration.md)

## ความช่วยเหลือ

เริ่มจาก[การแก้ไขปัญหา](../en/troubleshooting.md) สอบถามได้ใน[กลุ่ม Telegram](https://t.me/+NJvFOTTa0wNjNTc9) หรือ[เปิด issue](https://github.com/ygncode/pi-web/issues)

หาก pi-web มีประโยชน์กับคุณ การกดดาวจะช่วยให้คนอื่นค้นพบโปรเจกต์นี้ และ[การเป็นผู้สนับสนุน](https://github.com/sponsors/setkyar)หรือ[เลี้ยงกาแฟสักแก้ว](https://buymeacoffee.com/setkyar)จะช่วยให้โปรเจกต์นี้เดินหน้าต่อไปได้

## การพัฒนา

pi-web ยังอยู่ในระยะเริ่มต้น กรุณา[เปิด issue](../../CONTRIBUTING.md) ก่อนเริ่มเขียนโค้ด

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

บิลด์นี้ใช้ service, พอร์ต, token และข้อมูลชุดเดียวกับการติดตั้งปกติ URL ของ Tailscale จึงยังใช้งานได้เหมือนเดิม เวอร์ชันจะแสดงเป็น dev build (เช่น `v0.0.1-beta.40-3-gabc1234`) และตัวอัปเดตในแอปจะไม่แตะต้อง dev build การรัน `make dev-install` ครั้งแรกจะเก็บไบนารีรีลีสไว้ที่ `~/.pi/agent/bin/pi-web.release` หากภายหลังรัน `pi install npm:@ygncode/pi-web@beta` (หรือ `/pi-web update`) ไบนารีรีลีสจะถูกนำกลับมาใช้ ให้รัน `make dev-install` อีกครั้งเพื่อสลับกลับไปใช้บิลด์ของคุณ

## สัญญาอนุญาต

[MIT](../../LICENSE) pi-web เป็นโปรเจกต์ของชุมชนและไม่มีส่วนเกี่ยวข้องกับ pi
