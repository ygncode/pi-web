# Atasi masalah umum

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

## Halaman tidak terbuka

- **pi-web tidak berjalan:** ketik `/pi-web start`.
- **"sessions directory not found":** pi belum menyimpan sesi di komputer ini. Jalankan `pi`, kirim satu pesan, lalu mulai pi-web lagi.
- **Program lain memakai port 31415:** [ganti port](configuration.md#change-the-port).

## Diminta token

Ketik `/pi-web token` di pi, lalu masukkan token yang ditampilkan. Penginstal membuat token agar perangkat lain bisa terhubung.

## Seekor kucing menutupi halaman

Itu Penjaga Kucing, yang mengingatkan Anda untuk istirahat dan tidur. pi tetap bekerja. Matikan atau ubah jamnya di **Pengaturan → Penjaga Kucing**. Kucing hanya menutupi sesi, jadi Anda bisa langsung membuka `http://127.0.0.1:31415/settings?section=catGatekeeper`. Atau jalankan:

```bash
~/.pi/agent/bin/pi-web-ctl settings set cat off
```

## Ponsel saya tidak bisa membuka alamatnya

1. Apakah Tailscale menyala dan terhubung di kedua perangkat?
2. Jalankan `tailscale serve status` di terminal pada komputer. Apakah port 31415 tercantum? Jika tidak, ketik `/pi-web restart` di pi lalu periksa lagi. Alamat di `/pi-web status` saja tidak membuktikan bahwa alamat itu berfungsi.
3. Masih belum bisa? Pastikan MagicDNS dan HTTPS aktif di [pengaturan Tailscale](https://login.tailscale.com/admin/dns).
4. Di Linux, jalankan `sudo tailscale set --operator=$USER` satu kali, lalu mulai ulang pi-web.
5. Apakah komputer sedang menyala dan tidak tidur?

## Notifikasi tidak masuk

- Apakah **Pengaturan → Notifikasi** aktif, dan apakah Anda sudah mengizinkan notifikasi di browser?
- Ponsel memerlukan alamat HTTPS dari Tailscale. Di iPhone atau iPad, pi-web juga harus ada di layar utama.
- Saat Anda sedang melihat pi-web, yang muncul hanya suara, tanpa notifikasi.

## Model tidak muncul

Jika model berfungsi di pi di terminal tetapi tidak di pi-web, kredensialnya kemungkinan berupa variabel di `~/.zshrc` atau `~/.bashrc`. pi-web yang dimulai saat login tidak membaca file-file itu. Taruh juga variabel tersebut di `~/.config/pi-web/env`, misalnya:

```text
CLAUDE_CODE_OAUTH_TOKEN=your-token-here
```

Lalu ketik `/pi-web restart` di pi. Ini menghentikan semua run yang dimulai oleh pi-web. Jika nanti Anda mengubah variabel itu, ubah di kedua tempat.

## Saya bisa membaca sesi tetapi tidak bisa menulis di dalamnya

Folder sesi itu sudah tidak ada, sehingga pi tidak bisa bekerja di sana. Buat folder itu kembali untuk melanjutkan sesi.

## Sesi tidak ditemukan

- Proyeknya mungkin disembunyikan: buka **Kelola Proyek** dan periksa filternya.
- Sesi itu mungkin ada di **Arsip** di bagian bawah bilah samping.
- Jika Anda menyimpan sesi di tempat lain, lihat [Environment file](configuration.md#environment-file).

## Tab ketiga tidak dimuat

Lewat `http://127.0.0.1`, browser hanya membuka beberapa koneksi sekaligus, dan setiap tab memakai sebagian. Tutup satu tab, atau gunakan alamat HTTPS dari Tailscale, yang tidak memiliki batas ini.

## pi-web tidak ada atau versinya lama setelah instalasi

pi menampilkan "Installed", tetapi pi-web tidak ada, atau masih versi lama setelah pembaruan. npm 12 tidak menjalankan penginstal sebuah paket sebelum Anda menyetujuinya. Jalankan pi di terminal dan ketik:

```text
/pi-web install
```

Jika perintah itu tidak dikenal, paket Anda berversi beta.48 atau lebih lama. [Gunakan perintah ini sebagai gantinya](install.md#with-npm-12)

## Pembaruan gagal dengan pesan "this pi-web runs from"

pi-web hanya bisa memperbarui program yang datang bersama paket pi. Milik Anda dipasang dengan cara lain, misalnya dengan skrip untuk instalasi tanpa pi. Perbarui dengan cara yang sama: [jalankan skrip itu lagi](install.md#install-without-the-pi-package).

## Instalasi gagal dengan ENOTEMPTY

npm meninggalkan folder dari percobaan sebelumnya. Hapus folder itu lalu instal lagi:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

## Masalah lain

Minta [AI untuk memeriksanya](llm-debug.md), bertanya di [grup Telegram](https://t.me/+NJvFOTTa0wNjNTc9), atau [buka issue](https://github.com/ygncode/pi-web/issues) dengan menyertakan versi Anda (`/pi-web version`), sistem Anda, dan baris dari log.
