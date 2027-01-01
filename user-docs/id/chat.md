# Mengobrol dengan pi di browser

Buka sebuah sesi, tulis di kotak di bagian bawah, lalu tekan `Enter`. Di ponsel, ketuk tanda panah. Jawaban muncul selagi pi menulisnya. Setiap sesi punya proses pi sendiri, jadi beberapa sesi bisa bekerja bersamaan.

`Shift+Enter` membuat baris baru. Di komputer, `Shift+I` menempatkan kursor di kotak dari mana saja di halaman.

Teks dan gambar yang belum Anda kirim tetap ada di kotak, juga saat Anda memuat ulang halaman atau aplikasi ditutup. Semuanya hanya disimpan di browser ini, paling lama 30 hari.

Jika aplikasi tertutup atau koneksi terputus saat pesan sedang dikirim, pi-web memeriksa apakah pesan itu sudah sampai. Jika pesannya ditemukan, kotak tetap kosong. Jika tidak, atau jika pi-web tidak bisa memastikannya, teksnya kembali disertai catatan. Dalam hal itu, periksa dulu obrolan sebelum mengirimnya lagi: pesan yang memulai skill, misalnya, bisa kembali meskipun sudah sampai.

## Mengubah arah saat pi bekerja

Anda tidak perlu menunggu pi selesai:

- **Antrekan** pesan dengan `Enter`. Pesan dikirim saat proses yang sedang berjalan berakhir.
- **Arahkan** pi dengan `Ctrl+Enter`, atau `⌘Enter` di Mac. pi menerima pesan itu selagi proses masih berjalan dan memperhitungkannya.
- **Hentikan** proses dengan tombol berhenti. Tombol ini ada selama kotak pesan kosong.

![Dua pesan menunggu dalam antrean di atas kotak pesan, dengan tombol untuk mengirim atau menghapus masing-masing](../assets/media/queue-dark.webp)

Pesan dalam antrean disimpan di komputer Anda, bukan di browser. Pesan tetap dikirim meskipun Anda menutup halaman. **Jeda** menahannya sampai Anda melanjutkan.

Saat kotak pesan kosong, tombol panah berpindah di dalam antrean: `E` mengedit pesan, `Backspace` menghapusnya, dan `Enter` mengirimnya sekarang.

## Menambahkan file dan gambar

Ketik `@` dan sebagian nama untuk menunjukkan file atau folder proyek kepada pi:

![Mengetik @tra menampilkan file yang cocok dalam daftar di atas kotak pesan](../assets/media/mentions-dark.webp)

Tempel gambar ke kotak, atau pilih gambar dengan ikon klip kertas. Satu gambar boleh berukuran hingga 10 MB, dan satu pesan hingga 32 MB.

## Menggunakan perintah dan skill

Ketik `/` di awal pesan untuk melihat templat prompt dan skill Anda:

![Mengetik garis miring menampilkan daftar /compact, /reload, templat prompt, dan skill beserta deskripsinya](../assets/media/commands-dark.webp)

`/reload` memulai ulang pi untuk sesi ini, sehingga pi memakai server MCP, ekstensi, dan skill yang baru.

Perintah dari ekstensi pi tidak ada dalam daftar ini. Perintah itu dibuat untuk terminal, dan banyak di antaranya membutuhkan layar terminal.

## Menjalankan perintah sendiri

Awali pesan dengan `!` untuk menjalankan perintah di folder sesi, pada mesin tempat sesi itu berada:

```text
!git status
```

Hasilnya muncul di obrolan. pi melihatnya bersama pesan Anda berikutnya, seperti di terminal pi sendiri. Dengan `!!` sebagai ganti `!`, pi tidak melihatnya.

- Sebuah baris di atas teks memberi tahu bahwa teks itu akan dijalankan sebagai perintah. Jika yang Anda maksud adalah pesan, pilih **Kirim sebagai pesan** di sana.
- Perintah langsung dijalankan, juga saat pi sedang bekerja. Hanya satu perintah yang bisa berjalan pada satu waktu dalam sebuah sesi.
- Perintah tidak bisa menanyakan apa pun kepada Anda, dan tidak ada batas waktunya. Akhiri dengan **Hentikan**. Untuk apa pun yang lebih lama, gunakan [terminal](browser-terminal.md).
- **Hasil `!!` juga disimpan di file sesi.** Hasil itu hanya tidak ikut dikirim ke model. Jangan gunakan `!!` untuk menampilkan kata sandi.

## Menjawab pertanyaan

Saat pi membutuhkan keputusan, pi bisa bertanya dengan daftar jawaban. Klik salah satunya, atau tulis jawaban Anda sendiri di kotak pesan.

![Pertanyaan dari pi dengan dua jawaban yang bisa diklik](../assets/media/question-dark.webp)

## Mengganti model atau tingkat berpikir

Klik nama model di bawah kotak pesan, atau tekan `Ctrl+I` di dalam kotak, lalu ketik untuk mencari. Perubahan berlaku untuk sesi ini, mulai dari pesan berikutnya.

![Daftar model, dikelompokkan menurut penyedia, dengan kolom pencarian](../assets/media/models-dark.webp)

Klik tingkat berpikir di sebelahnya, atau tekan `Shift+Tab` di dalam kotak, untuk penalaran yang lebih banyak atau lebih sedikit. Untuk memilih pengaturan awal sesi baru, lihat [Model dan server MCP](models-and-mcp.md).

## Mengosongkan ruang konteks

Lingkaran di sebelah tombol kirim menunjukkan seberapa banyak jendela konteks model yang sudah terpakai. Klik untuk melihat angkanya.

![Jendela konteks: 44.5k dari 1.0M token terpakai, dan tombol untuk memadatkan](../assets/media/context-dark.webp)

**Padatkan konteks** mengganti pesan-pesan lama dengan ringkasan, sehingga ada ruang lagi. pi juga melakukannya sendiri saat konteks hampir penuh.

Anda bisa menentukan apa yang harus dipertahankan dalam ringkasan:

```text
/compact keep the decisions about the database
```

Seluruh percakapan tetap ada di file sesi. Hanya bagian yang dilihat model yang menjadi lebih pendek.

## Menanyakan hal lain di sela-sela

**btw** di kanan bawah membuka jendela obrolan kecil untuk pertanyaan singkat. Ini adalah sesi terpisah, jadi percakapan utama Anda dan konteksnya tetap seperti semula.
