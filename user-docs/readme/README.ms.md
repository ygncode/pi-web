<h1 align="center">pi-web</h1>

<div align="center">

[![GitHub stars](https://img.shields.io/github/stars/ygncode/pi-web?style=flat&logo=github&label=stars&cacheSeconds=86400)](https://github.com/ygncode/pi-web/stargazers)
[![npm downloads](https://img.shields.io/npm/dw/@ygncode/pi-web?label=downloads/wk&color=2ea043)](https://www.npmjs.com/package/@ygncode/pi-web)
[![license MIT](https://img.shields.io/npm/l/@ygncode/pi-web?label=license&color=0a7bbb)](../../LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-Join-26A5E4?logo=telegram&logoColor=white)](https://t.me/+NJvFOTTa0wNjNTc9)
![platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Windows-555)

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [中文](README.zh.md) · [日本語](README.ja.md) · [Bahasa Indonesia](README.id.md) · **Bahasa Melayu** · [Tiếng Việt](README.vi.md) · [ไทย](README.th.md) · [Filipino](README.fil.md) · [မြန်မာ](README.my.md) · [ភាសាខ្មែរ](README.km.md) · [ລາວ](README.lo.md)

</div>

pi-web ialah antara muka web untuk [pi](https://pi.dev), ejen pengekodan sumber terbuka. Ia berjalan pada komputer anda, di sebelah pi. Baca, sambung dan mulakan sesi pi anda dalam pelayar, pada telefon anda, atau pada komputer lain.

<a href="https://ygncode.github.io/pi-web/">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../assets/media/run-readme-light.webp" />
    <img src="../assets/media/run-readme-dark.webp" width="100%" alt="A message is sent in pi-web, and the steps of the answer appear one by one in a panel on the right" />
  </picture>
</a>

**[Laman web](https://ygncode.github.io/pi-web/)** · **[Dokumentasi](https://ygncode.github.io/pi-web/guide)** · **[Kumpulan Telegram](https://t.me/+NJvFOTTa0wNjNTc9)**

> [!WARNING]
> pi-web masih dalam **beta**. Perkara berubah, dan kadangkala rosak.

## Pemasangan

Pada macOS dan Linux, dalam terminal:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Pada Windows, dalam PowerShell:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Ia akan meminta untuk memasang [pi](https://pi.dev) jika belum ada. pi-web akan dimulakan, dan dimulakan semula pada setiap log masuk.

Jika anda sudah mempunyai pi, `pi install npm:@ygncode/pi-web@beta` melakukan perkara yang sama. **Dengan npm 12,** kemudian mulakan pi dan taip `/pi-web install` sekali. Semak dengan `npm -v`. [Sebabnya](../en/install.md#with-npm-12)

Buka `http://127.0.0.1:31415`, atau taip `/web` dalam pi. Ia berfungsi pada macOS, Linux dan Windows. [Cara pemasangan lain](../en/install.md)

**Pada telefon anda:** sambungkan kedua-dua peranti ke [Tailscale](https://tailscale.com), taip `/remote` dalam pi dan imbas kod tersebut. [Langkah demi langkah](../en/phone.md)

> [!CAUTION]
> Sesiapa yang boleh membuka pi-web anda boleh menjalankan arahan pada komputer anda. Secara lalai, hanya komputer itu sendiri yang boleh. [Baca tentang keselamatan](../en/security.md) sebelum anda mengubahnya.

## Apa yang dilakukannya

- **[Memaparkan jawapan dahulu.](../en/follow-work.md)** Setiap larian kerja ejen ialah satu baris. Bukanya untuk melihat setiap arahan, suntingan dan pemikiran.
- **[Berfungsi pada telefon anda.](../en/phone.md)** Tambahkannya ke skrin utama dan dapatkan pemberitahuan apabila pi selesai, pada mana-mana mesin anda.
- **[Membolehkan anda menukar arah.](../en/chat.md)** Beratur mesej seterusnya atau pandu ejen semasa pi bekerja. Tambah imej dan fail, atau jalankan arahan dengan `!`.
- **[Menyemak kod.](../en/review-changes.md)** Baca diff fail demi fail dan biarkan model menerangkannya. Komen pada baris, hantar semakan kepada pi, kemudian commit dan buka pull request. Baca fail lain dalam projek [di sebelah sembang](../en/follow-work.md#look-through-the-files-of-a-project).
- **[Mempunyai terminal.](../en/browser-terminal.md)** Buka shell dalam folder sesuatu sesi, juga pada telefon anda.
- **[Memaparkan aplikasi anda.](../en/preview.md)** Buka pelayan pembangunan pada komputer anda daripada mana-mana peranti anda.
- **[Menghubungkan komputer anda.](../en/machines.md)** Sesi daripada semua mesin anda dalam satu bar sisi.
- **[Membolehkan satu sesi mengurus sesi lain.](../en/manage-sessions.md)** Berikannya beberapa tugasan. Ia memulakan satu sesi untuk setiap tugasan, menyemak hasil kerja dan melaporkan kepada anda.
- **[Berjalan mengikut jadual.](../en/schedules.md)** Hantar prompt setiap pagi, atau mengikut ungkapan cron.
- **[Berkongsi sesi dengan terminal.](../en/terminal.md)** Mula di satu tempat, sambung di tempat lain.
- **[Menerima arahan daripada pi.](../en/pi-web-ctl.md)** "Start a session in ~/blog", "switch to dark mode": minta sahaja.
- **[Berpenampilan mengikut citarasa anda.](../en/customize.md)** Tema anda sendiri, fon, dan 14 bahasa.

## Tangkapan skrin

Sesetengah gambar adalah daripada versi terdahulu dan masih menunjukkan **Schedules** di bahagian atas halaman. Ia kini berada dalam menu sesi (**⋯**).

| Semua mesin dalam satu bar sisi | Fail yang dibuat oleh pi |
|---|---|
| ![Projek daripada dua mesin dalam satu bar sisi](../assets/media/machines-dark.webp) | ![Pratonton halaman HTML yang dibuat oleh pi](../assets/media/artifacts-light.webp) |

![Tiga jadual berserta larian seterusnya](../assets/media/schedules-light.webp)

![pi-web pada telefon: sembang, langkah-langkah sesuatu larian, dan senarai projek](../assets/pi-web-mobile-screenshot.png)

## Arahan dalam pi

| Arahan | Fungsinya |
|---|---|
| `/web` | Membuka sesi semasa dalam pelayar |
| `/remote` | Memaparkan kod untuk membukanya pada telefon anda |
| `/pi-web` | Memaparkan status. `/pi-web help` menyenaraikan subarahan: start, stop, restart, install, update, uninstall, token dan banyak lagi |
| `/refresh` | Memuatkan mesej daripada pelayar ke dalam sesi terminal |

## Cara ia berfungsi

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

- **pi** menulis setiap sesi ke dalam fail di `~/.pi/agent/sessions/`. pi-web membaca fail yang sama, jadi terminal dan pelayar memaparkan sesi yang sama.
- Bagi setiap sesi yang anda sembang dalam pelayar, pi-web memulakan proses **`pi --mode rpc`**. Proses yang melahu akan tamat selepas 10 minit.
- **Tailscale Serve** memberikan pi-web alamat HTTPS yang hanya boleh dibuka oleh peranti anda sendiri.

[Seni bina](../../docs/architecture/README.md) · [Konfigurasi](../en/configuration.md)

## Bantuan

Mulakan dengan [Penyelesaian masalah](../en/troubleshooting.md). Tanya dalam [kumpulan Telegram](https://t.me/+NJvFOTTa0wNjNTc9), atau [buka isu](https://github.com/ygncode/pi-web/issues).

Jika pi-web berguna kepada anda, satu bintang membantu orang lain menemuinya, dan [tajaan](https://github.com/sponsors/setkyar) atau [secawan kopi](https://buymeacoffee.com/setkyar) membantu memastikan ia diteruskan.

## Pembangunan

pi-web masih di peringkat awal. Sila [buka isu](../../CONTRIBUTING.md) sebelum anda menulis kod.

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

Ia menggunakan perkhidmatan, port, token dan data yang sama seperti pemasangan biasa, jadi URL Tailscale anda terus berfungsi. Versinya dipaparkan sebagai binaan dev (contohnya `v0.0.1-beta.40-3-gabc1234`), dan pengemas kini dalam aplikasi tidak akan mengusik binaan dev. `make dev-install` yang pertama menyimpan binari keluaran sebagai `~/.pi/agent/bin/pi-web.release`. `pi install npm:@ygncode/pi-web@beta` (atau `/pi-web update`) yang dijalankan kemudian akan meletakkan semula binari keluaran; jalankan `make dev-install` sekali lagi untuk beralih kembali kepada binaan anda.

## Lesen

[MIT](../../LICENSE). pi-web ialah projek komuniti dan tidak bergabung dengan pi.
