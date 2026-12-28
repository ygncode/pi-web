<h1 align="center">pi-web</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dw/@ygncode/pi-web?label=downloads/wk&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md) · **Bahasa Indonesia** · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

pi-web adalah antarmuka web untuk [pi](https://pi.dev), agen pemrograman sumber terbuka. Aplikasi ini berjalan di komputer Anda, berdampingan dengan pi. Baca, lanjutkan, dan mulai sesi pi Anda di peramban, di ponsel Anda, atau di komputer lain.

<a href="https://ygncode.github.io/pi-web/">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../assets/media/run-readme-light.webp" />
    <img src="../assets/media/run-readme-dark.webp" width="100%" alt="A message is sent in pi-web, and the steps of the answer appear one by one in a panel on the right" />
  </picture>
</a>

**[Situs Web](https://ygncode.github.io/pi-web/)** · **[Dokumentasi](https://ygncode.github.io/pi-web/guide)** · **[Grup Telegram](https://t.me/+NJvFOTTa0wNjNTc9)**

> [!WARNING]
> pi-web masih dalam tahap **beta**. Berbagai hal dapat berubah, dan terkadang mengalami kerusakan.

## Instalasi

Anda memerlukan [pi](https://pi.dev). Lalu jalankan:

```bash
pi install npm:@ygncode/pi-web@beta
```

pi-web akan berjalan, dan akan otomatis berjalan lagi setiap kali Anda masuk. **Dengan npm 12,** mulai pi dan ketik `/pi-web install` sekali. Periksa dengan `npm -v`. [Mengapa](../en/install.md#with-npm-12)

Buka `http://127.0.0.1:31415`, atau ketik `/web` di pi. Berjalan di macOS, Linux, dan Windows. [Cara instalasi lainnya](../en/install.md)

**Di ponsel Anda:** hubungkan kedua perangkat ke [Tailscale](https://tailscale.com), ketik `/remote` di pi, lalu pindai kodenya. [Langkah demi langkah](../en/phone.md)

> [!CAUTION]
> Siapa pun yang dapat membuka pi-web Anda dapat menjalankan perintah di komputer Anda. Secara bawaan hanya komputer itu sendiri yang dapat mengaksesnya. [Baca tentang keamanan](../en/security.md) sebelum Anda mengubahnya.

## Fitur

- **[Menampilkan jawaban terlebih dahulu.](../en/follow-work.md)** Setiap proses kerja agen ditampilkan dalam satu baris. Buka untuk melihat setiap perintah, suntingan, dan pemikiran.
- **[Berjalan di ponsel Anda.](../en/phone.md)** Tambahkan ke layar utama dan dapatkan notifikasi saat pi selesai.
- **[Memungkinkan Anda mengubah arah.](../en/chat.md)** Antrekan pesan berikutnya atau arahkan saat pi sedang bekerja. Tambahkan gambar, berkas, dan perintah.
- **[Meninjau kode.](../en/review-changes.md)** Beri komentar pada baris diff, kirim tinjauan ke pi, lalu commit dan buka pull request.
- **[Menghubungkan komputer-komputer Anda.](../en/machines.md)** Sesi dari semua mesin Anda dalam satu bilah sisi.
- **[Memungkinkan satu sesi mengelola sesi lainnya.](../en/manage-sessions.md)** Berikan beberapa tugas. Ia akan memulai sesi untuk masing-masing tugas, memeriksa pekerjaannya, dan melapor kepada Anda.
- **[Berjalan sesuai jadwal.](../en/schedules.md)** Kirim prompt setiap pagi, atau berdasarkan ekspresi cron.
- **[Berbagi sesi dengan terminal.](../en/terminal.md)** Mulai di satu tempat, lanjutkan di tempat lain.
- **[Menerima perintah dari pi.](../en/pi-web-ctl.md)** "Mulai sesi di ~/blog", "beralih ke mode gelap": cukup minta saja.
- **[Tampil sesuai keinginan Anda.](../en/customize.md)** Tema buatan sendiri, font, dan 14 bahasa.

## Tangkapan Layar

| Tinjau perubahan | Semua mesin dalam satu bilah sisi |
|---|---|
| ![Dua berkas yang diubah berdampingan, dengan komentar pada sebuah baris](../assets/media/diff-dark.webp) | ![Proyek dari dua mesin dalam satu bilah sisi](../assets/media/machines-dark.webp) |
| **Jadwal** | **Berkas yang dibuat pi** |
| ![Tiga jadwal beserta waktu jalan berikutnya](../assets/media/schedules-light.webp) | ![Pratinjau halaman HTML yang dibuat oleh pi](../assets/media/artifacts-light.webp) |

![pi-web di ponsel: obrolan, langkah-langkah proses, dan daftar proyek](../assets/pi-web-mobile-screenshot.png)

## Perintah di pi

| Perintah | Fungsi |
|---|---|
| `/web` | Membuka sesi saat ini di peramban |
| `/remote` | Menampilkan kode untuk membukanya di ponsel Anda |
| `/pi-web` | Menampilkan status. `/pi-web help` menampilkan daftar subperintah: start, stop, restart, install, update, uninstall, token, dan lainnya |
| `/refresh` | Memuat pesan dari peramban ke dalam sesi terminal |

## Cara kerja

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

- **pi** menulis setiap sesi ke sebuah berkas di `~/.pi/agent/sessions/`. pi-web membaca berkas yang sama, sehingga terminal dan peramban menampilkan sesi yang sama.
- Untuk setiap sesi tempat Anda mengobrol di peramban, pi-web menjalankan proses **`pi --mode rpc`**. Proses yang menganggur akan berakhir setelah 10 menit.
- **Tailscale Serve** memberikan pi-web alamat HTTPS yang hanya dapat dibuka oleh perangkat Anda sendiri.

[Arsitektur](../../docs/architecture/README.md) · [Konfigurasi](../en/configuration.md)

## Bantuan

Mulai dengan [Pemecahan Masalah](../en/troubleshooting.md). Bertanya di [Grup Telegram](https://t.me/+NJvFOTTa0wNjNTc9), atau [buka issue](https://github.com/ygncode/pi-web/issues).

Jika pi-web bermanfaat bagi Anda, memberikan bintang membantu orang lain menemukannya, dan [sponsorship](https://github.com/sponsors/setkyar) atau [kopi](https://buymeacoffee.com/setkyar) membantu proyek ini terus berjalan.

## Pengembangan

pi-web masih berada pada tahap awal. Silakan [buka issue](../../CONTRIBUTING.md) sebelum Anda menulis kode.

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### Jalankan build Anda sendiri

Untuk menggunakan kode terbaru sebelum dirilis, jalankan build dari checkout ini sebagai pi-web utama Anda:

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

Ini menggunakan layanan, port, token, dan data yang sama dengan instalasi normal, sehingga URL Tailscale Anda tetap berfungsi. Versi ditampilkan sebagai build pengembangan (misalnya `v0.0.1-beta.40-3-gabc1234`), dan pembaru dalam aplikasi tidak akan menyentuh build pengembangan. `make dev-install` pertama menyimpan biner rilis sebagai `~/.pi/agent/bin/pi-web.release`. Menjalankan `pi install npm:@ygncode/pi-web@beta` (atau `/pi-web update`) di kemudian hari akan mengembalikan biner rilis; jalankan `make dev-install` lagi untuk beralih kembali ke build Anda.

## Lisensi

[MIT](../../LICENSE). pi-web adalah proyek komunitas dan tidak berafiliasi dengan pi.
