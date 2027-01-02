# Biarkan satu sesi menguruskan yang lain

Satu sesi pi boleh memulakan sesi lain, memberi mereka kerja, membaca apa yang mereka buat dan menghantar mesej kepada mereka. Jadi anda boleh bercakap dengan satu sesi sahaja, dan sesi itu akan menjaga yang selebihnya.

[![Satu sesi memulakan dua sesi lain dalam folder masing-masing. Kedua-duanya melapor balik, dan sesi pertama menyemak kerja mereka](../assets/media/sessions-poster-dark.webp)](../assets/media/sessions-dark.mp4)

Setiap sesi yang dimulakannya ialah sesi biasa. Anda boleh membukanya di bar sisi, mengikuti kerjanya dan menulis kepadanya sendiri.

**Mulai beta.64, sesi-sesi ini dikumpulkan bersama.** Dalam tab **Projek**, sesi yang telah dimulakan oleh sesuatu sesi berada di bawahnya. Sesi yang tiada kerja berada di sebalik satu baris, seperti **3 melahu**. pi-web memanggil kumpulan begini swarm, dan sesi di atas sekali ialah ketuanya. Perkara yang memerlukan versi lebih baharu dinyatakan di bawah.

## Minta sahaja

Beritahu apa yang anda mahu dibuat, dan apa yang anda mahu diterima balik:

> Dua tugas untuk keluaran seterusnya: baiki jubin peta yang kelabu, dan tulis halaman bantuan tentang peta luar talian. Mulakan satu sesi untuk setiap satu, dalam git worktree masing-masing. Semak kerja mereka dan laporkan kepada saya. Jangan merge apa-apa.

Contoh lain:

- "Mulakan satu sesi dalam ~/code/recipe-box yang mengemas kini pakej. Beritahu saya apabila ujiannya lulus."
- "Apa yang sedang berjalan sekarang, dan adakah apa-apa yang tersekat?"
- "Tanya sesi jubin peta itu mengapa ia mengubah cache."
- "Biar sesi lain menyemak perubahan ini. Ia tidak boleh menyunting apa-apa."
- "Arkibkan sesi yang kerjanya sudah di-merge. Tunjukkan senarainya kepada saya dahulu."

Ini berfungsi dalam setiap sesi, melalui skill yang disertakan dengan [pakej pi](install.md). Jika pi tidak terfikir untuk menggunakannya, mulakan mesej anda dengan `/skill:pi-web`.

### Mulakan dengan swarm

Mulai beta.65, anda juga boleh memilih **Swarm baharu** dalam menu di sebelah projek di bar sisi. Ini membuka satu sesi yang mengetuai swarm, yang belum ada sesi lain. Tulis apa yang anda mahu dibuat. pi akan menentukan cara membahagikan kerja itu.

pi-web meletakkan peraturan sebelum mesej pertama anda, contohnya supaya kerja dibahagikan hanya apabila ia membantu, dan supaya anda ditanya sebelum apa-apa diterbitkan atau dipadamkan. Chat memaparkannya secara terlipat, sebagai **Peraturan swarm**. Sesi yang dimulakannya mendapat peraturan sendiri. Anda boleh mengubah kedua-dua teks itu dalam **Tetapan → Swarm**, bagi setiap komputer secara berasingan. Sesuatu swarm mengekalkan peraturan yang digunakan semasa ia bermula. Peraturan itu hanyalah teks untuk model, bukan kunci.

## Beri arahan yang baik

Sesi baharu tidak tahu apa-apa tentang perbualan anda. Arahan yang baik mengandungi:

- **Tugas,** dan mengapa ia penting
- **Tempat:** folder, branch dan fail yang berkaitan
- **Had:** apa yang tidak boleh disentuhnya, dan apa yang memerlukan kelulusan anda
- **Pengakhiran:** ujian mana yang mesti lulus
- **Laporan:** apa yang mesti dinyatakan dalam jawapan terakhirnya. Mulai beta.64, pi-web menghantar jawapan itu kepada sesi pengurus dengan sendirinya, jadi jangan minta mesej juga

Anda tidak perlu menulisnya sendiri. Minta sesi pengurus memasukkannya.

## Jawab soalan mereka

Mulai beta.64, apabila salah satu sesi ini bertanya sesuatu, soalan itu muncul sebagai kad di atas kotak mesej sesi yang memulakannya, dan juga sesi ketua. Pilih satu jawapan atau tulis jawapan sendiri. Anda tidak perlu membuka sesi yang bertanya. **pi mengesyorkan** menandakan pilihan yang akan diambil oleh pi.

## Lihat swarm sebagai gambar rajah

Mulai beta.65, satu butang di bahagian atas sesi ketua memaparkan swarm menggantikan chat: soalan untuk anda, ketua, dan setiap sesi yang dimulakannya, berserta keadaannya dan apa yang sedang dibuatnya. Klik pada sesi untuk membukanya. Dari situ anda boleh menjawab soalan, menjeda dan menghentikan.

## Jeda atau hentikan semuanya

Mulai beta.65, menu di sebelah ketua dalam tab **Projek** di bar sisi mempunyai:

| | Apa yang berlaku |
|---|---|
| **Jeda swarm** | Setiap sesi menghabiskan langkah yang sedang dibuatnya, jadi tiada perintah terputus. Tunggu sehingga **Dijeda. Selamat untuk ditinggalkan.** |
| **Hentikan semua sesi…** | Semua berhenti serentak, walaupun di tengah-tengah perintah. Ia bertanya dahulu |
| **Sambung semula swarm** | Semuanya meneruskan kerja. Hanya anda boleh melakukannya, bukan pi |

Semasa swarm dijeda, tiada apa-apa dimulakan di dalamnya, dan mesej akan menunggu, termasuk mesej anda. Tiada apa-apa dipadamkan. Program yang ditinggalkan berjalan di latar belakang oleh sesuatu sesi akan terus berjalan; halaman itu menyatakan berapa banyak yang diketahui oleh pi-web.

## Cara laporan dihantar balik

- **Dengan sendirinya, mulai beta.64.** Apabila sesuatu sesi menamatkan pelaksanaannya, jawapan terakhirnya dihantar kepada sesi yang memulakannya, termasuk apabila pelaksanaan itu gagal. Sementara itu, sesi pengurus boleh menamatkan gilirannya; laporan itu akan memulakan giliran baharu.
- **Sesi pengurus menunggu.** Ia menghantar mesej dan kekal sibuk sehingga jawapan diterima. Ini sesuai untuk soalan pendek.
- **Sesi itu menghantar mesej.** Inilah caranya dengan pi-web yang lebih lama, bagi sesi yang berjalan dalam terminal, dan antara sesi yang tidak memulakan satu sama lain. Ia memerlukan ID sesi yang satu lagi.

Sesetengah pelaksanaan tidak dilaporkan: yang berakhir dengan soalan, kerana anda yang ditanya, yang anda mulakan sendiri dalam sesi itu, dan yang jawapannya telah ditunggu oleh sesi pengurus.

Setiap laporan menyebabkan sesi pengurus membuat satu pelaksanaan, dan ini menggunakan token. Untuk mematikan laporan bagi satu swarm, buka menu di sebelah ketuanya dalam tab **Projek** dan pilih **Laporan kepada ketua…**.

**Selepas 30 pelaksanaan yang dimulakan oleh laporan, laporan akan menunggu anda.** Chat ketua akan memberitahunya. Tekan **Teruskan**, atau tulis mesej dalam mana-mana sesi swarm itu.

**Mesej yang dihantar sendiri oleh sesuatu sesi** sampai kepada sesi yang sibuk melalui salah satu daripada dua cara. Laporan automatik sentiasa menunggu sehingga pelaksanaannya tamat.

| Dihantar | Apa yang dibuat oleh sesi sibuk dengannya |
|---|---|
| Secara biasa | Menerimanya semasa pelaksanaan semasa, selepas perintah yang sedang dijalankannya. Mesej itu boleh mengubah tindakan sesi tersebut selepas itu |
| Dengan `--queue` | Menerimanya apabila pelaksanaan semasa sudah tamat |

Laporan yang dihantar dengan cara ini patut menggunakan `--queue`, supaya ia tidak mengganggu. Jika sesi yang sibuk itu berjalan dalam terminal, atau sedang memadatkan konteksnya, kedua-dua jenis mesej akan menunggu. Sesi yang melahu terus mengerjakan mana-mana jenis yang diterimanya.

## Apa yang diberitahu kepada anda

Sesi dalam swarm adalah senyap: tiada bunyi dan tiada pemberitahuan setiap kali salah satu daripadanya selesai. pi-web memberitahu anda apabila

- salah satu daripadanya bertanya sesuatu kepada anda
- laporan menunggu anda, selepas 30 pelaksanaan
- seluruh swarm sudah selesai
- swarm berhenti kerana ralat

Sesi yang anda tulis kepadanya sendiri akan memberitahu anda seperti biasa. Di [laman web piremotecontrol](remote-access.md#the-piremotecontrol-website), buat masa ini semua pemberitahuan tersebut tertulis **Respons sedia**.

## Pada mesin anda yang lain

Dengan [beberapa mesin](machines.md), satu sesi boleh memulakan dan menguruskan sesi pada semua mesin itu:

> Mulakan satu sesi pada homelab yang menyiasat mengapa sandaran itu perlahan.

**Mulai beta.65, sesi sebegini menjadi sebahagian daripada swarm.** Ia dikira dalam had 20, laporannya dihantar balik dengan sendirinya, dan soalannya sampai kepada anda dalam chat ketua. Jika mesin itu dimatikan, laporan akan sampai apabila ia hidup semula. Anda melihat sesi itu dalam [gambar rajah](#see-the-swarm-as-a-picture), bukan di bawah ketua di bar sisi.

- **Jeda dan Hentikan semua** turut sampai kepadanya. Mesin yang dimatikan menerima arahan itu apabila ia hidup semula. Untuk jeda, mesin itu juga memerlukan beta.65 atau lebih baharu; untuk henti, tidak perlu.
- Ini untuk mesin yang anda [tambahkan pada pi-web ini](machines.md). Jika anda membuka pi-web ini melalui pi-web lain atau melalui laman web, soalan daripada mesin ketiga tidak dipaparkan di situ.
- Mesin lain itu tidak menyemak sama ada ia [mempunyai ruang](#before-you-start-ten-of-them), dan sesinya tidak mendapat peraturan swarm. Sesi yang dimulakan pula oleh sesi tersebut tidak termasuk dalam swarm anda.
- Kami telah mencuba ciri ini dengan dua pi-web pada satu komputer, belum lagi dengan dua komputer.

Dengan versi yang lebih lama, sesi pada mesin lain tidak boleh melapor balik. Sesi pengurus perlu memeriksanya sendiri di sana, atau menunggu jawapan.

## Sebelum anda memulakan sepuluh sesi

- **Kos:** setiap sesi menggunakan model anda dan hadnya, dan setiap laporan memulakan satu lagi giliran dalam sesi pengurus. Gunakannya untuk tugas yang berbaloi.
- **Beban:** setiap sesi yang sedang bekerja ialah proses tersendiri, dengan ujian dan binaannya sendiri. Dua atau tiga serentak sudah cukup banyak untuk kebanyakan komputer riba.
- **Ruang:** mulai beta.65, sesi yang dimulakan oleh sesi lain akan menunggu semasa komputer ini sibuk: apabila 4 sesi swarm sedang bekerja, apabila memori kosong kurang daripada 2 GB atau ruang cakera kosong kurang daripada 5 GB, atau apabila pemproses dimuatkan sepenuhnya. Ia bermula dengan sendirinya apabila ada ruang. Chat ketua menyatakan sebab ia menunggu, berserta **Mulakan juga**. Ubah nombor-nombor ini dalam **Tetapan → Swarm**; 0 mematikan sesuatu semakan.
- **Had:** mulai beta.64, satu swarm mempunyai paling banyak 20 sesi, termasuk ketua, dan dua peringkat di bawah ketua. Sesi yang diarkibkan tidak dikira. Had ini mengelakkan sesuatu sesi daripada tersilap memulakan terlalu banyak sesi. Ia bukan kunci.
- **Fail:** dua sesi yang mengubah kod dalam folder yang sama akan menimpa kerja satu sama lain. Minta satu git worktree dan satu branch untuk setiap sesi. Sesi yang hanya membaca boleh berkongsi folder.
- **Perbualan tanpa henti:** dua sesi yang saling menghantar mesej boleh berterusan untuk masa yang lama. Had 30 pelaksanaan hanya untuk laporan yang dihantar dengan sendirinya.

## Laporan bukan kelulusan anda

Mesej yang dihantar oleh satu sesi kepada sesi lain bermula dengan satu baris yang menamakan penghantarnya, dan chat memaparkan **Dihantar oleh sesi** berserta namanya. Mesej tanpa baris itu bukan bukti bahawa anda yang menulisnya: sesuatu program boleh meninggalkan baris tersebut. Jadi:

- Nyatakan dalam arahan anda perkara yang memerlukan persetujuan anda: merge, menerbitkan, memadamkan, membelanjakan wang.
- Biar sesi pengurus menyemak hasilnya. "Semua ujian lulus" dalam laporan hanyalah satu dakwaan.

Ini satu persetujuan bersama, bukan kunci. Setiap sesi mempunyai hak yang sama pada komputer anda seperti anda sendiri. [Keselamatan](security.md)

## Perintah di sebaliknya

pi menggunakan [`pi-web-ctl`](pi-web-ctl.md) untuk semua ini. Anda boleh menjalankan perintah yang sama dalam terminal atau skrip.

Mulakan satu sesi. Ia menjawab dengan ID sesi baharu itu:

```bash
git worktree add -b retry-tiles ../trail-map-tiles main
pi-web-ctl session new --project ../trail-map-tiles --name "Map tiles" --message-file order.md
```

`--model` dan `--thinking` memilih model. `--like current` mengambil pilihan sesi yang menjalankan perintah itu.

Hantar mesej, atau tunggu jawapan. Perintah terakhir meninggalkan mesej untuk diterima apabila pelaksanaan sudah tamat:

```bash
pi-web-ctl session send "Map tiles" --message "Also cover slow connections."
pi-web-ctl session send "Map tiles" --message "Which files did you change?" --wait
pi-web-ctl session send "Map tiles" --queue --message "Then write the release note."
```

- Tanpa `--wait`, perintah itu tamat sebaik sahaja pi-web menerima mesej. Itu tidak bermakna kerja sudah selesai.
- `--wait` berhenti menunggu selepas 10 minit. Sesi itu terus bekerja. `--timeout` menetapkan bilangan saat yang lain.

Lihat apa yang dibuat oleh sesi lain, dan kemaskan:

```bash
pi-web-ctl project list
pi-web-ctl session status "Map tiles"
pi-web-ctl session read "Map tiles" --last 10
pi-web-ctl session cancel "Map tiles"
pi-web-ctl session archive "Map tiles"
```

`pi-web-ctl swarm status` menunjukkan sesi dalam swarm dan berapa banyak yang dibenarkan. `pi-web-ctl swarm reports off` mematikan laporannya. Mulai beta.65, `pi-web-ctl swarm pause` dan `pi-web-ctl swarm stop` melakukan perkara yang sama seperti menu. Hanya halaman pi-web boleh menyambungnya semula.

`project list` menyenaraikan sesi yang sedang berjalan bagi setiap projek di bawah `runningSessionIds`. Sesi yang sedang berjalan tidak boleh diarkibkan. Pemadaman memerlukan `--yes`, dan pi akan bertanya kepada anda dahulu.

### Nama dan ID

- `current` ialah sesi yang menjalankan perintah itu. pi memberitahu perintahnya sesi yang mana, dalam pemboleh ubah `PI_SESSION_FILE`. Dalam terminal biasa, tiada sesi semasa.
- Bagi sesi lain, `current` bermaksud sesi lain itu sendiri. Jika sesuatu sesi perlu menghantar laporannya sendiri, seperti dengan pi-web yang lebih lama, arahannya memerlukan ID sesi pengurus: `basename "$PI_SESSION_FILE"` memaparkannya.
- Nama atau sebahagian daripada nama juga boleh digunakan, asalkan hanya satu sesi yang sepadan. ID penuh, yang berakhir dengan `.jsonl`, sentiasa boleh digunakan. Bagi sesi dalam projek yang anda sembunyikan daripada bar sisi, itulah satu-satunya cara.

### Pada mesin lain

Tambah `--machine`, dan berikan laluan penuh folder di mesin itu:

```bash
pi-web-ctl session new --machine homelab --project /home/alex/code/backups --name "Slow backup" --message-file order.md
pi-web-ctl session read "Slow backup" --machine homelab
pi-web-ctl session list --machine all
```
