# Instalasi & Penggunaan

## Fitur

### Kendali jarak jauh

- Lanjutkan sesi mana pun dari browser dengan lampiran teks atau gambar
- Arahkan respons yang sedang berjalan dengan pesan lanjutan, atau antrekan pesan untuk dikirim saat respons selesai
- Palet `/` untuk templat prompt dan skill, pelengkapan otomatis `@` untuk file dan folder di dalam proyek
- Mulai sesi yang benar-benar baru pada path proyek mana pun, langsung dari UI web
- Pergantian model dan pemilih tingkat thinking di dalam browser, per sesi
- Status worker per sesi (idle / berjalan / error) dengan pemulihan otomatis saat crash
- Beberapa sesi berjalan secara paralel — mulai pekerjaan di satu sesi, pantau sesi lain yang sedang streaming
- Jadwal yang menjalankan prompt berdasarkan timer (`/schedules`), setiap kali dijalankan dalam sesi baru
- Obrolan sampingan btw mengambang untuk pertanyaan singkat di samping sebuah sesi
- Tinjau git diff yang belum di-commit, beri komentar pada baris, dan kirim tinjauannya ke pi
- `PI_WEB_TOKEN` untuk eksposur LAN yang aman — secara default diwajibkan untuk setiap bind non-loopback eksplisit

### Membaca sesi

- Jelajahi sesi berdasarkan proyek, cari berdasarkan nama, dan navigasikan seluruh pohon pesan
- Ganti nama sesi, serta arsipkan atau hapus sesi maupun seluruh proyek, dari sidebar
- Judul sesi otomatis
- Tab Artifacts untuk file yang ditulis agen dan blok kode yang lebih besar; catatan dan anotasi di sidebar yang sama
- Pembaruan inkremental langsung saat pi masih berjalan (melalui fsnotify; latensi ~ms)
- Mode ikuti untuk memantau sesi aktif
- Tautan langsung ke masing-masing pesan
- Penggunaan token, biaya, dan model per sesi
- Notifikasi suara, browser, dan (melalui HTTPS) push saat respons siap
- Unduh sesi sebagai JSONL
- Perintah pi `/web`, `/remote`, `/refresh`, dan `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) untuk membuka sesi, QR jarak jauh, sinkronisasi sesi, serta mengelola server dan tokennya
- `/skill:pi-web` (`pi-web-ctl`) agar sebuah sesi dapat mengendalikan pi-web dengan bahasa alami: membuat, mengganti nama, dan mengirim pesan ke sesi, menambahkan proyek, serta mengelola jadwal, scratchpad proyek, dan pengaturan

## Persyaratan

- [Go](https://go.dev) 1.25+ (hanya untuk membangun dari kode sumber)
- `pi` di `PATH` Anda untuk obrolan/pergantian model di browser
- Opsional: `gh` untuk menampilkan dan membuka pull request
- Di Windows: pi memerlukan shell bash untuk alat shell-nya — [Git for Windows](https://git-scm.com/download/win) sudah cukup (lihat dokumentasi Windows milik pi)

## Instal

### Paket pi (direkomendasikan)

```bash
pi install npm:@ygncode/pi-web@beta
```

Satu perintah ini:
- Menginstal paket pi npm di bawah direktori paket pi
- Menjalankan skrip `postinstall` paket (`install.sh`, atau `install.ps1` di Windows)
- Mengunduh biner pi-web yang sesuai dengan versi paket dan platform Anda dari GitHub Releases
- Menginstalnya ke `~/.pi/agent/bin/pi-web` (`pi-web.exe` di Windows)
- Menyiapkan mulai otomatis saat login (launchd di macOS, systemd di Linux, peluncur Run-key di Windows)
- Mendaftarkan perintah pi `/web`, `/remote`, `/refresh`, dan `/pi-web` (jalankan `/pi-web help` untuk melihat subperintahnya, termasuk `token` dan `set-token`)

Pemberian judul sesi otomatis sudah tertanam di pi-web (bukan di ekstensi) dan dikonfigurasi di halaman `/settings`. Fitur ini aktif secara default: pi-web menamai sesi secara otomatis menggunakan heuristik kata bawaan yang gratis (tanpa AI), dan memperbarui judul pada setiap pesan baru. Anda dapat beralih ke pemberian judul sekali per sesi, dan/atau memilih model untuk menulis judul yang lebih cerdas sebagai pengganti heuristik.

Di Linux, mulai otomatis dikonfigurasi sebagai layanan systemd pengguna di `~/.config/systemd/user/pi-web.service`. Penginstal menulis ulang `ExecStart`-nya ke path biner yang sebenarnya terinstal. Jika Tailscale tersedia saat runtime, pi-web memublikasikan server localhost dengan HTTPS Tailscale Serve. Jika systemd pengguna tidak tersedia, jalankan secara manual dengan `~/.pi/agent/bin/pi-web -o`.

Untuk menginstal hanya bagi proyek tertentu (dibagikan dengan tim Anda melalui `.pi/settings.json`):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

Kemudian mulai ulang pi (atau jalankan `/reload`), dan gunakan `/web`, `/pi-web`, `/remote`, `/refresh`. Kelola token akses Anda dengan `/pi-web token` dan `/pi-web set-token`.

Jika npm berhenti dengan `ENOTEMPTY` saat mengganti nama `@ygncode/pi-web`, hapus direktori cadangan tersembunyi npm yang sudah usang dan instal ulang kanal beta:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### Instalasi cepat (tidak perlu alat build)

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Perintah ini mengunduh biner pi-web terbaru, menginstalnya ke `/usr/local/bin` (`~/.pi/agent/bin` di Windows), dan menyiapkan mulai otomatis saat login. Tidak memerlukan Go, Node, atau pi.

### Unduh biner

Biner siap pakai dilampirkan pada setiap [GitHub Release](https://github.com/ygncode/pi-web/releases).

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

### Bangun dari kode sumber

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build   # builds the Vite bundle, then embeds it into the Go binary

# optional: put it on PATH
cp pi-web ~/.pi/agent/bin/
```

Bundel frontend disematkan oleh `web/assets_embed.go`, sehingga `go build` memerlukan
`web/dist` sudah ada terlebih dahulu. `make build` melakukan kedua langkah secara berurutan; jika Anda membangun
secara manual, jalankan `npm --prefix web install && npm --prefix web run build` sebelum
`go build ./cmd/pi-web`.

### Mengembangkan berdampingan dengan instance terinstal

Biarkan instance yang terinstal berjalan di port `31415`, lalu jalankan checkout
kode sumber dalam mode pengembangan:

```bash
make dev
```

Buka `http://127.0.0.1:31416`. `make dev` menetapkan environment pengembangan
internal `PI_WEB_DEV=1`, sehingga checkout kode sumber berbagi sesi, pengaturan, dan
data SQLite dengan instance terinstal sambil tetap memiliki lock runtime dan file
status pengembangan yang terpisah. Instance biasa yang terinstal maupun yang dijalankan secara manual
tidak berubah dan mempertahankan perilaku instance tunggal semula.

Untuk mencegah pekerjaan otonom ganda, mode pengembangan tidak menjalankan
loop jadwal, pemroses antrean obrolan, pemberian judul otomatis, atau notifikasi push. Permintaan
langsung yang dibuat melalui UI pengembangan tetap berfungsi. Jangan mengendalikan
sesi obrolan yang sama dari kedua instance sekaligus; setiap proses memiliki pengelola
worker RPC sendiri.

`make dev` memerlukan [Air](https://github.com/air-verse/air) untuk hot reload Go:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` adalah mekanisme internal untuk lingkungan pengembangan, bukan mode
multi-instance produksi yang didukung.

## Hapus Instalasi

```bash
pi remove npm:@ygncode/pi-web@beta
```

Perintah ini menjalankan skrip `preuninstall` paket (`uninstall.sh`, atau `uninstall.ps1`
di Windows), yang menghentikan instance yang sedang berjalan dan menghapus:

- biner pi-web (`~/.pi/agent/bin/pi-web`, atau `/usr/local/bin/pi-web` untuk instalasi mandiri)
- file versi (`~/.pi/agent/pi-web-version`)
- file status runtime (`~/.pi/agent/pi-web/pi-web-state.json`)
- konfigurasi mulai otomatis (plist launchd di macOS, layanan pengguna systemd di Linux, entri Run-key + skrip peluncur di Windows)

Data Anda dipertahankan sehingga instalasi ulang di kemudian hari dapat melanjutkan dari posisi terakhir Anda:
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

Secara default, pi-web melakukan bind ke `127.0.0.1`. Jika Tailscale berjalan dengan MagicDNS **dan `PI_WEB_TOKEN` ditetapkan**, pi-web juga menjalankan `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` dan mencetak URL HTTPS tailnet. Tanpa token, pi-web tetap hanya di loopback dan melewati Tailscale Serve, sehingga peer tailnet tidak dapat menjangkau agen tanpa autentikasi. Setiap bind non-loopback eksplisit juga mengharuskan `PI_WEB_TOKEN` ditetapkan; gunakan `--insecure` untuk mengabaikannya saat pengujian lokal.

## Akses Jarak Jauh

Biarkan pi-web mendengarkan secara lokal, lalu gunakan URL HTTPS Tailscale yang dicetak dari ponsel atau laptop Anda di tailnet.

Di macOS, instal dan buka Tailscale secara interaktif, setujui permintaan administrator, lalu masuk. Kemudian jalankan `/pi-web restart`, diikuti dengan `/remote`.

Di Linux, izinkan pengguna Anda mengelola Tailscale sebelum menginstal/menjalankan pi-web, jika tidak `tailscale serve` mungkin memerlukan sudo dan mulai otomatis dapat gagal:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> Secara default, pi-web menolak melakukan bind ke alamat non-loopback kecuali `PI_WEB_TOKEN` ditetapkan — jika tidak, siapa pun yang dapat menjangkau alamat tersebut bisa melihat sesi dan mengirim instruksi ke pi. Untuk mengabaikan pengaman ini saat pengujian jaringan lokal, gunakan `--insecure`. **Jangan gunakan `--insecure` di Tailscale atau alamat apa pun yang dapat dijangkau dari luar mesin Anda.**
>
> Klien dapat mengirimkan token melalui header `Authorization: Bearer <token>`, header `X-Pi-Token`, atau sekali melalui `?token=<token>` (atau prompt login). Saat token diterima melalui query string, pi-web menetapkan cookie `pi_token` dan mengalihkan ke URL yang sama dengan token yang sudah dihapus, sehingga token tidak tertinggal di bilah alamat atau riwayat browser. Utamakan bentuk header untuk skrip dan otomatisasi.

## Gunakan Mesin Anda yang Lain

Satu pi-web dapat menampilkan dan melanjutkan sesi pi di mesin Anda yang lain, misalnya desktop dan server rumah. Anda membuka pi-web di satu mesin, dan pi-web itu terhubung ke mesin lainnya melalui Tailscale. Setiap mesin menyimpan sesi, repo, alat, dan login modelnya sendiri.

> **Keamanan:** siapa pun yang dapat menggunakan pi-web ini dapat menjalankan perintah di setiap mesin yang Anda tambahkan ke dalamnya. Hanya tambahkan mesin milik Anda, rahasiakan kedua token, dan tambahkan mesin ke pi-web yang Anda percayai sebesar kepercayaan Anda pada mesin-mesin itu sendiri. Akses bersifat satu arah: mesin yang Anda tambahkan tidak dapat menggunakan mesin ini.

**Di setiap mesin yang ingin Anda tambahkan:**

1. Instal pi dan login ke penyedia model.
2. Instal Tailscale dan bergabung ke tailnet yang sama.
3. Instal pi-web. Versinya harus memiliki **Settings → Machines**.
4. Temukan URL-nya dengan `/pi-web status` dan tokennya dengan `/pi-web token`, keduanya dari dalam pi. Gunakan URL `remote:`, dan jangan sertakan `?token=` beserta semua yang mengikutinya. Bentuknya akan seperti `https://machine.tailnet.ts.net:31415`.

**Di mesin tempat Anda membuka pi-web:**

1. Pastikan mesin ini juga memiliki token. pi-web menolak menambahkan mesin tanpa token. Jika `/pi-web token` tidak menampilkan token, tetapkan dengan `/pi-web set-token <token>`, lalu jalankan `/pi-web restart`. Memulai ulang akan menghentikan semua sesi yang sedang berjalan.
2. Buka **Settings → Machines** dan pilih **Add machine**.
3. Masukkan URL Tailscale dan token mesin lainnya, pilih **Test connection**, lalu simpan.

Header kini memiliki tombol mesin. Awalnya tombol ini berada pada **All machines**, yang menampilkan semuanya di satu tempat:

- Sidebar mencantumkan proyek dan sesi setiap mesin, dikelompokkan berdasarkan mesin.
- **Manage Projects** memiliki menu **Machine** untuk memilih mesin mana yang Anda ubah.
- Pencarian (`⌘K`) menemukan sesi di setiap mesin begitu Anda mengetik.

Bilah di bawah kotak pesan menunjukkan seberapa banyak CPU dan memori yang digunakan mesin sesi tersebut. Anda dapat mematikannya di **Settings → Session Display**.

Untuk melihat satu mesin saja, pilih mesin itu dari tombol di header. pi-web mengingat pilihan Anda di browser ini.

Setiap sesi tetap berjalan di mesinnya sendiri, dan kotak pesan menunjukkan mesin yang mana. File, git, catatan, model, dan server MCP sesi tersebut adalah milik mesin itu, begitu pula jadwal yang Anda buka dari sana. Tema, font, bahasa, dan suara Anda tetap sama di semua mesin. Anda dapat membuka sesi dari mesin yang berbeda di tab yang berbeda. Untuk membiarkan beberapa tab sesi terbuka sekaligus, gunakan URL HTTPS Tailscale: melalui `http://127.0.0.1`, tab ketiga bisa berhenti memuat.

| Status | Yang harus dilakukan |
|---|---|
| Ready | Tidak ada |
| Offline | Mesin lainnya tetap berfungsi. Periksa apakah mesin tersebut menyala, terhubung ke Tailscale, dan menjalankan pi-web |
| Token rejected | Tokennya telah berubah. Edit mesin tersebut dan masukkan token yang baru |
| Needs a pi-web update | Perbarui pi-web di mesin tersebut |
| pi has no usable model | Login ke penyedia model di pi pada mesin tersebut |

Menghapus mesin hanya mengeluarkannya dari daftar; sesi-sesinya tetap berada di tempatnya. Untuk mencabut akses, misalnya setelah kehilangan laptop, ubah `PI_WEB_TOKEN` di mesin-mesin yang telah ditambahkan ke laptop tersebut, lalu mulai ulang pi-web di masing-masing mesin.

Token yang Anda masukkan disimpan di `~/.pi/agent/pi-web/machines.json`, yang hanya dapat dibaca oleh pengguna Anda.

## Obrolan Browser

Buka halaman sesi dan gunakan komposer di bagian bawah untuk melanjutkan sesi yang sama persis.

- `Enter` mengirim, `Shift+Enter` menyisipkan baris baru
- Tempel gambar langsung ke komposer, atau pilih dengan tombol lampirkan
- Pemilih model dan pemilih tingkat thinking berada di toolbar komposer — perubahan langsung diterapkan pada worker pi yang mendasarinya
- Saat pi sedang bekerja, `Enter` mengantrekan pesan hingga proses berakhir dan `Ctrl+Enter` (atau `⌘Enter`) mengarahkan respons saat ini. Di ponsel, antrekan pesan lalu ketuk panah pada barisnya untuk mengarahkan. Tombol berhenti membatalkan proses
- Ketik `/` di awal pesan untuk templat prompt dan skill, atau `@` di mana saja untuk path file atau folder
- Setiap sesi aktif mendapatkan worker `pi --mode rpc` khususnya sendiri, sehingga sesi yang berbeda tidak saling memblokir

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
menjalankan `~/.config/pi-web/pi-web-start.vbs` saat login, yang memulai biner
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

Tidak ada pengawasan layanan di Windows: jika pi-web crash, pi-web tetap mati
hingga login berikutnya (launchd/systemd memulainya ulang secara otomatis di platform
lainnya).
