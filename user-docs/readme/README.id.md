<h1 align="center">pi-web (Remote Control Your Pi)</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dt/@ygncode/pi-web?label=downloads&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md) · **Bahasa Indonesia** · [Bahasa Melayu](README.ms.md) · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

---
<div align="center">

Kendalikan agen coding [pi](https://pi.dev) Anda dari ponsel, tablet, atau laptop — di mana saja di jaringan Anda, atau dari jarak jauh melalui Tailscale.

Ini adalah PWA penuh, jadi Anda dapat memasangnya dan menggunakannya seperti aplikasi native di perangkat mana pun. Anggap saja ini sebagai ruang kerja AI pribadi Anda sendiri — seperti Cowork milik Claude, tetapi dengan model yang berbeda — mengobrol lintas model, menulis kode dari ponsel, atau mengubahnya menjadi [asisten pribadi](user-docs/en/personal-assistant.md) yang tinggal di mesin Anda.

Jadikan milik Anda: ganti tema dan font, serta gunakan dalam bahasa Anda sendiri — pi-web hadir dengan banyak bahasa dan Anda dapat menambahkan bahasa Anda sendiri. Fitur lainnya sedang dalam pengembangan, tetapi tidak akan menjadi gemuk: apa pun yang tidak Anda butuhkan dapat dimatikan di pengaturan.

</div>

> [!WARNING]
> pi-web saat ini masih dalam **beta**. Semua hal akan berubah dan rusak!

> [!TIP]
> Baru di sini? **[Baca panduan pengguna →](user-docs/en/README.md)** untuk tur lengkap fitur, langkah pemasangan, dan tips. ([Bahasa lainnya →](../README.md))

## Tangkapan Layar

<div align="center">
  <img src="../assets/pi-web-desktop-screenshot.png" alt="Desktop" width="90%" /><br />
  <em>Desktop</em>
  <br /><br />
  <img src="../assets/pi-web-mobile-screenshot.png" alt="Mobile" width="90%" /><br />
  <em>Mobile</em>
</div>

## Bagaimana Semuanya Terhubung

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
- Worker **pi --mode rpc** menangani chat yang dimulai dari browser — satu per sesi, dibersihkan setelah 10 menit menganggur.
- **fsnotify** memantau direktori sesi sehingga browser memuat ulang dalam hitungan milidetik setelah ada keluaran baru.
- **Tailscale Serve** mempublikasikan server localhost sebagai endpoint HTTPS di tailnet Anda.

## Pemasangan

```bash
pi install npm:@ygncode/pi-web@beta
```

Itu saja — perintah ini mengunduh binary yang cocok, menyiapkan auto‑start, dan mendaftarkan perintah `/web`, `/pi-web`, `/remote`, dan `/refresh`.

Setelah terpasang, buka `http://127.0.0.1:31415` di browser Anda. Dari pi, gunakan `/web` untuk membuka sesi saat ini di browser Anda secara instan. Jika Tailscale berjalan di mesin Anda, pi-web secara otomatis mempublikasikan endpoint HTTPS di tailnet Anda — gunakan `/remote` dari pi untuk mendapatkan kode QR dan URL untuk perangkat apa pun di tailnet Anda.

> **Akses jarak jauh macOS:** Pasang dan buka Tailscale secara interaktif, setujui permintaan administrator, lalu masuk. Setelah itu jalankan `/pi-web restart`, diikuti dengan `/remote`.

Untuk pemasangan manual, pengunduhan binary, atau membangun dari sumber, lihat [user-docs/install.md](user-docs/en/install.md).

## Integrasi Pi

Setelah `pi install npm:@ygncode/pi-web@beta`, Anda mendapatkan:

| Perintah | Fungsinya |
|---------|--------------|
| `/web` | Membuka sesi saat ini di browser Anda (sadar SSH: melewati browser dan hanya menampilkan URL) |
| `/pi-web` | Menampilkan status, versi, start/stop/restart server, atau memperbarui |
| `/remote` | Menampilkan kode QR dan URL untuk akses jarak jauh melalui Tailscale |
| `/refresh` | Menarik pesan baru yang ditulis dari browser jarak jauh kembali ke sesi terminal |

**Auto-titling** sesi sudah terpasang di pi-web itu sendiri dan dikonfigurasi di halaman `/settings`. Fitur ini **aktif secara bawaan** dan memberi nama sesi secara otomatis. Anda dapat memilih:

- **Kapan memberi judul** — sekali per sesi, atau pada setiap pesan baru (bawaan).
- **Model judul** — **heuristik kata bawaan (tanpa AI)** yang gratis dan instan secara bawaan, atau pilih model (mis. yang kecil/cepat) untuk judul yang lebih cerdas dan ditulis oleh model.

Paket ini juga memasang binary pi-web ke `~/.pi/agent/bin/pi-web` dan menyiapkan auto-start saat login.

## Auto-Start saat Login

Perintah `pi install npm:@ygncode/pi-web@beta` menyiapkan ini secara otomatis:

| OS | Mekanisme |
|----|-----------|
| macOS | launchd plist di `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | systemd user service di `~/.config/systemd/user/pi-web.service` |
| Windows | Entri Run-key `HKCU` yang meluncurkan starter tersembunyi di `~/.config/pi-web/` |

Untuk menetapkan token akses jarak jauh, buat `~/.config/pi-web/env`:

```
PI_WEB_TOKEN=your-token-here
```

Untuk detail lebih lanjut (penyiapan manual, port khusus, bind non-loopback), lihat [user-docs/install.md](user-docs/en/install.md).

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

Perintah ini menggunakan service, port, token, dan data yang sama dengan pemasangan normal, sehingga URL Tailscale Anda tetap berfungsi. Versinya ditampilkan sebagai build pengembangan (misalnya `v0.0.1-beta.40-3-gabc1234`), dan updater di dalam aplikasi tidak menyentuh build pengembangan. Perintah `make dev-install` pertama menyimpan binary rilis sebagai `~/.pi/agent/bin/pi-web.release`. Perintah `pi install npm:@ygncode/pi-web@beta` (atau `/pi-web update`) berikutnya akan mengembalikan binary rilis; jalankan `make dev-install` lagi untuk beralih kembali ke build Anda.
