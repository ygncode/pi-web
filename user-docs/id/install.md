# Instal pi-web

Satu baris perintah menginstal apa yang belum ada: pi, pi-web, dan perintah-perintah pi-web di dalam pi. Ia bertanya dulu sebelum menginstal pi, dan installer milik pi bisa sekalian memasang Node.js.

Di macOS dan Linux, lewat terminal:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Di Windows, lewat PowerShell, bukan sebagai administrator:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Lalu buka `http://127.0.0.1:31415`. Kalau pi baru pertama kali dipasang di komputer ini, ia perlu disiapkan dengan model satu kali: buka terminal baru, jalankan `pi`, ketik `/login`, lalu pilih penyedia.

- Kalau Linux yang baru dipasang belum punya `curl`, instal itu dulu, misalnya dengan `sudo apt install curl`.
- Di Windows, ia juga menawarkan Git for Windows, yang dibutuhkan pi untuk perintah shell.
- Kami sudah mencobanya di komputer uji yang masih bersih dengan Linux, macOS (Apple silicon), Windows Server 2025, dan Windows 11 di ARM. Kami belum mencoba Windows 10, atau Windows tanpa hak administrator.

### Dengan pi

Kalau Anda sudah punya pi, caranya sama di semua sistem:

```bash
pi install npm:@ygncode/pi-web@beta
```

Lalu buka `http://127.0.0.1:31415`, atau ketik `/web` di pi.

### Dengan npm 12

Cek versi Anda dengan `npm -v`. Dengan npm 12, `pi install` butuh satu langkah tambahan: jalankan pi di terminal dan ketik ini satu kali.

```text
/pi-web install
```

npm 12 tidak menjalankan installer sebuah paket sebelum Anda menyetujuinya. Jadi pi bilang "Installed", padahal program pi-web belum ada. pi akan memberi tahu Anda saat dijalankan.

**Pembaruan:** mulai beta.49, tombol pembaruan dan `/pi-web update` tidak butuh langkah tambahan. Program lama masih tetap terpasang setelah

- pembaruan dari beta.48 atau yang lebih lama
- `pi update` atau `pi install`

Kalau begitu, jalankan ulang pi dan ketik `/pi-web install`. Ia bertanya dulu, karena ia me-restart pi-web dan menghentikan eksekusi yang dimulai pi-web.

Kalau `/pi-web install` tidak dikenali, berarti paket Anda beta.48 atau yang lebih lama. Perintah berikut menginstal programnya:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Kalau Anda menginstal dengan `-l`, gunakan folder `.pi/npm` milik proyek.

Kami baru mengujinya di Linux.

## Yang Anda butuhkan

- **[pi](https://pi.dev)**, versi 0.80.5 atau lebih baru, yang sudah login ke penyedia model. Baris perintah untuk komputer baru bisa menginstalnya.
- **macOS, Linux, atau Windows**, dengan prosesor Intel/AMD atau ARM.
- **Di Windows**, shell bash untuk pi, misalnya dari [Git for Windows](https://git-scm.com/download/win).
- **Opsional:** [Tailscale](https://tailscale.com) untuk membuka pi-web di perangkat lain, dan GitHub CLI `gh` untuk melihat dan membuka pull request.

## Apa yang dilakukan perintah itu

Dengan npm 12, tiga poin pertama baru terjadi setelah [`/pi-web install`](#with-npm-12).

- Ia mengunduh program pi-web untuk komputer Anda ke `~/.pi/agent/bin`.
- Ia membuat token akses di `~/.config/pi-web/env`, kecuali Anda sudah punya.
- Ia menjalankan pi-web, dan menjalankannya lagi setiap kali Anda login.
- Ia menambahkan perintah `/web`, `/remote`, `/refresh`, dan `/pi-web` ke pi. Di pi yang sudah terbuka, jalankan `/reload` supaya perintah itu muncul.

### Instal untuk satu proyek

Dengan `-l`, pi mencatat paket itu di `.pi/settings.json` milik proyek saat ini, sehingga orang lain yang memakai proyek itu juga mendapatkannya:

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## Instal tanpa paket pi

Sampai awal Januari 2027, baris perintah untuk komputer baru hanya menginstal programnya: ke `/usr/local/bin`, atau `~/.pi/agent/bin` di Windows. Perintah-perintah di pi tidak disertakan. Sekarang ia menaruh program di `~/.pi/agent/bin` dan menambahkan paket pi. Anda hanya mendapat programnya saja kalau pi belum ada dan Anda tidak mengizinkannya menginstal pi.

Kalau pi-web Anda ada di `/usr/local/bin`, [baris perintah yang sama](#install-pi-web) akan memperbaruinya di sana, tanpa perintah-perintah di pi. Untuk mendapatkannya, tunggu sampai tidak ada yang sedang berjalan, hapus programnya, lalu jalankan [baris perintah itu](#install-pi-web) lagi:

```bash
sudo rm -f /usr/local/bin/pi-web /usr/local/bin/pi-web-ctl ~/.pi/agent/bin/pi-web
```

Setelah itu pi-web dijalankan dari `~/.pi/agent/bin`. Sesi, pengaturan, dan token Anda tetap ada. Lakukan hal yang sama kalau Anda sudah menjalankan `pi install` padahal program lama masih ada: kalau tidak, akan ada dua program, dan baris perintah itu hanya memperbarui yang lama.

## Unduh sendiri programnya

Setiap [rilis di GitHub](https://github.com/ygncode/pi-web/releases) berisi file-file ini:

| Komputer | File |
|---|---|
| Mac dengan Apple silicon | `pi-web-darwin-arm64` |
| Mac dengan Intel | `pi-web-darwin-amd64` |
| Linux, Intel atau AMD | `pi-web-linux-amd64` |
| Linux, ARM | `pi-web-linux-arm64` |
| Windows, Intel atau AMD | `pi-web-windows-amd64.exe` |
| Windows, ARM | `pi-web-windows-arm64.exe` |

Di macOS dan Linux, jadikan file itu bisa dieksekusi lalu jalankan:

```bash
chmod +x pi-web-linux-amd64
./pi-web-linux-amd64 -o
```

`-o` membuka browser. pi-web yang dijalankan dengan cara ini tidak otomatis jalan lagi saat login; lihat [Jalankan saat login](#start-at-login).

## Build dari source

Anda perlu [Go](https://go.dev) 1.26 atau lebih baru, dan Node.js.

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

Gunakan `make build`, jangan hanya `go build`: halaman web di-build lebih dulu lalu menjadi bagian dari program. Untuk menjalankan hasil build Anda sebagai pengganti yang terinstal, lihat [Run your own build](https://github.com/ygncode/pi-web#run-your-own-build).

## Update

pi-web mengecek versi baru setiap enam jam. Kalau ada, **Versi** di menu sesi (**⋯**) menampilkannya, lengkap dengan tombol untuk memperbarui dan me-restart. Di pi, `/pi-web update` melakukan hal yang sama, tetapi tanpa bertanya dulu.

**Dengan npm 12,** pembaruan dari beta.48 atau yang lebih lama membiarkan program lama tetap terpasang. [Yang harus dilakukan](#with-npm-12)

Cara ini berlaku untuk pi-web yang Anda instal lewat pi. Kalau Anda memakai [skrip tanpa paket pi](#install-without-the-pi-package), jalankan skrip itu lagi. Kalau Anda mengunduh atau mem-build programnya sendiri, ulangi langkah itu.

Pembaruan me-restart pi-web. Akibatnya, eksekusi yang dimulai pi-web terhenti dan [terminal](browser-terminal.md) yang terbuka diakhiri, kecuali [di Linux](#on-linux-sessions-go-on-while-pi-web-restarts) dan [di Mac](#on-a-mac-they-go-on-too), di mana keduanya bisa terus berjalan. Sesinya sendiri tetap tersimpan. Program yang dijalankan pi di latar belakang juga bisa berakhir. Sebelum Anda menekan tombolnya, jendela itu menyebutkan ada berapa eksekusi dan terminal, serta berapa pekerjaan latar belakang yang diketahuinya. Kalau sementara itu ada eksekusi atau terminal baru, pi-web tidak me-restart dan bertanya lagi.

Kalau Anda menjalankan pi-web secara manual di macOS atau Linux, pi-web bisa tetap mati setelah pembaruan sampai Anda menjalankannya lagi. Jendela itu akan memperingatkan Anda.

**Versi** selalu memperbarui pi-web yang Anda buka, juga saat Anda sedang melihat sesi di mesin lain. Kalau punya beberapa mesin, perbarui semuanya dari **Pengaturan → Mesin**. [Cara kerjanya](machines.md#update-pi-web-on-your-machines) Komputer yang Anda hubungkan ke situs web piremotecontrol juga bisa [diperbarui dari sana](remote-access.md#update-pi-web-from-the-website).

### Di Linux, sesi tetap berjalan saat pi-web restart

Mulai beta.64, jawaban, panggilan tool, dan perintah `!` yang sedang berjalan akan terus berjalan saat pi-web restart, diperbarui, atau crash, begitu juga pekerjaan latar belakang milik sesi. Setelahnya, halaman akan menampilkannya lagi. Syaratnya, pi-web harus berjalan sebagai layanan systemd, seperti yang disiapkan oleh installer. [Terminal juga begitu](browser-terminal.md#on-linux-shells-go-on-while-pi-web-restarts).

- Pembaruan ke beta.64 itu sendiri masih menghentikan sesi yang sedang berjalan, karena pembaruannya dikerjakan oleh versi lama. Terminal yang Anda buka di beta.63 tetap berjalan.
- Jendela sebelum pembaruan hanya menyebutkan apa yang akan berakhir.
- `/pi-web stop` dan uninstal mengakhiri semuanya. Semuanya juga berakhir kalau pi-web mati selama 10 menit, dan saat komputer restart.
- Sebelum menginstal versi lama secara manual, ketik `/pi-web stop`. Kalau tidak, dua pi bisa mengerjakan satu sesi yang sama.

Di Windows dan pada pi-web yang Anda jalankan secara manual, semuanya berakhir bersama pi-web.

### Di Mac, sesi dan terminal juga tetap berjalan

Mulai beta.65, sesi yang sedang berjalan dan terminal yang terbuka di Mac juga terus berjalan saat pi-web restart, diperbarui, atau crash. Poin di atas tentang 10 menit, `/pi-web stop`, uninstal, dan versi lama juga berlaku di sana.

- **Pembaruan ke beta.65 itu sendiri masih mengakhirinya satu kali.** Jendela itu menyebutkannya lebih dulu.
- **Tidak berlaku di beberapa folder:** di Desktop, Documents, Downloads, iCloud Drive, folder layanan cloud lain, dan di disk lain, semuanya berakhir bersama pi-web seperti sebelumnya. macOS melindungi folder-folder ini, dan izin yang Anda berikan kepada pi-web mungkin tidak berlaku bagi proses yang terus berjalan tanpa pi-web. Jendela sebelum pembaruan menyebutkan apa yang akan berakhir.
- Kalau sesi di folder lain membuka sesuatu di folder seperti itu setelah restart, macOS bisa menolaknya atau meminta izin kepada Anda.
- Kami belum mencoba Mac yang sleep sementara itu, atau Mac yang benar-benar meminta izin tersebut.

### Perbarui otomatis

pi-web memperbarui dirinya sendiri pada malam hari. Fitur ini **aktif** kecuali Anda mematikannya, dan diatur sendiri-sendiri untuk setiap komputer: **Pengaturan → Mesin → Perbarui otomatis**, atau `pi-web-ctl server auto-update off`. Sekali dimatikan, ia tetap mati.

**Anda diberi tahu sebelum pembaruan pertama.** Sebuah pemberitahuan di pi-web menyampaikannya satu kali, dengan tombol untuk mematikannya. Pembaruan pertama dilakukan paling cepat 24 jam setelah Anda melihat pemberitahuan itu. Komputer yang pi-web-nya tidak pernah dibuka siapa pun tidak memperbarui dirinya sendiri.

Pembaruan hanya dilakukan kalau semua syarat ini terpenuhi:

- Waktu di komputer itu antara pukul 02.00 dan 05.00, dan komputernya menyala.
- Selama 30 menit tidak ada yang berjalan: tidak ada sesi, terminal, atau pekerjaan latar belakang yang diketahui pi-web. Tidak ada juga [jadwal](schedules.md) yang akan segera tiba.
- Versi baru itu sudah dirilis selama 12 jam. Kalau dalam waktu itu ternyata rusak, kami masih bisa menariknya.

Saat Anda membuka pi-web berikutnya, ia memberi tahu satu kali versi apa yang sekarang terpasang, atau apa yang gagal. Kalau versi baru tidak mau jalan, versi lama dikembalikan, dan pi-web tidak mencoba versi itu lagi atas kemauannya sendiri. Kalau versi baru tidak bisa diinstal, misalnya karena tidak ada jaringan, pi-web mencobanya paling banyak selama tiga malam. Begitu juga kalau setiap kali dicoba ada sesuatu yang mulai berjalan di komputer itu.

Fitur ini tidak berfungsi di Windows, jika Anda menjalankan pi-web secara manual, jika pengaturan pi mengunci pi-web di satu versi, atau jika pi memakai package manager selain npm. Dalam kasus itu, sakelarnya menjelaskan alasannya.

## Jalankan saat login

Installer menyiapkannya:

| Sistem | Cara menjalankannya |
|---|---|
| macOS | launchd, `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | layanan pengguna systemd, `~/.config/systemd/user/pi-web.service` |
| Windows | Entri di kunci Run pada registry, yang menjalankan pi-web tanpa jendela |

Di macOS dan Linux, pi-web juga jalan lagi setelah crash. Di Windows tidak. Di ketiganya, sesi pi baru akan menjalankan pi-web kalau belum jalan.

`/pi-web start`, `/pi-web stop`, dan `/pi-web restart` berfungsi di ketiganya. Setelah dihentikan, pi-web tetap mati sampai login berikutnya atau sampai Anda menjalankan pi lagi. Di Linux, Anda juga bisa memakai systemd:

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

Layanan pengguna di Linux baru jalan saat Anda login. Supaya pi-web jalan sejak boot, misalnya di server, izinkan layanan Anda berjalan tanpa login:

```bash
sudo loginctl enable-linger $USER
```

## Gunakan mesin Anda yang lain

Satu pi-web bisa menampilkan dan melanjutkan sesi pi di komputer Anda yang lain. Ini dibahas di halaman tersendiri: [Beberapa mesin](machines.md).

## Uninstal

Ketik ini di pi, lewat terminal:

```text
/pi-web uninstall
```

Ia bertanya dulu. Setelah itu ia menghentikan pi-web, eksekusi yang dimulainya, dan terminal yang terbuka, lalu menghapus program, pengaturan jalan saat login, dan paket pi. Restart pi setelahnya, supaya perintah pi-web di pi juga hilang.

- Mulai beta.64, ini juga bisa dilakukan di terminal pi-web. Terminal itu berakhir sebagai langkah terakhir. Dengan beta.63 di Linux, gunakan terminal lain: di sana, uninstal berhenti di tengah jalan.
- `pi remove` saja membuat pi-web tetap berjalan, karena npm tidak lagi menjalankan skrip uninstal milik paket.
- Kalau Anda memakai Tailscale, hapus juga alamatnya: `tailscale serve --https=31415 off`.
- Kalau Anda memakai [situs web piremotecontrol](remote-access.md#the-piremotecontrol-website), uninstal menghapus kuncinya di komputer ini. Kalau ada pi-web lain di komputer ini yang mungkin memakai kunci tersebut, kuncinya tidak dihapus, dan uninstaller memberi tahu letaknya serta cara menghapusnya. Hapus juga komputer itu dari daftar di situs web, di **Pengaturan → Mesin**.

### Dengan beta.48 atau yang lebih lama

Versi-versi ini tidak punya `/pi-web uninstall`. Jalankan sendiri skrip uninstalnya, lalu hapus paketnya.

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

Kalau Anda [menginstal tanpa paket pi](#install-without-the-pi-package) di macOS atau Linux, jalankan ini:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/uninstall.sh | bash
```

### Data Anda

Data Anda tetap ada dalam semua kasus: sesi di `~/.pi/agent/sessions`, database `~/.pi/agent/pi-web.sqlite`, dan token di `~/.config/pi-web/env`. Hapus secara manual kalau Anda sudah tidak membutuhkannya.
