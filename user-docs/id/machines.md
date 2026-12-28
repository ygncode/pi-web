# Gunakan pi di beberapa mesin

Satu pi-web bisa menampilkan dan melanjutkan sesi pi di komputer Anda yang lain, misalnya desktop dan server rumah. Anda membuka pi-web di satu mesin, lalu pi-web terhubung ke mesin lainnya lewat Tailscale.

[![Di satu bilah sisi dengan dua mesin, sebuah sesi di mesin kedua dibuka dan menjawab pertanyaan](../assets/media/machines-poster-dark.webp)](../assets/media/machines-dark.mp4)

Setiap mesin menyimpan sesi, berkas, alat, dan login modelnya sendiri. Tidak ada yang disalin antarmesin.

> **Siapa pun yang bisa memakai pi-web ini bisa menjalankan perintah di setiap mesin yang Anda tambahkan ke dalamnya.** Tambahkan hanya mesin milik Anda, dan rahasiakan kedua token. Akses hanya berlaku satu arah: mesin yang Anda tambahkan tidak bisa memakai mesin ini.

## Tambah mesin

**Di mesin yang ingin Anda tambahkan:**

1. Instal pi dan login ke penyedia model.
2. Instal Tailscale dan gabung ke jaringan yang sama.
3. [Instal pi-web](install.md).
4. Di pi, ketik `/pi-web status` untuk melihat alamatnya dan `/pi-web token` untuk melihat tokennya. Gunakan alamat `remote:`, tanpa `?token=` dan teks setelahnya. Bentuknya seperti `https://machine.tailnet.ts.net:31415`.

**Di mesin tempat Anda membuka pi-web:**

1. Buka **Pengaturan → Mesin** dan pilih **Tambah mesin**.
2. Masukkan alamat dan token mesin yang lain.
3. Pilih **Uji koneksi**, lalu simpan.

pi-web ini perlu token sendiri. Penginstal membuatkannya. Jika `/pi-web token` tidak menampilkan token, atur dengan `/pi-web set-token TOKEN` lalu jalankan `/pi-web restart`.

## Berpindah antarmesin

Sekarang ada tombol mesin di bagian bawah bilah sisi, di samping ikon roda gigi pengaturan di tab Proyek. Saat bilah sisi ditutup, tombol itu ada di bagian atas halaman.

![Menu mesin di bagian bawah bilah sisi, berisi "Semua mesin", mesin ini, dan satu mesin yang terhubung](../assets/media/machines-dark.webp)

- **Semua mesin** menampilkan proyek dan sesi dari setiap mesin dalam satu bilah sisi, dan `⌘K` mencari di semuanya.
- Pilih satu mesin untuk melihat mesin itu saja. Browser mengingat pilihan Anda.

Kotak pesan memberi tahu di mesin mana sebuah sesi berjalan. Berkas, git, catatan, model, dan server MCP yang dipakai adalah milik mesin tersebut.

Anda bisa membuka sesi dari mesin yang berbeda di tab yang berbeda. Gunakan alamat Tailscale untuk itu: lewat `http://127.0.0.1`, browser bisa berhenti memuat pada tab ketiga.

Sebuah sesi juga bisa memulai dan memeriksa sesi di mesin Anda yang lain. [Satu sesi mengelola sesi lain](manage-sessions.md#on-your-other-machines)

## Pengaturan

**Pengaturan** di pi-web yang Anda buka mencakup semua mesin:

- **Satu pengaturan untuk semua:** tema, font, bahasa, notifikasi, dan apa yang ditampilkan sesi.
- **Satu per mesin:** model default, server MCP, jadwal, judul sesi, dan beberapa lainnya. Pilih mesinnya di bagian atas seksi tersebut.

Anda tidak bisa mengubah pengaturan mesin yang sedang luring.

## Status mesin

| Status | Yang perlu dilakukan |
|---|---|
| Siap | Tidak ada |
| Luring | Pastikan mesin menyala, terhubung ke Tailscale, dan menjalankan pi-web. Mesin lainnya tetap berfungsi |
| Token ditolak | Tokennya sudah berubah. Edit mesin itu dan masukkan token yang baru |
| Perlu pembaruan pi-web | Perbarui, lihat di bawah |
| pi tidak memiliki model yang dapat digunakan | Login ke penyedia model di pi pada mesin tersebut |

## Perbarui pi-web di mesin Anda

**Pengaturan → Mesin** menampilkan versi setiap mesin. **Periksa pembaruan** mencari versi baru, **Perbarui** memperbarui satu mesin, dan **Perbarui semua** memperbarui setiap mesin yang membutuhkannya. Sementara itu, Anda boleh menutup halaman.

- pi-web dimulai ulang di setiap mesin, dan ini **menghentikan run yang dimulainya di sana**. Anda melihat jumlahnya sebelum mengonfirmasi.
- Jika sementara itu ada sesi lain yang dimulai, pi-web tidak dimulai ulang, supaya sesi itu tidak terhenti. Perbarui lagi nanti.
- **Perbarui semua** mengerjakan mesin yang sedang Anda pakai paling akhir. Jika satu pembaruan gagal, prosesnya berhenti di situ dan menampilkan alasannya.
- Mesin yang luring, menolak tokennya, atau menjalankan build pengembangan dilewati.
- Jika Anda memulai pi-web secara manual di suatu mesin, mulai lagi di sana setelah pembaruan.

## Matikan halaman sebuah mesin

Mesin yang hanya Anda pakai lewat pi-web lain tidak memerlukan halaman sendiri. Dalam mode **headless**, mesin itu tetap bekerja untuk pi-web utama Anda, tetapi alamatnya sendiri tidak menampilkan halaman maupun login.

1. Tambahkan dulu mesin itu ke pi-web utama Anda, dan pastikan statusnya **Siap**.
2. Di mesin tersebut, tambahkan baris ini ke `~/.config/pi-web/env`:

   ```text
   PI_WEB_HEADLESS=1
   ```

3. Ketik `/pi-web restart` di pi di sana. Ini menghentikan run yang dimulai pi-web di mesin itu.

Untuk membatalkannya, hapus baris tersebut dan mulai ulang lagi. Selama pi-web utama Anda mati, Anda tidak bisa mengakses mesin headless dari browser. pi di terminalnya tetap berfungsi.

## Hapus mesin

**Hapus** di **Pengaturan → Mesin** mengeluarkan mesin dari daftar. Sesinya tetap ada di mesin itu.

Mesin yang lain tidak tahu bahwa ia sudah dihapus. Jika Anda kehilangan komputer tempat Anda menambahkannya, ganti token di mesin-mesin yang bisa dijangkau komputer itu, lalu mulai ulang pi-web di sana. Token yang Anda masukkan disimpan di `~/.pi/agent/pi-web/machines.json`, yang hanya bisa dibaca oleh pengguna Anda.
