# Pasang pi-web

Satu baris arahan memasang apa yang belum ada: pi, pi-web dan arahan pi-web dalam pi. Ia bertanya dahulu sebelum memasang pi, dan pemasang pi sendiri boleh turut memasang Node.js.

Pada macOS dan Linux, dalam terminal:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Pada Windows, dalam PowerShell, bukan sebagai pentadbir:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Kemudian buka `http://127.0.0.1:31415`. Jika pi baru pada komputer ini, ia perlukan model, sekali sahaja: buka terminal baharu, jalankan `pi`, taip `/login` dan pilih penyedia.

- Jika Linux yang baru dipasang tiada `curl`, pasang `curl` dahulu, contohnya dengan `sudo apt install curl`.
- Pada Windows, ia juga menawarkan Git for Windows, yang diperlukan oleh pi untuk arahan shell.
- Kami telah mencubanya pada komputer ujian yang masih kosong dengan Linux, macOS (Apple silicon), Windows Server 2025 dan Windows 11 pada ARM. Kami belum mencuba Windows 10, atau Windows tanpa hak pentadbir.

### Dengan pi

Jika anda sudah ada pi, caranya sama pada semua sistem:

```bash
pi install npm:@ygncode/pi-web@beta
```

Kemudian buka `http://127.0.0.1:31415`, atau taip `/web` dalam pi.

### Dengan npm 12

Semak versi anda dengan `npm -v`. Dengan npm 12, `pi install` perlukan satu langkah tambahan: mulakan pi dalam terminal dan taip ini sekali.

```text
/pi-web install
```

npm 12 tidak menjalankan pemasang sesebuah pakej sebelum anda meluluskannya. Jadi pi memaparkan "Installed", tetapi program pi-web masih belum ada. pi memberitahu anda tentangnya apabila ia dimulakan.

**Kemas kini:** mulai beta.49, butang kemas kini dan `/pi-web update` tidak memerlukan apa-apa langkah tambahan. Program lama masih kekal selepas

- kemas kini daripada beta.48 atau lebih lama
- `pi update` atau `pi install`

Kemudian mulakan pi semula dan taip `/pi-web install`. Ia bertanya dahulu, kerana ia memulakan semula pi-web dan menghentikan pelaksanaan yang dimulakan oleh pi-web.

Jika `/pi-web install` tidak dikenali, pakej anda ialah beta.48 atau lebih lama. Arahan berikut memasang programnya:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Jika anda memasangnya dengan `-l`, gunakan folder `.pi/npm` projek itu.

Kami hanya menguji cara ini pada Linux.

## Apa yang anda perlukan

- **[pi](https://pi.dev)**, versi 0.80.5 atau lebih baharu, yang sudah log masuk ke penyedia model. Baris arahan untuk komputer baharu boleh memasangnya.
- **macOS, Linux atau Windows**, pada pemproses Intel/AMD atau ARM.
- **Pada Windows**, shell bash untuk pi, contohnya daripada [Git for Windows](https://git-scm.com/download/win).
- **Pilihan:** [Tailscale](https://tailscale.com) untuk membuka pi-web pada peranti lain, dan GitHub CLI `gh` untuk melihat dan membuka pull request.

## Apa yang dilakukan oleh arahan itu

Dengan npm 12, tiga perkara pertama hanya berlaku selepas [`/pi-web install`](#with-npm-12).

- Ia memuat turun program pi-web untuk komputer anda ke dalam `~/.pi/agent/bin`.
- Ia mencipta token akses dalam `~/.config/pi-web/env`, melainkan anda sudah ada.
- Ia memulakan pi-web, dan memulakannya semula setiap kali anda log masuk.
- Ia menambah arahan `/web`, `/remote`, `/refresh` dan `/pi-web` pada pi. Dalam pi yang sudah terbuka, jalankan `/reload` untuk mendapatkannya.

### Pasang untuk satu projek

Dengan `-l`, pi merekodkan pakej itu dalam `.pi/settings.json` projek semasa, supaya orang lain yang menggunakan projek itu turut mendapatnya:

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## Pasang tanpa pakej pi

Sehingga awal Januari 2027, baris arahan untuk komputer baharu hanya memasang programnya: ke dalam `/usr/local/bin`, atau `~/.pi/agent/bin` pada Windows. Arahan dalam pi tidak disertakan. Kini ia meletakkan program ke dalam `~/.pi/agent/bin` dan menambah pakej pi. Anda hanya mendapat program itu sahaja jika pi tiada dan anda tidak membenarkannya memasang pi.

Jika pi-web anda ada dalam `/usr/local/bin`, [baris arahan yang sama](#install-pi-web) mengemaskininya di situ, tanpa arahan dalam pi. Untuk mendapatkan arahan itu, tunggu sehingga tiada apa-apa yang sedang berjalan, buang program tersebut, kemudian jalankan [baris arahan itu](#install-pi-web) sekali lagi:

```bash
sudo rm -f /usr/local/bin/pi-web /usr/local/bin/pi-web-ctl ~/.pi/agent/bin/pi-web
```

Selepas itu pi-web dimulakan daripada `~/.pi/agent/bin`. Sesi, tetapan dan token anda kekal. Lakukan perkara yang sama jika anda telah menjalankan `pi install` sedangkan program lama masih ada: jika tidak, akan ada dua program, dan baris arahan itu hanya mengemas kini yang lama.

## Muat turun program sendiri

Setiap [keluaran di GitHub](https://github.com/ygncode/pi-web/releases) mempunyai fail-fail ini:

| Komputer | Fail |
|---|---|
| Mac dengan Apple silicon | `pi-web-darwin-arm64` |
| Mac dengan Intel | `pi-web-darwin-amd64` |
| Linux, Intel atau AMD | `pi-web-linux-amd64` |
| Linux, ARM | `pi-web-linux-arm64` |
| Windows, Intel atau AMD | `pi-web-windows-amd64.exe` |
| Windows, ARM | `pi-web-windows-arm64.exe` |

Pada macOS dan Linux, jadikan fail itu boleh dilaksanakan dan mulakannya:

```bash
chmod +x pi-web-linux-amd64
./pi-web-linux-amd64 -o
```

`-o` membuka pelayar. pi-web yang dimulakan dengan cara ini tidak dimulakan semula semasa log masuk; lihat [Mula semasa log masuk](#start-at-login).

## Bina daripada kod sumber

Anda perlukan [Go](https://go.dev) 1.26 atau lebih baharu, dan Node.js.

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

Gunakan `make build`, bukan `go build` sahaja: halaman web dibina dahulu dan menjadi sebahagian daripada program. Untuk menjalankan binaan anda sebagai ganti yang telah dipasang, lihat [Jalankan binaan anda sendiri](https://github.com/ygncode/pi-web#run-your-own-build).

## Kemas kini

pi-web mencari versi baharu setiap enam jam. Apabila ada versi baharu, **Versi** dalam menu sesi (**⋯**) memaparkannya, dengan butang untuk mengemas kini dan memulakan semula. Dalam pi, `/pi-web update` melakukan perkara yang sama, tetapi ia tidak bertanya dahulu.

**Dengan npm 12,** kemas kini daripada beta.48 atau lebih lama membiarkan program lama di tempatnya. [Apa yang perlu dilakukan](#with-npm-12)

Ini berfungsi untuk pi-web yang anda pasang melalui pi. Jika anda menggunakan [skrip tanpa pakej pi](#install-without-the-pi-package), jalankan skrip itu sekali lagi. Jika anda memuat turun atau membina program itu sendiri, lakukan semula langkah tersebut.

Kemas kini memulakan semula pi-web. Ini menghentikan pelaksanaan yang dimulakan oleh pi-web dan menamatkan [terminal](browser-terminal.md) yang terbuka, kecuali [pada Linux](#on-linux-sessions-go-on-while-pi-web-restarts) dan [pada Mac](#on-a-mac-they-go-on-too), yang membolehkannya diteruskan. Sesi itu sendiri disimpan. Program yang dimulakan oleh pi di latar belakang juga boleh tamat. Tetingkap itu menyatakan bilangan pelaksanaan dan terminal yang ada sebelum anda menekan butang, serta bilangan kerja latar belakang yang diketahuinya. Jika pelaksanaan atau terminal baharu bermula sementara itu, pi-web tidak dimulakan semula dan bertanya sekali lagi.

Jika anda memulakan pi-web secara manual pada macOS atau Linux, ia mungkin kekal tidak berjalan selepas kemas kini sehingga anda memulakannya semula. Tetingkap itu memberi amaran kepada anda.

**Versi** sentiasa mengemas kini pi-web yang anda buka, walaupun semasa anda melihat sesi pada mesin lain. Jika anda ada beberapa mesin, kemas kini kesemuanya dari **Tetapan → Mesin**. [Cara ia berfungsi](machines.md#update-pi-web-on-your-machines) Komputer yang anda sambungkan ke laman web piremotecontrol juga boleh [dikemas kini dari sana](remote-access.md#update-pi-web-from-the-website).

### Pada Linux, sesi diteruskan semasa pi-web dimulakan semula

Mulai beta.64, jawapan yang sedang dijana, panggilan alat dan arahan `!` diteruskan semasa pi-web dimulakan semula, dikemas kini atau ranap, begitu juga kerja latar belakang sesebuah sesi. Halaman itu memaparkannya semula selepas itu. Ini memerlukan pi-web yang berjalan sebagai perkhidmatan systemd, seperti yang disediakan oleh pemasang. [Terminal juga begitu](browser-terminal.md#on-linux-shells-go-on-while-pi-web-restarts).

- Kemas kini ke beta.64 itu sendiri masih menghentikan sesi yang sedang berjalan, kerana versi lama yang melakukannya. Terminal yang anda buka dalam beta.63 diteruskan.
- Tetingkap sebelum kemas kini hanya menyenaraikan apa yang akan tamat.
- `/pi-web stop` dan menyahpasang menamatkan semuanya. Semuanya juga tamat jika pi-web tidak berjalan selama 10 minit, dan apabila komputer dimulakan semula.
- Sebelum anda memasang versi lama secara manual, taip `/pi-web stop`. Jika tidak, dua pi boleh bekerja pada satu sesi.

Pada Windows dan dengan pi-web yang anda mulakan secara manual, semuanya tamat bersama pi-web.

### Pada Mac, ia juga diteruskan

Mulai beta.65, sesi yang sedang berjalan dan terminal yang terbuka juga diteruskan semasa pi-web dimulakan semula, dikemas kini atau ranap pada Mac. Perkara di atas tentang 10 minit, `/pi-web stop`, menyahpasang dan versi lama juga sama di sana.

- **Kemas kini ke beta.65 itu sendiri masih menamatkannya sekali.** Tetingkap itu menyenaraikannya terlebih dahulu.
- **Tidak dalam sesetengah folder:** dalam Desktop, Documents, Downloads, iCloud Drive, folder awan lain dan pada cakera lain, ia tamat bersama pi-web seperti dahulu. macOS melindungi folder ini, dan kebenaran yang anda berikan kepada pi-web mungkin tidak terpakai pada apa yang diteruskan tanpanya. Tetingkap sebelum kemas kini menyenaraikan apa yang akan tamat.
- Jika sesi dalam folder lain membuka sesuatu dalam folder sedemikian selepas dimulakan semula, macOS boleh menolaknya atau bertanya kepada anda.
- Kami belum mencuba Mac yang tidur sementara itu, atau Mac yang benar-benar meminta kebenaran tersebut.

### Kemas kini secara automatik

pi-web mengemas kini dirinya pada waktu malam. Ciri ini **dihidupkan** melainkan anda mematikannya, bagi setiap komputer secara berasingan: **Tetapan → Mesin → Kemas kini secara automatik**, atau `pi-web-ctl server auto-update off`. Setelah dimatikan, ia kekal dimatikan.

**Anda diberitahu sebelum kemas kini pertama.** Satu notis dalam pi-web memaklumkannya sekali, dengan butang untuk mematikannya. Kemas kini pertama berlaku sekurang-kurangnya 24 jam selepas anda melihat notis itu. Komputer yang pi-webnya tidak pernah dibuka oleh sesiapa tidak mengemas kini dirinya.

Ia hanya mengemas kini apabila semua syarat ini dipenuhi:

- Waktu pada komputer itu antara 02:00 dan 05:00, dan komputer itu dihidupkan.
- Selama 30 minit tiada apa-apa yang berjalan: tiada sesi, tiada terminal, tiada kerja latar belakang yang diketahui oleh pi-web. Tiada juga [jadual](schedules.md) yang akan berjalan tidak lama lagi.
- Versi baharu itu sudah dikeluarkan selama 12 jam. Jika ia didapati rosak dalam tempoh itu, kami masih boleh menariknya balik.

Kali berikutnya anda membuka pi-web, ia memberitahu sekali versi yang digunakan sekarang, atau masalah yang berlaku. Jika versi baharu tidak dapat dimulakan, versi lama dikembalikan, dan pi-web tidak mencuba versi itu lagi dengan sendirinya. Jika versi itu tidak dapat dipasang, contohnya tanpa rangkaian, pi-web mencubanya paling banyak pada tiga malam. Begitu juga jika sesuatu mula berjalan pada komputer itu setiap kali.

Ini tidak berfungsi pada Windows, jika anda memulakan pi-web secara manual, jika tetapan pi mengekalkan pi-web pada satu versi, atau jika pi menggunakan pengurus pakej selain npm. Suis itu kemudian menyatakan sebabnya.

## Mula semasa log masuk

Pemasang menyediakan perkara ini:

| Sistem | Cara ia dimulakan |
|---|---|
| macOS | launchd, `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | perkhidmatan pengguna systemd, `~/.config/systemd/user/pi-web.service` |
| Windows | Satu entri dalam Run key pada registry, yang memulakan pi-web tanpa tetingkap |

Pada macOS dan Linux, ia juga dimulakan semula selepas ranap. Pada Windows tidak. Pada ketiga-tiga sistem, sesi pi yang baharu memulakan pi-web jika ia tidak berjalan.

`/pi-web start`, `/pi-web stop` dan `/pi-web restart` berfungsi pada ketiga-tiga sistem. Selepas dihentikan, pi-web tidak berjalan sehingga log masuk berikutnya atau sehingga anda memulakan pi semula. Pada Linux, anda juga boleh menggunakan systemd:

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

Perkhidmatan pengguna Linux bermula apabila anda log masuk. Supaya pi-web berjalan sejak komputer dihidupkan, contohnya pada pelayan, benarkan perkhidmatan anda berjalan tanpa log masuk:

```bash
sudo loginctl enable-linger $USER
```

## Gunakan mesin anda yang lain

Satu pi-web boleh memaparkan dan menyambung sesi pi pada komputer anda yang lain. Perkara ini ada halamannya sendiri: [Beberapa mesin](machines.md).

## Nyahpasang

Taip ini dalam pi, dalam terminal:

```text
/pi-web uninstall
```

Ia bertanya dahulu. Kemudian ia menghentikan pi-web, pelaksanaan yang dimulakannya dan terminalnya yang terbuka, serta membuang program, permulaan semasa log masuk dan pakej pi. Mulakan semula pi selepas itu, supaya arahan pi-webnya turut hilang.

- Mulai beta.64, anda juga boleh melakukannya dalam terminal pi-web. Terminal itu tamat pada langkah terakhir. Dengan beta.63 pada Linux, gunakan terminal lain: di terminal pi-web, proses menyahpasang terhenti separuh jalan.
- `pi remove` sahaja membiarkan pi-web terus berjalan, kerana npm tidak lagi menjalankan skrip nyahpasang milik sesebuah pakej.
- Jika anda menggunakan Tailscale, buang juga alamat itu: `tailscale serve --https=31415 off`.
- Jika anda menggunakan [laman web piremotecontrol](remote-access.md#the-piremotecontrol-website), menyahpasang membuang kuncinya di sini. Jika pi-web lain pada komputer ini mungkin menggunakan kunci itu, kunci tersebut dikekalkan, dan penyahpasang memberitahu lokasinya dan cara membuangnya. Keluarkan juga komputer itu daripada senarai di laman web, dalam **Settings → Machines**.

### Dengan beta.48 atau lebih lama

Versi ini tiada `/pi-web uninstall`. Jalankan sendiri skrip nyahpasangnya, kemudian buang pakej itu.

macOS dan Linux:

```bash
PI_WEB_INSTALL_DIR=~/.pi/agent/bin bash ~/.pi/agent/npm/node_modules/@ygncode/pi-web/uninstall.sh
pi remove npm:@ygncode/pi-web@beta
```

Windows, dalam PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\.pi\agent\npm\node_modules\@ygncode\pi-web\uninstall.ps1"
pi remove npm:@ygncode/pi-web@beta
```

### Tanpa pakej pi

Jika anda [memasang tanpa pakej pi](#install-without-the-pi-package) pada macOS atau Linux, jalankan ini:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/uninstall.sh | bash
```

### Data anda

Data anda kekal dalam semua keadaan: sesi dalam `~/.pi/agent/sessions`, pangkalan data `~/.pi/agent/pi-web.sqlite` dan token dalam `~/.config/pi-web/env`. Padamkannya secara manual jika anda tidak lagi mahukannya.
