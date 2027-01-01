# Mengatasi masalah umum

Mulailah dengan perintah ini di pi. Perintah ini menunjukkan apakah pi-web sedang berjalan, beserta alamatnya:

```text
/pi-web status
```

Log sering menyebutkan penyebabnya:

| Sistem | Log |
|---|---|
| macOS | `/tmp/pi-web.error.log` dan `/tmp/pi-web.log` |
| Linux | `journalctl --user -u pi-web.service -n 50` |
| Windows | Tidak ada. Jalankan `~/.pi/agent/bin/pi-web.exe` di terminal untuk melihat pesannya |

Jika pi atau salah satu ekstensinya melaporkan kesalahan, log hanya mencatat apa yang gagal, bukan isi pesannya, karena pesan itu bisa memuat kunci. Pesannya bisa Anda lihat di sesi tersebut di pi-web, atau jalankan pi di terminal dari folder sesi itu.

## Halaman tidak terbuka

- **pi-web tidak berjalan:** ketik `/pi-web start`.
- **"sessions directory not found":** ini beta.59 atau yang lebih lama, dan pi belum pernah menyimpan sesi di komputer ini. Perbarui pi-web, atau jalankan `pi`, kirim satu pesan, lalu jalankan pi-web lagi.
- **"PI_CODING_AGENT_DIR is …, which is not a folder that pi-web can use":** folder dalam pengaturan ini tidak ada. Jika pengaturannya benar, jalankan pi sekali dengan pengaturan itu, atau buat foldernya. Jika salah, perbaiki di `~/.config/pi-web/env`. Setelah itu jalankan pi-web lagi.
- **Penginstal menampilkan "is installed, but it does not answer yet":** programnya sudah ada, tetapi pi-web belum merespons selama penginstal menunggunya. Buka halamannya sekali lagi. Jika tetap tidak terbuka, periksa log di atas. Di Windows, jalankan perintah yang ditampilkan penginstal: pesannya akan terlihat di jendela itu.
- **Penginstal menampilkan "nothing starts it on this computer":** Linux ini tidak menjalankan systemd untuk pengguna Anda. Jalankan pi-web dengan perintah yang ditampilkan penginstal. pi-web tidak akan berjalan lagi secara otomatis saat Anda login.
- **Program lain memakai port 31415:** [ganti port-nya](configuration.md#change-the-port).

## pi-web meminta token

Ketik `/pi-web token` di pi, lalu masukkan token yang ditampilkan. Penginstal membuat token agar perangkat lain bisa terhubung.

## "pi-web ini berjalan tanpa token"

Anda membuka pi-web lewat Tailscale atau proxy, tetapi pi-web itu tidak punya token. Di pi pada komputer tersebut, ketik `/pi-web set-token` diikuti teks acak yang panjang buatan Anda sendiri, lalu `/pi-web restart`.

## "pi-web tidak mengenal alamat ini"

pi-web berjalan tanpa token, dan Anda membukanya dengan nama yang tidak dikenalnya, misalnya `mini.lan`. Dengan `--insecure`, gunakan alamat IP komputer itu. Tanpa `--insecure`, buka `http://localhost:31415` di komputer itu sendiri. Agar bisa memakai nama apa pun, atur token seperti dijelaskan di atas.

## Di balik proxy, pesan tidak terkirim

pi-web terbuka, tetapi menolak token yang Anda masukkan, pesan, perintah `!`, sesi baru, dan perubahan pengaturan. Daftar model dan git juga bisa gagal. Proxy Anda harus meneruskan alamat yang dipakai untuk memanggilnya: header `Host`, lengkap dengan port-nya. Di nginx, caranya `proxy_set_header Host $http_host;`.

## Seekor kucing menutupi halaman

Itu Penjaga Kucing, yang mengingatkan Anda untuk beristirahat dan tidur. pi tetap bekerja. Matikan atau ubah waktunya di **Pengaturan → Penjaga Kucing**. Kucing itu hanya menutupi sesi, jadi Anda bisa langsung membuka `http://127.0.0.1:31415/settings?section=catGatekeeper`. Atau jalankan:

```bash
~/.pi/agent/bin/pi-web-ctl settings set cat off
```

## Ponsel saya tidak bisa membuka alamatnya

1. Apakah Tailscale aktif dan terhubung di kedua perangkat?
2. Jalankan `tailscale serve status` di terminal komputer. Apakah port 31415 tercantum? Jika tidak, ketik `/pi-web restart` di pi dan periksa lagi. Alamat di `/pi-web status` saja belum membuktikan bahwa alamat itu berfungsi.
3. Masih belum ada? Pastikan MagicDNS dan HTTPS aktif di [pengaturan Tailscale](https://login.tailscale.com/admin/dns).
4. Di Linux, jalankan `sudo tailscale set --operator=$USER` sekali, lalu mulai ulang pi-web.
5. Apakah komputernya menyala dan tidak dalam mode tidur?

## Notifikasi tidak masuk

- Apakah **Pengaturan → Notifikasi** aktif, dan apakah Anda sudah mengizinkan notifikasi di browser?
- Ponsel memerlukan alamat HTTPS dari Tailscale. Di iPhone atau iPad, pi-web juga harus ada di layar utama.
- Jika Anda sedang melihat sesi yang baru selesai, hanya ada bunyi tanpa notifikasi. Di bagian lain pi-web, notifikasinya tetap muncul.
- Ada notifikasi tanpa bunyi? Bunyi diputar paling banyak sekali setiap 30 detik.
- Tidak ada notifikasi dari mesin lain? Perbarui pi-web di mesin itu dan di mesin ini. Jika koneksi sempat terputus, notifikasi bisa terlambat hingga 5 menit. Lewat dari itu, notifikasi tidak dikirim.

## "pi tidak menerima pesan terakhir"

Baris di atas kotak pesan ini menampilkan keterangan pi tentang masalahnya, misalnya kredensial login yang belum ada. Atasi masalah itu, lalu kirim lagi pesannya. Baris ini hilang saat pesan berikutnya dikirim. Periksa isinya sebelum Anda membagikannya: baris ini bisa memuat kunci.

## Ada model yang tidak muncul

Jika model itu berfungsi di pi di terminal tetapi tidak di pi-web, kredensialnya mungkin berupa variabel di `~/.zshrc` atau `~/.bashrc`. pi-web yang dimulai saat login tidak membaca file tersebut. Masukkan juga variabel itu ke `~/.config/pi-web/env`, misalnya:

```text
CLAUDE_CODE_OAUTH_TOKEN=your-token-here
```

Lalu ketik `/pi-web restart` di pi. Ini menghentikan semua eksekusi yang dimulai pi-web. Jika nanti Anda mengubah variabel itu, ubah di kedua tempat.

## Saya bisa membaca sesi, tetapi tidak bisa menulis di dalamnya

Folder sesi itu sudah tidak ada, jadi pi tidak bisa bekerja di sana. Buat lagi foldernya untuk melanjutkan sesi.

## Ada sesi yang hilang

- Proyeknya mungkin disembunyikan: buka **Kelola Proyek** dan periksa filternya.
- Sesi itu mungkin ada di **Arsip** di bagian bawah bilah sisi.
- Jika Anda menyimpan sesi di tempat lain, lihat [File environment](configuration.md#environment-file).

## Tombol terminal tidak ada

- Mungkin dimatikan di **Pengaturan → Terminal**.
- Sesi di mesin lain tidak punya terminal. Buka pi-web di mesin itu.
- Di ponsel, dan di tablet dalam posisi tegak, tombolnya ada di menu sesi (**⋯**).

## Tab ketiga tidak dimuat

Lewat `http://127.0.0.1`, browser hanya membuka beberapa koneksi sekaligus, dan setiap tab memakai beberapa di antaranya. Tutup salah satu tab, atau gunakan alamat HTTPS dari Tailscale, yang tidak memiliki batas ini.

## pi-web tidak ada atau masih versi lama setelah instalasi

pi menampilkan "Installed", tetapi pi-web tidak ada, atau versinya masih yang lama setelah pembaruan. npm 12 tidak menjalankan penginstal suatu paket sebelum Anda menyetujuinya. Jalankan pi di terminal dan ketik:

```text
/pi-web install
```

Jika perintah itu tidak dikenal, paket Anda beta.48 atau yang lebih lama. [Gunakan perintah berikut sebagai gantinya](install.md#with-npm-12)

## Pembaruan gagal dengan pesan "this pi-web runs from"

pi-web hanya bisa memperbarui program yang disertakan dalam paket pi. pi-web Anda diinstal dengan cara lain, misalnya dengan skrip untuk instalasi tanpa pi. Perbarui dengan cara yang sama: [jalankan lagi skripnya](install.md#install-without-the-pi-package).

## Instalasi gagal dengan ENOTEMPTY

npm meninggalkan folder dari percobaan sebelumnya. Hapus folder itu dan instal lagi:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

## Masalah lain

Biarkan [AI memeriksanya](llm-debug.md), bertanyalah di [grup Telegram](https://t.me/+NJvFOTTa0wNjNTc9), atau [buat issue](https://github.com/ygncode/pi-web/issues) dengan menyertakan versi Anda (`/pi-web version`), sistem Anda, dan baris-baris dari log. Log dari beta.49 dan yang lebih lama bisa memuat pesan kesalahan yang berisi kunci, jadi periksa dulu isinya.
