# Menjalankan pi sesuai jadwal

Jadwal mengirim prompt ke pi pada waktu yang sudah ditentukan, misalnya setiap hari kerja pukul tujuh. Setiap kali dijalankan, terbentuk sesi baru yang bisa Anda buka, baca, dan lanjutkan seperti sesi lainnya.

![Tiga jadwal beserta waktunya dan jalankan berikutnya, serta tombol untuk menjalankan, menjeda, dan mengedit masing-masing](../assets/media/schedules-dark.webp)

## Membuat jadwal

1. Buka **Jadwal** di bagian atas halaman, lalu pilih **Jadwal baru**.
2. Beri nama, lalu tulis instruksi untuk pi.
3. Pilih folder proyek. Kalau tidak dipilih, pi bekerja di folder home Anda.
4. Pilih seberapa sering jadwal dijalankan, serta zona waktunya.

Anda juga bisa memilih model dan tingkat berpikir untuk setiap jalankan.

| Frekuensi | Dijalankan |
|---|---|
| Hourly, Daily, Weekdays, Weekly | Pada menit atau waktu yang Anda pilih |
| Custom | Sesuai ekspresi cron dengan lima kolom, misalnya `0 9 1 * *` untuk pukul 9.00 pada tanggal satu setiap bulan |
| Manual only | Saat Anda mengeklik **Jalankan sekarang** |

## Tulis instruksi yang bisa dipahami tanpa konteks

Setiap jalankan dimulai tanpa ingatan apa pun tentang jalankan sebelumnya. Sebutkan semua yang pi butuhkan:

- Berhasil: *Baca calendar.md dan tasks.md. Beri tahu saya apa yang penting hari ini, dalam lima baris.*
- Tidak berhasil: *Lakukan yang sama seperti kemarin.*

Kalau ada yang perlu disimpan dari satu jalankan ke jalankan berikutnya, minta pi menuliskannya ke file, dan membaca file itu di awal.

## Melihat apa yang terjadi

**Jalankan** pada sebuah jadwal menampilkan daftar jalankannya, lengkap dengan tautan ke setiap sesi. Kalau ada jalankan yang gagal dimulai, alasannya juga tercantum di sana. Jika [notifikasi](phone.md#get-a-message-when-pi-is-done) diaktifkan, Anda akan menerimanya saat jalankan terjadwal selesai.

## Perlu diketahui

- **pi-web harus sedang berjalan pada waktu tersebut.** Kalau komputer mati atau pi-web dihentikan, jalankan itu dilewati. Kalau komputer hanya tidur, jalankan dimulai terlambat, yaitu saat komputer bangun.
- Jalankan terjadwal bisa melakukan apa saja yang bisa pi lakukan di folder tersebut, dan tidak ada yang mengawasi. Beri tugas yang aman untuk diulang.
- Jalankan terjadwal bisa menyerahkan pekerjaan ke sesi lain. [Satu sesi mengelola sesi lain](manage-sessions.md)
- Jika ada beberapa mesin, jadwal menjadi milik mesin tempat Anda membuatnya dan dijalankan di sana. Halaman Jadwal menampilkan jadwal dari semua mesin.

## Minta pi melakukannya

Di sesi mana pun, Anda bisa bilang:

> Tambahkan jadwal pukul 2 pagi waktu Singapura yang memeriksa cadangan.

pi membuatnya dengan [pi-web-ctl](pi-web-ctl.md).
