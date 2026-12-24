# Pintasan Papan Ketik

## Halaman sesi (`/session?id=...`)

Membuka pi-web (`/`) langsung mengarah ke sesi terbaru Anda, jadi inilah pintasan yang Anda gunakan di mana saja.

### Penggulungan halaman (gaya vim)

Ini bekerja saat fokus **tidak** berada di elemen input, textarea, atau contenteditable.

| Pintasan | Aksi |
|----------|------|
| `j` | Gulir ke bawah 300px |
| `k` | Gulir ke atas 300px |
| `g g` | Gulir ke atas halaman |
| `G` (Shift+G) | Gulir ke bawah halaman |
| `I` (Shift+I) | Fokus ke textarea penulisan obrolan |
| `Escape` | Hilangkan fokus dari input aktif agar navigasi j/k berfungsi |

### Bilah sisi & navigasi

| Pintasan | Konteks | Aksi |
|----------|---------|------|
| `⌘B` / `Ctrl+B` | Tingkat halaman | Tampilkan/sembunyikan bilah sisi |
| `⌘K` / `Ctrl+K` | Tingkat halaman | Buka palet daftar sesi |
| `⌘T` / `Ctrl+T` | Tingkat halaman | Sesi baru |
| `⌘/` / `Ctrl+/` | Tingkat halaman | Tampilkan modal pintasan papan ketik |
| `⌘,` / `Ctrl+,` | Tingkat halaman | Buka pengaturan |
| `⌘⇧L` / `Ctrl+Shift+L` | Tingkat halaman | Beralih ke tema berikutnya (Dark → Light → Nord → Dracula → Custom) |
| `⌘⇧N` / `Ctrl+Shift+N` | Tingkat halaman | Tampilkan/sembunyikan bilah sisi kanan (catatan, anotasi, artefak) |

> `⌘K` dan `⌘T` juga merupakan pintasan peramban (fokus bilah alamat / tab baru). Peramban mungkin menangkapnya kecuali fokus berada di dalam input teks.

### Penulisan obrolan

| Pintasan | Konteks | Aksi |
|----------|---------|------|
| `Enter` | Textarea obrolan | Kirim pesan (mengarahkan respons saat ini jika pi masih bekerja) |
| `Shift+Enter` | Textarea obrolan | Sisipkan baris baru |
| `Shift+Tab` | Textarea obrolan | Beralih ke tingkat pemikiran berikutnya (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` / `Ctrl+L` | Textarea obrolan | Buka popup pemilih model (ketik untuk memfilter, Enter untuk memilih, fokus kembali ke textarea) |

### Popup perintah garis miring dan @mention

| Pintasan | Konteks | Aksi |
|----------|---------|------|
| `/` | Awal pesan | Buka palet templat prompt / skill |
| `@` | Di mana saja dalam pesan | Buka pelengkapan otomatis file dan folder |
| `ArrowUp` / `ArrowDown` | Popup terbuka | Navigasi daftar |
| `Enter` / `Tab` | Popup terbuka | Sisipkan item yang disorot |
| `Escape` | Popup terbuka | Tutup popup |

### Pesan dalam antrean

Ini bekerja saat panel antrean ditampilkan dan textarea obrolan kosong (atau fokus berada di luar input mana pun).

| Pintasan | Aksi |
|----------|------|
| `ArrowUp` / `ArrowDown` | Pindah antarpesan dalam antrean |
| `Enter` | Kirim pesan antrean yang disorot sekarang |
| `E` | Edit pesan antrean yang disorot |
| `Backspace` / `Delete` | Hapus pesan yang disorot |
| `Escape` | Tinggalkan antrean dan kembali ke textarea |

### Tombol visibilitas entri

| Pintasan | Konteks | Aksi |
|----------|---------|------|
| `t` | Saat fokus **tidak** di input/textarea | Tampilkan/sembunyikan pemikiran |
| `o` | Saat fokus **tidak** di input/textarea | Tampilkan/sembunyikan alat |
| `p` | Saat fokus **tidak** di input/textarea | Tampilkan/sembunyikan keluaran alat |

### Palet, menu & lembar

| Pintasan | Konteks | Aksi |
|----------|---------|------|
| `Escape` | Tingkat halaman | Tutup palet, menu, atau lembar yang terbuka; bersihkan pencarian kerangka |
| `⌘K` / `Ctrl+K` | Tingkat halaman | Buka palet daftar sesi |
| `ArrowUp` / `ArrowDown` | Palet daftar sesi | Navigasi hasil sesi |
| `Enter` | Palet daftar sesi | Buka sesi yang dipilih (atau yang pertama) |
| `ArrowUp` / `ArrowDown` | Popup pemilih model | Navigasi daftar model |
| `Enter` | Popup pemilih model | Pilih model yang disorot |
| `ArrowUp` / `ArrowDown` | Modal fork | Navigasi pesan |
| `Enter` | Modal fork | Fork dari pesan yang disorot |
| `Tab` | Lembar layar penuh | Siklus fokus di dalam lembar |
| `Escape` | Lembar layar penuh | Tutup lembar |
