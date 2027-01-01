# Biarkan satu sesi mengelola yang lain

Sebuah sesi pi bisa memulai sesi lain, memberinya pekerjaan, membaca apa yang sudah dikerjakan, dan mengirim pesan kepadanya. Jadi Anda cukup bicara dengan satu sesi, dan sesi itu yang mengurus sisanya.

[![Satu sesi memulai dua sesi lain di folder masing-masing. Keduanya melapor kembali, dan sesi pertama memeriksa pekerjaan mereka](../assets/media/sessions-poster-dark.webp)](../assets/media/sessions-dark.mp4)

Setiap sesi yang dimulainya adalah sesi biasa. Anda bisa membukanya di bilah samping, mengikuti pekerjaannya, dan menulis pesan ke sana sendiri.

**Mulai beta.64, sesi-sesi ini dikelompokkan bersama.** Di tab **Proyek**, sesi yang dimulai oleh suatu sesi berada di bawah sesi itu. Yang sedang tidak punya pekerjaan ada di balik satu baris, misalnya **3 menganggur**. pi-web menyebut kelompok seperti ini swarm, dan sesi paling atas disebut pemimpinnya.

## Cara memintanya

Katakan apa yang ingin Anda selesaikan, dan hasil apa yang ingin Anda terima:

> Ada dua pekerjaan untuk rilis berikutnya: perbaiki ubin peta yang abu-abu, dan tulis halaman bantuan tentang peta offline. Mulai satu sesi untuk masing-masing, di git worktree-nya sendiri. Periksa pekerjaan mereka dan laporkan ke saya. Jangan merge apa pun.

Contoh lainnya:

- "Mulai sesi di ~/code/recipe-box yang memperbarui paket-paketnya. Beri tahu saya kalau tesnya sudah lolos."
- "Apa saja yang sedang berjalan sekarang, dan apakah ada yang macet?"
- "Tanyakan ke sesi ubin peta kenapa ia mengubah cache."
- "Minta sesi lain meninjau perubahan ini. Sesi itu tidak boleh mengedit apa pun."
- "Arsipkan sesi yang pekerjaannya sudah di-merge. Tunjukkan daftarnya dulu."

Ini bisa dilakukan di sesi mana pun, lewat skill yang disertakan dalam [paket pi](install.md). Kalau pi tidak terpikir untuk memakainya, awali pesan Anda dengan `/skill:pi-web`.

## Beri perintah yang jelas

Sesi baru tidak tahu apa-apa tentang percakapan Anda. Perintah yang baik berisi:

- **Tugasnya,** dan kenapa itu penting
- **Tempatnya:** folder, branch, dan file yang relevan
- **Batasannya:** apa yang tidak boleh disentuh, dan apa yang memerlukan persetujuan Anda
- **Titik selesainya:** tes mana yang harus lolos
- **Laporannya:** apa yang harus disebutkan dalam jawaban terakhirnya. Mulai beta.64, pi-web mengirim jawaban itu ke sesi pengelola secara otomatis, jadi jangan minta pesan tambahan

Anda tidak perlu menulisnya sendiri. Minta sesi pengelola untuk menyertakannya.

## Jawab pertanyaan mereka

Mulai beta.64, ketika salah satu sesi ini menanyakan sesuatu kepada Anda, pertanyaannya muncul sebagai kartu di atas kotak pesan sesi yang memulainya, dan juga di sesi pemimpin. Pilih salah satu jawaban atau tulis jawaban sendiri. Anda tidak perlu membuka sesi yang bertanya. **pi merekomendasikan** menandai opsi yang akan dipilih pi.

## Cara laporan kembali

- **Otomatis, mulai beta.64.** Ketika sebuah sesi mengakhiri run-nya, jawaban terakhirnya dikirim ke sesi yang memulainya, juga jika run itu gagal. Sementara itu sesi pengelola bisa menyelesaikan gilirannya; laporan tersebut akan memulai giliran baru.
- **Sesi pengelola menunggu.** Ia mengirim pesan dan tetap sibuk sampai jawabannya ada. Ini cocok untuk pertanyaan singkat.
- **Sesi mengirim pesan.** Ini cara yang dipakai pada pi-web versi lama, untuk sesi yang berjalan di terminal, dan antara sesi yang tidak saling memulai. Cara ini memerlukan ID sesi tujuan.

Beberapa run tidak dilaporkan: run yang berakhir dengan pertanyaan, karena Anda yang ditanya, run yang Anda mulai sendiri di sesi itu, dan run yang jawabannya sudah ditunggu oleh sesi pengelola.

Setiap laporan membuat sesi pengelola menjalankan satu run, dan itu memakan token. Untuk mematikan laporan pada satu swarm, buka menu di samping sesi pemimpinnya di bilah samping lalu pilih **Laporan ke sesi pemimpin…**.

**Setelah 30 run yang dimulai oleh laporan, laporan berikutnya menunggu Anda.** Chat sesi pemimpin akan memberitahukannya. Tekan **Lanjutkan**, atau tulis pesan di sesi mana pun dalam swarm itu.

**Pesan yang dikirim sendiri oleh sesi** sampai ke sesi yang sedang sibuk dengan salah satu dari dua cara. Laporan otomatis selalu menunggu sampai run sesi itu berakhir.

| Dikirim | Yang dilakukan sesi sibuk dengan pesan itu |
|---|---|
| Secara normal | Menerimanya dalam run yang sedang berlangsung, setelah perintah yang sedang dijalankannya. Pesan itu bisa mengubah apa yang dilakukan sesi selanjutnya |
| Dengan `--queue` | Menerimanya setelah run yang sedang berlangsung berakhir |

Laporan yang dikirim dengan cara ini sebaiknya memakai `--queue`, supaya tidak menyela. Jika sesi yang sibuk berjalan di terminal, atau sedang memadatkan konteksnya, kedua jenis pesan akan menunggu. Sesi yang menganggur langsung mulai mengerjakan jenis mana pun yang masuk.

## Apa yang diberitahukan kepada Anda

Sesi dalam swarm tidak berisik: tidak ada suara dan tidak ada notifikasi setiap kali salah satunya selesai. pi-web memberi tahu Anda ketika

- salah satunya menanyakan sesuatu kepada Anda
- laporan menunggu Anda, setelah 30 run
- seluruh swarm sudah selesai
- swarm berhenti karena error

Sesi yang Anda kirimi pesan sendiri memberi tahu Anda seperti biasa. Di [situs web piremotecontrol](remote-access.md#the-piremotecontrol-website), semua notifikasi ini untuk sementara berbunyi **Respons siap**.

## Di mesin Anda yang lain

Dengan [beberapa mesin](machines.md), sebuah sesi bisa memulai dan mengelola sesi di semua mesin tersebut:

> Mulai sesi di homelab untuk memeriksa kenapa backup-nya lambat.

Aksesnya hanya satu arah: sesi di mesin lain tidak bisa mengirim laporannya kembali, dan tidak termasuk dalam swarm. Sesi pengelola harus melihatnya sendiri ke sana, atau menunggu jawabannya.

## Sebelum Anda memulai sepuluh sesi

- **Biaya:** setiap sesi memakai model Anda beserta batas pemakaiannya, dan setiap laporan memulai giliran baru di sesi pengelola. Pakailah untuk pekerjaan yang memang sepadan.
- **Beban:** setiap sesi yang sedang bekerja adalah proses tersendiri, dengan tes dan build sendiri. Untuk kebanyakan laptop, dua atau tiga sekaligus sudah cukup banyak.
- **Batas:** mulai beta.64, satu swarm berisi paling banyak 20 sesi, termasuk pemimpinnya, dan dua tingkat di bawah pemimpin. Sesi yang diarsipkan tidak dihitung. Batas ini mencegah sebuah sesi memulai terlalu banyak sesi karena keliru. Ini bukan kunci pengaman.
- **File:** dua sesi yang mengubah kode di folder yang sama akan saling menimpa pekerjaan. Minta git worktree dan branch untuk masing-masing. Sesi yang hanya membaca boleh berbagi folder.
- **Obrolan tanpa ujung:** dua sesi yang saling berkirim pesan bisa terus berlanjut lama sekali. Batas 30 run hanya berlaku untuk laporan yang datang secara otomatis.

## Laporan bukan persetujuan Anda

Pesan yang dikirim sebuah sesi ke sesi lain diawali dengan baris yang menyebutkan pengirimnya, dan chat menampilkan **Dikirim oleh sesi** beserta namanya. Pesan tanpa baris itu bukan bukti bahwa Anda yang menulisnya: sebuah program bisa saja tidak menyertakan baris tersebut. Jadi:

- Sebutkan dalam perintah Anda apa saja yang memerlukan izin dari Anda: melakukan merge, memublikasikan, menghapus, mengeluarkan uang.
- Biarkan sesi pengelola memeriksa hasilnya. "Semua tes lolos" dalam sebuah laporan hanyalah klaim.

Ini sebuah kesepakatan, bukan kunci pengaman. Setiap sesi punya hak yang sama dengan Anda di komputer Anda. [Keamanan](security.md)

## Perintah di baliknya

pi memakai [`pi-web-ctl`](pi-web-ctl.md) untuk semua ini. Anda bisa menjalankan perintah yang sama di terminal atau skrip.

Memulai sesi. Perintah ini menjawab dengan ID sesi yang baru:

```bash
git worktree add -b retry-tiles ../trail-map-tiles main
pi-web-ctl session new --project ../trail-map-tiles --name "Map tiles" --message-file order.md
```

`--model` dan `--thinking` memilih model. `--like current` memakai model dan tingkat berpikir dari sesi yang menjalankan perintah.

Mengirim pesan, atau menunggu jawaban. Perintah terakhir menitipkan pesan untuk disampaikan setelah run berakhir:

```bash
pi-web-ctl session send "Map tiles" --message "Also cover slow connections."
pi-web-ctl session send "Map tiles" --message "Which files did you change?" --wait
pi-web-ctl session send "Map tiles" --queue --message "Then write the release note."
```

- Tanpa `--wait`, perintah berakhir begitu pi-web menerima pesannya. Itu tidak berarti pekerjaannya sudah selesai.
- `--wait` berhenti menunggu setelah 10 menit. Sesi tetap bekerja. `--timeout` mengatur jumlah detik yang lain.

Melihat apa yang dikerjakan sesi lain, dan beres-beres:

```bash
pi-web-ctl project list
pi-web-ctl session status "Map tiles"
pi-web-ctl session read "Map tiles" --last 10
pi-web-ctl session cancel "Map tiles"
pi-web-ctl session archive "Map tiles"
```

`pi-web-ctl swarm status` menampilkan sesi-sesi dalam sebuah swarm dan berapa banyak yang boleh dimilikinya. `pi-web-ctl swarm reports off` mematikan laporannya.

`project list` menyebutkan sesi yang sedang berjalan di tiap proyek pada `runningSessionIds`. Sesi yang sedang berjalan tidak bisa diarsipkan. Menghapus memerlukan `--yes`, dan pi akan bertanya kepada Anda terlebih dahulu.

### Nama dan ID

- `current` adalah sesi yang menjalankan perintah. pi memberi tahu perintahnya sesi mana itu, lewat variabel `PI_SESSION_FILE`. Di terminal biasa tidak ada sesi saat ini.
- Bagi sesi lain, `current` berarti sesi lain itu sendiri. Jika sebuah sesi harus mengirim laporannya sendiri, seperti pada pi-web versi lama, perintahnya perlu mencantumkan ID sesi pengelola: `basename "$PI_SESSION_FILE"` akan mencetaknya.
- Nama atau sebagian nama juga bisa dipakai, asalkan hanya satu sesi yang cocok. ID lengkap, yang berakhiran `.jsonl`, selalu bisa dipakai. Untuk sesi di proyek yang Anda sembunyikan dari bilah samping, itu satu-satunya cara.

### Di mesin lain

Tambahkan `--machine`, dan berikan path lengkap folder di mesin itu:

```bash
pi-web-ctl session new --machine homelab --project /home/alex/code/backups --name "Slow backup" --message-file order.md
pi-web-ctl session read "Slow backup" --machine homelab
pi-web-ctl session list --machine all
```
