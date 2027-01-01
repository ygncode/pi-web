# Apakah pi-web aman digunakan?

pi-web berjalan di komputer Anda dan secara default hanya bisa dibuka dari sana. Risikonya ada pada apa yang dikendalikannya: **siapa pun yang bisa membuka pi-web Anda bisa menyuruh pi menjalankan perintah dan membaca file dengan hak akses Anda.** Perlakukan alamat dan tokennya seperti kunci SSH.

## Siapa yang bisa membukanya

- pi-web mendengarkan di `127.0.0.1`, yang hanya bisa dijangkau oleh program di komputer yang sama.
- Dengan Tailscale dan token, perangkat di jaringan Tailscale Anda juga bisa membukanya, lewat HTTPS. Tanpa token, pi-web tidak memublikasikan alamat di sana. Jika Tailscale masih menyimpan alamat dari saat pi-web dijalankan sebelumnya, pi-web menolak semua yang datang dari sana.
- Di belakang proxy Anda sendiri, pi-web memerlukan token.
- Di alamat lain mana pun, pi-web menolak dijalankan tanpa token, kecuali Anda memaksanya dengan `--insecure`.

Token adalah satu-satunya kunci pengaman. Tidak ada pengguna yang terpisah: semua orang yang punya token bisa melihat semua sesi dan melakukan apa saja. Orang yang berbagi pi-web berarti berbagi komputer.

Tanpa token, setiap pengguna komputer yang sama bisa membuka pi-web dan menjalankan perintah sebagai Anda. Penginstal memasang token. Jika Anda sudah menghapusnya dan ada orang lain yang memakai komputer itu, pasang token lagi.

## Terminal dan perintah

[Terminal](browser-terminal.md) aktif secara default, dan [`!` di kotak pesan](chat.md#run-a-command-yourself) menjalankan perintah. Keduanya tidak memberi akses kepada siapa pun yang sebelumnya tidak memilikinya: siapa pun yang bisa membuka pi-web Anda memang sudah bisa meminta pi menjalankan sesuatu. Namun, ada perbedaannya:

- **Batasan yang Anda siapkan di dalam pi tidak berlaku untuk terminal,** misalnya ekstensi yang memblokir perintah tertentu. Untuk `!`, ekstensi harus memeriksa perintah yang Anda ketik sendiri, bukan hanya alat milik pi.
- **Tidak ada sesi yang mencatat apa yang terjadi di terminal.** Output `!` dan `!!` disimpan di file sesi.
- pi dan model tidak melihat terminal. Model menerima output `!` bersama pesan Anda berikutnya, tetapi tidak menerima output `!!`.

Anda bisa menonaktifkan terminal di **Pengaturan → Terminal**. Siapa pun yang bisa menggunakan pi-web bisa mengaktifkannya lagi.

## Cara menjaganya tetap aman

- Jangan membuka pi-web ke internet publik: jangan gunakan port forwarding, Tailscale Funnel, atau proxy publik. pi-web tidak dibuat untuk itu.
- Jangan bagikan kode atau tautan yang ditampilkan `/remote`. Keduanya berisi token.
- Kehilangan perangkat? Ganti token dengan `/pi-web set-token`, mulai ulang pi-web, dan hapus perangkat itu dari Tailscale.
- Teks dan gambar yang belum terkirim disimpan tanpa enkripsi di browser tempat Anda mengetiknya, hingga 30 hari. Siapa pun yang bisa memakai profil browser itu bisa membacanya. Kosongkan kotak pesan di komputer yang dipakai bersama.
- Siapa pun yang bisa menggunakan akun Anda di [situs web piremotecontrol](remote-access.md#the-piremotecontrol-website) memiliki hak akses Anda di setiap komputer yang Anda hubungkan ke situs itu, dan bisa [memulai pembaruan pi-web](remote-access.md#update-pi-web-from-the-website) di sana. Lindungi akun itu seperti kunci SSH.
- Tambahkan mesin di [Beberapa mesin](machines.md) hanya jika mesin itu milik Anda.
- Sebuah sesi bisa memulai dan mengarahkan sesi lain, dan pesannya terlihat seperti pesan Anda. Sebutkan apa saja yang memerlukan persetujuan Anda. [Satu sesi mengelola sesi lain](manage-sessions.md#a-report-is-not-your-approval)
- Untuk membatasi apa yang bisa dijangkau pi, jalankan pi dengan akun pengguna tersendiri, atau di dalam container atau mesin virtual. pi punya [halaman tentang hal itu](https://pi.dev/docs/latest/security).

## Apa yang keluar dari komputer Anda

pi-web tidak punya akun, tidak mengumpulkan data penggunaan, dan tidak punya server sendiri, kecuali jika Anda menghubungkan komputer ini ke [situs web piremotecontrol](remote-access.md#the-piremotecontrol-website). Koneksi yang ada:

| Ke | Untuk apa |
|---|---|
| Penyedia model Anda | pi mengirim pesan Anda, apa yang dibacanya untuk pesan itu, dan output perintah `!`. Jika Anda memilih model untuk judul sesi, model itu menerima pesan yang dijadikan dasar nama sesi. [Explain](review-changes.md#ask-for-an-explanation) di diff mengirim perubahan atau baris yang ditandai beserta nama filenya, hanya saat Anda menekannya |
| npm, dan GitHub untuk catatan rilis | pi-web memeriksa versi terbaru setiap enam jam |
| GitHub | `gh` mencari pull request untuk branch yang sedang Anda gunakan |
| Layanan push browser Anda | Hanya jika notifikasi diaktifkan: teks singkat "Response ready", nama mesin atau jadwal, dan sesi mana yang dimaksud. Semuanya dienkripsi dalam perjalanan ke perangkat Anda |
| Mesin Anda yang lain | Hanya yang Anda tambahkan |
| Situs web piremotecontrol | Hanya jika Anda menghubungkan komputer ini: semua yang Anda lihat dan lakukan di sana |

Dengan model yang berjalan di komputer Anda sendiri, pesan Anda tidak keluar dari komputer itu.

**Situs web piremotecontrol bisa membaca apa yang melewatinya:** obrolan, jawaban, file, dan output perintah. Situs itu menyatakan tidak menyimpan satu pun dari semua itu. pi-web tidak bisa memeriksanya, jadi hubungkan komputer hanya jika Anda memercayai situs itu. Apa yang memang disimpannya tercantum di [halaman privasinya](https://app.piremotecontrol.com/privacy).

**Explain tidak mencari rahasia di dalam file.** Fitur ini menolak file dengan nama yang sudah dikenal, seperti `.env` atau `id_rsa`. Kata sandi atau kunci di dalam file biasa ikut terkirim bersama isi lainnya.

## Apa yang dilakukan pi-web untuk melindungi Anda

- pi-web memeriksa token dalam waktu konstan. Cookie yang membuat browser Anda tetap masuk tidak berisi token, dan skrip di halaman tidak bisa membacanya.
- Akses terminal dibatasi pada halaman milik pi-web sendiri, ditambah [situs web piremotecontrol](remote-access.md#open-a-terminal-through-the-website) untuk komputer yang Anda hubungkan ke situs itu. Terminal di situs web itu hanya menampilkan shell yang dimulai lewat situs tersebut. Hal itu tidak melindungi shell Anda yang lain dari orang yang bisa menggunakan akun Anda: obrolan menjalankan perintah dengan hak akses pengguna Anda.
- [Pratinjau](preview.md) nonaktif secara default. pi-web menghapus token dan cookie miliknya dari semua yang dikirim ke aplikasi. Halaman berbahaya di sebuah aplikasi masih bisa mengeluarkan Anda dari pi-web di Firefox.
- pi-web menolak apa yang dikirim situs web lain, juga tanpa token: perubahan, serta pembacaan sesi, file, dan pembaruan langsung. Tautan di situs web lain masih bisa membuka halaman pi-web.
- Tanpa token, pi-web hanya menerima nama yang dikenalnya, juga dengan `--insecure`. Jika tidak, sebuah situs web bisa mengarahkan nama miliknya sendiri ke komputer Anda.
- Obrolan menampilkan gambar, video, halaman web, dan dokumen Markdown dari mana saja di komputer saat pi membuat atau menyebutkannya, karena pi memang bisa membacanya. File berisi kunci dan data masuk tidak ditampilkan. Gambar dari web tidak dimuat dengan sendirinya.
- File HTML dari sebuah sesi dipratinjau sebagai halaman terpisah. Halaman itu tidak bisa membaca pi-web atau token Anda. Skripnya berjalan, bisa memuat sesuatu dari web, dan bisa membaca file di folder halaman itu dan di bawahnya, kecuali file tersembunyi dan file berisi data masuk. Di folder home Anda, halaman itu sama sekali tidak mendapat file data. Halaman seperti itu bisa mengirim apa yang dibacanya ke web. Pratinjau hanya halaman yang Anda percayai.
- Melihat sebuah proyek tidak menjalankan program yang disebutkan dalam pengaturan git proyek itu. pi sendiri dan terminal menggunakan git seperti biasa.
- Tab File dan diff tidak menampilkan file tempat pi dan pi-web menyimpan data masuk mereka sendiri, seperti `auth.json` dan token akses. Ini bukan pengaman: siapa pun yang bisa menggunakan pi-web Anda tetap bisa membacanya lewat pi, perintah, atau terminal.
- Log pi-web tidak memuat apa yang dikatakan pi dan ekstensi tentang suatu kesalahan, karena isinya bisa memuat kunci. Browser menampilkannya kepada Anda. Log dari beta.49 dan yang lebih lama mungkin masih berisi pesan semacam itu.
- Mesin lain bisa mengirim data ke pi-web, tetapi tidak bisa mengirim halaman atau skrip.

**Satu hal yang perlu diketahui:** browser mengirim cookie itu ke setiap program di hostname yang sama, apa pun portnya. Program berbahaya di sana bisa memakainya untuk masuk ke pi-web. Jadi, buka hanya program yang Anda percayai di hostname pi-web. Pratinjau terlindungi dari hal ini.

## Laporkan masalah

Mohon jangan memublikasikan masalah keamanan secara terbuka. Gunakan [laporan privat GitHub](https://github.com/ygncode/pi-web/security/advisories/new).

Kodenya terbuka di bawah lisensi MIT, jadi Anda bisa memeriksa semua ini [sendiri](https://github.com/ygncode/pi-web).
