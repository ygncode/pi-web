# Mula dengan pi-web

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · **Bahasa Melayu** · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

pi-web ialah antara muka web untuk [pi](https://pi.dev), ejen pengekodan sumber terbuka. Ia berjalan pada komputer anda, di sebelah pi, dan memaparkan sesi pi anda dalam pelayar. Anda boleh membacanya, meneruskannya dan memulakan sesi baharu, daripada komputer tersebut atau daripada telefon anda.

[![Satu mesej dihantar dalam pi-web, dan langkah-langkah jawapan muncul satu demi satu pada panel di sebelah kanan](../assets/media/run-poster-dark.webp)](../assets/media/run-dark.mp4)

## Pasang

Anda memerlukan [pi](https://pi.dev) terlebih dahulu. Kemudian jalankan arahan ini dalam terminal:

```bash
pi install npm:@ygncode/pi-web@beta
```

Ini akan memuat turun pi-web, memulakannya, dan memulakannya semula setiap kali anda log masuk. **Dengan npm 12,** mulakan pi dan taip `/pi-web install` sekali. Semak dengan `npm -v`. [Mengapa](install.md#with-npm-12) Ia berfungsi pada macOS, Linux dan Windows. [Cara lain untuk memasang](install.md)

## Bukanya

- **Pada komputer yang sama:** pergi ke `http://127.0.0.1:31415`, atau taip `/web` dalam pi untuk membuka sesi yang sedang anda gunakan. Jika pi-web meminta token, `/pi-web token` dalam pi akan memaparkannya.
- **Pada telefon anda:** sambungkan kedua-dua peranti ke [Tailscale](https://tailscale.com), taip `/remote` dalam pi dan imbas kod tersebut. [Guna pi pada telefon](phone.md)

Belum ada sesi? pi-web akan meminta folder projek dan memulakan sesi pertama anda di sana. Sesi yang anda mulakan dalam terminal sudah pun disenaraikan.

## Perkara yang boleh anda lakukan dengan pi-web

| Anda mahu… | Baca |
|---|---|
| Bekerja dari sofa atau kereta api | [Guna pi pada telefon](phone.md) |
| Hantar mesej, imej dan arahan, atau ubah haluan semasa pi sedang bekerja | [Sembang dengan pi](chat.md) |
| Lihat apa yang pi lakukan, langkah demi langkah | [Ikuti kerja](follow-work.md) |
| Semak kod sebelum ia dikomit | [Semak perubahan](review-changes.md) |
| Cari, fork, arkib atau muat turun sesi | [Urus sesi](sessions.md) |
| Jalankan prom setiap pagi | [Jadual](schedules.md) |
| Guna pi pada beberapa komputer daripada satu halaman | [Berbilang mesin](machines.md) |
| Biarkan satu sesi memulakan dan menyemak sesi lain | [Satu sesi urus sesi lain](manage-sessions.md) |
| Beralih ulang-alik antara terminal dan pelayar | [Terminal dan pelayar](terminal.md) |
| Miliki pembantu untuk lebih daripada sekadar kod | [Pembantu peribadi](personal-assistant.md) |
| Pilih model, atau berikan pi lebih banyak alat | [Model dan pelayan MCP](models-and-mcp.md) |
| Jadikan ia kelihatan seperti milik anda | [Tema, fon dan bahasa](customize.md) |
| Biarkan pi mengawal pi-web untuk anda | [pi-web-ctl](pi-web-ctl.md) |

## Bagus untuk diketahui

- **pi-web masih dalam beta.** Perkara boleh berubah, dan kadangkala rosak. Jika sesuatu tidak berfungsi, mulakan dengan [Penyelesaian masalah](troubleshooting.md).
- **Ia ialah projek komuniti.** Ia tidak dibina oleh pencipta pi.
- **Sesiapa yang boleh membuka pi-web anda boleh menjalankan arahan pada komputer anda,** kerana pi boleh melakukannya. Baca [Keselamatan](security.md) sebelum anda berkongsi alamat.
- **Seekor kucing mungkin menutupi halaman.** Ia meminta anda berehat selepas 25 minit, dan tidur pada jam 23:00. Anda boleh menukar waktunya atau mematikannya di bawah **Tetapan → Penjaga Kucing**.

## Sokong projek ini

pi-web adalah percuma dan sumber terbuka. Anda boleh membantu dengan memberi [bintang di GitHub](https://github.com/ygncode/pi-web), [tajaan](https://github.com/sponsors/setkyar) atau [kopi](https://buymeacoffee.com/setkyar). Sebarang soalan dialu-alukan dalam [kumpulan Telegram](https://t.me/+NJvFOTTa0wNjNTc9).
