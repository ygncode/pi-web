# Guna pi pada beberapa mesin

Satu pi-web boleh menunjukkan dan menyambung sesi pi pada komputer anda yang lain, contohnya komputer meja dan pelayan di rumah. Anda buka pi-web pada satu mesin, dan ia bersambung dengan mesin lain melalui Tailscale.

[![Dalam satu bar sisi dengan dua mesin, sesi pada mesin kedua dibuka dan menjawab soalan](../assets/media/machines-poster-dark.webp)](../assets/media/machines-dark.mp4)

Setiap mesin menyimpan sesi, fail, alat dan log masuk modelnya sendiri. Tiada apa yang disalin antara mesin.

> **Sesiapa yang boleh menggunakan pi-web ini boleh menjalankan arahan pada setiap mesin yang anda tambahkan kepadanya.** Tambah hanya mesin milik anda, dan rahsiakan kedua-dua token. Akses berlaku sehala: mesin yang anda tambah tidak boleh menggunakan mesin ini.

## Tambah mesin

**Pada mesin yang anda mahu tambah:**

1. Pasang pi dan log masuk ke penyedia model.
2. Pasang Tailscale dan sertai rangkaian yang sama.
3. [Pasang pi-web](install.md).
4. Dalam pi, taip `/pi-web status` untuk mendapatkan alamatnya dan `/pi-web token` untuk tokennya. Gunakan alamat `remote:`, tanpa `?token=` dan apa yang selepasnya. Rupanya seperti `https://machine.tailnet.ts.net:31415`.

**Pada mesin tempat anda membuka pi-web:**

1. Buka **Tetapan → Mesin** dan pilih **Tambah mesin**.
2. Masukkan alamat dan token mesin yang satu lagi.
3. Pilih **Uji sambungan**, kemudian simpan.

pi-web ini memerlukan tokennya sendiri. Pemasang akan menciptanya. Jika `/pi-web token` tidak menunjukkan sebarang token, tetapkannya dengan `/pi-web set-token TOKEN` dan kemudian jalankan `/pi-web restart`.

## Tukar antara mesin

Kini ada butang mesin di bahagian bawah bar sisi, dalam ketiga-tiga tab.

![Menu mesin di bahagian bawah bar sisi, dengan "Semua mesin", mesin ini dan satu mesin yang disambungkan](../assets/media/machines-dark.webp)

- **Semua mesin** menunjukkan projek dan sesi setiap mesin dalam satu bar sisi, dan `⌘K` mencari dalam kesemuanya.
- Pilih satu mesin untuk melihat mesin itu sahaja. Pelayar akan mengingati pilihan anda.
- **Dengan papan kekunci:** buka `⌘K`, tahan `⌘` untuk melihat nombor di sebelah setiap mesin, dan tekan nombor itu, contohnya `⌘1`. Pada Windows dan Linux, gunakan `Ctrl`.
- **Untuk mencari mesin yang tidak sibuk:** menu dan `⌘K` menunjukkan berapa banyak CPU dan memori yang digunakan oleh setiap mesin. Mesin yang tidak menjawab dalam masa yang ditetapkan akan menunjukkan **Sedia** sebagai ganti. Di [laman web piremotecontrol](remote-access.md#the-piremotecontrol-website), nombor itu tamat selepas kira-kira seminit; buka senarai sekali lagi untuk melihat nombor baharu. Untuk menyembunyikan nombor itu, matikan **Tetapan → Paparan sesi → Tunjukkan penggunaan CPU dan memori**.

**Tanya pi sejauh mana sibuknya mesin anda.** Ia akan memberitahu anda CPU, memori dan ruang cakera kosong bagi komputer ini dan setiap mesin yang anda tambahkan kepada pi-web ini. Cakera yang dimaksudkan ialah cakera yang menyimpan folder pi dan sesi anda. Mesin yang tidak menjawab akan disebut namanya. Mesin dengan pi-web yang lebih lama hanya menunjukkan peratusan sehingga anda mengemas kininya. Mesin yang hanya berada di [laman web piremotecontrol](remote-access.md#the-piremotecontrol-website) tidak disertakan. Ini memerlukan [skill](pi-web-ctl.md) yang disertakan bersama pakej pi.

Kotak mesej memberitahu pada mesin mana sesi itu dijalankan. Mulai beta.65, klik nama di situ untuk melihat CPU dan memori mesin tersebut. Fail, git, nota, model dan pelayan MCP sesi itu ialah yang ada pada mesin tersebut.

Anda boleh membuka sesi daripada mesin yang berlainan dalam tab yang berlainan. Gunakan alamat Tailscale untuk itu: melalui `http://127.0.0.1`, pelayar mungkin berhenti memuatkan pada tab ketiga.

Sesebuah sesi juga boleh memulakan dan menyemak sesi pada mesin anda yang lain. [Satu sesi mengurus yang lain](manage-sessions.md#on-your-other-machines)

[Terminal](browser-terminal.md) dan [pratonton](preview.md) hanya berfungsi pada mesin yang pi-webnya anda buka. Untuk menjalankan arahan pada mesin lain, taip [`!` dan arahan itu](chat.md#run-a-command-yourself) dalam salah satu sesinya.

## Pemberitahuan

Hidupkan [pemberitahuan](phone.md#get-a-message-when-pi-is-done) sekali sahaja, pada pi-web yang anda gunakan. Selepas itu, anda juga akan mendapat pemberitahuan apabila sesi selesai pada mesin lain, beserta nama mesin itu. Ketik pemberitahuan untuk membuka sesi di sana. Apabila beberapa sesi selesai, pemberitahuan itu [mengiranya](phone.md#get-a-message-when-pi-is-done).

- Kedua-dua mesin memerlukan beta.50 atau yang lebih baharu.
- Jika sambungan ke mesin itu terputus, pemberitahuan boleh sampai lewat sehingga 5 minit. Selepas tempoh itu, ia tidak akan dihantar.
- Jika sesuatu peranti mendapat setiap pemberitahuan dua kali, anda turut menghidupkannya di alamat mesin yang satu lagi itu. Matikannya di sana.

## Tetapan

**Tetapan** dalam pi-web yang anda buka meliputi semua mesin:

- **Satu tetapan untuk semua:** tema, fon, bahasa, pemberitahuan dan apa yang ditunjukkan oleh sesi.
- **Satu bagi setiap mesin:** model lalai, pelayan MCP, jadual, tajuk sesi, model yang menerangkan diff dan beberapa lagi. Pilih mesin di bahagian atas seksyen itu.

Anda tidak boleh mengubah tetapan mesin yang berada di luar talian.

## Status mesin

| Status | Apa yang perlu dibuat |
|---|---|
| Sedia | Tiada |
| Luar talian | Pastikan mesin itu dihidupkan, disambungkan ke Tailscale dan menjalankan pi-web. Mesin lain tetap berfungsi |
| Token ditolak | Tokennya telah berubah. Edit mesin itu dan masukkan token baharu |
| Memerlukan kemas kini pi-web | Kemas kininya, lihat di bawah |
| pi tiada model yang boleh digunakan | Log masuk ke penyedia model dalam pi pada mesin itu |

## Kemas kini pi-web pada mesin anda

**Tetapan → Mesin** menunjukkan versi setiap mesin. **Semak kemas kini** mencari versi baharu, **Kemas kini** mengemas kini satu mesin, dan **Kemas kini semua** mengemas kini setiap mesin yang memerlukannya. Anda boleh menutup halaman itu sementara menunggu.

- pi-web dimulakan semula pada setiap mesin. Ini **menghentikan run yang dimulakannya di situ dan menamatkan [terminal](browser-terminal.md) yang dibukanya**. Anda akan melihat bilangannya sebelum anda mengesahkan. [Pada Linux](install.md#on-linux-sessions-go-on-while-pi-web-restarts), dan [pada Mac](install.md#on-a-mac-they-go-on-too) mulai beta.65, sesi dan terminal boleh terus berjalan; yang itu tidak dikira di sini.
- Program yang dimulakan pi di latar belakang, seperti pelayan pembangunan atau binaan yang panjang, juga boleh tamat. Mulai beta.60, anda boleh melihat berapa banyak tugas latar belakang yang akan membangunkan pi apabila selesai. pi-web hanya tahu tentang tugas yang dilaporkan oleh extension pi, jadi program lain boleh tamat tanpa disebut.
- Jika sesi atau terminal lain bermula sementara itu, pi-web tidak akan dimulakan semula, supaya sesi atau terminal itu tidak dihentikan. Kemas kini sekali lagi kemudian.
- **Kemas kini semua** mengemas kini mesin yang anda gunakan paling akhir. Jika satu kemas kini gagal, ia berhenti di situ dan menunjukkan sebabnya.
- Mesin yang berada di luar talian, menolak tokennya atau menjalankan binaan pembangunan tidak disertakan.
- Jika anda memulakan pi-web secara manual pada sesuatu mesin, mulakannya semula di situ sendiri selepas kemas kini.

## Matikan halaman sesebuah mesin

Mesin yang anda gunakan hanya melalui pi-web lain tidak memerlukan halamannya sendiri. Dalam mod **headless**, ia tetap berfungsi untuk pi-web utama anda, tetapi alamatnya sendiri tidak menunjukkan sebarang halaman dan log masuk.

1. Tambah mesin itu ke pi-web utama anda dahulu, dan pastikan statusnya **Sedia**.
2. Pada mesin itu, tambah baris ini ke `~/.config/pi-web/env`:

   ```text
   PI_WEB_HEADLESS=1
   ```

3. Taip `/pi-web restart` dalam pi di situ. Ini menghentikan run yang dimulakan pi-web pada mesin itu.

Untuk membatalkannya, buang baris itu dan mulakan semula sekali lagi. Semasa pi-web utama anda dimatikan, anda tidak boleh mencapai mesin headless daripada pelayar. pi dalam terminalnya masih berfungsi.

## Alih keluar mesin

**Alih keluar** dalam **Tetapan → Mesin** membuang mesin daripada senarai. Sesinya kekal pada mesin itu.

Mesin yang satu lagi tidak tahu bahawa ia telah dialih keluar. Jika anda kehilangan komputer yang anda tambahkan mesin itu kepadanya, tukar token pada mesin yang boleh dicapai oleh komputer itu, dan mulakan semula pi-web di situ. Token yang anda masukkan disimpan dalam `~/.pi/agent/pi-web/machines.json`, yang hanya boleh dibaca oleh pengguna anda.
