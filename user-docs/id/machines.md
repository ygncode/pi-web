# Gunakan pi di beberapa mesin

Satu pi-web bisa menampilkan dan melanjutkan sesi pi di komputer Anda yang lain, misalnya desktop dan server rumahan. Anda membuka pi-web di satu mesin, lalu pi-web terhubung ke mesin lainnya lewat Tailscale.

[![Di satu bilah samping berisi dua mesin, sebuah sesi di mesin kedua dibuka dan menjawab pertanyaan](../assets/media/machines-poster-dark.webp)](../assets/media/machines-dark.mp4)

Setiap mesin menyimpan sesi, file, alat, dan login modelnya sendiri. Tidak ada yang disalin antarmesin.

> **Siapa pun yang bisa memakai pi-web ini bisa menjalankan perintah di setiap mesin yang Anda tambahkan ke sana.** Tambahkan hanya mesin milik Anda, dan rahasiakan kedua token. Akses hanya berjalan satu arah: mesin yang Anda tambahkan tidak bisa memakai mesin ini.

## Tambah mesin

**Di mesin yang ingin Anda tambahkan:**

1. Instal pi dan login ke penyedia model.
2. Instal Tailscale dan gabungkan ke jaringan yang sama.
3. [Instal pi-web](install.md).
4. Di pi, ketik `/pi-web status` untuk melihat alamatnya dan `/pi-web token` untuk melihat tokennya. Gunakan alamat `remote:`, tanpa `?token=` dan bagian setelahnya. Bentuknya seperti `https://machine.tailnet.ts.net:31415`.

**Di mesin tempat Anda membuka pi-web:**

1. Buka **Pengaturan → Mesin** dan pilih **Tambah mesin**.
2. Masukkan alamat dan token mesin yang lain itu.
3. Pilih **Uji koneksi**, lalu simpan.

pi-web ini memerlukan tokennya sendiri. Penginstal membuatkannya. Jika `/pi-web token` tidak menampilkan token, atur dengan `/pi-web set-token TOKEN` lalu jalankan `/pi-web restart`.

## Berpindah antarmesin

Sekarang ada tombol mesin di bagian bawah bilah samping, di ketiga tab.

![Menu mesin di bagian bawah bilah samping, berisi "Semua mesin", mesin ini, dan satu mesin yang terhubung](../assets/media/machines-dark.webp)

- **Semua mesin** menampilkan proyek dan sesi dari setiap mesin dalam satu bilah samping, dan `⌘K` mencari di semuanya.
- Pilih satu mesin untuk melihat mesin itu saja. Browser mengingat pilihan Anda.
- **Dengan keyboard:** buka `⌘K`, tahan `⌘` untuk melihat angka di samping tiap mesin, lalu tekan angkanya, misalnya `⌘1`. Di Windows dan Linux, gunakan `Ctrl`.
- **Untuk mencari mesin yang tidak sibuk:** menu tersebut dan `⌘K` menampilkan seberapa banyak CPU dan memori yang dipakai tiap mesin. Mesin yang tidak menjawab tepat waktu menampilkan **Siap** sebagai gantinya. Di [situs web piremotecontrol](remote-access.md#the-piremotecontrol-website), angka-angka itu berakhir setelah sekitar satu menit; buka lagi daftarnya untuk melihat angka baru. Untuk menyembunyikan angka, matikan **Pengaturan → Tampilan sesi → Tampilkan penggunaan CPU dan memori**.

**Tanyakan kepada pi seberapa sibuk mesin-mesin Anda.** pi akan memberi tahu CPU, memori, dan ruang disk kosong komputer ini serta setiap mesin yang Anda tambahkan ke pi-web ini. Disk yang dimaksud adalah disk tempat folder pi dan sesi Anda berada. Mesin yang tidak menjawab akan disebutkan namanya. Mesin dengan pi-web versi lama hanya menampilkan persentase sampai Anda memperbaruinya. Mesin yang hanya ada di [situs web piremotecontrol](remote-access.md#the-piremotecontrol-website) tidak disertakan. Fitur ini memerlukan [skill](pi-web-ctl.md) yang disertakan dalam paket pi.

Kotak pesan menunjukkan di mesin mana sesi berjalan. File, git, catatan, model, dan server MCP sesi itu adalah milik mesin tersebut.

Anda bisa membuka sesi dari mesin yang berbeda di tab yang berbeda. Untuk itu, gunakan alamat Tailscale: lewat `http://127.0.0.1`, browser bisa berhenti memuat pada tab ketiga.

Sebuah sesi juga bisa memulai dan memeriksa sesi di mesin Anda yang lain. [Satu sesi mengelola sesi lain](manage-sessions.md#on-your-other-machines)

[Terminal](browser-terminal.md) dan [pratinjau](preview.md) hanya berfungsi di mesin yang pi-web-nya Anda buka. Untuk menjalankan perintah di mesin lain, ketik [`!` dan perintahnya](chat.md#run-a-command-yourself) di salah satu sesi mesin itu.

## Notifikasi

Aktifkan [notifikasi](phone.md#get-a-message-when-pi-is-done) satu kali, di pi-web yang Anda pakai. Setelah itu Anda juga mendapat notifikasi saat sebuah sesi selesai di mesin lain, lengkap dengan nama mesinnya. Ketuk notifikasi untuk membuka sesi di sana. Jika beberapa sesi selesai, notifikasi akan [menghitungnya](phone.md#get-a-message-when-pi-is-done).

- Kedua mesin memerlukan beta.50 atau yang lebih baru.
- Jika koneksi ke mesin sempat terputus, notifikasi bisa datang terlambat hingga 5 menit. Lewat dari itu, notifikasi tidak dikirim.
- Jika sebuah perangkat menerima setiap notifikasi dua kali, berarti Anda juga mengaktifkannya di alamat mesin yang lain itu sendiri. Matikan di sana.

## Pengaturan

**Pengaturan** di pi-web yang Anda buka mencakup semua mesin:

- **Satu pengaturan untuk semua:** tema, font, bahasa, notifikasi, dan apa yang ditampilkan sesi.
- **Satu per mesin:** model default, server MCP, jadwal, judul sesi, model yang menjelaskan diff, dan beberapa lainnya. Pilih mesinnya di bagian atas seksi tersebut.

Anda tidak bisa mengubah pengaturan mesin yang sedang luring.

## Status mesin

| Status | Yang perlu dilakukan |
|---|---|
| Siap | Tidak perlu apa-apa |
| Luring | Pastikan mesin menyala, terhubung ke Tailscale, dan menjalankan pi-web. Mesin lainnya tetap berfungsi |
| Token ditolak | Tokennya sudah berubah. Edit mesin itu dan masukkan token yang baru |
| Perlu pembaruan pi-web | Perbarui, lihat di bawah |
| pi tidak memiliki model yang dapat digunakan | Login ke penyedia model di pi pada mesin itu |

## Perbarui pi-web di mesin Anda

**Pengaturan → Mesin** menampilkan versi tiap mesin. **Periksa pembaruan** mencari versi baru, **Perbarui** memperbarui satu mesin, dan **Perbarui semua** memperbarui setiap mesin yang memerlukannya. Sementara itu, Anda boleh menutup halaman.

- pi-web dimulai ulang di setiap mesin. Ini **menghentikan proses yang dimulai pi-web di sana dan mengakhiri [terminal](browser-terminal.md) yang terbuka**. Anda akan melihat jumlahnya sebelum mengonfirmasi. Di Linux, [sesi dan terminal bisa terus berjalan](install.md#on-linux-sessions-go-on-while-pi-web-restarts); yang seperti itu tidak dihitung di sini.
- Program yang dijalankan pi di latar belakang, seperti server pengembangan atau build yang lama, juga bisa ikut berakhir. Mulai beta.60, Anda bisa melihat berapa pekerjaan latar belakang yang akan membangunkan pi saat selesai. pi-web hanya mengetahui pekerjaan yang dilaporkan oleh ekstensi pi, jadi program lain bisa berakhir tanpa disebutkan.
- Jika sementara itu sesi atau terminal lain mulai berjalan, pi-web tidak dimulai ulang, agar sesi atau terminal itu tidak terhenti. Perbarui lagi nanti.
- **Perbarui semua** mengerjakan mesin yang sedang Anda pakai paling akhir. Jika satu pembaruan gagal, prosesnya berhenti di situ dan menampilkan alasannya.
- Mesin yang luring, menolak tokennya, atau menjalankan build pengembangan dilewati.
- Jika Anda menjalankan pi-web secara manual di sebuah mesin, mulai ulang sendiri di sana setelah pembaruan.

## Matikan halaman sebuah mesin

Mesin yang hanya Anda pakai lewat pi-web lain tidak memerlukan halaman sendiri. Dalam mode **headless**, mesin itu tetap bekerja untuk pi-web utama Anda, tetapi alamatnya sendiri tidak menampilkan halaman maupun login.

1. Tambahkan dulu mesin itu ke pi-web utama Anda, dan pastikan statusnya **Siap**.
2. Di mesin tersebut, tambahkan baris ini ke `~/.config/pi-web/env`:

   ```text
   PI_WEB_HEADLESS=1
   ```

3. Ketik `/pi-web restart` di pi di sana. Ini menghentikan proses yang dimulai pi-web di mesin itu.

Untuk membatalkannya, hapus baris tersebut dan mulai ulang lagi. Selama pi-web utama Anda mati, Anda tidak bisa menjangkau mesin headless dari browser. pi di terminalnya tetap berfungsi.

## Hapus mesin

**Hapus** di **Pengaturan → Mesin** mengeluarkan mesin dari daftar. Sesinya tetap ada di mesin itu.

Mesin yang lain tidak tahu bahwa ia sudah dihapus. Jika Anda kehilangan komputer tempat Anda menambahkannya, ganti token di mesin-mesin yang bisa dijangkau komputer itu, dan mulai ulang pi-web di sana. Token yang Anda masukkan disimpan di `~/.pi/agent/pi-web/machines.json`, yang hanya bisa dibaca oleh pengguna Anda.
