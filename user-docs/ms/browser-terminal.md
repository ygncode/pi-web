# Gunakan terminal dalam pelayar

pi-web ada terminal sebenar, di bawah sembang. Gunakannya untuk memeriksa sesuatu sendiri, memulakan dev server atau menaip kata laluan, tanpa meninggalkan halaman.

> **Semua orang yang boleh menggunakan pi-web anda boleh menggunakan terminal itu,** dengan hak anda pada komputer tersebut. Had yang anda tetapkan dalam pi tidak terpakai padanya. [Maklumat lanjut tentang perkara ini](security.md#the-terminal-and-commands)

## Membukanya

- **Pada komputer atau tablet dalam mod landskap:** klik butang **>_** di bahagian atas, atau tekan `` Ctrl+` ``, juga pada Mac.
- **Pada telefon atau tablet dalam mod potret:** pilih **Terminal** dalam menu sesi (**⋯**). Ia memenuhi skrin.

Shell pertama bermula apabila anda membuka terminal, dalam folder sesi tersebut. Ia ialah shell yang biasa anda gunakan, atau PowerShell pada Windows.

| Untuk | Lakukan ini |
|---|---|
| Membuka shell lain | Klik **+**. Sehingga 8 boleh berjalan serentak |
| Meninggikan panel | Seret tepi atasnya, atau klik **Saiz penuh** |
| Menyembunyikan panel | Klik anak panah di sebelah kanan, pada telefon **✕**. Shell terus berjalan |
| Menamatkan shell | Klik ikon tong sampah, atau taip `exit`. Pada telefon, **Tamatkan terminal** ada dalam menu **⋯** |

Salin dan tampal berfungsi seperti dalam terminal lain. Pada Linux dan Windows, `Ctrl+C` menyalin jika ada teks yang dipilih, dan menghentikan program jika tiada.

Pada skrin sentuh, ada kekunci tambahan untuk Esc, Tab, Ctrl, Alt dan anak panah, serta butang untuk menyalin dan menampal. Butang salin memaparkan output sebagai teks, supaya anda boleh memilih sebahagian daripadanya.

## Tunjukkan sesuatu kepada pi

pi tidak nampak terminal. Untuk menunjukkan sesuatu kepadanya, pilih teks itu dan pilih **Tambah ke sembang**. Teks itu kemudian berada dalam kotak mesej sebagai petikan, dan anda boleh menulis soalan anda di bawahnya.

Untuk menjalankan satu arahan dan mendapatkan outputnya dalam sembang, sebaliknya taip [`!` dan arahan itu](chat.md#run-a-command-yourself) dalam kotak mesej.

## Berapa lama shell berjalan

Shell terus berjalan apabila anda menyembunyikan panel, menutup halaman atau terputus sambungan. Kembali kemudian, dari peranti lain pun boleh, dan ia masih ada dengan output terkininya. Semua sesi dalam folder yang sama berkongsi shell.

Shell tamat apabila

- anda menamatkannya, atau menaip `exit`
- anda mematikan terminal
- pi-web berhenti, dimulakan semula atau dikemas kini, kecuali jika shell itu dikekalkan seperti yang diterangkan di bawah

### Pada Linux, shell terus berjalan semasa pi-web dimulakan semula

Mulai beta.63, shell anda dan program di dalamnya terus berjalan semasa pi-web dimulakan semula, dikemas kini atau ranap. Halaman akan bersambung semula dengannya. Ini memerlukan pi-web yang berjalan sebagai servis systemd, seperti yang disediakan oleh pemasang.

- Shell yang anda buka dengan versi lebih lama masih tamat apabila dikemas kini ke beta.63.
- `/pi-web stop` dan menyahpasang menamatkan semua shell. Shell juga tamat jika pi-web tidak kembali selama 10 minit, dan apabila komputer dimulakan semula.
- Dalam beta.63, [tetingkap kemas kini](install.md#update) turut mengira shell yang akan terus berjalan. Mulai beta.64, ia hanya mengira shell yang akan tamat.

**Pada Mac,** shell juga terus berjalan mulai beta.65, tetapi bukan dalam semua folder, contohnya Desktop atau Documents. [Apa yang perlu diketahui](install.md#on-a-mac-they-go-on-too)

Pada Windows dan dengan pi-web yang anda mulakan secara manual, semua shell tamat bersama pi-web.

## Mematikannya

Terminal dihidupkan secara lalai. Tiada shell bermula sehingga seseorang membukanya. Untuk mematikannya, buka **Tetapan → Terminal**. Ini juga menamatkan setiap shell yang terbuka.

Ini bukan kunci: sesiapa yang boleh menggunakan pi-web anda boleh menghidupkannya semula.

## Elok diketahui

- Dalam pi-web, terminal hanya berjalan pada komputer yang pi-webnya anda buka. Sesi pada [mesin lain](machines.md) tidak mempunyai butang terminal di situ. [Laman web piremotecontrol](remote-access.md#open-a-terminal-through-the-website) mempunyai terminalnya sendiri untuk komputer yang disambungkan.
- Apa yang anda lakukan dalam terminal tidak disimpan dalam sesi.
- pi dalam terminal ini berfungsi seperti dalam mana-mana terminal lain. [Tukar antara terminal dan pelayar](terminal.md)
