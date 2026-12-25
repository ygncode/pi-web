# Pintasan Papan Kekunci

## Halaman sesi (`/session?id=...`)

Membuka pi-web (`/`) membawa anda terus ke sesi terkini, jadi inilah pintasan yang anda gunakan di mana-mana.

### Menatal halaman (gaya vim)

Pintasan ini berfungsi apabila fokus **tidak** berada dalam elemen input, textarea atau contenteditable.

| Pintasan | Tindakan |
|----------|--------|
| `j` | Tatal ke bawah 300px |
| `k` | Tatal ke atas 300px |
| `g g` | Tatal ke bahagian atas halaman |
| `G` (Shift+G) | Tatal ke bahagian bawah halaman |
| `I` (Shift+I) | Fokus pada textarea penggubah sembang |
| `Escape` | Alih fokus daripada input aktif supaya navigasi j/k berfungsi |

### Bar sisi & navigasi

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Peringkat halaman | Togol keterlihatan bar sisi |
| `⌘K` / `Ctrl+K` | Peringkat halaman | Buka palet senarai sesi |
| `⌘T` / `Ctrl+T` | Peringkat halaman | Sesi baharu |
| `⌘P` / `Ctrl+P` | Peringkat halaman | Buka atau tutup dialog urus projek |
| `⌘/` / `Ctrl+/` | Peringkat halaman | Tunjukkan modal pintasan papan kekunci |
| `⌘,` / `Ctrl+,` | Peringkat halaman | Buka tetapan |
| `⌘⇧L` / `Ctrl+Shift+L` | Peringkat halaman | Beralih ke tema seterusnya (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → tema anda sendiri) |
| `⌘⇧N` / `Ctrl+Shift+N` | Peringkat halaman | Togol bar sisi kanan (pad conteng, anotasi, artifak) |

> `⌘K` dan `⌘T` juga merupakan pintasan pelayar (fokus bar alamat / tab baharu). Pelayar mungkin memintasnya kecuali fokus berada dalam input teks.

### Penggubah sembang

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `Enter` | Textarea sembang | Hantar mesej (dimasukkan ke dalam giliran jika pi masih bekerja) |
| `Ctrl+Enter` / `⌘Enter` | Textarea sembang | Pandu respons semasa dengan mesej ini |
| `Shift+Enter` | Textarea sembang | Masukkan baris baharu |
| `Shift+Tab` | Textarea sembang | Beralih ke tahap pemikiran seterusnya (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` / `Ctrl+L` | Textarea sembang | Buka tetingkap timbul pemilih model (taip untuk menapis, Enter untuk memilih, fokus kembali ke textarea) |

### Tetingkap timbul arahan slash dan @mention

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `/` | Permulaan mesej | Buka palet templat prompt / kemahiran |
| `@` | Di mana-mana dalam mesej | Buka autolengkap fail dan folder |
| `ArrowUp` / `ArrowDown` | Tetingkap timbul terbuka | Navigasi senarai |
| `Enter` / `Tab` | Tetingkap timbul terbuka | Masukkan item yang diserlahkan |
| `Escape` | Tetingkap timbul terbuka | Tutup tetingkap timbul |

### Mesej dalam giliran

Pintasan ini berfungsi semasa panel giliran dipaparkan dan textarea sembang kosong (atau fokus berada di luar mana-mana input).

| Pintasan | Tindakan |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Bergerak antara mesej dalam giliran |
| `Enter` | Hantar mesej giliran yang diserlahkan sekarang |
| `E` | Edit mesej giliran yang diserlahkan |
| `Backspace` / `Delete` | Buang mesej yang diserlahkan |
| `Escape` | Keluar daripada giliran dan kembali ke textarea |

### Togol keterlihatan entri

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `t` | Apabila fokus **tidak** berada dalam input/textarea | Togol keterlihatan pemikiran |
| `o` | Apabila fokus **tidak** berada dalam input/textarea | Togol keterlihatan alat |
| `p` | Apabila fokus **tidak** berada dalam input/textarea | Togol output alat |

### Palet, menu & helaian

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `Escape` | Peringkat halaman | Tutup sebarang palet, menu atau helaian yang terbuka; kosongkan carian rangka |
| `⌘K` / `Ctrl+K` | Peringkat halaman | Buka palet senarai sesi |
| `ArrowUp` / `ArrowDown` | Palet senarai sesi | Navigasi hasil sesi |
| `Enter` | Palet senarai sesi | Buka sesi yang dipilih (atau yang pertama) |
| `ArrowUp` / `ArrowDown` | Tetingkap timbul pemilih model | Navigasi senarai model |
| `Enter` | Tetingkap timbul pemilih model | Pilih model yang diserlahkan |
| `ArrowUp` / `ArrowDown` | Modal fork | Navigasi mesej |
| `Enter` | Modal fork | Fork daripada mesej yang diserlahkan |
| `Tab` | Helaian skrin penuh | Kitar fokus dalam helaian |
| `Escape` | Helaian skrin penuh | Tutup helaian |
