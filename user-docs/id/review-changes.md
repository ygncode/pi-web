# Tinjau kode agen sebelum Anda commit

pi-web menampilkan apa saja yang berubah di proyek sejak commit terakhir. Anda bisa mengomentari baris, seperti di pull request, lalu mengirim komentarnya ke pi.

[![Sebuah komentar ditulis pada baris yang berubah, tinjauan dikirim ke pi, dan pi memperbaiki kodenya](../assets/media/review-poster-dark.webp)](../assets/media/review-dark.mp4)

## Tinjau perubahan

1. Buka menu sesi (**⋯**) dan pilih **Diff**.
2. Arahkan kursor ke sebuah baris dan klik **+** di sampingnya. Tulis komentar Anda, lalu simpan.
3. Kalau sudah selesai, pilih **Kirim tinjauan**. Semua komentar kini ada di kotak pesan, diurutkan menurut file dan baris.
4. Tambahkan satu kalimat kalau mau, lalu kirim.

![Dua file yang berubah ditampilkan berdampingan, dengan komentar di baris 13](../assets/media/diff-dark.webp)

- **Terpisah** menampilkan versi lama dan baru secara berdampingan. **Terpadu** menampilkannya dalam satu kolom.
- Komentar disimpan bersama sesi sampai Anda menghapusnya, jadi Anda bisa menutup halaman dan melanjutkannya nanti.
- Tampilan ini memuat semua perubahan yang belum di-commit di folder tersebut, termasuk file baru dan perubahan yang Anda buat sendiri. Perubahan yang sangat besar dipotong: tampilan berhenti di sekitar 2 MB, dan file baru di atas 256 KB hanya disebut namanya.

Proyeknya harus berupa repositori git.

## Commit, push, dan buat pull request

Bilah di bawah kotak pesan menampilkan branch, serta satu tombol untuk langkah berikutnya:

| Situasi | Tombol |
|---|---|
| Di branch utama, ada perubahan | **Commit & push** |
| Di branch lain, belum ada pull request | **Buat PR** |
| Ada pull request terbuka, dan ada perubahan baru | **Commit & push**, dengan **Lihat PR** dan **Gabungkan PR** di menu di sampingnya |
| Ada pull request terbuka, tidak ada yang baru | **Lihat PR**, dengan **Gabungkan PR** di menu di sampingnya |

**Commit & push**, **Buat PR**, dan **Gabungkan PR** menuliskan prompt ke kotak pesan. Tidak ada yang terjadi sampai Anda mengirimnya, jadi Anda bisa membaca dan mengubahnya dulu. Setelah itu pi yang mengerjakannya, dengan `git` dan `gh` yang ada di komputer tersebut.

Klik ikon pensil di samping nama branch untuk mengganti nama branch. Nama branch utama tidak bisa diganti di sini.

pi-web mencari pull request dengan [GitHub CLI](https://cli.github.com). Instal `gh` dan masuk dengan `gh auth login`.

## Komentari sesuatu yang bukan kode

Untuk mengomentari rencana atau teks, pilih teksnya di chat atau di tab **Artefak**, lalu pilih **Anotasi**. [Selengkapnya tentang anotasi](follow-work.md#write-things-down)
