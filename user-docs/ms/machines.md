# Guna pi pada beberapa mesin

Satu pi-web boleh memaparkan dan menyambung sesi pi pada komputer anda yang lain, contohnya komputer meja dan pelayan di rumah. Anda buka pi-web pada satu mesin, dan ia bersambung ke mesin yang lain melalui Tailscale.

[![Dalam satu bar sisi dengan dua mesin, sesi pada mesin kedua dibuka dan menjawab soalan](../assets/media/machines-poster-dark.webp)](../assets/media/machines-dark.mp4)

Setiap mesin menyimpan sesi, fail, alat dan log masuk modelnya sendiri. Tiada apa-apa yang disalin antara mesin.

> **Sesiapa yang boleh menggunakan pi-web ini boleh menjalankan arahan pada setiap mesin yang anda tambahkan kepadanya.** Tambah hanya mesin milik anda, dan rahsiakan kedua-dua token. Akses hanya sehala: mesin yang anda tambah tidak boleh menggunakan mesin ini.

## Tambah mesin

**Pada mesin yang anda mahu tambah:**

1. Pasang pi dan log masuk ke penyedia model.
2. Pasang Tailscale dan sertai rangkaian yang sama.
3. [Pasang pi-web](install.md).
4. Dalam pi, taip `/pi-web status` untuk mendapatkan alamatnya dan `/pi-web token` untuk tokennya. Gunakan alamat `remote:`, tanpa `?token=` dan apa-apa selepasnya. Bentuknya seperti `https://machine.tailnet.ts.net:31415`.

**Pada mesin tempat anda membuka pi-web:**

1. Buka **Tetapan → Mesin** dan pilih **Tambah mesin**.
2. Masukkan alamat dan token mesin yang satu lagi itu.
3. Pilih **Uji sambungan**, kemudian simpan.

pi-web ini memerlukan tokennya sendiri. Pemasang akan menciptanya. Jika `/pi-web token` tidak menunjukkan sebarang token, tetapkannya dengan `/pi-web set-token TOKEN` dan kemudian jalankan `/pi-web restart`.

## Tukar antara mesin

Kini ada butang mesin di bahagian bawah bar sisi, di sebelah gear tetapan dalam tab Projek. Semasa bar sisi ditutup, butang itu berada di bahagian atas halaman.

![Menu mesin di bahagian bawah bar sisi, dengan "Semua mesin", mesin ini dan satu mesin yang bersambung](../assets/media/machines-dark.webp)

- **Semua mesin** memaparkan projek dan sesi setiap mesin dalam satu bar sisi, dan `⌘K` mencari dalam kesemuanya.
- Pilih satu mesin untuk melihat mesin itu sahaja. Pelayar akan mengingati pilihan anda.

Kotak mesej menyatakan pada mesin mana sesi itu berjalan. Fail, git, nota, model dan pelayan MCP sesi itu ialah milik mesin tersebut.

Anda boleh membuka sesi daripada mesin yang berbeza dalam tab yang berbeza. Gunakan alamat Tailscale untuk itu: melalui `http://127.0.0.1`, pelayar mungkin berhenti memuatkan pada tab ketiga.

Sesuatu sesi juga boleh memulakan dan menyemak sesi pada mesin anda yang lain. [Satu sesi urus sesi lain](manage-sessions.md#on-your-other-machines)

## Tetapan

**Tetapan** dalam pi-web yang anda buka meliputi semua mesin:

- **Satu tetapan untuk semua:** tema, fon, bahasa, pemberitahuan dan apa yang dipaparkan oleh sesi.
- **Satu bagi setiap mesin:** model lalai, pelayan MCP, jadual, tajuk sesi dan beberapa lagi. Pilih mesin di bahagian atas seksyen itu.

Anda tidak boleh mengubah tetapan mesin yang luar talian.

## Status mesin

| Status | Apa yang perlu dibuat |
|---|---|
| Sedia | Tiada |
| Luar talian | Pastikan mesin itu dihidupkan, disambungkan ke Tailscale dan menjalankan pi-web. Mesin lain terus berfungsi |
| Token ditolak | Tokennya telah berubah. Edit mesin itu dan masukkan token baharu |
| Memerlukan kemas kini pi-web | Kemas kininya, lihat di bawah |
| pi tiada model yang boleh digunakan | Log masuk ke penyedia model dalam pi pada mesin itu |

## Kemas kini pi-web pada mesin anda

**Tetapan → Mesin** memaparkan versi setiap mesin. **Semak kemas kini** mencari versi baharu, **Kemas kini** mengemas kini satu mesin, dan **Kemas kini semua** mengemas kini setiap mesin yang memerlukannya. Sementara itu, anda boleh menutup halaman.

- pi-web dimulakan semula pada setiap mesin, dan ini **menghentikan larian yang dimulakannya di situ**. Anda akan melihat bilangannya sebelum anda mengesahkan.
- Jika sesi lain bermula dalam tempoh itu, pi-web tidak dimulakan semula, supaya sesi itu tidak dihentikan. Kemas kini semula kemudian.
- **Kemas kini semua** mengemas kini mesin yang sedang anda gunakan paling akhir. Jika satu kemas kini gagal, ia berhenti di situ dan menunjukkan sebabnya.
- Mesin yang luar talian, menolak tokennya atau menjalankan binaan pembangunan tidak disertakan.
- Jika anda memulakan pi-web secara manual pada sesuatu mesin, mulakannya semula di situ selepas kemas kini.

## Matikan halaman sesuatu mesin

Mesin yang anda gunakan hanya melalui pi-web lain tidak memerlukan halamannya sendiri. Dalam mod **headless**, ia terus berfungsi untuk pi-web utama anda, tetapi alamatnya sendiri tidak memaparkan sebarang halaman dan tiada log masuk.

1. Tambah mesin itu ke pi-web utama anda dahulu, dan pastikan statusnya **Sedia**.
2. Pada mesin itu, tambah baris ini ke `~/.config/pi-web/env`:

   ```text
   PI_WEB_HEADLESS=1
   ```

3. Taip `/pi-web restart` dalam pi di situ. Ini menghentikan larian yang dimulakan oleh pi-web pada mesin itu.

Untuk membatalkannya, alih keluar baris itu dan mulakan semula sekali lagi. Semasa pi-web utama anda dimatikan, anda tidak boleh mengakses mesin headless daripada pelayar. pi dalam terminalnya masih berfungsi.

## Alih keluar mesin

**Alih keluar** dalam **Tetapan → Mesin** mengeluarkan mesin daripada senarai. Sesinya kekal pada mesin itu.

Mesin yang satu lagi tidak tahu bahawa ia telah dialih keluar. Jika anda kehilangan komputer tempat anda menambahnya, tukar token pada mesin yang boleh diaksesnya, dan mulakan semula pi-web di situ. Token yang anda masukkan disimpan dalam `~/.pi/agent/pi-web/machines.json`, yang hanya boleh dibaca oleh pengguna anda.
