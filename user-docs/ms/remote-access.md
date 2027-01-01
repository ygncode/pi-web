# Buka pi-web dari peranti lain

pi-web hanya menerima sambungan daripada komputer anda sendiri. Untuk membukanya dari tempat lain, guna salah satu cara ini:

| Cara | Sesuai untuk | HTTPS | Pemberitahuan pada telefon |
|---|---|---|---|
| [Tailscale](#tailscale) (disyorkan) | Peranti anda sendiri, di mana-mana sahaja | Ya | Ya |
| [Rangkaian rumah atau pejabat anda](#your-local-network) | Tengok sekejap dari bilik sebelah | Tidak | Tidak |
| [Terowong SSH](#ssh-tunnel) | Pelayan yang sudah anda capai melalui SSH | Tidak | Tidak |
| [Laman web piremotecontrol](#the-piremotecontrol-website) | Peranti anda sendiri, tanpa Tailscale | Ya | Ya. Pada iPhone atau iPad, [tambah laman web itu pada skrin utama](phone.md#get-a-message-when-pi-is-done) dahulu |

> Sesiapa yang boleh membuka pi-web boleh menyuruh pi menjalankan perintah pada komputer itu. Rahsiakan token, dan jangan dedahkan pi-web kepada internet awam. [Lagi tentang keselamatan](security.md)

## Tailscale

[Tailscale](https://tailscale.com) menyambungkan peranti anda dalam satu rangkaian peribadi. pi-web menggunakan **Tailscale Serve** untuk mendapatkan alamat HTTPS di situ, yang hanya boleh dibuka oleh peranti dalam rangkaian anda.

1. Pasang Tailscale pada kedua-dua peranti dan log masuk.
2. Dalam [tetapan DNS di konsol pentadbir](https://login.tailscale.com/admin/dns), hidupkan MagicDNS dan HTTPS Certificates.
3. Dalam pi, taip `/pi-web restart`.
4. Taip `/remote` untuk mendapatkan kod yang boleh diimbas, atau `/pi-web status` untuk mendapatkan alamatnya.
5. Jika alamat itu tidak dapat dibuka, jalankan `tailscale serve status` dalam terminal. Port 31415 mesti tersenarai di situ. Jika tidak, ada langkah di atas yang tertinggal.

Alamatnya kelihatan seperti `https://your-computer.your-network.ts.net:31415`. pi-web menyediakannya setiap kali bermula, asalkan Tailscale sedang berjalan dan token telah ditetapkan. Pemasang mencipta token untuk anda.

**Pada macOS**, buka aplikasi Tailscale, luluskan apa yang dimintanya dan log masuk sebelum anda memulakan semula pi-web.

**Pada Linux**, `tailscale serve` mungkin memerlukan kebenaran. Berikan kepada pengguna anda sekali sahaja:

```bash
sudo tailscale set --operator=$USER
```

**Alamat itu kekal dalam Tailscale apabila pi-web berhenti.** Untuk membuangnya, jalankan `tailscale serve --https=31415 off`. pi-web menambahnya semula pada kali berikutnya ia bermula dengan token.

**Port sudah digunakan?** Jika Tailscale sudah menggunakan port 31415 untuk perkara lain, pi-web tidak mengusiknya dan mencatatkan hal itu dalam lognya. [Tukar port pi-web](configuration.md#change-the-port).

## Rangkaian setempat anda

Mulakan pi-web pada alamat komputer anda dalam rangkaian itu, dengan token:

```bash
TOKEN=$(openssl rand -hex 16); echo "Token: $TOKEN"
PI_WEB_TOKEN=$TOKEN ~/.pi/agent/bin/pi-web --host 192.168.1.50
```

Kemudian buka `http://192.168.1.50:31415` pada peranti yang satu lagi dan masukkan token.

- Tanpa token, pi-web enggan bermula pada alamat sebegini. `--insecure` mematikan semakan itu. Sesiapa sahaja dalam rangkaian kemudian boleh menjalankan perintah pada komputer anda, jadi gunakannya untuk ujian sahaja. Dalam keadaan itu, buka pi-web melalui alamat IP, nama komputer itu sendiri atau nama Tailscale-nya. Tanpa token, pi-web menolak nama lain, seperti `mini.lan`.
- Sambungan ini tidak disulitkan. Lakukannya hanya dalam rangkaian yang anda percayai.
- Hentikan dahulu pi-web yang berjalan di latar belakang, dengan `/pi-web stop`.

## Terowong SSH

Jika anda boleh mencapai sebuah komputer melalui SSH, anda tidak memerlukan apa-apa lagi:

```bash
ssh -L 31415:127.0.0.1:31415 you@your-server
```

Selagi sambungan itu terbuka, `http://127.0.0.1:31415` pada komputer anda memaparkan pi-web pelayan itu. Jika anda menjalankan pi-web pada kedua-duanya, guna port pertama yang lain, seperti `-L 31500:127.0.0.1:31415`.

## Laman web piremotecontrol

Anda boleh menggunakan komputer ini dari [app.piremotecontrol.com](https://app.piremotecontrol.com), tanpa Tailscale dan tanpa port terbuka. pi-web sendiri yang membuka sambungan ke laman web itu. Tanpa langkah-langkah di bawah, ia tidak pernah bersambung ke situ.

**Anda memerlukan akaun di laman web itu. Buat masa ini, akaun hanya boleh diperoleh melalui jemputan.**

> **Sesiapa yang boleh menggunakan akaun anda di situ boleh menggunakan sembang, perintah shell, jadual dan fail pada komputer ini, dengan hak anda.** Ia bukan sandbox. Mereka juga boleh [memulakan kemas kini pi-web](#update-pi-web-from-the-website) di sini.
>
> **Laman web itu boleh membaca apa yang melaluinya:** sembang, jawapan, fail dan output perintah. Laman web itu menyatakan bahawa ia tidak menyimpan semua itu, tetapi pi-web tidak dapat menyemaknya. Sambungkan komputer hanya jika anda mempercayai laman web itu. [Apa yang disimpannya](https://app.piremotecontrol.com/privacy)

1. Di laman web itu, buka **Tetapan → Mesin** dan tambah mesin.
2. Jalankan perintah yang ditunjukkannya dalam terminal pada komputer ini.

Laman web itu juga boleh [mengubah fail](#change-files-through-the-website), [membuka terminal](#open-a-terminal-through-the-website) dan [mengemas kini pi-web](#update-pi-web-from-the-website) pada komputer ini. Ia tidak mempunyai pratonton.

Perintah ini menunjukkan laman web yang boleh menggunakan komputer ini, dan menamatkan sambungan:

```bash
~/.pi/agent/bin/pi-web remote status
~/.pi/agent/bin/pi-web remote disconnect
```

Jika anda memasang pi-web pada macOS atau Linux [tanpa pakej pi](install.md#install-without-the-pi-package), tulis `pi-web` dan bukan `~/.pi/agent/bin/pi-web`.

`disconnect` menyebut kunci yang dibuangnya. Jika ia tidak menemui kunci, atau menemui kunci beberapa pi-web, ia tidak membuang apa-apa dan memberitahu anda. Kemudian tambah `--agent-dir` dan folder ejen pi-web yang anda maksudkan, contohnya `--agent-dir ~/.pi/agent`.

Selepas memutuskan sambungan, buang juga mesin itu di laman web. Terminal yang dibuka melalui laman web akan tamat, tetapi jawapan, perintah sembang dan jadual terus berjalan. Hentikan semua itu dalam pi-web.

Pada Windows, belum ada sesiapa yang mencubanya.

### Ubah fail melalui laman web

Dalam tab **Fail** sesebuah sesi, anda boleh menyunting dan menyimpan fail teks, mencipta fail dan folder, menamakannya semula, serta memadam satu fail atau satu folder kosong. **Ini berlaku pada komputer anda. Pemadaman meminta pengesahan dahulu dan adalah kekal.** Laman web memberitahu anda tentang hal ini sekali dalam setiap pelayar sebelum ia menawarkan mana-mana fungsi ini.

Ini memerlukan beta.59 atau yang lebih baharu pada komputer itu. Dengan pi-web yang lebih lama, laman web memaparkan fail, tetapi tiada **Sunting** atau **Urus**, dan tidak menyatakan sebabnya.

**Untuk mematikannya bagi sebuah komputer,** buka pi-web pada komputer itu sendiri, bukan laman web. Matikan **Benarkan pengeditan dalam Fail** di **Tetapan → Pilihan mesin lain**. Ini juga mematikan pengubahan dalam tab Fail di situ. Laman web menunjukkan sama ada ia dihidupkan, tetapi tidak boleh mengubahnya.

> **Suis ini hanya mencegah kemalangan.** Sesiapa yang boleh menggunakan akaun anda masih boleh menyuruh pi mengubah fail melalui sembang.

- Fail yang biasanya menyimpan kunci, seperti `.env`, folder `.git`, serta fail log masuk pi dan pi-web tidak boleh dibuka atau diubah dalam Fail.
- Jika fail itu telah berubah pada komputer sementara itu, anda ditanya dahulu sebelum teks anda menggantikannya.
- Jika sambungan terputus semasa anda menyimpan, halaman memberitahu bahawa penyimpanan itu tidak dapat disahkan. Teks anda kekal sebagai draf dalam tab pelayar itu. Jika tiada jawapan diterima selepas anda mencipta, menamakan semula atau memadam sesuatu, halaman memuatkan folder itu semula sekali. Jika itu juga gagal, segarkan senarai apabila sambungan pulih.

### Buka terminal melalui laman web

**Terminal dihidupkan secara lalai untuk setiap komputer yang disambungkan, termasuk yang anda sambungkan sebelum kemas kini ini.** Ia membuka shell dalam folder sesi dengan hak pengguna anda. Pi tidak merekodkannya dalam log dan tidak mengenakan hadnya. Semua yang anda taip di situ, termasuk kata laluan, melalui laman web itu.

Laman web memberi amaran kepada anda pada kali pertama terminal tersedia untuk sesebuah komputer dalam pelayar itu. Perintah yang ditunjukkannya menggunakan lokasi biasa pakej pi pada macOS dan Linux, `~/.pi/agent/bin/pi-web`, bukan laluan pada komputer anda.

Selepas mengemas kini, jalankan `pi-web remote terminal off` pada komputer yang disambungkan, dengan laluan penuh ke program yang telah dikemas kini. Salinan lama mungkin ditemui dahulu dalam path anda. Apabila pi-web bersambung dengan terminal dihidupkan, lognya pada komputer itu mencetak perintah yang tepat. `remote connect` juga mencetaknya sebelum bersambung. Perintah ini tidak tersedia dalam beta.52 atau beta.53.

Terminal laman web yang terbuka akan tamat dalam beberapa saat, walaupun pi-web tidak dapat mencapai laman web itu. Pilihan ini kekal dimatikan selepas kemas kini atau jika anda menyambung semula dengan folder ejen yang sama. Ia tidak mematikan terminal dalam pi-web anda sendiri. Jika anda mematikan **Tetapan → Terminal** dalam pi-web itu, terminal laman web juga dimatikan selagi tetapan itu dimatikan.

Mematikan terminal laman web tidak menghalang seseorang yang mempunyai akses kepada akaun anda daripada menjalankan perintah melalui sembang. Komputer yang belum anda sambungkan tidak terjejas.

### Kemas kini pi-web dari laman web

**Tetapan → Mesin** di laman web menunjukkan apabila komputer yang disambungkan boleh mendapat pi-web yang lebih baharu, dan mempunyai butang untuk mengemas kininya.

**Sesiapa yang log masuk ke akaun anda boleh memulakan kemas kini pada setiap komputer yang disambungkan,** termasuk yang anda sambungkan sebelum ini. Tiada tetapan untuk mematikannya. Jika anda tidak mahukannya, [putuskan sambungan komputer itu](#disconnect-a-computer).

**Kemas kini memulakan semula pi-web.** Ini boleh menghentikan jawapan yang sedang berjalan dan menamatkan setiap terminal yang terbuka, termasuk yang anda buka dalam pi-web anda sendiri. Program yang dimulakan pi di latar belakang, seperti pelayan pembangunan atau binaan yang panjang, juga boleh tamat. Halaman itu memberi amaran kepada anda tentang hal ini. Jika komputer itu mempunyai beta.60 atau yang lebih baharu, **Kemas kini apabila semuanya selesai** juga menunggu kerja latar belakang yang akan membangunkan pi apabila kerja itu selesai. pi-web hanya mengetahui kerja yang dilaporkan oleh sambungan (extension) pi, dan hanya selagi pi terbuka untuk kerja itu, paling lama dua jam selepas jawapan terakhirnya. Ia tidak menunggu program lain.

Laman web hanya boleh meminta kemas kini. Ia tidak boleh memilih versi atau sumber. Komputer anda sendiri mengambil keluaran terbaharu yang kami terbitkan, dan menyemak bahawa ia dibina oleh proses keluaran pi-web sendiri. Jika semakan itu gagal atau tidak dapat dibuat, tiada apa-apa yang dipasang. Ini tidak mengehadkan seseorang yang mempunyai akaun anda: mereka tetap boleh menjalankan perintah di situ melalui sembang.

Ini berfungsi mulai beta.58. Kemas kini pi-web yang lebih lama pada komputer itu sendiri dahulu: [dengan cara biasa](install.md#update), atau [dengan perintah ini](#the-first-update-by-hand) jika anda memasangnya dengan perintah daripada laman web itu sendiri.

1. Di laman web, buka **Tetapan → Mesin**. Pada kali pertama dalam setiap pelayar, baca notis dan sahkannya. Sebelum itu, butang tidak dipaparkan.
2. Pilih **Kemas kini** di sebelah sebuah komputer, atau **Kemas kini semua**.
3. Jika ada jawapan yang sedang berjalan atau terminal yang terbuka di situ, halaman menyenaraikannya. Pilih apa yang berlaku kepadanya:
   - **Kemas kini apabila semuanya selesai** ialah pilihan awal. Ia menunggu sehingga tiada apa-apa yang berjalan, selama maksimum 24 jam. **Jangan kemas kini** menamatkan penantian itu. Begitu juga jika pi-web dimulakan semula, atau jika anda memulakan kemas kini pada komputer itu sendiri.
   - **Hentikan semuanya dan kemas kini sekarang** menamatkan semuanya.

Hanya apa yang dijalankan oleh pi-web diambil kira. Pi dalam terminalnya sendiri terus berjalan, dan kemas kini tidak menunggunya.

**Kemas kini semua** dipaparkan apabila lebih daripada satu komputer mempunyai kemas kini. Ia mengemas kini komputer satu demi satu. Jika satu gagal, atau anda menutup halaman itu, yang selebihnya tidak dikemas kini.

**Jika versi baharu tidak dapat bermula,** komputer itu kembali sendiri kepada versi lama selepas kira-kira dua minit, dan halaman memberitahu anda. Laman web tidak boleh memulakan versi itu di situ lagi. Tunggu keluaran seterusnya, atau kemas kini pada komputer itu sendiri.

- Versi yang berjaya bermula tetapi berhenti kemudian tidak dikembalikan kepada versi lama.
- Jika komputer itu terpadam sejurus selepas dimulakan semula dan versi baharu tidak dapat bermula, tiada apa-apa yang mengembalikan versi lama. [Pasang pi-web semula](install.md) di situ.
- Jika pengembalian kepada versi lama gagal, pi-web kekal mati, dan laman web hanya menunjukkan komputer itu sebagai luar talian.
- Belum ada sesiapa yang mencuba kemas kini dengan butang ini pada Mac.

**Update automatically,** dalam pilihan setiap komputer di **Tetapan → Mesin** (anak panah di sebelah kanan), membolehkan komputer itu mengemas kini dirinya sendiri pada waktu malam. Ia dimatikan sehingga anda menghidupkannya. [Bila ia mengemas kini, dan apa yang diberitahunya selepas itu](install.md#update-automatically) sama seperti dalam pi-web sendiri. Kami tidak boleh menghidupkannya untuk anda, dan rekod akaun anda menunjukkan setiap perubahan yang diminta di sini. Jika anda memutuskan sambungan sebuah komputer, suis itu kekal seperti sedia ada: matikannya dahulu, atau matikannya dalam pi-web pada komputer itu. pi-web yang lebih lama tidak mempunyai suis ini.

**Laman web tidak boleh mengemas kini yang berikut:**

| pi-web | Apa yang perlu dilakukan |
|---|---|
| Pada Windows, atau dengan `npmCommand` anda sendiri dalam tetapan pi | Jalankan `/pi-web update` dalam pi di situ |
| Dipasang dengan [skrip, tanpa pakej pi](install.md#install-without-the-pi-package) | Jalankan skrip itu semula di situ. `/pi-web update` tidak mengubah program ini |
| Dalam folder ejen lain (`PI_CODING_AGENT_DIR`) | Kemas kini [dengan perintah untuk itu](#the-first-update-by-hand) |
| npm diberitahu supaya tidak menjalankan pemasang pi-web (`allowScripts`) | Jalankan `/pi-web update` dalam pi di situ, kemudian `/pi-web install` |
| Tidak dijalankan oleh perkhidmatan, contohnya dimulakan secara manual | Kemas kini pada komputer itu sendiri |
| Dikekalkan pada satu versi dalam tetapan pi | Jalankan `/pi-web update` dalam pi di situ sekali. Selepas itu, ia boleh dikemas kini dari laman web |

Laman web boleh mencuba paling banyak tiga kali sejam pada setiap komputer. Percubaan yang gagal juga dikira.

#### Kemas kini pertama secara manual

Cara mengemas kini bergantung pada cara pi-web dipasang pada komputer itu:

- **Dengan [skrip pemasangan](install.md#install-without-the-pi-package), tanpa pakej pi:** jalankan skrip itu semula, dalam terminal komputer itu sendiri atau melalui ssh. Selebihnya bahagian ini bukan untuk anda.
- **Dengan pakej pi:** kemas kini [dengan cara biasa](install.md#update).
- **Dengan perintah persediaan daripada laman web:** teruskan membaca.

Perintah persediaan itu hanya memasang program, tanpa pakej pi, jadi pi di situ mungkin tidak mengenali `/pi-web update`. Tunggu sehingga tiada jawapan yang sedang berjalan dan tiada terminal yang terbuka: kemas kini ini menghentikan semuanya tanpa bertanya. Kemudian jalankan ini pada komputer itu:

```bash
pi install npm:@ygncode/pi-web@beta
~/.pi/agent/bin/pi-web -version
```

- **Guna terminal komputer itu sendiri atau ssh,** bukan terminal atau sesi pi-web. Di situ, kemas kini akan menghentikan dirinya sendiri separuh jalan. Jika itu sudah berlaku, jalankan perintah itu semula dalam terminal biasa.
- **Jika baris kedua masih menunjukkan versi lama,** npm 12 tidak menjalankan pemasang. Mulakan pi dalam terminal dan taip `/pi-web install`.
- **Mulai beta.55,** anda boleh menggunakan butang kemas kini dalam pi-web komputer itu sendiri sebagai ganti. Dengan versi yang lebih lama, pi-web mungkin kekal mati selepas butang itu digunakan. Pada Linux, `systemctl --user start pi-remote-control.service` memulakannya semula.
- **Jika anda menjalankan perintah persediaan dengan `PI_CODING_AGENT_DIR`,** program itu berada dalam folder `bin` di dalam folder tersebut. Guna perintah ini sebagai ganti, dengan laluan folder itu. Jika tidak, anda akan mendapat pi-web kedua:

```bash
export PI_CODING_AGENT_DIR=/path/to/that/folder
export PI_WEB_INSTALL_DIR="$PI_CODING_AGENT_DIR/bin"
pi install npm:@ygncode/pi-web@beta
"$PI_CODING_AGENT_DIR/bin/pi-web" -version
```

Jika itu masih menunjukkan versi lama, mulakan pi dalam terminal yang sama dan taip `/pi-web install`. Tanpa `PI_WEB_INSTALL_DIR`, ia tidak menemui apa-apa untuk dipasang.

Belum ada sesiapa yang mencuba kemas kini pertama ini pada Mac.

### Putuskan sambungan komputer

Buang mesin itu di **Tetapan → Mesin** pada laman web. Atau jalankan ini pada komputer itu, dan buang mesin itu di laman web selepasnya:

```bash
~/.pi/agent/bin/pi-web remote disconnect
```

Jika anda memasang pi-web dengan skrip, tulis `pi-web` dan bukan `~/.pi/agent/bin/pi-web`.

Memutuskan sambungan juga membatalkan kemas kini yang masih menunggu, dalam beberapa saat. Jika anda membuang mesin itu di laman web semasa ia di luar talian, pembatalan itu hanya berlaku apabila ia bersambung semula. Kemas kini yang sudah bermula akan diteruskan. [Lagi tentang perintah ini](#the-piremotecontrol-website)

## Token akses

Token disimpan dalam `~/.config/pi-web/env` sebagai `PI_WEB_TOKEN`.

| Dalam pi | Fungsinya |
|---|---|
| `/pi-web token` | Menunjukkan token |
| `/pi-web set-token NEW` | Menukar token. Jalankan `/pi-web restart` selepas itu |

Pelayar meminta token sekali dan mengingatinya selama 30 hari. Selepas anda menukarnya, setiap peranti perlu memasukkan token yang baharu. Begitulah juga caranya memastikan telefon yang hilang tidak lagi boleh membuka pi-web.

**Tanpa token, pi-web hanya menjawab pada komputernya sendiri,** melainkan anda menggunakan `--insecure`. Ia menolak semua yang datang melalui Tailscale atau proksi, seperti nginx atau Caddy.

**Proksi anda sendiri** mesti menghantar terus alamat yang digunakan untuk memanggilnya: pengepala `Host`, berserta port. Jika tidak, pi-web mungkin terbuka, tetapi ia menolak token yang anda masukkan, mesej, perintah `!`, sesi baharu dan tetapan yang diubah. Senarai model dan git juga boleh gagal.

Skrip boleh menghantar token sebagai pengepala, `Authorization: Bearer TOKEN` atau `X-Pi-Token: TOKEN`. Untuk kebanyakan skrip, [pi-web-ctl](pi-web-ctl.md) lebih mudah.
