# Lihat apa yang dibuat oleh ejen

pi membaca fail, menjalankan arahan dan menyunting kod sebelum ia menjawab. pi-web memaparkan setiap pusingan kerja itu sebagai satu baris dalam sembang, jadi perbualan mudah dibaca. Klik baris itu untuk melihat setiap langkah.

![Satu sesi dalam pi-web: sembang di tengah dengan satu baris untuk kerja ejen, dan 13 langkahnya dalam panel di sebelah kanan](../assets/media/session-dark.webp)

Inilah **paparan aktiviti**. Ia dihidupkan secara lalai.

## Baca baris itu

Baris seperti *Ran 3 commands, read 2 files, edited 3 files · 13 steps · 1 failed* memberitahu anda apa yang berlaku dan berapa lama masa yang diambil. Semasa pi bekerja, ia memaparkan langkah semasa, pemasa dan pemikiran terkini.

*1 failed* bermaksud satu langkah memulangkan ralat, contohnya semasa menjalankan ujian. Ejen selalunya membaiki puncanya dalam langkah seterusnya, jadi baca jawapan di bawah dahulu sebelum anda risau.

## Buka langkah-langkah

Pada komputer, langkah-langkah dibuka dalam panel di sebelah kanan. Pada telefon, ia dibuka dalam helaian. Klik satu langkah untuk melihat butirannya:

- **Arahan** beserta output dan kod keluarnya
- **Suntingan** dalam bentuk diff
- **Fail** yang dibaca atau ditulis oleh pi
- **Pemikiran**, jika model berkongsinya

![Langkah yang dibuka menunjukkan arahan, outputnya dan kod keluar](../assets/media/steps-dark.webp)

Setiap langkah mempunyai butang untuk menyalin pautan ke langkah itu, melabelnya dan membuat fork sesi dari situ.

## Lihat semuanya dalam sembang

Tekan `A`, atau klik **Aktiviti** di bahagian atas sesi, untuk mematikan paparan aktiviti bagi sesi ini. Pemikiran, panggilan alat dan outputnya kemudian dipaparkan terus dalam sembang. Kekunci ini memaparkan dan menyembunyikannya:

| Kekunci | Papar atau sembunyi |
|---|---|
| `T` | Pemikiran |
| `O` | Panggilan alat |
| `P` | Output alat |

Untuk menukar tetapan permulaan setiap sesi, buka **Tetapan → Paparan sesi**.

## Buka fail yang dibuat oleh pi

Tab **Artifak** di sebelah kanan mengumpulkan fail yang ditulis oleh pi dan petikan kod yang lebih panjang daripada sembang. Fail Markdown, HTML dan SVG mempunyai pratonton.

![Tab Artifak menunjukkan pratonton halaman HTML yang dibuat oleh pi](../assets/media/artifacts-dark.webp)

- Secara lalai, senarai ini hanya memaparkan fail Markdown dan HTML. Ubah **Tetapan → Artifak → Penapis sertakan** untuk melihat fail lain.
- Pratonton HTML dan SVG berjalan dalam sandbox dan tidak boleh memuatkan apa-apa dari internet, jadi halaman seperti itu nampak tidak lengkap di situ.
- pi-web hanya tahu perubahan yang dilihatnya dalam perbualan. Jika sesuatu arahan mengubah fail kemudian, fail pada cakera adalah lebih baharu.

## Catat sesuatu

Panel di sebelah kanan mempunyai dua tab lagi:

- **Papan conteng** ialah halaman nota untuk keseluruhan projek.
- **Anotasi** ialah komen pada sebahagian teks. Pilih teks dalam mesej atau fail dan pilih **Anotasi**. Anda boleh menghantar semua nota anda kepada pi sekali gus.

## Tahu apabila ia selesai

**Tetapan → Pemberitahuan** menghidupkan bunyi dan pemberitahuan apabila respons sudah sedia. [Pemberitahuan pada telefon](phone.md#get-a-message-when-pi-is-done)
