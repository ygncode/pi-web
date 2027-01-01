# Lihat apa yang dilakukan oleh agen

pi membaca fail, menjalankan arahan dan menyunting kod sebelum menjawab. pi-web memaparkan setiap pelaksanaan kerja itu sebagai satu baris dalam sembang, jadi perbualan kekal mudah dibaca. Klik baris itu untuk melihat setiap langkah.

![Satu sesi dalam pi-web: sembang di tengah dengan satu baris untuk kerja agen, dan 13 langkahnya dalam panel di sebelah kanan](../assets/media/session-dark.webp)

Inilah **paparan aktiviti**. Ia dihidupkan secara lalai.

## Baca baris itu

Baris seperti *Menjalankan 3 arahan, membaca 2 fail, menyunting 3 fail · 13 langkah · 1 gagal* memberitahu anda apa yang berlaku dan berapa lama masa yang diambil. Semasa pi bekerja, baris itu menunjukkan langkah semasa, pemasa dan pemikiran terkini. Ikon imej kecil bermaksud sekurang-kurangnya satu langkah mempunyai imej, contohnya tangkapan skrin yang dilihat oleh pi.

*1 gagal* bermaksud satu langkah mengembalikan ralat, contohnya semasa ujian dijalankan. Agen selalunya membetulkan puncanya dalam langkah seterusnya, jadi baca jawapan di bawahnya dahulu sebelum anda risau.

## Buka langkah-langkah

Pada komputer, langkah-langkah dibuka dalam panel di sebelah kanan. Pada telefon, ia dibuka dalam helaian. Klik satu langkah untuk melihat butirannya:

- **Arahan** berserta output dan kod keluarnya
- **Suntingan** sebagai diff
- **Fail** yang dibaca atau ditulis oleh pi, termasuk imej. Dalam sesi yang panjang, imej dimuatkan apabila anda membuka langkahnya
- **Pemikiran**, jika model berkongsinya

![Langkah yang dibuka menunjukkan arahan, outputnya dan kod keluar](../assets/media/steps-dark.webp)

Setiap langkah mempunyai butang untuk menyalin pautan kepadanya, melabelkannya, dan membuat fork sesi dari situ.

## Lihat semuanya dalam sembang

Tekan `A`, atau klik **Aktiviti** di bahagian atas sesi, untuk mematikan paparan aktiviti bagi sesi ini. Pemikiran, panggilan alat dan outputnya akan berada dalam sembang itu sendiri. Kekunci ini menunjukkan dan menyembunyikannya:

| Kekunci | Menunjukkan atau menyembunyikan |
|---|---|
| `T` | Pemikiran |
| `O` | Panggilan alat |
| `P` | Output alat |

Untuk mengubah tetapan awal bagi setiap sesi, buka **Tetapan → Paparan sesi**.

## Buka fail yang dibuat oleh pi

Gambar, video dan bunyi yang dibuat atau disebut oleh pi dipaparkan dalam sembang, di mana pun ia berada pada komputer. Tekan gambar untuk membesarkannya, dan pergi ke gambar seterusnya dengan butang, kekunci anak panah atau leretan. Halaman web atau dokumen Markdown dipaparkan sebagai kad yang membuka pratontonnya.

Gambar dari web tidak dimuatkan dengan sendirinya, kerana pelayannya akan tahu bahawa anda membaca mesej itu. Gambar sebegitu dipaparkan sebagai pautan.

Tab **Artifak** di sebelah kanan mengumpulkan fail yang ditulis oleh pi dan petikan kod yang lebih panjang daripada sembang. Fail Markdown, HTML dan SVG mempunyai pratonton, dan anda boleh bertukar ke kod sumbernya. Halaman HTML berjalan bersama fail di sebelahnya, seperti gambar, gaya dan skripnya. Ia tidak boleh mencapai pi-web. Jika anda membiarkan halaman terbuka untuk masa yang lama, contohnya semasa komputer tidur, ia boleh hilang akses kepada failnya. Satu baris di atasnya akan memberitahu anda, dengan butang untuk membukanya semula.

Bagi sesi pada [mesin lain](machines.md), fail dipaparkan dalam sembang hanya jika mesin itu mempunyai beta.63 atau yang lebih baharu.

![Tab Artifak menunjukkan pratonton halaman HTML yang dibuat oleh pi](../assets/media/artifacts-dark.webp)

- Secara lalai, senarai itu hanya menunjukkan fail Markdown dan HTML. Ubah **Tetapan → Artifak → Penapis sertakan** untuk melihat fail lain.
- Pratonton HTML dan SVG berjalan dalam kotak pasir dan tidak boleh memuatkan apa-apa daripada internet, jadi halaman sebegitu kelihatan tidak lengkap di situ.
- pi-web hanya tahu perubahan yang dilihatnya dalam perbualan. Jika sesuatu arahan mengubah fail kemudian, fail pada cakera adalah lebih baharu.

## Lihat fail dalam projek

Tab **Fail** di sebelah kanan menunjukkan fail dalam folder sesi, pada mesin sesi tersebut. Anda boleh membaca fail dan menyunting fail teks sedia ada di situ.

- **Semua fail** dibuka folder demi folder. Carian melihat nama dan laluan, bukan isi fail.
- Fail yang diabaikan oleh git disembunyikan. Hidupkan **Tunjukkan fail yang diabaikan** untuk melihatnya.
- **Perubahan** menyenaraikan apa yang belum di-commit dalam folder ini. **Semak diff** membuka [diff](review-changes.md), yang meliputi seluruh repositori.
- Hanya teks sehingga 1 MB dipaparkan. Pautan ke fail atau folder lain tidak boleh dibuka.
- Fail yang biasanya menyimpan rahsia, seperti `.env` atau `id_rsa`, disenaraikan tetapi tidak dipaparkan. Ini berdasarkan nama fail: kata laluan dalam fail biasa tetap dipaparkan. [Diff](review-changes.md) tidak menyembunyikan fail sebegitu: ia menunjukkan fail `.env` baharu yang tidak diabaikan oleh git.
- Fail tempat pi dan pi-web menyimpan data log masuk mereka sendiri tidak dipaparkan di sini atau dalam diff. [Apa maksudnya](security.md#what-pi-web-does-to-protect-you)

Senarai itu tidak mengikut perubahan dengan sendirinya. Gunakan butang muat semula. Bagi sesi pada [mesin lain](machines.md), mesin itu memerlukan beta.51 atau yang lebih baharu untuk memaparkan fail, dan beta.53 atau yang lebih baharu untuk menyuntingnya.

### Sunting fail teks

Buka fail itu dan pilih **Sunting**. **Simpan** menulis perubahan anda ke cakera. Penyuntingan dihidupkan secara lalai. Untuk mematikannya pada sesuatu mesin, buka tetapan mesin itu dan matikan **Benarkan pengeditan dalam Fail** di bawah **Pilihan mesin lain**.

- Anda boleh menyunting fail teks sedia ada sehingga 1 MiB di dalam folder sesi. Fail yang mungkin menyimpan rahsia, metadata Git, dan pautan tidak boleh disunting.
- Draf yang belum disimpan kekal dalam tab pelayar yang sama walaupun halaman dimuat semula. Cari draf itu di bawah **Draf belum disimpan**, walaupun failnya telah dibuang. Anda boleh menyalin teks anda jika fail itu tidak lagi boleh disimpan di sini.
- Jika seseorang mengubah fail pada cakera, pi-web menyimpan draf anda. Pilih **Lihat versi cakera** untuk melihat apa yang berubah. **Tulis ganti versi cakera** menggantikan versi itu dengan draf anda.

## Catat sesuatu

Panel di sebelah kanan juga mempunyai dua tab untuk nota:

- **Papan conteng** ialah halaman nota untuk seluruh projek. `Escape` menunjukkan pratonton, dan `i` dalam pratonton kembali ke teks.
- **Anotasi** ialah komen pada petikan teks. Pilih teks dalam mesej atau fail dan pilih **Anotasi**. Anda boleh menghantar semua nota anda kepada pi sekali gus. Jika sesuatu nota tidak dapat disimpan, ia kekal dalam senarai dengan butang **Cuba lagi** sehingga anda menutup tab.

## Tahu apabila kerja selesai

**Tetapan → Pemberitahuan** menghidupkan bunyi dan pemberitahuan apabila jawapan sudah sedia. Semasa anda melihat sesi yang baru selesai, anda mendengar bunyi itu dan tidak mendapat pemberitahuan. [Pemberitahuan pada telefon](phone.md#get-a-message-when-pi-is-done)
