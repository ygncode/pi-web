# Berbual dengan pi dalam pelayar

Buka satu sesi, tulis dalam kotak di bahagian bawah dan tekan `Enter`. Di telefon, ketik anak panah. Jawapan muncul semasa pi menulisnya. Setiap sesi ada proses pi sendiri, jadi beberapa sesi boleh bekerja serentak.

`Shift+Enter` memulakan baris baharu. Di komputer, `Shift+I` meletakkan kursor dalam kotak dari mana-mana bahagian halaman.

## Ubah arah semasa pi bekerja

Anda tidak perlu tunggu pi selesai:

- **Masukkan mesej ke baris gilir** dengan `Enter`. Mesej itu dihantar apabila larian semasa tamat.
- **Pandu** pi dengan `Ctrl+Enter`, atau `⌘Enter` pada Mac. pi menerima mesej itu semasa larian yang sedang berjalan dan mengambil kiranya.
- **Henti** larian dengan butang henti. Butang itu ada selagi kotak mesej kosong.

![Dua mesej menunggu dalam baris gilir di atas kotak mesej, dengan butang untuk menghantar atau membuang setiap satu](../assets/media/queue-dark.webp)

Mesej dalam baris gilir disimpan di komputer anda, bukan dalam pelayar. Mesej tetap dihantar walaupun anda menutup halaman. **Jeda** menahannya sehingga anda sambung semula.

Apabila kotak mesej kosong, kekunci anak panah bergerak dalam baris gilir: `E` menyunting mesej, `Backspace` membuangnya dan `Enter` menghantarnya sekarang.

## Tambah fail dan imej

Taip `@` dan sebahagian nama untuk menunjukkan fail atau folder projek kepada pi:

![Menaip @tra memaparkan fail yang sepadan dalam senarai di atas kotak mesej](../assets/media/mentions-dark.webp)

Tampal imej ke dalam kotak, atau pilih imej dengan klip kertas. Satu imej boleh sehingga 10 MB, dan satu mesej sehingga 32 MB.

## Guna arahan dan skills

Taip `/` di permulaan mesej untuk melihat templat prompt dan skills anda:

![Menaip garis miring menyenaraikan /compact, templat prompt dan skills berserta penerangannya](../assets/media/commands-dark.webp)

Arahan daripada sambungan pi tiada dalam senarai ini. Arahan itu dibuat untuk terminal, dan banyak yang memerlukan skrin terminal.

## Jawab soalan

Apabila pi perlukan keputusan, ia boleh bertanya dengan senarai jawapan. Klik salah satu, atau tulis jawapan anda sendiri dalam kotak mesej.

![Soalan daripada pi dengan dua jawapan untuk diklik](../assets/media/question-dark.webp)

## Tukar model atau tahap pemikiran

Klik nama model di bawah kotak mesej, atau tekan `Ctrl+I` dalam kotak, dan taip untuk mencari. Perubahan itu terpakai pada sesi ini, bermula dari mesej seterusnya.

![Senarai model, dikumpulkan mengikut penyedia, dengan medan carian](../assets/media/models-dark.webp)

Klik tahap pemikiran di sebelahnya, atau tekan `Shift+Tab` dalam kotak, untuk penaakulan yang lebih banyak atau lebih sedikit. Untuk memilih tetapan permulaan sesi baharu, lihat [Model dan pelayan MCP](models-and-mcp.md).

## Kosongkan ruang konteks

Gelang di sebelah butang hantar menunjukkan berapa banyak tetingkap konteks model sedang digunakan. Klik gelang itu untuk melihat angkanya.

![Tetingkap konteks: 44.5k daripada 1.0M token digunakan, dan butang untuk memadatkan](../assets/media/context-dark.webp)

**Padatkan konteks** menggantikan mesej lama dengan ringkasan, supaya ada ruang semula. pi juga melakukannya sendiri apabila konteks hampir penuh.

Anda boleh nyatakan apa yang perlu dikekalkan dalam ringkasan:

```text
/compact keep the decisions about the database
```

Seluruh perbualan kekal dalam fail sesi. Hanya apa yang dilihat oleh model menjadi lebih pendek.

## Tanya soalan sampingan

**btw** di bahagian bawah kanan membuka tetingkap sembang kecil untuk soalan ringkas. Ia sesi yang berasingan, jadi perbualan utama anda dan konteksnya kekal seperti sedia ada.
