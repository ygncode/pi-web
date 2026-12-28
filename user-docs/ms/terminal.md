# Beralih antara terminal dan pelayar

pi-web dan pi dalam terminal menggunakan fail sesi yang sama. Anda boleh mula di satu tempat dan sambung di tempat yang satu lagi.

## Dari terminal ke pelayar

Taip salah satu daripada ini dalam pi:

| Arahan | Fungsinya |
|---|---|
| `/web` | Membuka sesi ini dalam pelayar. Melalui SSH, ia memaparkan alamatnya sahaja |
| `/remote` | Memaparkan kod untuk diimbas, bagi membuka sesi ini pada [telefon anda](phone.md) |

Atau buka pi-web dan pilih sesi tersebut di bar sisi. Anda akan melihat mesej baharu dari terminal sebaik sahaja ia tiba.

## Dari pelayar ke terminal

Pilih **Sambung melalui Terminal** dalam menu sesi (**⋯**). Ia menyalin arahan seperti ini, beserta ID sesi tersebut:

```bash
pi --session 019e3ac3-0c51-75d2-a0bc-eea64c863983
```

Jalankannya pada komputer yang mempunyai sesi tersebut, di dalam folder projek.

## Sesi yang sama di kedua-dua tempat

Anda boleh membiarkan satu sesi terbuka di kedua-dua tempat:

- Apabila pi-web menjalankannya, terminal memaparkan jawapan di atas kotak inputnya semasa ia sedang ditulis. Selepas itu, mesej-mesej tersebut menjadi sebahagian daripada sesi terminal juga.
- Apabila terminal menjalankannya, pi-web memaparkan kemajuannya. Mesej yang anda hantar dari pelayar akan menunggu dalam baris gilir sehingga larian tersebut selesai.
- Jika anda menghantar mesej dalam terminal semasa pi-web sedang menjawab, pi menyimpan teks anda dalam editor dan meminta anda menunggu. Dengan cara ini, kedua-duanya tidak menindih satu sama lain.

`/refresh` dalam pi memuatkan mesej dari pelayar secara manual, jika anda memerlukannya.

Untuk mematikan paparan jawapan secara langsung dalam terminal, gunakan **Tetapan → Pilihan mesin lain → Papar larian pi-web secara langsung dalam terminal**, atau mulakan pi dengan `--no-pi-web-live`.

## Urus pi-web dari pi

`/pi-web` memaparkan sama ada pi-web sedang berjalan, beserta alamat-alamatnya. Ia mempunyai subarahan berikut:

| Arahan | Fungsinya |
|---|---|
| `/pi-web status` | Memaparkan status dan alamat-alamat, beserta token |
| `/pi-web start`, `stop`, `restart` | Memulakan, menghentikan atau memulakan semula pi-web |
| `/pi-web install` | Memasang program jika npm tidak memasangnya, atau jika versinya lebih lama daripada pakej. [Bila anda memerlukannya](install.md#with-npm-12) |
| `/pi-web update` | Memasang versi terbaharu dan memulakan semula |
| `/pi-web uninstall` | Bertanya terlebih dahulu, kemudian membuang pi-web. [Apa yang dikekalkan](install.md#uninstall) |
| `/pi-web token` | Memaparkan token akses |
| `/pi-web set-token TOKEN` | Menukarnya, selepas dimulakan semula |
| `/pi-web version`, `path` | Memaparkan versi, atau lokasi program tersebut |
| `/pi-web remote` | Sama seperti `/remote` |
