# Buka pi-web dari peranti lain

pi-web hanya menerima sambungan daripada komputer anda sendiri. Untuk membukanya dari tempat lain, gunakan salah satu cara ini:

| Cara | Sesuai untuk | HTTPS | Pemberitahuan pada telefon |
|---|---|---|---|
| [Tailscale](#tailscale) (disyorkan) | Peranti anda sendiri, di mana-mana | Ya | Ya |
| [Rangkaian rumah atau pejabat anda](#your-local-network) | Tengok sekejap dari bilik sebelah | Tidak | Tidak |
| [Terowong SSH](#ssh-tunnel) | Pelayan yang sudah anda capai melalui SSH | Tidak | Tidak |
| [Laman web piremotecontrol](#the-piremotecontrol-website) | Peranti anda sendiri, tanpa Tailscale | Ya | Ya. Pada iPhone atau iPad, [tambahkan laman web itu pada skrin utama](phone.md#get-a-message-when-pi-is-done) dahulu |

> Sesiapa yang boleh membuka pi-web boleh menyuruh pi menjalankan arahan pada komputer itu. Rahsiakan token, dan jangan letakkan pi-web di internet awam. [Lagi tentang keselamatan](security.md)

## Tailscale

[Tailscale](https://tailscale.com) menyambungkan peranti anda dalam rangkaian peribadi. pi-web menggunakan **Tailscale Serve** untuk mendapatkan alamat HTTPS di situ, yang hanya boleh dibuka oleh peranti dalam rangkaian anda.

1. Pasang Tailscale pada kedua-dua peranti dan log masuk.
2. Dalam [tetapan DNS di konsol pentadbir](https://login.tailscale.com/admin/dns), hidupkan MagicDNS dan HTTPS Certificates.
3. Dalam pi, taip `/pi-web restart`.
4. Taip `/remote` untuk mendapatkan kod yang boleh diimbas, atau `/pi-web status` untuk alamatnya.
5. Jika alamat itu tidak dapat dibuka, jalankan `tailscale serve status` dalam terminal. Port 31415 mesti tersenarai. Jika tiada, salah satu langkah di atas tertinggal.

Alamatnya kelihatan seperti `https://your-computer.your-network.ts.net:31415`. pi-web menyediakannya setiap kali ia dimulakan, selagi Tailscale sedang berjalan dan token telah ditetapkan. Pemasang akan mencipta token untuk anda.

**Pada macOS**, buka aplikasi Tailscale, luluskan apa yang dimintanya dan log masuk sebelum anda memulakan semula pi-web.

**Pada Linux**, `tailscale serve` mungkin memerlukan kebenaran. Berikannya kepada pengguna anda sekali sahaja:

```bash
sudo tailscale set --operator=$USER
```

**Alamat itu kekal dalam Tailscale apabila pi-web berhenti.** Untuk membuangnya, jalankan `tailscale serve --https=31415 off`. pi-web akan menambahnya semula pada kali berikutnya ia dimulakan dengan token.

**Port itu sudah digunakan?** Jika Tailscale sudah menghidangkan sesuatu yang lain pada port 31415, pi-web tidak akan mengusiknya dan mencatatkan hal itu dalam lognya. [Tukar port pi-web](configuration.md#change-the-port).

## Rangkaian setempat anda

Mulakan pi-web pada alamat komputer anda dalam rangkaian, dengan token:

```bash
TOKEN=$(openssl rand -hex 16); echo "Token: $TOKEN"
PI_WEB_TOKEN=$TOKEN ~/.pi/agent/bin/pi-web --host 192.168.1.50
```

Kemudian buka `http://192.168.1.50:31415` pada peranti yang satu lagi dan masukkan token.

- Tanpa token, pi-web enggan dimulakan pada alamat seperti itu. `--insecure` mematikan semakan tersebut. Sesiapa dalam rangkaian itu kemudiannya boleh menjalankan arahan pada komputer anda, jadi gunakannya untuk ujian sahaja. Ketika itu, buka pi-web dengan alamat IP, nama komputer itu sendiri atau nama Tailscalenya. Tanpa token, ia menolak nama lain, seperti `mini.lan`.
- Sambungan itu tidak disulitkan. Lakukan ini hanya dalam rangkaian yang anda percayai.
- Hentikan dahulu pi-web yang berjalan di latar belakang, dengan `/pi-web stop`.

## Terowong SSH

Jika anda boleh mencapai komputer melalui SSH, anda tidak perlukan apa-apa lagi:

```bash
ssh -L 31415:127.0.0.1:31415 you@your-server
```

Selagi sambungan itu terbuka, `http://127.0.0.1:31415` pada komputer anda memaparkan pi-web pada pelayan. Jika anda menjalankan pi-web pada kedua-duanya, gunakan port pertama yang lain, seperti `-L 31500:127.0.0.1:31415`.

## Laman web piremotecontrol

Anda boleh menggunakan komputer ini dari [app.piremotecontrol.com](https://app.piremotecontrol.com), tanpa Tailscale dan tanpa port terbuka. pi-web sendiri yang membuka sambungan ke laman web itu. Tanpa langkah di bawah, ia tidak akan bersambung ke sana.

**Anda perlukan akaun di laman web itu. Buat masa ini, akaun hanya diperoleh melalui jemputan.**

> **Sesiapa yang boleh menggunakan akaun anda di sana boleh menggunakan sembang, arahan shell, jadual dan fail pada komputer ini, dengan hak anda.** Ia bukan kotak pasir (sandbox). Mereka juga boleh [memulakan kemas kini pi-web](#update-pi-web-from-the-website) di sini.
>
> **Laman web itu boleh membaca apa yang melaluinya:** sembang, jawapan, fail dan output arahan. Ia menyatakan bahawa ia tidak menyimpan semua itu, tetapi pi-web tidak dapat mengesahkannya. Sambungkan komputer hanya jika anda mempercayai laman web itu. [Apa yang disimpannya](https://app.piremotecontrol.com/privacy)

1. Di laman web, buka **Tetapan → Mesin** dan tambah mesin.
2. Jalankan arahan yang dipaparkannya dalam terminal pada komputer ini.

Laman web itu juga boleh [mengubah fail](#change-files-through-the-website), [membuka terminal](#open-a-terminal-through-the-website) dan [mengemas kini pi-web](#update-pi-web-from-the-website) pada komputer ini. Ia tiada pratonton.

Arahan ini menunjukkan laman web mana yang boleh menggunakan komputer ini, dan menamatkan sambungan:

```bash
~/.pi/agent/bin/pi-web remote status
~/.pi/agent/bin/pi-web remote disconnect
```

Jika pi-web anda berada dalam `/usr/local/bin`, iaitu tempat [skrip pemasangan](install.md#install-without-the-pi-package) meletakkannya sebelum Januari 2027, tulis `pi-web` dan bukannya `~/.pi/agent/bin/pi-web`.

`disconnect` menamakan kunci yang dibuangnya. Jika ia tidak menemui kunci, atau menemui kunci beberapa pi-web, ia tidak membuang apa-apa dan memberitahu anda. Kemudian tambahkan `--agent-dir` dan folder ejen bagi pi-web yang anda maksudkan, contohnya `--agent-dir ~/.pi/agent`.

Selepas anda memutuskan sambungan, buang juga mesin itu di laman web. Terminal yang dibuka melalui laman web akan tamat, tetapi jawapan, arahan sembang dan jadual terus berjalan. Hentikannya dalam pi-web.

Pada Windows, belum ada sesiapa yang mencuba perkara ini.

### Ubah fail melalui laman web

Dalam tab **Fail** sesuatu sesi, anda boleh menyunting dan menyimpan fail teks, mencipta fail dan folder, menamakannya semula, dan memadamkan satu fail atau satu folder kosong. **Ini berlaku pada komputer anda. Pemadaman akan meminta pengesahan dahulu dan bersifat kekal.** Laman web memberitahu anda hal ini sekali dalam setiap pelayar sebelum ia menawarkan mana-mana tindakan ini.

Ini memerlukan beta.59 atau lebih baharu pada komputer itu. Dengan pi-web yang lebih lama, laman web memaparkan fail, tetapi tiada **Sunting** atau **Urus**, dan tidak menyatakan sebabnya.

**Untuk mematikannya bagi sesebuah komputer,** buka pi-web pada komputer itu sendiri, bukan laman web. Matikan **Benarkan pengeditan dalam Fail** dalam **Tetapan → Pilihan mesin lain**. Itu juga mematikan perubahan dalam tab Fail di situ. Laman web menunjukkan sama ada ia dihidupkan, tetapi tidak boleh mengubahnya.

> **Suis ini hanya mencegah kemalangan.** Sesiapa yang boleh menggunakan akaun anda masih boleh menyuruh pi mengubah fail melalui sembang.

- Fail yang biasanya menyimpan kunci, seperti `.env`, folder `.git`, serta fail log masuk pi dan pi-web tidak boleh dibuka atau diubah dalam Fail.
- Jika fail itu telah berubah pada komputer dalam tempoh tersebut, anda akan ditanya sebelum teks anda menggantikannya.
- Jika sambungan terputus semasa anda menyimpan, halaman memberitahu bahawa simpanan itu tidak dapat disahkan. Teks anda kekal sebagai draf dalam tab pelayar itu. Jika tiada jawapan selepas anda mencipta, menamakan semula atau memadamkan sesuatu, halaman memuatkan semula folder itu sekali. Jika itu pun gagal, muat semula senarai apabila sambungan sudah pulih.

### Buka terminal melalui laman web

**Terminal dihidupkan secara lalai untuk setiap komputer yang disambungkan, termasuk komputer yang anda sambungkan sebelum kemas kini ini.** Ia membuka shell dalam folder sesi dengan hak pengguna anda. Pi tidak merekodkannya atau mengenakan hadnya. Semua yang anda taip di situ, termasuk kata laluan, melalui laman web.

Laman web memberi amaran kepada anda pada kali pertama terminal tersedia untuk sesebuah komputer dalam pelayar itu. Arahannya menunjukkan lokasi biasa pakej pi pada macOS dan Linux, `~/.pi/agent/bin/pi-web`, bukan laluan pada komputer anda.

Selepas mengemas kini, jalankan `pi-web remote terminal off` pada komputer yang disambungkan, dengan menggunakan laluan penuh ke program yang telah dikemas kini. Salinan lama mungkin ditemui dahulu dalam PATH anda. Apabila pi-web bersambung dengan terminal dihidupkan, lognya pada komputer itu mencetak arahan yang tepat. `remote connect` juga mencetaknya sebelum bersambung. Arahan ini tidak tersedia dalam beta.52 atau beta.53.

Terminal laman web yang terbuka akan tamat dalam beberapa saat, walaupun pi-web tidak dapat mencapai laman web. Pilihan itu kekal dimatikan selepas kemas kini atau jika anda menyambung semula menggunakan folder ejen yang sama. Ia tidak mematikan terminal dalam pi-web anda sendiri. Mematikan **Tetapan → Terminal** dalam pi-web itu juga mematikan terminal laman web selagi tetapan itu dimatikan.

Mematikan terminal laman web tidak menghalang orang yang mempunyai akses kepada akaun anda daripada menjalankan arahan melalui sembang. Komputer yang belum anda sambungkan tidak terjejas.

### Kemas kini pi-web dari laman web

**Tetapan → Mesin** di laman web menunjukkan bila komputer yang disambungkan boleh mendapat pi-web yang lebih baharu, dan mempunyai butang untuk mengemas kininya.

**Sesiapa yang log masuk ke akaun anda boleh memulakan kemas kini pada setiap komputer yang disambungkan,** termasuk komputer yang anda sambungkan lebih awal. Tiada tetapan untuk mematikan perkara ini. Jika anda tidak mahukannya, [putuskan sambungan komputer itu](#disconnect-a-computer).

**Kemas kini memulakan semula pi-web.** Itu boleh menghentikan jawapan yang sedang berjalan dan menamatkan setiap terminal yang terbuka, termasuk yang anda buka dalam pi-web anda sendiri. Program yang dimulakan oleh pi di latar belakang, seperti pelayan pembangunan atau binaan yang lama, juga boleh tamat. Halaman memberi amaran tentang hal itu. Jika komputer itu mempunyai beta.60 atau lebih baharu, **Kemas kini apabila semuanya selesai** turut menunggu kerja latar belakang yang akan membangunkan pi apabila selesai. pi-web hanya mengetahui kerja yang dilaporkan oleh sambungan (extension) pi, dan hanya selagi pi terbuka untuknya, paling lama dua jam selepas jawapan terakhirnya. Ia tidak menunggu program lain. [Pada Linux, sesi dan terminal boleh terus berjalan](install.md#on-linux-sessions-go-on-while-pi-web-restarts) semasa kemas kini.

Laman web hanya boleh meminta kemas kini. Ia tidak boleh memilih versi atau sumber. Komputer anda sendiri mendapatkan keluaran terbaharu yang kami terbitkan, dan menyemak bahawa proses keluaran pi-web sendiri yang membinanya. Jika semakan itu gagal atau tidak dapat dibuat, tiada apa yang dipasang. Ini tidak mengehadkan orang yang memiliki akaun anda: mereka tetap boleh menjalankan arahan di situ melalui sembang.

Ini berfungsi mulai beta.58. Kemas kini dahulu pi-web yang lebih lama pada komputer itu sendiri: [dengan cara biasa](install.md#update), atau [dengan arahan ini](#the-first-update-by-hand) jika anda menyediakannya dengan arahan daripada laman web.

1. Di laman web, buka **Tetapan → Mesin**. Pada kali pertama dalam setiap pelayar, baca notis itu dan sahkannya. Sebelum itu, tiada butang.
2. Pilih **Kemas kini** di sebelah komputer, atau **Kemas kini semua**.
3. Jika ada jawapan yang sedang berjalan atau terminal yang terbuka di situ, halaman akan menamakannya. Pilih apa yang berlaku kepadanya:
   - **Kemas kini apabila semuanya selesai** dipilih pada mulanya. Ia menunggu sehingga tiada apa yang berjalan, sehingga 24 jam. **Jangan kemas kini** menamatkan penantian itu. Begitu juga jika pi-web dimulakan semula, atau jika anda memulakan kemas kini pada komputer itu sendiri.
   - **Hentikan semuanya dan kemas kini sekarang** menamatkannya.

Hanya apa yang dijalankan oleh pi-web diambil kira. pi dalam terminalnya sendiri terus berjalan, dan kemas kini tidak menunggunya.

**Kemas kini semua** tersedia apabila lebih daripada satu komputer mempunyai kemas kini. Ia mengemas kini satu demi satu. Jika satu gagal, atau anda menutup halaman, yang selebihnya tidak dikemas kini.

**Jika versi baharu tidak dapat dimulakan,** komputer akan kembali sendiri kepada versi lama selepas kira-kira dua minit, dan halaman memberitahunya. Laman web tidak boleh memulakan versi itu di situ lagi. Tunggu keluaran seterusnya, atau kemas kini pada komputer itu sendiri.

- Versi yang berjaya dimulakan dan berhenti kemudian tidak ditarik balik.
- Jika komputer terpadam sejurus selepas pi-web dimulakan semula dan versi baharu tidak dapat dimulakan, tiada apa yang akan menariknya balik. [Pasang pi-web semula](install.md) di situ.
- Jika proses kembali ke versi lama gagal, pi-web kekal tidak berjalan, dan laman web hanya menunjukkan komputer itu sebagai luar talian.
- Belum ada sesiapa yang mencuba kemas kini dengan butang ini pada Mac.

**Kemas kini secara automatik,** dalam pilihan setiap komputer di **Tetapan → Mesin** (anak panah di sebelah kanan), membenarkan komputer itu mengemas kini dirinya pada waktu malam. Pada komputer dengan beta.64 atau lebih baharu, ia dihidupkan melainkan anda mematikannya. Satu notis memberitahunya, di laman web atau dalam pi-web pada komputer itu, sekurang-kurangnya 24 jam sebelum kemas kini pertama. Dengan beta.63, ia dimatikan sehingga anda menghidupkannya. [Bila ia mengemas kini, dan apa yang dikatakannya selepas itu](install.md#update-automatically) adalah sama seperti dalam pi-web sendiri. Kami tidak boleh menukar suis itu bagi pihak anda, dan rekod akaun anda menunjukkan setiap perubahan yang diminta di sini. Jika anda memutuskan sambungan komputer, suis itu kekal seperti sedia ada: matikannya dahulu, atau matikannya dalam pi-web pada komputer itu. pi-web yang lebih lama tiada suis ini.

**Laman web tidak boleh mengemas kini yang berikut:**

| pi-web | Apa yang perlu dibuat |
|---|---|
| Pada Windows, atau dengan `npmCommand` anda sendiri dalam tetapan pi | Jalankan `/pi-web update` dalam pi di situ |
| Dipasang dengan [skrip, tanpa pakej pi](install.md#install-without-the-pi-package) | Jalankan skrip itu semula di situ. `/pi-web update` tidak mengubah program ini |
| Dalam folder ejen lain (`PI_CODING_AGENT_DIR`) | Kemas kininya [dengan arahan untuk itu](#the-first-update-by-hand) |
| npm telah diarahkan supaya tidak menjalankan pemasang pi-web (`allowScripts`) | Jalankan `/pi-web update` dalam pi di situ, kemudian `/pi-web install` |
| Tidak dijalankan oleh perkhidmatan, contohnya dimulakan secara manual | Kemas kininya pada komputer itu sendiri |
| Ditetapkan pada satu versi dalam tetapan pi | Jalankan `/pi-web update` dalam pi di situ sekali. Selepas itu ia berfungsi dari laman web |

Laman web boleh mencuba paling banyak tiga kali sejam pada setiap komputer. Percubaan yang gagal juga dikira.

#### Kemas kini pertama secara manual

Cara anda mengemas kini bergantung pada cara pi-web dipasang pada komputer itu:

- **Dengan [skrip pemasangan](install.md#install-without-the-pi-package), tanpa pakej pi:** jalankan skrip itu semula, dalam terminal komputer itu sendiri atau melalui ssh. Baki bahagian ini bukan untuk anda.
- **Dengan pakej pi:** kemas kininya [dengan cara biasa](install.md#update).
- **Dengan arahan persediaan daripada laman web:** teruskan membaca.

Versi awal arahan persediaan hanya memasang program, tanpa pakej pi, jadi pi di situ mungkin tidak mengenali `/pi-web update`. Arahan yang ada sekarang menambah pakej itu. Tunggu sehingga tiada jawapan yang sedang berjalan dan tiada terminal yang terbuka: kemas kini ini menghentikannya tanpa bertanya. Kemudian jalankan ini pada komputer itu:

```bash
pi install npm:@ygncode/pi-web@beta
~/.pi/agent/bin/pi-web -version
```

- **Gunakan terminal komputer itu sendiri atau ssh,** bukan terminal atau sesi pi-web. Di situ, kemas kini akan menghentikan dirinya sendiri di pertengahan jalan. Jika itu berlaku, jalankan arahan itu semula dalam terminal biasa.
- **Jika baris kedua masih menunjukkan versi lama,** npm 12 tidak menjalankan pemasang. Mulakan pi dalam terminal dan taip `/pi-web install`.
- **Mulai beta.55,** anda boleh menggunakan butang kemas kini dalam pi-web komputer itu sendiri. Dengan versi yang lebih lama, pi-web boleh kekal tidak berjalan selepas butang itu ditekan. Pada Linux, `systemctl --user start pi-remote-control.service` memulakannya semula.
- **Jika anda menjalankan arahan persediaan dengan `PI_CODING_AGENT_DIR`,** program itu berada dalam folder `bin` di dalam folder tersebut. Gunakan arahan ini sebagai ganti, dengan laluan folder itu, jika tidak anda akan mendapat pi-web yang kedua:

```bash
export PI_CODING_AGENT_DIR=/path/to/that/folder
export PI_WEB_INSTALL_DIR="$PI_CODING_AGENT_DIR/bin"
pi install npm:@ygncode/pi-web@beta
"$PI_CODING_AGENT_DIR/bin/pi-web" -version
```

Jika itu masih menunjukkan versi lama, mulakan pi dalam terminal yang sama dan taip `/pi-web install`. Tanpa `PI_WEB_INSTALL_DIR`, ia tidak menemui apa-apa untuk dipasang.

Belum ada sesiapa yang mencuba kemas kini pertama ini pada Mac.

### Putuskan sambungan komputer

Buang mesin itu dalam **Tetapan → Mesin** di laman web. Atau jalankan ini pada komputer itu, dan buang mesin itu di laman web selepas itu:

```bash
~/.pi/agent/bin/pi-web remote disconnect
```

Jika pi-web anda berada dalam `/usr/local/bin`, tulis `pi-web` dan bukannya `~/.pi/agent/bin/pi-web`.

Memutuskan sambungan juga menggugurkan kemas kini yang masih menunggu, dalam beberapa saat. Jika anda membuang mesin itu di laman web semasa ia luar talian, perkara itu hanya berlaku apabila ia bersambung semula. Kemas kini yang sudah bermula akan diteruskan. [Lagi tentang arahan ini](#the-piremotecontrol-website)

## Token akses

Token berada dalam `~/.config/pi-web/env` sebagai `PI_WEB_TOKEN`.

| Dalam pi | Fungsinya |
|---|---|
| `/pi-web token` | Memaparkan token |
| `/pi-web set-token NEW` | Menukarnya. Jalankan `/pi-web restart` selepas itu |

Pelayar meminta token sekali dan mengingatinya selama 30 hari. Selepas anda menukarnya, setiap peranti perlu memasukkan token baharu. Begitu juga caranya anda menyekat telefon yang hilang daripada membuka pi-web.

**Tanpa token, pi-web hanya menjawab pada komputernya sendiri,** melainkan anda menggunakan `--insecure`. Ia menolak semua yang datang melalui Tailscale atau proksi, seperti nginx atau Caddy.

**Proksi anda sendiri** mesti meneruskan alamat yang digunakan untuk memanggilnya: pengepala `Host`, berserta port. Jika tidak, pi-web mungkin terbuka, tetapi ia menolak token yang anda masukkan, mesej, arahan `!`, sesi baharu dan tetapan yang diubah. Senarai model dan git juga boleh gagal.

Skrip boleh menghantar token sebagai pengepala, `Authorization: Bearer TOKEN` atau `X-Pi-Token: TOKEN`. Bagi kebanyakan skrip, [pi-web-ctl](pi-web-ctl.md) lebih mudah.
