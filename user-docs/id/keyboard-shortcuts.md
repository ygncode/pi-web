# Pintasan keyboard

`⌘/` atau `Ctrl+/` menampilkan pintasan terpenting di pi-web sendiri. Halaman ini memuat semuanya. Pintasan belum bisa diubah; itu sudah [direncanakan](roadmap.md).

## Menggulir halaman (gaya vim)

Pintasan ini berfungsi saat fokus **tidak** berada di elemen input, textarea, atau contenteditable.

| Pintasan | Aksi |
|----------|--------|
| `j` | Gulir ke bawah 300px |
| `k` | Gulir ke atas 300px |
| `g g` | Gulir ke bagian atas halaman |
| `G` (Shift+G) | Gulir ke bagian bawah halaman |
| `I` (Shift+I) | Fokus ke textarea penulis chat |
| `Escape` | Lepaskan fokus dari input aktif agar navigasi j/k berfungsi |

## Sidebar & navigasi

| Pintasan | Konteks | Aksi |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Tingkat halaman | Tampilkan atau sembunyikan sidebar |
| `⌘K` / `Ctrl+K` | Tingkat halaman | Buka palet daftar sesi |
| `⌘T` / `Ctrl+T` | Tingkat halaman | Sesi Baru |
| `⌘P` / `Ctrl+P` | Tingkat halaman | Buka atau tutup dialog kelola proyek |
| `⌘/` / `Ctrl+/` | Tingkat halaman | Tampilkan modal pintasan keyboard |
| `⌘,` / `Ctrl+,` | Tingkat halaman | Buka pengaturan |
| `⌘⇧L` / `Ctrl+Shift+L` | Tingkat halaman | Ganti ke Tema berikutnya (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → Tema buatan Anda sendiri) |
| `⌘⇧N` / `Ctrl+Shift+N` | Tingkat halaman | Tampilkan atau sembunyikan sidebar kanan (Papan coret, Anotasi, Artefak) |

> Beberapa browser memakai `⌘T` dan `⌘K` untuk fungsinya sendiri.

## Penulis chat

| Pintasan | Konteks | Aksi |
|----------|---------|--------|
| `Enter` | Textarea chat | Kirim pesan (masuk Antrean jika pi masih bekerja). Di ponsel atau tablet, tombol ini membuat baris baru |
| `Ctrl+Enter` / `⌘Enter` | Textarea chat | Arahkan respons yang sedang berjalan dengan pesan ini |
| `Shift+Enter` | Textarea chat | Sisipkan baris baru |
| `Shift+Tab` | Textarea chat | Ganti ke Tingkat berpikir berikutnya (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` | Textarea chat | Buka popup pemilih model (ketik untuk menyaring, Enter untuk memilih, fokus kembali ke textarea) |
| `Ctrl+L` | Textarea chat | Buka popover konteks dengan **Padatkan konteks** terpilih. `Enter` untuk memadatkan, `Escape` untuk kembali ke textarea |

> `Ctrl+L` memakai `Ctrl` juga di macOS; `⌘L` tetap untuk bilah alamat browser.

## Popup perintah slash dan @mention

| Pintasan | Konteks | Aksi |
|----------|---------|--------|
| `/` | Awal pesan | Buka palet templat prompt / skill. `/compact` memadatkan konteks; teks setelahnya memberi tahu pi apa yang harus dipertahankan dalam ringkasan. `/reload` menjalankan ulang pi untuk sesi ini |
| `@` | Di mana saja dalam pesan | Buka pelengkapan otomatis file dan folder |
| `ArrowUp` / `ArrowDown` | Popup terbuka | Telusuri daftar |
| `Enter` / `Tab` | Popup terbuka | Sisipkan item yang disorot |
| `Escape` | Popup terbuka | Tutup popup |

## Pesan dalam Antrean

Pintasan ini berfungsi saat panel Antrean tampil dan textarea chat kosong (atau fokus berada di luar input mana pun).

| Pintasan | Aksi |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Pindah antar pesan dalam Antrean |
| `Enter` | Kirim pesan Antrean yang disorot sekarang |
| `E` | Edit pesan Antrean yang disorot |
| `Backspace` / `Delete` | Hapus pesan yang disorot |
| `Escape` | Keluar dari Antrean dan kembali ke textarea |

## Pengalih tampilan entri

Pintasan ini berfungsi saat fokus **tidak** berada di input atau kolom teks. `t`, `o`, dan `p` hanya berfungsi saat [Tampilan aktivitas](follow-work.md) nonaktif.

| Pintasan | Aksi |
|----------|--------|
| `a` | Aktifkan atau nonaktifkan Tampilan aktivitas |
| `t` | Tampilkan atau sembunyikan proses berpikir |
| `o` | Tampilkan atau sembunyikan alat |
| `p` | Tampilkan atau sembunyikan output alat |

## Palet, menu & sheet

| Pintasan | Konteks | Aksi |
|----------|---------|--------|
| `Escape` | Tingkat halaman | Tutup palet, menu, atau sheet yang terbuka; hapus pencarian Garis besar |
| `⌘K` / `Ctrl+K` | Tingkat halaman | Buka palet daftar sesi |
| `ArrowUp` / `ArrowDown` | Palet daftar sesi | Telusuri hasil sesi |
| `Enter` | Palet daftar sesi | Buka sesi yang dipilih (atau yang pertama) |
| `ArrowUp` / `ArrowDown` | Popup pemilih model | Telusuri daftar model |
| `Enter` | Popup pemilih model | Pilih model yang disorot |
| `ArrowUp` / `ArrowDown` | Modal Fork | Telusuri pesan |
| `Enter` | Modal Fork | Fork dari pesan yang disorot |
| `Tab` | Sheet layar penuh | Pindahkan fokus di dalam sheet |
| `Escape` | Sheet layar penuh | Tutup sheet |
