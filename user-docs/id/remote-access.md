# Buka pi-web dari perangkat lain

pi-web hanya menerima koneksi dari komputer Anda sendiri. Untuk membukanya dari tempat lain, gunakan salah satu cara ini:

| Cara | Cocok untuk | HTTPS | Notifikasi di ponsel |
|---|---|---|---|
| [Tailscale](#tailscale) (disarankan) | Perangkat Anda sendiri, di mana saja | Ya | Ya |
| [Jaringan rumah atau kantor Anda](#your-local-network) | Melihat sebentar dari ruangan sebelah | Tidak | Tidak |
| [Tunnel SSH](#ssh-tunnel) | Server yang sudah Anda akses lewat SSH | Tidak | Tidak |
| [Situs web piremotecontrol](#the-piremotecontrol-website) | Perangkat Anda sendiri, tanpa Tailscale | Ya | Ya. Di iPhone atau iPad, [tambahkan situs web ke layar utama](phone.md#get-a-message-when-pi-is-done) terlebih dahulu |

> Siapa pun yang dapat membuka pi-web dapat membuat pi menjalankan perintah di komputer tersebut. Rahasiakan token, dan jangan menaruh pi-web di internet publik. [Selengkapnya tentang keamanan](security.md)

## Tailscale

[Tailscale](https://tailscale.com) menghubungkan perangkat Anda dalam jaringan privat. pi-web menggunakan **Tailscale Serve** untuk mendapatkan alamat HTTPS di jaringan itu, yang hanya dapat dibuka oleh perangkat di jaringan Anda.

1. Instal Tailscale di kedua perangkat dan masuk.
2. Di [pengaturan DNS konsol admin](https://login.tailscale.com/admin/dns), aktifkan MagicDNS dan HTTPS Certificates.
3. Di pi, ketik `/pi-web restart`.
4. Ketik `/remote` untuk mendapatkan kode yang bisa dipindai, atau `/pi-web status` untuk melihat alamatnya.
5. Jika alamatnya tidak terbuka, jalankan `tailscale serve status` di terminal. Port 31415 harus tercantum di sana. Jika tidak, ada langkah di atas yang terlewat.

Alamatnya berbentuk seperti `https://your-computer.your-network.ts.net:31415`. pi-web menyiapkannya setiap kali dimulai, selama Tailscale berjalan dan token sudah diatur. Penginstal membuatkan token untuk Anda.

**Di macOS**, buka aplikasi Tailscale, setujui izin yang dimintanya, dan masuk sebelum Anda memulai ulang pi-web.

**Di Linux**, `tailscale serve` mungkin memerlukan izin. Berikan izin itu kepada pengguna Anda satu kali:

```bash
sudo tailscale set --operator=$USER
```

**Alamat tetap ada di Tailscale saat pi-web berhenti.** Untuk menghapusnya, jalankan `tailscale serve --https=31415 off`. pi-web menambahkannya lagi saat berikutnya dimulai dengan token.

**Port sudah dipakai?** Jika Tailscale sudah menyajikan hal lain di port 31415, pi-web tidak mengubahnya dan mencatat hal itu di log. [Ubah port pi-web](configuration.md#change-the-port).

## Jaringan lokal Anda

Mulai pi-web pada alamat komputer Anda di jaringan, dengan token:

```bash
TOKEN=$(openssl rand -hex 16); echo "Token: $TOKEN"
PI_WEB_TOKEN=$TOKEN ~/.pi/agent/bin/pi-web --host 192.168.1.50
```

Lalu buka `http://192.168.1.50:31415` di perangkat lain dan masukkan token.

- Tanpa token, pi-web menolak dimulai pada alamat seperti itu. `--insecure` menonaktifkan pemeriksaan tersebut. Siapa pun di jaringan kemudian dapat menjalankan perintah di komputer Anda, jadi gunakan hanya untuk pengujian. Dalam hal itu, buka pi-web lewat alamat IP, nama komputer itu sendiri, atau nama Tailscale-nya. Tanpa token, pi-web menolak nama lain, seperti `mini.lan`.
- Koneksinya tidak dienkripsi. Lakukan ini hanya di jaringan yang Anda percayai.
- Hentikan dulu pi-web yang berjalan di latar belakang dengan `/pi-web stop`.

## Tunnel SSH

Jika Anda dapat mengakses komputer lewat SSH, Anda tidak memerlukan apa pun lagi:

```bash
ssh -L 31415:127.0.0.1:31415 you@your-server
```

Selama koneksi itu terbuka, `http://127.0.0.1:31415` di komputer Anda menampilkan pi-web milik server. Jika Anda menjalankan pi-web di keduanya, gunakan port pertama yang berbeda, misalnya `-L 31500:127.0.0.1:31415`.

## Situs web piremotecontrol

Anda dapat menggunakan komputer ini dari [app.piremotecontrol.com](https://app.piremotecontrol.com), tanpa Tailscale dan tanpa port terbuka. pi-web sendiri yang membuka koneksi ke situs web tersebut. Tanpa langkah-langkah di bawah, pi-web tidak pernah terhubung ke sana.

**Anda memerlukan akun di situs web tersebut. Saat ini akun hanya bisa didapat lewat undangan.**

> **Siapa pun yang dapat menggunakan akun Anda di sana dapat menggunakan chat, perintah shell, jadwal, dan file di komputer ini, dengan hak akses Anda.** Ini bukan sandbox. Mereka juga dapat [memulai pembaruan pi-web](#update-pi-web-from-the-website) di sini.
>
> **Situs web dapat membaca apa yang melewatinya:** chat, jawaban, file, dan output perintah. Situs web menyatakan bahwa tidak satu pun dari itu disimpan, tetapi pi-web tidak dapat memeriksanya. Hubungkan komputer hanya jika Anda memercayai situs web tersebut. [Apa yang disimpannya](https://app.piremotecontrol.com/privacy)

1. Di situs web, buka **Pengaturan → Mesin** dan tambahkan mesin.
2. Jalankan perintah yang ditampilkan di terminal pada komputer ini.

Situs web juga dapat [mengubah file](#change-files-through-the-website), [membuka terminal](#open-a-terminal-through-the-website), dan [memperbarui pi-web](#update-pi-web-from-the-website) di komputer ini. Situs web tidak memiliki pratinjau.

Perintah berikut menunjukkan situs web mana yang boleh menggunakan komputer ini, dan mengakhiri koneksinya:

```bash
~/.pi/agent/bin/pi-web remote status
~/.pi/agent/bin/pi-web remote disconnect
```

Jika Anda menginstal pi-web di macOS atau Linux [tanpa paket pi](install.md#install-without-the-pi-package), tulis `pi-web`, bukan `~/.pi/agent/bin/pi-web`.

`disconnect` menyebutkan kunci yang dihapusnya. Jika tidak menemukan kunci, atau menemukan kunci dari beberapa pi-web, perintah ini tidak menghapus apa pun dan memberitahukannya. Dalam hal itu, tambahkan `--agent-dir` dan folder agen dari pi-web yang Anda maksud, misalnya `--agent-dir ~/.pi/agent`.

Setelah memutuskan koneksi, hapus juga mesin tersebut dari daftar di situs web. Terminal yang dibuka lewat situs web akan berakhir, tetapi jawaban, perintah chat, dan jadwal tetap berjalan. Hentikan semua itu di pi-web.

Di Windows, belum ada yang mencoba ini.

### Ubah file lewat situs web

Di tab **File** pada sebuah sesi, Anda dapat mengedit dan menyimpan file teks, membuat file dan folder, mengganti namanya, serta menghapus satu file atau satu folder kosong. **Ini terjadi di komputer Anda. Penghapusan meminta konfirmasi terlebih dahulu dan bersifat permanen.** Situs web memberitahukan hal ini satu kali di setiap browser sebelum menawarkan semua itu.

Ini memerlukan beta.59 atau yang lebih baru di komputer tersebut. Dengan pi-web yang lebih lama, situs web menampilkan file, tetapi tanpa **Edit** atau **Kelola**, dan tidak menjelaskan alasannya.

**Untuk menonaktifkannya di sebuah komputer,** buka pi-web di komputer itu sendiri, bukan situs web. Nonaktifkan **Izinkan pengeditan di File** di **Pengaturan → Opsi mesin lainnya**. Tindakan ini juga menonaktifkan perubahan di tab File di sana. Situs web menunjukkan apakah pengaturan ini aktif, tetapi tidak dapat mengubahnya.

> **Pengaturan ini hanya mencegah ketidaksengajaan.** Siapa pun yang dapat menggunakan akun Anda tetap dapat menyuruh pi mengubah file lewat chat.

- File yang biasanya berisi kunci, seperti `.env`, folder `.git`, serta file kredensial masuk milik pi dan pi-web tidak dapat dibuka atau diubah di File.
- Jika file di komputer berubah sementara itu, Anda akan ditanya sebelum teks Anda menggantikannya.
- Jika koneksi terputus saat Anda menyimpan, halaman memberitahukan bahwa penyimpanan tidak dapat dikonfirmasi. Teks Anda tetap ada sebagai draf di tab browser itu. Jika tidak ada respons setelah Anda membuat, mengganti nama, atau menghapus sesuatu, halaman memuat ulang folder satu kali. Jika itu juga gagal, segarkan daftar saat koneksi pulih.

### Buka terminal lewat situs web

**Terminal aktif secara default untuk setiap komputer yang terhubung, bahkan yang Anda hubungkan sebelum pembaruan ini.** Terminal membuka shell di folder sesi dengan hak akses pengguna Anda. Pi tidak mencatatnya di log dan tidak menerapkan batasannya. Semua yang Anda ketik di sana, termasuk kata sandi, melewati situs web.

Situs web memperingatkan Anda saat pertama kali terminal tersedia untuk sebuah komputer di browser itu. Perintah yang ditampilkannya memakai lokasi umum paket pi di macOS dan Linux, `~/.pi/agent/bin/pi-web`, bukan path di komputer Anda.

Setelah memperbarui, jalankan `pi-web remote terminal off` di komputer yang terhubung, dengan path lengkap ke program yang sudah diperbarui. Salinan lama mungkin ditemukan lebih dulu di PATH Anda. Saat pi-web terhubung dengan terminal aktif, log-nya di komputer itu mencantumkan perintah yang tepat. `remote connect` juga menampilkannya sebelum terhubung. Perintah ini tidak tersedia di beta.52 atau beta.53.

Terminal situs web yang terbuka berakhir dalam beberapa detik, bahkan jika pi-web tidak dapat menjangkau situs web. Terminal tetap nonaktif setelah pembaruan atau jika Anda menghubungkan ulang dengan folder agen yang sama. Perintah ini tidak menonaktifkan terminal di pi-web Anda sendiri. Menonaktifkan **Pengaturan → Terminal** di pi-web itu juga menonaktifkan terminal situs web selama pengaturan tersebut nonaktif.

Menonaktifkan terminal situs web tidak mencegah orang yang memiliki akses ke akun Anda menjalankan perintah lewat chat. Komputer yang belum Anda hubungkan tidak terpengaruh.

### Perbarui pi-web dari situs web

**Pengaturan → Mesin** di situs web menunjukkan kapan pi-web yang lebih baru tersedia untuk komputer yang terhubung, dan memiliki tombol untuk memperbaruinya.

**Siapa pun yang masuk ke akun Anda dapat memulai pembaruan di setiap komputer yang terhubung,** termasuk yang Anda hubungkan sebelumnya. Tidak ada pengaturan untuk menonaktifkannya. Jika Anda tidak menginginkannya, [putuskan koneksi komputer](#disconnect-a-computer).

**Pembaruan memulai ulang pi-web.** Hal itu dapat menghentikan jawaban yang sedang berjalan dan mengakhiri semua terminal yang terbuka, termasuk yang Anda buka di pi-web Anda sendiri. Program yang dimulai pi di latar belakang, seperti server pengembangan atau build yang lama, juga dapat berakhir. Halaman memperingatkan Anda tentang hal ini. Jika komputer memiliki beta.60 atau yang lebih baru, **Perbarui setelah semuanya selesai** juga menunggu pekerjaan latar belakang yang akan membangunkan pi saat selesai. pi-web hanya mengetahui pekerjaan yang dilaporkan oleh ekstensi pi, dan hanya selama pi terbuka untuk pekerjaan itu, paling lama dua jam setelah jawaban terakhirnya. pi-web tidak menunggu program lain.

Situs web hanya dapat meminta pembaruan. Situs web tidak dapat memilih versi atau sumbernya. Komputer Anda sendiri yang mengambil rilis terbaru yang kami terbitkan, dan memeriksa bahwa rilis itu dibangun oleh proses rilis pi-web sendiri. Jika pemeriksaan itu gagal atau tidak dapat dilakukan, tidak ada yang diinstal. Ini tidak membatasi orang yang menguasai akun Anda: mereka tetap dapat menjalankan perintah di sana lewat chat.

Ini berfungsi mulai beta.58. Perbarui dulu pi-web yang lebih lama di komputer itu sendiri: [dengan cara biasa](install.md#update), atau [dengan perintah ini](#the-first-update-by-hand) jika Anda menginstalnya dengan perintah dari situs web.

1. Di situs web, buka **Pengaturan → Mesin**. Saat pertama kali di setiap browser, baca pemberitahuan dan konfirmasikan. Sebelum itu, tombolnya tidak ada.
2. Pilih **Perbarui** di samping sebuah komputer, atau **Perbarui semua**.
3. Jika ada jawaban yang sedang berjalan atau terminal yang terbuka di sana, halaman menyebutkannya. Pilih apa yang terjadi pada semua itu:
   - **Perbarui setelah semuanya selesai** adalah pilihan awal. Pembaruan menunggu sampai tidak ada yang berjalan, hingga 24 jam. **Jangan perbarui** mengakhiri penantian itu. Begitu pula jika pi-web dimulai ulang, atau jika Anda memulai pembaruan di komputer itu sendiri.
   - **Hentikan semuanya dan perbarui sekarang** mengakhiri semuanya.

Yang dihitung hanya apa yang dijalankan pi-web. Pi yang berjalan di terminalnya sendiri tetap berjalan, dan pembaruan tidak menunggunya.

**Perbarui semua** muncul saat pembaruan tersedia untuk lebih dari satu komputer. Komputer diperbarui satu per satu. Jika salah satu gagal, atau Anda menutup halaman, sisanya tidak diperbarui.

**Jika versi baru tidak dapat dimulai,** komputer kembali sendiri ke versi lama setelah sekitar dua menit, dan halaman memberitahukannya. Situs web tidak dapat memulai versi itu lagi di sana. Tunggu rilis berikutnya, atau perbarui di komputer itu sendiri.

- Versi yang berhasil dimulai lalu berhenti kemudian tidak dikembalikan ke versi lama.
- Jika komputer mati tepat setelah pi-web dimulai ulang dan versi baru tidak dapat dimulai, tidak ada yang mengembalikannya ke versi lama. [Instal pi-web lagi](install.md) di sana.
- Jika pengembalian ke versi lama gagal, pi-web tetap mati, dan situs web hanya menampilkan komputer itu sebagai offline.
- Belum ada yang mencoba pembaruan dengan tombol ini di Mac.

**Situs web tidak dapat memperbarui yang berikut:**

| pi-web | Yang harus dilakukan |
|---|---|
| Di Windows, atau dengan `npmCommand` Anda sendiri di pengaturan pi | Jalankan `/pi-web update` di pi di sana |
| Diinstal dengan [skrip, tanpa paket pi](install.md#install-without-the-pi-package) | Jalankan lagi skrip itu di sana. `/pi-web update` tidak mengubah program ini |
| Di folder agen lain (`PI_CODING_AGENT_DIR`) | Perbarui [dengan perintah untuk itu](#the-first-update-by-hand) |
| npm diatur agar tidak menjalankan penginstal pi-web (`allowScripts`) | Jalankan `/pi-web update` di pi di sana, lalu `/pi-web install` |
| Tidak dijalankan oleh layanan, misalnya dimulai secara manual | Perbarui di komputer itu sendiri |
| Dikunci pada satu versi di pengaturan pi | Jalankan `/pi-web update` di pi di sana satu kali. Setelah itu, pembaruan dari situs web berfungsi |

Situs web dapat mencoba paling banyak tiga kali per jam di setiap komputer. Percobaan yang gagal juga dihitung.

#### Pembaruan pertama secara manual

Cara memperbarui bergantung pada cara pi-web diinstal di komputer itu:

- **Dengan [skrip instalasi](install.md#install-without-the-pi-package), tanpa paket pi:** jalankan lagi skrip itu, di terminal komputer itu sendiri atau lewat ssh. Sisa bagian ini tidak berlaku untuk Anda.
- **Dengan paket pi:** perbarui [dengan cara biasa](install.md#update).
- **Dengan perintah penyiapan dari situs web:** lanjutkan membaca.

Perintah penyiapan hanya menginstal programnya, tanpa paket pi, sehingga pi di sana mungkin tidak mengenal `/pi-web update`. Tunggu sampai tidak ada jawaban yang berjalan dan tidak ada terminal yang terbuka: pembaruan ini menghentikan semuanya tanpa bertanya. Lalu jalankan ini di komputer tersebut:

```bash
pi install npm:@ygncode/pi-web@beta
~/.pi/agent/bin/pi-web -version
```

- **Gunakan terminal komputer itu sendiri atau ssh,** bukan terminal atau sesi pi-web. Di sana, pembaruan akan menghentikan dirinya sendiri di tengah jalan. Jika itu terjadi, jalankan lagi perintahnya di terminal biasa.
- **Jika baris kedua masih menampilkan versi lama,** npm 12 tidak menjalankan penginstal. Mulai pi di terminal dan ketik `/pi-web install`.
- **Mulai beta.55,** Anda dapat menggunakan tombol pembaruan di pi-web milik komputer itu sendiri sebagai gantinya. Dengan versi yang lebih lama, pi-web bisa tetap mati setelah tombol itu digunakan. Di Linux, `systemctl --user start pi-remote-control.service` memulainya lagi.
- **Jika Anda menjalankan perintah penyiapan dengan `PI_CODING_AGENT_DIR`,** programnya ada di folder `bin` di dalam folder tersebut. Gunakan perintah berikut sebagai gantinya, dengan path folder itu. Jika tidak, Anda akan mendapatkan pi-web kedua:

```bash
export PI_CODING_AGENT_DIR=/path/to/that/folder
export PI_WEB_INSTALL_DIR="$PI_CODING_AGENT_DIR/bin"
pi install npm:@ygncode/pi-web@beta
"$PI_CODING_AGENT_DIR/bin/pi-web" -version
```

Jika versi lama masih ditampilkan, mulai pi di terminal yang sama dan ketik `/pi-web install`. Tanpa `PI_WEB_INSTALL_DIR`, perintah itu tidak menemukan apa pun untuk diinstal.

Belum ada yang mencoba pembaruan pertama ini di Mac.

### Putuskan koneksi komputer

Hapus mesin dari daftar di **Pengaturan → Mesin** di situs web. Atau jalankan ini di komputer tersebut, lalu hapus mesin itu dari daftar di situs web:

```bash
~/.pi/agent/bin/pi-web remote disconnect
```

Jika Anda menginstal pi-web dengan skrip, tulis `pi-web`, bukan `~/.pi/agent/bin/pi-web`.

Memutuskan koneksi juga membatalkan pembaruan yang masih menunggu, dalam hitungan detik. Jika Anda menghapus mesin di situs web saat mesin itu offline, pembatalan baru terjadi ketika mesin terhubung lagi. Pembaruan yang sudah dimulai tetap berlanjut. [Selengkapnya tentang perintah ini](#the-piremotecontrol-website)

## Token akses

Token ada di `~/.config/pi-web/env` sebagai `PI_WEB_TOKEN`.

| Di pi | Fungsinya |
|---|---|
| `/pi-web token` | Menampilkan token |
| `/pi-web set-token NEW` | Mengubah token. Jalankan `/pi-web restart` setelahnya |

Browser meminta token satu kali dan mengingatnya selama 30 hari. Setelah Anda mengubahnya, setiap perangkat harus memasukkan token yang baru. Dengan cara ini pula Anda mencegah ponsel yang hilang membuka pi-web.

**Tanpa token, pi-web hanya merespons di komputernya sendiri,** kecuali Anda menggunakan `--insecure`. pi-web menolak semua yang datang lewat Tailscale atau proxy, seperti nginx atau Caddy.

**Proxy milik Anda sendiri** harus meneruskan alamat yang digunakan untuk memanggilnya: header `Host`, beserta port-nya. Jika tidak, pi-web mungkin terbuka, tetapi menolak token yang Anda masukkan, pesan, perintah `!`, sesi baru, dan perubahan pengaturan. Daftar model dan git juga bisa gagal.

Skrip dapat mengirim token sebagai header, `Authorization: Bearer TOKEN` atau `X-Pi-Token: TOKEN`. Untuk sebagian besar skrip, [pi-web-ctl](pi-web-ctl.md) lebih mudah.
