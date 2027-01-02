# Lihat apa yang ejen telah buat

pi membaca fail, menjalankan arahan dan menyunting kod sebelum menjawab. pi-web memaparkan setiap pelaksanaan kerja itu sebagai satu baris dalam sembang, jadi perbualan kekal mudah dibaca. Klik baris itu untuk melihat setiap langkah.

![Satu sesi dalam pi-web: sembang di tengah dengan satu baris untuk kerja ejen, dan 13 langkahnya dalam panel di sebelah kanan](../assets/media/session-dark.webp)

Ini ialah **paparan aktiviti**. Ia dihidupkan secara lalai.

## Baca baris itu

Baris seperti *Ran 3 commands, read 2 files, edited 3 files · 13 steps · 1 failed* memberitahu anda apa yang berlaku dan berapa lama masa yang diambil. Semasa pi sedang bekerja, baris itu menunjukkan langkah semasa, pemasa dan pemikiran terkini. Ikon imej kecil bermaksud sekurang-kurangnya satu langkah mempunyai imej, contohnya tangkapan skrin yang dilihat oleh pi.

*1 failed* bermaksud satu langkah memulangkan ralat, contohnya semasa menjalankan ujian. Ejen selalunya membaiki puncanya dalam langkah seterusnya, jadi baca jawapan di bawah sebelum anda risau.

## Buka langkah-langkah

Pada komputer, langkah-langkah dibuka dalam panel di sebelah kanan. Pada telefon, ia dibuka dalam helaian. Klik satu langkah untuk melihat butirannya:

- **Arahan** bersama output dan kod keluarnya
- **Suntingan** dalam bentuk diff
- **Fail** yang dibaca atau ditulis oleh pi, termasuk imej. Dalam sesi yang panjang, imej dimuatkan apabila anda membuka langkahnya
- **Pemikiran**, jika model berkongsinya

![Langkah yang dibuka menunjukkan arahan, outputnya dan kod keluar](../assets/media/steps-dark.webp)

Setiap langkah mempunyai butang untuk menyalin pautan ke langkah itu, melabelkannya, dan fork sesi dari situ.

## Lihat semuanya dalam sembang

Tekan `A`, atau klik **Aktiviti** di bahagian atas sesi, untuk mematikan paparan aktiviti bagi sesi ini. Pemikiran, panggilan alat dan outputnya akan berada dalam sembang itu sendiri. Kekunci ini memaparkan dan menyembunyikannya:

| Kekunci | Papar atau sembunyi |
|---|---|
| `T` | Pemikiran |
| `O` | Panggilan alat |
| `P` | Output alat |

Untuk mengubah tetapan permulaan setiap sesi, buka **Tetapan → Paparan sesi**.

## Buka fail yang dibuat oleh pi

Gambar, video dan bunyi yang dibuat atau disebut oleh pi dipaparkan dalam sembang, di mana sahaja ia berada pada komputer. Tekan gambar untuk membesarkannya, dan pergi ke gambar seterusnya dengan butang, kekunci anak panah atau leretan. Halaman web atau dokumen Markdown dipaparkan sebagai kad yang membuka pratontonnya.

Gambar dari web tidak dimuatkan dengan sendiri, kerana pelayannya akan tahu bahawa anda membaca mesej itu. Gambar tersebut dipaparkan sebagai pautan.

Tab **Artifak** di sebelah kanan mengumpulkan fail yang ditulis oleh pi dan potongan kod yang lebih panjang daripada sembang. Fail Markdown, HTML dan SVG mempunyai pratonton, dan anda boleh bertukar kepada sumbernya. Halaman HTML berjalan bersama fail di sebelahnya, seperti gambar, gaya dan skripnya. Ia tidak boleh mencapai pi-web. Jika anda membiarkan halaman terbuka untuk masa yang lama, contohnya semasa komputer tidur, ia boleh hilang akses kepada failnya. Satu baris di atasnya akan memberitahu anda, dengan butang untuk membukanya semula.

Bagi sesi pada [mesin lain](machines.md), fail dipaparkan dalam sembang hanya jika mesin itu mempunyai beta.63 atau lebih baharu.

![Tab Artifak menunjukkan pratonton halaman HTML yang dibuat oleh pi](../assets/media/artifacts-dark.webp)

- Secara lalai, senarai itu hanya menunjukkan fail Markdown dan HTML. Ubah **Tetapan → Artifak → Penapis sertakan** untuk melihat fail lain.
- Pratonton HTML dan SVG berjalan dalam sandbox dan tidak boleh memuatkan apa-apa dari internet, jadi halaman seperti itu kelihatan tidak lengkap di situ.
- pi-web hanya tahu perubahan yang dilihatnya dalam perbualan. Jika sesuatu arahan mengubah fail kemudian, fail pada cakera adalah lebih baharu.

## Lihat fail dalam projek

Tab **Fail** di sebelah kanan menunjukkan fail dalam folder sesi, pada mesin sesi tersebut. Anda boleh membaca, menyunting, mencipta, menamakan semula dan memadam fail di situ.

- **Semua fail** ialah paparan pokok: satu klik membuka atau menutup folder di tempatnya. Kekunci anak panah juga boleh digunakan: kanan membuka folder, kiri menutupnya. Carian melihat nama dan laluan, bukan isi fail.
- Fail teks dipaparkan dengan nombor baris dan warna. Markdown dibuka sebagai **Pratonton**; **Kod** menunjukkan teksnya.
- Fail yang diabaikan oleh git disembunyikan. Hidupkan **Tunjukkan fail yang diabaikan** untuk melihatnya.
- **Perubahan** menyenaraikan apa yang belum dikomit dalam folder ini, dengan **Telah distage** dan **Belum distage** diasingkan. Fail yang anda ubah semula selepas distage ada dalam kedua-duanya. **Semak diff** membuka [diff](review-changes.md), yang meliputi seluruh repositori.
- Di bawah **Perubahan**, **Disunting dalam sesi ini** menandakan fail yang diubah oleh pi dengan alatnya untuk menulis dan menyunting. Fail yang diubah oleh arahan tidak ditanda.
- Hanya teks sehingga 1 MB dipaparkan. Pautan ke fail atau folder lain tidak boleh dibuka.
- Fail yang biasanya menyimpan rahsia, seperti `.env` atau `id_rsa`, disenaraikan tetapi tidak dipaparkan. Ini ditentukan berdasarkan nama: kata laluan dalam fail biasa akan dipaparkan. [Diff](review-changes.md) tidak menyembunyikan fail sebegitu: ia menunjukkan `.env` baharu yang tidak diabaikan oleh git.
- Fail tempat pi dan pi-web menyimpan data log masuk mereka sendiri tidak dipaparkan di sini atau dalam diff. [Apa maksudnya](security.md#what-pi-web-does-to-protect-you)

Senarai itu tidak mengikut perubahan dengan sendiri. Gunakan butang muat semula. Bagi sesi pada [mesin lain](machines.md), mesin itu memerlukan beta.51 atau lebih baharu untuk memaparkan fail, dan beta.53 atau lebih baharu untuk menyuntingnya. Paparan pokok, editor baharu, dua senarai di bawah **Perubahan** dan tanda tersebut diperkenalkan dalam beta.65.

### Sunting fail teks

Buka fail dan pilih **Sunting**. **Simpan**, atau `⌘S` / `Ctrl+S`, menulis perubahan anda ke cakera. **Perubahan** menunjukkan dahulu apa yang anda ubah, dan bagi Markdown, **Pratonton** menunjukkan hasilnya. Penyuntingan dihidupkan secara lalai. Untuk mematikannya pada sesebuah mesin, buka tetapannya dan matikan **Benarkan pengeditan dalam Fail** di bawah **Pilihan mesin lain**.

- Anda boleh menyunting fail teks sedia ada sehingga 1 MiB di dalam folder sesi. Fail yang mungkin menyimpan rahsia, metadata Git dan pautan tidak boleh disunting.
- Draf yang belum disimpan kekal dalam tab pelayar yang sama walaupun halaman dimuat semula. Cari draf tersebut di bawah **Draf belum disimpan**, walaupun fail itu telah dibuang. Anda boleh menyalin teks anda jika fail itu tidak lagi boleh disimpan di sini.
- Jika seseorang mengubah fail pada cakera, pi-web menyimpan draf anda. Pilih **Lihat versi cakera** untuk melihat apa yang berubah. **Tulis ganti versi cakera** menggantikan versi itu dengan draf anda.
- `Tab` membuat inden. Untuk keluar daripada teks menggunakan papan kekunci, tekan `Esc` kemudian `Tab`. `Esc` dua kali menutup editor dan menyimpan draf anda. **Batal** membuang draf itu, dan bertanya dahulu.
- Di atas teks, anda memilih ruang atau tab, dan sama ada baris panjang dilipat. Pelayar mengingati kedua-duanya.

### Cipta, namakan semula dan padam

**Urus**, di sebelah nama folder atau fail, mempunyai **Fail baharu**, **Folder baharu**, **Namakan semula** dan **Padam**. Dalam senarai, ia adalah untuk folder yang terakhir anda buka.

- Pemadaman adalah kekal dan akan bertanya dahulu. Hanya folder kosong boleh dipadam.
- Mesin itu memerlukan beta.56 atau lebih baharu. **Benarkan pengeditan dalam Fail** turut mematikan fungsi ini.

## Catat sesuatu

Panel di sebelah kanan juga mempunyai dua tab untuk nota:

- **Papan conteng** ialah halaman nota untuk seluruh projek. `Escape` memaparkan pratonton, dan `i` dalam pratonton kembali kepada teks.
- **Anotasi** ialah komen pada sepotong teks. Pilih teks dalam mesej atau fail dan pilih **Anotasi**. Anda boleh menghantar semua nota anda kepada pi sekali gus. Jika sesuatu nota tidak dapat disimpan, ia kekal dalam senarai dengan butang **Cuba lagi** sehingga anda menutup tab.

## Dengar apabila kerja selesai

**Tetapan → Pemberitahuan** menghidupkan bunyi dan pemberitahuan apabila respons sudah sedia. Semasa anda sedang melihat sesi yang telah selesai itu, anda mendengar bunyi tetapi tidak mendapat pemberitahuan. [Pemberitahuan pada telefon](phone.md#get-a-message-when-pi-is-done)
