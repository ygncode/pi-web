# Jalankan pi mengikut jadual

Jadual menghantar gesaan kepada pi pada masa yang ditetapkan, contohnya setiap hari bekerja pada pukul tujuh. Setiap jalanan ialah sesi baharu yang anda boleh buka, baca dan sambung seperti sesi lain.

![Tiga jadual dengan masa dan jalanan seterusnya, serta butang untuk jalankan, jeda dan edit setiap satu](../assets/media/schedules-dark.webp)

## Buat jadual

1. Buka **Jadual** di bahagian atas halaman dan pilih **Jadual baharu**.
2. Beri nama, dan tulis arahan untuk pi.
3. Pilih folder projek. Jika tiada, pi bekerja dalam folder utama anda.
4. Pilih kekerapan jadual itu berjalan, dan zon waktunya.

Anda juga boleh memilih model dan tahap pemikiran untuk jalanannya.

| Kekerapan | Bila ia berjalan |
|---|---|
| Hourly, Daily, Weekdays, Weekly | Pada minit atau masa yang anda pilih |
| Custom | Mengikut ungkapan cron dengan lima medan, seperti `0 9 1 * *` untuk pukul 9:00 pada hari pertama setiap bulan |
| Manual only | Apabila anda klik **Jalankan sekarang** |

## Tulis arahan yang lengkap dengan sendirinya

Setiap jalanan bermula tanpa sebarang ingatan tentang jalanan sebelumnya. Nyatakan semua yang pi perlukan:

- Berkesan: *Baca calendar.md dan tasks.md. Beritahu saya apa yang penting hari ini, dalam lima baris.*
- Tidak berkesan: *Buat sama seperti semalam.*

Untuk menyimpan sesuatu dari satu jalanan ke jalanan yang lain, minta pi menulisnya ke dalam fail, dan membaca fail itu pada permulaan.

## Lihat apa yang berlaku

**Jalanan** pada sesuatu jadual menyenaraikan semua jalanannya, dengan pautan ke setiap sesi. Jika sesuatu jalanan tidak dapat dimulakan, sebabnya juga ada di situ. Jika [pemberitahuan](phone.md#get-a-message-when-pi-is-done) dihidupkan, anda akan menerimanya apabila jalanan berjadual selesai.

## Elok diketahui

- **pi-web mesti sedang berjalan pada masa itu.** Jika komputer dimatikan atau pi-web dihentikan, jalanan itu dilangkau. Jika komputer cuma tidur, jalanan bermula lewat, apabila komputer bangun.
- Jalanan berjadual boleh buat apa sahaja yang pi boleh buat dalam folder itu, dan tiada siapa yang memerhati. Berikan tugas yang selamat untuk diulang.
- Jalanan berjadual boleh menyerahkan kerja kepada sesi lain. [Satu sesi urus sesi lain](manage-sessions.md)
- Jika ada beberapa Mesin, jadual dimiliki oleh Mesin tempat anda membuatnya dan berjalan di situ. Halaman Jadual menunjukkan jadual semua Mesin.

## Minta pi buatkan

Dalam mana-mana sesi, anda boleh kata:

> Tambah jadual pada pukul 2 pagi waktu Singapura untuk menyemak sandaran.

pi akan membuatnya dengan [pi-web-ctl](pi-web-ctl.md).
