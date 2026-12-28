# Semak kod ejen sebelum anda commit

pi-web menunjukkan apa yang berubah dalam projek sejak commit terakhir. Anda boleh mengulas pada baris kod, seperti dalam pull request, dan menghantar ulasan itu kepada pi.

[![Ulasan ditulis pada baris yang diubah, semakan dihantar kepada pi, dan pi membetulkan kod](../assets/media/review-poster-dark.webp)](../assets/media/review-dark.mp4)

## Semak perubahan

1. Buka menu sesi (**⋯**) dan pilih **Diff**.
2. Halakan penuding pada satu baris dan klik **+** di sebelahnya. Tulis ulasan anda dan simpan.
3. Apabila sudah selesai, pilih **Hantar semakan**. Semua ulasan kini berada dalam kotak mesej, disusun mengikut fail dan baris.
4. Tambah satu dua ayat jika mahu, kemudian hantar.

![Dua fail yang diubah dipaparkan sebelah-menyebelah, dengan ulasan pada baris 13](../assets/media/diff-dark.webp)

- **Berpisah** menunjukkan versi lama dan baharu sebelah-menyebelah. **Bersatu** menunjukkannya dalam satu lajur.
- Ulasan disimpan bersama sesi sehingga anda memadamkannya, jadi anda boleh menutup halaman dan menyambungnya kemudian.
- Paparan ini menunjukkan semua perubahan dalam folder yang belum di-commit, termasuk fail baharu dan perubahan yang anda buat sendiri. Perubahan yang sangat besar dipendekkan: paparan berhenti pada kira-kira 2 MB, dan fail baharu yang melebihi 256 KB hanya disenaraikan namanya.

Projek itu mestilah repositori git.

## Commit, push dan buka pull request

Bar di bawah kotak mesej menunjukkan branch, serta satu butang untuk langkah seterusnya:

| Keadaan | Butang |
|---|---|
| Di branch utama, ada perubahan | **Commit & push** |
| Di branch lain, belum ada pull request | **Cipta PR** |
| Ada pull request yang masih terbuka, dan ada perubahan baharu | **Commit & push**, dengan **Lihat PR** dan **Gabungkan PR** dalam menu di sebelahnya |
| Ada pull request yang masih terbuka, tiada perubahan baharu | **Lihat PR**, dengan **Gabungkan PR** dalam menu di sebelahnya |

**Commit & push**, **Cipta PR** dan **Gabungkan PR** menulis prompt ke dalam kotak mesej. Tiada apa-apa berlaku sehingga anda menghantarnya, jadi anda boleh membaca dan mengubahnya dahulu. Selepas itu pi akan melakukan kerjanya, menggunakan `git` dan `gh` yang ada pada komputer tersebut.

Klik ikon pensel di sebelah nama branch untuk menukar nama branch itu. Nama branch utama tidak boleh ditukar di sini.

pi-web mencari pull request menggunakan [GitHub CLI](https://cli.github.com). Pasang `gh` dan log masuk dengan `gh auth login`.

## Ulas sesuatu yang bukan kod

Untuk mengulas rancangan atau teks, pilih teks itu dalam sembang atau dalam tab **Artifak**, kemudian pilih **Anotasi**. [Lagi tentang anotasi](follow-work.md#write-things-down)
