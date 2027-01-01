# Menggunakan terminal di browser

pi-web punya terminal sungguhan, di bawah chat. Gunakan untuk memeriksa sesuatu sendiri, menjalankan dev server, atau mengetik kata sandi tanpa meninggalkan halaman.

> **Siapa pun yang bisa menggunakan pi-web Anda bisa menggunakan terminal,** dengan hak akses Anda di komputer tersebut. Batasan yang Anda atur di dalam pi tidak berlaku untuk terminal. [Selengkapnya tentang hal ini](security.md#the-terminal-and-commands)

## Membuka terminal

- **Di komputer atau tablet dalam posisi lanskap:** klik tombol **>_** di bagian atas, atau tekan `` Ctrl+` ``, juga di Mac.
- **Di ponsel atau tablet dalam posisi potret:** pilih **Terminal** di menu sesi (**⋯**). Terminal akan memenuhi layar.

Shell pertama dimulai saat Anda membuka terminal, di folder sesi tersebut. Shell yang dipakai adalah shell yang biasa Anda gunakan, atau PowerShell di Windows.

| Untuk | Lakukan ini |
|---|---|
| Membuka shell lain | Klik **+**. Maksimal 8 bisa berjalan sekaligus |
| Meninggikan panel | Seret tepi atasnya, atau klik **Ukuran penuh** |
| Menyembunyikan panel | Klik panah di sebelah kanan, di ponsel **✕**. Shell tetap berjalan |
| Mengakhiri shell | Klik tempat sampah, atau ketik `exit`. Di ponsel, **Akhiri terminal** ada di menu **⋯** |

Salin dan tempel berfungsi seperti di terminal lain. Di Linux dan Windows, `Ctrl+C` menyalin jika ada teks yang dipilih, dan menghentikan program jika tidak ada.

Di layar sentuh ada tombol tambahan untuk Esc, Tab, Ctrl, Alt, dan tombol panah, serta tombol untuk menyalin dan menempel. Tombol salin menampilkan output sebagai teks, sehingga Anda bisa memilih sebagian.

## Menunjukkan sesuatu kepada pi

pi tidak melihat terminal. Untuk menunjukkan sesuatu kepadanya, pilih teksnya lalu pilih **Tambahkan ke chat**. Teks itu kemudian muncul di kotak pesan sebagai kutipan, dan Anda bisa menulis pertanyaan di bawahnya.

Untuk menjalankan satu perintah dan menampilkan outputnya di chat, ketik saja [`!` diikuti perintahnya](chat.md#run-a-command-yourself) di kotak pesan.

## Berapa lama shell berjalan

Shell tetap berjalan saat Anda menyembunyikan panel, menutup halaman, atau kehilangan koneksi. Kembalilah nanti, bisa juga dari perangkat lain, dan shell masih ada beserta output terbarunya. Semua sesi di folder yang sama berbagi shell.

Shell berakhir ketika

- Anda mengakhirinya, atau mengetik `exit`
- Anda menonaktifkan terminal
- pi-web berhenti, dimulai ulang, atau diperbarui, kecuali shell dipertahankan seperti dijelaskan di bawah

### Di Linux, shell tetap berjalan saat pi-web dimulai ulang

Mulai beta.63, shell Anda dan program di dalamnya tetap berjalan saat pi-web dimulai ulang, diperbarui, atau crash. Halaman akan tersambung lagi ke shell tersebut. Ini memerlukan pi-web yang berjalan sebagai layanan systemd, seperti yang disiapkan oleh penginstal.

- Shell yang Anda buka dengan versi lama tetap berakhir saat pembaruan ke beta.63.
- `/pi-web stop` dan pencopotan pi-web mengakhiri semua shell. Shell juga berakhir jika pi-web tidak kembali selama 10 menit, dan saat komputer dimulai ulang.
- Di beta.63, [jendela pembaruan](install.md#update) juga menghitung shell yang tetap berjalan. Mulai beta.64, yang dihitung hanya shell yang akan berakhir.

Di macOS, di Windows, dan pada pi-web yang Anda jalankan secara manual, semua shell berakhir bersama pi-web.

## Menonaktifkan terminal

Terminal aktif secara default. Tidak ada shell yang dimulai sebelum seseorang membukanya. Untuk menonaktifkannya, buka **Pengaturan → Terminal**. Tindakan ini juga mengakhiri semua shell yang terbuka.

Ini bukan kunci: siapa pun yang bisa menggunakan pi-web Anda bisa mengaktifkannya lagi.

## Perlu diketahui

- Di pi-web, terminal hanya berjalan di komputer yang pi-web-nya Anda buka. Sesi di [mesin lain](machines.md) tidak memiliki tombol terminal di sana. [Situs web piremotecontrol](remote-access.md#open-a-terminal-through-the-website) punya terminal sendiri untuk komputer yang terhubung.
- Apa yang Anda lakukan di terminal tidak disimpan dalam sesi.
- pi di terminal ini bekerja seperti di terminal lain. [Beralih antara terminal dan browser](terminal.md)
