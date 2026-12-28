# Jalankan pi mengikut jadual

Jadual menghantar arahan kepada pi pada masa yang ditetapkan, contohnya setiap Isnin hingga Jumaat pada pukul tujuh. Setiap pelaksanaan ialah sesi baharu yang boleh anda buka, baca dan sambung seperti biasa.

![Tiga jadual dengan masanya dan pelaksanaan seterusnya, serta butang untuk menjalankan, menjeda dan mengedit setiap satunya](../assets/media/schedules-dark.webp)

## Cipta jadual

1. Buka **Jadual** di bahagian atas halaman dan pilih **Jadual baharu**.
2. Berikan nama, dan tulis arahan untuk pi.
3. Pilih folder projek. Jika tidak dipilih, pi akan bekerja dalam folder utama anda.
4. Pilih kekerapan ia dijalankan dan zon waktu.

Anda juga boleh memilih model dan tahap pemikiran untuk pelaksanaan tersebut.

| Kekerapan | Masa dijalankan |
|---|---|
| Setiap jam, Harian, Hari bekerja, Mingguan | Pada minit atau masa yang anda pilih |
| Tersuai (cron) | Mengikut ungkapan cron dengan lima medan, seperti `0 9 1 * *` untuk 9:00 pada 1 haribulan setiap bulan |
| Manual sahaja | Apabila anda klik **Jalankan sekarang** |

## Tulis arahan yang lengkap dengan sendirinya

Setiap pelaksanaan bermula tanpa sebarang ingatan tentang pelaksanaan sebelumnya. Nyatakan semua yang pi perlukan:

- Berkesan: *Baca calendar.md dan tasks.md. Beritahu saya apa yang penting hari ini, dalam lima baris.*
- Tidak berkesan: *Buat perkara yang sama seperti semalam.*

Untuk mengekalkan sesuatu dari satu pelaksanaan ke pelaksanaan seterusnya, minta pi menulisnya ke dalam fail dan membaca fail tersebut pada permulaan.

## Lihat apa yang berlaku

**Sejarah larian** pada sesuatu jadual menyenaraikan semua pelaksanaannya, berserta pautan ke setiap sesi. Jika sesuatu pelaksanaan tidak dapat dimulakan, sebabnya turut dipaparkan di situ. Apabila [pemberitahuan](phone.md#get-a-message-when-pi-is-done) diaktifkan, anda akan menerimanya setelah pelaksanaan berjadual selesai.

## Perkara yang perlu diketahui

- **pi-web mesti sedang berjalan pada masa tersebut.** Jika komputer dimatikan atau pi-web dihentikan, pelaksanaan akan dilangkau. Jika komputer hanya dalam mod tidur, pelaksanaan akan bermula lewat, iaitu apabila ia diaktifkan semula.
- Pelaksanaan berjadual boleh melakukan apa sahaja yang pi boleh lakukan dalam folder tersebut, tanpa pemantauan sesiapa. Berikan tugas yang selamat untuk diulang.
- Pelaksanaan berjadual boleh menyerahkan kerja kepada sesi lain. [Satu sesi urus sesi lain](manage-sessions.md)
- Jika anda mempunyai beberapa mesin, jadual adalah milik mesin tempat anda menciptanya dan dijalankan di sana. Halaman Jadual memaparkan jadual daripada semua mesin.

## Minta pi melakukannya

Dalam mana-mana sesi, anda boleh berkata:

> Tambah jadual pada 2 pagi waktu Singapura yang menyemak sandaran.

pi menciptanya menggunakan [pi-web-ctl](pi-web-ctl.md).
