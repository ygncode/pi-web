# Pintasan keyboard

`⌘/` atau `Ctrl+/` menampilkan pintasan terpenting di pi-web itu sendiri. Dalam sesi di layar lebar, pintasan itu juga ada di menu sesi (**⋯**) pada **Pintasan keyboard**. Halaman ini memuat semuanya, dengan tombol bawaannya.

## Mengubah pintasan

1. Buka **Pengaturan → Pintasan keyboard**.
2. Pilih pintasan, lalu tekan tombol baru di keyboard. `Escape` membatalkan.

Tombol baru langsung berlaku di setiap browser yang memakai pi-web ini. Tombol di samping pintasan yang sudah diubah mengembalikannya ke tombol bawaan. **Atur ulang semua pintasan** melakukannya untuk semua pintasan.

- Sebagian besar pintasan memerlukan `Ctrl` atau `⌘`, karena juga berfungsi saat Anda mengetik. Pintasan untuk menggulir, untuk menampilkan dan menyembunyikan, serta untuk jendela Diff cukup memakai satu tombol.
- Jika tombol itu sudah dipakai, pi-web menyebutkan tindakan yang memakainya. Untuk menukar dua pintasan, beri dulu salah satunya tombol lain.
- Anda tidak dapat memakai `Alt`, tombol panah, atau tombol fungsi, begitu juga tombol seperti untuk menyalin, menempel, mengurungkan, menyimpan, mencari, memuat ulang, dan zoom.
- `g g`, `Enter`, `Escape`, dan tombol untuk [pesan dalam antrean](#queued-messages) tidak dapat diubah.
- Beberapa browser memakai sendiri tombol seperti `Ctrl+T`. Jika sebuah pintasan tidak berfungsi, pilih tombol lain.

## Menggulir halaman (gaya Vim)

Pintasan ini berfungsi saat fokus **tidak** berada di input, textarea, atau elemen contenteditable.

| Pintasan | Tindakan |
|----------|--------|
| `j` | Gulir ke bawah 300px |
| `k` | Gulir ke atas 300px |
| `g g` | Gulir ke bagian paling atas halaman |
| `G` (Shift+G) | Gulir ke bagian paling bawah halaman |
| `I` (Shift+I) | Pindahkan fokus ke textarea penulisan pesan |
| `Escape` | Lepaskan fokus dari input yang aktif agar navigasi j/k berfungsi |

## Bilah sisi & navigasi

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Seluruh halaman | Tampilkan atau sembunyikan bilah sisi |
| `⌘K` / `Ctrl+K` | Seluruh halaman | Buka palet daftar sesi |
| `⌘T` / `Ctrl+T` | Seluruh halaman | Sesi baru |
| `⌘P` / `Ctrl+P` | Seluruh halaman | Buka atau tutup dialog kelola proyek |
| `⌘/` / `Ctrl+/` | Seluruh halaman | Tampilkan jendela pintasan keyboard |
| `⌘,` / `Ctrl+,` | Seluruh halaman | Buka pengaturan |
| `⌘⇧L` / `Ctrl+Shift+L` | Seluruh halaman | Beralih ke tema berikutnya (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → tema Anda sendiri) |
| `⌘⇧N` / `Ctrl+Shift+N` | Seluruh halaman | Tampilkan atau sembunyikan bilah sisi kanan (file, papan coret, anotasi, artefak) |
| `` Ctrl+` `` | Seluruh halaman | Tampilkan atau sembunyikan [terminal](browser-terminal.md). Di macOS pun tombolnya `Ctrl` |

> Beberapa browser memakai sendiri `⌘T` dan `⌘K`.

## Penulisan pesan

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `Enter` | Textarea obrolan | Kirim pesan (masuk antrean jika pi masih bekerja). Di ponsel atau tablet, tombol ini membuat baris baru |
| `Ctrl+Enter` / `⌘Enter` | Textarea obrolan | Arahkan respons yang sedang berjalan dengan pesan ini |
| `Shift+Enter` | Textarea obrolan | Sisipkan baris baru |
| `Shift+Tab` | Textarea obrolan | Beralih ke tingkat berpikir berikutnya (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` | Textarea obrolan | Buka popup pemilih model (ketik untuk menyaring, Enter untuk memilih, fokus kembali ke textarea) |
| `Ctrl+L` | Textarea obrolan | Buka popover konteks dengan **Padatkan konteks** terpilih. `Enter` memadatkan, `Escape` kembali ke textarea |

> `Ctrl+L` tetap memakai `Ctrl` di macOS; `⌘L` tetap untuk bilah alamat browser.

## Perintah garis miring, @mention, dan perintah shell

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `/` | Awal pesan | Buka palet templat prompt / skill. `/compact` memadatkan konteks; teks setelahnya memberi tahu pi apa yang harus dipertahankan dalam ringkasan. `/reload` memulai ulang pi untuk sesi ini |
| `@` | Di mana saja dalam pesan | Buka pelengkapan otomatis file dan folder |
| `!` / `!!` | Awal pesan | [Jalankan perintah shell](chat.md#run-a-command-yourself). Dengan `!!`, pi tidak melihat outputnya |
| `ArrowUp` / `ArrowDown` | Popup terbuka | Telusuri daftar |
| `Enter` / `Tab` | Popup terbuka | Sisipkan item yang disorot |
| `Escape` | Popup terbuka | Tutup popup |

## Pesan dalam antrean

Pintasan ini berfungsi saat panel antrean tampil dan textarea obrolan kosong (atau fokus berada di luar input apa pun).

| Pintasan | Tindakan |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Berpindah antarpesan dalam antrean |
| `Enter` | Kirim sekarang pesan antrean yang disorot |
| `E` | Edit pesan antrean yang disorot |
| `Backspace` / `Delete` | Hapus pesan yang disorot |
| `Escape` | Keluar dari antrean dan kembali ke textarea |

## Menampilkan dan menyembunyikan entri

Pintasan ini berfungsi saat fokus **tidak** berada di input atau kolom teks. `t`, `o`, dan `p` hanya berfungsi selama [tampilan aktivitas](follow-work.md) nonaktif.

| Pintasan | Tindakan |
|----------|--------|
| `a` | Aktifkan atau nonaktifkan tampilan aktivitas |
| `t` | Tampilkan atau sembunyikan proses berpikir |
| `o` | Tampilkan atau sembunyikan alat |
| `p` | Tampilkan atau sembunyikan output alat |

## Jendela Diff

Pintasan ini berfungsi di [Diff](review-changes.md) saat Anda tidak sedang mengetik.

| Pintasan | Tindakan |
|----------|--------|
| `n` / `p` | Perubahan berikutnya atau sebelumnya |
| `j` / `k` | File berikutnya atau sebelumnya |
| `s` | Tandai file sebagai sudah dilihat atau belum dilihat |

## Palet, menu & sheet

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `Escape` | Seluruh halaman | Tutup palet, menu, atau sheet yang terbuka; kosongkan pencarian garis besar |
| `⌘K` / `Ctrl+K` | Seluruh halaman | Buka palet daftar sesi |
| `ArrowUp` / `ArrowDown` | Palet daftar sesi | Telusuri hasil sesi |
| `Enter` | Palet daftar sesi | Buka sesi yang dipilih (atau yang pertama) |
| `⌘1` sampai `⌘9` / `Ctrl+1` sampai `Ctrl+9` | Palet daftar sesi | Beralih ke [mesin](machines.md) dengan nomor itu. Tahan `⌘` atau `Ctrl` untuk melihat nomornya |
| `⌘⇧K` / `Ctrl+Shift+K` | Palet daftar sesi | Tambahkan mesin, setelah Anda menambahkan mesin pertama di Pengaturan |
| `ArrowUp` / `ArrowDown` | Popup pemilih model | Telusuri daftar model |
| `Enter` | Popup pemilih model | Pilih model yang disorot |
| `ArrowUp` / `ArrowDown` | Jendela fork | Telusuri pesan |
| `Enter` | Jendela fork | Buat fork dari pesan yang disorot |
| `Tab` | Sheet layar penuh | Pindahkan fokus secara berputar di dalam sheet |
| `Escape` | Sheet layar penuh | Tutup sheet |
