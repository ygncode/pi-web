# Biarkan satu sesi menguruskan sesi lain

Satu sesi pi boleh memulakan sesi lain, memberinya kerja, membaca apa yang telah dibuat dan menghantar mesej kepadanya. Jadi anda boleh bercakap dengan satu sesi, dan ia akan menjaga yang lain.

[![Satu sesi memulakan dua sesi lain dalam folder masing-masing. Kedua-duanya melapor balik, dan sesi pertama menyemak kerja mereka](../assets/media/sessions-poster-dark.webp)](../assets/media/sessions-dark.mp4)

Setiap sesi yang dimulakannya ialah sesi biasa. Anda boleh membukanya di bar sisi, mengikuti kerjanya dan menulis kepadanya sendiri.

## Minta sahaja

Nyatakan apa yang anda mahu dibuat, dan apa yang anda mahu sebagai balasan:

> Dua tugas untuk keluaran seterusnya: baiki jubin peta yang kelabu, dan tulis halaman bantuan tentang peta luar talian. Mulakan satu sesi untuk setiap tugas, dalam git worktree masing-masing. Semak kerja mereka dan laporkan kepada saya. Jangan gabungkan apa-apa.

Lebih banyak contoh:

- "Mulakan satu sesi dalam ~/code/recipe-box yang mengemas kini pakej. Beritahu saya apabila ujiannya lulus."
- "Apa yang sedang berjalan sekarang, dan ada apa-apa yang tersangkut?"
- "Tanya sesi tentang jubin peta itu sebab ia mengubah cache."
- "Minta sesi lain menyemak perubahan ini. Ia tidak patut mengedit apa-apa."
- "Arkibkan sesi yang kerjanya sudah digabungkan. Tunjukkan senarainya kepada saya dahulu."

Ini berfungsi dalam setiap sesi, melalui skill yang disertakan dengan [pakej pi](install.md). Jika pi tidak terfikir untuk menggunakannya, mulakan mesej anda dengan `/skill:pi-web`.

## Beri arahan yang baik

Sesi baharu tidak tahu apa-apa tentang perbualan anda. Arahan yang baik mengandungi:

- **Tugasnya,** dan sebab ia penting
- **Tempatnya:** folder, branch, fail yang berkaitan
- **Hadnya:** apa yang tidak boleh disentuh, dan apa yang perlukan kelulusan anda
- **Penamatnya:** ujian mana yang mesti lulus
- **Laporannya:** apa yang perlu dihantar, dan kepada sesi mana

Anda tidak perlu menulis semua ini sendiri. Minta sesi pengurus memasukkannya.

## Cara laporan dihantar balik

Ada dua cara:

- **Sesi itu melapor sendiri.** Sesi pengurus memberikan ID-nya, dan sesi yang satu lagi menghantar mesej ke situ apabila selesai. Sementara itu, sesi pengurus boleh menamatkan gilirannya. Laporan itu akan memulakan giliran baharu. Ini cara yang lebih baik untuk kerja yang lama.
- **Sesi pengurus menunggu.** Ia menghantar mesej dan kekal sibuk sehingga jawapan sampai. Ini sesuai untuk soalan pendek.

Mesej kepada sesi yang sedang bekerja sampai dengan salah satu daripada dua cara:

| Dihantar | Apa yang sesi sibuk buat dengannya |
|---|---|
| Secara biasa | Menerimanya semasa larian semasa, selepas arahan yang sedang dijalankannya. Mesej itu boleh mengubah apa yang sesi buat seterusnya |
| Dengan `--queue` | Menerimanya apabila larian semasa sudah tamat |

Laporan patut menggunakan `--queue`, supaya tidak mengganggu. Jika sesi berjalan dalam terminal, atau sedang memampatkan konteksnya, kedua-dua jenis mesej akan menunggu. Sesi yang melahu terus mula memproses mana-mana jenis.

## Pada mesin anda yang lain

Dengan [berbilang mesin](machines.md), satu sesi boleh memulakan dan menguruskan sesi pada kesemuanya:

> Mulakan satu sesi pada homelab untuk menyemak sebab sandaran itu perlahan.

Aksesnya sehala: sesi pada mesin lain tidak boleh menghantar laporannya balik. Sesi pengurus perlu melihat sendiri di sana, atau menunggu jawapan.

## Sebelum anda memulakan sepuluh sesi

- **Kos:** setiap sesi menggunakan model anda dan hadnya, dan setiap laporan memulakan satu lagi giliran dalam sesi pengurus. Gunakannya untuk tugas yang berbaloi.
- **Beban:** setiap sesi yang bekerja ialah proses tersendiri, dengan ujian dan binaannya sendiri. pi-web tidak menetapkan had. Dua atau tiga serentak sudah cukup bagi kebanyakan komputer riba.
- **Fail:** dua sesi yang mengubah kod dalam folder yang sama akan menimpa kerja satu sama lain. Minta git worktree dan branch untuk setiap satu. Sesi yang hanya membaca boleh berkongsi folder.
- **Perbualan tanpa henti:** dua sesi yang saling berbalas boleh berterusan lama. Minta satu laporan di penghujung, bukan perbualan.

## Laporan bukan kelulusan anda

Mesej daripada sesi lain kelihatan sama seperti mesej yang anda taip. pi-web tidak menandakan siapa yang menghantarnya. Jadi:

- Nyatakan dalam arahan anda apa yang perlukan persetujuan anda: menggabungkan, menerbitkan, memadam, membelanjakan wang.
- Minta sesi memulakan laporan dengan namanya, seperti *Laporan daripada Map tiles*.
- Biarkan sesi pengurus menyemak hasilnya. "Semua ujian lulus" dalam laporan hanyalah satu dakwaan.

Ini cuma persetujuan, bukan kunci. Setiap sesi mempunyai hak yang sama seperti anda pada komputer anda. [Keselamatan](security.md)

## Arahan di sebaliknya

pi menggunakan [`pi-web-ctl`](pi-web-ctl.md) untuk semua ini. Anda boleh menjalankan arahan yang sama dalam terminal atau skrip.

Mulakan sesi. Ia menjawab dengan ID sesi baharu itu:

```bash
git worktree add -b retry-tiles ../trail-map-tiles main
pi-web-ctl session new --project ../trail-map-tiles --name "Map tiles" --message-file order.md
```

`--model` dan `--thinking` memilih model. `--like current` mengambil model dan tahap pemikiran sesi yang menjalankan arahan itu.

Hantar mesej, tunggu jawapan, atau tinggalkan laporan:

```bash
pi-web-ctl session send "Map tiles" --message "Also cover slow connections."
pi-web-ctl session send "Map tiles" --message "Which files did you change?" --wait
pi-web-ctl session send SESSION_ID --queue --message "Report from Map tiles: done, 39 tests pass."
```

- Tanpa `--wait`, arahan itu tamat sebaik sahaja pi-web menerima mesej. Ini tidak bermakna kerja sudah siap.
- `--wait` berhenti menunggu selepas 10 minit. Sesi itu terus bekerja. `--timeout` menetapkan bilangan saat yang lain.

Lihat apa yang sesi lain buat, dan kemaskan:

```bash
pi-web-ctl project list
pi-web-ctl session status "Map tiles"
pi-web-ctl session read "Map tiles" --last 10
pi-web-ctl session cancel "Map tiles"
pi-web-ctl session archive "Map tiles"
```

`project list` menyenaraikan sesi yang sedang berjalan bagi setiap projek di bawah `runningSessionIds`. Sesi yang sedang berjalan tidak boleh diarkibkan. Pemadaman memerlukan `--yes`, dan pi akan bertanya anda dahulu.

### Nama dan ID

- `current` ialah sesi yang menjalankan arahan. pi memberitahu arahannya sesi yang mana, melalui pemboleh ubah `PI_SESSION_FILE`. Dalam terminal biasa, tiada sesi semasa.
- Bagi sesi lain, `current` akan merujuk kepada sesi lain itu sendiri. Jadi arahan anda perlu mengandungi ID sesi pengurus: `basename "$PI_SESSION_FILE"` memaparkannya.
- Nama atau sebahagian daripadanya juga boleh digunakan, asalkan hanya satu sesi yang sepadan. ID penuh, yang berakhir dengan `.jsonl`, sentiasa berfungsi. Bagi sesi dalam projek yang anda sembunyikan daripada bar sisi, itulah satu-satunya cara.

### Pada mesin lain

Tambah `--machine`, dan berikan laluan penuh folder di sana:

```bash
pi-web-ctl session new --machine homelab --project /home/alex/code/backups --name "Slow backup" --message-file order.md
pi-web-ctl session read "Slow backup" --machine homelab
pi-web-ctl session list --machine all
```
