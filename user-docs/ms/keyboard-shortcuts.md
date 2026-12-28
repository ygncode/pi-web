# Pintasan papan kekunci

`⌘/` atau `Ctrl+/` memaparkan pintasan paling penting dalam pi-web itu sendiri. Halaman ini menyenaraikan kesemuanya. Pintasan ini belum boleh diubah, tetapi perkara itu sudah [dirancang](roadmap.md).

## Menatal halaman (gaya Vim)

Pintasan ini berfungsi apabila fokus **tidak** berada dalam elemen input, textarea atau contenteditable.

| Pintasan | Tindakan |
|----------|--------|
| `j` | Tatal ke bawah 300px |
| `k` | Tatal ke atas 300px |
| `g g` | Tatal ke bahagian atas halaman |
| `G` (Shift+G) | Tatal ke bahagian bawah halaman |
| `I` (Shift+I) | Fokus pada kotak teks penulis mesej sembang |
| `Escape` | Keluarkan fokus daripada input aktif supaya navigasi j/k berfungsi |

## Bar sisi & navigasi

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Peringkat halaman | Tunjukkan atau sembunyikan bar sisi |
| `⌘K` / `Ctrl+K` | Peringkat halaman | Buka palet senarai sesi |
| `⌘T` / `Ctrl+T` | Peringkat halaman | Sesi baharu |
| `⌘P` / `Ctrl+P` | Peringkat halaman | Buka atau tutup dialog pengurusan projek |
| `⌘/` / `Ctrl+/` | Peringkat halaman | Paparkan tetingkap pintasan papan kekunci |
| `⌘,` / `Ctrl+,` | Peringkat halaman | Buka tetapan |
| `⌘⇧L` / `Ctrl+Shift+L` | Peringkat halaman | Tukar ke tema seterusnya (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → tema anda sendiri) |
| `⌘⇧N` / `Ctrl+Shift+N` | Peringkat halaman | Tunjukkan atau sembunyikan bar sisi kanan (papan conteng, anotasi, artifak) |

> Sesetengah pelayar menggunakan `⌘T` dan `⌘K` untuk kegunaannya sendiri.

## Penulis mesej sembang

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `Enter` | Kotak teks sembang | Hantar mesej (dimasukkan ke baris gilir jika pi masih bekerja). Pada telefon atau tablet, ia memulakan baris baharu |
| `Ctrl+Enter` / `⌘Enter` | Kotak teks sembang | Halakan respons semasa dengan mesej ini |
| `Shift+Enter` | Kotak teks sembang | Masukkan baris baharu |
| `Shift+Tab` | Kotak teks sembang | Tukar ke tahap pemikiran seterusnya (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` | Kotak teks sembang | Buka tetingkap timbul pemilih model (taip untuk menapis, Enter untuk memilih, fokus kembali ke kotak teks) |
| `Ctrl+L` | Kotak teks sembang | Buka popover konteks dengan **Padatkan konteks** sudah dipilih. `Enter` memadatkan, `Escape` kembali ke kotak teks |

> Di macOS pun gunakan `Ctrl` untuk `Ctrl+L`; `⌘L` kekal untuk bar alamat pelayar.

## Tetingkap timbul arahan garis miring dan @mention

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `/` | Permulaan mesej | Buka palet templat prompt / skill. `/compact` memadatkan konteks; teks selepasnya memberitahu pi apa yang perlu dikekalkan dalam ringkasan |
| `@` | Di mana-mana dalam mesej | Buka autolengkap fail dan folder |
| `ArrowUp` / `ArrowDown` | Tetingkap timbul terbuka | Bergerak dalam senarai |
| `Enter` / `Tab` | Tetingkap timbul terbuka | Masukkan item yang diserlahkan |
| `Escape` | Tetingkap timbul terbuka | Tutup tetingkap timbul |

## Mesej dalam baris gilir

Pintasan ini berfungsi apabila panel baris gilir dipaparkan dan kotak teks sembang kosong (atau fokus berada di luar sebarang input).

| Pintasan | Tindakan |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Bergerak antara mesej dalam baris gilir |
| `Enter` | Hantar mesej yang diserlahkan sekarang |
| `E` | Edit mesej yang diserlahkan |
| `Backspace` / `Delete` | Buang mesej yang diserlahkan |
| `Escape` | Tinggalkan baris gilir dan kembali ke kotak teks |

## Menunjukkan atau menyembunyikan entri

Pintasan ini berfungsi apabila fokus **tidak** berada dalam input atau medan teks. `t`, `o` dan `p` hanya berfungsi semasa [paparan aktiviti](follow-work.md) dimatikan.

| Pintasan | Tindakan |
|----------|--------|
| `a` | Hidupkan atau matikan paparan aktiviti |
| `t` | Tunjukkan atau sembunyikan pemikiran |
| `o` | Tunjukkan atau sembunyikan alat |
| `p` | Tunjukkan atau sembunyikan output alat |

## Palet, menu & helaian

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `Escape` | Peringkat halaman | Tutup mana-mana palet, menu atau helaian yang terbuka; kosongkan carian rangka |
| `⌘K` / `Ctrl+K` | Peringkat halaman | Buka palet senarai sesi |
| `ArrowUp` / `ArrowDown` | Palet senarai sesi | Bergerak dalam hasil sesi |
| `Enter` | Palet senarai sesi | Buka sesi yang dipilih (atau yang pertama) |
| `ArrowUp` / `ArrowDown` | Tetingkap timbul pemilih model | Bergerak dalam senarai model |
| `Enter` | Tetingkap timbul pemilih model | Pilih model yang diserlahkan |
| `ArrowUp` / `ArrowDown` | Tetingkap fork | Bergerak antara mesej |
| `Enter` | Tetingkap fork | Fork daripada mesej yang diserlahkan |
| `Tab` | Helaian skrin penuh | Pindahkan fokus secara berpusing dalam helaian |
| `Escape` | Helaian skrin penuh | Tutup helaian |
