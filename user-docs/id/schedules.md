# Jalankan pi sesuai jadwal

Jadwal mengirim prompt ke pi pada waktu yang ditentukan, misalnya setiap hari Senin sampai Jumat jam tujuh. Setiap eksekusi adalah sesi baru yang bisa Anda buka, baca, dan lanjutkan seperti sesi lainnya.

![Tiga jadwal beserta waktunya dan eksekusi berikutnya, serta tombol untuk menjalankan, menjeda, dan mengedit masing-masing](../assets/media/schedules-dark.webp)

## Membuat jadwal

1. Pilih **Jadwal** di menu sesi (**⋯**), lalu **Jadwal baru**.
2. Beri nama, lalu tulis instruksi untuk pi.
3. Pilih folder proyek. Tanpa folder proyek, pi bekerja di folder home Anda.
4. Pilih seberapa sering jadwal dijalankan, dan zona waktunya.

Anda juga bisa memilih model dan tingkat berpikir untuk eksekusinya.

| Frekuensi | Waktu berjalan |
|---|---|
| Setiap jam, Harian, Hari kerja, Mingguan | Pada menit atau jam yang Anda pilih |
| Kustom (cron) | Menurut ekspresi cron dengan lima kolom, misalnya `0 9 1 * *` untuk jam 9:00 pada tanggal satu setiap bulan |
| Hanya manual | Saat Anda mengklik **Jalankan sekarang** |

## Tulis instruksi yang bisa berdiri sendiri

Setiap eksekusi dimulai tanpa ingatan apa pun tentang eksekusi sebelumnya. Sebutkan semua yang dibutuhkan pi:

- Bisa: *Baca calendar.md dan tasks.md. Beri tahu saya apa yang penting hari ini, dalam lima baris.*
- Tidak bisa: *Lakukan hal yang sama seperti kemarin.*

Agar sesuatu tersimpan dari satu eksekusi ke eksekusi berikutnya, minta pi menuliskannya ke sebuah file, dan membaca file itu di awal.

## Lihat apa yang terjadi

**Riwayat eksekusi** pada sebuah jadwal menampilkan daftar eksekusinya, dengan tautan ke setiap sesi. Jika sebuah eksekusi tidak bisa dimulai, alasannya juga tercantum di sana. Jika [notifikasi](phone.md#get-a-message-when-pi-is-done) diaktifkan, Anda akan mendapat notifikasi saat eksekusi terjadwal sudah selesai, juga saat Anda sedang memakai pi-web.

## Perlu diketahui

- **pi-web harus sedang berjalan pada waktu tersebut.** Jika komputer mati atau pi-web dihentikan, eksekusi dilewati. Jika komputer hanya dalam mode tidur, eksekusi dimulai terlambat, yaitu saat komputer bangun.
- Eksekusi terjadwal bisa melakukan apa saja yang bisa dilakukan pi di folder itu, dan tidak ada yang mengawasi. Berikan tugas yang aman untuk diulang.
- Eksekusi terjadwal bisa menyerahkan pekerjaan ke sesi lain. [Satu sesi mengelola sesi lain](manage-sessions.md)
- Jika ada beberapa mesin, jadwal menjadi milik mesin tempat Anda membuatnya dan berjalan di sana. Halaman Jadwal menampilkan jadwal dari semua mesin.

## Minta pi melakukannya

Di sesi mana pun, Anda bisa mengatakan:

> Tambahkan jadwal jam 2 pagi waktu Singapura yang memeriksa cadangan.

pi akan membuatnya dengan [pi-web-ctl](pi-web-ctl.md).
