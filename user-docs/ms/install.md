# Pemasangan & Penggunaan

## Ciri-ciri

### Kawalan jauh

- Teruskan mana-mana sesi dari pelayar dengan teks atau lampiran imej
- Mulakan sesi baharu untuk mana-mana laluan projek, terus dari UI web
- Penukaran model dan pemilih tahap pemikiran dalam pelayar, bagi setiap sesi
- Status pekerja setiap sesi (melahu / berjalan / ralat) dengan pemulihan automatik apabila ranap
- Beberapa sesi berjalan selari — mulakan kerja dalam satu, tonton strim yang lain
- `PI_WEB_TOKEN` untuk pendedahan LAN yang selamat — diperlukan secara lalai untuk sebarang ikatan bukan loopback yang eksplisit

### Membaca sesi

- Layari sesi merentas projek dengan penapis, carian, dan navigasi cabang penuh
- Kemas kini tambahan langsung semasa pi masih berjalan (melalui fsnotify; kependaman ~ms)
- Mod ikut untuk menjejak sesi aktif
- Pautan mendalam ke mesej individu
- Muat turun sesi sebagai JSONL
- Kongsi snapshot statik sebagai Gist GitHub rahsia
- Sambungan pi `/web`, `/remote`, `/refresh`, `/pi-web token` dan `/pi-web set-token` untuk membuka sesi, QR jauh, penyegerakan sesi, dan pengurusan token
- `/skill:pi-web` (`pi-web-ctl`) supaya sesi boleh memacu pi-web dalam bahasa semula jadi: cipta, namakan semula dan hantar mesej kepada sesi, tambah projek, serta urus jadual, papan coretan projek dan tetapan

## Keperluan

- [Go](https://go.dev) 1.25+ (hanya untuk membina daripada sumber)
- `pi` pada `PATH` anda untuk sembang pelayar/penukaran model
- Pilihan: `gh` untuk perkongsian
- Di Windows: pi memerlukan shell bash untuk alat shellnya — [Git untuk Windows](https://git-scm.com/download/win) sudah memadai (lihat dokumen Windows pi)

## Pasang

### Pakej pi (disyorkan)

```bash
pi install npm:@ygncode/pi-web@beta
```

Arahan tunggal ini:
- Memasang pakej npm pi di bawah direktori pakej pi
- Menjalankan skrip `postinstall` pakej (`install.sh`, atau `install.ps1` di Windows)
- Memuat turun binari pi-web yang sepadan untuk versi pakej dan platform anda daripada Keluaran GitHub
- Memasangnya ke `~/.pi/agent/bin/pi-web` (`pi-web.exe` di Windows)
- Menyediakan auto-mula semasa log masuk (launchd di macOS, systemd di Linux, pelancar Run-key di Windows)
- Mendaftarkan arahan pi `/web`, `/remote`, `/refresh`, `/pi-web token`, dan `/pi-web set-token`

Pemberian tajuk automatik sesi terbina dalam pi-web (bukan sambungan) dan dikonfigurasi pada halaman `/settings`. Ia diaktifkan secara lalai: pi-web menamakan sesi secara automatik menggunakan heuristik perkataan terbina dalam yang percuma (tiada AI), dan memberi tajuk semula pada setiap mesej baharu. Anda boleh bertukar kepada pemberian tajuk sekali setiap sesi, dan/atau memilih model untuk menulis tajuk yang lebih pintar daripada heuristik.

Di Linux, auto-mula dikonfigurasi sebagai perkhidmatan systemd pengguna di `~/.config/systemd/user/pi-web.service`. Pemasang menulis semula `ExecStart` kepada laluan binari sebenar yang dipasang. Jika Tailscale tersedia pada masa jalan, pi-web menerbitkan pelayan localhost dengan Tailscale Serve HTTPS. Jika systemd pengguna tidak tersedia, jalankannya secara manual dengan `~/.pi/agent/bin/pi-web -o`.

Untuk memasang hanya bagi projek tertentu (dikongsi dengan pasukan anda melalui `.pi/settings.json`):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

Kemudian mula semula pi (atau jalankan `/reload`), dan gunakan `/web`, `/pi-web`, `/remote`, `/refresh`. Urus token akses anda dengan `/pi-web token` dan `/pi-web set-token`.

Jika npm terhenti dengan `ENOTEMPTY` semasa menamakan semula `@ygncode/pi-web`, alih keluar direktori sandaran tersembunyi npm yang usang dan pasang semula saluran beta:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### Pasang pantas (tiada alat binaan diperlukan)

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Ini memuat turun binari pi-web terkini, memasangnya ke `/usr/local/bin` (`~/.pi/agent/bin` di Windows), dan menyediakan auto-mula semasa log masuk. Tiada Go, Node, atau pi diperlukan.

### Muat turun binari

Binari pra-bina dilampirkan pada setiap [Keluaran GitHub](https://github.com/ygncode/pi-web/releases).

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

Kemudian alihkannya ke PATH anda:

```bash
cp pi-web ~/.pi/agent/bin/
# or system-wide:
sudo cp pi-web /usr/local/bin/
```

### Bina daripada sumber

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build   # builds the Vite bundle, then embeds it into the Go binary

# optional: put it on PATH
cp pi-web ~/.pi/agent/bin/
```

Bundel frontend dibenamkan oleh `web/assets_embed.go`, jadi `go build` memerlukan `web/dist` wujud terlebih dahulu. `make build` melakukan kedua-dua langkah mengikut urutan; jika anda membina secara manual, jalankan `npm --prefix web install && npm --prefix web run build` sebelum `go build ./cmd/pi-web`.

### Bangunkan bersama instans yang dipasang

Biarkan instans yang dipasang berjalan pada port `31415`, kemudian mulakan salinan sumber dalam mod pembangunan:

```bash
make dev
```

Buka `http://127.0.0.1:31416`. `make dev` menetapkan persekitaran pembangunan dalaman `PI_WEB_DEV=1`, jadi salinan sumber berkongsi sesi, tetapan, dan data SQLite dengan instans yang dipasang sambil mengekalkan kunci masa jalan pembangunan dan fail keadaan yang berasingan. Instans yang dipasang biasa dan yang dilancarkan secara manual tidak berubah dan mengekalkan tingkah laku satu-instans asal.

Untuk mengelakkan kerja autonomi pendua, mod pembangunan tidak menjalankan gelung jadual, penghabis baris gilir sembang, pemberian tajuk automatik, atau pemberitahuan push. Permintaan langsung yang dibuat melalui UI pembangunan masih berfungsi. Jangan pandu sesi sembang yang sama daripada kedua-dua instans pada masa yang sama; setiap proses mempunyai pengurus pekerja RPC sendiri.

`make dev` memerlukan [Air](https://github.com/air-verse/air) untuk muat semula langsung Go:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` ialah infrastruktur harness pembangunan, bukan mod berbilang instans pengeluaran yang disokong.

## Nyahpasang

```bash
pi remove npm:@ygncode/pi-web@beta
```

Ini menjalankan skrip `preuninstall` pakej (`uninstall.sh`, atau `uninstall.ps1` di Windows), yang menghentikan instans yang sedang berjalan dan mengalih keluar:

- binari pi-web (`~/.pi/agent/bin/pi-web`, atau `/usr/local/bin/pi-web` untuk pemasangan berdiri sendiri)
- fail versi (`~/.pi/agent/pi-web-version`)
- fail keadaan masa jalan (`~/.pi/agent/pi-web/pi-web-state.json`)
- konfigurasi auto-mula (plist launchd di macOS, perkhidmatan pengguna systemd di Linux, entri Run-key + skrip pelancar di Windows)

Data anda dikekalkan supaya pemasangan semula kemudian menyambung dari tempat anda berhenti: `~/.pi/agent/pi-web.sqlite`, fail sesi anda di bawah `~/.pi/agent/sessions/`, dan `~/.config/pi-web/env` (termasuk `PI_WEB_TOKEN`). Alih keluar semuanya secara manual jika anda mahukan permulaan bersih.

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

Secara lalai, pi-web mengikat kepada `127.0.0.1`. Jika Tailscale berjalan dengan MagicDNS **dan `PI_WEB_TOKEN` ditetapkan**, pi-web juga menjalankan `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` dan mencetak URL HTTPS tailnet. Tanpa token, pi-web kekal dalam mod loopback sahaja dan melangkau Tailscale Serve, jadi rakan setara tailnet tidak boleh mencapai ejen tanpa pengesahan. Sebarang ikatan bukan loopback yang eksplisit juga memerlukan `PI_WEB_TOKEN` ditetapkan; gunakan `--insecure` untuk mengatasinya bagi ujian tempatan.

## Akses Jauh

Biarkan pi-web mendengar secara tempatan, kemudian gunakan URL HTTPS Tailscale yang dicetak daripada telefon atau komputer riba anda pada tailnet.

Di macOS, pasang dan buka Tailscale secara interaktif, luluskan gesaan pentadbir, dan log masuk. Kemudian jalankan `/pi-web restart`, diikuti oleh `/remote`.

Di Linux, benarkan pengguna anda mengurus Tailscale sebelum memasang/menjalankan pi-web, jika tidak `tailscale serve` mungkin memerlukan sudo dan auto-mula boleh gagal:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> Secara lalai, pi-web enggan mengikat kepada alamat bukan loopback melainkan `PI_WEB_TOKEN` ditetapkan — jika tidak, sesiapa yang boleh mencapai alamat terikat boleh melihat sesi dan menghantar arahan kepada pi. Untuk mengatasi pengawal ini bagi ujian rangkaian tempatan, gunakan `--insecure`. **Jangan gunakan `--insecure` di Tailscale atau mana-mana alamat yang boleh dicapai dari luar mesin anda.**
>
> Klien boleh menghantar token melalui pengepala `Authorization: Bearer <token>`, pengepala `X-Pi-Token`, atau sekali melalui `?token=<token>` (atau gesaan log masuk). Apabila token tiba melalui rentetan pertanyaan, pi-web menetapkan kuki `pi_token` dan mengubah hala ke URL yang sama dengan token dibuang, supaya ia tidak kekal di bar alamat atau sejarah pelayar. Utamakan bentuk pengepala untuk skrip dan automasi.

## Sembang Pelayar

Buka halaman sesi dan gunakan penggubah di bahagian bawah untuk meneruskan sesi tepat itu.

- `Enter` menghantar, `Shift+Enter` menyisipkan baris baharu
- Seret dan lepas atau tampal imej terus ke dalam penggubah
- Pemilih model dan pemilih tahap pemikiran berada di pengepala — perubahan dikenakan pada pekerja pi yang mendasari serta-merta
- Setiap sesi aktif mendapat pekerja `pi --mode rpc` khususnya sendiri, jadi sesi berbeza tidak menyekat satu sama lain

## Berkongsi Sesi

Klik **Kongsi** pada halaman sesi untuk mencipta Gist GitHub rahsia.

Keperluan:
- `gh` dipasang
- `gh auth login` telah selesai

Perkongsian mengembalikan:
- URL gist rahsia
- URL pratonton di `https://pi.dev/session/#<gistId>`

Gist yang dikongsi ialah snapshot dan tidak dikemas kini secara langsung.

## Auto-Mula Semasa Log Masuk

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

> Untuk perkhidmatan bermula semasa permulaan sistem (sebelum log masuk), gunakan perkhidmatan sistem sebaliknya:
> salin `init/pi-web.service` ke `/etc/systemd/system/` dan gunakan `sudo systemctl`.

### Windows

Pemasang mengkonfigurasi ini secara automatik, tanpa memerlukan hak pentadbir: entri `pi-web` di bawah `HKCU\Software\Microsoft\Windows\CurrentVersion\Run` melancarkan `~/.config/pi-web/pi-web-start.vbs` semasa log masuk, yang memulakan binari secara tersembunyi (tiada tetingkap konsol) selepas memuatkan `~/.config/pi-web/env` (`PI_WEB_TOKEN`, `PATH`, ...).

Untuk menguruskannya secara manual:

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Tiada penyeliaan perkhidmatan di Windows: jika pi-web ranap ia kekal tidak berjalan sehingga log masuk seterusnya (launchd/systemd memulakannya semula secara automatik di platform lain).
