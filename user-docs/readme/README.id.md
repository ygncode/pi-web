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

Ini adalah PWA penuh, jadi Anda dapat memasangnya dan menggunakannya seperti aplikasi native di perangkat apa pun. Anggap saja ini ruang kerja AI pribadi Anda — seperti Cowork milik Claude, tetapi dengan berbagai model — mengobrol dengan beragam model, menulis kode dari ponsel, atau mengubahnya menjadi [asisten pribadi](user-docs/en/personal-assistant.md) yang hidup di mesin Anda.

Jadikan milik Anda: ganti tema dan font, serta gunakan dalam bahasa Anda sendiri — pi-web hadir dengan banyak bahasa dan Anda dapat menambahkan bahasa sendiri. Lebih banyak fitur sedang disiapkan, tetapi pi-web tidak akan menjadi gemuk: apa pun yang tidak Anda perlukan dapat dimatikan di pengaturan.

</div>

> [!WARNING]
> pi-web saat ini masih dalam tahap **beta**. Akan ada hal yang berubah dan rusak!

> [!TIP]
> Baru di sini? **[Baca panduan pengguna →](user-docs/en/README.md)** untuk tur lengkap tentang fitur, langkah pemasangan, dan tips. ([Bahasa lain →](../README.md))

## Tangkapan Layar

<div align="center">
  <img src="../assets/pi-web-desktop-screenshot.png" alt="Desktop" width="90%" /><br />
  <em>Desktop</em>
  <br /><br />
  <img src="../assets/pi-web-mobile-screenshot.png" alt="Mobile" width="90%" /><br />
  <em>Seluler</em>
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

- **pi** menulis percakapan JSONL ke `~/.pi/agent/sessions/` selama bekerja.
- **pi-web** adalah server Go yang membaca file-file tersebut, merendernya di browser, dan mengalirkan pembaruan langsung melalui SSE.
- Worker **pi --mode rpc** menangani obrolan yang dimulai dari browser — satu per sesi, dihentikan setelah 10 menit tidak aktif.
- **fsnotify** memantau direktori sesi sehingga browser dimuat ulang dalam hitungan milidetik setelah ada output baru.
- **Tailscale Serve** memublikasikan server localhost sebagai endpoint HTTPS di tailnet Anda.

## Pemasangan

```bash
pi install npm:@ygncode/pi-web@beta
```

Itu saja — perintah ini mengunduh binary yang sesuai, menyiapkan mulai otomatis, dan mendaftarkan perintah `/web`, `/pi-web`, `/remote`, dan `/refresh`.

Setelah terpasang, buka `http://127.0.0.1:31415` di browser Anda. Dari pi, gunakan `/web` untuk langsung membuka sesi saat ini di browser. Jika Tailscale berjalan di mesin Anda, pi-web secara otomatis memublikasikan endpoint HTTPS di tailnet Anda — gunakan `/remote` dari pi untuk mendapatkan kode QR dan URL bagi perangkat apa pun di tailnet Anda.

> **Akses jarak jauh macOS:** Pasang dan buka Tailscale secara interaktif, setujui permintaan administrator, lalu masuk. Kemudian jalankan `/pi-web restart`, diikuti dengan `/remote`.

Untuk pemasangan manual, unduhan binary, atau membangun dari kode sumber, lihat [user-docs/install.md](user-docs/en/install.md).

## Beberapa Mesin

Satu pi-web juga dapat menggunakan sesi pi di mesin Anda yang lain melalui Tailscale: tambahkan mesin tersebut di **Settings → Machines**, lalu beralih antarmesin dari header. Lihat [cara menyiapkannya](user-docs/en/install.md#use-your-other-machines).

> [!WARNING]
> Siapa pun yang dapat menggunakan suatu pi-web dapat menjalankan perintah di setiap mesin yang ditambahkan ke dalamnya.

## Integrasi Pi

Setelah `pi install npm:@ygncode/pi-web@beta`, Anda mendapatkan:

| Perintah | Fungsinya |
|---------|--------------|
| `/web` | Membuka sesi saat ini di browser Anda (mengenali SSH: melewati browser dan hanya menampilkan URL) |
| `/pi-web` | Menampilkan status, versi, atau path binary; memulai/menghentikan/memulai ulang server; menampilkan atau mengatur token akses; memperbarui (`/pi-web help` menampilkan daftar subperintah) |
| `/remote` | Menampilkan kode QR dan URL untuk akses jarak jauh melalui Tailscale |
| `/refresh` | Menarik pesan baru yang ditulis dari browser jarak jauh kembali ke sesi terminal |

**Pemberian judul otomatis** untuk sesi sudah tertanam di pi-web dan dikonfigurasi di halaman `/settings`. Fitur ini **aktif secara default** dan menamai sesi secara otomatis. Anda dapat memilih:

- **Kapan memberi judul** — sekali per sesi, atau pada setiap pesan baru (default).
- **Model judul** — secara default menggunakan **heuristik kata bawaan (tanpa AI)** yang gratis dan instan, atau pilih sebuah model (misalnya yang kecil/cepat) untuk judul yang lebih cerdas dan ditulis oleh model.

Paket ini juga memasang binary pi-web ke `~/.pi/agent/bin/pi-web` dan menyiapkan mulai otomatis saat login.

## Mulai Otomatis Saat Login

Perintah `pi install npm:@ygncode/pi-web@beta` menyiapkannya secara otomatis:

| OS | Mekanisme |
|----|-----------|
| macOS | plist launchd di `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | layanan pengguna systemd di `~/.config/systemd/user/pi-web.service` |
| Windows | entri Run-key `HKCU` yang menjalankan starter tersembunyi di `~/.config/pi-web/` |

Untuk mengatur token bagi akses jarak jauh, buat `~/.config/pi-web/env`:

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

Untuk menggunakan kode terbaru sebelum dirilis, jalankan build dari checkout ini sebagai pi-web utama Anda:

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

Build ini menggunakan layanan, port, token, dan data yang sama dengan pemasangan normal, sehingga URL Tailscale Anda tetap berfungsi. Versinya ditampilkan sebagai build dev (misalnya `v0.0.1-beta.40-3-gabc1234`), dan pembaru dalam aplikasi tidak akan menyentuh build dev. `make dev-install` yang pertama menyimpan binary rilis sebagai `~/.pi/agent/bin/pi-web.release`. Menjalankan `pi install npm:@ygncode/pi-web@beta` (atau `/pi-web update`) di kemudian hari akan mengembalikan binary rilis; jalankan `make dev-install` lagi untuk kembali ke build Anda.
