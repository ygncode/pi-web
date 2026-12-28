# Cari dan kelola sesi pi Anda

pi-web menampilkan semua sesi yang disimpan pi di komputer Anda, termasuk yang dibuat dari terminal. Sesi dikelompokkan per proyek, yaitu folder tempat sesi itu dimulai.

## Mencari sesi

- **Proyek** di bilah samping menampilkan setiap proyek beserta sesi terbarunya.
- **Sesi** menampilkan daftar sesi dalam satu proyek menurut tanggal, lengkap dengan kolom pencarian.
- **`⌘K` atau `Ctrl+K`** membuka pencarian dari bagian mana pun di halaman.

Pencarian memeriksa nama, proyek, model, dan ID sesi. Isi pesan tidak ikut dicari.

Kucing yang bergerak di samping sesi berarti pi sedang bekerja di sana. Setelah pi selesai, sebuah tanda tetap ada sampai Anda membuka sesi itu.

## Memulai sesi

- **Di proyek yang sedang Anda buka:** **Baru** di bagian atas, atau `⌘T` / `Ctrl+T`. Sesi baru memakai model dari sesi yang sedang terbuka. Di beberapa browser, `⌘T` tetap membuka tab baru.
- **Di proyek lain:** pilih **Baru** di menu di samping proyek pada bilah samping.
- **Di folder baru:** buka **Kelola Proyek**, masukkan path di bawah **Daftarkan folder**, lalu pilih **Tambah**. Folder itu sekarang ada di bilah samping, dan Anda bisa memulai sesi di sana.
- **Serahkan ke pi:** sebuah sesi bisa memulai sesi lain dan memberinya pekerjaan. [Satu sesi mengelola sesi lain](manage-sessions.md)

## Memilih proyek yang ditampilkan

Buka **Kelola Proyek** (`⌘P` / `Ctrl+P`), aktifkan filter, lalu centang proyek yang Anda inginkan. Proyek yang disembunyikan tidak dihapus.

## Nama

Sesi memberi nama dirinya sendiri. Secara bawaan, pi-web mengambil kata-kata penting dari pesan Anda, tanpa memerlukan AI dan tanpa biaya. Di **Pengaturan → Judul Sesi**, Anda bisa memilih model untuk nama yang lebih bagus, memberi nama setiap sesi sekali saja, atau mematikan fitur ini.

Nama yang Anda berikan sendiri tidak akan pernah diganti: gunakan **Ganti nama** di menu di samping sesi.

## Berpindah-pindah di sesi yang panjang

Tab **Garis besar** menampilkan seluruh percakapan, termasuk langkah-langkah agen dan semua cabang. Klik sebuah baris untuk menuju ke sana.

![Garis besar sebuah sesi: pesan dan pemanggilan tool dalam bentuk pohon, dengan filter di atasnya](../assets/media/outline-dark.webp)

Dengan filter, Anda bisa menampilkan pesan Anda sendiri saja, atau hanya yang sudah Anda beri label. Untuk memberi label pada pesan, gunakan tombol tag yang muncul saat Anda mengarahkan penunjuk ke pesan itu.

Tombol tautan di sebelahnya menyalin tautan yang mengarah tepat ke pesan tersebut.

## Mencoba arah lain

- **Fork** membuat sesi baru yang berakhir di pesan yang Anda pilih. Gunakan untuk mencoba ide kedua dari titik awal yang sama.
- **Klon** menyalin sesi seperti yang Anda lihat. Cabang lain di garis besar tidak ikut disalin.

Keduanya ada di menu sesi (**⋯**), dan sesi aslinya tidak berubah.

## Mengarsipkan atau menghapus

Menu di samping sesi atau proyek memiliki keduanya:

- **Arsipkan** menyingkirkannya agar tidak mengganggu. Sesi atau proyek itu disimpan di bagian **Arsip** di bawah bilah samping, dan bisa Anda pulihkan.
- **Hapus** menghilangkan file-filenya secara permanen.

## Mengunduh sesi

Tombol **JSONL** di bagian atas sesi mengunduh file sesi persis seperti yang ditulis pi: satu objek JSON per baris. File di komputer Anda ada di `~/.pi/agent/sessions`.

Sebuah sesi bisa berisi isi file, output perintah, dan rahasia yang muncul di dalamnya. Periksa dulu sebelum Anda membagikannya.

## Melihat token dan biaya

**Penggunaan Model** di menu sesi menampilkan token dan biaya sesi tersebut untuk setiap model. Angkanya berasal dari catatan pi.
