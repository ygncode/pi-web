# Pintasan keyboard

`⌘/` atau `Ctrl+/` menampilkan pintasan terpenting langsung di pi-web. Dalam sesi di layar lebar, pintasan itu juga ada di menu sesi (**⋯**) di bagian **Pintasan keyboard**. Halaman ini memuat semuanya, dengan tombol bawaannya.

## Mengubah pintasan

1. Buka **Pengaturan → Pintasan keyboard**.
2. Pilih pintasan, lalu tekan tombol baru di keyboard. `Escape` untuk membatalkan.

Tombol baru langsung berlaku, di setiap browser yang memakai pi-web ini. Tombol di samping pintasan yang sudah diubah akan mengembalikan tombol bawaannya. **Atur ulang semua pintasan** melakukannya untuk semua pintasan.

- Sebagian besar pintasan memerlukan `Ctrl` atau `⌘`, karena pintasan tersebut juga berfungsi saat Anda mengetik. Menggulir, menampilkan dan menyembunyikan, mengedit papan coret, dan jendela Diff cukup memakai satu tombol.
- Jika tombolnya sudah dipakai, pi-web menyebutkan tindakan yang memakainya. Untuk menukar dua pintasan, beri dulu salah satunya tombol lain.
- Anda tidak bisa memakai `Alt`, tombol panah atau tombol fungsi, atau tombol seperti untuk salin, tempel, urungkan, simpan, cari, muat ulang, dan zoom.
- `g g`, `Enter`, `Escape`, dan tombol untuk [pesan dalam antrean](#queued-messages) tidak bisa diubah.
- Beberapa browser memakai sendiri tombol seperti `Ctrl+T`. Jika suatu pintasan tidak melakukan apa-apa, pilih tombol lain.

## Menggulir halaman (gaya vim)

Pintasan ini berfungsi saat fokus **tidak** berada di input, textarea, atau elemen contenteditable.

| Pintasan | Tindakan |
|----------|--------|
| `j` | Gulir ke bawah 300px |
| `k` | Gulir ke atas 300px |
| `g g` | Gulir ke bagian paling atas halaman |
| `G` (Shift+G) | Gulir ke bagian paling bawah halaman |
| `I` (Shift+I) | Fokus ke textarea penulisan pesan |
| `Escape` | Lepas fokus dari input aktif agar navigasi j/k berfungsi |

## Sidebar & navigasi

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `⌘B` / `Ctrl+B` | Seluruh halaman | Tampilkan atau sembunyikan sidebar |
| `⌘K` / `Ctrl+K` | Seluruh halaman | Buka palet daftar sesi |
| `⌘T` / `Ctrl+T` | Seluruh halaman | Sesi baru |
| `⌘P` / `Ctrl+P` | Seluruh halaman | Buka atau tutup dialog kelola proyek |
| `⌘/` / `Ctrl+/` | Seluruh halaman | Tampilkan jendela pintasan keyboard |
| `⌘,` / `Ctrl+,` | Seluruh halaman | Buka pengaturan |
| `⌘⇧L` / `Ctrl+Shift+L` | Seluruh halaman | Ganti ke tema berikutnya (Dark → Light → Nord → Dracula → Christmas 2026 → New Year 2027 → Custom → tema buatan Anda) |
| `⌘⇧N` / `Ctrl+Shift+N` | Seluruh halaman | Tampilkan atau sembunyikan sidebar kanan (file, papan coret, anotasi, artefak) |
| `` Ctrl+` `` | Seluruh halaman | Tampilkan atau sembunyikan [terminal](browser-terminal.md). Di macOS juga memakai `Ctrl` |

> Beberapa browser memakai sendiri `⌘T` dan `⌘K`.

## Penulisan pesan

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `Enter` | Textarea chat | Kirim pesan (masuk antrean jika pi masih bekerja). Di ponsel atau tablet, tombol ini membuat baris baru |
| `Ctrl+Enter` / `⌘Enter` | Textarea chat | Arahkan respons yang sedang berjalan dengan pesan ini |
| `Shift+Enter` | Textarea chat | Sisipkan baris baru |
| `Shift+Tab` | Textarea chat | Ganti ke tingkat berpikir berikutnya (`off` → `minimal` → … → `xhigh` → `off`) |
| `Ctrl+I` | Textarea chat | Buka popup pemilih model (ketik untuk menyaring, Enter untuk memilih, fokus kembali ke textarea) |
| `Ctrl+L` | Textarea chat | Buka popover konteks dengan **Padatkan konteks** sudah terpilih. `Enter` memadatkan, `Escape` kembali ke textarea |

> `Ctrl+L` juga memakai `Ctrl` di macOS; `⌘L` tetap untuk bilah alamat browser.

## Perintah slash, @mention, dan perintah shell

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `/` | Awal pesan | Buka palet template prompt / skill. `/compact` memadatkan konteks; teks setelahnya memberi tahu pi apa yang harus dipertahankan dalam ringkasan. `/reload` memulai ulang pi untuk sesi ini |
| `@` | Di mana saja dalam pesan | Buka pelengkapan otomatis file dan folder |
| `!` / `!!` | Awal pesan | [Jalankan perintah shell](chat.md#run-a-command-yourself). Dengan `!!`, pi tidak melihat outputnya |
| `ArrowUp` / `ArrowDown` | Popup terbuka | Berpindah di dalam daftar |
| `Enter` / `Tab` | Popup terbuka | Sisipkan item yang disorot |
| `Escape` | Popup terbuka | Tutup popup |

## Pesan dalam antrean

Pintasan ini berfungsi saat panel antrean tampil dan textarea chat kosong (atau fokus berada di luar input mana pun).

| Pintasan | Tindakan |
|----------|--------|
| `ArrowUp` / `ArrowDown` | Berpindah antarpesan dalam antrean |
| `Enter` | Kirim sekarang pesan antrean yang disorot |
| `E` | Edit pesan antrean yang disorot |
| `Backspace` / `Delete` | Hapus pesan yang disorot |
| `Escape` | Keluar dari antrean dan kembali ke textarea |

## Menampilkan dan menyembunyikan entri

Pintasan ini berfungsi saat fokus **tidak** berada di input atau kolom teks. `t`, `o`, dan `p` hanya berfungsi saat [tampilan aktivitas](follow-work.md) nonaktif.

| Pintasan | Tindakan |
|----------|--------|
| `a` | Aktifkan atau nonaktifkan tampilan aktivitas |
| `t` | Tampilkan atau sembunyikan proses berpikir |
| `o` | Tampilkan atau sembunyikan tool |
| `p` | Tampilkan atau sembunyikan output tool |

## Papan coret

Pintasan ini berfungsi saat fokus berada di [papan coret](follow-work.md#write-things-down), misalnya setelah Anda mengkliknya.

| Pintasan | Tindakan |
|----------|--------|
| `i` | Di pratinjau: edit teks, dengan kursor di posisi sebelumnya |
| `Escape` | Saat mengedit: tampilkan pratinjau. Jika papan coret kosong, hanya keluar dari kolom teks |

## Jendela Diff

Pintasan ini berfungsi di [Diff](review-changes.md) saat Anda tidak sedang mengetik.

| Pintasan | Tindakan |
|----------|--------|
| `n` / `p` | Perubahan berikutnya atau sebelumnya |
| `j` / `k` | File berikutnya atau sebelumnya |
| `s` | Tandai file sudah dilihat, atau belum dilihat |

## Palet, menu & sheet

| Pintasan | Konteks | Tindakan |
|----------|---------|--------|
| `Escape` | Seluruh halaman | Tutup palet, menu, atau sheet yang terbuka; kosongkan pencarian garis besar |
| `⌘K` / `Ctrl+K` | Seluruh halaman | Buka palet daftar sesi |
| `ArrowUp` / `ArrowDown` | Palet daftar sesi | Berpindah di hasil sesi |
| `Enter` | Palet daftar sesi | Buka sesi yang dipilih (atau yang pertama) |
| `⌘1` sampai `⌘9` / `Ctrl+1` sampai `Ctrl+9` | Palet daftar sesi | Pindah ke [mesin](machines.md) dengan nomor tersebut. Tahan `⌘` atau `Ctrl` untuk melihat nomornya |
| `⌘⇧K` / `Ctrl+Shift+K` | Palet daftar sesi | Tambahkan mesin, setelah Anda menambahkan mesin pertama di Pengaturan |
| `ArrowUp` / `ArrowDown` | Popup pemilih model | Berpindah di daftar model |
| `Enter` | Popup pemilih model | Pilih model yang disorot |
| `ArrowUp` / `ArrowDown` | Jendela fork | Berpindah antarpesan |
| `Enter` | Jendela fork | Fork dari pesan yang disorot |
| `Tab` | Sheet layar penuh | Pindahkan fokus secara bergiliran di dalam sheet |
| `Escape` | Sheet layar penuh | Tutup sheet |
