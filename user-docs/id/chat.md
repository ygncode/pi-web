# Mengobrol dengan pi di browser

Buka sesi, tulis di kotak di bagian bawah, lalu tekan `Enter`. Di ponsel, ketuk tanda panah. Jawaban muncul selagi pi menulisnya. Setiap sesi punya proses pi sendiri, jadi beberapa sesi bisa bekerja bersamaan.

`Shift+Enter` membuat baris baru. Di komputer, `Shift+I` menaruh kursor di kotak itu dari mana saja di halaman.

## Mengubah arah selagi pi bekerja

Anda tidak perlu menunggu pi selesai:

- **Antrekan** pesan dengan `Enter`. Pesan dikirim saat run yang sedang berjalan berakhir.
- **Steer** dengan `Ctrl+Enter`, atau `⌘Enter` di Mac. pi menerima pesan itu di tengah run yang sedang berjalan dan memperhitungkannya.
- **Hentikan** run dengan tombol berhenti. Tombol itu ada selama kotak pesan kosong.

![Dua pesan menunggu dalam antrean di atas kotak pesan, dengan tombol untuk mengirim atau menghapus masing-masing](../assets/media/queue-dark.webp)

Pesan dalam antrean disimpan di komputer Anda, bukan di browser. Pesan tetap dikirim meskipun Anda menutup halaman. **Jeda** menahannya sampai Anda melanjutkan.

Saat kotak pesan kosong, tombol panah berpindah di dalam antrean: `E` mengedit pesan, `Backspace` menghapusnya, dan `Enter` mengirimnya sekarang.

## Menambahkan file dan gambar

Ketik `@` dan sebagian nama untuk menunjukkan file atau folder proyek kepada pi:

![Mengetik @tra menampilkan file yang cocok dalam daftar di atas kotak pesan](../assets/media/mentions-dark.webp)

Tempel gambar ke kotak, atau pilih lewat ikon penjepit kertas. Satu gambar maksimal 10 MB, dan satu pesan maksimal 32 MB.

## Menggunakan perintah dan skill

Ketik `/` di awal pesan untuk melihat templat prompt dan skill Anda:

![Mengetik garis miring menampilkan daftar /compact, templat prompt, dan skill beserta deskripsinya](../assets/media/commands-dark.webp)

Perintah dari ekstensi pi tidak ada di daftar ini. Perintah tersebut dibuat untuk terminal, dan banyak yang memerlukan layar terminal.

## Menjawab pertanyaan

Saat pi butuh keputusan, pi bisa bertanya dengan daftar jawaban. Klik salah satu, atau tulis jawaban Anda sendiri di kotak pesan.

![Pertanyaan dari pi dengan dua jawaban yang bisa diklik](../assets/media/question-dark.webp)

## Mengganti model atau tingkat berpikir

Klik nama model di bawah kotak pesan, atau tekan `Ctrl+I` di kotak itu, lalu ketik untuk mencari. Perubahan berlaku untuk sesi ini, mulai dari pesan berikutnya.

![Daftar model, dikelompokkan per penyedia, dengan kolom pencarian](../assets/media/models-dark.webp)

Klik tingkat berpikir di sebelahnya, atau tekan `Shift+Tab` di kotak itu, untuk menambah atau mengurangi penalaran. Untuk memilih pengaturan awal sesi baru, lihat [Model dan server MCP](models-and-mcp.md).

## Melegakan konteks

Lingkaran di samping tombol kirim menunjukkan seberapa banyak jendela konteks model yang terpakai. Klik untuk melihat angkanya.

![Jendela konteks: 44,5k dari 1,0M token terpakai, dan tombol untuk memadatkan](../assets/media/context-dark.webp)

**Padatkan konteks** mengganti pesan-pesan lama dengan ringkasan, sehingga ada ruang lagi. pi juga melakukannya sendiri saat konteks hampir penuh.

Anda bisa menentukan apa yang harus dipertahankan dalam ringkasan:

```text
/compact keep the decisions about the database
```

Seluruh percakapan tetap tersimpan di file sesi. Hanya yang dilihat model yang menjadi lebih pendek.

## Bertanya hal sampingan

**btw** di kanan bawah membuka jendela obrolan kecil untuk pertanyaan singkat. Itu sesi terpisah, jadi percakapan utama Anda beserta konteksnya tetap seperti semula.
