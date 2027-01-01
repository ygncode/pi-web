# Guna pi pada beberapa mesin

Satu pi-web boleh memaparkan dan menyambung sesi pi pada komputer anda yang lain, contohnya komputer meja dan pelayan di rumah. Anda buka pi-web pada satu mesin, dan ia menyambung ke mesin lain melalui Tailscale.

[![Dalam satu bar sisi dengan dua mesin, sesi pada mesin kedua dibuka dan menjawab soalan](../assets/media/machines-poster-dark.webp)](../assets/media/machines-dark.mp4)

Setiap mesin menyimpan sesi, fail, alat dan log masuk modelnya sendiri. Tiada apa-apa yang disalin antara mesin.

> **Sesiapa yang boleh menggunakan pi-web ini boleh menjalankan arahan pada setiap mesin yang anda tambah padanya.** Tambah hanya mesin milik anda sendiri, dan rahsiakan kedua-dua token. Aksesnya sehala: mesin yang anda tambah tidak boleh menggunakan mesin ini.

## Tambah mesin

**Pada mesin yang anda mahu tambah:**

1. Pasang pi dan log masuk ke penyedia model.
2. Pasang Tailscale dan sertai rangkaian yang sama.
3. [Pasang pi-web](install.md).
4. Dalam pi, taip `/pi-web status` untuk mendapatkan alamatnya dan `/pi-web token` untuk mendapatkan tokennya. Gunakan alamat `remote:`, tanpa `?token=` dan apa-apa selepasnya. Rupanya seperti `https://machine.tailnet.ts.net:31415`.

**Pada mesin tempat anda membuka pi-web:**

1. Buka **Tetapan → Mesin** dan pilih **Tambah mesin**.
2. Masukkan alamat dan token mesin yang satu lagi.
3. Pilih **Uji sambungan**, kemudian simpan.

pi-web ini memerlukan tokennya sendiri. Pemasang akan menciptanya. Jika `/pi-web token` tidak menunjukkan sebarang token, tetapkannya dengan `/pi-web set-token TOKEN` dan kemudian jalankan `/pi-web restart`.

## Bertukar antara mesin

Kini ada butang mesin di bahagian bawah bar sisi, dalam ketiga-tiga tab.

![Menu mesin di bahagian bawah bar sisi, dengan "Semua mesin", mesin ini dan satu mesin yang disambungkan](../assets/media/machines-dark.webp)

Gambar ini daripada versi terdahulu: menu itu kini kekal di dalam bar sisi.

- **Semua mesin** memaparkan projek dan sesi setiap mesin dalam satu bar sisi, dan `⌘K` mencari dalam kesemuanya.
- Pilih satu mesin untuk melihat mesin itu sahaja. Pelayar mengingati pilihan anda.
- **Dengan papan kekunci:** buka `⌘K`, tahan `⌘` untuk melihat nombor di sebelah setiap mesin, dan tekan nombor itu, contohnya `⌘1`. Pada Windows dan Linux, gunakan `Ctrl`.
- **Untuk mencari mesin yang tidak sibuk:** menu dan `⌘K` menunjukkan berapa banyak CPU dan memori yang digunakan oleh setiap mesin. Mesin yang tidak menjawab dalam masa yang ditetapkan menunjukkan **Sedia** sahaja. Untuk menyembunyikan angka itu, matikan **Tetapan → Paparan sesi → Tunjukkan penggunaan CPU dan memori**.

**Tanya pi sesibuk mana mesin anda.** Ia memberitahu anda CPU, memori dan ruang cakera kosong bagi komputer ini dan setiap mesin yang anda tambah pada pi-web ini. Cakera yang dimaksudkan ialah cakera yang mengandungi folder pi dan sesi anda. Mesin yang tidak menjawab akan disebut namanya. Mesin dengan pi-web yang lebih lama hanya menunjukkan peratusan sehingga anda mengemas kininya. Mesin yang hanya ada di [laman web piremotecontrol](remote-access.md#the-piremotecontrol-website) tidak disertakan. Ini memerlukan [skill](pi-web-ctl.md) yang disertakan dengan pakej pi.

Kotak mesej menyatakan pada mesin mana sesi itu berjalan. Fail, git, nota, model dan pelayan MCP sesi itu ialah yang ada pada mesin tersebut.

Anda boleh membuka sesi daripada mesin berlainan dalam tab berlainan. Gunakan alamat Tailscale untuk itu: melalui `http://127.0.0.1`, pelayar mungkin berhenti memuatkan halaman pada tab ketiga.

Sesi juga boleh memulakan dan menyemak sesi pada mesin anda yang lain. [Satu sesi mengurus yang lain](manage-sessions.md#on-your-other-machines)

[Terminal](browser-terminal.md) dan [pratonton](preview.md) hanya berfungsi pada mesin yang pi-webnya anda buka. Untuk menjalankan arahan pada mesin lain, taip [`!` dan arahan itu](chat.md#run-a-command-yourself) dalam salah satu sesinya.

## Pemberitahuan

Hidupkan [pemberitahuan](phone.md#get-a-message-when-pi-is-done) sekali sahaja, pada pi-web yang anda gunakan. Selepas itu anda juga menerima pemberitahuan apabila sesi pada mesin lain selesai, berserta nama mesin itu. Ketik untuk membuka sesi itu di sana. Apabila beberapa sesi selesai, pemberitahuan [menunjukkan bilangannya](phone.md#get-a-message-when-pi-is-done).

- Kedua-dua mesin memerlukan beta.50 atau lebih baharu.
- Jika sambungan ke mesin itu terputus, pemberitahuan boleh lewat sehingga 5 minit. Selepas tempoh itu, ia tidak dihantar.
- Jika peranti menerima setiap pemberitahuan dua kali, anda turut menghidupkannya di alamat mesin yang satu lagi itu sendiri. Matikannya di sana.

## Tetapan

**Tetapan** dalam pi-web yang anda buka meliputi semua mesin:

- **Satu tetapan untuk semua:** tema, fon, bahasa, pemberitahuan dan perkara yang dipaparkan dalam sesi.
- **Satu bagi setiap mesin:** model lalai, pelayan MCP, jadual, tajuk sesi, model yang menerangkan diff dan beberapa lagi. Pilih mesin di bahagian atas seksyen itu.

Anda tidak boleh mengubah tetapan mesin yang berada di luar talian.

## Status mesin

| Status | Apa yang perlu dilakukan |
|---|---|
| Sedia | Tiada apa-apa |
| Luar talian | Pastikan mesin itu dihidupkan, disambungkan ke Tailscale dan menjalankan pi-web. Mesin lain terus berfungsi |
| Token ditolak | Tokennya telah berubah. Edit mesin itu dan masukkan token baharu |
| Memerlukan kemas kini pi-web | Kemas kininya, lihat di bawah |
| pi tiada model yang boleh digunakan | Log masuk ke penyedia model dalam pi pada mesin itu |

## Kemas kini pi-web pada mesin anda

**Tetapan → Mesin** menunjukkan versi setiap mesin. **Semak kemas kini** mencari versi baharu, **Kemas kini** mengemas kini satu mesin, dan **Kemas kini semua** mengemas kini setiap mesin yang memerlukannya. Anda boleh menutup halaman itu sementara menunggu.

- pi-web dimulakan semula pada setiap mesin. Ini **menghentikan pelaksanaan yang dimulakannya di sana dan menamatkan [terminal](browser-terminal.md) yang terbuka**. Anda melihat bilangannya sebelum mengesahkan.
- Program yang dimulakan oleh pi di latar belakang, seperti pelayan pembangunan atau binaan yang lama, juga boleh tamat. Mulai beta.60, anda melihat berapa banyak kerja latar belakang yang akan membangunkan pi apabila selesai. pi-web hanya mengetahui kerja yang dilaporkan oleh sambungan pi, jadi program lain boleh tamat tanpa disebut.
- Jika sesi atau terminal lain bermula dalam masa itu, pi-web tidak dimulakan semula, supaya sesi atau terminal itu tidak terhenti. Kemas kini semula kemudian.
- **Kemas kini semua** mengemas kini mesin yang sedang anda gunakan paling akhir. Jika satu kemas kini gagal, ia berhenti di situ dan menunjukkan sebabnya.
- Mesin yang berada di luar talian, menolak tokennya atau menjalankan binaan pembangunan akan dilangkau.
- Jika anda memulakan pi-web secara manual pada sesuatu mesin, mulakannya semula sendiri di sana selepas kemas kini.

## Matikan halaman sesuatu mesin

Mesin yang anda gunakan hanya melalui pi-web lain tidak memerlukan halamannya sendiri. Dalam mod **headless**, ia terus berfungsi untuk pi-web utama anda, tetapi alamatnya sendiri tidak memaparkan halaman atau log masuk.

1. Tambah mesin itu pada pi-web utama anda dahulu, dan pastikan statusnya **Sedia**.
2. Pada mesin itu, tambah baris ini pada `~/.config/pi-web/env`:

   ```text
   PI_WEB_HEADLESS=1
   ```

3. Taip `/pi-web restart` dalam pi di sana. Ini menghentikan pelaksanaan yang dimulakan oleh pi-web pada mesin itu.

Untuk membatalkannya, buang baris itu dan mulakan semula sekali lagi. Semasa pi-web utama anda dimatikan, anda tidak boleh mencapai mesin headless daripada pelayar. pi dalam terminalnya masih berfungsi.

## Alih keluar mesin

**Alih keluar** dalam **Tetapan → Mesin** mengeluarkan mesin daripada senarai. Sesinya kekal pada mesin itu.

Mesin yang satu lagi tidak tahu bahawa ia telah dialih keluar. Jika anda kehilangan komputer tempat anda menambahnya, tukar token pada mesin yang boleh dicapai oleh komputer itu, dan mulakan semula pi-web di sana. Token yang anda masukkan disimpan dalam `~/.pi/agent/pi-web/machines.json`, yang hanya boleh dibaca oleh pengguna anda.
