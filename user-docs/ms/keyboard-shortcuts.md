# Pintasan papan kekunci

`⌘/` atau `Ctrl+/` memaparkan pintasan yang paling penting dalam pi-web itu sendiri. Dalam sesi pada skrin lebar, pintasan ini juga ada dalam menu sesi (**⋯**) di bawah **Pintasan papan kekunci**. Halaman ini menyenaraikan semuanya, dengan kekunci asalnya.

## Tukar pintasan

1. Buka **Tetapan → Pintasan papan kekunci**.
2. Pilih satu pintasan dan tekan kekunci baharu pada papan kekunci. `Escape` membatalkan.

Kekunci baharu berfungsi serta-merta, dalam setiap pelayar yang menggunakan pi-web ini. Butang di sebelah pintasan yang telah ditukar mengembalikan kekunci asalnya. **Tetapkan semula semua pintasan** melakukannya untuk semua pintasan.

- Kebanyakan pintasan memerlukan `Ctrl` atau `⌘`, kerana pintasan itu juga berfungsi semasa anda menaip. Menatal, menunjukkan dan menyembunyikan, mengedit Papan conteng, serta tetingkap Diff menggunakan satu kekunci sahaja.
- Jika kekunci itu sudah digunakan, pi-web menamakan tindakan yang menggunakannya. Untuk menukar dua pintasan antara satu sama lain, berikan salah satu daripadanya kekunci lain dahulu.
- Anda tidak boleh menggunakan `Alt`, kekunci anak panah atau kekunci fungsi, atau kekunci seperti yang digunakan untuk salin, tampal, buat asal, simpan, cari, muat semula dan zum.
- `g g`, `Enter`, `Escape` dan kekunci untuk [mesej dalam Baris gilir](#queued-messages) tidak boleh ditukar.
- Sesetengah pelayar menyimpan kekunci seperti `Ctrl+T` untuk kegunaannya sendiri. Jika pintasan tidak melakukan apa-apa, pilih kekunci lain.

## Menatal halaman (gaya vim)

Pintasan ini berfungsi apabila fokus **tidak** berada dalam input, textarea atau elemen contenteditable.

| Pintasan | Tindakan |
|----------|--------|
| `j` | Tatal ke bawah 300px |
| `k` | Tatal ke atas 300px |
| `g g` | Tatal ke bahagian atas halaman |
| `G` (Shift+G) | Tatal ke bahagian bawah halaman |
| `I` (Shift+I) | Fokus pada textarea penulisan sembang |
| `Escape` | Keluarkan fokus daripada input aktif supaya navigasi j/k berfungsi |

## Bar sisi & navigasi

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Seluruh halaman | Tunjukkan atau sembunyikan bar sisi |
| `⌘K` / `Ctrl+K` | Seluruh halaman | Buka palet senarai sesi |
| `⌘T` / `Ctrl+T` | Seluruh halaman | Sesi Baharu |
| `⌘P` / `Ctrl+P` | Seluruh halaman | Buka atau tutup dialog urus projek |
| `⌘/` / `Ctrl+/` | Seluruh halaman | Tunjukkan tetingkap pintasan papan kekunci |
| `⌘,` / `Ctrl+,` | Seluruh halaman | Buka Tetapan |
| `⌘⇧L` / `Ctrl+Shift+L` | Seluruh halaman | Beralih ke Tema seterusnya (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → Tema anda sendiri) |
| `⌘⇧N` / `Ctrl+Shift+N` | Seluruh halaman | Tunjukkan atau sembunyikan bar sisi kanan (fail, Papan conteng, Anotasi, Artifak) |
| `` Ctrl+` `` | Seluruh halaman | Tunjukkan atau sembunyikan [terminal](browser-terminal.md). Pada macOS juga gunakan `Ctrl` |

> Sesetengah pelayar menyimpan `⌘T` dan `⌘K` untuk kegunaannya sendiri.

## Penulisan sembang

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `Enter` | Textarea sembang | Hantar mesej (dimasukkan ke Baris gilir jika pi masih bekerja). Pada telefon atau tablet, ia memulakan baris baharu |
| `Ctrl+Enter` / `⌘Enter` | Textarea sembang | Halakan respons semasa dengan mesej ini |
| `Shift+Enter` | Textarea sembang | Masukkan baris baharu |
| `Shift+Tab` | Textarea sembang | Beralih ke Tahap pemikiran seterusnya (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` | Textarea sembang | Buka pop timbul pemilih model (taip untuk menapis, Enter untuk memilih, fokus kembali ke textarea) |
| `Ctrl+L` | Textarea sembang | Buka popover konteks dengan **Padatkan konteks** dipilih. `Enter` memadatkan, `Escape` kembali ke textarea |

> `Ctrl+L` menggunakan `Ctrl` pada macOS juga; `⌘L` kekal untuk bar alamat pelayar.

## Arahan slash, @mentions dan arahan shell

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `/` | Permulaan mesej | Buka palet templat prompt / skill. `/compact` memadatkan konteks; teks selepasnya memberitahu pi apa yang perlu dikekalkan dalam ringkasan. `/reload` memulakan semula pi untuk sesi ini |
| `@` | Di mana-mana dalam mesej | Buka autolengkap fail dan folder |
| `!` / `!!` | Permulaan mesej | [Jalankan arahan shell](chat.md#run-a-command-yourself). Dengan `!!`, pi tidak melihat output |
| `ArrowUp` / `ArrowDown` | Pop timbul terbuka | Bergerak dalam senarai |
| `Enter` / `Tab` | Pop timbul terbuka | Masukkan item yang diserlahkan |
| `Escape` | Pop timbul terbuka | Tutup pop timbul |

## Mesej dalam Baris gilir

Pintasan ini berfungsi semasa panel Baris gilir dipaparkan dan textarea sembang kosong (atau fokus berada di luar sebarang input).

| Pintasan | Tindakan |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Bergerak antara mesej dalam Baris gilir |
| `Enter` | Hantar sekarang mesej yang diserlahkan dalam Baris gilir |
| `E` | Edit mesej yang diserlahkan dalam Baris gilir |
| `Backspace` / `Delete` | Buang mesej yang diserlahkan |
| `Escape` | Keluar dari Baris gilir dan kembali ke textarea |

## Tunjuk atau sembunyikan entri

Pintasan ini berfungsi apabila fokus **tidak** berada dalam input atau medan teks. `t`, `o` dan `p` hanya berfungsi semasa [Paparan aktiviti](follow-work.md) dimatikan.

| Pintasan | Tindakan |
|----------|--------|
| `a` | Hidupkan atau matikan Paparan aktiviti |
| `t` | Tunjukkan atau sembunyikan pemikiran |
| `o` | Tunjukkan atau sembunyikan alat |
| `p` | Tunjukkan atau sembunyikan output alat |

## Papan conteng

Pintasan ini berfungsi semasa fokus berada dalam [Papan conteng](follow-work.md#write-things-down), contohnya selepas anda mengklik di dalamnya.

| Pintasan | Tindakan |
|----------|--------|
| `i` | Dalam pratonton: edit teks, dengan kursor di tempat asalnya |
| `Escape` | Semasa anda mengedit: tunjukkan pratonton. Jika Papan conteng kosong, hanya keluar dari medan teks |

## Tetingkap Diff

Pintasan ini berfungsi dalam [Diff](review-changes.md) semasa anda tidak menaip.

| Pintasan | Tindakan |
|----------|--------|
| `n` / `p` | Perubahan seterusnya atau sebelumnya |
| `j` / `k` | Fail seterusnya atau sebelumnya |
| `s` | Tandakan fail sebagai sudah dilihat, atau belum dilihat |

## Palet, menu & helaian

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `Escape` | Seluruh halaman | Tutup mana-mana palet, menu atau helaian yang terbuka; kosongkan carian Rangka |
| `⌘K` / `Ctrl+K` | Seluruh halaman | Buka palet senarai sesi |
| `ArrowUp` / `ArrowDown` | Palet senarai sesi | Bergerak antara hasil sesi |
| `Enter` | Palet senarai sesi | Buka sesi yang dipilih (atau yang pertama) |
| `⌘1` hingga `⌘9` / `Ctrl+1` hingga `Ctrl+9` | Palet senarai sesi | Beralih ke [Mesin](machines.md) dengan nombor itu. Tahan `⌘` atau `Ctrl` untuk melihat nombor |
| `⌘⇧K` / `Ctrl+Shift+K` | Palet senarai sesi | Tambah Mesin, selepas anda menambah yang pertama dalam Tetapan |
| `ArrowUp` / `ArrowDown` | Pop timbul pemilih model | Bergerak dalam senarai model |
| `Enter` | Pop timbul pemilih model | Pilih model yang diserlahkan |
| `ArrowUp` / `ArrowDown` | Tetingkap Fork | Bergerak antara mesej |
| `Enter` | Tetingkap Fork | Fork daripada mesej yang diserlahkan |
| `Tab` | Helaian skrin penuh | Alihkan fokus secara berkitar dalam helaian |
| `Escape` | Helaian skrin penuh | Tutup helaian |
