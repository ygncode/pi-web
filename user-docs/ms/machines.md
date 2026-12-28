# Guna pi pada beberapa mesin

Satu pi-web boleh memaparkan dan menyambung sesi pi pada komputer anda yang lain, contohnya komputer meja dan pelayan di rumah. Anda buka pi-web pada satu mesin, dan ia bersambung ke mesin lain melalui Tailscale.

[![Dalam satu bar sisi dengan dua mesin, sesi pada mesin kedua dibuka dan menjawab soalan](../assets/media/machines-poster-dark.webp)](../assets/media/machines-dark.mp4)

Setiap mesin menyimpan sesi, fail, alat dan log masuk modelnya sendiri. Tiada apa yang disalin antara mesin.

> **Sesiapa yang boleh menggunakan pi-web ini boleh menjalankan arahan pada setiap mesin yang anda tambah padanya.** Tambah mesin milik anda sahaja, dan rahsiakan kedua-dua token. Akses hanya sehala: mesin yang anda tambah tidak boleh menggunakan mesin ini.

## Tambah mesin

**Pada mesin yang anda mahu tambah:**

1. Pasang pi dan log masuk ke penyedia model.
2. Pasang Tailscale dan sertai rangkaian yang sama.
3. [Pasang pi-web](install.md).
4. Dalam pi, taip `/pi-web status` untuk dapatkan alamatnya dan `/pi-web token` untuk tokennya. Guna alamat `remote:`, tanpa `?token=` dan apa-apa selepasnya. Rupanya seperti `https://machine.tailnet.ts.net:31415`.

**Pada mesin tempat anda membuka pi-web:**

1. Buka **Tetapan → Mesin** dan pilih **Tambah mesin**.
2. Masukkan alamat dan token mesin yang satu lagi.
3. Pilih **Uji sambungan**, kemudian simpan.

pi-web ini perlukan tokennya sendiri. Pemasang akan menciptanya. Jika `/pi-web token` tidak menunjukkan sebarang token, tetapkannya dengan `/pi-web set-token TOKEN` dan kemudian jalankan `/pi-web restart`.

## Tukar antara mesin

Kini ada butang mesin di bahagian bawah bar sisi, di sebelah ikon gear tetapan dalam tab Projek. Semasa bar sisi ditutup, butang itu berada di bahagian atas halaman.

![Menu mesin di bahagian bawah bar sisi, dengan "Semua mesin", mesin ini dan satu mesin yang disambungkan](../assets/media/machines-dark.webp)

- **Semua mesin** memaparkan projek dan sesi setiap mesin dalam satu bar sisi, dan `⌘K` mencari dalam kesemuanya.
- Pilih satu mesin untuk melihat mesin itu sahaja. Pelayar akan mengingati pilihan anda.

Kotak mesej menyatakan sesi itu berjalan pada mesin mana. Fail, git, nota, model dan pelayan MCP sesi itu ialah milik mesin tersebut.

Anda boleh membuka sesi daripada mesin yang berlainan dalam tab yang berlainan. Guna alamat Tailscale untuk itu: melalui `http://127.0.0.1`, pelayar mungkin berhenti memuat pada tab ketiga.

Sesi juga boleh memulakan dan menyemak sesi pada mesin anda yang lain. [Satu sesi urus sesi lain](manage-sessions.md#on-your-other-machines)

## Tetapan

**Tetapan** dalam pi-web yang anda buka meliputi semua mesin:

- **Satu tetapan untuk semua:** tema, fon, bahasa, pemberitahuan dan apa yang dipaparkan oleh sesi.
- **Satu bagi setiap mesin:** model lalai, pelayan MCP, jadual, tajuk sesi dan beberapa lagi. Pilih mesin di bahagian atas seksyen itu.

Anda tidak boleh mengubah tetapan mesin yang berada di luar talian.

## Status mesin

| Status | Apa perlu dibuat |
|---|---|
| Sedia | Tiada apa-apa |
| Offline | Pastikan mesin itu dihidupkan, disambungkan ke Tailscale dan menjalankan pi-web. Mesin lain tetap berfungsi |
| Token rejected | Tokennya sudah berubah. Edit mesin itu dan masukkan token baharu |
| Needs a pi-web update | Kemas kini mesin itu, lihat di bawah |
| pi has no usable model | Log masuk ke penyedia model dalam pi pada mesin itu |

## Kemas kini pi-web pada mesin anda

**Tetapan → Mesin** menunjukkan versi setiap mesin. **Semak kemas kini** mencari versi baharu, **Kemas kini** mengemas kini satu mesin, dan **Kemas kini semua** mengemas kini setiap mesin yang memerlukannya. Sementara itu, anda boleh menutup halaman.

- pi-web dimulakan semula pada setiap mesin, dan ini **menghentikan larian yang dimulakannya di situ**. Anda akan nampak berapa banyak sebelum mengesahkan.
- Jika sesi lain bermula dalam tempoh itu, pi-web tidak dimulakan semula supaya sesi itu tidak terhenti. Kemas kini semula kemudian.
- **Kemas kini semua** mengemas kini mesin yang sedang anda guna paling akhir. Jika satu kemas kini gagal, ia berhenti di situ dan menunjukkan sebabnya.
- Mesin yang di luar talian, menolak tokennya atau menjalankan binaan pembangunan akan ditinggalkan.
- Jika anda memulakan pi-web secara manual pada sesebuah mesin, mulakannya semula di situ selepas kemas kini.

## Matikan halaman sesebuah mesin

Mesin yang anda guna hanya melalui pi-web lain tidak memerlukan halamannya sendiri. Dalam mod **headless**, ia tetap berfungsi untuk pi-web utama anda, tetapi alamatnya sendiri tidak memaparkan halaman mahupun log masuk.

1. Tambah mesin itu ke pi-web utama anda dahulu, dan pastikan statusnya **Sedia**.
2. Pada mesin itu, tambah baris ini ke dalam `~/.config/pi-web/env`:

   ```text
   PI_WEB_HEADLESS=1
   ```

3. Taip `/pi-web restart` dalam pi di situ. Ini menghentikan larian yang dimulakan pi-web pada mesin itu.

Untuk membatalkannya, buang baris itu dan mulakan semula sekali lagi. Semasa pi-web utama anda dimatikan, anda tidak boleh mencapai mesin headless daripada pelayar. pi dalam terminalnya tetap berfungsi.

## Buang mesin

**Buang** dalam **Tetapan → Mesin** mengeluarkan mesin daripada senarai. Sesinya kekal pada mesin itu.

Mesin yang satu lagi tidak tahu bahawa ia sudah dibuang. Jika anda kehilangan komputer tempat anda menambahnya, tukar token pada mesin yang boleh dicapai oleh komputer itu, dan mulakan semula pi-web di situ. Token yang anda masukkan disimpan dalam `~/.pi/agent/pi-web/machines.json`, yang hanya boleh dibaca oleh pengguna anda.
