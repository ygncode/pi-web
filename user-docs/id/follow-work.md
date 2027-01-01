# Lihat apa yang dikerjakan agen

pi membaca file, menjalankan perintah, dan mengedit kode sebelum menjawab. pi-web menampilkan setiap eksekusi pekerjaan itu sebagai satu baris di chat, jadi percakapannya tetap enak dibaca. Klik baris tersebut untuk melihat semua langkahnya.

![Sebuah sesi di pi-web: chat di tengah dengan satu baris untuk pekerjaan agen, dan 13 langkahnya di panel sebelah kanan](../assets/media/session-dark.webp)

Inilah **tampilan aktivitas**. Tampilan ini aktif secara bawaan.

## Membaca baris aktivitas

Baris seperti *Menjalankan 3 perintah, membaca 2 file, mengedit 3 file · 13 langkah · 1 gagal* memberi tahu apa yang terjadi dan berapa lama waktunya. Selagi pi bekerja, baris ini menampilkan langkah yang sedang berjalan, penghitung waktu, dan pikiran terbaru. Ikon gambar kecil berarti setidaknya ada satu langkah yang berisi gambar, misalnya tangkapan layar yang dilihat pi.

*1 gagal* berarti ada langkah yang mengembalikan error, misalnya saat menjalankan tes. Agen sering memperbaiki penyebabnya di langkah-langkah berikutnya, jadi baca dulu jawaban di bawahnya sebelum khawatir.

## Membuka langkah-langkahnya

Di komputer, langkah-langkah terbuka di panel sebelah kanan. Di ponsel, langkah-langkah terbuka di lembar yang muncul di layar. Klik sebuah langkah untuk melihat detailnya:

- **Perintah** beserta output dan kode keluarnya
- **Editan** dalam bentuk diff
- **File** yang dibaca atau ditulis pi, termasuk gambar. Di sesi yang panjang, gambar baru dimuat saat Anda membuka langkahnya
- **Pikiran**, jika model membagikannya

![Langkah yang dibuka menampilkan perintah, output-nya, dan kode keluar](../assets/media/steps-dark.webp)

Setiap langkah punya tombol untuk menyalin tautan ke langkah itu, memberinya label, dan membuat fork sesi dari titik tersebut.

## Melihat semuanya langsung di chat

Tekan `A`, atau klik **Aktivitas** di bagian atas sesi, untuk mematikan tampilan aktivitas di sesi ini. Pikiran, pemanggilan tool, dan output-nya lalu tampil langsung di chat. Tombol berikut menampilkan dan menyembunyikannya:

| Tombol | Menampilkan atau menyembunyikan |
|---|---|
| `T` | Pikiran |
| `O` | Pemanggilan tool |
| `P` | Output tool |

Untuk mengubah tampilan awal semua sesi, buka **Pengaturan → Tampilan sesi**.

## Membuka file buatan pi

Gambar, video, dan suara yang dibuat atau disebut pi tampil di chat, di mana pun letaknya di komputer. Tekan sebuah gambar untuk memperbesarnya, lalu pindah ke gambar berikutnya dengan tombol di layar, tombol panah, atau usapan. Halaman web atau dokumen Markdown tampil sebagai kartu yang membuka pratinjaunya.

Gambar dari web tidak dimuat otomatis, karena server asalnya akan tahu bahwa Anda membaca pesan itu. Gambar seperti ini tampil sebagai tautan.

Tab **Artefak** di sebelah kanan mengumpulkan file yang ditulis pi dan potongan kode yang agak panjang dari chat. File Markdown, HTML, dan SVG punya pratinjau, dan Anda bisa beralih ke kode sumbernya. Halaman HTML berjalan bersama file-file di sekitarnya, seperti gambar, style, dan script-nya. Halaman itu tidak bisa mengakses pi-web. Jika sebuah halaman dibiarkan terbuka lama, misalnya selagi komputer dalam mode tidur, halaman itu bisa kehilangan akses ke file-filenya. Kalau itu terjadi, muncul keterangan di atasnya dengan tombol untuk membukanya lagi.

Untuk sesi di [mesin lain](machines.md), file hanya tampil di chat jika mesin itu memakai beta.63 atau yang lebih baru.

![Tab Artefak menampilkan pratinjau halaman HTML buatan pi](../assets/media/artifacts-dark.webp)

- Secara bawaan, daftar ini hanya menampilkan file Markdown dan HTML. Ubah **Pengaturan → Artefak → Filter sertakan** untuk melihat file lainnya.
- Pratinjau HTML dan SVG berjalan di sandbox dan tidak bisa memuat apa pun dari internet, jadi halaman yang membutuhkannya akan terlihat tidak lengkap di sana.
- pi-web hanya tahu perubahan yang dilihatnya dalam percakapan. Jika sebuah perintah mengubah file setelahnya, file di disk lebih baru.

## Menelusuri file proyek

Tab **File** di sebelah kanan menampilkan file di folder sesi, pada mesin tempat sesi itu berada. Di sana Anda bisa membaca file dan mengedit file teks yang sudah ada.

- **Semua file** dibuka folder demi folder. Pencarian hanya mencari di nama dan path, bukan di isi file.
- File yang diabaikan git disembunyikan. Aktifkan **Tampilkan file yang diabaikan** untuk melihatnya.
- **Perubahan** menampilkan apa saja di folder ini yang belum di-commit. **Tinjau diff** membuka [diff](review-changes.md), yang mencakup seluruh repositori.
- Hanya teks sampai 1 MB yang ditampilkan. Link ke file atau folder lain tidak bisa dibuka.
- File yang biasanya berisi rahasia, seperti `.env` atau `id_rsa`, muncul di daftar tetapi isinya tidak ditampilkan. Ini ditentukan dari namanya: kata sandi di dalam file biasa tetap ditampilkan. [Diff](review-changes.md) tidak menyembunyikan file semacam itu: file `.env` baru yang tidak diabaikan git akan ditampilkan.
- File tempat pi dan pi-web menyimpan data login mereka sendiri tidak ditampilkan di sini maupun di diff. [Apa artinya](security.md#what-pi-web-does-to-protect-you)

Daftar ini tidak mengikuti perubahan secara otomatis. Gunakan tombol muat ulang. Untuk sesi di [mesin lain](machines.md), mesin itu memerlukan beta.51 atau yang lebih baru untuk menampilkan file, dan beta.53 atau yang lebih baru untuk mengeditnya.

### Mengedit file teks

Buka file lalu pilih **Edit**. **Simpan** menulis perubahan Anda ke disk. Pengeditan aktif secara bawaan. Untuk mematikannya di sebuah mesin, buka pengaturan mesin itu dan matikan **Izinkan pengeditan di File** di bawah **Opsi mesin lainnya**.

- Anda bisa mengedit file teks yang sudah ada, berukuran sampai 1 MiB, di dalam folder sesi. File yang mungkin berisi rahasia, metadata Git, dan link tidak bisa diedit.
- Draf yang belum disimpan tetap ada di tab browser yang sama meskipun halaman dimuat ulang. Temukan di **Draf yang belum disimpan**, sekalipun filenya sudah dihapus. Anda bisa menyalin teksnya jika file itu tidak bisa lagi disimpan di sini.
- Jika ada yang mengubah file di disk, pi-web tetap menyimpan draf Anda. Pilih **Lihat versi di disk** untuk melihat apa yang berubah. **Timpa versi di disk** mengganti versi tersebut dengan draf Anda.

## Mencatat

Panel di sebelah kanan juga punya dua tab untuk catatan:

- **Papan coret** adalah halaman catatan untuk seluruh proyek. `Escape` menampilkan pratinjau, dan `i` di pratinjau kembali ke teks.
- **Anotasi** adalah komentar pada sepotong teks. Pilih teks di sebuah pesan atau file, lalu pilih **Anotasi**. Anda bisa mengirim semua catatan ke pi sekaligus. Jika sebuah catatan tidak bisa disimpan, catatan itu tetap ada di daftar dengan tombol **Coba lagi** sampai Anda menutup tab.

## Tahu saat pekerjaan selesai

**Pengaturan → Notifikasi** mengaktifkan suara dan notifikasi saat jawaban sudah siap. Jika Anda sedang melihat sesi yang selesai, Anda hanya mendengar suaranya tanpa mendapat notifikasi. [Notifikasi di ponsel](phone.md#get-a-message-when-pi-is-done)
