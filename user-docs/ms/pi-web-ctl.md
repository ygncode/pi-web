# Biar pi mengawal pi-web

pi boleh menggunakan pi-web untuk anda. Dalam mana-mana sesi, beritahu sahaja apa yang anda mahu:

- "Mulakan sesi dalam ~/blog dan minta ia drafkan hantaran minggu ini."
- "Tambah jadual pada pukul 2 pagi waktu Singapura untuk memeriksa sandaran."
- "Namakan semula sesi ini kepada triage peti masuk."
- "Apa yang sedang berjalan pada semua mesin saya?"
- "Tulis ini dalam nota."

Ini berfungsi melalui skill yang disertakan dengan [pakej pi](install.md). Jika pi tidak terfikir untuk menggunakannya sendiri, mulakan mesej anda dengan `/skill:pi-web`.

## Alat baris perintah

Skill ini menggunakan `pi-web-ctl`, dan skrip anda sendiri pun boleh menggunakannya. Ia memerlukan Python 3 dan pi-web yang sedang berjalan. Ia berada dalam `~/.pi/agent/bin`, yang diketahui oleh pi tetapi mungkin tidak oleh terminal anda. Tambah folder itu untuk terminal ini, atau letakkan baris tersebut dalam `~/.bashrc` atau `~/.zshrc`:

```bash
export PATH="$HOME/.pi/agent/bin:$PATH"
```

Kemudian:

```bash
pi-web-ctl --help
pi-web-ctl session --help
pi-web-ctl session send --help
```

Outputnya dalam bentuk JSON, kecuali jika bantuan menyatakan sebaliknya.

### Sesi

```bash
pi-web-ctl session list --limit 5
pi-web-ctl session new --project ~/code/blog --message "Draft this week's post"
pi-web-ctl session send "blog post" --message "Make it shorter" --wait
pi-web-ctl session read "blog post" --last 4
```

Anda boleh merujuk sesi dengan tajuknya atau sebahagian daripada tajuk, dengan ID-nya atau beberapa aksara pertama ID itu, atau sebagai `current` dari dalam pi. Jika beberapa sesi sepadan, anda akan mendapat senarai untuk dipilih.

Cara sesi bekerjasama, dan cara satu sesi mengurus yang lain, diterangkan pada halaman tersendiri: [Satu sesi urus sesi lain](manage-sessions.md).

`--wait` menunggu jawapan dan memaparkannya. `--queue` menghantar mesej apabila pelaksanaan semasa sudah tamat.

### Jadual

```bash
pi-web-ctl schedule create --name "Morning brief" --daily --hour 7 --timezone Europe/Berlin \
  --project ~/assistant --instructions "Read tasks.md and tell me what matters today."
pi-web-ctl schedule run "Morning brief"
pi-web-ctl schedule runs "Morning brief"
```

### Tetapan, tema dan nota

```bash
pi-web-ctl settings get
pi-web-ctl settings set theme nord
pi-web-ctl theme add forest --file forest.css --use
pi-web-ctl notes append --text "Ask Sam about the logo"
```

### Mesin lain

Tambah `--machine NAME` untuk menjalankan perintah pada salah satu daripada [mesin anda yang lain](machines.md). `--machine all` berfungsi untuk `session list` dan `project list`.

```bash
pi-web-ctl machine list
pi-web-ctl session list --machine homelab
pi-web-ctl project list --machine all
```

## Apa yang ditanya sebelum bertindak

Memadam sesi, projek atau tema, mengalih keluar mesin, serta mengemas kini atau memulakan semula pi-web memerlukan `--yes`. Memadam jadual atau komen tidak memerlukannya. Skill ini memberitahu pi supaya menggunakannya hanya selepas anda bersetuju dengan tindakan itu secara khusus.

pi masih boleh melakukan apa sahaja yang dibenarkan oleh alatnya. `--yes` melindungi daripada kesilapan, bukan daripada seseorang yang mempunyai akses ke komputer anda.

## Mana-mana endpoint lain

`pi-web-ctl api` memanggil HTTP API secara terus, dengan token anda:

```bash
pi-web-ctl api GET /api/version
```

[Senarai endpoint](https://github.com/ygncode/pi-web/blob/main/docs/architecture/backend.md#http-handler-map) ialah sebahagian daripada dokumentasi untuk pembangun. Ia boleh berubah antara versi.
