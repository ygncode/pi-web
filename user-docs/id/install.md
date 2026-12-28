# Pasang pi-web

Cara tercepat adalah lewat pi:

```bash
pi install npm:@ygncode/pi-web@beta
```

Lalu buka `http://127.0.0.1:31415`, atau ketik `/web` di pi.

### Dengan npm 12

Periksa versi Anda dengan `npm -v`. Dengan npm 12, perlu satu langkah lagi: jalankan pi di terminal dan ketik ini satu kali.

```text
/pi-web install
```

npm 12 tidak menjalankan installer sebuah paket sampai Anda menyetujuinya. Jadi pi menampilkan "Installed", tetapi program pi-web masih belum ada. pi memberi tahu Anda soal ini saat dimulai.

**Pembaruan:** mulai dari beta.49, tombol pembaruan dan `/pi-web update` tidak memerlukan langkah tambahan. Program lama masih tertinggal setelah

- pembaruan dari beta.48 atau yang lebih lama
- `pi update` atau `pi install`

Lalu mulai pi lagi dan ketik `/pi-web install`. pi akan bertanya dulu, karena perintah ini memulai ulang pi-web dan menghentikan run yang dimulainya.

Jika `/pi-web install` tidak dikenali, paket Anda adalah beta.48 atau yang lebih lama. Perintah berikut memasang programnya:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Jika Anda memasang dengan `-l`, gunakan folder `.pi/npm` milik proyek.

Kami baru menguji ini di Linux saja.

## Yang Anda butuhkan

- **[pi](https://pi.dev)**, versi 0.80.5 atau lebih baru, yang sudah masuk ke penyedia model.
- **macOS, Linux, atau Windows**, dengan prosesor Intel/AMD atau ARM.
- **Di Windows**, shell bash untuk pi, misalnya dari [Git for Windows](https://git-scm.com/download/win).
- **Opsional:** [Tailscale](https://tailscale.com) untuk membuka pi-web di perangkat lain, dan GitHub CLI `gh` untuk melihat dan membuka pull request.

## Yang dilakukan perintah ini

Dengan npm 12, tiga poin pertama baru terjadi setelah [`/pi-web install`](#with-npm-12).

- Mengunduh program pi-web untuk komputer Anda ke `~/.pi/agent/bin`.
- Membuat token akses di `~/.config/pi-web/env`, kecuali Anda sudah punya.
- Memulai pi-web, dan memulainya lagi setiap kali Anda login.
- Menambahkan perintah `/web`, `/remote`, `/refresh`, dan `/pi-web` ke pi. Di pi yang sudah terbuka, jalankan `/reload` untuk mendapatkannya.

### Pasang untuk satu proyek

Dengan `-l`, pi mencatat paket ini di `.pi/settings.json` pada proyek saat ini, sehingga orang lain yang memakai proyek itu juga mendapatkannya:

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## Pasang tanpa paket pi

Cara ini hanya memasang programnya dan memulainya saat login. Perintah di pi dan `pi-web-ctl` tidak ikut terpasang.

macOS dan Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows, di PowerShell:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Program dipasang ke `/usr/local/bin`, atau ke `~/.pi/agent/bin` di Windows.

> pi-web membaca sesi yang ditulis oleh pi. Jika Anda belum pernah memakai pi di komputer ini, jalankan pi sekali dan kirim satu pesan. Sebelum itu, pi-web akan berhenti dengan pesan `sessions directory not found`.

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

Di macOS dan Linux, jadikan file itu dapat dieksekusi lalu jalankan:

```bash
chmod +x pi-web-linux-amd64
./pi-web-linux-amd64 -o
```

`-o` membuka browser. pi-web yang Anda mulai dengan cara ini tidak dimulai lagi saat login; lihat [Mulai saat login](#start-at-login).

## Bangun dari kode sumber

Anda memerlukan [Go](https://go.dev) 1.25 atau lebih baru, dan Node.js.

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

Gunakan `make build`, bukan `go build` saja: halaman web dibangun lebih dulu dan menjadi bagian dari program. Untuk menjalankan hasil build Anda sebagai ganti yang terpasang, lihat [Jalankan build Anda sendiri](https://github.com/ygncode/pi-web#run-your-own-build).

## Perbarui

pi-web memeriksa versi baru setiap enam jam. Jika ada, **Versi** di menu sesi (**⋯**) menampilkannya, beserta tombol untuk memperbarui dan memulai ulang. Di ponsel, gunakan **Pengaturan → Mesin**. Di pi, `/pi-web update` melakukan hal yang sama.

**Dengan npm 12,** pembaruan dari beta.48 atau yang lebih lama membiarkan program lama tetap di tempatnya. [Apa yang harus dilakukan](#with-npm-12)

Ini berlaku untuk pi-web yang Anda pasang lewat pi. Jika Anda memakai [skrip tanpa paket pi](#install-without-the-pi-package), jalankan skripnya lagi. Jika Anda mengunduh atau membangun programnya sendiri, lakukan itu lagi.

Pembaruan memulai ulang pi-web. Itu menghentikan run yang dimulai oleh pi-web; sesinya sendiri tetap tersimpan.

Jika punya beberapa mesin, perbarui semuanya dari **Pengaturan → Mesin**. [Cara kerjanya](machines.md#update-pi-web-on-your-machines)

## Mulai saat login

Installer mengatur ini:

| Sistem | Cara mulainya |
|---|---|
| macOS | launchd, `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | layanan pengguna systemd, `~/.config/systemd/user/pi-web.service` |
| Windows | Sebuah entri di Run key registry, yang memulai pi-web tanpa jendela |

Di macOS dan Linux, pi-web juga dimulai lagi setelah crash. Di Windows tidak. Di ketiganya, sesi pi baru akan memulai pi-web jika belum berjalan.

`/pi-web start`, `/pi-web stop`, dan `/pi-web restart` berfungsi di ketiganya. Setelah stop, pi-web tetap mati sampai login berikutnya atau sampai Anda memulai pi lagi. Di Linux Anda juga bisa memakai systemd:

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

Layanan pengguna Linux dimulai saat Anda login. Agar pi-web berjalan sejak boot, misalnya di server, izinkan layanan Anda berjalan tanpa login:

```bash
sudo loginctl enable-linger $USER
```

## Pakai mesin Anda yang lain

Satu pi-web dapat menampilkan dan melanjutkan sesi pi di komputer Anda yang lain. Topik ini punya halaman sendiri: [Beberapa mesin](machines.md).

## Copot pemasangan

Ketik ini di pi, di terminal:

```text
/pi-web uninstall
```

pi bertanya dulu. Lalu pi menghentikan pi-web dan run yang dimulainya, serta menghapus program, mulai-saat-login, dan paket pi. Mulai ulang pi sesudahnya, supaya perintah pi-web di dalamnya juga hilang.

- `pi remove` saja membiarkan pi-web tetap berjalan, karena npm tidak lagi menjalankan skrip uninstall milik paket.
- Jika Anda memakai Tailscale, hapus juga alamatnya: `tailscale serve --https=31415 off`.

### Dengan beta.48 atau yang lebih lama

Versi ini tidak punya `/pi-web uninstall`. Jalankan sendiri skrip uninstall-nya, lalu hapus paketnya.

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

Jika Anda [memasang tanpa paket pi](#install-without-the-pi-package) di macOS atau Linux, jalankan ini:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/uninstall.sh | bash
```

### Data Anda

Data Anda tetap ada dalam semua kasus: sesi di `~/.pi/agent/sessions`, database `~/.pi/agent/pi-web.sqlite`, dan token di `~/.config/pi-web/env`. Hapus sendiri secara manual jika Anda tidak lagi menginginkannya.
