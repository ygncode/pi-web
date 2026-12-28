# Semak kod ejen sebelum anda commit

pi-web menunjukkan apa yang berubah dalam projek sejak commit terakhir. Anda boleh mengulas pada baris, seperti dalam pull request, dan menghantar ulasan itu kepada pi.

[![Ulasan ditulis pada baris yang berubah, semakan dihantar kepada pi, dan pi membaiki kod](../assets/media/review-poster-dark.webp)](../assets/media/review-dark.mp4)

## Semak perubahan

1. Buka menu sesi (**⋯**) dan pilih **Diff**.
2. Halakan penuding pada satu baris dan klik **+** di sebelahnya. Tulis ulasan anda dan simpan.
3. Apabila anda selesai, pilih **Hantar semakan**. Semua ulasan kini berada dalam kotak mesej, disusun mengikut fail dan baris.
4. Tambah satu ayat jika anda mahu, dan hantar.

![Dua fail yang berubah dipaparkan bersebelahan, dengan ulasan pada baris 13](../assets/media/diff-dark.webp)

- **Berpisah** menunjukkan versi lama dan baharu bersebelahan. **Bersatu** menunjukkannya dalam satu lajur.
- Ulasan disimpan bersama sesi sehingga anda memadamnya, jadi anda boleh menutup halaman itu dan sambung kemudian.
- Paparan ini menunjukkan setiap perubahan dalam folder yang belum di-commit, termasuk fail baharu dan perubahan yang anda buat sendiri. Perubahan yang sangat besar dipendekkan: paparan berhenti pada kira-kira 2 MB, dan fail baharu yang melebihi 256 KB hanya disebut namanya.

Projek itu mestilah repositori git.

## Commit, push dan buka pull request

Bar di bawah kotak mesej menunjukkan branch, dan satu butang untuk langkah seterusnya:

| Keadaan | Butang |
|---|---|
| Di branch utama, ada perubahan | **Commit & push** |
| Di branch lain, belum ada pull request | **Cipta PR** |
| Ada pull request yang terbuka, dan perubahan baharu | **Commit & push**, dengan **Lihat PR** dan **Gabungkan PR** dalam menu di sebelahnya |
| Ada pull request yang terbuka, tiada apa-apa yang baharu | **Lihat PR**, dengan **Gabungkan PR** dalam menu di sebelahnya |

**Commit & push**, **Cipta PR** dan **Gabungkan PR** menulis prompt ke dalam kotak mesej. Tiada apa-apa berlaku sehingga anda menghantarnya, jadi anda boleh membaca dan mengubahnya dahulu. Kemudian pi melakukan kerja itu, dengan `git` dan `gh` yang ada pada komputer tersebut.

Klik ikon pensel di sebelah nama branch untuk menamakan semula branch itu. Branch utama tidak boleh dinamakan semula di sini.

pi-web mencari pull request dengan [GitHub CLI](https://cli.github.com). Pasang `gh` dan log masuk dengan `gh auth login`.

## Ulas sesuatu yang bukan kod

Untuk mengulas pelan atau teks, pilih teks itu dalam sembang atau dalam tab **Artifak** dan pilih **Anotasi**. [Lagi tentang anotasi](follow-work.md#write-things-down)
