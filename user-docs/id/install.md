# Instal pi-web

Cara tercepat adalah lewat pi:

```bash
pi install npm:@ygncode/pi-web@beta
```

Lalu buka `http://127.0.0.1:31415`, atau ketik `/web` di pi.

### Dengan npm 12

Periksa versi Anda dengan `npm -v`. Dengan npm 12, ada satu langkah tambahan: jalankan pi di terminal dan ketik ini satu kali.

```text
/pi-web install
```

npm 12 tidak menjalankan penginstal sebuah paket sebelum Anda menyetujuinya. Jadi pi menampilkan "Installed", padahal program pi-web belum ada. pi memberi tahu Anda soal ini saat dimulai.

**Pembaruan:** mulai beta.49, tombol pembaruan dan `/pi-web update` tidak memerlukan langkah tambahan. Program lama masih terpasang setelah

- pembaruan dari beta.48 atau yang lebih lama
- `pi update` atau `pi install`

Jika begitu, mulai ulang pi dan ketik `/pi-web install`. Perintah ini bertanya dulu, karena akan memulai ulang pi-web dan menghentikan eksekusi yang dimulai pi-web.

Jika `/pi-web install` tidak dikenali, paket Anda adalah beta.48 atau yang lebih lama. Perintah berikut menginstal programnya:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Jika Anda menginstal dengan `-l`, gunakan folder `.pi/npm` milik proyek.

Kami baru mengujinya di Linux.

## Yang Anda perlukan

- **[pi](https://pi.dev)**, versi 0.80.5 atau yang lebih baru, sudah login ke penyedia model.
- **macOS, Linux, atau Windows**, dengan prosesor Intel/AMD atau ARM.
- **Di Windows**, shell bash untuk pi, misalnya dari [Git for Windows](https://git-scm.com/download/win).
- **Opsional:** [Tailscale](https://tailscale.com) untuk membuka pi-web di perangkat lain, dan GitHub CLI `gh` untuk melihat dan membuka pull request.

## Yang dilakukan perintah ini

Dengan npm 12, tiga poin pertama baru terjadi setelah [`/pi-web install`](#with-npm-12).

- Mengunduh program pi-web untuk komputer Anda ke `~/.pi/agent/bin`.
- Membuat token akses di `~/.config/pi-web/env`, kecuali Anda sudah punya.
- Menjalankan pi-web, dan menjalankannya lagi setiap kali Anda login.
- Menambahkan perintah `/web`, `/remote`, `/refresh`, dan `/pi-web` ke pi. Di pi yang sudah terbuka, jalankan `/reload` untuk mendapatkannya.

### Instal untuk satu proyek

Dengan `-l`, pi mencatat paket ini di `.pi/settings.json` milik proyek saat ini, sehingga orang lain yang memakai proyek itu juga mendapatkannya:

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## Instal tanpa paket pi

Cara ini hanya menginstal programnya dan menjalankannya saat login. Perintah di pi dan `pi-web-ctl` tidak disertakan.

macOS dan Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows, di PowerShell:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Program dipasang di `/usr/local/bin`, atau di `~/.pi/agent/bin` pada Windows.

## Unduh sendiri programnya

Setiap [rilis di GitHub](https://github.com/ygncode/pi-web/releases) berisi file berikut:

| Komputer | File |
|---|---|
| Mac dengan Apple silicon | `pi-web-darwin-arm64` |
| Mac dengan Intel | `pi-web-darwin-amd64` |
| Linux, Intel atau AMD | `pi-web-linux-amd64` |
| Linux, ARM | `pi-web-linux-arm64` |
| Windows, Intel atau AMD | `pi-web-windows-amd64.exe` |
| Windows, ARM | `pi-web-windows-arm64.exe` |

Di macOS dan Linux, jadikan file itu dapat dieksekusi, lalu jalankan:

```bash
chmod +x pi-web-linux-amd64
./pi-web-linux-amd64 -o
```

`-o` membuka browser. pi-web yang Anda jalankan dengan cara ini tidak berjalan lagi secara otomatis saat login; lihat [Jalankan saat login](#start-at-login).

## Build dari kode sumber

Anda memerlukan [Go](https://go.dev) 1.26 atau yang lebih baru, dan Node.js.

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

Gunakan `make build`, bukan `go build` saja: halaman web di-build lebih dulu dan menjadi bagian dari program. Untuk menjalankan hasil build Anda sebagai pengganti program yang terinstal, lihat [Jalankan build Anda sendiri](https://github.com/ygncode/pi-web#run-your-own-build).

## Perbarui

pi-web memeriksa versi baru setiap enam jam. Jika ada, **Versi** di menu sesi (**⋯**) menampilkannya, beserta tombol untuk memperbarui dan memulai ulang. Di pi, `/pi-web update` melakukan hal yang sama, tetapi tidak bertanya dulu.

**Dengan npm 12,** pembaruan dari beta.48 atau yang lebih lama membiarkan program lama tetap terpasang. [Yang perlu dilakukan](#with-npm-12)

Ini berlaku untuk pi-web yang Anda instal lewat pi. Jika Anda memakai [skrip tanpa paket pi](#install-without-the-pi-package), jalankan lagi skripnya. Jika Anda mengunduh atau mem-build sendiri programnya, ulangi langkah itu.

Pembaruan memulai ulang pi-web. Akibatnya, eksekusi yang dimulai pi-web berhenti dan [terminal](browser-terminal.md) yang terbuka ditutup. Sesinya sendiri tetap tersimpan. Program yang dijalankan pi di latar belakang juga bisa ikut berhenti. Sebelum Anda menekan tombolnya, jendela itu menampilkan jumlah eksekusi dan terminal yang ada, serta jumlah tugas latar belakang yang diketahuinya. Jika sementara itu ada eksekusi atau terminal baru yang dimulai, pi-web tidak memulai ulang dan bertanya lagi.

Jika Anda menjalankan pi-web secara manual di macOS atau Linux, pi-web bisa tetap mati setelah pembaruan sampai Anda menjalankannya lagi. Jendela itu memperingatkan Anda.

**Versi** selalu memperbarui pi-web yang Anda buka, juga saat Anda melihat sesi di mesin lain. Jika Anda punya beberapa mesin, perbarui semuanya dari **Pengaturan → Mesin**. [Cara kerjanya](machines.md#update-pi-web-on-your-machines) Komputer yang Anda hubungkan ke situs web piremotecontrol juga bisa [diperbarui dari sana](remote-access.md#update-pi-web-from-the-website).

### Perbarui otomatis

pi-web juga bisa memperbarui dirinya sendiri pada malam hari. Fitur ini **nonaktif** sampai Anda mengaktifkannya, untuk setiap komputer secara terpisah: **Pengaturan → Mesin → Perbarui otomatis**, atau `pi-web-ctl server auto-update on`.

pi-web hanya memperbarui diri jika semua syarat ini terpenuhi:

- Waktu di komputer itu antara pukul 02.00 dan 05.00, dan komputernya menyala.
- Selama 30 menit tidak ada yang berjalan: tidak ada sesi, terminal, atau tugas latar belakang yang diketahui pi-web. Tidak ada pula [jadwal](schedules.md) yang akan segera berjalan.
- Versi baru sudah dirilis selama 12 jam. Jika dalam waktu itu ternyata rusak, kami masih bisa menariknya.

Saat Anda membuka pi-web berikutnya, pi-web memberi tahu satu kali versi yang kini terpasang, atau apa yang gagal. Jika versi baru tidak bisa berjalan, versi lama dikembalikan, dan pi-web tidak mencoba versi itu lagi dengan sendirinya. Jika versi itu tidak bisa diinstal, misalnya karena tidak ada jaringan, pi-web mencobanya paling banyak selama tiga malam. Begitu juga jika setiap kali ada sesuatu yang mulai berjalan di komputer itu.

Fitur ini tidak berfungsi di Windows, jika Anda menjalankan pi-web secara manual, jika pengaturan pi menahan pi-web di satu versi, atau jika pi memakai pengelola paket selain npm. Halaman itu akan menjelaskan alasannya.

## Jalankan saat login

Penginstal menyiapkannya untuk Anda:

| Sistem | Cara dijalankan |
|---|---|
| macOS | launchd, `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | Layanan pengguna systemd, `~/.config/systemd/user/pi-web.service` |
| Windows | Entri di kunci Run pada registry, yang menjalankan pi-web tanpa jendela |

Di macOS dan Linux, pi-web juga berjalan lagi setelah crash. Di Windows tidak. Di ketiganya, sesi pi baru menjalankan pi-web jika belum berjalan.

`/pi-web start`, `/pi-web stop`, dan `/pi-web restart` berfungsi di ketiganya. Setelah dihentikan, pi-web tetap mati sampai login berikutnya atau sampai Anda memulai pi lagi. Di Linux Anda juga bisa memakai systemd:

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

Layanan pengguna di Linux mulai berjalan saat Anda login. Agar pi-web berjalan sejak boot, misalnya di server, izinkan layanan Anda berjalan tanpa login:

```bash
sudo loginctl enable-linger $USER
```

## Gunakan mesin Anda yang lain

Satu pi-web bisa menampilkan dan melanjutkan sesi pi di komputer Anda yang lain. Penjelasannya ada di halaman tersendiri: [Beberapa mesin](machines.md).

## Hapus instalasi

Ketik ini di pi, di terminal:

```text
/pi-web uninstall
```

Perintah ini bertanya dulu. Setelah itu, perintah ini menghentikan pi-web dan eksekusi yang dimulainya, lalu menghapus program, pengaturan untuk berjalan saat login, dan paket pi. Mulai ulang pi sesudahnya agar perintah pi-web di dalamnya juga hilang.

- `pi remove` saja membuat pi-web tetap berjalan, karena npm tidak lagi menjalankan skrip penghapusan instalasi milik paket.
- Jika Anda memakai Tailscale, hapus juga alamatnya: `tailscale serve --https=31415 off`.
- Jika Anda memakai [situs web piremotecontrol](remote-access.md#the-piremotecontrol-website), penghapusan instalasi juga menghapus kuncinya di komputer ini. Jika pi-web lain di komputer ini mungkin memakai kunci itu, kuncinya dibiarkan, dan program penghapus memberi tahu lokasinya serta cara menghapusnya. Hapus juga komputer ini di situs web tersebut, di **Pengaturan → Mesin**.

### Dengan beta.48 atau yang lebih lama

Versi-versi ini tidak punya `/pi-web uninstall`. Jalankan sendiri skrip penghapusan instalasinya, lalu hapus paketnya.

macOS dan Linux:

```bash
PI_WEB_INSTALL_DIR=~/.pi/agent/bin bash ~/.pi/agent/npm/node_modules/@ygncode/pi-web/uninstall.sh
pi remove npm:@ygncode/pi-web@beta
```

Windows, di PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\.pi\agent\npm\node_modules\@ygncode\pi-web\uninstall.ps1"
pi remove npm:@ygncode/pi-web@beta
```

### Tanpa paket pi

Jika Anda [menginstal tanpa paket pi](#install-without-the-pi-package) di macOS atau Linux, jalankan ini:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/uninstall.sh | bash
```

### Data Anda

Apa pun caranya, data Anda tetap ada: sesi di `~/.pi/agent/sessions`, database `~/.pi/agent/pi-web.sqlite`, dan token di `~/.config/pi-web/env`. Hapus semuanya secara manual jika Anda tidak menginginkannya lagi.
