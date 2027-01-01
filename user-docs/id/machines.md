# Gunakan pi di beberapa mesin

Satu pi-web dapat menampilkan dan melanjutkan sesi pi di komputer Anda yang lain, misalnya komputer desktop dan server rumah. Anda membuka pi-web di satu mesin, lalu pi-web terhubung ke mesin lainnya melalui Tailscale.

[![Di satu bilah samping dengan dua mesin, sebuah sesi di mesin kedua dibuka dan menjawab pertanyaan](../assets/media/machines-poster-dark.webp)](../assets/media/machines-dark.mp4)

Setiap mesin tetap memiliki sesi, file, alat, dan login modelnya sendiri. Tidak ada yang disalin di antara mesin-mesin itu.

> **Siapa pun yang dapat menggunakan pi-web ini dapat menjalankan perintah di setiap mesin yang Anda tambahkan ke dalamnya.** Tambahkan hanya mesin milik Anda sendiri, dan rahasiakan kedua token. Akses hanya berlaku satu arah: mesin yang Anda tambahkan tidak dapat menggunakan mesin ini.

## Tambah mesin

**Di mesin yang ingin Anda tambahkan:**

1. Instal pi dan login ke penyedia model.
2. Instal Tailscale dan bergabunglah ke jaringan yang sama.
3. [Instal pi-web](install.md).
4. Di pi, ketik `/pi-web status` untuk melihat alamatnya dan `/pi-web token` untuk melihat tokennya. Gunakan alamat `remote:`, tanpa `?token=` dan semua yang mengikutinya. Bentuknya seperti `https://machine.tailnet.ts.net:31415`.

**Di mesin tempat Anda membuka pi-web:**

1. Buka **Pengaturan → Mesin** dan pilih **Tambah mesin**.
2. Masukkan alamat dan token mesin lain itu.
3. Pilih **Uji koneksi**, lalu simpan.

pi-web ini memerlukan tokennya sendiri. Penginstal membuatkannya. Jika `/pi-web token` tidak menampilkan token, atur dengan `/pi-web set-token TOKEN`, lalu jalankan `/pi-web restart`.

## Beralih antarmesin

Kini ada tombol mesin di bagian bawah bilah samping, di ketiga tab.

![Menu mesin di bagian bawah bilah samping, dengan "Semua mesin", mesin ini, dan satu mesin yang terhubung](../assets/media/machines-dark.webp)

Gambar ini berasal dari versi sebelumnya: sekarang menu tetap berada di dalam bilah samping.

- **Semua mesin** menampilkan proyek dan sesi dari setiap mesin dalam satu bilah samping, dan `⌘K` mencari di semuanya.
- Pilih satu mesin untuk melihat mesin itu saja. Browser mengingat pilihan Anda.
- **Dengan keyboard:** buka `⌘K`, tahan `⌘` untuk melihat nomor di samping setiap mesin, lalu tekan nomornya, misalnya `⌘1`. Di Windows dan Linux, gunakan `Ctrl`.
- **Untuk menemukan mesin yang tidak sibuk:** menu dan `⌘K` menunjukkan seberapa banyak CPU dan memori yang digunakan setiap mesin. Mesin yang tidak menjawab tepat waktu menampilkan **Siap** sebagai gantinya. Untuk menyembunyikan angkanya, nonaktifkan **Pengaturan → Tampilan sesi → Tampilkan penggunaan CPU dan memori**.

**Tanyakan kepada pi seberapa sibuk mesin Anda.** pi memberi tahu penggunaan CPU, memori, dan ruang disk kosong di komputer ini dan di setiap mesin yang Anda tambahkan ke pi-web ini. Disk yang dimaksud adalah disk tempat folder pi dan sesi Anda berada. Mesin yang tidak menjawab akan disebutkan namanya. Mesin dengan pi-web versi lama hanya menampilkan persentase sampai Anda memperbaruinya. Mesin yang hanya ada di [situs web piremotecontrol](remote-access.md#the-piremotecontrol-website) tidak disertakan. Fitur ini memerlukan [skill](pi-web-ctl.md) yang disertakan dalam paket pi.

Kotak pesan menunjukkan di mesin mana sebuah sesi berjalan. File, git, catatan, model, dan server MCP-nya adalah milik mesin tersebut.

Anda dapat membuka sesi dari mesin yang berbeda di tab yang berbeda. Gunakan alamat Tailscale untuk itu: melalui `http://127.0.0.1`, browser mungkin berhenti memuat pada tab ketiga.

Sebuah sesi juga dapat memulai dan memeriksa sesi di mesin Anda yang lain. [Satu sesi mengelola sesi lain](manage-sessions.md#on-your-other-machines)

[Terminal](browser-terminal.md) dan [pratinjau](preview.md) hanya berfungsi di mesin yang pi-web-nya Anda buka. Untuk menjalankan perintah di mesin lain, ketik [`!` dan perintahnya](chat.md#run-a-command-yourself) di salah satu sesi mesin itu.

## Notifikasi

Aktifkan [notifikasi](phone.md#get-a-message-when-pi-is-done) satu kali, di pi-web yang Anda gunakan. Setelah itu, Anda juga mendapat notifikasi saat sebuah sesi selesai di mesin lain, lengkap dengan nama mesinnya. Ketuk notifikasi untuk membuka sesi itu di sana. Jika beberapa sesi selesai, notifikasi [menampilkan jumlahnya](phone.md#get-a-message-when-pi-is-done).

- Kedua mesin memerlukan beta.50 atau yang lebih baru.
- Jika koneksi ke mesin sempat terputus, notifikasi dapat terlambat hingga 5 menit. Lewat dari itu, notifikasi tidak dikirim.
- Jika sebuah perangkat menerima setiap notifikasi dua kali, berarti Anda juga mengaktifkannya di alamat mesin lain itu sendiri. Nonaktifkan di sana.

## Pengaturan

**Pengaturan** di pi-web yang Anda buka mencakup semua mesin:

- **Satu pengaturan untuk semua:** tema, font, bahasa, notifikasi, dan apa yang ditampilkan sesi.
- **Satu per mesin:** model default, server MCP, jadwal, judul sesi, model yang menjelaskan diff, dan beberapa lainnya. Pilih mesinnya di bagian atas bagian tersebut.

Anda tidak dapat mengubah pengaturan mesin yang sedang luring.

## Status mesin

| Status | Yang perlu dilakukan |
|---|---|
| Siap | Tidak ada |
| Luring | Pastikan mesin menyala, terhubung ke Tailscale, dan menjalankan pi-web. Mesin lainnya tetap berfungsi |
| Token ditolak | Tokennya telah berubah. Edit mesin itu dan masukkan token yang baru |
| Perlu pembaruan pi-web | Perbarui, lihat di bawah |
| pi tidak memiliki model yang dapat digunakan | Login ke penyedia model di pi pada mesin itu |

## Perbarui pi-web di mesin Anda

**Pengaturan → Mesin** menampilkan versi setiap mesin. **Periksa pembaruan** mencari versi baru, **Perbarui** memperbarui satu mesin, dan **Perbarui semua** memperbarui setiap mesin yang memerlukannya. Sementara itu, Anda boleh menutup halamannya.

- pi-web dimulai ulang di setiap mesin. Hal itu **menghentikan eksekusi yang dimulai pi-web di sana dan mengakhiri [terminal](browser-terminal.md) yang terbuka**. Anda melihat jumlahnya sebelum mengonfirmasi.
- Program yang dimulai pi di latar belakang, seperti server pengembangan atau build yang lama, juga dapat berakhir. Mulai beta.60, Anda melihat berapa banyak pekerjaan latar belakang yang akan membangunkan pi saat selesai. pi-web hanya mengetahui pekerjaan yang dilaporkan oleh ekstensi pi, jadi program lain dapat berakhir tanpa disebutkan.
- Jika sesi atau terminal lain dimulai sementara itu, pi-web tidak dimulai ulang agar sesi atau terminal tersebut tidak terhenti. Perbarui lagi nanti.
- **Perbarui semua** memperbarui mesin yang sedang Anda gunakan paling akhir. Jika satu pembaruan gagal, prosesnya berhenti di situ dan alasannya ditampilkan.
- Mesin yang luring, menolak tokennya, atau menjalankan build pengembangan akan dilewati.
- Jika Anda memulai pi-web secara manual di sebuah mesin, mulai ulang sendiri di sana setelah pembaruan.

## Nonaktifkan halaman sebuah mesin

Mesin yang hanya Anda gunakan melalui pi-web lain tidak memerlukan halamannya sendiri. Dalam mode **headless**, mesin itu tetap berfungsi untuk pi-web utama Anda, tetapi alamatnya sendiri tidak menampilkan halaman maupun login.

1. Tambahkan mesin itu ke pi-web utama Anda terlebih dahulu, dan pastikan statusnya **Siap**.
2. Di mesin itu, tambahkan baris ini ke `~/.config/pi-web/env`:

   ```text
   PI_WEB_HEADLESS=1
   ```

3. Ketik `/pi-web restart` di pi pada mesin itu. Ini menghentikan eksekusi yang dimulai pi-web di sana.

Untuk membatalkannya, hapus baris tersebut dan mulai ulang lagi. Selama pi-web utama Anda mati, Anda tidak dapat menjangkau mesin headless dari browser. pi di terminal mesin itu tetap berfungsi.

## Hapus mesin

**Hapus** di **Pengaturan → Mesin** mengeluarkan mesin dari daftar. Sesi-sesinya tetap ada di mesin itu.

Mesin lain itu tidak tahu bahwa ia telah dikeluarkan dari daftar. Jika Anda kehilangan komputer tempat Anda menambahkannya, ganti token di mesin-mesin yang dapat dijangkau komputer itu, lalu mulai ulang pi-web di sana. Token yang Anda masukkan disimpan di `~/.pi/agent/pi-web/machines.json`, yang hanya dapat dibaca oleh pengguna Anda.
