# Berpindah antara terminal dan browser

pi-web dan pi di terminal memakai file sesi yang sama. Anda bisa mulai di salah satunya dan melanjutkan di yang lain.

## Dari terminal ke browser

Ketik salah satu perintah ini di pi:

| Perintah | Fungsinya |
|---|---|
| `/web` | Membuka sesi ini di browser. Lewat SSH, yang ditampilkan adalah alamatnya |
| `/remote` | Menampilkan kode untuk dipindai, agar sesi ini terbuka di [ponsel Anda](phone.md) |

Atau buka pi-web dan pilih sesinya di sidebar. Pesan baru dari terminal langsung muncul begitu masuk.

## Dari browser ke terminal

Pilih **Lanjutkan via Terminal** di menu sesi (**⋯**). Ini akan menyalin perintah seperti berikut, lengkap dengan ID sesinya:

```bash
pi --session 019e3ac3-0c51-75d2-a0bc-eea64c863983
```

Jalankan di komputer yang menyimpan sesi tersebut, di folder proyek.

## Sesi yang sama di keduanya

Anda bisa membiarkan sebuah sesi terbuka di kedua tempat:

- Saat pi-web yang menjalankannya, terminal menampilkan jawaban di atas kotak input selagi jawaban itu ditulis. Setelah selesai, pesan-pesannya juga menjadi bagian dari sesi terminal.
- Saat terminal yang menjalankannya, pi-web menampilkan prosesnya. Pesan yang Anda kirim dari browser menunggu di antrean sampai proses itu selesai.
- Jika Anda mengirim pesan di terminal selagi pi-web sedang menjawab, pi menahan teks Anda di editor dan meminta Anda menunggu. Dengan begitu, keduanya tidak saling menimpa.

`/refresh` di pi memuat pesan dari browser secara manual, kalau suatu saat Anda memerlukannya.

Untuk mematikan jawaban langsung di terminal, gunakan **Pengaturan → Opsi mesin lainnya → Tampilkan proses pi-web secara langsung di terminal**, atau jalankan pi dengan `--no-pi-web-live`.

## Mengelola pi-web dari pi

`/pi-web` menampilkan apakah pi-web sedang berjalan, beserta alamatnya. Subperintahnya sebagai berikut:

| Perintah | Fungsinya |
|---|---|
| `/pi-web status` | Menampilkan status dan alamat, beserta token |
| `/pi-web start`, `stop`, `restart` | Menjalankan, menghentikan, atau memulai ulang pi-web |
| `/pi-web update` | Memasang versi terbaru dan memulai ulang |
| `/pi-web token` | Menampilkan token akses |
| `/pi-web set-token TOKEN` | Mengganti token, berlaku setelah dimulai ulang |
| `/pi-web version`, `path` | Menampilkan versi, atau lokasi programnya |
| `/pi-web remote` | Sama dengan `/remote` |
