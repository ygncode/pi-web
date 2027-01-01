# Tinjau kode agen sebelum Anda melakukan commit

pi-web menampilkan apa yang berubah di proyek sejak commit terakhir. Anda bisa mengomentari baris, seperti di pull request, lalu mengirim komentarnya ke pi.

## Tinjau perubahan

1. Buka menu sesi (**⋯**) dan pilih **Diff**.
2. Baca sebuah berkas. Tombol **Berkas berikutnya** menandainya sebagai sudah dilihat dan melanjutkan ke berkas berikutnya. Pada berkas terakhir, tombol ini bernama **Selesai**.
3. Arahkan penunjuk ke sebuah baris dan klik **+** di sampingnya. Di layar sentuh, ketuk nomor barisnya dulu. Tulis komentar Anda dan simpan.
4. Setelah selesai, pilih **Send comments**. Tombol itu menunjukkan jumlah komentarnya. Semua komentar kini ada di kotak pesan, diurutkan menurut berkas dan baris.
5. Tambahkan kalimat jika mau, lalu kirim.

- Tombol panah berpindah dari satu perubahan ke perubahan lain. Di keyboard, tekan `N` dan `P` untuk perubahan, `J` dan `K` untuk berkas, dan `S` untuk menandai sudah dilihat. `J` dan `K` tidak menandai berkas sebagai sudah dilihat.
- Baris yang tidak berubah dilipat, misalnya **17 unchanged lines**. Klik di sana untuk melihatnya. Anda juga bisa mengomentari baris-baris ini dan meminta penjelasannya. Baris itu terlipat lagi saat Anda membuka kembali berkasnya.
- Huruf di samping berkas menunjukkan apa yang terjadi padanya: **M** diubah, **A** baru, **D** dihapus, **R** diganti namanya. Klik huruf itu untuk menandai berkas sebagai sudah dilihat. Di ponsel atau tablet, daftar juga menampilkan jumlah baris yang ditambahkan dan dihapus.
- Daftar menempatkan berkas sumber di urutan pertama. Tes, dokumen, berkas yang dihasilkan otomatis, dan berkas yang dihapus dilipat di bawah **Mungkin kurang penting**. Pengelompokan ini berdasarkan nama dan foldernya, tanpa bertanya ke model apa pun.
- Jika sebuah berkas berubah setelah Anda menandainya sebagai sudah dilihat, berkas itu kembali dianggap belum dilihat. Tanda ini disimpan di browser ini.
- **Semua berkas dalam satu halaman** ada di menu **⋯**.
- Tombol dengan dua kolom beralih antara tampilan lama dan baru berdampingan dan tampilan satu kolom. Di ponsel selalu satu kolom. Baris panjang dilanjutkan ke baris berikutnya.
- Komentar yang disimpan tetap ada di sesi sampai Anda menghapusnya, jadi Anda bisa menutup halaman dan melanjutkannya nanti. Komentar pada baris yang bukan bagian dari perubahan juga tercantum di atas tombol kirim, di bawah **Comments outside the changes**. Jika semuanya sudah di-commit, jendela ini menampilkan semua komentar yang disimpan. Komentar yang belum Anda simpan akan hilang saat Anda menutup diff.
- Tampilan ini menunjukkan setiap perubahan di repositori yang belum di-commit, termasuk berkas baru dan perubahan yang Anda buat sendiri, juga saat sesi berjalan di folder di bawahnya. Mulai sekitar 2 MB, berkas baru selebihnya tidak ditampilkan, dan hal ini diberitahukan. Berkas baru yang lebih besar dari 256 KB hanya disebutkan namanya.
- Baris yang dilipat tidak bisa ditampilkan untuk berkas yang biasanya berisi rahasia, seperti `.env`, untuk berkas login pi dan pi-web, atau jika diff dengan semua baris lebih besar dari 2 MiB. Jika sebuah berkas diedit setelah Anda membuka diff, tutup diff dan buka lagi untuk melihat baris-baris itu.

Proyek harus berupa repositori git, dan komputer memerlukan git 2.26 atau yang lebih baru. Filter git yang hanya dikonfigurasi di proyek tidak digunakan, jadi berkasnya bisa tampak berubah. Jika Anda memerlukan filter itu, konfigurasikan dengan `git config --global`. Untuk membaca berkas yang tidak berubah, gunakan [tab File](follow-work.md#look-through-the-files-of-a-project).

## Minta penjelasan

Jika sebuah perubahan sulit dipahami, minta model menjelaskannya:

- **Jelaskan berkas**, di menu **⋯**, menjelaskan perubahan di berkas yang sedang Anda lihat. Saat semua berkas ditampilkan dalam satu halaman, tombol ini ada di samping nama setiap berkas.
- **Jelaskan baris yang ditandai** muncul saat Anda mengklik nomor baris atau menyeret melewati beberapa nomor. Yang dijelaskan hanya baris-baris itu.

Tidak ada yang dikirim sampai Anda menekan salah satunya. Setelah itu, model menerima perubahan atau baris yang ditandai, beserta nama berkasnya. Model tidak menerima obrolan Anda atau berkas lain.

> **Kata sandi atau kunci di berkas biasa juga ikut terkirim.** pi-web menolak berkas yang biasanya berisi rahasia, seperti `.env`, `.npmrc`, atau `id_rsa`. Penolakan ini berdasarkan nama berkas, isinya tidak diperiksa.

- Setiap kali ditekan, satu permintaan dikirim ke model dan memakai token, sama seperti pesan.
- Penjelasan tetap ada sampai Anda menutup tab. Jika Anda sudah menutup penjelasannya, **Tampilkan penjelasan** di menu **⋯** memunculkannya lagi tanpa permintaan baru. Saat berkas berubah, sebuah catatan memberi tahu bahwa penjelasannya lebih lama daripada berkasnya.
- Satu permintaan memuat sekitar 24 KB. Jika terlalu banyak, tandai lebih sedikit baris.
- pi-web menggunakan model dari sesi. Pilih model lain di **Pengaturan → Tinjauan diff**, untuk setiap mesin.

## Commit, push, dan buka pull request

Bilah di bawah kotak pesan menampilkan branch dan satu tombol untuk langkah berikutnya:

| Situasi | Tombol |
|---|---|
| Di branch utama, ada perubahan | **Commit & push** |
| Di branch lain, belum ada pull request | **Buat PR** |
| Ada pull request yang terbuka, dan ada perubahan baru | **Commit & push**, dengan **Lihat PR** dan **Gabungkan PR** di menu di sampingnya |
| Ada pull request yang terbuka, tidak ada yang baru | **Lihat PR**, dengan **Gabungkan PR** di menu di sampingnya |

**Commit & push**, **Buat PR**, dan **Gabungkan PR** menuliskan prompt ke kotak pesan. Tidak ada yang terjadi sampai Anda mengirimnya, jadi Anda bisa membaca dan mengubahnya dulu. Setelah itu pi mengerjakannya, dengan `git` dan `gh` yang ada di komputer tersebut.

Klik ikon pensil di samping nama branch untuk mengganti nama branch. Branch utama tidak bisa diganti namanya di sini.

pi-web menemukan pull request dengan [GitHub CLI](https://cli.github.com). Instal `gh` dan login dengan `gh auth login`.

## Komentari sesuatu yang bukan kode

Untuk mengomentari rencana atau teks, pilih teksnya di obrolan atau di tab **Artefak**, lalu pilih **Anotasi**. [Selengkapnya tentang anotasi](follow-work.md#write-things-down)
