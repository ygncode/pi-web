# Pintasan Keyboard

## Halaman sesi (`/session?id=...`)

Membuka pi-web (`/`) akan langsung membawa Anda ke sesi terbaru, jadi inilah pintasan yang Anda gunakan di mana saja.

### Menggulir halaman (gaya vim)

Pintasan ini berfungsi ketika fokus **tidak** berada di elemen input, textarea, atau contenteditable.

| Pintasan | Aksi |
|----------|--------|
| `j` | Gulir ke bawah 300px |
| `k` | Gulir ke atas 300px |
| `g g` | Gulir ke bagian atas halaman |
| `G` (Shift+G) | Gulir ke bagian bawah halaman |
| `I` (Shift+I) | Fokuskan textarea penulis pesan chat |
| `Escape` | Lepaskan fokus dari input aktif agar navigasi j/k berfungsi |

### Sidebar & navigasi

| Pintasan | Konteks | Aksi |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Tingkat halaman | Tampilkan/sembunyikan sidebar |
| `⌘K` / `Ctrl+K` | Tingkat halaman | Buka palet daftar sesi |
| `⌘T` / `Ctrl+T` | Tingkat halaman | Sesi baru |
| `⌘P` / `Ctrl+P` | Tingkat halaman | Buka atau tutup dialog kelola proyek |
| `⌘/` / `Ctrl+/` | Tingkat halaman | Tampilkan modal pintasan keyboard |
| `⌘,` / `Ctrl+,` | Tingkat halaman | Buka pengaturan |
| `⌘⇧L` / `Ctrl+Shift+L` | Tingkat halaman | Beralih ke tema berikutnya (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → tema buatan Anda sendiri) |
| `⌘⇧N` / `Ctrl+Shift+N` | Tingkat halaman | Tampilkan/sembunyikan sidebar kanan (scratchpad, anotasi, artefak) |

> `⌘K` dan `⌘T` juga merupakan pintasan browser (fokus ke bilah alamat / tab baru). Browser mungkin mengambil alih pintasan tersebut kecuali fokus berada di dalam input teks.

### Penulis pesan chat

| Pintasan | Konteks | Aksi |
|----------|---------|--------|
| `Enter` | Textarea chat | Kirim pesan (dimasukkan ke antrean jika pi masih bekerja) |
| `Ctrl+Enter` / `⌘Enter` | Textarea chat | Arahkan respons yang sedang berjalan dengan pesan ini |
| `Shift+Enter` | Textarea chat | Sisipkan baris baru |
| `Shift+Tab` | Textarea chat | Beralih ke tingkat thinking berikutnya (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` / `Ctrl+L` | Textarea chat | Buka popup pemilih model (ketik untuk memfilter, Enter untuk memilih, fokus kembali ke textarea) |

### Popup slash-command dan @mention

| Pintasan | Konteks | Aksi |
|----------|---------|--------|
| `/` | Awal pesan | Buka palet templat prompt / skill |
| `@` | Di mana saja dalam pesan | Buka pelengkapan otomatis file dan folder |
| `ArrowUp` / `ArrowDown` | Popup terbuka | Navigasi daftar |
| `Enter` / `Tab` | Popup terbuka | Sisipkan item yang disorot |
| `Escape` | Popup terbuka | Tutup popup |

### Pesan dalam antrean

Pintasan ini berfungsi saat panel antrean ditampilkan dan textarea chat kosong (atau fokus berada di luar input mana pun).

| Pintasan | Aksi |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Berpindah antar pesan dalam antrean |
| `Enter` | Kirim sekarang pesan antrean yang disorot |
| `E` | Edit pesan antrean yang disorot |
| `Backspace` / `Delete` | Hapus pesan yang disorot |
| `Escape` | Keluar dari antrean dan kembali ke textarea |

### Pengalih visibilitas entri

| Pintasan | Konteks | Aksi |
|----------|---------|--------|
| `t` | Ketika fokus **tidak** berada di input/textarea | Tampilkan/sembunyikan thinking |
| `o` | Ketika fokus **tidak** berada di input/textarea | Tampilkan/sembunyikan tool |
| `p` | Ketika fokus **tidak** berada di input/textarea | Tampilkan/sembunyikan output tool |

### Palet, menu & sheet

| Pintasan | Konteks | Aksi |
|----------|---------|--------|
| `Escape` | Tingkat halaman | Tutup palet, menu, atau sheet yang terbuka; kosongkan pencarian outline |
| `⌘K` / `Ctrl+K` | Tingkat halaman | Buka palet daftar sesi |
| `ArrowUp` / `ArrowDown` | Palet daftar sesi | Navigasi hasil sesi |
| `Enter` | Palet daftar sesi | Buka sesi yang dipilih (atau yang pertama) |
| `ArrowUp` / `ArrowDown` | Popup pemilih model | Navigasi daftar model |
| `Enter` | Popup pemilih model | Pilih model yang disorot |
| `ArrowUp` / `ArrowDown` | Modal fork | Navigasi pesan |
| `Enter` | Modal fork | Fork dari pesan yang disorot |
| `Tab` | Sheet layar penuh | Putar fokus di dalam sheet |
| `Escape` | Sheet layar penuh | Tutup sheet |
