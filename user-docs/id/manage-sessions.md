# Biarkan satu sesi mengelola sesi lainnya

Sebuah sesi pi bisa memulai sesi lain, memberinya pekerjaan, membaca apa yang sudah dikerjakannya, dan mengiriminya pesan. Jadi Anda cukup bicara dengan satu sesi, dan sesi itu yang mengurus sisanya.

[![Satu sesi memulai dua sesi lain di folder masing-masing. Keduanya melapor balik, lalu sesi pertama memeriksa hasil kerja mereka](../assets/media/sessions-poster-dark.webp)](../assets/media/sessions-dark.mp4)

Setiap sesi yang dimulainya adalah sesi biasa. Anda bisa membukanya di bilah samping, mengikuti pekerjaannya, dan menulis sendiri ke sesi itu.

## Cara memintanya

Katakan apa yang ingin dikerjakan, dan hasil apa yang Anda minta kembali:

> Ada dua pekerjaan untuk rilis berikutnya: perbaiki ubin peta yang berwarna abu-abu, dan tulis halaman bantuan tentang peta offline. Mulai satu sesi untuk masing-masing, di git worktree sendiri. Periksa hasil kerjanya dan laporkan ke saya. Jangan merge apa pun.

Contoh lainnya:

- "Mulai sesi di ~/code/recipe-box yang memperbarui paket-paketnya. Beri tahu saya kalau tesnya sudah lolos."
- "Apa saja yang sedang berjalan sekarang, dan adakah yang macet?"
- "Tanyakan ke sesi ubin peta kenapa cache-nya diubah."
- "Minta sesi lain meninjau perubahan ini. Sesi itu tidak boleh mengedit apa pun."
- "Arsipkan sesi yang hasil kerjanya sudah di-merge. Tunjukkan dulu daftarnya ke saya."

Ini berfungsi di setiap sesi, lewat skill bawaan [paket pi](install.md). Kalau pi tidak terpikir untuk memakainya, awali pesan Anda dengan `/skill:pi-web`.

## Beri perintah yang jelas

Sesi baru tidak tahu apa-apa soal percakapan Anda. Perintah yang baik berisi:

- **Tugasnya,** dan kenapa itu penting
- **Tempatnya:** folder, branch, dan file yang relevan
- **Batasannya:** apa yang tidak boleh disentuh, dan apa yang perlu persetujuan Anda
- **Titik akhirnya:** tes mana yang harus lolos
- **Laporannya:** apa yang harus dikirim, dan ke sesi mana

Anda tidak perlu menulisnya sendiri. Minta saja sesi pengelola untuk mencantumkannya.

## Cara laporan dikirim balik

Ada dua cara:

- **Sesi melapor sendiri.** Sesi pengelola memberikan ID-nya, lalu sesi yang lain mengirim pesan ke sana setelah pekerjaannya selesai. Sementara itu, sesi pengelola bisa menyelesaikan gilirannya. Laporan yang masuk akan memulai giliran baru. Ini cara yang lebih baik untuk pekerjaan yang lama.
- **Sesi pengelola menunggu.** Sesi ini mengirim pesan dan tetap sibuk sampai jawabannya datang. Cara ini cocok untuk pertanyaan singkat.

Pesan untuk sesi yang sedang bekerja sampai dengan salah satu dari dua cara:

| Dikirim | Yang dilakukan sesi yang sibuk |
|---|---|
| Secara biasa | Menerimanya saat eksekusi masih berlangsung, setelah perintah yang sedang dijalankannya. Pesan ini bisa mengubah apa yang dilakukan sesi berikutnya |
| Dengan `--queue` | Menerimanya setelah eksekusi yang sedang berlangsung berakhir |

Laporan sebaiknya memakai `--queue` supaya tidak menyela. Kalau sesi berjalan di terminal, atau sedang memadatkan konteksnya, kedua jenis pesan akan menunggu. Sesi yang menganggur langsung mengerjakan yang mana pun dari keduanya.

## Di mesin Anda yang lain

Dengan [beberapa mesin](machines.md), sebuah sesi bisa memulai dan mengelola sesi di semua mesin itu:

> Mulai sesi di homelab yang memeriksa kenapa backup-nya lambat.

Aksesnya hanya satu arah: sesi di mesin lain tidak bisa mengirim laporannya kembali. Sesi pengelola harus memeriksanya sendiri ke sana, atau menunggu jawabannya.

## Sebelum Anda memulai sepuluh sesi

- **Biaya:** setiap sesi memakai model Anda beserta batas pemakaiannya, dan setiap laporan memulai satu giliran lagi di sesi pengelola. Pakai untuk pekerjaan yang memang sepadan.
- **Beban:** setiap sesi yang bekerja adalah proses tersendiri, dengan tes dan build-nya sendiri. pi-web tidak menetapkan batas. Untuk kebanyakan laptop, dua atau tiga sekaligus sudah cukup banyak.
- **File:** dua sesi yang mengubah kode di folder yang sama akan saling menimpa hasil kerja. Minta git worktree dan branch untuk masing-masing. Sesi yang hanya membaca boleh berbagi folder.
- **Obrolan tanpa akhir:** dua sesi yang saling menjawab bisa terus berlanjut lama sekali. Minta satu laporan di akhir, bukan percakapan.

## Laporan bukan persetujuan Anda

Pesan dari sesi lain terlihat persis seperti pesan yang Anda ketik. pi-web tidak menandai siapa pengirimnya. Jadi:

- Sebutkan dalam perintah Anda apa saja yang butuh izin Anda: merge, publikasi, penghapusan, pengeluaran uang.
- Minta sesi mengawali laporan dengan namanya, misalnya *Laporan dari Map tiles*.
- Biarkan sesi pengelola memeriksa hasilnya. "Semua tes lolos" dalam laporan hanyalah klaim.

Ini sebuah kesepakatan, bukan kunci pengaman. Setiap sesi punya hak yang sama dengan Anda di komputer Anda. [Keamanan](security.md)

## Perintah di baliknya

pi memakai [`pi-web-ctl`](pi-web-ctl.md) untuk semua ini. Anda bisa menjalankan perintah yang sama di terminal atau skrip.

Mulai sebuah sesi. Perintah ini menjawab dengan ID sesi yang baru:

```bash
git worktree add -b retry-tiles ../trail-map-tiles main
pi-web-ctl session new --project ../trail-map-tiles --name "Map tiles" --message-file order.md
```

`--model` dan `--thinking` memilih modelnya. `--like current` memakai model dan tingkat berpikir dari sesi yang menjalankan perintah.

Kirim pesan, tunggu jawaban, atau tinggalkan laporan:

```bash
pi-web-ctl session send "Map tiles" --message "Also cover slow connections."
pi-web-ctl session send "Map tiles" --message "Which files did you change?" --wait
pi-web-ctl session send SESSION_ID --queue --message "Report from Map tiles: done, 39 tests pass."
```

- Tanpa `--wait`, perintah berakhir begitu pi-web menerima pesannya. Itu tidak berarti pekerjaannya sudah selesai.
- `--wait` menyerah setelah 10 menit. Sesinya tetap bekerja. `--timeout` mengatur jumlah detik yang lain.

Lihat apa yang dikerjakan sesi lain, lalu bereskan:

```bash
pi-web-ctl project list
pi-web-ctl session status "Map tiles"
pi-web-ctl session read "Map tiles" --last 10
pi-web-ctl session cancel "Map tiles"
pi-web-ctl session archive "Map tiles"
```

`project list` menyebutkan sesi yang sedang berjalan di tiap proyek di bawah `runningSessionIds`. Sesi yang sedang berjalan tidak bisa diarsipkan. Menghapus memerlukan `--yes`, dan pi akan bertanya dulu kepada Anda.

### Nama dan ID

- `current` adalah sesi yang menjalankan perintah. pi memberi tahu perintah-perintahnya sesi mana itu lewat variabel `PI_SESSION_FILE`. Di terminal biasa tidak ada sesi saat ini.
- Bagi sesi lain, `current` berarti sesi lain itu sendiri. Jadi perintah Anda perlu memuat ID sesi pengelola: `basename "$PI_SESSION_FILE"` akan mencetaknya.
- Nama atau sebagian nama juga bisa dipakai, asalkan hanya satu sesi yang cocok. ID lengkap, yang berakhiran `.jsonl`, selalu bisa dipakai. Untuk sesi di proyek yang Anda sembunyikan dari bilah samping, inilah satu-satunya cara.

### Di mesin lain

Tambahkan `--machine`, dan berikan path lengkap folder di mesin tersebut:

```bash
pi-web-ctl session new --machine homelab --project /home/alex/code/backups --name "Slow backup" --message-file order.md
pi-web-ctl session read "Slow backup" --machine homelab
pi-web-ctl session list --machine all
```
