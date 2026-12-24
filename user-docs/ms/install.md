# Pemasangan & Penggunaan

## Ciri-ciri

### Kawalan jauh

- Teruskan mana-mana sesi dari pelayar dengan teks atau lampiran imej
- Pandu respons yang sedang berjalan dengan susulan, atau bariskan mesej untuk dihantar apabila ia selesai
- Palet `/` untuk templat prompt dan kemahiran, autolengkap `@` untuk fail dan folder dalam projek
- Mulakan sesi baharu terhadap mana-mana laluan projek, terus dari UI web
- Penukaran model dalam pelayar dan pemilih tahap pemikiran, bagi setiap sesi
- Status pekerja setiap sesi (terbiar / berjalan / ralat) dengan pemulihan automatik apabila ranap
- Beberapa sesi berjalan selari — mulakan kerja dalam satu, tonton strim yang lain
- Jadual yang menjalankan prompt pada pemasa (`/schedules`), setiap larian dalam sesi baharu
- Sembang sampingan btw terapung untuk soalan pantas di sebelah sesi
- Semak diff git yang belum di-commit, komen pada baris, dan hantar semakan kepada pi
- `PI_WEB_TOKEN` untuk pendedahan LAN yang selamat — diperlukan secara lalai untuk sebarang ikatan bukan-loopback yang eksplisit

### Membaca sesi

- Layari sesi mengikut projek, cari mengikut nama, dan navigasi pokok mesej penuh
- Namakan semula sesi, dan arkibkan atau padam sesi atau keseluruhan projek, dari bar sisi
- Tajuk sesi automatik
- Tab artifak untuk fail yang ditulis oleh agen dan blok kod yang lebih besar; nota dan anotasi dalam bar sisi yang sama
- Kemas kini tambahan langsung semasa pi masih berjalan (melalui fsnotify; kependaman ~ms)
- Mod ikut untuk mengekori sesi aktif
- Pautan mendalam ke mesej individu
- Penggunaan token, kos, dan model setiap sesi
- Bunyi, pelayar, dan (melalui HTTPS) pemberitahuan push apabila respons sedia
- Muat turun sesi sebagai JSONL
- Kongsi petikan statik sebagai GitHub Gists rahsia
- `/web`, `/remote`, `/refresh`, dan `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) arahan pi untuk membuka sesi, QR jauh, penyegerakan sesi, dan mengurus server serta tokennya
- `/skill:pi-web-schedule`, `/skill:pi-web-notes`, `/skill:pi-web-settings` (`pi-web-ctl`) supaya sesi boleh mengurus jadual, papan coretan projek, dan tetapan dalam bahasa natural

## Keperluan

- [Go](https://go.dev) 1.25+ (hanya untuk bina daripada sumber)
- `pi` pada `PATH` anda untuk sembang pelayar/penukaran model
- Pilihan: `gh` untuk perkongsian
- Pada Windows: pi memerlukan shell bash untuk alat shellnya — [Git for Windows](https://git-scm.com/download/win) sudah memadai (lihat dokumen Windows pi)

## Pasang

### Pakej Pi (disyorkan)

```bash
pi install npm:@ygncode/pi-web@beta
```

Arahan tunggal ini:
- Memasang pakej npm pi di bawah direktori pakej pi
- Menjalankan skrip `postinstall` pakej (`install.sh`, atau `install.ps1` pada Windows)
- Memuat turun binari pi-web yang sepadan untuk versi pakej dan platform anda dari GitHub Releases
- Memasangnya ke `~/.pi/agent/bin/pi-web` (`pi-web.exe` pada Windows)
- Menyediakan auto-mula semasa log masuk (launchd pada macOS, systemd pada Linux, pelancar kunci Run pada Windows)
- Mendaftarkan arahan pi `/web`, `/remote`, `/refresh`, dan `/pi-web` (jalankan `/pi-web help` untuk subarahannya, termasuk `token` dan `set-token`)

Penajukan automatik sesi dibina dalam pi-web (bukan sambungan) dan dikonfigurasi pada halaman `/settings`. Ia dihidupkan secara lalai: pi-web menamakan sesi secara automatik menggunakan heuristik perkataan terbina dalam percuma (tiada AI), menajuk semula pada setiap mesej baharu. Anda boleh bertukar kepada penajukan sekali setiap sesi, dan/atau memilih model untuk menulis tajuk yang lebih pintar daripada heuristik.

Pada Linux, auto-mula dikonfigurasi sebagai perkhidmatan systemd pengguna di `~/.config/systemd/user/pi-web.service`. Pemasang menulis semula `ExecStart`-nya kepada laluan binari sebenar yang dipasang. Jika Tailscale tersedia semasa runtime, pi-web menerbitkan server localhost dengan Tailscale Serve HTTPS. Jika systemd pengguna tidak tersedia, jalankannya secara manual dengan `~/.pi/agent/bin/pi-web -o`.

Untuk memasang hanya untuk projek tertentu (dikongsi dengan pasukan anda melalui `.pi/settings.json`):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

Kemudian mulakan semula pi (atau jalankan `/reload`), dan gunakan `/web`, `/pi-web`, `/remote`, `/refresh`. Urus token akses anda dengan `/pi-web token` dan `/pi-web set-token`.

Jika npm terhenti dengan `ENOTEMPTY` semasa menamakan semula `@ygncode/pi-web`, buang direktori sandaran tersembunyi npm yang lapuk dan pasang semula saluran beta:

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

Ini memuat turun binari pi-web terkini, memasangnya ke `/usr/local/bin` (`~/.pi/agent/bin` pada Windows), dan menyediakan auto-mula semasa log masuk. Go, Node, atau pi tidak diperlukan.

### Muat turun binari

Binari pra-bina dilampirkan pada setiap [GitHub Release](https://github.com/ygncode/pi-web/releases).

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

Kemudian pindahkannya ke PATH anda:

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

Bundel frontend dibenamkan oleh `web/assets_embed.go`, jadi `go build` memerlukan
`web/dist` wujud terlebih dahulu. `make build` melakukan kedua-dua langkah mengikut
urutan; jika anda membina sendiri, jalankan `npm --prefix web install && npm --prefix web run build` sebelum
`go build ./cmd/pi-web`.

### Bangunkan bersama instans yang dipasang

Biarkan instans terpasang berjalan pada port `31415`, kemudian mulakan salinan
sumber dalam mod pembangunan:

```bash
make dev
```

Buka `http://127.0.0.1:31416`. `make dev` menetapkan persekitaran pembangunan dalaman `PI_WEB_DEV=1`,
jadi salinan sumber berkongsi sesi, tetapan, dan data SQLite dengan instans terpasang
sambil mengekalkan kunci runtime pembangunan dan fail keadaan yang berasingan. Instans terpasang biasa
dan instans yang dilancarkan secara manual tidak berubah dan mengekalkan tingkah laku satu-instans asal.

Untuk mengelakkan kerja autonomi berganda, mod pembangunan tidak menjalankan
gelung jadual, penyalir baris gilir sembang, penajukan automatik, atau pemberitahuan push. Permintaan
langsung melalui UI pembangunan masih berfungsi. Jangan pandu sesi sembang yang sama
dari kedua-dua instans serentak; setiap proses mempunyai pengurus pekerja RPC sendiri.

`make dev` memerlukan [Air](https://github.com/air-verse/air) untuk muat semula panas Go:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` ialah saluran paip harness pembangunan, bukan mod berbilang-instans pengeluaran
yang disokong.

## Nyahpasang

```bash
pi remove npm:@ygncode/pi-web@beta
```

Ini menjalankan skrip `preuninstall` pakej (`uninstall.sh`, atau `uninstall.ps1`
pada Windows), yang menghentikan instans yang sedang berjalan dan membuang:

- binari pi-web (`~/.pi/agent/bin/pi-web`, atau `/usr/local/bin/pi-web` untuk pemasangan berdiri sendiri)
- fail versi (`~/.pi/agent/pi-web-version`)
- fail keadaan runtime (`~/.pi/agent/pi-web/pi-web-state.json`)
- konfigurasi auto-mula (launchd plist pada macOS, perkhidmatan systemd pengguna pada Linux, entri kunci Run + skrip pelancar pada Windows)

Data anda dikekalkan supaya pemasangan semula kemudian menyambung dari tempat anda berhenti:
`~/.pi/agent/pi-web.sqlite`, fail sesi anda di bawah `~/.pi/agent/sessions/`,
dan `~/.config/pi-web/env` (termasuk `PI_WEB_TOKEN`). Buangnya secara manual jika anda mahu keadaan bersih.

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

Secara lalai, pi-web mengikat kepada `127.0.0.1`. Jika Tailscale berjalan dengan MagicDNS **dan `PI_WEB_TOKEN` ditetapkan**, pi-web juga menjalankan `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` dan mencetak URL tailnet HTTPS. Tanpa token, pi-web kekal loopback sahaja dan melangkau Tailscale Serve, jadi rakan sebaya tailnet tidak dapat mencapai agen tanpa pengesahan. Mana-mana ikatan bukan-loopback yang eksplisit juga memerlukan `PI_WEB_TOKEN` ditetapkan; hantar `--insecure` untuk mengatasi bagi ujian tempatan.

## Akses Jauh

Biarkan pi-web mendengar secara tempatan, kemudian gunakan URL HTTPS Tailscale yang dicetak dari telefon atau komputer riba anda pada tailnet.

Pada macOS, pasang dan buka Tailscale secara interaktif, luluskan gesaan pentadbir, dan log masuk. Kemudian jalankan `/pi-web restart`, diikuti oleh `/remote`.

Pada Linux, benarkan pengguna anda mengurus Tailscale sebelum memasang/menjalankan pi-web, jika tidak `tailscale serve` mungkin memerlukan sudo dan auto-mula boleh gagal:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> Secara lalai, pi-web enggan mengikat kepada alamat bukan-loopback melainkan `PI_WEB_TOKEN` ditetapkan — sesiapa yang boleh mencapai alamat terikat itu boleh melihat sesi dan menghantar arahan kepada pi. Untuk mengatasi pengawal ini bagi ujian rangkaian tempatan, hantar `--insecure`. **Jangan gunakan `--insecure` pada Tailscale atau mana-mana alamat yang boleh dicapai dari luar mesin anda.**
>
> Klien boleh menghantar token melalui pengepala `Authorization: Bearer <token>`, pengepala `X-Pi-Token`, atau sekali melalui `?token=<token>` (atau gesaan log masuk). Apabila token tiba melalui rentetan pertanyaan, pi-web menetapkan kuki `pi_token` dan mengalih ke URL yang sama dengan token dibuang, supaya ia tidak kekal di bar alamat atau sejarah pelayar. Utamakan bentuk pengepala untuk skrip dan automasi.

## Sembang Pelayar

Buka halaman sesi dan gunakan komposer di bahagian bawah untuk meneruskan sesi tetap itu.

- `Enter` menghantar, `Shift+Enter` menyisipkan baris baharu
- Tampal imej terus ke dalam komposer, atau pilihnya dengan butang lampir
- Pemilih model dan pemilih tahap pemikiran berada dalam bar alat komposer — perubahan digunakan pada pekerja pi asas serta-merta
- Semasa pi bekerja, `Enter` memandu respons semasa; butang Baris Gilir menahan mesej sehingga larian tamat
- Taip `/` pada permulaan mesej untuk templat prompt dan kemahiran, atau `@` di mana-mana untuk laluan fail atau folder
- Setiap sesi aktif mendapat pekerja `pi --mode rpc` khususnya sendiri, jadi sesi berbeza tidak menyekat satu sama lain

## Berkongsi Sesi

Buka menu tindakan sesi pada halaman sesi dan pilih **Kongsi** untuk mencipta GitHub Gist rahsia.

Keperluan:
- `gh` dipasang
- `gh auth login` selesai

Perkongsian mengembalikan:
- URL gist rahsia
- URL pratonton di `https://pi.dev/session/#<gistId>`

Gist yang dikongsi ialah petikan dan tidak dikemas kini secara langsung.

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

> Untuk perkhidmatan bermula semasa boot (sebelum log masuk), gunakan perkhidmatan sistem sebaliknya:
> salin `init/pi-web.service` ke `/etc/systemd/system/` dan gunakan `sudo systemctl`.

### Windows

Pemasang mengkonfigurasi ini secara automatik, tanpa memerlukan hak pentadbir: entri
`pi-web` di bawah `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`
melancarkan `~/.config/pi-web/pi-web-start.vbs` semasa log masuk, yang memulakan binari
secara tersembunyi (tiada tetingkap konsol) selepas memuatkan `~/.config/pi-web/env`
(`PI_WEB_TOKEN`, `PATH`, ...).

Untuk mengurusnya secara manual:

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Tiada penyeliaan perkhidmatan pada Windows: jika pi-web ranap ia kekal turun
sehingga log masuk seterusnya (launchd/systemd memulakannya semula secara automatik pada platform lain).
