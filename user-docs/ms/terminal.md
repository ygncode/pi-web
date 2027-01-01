# Bertukar antara terminal dan pelayar

pi-web dan pi dalam terminal menggunakan fail sesi yang sama. Anda boleh bermula di satu tempat dan menyambung di tempat yang lain.

> Mencari shell di dalam pi-web? Lihat [Guna terminal dalam pelayar](browser-terminal.md).

## Dari terminal ke pelayar

Taip salah satu daripada ini dalam pi:

| Arahan | Fungsinya |
|---|---|
| `/web` | Membuka sesi ini dalam pelayar. Melalui SSH, ia memaparkan alamatnya sahaja |
| `/remote` | Memaparkan kod untuk diimbas, bagi membuka sesi ini pada [telefon anda](phone.md) |

Atau buka pi-web dan pilih sesi itu di bar sisi. Anda akan melihat mesej baharu dari terminal sebaik sahaja ia tiba.

## Dari pelayar ke terminal

Pilih **Sambung melalui Terminal** dalam menu sesi (**⋯**). Ia menyalin arahan seperti yang berikut, dengan ID sesi tersebut:

```bash
pi --session 019e3ac3-0c51-75d2-a0bc-eea64c863983
```

Jalankan arahan itu pada komputer yang menyimpan sesi tersebut, dalam folder projek.

## Sesi yang sama di kedua-dua tempat

Anda boleh membiarkan satu sesi terbuka di kedua-dua tempat:

- Apabila pi-web yang menjalankannya, terminal memaparkan jawapan di atas kotak inputnya semasa jawapan itu ditulis. Selepas itu, mesej tersebut turut menjadi sebahagian daripada sesi terminal.
- Apabila terminal yang menjalankannya, pi-web memaparkan kemajuannya. Mesej yang anda hantar dari pelayar menunggu dalam baris gilir sehingga larian itu selesai.
- Jika anda menghantar mesej dalam terminal semasa pi-web sedang menjawab, pi mengekalkan teks anda dalam editor dan meminta anda menunggu. Dengan cara ini, kedua-duanya tidak menulis ganti satu sama lain.

`/refresh` dalam pi memuatkan mesej dari pelayar secara manual, sekiranya anda memerlukannya.

Untuk mematikan jawapan langsung dalam terminal, gunakan **Tetapan → Pilihan mesin lain → Papar larian pi-web secara langsung dalam terminal**, atau mulakan pi dengan `--no-pi-web-live`.

## Urus pi-web dari pi

`/pi-web` menunjukkan sama ada pi-web sedang berjalan, berserta alamatnya. Ia mempunyai subarahan berikut:

| Arahan | Fungsinya |
|---|---|
| `/pi-web status` | Memaparkan status dan alamat, berserta token |
| `/pi-web start`, `stop`, `restart` | Memulakan, menghentikan atau memulakan semula pi-web |
| `/pi-web install` | Memasang program jika npm tidak memasangnya, atau jika program itu lebih lama daripada pakej. [Bila anda memerlukannya](install.md#with-npm-12) |
| `/pi-web update` | Memasang versi terbaharu dan memulakan semula, tanpa bertanya dahulu |
| `/pi-web uninstall` | Bertanya dahulu, kemudian membuang pi-web. [Apa yang dikekalkan](install.md#uninstall) |
| `/pi-web token` | Memaparkan token akses |
| `/pi-web set-token TOKEN` | Menukar token itu, berkuat kuasa selepas dimulakan semula |
| `/pi-web version`, `path` | Memaparkan versi, atau lokasi program |
| `/pi-web remote` | Sama seperti `/remote` |
