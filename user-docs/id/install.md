# Instalasi & Penggunaan

## Fitur

### Kendali jarak jauh

- Lanjutkan sesi mana pun dari browser dengan lampiran teks atau gambar
- Arahkan respons yang sedang berjalan dengan pesan lanjutan, atau antrekan pesan untuk dikirim setelah respons selesai
- Palet `/` untuk templat prompt dan skill, pelengkapan otomatis `@` untuk file dan folder dalam proyek
- Mulai sesi baru pada path proyek mana pun, langsung dari UI web
- Penggantian model dan pemilih tingkat thinking di browser, per sesi
- Status worker per sesi (idle / berjalan / error) dengan pemulihan otomatis saat crash
- Beberapa sesi berjalan secara paralel — mulai pekerjaan di satu sesi, pantau stream sesi lain
- Jadwal yang menjalankan prompt sesuai waktu yang ditentukan (`/schedules`), setiap kali dijalankan dalam sesi baru
- Obrolan sampingan btw mengambang untuk pertanyaan singkat di samping sebuah sesi
- Tinjau diff git yang belum di-commit, beri komentar pada baris, dan kirim tinjauannya ke pi
- `PI_WEB_TOKEN` untuk eksposur LAN yang aman — wajib secara default untuk setiap bind non-loopback yang eksplisit

### Membaca sesi

- Jelajahi sesi berdasarkan proyek, cari berdasarkan nama, dan navigasikan seluruh pohon pesan
- Ganti nama sesi, serta arsipkan atau hapus sesi maupun seluruh proyek, dari sidebar
- Judul sesi otomatis
- Tab Artifacts untuk file yang ditulis agen dan blok kode yang lebih besar; catatan dan anotasi di sidebar yang sama
- Pembaruan langsung secara inkremental selagi pi masih berjalan (melalui fsnotify; latensi ~ms)
- Mode ikuti untuk memantau sesi aktif
- Tautan langsung ke setiap pesan
- Penggunaan token, biaya, dan model per sesi
- Notifikasi suara, browser, dan push (melalui HTTPS) saat respons siap
- Unduh sesi sebagai JSONL
- Bagikan snapshot statis sebagai GitHub Gist rahasia
- Perintah pi `/web`, `/remote`, `/refresh`, dan `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) untuk membuka sesi, QR jarak jauh, sinkronisasi sesi, serta mengelola server dan tokennya
- `/skill:pi-web` (`pi-web-ctl`) agar sebuah sesi dapat mengendalikan pi-web dengan bahasa alami: membuat, mengganti nama, dan mengirim pesan ke sesi, menambahkan proyek, serta mengelola jadwal, scratchpad proyek, dan pengaturan

## Persyaratan

- [Go](https://go.dev) 1.25+ (hanya untuk build dari kode sumber)
- `pi` pada `PATH` Anda untuk obrolan/penggantian model di browser
- Opsional: `gh` untuk berbagi
- Di Windows: pi memerlukan shell bash untuk tool shell-nya — [Git for Windows](https://git-scm.com/download/win) sudah cukup (lihat dokumentasi Windows milik pi)

## Instalasi

### Paket pi (direkomendasikan)

```bash
pi install npm:@ygncode/pi-web@beta
```

Satu perintah ini:
- Menginstal paket pi npm di bawah direktori paket pi
- Menjalankan skrip `postinstall` paket (`install.sh`, atau `install.ps1` di Windows)
- Mengunduh binary pi-web yang sesuai dengan versi paket dan platform Anda dari GitHub Releases
- Menginstalnya ke `~/.pi/agent/bin/pi-web` (`pi-web.exe` di Windows)
- Menyiapkan mulai otomatis saat login (launchd di macOS, systemd di Linux, peluncur Run-key di Windows)
- Mendaftarkan perintah pi `/web`, `/remote`, `/refresh`, dan `/pi-web` (jalankan `/pi-web help` untuk melihat subperintahnya, termasuk `token` dan `set-token`)

Pemberian judul sesi otomatis sudah terpasang di dalam pi-web (bukan di ekstensi) dan dikonfigurasi di halaman `/settings`. Fitur ini aktif secara default: pi-web menamai sesi secara otomatis menggunakan heuristik kata bawaan yang gratis (tanpa AI), dan memperbarui judul pada setiap pesan baru. Anda dapat beralih ke pemberian judul sekali per sesi, dan/atau memilih model untuk menulis judul yang lebih cerdas sebagai pengganti heuristik tersebut.

Di Linux, mulai otomatis dikonfigurasi sebagai layanan systemd pengguna di `~/.config/systemd/user/pi-web.service`. Penginstal menulis ulang `ExecStart`-nya ke path binary yang sebenarnya terinstal. Jika Tailscale tersedia saat runtime, pi-web memublikasikan server localhost dengan HTTPS Tailscale Serve. Jika systemd pengguna tidak tersedia, jalankan secara manual dengan `~/.pi/agent/bin/pi-web -o`.

Untuk menginstal hanya pada proyek tertentu (dibagikan dengan tim Anda melalui `.pi/settings.json`):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

Kemudian mulai ulang pi (atau jalankan `/reload`), dan gunakan `/web`, `/pi-web`, `/remote`, `/refresh`. Kelola token akses Anda dengan `/pi-web token` dan `/pi-web set-token`.

Jika npm berhenti dengan `ENOTEMPTY` saat mengganti nama `@ygncode/pi-web`, hapus direktori cadangan tersembunyi npm yang sudah usang lalu instal ulang kanal beta:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### Instalasi cepat (tanpa alat build)

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Perintah ini mengunduh binary pi-web terbaru, menginstalnya ke `/usr/local/bin` (`~/.pi/agent/bin` di Windows), dan menyiapkan mulai otomatis saat login. Tidak memerlukan Go, Node, atau pi.

### Unduh binary

Binary siap pakai dilampirkan pada setiap [GitHub Release](https://github.com/ygncode/pi-web/releases).

```bash
# macOS (Apple Silicon)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-darwin-arm64
chmod +x pi-web

# macOS (Intel)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-darwin-amd64
chmod +x pi-web

# Linux (amd64)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-linux-amd64
chmod +x pi-web

# Linux (arm64)
curl -L -o pi-web https://github.com/ygncode/pi-web/releases/latest/download/pi-web-linux-arm64
chmod +x pi-web
```

```powershell
# Windows (x64)
irm -OutFile pi-web.exe https://github.com/ygncode/pi-web/releases/latest/download/pi-web-windows-amd64.exe

# Windows (ARM64)
irm -OutFile pi-web.exe https://github.com/ygncode/pi-web/releases/latest/download/pi-web-windows-arm64.exe
```

Kemudian pindahkan ke PATH Anda:

```bash
cp pi-web ~/.pi/agent/bin/
# or system-wide:
sudo cp pi-web /usr/local/bin/
```

### Build dari kode sumber

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build   # builds the Vite bundle, then embeds it into the Go binary

# optional: put it on PATH
cp pi-web ~/.pi/agent/bin/
```

Bundle frontend disematkan oleh `web/assets_embed.go`, sehingga `go build` mengharuskan
`web/dist` sudah ada terlebih dahulu. `make build` menjalankan kedua langkah secara berurutan; jika Anda melakukan build
secara manual, jalankan `npm --prefix web install && npm --prefix web run build` sebelum
`go build ./cmd/pi-web`.

### Mengembangkan berdampingan dengan instance yang terinstal

Biarkan instance yang terinstal tetap berjalan di port `31415`, lalu jalankan checkout
kode sumber dalam mode pengembangan:

```bash
make dev
```

Buka `http://127.0.0.1:31416`. `make dev` menyetel lingkungan pengembangan internal
`PI_WEB_DEV=1`, sehingga checkout kode sumber berbagi sesi, pengaturan, dan
data SQLite dengan instance yang terinstal, sambil tetap memakai lock runtime dan file state
pengembangan yang terpisah. Instance yang terinstal secara biasa maupun yang dijalankan manual
tidak berubah dan mempertahankan perilaku instance tunggal seperti semula.

Untuk mencegah pekerjaan otonom ganda, mode pengembangan tidak menjalankan
loop jadwal, pemroses antrean obrolan, pemberian judul otomatis, atau notifikasi push. Permintaan
langsung yang dibuat melalui UI pengembangan tetap berfungsi. Jangan mengendalikan sesi
obrolan yang sama dari kedua instance sekaligus; setiap proses memiliki pengelola worker RPC
sendiri.

`make dev` memerlukan [Air](https://github.com/air-verse/air) untuk hot reload Go:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` adalah mekanisme internal untuk pengembangan, bukan mode multi-instance
produksi yang didukung.

## Menghapus instalasi

```bash
pi remove npm:@ygncode/pi-web@beta
```

Perintah ini menjalankan skrip `preuninstall` paket (`uninstall.sh`, atau `uninstall.ps1`
di Windows), yang menghentikan instance yang sedang berjalan dan menghapus:

- binary pi-web (`~/.pi/agent/bin/pi-web`, atau `/usr/local/bin/pi-web` untuk instalasi mandiri)
- file versi (`~/.pi/agent/pi-web-version`)
- file state runtime (`~/.pi/agent/pi-web/pi-web-state.json`)
- konfigurasi mulai otomatis (plist launchd di macOS, layanan pengguna systemd di Linux, entri Run-key + skrip peluncur di Windows)

Data Anda dipertahankan sehingga instalasi ulang nanti dapat melanjutkan dari posisi terakhir Anda:
`~/.pi/agent/pi-web.sqlite`, file sesi Anda di bawah `~/.pi/agent/sessions/`,
dan `~/.config/pi-web/env` (termasuk `PI_WEB_TOKEN`). Hapus semuanya secara manual jika Anda ingin memulai dari awal.

## Penggunaan

```bash
# Start on the default port (31415)
pi-web

# Start and open a browser
pi-web -o

# Custom port
pi-web -p 8080

# Override bind host (loopback is unauthenticated by default)
pi-web --host 127.0.0.1

# Non-loopback bind requires a token — pi-web refuses to start otherwise
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web --host 192.168.1.50
```

Secara default, pi-web melakukan bind ke `127.0.0.1`. Jika Tailscale berjalan dengan MagicDNS **dan `PI_WEB_TOKEN` disetel**, pi-web juga menjalankan `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` dan menampilkan URL tailnet HTTPS. Tanpa token, pi-web tetap hanya di loopback dan melewati Tailscale Serve, sehingga peer tailnet tidak dapat menjangkau agen tanpa autentikasi. Setiap bind non-loopback yang eksplisit juga mengharuskan `PI_WEB_TOKEN` disetel; gunakan `--insecure` untuk mengabaikannya saat pengujian lokal.

## Akses Jarak Jauh

Biarkan pi-web mendengarkan secara lokal, lalu gunakan URL HTTPS Tailscale yang ditampilkan dari ponsel atau laptop Anda di tailnet.

Di macOS, instal dan buka Tailscale secara interaktif, setujui permintaan administrator, lalu masuk. Setelah itu jalankan `/pi-web restart`, diikuti dengan `/remote`.

Di Linux, izinkan pengguna Anda mengelola Tailscale sebelum menginstal/menjalankan pi-web; jika tidak, `tailscale serve` mungkin memerlukan sudo dan mulai otomatis bisa gagal:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> Secara default, pi-web menolak bind ke alamat non-loopback kecuali `PI_WEB_TOKEN` disetel — jika tidak, siapa pun yang dapat menjangkau alamat tersebut bisa melihat sesi dan mengirim instruksi ke pi. Untuk mengabaikan pengaman ini saat pengujian jaringan lokal, gunakan `--insecure`. **Jangan gunakan `--insecure` di Tailscale atau alamat apa pun yang dapat dijangkau dari luar mesin Anda.**
>
> Klien dapat mengirimkan token melalui header `Authorization: Bearer <token>`, header `X-Pi-Token`, atau sekali melalui `?token=<token>` (atau prompt login). Saat token diterima melalui query string, pi-web menyetel cookie `pi_token` dan mengalihkan ke URL yang sama dengan token yang sudah dihapus, sehingga token tidak tertinggal di bilah alamat atau riwayat browser. Utamakan bentuk header untuk skrip dan otomatisasi.

## Obrolan Browser

Buka halaman sesi dan gunakan composer di bagian bawah untuk melanjutkan sesi tersebut.

- `Enter` mengirim, `Shift+Enter` menyisipkan baris baru
- Tempel gambar langsung ke composer, atau pilih dengan tombol lampiran
- Pemilih model dan pemilih tingkat thinking berada di toolbar composer — perubahan langsung diterapkan pada worker pi yang mendasarinya
- Selagi pi bekerja, `Enter` mengantrekan pesan hingga proses selesai dan `Ctrl+Enter` (atau `⌘Enter`) mengarahkan respons saat ini. Di ponsel, antrekan pesan lalu ketuk panah pada barisnya untuk mengarahkan. Tombol berhenti membatalkan proses
- Ketik `/` di awal pesan untuk templat prompt dan skill, atau `@` di mana saja untuk path file atau folder
- Setiap sesi aktif mendapatkan worker `pi --mode rpc` khususnya sendiri, sehingga sesi yang berbeda tidak saling memblokir

## Berbagi Sesi

Buka menu tindakan sesi di halaman sesi dan pilih **Share** untuk membuat GitHub Gist rahasia.

Persyaratan:
- `gh` terinstal
- `gh auth login` telah diselesaikan

Berbagi akan menghasilkan:
- URL gist rahasia
- URL pratinjau di `https://pi.dev/session/#<gistId>`

Gist yang dibagikan adalah snapshot dan tidak diperbarui secara langsung.

## Mulai Otomatis saat Login

### macOS

```bash
cp init/com.pi-web.plist ~/Library/LaunchAgents/
launchctl load ~/Library/LaunchAgents/com.pi-web.plist
```

### Linux (systemd)

```bash
# Install the systemd user service
mkdir -p ~/.config/systemd/user
cp init/pi-web.service ~/.config/systemd/user/

# Optional: set your PI_WEB_TOKEN for non-loopback binds
# (or use /pi-web set-token <token> from inside pi)
mkdir -p ~/.config/pi-web
echo 'PI_WEB_TOKEN=your-token-here' > ~/.config/pi-web/env

# Enable and start
systemctl --user daemon-reload
systemctl --user enable --now pi-web.service

# Check status
systemctl --user status pi-web.service

# View logs
journalctl --user -u pi-web.service -f
```

> Agar layanan dimulai saat boot (sebelum login), gunakan layanan sistem sebagai gantinya:
> salin `init/pi-web.service` ke `/etc/systemd/system/` dan gunakan `sudo systemctl`.

### Windows

Penginstal mengonfigurasi ini secara otomatis, tanpa memerlukan hak admin: entri
`pi-web` di bawah `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`
menjalankan `~/.config/pi-web/pi-web-start.vbs` saat login, yang memulai binary
secara tersembunyi (tanpa jendela konsol) setelah memuat `~/.config/pi-web/env`
(`PI_WEB_TOKEN`, `PATH`, ...).

Untuk mengelolanya secara manual:

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Tidak ada pengawasan layanan di Windows: jika pi-web crash, ia tetap mati
hingga login berikutnya (launchd/systemd memulainya ulang secara otomatis di platform
lainnya).
