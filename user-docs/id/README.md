# Mulai dengan pi-web

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · **Bahasa Indonesia** · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

pi-web adalah antarmuka web untuk [pi](https://pi.dev), agen coding open source. pi-web berjalan di komputer Anda, di samping pi, dan menampilkan sesi pi Anda di browser. Anda bisa membacanya, melanjutkannya, dan memulai sesi baru, dari komputer itu atau dari ponsel.

[![Sebuah pesan dikirim di pi-web, dan langkah-langkah jawaban muncul satu per satu di panel sebelah kanan](../assets/media/run-poster-dark.webp)](../assets/media/run-dark.mp4)

## Instal

Anda perlu [pi](https://pi.dev) lebih dulu. Lalu jalankan perintah ini di terminal:

```bash
pi install npm:@ygncode/pi-web@beta
```

Perintah ini mengunduh pi-web, menjalankannya, dan menjalankannya lagi setiap kali Anda login. **Dengan npm 12,** jalankan pi lalu ketik `/pi-web install` satu kali. Periksa versinya dengan `npm -v`. [Mengapa](install.md#with-npm-12) pi-web bisa dipakai di macOS, Linux, dan Windows. [Cara instal lainnya](install.md)

## Buka pi-web

- **Di komputer yang sama:** buka `http://127.0.0.1:31415`, atau ketik `/web` di pi untuk membuka sesi yang sedang Anda pakai. Jika pi-web meminta token, ketik `/pi-web token` di pi untuk menampilkannya.
- **Di ponsel:** hubungkan kedua perangkat ke [Tailscale](https://tailscale.com), ketik `/remote` di pi, lalu pindai kodenya. [Pakai pi di ponsel](phone.md)

Belum punya sesi? pi-web akan meminta folder proyek dan memulai sesi pertama Anda di sana. Sesi yang Anda mulai di terminal sudah muncul di daftar.

## Yang bisa Anda lakukan dengan pi-web

| Anda ingin… | Baca |
|---|---|
| Bekerja dari sofa atau kereta | [Pakai pi di ponsel](phone.md) |
| Mengirim pesan, gambar, dan perintah, atau mengubah arah saat pi bekerja | [Chat dengan pi](chat.md) |
| Melihat apa yang dikerjakan pi, langkah demi langkah | [Pantau pekerjaan](follow-work.md) |
| Memeriksa kode sebelum di-commit | [Tinjau perubahan](review-changes.md) |
| Mencari, mem-fork, mengarsipkan, atau mengunduh sesi | [Kelola sesi](sessions.md) |
| Menjalankan prompt setiap pagi | [Jadwal](schedules.md) |
| Memakai pi di beberapa komputer dari satu halaman | [Beberapa mesin](machines.md) |
| Membiarkan satu sesi memulai dan memeriksa sesi lain | [Satu sesi mengelola sesi lain](manage-sessions.md) |
| Berpindah bolak-balik antara terminal dan browser | [Terminal dan browser](terminal.md) |
| Punya asisten untuk lebih dari sekadar kode | [Asisten pribadi](personal-assistant.md) |
| Memilih model, atau memberi pi lebih banyak alat | [Model dan MCP](models-and-mcp.md) |
| Membuat tampilannya sesuai selera Anda | [Tema dan font](customize.md) |
| Membiarkan pi mengendalikan pi-web untuk Anda | [pi-web-ctl](pi-web-ctl.md) |

## Perlu diketahui

- **pi-web masih dalam beta.** Banyak hal berubah, dan kadang rusak. Jika ada yang tidak berfungsi, mulailah dari [Pemecahan masalah](troubleshooting.md).
- **Ini proyek komunitas.** pi-web tidak dibuat oleh pembuat pi.
- **Siapa pun yang bisa membuka pi-web Anda bisa menjalankan perintah di komputer Anda,** karena pi bisa melakukannya. Baca [Keamanan](security.md) sebelum membagikan alamatnya.
- **Seekor kucing mungkin menutupi halaman.** Kucing itu mengajak Anda istirahat setelah 25 menit, dan tidur pada pukul 23:00. Anda bisa mengubah waktunya atau mematikannya di **Pengaturan → Penjaga Kucing**.

## Dukung proyek ini

pi-web gratis dan open source. Anda bisa membantu dengan [bintang di GitHub](https://github.com/ygncode/pi-web), [sponsor](https://github.com/sponsors/setkyar), atau [kopi](https://buymeacoffee.com/setkyar). Pertanyaan selalu disambut di [grup Telegram](https://t.me/+NJvFOTTa0wNjNTc9).
