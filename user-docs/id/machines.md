# Menggunakan pi di beberapa mesin

Satu pi-web bisa menampilkan dan melanjutkan sesi pi di komputer Anda yang lain, misalnya komputer desktop dan server rumahan. Anda membuka pi-web di satu mesin, lalu pi-web itu terhubung ke mesin lainnya lewat Tailscale.

[![Dalam satu bilah samping berisi dua mesin, sebuah sesi di mesin kedua dibuka dan menjawab pertanyaan](../assets/media/machines-poster-dark.webp)](../assets/media/machines-dark.mp4)

Setiap mesin menyimpan sendiri sesi, berkas, alat, dan login modelnya. Tidak ada yang disalin antarmesin.

> **Siapa pun yang bisa menggunakan pi-web ini dapat menjalankan perintah di semua mesin yang Anda tambahkan ke dalamnya.** Tambahkan hanya mesin milik Anda, dan rahasiakan kedua token. Akses hanya berlaku satu arah: mesin yang Anda tambahkan tidak bisa menggunakan mesin ini.

## Menambahkan mesin

**Di mesin yang ingin Anda tambahkan:**

1. Instal pi dan login ke penyedia model.
2. Instal Tailscale dan gabungkan ke jaringan yang sama.
3. [Instal pi-web](install.md).
4. Di pi, ketik `/pi-web status` untuk melihat alamatnya dan `/pi-web token` untuk melihat tokennya. Gunakan alamat `remote:`, tanpa `?token=` dan semua yang ada setelahnya. Bentuknya seperti `https://machine.tailnet.ts.net:31415`.

**Di mesin tempat Anda membuka pi-web:**

1. Buka **Pengaturan → Mesin** dan pilih **Tambah mesin**.
2. Masukkan alamat dan token mesin yang lain itu.
3. Pilih **Uji koneksi**, lalu simpan.

pi-web ini memerlukan tokennya sendiri. Penginstal membuatkannya. Jika `/pi-web token` tidak menampilkan token, atur dengan `/pi-web set-token TOKEN`, lalu jalankan `/pi-web restart`.

## Berpindah antarmesin

Sekarang ada tombol mesin di bagian bawah bilah samping, di ketiga tab.

![Menu mesin di bagian bawah bilah samping, berisi "Semua mesin", mesin ini, dan satu mesin yang terhubung](../assets/media/machines-dark.webp)

- **Semua mesin** menampilkan proyek dan sesi dari semua mesin dalam satu bilah samping, dan `⌘K` mencari di semuanya.
- Pilih satu mesin untuk melihat mesin itu saja. Browser mengingat pilihan Anda.
- **Dengan keyboard:** buka `⌘K`, tahan `⌘` untuk melihat angka di samping setiap mesin, lalu tekan angkanya, misalnya `⌘1`. Di Windows dan Linux, gunakan `Ctrl`.
- **Untuk mencari mesin yang tidak sibuk:** menu tersebut dan `⌘K` menampilkan seberapa banyak CPU dan memori yang dipakai tiap mesin. Mesin yang tidak menjawab tepat waktu menampilkan **Siap** sebagai gantinya. Di [situs web piremotecontrol](remote-access.md#the-piremotecontrol-website), angka-angka itu berhenti muncul setelah sekitar satu menit; buka lagi daftarnya untuk melihat angka baru. Untuk menyembunyikan angka, matikan **Pengaturan → Tampilan sesi → Tampilkan penggunaan CPU dan memori**.

**Tanyakan kepada pi seberapa sibuk mesin-mesin Anda.** pi akan memberi tahu CPU, memori, dan ruang disk kosong di komputer ini serta di setiap mesin yang Anda tambahkan ke pi-web ini. Disk yang dimaksud adalah disk tempat folder pi dan sesi Anda berada. Mesin yang tidak menjawab akan disebutkan namanya. Mesin dengan pi-web versi lama hanya menampilkan persentase sampai Anda memperbaruinya. Mesin yang hanya ada di [situs web piremotecontrol](remote-access.md#the-piremotecontrol-website) tidak disertakan. Fitur ini memerlukan [skill](pi-web-ctl.md) yang disertakan dalam paket pi.

Kotak pesan menunjukkan di mesin mana sebuah sesi berjalan. Mulai beta.65, klik nama di sana untuk melihat CPU dan memori mesin tersebut. Berkas, git, catatan, model, dan server MCP-nya adalah milik mesin itu.

Anda bisa membuka sesi dari mesin yang berbeda di tab yang berbeda. Gunakan alamat Tailscale untuk itu: lewat `http://127.0.0.1`, browser bisa berhenti memuat pada tab ketiga.

Sebuah sesi juga bisa memulai dan memeriksa sesi di mesin Anda yang lain. [Satu sesi mengelola sesi lain](manage-sessions.md#on-your-other-machines)

[Terminal](browser-terminal.md) dan [pratinjau](preview.md) hanya berfungsi di mesin yang pi-web-nya Anda buka. Untuk menjalankan perintah di mesin lain, ketik [`!` diikuti perintahnya](chat.md#run-a-command-yourself) di salah satu sesi mesin tersebut.

## Notifikasi

Aktifkan [notifikasi](phone.md#get-a-message-when-pi-is-done) satu kali saja, di pi-web yang Anda gunakan. Anda juga akan mendapat notifikasi saat sebuah sesi selesai di mesin lain, lengkap dengan nama mesinnya. Ketuk notifikasi itu untuk membuka sesinya di sana. Jika beberapa sesi selesai, notifikasi akan [menghitung jumlahnya](phone.md#get-a-message-when-pi-is-done).

- Kedua mesin memerlukan beta.50 atau yang lebih baru.
- Jika koneksi ke mesin sempat terputus, notifikasi bisa terlambat sampai 5 menit. Lewat dari itu, notifikasinya tidak dikirim.
- Jika sebuah perangkat menerima setiap notifikasi dua kali, berarti Anda juga mengaktifkannya di alamat milik mesin yang lain. Matikan di sana.

## Pengaturan

**Pengaturan** di pi-web yang Anda buka mencakup semua mesin:

- **Satu pengaturan untuk semua:** tema, font, bahasa, notifikasi, dan apa yang ditampilkan sesi.
- **Satu per mesin:** model bawaan, server MCP, jadwal, judul sesi, model yang menjelaskan diff, dan beberapa lainnya. Pilih mesinnya di bagian atas seksi tersebut.

Anda tidak bisa mengubah pengaturan mesin yang sedang luring.

## Status mesin

| Status | Yang perlu dilakukan |
|---|---|
| Siap | Tidak ada |
| Luring | Pastikan mesin menyala, terhubung ke Tailscale, dan menjalankan pi-web. Mesin lainnya tetap berfungsi |
| Token ditolak | Tokennya sudah berubah. Edit mesin tersebut dan masukkan token yang baru |
| Perlu pembaruan pi-web | Perbarui, lihat di bawah |
| pi tidak memiliki model yang dapat digunakan | Login ke penyedia model di pi pada mesin tersebut |

## Memperbarui pi-web di mesin Anda

**Pengaturan → Mesin** menampilkan versi tiap mesin. **Periksa pembaruan** mencari versi baru, **Perbarui** memperbarui satu mesin, dan **Perbarui semua** memperbarui semua mesin yang memerlukannya. Sementara itu, Anda boleh menutup halamannya.

- pi-web dimulai ulang di setiap mesin. Hal itu **menghentikan eksekusi yang dimulai pi-web di sana dan mengakhiri [terminal](browser-terminal.md) yang terbuka**. Anda akan melihat jumlahnya sebelum mengonfirmasi. [Di Linux](install.md#on-linux-sessions-go-on-while-pi-web-restarts), dan [di Mac](install.md#on-a-mac-they-go-on-too) mulai beta.65, sesi dan terminal bisa tetap berjalan; yang seperti itu tidak dihitung di sini.
- Program yang dijalankan pi di latar belakang, misalnya server pengembangan atau proses build yang lama, juga bisa ikut berhenti. Mulai beta.60, Anda akan melihat berapa banyak tugas latar belakang yang akan membangunkan pi saat selesai. pi-web hanya mengetahui tugas yang dilaporkan oleh ekstensi pi, jadi program lain bisa berhenti tanpa disebutkan.
- Jika sesementara itu ada sesi atau terminal lain yang dimulai, pi-web tidak dimulai ulang, supaya sesi atau terminal tersebut tidak terhenti. Perbarui lagi nanti.
- **Perbarui semua** memperbarui mesin yang sedang Anda pakai paling akhir. Jika satu pembaruan gagal, prosesnya berhenti di situ dan menampilkan penyebabnya.
- Mesin yang luring, menolak tokennya, atau menjalankan build pengembangan dilewati.
- Jika Anda menjalankan pi-web secara manual di suatu mesin, mulai ulang sendiri pi-web di sana setelah pembaruan.

## Mematikan halaman di sebuah mesin

Mesin yang hanya Anda gunakan lewat pi-web lain tidak memerlukan halaman sendiri. Dalam mode **headless**, mesin tetap melayani pi-web utama Anda, tetapi alamatnya sendiri tidak menampilkan halaman maupun login.

1. Tambahkan dulu mesin tersebut ke pi-web utama Anda, dan pastikan statusnya **Siap**.
2. Di mesin tersebut, tambahkan baris ini ke `~/.config/pi-web/env`:

   ```text
   PI_WEB_HEADLESS=1
   ```

3. Ketik `/pi-web restart` di pi pada mesin itu. Perintah ini menghentikan eksekusi yang dimulai pi-web di sana.

Untuk membatalkannya, hapus baris tersebut dan mulai ulang lagi. Selama pi-web utama Anda mati, Anda tidak bisa menjangkau mesin headless dari browser. pi di terminalnya tetap berfungsi.

## Menghapus mesin

**Hapus** di **Pengaturan → Mesin** mengeluarkan mesin dari daftar. Sesi-sesinya tetap ada di mesin itu.

Mesin yang lain tidak tahu bahwa ia sudah dihapus. Jika Anda kehilangan komputer tempat Anda menambahkannya, ganti token di semua mesin yang bisa dijangkau komputer itu, lalu mulai ulang pi-web di sana. Token yang Anda masukkan disimpan di `~/.pi/agent/pi-web/machines.json`, yang hanya bisa dibaca oleh pengguna Anda.
