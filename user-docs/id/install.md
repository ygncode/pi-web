# Instalasi & Penggunaan

## Fitur

### Kendali jarak jauh

- Lanjutkan sesi apa pun dari browser dengan lampiran teks atau gambar
- Arahkan respons yang sedang berjalan dengan pesan lanjutan, atau antrekan pesan untuk dikirim saat respons selesai
- Palet `/` untuk templat prompt dan skill, pelengkapan otomatis `@` untuk file dan folder di dalam proyek
- Mulai sesi yang benar-benar baru pada path proyek mana pun, langsung dari UI web
- Pergantian model dan pemilih tingkat pemikiran di dalam browser, per sesi
- Status worker per sesi (idle / berjalan / error) dengan pemulihan otomatis saat crash
- Beberapa sesi berjalan secara paralel — mulai pekerjaan di satu sesi, pantau sesi lain yang sedang streaming
- Jadwal yang menjalankan prompt berdasarkan timer (`/schedules`), setiap eksekusi dalam sesi baru
- Obrolan sampingan btw mengambang untuk pertanyaan singkat di samping sesi
- Tinjau git diff yang belum di-commit, beri komentar pada baris, dan kirim hasil tinjauan ke pi
- `PI_WEB_TOKEN` untuk ekspos LAN yang aman — wajib secara default untuk setiap bind non-loopback yang eksplisit

### Membaca sesi

- Telusuri sesi berdasarkan proyek, cari berdasarkan nama, dan jelajahi seluruh pohon pesan
- Ganti nama sesi, serta arsipkan atau hapus sesi atau seluruh proyek, dari sidebar
- Judul sesi otomatis
- Tab artefak untuk file yang ditulis agen dan blok kode yang lebih besar; catatan dan anotasi di sidebar yang sama
- Pembaruan inkremental secara langsung selagi pi masih berjalan (melalui fsnotify; latensi ~ms)
- Mode ikuti untuk memantau bagian akhir sesi aktif
- Tautan langsung ke pesan tertentu
- Penggunaan token, biaya, dan model per sesi
- Notifikasi suara, browser, dan (melalui HTTPS) push saat respons sudah siap
- Unduh sesi sebagai JSONL
- Perintah pi `/web`, `/remote`, `/refresh`, dan `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) untuk membuka sesi, QR jarak jauh, sinkronisasi sesi, serta mengelola server dan tokennya
- `/skill:pi-web` (`pi-web-ctl`) agar sebuah sesi dapat mengendalikan pi-web dengan bahasa alami: membuat, mengganti nama, dan mengirim pesan ke sesi, menambahkan proyek, serta mengelola jadwal, scratchpad proyek, dan pengaturan

## Persyaratan

- [Go](https://go.dev) 1.25+ (hanya untuk membangun dari kode sumber)
- `pi` di `PATH` Anda untuk chat browser/pergantian model
- Opsional: `gh` untuk menampilkan dan membuka pull request
- Di Windows: pi memerlukan shell bash untuk alat shell-nya — [Git for Windows](https://git-scm.com/download/win) sudah cukup (lihat dokumentasi Windows pi)

## Instalasi

### Paket Pi (disarankan)

```bash
pi install npm:@ygncode/pi-web@beta
```

Satu perintah ini akan:
- Menginstal paket pi npm di bawah direktori paket pi
- Menjalankan skrip `postinstall` paket (`install.sh`, atau `install.ps1` di Windows)
- Mengunduh biner pi-web yang sesuai dengan versi paket dan platform Anda dari GitHub Releases
- Menginstalnya ke `~/.pi/agent/bin/pi-web` (`pi-web.exe` di Windows)
- Menyiapkan mulai otomatis saat login (launchd di macOS, systemd di Linux, peluncur Run-key di Windows)
- Mendaftarkan perintah pi `/web`, `/remote`, `/refresh`, dan `/pi-web` (jalankan `/pi-web help` untuk melihat subperintahnya, termasuk `token` dan `set-token`)

Pemberian judul sesi otomatis sudah tertanam di pi-web (bukan di ekstensi) dan dikonfigurasi di halaman `/settings`. Fitur ini aktif secara default: pi-web memberi nama sesi secara otomatis menggunakan heuristik kata bawaan yang gratis (tanpa AI), dan memperbarui judul pada setiap pesan baru. Anda dapat beralih ke pemberian judul sekali per sesi, dan/atau memilih model untuk menulis judul yang lebih cerdas sebagai pengganti heuristik.

Di Linux, mulai otomatis dikonfigurasi sebagai layanan systemd pengguna di `~/.config/systemd/user/pi-web.service`. Penginstal menulis ulang `ExecStart`-nya ke path biner yang sebenarnya terinstal. Jika Tailscale tersedia saat runtime, pi-web memublikasikan server localhost dengan HTTPS Tailscale Serve. Jika systemd pengguna tidak tersedia, jalankan secara manual dengan `~/.pi/agent/bin/pi-web -o`.

Untuk menginstal hanya pada proyek tertentu (dibagikan ke tim Anda melalui `.pi/settings.json`):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

Lalu mulai ulang pi (atau jalankan `/reload`), dan gunakan `/web`, `/pi-web`, `/remote`, `/refresh`. Kelola token akses Anda dengan `/pi-web token` dan `/pi-web set-token`.

Jika npm berhenti dengan `ENOTEMPTY` saat mengganti nama `@ygncode/pi-web`, hapus direktori cadangan tersembunyi npm yang sudah usang lalu instal ulang kanal beta:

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

Lalu pindahkan ke PATH Anda:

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

Bundel frontend ditanamkan oleh `web/assets_embed.go`, sehingga `go build` memerlukan
`web/dist` sudah ada terlebih dahulu. `make build` menjalankan kedua langkah secara berurutan; jika Anda membangun
secara manual, jalankan `npm --prefix web install && npm --prefix web run build` sebelum
`go build ./cmd/pi-web`.

### Mengembangkan berdampingan dengan instance yang terinstal

Biarkan instance yang terinstal berjalan di port `31415`, lalu jalankan checkout
kode sumber dalam mode pengembangan:

```bash
make dev
```

Buka `http://127.0.0.1:31416`. `make dev` menetapkan lingkungan pengembangan
internal `PI_WEB_DEV=1`, sehingga checkout kode sumber berbagi sesi, pengaturan, dan
data SQLite dengan instance yang terinstal, sambil tetap memiliki kunci runtime
dan file status pengembangan yang terpisah. Instance biasa yang terinstal maupun yang dijalankan secara manual
tidak berubah dan tetap mempertahankan perilaku instance tunggal seperti semula.

Untuk mencegah pekerjaan otonom ganda, mode pengembangan tidak menjalankan
loop jadwal, penguras antrean chat, pemberian judul otomatis, atau notifikasi push. Permintaan
langsung yang dibuat melalui UI pengembangan tetap berfungsi. Jangan mengendalikan sesi chat
yang sama dari kedua instance secara bersamaan; setiap proses memiliki pengelola
worker RPC-nya sendiri.

`make dev` memerlukan [Air](https://github.com/air-verse/air) untuk hot reload Go:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` adalah perangkat pendukung untuk pengembangan, bukan mode
multi-instance produksi yang didukung.

## Hapus instalasi

```bash
pi remove npm:@ygncode/pi-web@beta
```

Perintah ini menjalankan skrip `preuninstall` paket (`uninstall.sh`, atau `uninstall.ps1`
di Windows), yang menghentikan instance yang sedang berjalan dan menghapus:

- biner pi-web (`~/.pi/agent/bin/pi-web`, atau `/usr/local/bin/pi-web` untuk instalasi mandiri)
- file versi (`~/.pi/agent/pi-web-version`)
- file status runtime (`~/.pi/agent/pi-web/pi-web-state.json`)
- konfigurasi mulai otomatis (plist launchd di macOS, layanan pengguna systemd di Linux, entri Run-key + skrip peluncur di Windows)

Data Anda dipertahankan agar instalasi ulang di kemudian hari dapat melanjutkan dari posisi terakhir:
`~/.pi/agent/pi-web.sqlite`, file sesi Anda di `~/.pi/agent/sessions/`,
dan `~/.config/pi-web/env` (termasuk `PI_WEB_TOKEN`). Hapus secara manual jika Anda ingin memulai dari nol.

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

Secara default, pi-web melakukan bind ke `127.0.0.1`. Jika Tailscale berjalan dengan MagicDNS **dan `PI_WEB_TOKEN` sudah ditetapkan**, pi-web juga menjalankan `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` dan mencetak URL HTTPS tailnet. Tanpa token, pi-web tetap hanya di loopback dan melewati Tailscale Serve, sehingga peer tailnet tidak dapat menjangkau agen tanpa autentikasi. Setiap bind non-loopback yang eksplisit juga mengharuskan `PI_WEB_TOKEN` ditetapkan; gunakan `--insecure` untuk mengabaikannya saat pengujian lokal.

## Akses Jarak Jauh

Biarkan pi-web mendengarkan secara lokal, lalu gunakan URL HTTPS Tailscale yang dicetak dari ponsel atau laptop Anda di tailnet.

Di macOS, instal dan buka Tailscale secara interaktif, setujui permintaan administrator, lalu masuk. Kemudian jalankan `/pi-web restart`, diikuti `/remote`.

Di Linux, izinkan pengguna Anda mengelola Tailscale sebelum menginstal/menjalankan pi-web. Jika tidak, `tailscale serve` mungkin memerlukan sudo dan mulai otomatis dapat gagal:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> Secara default, pi-web menolak melakukan bind ke alamat non-loopback kecuali `PI_WEB_TOKEN` ditetapkan — jika tidak, siapa pun yang dapat menjangkau alamat tersebut bisa melihat sesi dan mengirim instruksi ke pi. Untuk mengabaikan pengaman ini saat pengujian di jaringan lokal, gunakan `--insecure`. **Jangan gunakan `--insecure` di Tailscale atau alamat apa pun yang dapat dijangkau dari luar mesin Anda.**
>
> Klien dapat mengirim token melalui header `Authorization: Bearer <token>`, header `X-Pi-Token`, atau sekali melalui `?token=<token>` (atau prompt login). Saat token diterima melalui query string, pi-web menetapkan cookie `pi_token` dan mengalihkan ke URL yang sama tanpa token, sehingga token tidak tertinggal di bilah alamat atau riwayat browser. Utamakan bentuk header untuk skrip dan otomatisasi.

## Gunakan Mesin Anda yang Lain

Satu pi-web dapat menampilkan dan melanjutkan sesi pi di mesin Anda yang lain, misalnya komputer desktop dan server rumah. Anda membuka pi-web di satu mesin, lalu pi-web terhubung ke mesin lainnya melalui Tailscale. Setiap mesin tetap menyimpan sesi, repo, alat, dan login modelnya sendiri.

> **Keamanan:** siapa pun yang dapat menggunakan pi-web ini dapat menjalankan perintah di setiap mesin yang Anda tambahkan ke dalamnya. Hanya tambahkan mesin milik Anda, rahasiakan kedua token, dan tambahkan mesin hanya ke pi-web yang Anda percayai sama seperti mesin itu sendiri. Akses bersifat satu arah: mesin yang Anda tambahkan tidak dapat menggunakan mesin ini.

**Di setiap mesin yang ingin Anda tambahkan:**

1. Instal pi dan masuk ke penyedia model.
2. Instal Tailscale dan bergabunglah ke tailnet yang sama.
3. Instal pi-web. Versinya harus sudah memiliki **Settings → Machines**.
4. Temukan URL-nya dengan `/pi-web status` dan tokennya dengan `/pi-web token`, keduanya dari dalam pi. Gunakan URL `remote:`, dan hilangkan `?token=` beserta semua yang ada setelahnya. Bentuknya akan seperti `https://machine.tailnet.ts.net:31415`.

**Di mesin tempat Anda membuka pi-web:**

1. Pastikan mesin ini juga memiliki token. pi-web menolak menambahkan mesin tanpa token. Jika `/pi-web token` tidak menampilkan apa pun, tetapkan token dengan `/pi-web set-token <token>`, lalu jalankan `/pi-web restart`. Memulai ulang akan menghentikan sesi apa pun yang sedang berjalan.
2. Buka **Settings → Machines** dan pilih **Add machine**.
3. Masukkan URL Tailscale dan token mesin lain tersebut, pilih **Test connection**, lalu simpan.

Header kini memiliki tombol mesin. Tombol ini awalnya berada pada **All machines**, yang menampilkan semuanya di satu tempat:

- Sidebar mencantumkan proyek dan sesi dari setiap mesin, dikelompokkan berdasarkan mesin.
- **Manage Projects** memiliki menu **Machine** untuk memilih mesin yang sedang Anda ubah.
- Pencarian (`⌘K`) menemukan sesi di setiap mesin begitu Anda mengetik.

Bilah di bawah kotak pesan menunjukkan seberapa banyak CPU dan memori yang digunakan mesin sesi tersebut. Anda dapat mematikannya di **Settings → Session Display**.

Untuk melihat satu mesin saja, pilih mesin tersebut dari tombol di header. pi-web mengingat pilihan Anda di browser ini.

Setiap sesi tetap berjalan di mesinnya sendiri, dan kotak pesan menunjukkan mesin yang mana. File, git, catatan, model, dan server MCP milik sesi berada di mesin tersebut, begitu pula jadwalnya. Tema, font, bahasa, dan suara Anda tetap sama di semua mesin. Anda dapat membuka sesi dari mesin yang berbeda di tab yang berbeda. Untuk membuka beberapa tab sesi sekaligus, gunakan URL HTTPS Tailscale: melalui `http://127.0.0.1`, tab ketiga bisa berhenti memuat.

### Pengaturan untuk beberapa mesin

**Settings** pada pi-web yang Anda buka mengelola semua mesin Anda.

- **Satu set untuk semua mesin:** tema, font, bahasa, suara, notifikasi, dan apa yang ditampilkan sesi. Ubah sekali dan perubahan berlaku untuk sesi di setiap mesin.
- **Terpisah untuk setiap mesin:** model default, server MCP, jadwal, judul sesi, dan beberapa opsi lainnya. Pilih mesin di bagian atas seksi, lalu ubah pengaturannya. **Schedules** mencantumkan semua mesin sekaligus.

Halaman **Schedules** mencantumkan jadwal dari setiap mesin. Masing-masing berjalan di mesin pemiliknya, dan hanya selama pi-web berjalan di sana.

Anda tidak dapat mengubah pengaturan mesin saat mesin tersebut offline. Mesin lainnya tetap berfungsi.

### Status mesin

| Status | Yang perlu dilakukan |
|---|---|
| Ready | Tidak ada |
| Offline | Mesin lainnya tetap berfungsi. Periksa bahwa mesin menyala, terhubung ke Tailscale, dan menjalankan pi-web |
| Token rejected | Tokennya sudah berubah. Edit mesin tersebut dan masukkan token baru |
| Needs a pi-web update | Perbarui dari sini, lihat di bawah |
| pi has no usable model | Masuk ke penyedia model di pi pada mesin tersebut |

### Perbarui pi-web di mesin Anda

**Settings → Machines** menampilkan versi setiap mesin, termasuk mesin yang sedang Anda gunakan. **Check for updates** mencari rilis baru. **Update** memperbarui satu mesin, dan **Update all** memperbarui setiap mesin yang memerlukannya. Sementara itu, Anda boleh menutup halaman.

- pi-web dimulai ulang di setiap mesin setelah pembaruannya. **Ini menghentikan sesi yang sedang dijalankan pi-web di sana**, dan pi-web menampilkan jumlahnya sebelum Anda mengonfirmasi. Jika sesi lain dimulai di sana sebelum mulai ulang, pi-web tidak memulai ulang: mesin tetap menjalankan versi lama, dan Anda dapat memperbaruinya lagi nanti. Pesan yang dikirim pada detik-detik terakhir sebelum mulai ulang masih bisa hilang, jadi hindari memulai pekerjaan di mesin yang sedang diperbarui.
- **Update all** memperbarui mesin lain terlebih dahulu dan mesin yang sedang Anda gunakan paling akhir. Jika salah satu gagal, proses berhenti di situ dan menampilkan apa yang salah.
- Mesin yang mati, menolak tokennya, atau menjalankan build pengembangan tidak diikutsertakan.
- Jika Anda menjalankan pi-web secara manual di suatu mesin, tidak ada yang dapat menjalankannya kembali setelah pembaruan. Dalam hal ini pi-web menginstal pembaruan dan meminta Anda memulai ulang di sana. Versi beta.45 dan yang lebih lama tidak dapat mendeteksi hal ini: pi-web berhenti di sana, dan Anda harus menjalankannya lagi.

Anda juga dapat meminta pi, misalnya "perbarui pi-web di semua mesin saya".

Menghapus mesin hanya mengeluarkannya dari daftar; sesinya tetap berada di tempatnya. Untuk mencabut akses, misalnya setelah kehilangan laptop, ubah `PI_WEB_TOKEN` pada mesin-mesin yang pernah ditambahkan ke laptop tersebut, lalu mulai ulang pi-web di masing-masing mesin.

Token yang Anda masukkan disimpan di `~/.pi/agent/pi-web/machines.json`, hanya dapat dibaca oleh pengguna Anda.

### Headless: mesin tanpa halaman web sendiri

Jika Anda hanya menggunakan suatu mesin melalui pi-web lain, Anda dapat mematikan halaman web mesin itu sendiri. Ini disebut mode headless. pi-web-nya sama: sesi, jadwal, dan pengaturan berfungsi seperti sebelumnya, tetapi hanya dari pi-web tempat mesin itu ditambahkan. Alamat mesin itu sendiri tidak menampilkan halaman maupun formulir login.

Tambahkan dulu mesin tersebut ke pi-web utama Anda dan pastikan statusnya **Ready**.

**Mengaktifkan.** Di mesin yang tidak boleh memiliki halaman:

1. Tambahkan baris ini ke `~/.config/pi-web/env`:

   ```
   PI_WEB_HEADLESS=1
   ```

2. Jalankan `/pi-web restart` di pi. Ini menghentikan sesi yang sedang berjalan di mesin tersebut.

**Menonaktifkan.** Hapus baris tersebut, lalu jalankan `/pi-web restart` lagi.

Jika Anda menjalankan pi-web secara manual, gunakan `pi-web --headless` sebagai gantinya. Mode headless memerlukan token: pi-web tidak akan berjalan tanpanya.

> Selama sebuah mesin dalam mode headless dan pi-web utama Anda mati, Anda tidak dapat menjangkau mesin tersebut dari browser. Anda masih dapat menggunakan pi di terminalnya.

## Chat Browser

Buka halaman sesi dan gunakan composer di bagian bawah untuk melanjutkan sesi tersebut.

- `Enter` mengirim, `Shift+Enter` menyisipkan baris baru
- Tempel gambar langsung ke composer, atau pilih gambar dengan tombol lampiran
- Pemilih model dan pemilih tingkat pemikiran berada di toolbar composer — perubahan langsung diterapkan ke worker pi yang mendasarinya
- Selagi pi bekerja, `Enter` mengantrekan pesan sampai proses selesai dan `Ctrl+Enter` (atau `⌘Enter`) mengarahkan respons yang sedang berjalan. Di ponsel, antrekan pesan lalu ketuk panah pada barisnya untuk mengarahkan. Tombol stop membatalkan proses
- Ketik `/` di awal pesan untuk templat prompt dan skill, atau `@` di mana saja untuk path file atau folder
- Setiap sesi aktif mendapat worker `pi --mode rpc` khusus, sehingga sesi yang berbeda tidak saling memblokir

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

> Agar layanan berjalan saat boot (sebelum login), gunakan layanan sistem sebagai gantinya:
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

Tidak ada pengawasan layanan di Windows: jika pi-web crash, ia tetap mati
sampai login berikutnya (launchd/systemd memulai ulangnya secara otomatis di platform
lain).

## Pemecahan Masalah

### Provider berfungsi di terminal, tetapi modelnya tidak muncul di pi-web

Provider tersebut kemungkinan mendapatkan login dari variabel yang Anda atur di `~/.zshrc` atau `~/.bashrc`. pi-web yang dimulai saat login tidak membaca file-file tersebut. Masukkan juga variabel itu ke `~/.config/pi-web/env`.

Misalnya, jika Claude Code login dengan `CLAUDE_CODE_OAUTH_TOKEN`:

1. Tambahkan baris ini ke `~/.config/pi-web/env`, tanpa `export` dan tanpa tanda kutip:

   ```
   CLAUDE_CODE_OAUTH_TOKEN=your-token-here
   ```

2. Jalankan `/pi-web restart` di pi. Ini akan menghentikan sesi yang sedang dijalankan pi-web.

Model-model tersebut kemudian muncul di pemilih model. Jika nanti Anda mengganti token, ganti juga di file ini, lalu mulai ulang lagi.

Di macOS, ini memerlukan versi yang lebih baru dari beta.45. Jika Anda memulai pi-web secara manual di macOS atau Linux, pi-web tidak membaca file ini: pi-web menggunakan variabel dari terminal tempat Anda memulainya.
