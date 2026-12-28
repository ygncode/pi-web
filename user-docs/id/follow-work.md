# Lihat apa yang dikerjakan agen

pi membaca file, menjalankan perintah, dan mengedit kode sebelum menjawab. pi-web menampilkan setiap rangkaian pekerjaan itu sebagai satu baris di chat, jadi percakapannya tetap enak dibaca. Klik baris itu untuk melihat semua langkahnya.

![Sebuah sesi di pi-web: chat di tengah dengan satu baris untuk pekerjaan agen, dan 13 langkahnya di panel sebelah kanan](../assets/media/session-dark.webp)

Inilah **tampilan aktivitas**. Tampilan ini aktif secara default.

## Membaca barisnya

Baris seperti *Ran 3 commands, read 2 files, edited 3 files · 13 steps · 1 failed* memberi tahu Anda apa yang terjadi dan berapa lama waktunya. Selagi pi bekerja, baris itu menampilkan langkah yang sedang berjalan, timer, dan pemikiran terbaru.

*1 failed* berarti ada satu langkah yang mengembalikan error, misalnya saat menjalankan tes. Agen sering memperbaiki penyebabnya di langkah berikutnya, jadi baca dulu jawaban di bawahnya sebelum khawatir.

## Membuka langkah-langkahnya

Di komputer, langkah-langkah terbuka di panel sebelah kanan. Di ponsel, langkah-langkah terbuka di lembar yang muncul di layar. Klik sebuah langkah untuk melihat detailnya:

- **Perintah** beserta output dan exit code-nya
- **Editan** dalam bentuk diff
- **File** yang dibaca atau ditulis pi
- **Pemikiran**, jika model membagikannya

![Langkah yang dibuka menampilkan perintah, output, dan exit code-nya](../assets/media/steps-dark.webp)

Setiap langkah punya tombol untuk menyalin tautan ke langkah itu, memberinya label, dan melakukan fork sesi dari sana.

## Melihat semuanya langsung di chat

Tekan `A`, atau klik **Aktivitas** di bagian atas sesi, untuk mematikan tampilan aktivitas di sesi ini. Pemikiran, pemanggilan tool, dan output-nya lalu muncul di chat itu sendiri. Tombol-tombol ini menampilkan dan menyembunyikannya:

| Tombol | Menampilkan atau menyembunyikan |
|---|---|
| `T` | Pemikiran |
| `O` | Pemanggilan tool |
| `P` | Output tool |

Untuk mengubah tampilan awal setiap sesi, buka **Pengaturan → Tampilan sesi**.

## Membuka file buatan pi

Tab **Artefak** di sebelah kanan mengumpulkan file yang ditulis pi dan potongan kode yang cukup panjang dari chat. File Markdown, HTML, dan SVG punya pratinjau.

![Tab Artefak menampilkan pratinjau halaman HTML buatan pi](../assets/media/artifacts-dark.webp)

- Secara default, daftar ini hanya menampilkan file Markdown dan HTML. Ubah **Pengaturan → Artefak → Filter sertakan** untuk melihat file lain.
- Pratinjau HTML dan SVG berjalan di sandbox dan tidak bisa memuat apa pun dari internet, jadi halaman seperti itu terlihat tidak lengkap di sana.
- pi-web hanya tahu perubahan yang terlihat di percakapan. Jika sebuah perintah mengubah file setelahnya, file di disk lebih baru.

## Mencatat

Panel sebelah kanan punya dua tab lagi:

- **Papan coret** adalah halaman catatan untuk seluruh proyek.
- **Anotasi** adalah komentar pada sepotong teks. Pilih teks di pesan atau file, lalu pilih **Anotasi**. Anda bisa mengirim semua catatan ke pi sekaligus.

## Tahu kapan sudah selesai

**Pengaturan → Notifikasi** mengaktifkan suara dan notifikasi saat respons sudah siap. [Notifikasi di ponsel](phone.md#get-a-message-when-pi-is-done)
