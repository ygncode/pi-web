# Temukan dan kelola sesi pi Anda

pi-web menampilkan semua sesi yang disimpan pi di komputer Anda, termasuk yang dibuat dari terminal. Sesi dikelompokkan per proyek, yaitu folder tempat sesi dimulai.

## Mencari sesi

- **Proyek** di bilah samping menampilkan setiap proyek beserta sesi terbarunya.
- **Sesi** menampilkan daftar sesi satu proyek berdasarkan tanggal, lengkap dengan kolom pencarian.
- **`⌘K` atau `Ctrl+K`** mencari dari mana saja di halaman.

Pencarian mencakup nama, proyek, model, dan ID sesi. Isi pesan tidak ikut dicari.

Kucing yang bergerak di samping sesi berarti pi sedang bekerja di sana. Setelah selesai, sebuah tanda akan tetap ada sampai Anda membuka sesinya.

## Memulai sesi

- **Di proyek yang sedang Anda buka:** **Baru** di bagian atas, atau `⌘T` / `Ctrl+T`. Sesi ini memakai model dari sesi yang sedang terbuka. Beberapa browser tetap memakai `⌘T` untuk tab baru.
- **Di proyek lain:** pilih **Baru** di menu di samping proyek pada bilah samping.
- **Di folder baru:** buka **Kelola Proyek**, masukkan path di bawah **Daftarkan folder**, lalu pilih **Tambah**. Folder tersebut sekarang ada di bilah samping, dan Anda bisa memulai sesi di sana.
- **Biarkan pi yang melakukannya:** sebuah sesi bisa memulai sesi lain dan memberinya tugas. [Satu sesi mengelola sesi lain](manage-sessions.md)

## Memilih proyek yang ditampilkan

Buka **Kelola Proyek** (`⌘P` / `Ctrl+P`), aktifkan filter, lalu centang proyek yang Anda inginkan. Proyek yang disembunyikan tidak dihapus.

## Nama

Sesi menamai dirinya sendiri. Secara bawaan, pi-web mengambil kata-kata penting dari pesan Anda, tanpa perlu AI dan tanpa biaya. Di **Pengaturan → Judul Sesi** Anda bisa memilih model agar namanya lebih bagus, menamai setiap sesi sekali saja, atau mematikan fitur ini.

Nama yang Anda berikan sendiri tidak akan pernah diganti: gunakan **Ganti nama** di menu di samping sesi.

## Menjelajahi sesi yang panjang

Tab **Garis besar** menampilkan seluruh percakapan, termasuk langkah-langkah agen dan semua cabangnya. Klik sebuah baris untuk menuju ke sana.

![Garis besar sebuah sesi: pesan dan pemanggilan tool dalam bentuk pohon, dengan filter di atasnya](../assets/media/outline-dark.webp)

Filter bisa menampilkan pesan Anda sendiri saja, atau hanya yang sudah Anda beri label. Untuk memberi label pada pesan, gunakan tombol tag yang muncul saat Anda mengarahkan kursor ke pesan tersebut.

Tombol tautan di sebelahnya menyalin tautan yang mengarah tepat ke pesan itu.

## Mencoba arah lain

- **Fork** membuat sesi baru yang berakhir di pesan yang Anda pilih. Gunakan untuk mencoba ide kedua dari titik awal yang sama.
- **Klon** menyalin sesi seperti yang Anda lihat. Cabang lain di garis besar tidak ikut disalin.

Keduanya ada di menu sesi (**⋯**), dan sesi aslinya tidak berubah.

## Mengarsipkan atau menghapus

Menu di samping sesi atau proyek menyediakan keduanya:

- **Arsip** menyingkirkannya dari daftar. Sesi atau proyek itu disimpan di bagian **Arsip** di bawah bilah samping, dan bisa Anda pulihkan.
- **Hapus** menghilangkan file-nya secara permanen.

## Mengunduh sesi

Tombol **JSONL** di bagian atas sesi mengunduh file sesi persis seperti yang ditulis pi: satu objek JSON per baris. File di komputer Anda ada di `~/.pi/agent/sessions`.

Sebuah sesi bisa berisi konten file, output perintah, dan rahasia yang muncul di dalamnya. Periksa dulu sebelum membagikannya.

## Melihat token dan biaya

**Penggunaan Model** di menu sesi menampilkan jumlah token dan biaya sesi untuk setiap model. Angkanya berasal dari catatan pi.
