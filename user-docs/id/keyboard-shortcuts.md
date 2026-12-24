# Pintasan Keyboard

## Halaman sesi (`/session?id=...`)

Membuka pi-web (`/`) akan langsung membawa Anda ke sesi terbaru, jadi inilah pintasan yang Anda gunakan di mana saja.

### Menggulir halaman (gaya Vim)

Pintasan ini berfungsi saat fokus **tidak** berada di elemen input, textarea, atau contenteditable.

| Pintasan | Tindakan |
|----------|--------|
| `j` | Gulir ke bawah 300px |
| `k` | Gulir ke atas 300px |
| `g g` | Gulir ke bagian atas halaman |
| `G` (Shift+G) | Gulir ke bagian bawah halaman |
| `I` (Shift+I) | Fokuskan textarea penulis pesan chat |
| `Escape` | Lepaskan fokus dari input aktif agar navigasi j/k berfungsi |

### Bilah samping & navigasi

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Tingkat halaman | Tampilkan/sembunyikan bilah samping |
| `⌘K` / `Ctrl+K` | Tingkat halaman | Buka palet daftar sesi |
| `⌘T` / `Ctrl+T` | Tingkat halaman | Sesi baru |
| `⌘/` / `Ctrl+/` | Tingkat halaman | Tampilkan modal pintasan keyboard |
| `⌘,` / `Ctrl+,` | Tingkat halaman | Buka pengaturan |
| `⌘⇧L` / `Ctrl+Shift+L` | Tingkat halaman | Beralih ke tema berikutnya (Dark → Light → Nord → Dracula → Custom → tema buatan Anda sendiri) |
| `⌘⇧N` / `Ctrl+Shift+N` | Tingkat halaman | Tampilkan/sembunyikan bilah samping kanan (scratchpad, anotasi, artefak) |

> `⌘K` dan `⌘T` juga merupakan pintasan browser (fokus ke bilah alamat / tab baru). Browser mungkin mencegatnya kecuali fokus berada di dalam input teks.

### Penulis pesan chat

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `Enter` | Textarea chat | Kirim pesan (mengarahkan respons yang sedang berjalan jika pi masih bekerja) |
| `Shift+Enter` | Textarea chat | Sisipkan baris baru |
| `Shift+Tab` | Textarea chat | Beralih ke tingkat pemikiran berikutnya (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` / `Ctrl+L` | Textarea chat | Buka popup pemilih model (ketik untuk memfilter, Enter untuk memilih, fokus kembali ke textarea) |

### Popup slash-command dan @mention

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `/` | Awal pesan | Buka palet templat prompt / skill |
| `@` | Di mana saja dalam pesan | Buka pelengkapan otomatis file dan folder |
| `ArrowUp` / `ArrowDown` | Popup terbuka | Menavigasi daftar |
| `Enter` / `Tab` | Popup terbuka | Sisipkan item yang disorot |
| `Escape` | Popup terbuka | Tutup popup |

### Pesan dalam antrean

Pintasan ini berfungsi saat panel antrean ditampilkan dan textarea chat kosong (atau fokus berada di luar input mana pun).

| Pintasan | Tindakan |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Berpindah antar pesan dalam antrean |
| `Enter` | Kirim sekarang pesan antrean yang disorot |
| `E` | Edit pesan antrean yang disorot |
| `Backspace` / `Delete` | Hapus pesan yang disorot |
| `Escape` | Keluar dari antrean dan kembali ke textarea |

### Pengalih visibilitas entri

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `t` | Saat fokus **tidak** berada di input/textarea | Tampilkan/sembunyikan pemikiran |
| `o` | Saat fokus **tidak** berada di input/textarea | Tampilkan/sembunyikan alat |
| `p` | Saat fokus **tidak** berada di input/textarea | Tampilkan/sembunyikan keluaran alat |

### Palet, menu & sheet

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `Escape` | Tingkat halaman | Tutup palet, menu, atau sheet yang terbuka; hapus pencarian outline |
| `⌘K` / `Ctrl+K` | Tingkat halaman | Buka palet daftar sesi |
| `ArrowUp` / `ArrowDown` | Palet daftar sesi | Menavigasi hasil sesi |
| `Enter` | Palet daftar sesi | Buka sesi yang dipilih (atau yang pertama) |
| `ArrowUp` / `ArrowDown` | Popup pemilih model | Menavigasi daftar model |
| `Enter` | Popup pemilih model | Pilih model yang disorot |
| `ArrowUp` / `ArrowDown` | Modal fork | Menavigasi pesan |
| `Enter` | Modal fork | Fork dari pesan yang disorot |
| `Tab` | Sheet layar penuh | Memutar fokus di dalam sheet |
| `Escape` | Sheet layar penuh | Tutup sheet |
