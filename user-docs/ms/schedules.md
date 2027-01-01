# Jalankan pi mengikut jadual

Jadual menghantar prompt kepada pi pada masa yang ditetapkan, contohnya setiap hari Isnin hingga Jumaat pada pukul tujuh pagi. Setiap larian ialah sesi baharu yang boleh anda buka, baca dan sambung seperti sesi lain.

![Tiga jadual dengan masanya dan larian seterusnya, serta butang untuk menjalankan, menjeda dan mengedit setiap satu](../assets/media/schedules-dark.webp)

## Cipta jadual

1. Pilih **Jadual** dalam menu sesi (**⋯**), kemudian **Jadual baharu**. Gambar lama dalam panduan ini masih menunjukkannya di bahagian atas halaman.
2. Berikan nama, dan tulis arahan untuk pi.
3. Pilih folder projek. Jika tiada folder dipilih, pi bekerja dalam folder utama (home) anda.
4. Pilih kekerapan jadual itu dijalankan, dan zon waktunya.

Anda juga boleh memilih model dan tahap pemikiran untuk larian tersebut.

| Kekerapan | Masa dijalankan |
|---|---|
| Setiap jam, Harian, Hari bekerja, Mingguan | Pada minit atau masa yang anda pilih |
| Tersuai (cron) | Mengikut ungkapan cron dengan lima medan, seperti `0 9 1 * *` untuk pukul 9:00 pagi pada hari pertama setiap bulan |
| Manual sahaja | Apabila anda mengklik **Jalankan sekarang** |

## Tulis arahan yang lengkap dengan sendirinya

Setiap larian bermula tanpa sebarang ingatan tentang larian sebelumnya. Nyatakan semua yang pi perlukan:

- Berkesan: *Baca calendar.md dan tasks.md. Beritahu saya apa yang penting hari ini, dalam lima baris.*
- Tidak berkesan: *Buat sama seperti semalam.*

Untuk menyimpan sesuatu dari satu larian ke larian seterusnya, minta pi menulisnya ke dalam fail, dan membaca fail itu pada permulaan larian.

## Lihat apa yang telah berlaku

**Sejarah larian** pada sesuatu jadual menyenaraikan semua lariannya, dengan pautan ke setiap sesi. Jika sesuatu larian tidak dapat dimulakan, sebabnya juga ada di situ. Jika [pemberitahuan](phone.md#get-a-message-when-pi-is-done) dihidupkan, anda menerima pemberitahuan apabila larian berjadual selesai, termasuk semasa anda menggunakan pi-web.

## Perkara yang perlu diketahui

- **pi-web mesti sedang berjalan pada masa itu.** Jika komputer dimatikan atau pi-web dihentikan, larian itu dilangkau. Jika komputer hanya tidur, larian bermula lewat, iaitu apabila komputer itu bangun semula.
- Larian berjadual boleh melakukan apa sahaja yang pi boleh lakukan dalam folder itu, dan tiada sesiapa yang memerhatikannya. Berikan tugas yang selamat untuk diulang.
- Larian berjadual boleh menyerahkan kerja kepada sesi lain. [Satu sesi mengurus yang lain](manage-sessions.md)
- Jika anda mempunyai beberapa mesin, jadual dimiliki oleh mesin tempat anda menciptanya dan dijalankan di situ. Halaman Jadual menunjukkan jadual daripada semua mesin.

## Minta pi melakukannya

Dalam mana-mana sesi, anda boleh berkata:

> Tambah jadual pada pukul 2 pagi waktu Singapura yang memeriksa sandaran.

pi menciptanya dengan [pi-web-ctl](pi-web-ctl.md).
