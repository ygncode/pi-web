<h1 align="center">pi-web (Remote Control Your Pi)</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dt/@ygncode/pi-web?label=downloads&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md) · **Bahasa Indonesia** · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

<div align="center">

Kendalikan agen coding [pi](https://pi.dev) Anda dari ponsel, tablet, atau laptop — di mana saja dalam jaringan Anda, atau dari jarak jauh melalui Tailscale.

Ini adalah PWA lengkap, jadi Anda bisa memasangnya dan menggunakannya seperti aplikasi native di perangkat apa pun. Anggap saja sebagai ruang kerja AI pribadi Anda sendiri — seperti Cowork milik Claude, tetapi dengan model yang berbeda — mengobrol lintas model, menulis kode dari ponsel Anda, atau mengubahnya menjadi [asisten pribadi](user-docs/en/personal-assistant.md) yang tinggal di mesin Anda.

Buat sesuai selera Anda: ganti tema dan font, serta gunakan dalam bahasa Anda sendiri — pi-web hadir dengan beberapa bahasa dan Anda bisa menambahkan bahasa Anda sendiri. Lebih banyak fitur akan segera hadir, tetapi tidak akan menjadi bengkak: apa pun yang tidak Anda butuhkan bisa dimatikan di pengaturan.

</div>

> [!WARNING]
> pi-web saat ini masih dalam tahap **beta**. Hal-hal akan berubah dan bisa rusak!

> [!TIP]
> Baru di sini? **[Baca panduan pengguna →](user-docs/en/README.md)** untuk tur lengkap fitur, langkah pemasangan, dan tips. ([Bahasa lain →](../README.md))

## Tangkapan Layar

<div align="center">
  <img src="../assets/pi-web-desktop-screenshot.png" alt="Desktop" width="90%" /><br />
  <em>Desktop</em>
  <br /><br />
  <img src="../assets/pi-web-mobile-screenshot.png" alt="Mobile" width="90%" /><br />
  <em>Ponsel</em>
</div>

## Cara Kerjanya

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

- **pi** menulis JSONL percakapan ke `~/.pi/agent/sessions/` saat bekerja.
- **pi-web** adalah server Go yang membaca file-file tersebut, merendernya di browser, dan mengalirkan pembaruan langsung melalui SSE.
- Worker **pi --mode rpc** menangani chat yang dimulai dari browser — satu per sesi, dihentikan setelah 10 menit idle.
- **fsnotify** memantau direktori sesi sehingga browser memuat ulang dalam hitungan milidetik setelah ada keluaran baru.
- **Tailscale Serve** memublikasikan server localhost sebagai endpoint HTTPS di tailnet Anda.

## Pemasangan

```bash
pi install npm:@ygncode/pi-web@beta
```

Selesai — perintah itu mengunduh biner yang cocok, menyiapkan mulai-otomatis, dan mendaftarkan perintah `/web`, `/pi-web`, `/remote`, dan `/refresh`.

Setelah terpasang, buka `http://127.0.0.1:31415` di browser Anda. Dari pi, gunakan `/web` untuk membuka sesi saat ini di browser secara instan. Jika Tailscale berjalan di mesin Anda, pi-web otomatis memublikasikan endpoint HTTPS di tailnet Anda — gunakan `/remote` dari pi untuk mendapatkan kode QR dan URL bagi perangkat mana pun di tailnet Anda.

> **Akses jarak jauh macOS:** Pasang dan buka Tailscale secara interaktif, setujui permintaan administrator, lalu masuk. Setelah itu jalankan `/pi-web restart`, lalu `/remote`.

Untuk pemasangan manual, unduhan biner, atau membangun dari sumber, lihat [user-docs/install.md](user-docs/en/install.md).

## Integrasi Pi

Setelah `pi install npm:@ygncode/pi-web@beta`, Anda mendapatkan:

| Perintah | Fungsinya |
|---------|--------------|
| `/web` | Buka sesi saat ini di browser Anda (sadar-SSH: melewati browser dan hanya menampilkan URL) |
| `/pi-web` | Tampilkan status, versi, atau path biner; mulai/hentikan/mulai ulang server; tampilkan atau atur token akses; perbarui (`/pi-web help` mencantumkan subperintahnya) |
| `/remote` | Tampilkan kode QR dan URL untuk akses jarak jauh melalui Tailscale |
| `/refresh` | Tarik pesan baru yang ditulis dari browser jarak jauh kembali ke sesi terminal |

**Pemberian judul otomatis** sesi sudah tertanam di pi-web sendiri dan diatur di halaman `/settings`. Fitur ini **aktif secara default** dan menamai sesi secara otomatis. Anda bisa memilih:

- **Kapan memberi judul** — sekali per sesi, atau pada setiap pesan baru (default).
- **Model pemberi judul** — secara default memakai **heuristik kata bawaan yang gratis dan instan (tanpa AI)**, atau pilih model (misalnya yang kecil/cepat) untuk judul yang lebih cerdas dan ditulis oleh model.

Paket ini juga memasang biner pi-web ke `~/.pi/agent/bin/pi-web` dan menyiapkan mulai-otomatis saat login.

## Mulai Otomatis Saat Login

Perintah `pi install npm:@ygncode/pi-web@beta` menyiapkan ini secara otomatis:

| OS | Mekanisme |
|----|-----------|
| macOS | launchd plist di `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | layanan pengguna systemd di `~/.config/systemd/user/pi-web.service` |
| Windows | entri Run-key `HKCU` yang menjalankan starter tersembunyi di `~/.config/pi-web/` |

Untuk menetapkan token bagi akses jarak jauh, buat `~/.config/pi-web/env`:

```
PI_WEB_TOKEN=your-token-here
```

Untuk detail lebih lanjut (penyiapan manual, port kustom, bind non-loopback), lihat [user-docs/install.md](user-docs/en/install.md).

## Pengembangan

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### Jalankan build Anda sendiri

Untuk menggunakan kode terbaru sebelum dirilis, jalankan build checkout ini sebagai pi-web utama Anda:

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

Ini menggunakan layanan, port, token, dan data yang sama dengan pemasangan normal, sehingga URL Tailscale Anda tetap berfungsi. Versinya ditampilkan sebagai build dev (misalnya `v0.0.1-beta.40-3-gabc1234`), dan pembaru di dalam aplikasi membiarkan build dev apa adanya. `make dev-install` pertama menyimpan biner rilis sebagai `~/.pi/agent/bin/pi-web.release`. `pi install npm:@ygncode/pi-web@beta` berikutnya (atau `/pi-web update`) mengembalikan biner rilis; jalankan `make dev-install` lagi untuk beralih kembali ke build Anda.
