# Berpindah antara terminal dan browser

pi-web dan pi di terminal memakai file sesi yang sama. Anda bisa mulai di salah satunya dan melanjutkan di yang lain.

## Dari terminal ke browser

Ketik salah satu perintah ini di pi:

| Perintah | Fungsinya |
|---|---|
| `/web` | Membuka sesi ini di browser. Lewat SSH, yang ditampilkan adalah alamatnya |
| `/remote` | Menampilkan kode untuk dipindai, guna membuka sesi ini di [ponsel Anda](phone.md) |

Atau buka pi-web dan pilih sesinya di sidebar. Pesan baru dari terminal langsung terlihat begitu masuk.

## Dari browser ke terminal

Pilih **Lanjutkan via Terminal** di menu sesi (**⋯**). Ini akan menyalin perintah seperti berikut, lengkap dengan ID sesinya:

```bash
pi --session 019e3ac3-0c51-75d2-a0bc-eea64c863983
```

Jalankan di komputer yang menyimpan sesi tersebut, di folder proyeknya.

## Sesi yang sama di keduanya

Anda bisa membiarkan satu sesi terbuka di kedua tempat:

- Saat pi-web yang menjalankannya, terminal menampilkan jawaban di atas kotak input selagi jawaban itu ditulis. Setelah itu, pesan-pesannya juga menjadi bagian dari sesi di terminal.
- Saat terminal yang menjalankannya, pi-web menampilkan progresnya. Pesan yang Anda kirim dari browser menunggu di antrean sampai proses tersebut selesai.
- Jika Anda mengirim pesan di terminal saat pi-web sedang menjawab, pi menahan teks Anda di editor dan meminta Anda menunggu. Dengan begitu, keduanya tidak saling menimpa tulisan.

`/refresh` di pi memuat pesan dari browser secara manual, jika suatu saat Anda memerlukannya.

Untuk mematikan jawaban langsung di terminal, gunakan **Pengaturan → Opsi mesin lainnya → Tampilkan proses pi-web secara langsung di terminal**, atau jalankan pi dengan `--no-pi-web-live`.

## Mengelola pi-web dari pi

`/pi-web` menampilkan apakah pi-web sedang berjalan, beserta alamatnya. Perintah ini punya subperintah berikut:

| Perintah | Fungsinya |
|---|---|
| `/pi-web status` | Menampilkan status dan alamat, beserta token |
| `/pi-web start`, `stop`, `restart` | Menjalankan, menghentikan, atau memulai ulang pi-web |
| `/pi-web update` | Memasang versi terbaru lalu memulai ulang |
| `/pi-web token` | Menampilkan token akses |
| `/pi-web set-token TOKEN` | Mengganti token, berlaku setelah dimulai ulang |
| `/pi-web version`, `path` | Menampilkan versi, atau lokasi programnya |
| `/pi-web remote` | Sama dengan `/remote` |
