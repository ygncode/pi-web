# Biarkan pi mengawal pi-web

pi boleh menggunakan pi-web untuk anda. Dalam mana-mana sesi, nyatakan apa yang anda mahu:

- "Mulakan sesi di ~/blog dan minta ia menulis draf kiriman minggu ini."
- "Tambah jadual pada pukul 2 pagi waktu Singapura yang memeriksa sandaran."
- "Namakan semula sesi ini kepada saringan peti masuk."
- "Apa yang sedang berjalan pada semua mesin saya?"
- "Sesibuk mana mesin saya?"
- "Tulis ini dalam nota."

Ini berfungsi melalui skill yang disertakan dengan [pakej pi](install.md). Jika pi tidak terfikir untuk menggunakannya sendiri, mulakan mesej anda dengan `/skill:pi-web`.

## Alat baris perintah

Skill ini menggunakan `pi-web-ctl`, dan skrip anda sendiri juga boleh menggunakannya. Ia memerlukan Python 3 dan pi-web yang sedang berjalan. Ia terletak di `~/.pi/agent/bin`, yang diketahui oleh pi tetapi mungkin tidak diketahui oleh terminal anda. Tambah folder itu untuk terminal ini, atau letakkan baris ini dalam `~/.bashrc` atau `~/.zshrc`:

```bash
export PATH="$HOME/.pi/agent/bin:$PATH"
```

Kemudian:

```bash
pi-web-ctl --help
pi-web-ctl session --help
pi-web-ctl session send --help
```

Outputnya ialah JSON, kecuali jika bantuan menyatakan sebaliknya.

### Sesi

```bash
pi-web-ctl session list --limit 5
pi-web-ctl session new --project ~/code/blog --message "Draft this week's post"
pi-web-ctl session send "blog post" --message "Make it shorter" --wait
pi-web-ctl session read "blog post" --last 4
```

Anda boleh merujuk kepada sesi dengan tajuknya atau sebahagian daripada tajuk itu, dengan ID atau beberapa aksara pertama ID itu, atau sebagai `current` dari dalam pi. Jika beberapa sesi sepadan, anda akan mendapat senarai untuk dipilih.

Cara sesi bekerjasama, dan cara satu sesi mengurus yang lain, ada halamannya sendiri: [Satu sesi mengurus yang lain](manage-sessions.md).

`--wait` menunggu jawapan dan memaparkannya. `--queue` menghantar mesej apabila pelaksanaan semasa telah tamat.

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

Tambah `--machine NAME` untuk menjalankan perintah pada salah satu [mesin anda yang lain](machines.md). `--machine all` boleh digunakan dengan `session list` dan `project list`.

```bash
pi-web-ctl machine list
pi-web-ctl session list --machine homelab
pi-web-ctl project list --machine all
pi-web-ctl machine usage all
```

`machine usage` menunjukkan CPU, memori dan ruang cakera kosong. Berikan nama mesin, atau `all`. Tanpa nama, ia merujuk kepada komputer ini.

## Perkara yang memerlukan persetujuan anda dahulu

Memadam sesi, projek atau tema, mengalih keluar mesin, dan mengemas kini atau memulakan semula pi-web memerlukan `--yes`. Memadam jadual atau komen tidak memerlukannya. Dengan `--machine`, kemas kini ditolak selagi ada sesi yang berjalan atau terminal yang terbuka di sana. Ia menyenaraikan semuanya, dan anda memberikan persetujuan bagi setiap jenis dengan `--stop-sessions` dan `--end-terminals`. Skill ini mengarahkan pi supaya menggunakannya hanya selepas anda bersetuju dengan tindakan yang tepat itu.

pi masih boleh melakukan apa sahaja yang dibenarkan oleh alatnya. `--yes` melindungi daripada kesilapan, bukan daripada seseorang yang mempunyai akses kepada komputer anda.

## Mana-mana endpoint lain

`pi-web-ctl api` memanggil API HTTP secara langsung, dengan token anda:

```bash
pi-web-ctl api GET /api/version
```

[Senarai endpoint](https://github.com/ygncode/pi-web/blob/main/docs/architecture/backend.md#http-handler-map) ialah sebahagian daripada dokumentasi untuk pembangun. Ia boleh berubah antara versi.
