# Menggunakan terminal di browser

pi-web punya terminal sungguhan, di bawah chat. Gunakan untuk memeriksa sesuatu sendiri, menjalankan dev server, atau mengetik kata sandi, tanpa meninggalkan halaman.

> **Siapa pun yang bisa memakai pi-web Anda juga bisa memakai terminalnya,** dengan hak akses Anda di komputer tersebut. Batasan yang Anda pasang di dalam pi tidak berlaku untuk terminal. [Selengkapnya tentang ini](security.md#the-terminal-and-commands)

## Membukanya

- **Di komputer atau tablet dengan posisi lanskap:** klik tombol **>_** di bagian atas, atau tekan `` Ctrl+` ``, di Mac juga sama.
- **Di ponsel atau tablet dengan posisi potret:** pilih **Terminal** di menu sesi (**⋯**). Terminal akan memenuhi layar.

Shell pertama dimulai saat Anda membuka terminal, di folder sesi tersebut. Shell yang dipakai adalah shell yang biasa Anda gunakan, atau PowerShell di Windows.

| Untuk | Lakukan ini |
|---|---|
| Membuka shell lain | Klik **+**. Maksimal 8 bisa berjalan sekaligus |
| Meninggikan panel | Seret tepi atasnya, atau klik **Ukuran penuh** |
| Menyembunyikan panel | Klik tanda panah di kanan, di ponsel **✕**. Shell tetap berjalan |
| Mengakhiri shell | Klik ikon tempat sampah, atau ketik `exit`. Di ponsel, **Akhiri terminal** ada di menu **⋯** |

Salin dan tempel bekerja seperti di terminal lain. Di Linux dan Windows, `Ctrl+C` menyalin jika ada teks yang dipilih, dan menghentikan program jika tidak ada.

Di layar sentuh ada tombol tambahan untuk Esc, Tab, Ctrl, Alt, dan tombol panah, serta tombol untuk menyalin dan menempel. Tombol salin menampilkan output sebagai teks, sehingga Anda bisa memilih sebagian darinya.

## Menunjukkan sesuatu kepada pi

pi tidak melihat isi terminal. Untuk menunjukkan sesuatu kepadanya, pilih teksnya lalu pilih **Tambahkan ke chat**. Teks itu akan masuk ke kotak pesan sebagai kutipan, dan Anda bisa menulis pertanyaan di bawahnya.

Kalau ingin menjalankan satu perintah saja dan menampilkan outputnya di chat, ketik [`!` diikuti perintahnya](chat.md#run-a-command-yourself) di kotak pesan.

## Berapa lama shell berjalan

Shell tetap berjalan saat Anda menyembunyikan panel, menutup halaman, atau kehilangan koneksi. Kembalilah nanti, bisa juga dari perangkat lain, dan shell itu masih ada beserta output terbarunya. Semua sesi di folder yang sama berbagi shell.

Shell berakhir ketika

- Anda mengakhirinya, atau mengetik `exit`
- Anda mematikan terminal
- pi-web berhenti, dimulai ulang, atau diperbarui, kecuali jika shell dipertahankan seperti dijelaskan di bawah

### Di Linux, shell tetap berjalan saat pi-web dimulai ulang

Mulai beta.63, shell Anda beserta program di dalamnya tetap berjalan saat pi-web dimulai ulang, diperbarui, atau crash. Halaman akan tersambung lagi ke shell tersebut. Untuk ini, pi-web harus berjalan sebagai layanan systemd, seperti yang disiapkan oleh installer.

- Shell yang Anda buka dengan versi lama tetap berakhir saat pembaruan ke beta.63.
- `/pi-web stop` dan menghapus instalasi akan mengakhiri semua shell. Shell juga berakhir jika pi-web tidak aktif selama 10 menit, dan saat komputer dimulai ulang.
- Di beta.63, [jendela pembaruan](install.md#update) juga menghitung shell yang tetap berjalan. Mulai beta.64, yang dihitung hanya shell yang akan berakhir.

**Di Mac,** shell juga tetap berjalan mulai beta.65, tetapi tidak di semua folder, misalnya Desktop atau Documents. [Yang perlu diketahui](install.md#on-a-mac-they-go-on-too)

Di Windows dan pada pi-web yang Anda jalankan secara manual, semua shell berakhir bersama pi-web.

## Mematikannya

Terminal aktif secara default. Tidak ada shell yang dimulai sebelum ada yang membukanya. Untuk mematikannya, buka **Pengaturan → Terminal**. Tindakan itu juga mengakhiri semua shell yang terbuka.

Ini bukan kunci: siapa pun yang bisa memakai pi-web Anda dapat mengaktifkannya lagi.

## Perlu diketahui

- Di pi-web, terminal hanya berjalan di komputer yang pi-web-nya Anda buka. Sesi di [mesin lain](machines.md) tidak memiliki tombol terminal di sana. [Situs web piremotecontrol](remote-access.md#open-a-terminal-through-the-website) punya terminal sendiri untuk komputer yang terhubung.
- Apa yang Anda lakukan di terminal tidak disimpan dalam sesi.
- pi di terminal ini bekerja seperti di terminal lainnya. [Berpindah antara terminal dan browser](terminal.md)
