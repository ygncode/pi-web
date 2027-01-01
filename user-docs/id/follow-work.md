# Lihat apa yang dilakukan agen

pi membaca file, menjalankan perintah, dan mengedit kode sebelum menjawab. pi-web menampilkan setiap proses kerja itu sebagai satu baris di chat, sehingga percakapan tetap mudah dibaca. Klik baris tersebut untuk melihat setiap langkahnya.

![Sebuah sesi di pi-web: chat di tengah dengan satu baris untuk pekerjaan agen, dan 13 langkahnya di panel sebelah kanan](../assets/media/session-dark.webp)

Inilah **tampilan aktivitas**. Tampilan ini aktif secara default.

## Membaca baris aktivitas

Baris seperti *Ran 3 commands, read 2 files, edited 3 files · 13 steps · 1 failed* memberi tahu apa yang terjadi dan berapa lama prosesnya. Selama pi bekerja, baris itu menampilkan langkah saat ini, penghitung waktu, dan pemikiran terbaru. Ikon gambar kecil berarti setidaknya satu langkah memiliki gambar, misalnya tangkapan layar yang dilihat pi.

*1 failed* berarti ada satu langkah yang menghasilkan error, misalnya saat menjalankan tes. Agen sering memperbaiki penyebabnya di langkah-langkah berikutnya, jadi baca dulu jawaban di bawahnya sebelum khawatir.

## Membuka langkah-langkahnya

Di komputer, langkah-langkah terbuka di panel sebelah kanan. Di ponsel, langkah-langkah terbuka di lembar yang muncul di layar. Klik sebuah langkah untuk melihat detailnya:

- **Perintah** beserta output dan kode keluarnya
- **Pengeditan** dalam bentuk diff
- **File** yang dibaca atau ditulis pi, termasuk gambar. Dalam sesi yang panjang, gambar baru dimuat saat Anda membuka langkahnya
- **Pemikiran**, jika model membagikannya

![Langkah yang dibuka menampilkan perintah, output, dan kode keluarnya](../assets/media/steps-dark.webp)

Setiap langkah memiliki tombol untuk menyalin tautan ke langkah itu, memberinya label, dan membuat fork sesi dari titik itu.

## Melihat semuanya langsung di chat

Tekan `A`, atau klik **Aktivitas** di bagian atas sesi, untuk menonaktifkan tampilan aktivitas pada sesi ini. Pemikiran, pemanggilan alat, dan outputnya kemudian muncul langsung di chat. Tombol berikut menampilkan dan menyembunyikannya:

| Tombol | Menampilkan atau menyembunyikan |
|---|---|
| `T` | Pemikiran |
| `O` | Pemanggilan alat |
| `P` | Output alat |

Untuk mengubah tampilan awal setiap sesi, buka **Pengaturan → Tampilan sesi**.

## Membuka file yang dibuat pi

Gambar, video, dan suara yang dibuat atau disebutkan pi ditampilkan di chat, di mana pun lokasinya di komputer. Tekan gambar untuk memperbesarnya, lalu pindah ke gambar berikutnya dengan tombol di layar, tombol panah, atau usapan. Halaman web atau dokumen Markdown ditampilkan sebagai kartu yang membuka pratinjaunya.

Gambar dari web tidak dimuat secara otomatis, karena server asalnya akan tahu bahwa Anda membaca pesan itu. Gambar tersebut ditampilkan sebagai tautan.

Tab **Artefak** di sebelah kanan mengumpulkan file yang ditulis pi dan potongan kode yang lebih panjang dari chat. File Markdown, HTML, dan SVG memiliki pratinjau, dan Anda bisa beralih ke kode sumbernya. Halaman HTML berjalan bersama file-file di sekitarnya, seperti gambar, style, dan skripnya. Halaman itu tidak bisa mengakses pi-web.

![Tab Artefak menampilkan pratinjau halaman HTML yang dibuat pi](../assets/media/artifacts-dark.webp)

- Secara default, daftar ini hanya menampilkan file Markdown dan HTML. Ubah **Pengaturan → Artefak → Filter sertakan** untuk melihat file lainnya.
- Pratinjau HTML dan SVG berjalan di dalam sandbox dan tidak bisa memuat apa pun dari internet, sehingga halaman yang membutuhkannya terlihat tidak lengkap di sana.
- pi-web hanya mengetahui perubahan yang dilihatnya dalam percakapan. Jika setelah itu sebuah perintah mengubah file, versi di disk lebih baru.

## Menelusuri file proyek

Tab **File** di sebelah kanan menampilkan file dalam folder sesi, di mesin tempat sesi itu berada. Di sana Anda bisa membaca file dan mengedit file teks yang sudah ada.

- **Semua file** dibuka folder demi folder. Pencarian hanya memeriksa nama dan path, bukan isi file.
- File yang diabaikan git disembunyikan. Aktifkan **Tampilkan file yang diabaikan** untuk melihatnya.
- **Perubahan** mencantumkan apa saja yang belum di-commit di folder ini. **Tinjau diff** membuka [diff](review-changes.md), yang mencakup seluruh repositori.
- Hanya teks berukuran hingga 1 MB yang ditampilkan. Tautan ke file atau folder lain tidak bisa dibuka.
- File yang biasanya berisi rahasia, seperti `.env` atau `id_rsa`, dicantumkan tetapi isinya tidak ditampilkan. Ini ditentukan dari namanya: kata sandi di dalam file biasa tetap ditampilkan. [Diff](review-changes.md) tidak menyembunyikan file semacam itu: `.env` baru yang tidak diabaikan git akan ditampilkan di sana.
- File tempat pi dan pi-web menyimpan data masuknya sendiri tidak ditampilkan di sini maupun di diff. [Apa artinya](security.md#what-pi-web-does-to-protect-you)

Daftar ini tidak mengikuti perubahan secara otomatis. Gunakan tombol muat ulang. Untuk sesi di [mesin lain](machines.md), mesin itu memerlukan beta.51 atau yang lebih baru untuk menampilkan file, dan beta.53 atau yang lebih baru untuk mengeditnya.

### Mengedit file teks

Buka file, lalu pilih **Edit**. **Simpan** menulis perubahan Anda ke disk. Pengeditan aktif secara default. Untuk menonaktifkannya di sebuah mesin, buka pengaturan mesin itu dan nonaktifkan **Izinkan pengeditan di File** di bagian **Opsi mesin lainnya**.

- Anda bisa mengedit file teks yang sudah ada hingga 1 MiB di dalam folder sesi. File yang mungkin berisi rahasia, metadata Git, dan tautan tidak bisa diedit.
- Draf yang belum disimpan tetap ada di tab browser yang sama meskipun halaman dimuat ulang. Temukan draf itu di **Draf yang belum disimpan**, bahkan jika filenya sudah dihapus. Anda bisa menyalin teks Anda jika file tidak bisa lagi disimpan di sini.
- Jika ada yang mengubah file di disk, pi-web mempertahankan draf Anda. Pilih **Lihat versi di disk** untuk melihat apa yang berubah. **Timpa versi di disk** mengganti versi tersebut dengan draf Anda.

## Membuat catatan

Panel di sebelah kanan juga memiliki dua tab untuk catatan:

- **Papan coret** adalah halaman catatan untuk seluruh proyek.
- **Anotasi** adalah komentar pada sepotong teks. Pilih teks di pesan atau file, lalu pilih **Anotasi**. Anda bisa mengirim semua catatan Anda ke pi sekaligus. Jika sebuah catatan tidak bisa disimpan, catatan itu tetap ada di daftar dengan tombol **Coba lagi** sampai Anda menutup tab.

## Mendapat kabar saat pi selesai

**Pengaturan → Notifikasi** mengaktifkan suara dan notifikasi saat respons sudah siap. Jika Anda sedang melihat sesi yang selesai itu, Anda hanya mendengar suaranya dan tidak mendapat notifikasi. [Notifikasi di ponsel](phone.md#get-a-message-when-pi-is-done)
