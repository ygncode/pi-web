# Pratinjau aplikasi yang sedang berjalan

pi membuat situs web, dan Anda ingin melihatnya di ponsel. **Pratinjau** membuka aplikasi yang berjalan di komputer yang sama dengan pi-web, misalnya server dev, di browser Anda.

## Membuka aplikasi

1. Aktifkan **Pengaturan → Pratinjau**. Secara bawaan, fitur ini nonaktif.
2. Jalankan aplikasi Anda, misalnya dengan `npm run dev` di [terminal](browser-terminal.md), atau minta pi melakukannya.
3. Masukkan port yang dipakai aplikasi, misalnya `5173`, lalu pilih **Tambah**.
4. Pilih **Buka**. Aplikasi terbuka di tab baru.

Daftar menunjukkan apakah tiap aplikasi sedang berjalan. pi-web tidak menjalankan atau menghentikan aplikasi. Jika sebuah aplikasi berhenti, jalankan lagi dan muat ulang tabnya.

**Tutup** mengakhiri satu pratinjau, dan **Tutup semua** mengakhiri semuanya. Aplikasinya sendiri tetap berjalan.

## Melihatnya di samping chat

Selama Pratinjau aktif, setiap sesi di komputer ini juga memilikinya:

- **Di komputer atau tablet dalam posisi lanskap,** Pratinjau ada di tab **Pratinjau** di sebelah kanan. Seret tepinya untuk mengubah lebarnya. Jika ruangnya sempit, daftar proyek disembunyikan selama tab itu terbuka.
- **Di ponsel atau tablet dalam posisi potret,** pilih **Pratinjau** di menu sesi (**⋯**). Tampilannya memenuhi layar.
- **Klik tautan** seperti `http://localhost:5173` di chat untuk melihat aplikasi itu di Pratinjau. Jika aplikasi itu belum ada di daftar, klik ini akan menambahkannya.

Saat aplikasi berhenti, Pratinjau memberi tahu Anda, lalu menampilkannya lagi begitu aplikasi berjalan. **Minta pi menjalankannya** menuliskan pesan untuk Anda, tetapi tidak mengirimnya.

**pi sendiri bisa menampilkan aplikasi kepada Anda** selama Pratinjau aktif. Tombol dengan nama aplikasi itu lalu muncul di bawah jawabannya. Di komputer atau tablet dalam posisi lanskap, Pratinjau juga terbuka sendiri jika Anda sedang melihat sesi itu. Di ponsel, ketuk tombolnya.

Jika pi-web berhenti menampilkan aplikasi karena aplikasi itu terus mengambil alih keyboard, pi tidak bisa memunculkannya kembali. Anda bisa, dengan **Tampilkan lagi** atau tombol tadi.

Jika Anda atau pi menambahkan aplikasi di sebuah sesi, pratinjaunya ditutup saat Anda mengarsipkan atau menghapus sesi itu.

## Siapa yang bisa membukanya

- **Dengan Tailscale dan token,** semua perangkat Anda bisa membuka pratinjau. Perangkat itu harus berada di jaringan Tailscale Anda dan sudah masuk ke pi-web.
- **Tanpa keduanya,** pratinjau hanya terbuka di komputer itu sendiri.

**Gunakan Pratinjau hanya untuk aplikasi yang Anda percayai.** Jika aplikasi di samping chat terus mengambil alih keyboard saat Anda mengetik di tempat lain, pi-web berhenti menampilkannya dan memberi tahu Anda. **Tampilkan lagi** memunculkannya kembali, tetapi yang sudah Anda ketik di aplikasi itu hilang. Satu atau dua huruf bisa masuk ke aplikasi sebelum itu terjadi, dan aplikasi yang melakukannya secara perlahan tidak terdeteksi.

Pratinjau tidak pernah bersifat publik. pi-web menjaga agar token dan data masuknya sendiri tidak sampai ke aplikasi. [Selengkapnya tentang keamanan](security.md)

## Yang tidak berfungsi

- Aplikasi di [mesin lain](machines.md) milik Anda, dan sesi di sana. Buka pi-web di mesin tersebut sebagai gantinya.
- Halaman yang memuat sesuatu dari server kedua di `localhost`, misalnya API di port lain.
- Layanan masuk yang hanya mengarahkan kembali ke `localhost`.
- Muat ulang langsung (live reload), jika aplikasi menetapkan port tetap untuk itu. Selain itu, fitur ini berfungsi.

Setiap aplikasi mendapat alamatnya sendiri, dengan port antara 31420 dan 31519. Alamat itu tidak berubah, sehingga browser mengingat data yang disimpan aplikasi.
