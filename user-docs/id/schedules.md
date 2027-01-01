# Jalankan pi sesuai jadwal

Jadwal mengirim prompt ke pi pada waktu yang ditentukan, misalnya setiap Senin sampai Jumat pukul tujuh. Setiap eksekusi adalah sesi baru yang bisa Anda buka, baca, dan lanjutkan seperti sesi lainnya.

![Tiga jadwal dengan waktunya dan eksekusi berikutnya, serta tombol untuk menjalankan, menjeda, dan mengedit masing-masing jadwal](../assets/media/schedules-dark.webp)

## Buat jadwal

1. Pilih **Jadwal** di menu sesi (**⋯**), lalu **Jadwal baru**. Gambar lama di panduan ini masih menampilkannya di bagian atas halaman.
2. Beri nama, lalu tulis instruksi untuk pi.
3. Pilih folder proyek. Jika tidak dipilih, pi bekerja di folder home Anda.
4. Pilih seberapa sering jadwal dijalankan dan zona waktunya.

Anda juga bisa memilih model dan tingkat berpikir untuk eksekusinya.

| Frekuensi | Waktu eksekusi |
|---|---|
| Setiap jam, Harian, Hari kerja, Mingguan | Pada menit atau jam yang Anda pilih |
| Kustom (cron) | Menurut ekspresi cron dengan lima kolom, misalnya `0 9 1 * *` untuk pukul 9.00 pada tanggal 1 setiap bulan |
| Hanya manual | Saat Anda mengklik **Jalankan sekarang** |

## Tulis instruksi yang lengkap

Setiap eksekusi dimulai tanpa ingatan apa pun tentang eksekusi sebelumnya. Sebutkan semua yang dibutuhkan pi:

- Berhasil: *Baca calendar.md dan tasks.md. Beri tahu saya apa yang penting hari ini, dalam lima baris.*
- Tidak berhasil: *Lakukan hal yang sama seperti kemarin.*

Untuk menyimpan sesuatu dari satu eksekusi ke eksekusi berikutnya, minta pi menulisnya ke sebuah file dan membaca file itu di awal.

## Lihat apa yang terjadi

**Riwayat eksekusi** pada sebuah jadwal menampilkan daftar eksekusinya, dengan tautan ke setiap sesi. Jika suatu eksekusi tidak bisa dimulai, alasannya juga ada di sana. Jika [notifikasi](phone.md#get-a-message-when-pi-is-done) aktif, Anda menerima notifikasi saat eksekusi terjadwal selesai, juga ketika Anda sedang memakai pi-web.

## Perlu diketahui

- **pi-web harus sedang berjalan pada waktu itu.** Jika komputer mati atau pi-web dihentikan, eksekusi dilewati. Jika komputer hanya dalam mode tidur, eksekusi dimulai terlambat, yaitu saat komputer bangun.
- Eksekusi terjadwal bisa melakukan apa pun yang bisa dilakukan pi di folder itu, dan tidak ada yang mengawasi. Beri tugas yang aman untuk diulang.
- Eksekusi terjadwal bisa menyerahkan pekerjaan ke sesi lain. [Satu sesi mengelola sesi lain](manage-sessions.md)
- Jika ada beberapa mesin, jadwal terikat pada mesin tempat Anda membuatnya dan dijalankan di sana. Halaman Jadwal menampilkan jadwal dari semua mesin.

## Minta pi melakukannya

Di sesi mana pun, Anda bisa mengatakan:

> Tambahkan jadwal pukul 2 pagi waktu Singapura yang memeriksa cadangan.

pi membuatnya dengan [pi-web-ctl](pi-web-ctl.md).
