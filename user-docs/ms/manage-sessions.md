# Biarkan satu sesi menguruskan sesi lain

Satu sesi pi boleh memulakan sesi lain, memberinya kerja, membaca apa yang telah dibuat dan menghantar mesej kepadanya. Jadi anda boleh bercakap dengan satu sesi sahaja, dan sesi itu menjaga yang lain.

[![Satu sesi memulakan dua sesi lain dalam folder masing-masing. Kedua-duanya melapor kembali, dan sesi pertama menyemak kerja mereka](../assets/media/sessions-poster-dark.webp)](../assets/media/sessions-dark.mp4)

Setiap sesi yang dimulakannya ialah sesi biasa. Anda boleh membukanya di bar sisi, mengikuti kerjanya dan menulis kepadanya sendiri.

## Minta sahaja

Nyatakan apa yang anda mahu dibuat, dan apa yang anda mahu terima semula:

> Dua kerja untuk keluaran seterusnya: baiki jubin peta yang jadi kelabu, dan tulis halaman bantuan tentang peta luar talian. Mulakan satu sesi untuk setiap satu, dalam git worktree masing-masing. Semak kerja mereka dan laporkan kepada saya. Jangan gabungkan apa-apa.

Contoh lain:

- "Mulakan sesi dalam ~/code/recipe-box yang mengemas kini pakej. Beritahu saya apabila ujiannya lulus."
- "Apa yang sedang berjalan sekarang, dan ada apa-apa yang tersangkut?"
- "Tanya sesi jubin peta itu kenapa ia mengubah cache."
- "Minta sesi lain menyemak perubahan ini. Ia tidak boleh menyunting apa-apa."
- "Arkibkan sesi yang kerjanya sudah digabungkan. Tunjukkan senarainya kepada saya dahulu."

Ini berfungsi dalam setiap sesi, melalui skill yang disertakan dengan [pakej pi](install.md). Jika pi tidak terfikir untuk menggunakannya, mulakan mesej anda dengan `/skill:pi-web`.

## Beri arahan yang baik

Sesi baharu tidak tahu apa-apa tentang perbualan anda. Arahan yang baik mengandungi:

- **Tugas,** dan sebab ia penting
- **Tempat:** folder, cabang dan fail yang berkaitan
- **Had:** apa yang tidak boleh disentuhnya, dan apa yang memerlukan kelulusan anda
- **Penamat:** ujian mana yang mesti lulus
- **Laporan:** apa yang perlu dihantar, dan kepada sesi mana

Anda tidak perlu menulisnya sendiri. Minta sesi pengurus memasukkan semua ini.

## Cara laporan sampai semula

Ada dua cara:

- **Sesi itu melapor sendiri.** Sesi pengurus memberikan ID-nya sendiri, dan sesi yang satu lagi menghantar mesej ke situ apabila sudah siap. Sementara itu, sesi pengurus boleh menamatkan gilirannya. Laporan itu memulakan giliran baharu. Ini cara yang lebih baik untuk kerja yang panjang.
- **Sesi pengurus menunggu.** Ia menghantar mesej dan kekal sibuk sehingga jawapan diterima. Ini sesuai untuk soalan pendek.

Mesej kepada sesi yang sedang bekerja sampai melalui salah satu daripada dua cara:

| Cara dihantar | Apa yang sesi sibuk buat dengannya |
|---|---|
| Biasa | Menerimanya semasa pelaksanaan semasa, selepas perintah yang sedang dijalankannya. Mesej itu boleh mengubah tindakan sesi seterusnya |
| Dengan `--queue` | Menerimanya apabila pelaksanaan semasa sudah tamat |

Laporan patut menggunakan `--queue`, supaya tidak mengganggu. Jika sesi itu berjalan dalam terminal, atau sedang memampatkan konteksnya, kedua-dua jenis mesej akan menunggu. Sesi yang melahu terus mula bekerja dengan mana-mana jenis.

## Pada mesin anda yang lain

Dengan [berbilang mesin](machines.md), satu sesi boleh memulakan dan menguruskan sesi pada semua mesin itu:

> Mulakan sesi di homelab yang memeriksa kenapa sandaran itu perlahan.

Akses hanya sehala: sesi pada mesin lain tidak boleh menghantar laporannya kembali. Sesi pengurus perlu melihat di sana sendiri, atau menunggu jawapan.

## Sebelum anda memulakan sepuluh sesi

- **Kos:** setiap sesi menggunakan model anda dan hadnya, dan setiap laporan memulakan satu lagi giliran dalam sesi pengurus. Gunakannya untuk kerja yang berbaloi.
- **Beban:** setiap sesi yang sedang bekerja ialah proses tersendiri, dengan ujian dan binaannya sendiri. pi-web tidak menetapkan had. Dua atau tiga serentak sudah memadai untuk kebanyakan komputer riba.
- **Fail:** dua sesi yang mengubah kod dalam folder yang sama akan menimpa kerja satu sama lain. Minta git worktree dan cabang untuk setiap satu. Sesi yang hanya membaca boleh berkongsi folder.
- **Perbualan tanpa henti:** dua sesi yang saling menjawab boleh berterusan lama. Minta satu laporan di hujung, bukan perbualan.

## Laporan bukan kelulusan anda

Mesej daripada sesi lain kelihatan sama seperti mesej yang anda taip. pi-web tidak menandakan siapa penghantarnya. Jadi:

- Nyatakan dalam arahan anda apa yang memerlukan persetujuan anda: menggabungkan, menerbitkan, memadam, membelanjakan wang.
- Minta sesi memulakan laporan dengan namanya, contohnya *Laporan daripada Map tiles*.
- Biarkan sesi pengurus menyemak hasilnya. "Semua ujian lulus" dalam laporan hanyalah satu dakwaan.

Ini satu persetujuan, bukan kunci. Setiap sesi mempunyai hak yang sama seperti anda pada komputer anda. [Keselamatan](security.md)

## Perintah di sebaliknya

pi menggunakan [`pi-web-ctl`](pi-web-ctl.md) untuk semua ini. Anda boleh menjalankan perintah yang sama dalam terminal atau skrip.

Mulakan sesi. Ia menjawab dengan ID sesi baharu itu:

```bash
git worktree add -b retry-tiles ../trail-map-tiles main
pi-web-ctl session new --project ../trail-map-tiles --name "Map tiles" --message-file order.md
```

`--model` dan `--thinking` memilih model. `--like current` mengambil tetapan daripada sesi yang menjalankan perintah itu.

Hantar mesej, tunggu jawapan, atau tinggalkan laporan:

```bash
pi-web-ctl session send "Map tiles" --message "Also cover slow connections."
pi-web-ctl session send "Map tiles" --message "Which files did you change?" --wait
pi-web-ctl session send SESSION_ID --queue --message "Report from Map tiles: done, 39 tests pass."
```

- Tanpa `--wait`, perintah itu tamat sebaik sahaja pi-web menerima mesej. Itu tidak bermakna kerjanya sudah siap.
- `--wait` berhenti menunggu selepas 10 minit. Sesi itu terus bekerja. `--timeout` menetapkan bilangan saat yang lain.

Lihat apa yang dibuat oleh sesi lain, dan kemaskan:

```bash
pi-web-ctl project list
pi-web-ctl session status "Map tiles"
pi-web-ctl session read "Map tiles" --last 10
pi-web-ctl session cancel "Map tiles"
pi-web-ctl session archive "Map tiles"
```

`project list` menyenaraikan sesi yang sedang berjalan bagi setiap projek di bawah `runningSessionIds`. Sesi yang sedang berjalan tidak boleh diarkibkan. Pemadaman memerlukan `--yes`, dan pi akan bertanya kepada anda dahulu.

### Nama dan ID

- `current` ialah sesi yang menjalankan perintah itu. pi memberitahu perintahnya sesi yang mana, melalui pemboleh ubah `PI_SESSION_FILE`. Dalam terminal biasa, tiada sesi semasa.
- Bagi sesi lain, `current` bermaksud sesi lain itu sendiri. Jadi arahan perlu mengandungi ID sesi pengurus: `basename "$PI_SESSION_FILE"` memaparkannya.
- Nama atau sebahagian daripadanya juga boleh digunakan, asalkan hanya satu sesi yang sepadan. ID penuh, yang berakhir dengan `.jsonl`, sentiasa berfungsi. Bagi sesi dalam projek yang anda sembunyikan daripada bar sisi, ini satu-satunya cara.

### Pada mesin lain

Tambah `--machine`, dan berikan laluan penuh folder di sana:

```bash
pi-web-ctl session new --machine homelab --project /home/alex/code/backups --name "Slow backup" --message-file order.md
pi-web-ctl session read "Slow backup" --machine homelab
pi-web-ctl session list --machine all
```
