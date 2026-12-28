# Berbual dengan pi dalam pelayar

Buka satu sesi, tulis dalam kotak di bahagian bawah dan tekan `Enter`. Pada telefon, ketik anak panah. Jawapan akan muncul semasa pi menulisnya. Setiap sesi mempunyai proses pi tersendiri, jadi beberapa sesi boleh berfungsi pada masa yang sama.

`Shift+Enter` memulakan baris baharu. Pada komputer, `Shift+I` meletakkan kursor dalam kotak dari mana-mana sahaja pada halaman.

## Tukar haluan semasa pi sedang bekerja

Anda tidak perlu menunggu pi selesai:

- **Masukkan mesej ke baris gilir** dengan `Enter`. Mesej itu akan dihantar apabila pelaksanaan semasa tamat.
- **Arahkan semula** dengan `Ctrl+Enter`, atau `⌘Enter` pada Mac. pi menerima mesej itu semasa pelaksanaan semasa dan mengambilnya kira.
- **Hentikan** pelaksanaan dengan butang henti. Butang ini muncul apabila kotak mesej kosong.

![Dua mesej menunggu dalam baris gilir di atas kotak mesej, dengan butang untuk menghantar atau membuang setiap satunya](../assets/media/queue-dark.webp)

Mesej dalam baris gilir disimpan pada komputer anda, bukan dalam pelayar. Mesej itu tetap dihantar walaupun anda menutup halaman. **Jeda** menahannya sehingga anda menyambung semula.

Apabila kotak mesej kosong, kekunci anak panah bergerak melalui baris gilir: `E` menyunting mesej, `Backspace` membuangnya dan `Enter` menghantarnya sekarang.

## Tambah fail dan imej

Taip `@` dan sebahagian daripada nama untuk menunjuk pi kepada fail atau folder dalam projek:

![Menaip @tra memaparkan fail yang sepadan dalam senarai di atas kotak mesej](../assets/media/mentions-dark.webp)

Tampal imej ke dalam kotak, atau pilih satu menggunakan ikon klip kertas. Satu imej boleh bersaiz sehingga 10 MB, dan satu mesej sehingga 32 MB.

## Gunakan arahan dan kemahiran

Taip `/` pada permulaan mesej untuk melihat templat gesaan dan kemahiran anda:

![Menaip garis miring menyenaraikan /compact, /reload, templat gesaan dan kemahiran berserta keterangannya](../assets/media/commands-dark.webp)

`/reload` memulakan pi semula untuk sesi ini, supaya ia menggunakan pelayan MCP, sambungan dan kemahiran baharu.

Arahan sambungan pi tiada dalam senarai ini. Ia dibuat untuk terminal, dan kebanyakannya memerlukan skrin terminal.

## Jawab soalan

Apabila pi memerlukan keputusan, ia boleh bertanya dengan senarai jawapan. Klik satu pilihan, atau tulis jawapan anda sendiri dalam kotak mesej.

![Soalan daripada pi dengan dua jawapan untuk diklik](../assets/media/question-dark.webp)

## Tukar model atau tahap pemikiran

Klik nama model di bawah kotak mesej, atau tekan `Ctrl+I` dalam kotak, dan taip untuk mencari. Perubahan ini terpakai pada sesi ini, bermula dari mesej seterusnya.

![Senarai model, dikumpulkan mengikut penyedia, dengan ruangan carian](../assets/media/models-dark.webp)

Klik tahap pemikiran di sebelahnya, atau tekan `Shift+Tab` dalam kotak, untuk penaakulan yang lebih mendalam atau ringkas. Untuk memilih tetapan permulaan bagi sesi baharu, lihat [Model dan pelayan MCP](models-and-mcp.md).

## Kosongkan konteks

Gelang di sebelah butang hantar menunjukkan berapa banyak tetingkap konteks model yang sedang digunakan. Klik padanya untuk melihat angka terperinci.

![Tetingkap konteks: 44.5k daripada 1.0M token digunakan, dan butang untuk memadatkan](../assets/media/context-dark.webp)

**Padatkan konteks** menggantikan mesej lama dengan ringkasan, supaya ada ruang semula. pi juga melakukan ini secara automatik apabila konteks hampir penuh.

Anda boleh nyatakan perkara yang perlu dikekalkan dalam ringkasan:

```text
/compact keep the decisions about the database
```

Keseluruhan perbualan kekal dalam fail sesi. Hanya perkara yang dilihat oleh model menjadi lebih pendek.

## Tanya sesuatu secara berasingan

**btw** di bahagian bawah sebelah kanan membuka tetingkap sembang kecil untuk soalan pantas. Ini adalah sesi berasingan, jadi perbualan utama anda dan konteksnya kekal seperti sedia ada.
