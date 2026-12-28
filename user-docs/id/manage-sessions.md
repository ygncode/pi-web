# Biarkan satu sesi mengelola yang lain

Sebuah sesi pi bisa memulai sesi lain, memberi mereka pekerjaan, membaca apa yang mereka kerjakan, dan mengirim pesan kepada mereka. Jadi Anda cukup bicara dengan satu sesi, dan sesi itu yang mengurus sisanya.

[![Satu sesi memulai dua sesi lain di folder masing-masing. Keduanya melapor balik, dan sesi pertama memeriksa pekerjaan mereka](../assets/media/sessions-poster-dark.webp)](../assets/media/sessions-dark.mp4)

Setiap sesi yang dimulainya adalah sesi biasa. Anda bisa membukanya di sidebar, mengikuti pekerjaannya, dan menulis sendiri kepadanya.

## Cara memintanya

Katakan apa yang ingin dikerjakan, dan apa yang ingin Anda terima sebagai hasilnya:

> Ada dua pekerjaan untuk rilis berikutnya: perbaiki ubin peta yang abu-abu, dan tulis halaman bantuan tentang peta offline. Mulai satu sesi untuk masing-masing, di git worktree sendiri. Periksa pekerjaan mereka dan laporkan kepada saya. Jangan merge apa pun.

Contoh lainnya:

- "Mulai sesi di ~/code/recipe-box yang memperbarui paket-paketnya. Beri tahu saya kalau tesnya sudah lolos."
- "Apa saja yang sedang berjalan sekarang, dan ada yang macet?"
- "Tanyakan kepada sesi yang mengerjakan ubin peta kenapa ia mengubah cache."
- "Minta sesi lain meninjau perubahan ini. Sesi itu tidak boleh mengedit apa pun."
- "Arsipkan sesi yang pekerjaannya sudah di-merge. Tunjukkan dulu daftarnya kepada saya."

Ini berfungsi di setiap sesi, lewat skill yang disertakan dalam [paket pi](install.md). Jika pi tidak terpikir untuk memakainya, awali pesan Anda dengan `/skill:pi-web`.

## Beri perintah yang jelas

Sesi baru tidak tahu apa pun tentang percakapan Anda. Perintah yang baik berisi:

- **Tugasnya,** dan kenapa itu penting
- **Tempatnya:** folder, branch, dan file yang relevan
- **Batasannya:** apa yang tidak boleh disentuh, dan apa yang perlu persetujuan Anda
- **Titik selesainya:** tes mana yang harus lolos
- **Laporannya:** apa yang harus dikirim, dan ke sesi mana

Anda tidak perlu menulis semua ini sendiri. Minta sesi pengelola untuk memasukkannya.

## Cara laporan kembali

Ada dua cara:

- **Sesi itu melapor sendiri.** Sesi pengelola memberikan ID-nya sendiri, dan sesi lain tersebut mengirim pesan ke sana setelah selesai. Sementara itu, sesi pengelola bisa menyelesaikan gilirannya. Laporan yang masuk memulai giliran baru. Ini cara yang lebih baik untuk pekerjaan panjang.
- **Sesi pengelola menunggu.** Ia mengirim pesan dan tetap sibuk sampai jawabannya ada. Ini cocok untuk pertanyaan singkat.

Pesan ke sesi yang sedang bekerja sampai dengan salah satu dari dua cara:

| Dikirim | Apa yang dilakukan sesi yang sibuk |
|---|---|
| Biasa | Menerimanya selama run yang sedang berlangsung, setelah perintah yang sedang dijalankannya. Pesan itu bisa mengubah apa yang dilakukan sesi selanjutnya |
| Dengan `--queue` | Menerimanya setelah run yang sedang berlangsung selesai |

Laporan sebaiknya memakai `--queue`, supaya tidak menyela. Jika sesi itu berjalan di terminal, atau sedang memadatkan konteksnya, kedua jenis pesan akan menunggu. Sesi yang menganggur langsung mengerjakan keduanya.

## Di mesin Anda yang lain

Dengan [beberapa mesin](machines.md), sebuah sesi bisa memulai dan mengelola sesi di semuanya:

> Mulai sesi di homelab yang memeriksa kenapa backup-nya lambat.

Aksesnya hanya satu arah: sesi di mesin lain tidak bisa mengirim laporannya kembali. Sesi pengelola harus melihatnya sendiri ke sana, atau menunggu jawabannya.

## Sebelum Anda memulai sepuluh sesi

- **Biaya:** setiap sesi memakai model Anda beserta batas pemakaiannya, dan setiap laporan memulai satu giliran lagi di sesi pengelola. Pakai untuk pekerjaan yang memang sepadan.
- **Beban:** setiap sesi yang bekerja adalah proses tersendiri, dengan tes dan build-nya sendiri. pi-web tidak menetapkan batas. Dua atau tiga sekaligus sudah cukup banyak untuk kebanyakan laptop.
- **File:** dua sesi yang mengubah kode di folder yang sama akan saling menimpa pekerjaan. Minta git worktree dan branch untuk masing-masing. Sesi yang hanya membaca boleh berbagi folder.
- **Obrolan tanpa akhir:** dua sesi yang saling menjawab bisa terus berlanjut lama sekali. Minta satu laporan di akhir, bukan percakapan.

## Laporan bukan persetujuan Anda

Pesan dari sesi lain terlihat persis seperti pesan yang Anda ketik. pi-web tidak menandai siapa pengirimnya. Karena itu:

- Sebutkan dalam perintah Anda apa saja yang perlu persetujuan Anda: merge, publikasi, penghapusan, pengeluaran uang.
- Minta sesi mengawali laporan dengan namanya, misalnya *Report from Map tiles*.
- Biarkan sesi pengelola memeriksa hasilnya. "Semua tes lolos" dalam sebuah laporan hanyalah klaim.

Ini sebuah kesepakatan, bukan kunci pengaman. Setiap sesi punya hak yang sama di komputer Anda seperti Anda sendiri. [Keamanan](security.md)

## Perintah di baliknya

pi memakai [`pi-web-ctl`](pi-web-ctl.md) untuk semua ini. Anda bisa menjalankan perintah yang sama di terminal atau skrip.

Memulai sesi. Perintah ini menjawab dengan ID sesi yang baru:

```bash
git worktree add -b retry-tiles ../trail-map-tiles main
pi-web-ctl session new --project ../trail-map-tiles --name "Map tiles" --message-file order.md
```

`--model` dan `--thinking` memilih modelnya. `--like current` memakai model dan pengaturan milik sesi yang menjalankan perintah itu.

Mengirim pesan, menunggu jawaban, atau meninggalkan laporan:

```bash
pi-web-ctl session send "Map tiles" --message "Also cover slow connections."
pi-web-ctl session send "Map tiles" --message "Which files did you change?" --wait
pi-web-ctl session send SESSION_ID --queue --message "Report from Map tiles: done, 39 tests pass."
```

- Tanpa `--wait`, perintah selesai begitu pi-web menerima pesannya. Itu bukan berarti pekerjaannya sudah selesai.
- `--wait` berhenti menunggu setelah 10 menit. Sesinya tetap bekerja. `--timeout` mengatur jumlah detik yang lain.

Melihat apa yang dikerjakan sesi lain, dan beres-beres:

```bash
pi-web-ctl project list
pi-web-ctl session status "Map tiles"
pi-web-ctl session read "Map tiles" --last 10
pi-web-ctl session cancel "Map tiles"
pi-web-ctl session archive "Map tiles"
```

`project list` menyebutkan sesi yang sedang berjalan di tiap proyek di bawah `runningSessionIds`. Sesi yang sedang berjalan tidak bisa diarsipkan. Menghapus memerlukan `--yes`, dan pi akan bertanya kepada Anda dulu.

### Nama dan ID

- `current` adalah sesi yang menjalankan perintah. pi memberi tahu perintahnya sesi mana itu, lewat variabel `PI_SESSION_FILE`. Di terminal biasa tidak ada sesi current.
- Bagi sesi lain, `current` akan berarti sesi lain itu sendiri. Jadi sebuah perintah perlu menyertakan ID sesi pengelola: `basename "$PI_SESSION_FILE"` akan mencetaknya.
- Nama atau sebagian nama juga bisa dipakai, asalkan hanya satu sesi yang cocok. ID lengkap, yang berakhiran `.jsonl`, selalu bisa dipakai. Untuk sesi di proyek yang Anda sembunyikan dari sidebar, itu satu-satunya cara.

### Di mesin lain

Tambahkan `--machine`, dan berikan path lengkap folder di sana:

```bash
pi-web-ctl session new --machine homelab --project /home/alex/code/backups --name "Slow backup" --message-file order.md
pi-web-ctl session read "Slow backup" --machine homelab
pi-web-ctl session list --machine all
```
