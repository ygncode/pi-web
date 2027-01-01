# Jalankan pi mengikut jadual

Jadual menghantar prompt kepada pi pada masa yang ditetapkan, contohnya setiap Isnin hingga Jumaat pada pukul tujuh. Setiap larian ialah sesi baharu yang boleh anda buka, baca dan teruskan seperti sesi lain.

![Tiga jadual dengan masa masing-masing dan larian seterusnya, serta butang untuk menjalankan, menjeda dan mengedit setiap satu](../assets/media/schedules-dark.webp)

## Cipta jadual

1. Pilih **Jadual** dalam menu sesi (**⋯**), kemudian **Jadual baharu**.
2. Beri nama, dan tulis arahan untuk pi.
3. Pilih folder projek. Jika tiada folder dipilih, pi bekerja dalam folder utama anda.
4. Pilih kekerapan ia dijalankan, dan zon waktu.

Anda juga boleh memilih model dan tahap pemikiran untuk larian tersebut.

| Kekerapan | Bila dijalankan |
|---|---|
| Setiap jam, Harian, Hari bekerja, Mingguan | Pada minit atau masa yang anda pilih |
| Tersuai (cron) | Mengikut ungkapan cron dengan lima medan, seperti `0 9 1 * *` untuk pukul 9:00 pada hari pertama setiap bulan |
| Manual sahaja | Apabila anda mengklik **Jalankan sekarang** |

## Tulis arahan yang lengkap dengan sendirinya

Setiap larian bermula tanpa sebarang ingatan tentang larian sebelumnya. Nyatakan semua yang pi perlukan:

- Berkesan: *Baca calendar.md dan tasks.md. Beritahu saya apa yang penting hari ini, dalam lima baris.*
- Tidak berkesan: *Buat perkara yang sama seperti semalam.*

Untuk menyimpan sesuatu dari satu larian ke larian seterusnya, minta pi menulisnya ke dalam fail, dan membaca fail itu pada permulaan.

## Lihat apa yang berlaku

**Sejarah larian** pada sesuatu jadual menyenaraikan lariannya, dengan pautan ke setiap sesi. Jika sesuatu larian tidak dapat dimulakan, sebabnya juga ada di situ. Jika [pemberitahuan](phone.md#get-a-message-when-pi-is-done) dihidupkan, anda akan menerimanya apabila larian berjadual selesai, walaupun semasa anda sedang menggunakan pi-web.

## Perkara yang perlu diketahui

- **pi-web mesti sedang berjalan pada masa itu.** Jika komputer dimatikan atau pi-web dihentikan, larian itu dilangkau. Jika komputer hanya tidur, larian itu bermula lewat, apabila komputer bangun.
- Larian berjadual boleh melakukan apa sahaja yang pi boleh lakukan dalam folder itu, dan tiada siapa yang memerhati. Berikan tugas yang selamat untuk diulang.
- Larian berjadual boleh menyerahkan kerja kepada sesi lain. [Satu sesi mengurus yang lain](manage-sessions.md)
- Jika ada beberapa mesin, sesuatu jadual dimiliki oleh mesin tempat anda menciptanya dan dijalankan di situ. Halaman Jadual memaparkan jadual semua mesin.

## Minta pi melakukannya

Dalam mana-mana sesi, anda boleh berkata:

> Tambah jadual pada pukul 2 pagi waktu Singapura untuk menyemak sandaran.

pi menciptanya dengan [pi-web-ctl](pi-web-ctl.md).
