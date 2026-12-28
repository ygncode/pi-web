# Beralih antara terminal dan browser

pi-web dan pi di terminal memakai file sesi yang sama. Anda bisa mulai di salah satunya dan melanjutkan di yang lain.

## Dari terminal ke browser

Ketik salah satu perintah ini di pi:

| Perintah | Fungsinya |
|---|---|
| `/web` | Membuka sesi ini di browser. Lewat SSH, perintah ini menampilkan alamatnya |
| `/remote` | Menampilkan kode untuk dipindai, agar sesi ini terbuka di [ponsel Anda](phone.md) |

Atau buka pi-web dan pilih sesi di bilah samping. Pesan baru dari terminal akan muncul begitu masuk.

## Dari browser ke terminal

Pilih **Lanjutkan via Terminal** di menu sesi (**⋯**). Menu ini menyalin perintah seperti berikut, lengkap dengan ID sesi:

```bash
pi --session 019e3ac3-0c51-75d2-a0bc-eea64c863983
```

Jalankan perintah itu di komputer yang menyimpan sesinya, di folder proyek.

## Sesi yang sama di keduanya

Anda bisa membiarkan sesi terbuka di kedua tempat:

- Saat pi-web yang menjalankan proses, terminal menampilkan jawaban di atas kotak input selagi jawaban ditulis. Setelah selesai, pesan-pesannya juga menjadi bagian dari sesi di terminal.
- Saat terminal yang menjalankan proses, pi-web menampilkan kemajuannya. Pesan yang Anda kirim dari browser menunggu di antrean sampai proses itu selesai.
- Jika Anda mengirim pesan di terminal saat pi-web sedang menjawab, pi menyimpan teks Anda di editor dan meminta Anda menunggu. Dengan begitu, keduanya tidak saling menimpa.

`/refresh` di pi memuat pesan dari browser secara manual, jika suatu saat Anda membutuhkannya.

Untuk mematikan jawaban langsung di terminal, gunakan **Pengaturan → Opsi mesin lainnya → Tampilkan proses pi-web secara langsung di terminal**, atau mulai pi dengan `--no-pi-web-live`.

## Kelola pi-web dari pi

`/pi-web` menampilkan apakah pi-web sedang berjalan, beserta alamatnya. Perintah ini punya subperintah berikut:

| Perintah | Fungsinya |
|---|---|
| `/pi-web status` | Menampilkan status dan alamat, lengkap dengan token |
| `/pi-web start`, `stop`, `restart` | Memulai, menghentikan, atau memulai ulang pi-web |
| `/pi-web install` | Memasang program jika npm belum memasangnya, atau jika versinya lebih lama daripada paketnya. [Kapan Anda memerlukannya](install.md#with-npm-12) |
| `/pi-web update` | Memasang versi terbaru lalu memulai ulang |
| `/pi-web uninstall` | Bertanya dulu, lalu menghapus pi-web. [Apa yang tetap disimpan](install.md#uninstall) |
| `/pi-web token` | Menampilkan token akses |
| `/pi-web set-token TOKEN` | Mengubahnya, setelah dimulai ulang |
| `/pi-web version`, `path` | Menampilkan versi, atau lokasi program |
| `/pi-web remote` | Sama dengan `/remote` |
