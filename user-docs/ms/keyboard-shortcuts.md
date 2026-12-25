# Pintasan Papan Kekunci

## Halaman sesi (`/session?id=...`)

Membuka pi-web (`/`) terus membawa anda ke sesi terkini, jadi pintasan ini boleh digunakan di mana-mana.

### Tatal halaman (gaya vim)

Pintasan ini berfungsi apabila fokus **bukan** pada elemen input, textarea atau contenteditable.

| Pintasan | Tindakan |
|----------|--------|
| `j` | Tatal ke bawah 300px |
| `k` | Tatal ke atas 300px |
| `g g` | Tatal ke bahagian atas halaman |
| `G` (Shift+G) | Tatal ke bahagian bawah halaman |
| `I` (Shift+I) | Fokuskan textarea penggubah sembang |
| `Escape` | Alih keluar fokus daripada input aktif supaya navigasi j/k berfungsi |

### Bar sisi & navigasi

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Peringkat halaman | Togol keterlihatan bar sisi |
| `⌘K` / `Ctrl+K` | Peringkat halaman | Buka palet senarai sesi |
| `⌘T` / `Ctrl+T` | Peringkat halaman | Sesi baharu |
| `⌘P` / `Ctrl+P` | Peringkat halaman | Buka atau tutup dialog urus projek |
| `⌘/` / `Ctrl+/` | Peringkat halaman | Paparkan modal pintasan papan kekunci |
| `⌘,` / `Ctrl+,` | Peringkat halaman | Buka tetapan |
| `⌘⇧L` / `Ctrl+Shift+L` | Peringkat halaman | Beralih ke tema seterusnya (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → tema anda sendiri) |
| `⌘⇧N` / `Ctrl+Shift+N` | Peringkat halaman | Togol bar sisi kanan (pad conteng, anotasi, artifak) |

> `⌘K` dan `⌘T` juga merupakan pintasan pelayar (fokus pada bar alamat / tab baharu). Pelayar mungkin memintasnya melainkan fokus berada dalam input teks.

### Penggubah sembang

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `Enter` | Textarea sembang | Hantar mesej (masukkan ke dalam baris gilir jika pi masih bekerja) |
| `Ctrl+Enter` / `⌘Enter` | Textarea sembang | Pandu respons semasa dengan mesej ini |
| `Shift+Enter` | Textarea sembang | Sisip baris baharu |
| `Shift+Tab` | Textarea sembang | Beralih ke tahap pemikiran seterusnya (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` | Textarea sembang | Buka pop timbul pemilih model (taip untuk menapis, Enter untuk memilih, fokus kembali ke textarea) |
| `Ctrl+L` | Textarea sembang | Buka pop timbul konteks dengan **Konteks padat** dipilih. `Enter` memadatkan konteks, `Escape` kembali ke textarea |

> `Ctrl+L` menggunakan `Ctrl` juga pada macOS; `⌘L` kekal sebagai pintasan bar alamat pelayar. Sebelum ciri pemadatan diperkenalkan, `Ctrl+L` ialah pintasan kedua untuk pemilih model.

### Pop timbul arahan slash dan @mention

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `/` | Permulaan mesej | Buka palet templat prompt / kemahiran. `/compact` memadatkan konteks; teks selepasnya memberitahu pi perkara yang perlu dikekalkan dalam ringkasan |
| `@` | Di mana-mana dalam mesej | Buka pelengkapan automatik fail dan folder |
| `ArrowUp` / `ArrowDown` | Pop timbul terbuka | Navigasi senarai |
| `Enter` / `Tab` | Pop timbul terbuka | Sisipkan item yang diserlahkan |
| `Escape` | Pop timbul terbuka | Tutup pop timbul |

### Mesej dalam baris gilir

Pintasan ini berfungsi apabila panel baris gilir dipaparkan dan textarea sembang kosong (atau fokus berada di luar sebarang input).

| Pintasan | Tindakan |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Beralih antara mesej dalam baris gilir |
| `Enter` | Hantar mesej dalam baris gilir yang diserlahkan sekarang |
| `E` | Edit mesej dalam baris gilir yang diserlahkan |
| `Backspace` / `Delete` | Buang mesej yang diserlahkan |
| `Escape` | Keluar dari baris gilir dan kembali ke textarea |

### Togol keterlihatan entri

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `t` | Apabila fokus **bukan** pada input/textarea | Togol keterlihatan pemikiran |
| `o` | Apabila fokus **bukan** pada input/textarea | Togol keterlihatan alat |
| `p` | Apabila fokus **bukan** pada input/textarea | Togol output alat |

### Palet, menu & helaian

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `Escape` | Peringkat halaman | Tutup mana-mana palet, menu atau helaian yang terbuka; kosongkan carian rangka |
| `⌘K` / `Ctrl+K` | Peringkat halaman | Buka palet senarai sesi |
| `ArrowUp` / `ArrowDown` | Palet senarai sesi | Navigasi hasil sesi |
| `Enter` | Palet senarai sesi | Buka sesi yang dipilih (atau sesi pertama) |
| `ArrowUp` / `ArrowDown` | Pop timbul pemilih model | Navigasi senarai model |
| `Enter` | Pop timbul pemilih model | Pilih model yang diserlahkan |
| `ArrowUp` / `ArrowDown` | Modal fork | Navigasi mesej |
| `Enter` | Modal fork | Fork daripada mesej yang diserlahkan |
| `Tab` | Helaian skrin penuh | Beralih fokus dalam helaian |
| `Escape` | Helaian skrin penuh | Tutup helaian |
