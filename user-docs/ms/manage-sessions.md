# Biarkan satu sesi menguruskan sesi lain

Sesi pi boleh memulakan sesi lain, memberi mereka kerja, membaca hasil kerja mereka dan menghantar mesej kepada mereka. Jadi, anda cuma perlu bercakap dengan satu sesi, dan sesi itu menguruskan yang lain.

[![Satu sesi memulakan dua sesi lain dalam folder masing-masing. Kedua-duanya melapor kembali, dan sesi pertama menyemak kerja mereka](../assets/media/sessions-poster-dark.webp)](../assets/media/sessions-dark.mp4)

Setiap sesi yang dimulakannya ialah sesi biasa. Anda boleh membukanya di bar sisi, mengikuti kerjanya dan menulis kepadanya sendiri.

**Mulai beta.64, sesi-sesi ini dikumpulkan bersama.** Dalam tab **Projek**, sesi yang dimulakan oleh sesuatu sesi berada di bawahnya. Sesi yang tiada kerja disembunyikan di sebalik satu baris, seperti **3 idle**. pi-web memanggil kumpulan begini swarm, dan sesi paling atas ialah ketuanya.

## Minta sahaja

Beritahu apa yang anda mahu dibuat, dan apa yang anda mahu terima semula:

> Dua kerja untuk keluaran seterusnya: baiki jubin peta yang kelabu, dan tulis halaman bantuan tentang peta luar talian. Mulakan satu sesi untuk setiap satu, dalam git worktree masing-masing. Semak kerja mereka dan laporkan kepada saya. Jangan gabungkan apa-apa.

Contoh lain:

- "Mulakan satu sesi dalam ~/code/recipe-box yang mengemas kini pakej. Beritahu saya apabila ujiannya lulus."
- "Apa yang sedang berjalan sekarang, dan ada apa-apa yang tersangkut?"
- "Tanya sesi jubin peta itu kenapa ia mengubah cache."
- "Biar sesi lain menyemak perubahan ini. Ia tidak boleh mengedit apa-apa."
- "Arkibkan sesi yang kerjanya sudah digabungkan. Tunjukkan senarainya kepada saya dahulu."

Ini berfungsi dalam setiap sesi, melalui skill yang disertakan dengan [pakej pi](install.md). Jika pi tidak terfikir untuk menggunakannya, mulakan mesej anda dengan `/skill:pi-web`.

## Beri arahan yang baik

Sesi baharu tidak tahu apa-apa tentang perbualan anda. Arahan yang baik mengandungi:

- **Tugas,** dan sebab ia penting
- **Tempat:** folder, cabang dan fail yang berkaitan
- **Had:** apa yang tidak boleh disentuhnya, dan apa yang memerlukan kelulusan anda
- **Pengakhiran:** ujian mana yang mesti lulus
- **Laporan:** apa yang mesti ada dalam jawapan terakhirnya. Mulai beta.64, pi-web menghantar jawapan itu kepada sesi pengurus secara automatik, jadi jangan minta mesej juga

Anda tidak perlu menulisnya sendiri. Minta sesi pengurus memasukkan semua ini.

## Jawab soalan mereka

Apabila salah satu sesi ini bertanya sesuatu kepada anda, soalan itu muncul sebagai kad di atas kotak mesej sesi yang memulakannya, dan juga sesi ketua. Pilih satu jawapan atau tulis jawapan anda sendiri. Anda tidak perlu membuka sesi yang bertanya. **pi mengesyorkan** menandakan pilihan yang akan diambil oleh pi.

## Cara laporan sampai

- **Secara automatik, mulai beta.64.** Apabila sesuatu sesi tamat pelaksanaannya, jawapan terakhirnya dihantar kepada sesi yang memulakannya, termasuk apabila pelaksanaan itu gagal. Sementara itu, sesi pengurus boleh menamatkan gilirannya; laporan itu akan memulakan giliran baharu.
- **Sesi pengurus menunggu.** Ia menghantar mesej dan kekal sibuk sehingga jawapan diterima. Cara ini sesuai untuk soalan pendek.
- **Sesi menghantar mesej.** Inilah caranya untuk pi-web yang lebih lama, untuk sesi yang berjalan dalam terminal, dan antara sesi yang tidak memulakan satu sama lain. Ia memerlukan ID sesi yang satu lagi.

Sesetengah pelaksanaan tidak dilaporkan: pelaksanaan yang berakhir dengan soalan (kerana anda yang ditanya), pelaksanaan yang anda sendiri mulakan dalam sesi itu, dan pelaksanaan yang jawapannya sudah ditunggu oleh sesi pengurus.

Setiap laporan membuatkan sesi pengurus membuat satu pelaksanaan, dan ini menggunakan token. Untuk mematikan laporan bagi satu swarm, buka menu di sebelah ketuanya di bar sisi dan pilih **Laporan kepada ketua…**.

**Selepas 30 pelaksanaan yang dimulakan oleh laporan, laporan akan menunggu anda.** Sembang ketua akan memaklumkannya. Tekan **Teruskan**, atau tulis mesej dalam mana-mana sesi swarm itu.

**Mesej yang dihantar sendiri oleh sesi** sampai ke sesi yang sibuk melalui salah satu daripada dua cara. Laporan automatik sentiasa menunggu sehingga pelaksanaannya tamat.

| Dihantar | Apa yang dibuat oleh sesi yang sibuk |
|---|---|
| Secara biasa | Menerimanya semasa pelaksanaan semasa, selepas arahan yang sedang dijalankannya. Mesej itu boleh mengubah apa yang dibuat oleh sesi seterusnya |
| Dengan `--queue` | Menerimanya apabila pelaksanaan semasa sudah tamat |

Laporan yang dihantar dengan cara ini patut menggunakan `--queue`, supaya tidak mengganggu. Jika sesi yang sibuk itu berjalan dalam terminal, atau sedang memadatkan konteksnya, kedua-dua jenis mesej akan menunggu. Sesi yang tidak sibuk terus mula bekerja apabila menerima mana-mana satu.

## Apa yang diberitahu kepada anda

Sesi dalam swarm adalah senyap: tiada bunyi dan tiada pemberitahuan setiap kali salah satu daripadanya selesai. pi-web memberitahu anda apabila

- salah satu sesi bertanya sesuatu kepada anda
- laporan sedang menunggu anda, selepas 30 pelaksanaan
- seluruh swarm sudah selesai
- swarm terhenti kerana ralat

Sesi yang anda sendiri tulis kepadanya akan memberitahu anda seperti biasa. Di [laman web piremotecontrol](remote-access.md#the-piremotecontrol-website), buat masa ini semua pemberitahuan tersebut tertulis **Respons sedia**.

## Pada mesin anda yang lain

Dengan [beberapa mesin](machines.md), sesuatu sesi boleh memulakan dan menguruskan sesi pada semua mesin itu:

> Mulakan satu sesi di homelab yang menyemak kenapa sandaran itu lambat.

Akses hanya sehala: sesi di mesin lain tidak boleh menghantar laporannya kembali, dan ia bukan sebahagian daripada swarm. Sesi pengurus perlu melihat sendiri di sana, atau menunggu jawapannya.

## Sebelum anda memulakan sepuluh sesi

- **Kos:** setiap sesi menggunakan model anda dan hadnya, dan setiap laporan memulakan satu lagi giliran dalam sesi pengurus. Gunakannya untuk kerja yang berbaloi.
- **Beban:** setiap sesi yang sedang bekerja ialah proses tersendiri, dengan ujian dan binaannya sendiri. Dua atau tiga sesi serentak sudah cukup banyak untuk kebanyakan komputer riba.
- **Had:** mulai beta.64, satu swarm boleh mempunyai paling banyak 20 sesi, termasuk ketua, dan dua peringkat di bawah ketua. Sesi yang diarkibkan tidak dikira. Had ini mengelakkan sesi daripada memulakan terlalu banyak sesi secara tidak sengaja. Ia bukan kunci keselamatan.
- **Fail:** dua sesi yang mengubah kod dalam folder yang sama akan menulis ganti kerja satu sama lain. Minta satu git worktree dan satu cabang untuk setiap sesi. Sesi yang hanya membaca boleh berkongsi folder.
- **Perbualan tanpa henti:** dua sesi yang saling menghantar mesej boleh berterusan untuk masa yang lama. Had 30 pelaksanaan hanya untuk laporan yang sampai secara automatik.

## Laporan bukan kelulusan anda

Mesej yang dihantar oleh satu sesi kepada sesi lain bermula dengan satu baris yang menamakan penghantarnya, dan sembang memaparkan **Dihantar oleh sesi** bersama namanya. Mesej tanpa baris itu bukan bukti bahawa anda yang menulisnya: sesuatu program boleh meninggalkan baris tersebut. Jadi:

- Nyatakan dalam arahan anda apa yang memerlukan persetujuan anda: menggabungkan, menerbitkan, memadam, membelanjakan wang.
- Biar sesi pengurus menyemak hasilnya. "Semua ujian lulus" dalam laporan hanyalah satu dakwaan.

Ini satu persefahaman, bukan kunci. Setiap sesi mempunyai hak yang sama pada komputer anda seperti anda sendiri. [Keselamatan](security.md)

## Perintah di sebaliknya

pi menggunakan [`pi-web-ctl`](pi-web-ctl.md) untuk semua ini. Anda boleh menjalankan perintah yang sama dalam terminal atau skrip.

Mulakan sesi. Perintah ini membalas dengan ID sesi baharu:

```bash
git worktree add -b retry-tiles ../trail-map-tiles main
pi-web-ctl session new --project ../trail-map-tiles --name "Map tiles" --message-file order.md
```

`--model` dan `--thinking` memilih model. `--like current` mengambil tetapan kedua-duanya daripada sesi yang menjalankan perintah itu.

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

`pi-web-ctl swarm status` menunjukkan sesi dalam swarm dan berapa banyak sesi yang dibenarkan. `pi-web-ctl swarm reports off` mematikan laporannya.

`project list` menamakan sesi yang sedang berjalan bagi setiap projek di bawah `runningSessionIds`. Sesi yang sedang berjalan tidak boleh diarkibkan. Pemadaman memerlukan `--yes`, dan pi akan bertanya kepada anda dahulu.

### Nama dan ID

- `current` ialah sesi yang menjalankan perintah itu. pi memberitahu perintahnya sesi yang mana satu, melalui pemboleh ubah `PI_SESSION_FILE`. Dalam terminal biasa, tiada sesi semasa.
- Bagi sesi lain, `current` akan merujuk kepada sesi lain itu sendiri. Jika sesuatu sesi perlu menghantar laporannya sendiri, seperti dengan pi-web yang lebih lama, arahannya memerlukan ID sesi pengurus: `basename "$PI_SESSION_FILE"` memaparkannya.
- Nama atau sebahagian daripada nama juga boleh digunakan, asalkan hanya satu sesi yang sepadan. ID penuh, yang berakhir dengan `.jsonl`, sentiasa boleh digunakan. Bagi sesi dalam projek yang anda sembunyikan daripada bar sisi, itulah satu-satunya cara.

### Pada mesin lain

Tambah `--machine`, dan berikan laluan penuh folder di mesin itu:

```bash
pi-web-ctl session new --machine homelab --project /home/alex/code/backups --name "Slow backup" --message-file order.md
pi-web-ctl session read "Slow backup" --machine homelab
pi-web-ctl session list --machine all
```
