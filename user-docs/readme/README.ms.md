<h1 align="center">pi-web (Remote Control Your Pi)</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dt/@ygncode/pi-web?label=downloads&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · **Bahasa Melayu** · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

<div align="center">

Kendalikan agen pengekodan [pi](https://pi.dev) anda daripada telefon, tablet, atau komputer riba — di mana-mana sahaja dalam rangkaian anda, atau dari jauh melalui Tailscale.

Ia PWA penuh, jadi anda boleh memasangnya dan menggunakannya seperti aplikasi asli pada mana-mana peranti. Anggap ia sebagai ruang kerja AI peribadi anda sendiri — seperti Cowork daripada Claude, tetapi dengan model-model berbeza — berbual merentas model, mengekod daripada telefon anda, atau menjadikannya [pembantu peribadi](user-docs/en/personal-assistant.md) yang tinggal pada mesin anda.

Jadikan ia milik anda: tukar tema dan fon, dan gunakannya dalam bahasa anda sendiri — pi-web hadir dengan pelbagai bahasa dan anda boleh menambah bahasa anda sendiri. Lebih banyak ciri akan datang, tetapi ia tidak akan menjadi bengkak: apa-apa sahaja yang anda tidak perlukan boleh dimatikan dalam tetapan.

</div>

> [!WARNING]
> pi-web kini dalam **beta**. Perkara akan berubah dan rosak!

> [!TIP]
> Baharu di sini? **[Baca panduan pengguna →](user-docs/en/README.md)** untuk lawatan penuh ciri, langkah pemasangan, dan petua. ([Bahasa lain →](../README.md))

## Tangkapan Skrin

<div align="center">
  <img src="../assets/pi-web-desktop-screenshot.png" alt="Desktop" width="90%" /><br />
  <em>Komputer Riba</em>
  <br /><br />
  <img src="../assets/pi-web-mobile-screenshot.png" alt="Mobile" width="90%" /><br />
  <em>Mudah Alih</em>
</div>

## Bagaimana Ia Berfungsi Bersama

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
- **pi-web** ialah pelayan Go yang membaca fail-fail tersebut, memaparkannya dalam pelayar, dan menstrim kemas kini langsung melalui SSE.
- **pi --mode rpc** pekerja mengendalikan sembang yang dimulakan oleh pelayar — satu bagi setiap sesi, disapu selepas 10 minit melahu.
- **fsnotify** memantau direktori sesi supaya pelayar dimuat semula dalam beberapa milisaat selepas output baharu.
- **Tailscale Serve** menerbitkan pelayan localhost sebagai titik akhir HTTPS pada tailnet anda.

## Pemasangan

```bash
pi install npm:@ygncode/pi-web@beta
```

Itu sahaja — ia memuat turun binari yang sepadan, menyediakan mula automatik, dan mendaftarkan arahan `/web`, `/pi-web`, `/remote`, dan `/refresh`.

Sebaik sahaja dipasang, buka `http://127.0.0.1:31415` dalam pelayar anda. Daripada pi, gunakan `/web` untuk membuka sesi semasa dalam pelayar anda serta-merta. Jika Tailscale sedang berjalan pada mesin anda, pi-web secara automatik menerbitkan titik akhir HTTPS pada tailnet anda — gunakan `/remote` daripada pi untuk mendapatkan kod QR dan URL bagi mana-mana peranti pada tailnet anda.

> **Akses jauh macOS:** Pasang dan buka Tailscale secara interaktif, luluskan gesaan pentadbir, dan log masuk. Kemudian jalankan `/pi-web restart`, diikuti dengan `/remote`.

Untuk pemasangan manual, muat turun binari, atau bina daripada sumber, lihat [user-docs/install.md](user-docs/en/install.md).

## Integrasi Pi

Selepas `pi install npm:@ygncode/pi-web@beta`, anda mendapat:

| Arahan | Fungsinya |
|---------|--------------|
| `/web` | Buka sesi semasa dalam pelayar anda (peka SSH: langkau pelayar dan tunjukkan URL sahaja) |
| `/pi-web` | Tunjukkan status, versi, atau laluan binari; mula/henti/mulakan semula pelayan; tunjuk atau tetapkan token akses; kemas kini (`/pi-web help` menyenaraikan subarahan) |
| `/remote` | Tunjukkan kod QR dan URL untuk akses jauh melalui Tailscale |
| `/refresh` | Tarik mesej baharu yang ditulis daripada pelayar jauh kembali ke sesi terminal |

**Pemberian tajuk automatik** sesi dibina ke dalam pi-web sendiri dan dikonfigurasikan pada halaman `/settings`. Ia **dihidupkan secara lalai** dan menamakan sesi secara automatik. Anda boleh memilih:

- **Bila hendak memberi tajuk** — sekali bagi setiap sesi, atau pada setiap mesej baharu (lalai).
- **Model tajuk** — **heuristik perkataan terbina dalam (tanpa AI)** yang percuma dan serta-merta secara lalai, atau pilih model (contohnya yang kecil/pantas) untuk tajuk yang lebih pintar dan ditulis oleh model.

Pakej ini juga memasang binari pi-web ke `~/.pi/agent/bin/pi-web` dan menyediakan mula automatik semasa log masuk.

## Mula Automatik Semasa Log Masuk

Arahan `pi install npm:@ygncode/pi-web@beta` menyediakan ini secara automatik:

| OS | Mekanisme |
|----|-----------|
| macOS | fail plist launchd di `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | perkhidmatan pengguna systemd di `~/.config/systemd/user/pi-web.service` |
| Windows | entri kunci Run `HKCU` yang melancarkan pemula tersembunyi di `~/.config/pi-web/` |

Untuk menetapkan token bagi akses jauh, cipta `~/.config/pi-web/env`:

```
PI_WEB_TOKEN=your-token-here
```

Untuk butiran lanjut (persediaan manual, port tersuai, ikatan bukan loopback), lihat [user-docs/install.md](user-docs/en/install.md).

## Pembangunan

```bash
make setup   # install frontend deps and download Go modules
make check   # frontend test/build + Go test/vet
make build   # setup if needed, build frontend, then build ./pi-web
```

### Jalankan binaan anda sendiri

Untuk menggunakan kod terkini sebelum ia dikeluarkan, jalankan binaan checkout ini sebagai pi-web utama anda:

```bash
make dev-install     # build, swap it in for the installed binary, restart the pi-web service
make dev-status      # which binary is installed
make dev-uninstall   # put the release binary back and restart
```

Ia menggunakan perkhidmatan, port, token dan data yang sama seperti pemasangan biasa, jadi URL Tailscale anda terus berfungsi. Versi dipaparkan sebagai binaan pembangunan (contohnya `v0.0.1-beta.40-3-gabc1234`), dan pengemas kini dalam apl tidak mengusik binaan pembangunan. `make dev-install` pertama menyimpan binari keluaran sebagai `~/.pi/agent/bin/pi-web.release`. `pi install npm:@ygncode/pi-web@beta` kemudiannya (atau `/pi-web update`) meletakkan semula binari keluaran; jalankan `make dev-install` sekali lagi untuk bertukar kembali kepada binaan anda.
