# Instalasi & Penggunaan

## Fitur

### Kendali jarak jauh

- Lanjutkan sesi apa pun dari browser dengan teks atau lampiran gambar
- Arahkan respons yang sedang berjalan dengan pesan lanjutan, atau antrekan pesan untuk dikirim saat respons selesai
- Palet `/` untuk templat prompt dan skill, pelengkapan otomatis `@` untuk file dan folder di proyek
- Mulai sesi baru untuk jalur proyek mana pun, langsung dari UI web
- Pergantian model di browser dan pemilih tingkat berpikir, per sesi
- Status worker per sesi (idle / running / error) dengan pemulihan otomatis saat crash
- Beberapa sesi berjalan paralel — mulai pekerjaan di satu sesi, tonton sesi lain mengalir
- Jadwal yang menjalankan prompt sesuai timer (`/schedules`), setiap eksekusi di sesi baru
- Obrolan samping btw mengambang untuk pertanyaan cepat di samping sesi
- Tinjau diff git yang belum di-commit, beri komentar pada baris, dan kirim tinjauan ke pi
- `PI_WEB_TOKEN` untuk paparan LAN yang aman — diwajibkan secara default untuk bind non-loopback eksplisit apa pun

### Membaca sesi

- Telusuri sesi berdasarkan proyek, cari berdasarkan nama, dan navigasi seluruh pohon pesan
- Ganti nama sesi, serta arsipkan atau hapus sesi atau seluruh proyek, dari sidebar
- Judul sesi otomatis
- Tab artefak untuk file yang ditulis agen dan blok kode yang lebih besar; catatan dan anotasi di sidebar yang sama
- Pembaruan inkremental langsung saat pi masih berjalan (via fsnotify; latensi ~ms)
- Mode ikuti untuk mengikuti sesi aktif
- Tautan langsung ke pesan individual
- Token, biaya, dan penggunaan model per sesi
- Notifikasi suara, browser, dan (melalui HTTPS) push saat respons siap
- Unduh sesi sebagai JSONL
- Bagikan snapshot statis sebagai GitHub Gist rahasia
- Perintah pi `/web`, `/remote`, `/refresh`, dan `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) untuk membuka sesi, QR jarak jauh, sinkronisasi sesi, dan mengelola server serta tokennya
- `/skill:pi-web` (`pi-web-ctl`) agar sesi dapat mengendalikan pi-web dalam bahasa alami: membuat, mengganti nama, dan mengirim pesan ke sesi, menambah proyek, serta mengelola jadwal, scratchpad proyek, dan pengaturan

## Persyaratan

- [Go](https://go.dev) 1.25+ (hanya untuk membangun dari sumber)
- `pi` di `PATH` Anda untuk obrolan browser/penggantian model
- Opsional: `gh` untuk berbagi
- Di Windows: pi memerlukan shell bash untuk alat shell-nya — [Git for Windows](https://git-scm.com/download/win) sudah cukup (lihat dokumentasi Windows pi)

## Instalasi

### Paket Pi (direkomendasikan)

```bash
pi install npm:@ygncode/pi-web@beta
```

Satu perintah ini:
- Memasang paket npm pi di direktori paket pi
- Menjalankan skrip `postinstall` paket (`install.sh`, atau `install.ps1` di Windows)
- Mengunduh biner pi-web yang cocok untuk versi paket dan platform Anda dari GitHub Releases
- Memasangnya ke `~/.pi/agent/bin/pi-web` (`pi-web.exe` di Windows)
- Menyiapkan mulai otomatis saat login (launchd di macOS, systemd di Linux, peluncur kunci Run di Windows)
- Mendaftarkan perintah pi `/web`, `/remote`, `/refresh`, dan `/pi-web` (jalankan `/pi-web help` untuk subperintahnya, termasuk `token` dan `set-token`)

Penjudulan otomatis sesi tertanam di pi-web (bukan ekstensi) dan dikonfigurasi di halaman `/settings`. Fitur ini aktif secara default: pi-web menamai sesi secara otomatis menggunakan heuristik kata bawaan gratis (tanpa AI), dengan penjudulan ulang pada setiap pesan baru. Anda dapat beralih ke penjudulan sekali per sesi, dan/atau memilih model untuk menulis judul yang lebih cerdas alih-alih heuristik.

Di Linux, mulai otomatis dikonfigurasi sebagai layanan systemd pengguna di `~/.config/systemd/user/pi-web.service`. Installer menulis ulang `ExecStart`-nya ke jalur biner terpasang yang sebenarnya. Jika Tailscale tersedia saat runtime, pi-web memublikasikan server localhost dengan Tailscale Serve HTTPS. Jika systemd pengguna tidak tersedia, jalankan secara manual dengan `~/.pi/agent/bin/pi-web -o`.

Untuk memasang hanya pada proyek tertentu (dibagikan dengan tim Anda melalui `.pi/settings.json`):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

Lalu mulai ulang pi (atau jalankan `/reload`), dan gunakan `/web`, `/pi-web`, `/remote`, `/refresh`. Kelola token akses Anda dengan `/pi-web token` dan `/pi-web set-token`.

Jika npm berhenti dengan `ENOTEMPTY` saat mengganti nama `@ygncode/pi-web`, hapus direktori cadangan tersembunyi npm yang usang dan pasang ulang kanal beta:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### Instalasi cepat (tanpa perlu alat build)

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Ini mengunduh biner pi-web terbaru, memasangnya ke `/usr/local/bin` (`~/.pi/agent/bin` di Windows), dan menyiapkan mulai otomatis saat login. Tidak memerlukan Go, Node, atau pi.

### Unduh biner

Biner yang telah dibangun dilampirkan ke setiap [GitHub Release](https://github.com/ygncode/pi-web/releases).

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

Lalu pindahkan ke PATH Anda:

```bash
cp pi-web ~/.pi/agent/bin/
# or system-wide:
sudo cp pi-web /usr/local/bin/
```

### Bangun dari sumber

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build   # builds the Vite bundle, then embeds it into the Go binary

# optional: put it on PATH
cp pi-web ~/.pi/agent/bin/
```

Bundel frontend disematkan oleh `web/assets_embed.go`, sehingga `go build` memerlukan `web/dist` ada terlebih dahulu. `make build` melakukan kedua langkah secara berurutan; jika Anda membangun secara manual, jalankan `npm --prefix web install && npm --prefix web run build` sebelum `go build ./cmd/pi-web`.

### Kembangkan berdampingan dengan instans terpasang

Biarkan instans terpasang berjalan di port `31415`, lalu mulai checkout sumber dalam mode pengembangan:

```bash
make dev
```

Buka `http://127.0.0.1:31416`. `make dev` menyetel lingkungan pengembangan internal `PI_WEB_DEV=1`, sehingga checkout sumber berbagi sesi, pengaturan, dan data SQLite dengan instans terpasang sambil mempertahankan kunci runtime pengembangan dan file status yang terpisah. Instans terpasang reguler dan yang diluncurkan secara manual tidak berubah dan mempertahankan perilaku satu instans yang asli.

Untuk mencegah pekerjaan otonom ganda, mode pengembangan tidak menjalankan loop jadwal, pemroses antrean obrolan, penjudulan otomatis, atau notifikasi push. Permintaan langsung yang dibuat melalui UI pengembangan tetap berfungsi. Jangan mengendalikan sesi obrolan yang sama dari kedua instans sekaligus; setiap proses memiliki manajer worker RPC sendiri.

`make dev` memerlukan [Air](https://github.com/air-verse/air) untuk hot reload Go:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` adalah perlengkapan harness pengembangan, bukan mode multi-instans produksi yang didukung.

## Copot pemasangan

```bash
pi remove npm:@ygncode/pi-web@beta
```

Ini menjalankan skrip `preuninstall` paket (`uninstall.sh`, atau `uninstall.ps1` di Windows), yang menghentikan instans yang berjalan dan menghapus:

- biner pi-web (`~/.pi/agent/bin/pi-web`, atau `/usr/local/bin/pi-web` untuk instalasi mandiri)
- file versi (`~/.pi/agent/pi-web-version`)
- file status runtime (`~/.pi/agent/pi-web/pi-web-state.json`)
- konfigurasi mulai otomatis (plist launchd di macOS, layanan pengguna systemd di Linux, entri kunci Run + skrip peluncur di Windows)

Data Anda dipertahankan sehingga pemasangan ulang nanti melanjutkan dari tempat Anda berhenti: `~/.pi/agent/pi-web.sqlite`, file sesi Anda di bawah `~/.pi/agent/sessions/`, dan `~/.config/pi-web/env` (termasuk `PI_WEB_TOKEN`). Hapus semuanya secara manual jika Anda menginginkan kondisi bersih.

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

Secara default, pi-web melakukan bind ke `127.0.0.1`. Jika Tailscale berjalan dengan MagicDNS **dan `PI_WEB_TOKEN` diset**, pi-web juga menjalankan `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` dan mencetak URL tailnet HTTPS. Tanpa token, pi-web tetap hanya loopback dan melewati Tailscale Serve, sehingga peer tailnet tidak dapat menjangkau agen tanpa autentikasi. Bind non-loopback eksplisit apa pun juga mengharuskan `PI_WEB_TOKEN` diset; berikan `--insecure` untuk menimpanya bagi pengujian lokal.

## Akses Jarak Jauh

Biarkan pi-web mendengarkan secara lokal, lalu gunakan URL Tailscale HTTPS yang dicetak dari ponsel atau laptop Anda di tailnet.

Di macOS, pasang dan buka Tailscale secara interaktif, setujui prompt administrator, lalu masuk. Setelah itu jalankan `/pi-web restart`, lalu `/remote`.

Di Linux, izinkan pengguna Anda mengelola Tailscale sebelum memasang/menjalankan pi-web, jika tidak `tailscale serve` mungkin memerlukan sudo dan mulai otomatis bisa gagal:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> Secara default, pi-web menolak bind ke alamat non-loopback kecuali `PI_WEB_TOKEN` diset — siapa pun yang dapat menjangkau alamat yang di-bind dapat melihat sesi dan mengirim instruksi ke pi. Untuk menimpa penjagaan ini bagi pengujian jaringan lokal, berikan `--insecure`. **Jangan gunakan `--insecure` di Tailscale atau alamat apa pun yang dapat dijangkau dari luar mesin Anda.**
>
> Klien dapat memberikan token melalui header `Authorization: Bearer <token>`, header `X-Pi-Token`, atau sekali melalui `?token=<token>` (atau prompt login). Saat token datang melalui string kueri, pi-web menyetel cookie `pi_token` dan mengalihkan ke URL yang sama dengan token dihapus, agar tidak tertinggal di bilah alamat atau riwayat browser. Utamakan bentuk header untuk skrip dan otomatisasi.

## Obrolan Browser

Buka halaman sesi dan gunakan komposer di bagian bawah untuk melanjutkan sesi tersebut secara persis.

- `Enter` mengirim, `Shift+Enter` menyisipkan baris baru
- Tempel gambar langsung ke komposer, atau pilih dengan tombol lampirkan
- Pemilih model dan pemilih tingkat berpikir ada di toolbar komposer — perubahan langsung berlaku ke worker pi yang mendasari
- Saat pi sedang bekerja, `Enter` mengarahkan respons saat ini; tombol Antrekan menahan pesan hingga proses selesai
- Ketik `/` di awal pesan untuk templat prompt dan skill, atau `@` di mana saja untuk jalur file atau folder
- Setiap sesi aktif memiliki worker `pi --mode rpc` khususnya sendiri, sehingga sesi yang berbeda tidak saling memblokir

## Berbagi Sesi

Buka menu tindakan sesi di halaman sesi dan pilih **Bagikan** untuk membuat GitHub Gist rahasia.

Persyaratan:
- `gh` terpasang
- `gh auth login` selesai

Berbagi mengembalikan:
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

> Agar layanan mulai saat boot (sebelum login), gunakan layanan sistem sebagai gantinya: salin `init/pi-web.service` ke `/etc/systemd/system/` dan gunakan `sudo systemctl`.

### Windows

Installer mengonfigurasi ini secara otomatis, tanpa memerlukan hak admin: entri `pi-web` di bawah `HKCU\Software\Microsoft\Windows\CurrentVersion\Run` meluncurkan `~/.config/pi-web/pi-web-start.vbs` saat login, yang memulai biner secara tersembunyi (tanpa jendela konsol) setelah memuat `~/.config/pi-web/env` (`PI_WEB_TOKEN`, `PATH`, ...).

Untuk mengelolanya secara manual:

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Tidak ada pengawasan layanan di Windows: jika pi-web crash, ia tetap mati hingga login berikutnya (launchd/systemd memulainya ulang secara otomatis di platform lain).
