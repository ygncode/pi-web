# Mulai menggunakan pi-web

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · **Bahasa Indonesia** · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

pi-web adalah antarmuka web untuk [pi](https://pi.dev), agen coding open source. pi-web berjalan di komputer Anda, berdampingan dengan pi, dan menampilkan sesi pi Anda di browser. Anda bisa membaca sesi, melanjutkannya, dan memulai sesi baru, dari komputer itu atau dari ponsel.

[![Sebuah pesan dikirim di pi-web, lalu langkah-langkah jawabannya muncul satu per satu di panel sebelah kanan](../assets/media/run-poster-dark.webp)](../assets/media/run-dark.mp4)

## Instal

Anda memerlukan [pi](https://pi.dev) terlebih dahulu. Lalu jalankan perintah ini di terminal:

```bash
pi install npm:@ygncode/pi-web@beta
```

Perintah ini mengunduh pi-web, menjalankannya, dan menjalankannya lagi setiap kali Anda login. **Dengan npm 12,** buka pi dan ketik `/pi-web install` satu kali. Periksa versinya dengan `npm -v`. [Alasannya](install.md#with-npm-12) pi-web berjalan di macOS, Linux, dan Windows. [Cara instal lainnya](install.md)

## Buka pi-web

- **Di komputer yang sama:** buka `http://127.0.0.1:31415`, atau ketik `/web` di pi untuk membuka sesi yang sedang Anda gunakan. Jika pi-web meminta token, ketik `/pi-web token` di pi untuk menampilkannya.
- **Di ponsel:** hubungkan kedua perangkat ke [Tailscale](https://tailscale.com), ketik `/remote` di pi, lalu pindai kodenya. [Gunakan pi di ponsel](phone.md)

Belum punya sesi? pi-web akan meminta folder proyek dan memulai sesi pertama Anda di sana. Sesi yang Anda mulai di terminal sudah ada dalam daftar.

## Yang bisa Anda lakukan dengan pi-web

| Anda ingin… | Baca |
|---|---|
| Bekerja dari sofa atau kereta | [Gunakan pi di ponsel](phone.md) |
| Mengirim pesan, gambar, dan perintah, atau mengubah arah saat pi bekerja | [Mengobrol dengan pi](chat.md) |
| Melihat apa yang dilakukan pi, langkah demi langkah | [Pantau pekerjaan](follow-work.md) |
| Memeriksa kode sebelum di-commit, atau meminta penjelasannya | [Tinjau perubahan](review-changes.md) |
| Membaca dan mengedit file proyek | [Tab File](follow-work.md#look-through-the-files-of-a-project) |
| Melihat aplikasi yang sedang dibuat pi | [Pratinjau aplikasi yang berjalan](preview.md) |
| Mengetik perintah sendiri | [Gunakan terminal](browser-terminal.md) |
| Mencari, melakukan fork, mengarsipkan, atau mengunduh sesi | [Kelola sesi](sessions.md) |
| Menjalankan prompt setiap pagi | [Jadwal](schedules.md) |
| Menggunakan pi di beberapa komputer dari satu halaman | [Beberapa mesin](machines.md) |
| Membiarkan satu sesi memulai dan memeriksa sesi lain | [Satu sesi mengelola sesi lain](manage-sessions.md) |
| Berpindah-pindah antara terminal dan browser | [Terminal dan browser](terminal.md) |
| Punya asisten yang tidak hanya untuk kode | [Asisten pribadi](personal-assistant.md) |
| Memilih model, atau memberi pi lebih banyak alat | [Model dan server MCP](models-and-mcp.md) |
| Menyesuaikan tampilannya dengan selera Anda | [Tema, font, dan bahasa](customize.md) |
| Membiarkan pi mengendalikan pi-web untuk Anda | [pi-web-ctl](pi-web-ctl.md) |

## Yang perlu diketahui

- **Beberapa gambar dalam panduan ini berasal dari versi sebelumnya.** Gambar itu masih menampilkan **Jadwal** di bagian atas halaman. Sekarang letaknya di menu sesi (**⋯**), dan ada tombol baru untuk [terminal](browser-terminal.md).
- **pi-web masih dalam tahap beta.** Ada hal yang berubah, dan kadang rusak. Jika ada yang tidak berfungsi, mulailah dari [Pemecahan masalah](troubleshooting.md).
- **Ini proyek komunitas.** pi-web tidak dibuat oleh pembuat pi.
- **Siapa pun yang bisa membuka pi-web Anda bisa menjalankan perintah di komputer Anda,** karena pi bisa melakukannya. Baca [Keamanan](security.md) sebelum Anda membagikan alamat.
- **Seekor kucing bisa muncul menutupi halaman.** Kucing itu meminta Anda beristirahat setelah 25 menit, dan tidur pada pukul 23.00. Anda bisa mengubah waktunya atau mematikannya di **Pengaturan → Penjaga Kucing**.

## Dukung proyek ini

pi-web gratis dan open source. Anda bisa membantu dengan memberi [bintang di GitHub](https://github.com/ygncode/pi-web), menjadi [sponsor](https://github.com/sponsors/setkyar), atau mentraktir [kopi](https://buymeacoffee.com/setkyar). Jika ada pertanyaan, silakan ajukan di [grup Telegram](https://t.me/+NJvFOTTa0wNjNTc9).
