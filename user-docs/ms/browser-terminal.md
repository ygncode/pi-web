# Guna terminal dalam pelayar

pi-web ada terminal sebenar di bawah sembang. Gunakannya untuk memeriksa sesuatu sendiri, memulakan dev server atau menaip kata laluan tanpa meninggalkan halaman.

> **Sesiapa yang boleh menggunakan pi-web anda boleh menggunakan terminal,** dengan hak anda pada komputer tersebut. Had yang anda tetapkan di dalam pi tidak terpakai pada terminal. [Maklumat lanjut](security.md#the-terminal-and-commands)

## Buka terminal

- **Pada komputer atau tablet dalam mod landskap:** klik butang **>_** di bahagian atas, atau tekan `` Ctrl+` ``, termasuk pada Mac.
- **Pada telefon atau tablet dalam mod potret:** pilih **Terminal** dalam menu sesi (**⋯**). Terminal akan memenuhi skrin.

Shell pertama bermula apabila anda membuka terminal, di dalam folder sesi. Ia ialah shell yang biasa anda gunakan, atau PowerShell pada Windows.

| Untuk | Buat begini |
|---|---|
| Buka shell lain | Klik **+**. Sehingga 8 boleh berjalan serentak |
| Tinggikan panel | Seret tepi atasnya, atau klik **Saiz penuh** |
| Sembunyikan panel | Klik anak panah di sebelah kanan, atau **✕** pada telefon. Shell terus berjalan |
| Tamatkan shell | Klik ikon tong sampah, atau taip `exit`. Pada telefon, **Tamatkan terminal** ada dalam menu **⋯** |

Salin dan tampal berfungsi seperti dalam terminal lain. Pada Linux dan Windows, `Ctrl+C` menyalin jika ada teks yang dipilih, dan menghentikan program jika tiada.

Pada skrin sentuh, ada kekunci tambahan untuk Esc, Tab, Ctrl, Alt dan anak panah, serta butang untuk salin dan tampal. Butang salin memaparkan output sebagai teks supaya anda boleh memilih sebahagian daripadanya.

## Tunjukkan sesuatu kepada pi

pi tidak nampak terminal. Untuk menunjukkan sesuatu kepadanya, pilih teks itu dan pilih **Tambah ke sembang**. Teks itu akan muncul dalam kotak mesej sebagai petikan, dan anda boleh menulis soalan di bawahnya.

Jika anda mahu menjalankan satu perintah sahaja dan melihat outputnya dalam sembang, taip [`!` diikuti perintah itu](chat.md#run-a-command-yourself) dalam kotak mesej.

## Berapa lama shell berjalan

Shell terus berjalan apabila anda menyembunyikan panel, menutup halaman atau terputus sambungan. Kembali kemudian, walaupun dari peranti lain, dan shell itu masih ada dengan output terkininya. Semua sesi dalam folder yang sama berkongsi shell.

Shell tamat apabila

- anda menamatkannya, atau menaip `exit`
- anda mematikan terminal
- pi-web berhenti, dimulakan semula atau dikemas kini, kecuali jika shell dikekalkan seperti yang diterangkan di bawah

### Pada Linux, shell terus berjalan semasa pi-web dimulakan semula

Mulai beta.63, shell anda dan program di dalamnya terus berjalan semasa pi-web dimulakan semula, dikemas kini atau ranap. Halaman akan bersambung semula dengannya. Ini memerlukan pi-web yang berjalan sebagai perkhidmatan systemd, seperti yang disediakan oleh pemasang.

- Shell yang anda buka dengan versi lama masih akan tamat apabila dikemas kini kepada beta.63.
- `/pi-web stop` dan penyahpasangan menamatkan semua shell. Shell juga tamat jika pi-web tidak kembali selama 10 minit, dan apabila komputer dimulakan semula.
- Dalam beta.63, [tetingkap kemas kini](install.md#update) turut mengira shell yang akan terus berjalan. Mulai beta.64, ia hanya mengira shell yang akan tamat.

Pada macOS, pada Windows dan dengan pi-web yang anda mulakan secara manual, semua shell tamat bersama pi-web.

## Matikan terminal

Terminal dihidupkan secara lalai. Tiada shell bermula sehingga seseorang membukanya. Untuk mematikan terminal, buka **Tetapan → Terminal**. Tindakan ini juga menamatkan semua shell yang terbuka.

Ini bukan kunci keselamatan: sesiapa yang boleh menggunakan pi-web anda boleh menghidupkannya semula.

## Elok diketahui

- Dalam pi-web, terminal hanya berjalan pada komputer yang pi-webnya anda buka. Sesi pada [mesin lain](machines.md) tidak mempunyai butang terminal di situ. [Laman web piremotecontrol](remote-access.md#open-a-terminal-through-the-website) ada terminal sendiri untuk komputer yang disambungkan.
- Apa yang anda buat dalam terminal tidak disimpan dalam sesi.
- pi dalam terminal ini berfungsi seperti dalam terminal lain. [Bertukar antara terminal dan pelayar](terminal.md)
