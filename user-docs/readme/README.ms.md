<h1 align="center">pi-web (Remote Control Your Pi)</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dt/@ygncode/pi-web?label=downloads&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · **Bahasa Melayu** · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

---
<div align="center">

Kawal ejen pengekodan [pi](https://pi.dev) anda daripada telefon, tablet, atau komputer riba — di mana-mana sahaja pada rangkaian anda, atau dari jauh melalui Tailscale.

Ia ialah PWA penuh, jadi anda boleh memasangnya dan menggunakannya seperti aplikasi asli pada mana-mana peranti. Anggaplah ia sebagai ruang kerja AI peribadi anda sendiri — seperti Cowork milik Claude, tetapi dengan model yang berbeza — bersembang merentas model, menulis kod daripada telefon anda, atau jadikannya [pembantu peribadi](user-docs/en/personal-assistant.md) yang tinggal pada mesin anda.

Jadikannya milik anda: tukar tema dan fon, dan gunakannya dalam bahasa anda sendiri — pi-web disertakan dengan pelbagai bahasa dan anda boleh menambah bahasa anda sendiri. Lebih banyak ciri sedang dalam perjalanan, tetapi ia tidak akan menjadi sarat: apa-apa yang anda tidak perlukan boleh dimatikan dalam tetapan.

</div>

> [!WARNING]
> pi-web kini dalam status **beta**. Perkara akan berubah dan rosak!

> [!TIP]
> Baru di sini? **[Baca panduan pengguna →](user-docs/en/README.md)** untuk lawatan penuh ciri, langkah pemasangan dan petua. ([Bahasa lain →](../README.md))

## Tangkapan Skrin

<div align="center">
  <img src="../assets/pi-web-desktop-screenshot.png" alt="Desktop" width="90%" /><br />
  <em>Desktop</em>
  <br /><br />
  <img src="../assets/pi-web-mobile-screenshot.png" alt="Mobile" width="90%" /><br />
  <em>Mudah alih</em>
</div>

## Bagaimana Ia Saling Berhubung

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

- **pi** menulis JSONL perbualan ke `~/.pi/agent/sessions/` semasa ia berfungsi.
- **pi-web** ialah pelayan Go yang membaca fail tersebut, memaparkannya dalam pelayar, dan menstrim kemas kini langsung melalui SSE.
- Pekerja **pi --mode rpc** mengendalikan perbualan yang dimulakan oleh pelayar — satu bagi setiap sesi, ditamatkan selepas 10 minit melahu.
- **fsnotify** memantau direktori sesi supaya pelayar memuat semula dalam masa milisaat selepas output baharu.
- **Tailscale Serve** menerbitkan pelayan localhost sebagai titik akhir HTTPS pada tailnet anda.

## Pemasangan

```bash
pi install npm:@ygncode/pi-web@beta
```

Itu sahaja — ia memuat turun binari yang sepadan, menyediakan auto-mula, dan mendaftarkan arahan `/web`, `/pi-web`, `/remote`, dan `/refresh`.

Setelah dipasang, buka `http://127.0.0.1:31415` dalam pelayar anda. Daripada pi, gunakan `/web` untuk membuka sesi semasa dalam pelayar anda serta-merta. Jika Tailscale berjalan pada mesin anda, pi-web menerbitkan titik akhir HTTPS secara automatik pada tailnet anda — gunakan `/remote` daripada pi untuk mendapatkan kod QR dan URL bagi mana-mana peranti pada tailnet anda.

> **Akses jauh macOS:** Pasang dan buka Tailscale secara interaktif, luluskan gesaan pentadbir, dan daftar masuk. Kemudian jalankan `/pi-web restart`, diikuti dengan `/remote`.

Untuk pemasangan manual, muat turun binari, atau membina daripada sumber, lihat [user-docs/install.md](user-docs/en/install.md).

## Integrasi Pi

Selepas `pi install npm:@ygncode/pi-web@beta`, anda mendapat:

| Arahan | Fungsinya |
|---------|--------------|
| `/web` | Buka sesi semasa dalam pelayar anda (peka SSH: langkau pelayar dan paparkan URL sahaja) |
| `/pi-web` | Paparkan status, versi, mula/henti/mula semula pelayan, atau kemas kini |
| `/remote` | Paparkan kod QR dan URL untuk akses jauh melalui Tailscale |
| `/refresh` | Tarik mesej baharu yang ditulis daripada pelayar jauh kembali ke dalam sesi terminal |

**Auto-tajuk** sesi dibina ke dalam pi-web itu sendiri dan dikonfigurasikan pada halaman `/settings`. Ia **dihidupkan secara lalai** dan menamakan sesi secara automatik. Anda boleh memilih:

- **Bila untuk menajuk** — sekali setiap sesi, atau pada setiap mesej baharu (lalai).
- **Model tajuk** — **heuristik perkataan terbina dalam yang percuma dan pantas (tanpa AI)** secara lalai, atau pilih model (cth. yang kecil/pantas) untuk tajuk yang lebih pintar dan ditulis oleh model.

Pakej ini juga memasang binari pi-web ke `~/.pi/agent/bin/pi-web` dan menyediakan auto-mula semasa log masuk.

## Auto-Mula semasa Log Masuk

Arahan `pi install npm:@ygncode/pi-web@beta` menyediakan ini secara automatik:

| OS | Mekanisme |
|----|-----------|
| macOS | plist launchd di `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | perkhidmatan pengguna systemd di `~/.config/systemd/user/pi-web.service` |
| Windows | Entri Run-key `HKCU` yang melancarkan pemula tersembunyi dalam `~/.config/pi-web/` |

Untuk menetapkan token untuk akses jauh, cipta `~/.config/pi-web/env`:

```
PI_WEB_TOKEN=your-token-here
```

Untuk butiran lanjut (persediaan manual, port tersuai, pengikatan bukan loopback), lihat [user-docs/install.md](user-docs/en/install.md).

## Pembangunan

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### Jalankan binaan anda sendiri

Untuk menggunakan kod terkini sebelum ia dikeluarkan, jalankan binaan daripada checkout ini sebagai pi-web utama anda:

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

Ia menggunakan perkhidmatan, port, token dan data yang sama seperti pemasangan biasa, jadi URL Tailscale anda terus berfungsi. Versi dipaparkan sebagai binaan dev (contohnya `v0.0.1-beta.40-3-gabc1234`), dan pengemas kini dalam aplikasi tidak menyentuh binaan dev. `make dev-install` yang pertama mengekalkan binari keluaran sebagai `~/.pi/agent/bin/pi-web.release`. `pi install npm:@ygncode/pi-web@beta` kemudiannya (atau `/pi-web update`) memasang semula binari keluaran; jalankan `make dev-install` sekali lagi untuk kembali kepada binaan anda.
