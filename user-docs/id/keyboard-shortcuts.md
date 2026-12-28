# Pintasan keyboard

`⌘/` atau `Ctrl+/` menampilkan pintasan terpenting di dalam pi-web. Halaman ini memuat semuanya. Pintasan belum bisa diubah; fitur itu sudah [direncanakan](roadmap.md).

## Menggulir halaman (gaya vim)

Pintasan ini berfungsi saat fokus **tidak** berada di input, textarea, atau elemen contenteditable.

| Pintasan | Aksi |
|----------|--------|
| `j` | Gulir ke bawah 300px |
| `k` | Gulir ke atas 300px |
| `g g` | Gulir ke bagian paling atas halaman |
| `G` (Shift+G) | Gulir ke bagian paling bawah halaman |
| `I` (Shift+I) | Pindahkan fokus ke textarea penulisan chat |
| `Escape` | Lepaskan fokus dari input aktif agar navigasi j/k berfungsi |

## Bilah samping & navigasi

| Pintasan | Konteks | Aksi |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Seluruh halaman | Tampilkan atau sembunyikan bilah samping |
| `⌘K` / `Ctrl+K` | Seluruh halaman | Buka palet daftar sesi |
| `⌘T` / `Ctrl+T` | Seluruh halaman | Sesi baru |
| `⌘P` / `Ctrl+P` | Seluruh halaman | Buka atau tutup dialog kelola proyek |
| `⌘/` / `Ctrl+/` | Seluruh halaman | Tampilkan jendela pintasan keyboard |
| `⌘,` / `Ctrl+,` | Seluruh halaman | Buka pengaturan |
| `⌘⇧L` / `Ctrl+Shift+L` | Seluruh halaman | Ganti ke tema berikutnya (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → tema buatan Anda) |
| `⌘⇧N` / `Ctrl+Shift+N` | Seluruh halaman | Tampilkan atau sembunyikan bilah samping kanan (papan coret, anotasi, artefak) |

> Beberapa browser memakai `⌘T` dan `⌘K` untuk dirinya sendiri.

## Penulisan chat

| Pintasan | Konteks | Aksi |
|----------|---------|--------|
| `Enter` | Textarea chat | Kirim pesan (masuk antrean jika pi masih bekerja). Di ponsel atau tablet, tombol ini membuat baris baru |
| `Ctrl+Enter` / `⌘Enter` | Textarea chat | Arahkan respons yang sedang berjalan dengan pesan ini |
| `Shift+Enter` | Textarea chat | Sisipkan baris baru |
| `Shift+Tab` | Textarea chat | Ganti ke tingkat berpikir berikutnya (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` | Textarea chat | Buka popup pemilih model (ketik untuk menyaring, Enter untuk memilih, fokus kembali ke textarea) |
| `Ctrl+L` | Textarea chat | Buka popover konteks dengan **Padatkan konteks** sudah terpilih. `Enter` memadatkan, `Escape` kembali ke textarea |

> Di macOS, `Ctrl+L` juga memakai `Ctrl`; `⌘L` tetap untuk bilah alamat browser.

## Popup perintah slash dan @mention

| Pintasan | Konteks | Aksi |
|----------|---------|--------|
| `/` | Awal pesan | Buka palet templat prompt / skill. `/compact` memadatkan konteks; teks setelahnya memberi tahu pi apa yang harus dipertahankan dalam ringkasan |
| `@` | Di mana saja dalam pesan | Buka pelengkapan otomatis file dan folder |
| `ArrowUp` / `ArrowDown` | Popup terbuka | Telusuri daftar |
| `Enter` / `Tab` | Popup terbuka | Sisipkan item yang disorot |
| `Escape` | Popup terbuka | Tutup popup |

## Pesan dalam antrean

Pintasan ini berfungsi saat panel antrean tampil dan textarea chat kosong (atau fokus berada di luar input mana pun).

| Pintasan | Aksi |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Berpindah antarpesan dalam antrean |
| `Enter` | Kirim sekarang pesan antrean yang disorot |
| `E` | Edit pesan antrean yang disorot |
| `Backspace` / `Delete` | Hapus pesan yang disorot |
| `Escape` | Keluar dari antrean dan kembali ke textarea |

## Menampilkan dan menyembunyikan entri

Pintasan ini berfungsi saat fokus **tidak** berada di input atau kolom teks. `t`, `o`, dan `p` hanya berfungsi saat [tampilan aktivitas](follow-work.md) mati.

| Pintasan | Aksi |
|----------|--------|
| `a` | Nyalakan atau matikan tampilan aktivitas |
| `t` | Tampilkan atau sembunyikan proses berpikir |
| `o` | Tampilkan atau sembunyikan tool |
| `p` | Tampilkan atau sembunyikan output tool |

## Palet, menu & sheet

| Pintasan | Konteks | Aksi |
|----------|---------|--------|
| `Escape` | Seluruh halaman | Tutup palet, menu, atau sheet yang terbuka; hapus pencarian garis besar |
| `⌘K` / `Ctrl+K` | Seluruh halaman | Buka palet daftar sesi |
| `ArrowUp` / `ArrowDown` | Palet daftar sesi | Telusuri hasil sesi |
| `Enter` | Palet daftar sesi | Buka sesi yang dipilih (atau yang pertama) |
| `ArrowUp` / `ArrowDown` | Popup pemilih model | Telusuri daftar model |
| `Enter` | Popup pemilih model | Pilih model yang disorot |
| `ArrowUp` / `ArrowDown` | Jendela Fork | Telusuri pesan |
| `Enter` | Jendela Fork | Fork dari pesan yang disorot |
| `Tab` | Sheet layar penuh | Putar fokus di dalam sheet |
| `Escape` | Sheet layar penuh | Tutup sheet |
