# Menemukan dan mengelola sesi pi Anda

pi-web menampilkan semua sesi yang disimpan pi di komputer Anda, termasuk sesi dari terminal. Sesi dikelompokkan per proyek, yaitu folder tempat sesi dimulai.

## Menemukan sesi

- **Proyek** di bilah samping menampilkan setiap proyek beserta sesi terbarunya.
- **Sesi** menampilkan daftar sesi dari satu proyek menurut tanggal, dengan kolom pencarian.
- **`⌘K` atau `Ctrl+K`** membuka pencarian dari mana saja di halaman.

Jika bilah samping sempit, hanya tab yang terbuka yang menampilkan namanya. Tab lain menampilkan ikon.

Pencarian mencakup nama, proyek, model, dan ID sesi. Isi pesan tidak ikut dicari.

Kucing yang bergerak di samping sesi berarti pi sedang bekerja di sana. Setelah pi selesai, sebuah tanda tetap terlihat sampai Anda membuka sesi itu.

## Memulai sesi

- **Di proyek yang sedang Anda buka:** **Baru** di bagian atas, atau `⌘T` / `Ctrl+T`. Sesi baru memakai model dari sesi yang terbuka. Beberapa browser tetap memakai `⌘T` untuk membuka tab baru.
- **Di proyek lain:** pilih **Baru** di menu di samping proyek pada bilah samping.
- **Di folder baru:** buka **Kelola Proyek**, masukkan path di bawah **Daftarkan folder**, lalu pilih **Tambah**. Folder itu kini ada di bilah samping, dan Anda bisa memulai sesi di sana.
- **Biarkan pi yang melakukannya:** sebuah sesi bisa memulai sesi lain dan memberinya pekerjaan. [Satu sesi mengelola sesi lain](manage-sessions.md)

## Memilih proyek yang ditampilkan

Buka **Kelola Proyek** (`⌘P` / `Ctrl+P`), aktifkan filter, lalu centang proyek yang Anda inginkan. Proyek yang disembunyikan tidak dihapus.

## Nama

Sesi mendapat nama secara otomatis. Secara bawaan, pi-web mengambil kata-kata penting dari pesan Anda. Cara ini tidak memerlukan AI dan tidak menimbulkan biaya. Di **Pengaturan → Judul Sesi**, Anda bisa memilih model untuk nama yang lebih baik, memberi nama setiap sesi hanya sekali, atau menonaktifkannya.

Jika memakai model, pi-web memanggil model itu sekali untuk **setiap pesan** yang Anda kirim, dan setiap kali itu sejumlah kecil token terpakai. Pilih **Sekali per sesi** agar model hanya dipanggil sekali, dan pilih model yang kecil dan cepat. Jika model gagal atau membutuhkan lebih dari 25 detik, sesi mendapat nama sederhana.

Nama yang Anda berikan sendiri tidak pernah diganti: gunakan **Ganti nama** di menu di samping sesi.

## Berpindah-pindah dalam sesi panjang

Sesi yang panjang terbuka dengan pesan-pesan terbarunya. Pesan sebelumnya dan garis besar menyusul sesaat kemudian. Sampai saat itu, angka total di atas obrolan menampilkan **…** dan tab **Garis besar** menampilkan **Memuat…**.

Tab **Garis besar** di bilah samping menampilkan seluruh percakapan, termasuk langkah-langkah agen dan semua cabang. Klik sebuah baris untuk menuju ke sana.

![Garis besar sebuah sesi: pesan dan pemanggilan alat dalam bentuk pohon, dengan filter di atasnya](../assets/media/outline-dark.webp)

Filter dapat menampilkan hanya pesan Anda sendiri, atau hanya yang sudah Anda beri label. Untuk memberi label pada pesan, gunakan tombol tag yang muncul saat Anda mengarahkan kursor ke pesan itu.

Tombol tautan di sampingnya menyalin tautan yang langsung menuju pesan itu. Jika Anda membuka tautan ke pesan lama, obrolan tetap di posisi itu saat jawaban baru masuk. Untuk kembali mengikuti pesan baru, gulir ke pesan terbaru, klik panah di bagian bawah, atau kirim pesan.

## Mencoba arah lain

- **Fork** membuat sesi baru yang berakhir pada pesan yang Anda pilih. Gunakan untuk mencoba ide kedua dari titik awal yang sama.
- **Klon** menyalin sesi seperti yang Anda lihat. Cabang lain di garis besar tidak ikut disalin.

Keduanya ada di menu sesi (**⋯**), dan tidak mengubah sesi aslinya.

## Mengarsipkan atau menghapus

Menu di samping sesi atau proyek menyediakan keduanya:

- **Arsipkan** menyingkirkannya dari daftar. Sesi atau proyek itu tetap disimpan di bagian **Arsip** di bagian bawah bilah samping, dan Anda bisa memulihkannya.
- **Hapus** menghapus file secara permanen.

## Mengunduh sesi

Tombol **JSONL** di bagian atas sesi mengunduh file sesi persis seperti yang ditulis pi: satu objek JSON per baris. File di komputer Anda berada di `~/.pi/agent/sessions`.

Sebuah sesi bisa berisi isi file, output perintah, dan rahasia yang muncul di dalamnya, termasuk output dari [perintah `!!`](chat.md#run-a-command-yourself). Periksa isinya sebelum Anda membagikannya.

## Melihat token dan biaya

**Penggunaan Model** di menu sesi menampilkan token dan biaya sesi untuk setiap model. Angkanya berasal dari catatan pi.
