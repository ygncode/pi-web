# Chat dengan pi di browser

Buka sebuah sesi, tulis di kotak di bagian bawah, lalu tekan `Enter`. Di ponsel, ketuk tanda panah. Jawaban muncul saat pi menulisnya. Setiap sesi punya proses pi sendiri, jadi beberapa sesi bisa bekerja di saat yang sama.

`Shift+Enter` membuat baris baru. Di komputer, `Shift+I` menaruh kursor di kotak pesan dari mana saja di halaman.

## Ubah arah saat pi bekerja

Anda tidak perlu menunggu pi selesai:

- Taruh pesan di **Antrean** dengan `Enter`. Pesan dikirim saat run yang sedang berjalan berakhir.
- **Arahkan** dengan `Ctrl+Enter`, atau `⌘Enter` di Mac. pi menerima pesan itu selama run yang sedang berjalan dan memperhitungkannya.
- **Berhenti**kan run dengan tombol berhenti. Tombol ini ada selama kotak pesan kosong.

![Dua pesan menunggu di antrean di atas kotak pesan, dengan tombol untuk mengirim atau menghapus masing-masing](../assets/media/queue-dark.webp)

Pesan dalam antrean disimpan di komputer Anda, bukan di browser. Pesan tetap terkirim meskipun Anda menutup halaman. **Jeda** menahan pesan-pesan itu sampai Anda melanjutkannya.

Saat kotak pesan kosong, tombol panah berpindah di antara pesan dalam antrean: `E` mengedit pesan, `Backspace` menghapusnya, dan `Enter` mengirimnya sekarang.

## Tambahkan file dan gambar

Ketik `@` dan sebagian nama untuk menunjuk file atau folder proyek kepada pi:

![Mengetik @tra menampilkan file yang cocok dalam daftar di atas kotak pesan](../assets/media/mentions-dark.webp)

Tempel gambar ke kotak pesan, atau pilih gambar dengan ikon penjepit kertas. Satu gambar maksimal 10 MB, dan satu pesan maksimal 32 MB.

## Gunakan perintah dan skill

Ketik `/` di awal pesan untuk melihat template prompt dan skill Anda:

![Mengetik garis miring menampilkan /compact, /reload, template prompt, dan skill beserta deskripsinya](../assets/media/commands-dark.webp)

`/reload` memulai ulang pi untuk sesi ini, agar pi memakai server MCP, ekstensi, dan skill yang baru.

Perintah dari ekstensi pi tidak ada di daftar ini. Perintah tersebut dibuat untuk terminal, dan banyak yang membutuhkan layar terminal.

## Jawab pertanyaan

Saat pi membutuhkan keputusan, pi bisa bertanya dengan daftar jawaban. Klik salah satu, atau tulis jawaban Anda sendiri di kotak pesan.

![Pertanyaan dari pi dengan dua jawaban yang bisa diklik](../assets/media/question-dark.webp)

## Ganti model atau Tingkat berpikir

Klik nama model di bawah kotak pesan, atau tekan `Ctrl+I` di dalam kotak, lalu ketik untuk mencari. Perubahan ini berlaku untuk sesi ini, mulai dari pesan berikutnya.

![Daftar model, dikelompokkan menurut penyedia, dengan kolom pencarian](../assets/media/models-dark.webp)

Klik Tingkat berpikir di sebelahnya, atau tekan `Shift+Tab` di dalam kotak, untuk penalaran yang lebih banyak atau lebih sedikit. Untuk memilih pengaturan awal sesi baru, lihat [Model dan MCP](models-and-mcp.md).

## Kosongkan konteks

Lingkaran di samping tombol kirim menunjukkan seberapa banyak jendela konteks model yang terpakai. Klik untuk melihat angkanya.

![Jendela konteks: 44,5k dari 1,0M token terpakai, dan tombol untuk memadatkan](../assets/media/context-dark.webp)

**Padatkan konteks** mengganti pesan-pesan lama dengan ringkasan, sehingga ada ruang lagi. pi juga melakukannya sendiri saat konteks hampir penuh.

Anda bisa menentukan apa yang harus dipertahankan ringkasan:

```text
/compact keep the decisions about the database
```

Seluruh percakapan tetap ada di file sesi. Hanya yang dilihat model yang menjadi lebih pendek.

## Tanya sesuatu secara terpisah

**btw** di kanan bawah membuka jendela chat kecil untuk pertanyaan cepat. Ini adalah sesi terpisah, jadi percakapan utama Anda dan konteksnya tidak berubah.
