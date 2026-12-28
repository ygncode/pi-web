# Mengobrol dengan pi di browser

Buka sebuah sesi, tulis di kotak bagian bawah, lalu tekan `Enter`. Di ponsel, ketuk tombol panah. Jawaban muncul selagi pi menulisnya. Setiap sesi punya proses pi sendiri, jadi beberapa sesi bisa bekerja bersamaan.

`Shift+Enter` membuat baris baru. Di komputer, `Shift+I` memindahkan kursor ke kotak tersebut dari mana saja di halaman.

## Mengubah arah saat pi bekerja

Anda tidak perlu menunggu pi selesai:

- **Antrekan** pesan dengan `Enter`. Pesan dikirim setelah proses yang sedang berjalan selesai.
- **Steer** dengan `Ctrl+Enter`, atau `⌘Enter` di Mac. pi menerima pesan itu di tengah proses yang sedang berjalan dan memperhitungkannya.
- **Hentikan** proses dengan tombol berhenti. Tombol ini muncul selama kotak pesan kosong.

![Dua pesan menunggu dalam antrean di atas kotak pesan, masing-masing dengan tombol untuk mengirim atau menghapusnya](../assets/media/queue-dark.webp)

Pesan dalam antrean disimpan di komputer Anda, bukan di browser. Pesan tetap terkirim meskipun Anda menutup halaman. **Jeda** menahan pesan-pesan itu sampai Anda melanjutkannya.

Saat kotak pesan kosong, tombol panah berpindah di antara isi antrean: `E` mengedit pesan, `Backspace` menghapusnya, dan `Enter` mengirimnya sekarang.

## Menambahkan file dan gambar

Ketik `@` dan sebagian nama untuk menunjukkan file atau folder proyek kepada pi:

![Mengetik @tra menampilkan file yang cocok dalam daftar di atas kotak pesan](../assets/media/mentions-dark.webp)

Tempel gambar ke dalam kotak, atau pilih lewat ikon penjepit kertas. Ukuran satu gambar maksimal 10 MB, dan satu pesan maksimal 32 MB.

## Menggunakan perintah dan skill

Ketik `/` di awal pesan untuk melihat templat prompt dan skill Anda:

![Mengetik garis miring menampilkan daftar /compact, templat prompt, dan skill beserta deskripsinya](../assets/media/commands-dark.webp)

Perintah dari ekstensi pi tidak ada dalam daftar ini. Perintah tersebut dibuat untuk terminal, dan banyak yang memerlukan layar terminal.

## Menjawab pertanyaan

Saat pi butuh keputusan, ia bisa bertanya dengan menyertakan daftar jawaban. Klik salah satu, atau tulis jawaban Anda sendiri di kotak pesan.

![Pertanyaan dari pi dengan dua jawaban yang bisa diklik](../assets/media/question-dark.webp)

## Mengganti model atau tingkat berpikir

Klik nama model di bawah kotak pesan, atau tekan `Ctrl+I` di dalam kotak, lalu ketik untuk mencari. Perubahan berlaku untuk sesi ini, mulai dari pesan berikutnya.

![Daftar model, dikelompokkan menurut penyedia, dengan kolom pencarian](../assets/media/models-dark.webp)

Klik tingkat berpikir di sebelahnya, atau tekan `Shift+Tab` di dalam kotak, untuk menambah atau mengurangi penalaran. Untuk memilih pengaturan awal sesi baru, lihat [Model dan server MCP](models-and-mcp.md).

## Melegakan konteks

Lingkaran di samping tombol kirim menunjukkan seberapa banyak jendela konteks model yang sudah terpakai. Klik untuk melihat angkanya.

![Jendela konteks: 44.5k dari 1.0M token terpakai, dan tombol untuk memadatkan](../assets/media/context-dark.webp)

**Padatkan konteks** mengganti pesan-pesan lama dengan ringkasan, sehingga ada ruang lagi. pi juga melakukannya sendiri saat konteks hampir penuh.

Anda bisa menentukan apa yang harus dipertahankan dalam ringkasan:

```text
/compact keep the decisions about the database
```

Seluruh percakapan tetap tersimpan di file sesi. Yang menjadi lebih pendek hanya yang dilihat model.

## Bertanya sambil lalu

**btw** di kanan bawah membuka jendela obrolan kecil untuk pertanyaan singkat. Ini sesi terpisah, jadi percakapan utama Anda beserta konteksnya tidak berubah.
