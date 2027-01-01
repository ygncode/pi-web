# Mula menggunakan pi-web

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · **Bahasa Melayu** · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

pi-web ialah antara muka web untuk [pi](https://pi.dev), ejen pengekodan sumber terbuka. Ia berjalan pada komputer anda, di sebelah pi, dan memaparkan sesi pi anda dalam pelayar. Anda boleh membacanya, menyambungnya dan memulakan yang baharu, dari komputer itu atau dari telefon anda.

[![Satu mesej dihantar dalam pi-web, dan langkah-langkah jawapan muncul satu demi satu dalam panel di sebelah kanan](../assets/media/run-poster-dark.webp)](../assets/media/run-dark.mp4)

## Pasang

**Belum ada pi?** [Satu baris sahaja untuk memasang pi dan pi-web](install.md). Jika anda sudah ada [pi](https://pi.dev), jalankan ini dalam terminal:

```bash
pi install npm:@ygncode/pi-web@beta
```

Arahan ini memuat turun pi-web, memulakannya, dan memulakannya semula setiap kali anda log masuk. **Dengan npm 12,** mulakan pi dan taip `/pi-web install` sekali. Semak dengan `npm -v`. [Sebabnya](install.md#with-npm-12) Ia berfungsi pada macOS, Linux dan Windows. [Cara pemasangan lain](install.md)

## Buka pi-web

- **Pada komputer yang sama:** pergi ke `http://127.0.0.1:31415`, atau taip `/web` dalam pi untuk membuka sesi yang sedang anda gunakan. Jika pi-web meminta token, `/pi-web token` dalam pi akan memaparkannya.
- **Pada telefon anda:** sambungkan kedua-dua peranti ke [Tailscale](https://tailscale.com), taip `/remote` dalam pi dan imbas kod itu. [Guna pi pada telefon](phone.md)

Belum ada sesi? pi-web akan meminta folder projek dan memulakan sesi pertama anda di situ. Sesi yang anda mulakan dalam terminal sudah pun tersenarai.

## Apa yang anda boleh buat dengan pi-web

| Anda mahu… | Baca |
|---|---|
| Bekerja dari sofa atau dalam kereta api | [Guna pi pada telefon](phone.md) |
| Menghantar mesej, imej dan arahan, atau menukar arah semasa pi sedang bekerja | [Sembang dengan pi](chat.md) |
| Melihat apa yang pi buat, langkah demi langkah | [Ikuti kerja](follow-work.md) |
| Menyemak kod sebelum ia di-commit, atau minta ia diterangkan | [Semak perubahan](review-changes.md) |
| Membaca dan menyunting fail projek | [Tab Fail](follow-work.md#look-through-the-files-of-a-project) |
| Melihat aplikasi yang sedang dibina oleh pi | [Pratonton aplikasi berjalan](preview.md) |
| Menaip arahan sendiri | [Guna terminal](browser-terminal.md) |
| Mencari, fork, mengarkibkan atau memuat turun sesi | [Urus sesi](sessions.md) |
| Menjalankan prompt setiap pagi | [Jadual](schedules.md) |
| Menggunakan pi pada beberapa komputer dari satu halaman | [Beberapa mesin](machines.md) |
| Membenarkan satu sesi memulakan dan memeriksa sesi lain | [Satu sesi mengurus yang lain](manage-sessions.md) |
| Berulang-alik antara terminal dan pelayar | [Terminal dan pelayar](terminal.md) |
| Ada pembantu untuk lebih daripada sekadar kod | [Pembantu peribadi](personal-assistant.md) |
| Memilih model, atau memberi pi lebih banyak alat | [Model dan pelayan MCP](models-and-mcp.md) |
| Menjadikan rupanya ikut cita rasa anda | [Tema, fon dan bahasa](customize.md) |
| Membenarkan pi mengawal pi-web untuk anda | [pi-web-ctl](pi-web-ctl.md) |

## Perkara yang perlu diketahui

- **pi-web masih dalam beta.** Ada perkara yang berubah, dan kadangkala rosak. Jika sesuatu tidak berfungsi, mulakan dengan [Penyelesaian masalah](troubleshooting.md).
- **Ia projek komuniti.** Ia bukan dibuat oleh pembuat pi.
- **Sesiapa yang boleh membuka pi-web anda boleh menjalankan arahan pada komputer anda,** kerana pi boleh. Baca [Keselamatan](security.md) sebelum anda berkongsi alamat.
- **Seekor kucing mungkin menutup halaman.** Ia meminta anda berehat selepas 25 minit, dan tidur pada pukul 23:00. Anda boleh menukar masanya atau mematikannya di bawah **Tetapan → Penjaga Kucing**.

## Sokong projek ini

pi-web percuma dan sumber terbuka. Anda boleh membantu dengan [bintang di GitHub](https://github.com/ygncode/pi-web), [tajaan](https://github.com/sponsors/setkyar) atau [secawan kopi](https://buymeacoffee.com/setkyar). Soalan dialu-alukan dalam [kumpulan Telegram](https://t.me/+NJvFOTTa0wNjNTc9).
