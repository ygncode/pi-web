# Guna terminal dalam pelayar

pi-web mempunyai terminal sebenar, di bawah sembang. Gunakannya untuk melihat sesuatu sendiri, memulakan pelayan pembangunan atau menaip kata laluan, tanpa meninggalkan halaman.

> **Sesiapa yang boleh menggunakan pi-web anda boleh menggunakan terminal,** dengan hak anda pada komputer itu. Had yang anda tetapkan dalam pi tidak terpakai pada terminal. [Lagi tentang hal ini](security.md#the-terminal-and-commands)

## Buka terminal

- **Pada komputer atau tablet dalam orientasi landskap:** klik butang **>_** di bahagian atas, atau tekan `` Ctrl+` ``, juga pada Mac.
- **Pada telefon atau tablet dalam orientasi potret:** pilih **Terminal** dalam menu sesi (**⋯**). Terminal akan memenuhi skrin.

Shell pertama bermula apabila anda membuka terminal, dalam folder sesi itu. Ia ialah shell yang biasa anda gunakan, atau PowerShell pada Windows.

| Untuk | Lakukan ini |
|---|---|
| Membuka shell lain | Klik **+**. Hingga 8 shell boleh berjalan serentak |
| Meninggikan panel | Seret tepi atasnya, atau klik **Saiz penuh** |
| Menyembunyikan panel | Klik anak panah di sebelah kanan, atau **✕** pada telefon. Shell terus berjalan |
| Menamatkan shell | Klik tong sampah, atau taip `exit`. Pada telefon, **Tamatkan terminal** ada dalam menu **⋯** |

Salin dan tampal berfungsi seperti dalam terminal lain. Pada Linux dan Windows, `Ctrl+C` menyalin jika ada teks yang dipilih, dan menghentikan program jika tiada.

Pada skrin sentuh, ada kekunci tambahan untuk Esc, Tab, Ctrl, Alt dan anak panah, serta butang untuk menyalin dan menampal. Butang salin memaparkan output sebagai teks, supaya anda boleh memilih sebahagian daripadanya.

## Tunjukkan sesuatu kepada pi

pi tidak nampak terminal. Untuk menunjukkan sesuatu kepadanya, pilih teks itu dan pilih **Tambah ke sembang**. Teks itu kemudian berada dalam kotak mesej sebagai petikan, dan anda boleh menulis soalan anda di bawahnya.

Untuk menjalankan satu perintah sahaja dan mendapat outputnya dalam sembang, taip [`!` dan perintah itu](chat.md#run-a-command-yourself) dalam kotak mesej.

## Berapa lama shell berjalan

Shell terus berjalan apabila anda menyembunyikan panel, menutup halaman atau terputus sambungan. Kembalilah kemudian, juga dari peranti lain, dan shell itu masih ada dengan output terkininya. Semua sesi dalam folder yang sama berkongsi shell.

Shell tamat apabila

- anda menamatkannya, atau menaip `exit`
- pi-web berhenti, dimulakan semula atau dikemas kini. [Tetingkap kemas kini](install.md#update) menyatakan berapa banyak shell yang terbuka
- anda mematikan terminal

## Matikan terminal

Terminal dihidupkan secara lalai. Tiada shell bermula sehingga seseorang membukanya. Untuk mematikan terminal, buka **Tetapan → Terminal**. Tindakan itu juga menamatkan setiap shell yang terbuka.

Ini bukan kunci keselamatan: sesiapa yang boleh menggunakan pi-web anda boleh menghidupkannya semula.

## Perkara yang baik untuk diketahui

- Dalam pi-web, terminal hanya berjalan pada komputer yang pi-web-nya anda buka. Sesi pada [mesin lain](machines.md) tidak mempunyai butang terminal di sana. [Laman web piremotecontrol](remote-access.md#open-a-terminal-through-the-website) mempunyai terminalnya sendiri untuk komputer yang disambungkan.
- Apa yang anda lakukan dalam terminal tidak disimpan dalam sesi.
- pi dalam terminal ini berfungsi seperti dalam terminal lain. [Beralih antara terminal dan pelayar](terminal.md)
