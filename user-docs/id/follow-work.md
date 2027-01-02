# Lihat apa yang dikerjakan agen

pi membaca file, menjalankan perintah, dan mengedit kode sebelum menjawab. pi-web menampilkan setiap run pekerjaan itu sebagai satu baris di chat, sehingga percakapan tetap mudah dibaca. Klik baris tersebut untuk melihat semua langkahnya.

![Sebuah sesi di pi-web: chat di tengah dengan satu baris untuk pekerjaan agen, dan 13 langkahnya di panel sebelah kanan](../assets/media/session-dark.webp)

Inilah **tampilan aktivitas**. Tampilan ini aktif secara bawaan.

## Membaca barisnya

Baris seperti *Ran 3 commands, read 2 files, edited 3 files · 13 steps · 1 failed* memberi tahu apa yang terjadi dan berapa lama waktunya. Selama pi bekerja, baris itu menampilkan langkah saat ini, penghitung waktu, dan pemikiran terbaru. Ikon gambar kecil berarti setidaknya satu langkah memiliki gambar, misalnya tangkapan layar yang dilihat pi.

*1 failed* berarti ada satu langkah yang mengembalikan error, misalnya saat menjalankan tes. Agen sering memperbaiki penyebabnya di langkah-langkah berikutnya, jadi baca dulu jawaban di bawahnya sebelum khawatir.

## Membuka langkah-langkahnya

Di komputer, langkah-langkah terbuka di panel sebelah kanan. Di ponsel, terbuka di lembar yang muncul di layar. Klik sebuah langkah untuk melihat detailnya:

- **Perintah** beserta output dan exit code-nya
- **Editan** dalam bentuk diff
- **File** yang dibaca atau ditulis pi, termasuk gambar. Di sesi yang panjang, gambar baru dimuat saat Anda membuka langkahnya
- **Pemikiran**, jika model membagikannya

![Langkah yang dibuka menampilkan perintah, outputnya, dan exit code](../assets/media/steps-dark.webp)

Setiap langkah punya tombol untuk menyalin tautan ke langkah itu, memberinya label, dan membuat fork sesi dari titik tersebut.

## Melihat semuanya langsung di chat

Tekan `A`, atau klik **Aktivitas** di bagian atas sesi, untuk mematikan tampilan aktivitas pada sesi ini. Pemikiran, panggilan tool, dan outputnya kemudian tampil di chat itu sendiri. Tombol berikut menampilkan dan menyembunyikannya:

| Tombol | Menampilkan atau menyembunyikan |
|---|---|
| `T` | Pemikiran |
| `O` | Panggilan tool |
| `P` | Output tool |

Untuk mengubah pengaturan awal semua sesi, buka **Pengaturan → Tampilan sesi**.

## Membuka file buatan pi

Gambar, video, dan suara yang dibuat atau disebut pi tampil di chat, di mana pun letaknya di komputer. Tekan sebuah gambar untuk memperbesarnya, lalu pindah ke gambar berikutnya dengan tombol, tombol panah, atau usapan. Halaman web atau dokumen Markdown tampil sebagai kartu yang membuka pratinjaunya.

Gambar dari web tidak dimuat otomatis, karena server asalnya akan tahu bahwa Anda membaca pesan tersebut. Gambar seperti itu tampil sebagai tautan.

Tab **Artefak** di sebelah kanan mengumpulkan file yang ditulis pi dan potongan kode yang cukup panjang dari chat. File Markdown, HTML, dan SVG punya pratinjau, dan Anda bisa beralih ke kode sumbernya. Halaman HTML berjalan bersama file-file di sekitarnya, seperti gambar, style, dan script-nya. Halaman itu tidak bisa mengakses pi-web. Jika Anda membiarkan halaman terbuka lama, misalnya saat komputer dalam mode tidur, halaman itu bisa kehilangan akses ke file-filenya. Baris di atasnya akan memberi tahu hal itu, disertai tombol untuk membukanya lagi.

Untuk sesi di [mesin lain](machines.md), file hanya tampil di chat jika mesin tersebut memakai beta.63 atau yang lebih baru.

![Tab Artefak menampilkan pratinjau halaman HTML buatan pi](../assets/media/artifacts-dark.webp)

- Secara bawaan, daftar ini hanya menampilkan file Markdown dan HTML. Ubah **Pengaturan → Artefak → Filter sertakan** untuk melihat file lainnya.
- Pratinjau HTML dan SVG berjalan di sandbox dan tidak bisa memuat apa pun dari internet, sehingga halaman seperti itu terlihat tidak lengkap di sana.
- pi-web hanya mengetahui perubahan yang dilihatnya di percakapan. Jika sebuah perintah mengubah file setelahnya, file di disk lebih baru.

## Menelusuri file proyek

Tab **File** di sebelah kanan menampilkan file di folder sesi, pada mesin tempat sesi itu berada. Di sana Anda bisa membaca, mengedit, membuat, mengganti nama, dan menghapus file.

- **Semua file** berbentuk pohon: satu klik membuka atau menutup folder di tempatnya. Tombol panah juga bisa dipakai: kanan membuka folder, kiri menutupnya. Pencarian hanya mencari di nama dan path, bukan di isi file.
- File teks tampil dengan nomor baris dan warna. Markdown terbuka sebagai **Pratinjau**; **Kode** menampilkan teksnya.
- File yang diabaikan git disembunyikan. Aktifkan **Tampilkan file yang diabaikan** untuk melihatnya.
- **Perubahan** mencantumkan apa saja yang belum di-commit di folder ini, dengan **Di-stage** dan **Belum di-stage** secara terpisah. File yang Anda ubah lagi setelah di-stage muncul di keduanya. **Tinjau diff** membuka [diff](review-changes.md), yang mencakup seluruh repositori.
- Di bawah **Perubahan**, **Diedit di sesi ini** menandai file yang diubah pi dengan tool penulisan dan pengeditannya. File yang diubah oleh perintah tidak diberi tanda.
- Hanya teks berukuran sampai 1 MB yang ditampilkan. Link ke file atau folder lain tidak bisa dibuka.
- File yang biasanya berisi rahasia, seperti `.env` atau `id_rsa`, tercantum di daftar tetapi isinya tidak ditampilkan. Penentuannya berdasarkan nama: kata sandi di dalam file biasa tetap ditampilkan. [diff](review-changes.md) tidak menyembunyikan file seperti itu: `.env` baru yang tidak diabaikan git akan ditampilkan.
- File tempat pi dan pi-web menyimpan data masuk mereka sendiri tidak ditampilkan di sini maupun di diff. [Apa artinya](security.md#what-pi-web-does-to-protect-you)

Daftar ini tidak mengikuti perubahan secara otomatis. Gunakan tombol muat ulang. Untuk sesi di [mesin lain](machines.md), mesin tersebut perlu beta.51 atau yang lebih baru untuk menampilkan file, dan beta.53 atau yang lebih baru untuk mengeditnya. Tampilan pohon, editor baru, dua daftar di bawah **Perubahan**, dan tanda tersebut hadir sejak beta.65.

### Mengedit file teks

Buka file, lalu pilih **Ubah**. **Simpan**, atau `⌘S` / `Ctrl+S`, menulis perubahan Anda ke disk. **Perubahan** menampilkan lebih dulu apa yang Anda ubah, dan untuk Markdown, **Pratinjau** menampilkan hasilnya. Pengeditan aktif secara bawaan. Untuk mematikannya di sebuah mesin, buka pengaturannya lalu matikan **Izinkan pengeditan di File** di bawah **Opsi mesin lainnya**.

- Anda bisa mengedit file teks yang sudah ada berukuran sampai 1 MiB di dalam folder sesi. File yang mungkin berisi rahasia, metadata Git, dan link tidak bisa diedit.
- Draf yang belum disimpan tetap ada di tab browser yang sama meskipun halaman dimuat ulang. Temukan di bawah **Draf yang belum disimpan**, bahkan jika filenya sudah dihapus. Anda bisa menyalin teks Anda jika file itu tidak bisa lagi disimpan di sini.
- Jika ada yang mengubah file di disk, pi-web tetap menyimpan draf Anda. Pilih **Lihat versi di disk** untuk melihat apa yang berubah. **Timpa versi di disk** mengganti versi tersebut dengan draf Anda.
- `Tab` membuat indentasi. Untuk keluar dari teks dengan keyboard, tekan `Esc` lalu `Tab`. `Esc` dua kali menutup editor dan tetap menyimpan draf Anda. **Batal** membuang draf, dan meminta konfirmasi dulu.
- Di atas teks, Anda bisa memilih spasi atau tab, dan apakah baris panjang dibungkus. Browser mengingat keduanya.

### Membuat, mengganti nama, dan menghapus

**Kelola**, di samping nama folder atau file, berisi **File baru**, **Folder baru**, **Ganti nama**, dan **Hapus**. Di daftar, menu ini berlaku untuk folder yang terakhir Anda buka.

- Penghapusan bersifat permanen dan meminta konfirmasi dulu. Hanya folder kosong yang bisa dihapus.
- Mesinnya perlu beta.56 atau yang lebih baru. **Izinkan pengeditan di File** juga mematikan fitur ini.

## Mencatat sesuatu

Panel di sebelah kanan juga punya dua tab untuk catatan:

- **Papan coret** adalah halaman catatan untuk seluruh proyek. `Escape` menampilkan pratinjau, dan `i` di pratinjau kembali ke teks.
- **Anotasi** adalah komentar pada sepotong teks. Pilih teks di sebuah pesan atau file, lalu pilih **Anotasi**. Anda bisa mengirim semua catatan ke pi sekaligus. Jika sebuah catatan tidak bisa disimpan, catatan itu tetap ada di daftar dengan tombol **Coba lagi** sampai Anda menutup tab.

## Tahu saat sudah selesai

**Pengaturan → Notifikasi** mengaktifkan suara dan notifikasi saat respons sudah siap. Jika Anda sedang melihat sesi yang selesai itu, Anda mendengar suaranya dan tidak mendapat notifikasi. [Notifikasi di ponsel](phone.md#get-a-message-when-pi-is-done)
