# Beralih antara terminal dan browser

pi-web dan pi di terminal memakai file sesi yang sama. Anda bisa memulai di salah satunya dan melanjutkan di yang lain.

> Mencari shell di dalam pi-web? Lihat [Gunakan terminal di browser](browser-terminal.md).

## Dari terminal ke browser

Ketik salah satu perintah ini di pi:

| Perintah | Fungsinya |
|---|---|
| `/web` | Membuka sesi ini di browser. Lewat SSH, yang ditampilkan adalah alamatnya |
| `/remote` | Menampilkan kode untuk dipindai, agar sesi ini terbuka di [ponsel Anda](phone.md) |

Atau buka pi-web dan pilih sesinya di bilah sisi. Pesan baru dari terminal langsung terlihat begitu masuk.

## Dari browser ke terminal

Pilih **Lanjutkan via Terminal** di menu sesi (**⋯**). Perintah seperti di bawah ini akan disalin, lengkap dengan ID sesinya:

```bash
pi --session 019e3ac3-0c51-75d2-a0bc-eea64c863983
```

Jalankan perintah itu di komputer tempat sesi tersebut tersimpan, di dalam folder proyek.

## Sesi yang sama di keduanya

Anda bisa membiarkan satu sesi terbuka di kedua tempat:

- Saat pi-web yang menjalankannya, terminal menampilkan jawaban di atas kotak input selagi jawaban itu ditulis. Setelah itu, pesan-pesannya juga menjadi bagian dari sesi di terminal.
- Saat terminal yang menjalankannya, pi-web menampilkan progresnya. Pesan yang Anda kirim dari browser menunggu di antrean sampai proses itu selesai.
- Jika Anda mengirim pesan di terminal saat pi-web sedang menjawab, pi menyimpan teks Anda di editor dan meminta Anda menunggu. Dengan begitu, keduanya tidak saling menimpa.

`/refresh` di pi memuat pesan dari browser secara manual, kalau suatu saat Anda membutuhkannya.

Untuk mematikan jawaban langsung di terminal, gunakan **Pengaturan → Opsi mesin lainnya → Tampilkan proses pi-web secara langsung di terminal**, atau jalankan pi dengan `--no-pi-web-live`.

## Kelola pi-web dari pi

`/pi-web` menampilkan apakah pi-web sedang berjalan, beserta alamat-alamatnya. Subperintahnya:

| Perintah | Fungsinya |
|---|---|
| `/pi-web status` | Menampilkan status dan alamat, beserta tokennya |
| `/pi-web start`, `stop`, `restart` | Memulai, menghentikan, atau memulai ulang pi-web |
| `/pi-web install` | Menginstal program jika npm tidak melakukannya, atau jika versinya lebih lama daripada paketnya. [Kapan Anda membutuhkannya](install.md#with-npm-12) |
| `/pi-web update` | Menginstal versi terbaru dan memulai ulang, tanpa bertanya dulu |
| `/pi-web uninstall` | Bertanya dulu, lalu menghapus pi-web. [Apa saja yang tetap disimpan](install.md#uninstall) |
| `/pi-web token` | Menampilkan token akses |
| `/pi-web set-token TOKEN` | Mengubah token akses, berlaku setelah pi-web dimulai ulang |
| `/pi-web version`, `path` | Menampilkan versi, atau lokasi program |
| `/pi-web remote` | Sama dengan `/remote` |
