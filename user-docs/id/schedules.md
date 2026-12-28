# Jalankan pi sesuai jadwal

Jadwal mengirim prompt ke pi pada waktu yang sudah ditentukan, misalnya setiap hari kerja pukul tujuh. Setiap run adalah sesi baru yang bisa Anda buka, baca, dan lanjutkan seperti sesi lainnya.

![Tiga jadwal dengan waktunya dan run berikutnya, serta tombol untuk menjalankan, menjeda, dan mengedit masing-masing](../assets/media/schedules-dark.webp)

## Buat jadwal

1. Buka **Jadwal** di bagian atas halaman dan pilih **Jadwal baru**.
2. Beri nama, lalu tulis instruksi untuk pi.
3. Pilih folder proyek. Kalau tidak dipilih, pi bekerja di folder home Anda.
4. Pilih seberapa sering jadwal itu berjalan, dan zona waktunya.

Anda juga bisa memilih model dan tingkat berpikir untuk run tersebut.

| Frekuensi | Jalankan |
|---|---|
| Setiap jam, Harian, Hari kerja, Mingguan | Pada menit atau waktu yang Anda pilih |
| Kustom (cron) | Sesuai ekspresi cron dengan lima kolom, seperti `0 9 1 * *` untuk pukul 9:00 pada tanggal satu setiap bulan |
| Hanya manual | Saat Anda mengklik **Jalankan sekarang** |

## Tulis instruksi yang bisa berdiri sendiri

Setiap run dimulai tanpa ingatan apa pun tentang run sebelumnya. Sebutkan semua yang pi perlukan:

- Berhasil: *Baca calendar.md dan tasks.md. Beri tahu saya apa yang penting hari ini, dalam lima baris.*
- Tidak berhasil: *Lakukan sama seperti kemarin.*

Untuk menyimpan sesuatu dari satu run ke run berikutnya, minta pi menuliskannya ke sebuah file, dan membaca file itu di awal.

## Lihat apa yang terjadi

**Jalankan** pada sebuah jadwal menampilkan daftar run-nya, dengan tautan ke setiap sesi. Kalau sebuah run tidak bisa dimulai, alasannya juga ada di sana. Jika [notifikasi](phone.md#get-a-message-when-pi-is-done) diaktifkan, Anda mendapat satu notifikasi saat run terjadwal selesai.

## Perlu diketahui

- **pi-web harus sedang berjalan pada waktu itu.** Kalau komputer mati atau pi-web dihentikan, run tersebut dilewati. Kalau komputer hanya dalam mode tidur, run dimulai terlambat, saat komputer bangun.
- Run terjadwal bisa melakukan apa saja yang bisa pi lakukan di folder itu, dan tidak ada yang mengawasi. Berikan tugas yang aman untuk diulang.
- Run terjadwal bisa menyerahkan pekerjaan ke sesi lain. [Satu sesi mengelola sesi lain](manage-sessions.md)
- Jika ada beberapa mesin, sebuah jadwal menjadi milik mesin tempat Anda membuatnya dan berjalan di sana. Halaman Jadwal menampilkan jadwal dari semua mesin.

## Minta pi yang melakukannya

Di sesi mana pun, Anda bisa bilang:

> Tambahkan jadwal pukul 2 pagi waktu Singapura untuk memeriksa cadangan.

pi membuatnya dengan [pi-web-ctl](pi-web-ctl.md).
