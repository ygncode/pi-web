# Pintasan Papan Kekunci

## Halaman sesi (`/session?id=...`)

Membuka pi-web (`/`) terus membawa anda ke sesi terkini anda, jadi ini ialah pintasan yang anda guna di semua tempat.

### Penatalan halaman (gaya vim)

Ini berfungsi apabila fokus **bukan** dalam elemen input, textarea, atau contenteditable.

| Pintasan | Tindakan |
|----------|--------|
| `j` | Tatal ke bawah 300px |
| `k` | Tatal ke atas 300px |
| `g g` | Tatal ke bahagian atas halaman |
| `G` (Shift+G) | Tatal ke bahagian bawah halaman |
| `I` (Shift+I) | Fokuskan textarea penyusun chat |
| `Escape` | Buang fokus daripada input aktif supaya navigasi j/k berfungsi |

### Bar sisi & navigasi

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Peringkat halaman | Togol keterlihatan bar sisi |
| `⌘K` / `Ctrl+K` | Peringkat halaman | Buka palet senarai sesi |
| `⌘T` / `Ctrl+T` | Peringkat halaman | Sesi baharu |
| `⌘/` / `Ctrl+/` | Peringkat halaman | Tunjukkan modal pintasan papan kekunci |
| `⌘,` / `Ctrl+,` | Peringkat halaman | Buka tetapan |
| `⌘⇧L` / `Ctrl+Shift+L` | Peringkat halaman | Kitar ke tema seterusnya (Dark → Light → Nord → Dracula → Custom) |
| `⌘⇧N` / `Ctrl+Shift+N` | Peringkat halaman | Togol bar sisi kanan (pad nota, anotasi, artifak) |

> `⌘K` dan `⌘T` juga ialah pintasan pelayar (fokus bar alamat / tab baharu). Pelayar mungkin memintasnya melainkan fokus berada dalam input teks.

### Penyusun chat

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `Enter` | Textarea chat | Hantar mesej (mengemudi respons semasa jika pi masih bekerja) |
| `Shift+Enter` | Textarea chat | Masukkan baris baharu |
| `Shift+Tab` | Textarea chat | Kitar ke tahap pemikiran seterusnya (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` / `Ctrl+L` | Textarea chat | Buka popup pemilih model (taip untuk menapis, Enter untuk memilih, fokus kembali ke textarea) |

### Popup slash-command dan @mention

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `/` | Permulaan mesej | Buka palet templat gesaan / kemahiran |
| `@` | Di mana-mana dalam mesej | Buka autolengkap fail dan folder |
| `ArrowUp` / `ArrowDown` | Popup terbuka | Navigasi senarai |
| `Enter` / `Tab` | Popup terbuka | Masukkan item yang diserlahkan |
| `Escape` | Popup terbuka | Tutup popup |

### Mesej dalam baris gilir

Ini berfungsi semasa panel giliran dipaparkan dan textarea chat kosong (atau fokus berada di luar mana-mana input).

| Pintasan | Tindakan |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Bergerak antara mesej dalam giliran |
| `Enter` | Hantar mesej giliran yang diserlahkan sekarang |
| `E` | Sunting mesej giliran yang diserlahkan |
| `Backspace` / `Delete` | Buang mesej yang diserlahkan |
| `Escape` | Tinggalkan giliran dan kembali ke textarea |

### Togol keterlihatan entri

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `t` | Apabila fokus **bukan** dalam input/textarea | Togol keterlihatan pemikiran |
| `o` | Apabila fokus **bukan** dalam input/textarea | Togol keterlihatan alat |
| `p` | Apabila fokus **bukan** dalam input/textarea | Togol output alat |

### Palet, menu & helaian

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `Escape` | Peringkat halaman | Tutup mana-mana palet, menu, atau helaian yang terbuka; kosongkan carian garis luar |
| `⌘K` / `Ctrl+K` | Peringkat halaman | Buka palet senarai sesi |
| `ArrowUp` / `ArrowDown` | Palet senarai sesi | Navigasi hasil sesi |
| `Enter` | Palet senarai sesi | Buka sesi yang dipilih (atau pertama) |
| `ArrowUp` / `ArrowDown` | Popup pemilih model | Navigasi senarai model |
| `Enter` | Popup pemilih model | Pilih model yang diserlahkan |
| `ArrowUp` / `ArrowDown` | Modal cabang | Navigasi mesej |
| `Enter` | Modal cabang | Cabang daripada mesej yang diserlahkan |
| `Tab` | Helaian skrin penuh | Kitar fokus dalam helaian |
| `Escape` | Helaian skrin penuh | Tutup helaian |
