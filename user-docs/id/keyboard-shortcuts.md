# Pintasan Keyboard

## Halaman sesi (`/session?id=...`)

Membuka pi-web (`/`) langsung membawa Anda ke sesi terbaru, jadi pintasan inilah yang Anda pakai di mana saja.

### Menggulir halaman (gaya vim)

Pintasan ini berfungsi saat fokus **tidak** berada di input, textarea, atau elemen contenteditable.

| Pintasan | Tindakan |
|----------|--------|
| `j` | Gulir ke bawah 300px |
| `k` | Gulir ke atas 300px |
| `g g` | Gulir ke bagian atas halaman |
| `G` (Shift+G) | Gulir ke bagian bawah halaman |
| `I` (Shift+I) | Fokuskan textarea penulis chat |
| `Escape` | Lepaskan fokus dari input aktif agar navigasi j/k berfungsi |

### Sidebar & navigasi

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Tingkat halaman | Tampilkan atau sembunyikan sidebar |
| `⌘K` / `Ctrl+K` | Tingkat halaman | Buka palet daftar sesi |
| `⌘T` / `Ctrl+T` | Tingkat halaman | Sesi baru |
| `⌘P` / `Ctrl+P` | Tingkat halaman | Buka atau tutup dialog kelola proyek |
| `⌘/` / `Ctrl+/` | Tingkat halaman | Tampilkan modal pintasan keyboard |
| `⌘,` / `Ctrl+,` | Tingkat halaman | Buka pengaturan |
| `⌘⇧L` / `Ctrl+Shift+L` | Tingkat halaman | Beralih ke tema berikutnya (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → tema buatan Anda sendiri) |
| `⌘⇧N` / `Ctrl+Shift+N` | Tingkat halaman | Tampilkan atau sembunyikan sidebar kanan (scratchpad, anotasi, artefak) |

> `⌘K` dan `⌘T` juga merupakan pintasan browser (fokus ke bilah alamat / tab baru). Browser mungkin mencegatnya kecuali fokus berada di dalam input teks.

### Penulis chat

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `Enter` | Textarea chat | Kirim pesan (masuk antrean jika pi masih bekerja) |
| `Ctrl+Enter` / `⌘Enter` | Textarea chat | Arahkan respons yang sedang berjalan dengan pesan ini |
| `Shift+Enter` | Textarea chat | Sisipkan baris baru |
| `Shift+Tab` | Textarea chat | Beralih ke tingkat thinking berikutnya (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` | Textarea chat | Buka popup pemilih model (ketik untuk memfilter, Enter untuk memilih, fokus kembali ke textarea) |
| `Ctrl+L` | Textarea chat | Buka popover konteks dengan **Padatkan konteks** terpilih. `Enter` memadatkan, `Escape` kembali ke textarea |

> `Ctrl+L` tetap menggunakan `Ctrl` di macOS juga; `⌘L` tetap untuk bilah alamat browser. Sebelum fitur pemadatan ada, `Ctrl+L` adalah pintasan kedua untuk pemilih model.

### Popup slash-command dan @mention

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `/` | Awal pesan | Buka palet templat prompt / skill. `/compact` memadatkan konteks; teks setelahnya memberi tahu pi apa yang harus dipertahankan dalam ringkasan |
| `@` | Di mana saja dalam pesan | Buka pelengkapan otomatis file dan folder |
| `ArrowUp` / `ArrowDown` | Popup terbuka | Navigasi daftar |
| `Enter` / `Tab` | Popup terbuka | Sisipkan item yang disorot |
| `Escape` | Popup terbuka | Tutup popup |

### Pesan dalam antrean

Pintasan ini berfungsi saat panel antrean ditampilkan dan textarea chat kosong (atau fokus berada di luar input mana pun).

| Pintasan | Tindakan |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Berpindah antar pesan dalam antrean |
| `Enter` | Kirim pesan antrean yang disorot sekarang |
| `E` | Edit pesan antrean yang disorot |
| `Backspace` / `Delete` | Hapus pesan yang disorot |
| `Escape` | Keluar dari antrean dan kembali ke textarea |

### Pengalih visibilitas entri

`t`, `o`, dan `p` hanya berfungsi saat tampilan aktivitas dimatikan.

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `a` | Saat fokus **tidak** berada di input/textarea | Nyalakan atau matikan tampilan aktivitas |
| `t` | Saat fokus **tidak** berada di input/textarea | Tampilkan atau sembunyikan thinking |
| `o` | Saat fokus **tidak** berada di input/textarea | Tampilkan atau sembunyikan tool |
| `p` | Saat fokus **tidak** berada di input/textarea | Tampilkan atau sembunyikan output tool |

### Palet, menu & sheet

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `Escape` | Tingkat halaman | Tutup palet, menu, atau sheet yang terbuka; hapus pencarian outline |
| `⌘K` / `Ctrl+K` | Tingkat halaman | Buka palet daftar sesi |
| `ArrowUp` / `ArrowDown` | Palet daftar sesi | Navigasi hasil sesi |
| `Enter` | Palet daftar sesi | Buka sesi yang dipilih (atau yang pertama) |
| `ArrowUp` / `ArrowDown` | Popup pemilih model | Navigasi daftar model |
| `Enter` | Popup pemilih model | Pilih model yang disorot |
| `ArrowUp` / `ArrowDown` | Modal fork | Navigasi pesan |
| `Enter` | Modal fork | Fork dari pesan yang disorot |
| `Tab` | Sheet layar penuh | Putar fokus di dalam sheet |
| `Escape` | Sheet layar penuh | Tutup sheet |
