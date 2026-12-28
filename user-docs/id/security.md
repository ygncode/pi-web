# Apakah pi-web aman digunakan?

pi-web berjalan di komputer Anda dan secara bawaan hanya bisa dibuka dari komputer itu. Risikonya ada pada apa yang dikendalikannya: **siapa pun yang bisa membuka pi-web Anda bisa menyuruh pi menjalankan perintah dan membaca file dengan hak akses Anda.** Perlakukan alamat dan tokennya seperti kunci SSH.

## Siapa yang bisa membukanya

- pi-web mendengarkan di `127.0.0.1`, yang hanya bisa dijangkau oleh program di komputer yang sama.
- Dengan Tailscale dan token, perangkat di jaringan Tailscale Anda juga bisa membukanya, lewat HTTPS. Tanpa token, pi-web tidak memublikasikan alamat di sana.
- Di alamat lain, pi-web menolak berjalan tanpa token, kecuali Anda memaksanya dengan `--insecure`.

Token adalah satu-satunya kunci. Tidak ada pengguna terpisah: semua orang yang memegang token melihat semua sesi dan bisa melakukan apa saja. Orang yang berbagi satu pi-web berarti berbagi komputer.

## Cara menjaga keamanannya

- Jangan pasang pi-web di internet publik: tanpa port forwarding, tanpa Tailscale Funnel, tanpa proxy publik. pi-web tidak dibuat untuk itu.
- Jangan bagikan kode atau tautan yang ditampilkan `/remote`. Keduanya berisi token.
- Perangkat hilang? Ganti token dengan `/pi-web set-token`, mulai ulang pi-web, dan hapus perangkat itu dari Tailscale.
- Tambahkan mesin di bawah [Beberapa mesin](machines.md) hanya jika mesin itu milik Anda.
- Satu sesi bisa memulai dan mengarahkan sesi lain, dan pesannya terlihat seperti pesan Anda. Katakan dengan jelas apa saja yang perlu persetujuan Anda. [Satu sesi mengelola sesi lain](manage-sessions.md#a-report-is-not-your-approval)
- Untuk membatasi apa yang bisa dijangkau pi, jalankan dengan pengguna tersendiri, atau di dalam container atau mesin virtual. pi punya [halaman tentang itu](https://pi.dev/docs/latest/security).

## Apa saja yang keluar dari komputer Anda

pi-web tidak punya akun, tidak mengumpulkan analitik penggunaan, dan tidak punya server sendiri. Koneksi berikut memang ada:

| Ke | Untuk apa |
|---|---|
| Penyedia model Anda | pi mengirim pesan Anda dan apa yang dibacanya untuk menjawabnya. Jika Anda memilih model untuk judul sesi, model itu menerima teks yang dipakai untuk menamai sesi |
| npm, dan GitHub untuk catatan rilis | pi-web memeriksa versi terbaru setiap enam jam |
| GitHub | `gh` mencari pull request dari branch yang sedang Anda pakai |
| Layanan push browser Anda | Hanya jika notifikasi aktif: pesan singkat "Response ready" yang terenkripsi, dalam perjalanan ke perangkat Anda |
| Mesin Anda yang lain | Hanya yang Anda tambahkan |

Dengan model yang berjalan di komputer Anda sendiri, pesan dan file Anda tetap berada di komputer itu dan tidak keluar.

## Apa yang dilakukan pi-web untuk melindungi Anda

- pi-web memeriksa token dalam waktu konstan dan menyimpannya di cookie yang tidak bisa dibaca oleh skrip di halaman.
- pi-web menolak perubahan yang datang dari situs web lain, juga tanpa token.
- File HTML dari sebuah sesi ditampilkan sebagai pratinjau dalam sandbox. File itu tidak bisa membaca pi-web atau token Anda, dan tidak bisa memuat apa pun dari jaringan. Di Firefox, Safari, serta Chrome dan Edge versi lama, skrip di file seperti itu masih bisa mengirim keluar isi file itu sendiri. Pratinjau hanya file yang Anda percaya.
- Mesin lain bisa mengirim data ke pi-web, tetapi tidak bisa mengirim halaman atau skrip.

## Laporkan masalah

Mohon jangan mempublikasikan masalah keamanan secara terbuka. Gunakan [laporan privat GitHub](https://github.com/ygncode/pi-web/security/advisories/new).

Kodenya terbuka dengan lisensi MIT, sehingga Anda bisa memeriksa semua ini [sendiri](https://github.com/ygncode/pi-web).
