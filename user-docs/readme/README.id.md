<h1 align="center">pi-web</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dw/@ygncode/pi-web?label=downloads/wk&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md) · **Bahasa Indonesia** · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

pi-web adalah antarmuka web untuk [pi](https://pi.dev), coding agent sumber terbuka. pi-web berjalan di komputer Anda, berdampingan dengan pi. Baca, lanjutkan, dan mulai sesi pi Anda di browser, di ponsel, atau di komputer lain.

<a href="https://ygncode.github.io/pi-web/">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../assets/media/run-readme-light.webp" />
    <img src="../assets/media/run-readme-dark.webp" width="100%" alt="Sebuah pesan dikirim di pi-web, dan langkah-langkah jawabannya muncul satu per satu di panel sebelah kanan" />
  </picture>
</a>

**[Situs web](https://ygncode.github.io/pi-web/)** · **[Dokumentasi](https://ygncode.github.io/pi-web/guide)** · **[Grup Telegram](https://t.me/+NJvFOTTa0wNjNTc9)**

> [!WARNING]
> pi-web masih dalam tahap **beta**. Banyak hal berubah, dan kadang ada yang rusak.

## Instalasi

Di macOS dan Linux, melalui terminal:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Di Windows, melalui PowerShell:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Installer akan menawarkan untuk memasang [pi](https://pi.dev) jika belum ada. pi-web akan langsung berjalan, dan berjalan lagi setiap kali Anda login.

Jika Anda sudah punya pi, `pi install npm:@ygncode/pi-web@beta` melakukan hal yang sama. **Dengan npm 12,** setelah itu jalankan pi dan ketik `/pi-web install` satu kali. Periksa dengan `npm -v`. [Alasannya](../en/install.md#with-npm-12)

Buka `http://127.0.0.1:31415`, atau ketik `/web` di pi. pi-web berjalan di macOS, Linux, dan Windows. [Cara instalasi lainnya](../en/install.md)

**Di ponsel Anda:** hubungkan kedua perangkat ke [Tailscale](https://tailscale.com), ketik `/remote` di pi, lalu pindai kodenya. [Langkah demi langkah](../en/phone.md)

> [!CAUTION]
> Siapa pun yang bisa membuka pi-web Anda dapat menjalankan perintah di komputer Anda. Secara default, hanya komputer itu sendiri yang bisa. [Baca tentang keamanan](../en/security.md) sebelum Anda mengubahnya.

## Fitur

- **[Menampilkan jawaban lebih dulu.](../en/follow-work.md)** Setiap rangkaian kerja agent diringkas dalam satu baris. Buka untuk melihat setiap perintah, suntingan, dan pemikiran.
- **[Berfungsi di ponsel Anda.](../en/phone.md)** Tambahkan ke layar utama dan dapatkan notifikasi saat pi selesai, di mesin Anda yang mana pun.
- **[Bisa mengubah arah di tengah jalan.](../en/chat.md)** Antrekan pesan berikutnya atau arahkan pi selagi ia bekerja. Tambahkan gambar dan file, atau jalankan perintah dengan `!`.
- **[Meninjau kode.](../en/review-changes.md)** Baca diff file demi file dan minta model menjelaskannya. Beri komentar pada baris tertentu, kirim hasil tinjauan ke pi, lalu commit dan buka pull request. Baca file lain di proyek [di samping chat](../en/follow-work.md#look-through-the-files-of-a-project).
- **[Dilengkapi terminal.](../en/browser-terminal.md)** Buka shell di folder suatu sesi, juga di ponsel Anda.
- **[Menampilkan aplikasi Anda.](../en/preview.md)** Buka dev server di komputer Anda dari perangkat Anda yang mana pun.
- **[Menghubungkan komputer-komputer Anda.](../en/machines.md)** Sesi dari semua mesin Anda dalam satu sidebar.
- **[Satu sesi bisa mengelola sesi lainnya.](../en/manage-sessions.md)** Berikan beberapa tugas kepadanya. Ia akan memulai satu sesi untuk masing-masing tugas, memeriksa hasilnya, dan melapor kepada Anda.
- **[Berjalan sesuai jadwal.](../en/schedules.md)** Kirim prompt setiap pagi, atau berdasarkan ekspresi cron.
- **[Berbagi sesi dengan terminal.](../en/terminal.md)** Mulai di satu tempat, lanjutkan di tempat lain.
- **[Menerima perintah dari pi.](../en/pi-web-ctl.md)** "Mulai sesi di ~/blog", "ganti ke mode gelap": cukup minta saja.
- **[Tampilan sesuai selera Anda.](../en/customize.md)** Tema buatan sendiri, pilihan font, dan 14 bahasa.

## Tangkapan layar

| Semua mesin dalam satu sidebar | File buatan pi |
|---|---|
| ![Proyek dari dua mesin dalam satu sidebar](../assets/media/machines-dark.webp) | ![Pratinjau halaman HTML yang dibuat pi](../assets/media/artifacts-light.webp) |

![Tiga jadwal beserta waktu jalan berikutnya](../assets/media/schedules-light.webp)

![pi-web di ponsel: sebuah chat, langkah-langkah suatu proses, dan daftar proyek](../assets/pi-web-mobile-screenshot.png)

## Perintah di pi

| Perintah | Fungsinya |
|---|---|
| `/web` | Membuka sesi saat ini di browser |
| `/remote` | Menampilkan kode untuk membukanya di ponsel Anda |
| `/pi-web` | Menampilkan status. `/pi-web help` mencantumkan subperintahnya: start, stop, restart, install, update, uninstall, token, dan lainnya |
| `/refresh` | Memuat pesan dari browser ke sesi terminal |

## Cara kerjanya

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

- **pi** menulis setiap sesi ke sebuah file di `~/.pi/agent/sessions/`. pi-web membaca file yang sama, sehingga terminal dan browser menampilkan sesi yang sama.
- Untuk setiap sesi yang Anda ajak chat di browser, pi-web memulai proses **`pi --mode rpc`**. Proses yang menganggur akan berakhir setelah 10 menit.
- **Tailscale Serve** memberi pi-web alamat HTTPS yang hanya bisa dibuka oleh perangkat Anda sendiri.

[Arsitektur](../../docs/architecture/README.md) · [Konfigurasi](../en/configuration.md)

## Bantuan

Mulailah dari [Pemecahan masalah](../en/troubleshooting.md). Bertanyalah di [grup Telegram](https://t.me/+NJvFOTTa0wNjNTc9), atau [buka issue](https://github.com/ygncode/pi-web/issues).

Jika pi-web berguna bagi Anda, sebuah bintang akan membantu orang lain menemukannya, dan [sponsor](https://github.com/sponsors/setkyar) atau [secangkir kopi](https://buymeacoffee.com/setkyar) membantu proyek ini terus berjalan.

## Pengembangan

pi-web masih dalam tahap awal. Mohon [buka issue](../../CONTRIBUTING.md) sebelum Anda menulis kode.

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### Menjalankan build Anda sendiri

Untuk memakai kode terbaru sebelum dirilis, jalankan build dari checkout ini sebagai pi-web utama Anda:

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

Build ini memakai service, port, token, dan data yang sama dengan instalasi biasa, sehingga URL Tailscale Anda tetap berfungsi. Versinya tampil sebagai build dev (misalnya `v0.0.1-beta.40-3-gabc1234`), dan pembaru di dalam aplikasi tidak akan mengubah build dev. `make dev-install` yang pertama menyimpan binary rilis sebagai `~/.pi/agent/bin/pi-web.release`. Jika nanti Anda menjalankan `pi install npm:@ygncode/pi-web@beta` (atau `/pi-web update`), binary rilis akan terpasang kembali; jalankan `make dev-install` lagi untuk beralih kembali ke build Anda.

## Lisensi

[MIT](../../LICENSE). pi-web adalah proyek komunitas dan tidak berafiliasi dengan pi.
