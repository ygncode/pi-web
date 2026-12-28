# Bersembang dengan pi dalam pelayar

Buka satu sesi, taip dalam kotak di bahagian bawah dan tekan `Enter`. Pada telefon, ketik anak panah. Jawapan muncul semasa pi sedang menulisnya. Setiap sesi mempunyai proses pi sendiri, jadi beberapa sesi boleh berjalan serentak.

`Shift+Enter` memulakan baris baharu. Pada komputer, `Shift+I` meletakkan kursor dalam kotak itu dari mana-mana bahagian halaman.

## Ubah arah semasa pi bekerja

Anda tidak perlu menunggu pi selesai:

- **Masukkan mesej ke baris gilir** dengan `Enter`. Ia dihantar apabila larian semasa tamat.
- **Steer** dengan `Ctrl+Enter`, atau `⌘Enter` pada Mac. pi menerima mesej itu semasa larian sedang berjalan dan mengambil kiranya.
- **Henti**kan larian dengan butang henti. Butang itu ada selagi kotak mesej kosong.

![Dua mesej menunggu dalam baris gilir di atas kotak mesej, dengan butang untuk menghantar atau membuang setiap satu](../assets/media/queue-dark.webp)

Mesej dalam baris gilir disimpan pada komputer anda, bukan dalam pelayar. Mesej itu tetap dihantar walaupun anda menutup halaman. **Jeda** menahannya sehingga anda menyambung semula.

Apabila kotak mesej kosong, kekunci anak panah bergerak dalam baris gilir: `E` menyunting mesej, `Backspace` membuangnya dan `Enter` menghantarnya sekarang.

## Tambah fail dan imej

Taip `@` dan sebahagian daripada nama untuk menunjukkan fail atau folder projek kepada pi:

![Menaip @tra memaparkan fail yang sepadan dalam senarai di atas kotak mesej](../assets/media/mentions-dark.webp)

Tampal imej ke dalam kotak, atau pilih imej dengan klip kertas. Saiz satu imej boleh sehingga 10 MB, dan satu mesej sehingga 32 MB.

## Guna arahan dan skills

Taip `/` di awal mesej untuk melihat templat prompt dan skills anda:

![Menaip garis miring menyenaraikan /compact, templat prompt dan skills berserta penerangannya](../assets/media/commands-dark.webp)

Arahan daripada sambungan pi tiada dalam senarai ini. Arahan itu dibuat untuk terminal, dan banyak daripadanya memerlukan skrin terminal.

## Jawab soalan

Apabila pi memerlukan keputusan, ia boleh bertanya dengan senarai jawapan. Klik salah satu, atau tulis jawapan anda sendiri dalam kotak mesej.

![Soalan daripada pi dengan dua jawapan untuk diklik](../assets/media/question-dark.webp)

## Tukar model atau tahap pemikiran

Klik nama model di bawah kotak mesej, atau tekan `Ctrl+I` dalam kotak itu, dan taip untuk mencari. Perubahan itu digunakan untuk sesi ini, bermula dari mesej seterusnya.

![Senarai model, dikumpulkan mengikut penyedia, dengan medan carian](../assets/media/models-dark.webp)

Klik tahap pemikiran di sebelahnya, atau tekan `Shift+Tab` dalam kotak itu, untuk menambah atau mengurangkan penaakulan. Untuk memilih tetapan permulaan sesi baharu, lihat [Model dan pelayan MCP](models-and-mcp.md).

## Kosongkan ruang konteks

Gelang di sebelah butang hantar menunjukkan berapa banyak tetingkap konteks model sedang digunakan. Klik gelang itu untuk melihat angkanya.

![Tetingkap konteks: 44.5k daripada 1.0M token digunakan, dan butang untuk memadatkan](../assets/media/context-dark.webp)

**Padatkan konteks** menggantikan mesej lama dengan ringkasan, supaya ada ruang semula. pi juga melakukannya sendiri apabila konteks hampir penuh.

Anda boleh menyatakan perkara yang perlu dikekalkan dalam ringkasan:

```text
/compact keep the decisions about the database
```

Keseluruhan perbualan kekal dalam fail sesi. Hanya bahagian yang dilihat oleh model menjadi lebih pendek.

## Tanya sesuatu di tepi

**btw** di bahagian bawah kanan membuka tetingkap sembang kecil untuk soalan ringkas. Ia sesi yang berasingan, jadi perbualan utama anda dan konteksnya tidak berubah.
