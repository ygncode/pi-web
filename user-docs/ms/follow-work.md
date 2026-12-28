# Lihat apa yang dibuat oleh ejen

pi membaca fail, menjalankan arahan dan mengedit kod sebelum menjawab. pi-web memaparkan setiap larian kerja itu sebagai satu baris dalam sembang, jadi perbualan kekal mudah dibaca. Klik baris itu untuk melihat setiap langkah.

![Sesi dalam pi-web: sembang di tengah dengan satu baris untuk kerja ejen, dan 13 langkahnya dalam panel di sebelah kanan](../assets/media/session-dark.webp)

Ini ialah **paparan aktiviti**. Ia dihidupkan secara lalai.

## Baca baris itu

Baris seperti *Ran 3 commands, read 2 files, edited 3 files · 13 steps · 1 failed* memberitahu anda apa yang berlaku dan berapa lama masa yang diambil. Semasa pi sedang bekerja, ia menunjukkan langkah semasa, pemasa dan pemikiran terkini.

*1 failed* bermaksud satu langkah memulangkan ralat, contohnya larian ujian. Ejen selalunya membetulkan puncanya dalam langkah seterusnya, jadi baca jawapan di bawah sebelum anda risau.

## Buka langkah-langkah

Pada komputer, langkah-langkah dibuka dalam panel di sebelah kanan. Pada telefon, ia dibuka dalam helaian. Klik satu langkah untuk melihat butirannya:

- **Arahan** bersama output dan kod keluarnya
- **Suntingan** sebagai diff
- **Fail** yang dibaca atau ditulis oleh pi
- **Pemikiran**, jika model itu berkongsinya

![Langkah yang dibuka menunjukkan arahan, outputnya dan kod keluar](../assets/media/steps-dark.webp)

Setiap langkah mempunyai butang untuk menyalin pautan kepadanya, melabelkannya, dan membuat fork sesi dari situ.

## Lihat semuanya dalam sembang pula

Tekan `A`, atau klik **Aktiviti** di bahagian atas sesi, untuk mematikan paparan aktiviti bagi sesi ini. Pemikiran, panggilan alat dan outputnya kemudian berada dalam sembang itu sendiri. Kekunci ini menunjukkan dan menyembunyikannya:

| Kekunci | Menunjukkan atau menyembunyikan |
|---|---|
| `T` | Pemikiran |
| `O` | Panggilan alat |
| `P` | Output alat |

Untuk menukar tetapan permulaan setiap sesi, buka **Tetapan → Paparan sesi**.

## Buka fail yang dihasilkan oleh pi

Tab **Artifak** di sebelah kanan mengumpulkan fail yang ditulis oleh pi dan petikan kod yang lebih panjang daripada sembang. Fail Markdown, HTML dan SVG mempunyai pratonton.

![Tab Artifak menunjukkan pratonton halaman HTML yang dihasilkan oleh pi](../assets/media/artifacts-dark.webp)

- Secara lalai, senarai itu hanya menunjukkan fail Markdown dan HTML. Tukar **Tetapan → Artifak → Penapis sertakan** untuk melihat fail lain.
- Pratonton HTML dan SVG berjalan dalam sandbox dan tidak boleh memuatkan apa-apa daripada internet, jadi halaman sebegitu kelihatan tidak lengkap di situ.
- pi-web hanya tahu perubahan yang dilihatnya dalam perbualan. Jika sesuatu arahan mengubah fail kemudian, fail pada cakera adalah lebih baharu.

## Catat sesuatu

Panel di sebelah kanan ada dua lagi tab:

- **Papan conteng** ialah halaman nota untuk seluruh projek.
- **Anotasi** ialah komen pada sebahagian teks. Pilih teks dalam mesej atau fail, kemudian pilih **Anotasi**. Anda boleh menghantar semua nota anda kepada pi sekali gus.

## Dapat tahu apabila ia selesai

**Tetapan → Pemberitahuan** menghidupkan bunyi dan pemberitahuan apabila jawapan sudah sedia. [Pemberitahuan pada telefon](phone.md#get-a-message-when-pi-is-done)
