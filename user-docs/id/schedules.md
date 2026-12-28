# Jalankan pi sesuai jadwal

Jadwal mengirimkan prompt ke pi pada waktu yang ditentukan, misalnya setiap Senin sampai Jumat pukul tujuh. Setiap eksekusi menjadi sesi baru yang bisa Anda buka, baca, dan lanjutkan seperti sesi lainnya.

![Tiga jadwal beserta waktu dan eksekusi berikutnya, serta tombol untuk menjalankan, menjeda, dan mengedit masing-masing](../assets/media/schedules-dark.webp)

## Buat jadwal

1. Buka **Jadwal** di bagian atas halaman, lalu pilih **Jadwal baru**.
2. Beri nama, lalu tulis instruksi untuk pi.
3. Pilih folder proyek. Jika tidak dipilih, pi akan bekerja di folder home Anda.
4. Pilih seberapa sering jadwal dijalankan, serta zona waktunya.

Anda juga bisa memilih model dan tingkat berpikir untuk setiap eksekusi.

| Frekuensi | Waktu berjalan |
|---|---|
| Setiap jam, Harian, Hari kerja, Mingguan | Pada menit atau jam yang Anda pilih |
| Kustom (cron) | Berdasarkan ekspresi cron lima kolom, seperti `0 9 1 * *` untuk pukul 09.00 setiap tanggal 1 |
| Hanya manual | Saat Anda mengklik **Jalankan sekarang** |

## Tulis instruksi yang berdiri sendiri

Setiap eksekusi dimulai tanpa ingatan tentang eksekusi sebelumnya. Tuliskan semua yang dibutuhkan pi:

- Berhasil: *Baca calendar.md dan tasks.md. Beri tahu saya hal penting hari ini, dalam lima baris.*
- Tidak berhasil: *Lakukan hal yang sama seperti kemarin.*

Untuk menyimpan sesuatu antar eksekusi, minta pi menuliskannya ke sebuah file, lalu membaca file itu di awal.

## Lihat hasil eksekusi

**Riwayat eksekusi** pada sebuah jadwal menampilkan daftar eksekusinya, lengkap dengan tautan ke setiap sesi. Jika eksekusi gagal dimulai, alasannya juga tercantum di sana. Jika [notifikasi](phone.md#get-a-message-when-pi-is-done) diaktifkan, Anda akan menerima pemberitahuan saat eksekusi terjadwal selesai.

## Perlu diketahui

- **pi-web harus sedang berjalan pada waktu tersebut.** Jika komputer mati atau pi-web dihentikan, eksekusi akan dilewati. Jika komputer hanya dalam mode tidur, eksekusi akan dimulai terlambat saat komputer bangun.
- Eksekusi terjadwal bisa melakukan apa pun yang bisa dilakukan pi di folder tersebut, tanpa ada yang mengawasi. Berikan tugas yang aman untuk diulang.
- Eksekusi terjadwal bisa menyerahkan pekerjaan ke sesi lain. [Satu sesi mengelola sesi lain](manage-sessions.md)
- Jika ada beberapa mesin, jadwal menjadi milik mesin tempat Anda membuatnya dan dijalankan di sana. Halaman Jadwal menampilkan jadwal dari semua mesin.

## Minta pi melakukannya

Di sesi mana pun, Anda bisa mengatakan:

> Tambahkan jadwal pukul 2 pagi waktu Singapura untuk memeriksa cadangan.

pi akan membuatnya menggunakan [pi-web-ctl](pi-web-ctl.md).
