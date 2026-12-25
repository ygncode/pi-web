# Pemasangan & Penggunaan

## Ciri-ciri

### Kawalan jauh

- Teruskan mana-mana sesi dari pelayar dengan lampiran teks atau imej
- Kemudikan respons yang sedang berjalan dengan mesej susulan, atau masukkan mesej ke dalam baris gilir untuk dihantar apabila respons selesai
- Palet `/` untuk templat prom dan kemahiran, autolengkap `@` untuk fail dan folder dalam projek
- Mulakan sesi baharu sepenuhnya pada mana-mana laluan projek, terus dari UI web
- Penukaran model dan pemilih tahap pemikiran dalam pelayar, bagi setiap sesi
- Status worker bagi setiap sesi (melahu / berjalan / ralat) dengan pemulihan automatik apabila ranap
- Berbilang sesi berjalan serentak — mulakan kerja dalam satu sesi, tonton strim sesi yang lain
- Jadual yang menjalankan prom mengikut pemasa (`/schedules`), setiap larian dalam sesi baharu
- Sembang sampingan btw terapung untuk soalan ringkas di sebelah sesi
- Semak git diff yang belum dikomit, beri komen pada baris, dan hantar semakan itu kepada pi
- `PI_WEB_TOKEN` untuk pendedahan LAN yang selamat — diwajibkan secara lalai bagi sebarang pengikatan bukan loopback yang eksplisit

### Membaca sesi

- Semak imbas sesi mengikut projek, cari mengikut nama, dan navigasi pepohon mesej penuh
- Namakan semula sesi, dan arkibkan atau padam sesi atau keseluruhan projek, dari bar sisi
- Tajuk sesi automatik
- Tab artifak untuk fail yang ditulis oleh ejen dan blok kod yang lebih besar; nota dan anotasi dalam bar sisi yang sama
- Kemas kini langsung secara berperingkat semasa pi masih berjalan (melalui fsnotify; kependaman ~ms)
- Mod ikut untuk mengekori sesi aktif
- Pautan dalam ke mesej individu
- Token, kos, dan penggunaan model bagi setiap sesi
- Pemberitahuan bunyi, pelayar, dan (melalui HTTPS) tolak apabila respons sudah sedia
- Muat turun sesi sebagai JSONL
- Perintah pi `/web`, `/remote`, `/refresh`, dan `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) untuk membuka sesi, QR jauh, penyegerakan sesi, serta mengurus pelayan dan tokennya
- `/skill:pi-web` (`pi-web-ctl`) supaya sesi boleh mengendalikan pi-web dalam bahasa semula jadi: cipta, namakan semula dan hantar mesej kepada sesi, tambah projek, serta urus jadual, pad nota projek dan tetapan

## Keperluan

- [Go](https://go.dev) 1.25+ (hanya untuk membina daripada sumber)
- `pi` pada `PATH` anda untuk sembang/penukaran model dalam pelayar
- Pilihan: `gh` untuk memaparkan dan membuka pull request
- Pada Windows: pi memerlukan shell bash untuk alat shellnya — [Git for Windows](https://git-scm.com/download/win) sudah mencukupi (lihat dokumentasi Windows pi)

## Pasang

### Pakej pi (disyorkan)

```bash
pi install npm:@ygncode/pi-web@beta
```

Satu perintah ini:
- Memasang pakej npm pi di bawah direktori pakej pi
- Menjalankan skrip `postinstall` pakej (`install.sh`, atau `install.ps1` pada Windows)
- Memuat turun binari pi-web yang sepadan dengan versi pakej dan platform anda daripada GitHub Releases
- Memasangnya ke `~/.pi/agent/bin/pi-web` (`pi-web.exe` pada Windows)
- Menyediakan permulaan automatik semasa log masuk (launchd pada macOS, systemd pada Linux, pelancar kunci Run pada Windows)
- Mendaftarkan perintah pi `/web`, `/remote`, `/refresh`, dan `/pi-web` (jalankan `/pi-web help` untuk subperintahnya, termasuk `token` dan `set-token`)

Penajukan automatik sesi terbina dalam pi-web (bukan dalam sambungan) dan dikonfigurasikan pada halaman `/settings`. Ia dihidupkan secara lalai: pi-web menamakan sesi secara automatik menggunakan heuristik perkataan terbina dalam yang percuma (tanpa AI), dan memberi tajuk semula pada setiap mesej baharu. Anda boleh beralih kepada penajukan sekali bagi setiap sesi, dan/atau memilih model untuk menulis tajuk yang lebih pintar menggantikan heuristik tersebut.

Pada Linux, permulaan automatik dikonfigurasikan sebagai perkhidmatan systemd pengguna di `~/.config/systemd/user/pi-web.service`. Pemasang menulis semula `ExecStart` kepada laluan sebenar binari yang dipasang. Jika Tailscale tersedia semasa masa jalan, pi-web menerbitkan pelayan localhost dengan HTTPS Tailscale Serve. Jika systemd pengguna tidak tersedia, jalankannya secara manual dengan `~/.pi/agent/bin/pi-web -o`.

Untuk memasang hanya bagi projek tertentu (dikongsi dengan pasukan anda melalui `.pi/settings.json`):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

Kemudian mulakan semula pi (atau jalankan `/reload`), dan gunakan `/web`, `/pi-web`, `/remote`, `/refresh`. Urus token akses anda dengan `/pi-web token` dan `/pi-web set-token`.

Jika npm terhenti dengan `ENOTEMPTY` semasa menamakan semula `@ygncode/pi-web`, buang direktori sandaran tersembunyi npm yang lapuk dan pasang semula saluran beta:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### Pemasangan pantas (tidak memerlukan alat binaan)

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Ini memuat turun binari pi-web terkini, memasangnya ke `/usr/local/bin` (`~/.pi/agent/bin` pada Windows), dan menyediakan permulaan automatik semasa log masuk. Tidak memerlukan Go, Node, atau pi.

### Muat turun binari

Binari prabina dilampirkan pada setiap [GitHub Release](https://github.com/ygncode/pi-web/releases).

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

Berkas frontend dibenamkan oleh `web/assets_embed.go`, jadi `go build` memerlukan
`web/dist` wujud terlebih dahulu. `make build` melakukan kedua-dua langkah mengikut urutan; jika anda membina
secara manual, jalankan `npm --prefix web install && npm --prefix web run build` sebelum
`go build ./cmd/pi-web`.

### Membangun di samping tika yang dipasang

Biarkan tika yang dipasang berjalan pada port `31415`, kemudian mulakan checkout
sumber dalam mod pembangunan:

```bash
make dev
```

Buka `http://127.0.0.1:31416`. `make dev` menetapkan persekitaran pembangunan dalaman
`PI_WEB_DEV=1`, jadi checkout sumber berkongsi sesi, tetapan, dan
data SQLite dengan tika yang dipasang sambil mengekalkan kunci masa jalan dan fail keadaan
pembangunan yang berasingan. Tika biasa yang dipasang dan yang dilancarkan secara manual
tidak berubah dan mengekalkan tingkah laku tika tunggal yang asal.

Untuk mengelakkan kerja autonomi berganda, mod pembangunan tidak menjalankan
gelung jadual, pemproses baris gilir sembang, penajukan automatik, atau pemberitahuan tolak. Permintaan
langsung yang dibuat melalui UI pembangunan masih berfungsi. Jangan kendalikan sesi
sembang yang sama dari kedua-dua tika serentak; setiap proses mempunyai pengurus worker RPC
sendiri.

`make dev` memerlukan [Air](https://github.com/air-verse/air) untuk muat semula panas Go:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` ialah mekanisme dalaman untuk persekitaran pembangunan, bukan mod berbilang tika
produksi yang disokong.

## Nyahpasang

```bash
pi remove npm:@ygncode/pi-web@beta
```

Ini menjalankan skrip `preuninstall` pakej (`uninstall.sh`, atau `uninstall.ps1`
pada Windows), yang menghentikan tika yang sedang berjalan dan membuang:

- binari pi-web (`~/.pi/agent/bin/pi-web`, atau `/usr/local/bin/pi-web` untuk pemasangan kendiri)
- fail versi (`~/.pi/agent/pi-web-version`)
- fail keadaan masa jalan (`~/.pi/agent/pi-web/pi-web-state.json`)
- konfigurasi permulaan automatik (plist launchd pada macOS, perkhidmatan pengguna systemd pada Linux, entri kunci Run + skrip pelancar pada Windows)

Data anda dikekalkan supaya pemasangan semula kemudian dapat menyambung dari tempat anda berhenti:
`~/.pi/agent/pi-web.sqlite`, fail sesi anda di bawah `~/.pi/agent/sessions/`,
dan `~/.config/pi-web/env` (termasuk `PI_WEB_TOKEN`). Buang semuanya secara manual jika anda mahu bermula dari kosong.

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

Secara lalai, pi-web mengikat pada `127.0.0.1`. Jika Tailscale berjalan dengan MagicDNS **dan `PI_WEB_TOKEN` ditetapkan**, pi-web juga menjalankan `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` dan mencetak URL HTTPS tailnet. Tanpa token, pi-web kekal pada loopback sahaja dan melangkau Tailscale Serve, jadi rakan tailnet tidak dapat mencapai ejen tanpa pengesahan. Sebarang pengikatan bukan loopback yang eksplisit juga memerlukan `PI_WEB_TOKEN` ditetapkan; berikan `--insecure` untuk mengatasinya bagi ujian setempat.

## Akses Jauh

Biarkan pi-web mendengar secara setempat, kemudian gunakan URL HTTPS Tailscale yang dicetak dari telefon atau komputer riba anda pada tailnet.

Pada macOS, pasang dan buka Tailscale secara interaktif, luluskan gesaan pentadbir, dan log masuk. Kemudian jalankan `/pi-web restart`, diikuti dengan `/remote`.

Pada Linux, benarkan pengguna anda mengurus Tailscale sebelum memasang/menjalankan pi-web, jika tidak `tailscale serve` mungkin memerlukan sudo dan permulaan automatik boleh gagal:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> Secara lalai, pi-web enggan mengikat pada alamat bukan loopback melainkan `PI_WEB_TOKEN` ditetapkan — jika tidak, sesiapa yang dapat mencapai alamat yang diikat boleh melihat sesi dan menghantar arahan kepada pi. Untuk mengatasi perlindungan ini bagi ujian rangkaian setempat, berikan `--insecure`. **Jangan gunakan `--insecure` pada Tailscale atau mana-mana alamat yang boleh dicapai dari luar mesin anda.**
>
> Klien boleh memberikan token melalui pengepala `Authorization: Bearer <token>`, pengepala `X-Pi-Token`, atau sekali melalui `?token=<token>` (atau gesaan log masuk). Apabila token tiba melalui rentetan pertanyaan, pi-web menetapkan kuki `pi_token` dan mengubah hala ke URL yang sama dengan token dibuang, supaya ia tidak kekal dalam bar alamat atau sejarah pelayar. Utamakan bentuk pengepala untuk skrip dan automasi.

## Gunakan Mesin Anda yang Lain

Satu pi-web boleh memaparkan dan meneruskan sesi pi pada mesin anda yang lain, contohnya komputer meja dan pelayan rumah. Anda membuka pi-web pada satu mesin, dan ia menyambung ke mesin yang lain melalui Tailscale. Setiap mesin menyimpan sesi, repo, alat dan log masuk modelnya sendiri.

> **Keselamatan:** sesiapa yang boleh menggunakan pi-web ini boleh menjalankan perintah pada setiap mesin yang anda tambahkan kepadanya. Tambah hanya mesin milik anda, rahsiakan kedua-dua token, dan tambahkannya pada pi-web yang anda percayai sama seperti mesin itu sendiri. Akses adalah sehala: mesin yang anda tambah tidak boleh menggunakan mesin ini.

**Pada setiap mesin yang anda mahu tambah:**

1. Pasang pi dan log masuk ke penyedia model.
2. Pasang Tailscale dan sertai tailnet yang sama.
3. Pasang pi-web. Versinya mestilah yang mempunyai **Settings → Machines**.
4. Cari URL-nya dengan `/pi-web status` dan tokennya dengan `/pi-web token`, kedua-duanya dari dalam pi. Gunakan URL `remote:`, dan tinggalkan `?token=` serta semua yang selepasnya. Ia sepatutnya kelihatan seperti `https://machine.tailnet.ts.net:31415`.

**Pada mesin tempat anda membuka pi-web:**

1. Pastikan ia juga mempunyai token. pi-web enggan menambah mesin tanpa token. Jika `/pi-web token` tidak menunjukkan sebarang token, tetapkan satu dengan `/pi-web set-token <token>`, kemudian jalankan `/pi-web restart`. Memulakan semula akan menghentikan sebarang sesi yang sedang berjalan.
2. Buka **Settings → Machines** dan pilih **Add machine**.
3. Masukkan URL Tailscale dan token mesin yang satu lagi, pilih **Test connection**, kemudian simpan.

Pengepala kini mempunyai butang dengan nama mesin semasa. Semua yang ada pada halaman adalah milik mesin itu: projek, sesi, fail, git, jadual, nota, model dan pelayan MCP. Tema, fon, bahasa dan bunyi anda kekal sama pada semua mesin. Anda boleh membuka mesin yang berbeza dalam tab yang berbeza. Untuk membiarkan beberapa tab sesi terbuka serentak, gunakan URL HTTPS Tailscale: melalui `http://127.0.0.1`, tab ketiga boleh berhenti dimuatkan.

| Status | Apa yang perlu dilakukan |
|---|---|
| Sedia | Tiada apa-apa |
| Luar talian | Pastikan mesin itu dihidupkan, bersambung ke Tailscale dan menjalankan pi-web |
| Token ditolak | Tokennya telah berubah. Edit mesin itu dan masukkan token yang baharu |
| Memerlukan kemas kini pi-web | Kemas kini pi-web pada mesin itu |
| pi tiada model yang boleh digunakan | Log masuk ke penyedia model dalam pi pada mesin itu |

Membuang mesin hanya mengeluarkannya daripada senarai; sesinya kekal di tempat asal. Untuk membatalkan akses, contohnya selepas kehilangan komputer riba, tukar `PI_WEB_TOKEN` pada mesin-mesin yang telah ditambahkan kepadanya, kemudian mulakan semula pi-web pada setiap satunya.

Token yang anda masukkan disimpan dalam `~/.pi/agent/pi-web/machines.json`, yang hanya boleh dibaca oleh pengguna anda.

## Sembang Pelayar

Buka halaman sesi dan gunakan ruang karang di bahagian bawah untuk meneruskan sesi itu juga.

- `Enter` menghantar, `Shift+Enter` menyisipkan baris baharu
- Tampal imej terus ke dalam ruang karang, atau pilih imej dengan butang lampirkan
- Pemilih model dan pemilih tahap pemikiran terletak pada bar alat ruang karang — perubahan dikenakan serta-merta pada worker pi yang mendasarinya
- Semasa pi sedang bekerja, `Enter` memasukkan mesej ke dalam baris gilir sehingga larian tamat dan `Ctrl+Enter` (atau `⌘Enter`) mengemudikan respons semasa. Pada telefon, masukkan mesej ke dalam baris gilir dan ketik anak panah pada barisnya untuk mengemudi. Butang henti membatalkan larian
- Taip `/` pada permulaan mesej untuk templat prom dan kemahiran, atau `@` di mana-mana untuk laluan fail atau folder
- Setiap sesi aktif mendapat worker `pi --mode rpc` khususnya sendiri, jadi sesi yang berbeza tidak menghalang satu sama lain

## Permulaan Automatik Semasa Log Masuk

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

> Untuk memulakan perkhidmatan semasa but (sebelum log masuk), gunakan perkhidmatan sistem sebagai ganti:
> salin `init/pi-web.service` ke `/etc/systemd/system/` dan gunakan `sudo systemctl`.

### Windows

Pemasang mengkonfigurasikan ini secara automatik, tanpa memerlukan hak pentadbir: entri
`pi-web` di bawah `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`
melancarkan `~/.config/pi-web/pi-web-start.vbs` semasa log masuk, yang memulakan binari
secara tersembunyi (tanpa tetingkap konsol) selepas memuatkan `~/.config/pi-web/env`
(`PI_WEB_TOKEN`, `PATH`, ...).

Untuk mengurusnya secara manual:

```powershell
# Start / stop
wscript.exe "$HOME\.config\pi-web\pi-web-start.vbs"
taskkill /IM pi-web.exe /F

# Remove auto-start
Remove-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name 'pi-web'
```

Tiada penyeliaan perkhidmatan pada Windows: jika pi-web ranap, ia kekal terhenti
sehingga log masuk seterusnya (launchd/systemd memulakannya semula secara automatik pada
platform lain).
