# Instal pi-web

Cara tercepat adalah lewat pi:

```bash
pi install npm:@ygncode/pi-web@beta
```

Lalu buka `http://127.0.0.1:31415`, atau ketik `/web` di pi.

### Dengan npm 12

Cek versi Anda dengan `npm -v`. Dengan npm 12, ada satu langkah tambahan: jalankan pi di terminal dan ketik ini sekali.

```text
/pi-web install
```

npm 12 tidak menjalankan installer sebuah paket sebelum Anda menyetujuinya. Jadi pi mengatakan "Installed", padahal program pi-web belum ada. pi akan memberi tahu Anda soal ini saat dijalankan.

**Pembaruan:** mulai dari beta.49, tombol pembaruan dan `/pi-web update` tidak memerlukan langkah tambahan. Program lama masih ada setelah

- pembaruan dari beta.48 atau yang lebih lama
- `pi update` atau `pi install`

Kalau begitu, jalankan pi lagi dan ketik `/pi-web install`. Perintah ini bertanya dulu, karena ia memulai ulang pi-web dan menghentikan eksekusi yang dimulai pi-web.

Jika `/pi-web install` tidak dikenal, berarti paket Anda beta.48 atau lebih lama. Perintah berikut menginstal programnya:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Jika Anda menginstal dengan `-l`, gunakan folder `.pi/npm` milik proyek.

Kami baru menguji ini di Linux.

## Yang Anda perlukan

- **[pi](https://pi.dev)**, versi 0.80.5 atau lebih baru, sudah login ke penyedia model.
- **macOS, Linux, atau Windows**, dengan prosesor Intel/AMD atau ARM.
- **Di Windows**, shell bash untuk pi, misalnya dari [Git for Windows](https://git-scm.com/download/win).
- **Opsional:** [Tailscale](https://tailscale.com) untuk membuka pi-web di perangkat lain, dan GitHub CLI `gh` untuk melihat dan membuka pull request.

## Apa yang dilakukan perintah itu

Dengan npm 12, tiga poin pertama baru terjadi setelah [`/pi-web install`](#with-npm-12).

- Mengunduh program pi-web untuk komputer Anda ke `~/.pi/agent/bin`.
- Membuat token akses di `~/.config/pi-web/env`, kecuali Anda sudah punya.
- Menjalankan pi-web, dan menjalankannya lagi setiap kali Anda login.
- Menambahkan perintah `/web`, `/remote`, `/refresh`, dan `/pi-web` ke pi. Di pi yang sudah terbuka, jalankan `/reload` untuk mendapatkannya.

### Instal untuk satu proyek

Dengan `-l`, pi mencatat paket di `.pi/settings.json` milik proyek saat ini, sehingga orang lain yang memakai proyek tersebut juga mendapatkannya:

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## Instal tanpa paket pi

Cara ini hanya menginstal program dan menjalankannya saat login. Perintah di dalam pi dan `pi-web-ctl` tidak disertakan.

macOS dan Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows, di PowerShell:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Program dipasang di `/usr/local/bin`, atau di `~/.pi/agent/bin` pada Windows.

## Unduh programnya sendiri

Setiap [rilis di GitHub](https://github.com/ygncode/pi-web/releases) memiliki file berikut:

| Komputer | File |
|---|---|
| Mac dengan Apple silicon | `pi-web-darwin-arm64` |
| Mac dengan Intel | `pi-web-darwin-amd64` |
| Linux, Intel atau AMD | `pi-web-linux-amd64` |
| Linux, ARM | `pi-web-linux-arm64` |
| Windows, Intel atau AMD | `pi-web-windows-amd64.exe` |
| Windows, ARM | `pi-web-windows-arm64.exe` |

Di macOS dan Linux, jadikan file tersebut bisa dieksekusi lalu jalankan:

```bash
chmod +x pi-web-linux-amd64
./pi-web-linux-amd64 -o
```

`-o` membuka browser. pi-web yang Anda jalankan dengan cara ini tidak berjalan lagi saat login; lihat [Jalankan saat login](#start-at-login).

## Build dari kode sumber

Anda memerlukan [Go](https://go.dev) 1.26 atau lebih baru, dan Node.js.

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

Gunakan `make build`, jangan hanya `go build`: halaman web di-build lebih dulu dan menjadi bagian dari program. Untuk menjalankan hasil build Anda sebagai pengganti yang sudah terinstal, lihat [Jalankan build Anda sendiri](https://github.com/ygncode/pi-web#run-your-own-build).

## Pembaruan

pi-web mencari versi baru setiap enam jam. Jika ada, **Versi** di menu sesi (**⋯**) menampilkannya, beserta tombol untuk memperbarui dan memulai ulang. Di pi, `/pi-web update` melakukan hal yang sama, tetapi tanpa bertanya dulu.

**Dengan npm 12,** pembaruan dari beta.48 atau yang lebih lama membiarkan program lama tetap terpasang. [Yang harus dilakukan](#with-npm-12)

Ini berlaku untuk pi-web yang Anda instal lewat pi. Jika Anda memakai [skrip tanpa paket pi](#install-without-the-pi-package), jalankan skrip itu lagi. Jika Anda mengunduh atau mem-build programnya sendiri, lakukan lagi langkah tersebut.

Pembaruan memulai ulang pi-web. Itu menghentikan eksekusi yang dimulai pi-web dan mengakhiri [terminal](browser-terminal.md) yang terbuka, kecuali [di Linux, di mana semuanya tetap berjalan](#on-linux-sessions-go-on-while-pi-web-restarts). Sesinya sendiri tetap tersimpan. Program yang dijalankan pi di latar belakang juga bisa ikut berhenti. Sebelum Anda menekan tombolnya, jendela yang muncul menyebutkan berapa eksekusi dan terminal yang ada, serta berapa tugas latar belakang yang diketahuinya. Jika sementara itu ada eksekusi atau terminal baru yang dimulai, pi-web tidak memulai ulang dan bertanya lagi.

Jika Anda menjalankan pi-web secara manual di macOS atau Linux, pi-web bisa tetap mati setelah pembaruan sampai Anda menjalankannya lagi. Jendela tersebut akan memperingatkan Anda.

**Versi** selalu memperbarui pi-web yang Anda buka, juga saat Anda sedang melihat sesi di mesin lain. Jika Anda punya beberapa mesin, perbarui semuanya dari **Pengaturan → Mesin**. [Cara kerjanya](machines.md#update-pi-web-on-your-machines) Komputer yang Anda hubungkan ke situs piremotecontrol juga bisa [diperbarui dari sana](remote-access.md#update-pi-web-from-the-website).

### Di Linux, sesi tetap berjalan saat pi-web dimulai ulang

Mulai dari beta.64, jawaban yang sedang dibuat, pemanggilan tool, dan perintah `!` tetap berjalan saat pi-web dimulai ulang, diperbarui, atau crash, begitu juga tugas latar belakang milik sesi. Halaman akan menampilkannya lagi setelahnya. Ini memerlukan pi-web yang berjalan sebagai layanan systemd, seperti yang disiapkan oleh installer. [Terminal juga begitu](browser-terminal.md#on-linux-shells-go-on-while-pi-web-restarts).

- Pembaruan ke beta.64 itu sendiri masih menghentikan sesi yang sedang berjalan, karena versi lamalah yang melakukannya. Terminal yang Anda buka di beta.63 tetap berjalan.
- Jendela sebelum pembaruan hanya menyebutkan apa yang akan berhenti.
- `/pi-web stop` dan uninstal mengakhiri semuanya. Semuanya juga berakhir jika pi-web tidak aktif selama 10 menit, dan saat komputer dimulai ulang.
- Sebelum Anda menginstal versi lama secara manual, ketik `/pi-web stop`. Jika tidak, dua pi bisa mengerjakan satu sesi.

Di macOS, di Windows, dan pada pi-web yang Anda jalankan secara manual, semuanya berakhir bersama pi-web.

### Perbarui otomatis

pi-web memperbarui dirinya sendiri pada malam hari. Fitur ini **aktif** kecuali Anda mematikannya, untuk tiap komputer secara terpisah: **Pengaturan → Mesin → Perbarui otomatis**, atau `pi-web-ctl server auto-update off`. Setelah dimatikan, fitur ini tetap mati.

**Anda diberi tahu sebelum pembaruan pertama.** Sebuah pemberitahuan di pi-web menyampaikannya sekali, dengan tombol untuk mematikannya. Pembaruan pertama terjadi paling cepat 24 jam setelah Anda melihatnya. Komputer yang pi-web-nya tidak pernah dibuka siapa pun tidak memperbarui dirinya.

Pembaruan hanya dilakukan jika semua syarat ini terpenuhi:

- Waktu di komputer tersebut antara pukul 02.00 dan 05.00, dan komputernya menyala.
- Selama 30 menit tidak ada yang berjalan: tidak ada sesi, terminal, atau tugas latar belakang yang diketahui pi-web. Tidak ada pula [jadwal](schedules.md) yang akan segera tiba.
- Versi baru sudah dirilis selama 12 jam. Jika dalam waktu itu ternyata rusak, kami masih bisa menariknya.

Saat Anda membuka pi-web berikutnya, pi-web memberi tahu sekali versi mana yang sekarang dipakai, atau apa yang salah. Jika versi baru tidak bisa berjalan, versi lama dikembalikan, dan pi-web tidak mencoba versi itu lagi dengan sendirinya. Jika versi baru tidak bisa diinstal, misalnya karena tidak ada jaringan, pi-web mencobanya paling banyak pada tiga malam. Begitu juga jika setiap kali ada sesuatu yang mulai berjalan di komputer.

Fitur ini tidak berfungsi di Windows, jika Anda menjalankan pi-web secara manual, jika pengaturan pi mengunci pi-web di satu versi, atau jika pi menggunakan package manager selain npm. Sakelarnya akan menjelaskan alasannya.

## Jalankan saat login

Installer menyiapkannya seperti ini:

| Sistem | Cara dijalankan |
|---|---|
| macOS | launchd, `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | layanan pengguna systemd, `~/.config/systemd/user/pi-web.service` |
| Windows | Sebuah entri di kunci Run pada registry, yang menjalankan pi-web tanpa jendela |

Di macOS dan Linux, pi-web juga dijalankan lagi setelah crash. Di Windows tidak. Di ketiganya, sesi pi yang baru akan menjalankan pi-web jika belum berjalan.

`/pi-web start`, `/pi-web stop`, dan `/pi-web restart` berfungsi di ketiganya. Setelah dihentikan, pi-web tetap mati sampai login berikutnya atau sampai Anda menjalankan pi lagi. Di Linux Anda juga bisa memakai systemd:

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

Layanan pengguna di Linux dijalankan saat Anda login. Agar pi-web berjalan sejak boot, misalnya di server, izinkan layanan Anda berjalan tanpa login:

```bash
sudo loginctl enable-linger $USER
```

## Gunakan mesin Anda yang lain

Satu pi-web bisa menampilkan dan melanjutkan sesi pi di komputer Anda yang lain. Ini dibahas di halaman tersendiri: [Beberapa mesin](machines.md).

## Uninstal

Ketik ini di pi, di terminal:

```text
/pi-web uninstall
```

Perintah ini bertanya dulu. Setelah itu ia menghentikan pi-web, eksekusi yang dimulai pi-web, dan terminalnya yang terbuka, lalu menghapus program, pengaturan jalan saat login, dan paket pi. Mulai ulang pi sesudahnya, agar perintah pi-web di dalamnya juga hilang.

- Mulai dari beta.64, Anda juga bisa melakukannya di terminal pi-web. Terminal itu berakhir sebagai langkah terakhir. Dengan beta.63 di Linux, gunakan terminal lain: di sana, uninstal berhenti di tengah jalan.
- `pi remove` saja membiarkan pi-web tetap berjalan, karena npm tidak lagi menjalankan skrip uninstal milik paket.
- Jika Anda memakai Tailscale, hapus juga alamatnya: `tailscale serve --https=31415 off`.
- Jika Anda memakai [situs piremotecontrol](remote-access.md#the-piremotecontrol-website), uninstal akan menghapus kuncinya di komputer ini. Jika ada pi-web lain di komputer ini yang mungkin memakai kunci itu, kuncinya dibiarkan, dan uninstaller memberi tahu letaknya serta cara menghapusnya. Keluarkan juga komputer ini dari daftar di situs tersebut, di **Pengaturan → Mesin**.

### Dengan beta.48 atau yang lebih lama

Versi-versi ini tidak memiliki `/pi-web uninstall`. Jalankan sendiri skrip uninstalnya, lalu hapus paketnya.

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

Data Anda tetap ada dalam semua kasus: sesi di `~/.pi/agent/sessions`, database `~/.pi/agent/pi-web.sqlite`, dan token di `~/.config/pi-web/env`. Hapus secara manual jika Anda sudah tidak menginginkannya.
