# Buka pi-web dari perangkat lain

pi-web hanya menerima koneksi dari komputer Anda sendiri. Untuk membukanya dari tempat lain, gunakan salah satu cara berikut:

| Cara | Cocok untuk | HTTPS | Notifikasi di ponsel |
|---|---|---|---|
| [Tailscale](#tailscale) (disarankan) | Perangkat Anda sendiri, di mana saja | Ya | Ya |
| [Jaringan rumah atau kantor Anda](#your-local-network) | Melihat sebentar dari ruangan sebelah | Tidak | Tidak |
| [Tunnel SSH](#ssh-tunnel) | Server yang sudah Anda akses lewat SSH | Tidak | Tidak |
| [Situs web piremotecontrol](#the-piremotecontrol-website) | Perangkat Anda sendiri, tanpa Tailscale | Ya | Ya. Di iPhone atau iPad, [tambahkan dulu situs webnya ke layar utama](phone.md#get-a-message-when-pi-is-done) |

> Siapa pun yang bisa membuka pi-web bisa membuat pi menjalankan perintah di komputer tersebut. Rahasiakan token, dan jangan pasang pi-web di internet publik. [Selengkapnya tentang keamanan](security.md)

## Tailscale

[Tailscale](https://tailscale.com) menghubungkan perangkat Anda dalam jaringan privat. pi-web menggunakan **Tailscale Serve** untuk mendapatkan alamat HTTPS di sana, yang hanya bisa dibuka oleh perangkat dalam jaringan Anda.

1. Instal Tailscale di kedua perangkat lalu masuk.
2. Di [pengaturan DNS pada konsol admin](https://login.tailscale.com/admin/dns), aktifkan MagicDNS dan HTTPS Certificates.
3. Di pi, ketik `/pi-web restart`.
4. Ketik `/remote` untuk mendapatkan kode yang bisa dipindai, atau `/pi-web status` untuk melihat alamatnya.
5. Jika alamatnya tidak bisa dibuka, jalankan `tailscale serve status` di terminal. Port 31415 harus tercantum di sana. Jika tidak, ada langkah di atas yang terlewat.

Alamatnya berbentuk seperti `https://your-computer.your-network.ts.net:31415`. pi-web menyiapkannya setiap kali dimulai, selama Tailscale berjalan dan token sudah diatur. Penginstal membuatkan token untuk Anda.

**Di macOS**, buka aplikasi Tailscale, setujui permintaannya, dan masuk sebelum memulai ulang pi-web.

**Di Linux**, `tailscale serve` bisa saja memerlukan izin. Berikan sekali saja kepada pengguna Anda:

```bash
sudo tailscale set --operator=$USER
```

**Alamat tersebut tetap ada di Tailscale saat pi-web berhenti.** Untuk menghapusnya, jalankan `tailscale serve --https=31415 off`. pi-web akan menambahkannya lagi saat berikutnya dimulai dengan token.

**Port sudah terpakai?** Jika Tailscale sudah menyajikan hal lain di port 31415, pi-web tidak mengubahnya dan mencatat hal itu di lognya. [Ubah port pi-web](configuration.md#change-the-port).

## Jaringan lokal Anda

Jalankan pi-web pada alamat komputer Anda di jaringan tersebut, dengan token:

```bash
TOKEN=$(openssl rand -hex 16); echo "Token: $TOKEN"
PI_WEB_TOKEN=$TOKEN ~/.pi/agent/bin/pi-web --host 192.168.1.50
```

Lalu buka `http://192.168.1.50:31415` di perangkat lain dan masukkan tokennya.

- Tanpa token, pi-web menolak dijalankan pada alamat seperti itu. `--insecure` mematikan pemeriksaan tersebut. Akibatnya, siapa pun di jaringan bisa menjalankan perintah di komputer Anda, jadi gunakan hanya untuk pengujian. Dalam hal itu, buka pi-web dengan alamat IP, nama komputer itu sendiri, atau nama Tailscale-nya. Tanpa token, pi-web menolak nama lain, seperti `mini.lan`.
- Koneksinya tidak dienkripsi. Lakukan ini hanya di jaringan yang Anda percayai.
- Hentikan dulu pi-web yang berjalan di latar belakang, dengan `/pi-web stop`.

## Tunnel SSH

Jika Anda bisa mengakses sebuah komputer lewat SSH, Anda tidak perlu apa-apa lagi:

```bash
ssh -L 31415:127.0.0.1:31415 you@your-server
```

Selama koneksi itu terbuka, `http://127.0.0.1:31415` di komputer Anda menampilkan pi-web milik server. Jika Anda menjalankan pi-web di keduanya, gunakan port pertama yang lain, misalnya `-L 31500:127.0.0.1:31415`.

## Situs web piremotecontrol

Anda bisa menggunakan komputer ini dari [app.piremotecontrol.com](https://app.piremotecontrol.com), tanpa Tailscale dan tanpa port terbuka. pi-web sendiri yang membuka koneksi ke situs web itu. Tanpa langkah-langkah di bawah, pi-web tidak pernah terhubung ke sana.

**Anda memerlukan akun di situs web tersebut. Saat ini akun hanya bisa diperoleh lewat undangan.**

> **Siapa pun yang bisa memakai akun Anda di sana bisa menggunakan chat, perintah shell, jadwal, dan file di komputer ini, dengan hak akses Anda.** Ini bukan sandbox. Mereka juga bisa [memulai pembaruan pi-web](#update-pi-web-from-the-website) di sini.
>
> **Situs web itu bisa membaca semua yang melewatinya:** chat, jawaban, file, dan output perintah. Situs itu menyatakan tidak menyimpan satu pun, tetapi pi-web tidak bisa memeriksanya. Hubungkan komputer hanya jika Anda memercayai situs web tersebut. [Apa yang disimpannya](https://app.piremotecontrol.com/privacy)

1. Di situs web, buka **Pengaturan → Mesin** lalu tambahkan mesin.
2. Jalankan perintah yang ditampilkannya di terminal pada komputer ini.

Situs web itu juga bisa [mengubah file](#change-files-through-the-website), [membuka terminal](#open-a-terminal-through-the-website), dan [memperbarui pi-web](#update-pi-web-from-the-website) di komputer ini. Situs itu tidak punya pratinjau.

Perintah berikut menampilkan situs web mana yang boleh memakai komputer ini, dan mengakhiri koneksinya:

```bash
~/.pi/agent/bin/pi-web remote status
~/.pi/agent/bin/pi-web remote disconnect
```

Jika pi-web Anda ada di `/usr/local/bin`, tempat [skrip instalasi](install.md#install-without-the-pi-package) menaruhnya sebelum Januari 2027, tulis `pi-web` sebagai ganti `~/.pi/agent/bin/pi-web`.

`disconnect` menyebutkan kunci yang dihapusnya. Jika tidak menemukan kunci, atau menemukan kunci dari beberapa pi-web, perintah ini tidak menghapus apa pun dan memberi tahu Anda. Dalam hal itu, tambahkan `--agent-dir` beserta folder agen milik pi-web yang Anda maksud, misalnya `--agent-dir ~/.pi/agent`.

Setelah memutuskan koneksi, hapus juga mesin tersebut di situs web. Terminal yang dibuka lewat situs web akan berakhir, tetapi jawaban, perintah chat, dan jadwal tetap berjalan. Hentikan semua itu di pi-web.

Di Windows, belum ada yang mencoba ini.

### Ubah file lewat situs web

Di tab **File** pada sebuah sesi, Anda bisa mengubah dan menyimpan file teks, membuat file dan folder, mengganti namanya, serta menghapus satu file atau satu folder kosong. **Semua ini terjadi di komputer Anda. Penghapusan meminta konfirmasi dulu dan bersifat permanen.** Situs web memberi tahu Anda soal ini sekali di setiap browser sebelum menawarkan fitur-fitur tersebut.

Ini memerlukan beta.59 atau yang lebih baru di komputer tersebut. Dengan pi-web yang lebih lama, situs web menampilkan file, tetapi tanpa **Ubah** atau **Kelola**, dan tidak menjelaskan alasannya.

**Untuk mematikannya bagi sebuah komputer,** buka pi-web di komputer itu sendiri, bukan di situs web. Matikan **Izinkan pengeditan di File** di **Pengaturan → Opsi mesin lainnya**. Ini juga mematikan pengubahan di tab File di sana. Situs web menampilkan apakah opsi ini aktif, tetapi tidak bisa mengubahnya.

> **Sakelar ini hanya mencegah ketidaksengajaan.** Siapa pun yang bisa memakai akun Anda tetap bisa menyuruh pi mengubah file lewat chat.

- File yang biasanya berisi kunci, seperti `.env`, folder `.git`, serta file login pi dan pi-web, tidak bisa dibuka atau diubah di File.
- Jika file tersebut sementara itu sudah berubah di komputer, Anda akan ditanya dulu sebelum teks Anda menggantikannya.
- Jika koneksi terputus saat Anda menyimpan, halaman memberi tahu bahwa penyimpanan tidak bisa dipastikan. Teks Anda tetap tersimpan sebagai draf di tab browser itu. Jika tidak ada jawaban setelah Anda membuat, mengganti nama, atau menghapus sesuatu, halaman memuat ulang folder sekali. Jika itu juga gagal, segarkan daftarnya saat koneksi sudah pulih.

### Buka terminal lewat situs web

**Terminal aktif secara default untuk setiap komputer yang terhubung, bahkan yang sudah Anda hubungkan sebelum pembaruan ini.** Fitur ini membuka shell di folder sesi dengan hak akses pengguna Anda. Pi tidak mencatatnya dan tidak menerapkan batasannya di sana. Semua yang Anda ketik di sana, termasuk kata sandi, melewati situs web.

Situs web memberi peringatan saat pertama kali terminal tersedia untuk sebuah komputer di browser itu. Perintah yang ditampilkannya memakai lokasi paket pi yang umum di macOS dan Linux, `~/.pi/agent/bin/pi-web`, bukan path di komputer Anda.

Setelah memperbarui, jalankan `pi-web remote terminal off` di komputer yang terhubung, dengan path lengkap ke program yang sudah diperbarui. Salinan lama bisa saja ditemukan lebih dulu di path Anda. Saat pi-web terhubung dengan terminal aktif, lognya di komputer itu mencetak perintah yang tepat. `remote connect` juga mencetaknya sebelum terhubung. Perintah ini tidak tersedia di beta.52 atau beta.53.

Terminal situs web yang sedang terbuka akan berakhir dalam beberapa detik, bahkan jika pi-web tidak bisa menjangkau situs web. Pilihan ini tetap nonaktif setelah pembaruan atau jika Anda menghubungkan ulang dengan folder agen yang sama. Ini tidak mematikan terminal di pi-web Anda sendiri. Mematikan **Pengaturan → Terminal** di pi-web tersebut juga mematikan terminal situs web selama pengaturan itu nonaktif.

Mematikan terminal situs web tidak mencegah orang yang punya akses ke akun Anda menjalankan perintah lewat chat. Komputer yang belum Anda hubungkan tidak terpengaruh.

### Perbarui pi-web dari situs web

**Pengaturan → Mesin** di situs web menunjukkan kapan komputer yang terhubung bisa mendapatkan pi-web yang lebih baru, dan menyediakan tombol untuk memperbaruinya.

**Siapa pun yang masuk ke akun Anda bisa memulai pembaruan di setiap komputer yang terhubung,** termasuk yang sudah Anda hubungkan sebelumnya. Tidak ada pengaturan untuk mematikannya. Jika Anda tidak menginginkannya, [putuskan koneksi komputer tersebut](#disconnect-a-computer).

**Pembaruan memulai ulang pi-web.** Hal itu bisa menghentikan jawaban yang sedang berjalan dan mengakhiri semua terminal yang terbuka, termasuk yang Anda buka di pi-web Anda sendiri. Program yang dijalankan pi di latar belakang, seperti dev server atau build yang lama, juga bisa berakhir. Halaman akan memperingatkan Anda soal itu. Jika komputernya memakai beta.60 atau lebih baru, **Perbarui setelah semuanya selesai** juga menunggu pekerjaan latar belakang yang akan membangunkan pi saat selesai. pi-web hanya mengetahui pekerjaan yang dilaporkan oleh ekstensi pi, dan hanya selama pi terbuka untuknya, paling lama dua jam setelah jawaban terakhirnya. pi-web tidak menunggu program lain. [Di Linux, sesi dan terminal bisa tetap berjalan](install.md#on-linux-sessions-go-on-while-pi-web-restarts) selama pembaruan.

Situs web hanya bisa meminta pembaruan. Situs itu tidak bisa memilih versi atau sumber. Komputer Anda mengambil sendiri rilis terbaru yang sudah kami terbitkan, dan memeriksa bahwa rilis itu dibangun oleh proses rilis pi-web sendiri. Jika pemeriksaan itu gagal atau tidak bisa dilakukan, tidak ada yang diinstal. Ini tidak membatasi orang yang menguasai akun Anda: bagaimanapun mereka bisa menjalankan perintah di sana lewat chat.

Ini berfungsi mulai dari beta.58. Perbarui dulu pi-web yang lebih lama di komputernya sendiri: [dengan cara biasa](install.md#update), atau [dengan perintah ini](#the-first-update-by-hand) jika Anda menyiapkannya dengan perintah dari situs web.

1. Di situs web, buka **Pengaturan → Mesin**. Saat pertama kali di setiap browser, baca pemberitahuannya lalu konfirmasikan. Sebelum itu tombolnya tidak ada.
2. Pilih **Perbarui** di samping sebuah komputer, atau **Perbarui semua**.
3. Jika ada jawaban yang sedang berjalan atau terminal yang terbuka di sana, halaman akan menyebutkannya. Pilih apa yang terjadi dengan semua itu:
   - **Perbarui setelah semuanya selesai** dipilih sejak awal. Opsi ini menunggu sampai tidak ada yang berjalan, hingga 24 jam. **Jangan perbarui** mengakhiri penantian itu. Begitu juga jika pi-web dimulai ulang, atau Anda memulai pembaruan di komputernya sendiri.
   - **Hentikan semuanya dan perbarui sekarang** mengakhiri semuanya.

Hanya yang dijalankan pi-web yang dihitung. pi di terminal tersendiri tetap berjalan, dan pembaruan tidak menunggunya.

**Perbarui semua** tersedia jika lebih dari satu komputer memiliki pembaruan. Komputer diperbarui satu per satu. Jika salah satu gagal, atau Anda menutup halaman, sisanya tidak diperbarui.

**Jika versi baru tidak bisa dijalankan,** komputer kembali sendiri ke versi lama setelah sekitar dua menit, dan halaman memberi tahu hal itu. Situs web tidak bisa menjalankan versi tersebut di sana lagi. Tunggu rilis berikutnya, atau perbarui di komputernya sendiri.

- Versi yang berhasil dijalankan lalu berhenti belakangan tidak dikembalikan ke versi lama.
- Jika komputer mati tepat setelah dimulai ulang dan versi baru tidak bisa dijalankan, tidak ada yang mengembalikannya. [Instal ulang pi-web](install.md) di sana.
- Jika pengembalian ke versi lama gagal, pi-web tetap mati, dan situs web hanya menampilkan komputer itu sebagai offline.
- Belum ada yang mencoba pembaruan dengan tombol ini di Mac.

**Perbarui otomatis,** di opsi tiap komputer di **Pengaturan → Mesin** (panah di sebelah kanan), membuat komputer tersebut memperbarui dirinya sendiri pada malam hari. Di komputer dengan beta.64 atau lebih baru, opsi ini aktif kecuali Anda mematikannya. Sebuah pemberitahuan akan menyampaikan hal itu, di situs web atau di pi-web pada komputer tersebut, setidaknya 24 jam sebelum pembaruan pertama. Dengan beta.63, opsi ini nonaktif sampai Anda mengaktifkannya. [Kapan pembaruan dilakukan, dan apa yang disampaikannya sesudahnya](install.md#update-automatically) sama seperti di pi-web sendiri. Kami tidak bisa mengubah sakelar itu untuk Anda, dan catatan akun Anda menampilkan setiap perubahan yang diminta di sini. Jika Anda memutuskan koneksi komputer, sakelar tetap pada posisinya: matikan dulu, atau matikan di pi-web pada komputer tersebut. pi-web yang lebih lama tidak memiliki sakelar ini.

**Situs web tidak bisa memperbarui yang berikut ini:**

| pi-web | Yang harus dilakukan |
|---|---|
| Di Windows, atau dengan `npmCommand` buatan Anda sendiri di pengaturan pi | Jalankan `/pi-web update` di pi di sana |
| Diinstal dengan [skrip, tanpa paket pi](install.md#install-without-the-pi-package) | Jalankan skripnya lagi di sana. `/pi-web update` tidak mengubah program ini |
| Di folder agen lain (`PI_CODING_AGENT_DIR`) | Perbarui [dengan perintah untuk itu](#the-first-update-by-hand) |
| npm diberi tahu agar tidak menjalankan penginstal pi-web (`allowScripts`) | Jalankan `/pi-web update` di pi di sana, lalu `/pi-web install` |
| Tidak dijalankan oleh service, misalnya dijalankan secara manual | Perbarui di komputernya sendiri |
| Ditahan pada satu versi di pengaturan pi | Jalankan `/pi-web update` di pi di sana sekali. Setelah itu bisa dilakukan dari situs web |

Situs web bisa mencoba paling banyak tiga kali per jam di setiap komputer. Percobaan yang gagal juga dihitung.

#### Pembaruan pertama secara manual

Cara memperbarui bergantung pada cara pi-web diinstal di komputer tersebut:

- **Dengan [skrip instalasi](install.md#install-without-the-pi-package), tanpa paket pi:** jalankan skripnya lagi, di terminal komputer itu sendiri atau lewat ssh. Sisa bagian ini bukan untuk Anda.
- **Dengan paket pi:** perbarui [dengan cara biasa](install.md#update).
- **Dengan perintah penyiapan dari situs web:** lanjutkan membaca.

Versi terdahulu dari perintah penyiapan hanya menginstal programnya, tanpa paket pi, sehingga pi di sana mungkin tidak mengenal `/pi-web update`. Perintah yang sekarang menambahkan paketnya. Tunggu sampai tidak ada jawaban yang berjalan dan tidak ada terminal yang terbuka: pembaruan ini menghentikannya tanpa bertanya. Lalu jalankan ini di komputer tersebut:

```bash
pi install npm:@ygncode/pi-web@beta
~/.pi/agent/bin/pi-web -version
```

- **Gunakan terminal komputer itu sendiri atau ssh,** bukan terminal atau sesi pi-web. Di sana pembaruan akan menghentikan dirinya sendiri di tengah jalan. Jika itu terjadi, jalankan lagi perintahnya di terminal biasa.
- **Jika baris kedua masih menampilkan versi lama,** npm 12 tidak menjalankan penginstal. Jalankan pi di terminal lalu ketik `/pi-web install`.
- **Mulai dari beta.55,** Anda bisa memakai tombol perbarui di pi-web milik komputer itu sendiri sebagai gantinya. Dengan versi yang lebih lama, pi-web bisa tetap mati setelah tombol itu ditekan. Di Linux, `systemctl --user start pi-remote-control.service` menjalankannya lagi.
- **Jika Anda menjalankan perintah penyiapan dengan `PI_CODING_AGENT_DIR`,** programnya ada di folder `bin` di dalam folder tersebut. Gunakan perintah berikut sebagai gantinya, dengan path folder itu, atau Anda akan mendapatkan pi-web kedua:

```bash
export PI_CODING_AGENT_DIR=/path/to/that/folder
export PI_WEB_INSTALL_DIR="$PI_CODING_AGENT_DIR/bin"
pi install npm:@ygncode/pi-web@beta
"$PI_CODING_AGENT_DIR/bin/pi-web" -version
```

Jika itu masih menampilkan versi lama, jalankan pi di terminal yang sama lalu ketik `/pi-web install`. Tanpa `PI_WEB_INSTALL_DIR`, perintah itu tidak menemukan apa pun untuk diinstal.

Belum ada yang mencoba pembaruan pertama ini di Mac.

### Putuskan koneksi komputer

Hapus mesin tersebut di **Pengaturan → Mesin** di situs web. Atau jalankan ini di komputer tersebut, lalu hapus di situs web sesudahnya:

```bash
~/.pi/agent/bin/pi-web remote disconnect
```

Jika pi-web Anda ada di `/usr/local/bin`, tulis `pi-web` sebagai ganti `~/.pi/agent/bin/pi-web`.

Memutuskan koneksi juga membatalkan pembaruan yang masih menunggu, dalam hitungan detik. Jika Anda menghapus mesin di situs web saat mesin itu offline, pembatalan baru terjadi ketika mesin terhubung lagi. Pembaruan yang sudah dimulai tetap berlanjut. [Selengkapnya tentang perintah ini](#the-piremotecontrol-website)

## Token akses

Token ada di `~/.config/pi-web/env` sebagai `PI_WEB_TOKEN`.

| Di pi | Fungsinya |
|---|---|
| `/pi-web token` | Menampilkan token |
| `/pi-web set-token NEW` | Mengubahnya. Jalankan `/pi-web restart` sesudahnya |

Browser meminta token sekali dan mengingatnya selama 30 hari. Setelah Anda mengubahnya, setiap perangkat harus memasukkan token yang baru. Begitu juga cara agar ponsel yang hilang tidak bisa lagi membuka pi-web.

**Tanpa token, pi-web hanya menjawab di komputernya sendiri,** kecuali Anda memakai `--insecure`. pi-web menolak semua yang datang lewat Tailscale atau proxy, seperti nginx atau Caddy.

**Proxy milik Anda sendiri** harus meneruskan alamat yang dipakai untuk memanggilnya: header `Host`, beserta port-nya. Jika tidak, pi-web mungkin tetap terbuka, tetapi menolak token yang Anda masukkan, pesan, perintah `!`, sesi baru, dan pengaturan yang diubah. Daftar model dan git juga bisa gagal.

Skrip bisa mengirim token sebagai header, `Authorization: Bearer TOKEN` atau `X-Pi-Token: TOKEN`. Untuk sebagian besar skrip, [pi-web-ctl](pi-web-ctl.md) lebih mudah.
