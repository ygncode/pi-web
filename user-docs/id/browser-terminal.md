# Menggunakan terminal di browser

pi-web punya terminal sungguhan di bawah chat. Gunakan untuk memeriksa sesuatu sendiri, menjalankan server pengembangan, atau mengetik kata sandi, tanpa meninggalkan halaman.

> **Semua orang yang bisa menggunakan pi-web Anda bisa menggunakan terminal,** dengan hak akses Anda di komputer itu. Batasan yang Anda atur di dalam pi tidak berlaku untuk terminal. [Selengkapnya tentang hal ini](security.md#the-terminal-and-commands)

## Membukanya

- **Di komputer atau tablet dalam posisi lanskap:** klik tombol **>_** di bagian atas, atau tekan `` Ctrl+` ``, juga di Mac.
- **Di ponsel atau tablet dalam posisi potret:** pilih **Terminal** di menu sesi (**⋯**). Terminal akan memenuhi layar.

Shell pertama dimulai saat Anda membuka terminal, di folder sesi tersebut. Shell ini adalah shell yang biasa Anda gunakan, atau PowerShell di Windows.

| Untuk | Lakukan ini |
|---|---|
| Membuka shell lain | Klik **+**. Hingga 8 shell bisa berjalan bersamaan |
| Meninggikan panel | Seret tepi atasnya, atau klik **Ukuran penuh** |
| Menyembunyikan panel | Klik panah di sebelah kanan, atau **✕** di ponsel. Shell tetap berjalan |
| Mengakhiri shell | Klik ikon tempat sampah, atau ketik `exit`. Di ponsel, **Akhiri terminal** ada di menu **⋯** |

Salin dan tempel berfungsi seperti di terminal lain. Di Linux dan Windows, `Ctrl+C` menyalin jika ada teks yang dipilih, dan menghentikan program jika tidak ada.

Di layar sentuh ada tombol tambahan untuk Esc, Tab, Ctrl, Alt, dan tombol panah, serta tombol untuk menyalin dan menempel. Tombol salin menampilkan output sebagai teks, sehingga Anda bisa memilih sebagian darinya.

## Menunjukkan sesuatu kepada pi

pi tidak melihat isi terminal. Untuk menunjukkan sesuatu kepadanya, pilih teksnya lalu pilih **Tambahkan ke chat**. Teks itu akan muncul di kotak pesan sebagai kutipan, dan Anda bisa menulis pertanyaan di bawahnya.

Untuk menjalankan satu perintah saja dan menampilkan output-nya di chat, ketik [`!` diikuti perintahnya](chat.md#run-a-command-yourself) di kotak pesan.

## Berapa lama shell berjalan

Shell tetap berjalan saat Anda menyembunyikan panel, menutup halaman, atau kehilangan koneksi. Saat Anda kembali nanti, juga dari perangkat lain, shell itu masih ada beserta output terbarunya. Semua sesi di folder yang sama berbagi shell yang sama.

Shell berakhir saat

- Anda mengakhirinya, atau mengetik `exit`
- pi-web berhenti, dimulai ulang, atau diperbarui. [Jendela pembaruan](install.md#update) menunjukkan berapa banyak shell yang terbuka
- Anda menonaktifkan terminal

## Menonaktifkannya

Terminal aktif secara default. Tidak ada shell yang dimulai sampai seseorang membukanya. Untuk menonaktifkan terminal, buka **Pengaturan → Terminal**. Tindakan ini juga mengakhiri semua shell yang terbuka.

Ini bukan pengaman: siapa pun yang bisa menggunakan pi-web Anda bisa mengaktifkannya lagi.

## Perlu diketahui

- Di pi-web, terminal hanya berjalan di komputer yang pi-web-nya Anda buka. Sesi di [mesin lain](machines.md) tidak punya tombol terminal di sana. [Situs web piremotecontrol](remote-access.md#open-a-terminal-through-the-website) punya terminal sendiri untuk komputer yang terhubung.
- Apa yang Anda lakukan di terminal tidak disimpan dalam sesi.
- pi di terminal ini bekerja seperti di terminal lain. [Beralih antara terminal dan browser](terminal.md)
