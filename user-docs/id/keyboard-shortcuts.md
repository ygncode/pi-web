# Pintasan Keyboard

## Halaman sesi (`/session?id=...`)

Saat membuka pi-web (`/`), Anda langsung menuju sesi terbaru. Jadi, pintasan ini bisa digunakan di mana saja.

### Menggulir halaman (gaya vim)

Pintasan ini berfungsi saat fokus **tidak** berada di input, textarea, atau elemen contenteditable.

| Pintasan | Aksi |
|----------|--------|
| `j` | Gulir ke bawah 300px |
| `k` | Gulir ke atas 300px |
| `g g` | Gulir ke bagian atas halaman |
| `G` (Shift+G) | Gulir ke bagian bawah halaman |
| `I` (Shift+I) | Fokuskan textarea penulis chat |
| `Escape` | Hilangkan fokus dari input aktif agar navigasi j/k berfungsi |

### Bilah sisi & navigasi

| Pintasan | Konteks | Aksi |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Tingkat halaman | Tampilkan/sembunyikan bilah sisi |
| `⌘K` / `Ctrl+K` | Tingkat halaman | Buka palet daftar sesi |
| `⌘T` / `Ctrl+T` | Tingkat halaman | Sesi baru |
| `⌘P` / `Ctrl+P` | Tingkat halaman | Buka atau tutup dialog pengelolaan proyek |
| `⌘/` / `Ctrl+/` | Tingkat halaman | Tampilkan modal pintasan keyboard |
| `⌘,` / `Ctrl+,` | Tingkat halaman | Buka pengaturan |
| `⌘⇧L` / `Ctrl+Shift+L` | Tingkat halaman | Beralih ke tema berikutnya (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → tema Anda sendiri) |
| `⌘⇧N` / `Ctrl+Shift+N` | Tingkat halaman | Tampilkan/sembunyikan bilah sisi kanan (scratchpad, anotasi, artefak) |

> `⌘K` dan `⌘T` juga merupakan pintasan browser (fokus ke bilah alamat / tab baru). Browser mungkin mengambil alih pintasan ini kecuali fokus berada di dalam input teks.

### Penulis chat

| Pintasan | Konteks | Aksi |
|----------|---------|--------|
| `Enter` | Textarea chat | Kirim pesan (masukkan ke antrean jika pi masih bekerja) |
| `Ctrl+Enter` / `⌘Enter` | Textarea chat | Arahkan respons saat ini dengan pesan ini |
| `Shift+Enter` | Textarea chat | Sisipkan baris baru |
| `Shift+Tab` | Textarea chat | Beralih ke tingkat pemikiran berikutnya (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` | Textarea chat | Buka pop-up pemilih model (ketik untuk memfilter, Enter untuk memilih, fokus kembali ke textarea) |
| `Ctrl+L` | Textarea chat | Buka popover konteks dengan **Compact context** terpilih. `Enter` memadatkan konteks, `Escape` kembali ke textarea |

> `Ctrl+L` juga menggunakan `Ctrl` di macOS; `⌘L` tetap membuka bilah alamat browser. Sebelum fitur pemadatan tersedia, `Ctrl+L` merupakan pintasan kedua untuk pemilih model.

### Pop-up perintah garis miring dan @mention

| Pintasan | Konteks | Aksi |
|----------|---------|--------|
| `/` | Awal pesan | Buka palet templat prompt / skill. `/compact` memadatkan konteks; teks setelahnya memberi tahu pi apa yang harus dipertahankan dalam ringkasan |
| `@` | Di mana saja dalam pesan | Buka pelengkapan otomatis file dan folder |
| `ArrowUp` / `ArrowDown` | Pop-up terbuka | Navigasi daftar |
| `Enter` / `Tab` | Pop-up terbuka | Sisipkan item yang disorot |
| `Escape` | Pop-up terbuka | Tutup pop-up |

### Pesan dalam antrean

Pintasan ini berfungsi saat panel antrean ditampilkan dan textarea chat kosong (atau fokus berada di luar input mana pun).

| Pintasan | Aksi |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Berpindah antar pesan dalam antrean |
| `Enter` | Kirim pesan dalam antrean yang disorot sekarang |
| `E` | Edit pesan dalam antrean yang disorot |
| `Backspace` / `Delete` | Hapus pesan yang disorot |
| `Escape` | Keluar dari antrean dan kembali ke textarea |

### Tombol visibilitas entri

| Pintasan | Konteks | Aksi |
|----------|---------|--------|
| `t` | Saat fokus **tidak** berada di input/textarea | Tampilkan/sembunyikan pemikiran |
| `o` | Saat fokus **tidak** berada di input/textarea | Tampilkan/sembunyikan alat |
| `p` | Saat fokus **tidak** berada di input/textarea | Tampilkan/sembunyikan keluaran alat |

### Palet, menu & lembar

| Pintasan | Konteks | Aksi |
|----------|---------|--------|
| `Escape` | Tingkat halaman | Tutup palet, menu, atau lembar yang terbuka; hapus pencarian outline |
| `⌘K` / `Ctrl+K` | Tingkat halaman | Buka palet daftar sesi |
| `ArrowUp` / `ArrowDown` | Palet daftar sesi | Navigasi hasil sesi |
| `Enter` | Palet daftar sesi | Buka sesi yang dipilih (atau sesi pertama) |
| `ArrowUp` / `ArrowDown` | Pop-up pemilih model | Navigasi daftar model |
| `Enter` | Pop-up pemilih model | Pilih model yang disorot |
| `ArrowUp` / `ArrowDown` | Modal fork | Navigasi pesan |
| `Enter` | Modal fork | Buat fork dari pesan yang disorot |
| `Tab` | Lembar layar penuh | Berpindah fokus di dalam lembar |
| `Escape` | Lembar layar penuh | Tutup lembar |
