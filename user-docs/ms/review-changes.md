# Semak kod ejen sebelum anda commit

pi-web menunjukkan apa yang berubah dalam projek sejak commit terakhir. Anda boleh mengulas pada baris, seperti dalam pull request, dan menghantar ulasan itu kepada pi.

## Semak perubahan

1. Buka menu sesi (**⋯**) dan pilih **Diff**.
2. Baca satu fail. Butang **Fail seterusnya** menandakan fail itu sebagai sudah dilihat dan beralih ke fail berikutnya. Pada fail terakhir, butang ini bernama **Selesai**.
3. Halakan penuding pada satu baris dan klik **+** di sebelahnya. Pada skrin sentuh, ketik nombor baris dahulu. Tulis ulasan anda dan simpan.
4. Apabila anda sudah siap, pilih **Send comments**. Butang itu menunjukkan bilangan ulasan. Semua ulasan kini berada dalam kotak mesej, disusun mengikut fail dan baris.
5. Tambah satu ayat jika anda mahu, kemudian hantar.

- Anak panah bergerak dari satu perubahan ke perubahan yang lain. Pada papan kekunci, tekan `N` dan `P` untuk perubahan, `J` dan `K` untuk fail, dan `S` untuk menandakan sudah dilihat. `J` dan `K` tidak menandakan fail sebagai sudah dilihat.
- Baris yang tidak berubah dilipat, contohnya **17 unchanged lines**. Klik di situ untuk melihatnya. Anda juga boleh mengulas pada baris ini dan meminta penerangan tentangnya. Baris ini dilipat semula apabila anda membuka fail itu sekali lagi.
- Huruf di sebelah fail menunjukkan apa yang berlaku padanya: **M** diubah, **A** baharu, **D** dipadamkan, **R** dinamakan semula. Klik huruf itu untuk menandakan fail sebagai sudah dilihat. Pada telefon atau tablet, senarai itu juga menunjukkan bilangan baris yang ditambah dan dibuang.
- Senarai itu meletakkan fail sumber dahulu. Ujian, dokumen, fail yang dijana dan fail yang dipadamkan dilipat di bawah **Mungkin kurang penting**. Ini ditentukan oleh nama dan foldernya, tiada model yang ditanya.
- Jika fail berubah selepas anda menandakannya sebagai sudah dilihat, fail itu dikira belum dilihat semula. Tanda ini disimpan dalam pelayar ini.
- **Semua fail dalam satu halaman** ada dalam menu **⋯**.
- Butang dengan dua lajur menukar paparan antara versi lama dan baharu sebelah-menyebelah dengan satu lajur. Pada telefon, paparan sentiasa satu lajur. Baris yang panjang dibalut ke baris seterusnya.
- Ulasan yang disimpan kekal bersama sesi sehingga anda memadamkannya, jadi anda boleh menutup halaman dan menyambung kemudian. Ulasan pada baris yang bukan sebahagian daripada perubahan juga disenaraikan di atas butang hantar, di bawah **Comments outside the changes**. Apabila semuanya sudah di-commit, tetingkap itu menyenaraikan semua ulasan yang disimpan. Ulasan yang belum disimpan akan hilang apabila anda menutup diff.
- Paparan ini menunjukkan setiap perubahan yang belum di-commit dalam repositori, termasuk fail baharu dan perubahan yang anda buat sendiri, walaupun sesi berjalan dalam folder di bawahnya. Mulai kira-kira 2 MB, paparan ini meninggalkan fail baharu yang selebihnya dan memaklumkannya. Fail baharu melebihi 256 KB hanya ditunjukkan namanya.
- Baris yang dilipat tidak dapat ditunjukkan untuk fail yang biasanya mengandungi rahsia, seperti `.env`, untuk fail log masuk pi dan pi-web, atau jika diff dengan semua baris melebihi 2 MiB. Jika fail disunting selepas anda membuka diff, tutup diff dan buka semula untuk melihat baris itu.

Projek itu mestilah repositori git, dan komputer memerlukan git 2.26 atau lebih baharu. Penapis git yang disediakan hanya dalam projek tidak digunakan, jadi fail yang berkaitan mungkin kelihatan seperti berubah. Jika anda memerlukan penapis itu, sediakannya dengan `git config --global`. Untuk membaca fail yang tidak berubah, gunakan [tab Fail](follow-work.md#look-through-the-files-of-a-project).

## Minta penerangan

Jika sesuatu perubahan sukar difahami, minta model menerangkannya:

- **Terangkan fail**, dalam menu **⋯**, menerangkan perubahan dalam fail yang sedang anda lihat. Apabila semua fail dipaparkan dalam satu halaman, pilihan ini ada di sebelah nama setiap fail.
- **Terangkan baris yang ditanda** muncul apabila anda mengklik nombor baris, atau menyeret merentasi beberapa nombor baris. Pilihan ini menerangkan baris itu sahaja.

Tiada apa-apa dihantar sehingga anda menekan salah satu daripadanya. Selepas itu, model menerima perubahan atau baris yang ditanda, serta nama fail. Model tidak menerima sembang anda atau fail lain.

> **Kata laluan atau kunci dalam fail biasa turut dihantar.** pi-web menolak fail yang biasanya mengandungi rahsia, seperti `.env`, `.npmrc` atau `id_rsa`. pi-web menilai berdasarkan nama dan tidak memeriksa kandungan fail.

- Setiap tekanan ialah satu permintaan kepada model dan menggunakan token, sama seperti mesej.
- Penerangan kekal sehingga anda menutup tab. Jika anda telah menutup penerangan itu, **Tunjukkan penerangan** dalam menu **⋯** memaparkannya semula tanpa permintaan baharu. Apabila fail berubah, satu nota memaklumkan bahawa penerangan itu lebih lama daripada perubahan tersebut.
- Satu permintaan boleh memuatkan kira-kira 24 KB. Jika terlalu banyak, tandakan lebih sedikit baris.
- pi-web menggunakan model sesi itu. Pilih model lain di bawah **Tetapan → Semakan diff**, untuk setiap mesin.

## Commit, push dan buka pull request

Bar di bawah kotak mesej menunjukkan branch, dan satu butang untuk langkah seterusnya:

| Situasi | Butang |
|---|---|
| Pada branch utama, dengan perubahan | **Commit & push** |
| Pada branch lain, belum ada pull request | **Cipta PR** |
| Ada pull request yang terbuka, dan perubahan baharu | **Commit & push**, dengan **Lihat PR** dan **Gabungkan PR** dalam menu di sebelahnya |
| Ada pull request yang terbuka, tiada yang baharu | **Lihat PR**, dengan **Gabungkan PR** dalam menu di sebelahnya |

**Commit & push**, **Cipta PR** dan **Gabungkan PR** menulis prompt ke dalam kotak mesej. Tiada apa-apa berlaku sehingga anda menghantarnya, jadi anda boleh membaca dan mengubahnya dahulu. Selepas itu, pi melakukan kerja tersebut dengan `git` dan `gh` yang ada pada komputer itu.

Klik ikon pensel di sebelah nama branch untuk menamakan semula branch itu. Branch utama tidak boleh dinamakan semula di sini.

pi-web mencari pull request dengan [GitHub CLI](https://cli.github.com). Pasang `gh` dan log masuk dengan `gh auth login`.

## Ulas sesuatu yang bukan kod

Untuk mengulas pelan atau teks, pilih teks itu dalam sembang atau dalam tab **Artifak**, kemudian pilih **Anotasi**. [Lebih lanjut tentang anotasi](follow-work.md#write-things-down)
