# Mengatasi masalah umum

Mulailah dengan perintah ini di pi. Perintah ini menunjukkan apakah pi-web sedang berjalan, beserta alamatnya:

```text
/pi-web status
```

Log sering kali menyebutkan penyebabnya:

| Sistem | Log |
|---|---|
| macOS | `/tmp/pi-web.error.log` dan `/tmp/pi-web.log` |
| Linux | `journalctl --user -u pi-web.service -n 50` |
| Linux, dipasang dengan perintah dari [situs web piremotecontrol](remote-access.md#the-piremotecontrol-website) | `journalctl --user -u pi-remote-control.service -n 50` |
| Windows | Tidak ada. Jalankan `~/.pi/agent/bin/pi-web.exe` di terminal untuk melihat pesannya |

Jika pi atau salah satu ekstensinya melaporkan error, log hanya mencatat apa yang gagal, bukan pesannya, karena pesan tersebut bisa berisi kunci. Pesannya bisa Anda temukan di sesi di pi-web, atau jalankan pi di terminal dari folder sesi tersebut.

## Halaman tidak bisa dibuka

- **pi-web tidak berjalan:** ketik `/pi-web start`.
- **"sessions directory not found":** ini beta.59 atau lebih lama, dan pi belum pernah menyimpan sesi di komputer ini. Perbarui pi-web, atau jalankan `pi`, kirim satu pesan, lalu jalankan pi-web lagi.
- **"PI_CODING_AGENT_DIR is …, which is not a folder that pi-web can use":** folder dalam pengaturan ini tidak ada. Jika pengaturannya sudah benar, jalankan pi sekali dengan pengaturan itu, atau buat foldernya. Jika salah, perbaiki di `~/.config/pi-web/env`. Tulis path lengkapnya di sana, tanpa `~`. Lalu jalankan pi-web lagi.
- **Penginstal menampilkan "is installed, but it does not answer yet":** programnya sudah ada, tetapi pi-web tidak merespons selama penginstal menunggunya. Buka halamannya sekali lagi. Jika masih tidak bisa dibuka, periksa log di atas. Di Windows, jalankan perintah yang ditampilkan penginstal: pesannya akan muncul di jendela tersebut.
- **Penginstal menampilkan "nothing starts it on this computer":** Linux ini tidak menjalankan systemd untuk pengguna Anda. Jalankan pi-web dengan perintah yang ditampilkan penginstal. pi-web tidak akan berjalan sendiri lagi saat Anda login.
- **Program lain memakai port 31415:** [ganti port](configuration.md#change-the-port).

## Diminta memasukkan token

Ketik `/pi-web token` di pi dan masukkan yang ditampilkannya. Penginstal membuat token agar perangkat lain bisa terhubung.

## "pi-web ini berjalan tanpa token"

Anda membuka pi-web lewat Tailscale atau proxy, tetapi pi-web tidak punya token. Di pi pada komputer tersebut, ketik `/pi-web set-token` diikuti teks acak panjang buatan Anda sendiri, lalu `/pi-web restart`.

## "pi-web tidak mengenal alamat ini"

pi-web berjalan tanpa token, dan Anda membukanya dengan nama yang tidak dikenalnya, misalnya `mini.lan`. Dengan `--insecure`, gunakan alamat IP komputer tersebut. Tanpa opsi itu, buka `http://localhost:31415` di komputer itu sendiri. Agar bisa memakai nama apa pun, atur token seperti dijelaskan di atas.

## Di belakang proxy, pesan tidak terkirim

pi-web bisa dibuka, tetapi menolak token yang Anda masukkan, pesan, perintah `!`, sesi baru, dan perubahan pengaturan. Daftar model dan git juga bisa gagal. Proxy Anda harus meneruskan alamat yang dipakai untuk mengaksesnya: header `Host`, beserta port-nya. Di nginx, caranya dengan `proxy_set_header Host $http_host;`.

## Ada kucing menutupi halaman

Itu Penjaga Kucing, yang mengingatkan Anda untuk beristirahat dan tidur. pi tetap bekerja. Matikan atau ubah waktunya di **Pengaturan → Penjaga Kucing**. Kucingnya hanya menutupi sesi, jadi Anda bisa langsung membuka `http://127.0.0.1:31415/settings?section=catGatekeeper`. Atau jalankan:

```bash
~/.pi/agent/bin/pi-web-ctl settings set cat off
```

## Ponsel saya tidak bisa membuka alamatnya

1. Apakah Tailscale aktif dan terhubung di kedua perangkat?
2. Jalankan `tailscale serve status` di terminal pada komputer. Apakah port 31415 ada di daftarnya? Jika tidak, ketik `/pi-web restart` di pi lalu periksa lagi. Alamat di `/pi-web status` saja tidak membuktikan bahwa alamat itu berfungsi.
3. Masih belum ada? Pastikan MagicDNS dan HTTPS sudah diaktifkan di [pengaturan Tailscale](https://login.tailscale.com/admin/dns).
4. Di Linux, jalankan `sudo tailscale set --operator=$USER` sekali, lalu mulai ulang pi-web.
5. Apakah komputernya dalam keadaan menyala dan tidak tidur?

## Notifikasi tidak masuk

- Apakah **Pengaturan → Notifikasi** sudah aktif, dan apakah Anda sudah mengizinkan notifikasi di browser?
- Ponsel memerlukan alamat HTTPS dari Tailscale. Di iPhone atau iPad, pi-web juga harus ada di layar utama.
- Saat Anda sedang melihat sesi yang baru selesai, hanya ada suara tanpa notifikasi. Jika Anda berada di bagian lain pi-web, notifikasinya akan muncul.
- Ada notifikasi tanpa suara? Suara berbunyi paling banyak sekali setiap 30 detik.
- Tidak ada apa pun dari mesin lain? Perbarui pi-web di mesin itu dan di mesin ini. Jika koneksi sempat terputus, notifikasi bisa terlambat hingga 5 menit. Lewat dari itu, notifikasinya tidak ditampilkan.

## "pi tidak menerima pesan terakhir"

Baris di atas kotak pesan ini menampilkan apa kata pi tentang masalahnya, misalnya ada login yang belum tersedia. Selesaikan masalahnya, lalu kirim pesannya lagi. Baris tersebut hilang saat pesan berikutnya dikirim. Periksa dulu isinya sebelum Anda mempostingnya: isinya bisa mengandung kunci.

## Ada model yang tidak muncul

Jika model itu berfungsi di pi di terminal tetapi tidak di pi-web, kemungkinan login-nya berupa variabel di `~/.zshrc` atau `~/.bashrc`. pi-web yang berjalan otomatis saat login tidak membaca file tersebut. Taruh variabelnya di `~/.config/pi-web/env` juga, misalnya:

```text
CLAUDE_CODE_OAUTH_TOKEN=your-token-here
```

Lalu ketik `/pi-web restart` di pi. Ini akan menghentikan run yang dimulai oleh pi-web. Jika nanti variabelnya Anda ubah, ubah di kedua tempat.

**Jika model itu ditambahkan oleh ekstensi pi,** ekstensi tersebut bisa jadi memerlukan program, misalnya `claude`. pi-web harus bisa menemukan program itu:

- Mulai beta.64, pi-web juga mencari di `~/.local/bin`, dan di Windows di `%APPDATA%\npm`. Pada versi lama di Windows, `claude` bisa tidak ditemukan karena alasan ini. Perbarui pi-web.
- Jika programnya ada di folder lain, tambahkan folder itu ke `PATH` di `~/.config/pi-web/env`, lalu ketik `/pi-web restart` di pi.
- Pastikan Anda sudah login ke program tersebut. Lalu muat ulang daftarnya dengan tombol di bagian atas menu model.

## Sesi bisa dibaca tetapi tidak bisa ditulisi

Folder sesi tersebut sudah tidak ada, jadi pi tidak bisa bekerja di sana. Buat lagi foldernya untuk melanjutkan sesi.

## Ada sesi yang hilang

- Proyeknya mungkin disembunyikan: buka **Kelola Proyek** dan periksa filternya.
- Sesinya mungkin ada di **Arsip** di bagian bawah sidebar.
- Jika Anda menyimpan sesi di tempat lain, lihat [File environment](configuration.md#environment-file).

## Tombol terminal tidak ada

- Mungkin terminal dimatikan di **Pengaturan → Terminal**.
- Sesi di mesin lain tidak punya terminal. Buka pi-web di mesin tersebut.
- Di ponsel, dan di tablet dalam posisi tegak, tombolnya ada di menu sesi (**⋯**).

## Tab ketiga tidak mau dimuat

Lewat `http://127.0.0.1`, browser hanya membuka beberapa koneksi sekaligus, dan setiap tab memakai sebagian. Tutup salah satu tab, atau gunakan alamat HTTPS dari Tailscale, yang tidak punya batasan ini.

## pi-web tidak ada atau masih versi lama setelah instalasi

pi menampilkan "Installed", tetapi pi-web tidak ada, atau masih versi lama setelah pembaruan. npm 12 tidak menjalankan penginstal sebuah paket sebelum Anda menyetujuinya. Jalankan pi di terminal dan ketik:

```text
/pi-web install
```

Jika perintah itu tidak dikenal, paket Anda beta.48 atau lebih lama. [Gunakan perintah ini sebagai gantinya](install.md#with-npm-12)

## Pembaruan gagal dengan "this pi-web runs from"

pi-web hanya bisa memperbarui program yang disertakan dalam paket pi. pi-web Anda dipasang dengan cara lain, misalnya dengan skrip untuk instalasi tanpa pi. Perbarui dengan cara yang sama: [jalankan lagi skripnya](install.md#install-without-the-pi-package).

## Instalasi gagal dengan ENOTEMPTY

npm meninggalkan folder dari percobaan sebelumnya. Hapus folder tersebut lalu instal lagi:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

## Masalah lain

Minta [AI memeriksanya](llm-debug.md), tanyakan di [grup Telegram](https://t.me/+NJvFOTTa0wNjNTc9), atau [buat issue](https://github.com/ygncode/pi-web/issues) dengan menyertakan versi Anda (`/pi-web version`), sistem Anda, dan baris-baris dari log. Log dari beta.49 dan yang lebih lama bisa berisi pesan error yang mengandung kunci, jadi periksa dulu baris-baris tersebut.
