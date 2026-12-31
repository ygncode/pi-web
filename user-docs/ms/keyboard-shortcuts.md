# Pintasan papan kekunci

`⌘/` atau `Ctrl+/` menunjukkan pintasan yang paling penting dalam pi-web sendiri. Dalam sesi pada skrin lebar, pintasan itu juga ada dalam menu sesi (**⋯**) di bawah **Pintasan papan kekunci**. Halaman ini menyenaraikan semuanya, dengan kekunci asalnya.

## Tukar pintasan

1. Buka **Tetapan → Pintasan papan kekunci**.
2. Pilih pintasan dan tekan kekunci baharu pada papan kekunci. `Escape` membatalkannya.

Kekunci baharu berfungsi serta-merta, dalam setiap pelayar yang menggunakan pi-web ini. Butang di sebelah pintasan yang telah ditukar mengembalikan kekunci asalnya. **Tetapkan semula semua pintasan** melakukannya untuk semua pintasan.

- Kebanyakan pintasan memerlukan `Ctrl` atau `⌘`, kerana pintasan itu juga berfungsi semasa anda menaip. Pintasan untuk menatal, menunjukkan dan menyembunyikan, serta tetingkap Diff menggunakan satu kekunci sahaja.
- Jika kekunci itu sudah digunakan, pi-web menyatakan tindakan yang menggunakannya. Untuk menukar ganti dua pintasan, berikan kekunci lain kepada salah satunya dahulu.
- Anda tidak boleh menggunakan `Alt`, kekunci anak panah atau kekunci fungsi, atau kekunci seperti yang digunakan untuk salin, tampal, buat asal, simpan, cari, muat semula dan zum.
- `g g`, `Enter`, `Escape` dan kekunci untuk [mesej dalam baris gilir](#queued-messages) tidak boleh ditukar.
- Sesetengah pelayar menyimpan kekunci seperti `Ctrl+T` untuk kegunaannya sendiri. Jika pintasan tidak melakukan apa-apa, pilih kekunci lain.

## Menatal halaman (gaya vim)

Pintasan ini berfungsi apabila fokus **tidak** berada dalam medan input, kawasan teks atau elemen contenteditable.

| Pintasan | Tindakan |
|----------|--------|
| `j` | Tatal ke bawah 300px |
| `k` | Tatal ke atas 300px |
| `g g` | Tatal ke bahagian atas halaman |
| `G` (Shift+G) | Tatal ke bahagian bawah halaman |
| `I` (Shift+I) | Fokus pada kawasan teks penulis mesej |
| `Escape` | Alihkan fokus daripada input aktif supaya navigasi j/k berfungsi |

## Bar sisi & navigasi

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Seluruh halaman | Tunjukkan atau sembunyikan bar sisi |
| `⌘K` / `Ctrl+K` | Seluruh halaman | Buka palet senarai sesi |
| `⌘T` / `Ctrl+T` | Seluruh halaman | Sesi baharu |
| `⌘P` / `Ctrl+P` | Seluruh halaman | Buka atau tutup dialog urus projek |
| `⌘/` / `Ctrl+/` | Seluruh halaman | Tunjukkan tetingkap pintasan papan kekunci |
| `⌘,` / `Ctrl+,` | Seluruh halaman | Buka tetapan |
| `⌘⇧L` / `Ctrl+Shift+L` | Seluruh halaman | Beralih ke tema seterusnya (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → tema anda sendiri) |
| `⌘⇧N` / `Ctrl+Shift+N` | Seluruh halaman | Tunjukkan atau sembunyikan bar sisi kanan (fail, papan conteng, anotasi, artifak) |
| `` Ctrl+` `` | Seluruh halaman | Tunjukkan atau sembunyikan [terminal](browser-terminal.md). Kekuncinya `Ctrl` pada macOS juga |

> Sesetengah pelayar menyimpan `⌘T` dan `⌘K` untuk kegunaannya sendiri.

## Penulis mesej

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `Enter` | Kawasan teks sembang | Hantar mesej (dimasukkan ke dalam baris gilir jika pi masih bekerja). Pada telefon atau tablet, kekunci ini memulakan baris baharu |
| `Ctrl+Enter` / `⌘Enter` | Kawasan teks sembang | Pandu respons semasa dengan mesej ini |
| `Shift+Enter` | Kawasan teks sembang | Masukkan baris baharu |
| `Shift+Tab` | Kawasan teks sembang | Beralih ke tahap pemikiran seterusnya (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` | Kawasan teks sembang | Buka tetingkap timbul pemilih model (taip untuk menapis, Enter untuk memilih, fokus kembali ke kawasan teks) |
| `Ctrl+L` | Kawasan teks sembang | Buka tetingkap timbul konteks dengan **Padatkan konteks** dipilih. `Enter` memadatkan konteks, `Escape` kembali ke kawasan teks |

> `Ctrl+L` menggunakan `Ctrl` pada macOS juga; `⌘L` kekal untuk bar alamat pelayar.

## Perintah slash, sebutan @ dan perintah shell

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `/` | Permulaan mesej | Buka palet templat prompt / kemahiran. `/compact` memadatkan konteks; teks selepasnya memberitahu pi perkara yang perlu dikekalkan dalam ringkasan. `/reload` memulakan semula pi untuk sesi ini |
| `@` | Di mana-mana dalam mesej | Buka autolengkap fail dan folder |
| `!` / `!!` | Permulaan mesej | [Jalankan perintah shell](chat.md#run-a-command-yourself). Dengan `!!`, pi tidak melihat outputnya |
| `ArrowUp` / `ArrowDown` | Tetingkap timbul dibuka | Bergerak dalam senarai |
| `Enter` / `Tab` | Tetingkap timbul dibuka | Masukkan item yang diserlahkan |
| `Escape` | Tetingkap timbul dibuka | Tutup tetingkap timbul |

## Mesej dalam baris gilir

Pintasan ini berfungsi semasa panel baris gilir dipaparkan dan kawasan teks sembang kosong (atau fokus berada di luar mana-mana input).

| Pintasan | Tindakan |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Bergerak antara mesej dalam baris gilir |
| `Enter` | Hantar mesej yang diserlahkan dalam baris gilir sekarang |
| `E` | Edit mesej yang diserlahkan dalam baris gilir |
| `Backspace` / `Delete` | Buang mesej yang diserlahkan |
| `Escape` | Keluar dari baris gilir dan kembali ke kawasan teks |

## Tunjukkan atau sembunyikan entri

Pintasan ini berfungsi apabila fokus **tidak** berada dalam input atau medan teks. `t`, `o` dan `p` hanya berfungsi semasa [paparan aktiviti](follow-work.md) dimatikan.

| Pintasan | Tindakan |
|----------|--------|
| `a` | Hidupkan atau matikan paparan aktiviti |
| `t` | Tunjukkan atau sembunyikan pemikiran |
| `o` | Tunjukkan atau sembunyikan alat |
| `p` | Tunjukkan atau sembunyikan output alat |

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
| `Escape` | Seluruh halaman | Tutup mana-mana palet, menu atau helaian yang dibuka; kosongkan carian rangka |
| `⌘K` / `Ctrl+K` | Seluruh halaman | Buka palet senarai sesi |
| `ArrowUp` / `ArrowDown` | Palet senarai sesi | Bergerak dalam hasil carian sesi |
| `Enter` | Palet senarai sesi | Buka sesi yang dipilih (atau yang pertama) |
| `⌘1` hingga `⌘9` / `Ctrl+1` hingga `Ctrl+9` | Palet senarai sesi | Beralih ke [mesin](machines.md) dengan nombor itu. Tahan `⌘` atau `Ctrl` untuk melihat nombornya |
| `⌘⇧K` / `Ctrl+Shift+K` | Palet senarai sesi | Tambah mesin, setelah anda menambah mesin pertama dalam Tetapan |
| `ArrowUp` / `ArrowDown` | Tetingkap timbul pemilih model | Bergerak dalam senarai model |
| `Enter` | Tetingkap timbul pemilih model | Pilih model yang diserlahkan |
| `ArrowUp` / `ArrowDown` | Tetingkap fork | Bergerak antara mesej |
| `Enter` | Tetingkap fork | Fork daripada mesej yang diserlahkan |
| `Tab` | Helaian skrin penuh | Alihkan fokus secara bergilir dalam helaian |
| `Escape` | Helaian skrin penuh | Tutup helaian |
