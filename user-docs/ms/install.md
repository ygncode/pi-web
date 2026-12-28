# Pasang pi-web

Cara terpantas adalah melalui pi:

```bash
pi install npm:@ygncode/pi-web@beta
```

Kemudian buka `http://127.0.0.1:31415`, atau taip `/web` dalam pi.

### Dengan npm 12

Semak versi anda dengan `npm -v`. Dengan npm 12, satu langkah tambahan diperlukan: mulakan pi dalam terminal dan taip ini sekali.

```text
/pi-web install
```

npm 12 tidak menjalankan pemasang pakej sehingga anda meluluskannya. Jadi pi akan memaparkan "Installed", tetapi program pi-web masih tiada. pi akan memberitahu anda tentang hal ini apabila ia bermula.

**Kemas kini:** bermula daripada beta.49, butang kemas kini dan `/pi-web update` tidak memerlukan langkah tambahan. Program lama masih kekal selepas

- kemas kini daripada beta.48 atau lebih lama
- `pi update` atau `pi install`

Kemudian mulakan pi semula dan taip `/pi-web install`. Ia akan bertanya dahulu, kerana ia memulakan semula pi-web dan menghentikan pelaksanaan yang dimulakannya.

Jika `/pi-web install` tidak dikenali, pakej anda ialah beta.48 atau lebih lama. Perintah ini memasang programnya:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Jika anda memasang dengan `-l`, gunakan folder `.pi/npm` projek tersebut.

Kami hanya menguji ini pada Linux sahaja.

## Apa yang anda perlukan

- **[pi](https://pi.dev)**, versi 0.80.5 atau lebih baharu, telah log masuk ke penyedia model.
- **macOS, Linux atau Windows**, pada pemproses Intel/AMD atau ARM.
- **Pada Windows**, shell bash untuk pi, contohnya daripada [Git for Windows](https://git-scm.com/download/win).
- **Pilihan:** [Tailscale](https://tailscale.com) untuk membuka pi-web pada peranti lain, dan CLI GitHub `gh` untuk melihat serta membuka pull request.

## Apa yang dilakukan oleh perintah ini

Dengan npm 12, tiga perkara pertama hanya berlaku selepas [`/pi-web install`](#with-npm-12).

- Ia memuat turun program pi-web untuk komputer anda ke dalam `~/.pi/agent/bin`.
- Ia mencipta token akses dalam `~/.config/pi-web/env`, melainkan anda sudah mempunyainya.
- Ia memulakan pi-web, dan memulakannya semula setiap kali log masuk.
- Ia menambah perintah `/web`, `/remote`, `/refresh` dan `/pi-web` ke dalam pi. Dalam pi yang sudah terbuka, jalankan `/reload` untuk mendapatkannya.

### Pasang untuk satu projek

Dengan `-l`, pi merekodkan pakej dalam `.pi/settings.json` projek semasa, supaya orang lain yang menggunakan projek itu turut mendapatkannya:

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## Pasang tanpa pakej pi

Ini hanya memasang program dan memulakannya semasa log masuk. Perintah dalam pi dan `pi-web-ctl` tidak disertakan.

macOS dan Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows, dalam PowerShell:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

Ia dipasang ke `/usr/local/bin`, atau ke `~/.pi/agent/bin` pada Windows.

> pi-web membaca sesi yang ditulis oleh pi. Jika anda belum pernah menggunakan pi pada komputer ini, mulakannya sekali dan hantar satu mesej. Sehingga itu, pi-web akan berhenti dengan ralat `sessions directory not found`.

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

Pada macOS dan Linux, jadikan fail boleh dilaksanakan dan mulakannya:

```bash
chmod +x pi-web-linux-amd64
./pi-web-linux-amd64 -o
```

`-o` membuka pelayar web. pi-web yang anda mulakan dengan cara ini tidak bermula semula semasa log masuk; lihat [Mula semasa log masuk](#start-at-login).

## Bina daripada sumber

Anda memerlukan [Go](https://go.dev) 1.25 atau lebih baharu, dan Node.js.

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

Gunakan `make build`, bukan `go build` semata-mata: halaman web dibina dahulu dan menjadi sebahagian daripada program. Untuk menjalankan binaan anda bagi menggantikan versi yang dipasang, lihat [Jalankan binaan anda sendiri](https://github.com/ygncode/pi-web#run-your-own-build).

## Kemas kini

pi-web menyemak versi baharu setiap enam jam. Apabila ada versi baharu, **Versi** dalam menu sesi (**⋯**) akan memaparkannya, bersama butang untuk mengemas kini dan memulakan semula. Pada telefon, gunakan **Tetapan → Mesin**. Dalam pi, `/pi-web update` melakukan perkara yang sama.

**Dengan npm 12,** kemas kini daripada beta.48 atau lebih lama mengekalkan program lama di tempatnya. [Apa yang perlu dilakukan](#with-npm-12)

Ini berfungsi untuk pi-web yang anda pasang melalui pi. Jika anda menggunakan [skrip tanpa pakej pi](#install-without-the-pi-package), jalankan skrip itu semula. Jika anda memuat turun atau membina program sendiri, lakukan langkah itu semula.

Kemas kini akan memulakan semula pi-web. Ini menghentikan pelaksanaan yang dimulakan oleh pi-web; sesi itu sendiri dikekalkan.

Dengan berbilang mesin, kemas kini semuanya daripada **Tetapan → Mesin**. [Cara ia berfungsi](machines.md#update-pi-web-on-your-machines)

## Mula semasa log masuk

Pemasang akan memasang dan menyediakan perkara ini:

| Sistem | Cara ia bermula |
|---|---|
| macOS | launchd, `~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | perkhidmatan pengguna systemd, `~/.config/systemd/user/pi-web.service` |
| Windows | Satu entri dalam kekunci Run pendaftaran Windows, yang memulakan pi-web tanpa tetingkap |

Pada macOS dan Linux ia juga bermula semula selepas ranap. Pada Windows ia tidak berbuat demikian. Pada ketiga-tiganya, sesi pi baharu akan memulakan pi-web jika ia belum berjalan.

`/pi-web start`, `/pi-web stop` dan `/pi-web restart` berfungsi pada ketiga-tiganya. Selepas dihentikan, pi-web kekal dimatikan sehingga log masuk seterusnya atau sehingga anda memulakan pi semula. Pada Linux anda juga boleh menggunakan systemd:

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

Perkhidmatan pengguna Linux bermula apabila anda log masuk. Untuk membolehkan pi-web berjalan sejak komputer dihidupkan, contohnya pada pelayan, benarkan perkhidmatan anda berjalan tanpa log masuk:

```bash
sudo loginctl enable-linger $USER
```

## Gunakan mesin anda yang lain

Satu pi-web boleh memaparkan dan menyambung sesi pi pada komputer anda yang lain. Ini mempunyai halamannya sendiri: [Berbilang mesin](machines.md).

## Nyahpasang

Taip ini dalam pi, di dalam terminal:

```text
/pi-web uninstall
```

Ia akan bertanya dahulu. Kemudian ia menghentikan pi-web dan pelaksanaan yang dimulakannya, serta membuang program, tetapan mula semasa log masuk dan pakej pi. Mulakan semula pi selepas itu, supaya perintah pi-web di dalamnya turut hilang.

- `pi remove` sahaja akan membiarkan pi-web terus berjalan, kerana npm tidak lagi menjalankan skrip nyahpasang milik pakej.
- Jika anda menggunakan Tailscale, buang juga alamatnya: `tailscale serve --https=31415 off`.

### Dengan beta.48 atau lebih lama

Versi ini tidak mempunyai `/pi-web uninstall`. Jalankan skrip nyahpasangnya sendiri, kemudian buang pakej tersebut.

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

Data anda kekal dalam semua keadaan: sesi dalam `~/.pi/agent/sessions`, pangkalan data `~/.pi/agent/pi-web.sqlite` dan token dalam `~/.config/pi-web/env`. Padamkannya secara manual jika anda tidak lagi memerlukannya.
