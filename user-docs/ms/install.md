# Pasang pi-web

Cara paling cepat ialah melalui pi:

```bash
pi install npm:@ygncode/pi-web@beta
```

Kemudian buka `http://127.0.0.1:31415`, atau taip `/web` dalam pi.

### Dengan npm 12

Semak versi anda dengan `npm -v`. Dengan npm 12, satu langkah lagi diperlukan: mulakan pi dalam terminal dan taip ini sekali sahaja.

```text
/pi-web install
```

npm 12 tidak menjalankan pemasang sesuatu pakej sehingga anda membenarkannya. Jadi pi memaparkan "Installed", tetapi program pi-web masih belum ada. pi memberitahu anda tentang hal ini apabila ia bermula.

**Kemas kini:** mulai beta.49, butang kemas kini dan `/pi-web update` tidak memerlukan langkah tambahan. Program lama masih ada selepas

- kemas kini daripada beta.48 atau lebih lama
- `pi update` atau `pi install`

Kemudian mulakan pi semula dan taip `/pi-web install`. Ia bertanya dahulu, kerana ia memulakan semula pi-web dan menghentikan larian yang dimulakan oleh pi-web.

Jika `/pi-web install` tidak dikenali, pakej anda ialah beta.48 atau lebih lama. Perintah berikut memasang programnya:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Jika anda memasang dengan `-l`, gunakan folder `.pi/npm` projek itu.

Kami telah menguji perkara ini pada Linux sahaja.

## Apa yang anda perlukan

- **[pi](https://pi.dev)**, versi 0.80.5 atau lebih baharu, yang sudah log masuk ke penyedia model.
- **macOS, Linux atau Windows**, pada pemproses Intel/AMD atau ARM.
- **Pada Windows**, shell bash untuk pi, contohnya daripada [Git for Windows](https://git-scm.com/download/win).
- **Pilihan:** [Tailscale](https://tailscale.com) untuk membuka pi-web pada peranti lain, dan GitHub CLI `gh` untuk melihat dan membuka pull request.

## Apa yang dilakukan oleh perintah itu

Dengan npm 12, tiga perkara pertama hanya berlaku selepas [`/pi-web install`](#with-npm-12).

- Ia memuat turun program pi-web untuk komputer anda ke dalam `~/.pi/agent/bin`.
- Ia mencipta token akses dalam `~/.config/pi-web/env`, kecuali jika anda sudah memilikinya.
- Ia memulakan pi-web, dan memulakannya semula pada setiap log masuk.
- Ia menambah perintah `/web`, `/remote`, `/refresh` dan `/pi-web` pada pi. Dalam pi yang sudah terbuka, jalankan `/reload` untuk mendapatkannya.

### Pasang untuk satu projek

Dengan `-l`, pi merekodkan pakej itu dalam `.pi/settings.json` projek semasa, supaya orang lain yang menggunakan projek itu turut mendapatnya:

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## Pasang tanpa pakej pi

Cara ini hanya memasang program dan memulakannya semasa log masuk. Perintah dalam pi dan `pi-web-ctl` tidak disertakan.

macOS dan Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows, dalam PowerShell:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Program dipasang ke `/usr/local/bin`, atau ke `~/.pi/agent/bin` pada Windows.

## Muat turun program sendiri

Setiap [keluaran di GitHub](https://github.com/ygncode/pi-web/releases) mempunyai fail berikut:

| Komputer | Fail |
|---|---|
| Mac dengan Apple silicon | `pi-web-darwin-arm64` |
| Mac dengan Intel | `pi-web-darwin-amd64` |
| Linux, Intel atau AMD | `pi-web-linux-amd64` |
| Linux, ARM | `pi-web-linux-arm64` |
| Windows, Intel atau AMD | `pi-web-windows-amd64.exe` |
| Windows, ARM | `pi-web-windows-arm64.exe` |

Pada macOS dan Linux, jadikan fail itu boleh laksana dan mulakannya:

```bash
chmod +x pi-web-linux-amd64
./pi-web-linux-amd64 -o
```

`-o` membuka pelayar. pi-web yang anda mulakan dengan cara ini tidak bermula semula semasa log masuk; lihat [Mula semasa log masuk](#start-at-login).

## Bina daripada kod sumber

Anda memerlukan [Go](https://go.dev) 1.26 atau lebih baharu, dan Node.js.

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

Gunakan `make build`, bukan `go build` sahaja: halaman web dibina dahulu dan menjadi sebahagian daripada program. Untuk menjalankan binaan anda sebagai ganti yang dipasang, lihat [Jalankan binaan anda sendiri](https://github.com/ygncode/pi-web#run-your-own-build).

## Kemas kini

pi-web menyemak versi baharu setiap enam jam. Apabila ada versi baharu, **Versi** dalam menu sesi (**⋯**) memaparkannya, bersama butang untuk mengemas kini dan memulakan semula. Dalam pi, `/pi-web update` melakukan perkara yang sama, tetapi ia tidak bertanya dahulu.

**Dengan npm 12,** kemas kini daripada beta.48 atau lebih lama membiarkan program lama di tempatnya. [Apa yang perlu dilakukan](#with-npm-12)

Ini berfungsi untuk pi-web yang anda pasang melalui pi. Jika anda menggunakan [skrip tanpa pakej pi](#install-without-the-pi-package), jalankan skrip itu sekali lagi. Jika anda memuat turun atau membina program itu sendiri, lakukannya sekali lagi.

Kemas kini memulakan semula pi-web. Ini menghentikan larian yang dimulakan oleh pi-web dan menamatkan [terminal](browser-terminal.md) yang terbuka. Sesi itu sendiri dikekalkan. Program yang dimulakan oleh pi di latar belakang juga mungkin tamat. Tetingkap itu menyatakan bilangan larian dan terminal yang ada sebelum anda menekan butang, serta bilangan kerja latar belakang yang diketahuinya. Jika larian atau terminal baharu bermula sementara itu, pi-web tidak dimulakan semula dan bertanya sekali lagi.

Jika anda memulakan pi-web secara manual pada macOS atau Linux, ia mungkin kekal tidak berjalan selepas kemas kini sehingga anda memulakannya semula. Tetingkap itu memberi amaran kepada anda.

**Versi** sentiasa mengemas kini pi-web yang anda buka, termasuk semasa anda melihat sesi pada mesin lain. Jika anda mempunyai beberapa mesin, kemas kini semuanya dari **Tetapan → Mesin**. [Cara ia berfungsi](machines.md#update-pi-web-on-your-machines) Komputer yang anda sambungkan ke laman web piremotecontrol juga boleh [dikemas kini dari sana](remote-access.md#update-pi-web-from-the-website).

### Kemas kini secara automatik

pi-web juga boleh mengemas kini dirinya pada waktu malam. Ciri ini **dimatikan** sehingga anda menghidupkannya, secara berasingan bagi setiap komputer: **Tetapan → Mesin → Kemas kini secara automatik**, atau `pi-web-ctl server auto-update on`.

Ia hanya mengemas kini apabila semua syarat ini dipenuhi:

- Waktu pada komputer itu antara 02:00 dan 05:00, dan komputer itu dihidupkan.
- Selama 30 minit tiada apa-apa yang berjalan: tiada sesi, tiada terminal, tiada kerja latar belakang yang diketahui oleh pi-web. Tiada juga [jadual](schedules.md) yang akan bermula tidak lama lagi.
- Versi baharu itu telah dikeluarkan selama 12 jam. Jika versi itu didapati rosak dalam tempoh tersebut, kami masih boleh menariknya balik.

Apabila anda membuka pi-web selepas itu, ia memberitahu sekali sahaja versi yang dimilikinya sekarang, atau masalah yang berlaku. Jika versi baharu tidak dapat bermula, versi lama dikembalikan, dan pi-web tidak mencuba versi itu lagi dengan sendirinya. Jika versi itu tidak dapat dipasang, contohnya kerana tiada rangkaian, pi-web mencubanya pada tiga malam paling banyak. Begitu juga jika setiap kali ada sesuatu yang mula berjalan pada komputer itu.

Ciri ini tidak berfungsi pada Windows, jika anda memulakan pi-web secara manual, jika tetapan pi mengekalkan pi-web pada satu versi, atau jika pi menggunakan pengurus pakej selain npm. Halaman itu kemudian menyatakan sebabnya.

## Mula semasa log masuk

Pemasang menyediakan perkara ini:

| Sistem | Cara ia bermula |
|---|---|
| macOS | launchd, `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | Perkhidmatan pengguna systemd, `~/.config/systemd/user/pi-web.service` |
| Windows | Entri dalam kunci Run pada registry, yang memulakan pi-web tanpa tetingkap |

Pada macOS dan Linux, ia juga bermula semula selepas ranap. Pada Windows, tidak. Pada ketiga-tiganya, sesi pi baharu memulakan pi-web jika ia tidak berjalan.

`/pi-web start`, `/pi-web stop` dan `/pi-web restart` berfungsi pada ketiga-tiganya. Selepas dihentikan, pi-web kekal tidak berjalan sehingga log masuk seterusnya atau sehingga anda memulakan pi semula. Pada Linux, anda juga boleh menggunakan systemd:

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

Perkhidmatan pengguna Linux bermula apabila anda log masuk. Untuk memastikan pi-web berjalan sejak but, contohnya pada pelayan, benarkan perkhidmatan anda berjalan tanpa log masuk:

```bash
sudo loginctl enable-linger $USER
```

## Gunakan mesin anda yang lain

Satu pi-web boleh memaparkan dan menyambung sesi pi pada komputer anda yang lain. Perkara ini ada halamannya sendiri: [Beberapa mesin](machines.md).

## Nyahpasang

Taip ini dalam pi, di terminal:

```text
/pi-web uninstall
```

Ia bertanya dahulu. Kemudian ia menghentikan pi-web dan larian yang dimulakan oleh pi-web, serta membuang program, permulaan semasa log masuk dan pakej pi. Mulakan semula pi selepas itu, supaya perintah pi-web di dalamnya turut hilang.

- `pi remove` sahaja membiarkan pi-web terus berjalan, kerana npm tidak lagi menjalankan skrip nyahpasang milik pakej.
- Jika anda menggunakan Tailscale, buang juga alamatnya: `tailscale serve --https=31415 off`.
- Jika anda menggunakan [laman web piremotecontrol](remote-access.md#the-piremotecontrol-website), proses nyahpasang membuang kuncinya di sini. Jika pi-web lain pada komputer ini mungkin menggunakan kunci itu, kunci itu dikekalkan, dan penyahpasang menyatakan lokasinya serta cara membuangnya. Buang juga komputer itu di laman web, dalam **Tetapan → Mesin**.

### Dengan beta.48 atau lebih lama

Versi ini tidak mempunyai `/pi-web uninstall`. Jalankan sendiri skrip nyahpasangnya, kemudian buang pakej itu.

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

Data anda dikekalkan dalam semua keadaan: sesi dalam `~/.pi/agent/sessions`, pangkalan data `~/.pi/agent/pi-web.sqlite` dan token dalam `~/.config/pi-web/env`. Padamkannya secara manual jika anda tidak memerlukannya lagi.
