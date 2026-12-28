# Pemasangan & Penggunaan

## Ciri-ciri

### Kawalan jauh

- Teruskan mana-mana sesi daripada pelayar dengan lampiran teks atau imej
- Pacu respons yang sedang berjalan dengan susulan, atau masukkan mesej ke dalam giliran untuk dihantar apabila ia selesai
- Palet `/` untuk templat prompt dan skill, autolengkap `@` untuk fail dan folder dalam projek
- Mulakan sesi baharu sepenuhnya pada mana-mana laluan projek, terus daripada UI web
- Penukaran model dan pemilih tahap pemikiran dalam pelayar, bagi setiap sesi
- Status worker bagi setiap sesi (melahu / berjalan / ralat) dengan pemulihan automatik apabila ranap
- Berbilang sesi berjalan serentak — mulakan kerja dalam satu, tonton strim yang lain
- Jadual yang menjalankan prompt mengikut pemasa (`/schedules`), setiap larian dalam sesi baharu
- Sembang sampingan btw terapung untuk soalan pantas di sebelah sesi
- Semak git diff yang belum di-commit, komen pada baris, dan hantar semakan itu kepada pi
- `PI_WEB_TOKEN` untuk pendedahan LAN yang selamat — diperlukan secara lalai bagi sebarang pengikatan bukan loopback yang dinyatakan secara jelas

### Membaca sesi

- Layari sesi mengikut projek, cari mengikut nama, dan navigasi pepohon mesej penuh
- Namakan semula sesi, serta arkibkan atau padam sesi atau keseluruhan projek, daripada bar sisi
- Tajuk sesi automatik
- Tab Artifacts untuk fail yang ditulis oleh ejen dan blok kod yang lebih besar; nota dan anotasi dalam bar sisi yang sama
- Paparan Activity: setiap rangkaian pemikiran dan panggilan alat ialah satu baris dalam sembang; klik untuk melihat langkah-langkahnya. Matikannya di bawah **Settings → Session Display**
- Kemas kini berperingkat secara langsung semasa pi masih berjalan (melalui fsnotify; kependaman ~ms)
- Mod ikut untuk memantau hujung sesi aktif
- Pautan terus ke mesej individu
- Penggunaan token, kos, dan model bagi setiap sesi
- Pemberitahuan bunyi, pelayar, dan (melalui HTTPS) tolak apabila respons sudah sedia
- Muat turun sesi sebagai JSONL
- Arahan pi `/web`, `/remote`, `/refresh`, dan `/pi-web` (`status`, `version`, `path`, `token`, `set-token`, `start`, `stop`, `restart`, `remote`, `update`) untuk membuka sesi, QR jauh, penyegerakan sesi, serta mengurus pelayan dan tokennya
- `/skill:pi-web` (`pi-web-ctl`) supaya sesi boleh memacu pi-web dalam bahasa semula jadi: cipta, namakan semula dan hantar mesej kepada sesi, tambah projek, serta urus jadual, scratchpad projek dan tetapan

## Keperluan

- [Go](https://go.dev) 1.25+ (hanya untuk membina daripada sumber)
- `pi` dalam `PATH` anda untuk sembang/penukaran model dalam pelayar
- Pilihan: `gh` untuk memaparkan dan membuka pull request
- Pada Windows: pi memerlukan shell bash untuk alat shellnya — [Git for Windows](https://git-scm.com/download/win) sudah memadai (lihat dokumentasi Windows pi)

## Pasang

### Pakej pi (disyorkan)

```bash
pi install npm:@ygncode/pi-web@beta
```

Arahan tunggal ini:
- Memasang pakej pi npm di bawah direktori pakej pi
- Menjalankan skrip `postinstall` pakej (`install.sh`, atau `install.ps1` pada Windows)
- Memuat turun binari pi-web yang sepadan dengan versi pakej dan platform anda daripada GitHub Releases
- Memasangnya ke `~/.pi/agent/bin/pi-web` (`pi-web.exe` pada Windows)
- Menyediakan mula automatik semasa log masuk (launchd pada macOS, systemd pada Linux, pelancar Run-key pada Windows)
- Mendaftarkan arahan pi `/web`, `/remote`, `/refresh`, dan `/pi-web` (jalankan `/pi-web help` untuk subarahannya, termasuk `token` dan `set-token`)

Penajukan sesi automatik terbina dalam pi-web (bukan sambungan) dan dikonfigurasikan pada halaman `/settings`. Ia dihidupkan secara lalai: pi-web menamakan sesi secara automatik menggunakan heuristik perkataan terbina dalam yang percuma (tanpa AI), dan menajukkan semula pada setiap mesej baharu. Anda boleh bertukar kepada penajukan sekali bagi setiap sesi, dan/atau memilih model untuk menulis tajuk yang lebih bijak sebagai ganti heuristik tersebut.

Pada Linux, mula automatik dikonfigurasikan sebagai perkhidmatan systemd pengguna di `~/.config/systemd/user/pi-web.service`. Pemasang menulis semula `ExecStart`-nya kepada laluan binari sebenar yang dipasang. Jika Tailscale tersedia semasa masa jalan, pi-web menerbitkan pelayan localhost dengan Tailscale Serve HTTPS. Jika systemd pengguna tidak tersedia, jalankannya secara manual dengan `~/.pi/agent/bin/pi-web -o`.

Untuk memasang hanya bagi projek tertentu (dikongsi dengan pasukan anda melalui `.pi/settings.json`):

```bash
pi install -l npm:@ygncode/pi-web@beta
```

Kemudian mulakan semula pi (atau jalankan `/reload`), dan gunakan `/web`, `/pi-web`, `/remote`, `/refresh`. Urus token akses anda dengan `/pi-web token` dan `/pi-web set-token`.

Jika npm terbatal dengan `ENOTEMPTY` semasa menamakan semula `@ygncode/pi-web`, buang direktori sandaran tersembunyi npm yang lapuk dan pasang semula saluran beta:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

### Pemasangan pantas (tiada alat binaan diperlukan)

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Ini memuat turun binari pi-web terkini, memasangnya ke `/usr/local/bin` (`~/.pi/agent/bin` pada Windows), dan menyediakan mula automatik semasa log masuk. Go, Node, atau pi tidak diperlukan.

### Muat turun binari

Binari siap bina dilampirkan pada setiap [GitHub Release](https://github.com/ygncode/pi-web/releases).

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

Bundle frontend dibenamkan oleh `web/assets_embed.go`, jadi `go build` memerlukan
`web/dist` wujud terlebih dahulu. `make build` melakukan kedua-dua langkah mengikut turutan; jika anda membina
secara manual, jalankan `npm --prefix web install && npm --prefix web run build` sebelum
`go build ./cmd/pi-web`.

### Membangunkan di samping instans yang dipasang

Biarkan instans yang dipasang terus berjalan pada port `31415`, kemudian mulakan checkout
sumber dalam mod pembangunan:

```bash
make dev
```

Buka `http://127.0.0.1:31416`. `make dev` menetapkan persekitaran pembangunan dalaman `PI_WEB_DEV=1`,
jadi checkout sumber berkongsi sesi, tetapan, dan data
SQLite dengan instans yang dipasang sambil mengekalkan kunci masa jalan pembangunan
dan fail keadaan yang berasingan. Instans biasa yang dipasang dan dilancarkan secara manual
tidak berubah dan mengekalkan tingkah laku instans tunggal yang asal.

Untuk mengelakkan kerja autonomi berganda, mod pembangunan tidak menjalankan
gelung jadual, penyalir giliran sembang, penajukan automatik, atau pemberitahuan tolak. Permintaan
langsung yang dibuat melalui UI pembangunan masih berfungsi. Jangan pacu sesi sembang
yang sama daripada kedua-dua instans serentak; setiap proses mempunyai pengurus worker
RPC sendiri.

`make dev` memerlukan [Air](https://github.com/air-verse/air) untuk muat semula panas Go:

```bash
go install github.com/air-verse/air@latest
```

`PI_WEB_DEV` ialah kelengkapan harness pembangunan, bukan mod berbilang instans
produksi yang disokong.

## Nyahpasang

```bash
pi remove npm:@ygncode/pi-web@beta
```

Ini menjalankan skrip `preuninstall` pakej (`uninstall.sh`, atau `uninstall.ps1`
pada Windows), yang menghentikan instans yang sedang berjalan dan membuang:

- binari pi-web (`~/.pi/agent/bin/pi-web`, atau `/usr/local/bin/pi-web` untuk pemasangan kendiri)
- fail versi (`~/.pi/agent/pi-web-version`)
- fail keadaan masa jalan (`~/.pi/agent/pi-web/pi-web-state.json`)
- konfigurasi mula automatik (plist launchd pada macOS, perkhidmatan pengguna systemd pada Linux, entri Run-key + skrip pelancar pada Windows)

Data anda dikekalkan supaya pemasangan semula kemudian menyambung dari tempat anda berhenti:
`~/.pi/agent/pi-web.sqlite`, fail sesi anda di bawah `~/.pi/agent/sessions/`,
dan `~/.config/pi-web/env` (termasuk `PI_WEB_TOKEN`). Buang semua itu secara manual jika anda mahu permulaan yang bersih.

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

Secara lalai, pi-web mengikat kepada `127.0.0.1`. Jika Tailscale sedang berjalan dengan MagicDNS **dan `PI_WEB_TOKEN` ditetapkan**, pi-web juga menjalankan `tailscale serve --bg --https=<port> http://127.0.0.1:<port>` dan mencetak URL tailnet HTTPS. Tanpa token, pi-web kekal loopback sahaja dan melangkau Tailscale Serve, jadi rakan tailnet tidak dapat mencapai ejen tanpa pengesahan. Sebarang pengikatan bukan loopback yang dinyatakan secara jelas juga memerlukan `PI_WEB_TOKEN` ditetapkan; berikan `--insecure` untuk mengatasinya bagi ujian setempat.

## Akses Jauh

Biarkan pi-web mendengar secara setempat, kemudian gunakan URL HTTPS Tailscale yang dicetak daripada telefon atau komputer riba anda pada tailnet.

Pada macOS, pasang dan buka Tailscale secara interaktif, luluskan gesaan pentadbir, dan log masuk. Kemudian jalankan `/pi-web restart`, diikuti dengan `/remote`.

Pada Linux, benarkan pengguna anda mengurus Tailscale sebelum memasang/menjalankan pi-web, jika tidak `tailscale serve` mungkin memerlukan sudo dan mula automatik boleh gagal:

```bash
sudo tailscale set --operator=$USER
```

```bash
# 1. Start pi-web with a token so it publishes the Tailscale HTTPS endpoint
PI_WEB_TOKEN=$(openssl rand -hex 16) pi-web

# 2. From any other Tailscale-connected device, open the printed
#    "Tailscale HTTPS" URL and enter the token once.
```

> Secara lalai, pi-web enggan mengikat kepada alamat bukan loopback melainkan `PI_WEB_TOKEN` ditetapkan — jika tidak, sesiapa yang boleh mencapai alamat terikat itu boleh melihat sesi dan menghantar arahan kepada pi. Untuk mengatasi perlindungan ini bagi ujian rangkaian setempat, berikan `--insecure`. **Jangan gunakan `--insecure` pada Tailscale atau mana-mana alamat yang boleh dicapai dari luar mesin anda.**
>
> Klien boleh menghantar token melalui pengepala `Authorization: Bearer <token>`, pengepala `X-Pi-Token`, atau sekali melalui `?token=<token>` (atau gesaan log masuk). Apabila token tiba melalui rentetan pertanyaan, pi-web menetapkan kuki `pi_token` dan mengubah hala ke URL yang sama dengan token dibuang, supaya ia tidak kekal dalam bar alamat atau sejarah pelayar. Utamakan bentuk pengepala untuk skrip dan automasi.

## Gunakan Mesin Anda yang Lain

Satu pi-web boleh memaparkan dan meneruskan sesi pi pada mesin anda yang lain, contohnya komputer meja dan pelayan rumah. Anda membuka pi-web pada satu mesin, dan ia bersambung ke mesin lain melalui Tailscale. Setiap mesin mengekalkan sesi, repo, alat dan log masuk modelnya sendiri.

> **Keselamatan:** sesiapa yang boleh menggunakan pi-web ini boleh menjalankan arahan pada setiap mesin yang anda tambahkan kepadanya. Tambahkan hanya mesin milik anda, rahsiakan kedua-dua token, dan tambahkannya kepada pi-web yang anda percayai sama seperti mesin itu sendiri. Akses adalah sehala: mesin yang anda tambah tidak boleh menggunakan mesin ini.

**Pada setiap mesin yang anda mahu tambah:**

1. Pasang pi dan log masuk ke penyedia model.
2. Pasang Tailscale dan sertai tailnet yang sama.
3. Pasang pi-web. Ia mestilah versi yang mempunyai **Settings → Machines**.
4. Dapatkan URL-nya dengan `/pi-web status` dan tokennya dengan `/pi-web token`, kedua-duanya dari dalam pi. Gunakan URL `remote:`, dan tinggalkan `?token=` serta semua yang selepasnya. Ia sepatutnya kelihatan seperti `https://machine.tailnet.ts.net:31415`.

**Pada mesin tempat anda membuka pi-web:**

1. Pastikan ia juga mempunyai token. pi-web enggan menambah mesin tanpa token. Jika `/pi-web token` menunjukkan tiada, tetapkan satu dengan `/pi-web set-token <token>`, kemudian jalankan `/pi-web restart`. Memulakan semula akan menghentikan sebarang sesi yang sedang berjalan.
2. Buka **Settings → Machines** dan pilih **Add machine**.
3. Masukkan URL Tailscale dan token mesin yang lain, pilih **Test connection**, kemudian simpan.

Pengepala kini mempunyai butang mesin. Ia bermula pada **All machines**, yang memaparkan segala-galanya di satu tempat:

- Bar sisi menyenaraikan projek dan sesi setiap mesin, dikumpulkan mengikut mesin.
- **Manage Projects** mempunyai menu **Machine** untuk memilih mesin yang anda ubah.
- Carian (`⌘K`) mencari sesi pada setiap mesin sebaik sahaja anda menaip.

Bar di bawah kotak mesej menunjukkan jumlah CPU dan memori yang digunakan oleh mesin sesi tersebut. Anda boleh mematikannya di bawah **Settings → Session Display**.

Untuk melihat satu mesin pada satu masa, pilihnya daripada butang pengepala. pi-web mengingati pilihan anda dalam pelayar ini.

Setiap sesi masih berjalan pada mesinnya sendiri, dan kotak mesej menunjukkan mesin yang mana. Fail, git, nota, model dan pelayan MCP sesi tersebut milik mesin itu, begitu juga jadualnya. Tema, fon, bahasa dan bunyi anda kekal sama pada semua mesin. Anda boleh membuka sesi daripada mesin berlainan dalam tab yang berbeza. Untuk membiarkan beberapa tab sesi terbuka serentak, gunakan URL HTTPS Tailscale: melalui `http://127.0.0.1`, tab ketiga boleh berhenti dimuatkan.

### Tetapan untuk beberapa mesin

**Settings** pada pi-web yang anda buka mengurus semua mesin anda.

- **Satu set untuk semua mesin:** tema, fon, bahasa, bunyi, pemberitahuan dan apa yang dipaparkan oleh sesi. Ubah sekali dan ia terpakai pada sesi setiap mesin.
- **Berasingan bagi setiap mesin:** model lalai, pelayan MCP, jadual, tajuk sesi dan beberapa pilihan lain. Pilih mesin di bahagian atas seksyen, kemudian ubah tetapannya. **Schedules** menyenaraikan semua mesin serentak.

Halaman **Schedules** menyenaraikan jadual setiap mesin. Setiap satu berjalan pada mesin yang memilikinya, dan hanya semasa pi-web berjalan di situ.

Anda tidak boleh mengubah tetapan mesin semasa ia luar talian. Mesin yang lain terus berfungsi.

### Status mesin

| Status | Apa yang perlu dilakukan |
|---|---|
| Sedia | Tiada |
| Luar talian | Mesin lain terus berfungsi. Periksa bahawa mesin itu hidup, bersambung ke Tailscale dan menjalankan pi-web |
| Token ditolak | Tokennya telah berubah. Edit mesin itu dan masukkan token baharu |
| Perlukan kemas kini pi-web | Kemas kininya dari sini, lihat di bawah |
| pi tiada model yang boleh digunakan | Log masuk ke penyedia model dalam pi pada mesin tersebut |

### Kemas kini pi-web pada mesin anda

**Settings → Machines** menunjukkan versi setiap mesin, termasuk mesin yang sedang anda gunakan. **Check for updates** mencari keluaran baharu. **Update** mengemas kini satu mesin, dan **Update all** mengemas kini setiap mesin yang memerlukannya. Anda boleh menutup halaman itu sementara menunggu.

- pi-web dimulakan semula pada setiap mesin selepas kemas kininya. **Ini menghentikan sesi yang sedang dijalankan oleh pi-web di situ**, dan pi-web menyenaraikan bilangannya sebelum anda mengesahkan. Jika sesi lain bermula di situ sebelum permulaan semula, pi-web tidak dimulakan semula: mesin itu terus menjalankan versi lama, dan anda boleh mengemas kininya semula kemudian. Mesej yang dihantar dalam saat-saat terakhir sebelum permulaan semula masih boleh hilang, jadi elakkan memulakan kerja pada mesin semasa ia sedang dikemas kini.
- **Update all** mengemas kini mesin lain dahulu dan mesin yang sedang anda gunakan paling akhir. Jika satu gagal, ia berhenti di situ dan menunjukkan apa yang tidak kena.
- Mesin yang dimatikan, menolak tokennya atau menjalankan binaan pembangunan dikecualikan.
- Jika anda memulakan pi-web secara manual pada sesebuah mesin, tiada apa yang dapat memulakannya semula selepas kemas kini. pi-web kemudian memasang kemas kini itu dan meminta anda memulakannya semula di situ. Versi beta.45 dan yang lebih lama tidak dapat mengesan perkara ini: pi-web berhenti di situ, dan anda perlu memulakannya semula.

Anda juga boleh meminta pi, contohnya "update pi-web on all my machines".

Membuang mesin hanya mengeluarkannya daripada senarai; sesinya kekal di tempat asal. Untuk membatalkan akses, contohnya selepas kehilangan komputer riba, tukar `PI_WEB_TOKEN` pada mesin yang telah ditambahkan kepadanya, kemudian mulakan semula pi-web pada setiap satu.

Token yang anda masukkan disimpan dalam `~/.pi/agent/pi-web/machines.json`, yang hanya boleh dibaca oleh pengguna anda.

### Headless: mesin tanpa halaman web sendiri

Jika anda hanya menggunakan sesebuah mesin melalui pi-web lain, anda boleh mematikan halaman webnya sendiri. Ini dipanggil mod headless. Ia pi-web yang sama: sesi, jadual dan tetapan berfungsi seperti sebelumnya, tetapi hanya daripada pi-web yang mesin itu ditambahkan kepadanya. Alamat mesin itu sendiri tidak memaparkan sebarang halaman dan tiada borang log masuk.

Tambahkan mesin itu kepada pi-web utama anda dahulu dan periksa bahawa statusnya **Ready**.

**Hidupkannya.** Pada mesin yang tidak sepatutnya mempunyai halaman:

1. Tambah baris ini ke `~/.config/pi-web/env`:

   ```
   PI_WEB_HEADLESS=1
   ```

2. Jalankan `/pi-web restart` dalam pi. Ini menghentikan sesi yang sedang berjalan pada mesin tersebut.

**Matikannya.** Buang baris itu, kemudian jalankan `/pi-web restart` sekali lagi.

Jika anda memulakan pi-web secara manual, gunakan `pi-web --headless` sebagai gantinya. Mod headless memerlukan token: pi-web tidak akan bermula tanpanya.

> Semasa mesin berada dalam mod headless dan pi-web utama anda dimatikan, anda tidak dapat mencapai mesin itu daripada pelayar. Anda masih boleh menggunakan pi dalam terminalnya.

## Sembang Pelayar

Buka halaman sesi dan gunakan komposer di bahagian bawah untuk meneruskan sesi yang tepat itu.

- `Enter` menghantar, `Shift+Enter` memasukkan baris baharu
- Tampal imej terus ke dalam komposer, atau pilihnya dengan butang lampir
- Pemilih model dan pemilih tahap pemikiran terletak dalam bar alat komposer — perubahan terpakai serta-merta pada worker pi yang mendasarinya
- Semasa pi sedang bekerja, `Enter` memasukkan mesej ke dalam giliran sehingga larian tamat dan `Ctrl+Enter` (atau `⌘Enter`) memacu respons semasa. Pada telefon, masukkan mesej ke dalam giliran dan ketik anak panah pada barisnya untuk memacu. Butang henti membatalkan larian
- Taip `/` di permulaan mesej untuk templat prompt dan skill, atau `@` di mana-mana untuk laluan fail atau folder
- Setiap sesi aktif mendapat worker `pi --mode rpc` khususnya sendiri, jadi sesi yang berlainan tidak menyekat satu sama lain

## Mula Automatik Semasa Log Masuk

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

> Supaya perkhidmatan bermula semasa but (sebelum log masuk), gunakan perkhidmatan sistem sebagai gantinya:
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

Tiada penyeliaan perkhidmatan pada Windows: jika pi-web ranap, ia kekal mati
sehingga log masuk seterusnya (launchd/systemd memulakannya semula secara automatik pada
platform lain).

## Penyelesaian Masalah

### Penyedia berfungsi dalam terminal, tetapi modelnya tiada dalam pi-web

Penyedia itu mungkin mendapat log masuknya daripada pemboleh ubah yang anda tetapkan dalam `~/.zshrc` atau `~/.bashrc`. pi-web yang bermula semasa log masuk tidak membaca fail tersebut. Letakkan pemboleh ubah itu dalam `~/.config/pi-web/env` juga.

Sebagai contoh, jika Claude Code log masuk dengan `CLAUDE_CODE_OAUTH_TOKEN`:

1. Tambah baris ini ke `~/.config/pi-web/env`, tanpa `export` dan tanpa tanda petik:

   ```
   CLAUDE_CODE_OAUTH_TOKEN=your-token-here
   ```

2. Jalankan `/pi-web restart` dalam pi. Ini menghentikan sesi yang sedang dijalankan oleh pi-web.

Model-model itu kemudiannya muncul dalam pemilih model. Jika anda menukar token kemudian, tukar juga dalam fail ini, dan mulakan semula sekali lagi.

Pada macOS, ini memerlukan versi yang lebih baharu daripada beta.45. Jika anda memulakan pi-web secara manual pada macOS atau Linux, ia tidak membaca fail ini: ia menggunakan pemboleh ubah terminal tempat anda memulakannya.
