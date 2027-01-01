# Biarkan pi mengendalikan pi-web

pi bisa memakai pi-web untuk Anda. Di sesi mana pun, sampaikan apa yang Anda inginkan:

- "Mulai sesi di ~/blog dan minta sesi itu menulis draf postingan minggu ini."
- "Tambahkan jadwal pukul 2 pagi waktu Singapura untuk memeriksa cadangan."
- "Ganti nama sesi ini menjadi penyortiran kotak masuk."
- "Apa yang sedang berjalan di semua mesin saya?"
- "Seberapa sibuk mesin-mesin saya?"
- "Tulis ini di catatan."

Ini bekerja melalui skill yang disertakan dalam [paket pi](install.md). Jika pi tidak terpikir untuk memakainya sendiri, awali pesan Anda dengan `/skill:pi-web`.

## Alat baris perintah

Skill ini memakai `pi-web-ctl`, dan skrip Anda sendiri juga bisa memakainya. Alat ini membutuhkan Python 3 dan pi-web yang sedang berjalan. Letaknya di `~/.pi/agent/bin`, folder yang dikenal pi tetapi mungkin tidak dikenal terminal Anda. Tambahkan folder itu untuk terminal ini, atau masukkan baris berikut ke `~/.bashrc` atau `~/.zshrc`:

```bash
export PATH="$HOME/.pi/agent/bin:$PATH"
```

Lalu:

```bash
pi-web-ctl --help
pi-web-ctl session --help
pi-web-ctl session send --help
```

Keluarannya berupa JSON, kecuali jika teks bantuannya menyebutkan lain.

### Sesi

```bash
pi-web-ctl session list --limit 5
pi-web-ctl session new --project ~/code/blog --message "Draft this week's post"
pi-web-ctl session send "blog post" --message "Make it shorter" --wait
pi-web-ctl session read "blog post" --last 4
```

Anda bisa menyebut sesi dengan judulnya atau sebagian judulnya, dengan ID-nya atau beberapa karakter pertama ID itu, atau dengan `current` dari dalam pi. Jika ada beberapa yang cocok, Anda mendapat daftar untuk dipilih.

Cara sesi bekerja sama, dan cara satu sesi mengelola sesi lainnya, dijelaskan di halaman tersendiri: [Satu sesi mengelola sesi lain](manage-sessions.md).

`--wait` menunggu jawaban lalu menampilkannya. `--queue` mengirim pesan setelah proses yang sedang berjalan selesai.

### Jadwal

```bash
pi-web-ctl schedule create --name "Morning brief" --daily --hour 7 --timezone Europe/Berlin \
  --project ~/assistant --instructions "Read tasks.md and tell me what matters today."
pi-web-ctl schedule run "Morning brief"
pi-web-ctl schedule runs "Morning brief"
```

### Pengaturan, tema, dan catatan

```bash
pi-web-ctl settings get
pi-web-ctl settings set theme nord
pi-web-ctl theme add forest --file forest.css --use
pi-web-ctl notes append --text "Ask Sam about the logo"
```

### Mesin lain

Tambahkan `--machine NAME` untuk menjalankan perintah di salah satu [mesin Anda yang lain](machines.md). `--machine all` berfungsi untuk `session list` dan `project list`.

```bash
pi-web-ctl machine list
pi-web-ctl session list --machine homelab
pi-web-ctl project list --machine all
pi-web-ctl machine usage all
```

`machine usage` menampilkan penggunaan CPU, memori, dan ruang disk yang kosong. Beri nama mesin, atau `all`. Tanpa nama, yang ditampilkan adalah komputer ini.

## Yang ditanyakan sebelum bertindak

Menghapus sesi, proyek, atau tema, mengeluarkan mesin dari daftar, serta memperbarui atau memulai ulang pi-web memerlukan `--yes`. Menghapus jadwal atau komentar tidak memerlukannya. Dengan `--machine`, pembaruan ditolak selama ada sesi yang berjalan atau terminal yang terbuka di mesin itu. Semuanya ditampilkan dalam daftar, dan Anda menyetujui masing-masing dengan `--stop-sessions` dan `--end-terminals`. Skill ini menginstruksikan pi untuk memakai `--yes` hanya setelah Anda menyetujui tindakan yang persis itu.

pi tetap bisa melakukan apa pun yang diizinkan oleh alat-alatnya. `--yes` melindungi dari kekeliruan, bukan dari orang yang punya akses ke komputer Anda.

## Endpoint lainnya

`pi-web-ctl api` memanggil API HTTP secara langsung, dengan token Anda:

```bash
pi-web-ctl api GET /api/version
```

[Daftar endpoint](https://github.com/ygncode/pi-web/blob/main/docs/architecture/backend.md#http-handler-map) adalah bagian dari dokumentasi untuk pengembang. Isinya bisa berubah antarversi.
