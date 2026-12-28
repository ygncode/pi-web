# Lihat apa yang dikerjakan agen

pi membaca file, menjalankan perintah, dan mengedit kode sebelum menjawab. pi-web menampilkan setiap run pekerjaan itu sebagai satu baris di chat, jadi percakapan tetap enak dibaca. Klik barisnya untuk melihat setiap langkah.

![Sebuah sesi di pi-web: chat di tengah dengan satu baris untuk pekerjaan agen, dan 13 langkahnya di panel sebelah kanan](../assets/media/session-dark.webp)

Inilah **Tampilan aktivitas**. Tampilan ini aktif secara default.

## Membaca barisnya

Baris seperti *Ran 3 commands, read 2 files, edited 3 files · 13 steps · 1 failed* memberi tahu Anda apa yang terjadi dan berapa lama waktunya. Selama pi bekerja, baris itu menampilkan langkah saat ini, timer, dan pemikiran terbaru.

*1 failed* artinya ada satu langkah yang mengembalikan error, misalnya saat menjalankan tes. Agen sering memperbaiki penyebabnya di langkah-langkah berikutnya, jadi baca dulu jawaban di bawahnya sebelum khawatir.

## Membuka langkah-langkahnya

Di komputer, langkah-langkah terbuka di panel sebelah kanan. Di ponsel, terbuka di sheet. Klik satu langkah untuk melihat detailnya:

- **Perintah** beserta output dan kode keluarnya
- **Editan** dalam bentuk diff
- **File** yang dibaca atau ditulis pi
- **Pemikiran**, jika model membagikannya

![Langkah yang dibuka menampilkan perintah, output, dan kode keluarnya](../assets/media/steps-dark.webp)

Setiap langkah punya tombol untuk menyalin tautannya, memberinya label, dan melakukan fork sesi dari titik itu.

## Melihat semuanya di chat saja

Tekan `A`, atau klik **Aktivitas** di bagian atas sesi, untuk mematikan Tampilan aktivitas pada sesi ini. Pemikiran, pemanggilan tool, dan outputnya lalu muncul langsung di chat. Tombol-tombol berikut menampilkan dan menyembunyikannya:

| Tombol | Menampilkan atau menyembunyikan |
|---|---|
| `T` | Pemikiran |
| `O` | Pemanggilan tool |
| `P` | Output tool |

Untuk mengubah pengaturan awal setiap sesi, buka **Pengaturan → Tampilan sesi**.

## Membuka file yang dibuat pi

Tab **Artefak** di sebelah kanan mengumpulkan file yang ditulis pi dan potongan kode yang lebih panjang dari chat. File Markdown, HTML, dan SVG punya pratinjau.

![Tab Artefak menampilkan pratinjau halaman HTML yang dibuat pi](../assets/media/artifacts-dark.webp)

- Secara default, daftar ini hanya menampilkan file Markdown dan HTML. Ubah **Pengaturan → Artefak → Filter sertakan** untuk melihat file lain.
- Pratinjau HTML dan SVG berjalan di sandbox dan tidak bisa memuat apa pun dari internet, jadi halaman seperti itu terlihat tidak lengkap di sana.
- pi-web hanya tahu perubahan yang dilihatnya di percakapan. Jika sebuah perintah mengubah file setelahnya, file di disk lebih baru.

## Mencatat sesuatu

Panel di sebelah kanan punya dua tab lagi:

- **Papan coret** adalah halaman catatan untuk seluruh proyek.
- **Anotasi** adalah komentar pada sepotong teks. Pilih teks di pesan atau file, lalu pilih **Anotasi**. Anda bisa mengirim semua catatan ke pi sekaligus.

## Diberi tahu saat sudah selesai

**Pengaturan → Notifikasi** mengaktifkan suara dan notifikasi saat jawaban sudah siap. [Notifikasi di ponsel](phone.md#get-a-message-when-pi-is-done)
