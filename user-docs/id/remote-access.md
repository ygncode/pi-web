# Membuka pi-web dari perangkat lain

pi-web hanya menerima koneksi dari komputer Anda sendiri. Untuk membukanya dari tempat lain, gunakan salah satu cara berikut:

| Cara | Cocok untuk | HTTPS | Notifikasi di ponsel |
|---|---|---|---|
| [Tailscale](#tailscale) (disarankan) | Perangkat Anda sendiri, di mana saja | Ya | Ya |
| [Jaringan rumah atau kantor Anda](#your-local-network) | Melihat sebentar dari ruangan sebelah | Tidak | Tidak |
| [Tunnel SSH](#ssh-tunnel) | Server yang sudah Anda akses lewat SSH | Tidak | Tidak |
| [Situs web piremotecontrol](#the-piremotecontrol-website) | Perangkat Anda sendiri, tanpa Tailscale | Ya | Ya. Di iPhone atau iPad, [tambahkan dulu situs webnya ke layar utama](phone.md#get-a-message-when-pi-is-done) |

> Siapa pun yang bisa membuka pi-web bisa menyuruh pi menjalankan perintah di komputer tersebut. Rahasiakan token, dan jangan pasang pi-web di internet publik. [Selengkapnya tentang keamanan](security.md)

## Tailscale

[Tailscale](https://tailscale.com) menghubungkan perangkat-perangkat Anda dalam satu jaringan privat. pi-web memakai **Tailscale Serve** untuk mendapatkan alamat HTTPS di sana, yang hanya bisa dibuka oleh perangkat di jaringan Anda.

1. Instal Tailscale di kedua perangkat lalu masuk.
2. Di [pengaturan DNS pada konsol admin](https://login.tailscale.com/admin/dns), aktifkan MagicDNS dan HTTPS Certificates.
3. Di pi, ketik `/pi-web restart`.
4. Ketik `/remote` untuk mendapatkan kode yang bisa dipindai, atau `/pi-web status` untuk melihat alamatnya.
5. Jika alamatnya tidak bisa dibuka, jalankan `tailscale serve status` di terminal. Port 31415 harus tercantum di sana. Jika tidak, ada langkah di atas yang terlewat.

Alamatnya berbentuk seperti `https://your-computer.your-network.ts.net:31415`. pi-web menyiapkannya setiap kali mulai, selama Tailscale berjalan dan token sudah diatur. Installer membuatkan token untuk Anda.

**Di macOS**, buka aplikasi Tailscale, setujui permintaannya, dan masuk sebelum Anda memulai ulang pi-web.

**Di Linux**, `tailscale serve` bisa memerlukan izin. Berikan sekali saja kepada pengguna Anda:

```bash
sudo tailscale set --operator=$USER
```

**Alamat itu tetap ada di Tailscale saat pi-web berhenti.** Untuk menghapusnya, jalankan `tailscale serve --https=31415 off`. pi-web akan menambahkannya lagi saat berikutnya dimulai dengan token.

**Portnya sudah dipakai?** Jika Tailscale sudah melayani hal lain di port 31415, pi-web tidak akan mengubahnya dan mencatat hal itu di log. [Ganti port pi-web](configuration.md#change-the-port).

## Jaringan lokal Anda

Jalankan pi-web pada alamat yang dimiliki komputer Anda di jaringan, dengan token:

```bash
TOKEN=$(openssl rand -hex 16); echo "Token: $TOKEN"
PI_WEB_TOKEN=$TOKEN ~/.pi/agent/bin/pi-web --host 192.168.1.50
```

Lalu buka `http://192.168.1.50:31415` di perangkat lain dan masukkan tokennya.

- Tanpa token, pi-web menolak dijalankan pada alamat seperti itu. `--insecure` mematikan pemeriksaan tersebut. Akibatnya, siapa pun di jaringan bisa menjalankan perintah di komputer Anda, jadi gunakan hanya untuk pengujian. Dalam kondisi itu, buka pi-web dengan alamat IP, nama komputer itu sendiri, atau nama Tailscale-nya. Tanpa token, pi-web menolak nama lain, seperti `mini.lan`.
- Koneksinya tidak dienkripsi. Lakukan ini hanya di jaringan yang Anda percayai.
- Hentikan dulu pi-web yang berjalan di latar belakang dengan `/pi-web stop`.

## Tunnel SSH

Jika Anda bisa mengakses sebuah komputer lewat SSH, Anda tidak perlu apa-apa lagi:

```bash
ssh -L 31415:127.0.0.1:31415 you@your-server
```

Selama koneksi itu terbuka, `http://127.0.0.1:31415` di komputer Anda menampilkan pi-web milik server. Jika Anda menjalankan pi-web di keduanya, gunakan port pertama yang lain, misalnya `-L 31500:127.0.0.1:31415`.

## Situs web piremotecontrol

Anda bisa menggunakan komputer ini dari [app.piremotecontrol.com](https://app.piremotecontrol.com), tanpa Tailscale dan tanpa port terbuka. pi-web sendiri yang membuka koneksi ke situs web tersebut. Tanpa langkah-langkah di bawah, pi-web tidak pernah terhubung ke sana.

**Anda memerlukan akun di situs web tersebut. Saat ini akun hanya bisa didapat lewat undangan.**

> **Siapa pun yang bisa memakai akun Anda di sana bisa menggunakan chat, perintah shell, jadwal, dan file di komputer ini, dengan hak akses Anda.** Ini bukan sandbox. Mereka juga bisa [memulai pembaruan pi-web](#update-pi-web-from-the-website) di sini.
>
> **Situs web tersebut bisa membaca apa yang lewat melaluinya:** chat, jawaban, file, dan keluaran perintah. Pihak situs menyatakan tidak menyimpan semua itu, tetapi pi-web tidak bisa memeriksanya. Hubungkan komputer hanya jika Anda memercayai situs web tersebut. [Apa yang disimpannya](https://app.piremotecontrol.com/privacy)

1. Di situs web, buka **Pengaturan → Mesin** dan tambahkan mesin.
2. Jalankan perintah yang ditampilkan di terminal pada komputer ini.

Situs web tersebut juga bisa [mengubah file](#change-files-through-the-website), [membuka terminal](#open-a-terminal-through-the-website), dan [memperbarui pi-web](#update-pi-web-from-the-website) di komputer ini. Situs web ini tidak memiliki pratinjau.

Perintah berikut menampilkan situs web mana yang boleh memakai komputer ini, dan mengakhiri koneksinya:

```bash
~/.pi/agent/bin/pi-web remote status
~/.pi/agent/bin/pi-web remote disconnect
```

Jika Anda menginstal pi-web di macOS atau Linux [tanpa paket pi](install.md#install-without-the-pi-package), tulis `pi-web` sebagai ganti `~/.pi/agent/bin/pi-web`.

`disconnect` menyebutkan kunci yang dihapusnya. Jika tidak menemukan kunci, atau menemukan kunci dari beberapa pi-web, perintah ini tidak menghapus apa pun dan memberi tahu Anda. Kalau begitu, tambahkan `--agent-dir` dan folder agen milik pi-web yang Anda maksud, misalnya `--agent-dir ~/.pi/agent`.

Setelah memutus koneksi, hapus juga mesinnya di situs web. Terminal yang dibuka lewat situs web akan berakhir, tetapi jawaban, perintah chat, dan jadwal tetap berjalan. Hentikan semua itu di pi-web.

Di Windows, hal ini belum pernah dicoba siapa pun.

### Mengubah file lewat situs web

Di tab **File** pada sebuah sesi, Anda bisa mengedit dan menyimpan file teks, membuat file dan folder, mengganti namanya, serta menghapus satu file atau satu folder kosong. **Semua ini terjadi di komputer Anda. Sebelum menghapus, Anda ditanya dulu, dan penghapusannya permanen.** Situs web memberitahukan hal ini sekali di setiap browser sebelum menawarkan fitur-fitur tersebut.

Fitur ini memerlukan beta.59 atau yang lebih baru di komputer tersebut. Dengan pi-web yang lebih lama, situs web menampilkan file, tetapi tanpa **Edit** atau **Kelola**, dan tidak menjelaskan alasannya.

**Untuk mematikannya pada sebuah komputer,** buka pi-web di komputer itu sendiri, bukan di situs web. Matikan **Izinkan pengeditan di File** di **Pengaturan → Opsi mesin lainnya**. Ini juga mematikan perubahan di tab File di sana. Situs web menampilkan apakah opsi ini aktif, tetapi tidak bisa mengubahnya.

> **Sakelar ini hanya mencegah ketidaksengajaan.** Siapa pun yang bisa memakai akun Anda tetap bisa menyuruh pi mengubah file lewat chat.

- File yang biasanya berisi kunci, seperti `.env`, folder `.git`, serta file login milik pi dan pi-web, tidak bisa dibuka atau diubah di File.
- Jika sementara itu file tersebut berubah di komputer, Anda akan ditanya sebelum teks Anda menggantikannya.
- Jika koneksi terputus saat Anda menyimpan, halaman akan memberi tahu bahwa penyimpanan tidak bisa dikonfirmasi. Teks Anda tetap tersimpan sebagai draf di tab browser tersebut. Jika tidak ada respons setelah Anda membuat, mengganti nama, atau menghapus sesuatu, halaman memuat ulang foldernya satu kali. Jika itu juga gagal, segarkan daftarnya setelah koneksi pulih.

### Membuka terminal lewat situs web

**Terminal aktif secara default untuk setiap komputer yang terhubung, termasuk yang Anda hubungkan sebelum pembaruan ini.** Terminal membuka shell di folder sesi dengan hak akses pengguna Anda. Pi tidak mencatatnya di log dan tidak menerapkan batasannya pada terminal ini. Semua yang Anda ketik di sana, termasuk kata sandi, lewat melalui situs web.

Situs web memperingatkan Anda saat pertama kali terminal tersedia untuk sebuah komputer di browser tersebut. Perintah yang ditampilkannya memakai lokasi paket pi yang umum di macOS dan Linux, `~/.pi/agent/bin/pi-web`, bukan path di komputer Anda.

Setelah memperbarui, jalankan `pi-web remote terminal off` di komputer yang terhubung, dengan path lengkap ke program yang sudah diperbarui. Salinan yang lebih lama bisa saja ditemukan lebih dulu di path Anda. Saat pi-web terhubung dengan terminal aktif, log-nya di komputer tersebut mencetak perintah yang tepat. `remote connect` juga mencetaknya sebelum terhubung. Perintah ini tidak tersedia di beta.52 atau beta.53.

Terminal situs web yang terbuka akan berakhir dalam beberapa detik, meskipun pi-web tidak bisa menjangkau situs web. Pilihan ini tetap nonaktif setelah pembaruan atau jika Anda menghubungkan ulang dengan folder agen yang sama. Ini tidak mematikan terminal di pi-web Anda sendiri. Mematikan **Pengaturan → Terminal** di pi-web tersebut juga mematikan terminal situs web selama pengaturan itu nonaktif.

Mematikan terminal situs web tidak menghalangi orang yang punya akses ke akun Anda untuk menjalankan perintah lewat chat. Komputer yang belum Anda hubungkan tidak terpengaruh.

### Memperbarui pi-web dari situs web

**Pengaturan → Mesin** di situs web menampilkan kapan komputer yang terhubung bisa mendapatkan pi-web yang lebih baru, dan menyediakan tombol untuk memperbaruinya.

**Siapa pun yang masuk ke akun Anda bisa memulai pembaruan di setiap komputer yang terhubung,** termasuk komputer yang Anda hubungkan sebelumnya. Tidak ada pengaturan untuk mematikannya. Jika Anda tidak menginginkannya, [putuskan koneksi komputer tersebut](#disconnect-a-computer).

**Pembaruan memulai ulang pi-web.** Hal ini bisa menghentikan jawaban yang sedang berjalan dan mengakhiri semua terminal yang terbuka, termasuk yang Anda buka di pi-web Anda sendiri. Program yang dijalankan pi di latar belakang, seperti dev server atau build yang lama, juga bisa ikut berhenti. Halaman memperingatkan Anda, tetapi tidak menyebutkan program mana yang sedang berjalan, dan **Perbarui setelah semuanya selesai** tidak menunggu program-program itu.

Situs web hanya bisa meminta pembaruan. Situs web tidak bisa memilih versi atau sumbernya. Komputer Anda sendiri yang mengambil rilis terbaru yang kami terbitkan, dan memeriksa bahwa rilis itu dibangun oleh proses rilis pi-web sendiri. Jika pemeriksaan itu gagal atau tidak bisa dilakukan, tidak ada yang diinstal. Ini tidak membatasi orang yang menguasai akun Anda: bagaimanapun juga mereka bisa menjalankan perintah di sana lewat chat.

Fitur ini berfungsi mulai beta.58. Perbarui dulu pi-web yang lebih lama di komputernya langsung: [dengan cara biasa](install.md#update), atau [dengan perintah ini](#the-first-update-by-hand) jika Anda menyiapkannya dengan perintah dari situs web.

1. Di situs web, buka **Pengaturan → Mesin**. Saat pertama kali di setiap browser, baca pemberitahuannya dan konfirmasi. Sebelum itu, tombolnya tidak ada.
2. Pilih **Perbarui** di samping sebuah komputer, atau **Perbarui semua**.
3. Jika di sana ada jawaban yang sedang berjalan atau terminal yang terbuka, halaman akan menyebutkannya. Pilih apa yang harus dilakukan terhadapnya:
   - **Perbarui setelah semuanya selesai** adalah pilihan awalnya. Pembaruan menunggu sampai tidak ada yang berjalan, paling lama 24 jam. **Jangan perbarui** mengakhiri penantian itu. Begitu juga jika pi-web dimulai ulang, atau Anda memulai pembaruan di komputernya langsung.
   - **Hentikan semuanya dan perbarui sekarang** mengakhiri semuanya.

Yang dihitung hanya apa yang dijalankan pi-web. pi yang berjalan di terminalnya sendiri tetap berlanjut, dan pembaruan tidak menunggunya.

**Perbarui semua** muncul jika ada lebih dari satu komputer yang punya pembaruan. Komputer diperbarui satu per satu. Jika salah satu gagal, atau Anda menutup halaman, sisanya tidak diperbarui.

**Jika versi baru tidak mau berjalan,** komputer akan kembali sendiri ke versi lama setelah sekitar dua menit, dan halaman akan memberitahukannya. Situs web tidak bisa lagi menjalankan versi tersebut di sana. Tunggu rilis berikutnya, atau perbarui di komputernya langsung.

- Versi yang berhasil berjalan lalu berhenti belakangan tidak dikembalikan.
- Jika komputer mati tepat setelah dimulai ulang dan versi baru tidak mau berjalan, tidak ada yang mengembalikannya. [Instal ulang pi-web](install.md) di sana.
- Jika proses kembali ke versi lama gagal, pi-web tetap mati, dan situs web hanya menampilkan komputer tersebut sebagai offline.
- Belum ada yang mencoba pembaruan dengan tombol ini di Mac.

**Situs web tidak bisa memperbarui yang berikut ini:**

| pi-web | Yang perlu dilakukan |
|---|---|
| Di Windows, atau dengan `npmCommand` Anda sendiri di pengaturan pi | Jalankan `/pi-web update` di pi di sana |
| Diinstal dengan [skrip, tanpa paket pi](install.md#install-without-the-pi-package) | Jalankan lagi skripnya di sana. `/pi-web update` tidak mengubah program ini |
| Berada di folder agen lain (`PI_CODING_AGENT_DIR`) | Perbarui [dengan perintah untuk itu](#the-first-update-by-hand) |
| npm diatur agar tidak menjalankan installer pi-web (`allowScripts`) | Jalankan `/pi-web update` di pi di sana, lalu `/pi-web install` |
| Tidak dijalankan oleh service, misalnya dijalankan secara manual | Perbarui di komputernya langsung |
| Dikunci pada satu versi di pengaturan pi | Jalankan `/pi-web update` di pi di sana satu kali. Setelah itu bisa dari situs web |

Situs web bisa mencoba paling banyak tiga kali per jam di setiap komputer. Percobaan yang gagal juga dihitung.

#### Pembaruan pertama secara manual

Cara memperbarui bergantung pada bagaimana pi-web diinstal di komputer tersebut:

- **Dengan [skrip instalasi](install.md#install-without-the-pi-package), tanpa paket pi:** jalankan lagi skripnya, di terminal komputer itu sendiri atau lewat ssh. Sisa bagian ini tidak berlaku untuk Anda.
- **Dengan paket pi:** perbarui [dengan cara biasa](install.md#update).
- **Dengan perintah penyiapan dari situs web:** lanjutkan membaca.

Perintah penyiapan hanya menginstal programnya, tanpa paket pi, sehingga pi di sana mungkin tidak mengenal `/pi-web update`. Tunggu sampai tidak ada jawaban yang sedang berjalan dan tidak ada terminal yang terbuka: pembaruan ini menghentikannya tanpa bertanya. Lalu jalankan ini di komputer tersebut:

```bash
pi install npm:@ygncode/pi-web@beta
~/.pi/agent/bin/pi-web -version
```

- **Gunakan terminal komputer itu sendiri atau ssh,** bukan terminal atau sesi pi-web. Di sana, pembaruan akan menghentikan dirinya sendiri di tengah jalan. Jika itu terjadi, jalankan lagi perintahnya di terminal biasa.
- **Jika baris kedua masih menampilkan versi lama,** berarti npm 12 tidak menjalankan installer. Jalankan pi di terminal dan ketik `/pi-web install`.
- **Mulai beta.55,** Anda bisa memakai tombol pembaruan di pi-web milik komputer itu sendiri sebagai gantinya. Pada versi yang lebih lama, pi-web bisa tetap mati setelah tombol itu dipakai. Di Linux, `systemctl --user start pi-remote-control.service` menjalankannya lagi.
- **Jika Anda menjalankan perintah penyiapan dengan `PI_CODING_AGENT_DIR`,** programnya ada di folder `bin` di dalam folder tersebut. Gunakan perintah berikut sebagai gantinya, dengan path folder tersebut, kalau tidak Anda akan mendapatkan pi-web kedua:

```bash
export PI_CODING_AGENT_DIR=/path/to/that/folder
export PI_WEB_INSTALL_DIR="$PI_CODING_AGENT_DIR/bin"
pi install npm:@ygncode/pi-web@beta
"$PI_CODING_AGENT_DIR/bin/pi-web" -version
```

Jika itu masih menampilkan versi lama, jalankan pi di terminal yang sama dan ketik `/pi-web install`. Tanpa `PI_WEB_INSTALL_DIR`, perintah itu tidak menemukan apa pun untuk diinstal.

Belum ada yang mencoba pembaruan pertama ini di Mac.

### Memutus koneksi komputer

Hapus mesin di **Pengaturan → Mesin** di situs web. Atau jalankan ini di komputer tersebut, lalu hapus mesinnya di situs web:

```bash
~/.pi/agent/bin/pi-web remote disconnect
```

Jika Anda menginstal pi-web dengan skrip, tulis `pi-web` sebagai ganti `~/.pi/agent/bin/pi-web`.

Memutus koneksi juga membatalkan pembaruan yang masih menunggu, dalam hitungan detik. Jika Anda menghapus mesin di situs web saat mesin itu offline, pembatalan baru terjadi ketika mesin terhubung lagi. Pembaruan yang sudah dimulai tetap berlanjut. [Selengkapnya tentang perintah ini](#the-piremotecontrol-website)

## Token akses

Token ada di `~/.config/pi-web/env` sebagai `PI_WEB_TOKEN`.

| Di pi | Fungsinya |
|---|---|
| `/pi-web token` | Menampilkan token |
| `/pi-web set-token NEW` | Menggantinya. Jalankan `/pi-web restart` setelahnya |

Browser meminta token satu kali dan mengingatnya selama 30 hari. Setelah Anda menggantinya, setiap perangkat harus memasukkan token yang baru. Begitu juga cara mencabut akses ponsel yang hilang agar tidak bisa lagi membuka pi-web.

**Tanpa token, pi-web hanya merespons di komputernya sendiri,** kecuali Anda memakai `--insecure`. pi-web menolak semua yang datang lewat Tailscale atau proxy, seperti nginx atau Caddy.

**Proxy milik Anda sendiri** harus meneruskan alamat yang dipakai untuk memanggilnya: header `Host`, beserta port-nya. Jika tidak, pi-web mungkin bisa terbuka, tetapi menolak token yang Anda masukkan, pesan, perintah `!`, sesi baru, dan perubahan pengaturan. Daftar model dan git juga bisa gagal.

Skrip bisa mengirim token sebagai header, `Authorization: Bearer TOKEN` atau `X-Pi-Token: TOKEN`. Untuk sebagian besar skrip, [pi-web-ctl](pi-web-ctl.md) lebih mudah.
