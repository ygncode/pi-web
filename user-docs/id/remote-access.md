# Membuka pi-web dari perangkat lain

pi-web hanya menerima koneksi dari komputer Anda sendiri. Untuk membukanya dari tempat lain, gunakan salah satu cara ini:

| Cara | Cocok untuk | HTTPS | Notifikasi di ponsel |
|---|---|---|---|
| [Tailscale](#tailscale) (disarankan) | Perangkat Anda sendiri, di mana saja | Ya | Ya |
| [Jaringan rumah atau kantor Anda](#your-local-network) | Melihat sebentar dari ruangan sebelah | Tidak | Tidak |
| [Tunnel SSH](#ssh-tunnel) | Server yang sudah bisa Anda akses lewat SSH | Tidak | Tidak |
| [Situs web piremotecontrol](#the-piremotecontrol-website) | Perangkat Anda sendiri, tanpa Tailscale | Ya | Ya. Di iPhone atau iPad, [tambahkan dulu situs web itu ke layar utama](phone.md#get-a-message-when-pi-is-done) |

> Siapa pun yang bisa membuka pi-web dapat membuat pi menjalankan perintah di komputer itu. Rahasiakan token, dan jangan membuka pi-web ke internet publik. [Selengkapnya tentang keamanan](security.md)

## Tailscale

[Tailscale](https://tailscale.com) menghubungkan perangkat Anda dalam satu jaringan pribadi. pi-web memakai **Tailscale Serve** untuk mendapatkan alamat HTTPS di sana, yang hanya bisa dibuka oleh perangkat di jaringan Anda.

1. Instal Tailscale di kedua perangkat, lalu masuk.
2. Di [pengaturan DNS pada konsol admin](https://login.tailscale.com/admin/dns), aktifkan MagicDNS dan HTTPS Certificates.
3. Di pi, ketik `/pi-web restart`.
4. Ketik `/remote` untuk mendapatkan kode yang bisa dipindai, atau `/pi-web status` untuk melihat alamatnya.
5. Jika alamatnya tidak terbuka, jalankan `tailscale serve status` di terminal. Port 31415 harus tercantum di sana. Jika tidak, ada langkah di atas yang terlewat.

Alamatnya berbentuk seperti `https://your-computer.your-network.ts.net:31415`. pi-web menyiapkannya setiap kali dimulai, selama Tailscale berjalan dan token sudah diatur. Penginstal membuatkan token untuk Anda.

**Di macOS**, buka aplikasi Tailscale, setujui izin yang dimintanya, dan masuk sebelum Anda memulai ulang pi-web.

**Di Linux**, `tailscale serve` mungkin memerlukan izin. Berikan izin itu kepada pengguna Anda sekali saja:

```bash
sudo tailscale set --operator=$USER
```

**Alamat itu tetap ada di Tailscale saat pi-web berhenti.** Untuk menghapusnya, jalankan `tailscale serve --https=31415 off`. pi-web akan menambahkannya lagi saat berikutnya dimulai dengan token.

**Port sudah terpakai?** Jika Tailscale sudah menyajikan hal lain di port 31415, pi-web tidak mengubahnya dan mencatat hal itu di lognya. [Ubah port pi-web](configuration.md#change-the-port).

## Jaringan lokal Anda

Mulai pi-web di alamat yang dimiliki komputer Anda dalam jaringan, dengan token:

```bash
TOKEN=$(openssl rand -hex 16); echo "Token: $TOKEN"
PI_WEB_TOKEN=$TOKEN ~/.pi/agent/bin/pi-web --host 192.168.1.50
```

Lalu buka `http://192.168.1.50:31415` di perangkat lain dan masukkan token.

- Tanpa token, pi-web menolak dimulai di alamat seperti itu. `--insecure` mematikan pemeriksaan tersebut. Siapa pun di jaringan itu lalu dapat menjalankan perintah di komputer Anda, jadi gunakan hanya untuk pengujian. Dalam hal itu, buka pi-web lewat alamat IP, nama komputer itu sendiri, atau nama Tailscale-nya. Tanpa token, pi-web menolak nama lain, seperti `mini.lan`.
- Koneksinya tidak dienkripsi. Lakukan ini hanya di jaringan yang Anda percayai.
- Hentikan dulu pi-web yang berjalan di latar belakang dengan `/pi-web stop`.

## Tunnel SSH

Jika Anda bisa mengakses sebuah komputer lewat SSH, Anda tidak memerlukan hal lain:

```bash
ssh -L 31415:127.0.0.1:31415 you@your-server
```

Selama koneksi itu terbuka, `http://127.0.0.1:31415` di komputer Anda menampilkan pi-web milik server. Jika Anda menjalankan pi-web di keduanya, gunakan port pertama yang berbeda, misalnya `-L 31500:127.0.0.1:31415`.

## Situs web piremotecontrol

Anda dapat menggunakan komputer ini dari [app.piremotecontrol.com](https://app.piremotecontrol.com), tanpa Tailscale dan tanpa port yang terbuka. pi-web sendiri yang membuka koneksi ke situs web itu. Tanpa langkah-langkah di bawah, pi-web tidak pernah terhubung ke sana.

**Anda memerlukan akun di situs web itu. Saat ini akun hanya bisa didapat lewat undangan.**

> **Siapa pun yang bisa memakai akun Anda di sana dapat menggunakan chat, perintah shell, jadwal, dan file di komputer ini, dengan hak akses Anda.** Ini bukan sandbox. Mereka juga dapat [memulai pembaruan pi-web](#update-pi-web-from-the-website) di sini.
>
> **Situs web itu dapat membaca semua yang melewatinya:** chat, jawaban, file, dan output perintah. Situs web itu menyatakan tidak menyimpan satu pun darinya, tetapi pi-web tidak dapat memeriksanya. Hubungkan komputer hanya jika Anda memercayai situs web itu. [Apa yang disimpannya](https://app.piremotecontrol.com/privacy)

1. Di situs web, buka **Pengaturan → Mesin** dan tambahkan mesin.
2. Jalankan perintah yang ditampilkannya di terminal pada komputer ini.

Situs web itu juga dapat [mengubah file](#change-files-through-the-website), [membuka terminal](#open-a-terminal-through-the-website), dan [memperbarui pi-web](#update-pi-web-from-the-website) di komputer ini. Pratinjau tidak tersedia di sana.

Perintah berikut menunjukkan situs web mana yang boleh menggunakan komputer ini, dan mengakhiri koneksinya:

```bash
~/.pi/agent/bin/pi-web remote status
~/.pi/agent/bin/pi-web remote disconnect
```

Jika Anda menginstal pi-web di macOS atau Linux [tanpa paket pi](install.md#install-without-the-pi-package), tulis `pi-web` sebagai ganti `~/.pi/agent/bin/pi-web`.

`disconnect` menyebutkan kunci yang dihapusnya. Jika tidak menemukan kunci, atau menemukan kunci dari beberapa pi-web, perintah itu tidak menghapus apa pun dan memberitahukannya. Dalam hal itu, tambahkan `--agent-dir` dan folder agen dari pi-web yang Anda maksud, misalnya `--agent-dir ~/.pi/agent`.

Setelah memutuskan koneksi, hapus juga mesin itu di situs web. Terminal yang dibuka lewat situs web akan berakhir, tetapi jawaban, perintah chat, dan jadwal tetap berjalan. Hentikan semua itu di pi-web.

Di Windows, belum ada yang mencoba ini.

### Mengubah file lewat situs web

Di tab **File** pada sebuah sesi, Anda dapat mengedit dan menyimpan file teks, membuat file dan folder, mengganti namanya, serta menghapus satu file atau satu folder kosong. **Ini terjadi di komputer Anda. Penghapusan meminta konfirmasi dulu dan bersifat permanen.** Situs web memberi tahu Anda soal ini sekali di setiap browser sebelum menawarkan semua itu.

Komputer itu harus memakai beta.59 atau yang lebih baru. Dengan pi-web yang lebih lama, situs web menampilkan file, tetapi tanpa **Edit** atau **Kelola**, dan tidak menjelaskan alasannya.

**Untuk mematikannya di sebuah komputer,** buka pi-web di komputer itu sendiri, bukan situs web. Matikan **Izinkan pengeditan di File** di **Pengaturan → Opsi mesin lainnya**. Ini juga mematikan pengubahan di tab File di sana. Situs web menunjukkan apakah opsi itu aktif, tetapi tidak dapat mengubahnya.

> **Opsi ini hanya mencegah ketidaksengajaan.** Siapa pun yang bisa memakai akun Anda tetap dapat meminta pi mengubah file lewat chat.

- File yang biasanya berisi kunci, seperti `.env`, folder `.git`, serta file kredensial masuk pi dan pi-web tidak dapat dibuka atau diubah di File.
- Jika sementara itu file berubah di komputer, Anda akan ditanya sebelum teks Anda menggantikannya.
- Jika koneksi terputus saat Anda menyimpan, halaman memberi tahu bahwa penyimpanan tidak dapat dikonfirmasi. Teks Anda tetap ada sebagai draf di tab browser itu. Jika tidak ada jawaban setelah Anda membuat, mengganti nama, atau menghapus sesuatu, halaman memuat ulang folder itu satu kali. Jika itu juga gagal, segarkan daftarnya saat koneksi sudah pulih.

### Membuka terminal lewat situs web

**Terminal aktif secara bawaan untuk setiap komputer yang terhubung, termasuk yang Anda hubungkan sebelum pembaruan ini.** Terminal itu membuka shell di folder sesi dengan hak akses pengguna Anda. Pi tidak mencatatnya di log dan tidak menerapkan batasannya. Semua yang Anda ketik di sana, termasuk kata sandi, melewati situs web.

Situs web memperingatkan Anda saat pertama kali terminal tersedia untuk sebuah komputer di browser itu. Perintah yang ditampilkannya memakai lokasi paket pi yang umum di macOS dan Linux, `~/.pi/agent/bin/pi-web`, bukan path di komputer Anda.

Setelah memperbarui, jalankan `pi-web remote terminal off` di komputer yang terhubung, dengan path lengkap ke program yang sudah diperbarui. Salinan yang lebih lama mungkin ditemukan lebih dulu di PATH Anda. Saat pi-web terhubung dengan terminal aktif, lognya di komputer itu mencantumkan perintah persisnya. `remote connect` juga menampilkannya sebelum terhubung. Perintah ini tidak tersedia di beta.52 atau beta.53.

Terminal situs web yang terbuka berakhir dalam beberapa detik, bahkan jika pi-web tidak dapat menjangkau situs web. Pilihan ini tetap nonaktif setelah pembaruan atau jika Anda menghubungkan ulang dengan folder agen yang sama. Ini tidak mematikan terminal di pi-web Anda sendiri. Mematikan **Pengaturan → Terminal** di pi-web itu juga mematikan terminal situs web selama pengaturan tersebut nonaktif.

Mematikan terminal situs web tidak mencegah orang yang punya akses ke akun Anda menjalankan perintah lewat chat. Komputer yang belum Anda hubungkan tidak terpengaruh.

### Memperbarui pi-web dari situs web

**Pengaturan → Mesin** di situs web menunjukkan kapan komputer yang terhubung bisa mendapatkan pi-web yang lebih baru, dan menyediakan tombol untuk memperbaruinya.

**Siapa pun yang masuk ke akun Anda dapat memulai pembaruan di setiap komputer yang terhubung,** termasuk yang Anda hubungkan sebelumnya. Tidak ada pengaturan untuk mematikannya. Jika Anda tidak menginginkannya, [putuskan koneksi komputer itu](#disconnect-a-computer).

**Pembaruan memulai ulang pi-web.** Hal itu dapat menghentikan jawaban yang sedang berjalan dan mengakhiri semua terminal yang terbuka, termasuk yang Anda buka di pi-web Anda sendiri. Program yang dimulai pi di latar belakang, seperti server dev atau build yang lama, juga bisa berakhir. Halaman itu memperingatkan Anda tentang hal ini. Jika komputer memakai beta.60 atau yang lebih baru, **Perbarui setelah semuanya selesai** juga menunggu pekerjaan latar belakang yang akan membangunkan pi saat selesai. pi-web hanya mengetahui pekerjaan yang dilaporkan oleh ekstensi pi, dan hanya selama pi tetap terbuka untuknya, paling lama dua jam setelah jawaban terakhirnya. pi-web tidak menunggu program lain.

Situs web hanya dapat meminta pembaruan. Situs web tidak dapat memilih versi atau sumbernya. Komputer Anda sendiri yang mengambil rilis terbaru yang kami terbitkan, lalu memeriksa bahwa rilis itu dibuat oleh proses rilis pi-web sendiri. Jika pemeriksaan itu gagal atau tidak dapat dilakukan, tidak ada yang diinstal. Ini tidak membatasi orang yang menguasai akun Anda: mereka tetap dapat menjalankan perintah di sana lewat chat.

Ini berfungsi mulai beta.58. Perbarui dulu pi-web yang lebih lama di komputer itu sendiri: dengan [cara biasa](install.md#update), atau [dengan perintah ini](#the-first-update-by-hand) jika Anda menyiapkannya dengan perintah dari situs web.

1. Di situs web, buka **Pengaturan → Mesin**. Saat pertama kali di setiap browser, baca pemberitahuannya dan konfirmasikan. Sebelum itu, tombolnya tidak ada.
2. Pilih **Perbarui** di samping sebuah komputer, atau **Perbarui semua**.
3. Jika ada jawaban yang sedang berjalan atau terminal yang terbuka di sana, halaman menyebutkannya. Pilih apa yang terjadi padanya:
   - **Perbarui setelah semuanya selesai** adalah pilihan awal. Pembaruan menunggu sampai tidak ada yang berjalan, paling lama 24 jam. **Jangan perbarui** mengakhiri penantian itu. Begitu pula jika pi-web dimulai ulang, atau jika Anda memulai pembaruan di komputer itu sendiri.
   - **Hentikan semuanya dan perbarui sekarang** mengakhiri semuanya.

Yang dihitung hanya yang dijalankan oleh pi-web. pi yang berjalan di terminalnya sendiri tetap berjalan, dan pembaruan tidak menunggunya.

**Perbarui semua** muncul jika ada pembaruan untuk lebih dari satu komputer. Komputer diperbarui satu per satu. Jika salah satunya gagal, atau Anda menutup halaman, sisanya tidak diperbarui.

**Jika versi baru tidak bisa dimulai,** komputer kembali sendiri ke versi lama setelah sekitar dua menit, dan halaman memberitahukannya. Situs web tidak dapat memulai versi itu lagi di sana. Tunggu rilis berikutnya, atau perbarui di komputer itu sendiri.

- Versi yang berhasil dimulai lalu berhenti kemudian tidak dikembalikan ke versi lama.
- Jika komputer mati tepat setelah mulai ulang dan versi baru tidak bisa dimulai, tidak ada yang mengembalikannya ke versi lama. [Instal lagi pi-web](install.md) di sana.
- Jika pengembalian ke versi lama gagal, pi-web tetap mati, dan situs web hanya menampilkan komputer itu sebagai offline.
- Belum ada yang mencoba pembaruan dengan tombol ini di Mac.

**Update automatically,** di opsi setiap komputer dalam **Pengaturan → Mesin** (panah di sebelah kanan), membuat komputer itu memperbarui dirinya sendiri pada malam hari. Opsi ini nonaktif sampai Anda mengaktifkannya. [Kapan pembaruan dilakukan, dan apa yang diberitahukan sesudahnya](install.md#update-automatically) sama seperti di pi-web sendiri. Kami tidak dapat mengaktifkannya untuk Anda, dan catatan akun Anda menunjukkan setiap perubahan yang diminta di sini. Jika Anda memutuskan koneksi sebuah komputer, opsi ini tidak berubah: matikan dulu sebelumnya, atau matikan di pi-web pada komputer itu. pi-web yang lebih lama tidak memiliki opsi ini.

**Situs web tidak dapat memperbarui yang berikut ini:**

| pi-web | Yang perlu dilakukan |
|---|---|
| Di Windows, atau dengan `npmCommand` Anda sendiri di pengaturan pi | Jalankan `/pi-web update` di pi di sana |
| Diinstal dengan [skrip, tanpa paket pi](install.md#install-without-the-pi-package) | Jalankan lagi skrip itu di sana. `/pi-web update` tidak mengubah program ini |
| Di folder agen lain (`PI_CODING_AGENT_DIR`) | Perbarui [dengan perintah khusus untuk itu](#the-first-update-by-hand) |
| npm diatur agar tidak menjalankan penginstal pi-web (`allowScripts`) | Jalankan `/pi-web update` di pi di sana, lalu `/pi-web install` |
| Tidak dijalankan oleh layanan, misalnya dimulai secara manual | Perbarui di komputer itu sendiri |
| Dikunci pada satu versi di pengaturan pi | Jalankan `/pi-web update` di pi di sana sekali. Setelah itu, pembaruan bisa dilakukan dari situs web |

Situs web dapat mencoba paling banyak tiga kali per jam di setiap komputer. Percobaan yang gagal juga dihitung.

#### Pembaruan pertama secara manual

Cara memperbarui bergantung pada cara pi-web diinstal di komputer itu:

- **Dengan [skrip instalasi](install.md#install-without-the-pi-package), tanpa paket pi:** jalankan lagi skrip itu, di terminal komputer itu sendiri atau lewat ssh. Sisa bagian ini tidak berlaku untuk Anda.
- **Dengan paket pi:** perbarui dengan [cara biasa](install.md#update).
- **Dengan perintah penyiapan dari situs web:** lanjutkan membaca.

Perintah penyiapan hanya menginstal programnya, tanpa paket pi, jadi pi di sana mungkin tidak mengenal `/pi-web update`. Tunggu sampai tidak ada jawaban yang berjalan dan tidak ada terminal yang terbuka: pembaruan ini menghentikan semuanya tanpa bertanya. Lalu jalankan ini di komputer itu:

```bash
pi install npm:@ygncode/pi-web@beta
~/.pi/agent/bin/pi-web -version
```

- **Gunakan terminal komputer itu sendiri atau ssh,** bukan terminal atau sesi pi-web. Di sana, pembaruan akan menghentikan dirinya sendiri di tengah jalan. Jika itu terjadi, jalankan lagi perintahnya di terminal biasa.
- **Jika baris kedua masih menampilkan versi lama,** npm 12 tidak menjalankan penginstalnya. Mulai pi di terminal dan ketik `/pi-web install`.
- **Mulai beta.55,** Anda bisa memakai tombol pembaruan di pi-web milik komputer itu sendiri sebagai gantinya. Pada versi yang lebih lama, pi-web bisa tetap mati setelah tombol itu dipakai. Di Linux, `systemctl --user start pi-remote-control.service` memulainya lagi.
- **Jika Anda menjalankan perintah penyiapan dengan `PI_CODING_AGENT_DIR`,** programnya ada di folder `bin` di dalam folder tersebut. Gunakan perintah berikut sebagai gantinya, dengan path folder itu. Jika tidak, Anda akan mendapatkan pi-web kedua:

```bash
export PI_CODING_AGENT_DIR=/path/to/that/folder
export PI_WEB_INSTALL_DIR="$PI_CODING_AGENT_DIR/bin"
pi install npm:@ygncode/pi-web@beta
"$PI_CODING_AGENT_DIR/bin/pi-web" -version
```

Jika versi lama masih ditampilkan, mulai pi di terminal yang sama dan ketik `/pi-web install`. Tanpa `PI_WEB_INSTALL_DIR`, perintah itu tidak menemukan apa pun untuk diinstal.

Belum ada yang mencoba pembaruan pertama ini di Mac.

### Memutuskan koneksi komputer

Hapus mesin itu di **Pengaturan → Mesin** pada situs web. Atau jalankan ini di komputer itu, lalu hapus mesinnya di situs web:

```bash
~/.pi/agent/bin/pi-web remote disconnect
```

Jika Anda menginstal pi-web dengan skrip, tulis `pi-web` sebagai ganti `~/.pi/agent/bin/pi-web`.

Memutuskan koneksi juga membatalkan pembaruan yang masih menunggu, dalam hitungan detik. Jika Anda menghapus mesin di situs web saat mesin itu offline, pembatalan baru terjadi ketika mesin itu terhubung lagi. Pembaruan yang sudah dimulai tetap berlanjut. [Selengkapnya tentang perintah ini](#the-piremotecontrol-website)

## Token akses

Token ada di `~/.config/pi-web/env` sebagai `PI_WEB_TOKEN`.

| Di pi | Fungsinya |
|---|---|
| `/pi-web token` | Menampilkan token |
| `/pi-web set-token NEW` | Mengubah token. Jalankan `/pi-web restart` sesudahnya |

Browser meminta token sekali dan mengingatnya selama 30 hari. Setelah Anda mengubahnya, setiap perangkat harus memasukkan token yang baru. Dengan cara ini pula Anda mencegah ponsel yang hilang membuka pi-web.

**Tanpa token, pi-web hanya merespons di komputernya sendiri,** kecuali Anda memakai `--insecure`. pi-web menolak semua yang datang lewat Tailscale atau proxy, seperti nginx atau Caddy.

**Proxy milik Anda sendiri** harus meneruskan alamat yang dipakai untuk memanggilnya: header `Host`, beserta port. Jika tidak, pi-web mungkin terbuka, tetapi menolak token yang Anda masukkan, pesan, perintah `!`, sesi baru, dan perubahan pengaturan. Daftar model dan git juga bisa gagal.

Skrip dapat mengirim token sebagai header, `Authorization: Bearer TOKEN` atau `X-Pi-Token: TOKEN`. Untuk sebagian besar skrip, [pi-web-ctl](pi-web-ctl.md) lebih mudah.
