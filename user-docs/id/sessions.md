# Temukan dan kelola sesi pi Anda

pi-web menampilkan semua sesi yang disimpan pi di komputer Anda, termasuk sesi dari terminal. Sesi dikelompokkan per proyek, yaitu folder tempat sesi dimulai.

## Mencari sesi

- **Proyek** di bilah samping menampilkan setiap proyek beserta sesi-sesi terbarunya.
- **Sesi** menampilkan daftar sesi satu proyek menurut tanggal, dengan kolom pencarian.
- **`⌘K` atau `Ctrl+K`** mencari di semua proyek yang tidak [disembunyikan](#choose-which-projects-you-see), dari mana saja di halaman. Sebelum Anda mengetik, yang ditampilkan adalah proyek yang sedang terbuka. Sebelum beta.65, pencarian hanya mencakup proyek yang terbuka jika Anda tidak punya mesin lain.

Jika bilah samping sempit, hanya tab yang terbuka yang menampilkan namanya. Tab lainnya menampilkan ikon.

Pencarian memeriksa nama, proyek, model, dan ID sesi. Isi pesan tidak ikut dicari.

Kucing yang bergerak di samping sesi berarti pi sedang bekerja di sana. Setelah pi selesai, sebuah tanda tetap ada sampai Anda membuka sesinya.

## Memulai sesi

- **Di proyek yang sedang Anda buka:** **Baru** di bagian atas, atau `⌘T` / `Ctrl+T`. Sesi ini memakai model dari sesi yang terbuka. Beberapa browser tetap memakai `⌘T` untuk tab baru.
- **Di proyek lain:** pilih **Baru** di menu di samping proyek pada bilah samping.
- **Di folder baru:** buka **Kelola Proyek**, masukkan path di bawah **Daftarkan folder**, lalu pilih **Tambah**. Folder itu sekarang ada di bilah samping, dan Anda bisa memulai sesi di sana.
- **Biarkan pi yang melakukannya:** sebuah sesi bisa memulai sesi lain dan memberinya pekerjaan. [Satu sesi mengelola sesi lain](manage-sessions.md)

## Memilih proyek yang ditampilkan

Untuk menyembunyikan satu proyek, pilih **Sembunyikan** (mulai beta.65) di menu di sampingnya. Tidak ada yang dihapus, dan apa pun yang sedang berjalan di dalamnya tetap berlanjut. Proyek yang sedang Anda buka tetap tampil sampai Anda membuka proyek lain. Untuk menampilkannya lagi, pilih **Urungkan**, atau pilih **1 proyek tersembunyi** di bawah daftar lalu centang proyeknya di sana.

Untuk memilih dari banyak proyek, buka **Kelola Proyek** (`⌘P` / `Ctrl+P`), nyalakan filter, lalu centang proyek yang Anda inginkan. Jika Anda sendiri yang menyalakan filter, proyek baru tetap tersembunyi sampai Anda mencentangnya. Jika filter menyala karena **Sembunyikan**, proyek baru tetap tampil.

## Nama

Sesi memberi nama dirinya sendiri. Secara bawaan, pi-web mengambil kata-kata penting dari pesan Anda, tanpa AI dan tanpa biaya. Di **Pengaturan → Judul Sesi**, Anda bisa memilih model untuk mendapatkan nama yang lebih baik, memberi nama setiap sesi sekali saja, atau mematikan fitur ini.

Jika memakai model, pi-web memintanya membuat nama untuk **setiap pesan** yang Anda kirim, dan setiap kali itu memakai beberapa token. Pilih **Sekali per sesi** agar hanya meminta sekali, serta pilih model yang kecil dan cepat. Jika model gagal atau butuh lebih dari 25 detik, sesi mendapat nama sederhana.

Nama yang Anda berikan sendiri tidak pernah diganti: gunakan **Ganti nama** di menu di samping sesi.

## Berpindah-pindah dalam sesi panjang

Sesi panjang terbuka dengan pesan-pesan terbarunya. Pesan yang lebih lama dan garis besar menyusul sesaat kemudian. Sebelum itu, angka total di atas chat menampilkan **…** dan tab **Garis besar** bertuliskan **Memuat…**.

Tab **Garis besar** di bilah samping menampilkan seluruh percakapan, termasuk langkah-langkah agen dan semua cabang. Klik sebuah baris untuk menuju ke sana.

![Garis besar sebuah sesi: pesan dan pemanggilan tool dalam bentuk pohon, dengan filter di atasnya](../assets/media/outline-dark.webp)

Filter bisa menampilkan hanya pesan Anda sendiri, atau hanya yang sudah Anda beri label. Untuk memberi label pada pesan, gunakan tombol tag yang muncul saat Anda mengarahkan penunjuk ke pesan itu.

Tombol tautan di sebelahnya menyalin tautan yang menuju tepat ke pesan tersebut. Jika Anda membuka tautan ke pesan lama, chat tetap di sana saat jawaban baru datang. Untuk mengikuti pesan baru lagi, gulir ke pesan terbaru, klik panah di bagian bawah, atau kirim pesan.

## Mencoba arah lain

- **Fork** membuat sesi baru yang berakhir di pesan yang Anda pilih. Gunakan untuk mencoba ide kedua dari titik awal yang sama.
- **Klon** menyalin sesi seperti yang Anda lihat. Cabang lain di garis besar tidak ikut disalin.

Keduanya ada di menu sesi (**⋯**), dan sesi aslinya tidak berubah.

## Mengarsipkan atau menghapus

Menu di samping sesi atau proyek memiliki keduanya:

- **Arsipkan** menyingkirkannya dari daftar. Sesi atau proyek itu disimpan di bagian **Arsip** di bawah bilah samping, dan Anda bisa memulihkannya.
- **Hapus** menghapus file-filenya secara permanen.

## Mengunduh sesi

Tombol **JSONL** di bagian atas sesi mengunduh file sesi persis seperti yang ditulis pi: satu objek JSON per baris. File di komputer Anda ada di `~/.pi/agent/sessions`.

Sebuah sesi bisa memuat isi file, output perintah, dan rahasia yang muncul di dalamnya, termasuk output [perintah `!!`](chat.md#run-a-command-yourself). Periksa dulu isinya sebelum Anda membagikannya.

## Melihat token dan biaya

**Penggunaan Model** di menu sesi menampilkan token dan biaya sesi untuk setiap model. Angkanya berasal dari catatan pi.

**Wawasan** di menu yang sama, mulai beta.65, menjumlahkan semua sesi di komputer ini, termasuk yang diarsipkan: token, perkiraan biaya, dan waktu kerja selama 7, 30, atau 90 hari terakhir atau sepanjang waktu, beserta model, proyek, dan jam di balik angka-angka itu. Saat pertama kali, perlu waktu sebentar jika sesi Anda banyak.

- Biaya yang dimaksud adalah harga pemakaian model menurut tarif resmi API-nya. Jika berlangganan, Anda tidak membayar sejumlah ini.
- Waktu kerja adalah lamanya pi menjawab dan menjalankan tool. Sesi yang berjalan bersamaan dijumlahkan.
- Sesi yang sudah dihapus tidak dihitung.
- Jika [mesin lain](machines.md) sudah ditambahkan, **Semua mesin** menjumlahkan semuanya dan menampilkan masing-masing. Mesin yang mati atau memakai pi-web versi lama disebutkan namanya, dan tidak masuk dalam total.
- Mesin Anda yang lain hanya mengirim angka dan nama model, tidak pernah mengirim sesi atau proyek.
