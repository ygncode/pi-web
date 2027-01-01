# Mulai dengan pi-web

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · **Bahasa Indonesia** · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

pi-web adalah antarmuka web untuk [pi](https://pi.dev), agen coding open-source. pi-web berjalan di komputer Anda, berdampingan dengan pi, dan menampilkan sesi-sesi pi Anda di browser. Anda bisa membacanya, melanjutkannya, dan memulai sesi baru, dari komputer tersebut atau dari ponsel.

[![Sebuah pesan dikirim di pi-web, lalu langkah-langkah jawabannya muncul satu per satu di panel sebelah kanan](../assets/media/run-poster-dark.webp)](../assets/media/run-dark.mp4)

## Instal

Anda memerlukan [pi](https://pi.dev) terlebih dahulu. Lalu jalankan ini di terminal:

```bash
pi install npm:@ygncode/pi-web@beta
```

Perintah ini mengunduh pi-web, menjalankannya, dan menjalankannya lagi setiap kali Anda login. **Dengan npm 12,** jalankan pi lalu ketik `/pi-web install` satu kali. Cek dengan `npm -v`. [Alasannya](install.md#with-npm-12) pi-web berjalan di macOS, Linux, dan Windows. [Cara instal lainnya](install.md)

## Buka pi-web

- **Di komputer yang sama:** buka `http://127.0.0.1:31415`, atau ketik `/web` di pi untuk membuka sesi yang sedang Anda pakai. Jika pi-web meminta token, `/pi-web token` di pi akan menampilkannya.
- **Di ponsel:** hubungkan kedua perangkat ke [Tailscale](https://tailscale.com), ketik `/remote` di pi, lalu pindai kodenya. [Gunakan pi di ponsel](phone.md)

Belum punya sesi? pi-web akan meminta folder proyek dan memulai sesi pertama Anda di sana. Sesi yang Anda mulai di terminal sudah ada di daftar.

## Yang bisa Anda lakukan dengan pi-web

| Anda ingin… | Baca |
|---|---|
| Bekerja dari sofa atau kereta | [Gunakan pi di ponsel](phone.md) |
| Mengirim pesan, gambar, dan perintah, atau mengubah arah saat pi sedang bekerja | [Mengobrol dengan pi](chat.md) |
| Melihat apa yang dilakukan pi, langkah demi langkah | [Pantau pekerjaan](follow-work.md) |
| Memeriksa kode sebelum di-commit, atau meminta penjelasannya | [Tinjau perubahan](review-changes.md) |
| Membaca dan mengedit file dalam proyek | [Tab File](follow-work.md#look-through-the-files-of-a-project) |
| Melihat aplikasi yang sedang dibuat pi | [Pratinjau aplikasi yang berjalan](preview.md) |
| Mengetik perintah sendiri | [Gunakan terminal](browser-terminal.md) |
| Mencari, fork, mengarsipkan, atau mengunduh sesi | [Kelola sesi](sessions.md) |
| Menjalankan prompt setiap pagi | [Jadwal](schedules.md) |
| Memakai pi di beberapa komputer dari satu halaman | [Beberapa mesin](machines.md) |
| Membiarkan satu sesi memulai dan memeriksa sesi lain | [Satu sesi mengelola sesi lain](manage-sessions.md) |
| Berpindah bolak-balik antara terminal dan browser | [Terminal dan browser](terminal.md) |
| Punya asisten untuk lebih dari sekadar kode | [Asisten pribadi](personal-assistant.md) |
| Memilih model, atau menambah tool untuk pi | [Model dan server MCP](models-and-mcp.md) |
| Menyesuaikan tampilannya dengan selera Anda | [Tema, font, dan bahasa](customize.md) |
| Membiarkan pi mengontrol pi-web untuk Anda | [pi-web-ctl](pi-web-ctl.md) |

## Perlu diketahui

- **pi-web masih beta.** Banyak hal masih berubah, dan kadang ada yang rusak. Jika ada yang tidak berfungsi, mulailah dari [Pemecahan masalah](troubleshooting.md).
- **Ini proyek komunitas.** pi-web tidak dibuat oleh pembuat pi.
- **Siapa pun yang bisa membuka pi-web Anda dapat menjalankan perintah di komputer Anda,** karena pi bisa melakukannya. Baca [Keamanan](security.md) sebelum Anda membagikan alamatnya.
- **Seekor kucing mungkin menutupi halaman.** Kucing itu meminta Anda istirahat setelah 25 menit, dan tidur pada pukul 23:00. Anda bisa mengubah waktunya atau mematikannya di **Pengaturan → Penjaga Kucing**.

## Dukung proyek ini

pi-web gratis dan open source. Anda bisa membantu dengan memberi [bintang di GitHub](https://github.com/ygncode/pi-web), [menjadi sponsor](https://github.com/sponsors/setkyar), atau [mentraktir kopi](https://buymeacoffee.com/setkyar). Silakan bertanya di [grup Telegram](https://t.me/+NJvFOTTa0wNjNTc9).
