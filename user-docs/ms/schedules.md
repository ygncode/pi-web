# Jalankan pi mengikut jadual

Jadual menghantar prompt kepada pi pada masa yang ditetapkan, contohnya setiap hari bekerja pada pukul tujuh. Setiap pelaksanaan ialah sesi baharu yang boleh anda buka, baca dan sambung seperti sesi lain.

![Tiga jadual dengan masa masing-masing dan pelaksanaan seterusnya, serta butang untuk menjalankan, menjeda dan mengedit setiap satu](../assets/media/schedules-dark.webp)

## Cipta jadual

1. Buka **Jadual** di bahagian atas halaman dan pilih **Jadual baharu**.
2. Beri nama, dan tulis arahan untuk pi.
3. Pilih folder projek. Jika tiada, pi bekerja dalam folder utama anda.
4. Pilih kekerapan ia dijalankan, dan zon waktunya.

Anda juga boleh memilih model dan tahap pemikiran untuk pelaksanaan tersebut.

| Kekerapan | Dijalankan |
|---|---|
| Setiap jam, Harian, Hari bekerja, Mingguan | Pada minit atau masa yang anda pilih |
| Tersuai (cron) | Mengikut ungkapan cron dengan lima medan, seperti `0 9 1 * *` untuk pukul 9:00 pada hari pertama setiap bulan |
| Manual sahaja | Apabila anda klik **Jalankan sekarang** |

## Tulis arahan yang lengkap dengan sendirinya

Setiap pelaksanaan bermula tanpa sebarang ingatan tentang pelaksanaan sebelumnya. Nyatakan semua yang pi perlukan:

- Berkesan: *Baca calendar.md dan tasks.md. Beritahu saya perkara yang penting hari ini, dalam lima baris.*
- Tidak berkesan: *Buat sama seperti semalam.*

Untuk menyimpan sesuatu dari satu pelaksanaan ke pelaksanaan berikutnya, minta pi menulisnya ke dalam fail, dan membaca fail itu pada permulaan.

## Lihat apa yang berlaku

**Jalanan** pada sesuatu jadual menyenaraikan semua pelaksanaannya, dengan pautan ke setiap sesi. Jika sesuatu pelaksanaan tidak dapat dimulakan, sebabnya turut dipaparkan di situ. Apabila [pemberitahuan](phone.md#get-a-message-when-pi-is-done) dihidupkan, anda akan menerimanya apabila pelaksanaan berjadual selesai.

## Perkara yang perlu diketahui

- **pi-web mesti sedang berjalan pada masa itu.** Jika komputer dimatikan atau pi-web dihentikan, pelaksanaan itu dilangkau. Jika komputer hanya tidur, pelaksanaan itu bermula lewat, apabila komputer bangun semula.
- Pelaksanaan berjadual boleh melakukan apa sahaja yang pi boleh lakukan dalam folder itu, dan tiada sesiapa yang memerhatikannya. Berikan tugas yang selamat untuk diulang.
- Pelaksanaan berjadual boleh menyerahkan kerja kepada sesi lain. [Satu sesi urus sesi lain](manage-sessions.md)
- Jika ada beberapa mesin, jadual menjadi milik mesin tempat anda menciptanya dan dijalankan di situ. Halaman Jadual memaparkan jadual daripada semua mesin.

## Minta pi melakukannya

Dalam mana-mana sesi, anda boleh berkata:

> Tambah jadual pada pukul 2 pagi waktu Singapura untuk memeriksa sandaran.

pi menciptanya dengan [pi-web-ctl](pi-web-ctl.md).
