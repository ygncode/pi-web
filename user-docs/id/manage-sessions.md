# Biarkan satu sesi mengelola sesi lainnya

Sebuah sesi pi bisa memulai sesi lain, memberinya pekerjaan, membaca apa yang sudah dikerjakan, dan mengirim pesan kepadanya. Jadi Anda cukup berbicara dengan satu sesi, dan sesi itu yang mengurus sisanya.

[![Satu sesi memulai dua sesi lain di folder masing-masing. Keduanya melapor balik, lalu sesi pertama memeriksa hasil kerjanya](../assets/media/sessions-poster-dark.webp)](../assets/media/sessions-dark.mp4)

Setiap sesi yang dimulainya adalah sesi biasa. Anda bisa membukanya di bilah samping, mengikuti pekerjaannya, dan menulis sendiri kepadanya.

**Mulai dari beta.64, sesi-sesi ini dikelompokkan bersama.** Di tab **Proyek**, sesi yang dimulai oleh suatu sesi berada di bawahnya. Sesi yang sedang tidak mengerjakan apa-apa diringkas dalam satu baris, misalnya **3 idle**. pi-web menyebut kelompok seperti ini swarm, dan sesi paling atasnya sesi pemimpin.

## Cara memintanya

Katakan apa yang ingin dikerjakan, dan hasil apa yang Anda inginkan:

> Ada dua pekerjaan untuk rilis berikutnya: perbaiki ubin peta yang berwarna abu-abu, dan tulis halaman bantuan tentang peta offline. Mulai satu sesi untuk masing-masing, di git worktree sendiri. Periksa hasil kerjanya dan laporkan kepada saya. Jangan merge apa pun.

Contoh lainnya:

- "Mulai sesi di ~/code/recipe-box yang memperbarui paket-paketnya. Beri tahu saya kalau tesnya sudah lolos."
- "Apa saja yang sedang berjalan sekarang, dan adakah yang macet?"
- "Tanyakan ke sesi ubin peta kenapa cache-nya diubah."
- "Minta sesi lain meninjau perubahan ini. Sesi itu tidak boleh mengedit apa pun."
- "Arsipkan sesi yang perubahannya sudah di-merge. Tunjukkan dulu daftarnya kepada saya."

Ini berlaku di semua sesi, lewat skill yang disertakan dalam [paket pi](install.md). Jika pi tidak terpikir untuk memakainya, awali pesan Anda dengan `/skill:pi-web`.

## Beri perintah yang jelas

Sesi baru tidak tahu apa-apa tentang percakapan Anda. Perintah yang baik berisi:

- **Tugasnya,** dan mengapa tugas itu penting
- **Tempatnya:** folder, branch, dan file yang relevan
- **Batasannya:** apa yang tidak boleh disentuh, dan apa yang memerlukan persetujuan Anda
- **Titik selesainya:** tes mana yang harus lolos
- **Laporannya:** apa yang harus ada di jawaban terakhirnya. Mulai dari beta.64, pi-web mengirim jawaban itu ke sesi pengelola secara otomatis, jadi jangan minta dikirimi pesan juga

Anda tidak perlu menulisnya sendiri. Minta sesi pengelola memasukkan semua itu.

## Jawab pertanyaan mereka

Saat salah satu sesi ini menanyakan sesuatu kepada Anda, pertanyaannya muncul sebagai kartu di atas kotak pesan pada sesi yang memulainya, dan pada sesi pemimpin. Pilih salah satu jawaban atau tulis jawaban Anda sendiri. Anda tidak perlu membuka sesi yang bertanya. **pi merekomendasikan** menandai pilihan yang akan diambil pi.

## Cara laporan sampai kembali

- **Otomatis, mulai dari beta.64.** Saat sebuah sesi mengakhiri eksekusinya, jawaban terakhirnya dikirim ke sesi yang memulainya, juga ketika eksekusi itu gagal. Sementara itu, sesi pengelola bisa menyelesaikan gilirannya; laporan tersebut akan memulai giliran baru.
- **Sesi pengelola menunggu.** Sesi itu mengirim pesan dan tetap sibuk sampai jawabannya ada. Cara ini cocok untuk pertanyaan singkat.
- **Sesi mengirim pesan.** Ini cara yang dipakai pada pi-web versi lama, untuk sesi yang berjalan di terminal, dan antarsesi yang tidak saling memulai. Cara ini memerlukan ID sesi tujuan.

Ada eksekusi yang tidak dilaporkan: eksekusi yang berakhir dengan pertanyaan, karena pertanyaan itu diajukan kepada Anda, eksekusi yang Anda mulai sendiri di sesi tersebut, dan eksekusi yang jawabannya sudah ditunggu oleh sesi pengelola.

Setiap laporan membuat sesi pengelola melakukan satu eksekusi, dan itu menghabiskan token. Untuk mematikan laporan pada satu swarm, buka menu di samping sesi pemimpinnya di bilah samping, lalu pilih **Laporan ke sesi pemimpin…**.

**Setelah 30 eksekusi yang dipicu oleh laporan, laporan berikutnya menunggu Anda.** Chat sesi pemimpin akan memberitahukannya. Tekan **Lanjutkan**, atau tulis pesan di sesi mana pun dalam swarm itu.

**Pesan yang dikirim sendiri oleh sesi** sampai ke sesi yang sibuk dengan salah satu dari dua cara berikut. Laporan otomatis selalu menunggu sampai eksekusinya berakhir.

| Cara kirim | Yang dilakukan sesi sibuk |
|---|---|
| Biasa | Menerimanya dalam eksekusi yang sedang berjalan, setelah perintah yang sedang dijalankannya. Pesan itu bisa mengubah apa yang dilakukan sesi selanjutnya |
| Dengan `--queue` | Menerimanya setelah eksekusi yang sedang berjalan berakhir |

Laporan yang dikirim dengan cara ini sebaiknya memakai `--queue`, supaya tidak menyela. Jika sesi yang sibuk itu berjalan di terminal, atau sedang memadatkan konteksnya, kedua jenis pesan akan menunggu. Sesi yang sedang menganggur langsung mulai mengerjakan jenis mana pun yang datang.

## Apa yang diberitahukan kepada Anda

Sesi dalam swarm tidak berisik: tidak ada suara dan tidak ada notifikasi setiap kali salah satunya selesai. pi-web memberi tahu Anda ketika

- salah satunya menanyakan sesuatu kepada Anda
- ada laporan yang menunggu Anda, setelah 30 eksekusi
- seluruh swarm sudah selesai
- swarm berhenti karena error

Sesi yang Anda kirimi pesan sendiri tetap memberi tahu Anda seperti biasa. Di [situs web piremotecontrol](remote-access.md#the-piremotecontrol-website), untuk saat ini semua notifikasi tersebut berbunyi **Respons siap**.

## Di mesin Anda yang lain

Dengan [beberapa mesin](machines.md), sebuah sesi bisa memulai dan mengelola sesi di semua mesin itu:

> Mulai sesi di homelab untuk memeriksa kenapa backup-nya lambat.

Aksesnya hanya satu arah: sesi di mesin lain tidak bisa mengirim laporan balik, dan tidak termasuk dalam swarm. Sesi pengelola harus memeriksanya sendiri ke sana, atau menunggu jawabannya.

## Sebelum Anda memulai sepuluh sesi

- **Biaya:** setiap sesi memakai model Anda beserta batas pemakaiannya, dan setiap laporan memulai satu giliran lagi di sesi pengelola. Gunakan untuk pekerjaan yang memang sepadan.
- **Beban:** setiap sesi yang sedang bekerja adalah proses tersendiri, dengan tes dan build sendiri. Dua atau tiga sekaligus sudah banyak untuk kebanyakan laptop.
- **Batas:** mulai dari beta.64, satu swarm berisi paling banyak 20 sesi, termasuk sesi pemimpin, dan paling dalam dua tingkat di bawah sesi pemimpin. Sesi yang diarsipkan tidak dihitung. Batas ini mencegah sebuah sesi memulai terlalu banyak sesi karena keliru. Ini bukan pengaman.
- **File:** dua sesi yang mengubah kode di folder yang sama akan saling menimpa hasil kerja. Minta git worktree dan branch untuk masing-masing. Sesi yang hanya membaca boleh berbagi folder.
- **Obrolan tanpa akhir:** dua sesi yang saling mengirim pesan bisa terus berlanjut lama sekali. Batas 30 eksekusi hanya berlaku untuk laporan yang datang secara otomatis.

## Laporan bukan persetujuan Anda

Pesan yang dikirim sebuah sesi ke sesi lain diawali baris yang menyebut pengirimnya, dan chat menampilkan **Dikirim oleh sesi** beserta namanya. Pesan tanpa baris itu bukan bukti bahwa Anda yang menulisnya: sebuah program bisa saja tidak menyertakan baris tersebut. Karena itu:

- Sebutkan dalam perintah Anda hal apa yang memerlukan izin dari Anda: merge, publikasi, penghapusan, pengeluaran uang.
- Minta sesi pengelola memeriksa hasilnya. "Semua tes lolos" di sebuah laporan hanyalah klaim.

Ini sebuah kesepakatan, bukan pengaman. Setiap sesi punya hak yang sama di komputer Anda seperti Anda sendiri. [Keamanan](security.md)

## Perintah di baliknya

pi memakai [`pi-web-ctl`](pi-web-ctl.md) untuk semua ini. Anda bisa menjalankan perintah yang sama di terminal atau skrip.

Memulai sesi. Perintah ini membalas dengan ID sesi yang baru:

```bash
git worktree add -b retry-tiles ../trail-map-tiles main
pi-web-ctl session new --project ../trail-map-tiles --name "Map tiles" --message-file order.md
```

`--model` dan `--thinking` memilih modelnya. `--like current` memakai model dan tingkat berpikir milik sesi yang menjalankan perintah.

Mengirim pesan, atau menunggu jawaban. Perintah terakhir menitipkan pesan untuk diterima setelah eksekusi berakhir:

```bash
pi-web-ctl session send "Map tiles" --message "Also cover slow connections."
pi-web-ctl session send "Map tiles" --message "Which files did you change?" --wait
pi-web-ctl session send "Map tiles" --queue --message "Then write the release note."
```

- Tanpa `--wait`, perintah selesai begitu pi-web menerima pesannya. Itu tidak berarti pekerjaannya sudah selesai.
- `--wait` berhenti menunggu setelah 10 menit. Sesi tetap bekerja. `--timeout` mengatur jumlah detik yang lain.

Melihat apa yang dilakukan sesi lain, dan membereskannya:

```bash
pi-web-ctl project list
pi-web-ctl session status "Map tiles"
pi-web-ctl session read "Map tiles" --last 10
pi-web-ctl session cancel "Map tiles"
pi-web-ctl session archive "Map tiles"
```

`pi-web-ctl swarm status` menampilkan sesi-sesi dalam sebuah swarm dan berapa jumlah sesi yang boleh dimilikinya. `pi-web-ctl swarm reports off` mematikan laporannya.

`project list` mencantumkan sesi yang sedang berjalan di tiap proyek di bawah `runningSessionIds`. Sesi yang sedang berjalan tidak bisa diarsipkan. Penghapusan memerlukan `--yes`, dan pi akan bertanya kepada Anda terlebih dahulu.

### Nama dan ID

- `current` adalah sesi yang menjalankan perintah. pi memberi tahu perintah-perintahnya sesi mana itu, lewat variabel `PI_SESSION_FILE`. Di terminal biasa tidak ada sesi current.
- Bagi sesi lain, `current` akan berarti sesi lain itu sendiri. Jika sebuah sesi harus mengirim laporannya sendiri, misalnya pada pi-web versi lama, perintahnya perlu menyertakan ID sesi pengelola: `basename "$PI_SESSION_FILE"` mencetaknya.
- Nama atau sebagian nama juga bisa dipakai, asalkan hanya satu sesi yang cocok. ID lengkap, yang berakhiran `.jsonl`, selalu bisa dipakai. Untuk sesi di proyek yang Anda sembunyikan dari bilah samping, itu satu-satunya cara.

### Di mesin lain

Tambahkan `--machine`, dan berikan path lengkap folder di mesin tersebut:

```bash
pi-web-ctl session new --machine homelab --project /home/alex/code/backups --name "Slow backup" --message-file order.md
pi-web-ctl session read "Slow backup" --machine homelab
pi-web-ctl session list --machine all
```
