# Biarkan satu sesi mengatur sesi lainnya

Sebuah sesi pi bisa memulai sesi lain, memberinya tugas, membaca hasil kerjanya, dan mengiriminya pesan. Jadi Anda cukup berbicara dengan satu sesi, dan sesi itu yang mengurus sisanya.

[![Satu sesi memulai dua sesi lain di foldernya masing-masing. Keduanya melapor balik, dan sesi pertama memeriksa pekerjaan mereka](../assets/media/sessions-poster-dark.webp)](../assets/media/sessions-dark.mp4)

Setiap sesi yang dimulainya adalah sesi biasa. Anda bisa membukanya di bilah samping, mengikuti pekerjaannya, dan menulis sendiri ke sesi itu.

**Mulai beta.64, sesi-sesi ini dikelompokkan bersama.** Di tab **Proyek**, sesi yang dimulai oleh suatu sesi berada di bawahnya. Sesi yang sedang tidak punya tugas diringkas dalam satu baris, misalnya **3 menganggur**. pi-web menyebut kelompok seperti ini swarm, dan sesi paling atasnya sesi pemimpin. Fitur yang butuh versi lebih baru disebutkan di bawah.

## Tinggal minta

Katakan apa yang ingin dikerjakan, dan hasil apa yang Anda inginkan:

> Ada dua tugas untuk rilis berikutnya: perbaiki petak peta yang berwarna abu-abu, dan tulis halaman bantuan tentang peta offline. Mulai satu sesi untuk masing-masing, di git worktree sendiri. Periksa pekerjaan mereka dan laporkan ke saya. Jangan merge apa pun.

Contoh lainnya:

- "Mulai sesi di ~/code/recipe-box untuk memperbarui paket-paketnya. Beri tahu saya kalau tesnya sudah lolos."
- "Apa yang sedang berjalan sekarang, dan ada yang macet?"
- "Tanyakan ke sesi petak peta kenapa ia mengubah cache."
- "Minta sesi lain meninjau perubahan ini. Sesi itu tidak boleh mengedit apa pun."
- "Arsipkan sesi yang perubahannya sudah di-merge. Tunjukkan daftarnya dulu."

Ini bisa dilakukan di setiap sesi, lewat skill yang disertakan dalam [paket pi](install.md). Kalau pi tidak terpikir untuk memakainya, awali pesan Anda dengan `/skill:pi-web`.

### Mulai dengan swarm

Mulai beta.65, Anda juga bisa memilih **Swarm baru** di menu di samping proyek pada bilah samping. Ini membuka sesi yang memimpin swarm, yang belum punya sesi lain. Tulis apa yang ingin dikerjakan. pi yang memutuskan cara membagi pekerjaannya.

pi-web menaruh aturan sebelum pesan pertama Anda, misalnya agar membagi pekerjaan hanya kalau memang membantu, dan agar bertanya kepada Anda sebelum ada yang dipublikasikan atau dihapus. Di obrolan, aturan ini tampil terlipat sebagai **Aturan swarm**. Sesi yang dimulainya mendapat aturan sendiri. Anda bisa mengubah kedua teks itu di **Pengaturan → Swarm**, terpisah untuk tiap komputer. Sebuah swarm tetap memakai aturan yang berlaku saat ia dimulai. Aturan itu hanya teks untuk model, bukan kunci pengaman.

## Beri perintah yang baik

Sesi baru tidak tahu apa pun tentang percakapan Anda. Perintah yang baik berisi:

- **Tugasnya,** dan kenapa itu penting
- **Tempatnya:** folder, branch, dan file yang relevan
- **Batasannya:** apa yang tidak boleh disentuh, dan apa yang butuh izin Anda
- **Titik selesainya:** tes mana yang harus lolos
- **Laporannya:** apa yang harus ada di jawaban terakhirnya. Mulai beta.64, pi-web otomatis mengirim jawaban itu ke sesi pengelola, jadi jangan minta dikirimi pesan juga

Anda tidak perlu menulisnya sendiri. Minta sesi pengelola untuk menyertakannya.

## Jawab pertanyaan mereka

Mulai beta.64, kalau salah satu sesi ini menanyakan sesuatu kepada Anda, pertanyaannya muncul sebagai kartu di atas kotak pesan pada sesi yang memulainya, dan pada sesi pemimpin. Pilih salah satu jawaban atau tulis sendiri. Anda tidak perlu membuka sesi yang bertanya. **pi merekomendasikan** menandai opsi yang akan dipilih pi.

## Lihat swarm sebagai gambar

Mulai beta.65, sebuah tombol di bagian atas sesi pemimpin menampilkan swarm sebagai pengganti obrolan: pertanyaan untuk Anda, sesi pemimpin, dan setiap sesi yang dimulainya, lengkap dengan status dan apa yang sedang dikerjakan. Klik sebuah sesi untuk membukanya. Dari sana Anda bisa menjawab pertanyaan, menjeda, dan menghentikan.

## Jeda atau hentikan semuanya

Mulai beta.65, menu di samping sesi pemimpin di tab **Proyek** pada bilah samping berisi:

| | Yang terjadi |
|---|---|
| **Jeda swarm** | Setiap sesi menyelesaikan langkah yang sedang dikerjakan, jadi tidak ada perintah yang terpotong. Tunggu sampai muncul **Dijeda. Aman untuk ditinggalkan.** |
| **Hentikan semua sesi…** | Semua berhenti sekaligus, juga di tengah perintah. Anda akan dimintai konfirmasi dulu |
| **Lanjutkan swarm** | Semua sesi berjalan lagi. Hanya Anda yang bisa melakukannya, pi tidak bisa |

Selama swarm dijeda, tidak ada yang dimulai di dalamnya, dan semua pesan menunggu, termasuk pesan Anda. Tidak ada yang dihapus. Program yang ditinggalkan sesi berjalan di latar belakang tetap berjalan; halaman itu menyebutkan berapa yang diketahui pi-web.

## Cara laporan kembali

- **Otomatis, mulai beta.64.** Saat sebuah sesi mengakhiri run-nya, jawaban terakhirnya dikirim ke sesi yang memulainya, juga kalau run itu gagal. Sementara itu, sesi pengelola boleh mengakhiri gilirannya; laporan tersebut akan memulai giliran baru.
- **Sesi pengelola menunggu.** Ia mengirim pesan dan tetap sibuk sampai jawabannya ada. Ini cocok untuk pertanyaan singkat.
- **Sesi tersebut mengirim pesan.** Ini caranya untuk pi-web versi lama, untuk sesi yang berjalan di terminal, dan antara sesi yang tidak saling memulai. Sesi itu perlu ID sesi tujuannya.

Beberapa run tidak dilaporkan: run yang berakhir dengan pertanyaan, karena Anda yang ditanya, run yang Anda mulai sendiri di sesi tersebut, dan run yang jawabannya sudah ditunggu oleh sesi pengelola.

Setiap laporan membuat sesi pengelola menjalankan satu run, dan itu memakai token. Untuk mematikan laporan pada satu swarm, buka menu di samping sesi pemimpinnya di tab **Proyek** dan pilih **Laporan ke sesi pemimpin…**.

**Setelah 30 run yang dipicu oleh laporan, laporan berikutnya menunggu Anda.** Obrolan sesi pemimpin akan memberitahukannya. Tekan **Lanjutkan**, atau tulis pesan di sesi mana pun dalam swarm itu.

**Pesan yang dikirim sendiri oleh sebuah sesi** sampai ke sesi yang sibuk dengan salah satu dari dua cara. Laporan otomatis selalu menunggu sampai run-nya berakhir.

| Cara kirim | Yang dilakukan sesi yang sibuk |
|---|---|
| Biasa | Menerimanya saat run masih berjalan, setelah perintah yang sedang dijalankannya. Pesan itu bisa mengubah apa yang dilakukan sesi selanjutnya |
| Dengan `--queue` | Menerimanya setelah run yang sedang berjalan berakhir |

Laporan yang dikirim dengan cara ini sebaiknya memakai `--queue`, supaya tidak menyela. Kalau sesi yang sibuk itu berjalan di terminal, atau sedang memadatkan konteksnya, kedua jenis pesan menunggu. Sesi yang menganggur langsung mengerjakan pesan jenis mana pun.

## Yang diberitahukan kepada Anda

Sesi dalam swarm tidak berisik: tidak ada suara dan tidak ada notifikasi setiap kali salah satunya selesai. pi-web memberi tahu Anda kalau

- salah satunya menanyakan sesuatu kepada Anda
- ada laporan yang menunggu Anda, setelah 30 run
- seluruh swarm sudah selesai bekerja
- swarm berhenti karena error

Sesi yang Anda tulisi sendiri memberi tahu Anda seperti biasa. Di [situs web piremotecontrol](remote-access.md#the-piremotecontrol-website), untuk saat ini semua notifikasi tersebut bertuliskan **Respons siap**.

## Di mesin Anda yang lain

Dengan [beberapa mesin](machines.md), sebuah sesi bisa memulai dan mengelola sesi di semua mesin itu:

> Mulai sesi di homelab untuk memeriksa kenapa backup-nya lambat.

**Mulai beta.65, sesi seperti ini menjadi bagian dari swarm.** Ia dihitung dalam batas 20 sesi, laporannya kembali secara otomatis, dan pertanyaannya sampai kepada Anda di obrolan sesi pemimpin. Kalau mesinnya mati, laporan datang setelah mesin itu menyala lagi. Anda melihat sesi tersebut di [gambar](#see-the-swarm-as-a-picture), bukan di bawah sesi pemimpin pada bilah samping.

- **Jeda dan Hentikan semua** juga berlaku untuknya. Mesin yang mati menerima perintah itu setelah menyala lagi. Untuk menjeda, mesin tersebut juga butuh beta.65 atau lebih baru; untuk menghentikan, tidak perlu.
- Ini berlaku untuk mesin yang Anda [tambahkan ke pi-web ini](machines.md). Kalau Anda membuka pi-web ini lewat pi-web lain atau lewat situs web, pertanyaan dari mesin ketiga tidak ditampilkan di sana.
- Mesin lain itu tidak memeriksa apakah ia [masih punya ruang](#before-you-start-ten-of-them), dan sesi di sana tidak mendapat aturan swarm. Sesi yang mereka mulai sendiri tidak masuk swarm Anda.
- Kami sudah mencobanya dengan dua pi-web di satu komputer, tetapi belum dengan dua komputer.

Dengan versi yang lebih lama, sesi di mesin lain tidak bisa melapor balik. Sesi pengelola harus melihatnya sendiri ke sana, atau menunggu jawabannya.

## Sebelum Anda memulai sepuluh sesi

- **Biaya:** setiap sesi memakai model Anda beserta batas pemakaiannya, dan setiap laporan memulai satu giliran lagi di sesi pengelola. Pakailah untuk tugas yang sepadan.
- **Beban:** setiap sesi yang bekerja adalah proses tersendiri, dengan tes dan build sendiri. Dua atau tiga sekaligus sudah cukup banyak untuk kebanyakan laptop.
- **Ruang:** mulai beta.65, sesi yang dimulai oleh sesi lain akan menunggu selama komputer ini sibuk: saat 4 sesi swarm sedang bekerja, saat memori yang tersisa kurang dari 2 GB atau ruang disk kurang dari 5 GB, atau saat prosesor terbebani penuh. Sesi itu mulai sendiri kalau sudah ada ruang. Obrolan sesi pemimpin menjelaskan kenapa ia menunggu, disertai **Tetap mulai**. Ubah angkanya di **Pengaturan → Swarm**; 0 mematikan suatu pemeriksaan.
- **Batas:** mulai beta.64, satu swarm paling banyak berisi 20 sesi, termasuk sesi pemimpin, dan dua tingkat di bawah sesi pemimpin. Sesi yang diarsipkan tidak dihitung. Ini mencegah sebuah sesi tidak sengaja memulai terlalu banyak sesi. Ini bukan kunci pengaman.
- **File:** dua sesi yang mengubah kode di folder yang sama akan saling menimpa pekerjaan. Minta git worktree dan branch untuk masing-masing. Sesi yang hanya membaca boleh berbagi folder.
- **Obrolan tanpa akhir:** dua sesi yang saling berkirim pesan bisa terus berlanjut lama sekali. Batas 30 run hanya berlaku untuk laporan yang datang secara otomatis.

## Laporan bukan izin dari Anda

Pesan yang dikirim satu sesi ke sesi lain diawali baris yang menyebut pengirimnya, dan obrolan menampilkan **Dikirim oleh sesi** beserta namanya. Pesan tanpa baris itu belum tentu Anda yang menulis: sebuah program bisa saja tidak menyertakan baris tersebut. Jadi:

- Sebutkan dalam perintah Anda apa saja yang butuh persetujuan Anda: merge, publikasi, penghapusan, pengeluaran uang.
- Minta sesi pengelola memeriksa hasilnya. "Semua tes lolos" di laporan baru sebatas klaim.

Ini hanya kesepakatan, bukan kunci pengaman. Setiap sesi punya hak yang sama dengan Anda di komputer Anda. [Keamanan](security.md)

## Perintah di baliknya

pi memakai [`pi-web-ctl`](pi-web-ctl.md) untuk semua ini. Anda bisa menjalankan perintah yang sama di terminal atau skrip.

Memulai sesi. Perintah ini menjawab dengan ID sesi baru:

```bash
git worktree add -b retry-tiles ../trail-map-tiles main
pi-web-ctl session new --project ../trail-map-tiles --name "Map tiles" --message-file order.md
```

`--model` dan `--thinking` memilih modelnya. `--like current` memakai model dan tingkat berpikir dari sesi yang menjalankan perintah.

Mengirim pesan, atau menunggu jawaban. Perintah terakhir menitipkan pesan untuk dibaca setelah run berakhir:

```bash
pi-web-ctl session send "Map tiles" --message "Also cover slow connections."
pi-web-ctl session send "Map tiles" --message "Which files did you change?" --wait
pi-web-ctl session send "Map tiles" --queue --message "Then write the release note."
```

- Tanpa `--wait`, perintah berakhir begitu pi-web menerima pesannya. Itu tidak berarti pekerjaannya sudah selesai.
- `--wait` berhenti menunggu setelah 10 menit. Sesinya tetap bekerja. `--timeout` mengatur jumlah detik yang lain.

Melihat apa yang dikerjakan sesi lain, dan beres-beres:

```bash
pi-web-ctl project list
pi-web-ctl session status "Map tiles"
pi-web-ctl session read "Map tiles" --last 10
pi-web-ctl session cancel "Map tiles"
pi-web-ctl session archive "Map tiles"
```

`pi-web-ctl swarm status` menampilkan sesi dalam sebuah swarm dan berapa banyak yang boleh dimilikinya. `pi-web-ctl swarm reports off` mematikan laporannya. Mulai beta.65, `pi-web-ctl swarm pause` dan `pi-web-ctl swarm stop` melakukan hal yang sama seperti menu. Hanya halaman web yang bisa melanjutkannya.

`project list` menyebutkan sesi yang sedang berjalan di tiap proyek pada `runningSessionIds`. Sesi yang sedang berjalan tidak bisa diarsipkan. Menghapus butuh `--yes`, dan pi akan bertanya kepada Anda dulu.

### Nama dan ID

- `current` adalah sesi yang menjalankan perintah. pi memberi tahu perintahnya sesi yang mana itu, lewat variabel `PI_SESSION_FILE`. Di terminal biasa tidak ada sesi saat ini.
- Bagi sesi lain, `current` berarti sesi lain itu sendiri. Kalau sebuah sesi harus mengirim laporannya sendiri, seperti pada pi-web versi lama, perintahnya perlu menyertakan ID sesi pengelola: `basename "$PI_SESSION_FILE"` mencetaknya.
- Nama atau sebagian nama juga bisa dipakai, selama hanya satu sesi yang cocok. ID lengkap, yang berakhiran `.jsonl`, selalu bisa dipakai. Untuk sesi di proyek yang Anda sembunyikan dari bilah samping, itu satu-satunya cara.

### Di mesin lain

Tambahkan `--machine`, dan berikan path lengkap folder di mesin tersebut:

```bash
pi-web-ctl session new --machine homelab --project /home/alex/code/backups --name "Slow backup" --message-file order.md
pi-web-ctl session read "Slow backup" --machine homelab
pi-web-ctl session list --machine all
```
