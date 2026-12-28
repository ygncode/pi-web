# Bertukar antara terminal dan pelayar

pi-web dan pi dalam terminal menggunakan fail sesi yang sama. Anda boleh mula di satu tempat dan sambung di tempat yang lain.

## Dari terminal ke pelayar

Taip salah satu arahan ini dalam pi:

| Arahan | Fungsinya |
|---|---|
| `/web` | Membuka sesi ini dalam pelayar. Melalui SSH, ia memaparkan alamatnya sahaja |
| `/remote` | Memaparkan kod untuk diimbas, supaya sesi ini boleh dibuka pada [telefon anda](phone.md) |

Anda juga boleh buka pi-web dan pilih sesi itu di bar sisi. Mesej baharu dari terminal akan muncul sebaik sahaja ia tiba.

## Dari pelayar ke terminal

Pilih **Sambung melalui Terminal** dalam menu sesi (**⋯**). Ia menyalin arahan seperti di bawah, lengkap dengan ID sesi:

```bash
pi --session 019e3ac3-0c51-75d2-a0bc-eea64c863983
```

Jalankannya pada komputer yang menyimpan sesi itu, dalam folder projek.

## Sesi yang sama di kedua-dua tempat

Anda boleh biarkan sesi terbuka di kedua-dua tempat:

- Apabila pi-web yang menjalankannya, terminal memaparkan jawapan di atas kotak input semasa jawapan itu sedang ditulis. Selepas itu, mesej tersebut turut menjadi sebahagian daripada sesi terminal.
- Apabila terminal yang menjalankannya, pi-web memaparkan kemajuannya. Mesej yang anda hantar dari pelayar akan menunggu dalam baris gilir sehingga larian itu selesai.
- Jika anda menghantar mesej dalam terminal semasa pi-web sedang menjawab, pi mengekalkan teks anda dalam editor dan meminta anda tunggu. Dengan cara ini, kedua-duanya tidak menulis ganti antara satu sama lain.

`/refresh` dalam pi memuatkan mesej dari pelayar secara manual, jika anda memerlukannya.

Untuk mematikan jawapan langsung dalam terminal, gunakan **Tetapan → Pilihan mesin lain → Papar larian pi-web secara langsung dalam terminal**, atau mulakan pi dengan `--no-pi-web-live`.

## Urus pi-web dari pi

`/pi-web` memaparkan sama ada pi-web sedang berjalan, serta alamatnya. Ia mempunyai subarahan berikut:

| Arahan | Fungsinya |
|---|---|
| `/pi-web status` | Memaparkan status dan alamat, berserta token |
| `/pi-web start`, `stop`, `restart` | Memulakan, menghentikan atau memulakan semula pi-web |
| `/pi-web update` | Memasang versi terbaharu dan memulakan semula |
| `/pi-web token` | Memaparkan token akses |
| `/pi-web set-token TOKEN` | Menukar token, berkuat kuasa selepas dimulakan semula |
| `/pi-web version`, `path` | Memaparkan versi, atau lokasi program |
| `/pi-web remote` | Sama seperti `/remote` |
