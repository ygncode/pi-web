# Berbual dengan pi dalam pelayar

Buka sesi, tulis dalam kotak di bahagian bawah dan tekan `Enter`. Pada telefon, ketik anak panah. Jawapan muncul sementara pi menulisnya. Setiap sesi mempunyai proses pi sendiri, jadi beberapa sesi boleh bekerja pada masa yang sama.

`Shift+Enter` memulakan baris baharu. Pada komputer, `Shift+I` meletakkan kursor dalam kotak dari mana-mana tempat pada halaman.

Teks dan imej yang belum anda hantar kekal dalam kotak, termasuk apabila anda memuatkan semula halaman atau aplikasi ditutup. Semuanya disimpan dalam pelayar ini sahaja, sehingga 30 hari.

Jika aplikasi tertutup atau sambungan terputus semasa mesej sedang dihantar, pi-web memeriksa sama ada mesej itu sudah sampai. Jika mesej itu ditemui, kotak kekal kosong. Jika tidak, atau jika pi-web tidak dapat memastikannya, teks itu muncul semula bersama satu nota. Dalam hal ini, semak perbualan dahulu sebelum menghantarnya sekali lagi: mesej yang memulakan kemahiran, misalnya, boleh muncul semula walaupun sudah sampai.

## Ubah hala tuju semasa pi bekerja

Anda tidak perlu menunggu pi selesai:

- **Masukkan mesej ke dalam baris gilir** dengan `Enter`. Mesej itu dihantar apabila larian semasa tamat.
- **Pandu pi** dengan `Ctrl+Enter`, atau `⌘Enter` pada Mac. pi menerima mesej itu semasa larian semasa dan mengambil kiranya.
- **Hentikan** larian dengan butang henti. Butang ini ada selagi kotak mesej kosong.

![Dua mesej menunggu dalam baris gilir di atas kotak mesej, dengan butang untuk menghantar atau membuang setiap satu](../assets/media/queue-dark.webp)

Mesej dalam baris gilir disimpan pada komputer anda, bukan dalam pelayar. Mesej itu tetap dihantar walaupun anda menutup halaman. **Jeda** menahannya sehingga anda menyambung semula.

Apabila kotak mesej kosong, kekunci anak panah bergerak dalam baris gilir: `E` menyunting mesej, `Backspace` membuangnya dan `Enter` menghantarnya sekarang.

## Tambah fail dan imej

Taip `@` dan sebahagian nama untuk menunjukkan kepada pi fail atau folder dalam projek:

![Menaip @tra memaparkan fail yang sepadan dalam senarai di atas kotak mesej](../assets/media/mentions-dark.webp)

Tampal imej ke dalam kotak, atau pilih imej dengan klip kertas. Setiap imej boleh bersaiz sehingga 10 MB, dan satu mesej sehingga 32 MB.

## Guna arahan dan kemahiran

Taip `/` pada permulaan mesej untuk melihat templat prom dan kemahiran anda:

![Menaip garis miring menyenaraikan /compact, /reload, templat prom dan kemahiran beserta penerangannya](../assets/media/commands-dark.webp)

`/reload` memulakan semula pi untuk sesi ini, supaya pi menggunakan pelayan MCP, sambungan dan kemahiran yang baharu.

Arahan daripada sambungan pi tiada dalam senarai ini. Arahan itu dibuat untuk terminal, dan banyak yang memerlukan skrin terminal.

## Jalankan arahan sendiri

Mulakan mesej dengan `!` untuk menjalankan arahan dalam folder sesi, pada mesin sesi itu:

```text
!git status
```

Output muncul dalam perbualan. pi melihatnya bersama mesej anda yang seterusnya, seperti dalam terminal pi sendiri. Dengan `!!` dan bukannya `!`, pi tidak melihatnya.

- Satu baris di atas teks menyatakan bahawa teks itu akan dijalankan sebagai arahan. Jika anda bermaksud menghantar mesej, pilih **Hantar sebagai mesej** di situ.
- Arahan dijalankan serta-merta, termasuk semasa pi bekerja. Hanya satu arahan boleh berjalan pada satu masa dalam sesuatu sesi.
- Arahan tidak boleh bertanya apa-apa kepada anda, dan tiada had masa. Tamatkannya dengan **Henti**. Untuk apa-apa yang lebih panjang, gunakan [terminal](browser-terminal.md).
- **Output `!!` turut disimpan dalam fail sesi.** Output itu cuma tidak disertakan dalam apa yang diterima oleh model. Jangan gunakannya untuk memaparkan kata laluan.

## Jawab soalan

Apabila pi memerlukan keputusan, pi boleh bertanya dengan senarai jawapan. Klik satu jawapan, atau tulis jawapan anda sendiri dalam kotak mesej.

![Soalan daripada pi dengan dua jawapan untuk diklik](../assets/media/question-dark.webp)

## Tukar model atau tahap pemikiran

Klik nama model di bawah kotak mesej, atau tekan `Ctrl+I` dalam kotak, dan taip untuk mencari. Perubahan ini terpakai pada sesi ini, mulai mesej seterusnya.

![Senarai model, dikumpulkan mengikut penyedia, dengan medan carian](../assets/media/models-dark.webp)

Klik tahap pemikiran di sebelahnya, atau tekan `Shift+Tab` dalam kotak, untuk menambah atau mengurangkan penaakulan. Untuk memilih tetapan permulaan bagi sesi baharu, lihat [Model dan pelayan MCP](models-and-mcp.md).

## Kosongkan ruang konteks

Gelang di sebelah butang hantar menunjukkan berapa banyak tetingkap konteks model yang sedang digunakan. Klik gelang itu untuk melihat angkanya.

![Tetingkap konteks: 44.5k daripada 1.0M token digunakan, dan butang untuk memadatkan](../assets/media/context-dark.webp)

**Padatkan konteks** menggantikan mesej lama dengan ringkasan, supaya ada ruang semula. pi juga melakukannya sendiri apabila konteks hampir penuh.

Anda boleh menyatakan apa yang perlu dikekalkan dalam ringkasan:

```text
/compact keep the decisions about the database
```

Seluruh perbualan kekal dalam fail sesi. Hanya apa yang dilihat oleh model menjadi lebih pendek.

## Tanya sesuatu di luar perbualan utama

**btw** di bahagian bawah sebelah kanan membuka tetingkap perbualan kecil untuk soalan ringkas. Ini ialah sesi berasingan, jadi perbualan utama anda dan konteksnya kekal seperti sedia ada.
