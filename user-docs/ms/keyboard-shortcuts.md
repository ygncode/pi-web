# Pintasan papan kekunci

`⌘/` atau `Ctrl+/` memaparkan pintasan paling penting dalam pi-web sendiri. Halaman ini menyenaraikan semuanya. Pintasan belum boleh diubah lagi; perkara itu sedang [dirancang](roadmap.md).

## Penatalan halaman (gaya Vim)

Ini berfungsi apabila fokus **tidak** berada dalam input, kawasan teks, atau elemen contenteditable.

| Pintasan | Tindakan |
|----------|----------|
| `j` | Tatal ke bawah 300px |
| `k` | Tatal ke atas 300px |
| `g g` | Tatal ke bahagian atas halaman |
| `G` (Shift+G) | Tatal ke bahagian bawah halaman |
| `I` (Shift+I) | Fokus pada kawasan teks penggubah sembang |
| `Escape` | Nyahfokus input aktif supaya navigasi j/k berfungsi |

## Bar sisi & navigasi

| Pintasan | Konteks | Tindakan |
|----------|---------|----------|
| `⌘B` / `Ctrl+B` | Tahap halaman | Togol keterlihatan bar sisi |
| `⌘K` / `Ctrl+K` | Tahap halaman | Buka palet senarai sesi |
| `⌘T` / `Ctrl+T` | Tahap halaman | Sesi baharu |
| `⌘P` / `Ctrl+P` | Tahap halaman | Buka atau tutup dialog urus projek |
| `⌘/` / `Ctrl+/` | Tahap halaman | Paparkan modal pintasan papan kekunci |
| `⌘,` / `Ctrl+,` | Tahap halaman | Buka tetapan |
| `⌘⇧L` / `Ctrl+Shift+L` | Tahap halaman | Tukar ke tema seterusnya (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → tema anda sendiri) |
| `⌘⇧N` / `Ctrl+Shift+N` | Tahap halaman | Togol bar sisi kanan (papan conteng, anotasi, artifak) |

> Sesetengah pelayar mengekalkan `⌘T` dan `⌘K` untuk kegunaannya sendiri.

## Penggubah sembang

| Pintasan | Konteks | Tindakan |
|----------|---------|----------|
| `Enter` | Kawasan teks sembang | Hantar mesej (masukkannya ke dalam baris gilir jika pi masih bekerja). Pada telefon atau tablet, ia memulakan baris baharu |
| `Ctrl+Enter` / `⌘Enter` | Kawasan teks sembang | Arahkan respons semasa dengan mesej ini |
| `Shift+Enter` | Kawasan teks sembang | Masukkan baris baharu |
| `Shift+Tab` | Kawasan teks sembang | Tukar ke tahap pemikiran seterusnya (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` | Kawasan teks sembang | Buka tetingkap timbul pemilih model (taip untuk menapis, Enter untuk memilih, fokus kembali ke kawasan teks) |
| `Ctrl+L` | Kawasan teks sembang | Buka tetingkap konteks dengan **Padatkan konteks** dipilih. `Enter` memadatkan konteks, `Escape` kembali ke kawasan teks |

> `Ctrl+L` juga menggunakan `Ctrl` pada macOS; `⌘L` kekal sebagai bar alamat pelayar.

## Tetingkap timbul perintah garis miring dan @sebutan

| Pintasan | Konteks | Tindakan |
|----------|---------|----------|
| `/` | Permulaan mesej | Buka palet templat prom / kemahiran. `/compact` memadatkan konteks; teks selepasnya memberitahu pi perkara yang perlu dikekalkan dalam ringkasan. `/reload` memulakan semula pi untuk sesi ini |
| `@` | Di mana-mana dalam mesej | Buka autolengkap fail dan folder |
| `ArrowUp` / `ArrowDown` | Tetingkap timbul dibuka | Navigasi senarai |
| `Enter` / `Tab` | Tetingkap timbul dibuka | Masukkan item yang diserlahkan |
| `Escape` | Tetingkap timbul dibuka | Tutup tetingkap timbul |

## Mesej dalam baris gilir

Ini berfungsi semasa panel baris gilir dipaparkan dan kawasan teks sembang kosong (atau fokus berada di luar mana-mana input).

| Pintasan | Tindakan |
|----------|----------|
| `ArrowUp` / `ArrowDown` | Bergerak antara mesej dalam baris gilir |
| `Enter` | Hantar mesej baris gilir yang diserlahkan sekarang |
| `E` | Edit mesej baris gilir yang diserlahkan |
| `Backspace` / `Delete` | Buang mesej yang diserlahkan |
| `Escape` | Keluar dari baris gilir dan kembali ke kawasan teks |

## Togol keterlihatan entri

Ini berfungsi apabila fokus **tidak** berada dalam input atau medan teks. `t`, `o` dan `p` hanya berfungsi semasa [paparan aktiviti](follow-work.md) dimatikan.

| Pintasan | Tindakan |
|----------|----------|
| `a` | Hidupkan atau matikan paparan aktiviti |
| `t` | Togol keterlihatan pemikiran |
| `o` | Togol keterlihatan alatan |
| `p` | Togol output alatan |

## Palet, menu & helaian

| Pintasan | Konteks | Tindakan |
|----------|---------|----------|
| `Escape` | Tahap halaman | Tutup mana-mana palet, menu atau helaian yang dibuka; kosongkan carian rangka |
| `⌘K` / `Ctrl+K` | Tahap halaman | Buka palet senarai sesi |
| `ArrowUp` / `ArrowDown` | Palet senarai sesi | Navigasi hasil sesi |
| `Enter` | Palet senarai sesi | Buka sesi yang dipilih (atau pertama) |
| `ArrowUp` / `ArrowDown` | Tetingkap timbul pemilih model | Navigasi senarai model |
| `Enter` | Tetingkap timbul pemilih model | Pilih model yang diserlahkan |
| `ArrowUp` / `ArrowDown` | Modal fork | Navigasi mesej |
| `Enter` | Modal fork | Fork daripada mesej yang diserlahkan |
| `Tab` | Helaian skrin penuh | Kitar fokus dalam helaian |
| `Escape` | Helaian skrin penuh | Tutup helaian |
