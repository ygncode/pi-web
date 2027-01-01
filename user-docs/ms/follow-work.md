# Lihat apa yang dilakukan oleh ejen

pi membaca fail, menjalankan arahan dan menyunting kod sebelum memberi jawapan. pi-web memaparkan setiap pelaksanaan kerja itu sebagai satu baris dalam sembang, jadi perbualan kekal mudah dibaca. Klik baris itu untuk melihat setiap langkah.

![Satu sesi dalam pi-web: sembang di tengah dengan satu baris untuk kerja ejen, dan 13 langkahnya dalam panel di sebelah kanan](../assets/media/session-dark.webp)

Inilah **paparan aktiviti**. Ia dihidupkan secara lalai.

## Baca baris itu

Baris seperti *Ran 3 commands, read 2 files, edited 3 files · 13 steps · 1 failed* memberitahu anda apa yang berlaku dan berapa lama masa yang diambil. Semasa pi sedang bekerja, baris itu menunjukkan langkah semasa, pemasa dan pemikiran terkini. Ikon imej kecil bermaksud sekurang-kurangnya satu langkah mempunyai imej, seperti tangkapan skrin yang dilihat oleh pi.

*1 failed* bermaksud satu langkah mengembalikan ralat, contohnya semasa menjalankan ujian. Ejen sering membetulkan puncanya dalam langkah-langkah seterusnya, jadi baca jawapan di bawahnya dahulu sebelum anda risau.

## Buka langkah-langkahnya

Pada komputer, langkah-langkah dibuka dalam panel di sebelah kanan. Pada telefon, langkah-langkah dibuka dalam helaian. Klik satu langkah untuk melihat butirannya:

- **Arahan** dengan output dan kod keluarnya
- **Suntingan** sebagai diff
- **Fail** yang dibaca atau ditulis oleh pi, termasuk imej. Dalam sesi yang panjang, imej dimuatkan apabila anda membuka langkahnya
- **Pemikiran**, jika model berkongsinya

![Langkah yang dibuka menunjukkan arahan, outputnya dan kod keluar](../assets/media/steps-dark.webp)

Setiap langkah mempunyai butang untuk menyalin pautan kepadanya, melabelkannya, dan membuat fork sesi dari situ.

## Lihat semuanya dalam sembang

Tekan `A`, atau klik **Aktiviti** di bahagian atas sesi, untuk mematikan paparan aktiviti bagi sesi ini. Pemikiran, panggilan alat dan outputnya kemudian dipaparkan dalam sembang itu sendiri. Kekunci ini menunjukkan dan menyembunyikannya:

| Kekunci | Menunjukkan atau menyembunyikan |
|---|---|
| `T` | Pemikiran |
| `O` | Panggilan alat |
| `P` | Output alat |

Untuk menukar paparan permulaan bagi setiap sesi, buka **Tetapan → Paparan sesi**.

## Buka fail yang dibuat oleh pi

Gambar, video dan bunyi yang dibuat atau disebut oleh pi dipaparkan dalam sembang, di mana-mana pun lokasinya pada komputer. Tekan gambar untuk membesarkannya, dan pergi ke gambar seterusnya dengan butang, kekunci anak panah atau leretan. Halaman web atau dokumen Markdown dipaparkan sebagai kad yang membuka pratontonnya.

Gambar dari web tidak dimuatkan dengan sendirinya, kerana pelayannya akan dapat melihat bahawa anda membaca mesej itu. Gambar tersebut dipaparkan sebagai pautan.

Tab **Artifak** di sebelah kanan mengumpulkan fail yang ditulis oleh pi dan kod yang lebih panjang daripada sembang. Fail Markdown, HTML dan SVG mempunyai pratonton, dan anda boleh beralih kepada sumbernya. Halaman HTML berjalan bersama fail di sebelahnya, seperti gambar, gaya dan skripnya. Ia tidak boleh mencapai pi-web.

![Tab Artifak menunjukkan pratonton halaman HTML yang dibuat oleh pi](../assets/media/artifacts-dark.webp)

- Secara lalai, senarai ini hanya menunjukkan fail Markdown dan HTML. Ubah **Tetapan → Artifak → Penapis sertakan** untuk melihat fail lain.
- Pratonton HTML dan SVG berjalan dalam sandbox dan tidak boleh memuatkan apa-apa dari internet, jadi halaman yang memerlukannya kelihatan tidak lengkap di situ.
- pi-web hanya mengetahui perubahan yang dilihatnya dalam perbualan. Jika satu arahan mengubah fail kemudian, fail pada cakera adalah lebih baharu.

## Semak imbas fail projek

Tab **Fail** di sebelah kanan menunjukkan fail dalam folder sesi, pada mesin sesi itu. Anda boleh membaca fail dan menyunting fail teks sedia ada di situ.

- **Semua fail** dibuka folder demi folder. Carian melihat nama dan laluan, bukan kandungan fail.
- Fail yang diabaikan oleh git disembunyikan. Hidupkan **Tunjukkan fail yang diabaikan** untuk melihatnya.
- **Perubahan** menyenaraikan apa yang belum di-commit dalam folder ini. **Semak diff** membuka [diff](review-changes.md), yang meliputi seluruh repositori.
- Hanya teks sehingga 1 MB dipaparkan. Pautan kepada fail atau folder lain tidak boleh dibuka.
- Fail yang biasanya menyimpan rahsia, seperti `.env` atau `id_rsa`, disenaraikan tetapi kandungannya tidak dipaparkan. Ini berdasarkan nama fail: kata laluan dalam fail biasa tetap dipaparkan. [Diff](review-changes.md) tidak menyembunyikan fail sedemikian: ia menunjukkan `.env` baharu yang tidak diabaikan oleh git.
- Fail tempat pi dan pi-web menyimpan data log masuknya sendiri tidak dipaparkan di sini atau dalam diff. [Apa maksudnya](security.md#what-pi-web-does-to-protect-you)

Senarai ini tidak mengikuti perubahan dengan sendirinya. Gunakan butang muat semula. Bagi sesi pada [mesin lain](machines.md), mesin itu memerlukan beta.51 atau lebih baharu untuk memaparkan fail, dan beta.53 atau lebih baharu untuk menyuntingnya.

### Sunting fail teks

Buka fail dan pilih **Sunting**. **Simpan** menulis perubahan anda ke cakera. Penyuntingan dihidupkan secara lalai. Untuk mematikannya pada sesuatu mesin, buka tetapan mesin itu dan matikan **Benarkan pengeditan dalam Fail** di bawah **Pilihan mesin lain**.

- Anda boleh menyunting fail teks sedia ada sehingga 1 MiB di dalam folder sesi. Fail yang mungkin menyimpan rahsia, metadata Git dan pautan tidak boleh disunting.
- Draf yang belum disimpan kekal dalam tab pelayar yang sama walaupun halaman dimuat semula. Cari draf itu di bawah **Draf belum disimpan**, walaupun failnya telah dibuang. Anda boleh menyalin teks anda jika fail itu tidak lagi boleh disimpan di sini.
- Jika seseorang mengubah fail itu pada cakera, pi-web mengekalkan draf anda. Pilih **Lihat versi cakera** untuk melihat apa yang berubah. **Tulis ganti versi cakera** menggantikan versi itu dengan draf anda.

## Catat sesuatu

Panel di sebelah kanan juga mempunyai dua tab untuk nota:

- **Papan conteng** ialah halaman nota untuk seluruh projek.
- **Anotasi** ialah ulasan pada sebahagian teks. Pilih teks dalam mesej atau fail, kemudian pilih **Anotasi**. Anda boleh menghantar semua nota anda kepada pi sekali gus. Jika sesuatu nota tidak dapat disimpan, nota itu kekal dalam senarai dengan butang **Cuba lagi** sehingga anda menutup tab.

## Dengar apabila pi selesai

**Tetapan → Pemberitahuan** menghidupkan bunyi dan pemberitahuan apabila respons sudah sedia. Jika anda sedang melihat sesi yang selesai itu, anda mendengar bunyi dan tidak menerima pemberitahuan. [Pemberitahuan pada telefon](phone.md#get-a-message-when-pi-is-done)
