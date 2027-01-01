# Pasang pi-web

Satu baris perintah memasang apa yang belum ada: pi, pi-web, dan perintah-perintahnya di pi. Ia bertanya dulu sebelum memasang pi, dan installer bawaan pi bisa sekalian memasang Node.js.

Di macOS dan Linux, lewat terminal:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Di Windows, lewat PowerShell, bukan sebagai administrator:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Lalu buka `http://127.0.0.1:31415`. Kalau pi baru dipasang di komputer ini, ia perlu disiapkan dengan model satu kali: buka terminal baru, jalankan `pi`, ketik `/login`, lalu pilih penyedia.

- Kalau Linux yang masih baru belum punya `curl`, pasang itu dulu, misalnya dengan `sudo apt install curl`.
- Di Windows, ia juga menawarkan Git for Windows, yang dibutuhkan pi untuk perintah shell.
- **Di Windows, dengan beta.64,** installer bisa berakhir dengan pesan "is installed, but it does not answer yet" padahal pi-web sudah berjalan. Buka alamat di atas untuk memeriksanya. Rilis berikutnya memperbaiki ini.
- Kami sudah mencobanya di komputer uji yang masih bersih dengan Linux, macOS (Apple silicon), Windows Server 2025, dan Windows 11 di ARM. Kami belum mencoba Windows 10, atau Windows tanpa hak administrator.

### Lewat pi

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

npm 12 tidak menjalankan installer sebuah paket sebelum Anda menyetujuinya. Jadi pi menampilkan "Installed", padahal program pi-web belum ada. pi akan memberi tahu Anda saat dijalankan.

**Pembaruan:** mulai dari beta.49, tombol pembaruan dan `/pi-web update` tidak butuh langkah tambahan. Program lama masih tetap ada setelah

- pembaruan dari beta.48 atau yang lebih lama
- `pi update` atau `pi install`

Kalau begitu, jalankan pi lagi dan ketik `/pi-web install`. Ia bertanya dulu, karena ia memulai ulang pi-web dan menghentikan eksekusi yang dimulai pi-web.

Kalau `/pi-web install` tidak dikenali, berarti paket Anda beta.48 atau yang lebih lama. Perintah berikut memasang programnya:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Kalau Anda memasang dengan `-l`, gunakan folder `.pi/npm` milik proyek.

Kami baru mengujinya di Linux.

## Yang Anda butuhkan

- **[pi](https://pi.dev)**, versi 0.80.5 atau lebih baru, sudah login ke penyedia model. Baris perintah untuk komputer baru bisa memasangnya.
- **macOS, Linux, atau Windows**, dengan prosesor Intel/AMD atau ARM.
- **Di Windows**, shell bash untuk pi, misalnya dari [Git for Windows](https://git-scm.com/download/win).
- **Opsional:** [Tailscale](https://tailscale.com) untuk membuka pi-web di perangkat lain, dan GitHub CLI `gh` untuk melihat dan membuka pull request.

## Apa yang dilakukan perintah itu

Dengan npm 12, tiga poin pertama baru terjadi setelah [`/pi-web install`](#with-npm-12).

- Mengunduh program pi-web untuk komputer Anda ke `~/.pi/agent/bin`.
- Membuat token akses di `~/.config/pi-web/env`, kecuali Anda sudah punya.
- Menjalankan pi-web, dan menjalankannya lagi setiap kali Anda login.
- Menambahkan perintah `/web`, `/remote`, `/refresh`, dan `/pi-web` ke pi. Di pi yang sudah terbuka, jalankan `/reload` untuk mendapatkannya.

### Pasang untuk satu proyek

Dengan `-l`, pi mencatat paket itu di `.pi/settings.json` milik proyek saat ini, sehingga orang lain yang memakai proyek tersebut juga mendapatkannya:

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## Pasang tanpa paket pi

Sampai awal Januari 2027, baris perintah untuk komputer baru hanya memasang programnya: ke `/usr/local/bin`, atau `~/.pi/agent/bin` di Windows. Perintah-perintah di pi tidak ikut dipasang. Sekarang ia menaruh program di `~/.pi/agent/bin` dan menambahkan paket pi. Anda hanya mendapat programnya saja jika pi belum ada dan Anda tidak mengizinkannya memasang pi.

Kalau Anda punya pi-web di `/usr/local/bin`, [baris perintah yang sama](#install-pi-web) memperbaruinya di sana, tanpa perintah-perintah di pi. Untuk mendapatkannya, tunggu sampai tidak ada yang sedang berjalan, hapus programnya, lalu jalankan [baris perintah itu](#install-pi-web) lagi:

```bash
sudo rm -f /usr/local/bin/pi-web /usr/local/bin/pi-web-ctl ~/.pi/agent/bin/pi-web
```

Setelah itu pi-web dijalankan dari `~/.pi/agent/bin`. Sesi, pengaturan, dan token Anda tetap ada. Lakukan hal yang sama kalau Anda sudah menjalankan `pi install` sementara program lama masih ada: kalau tidak, akan ada dua program, dan baris perintah itu hanya memperbarui yang lama.

## Unduh programnya sendiri

Setiap [rilis di GitHub](https://github.com/ygncode/pi-web/releases) menyediakan file berikut:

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

`-o` membuka browser. pi-web yang dijalankan dengan cara ini tidak otomatis berjalan lagi saat login; lihat [Jalankan saat login](#start-at-login).

## Build dari kode sumber

Anda butuh [Go](https://go.dev) 1.26 atau lebih baru, dan Node.js.

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

Gunakan `make build`, jangan hanya `go build`: halaman web di-build lebih dulu lalu menjadi bagian dari program. Untuk menjalankan hasil build Anda sebagai pengganti yang terpasang, lihat [Jalankan build Anda sendiri](https://github.com/ygncode/pi-web#run-your-own-build).

## Perbarui

pi-web memeriksa versi baru setiap enam jam. Kalau ada, **Versi** di menu sesi (**⋯**) menampilkannya, dengan tombol untuk memperbarui dan memulai ulang. Di pi, `/pi-web update` melakukan hal yang sama, tetapi tanpa bertanya dulu.

**Dengan npm 12,** pembaruan dari beta.48 atau yang lebih lama membiarkan program lama tetap terpasang. [Yang harus dilakukan](#with-npm-12)

Cara ini berlaku untuk pi-web yang Anda pasang lewat pi. Kalau Anda memakai [skrip tanpa paket pi](#install-without-the-pi-package), jalankan skrip itu lagi. Kalau Anda mengunduh atau mem-build programnya sendiri, ulangi langkah tersebut.

Pembaruan memulai ulang pi-web. Ini menghentikan eksekusi yang dimulai pi-web dan mengakhiri [terminal](browser-terminal.md) yang terbuka, kecuali [di Linux, tempat keduanya tetap berjalan](#on-linux-sessions-go-on-while-pi-web-restarts). Sesinya sendiri tetap tersimpan. Program yang dijalankan pi di latar belakang juga bisa ikut berakhir. Sebelum Anda menekan tombolnya, jendela itu menyebutkan berapa eksekusi dan terminal yang ada, serta berapa pekerjaan latar belakang yang ia ketahui. Kalau sementara itu ada eksekusi atau terminal baru, pi-web tidak memulai ulang dan bertanya lagi.

Kalau Anda menjalankan pi-web secara manual di macOS atau Linux, ia bisa tetap mati setelah pembaruan sampai Anda menjalankannya lagi. Jendela itu akan memperingatkan Anda.

**Versi** selalu memperbarui pi-web yang Anda buka, juga saat Anda sedang melihat sesi di mesin lain. Kalau Anda punya beberapa mesin, perbarui semuanya dari **Pengaturan → Mesin**. [Cara kerjanya](machines.md#update-pi-web-on-your-machines) Komputer yang Anda hubungkan ke situs web piremotecontrol juga bisa [diperbarui dari sana](remote-access.md#update-pi-web-from-the-website).

### Di Linux, sesi tetap berjalan saat pi-web dimulai ulang

Mulai dari beta.64, jawaban, pemanggilan tool, dan perintah `!` yang sedang berjalan tetap berjalan saat pi-web dimulai ulang, diperbarui, atau crash, begitu juga pekerjaan latar belakang milik sebuah sesi. Setelahnya, halaman menampilkannya kembali. Ini membutuhkan pi-web yang berjalan sebagai layanan systemd, seperti yang disiapkan installer. [Terminal juga begitu](browser-terminal.md#on-linux-shells-go-on-while-pi-web-restarts).

- Pembaruan ke beta.64 itu sendiri masih menghentikan sesi yang sedang berjalan, karena pembaruan itu dilakukan oleh versi lama. Terminal yang Anda buka di beta.63 tetap berjalan.
- Jendela sebelum pembaruan hanya menyebutkan apa yang akan berakhir.
- `/pi-web stop` dan pencopotan pemasangan mengakhiri semuanya. Semuanya juga berakhir kalau pi-web tidak aktif selama 10 menit, dan saat komputer dimulai ulang.
- Sebelum memasang versi lama secara manual, ketik `/pi-web stop`. Kalau tidak, dua pi bisa mengerjakan satu sesi yang sama.

Di macOS, di Windows, dan pada pi-web yang Anda jalankan secara manual, semuanya berakhir bersama pi-web.

### Perbarui otomatis

pi-web memperbarui dirinya sendiri pada malam hari. Fitur ini **aktif** kecuali Anda mematikannya, untuk tiap komputer secara terpisah: **Pengaturan → Mesin → Perbarui otomatis**, atau `pi-web-ctl server auto-update off`. Sekali dimatikan, ia tetap mati.

**Anda diberi tahu sebelum pembaruan pertama.** Sebuah pemberitahuan di pi-web menyampaikannya satu kali, dengan tombol untuk mematikannya. Pembaruan pertama dilakukan paling cepat 24 jam setelah Anda melihatnya. Komputer yang pi-web-nya tidak pernah dibuka siapa pun tidak memperbarui dirinya sendiri.

Ia hanya memperbarui kalau semua syarat ini terpenuhi:

- Waktu di komputer itu antara pukul 02.00 dan 05.00, dan komputernya menyala.
- Selama 30 menit tidak ada yang berjalan: tidak ada sesi, terminal, atau pekerjaan latar belakang yang diketahui pi-web. Tidak ada juga [jadwal](schedules.md) yang akan segera jatuh tempo.
- Versi barunya sudah dirilis selama 12 jam. Kalau dalam waktu itu ternyata rusak, kami masih bisa menariknya.

Saat Anda membuka pi-web berikutnya, ia memberi tahu satu kali versi yang sekarang dipakai, atau apa yang gagal. Kalau versi baru tidak bisa berjalan, versi lama dikembalikan, dan pi-web tidak mencoba versi itu lagi dengan sendirinya. Kalau versi baru tidak bisa dipasang, misalnya karena tidak ada jaringan, pi-web mencobanya paling banyak pada tiga malam. Begitu juga kalau setiap kali ada sesuatu yang mulai berjalan di komputer itu.

Fitur ini tidak berfungsi di Windows, kalau Anda menjalankan pi-web secara manual, kalau pengaturan pi menahan pi-web di satu versi, atau kalau pi memakai package manager selain npm. Tombol pengalihnya akan menjelaskan alasannya.

## Jalankan saat login

Installer menyiapkan ini:

| Sistem | Cara menjalankannya |
|---|---|
| macOS | launchd, `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | layanan pengguna systemd, `~/.config/systemd/user/pi-web.service` |
| Windows | Sebuah entri di kunci Run pada registry, yang menjalankan pi-web tanpa jendela |

Di macOS dan Linux, ia juga berjalan lagi setelah crash. Di Windows tidak. Di ketiganya, sesi pi baru akan menjalankan pi-web kalau belum berjalan.

`/pi-web start`, `/pi-web stop`, dan `/pi-web restart` berfungsi di ketiganya. Setelah dihentikan, pi-web tetap mati sampai login berikutnya atau sampai Anda menjalankan pi lagi. Di Linux, Anda juga bisa memakai systemd:

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

Layanan pengguna di Linux berjalan saat Anda login. Supaya pi-web berjalan sejak boot, misalnya di server, izinkan layanan Anda berjalan tanpa login:

```bash
sudo loginctl enable-linger $USER
```

## Gunakan mesin Anda yang lain

Satu pi-web bisa menampilkan dan melanjutkan sesi pi di komputer Anda yang lain. Ini punya halaman sendiri: [Beberapa mesin](machines.md).

## Copot pemasangan

Ketik ini di pi, lewat terminal:

```text
/pi-web uninstall
```

Ia bertanya dulu. Lalu ia menghentikan pi-web, eksekusi yang dimulai pi-web, dan terminalnya yang terbuka, serta menghapus program, pengaturan jalan saat login, dan paket pi. Mulai ulang pi setelahnya, supaya perintah pi-web di pi juga hilang.

- Mulai dari beta.64, Anda juga bisa melakukannya di terminal pi-web. Terminal itu berakhir sebagai langkah terakhir. Dengan beta.63 di Linux, gunakan terminal lain: di terminal pi-web, pencopotan berhenti di tengah jalan.
- `pi remove` saja membiarkan pi-web tetap berjalan, karena npm tidak lagi menjalankan skrip uninstall milik paket.
- Kalau Anda memakai Tailscale, hapus juga alamatnya: `tailscale serve --https=31415 off`.
- Kalau Anda memakai [situs web piremotecontrol](remote-access.md#the-piremotecontrol-website), pencopotan menghapus kuncinya di komputer ini. Kalau pi-web lain di komputer ini mungkin memakai kunci tersebut, kuncinya tidak dihapus, dan uninstaller memberi tahu letaknya serta cara menghapusnya. Hapus juga komputer itu dari daftar di situs web, di **Pengaturan → Mesin**.

### Dengan beta.48 atau yang lebih lama

Versi-versi ini tidak punya `/pi-web uninstall`. Jalankan sendiri skrip uninstall-nya, lalu hapus paketnya.

macOS dan Linux:

```bash
PI_WEB_INSTALL_DIR=~/.pi/agent/bin bash ~/.pi/agent/npm/node_modules/@ygncode/pi-web/uninstall.sh
pi remove npm:@ygncode/pi-web@beta
```

Windows, lewat PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\.pi\agent\npm\node_modules\@ygncode\pi-web\uninstall.ps1"
pi remove npm:@ygncode/pi-web@beta
```

### Tanpa paket pi

Kalau Anda [memasang tanpa paket pi](#install-without-the-pi-package) di macOS atau Linux, jalankan ini:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/uninstall.sh | bash
```

### Data Anda

Data Anda tetap ada dalam semua kasus: sesi di `~/.pi/agent/sessions`, database `~/.pi/agent/pi-web.sqlite`, dan token di `~/.config/pi-web/env`. Hapus sendiri secara manual kalau Anda sudah tidak memerlukannya.
