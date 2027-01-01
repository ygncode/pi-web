# Tukar tema, fon dan bahasa

Semua yang ada di sini terletak di bawah **Tetapan** (`⌘,` atau `Ctrl+,`). Tetapan ini digunakan pada setiap pelayar yang membuka pi-web ini.

![Tetapan penampilan dengan tema, fon dan saiz fon](../assets/media/settings-appearance-dark.webp)

## Tema

pi-web ada Dark, Light, Nord, Dracula, dan dua tema bermusim: Christmas 2026 dan New Year 2027. Dark, Light, Nord dan Dracula mempunyai rupa baharu dalam beta.64: perbualan lebih menonjol, panel sisi lebih tenang, dan setiap tema membawa fonnya sendiri. `⌘⇧L` atau `Ctrl+Shift+L` menukar ke tema seterusnya.

![Sesi yang sama dalam Dark, Light, Nord dan Dracula](../assets/media/themes-dark.webp)

## Buat tema anda sendiri

Cara paling cepat ialah minta pi dalam mana-mana sesi:

> Buatkan saya tema pi-web yang nampak seperti Solarized Dark, dan tukar kepadanya.

Untuk menulisnya sendiri, buka **Tetapan → Penampilan → Tema anda** dan pilih **Tambah tema**. Tema ialah sekeping CSS yang menetapkan warna:

```css
[data-theme="forest"] {
  --body-bg: #10160f;
  --surface: #151d14;
  --surface-2: #1c261a;
  --text: #e4ebe0;
  --text-soft: #b9c6b3;
  --muted: #87967f;
  --dim: #2a3727;
  --accent: #9fcf83;
  --border-accent: #9fcf83;
  --userMessageBg: #22301f;
}
```

- Nama dalam kurungan mestilah nama tema tersebut.
- Warna yang anda tinggalkan akan kekal dengan nilai lalai gelap. Oleh itu, tema cerah mesti menetapkan semua warna.
- Jangan tetapkan `--line-height`. Susun atur bergantung padanya.

Semua nama warna ada dalam [skill yang digunakan oleh pi](https://github.com/ygncode/pi-web/blob/main/.pi/skills/pi-web/SKILL.md#themes). Tema ialah fail dalam `~/.pi/agent/pi-web/themes`. Anda juga boleh meletakkan fail `.css` di situ sendiri; fail itu akan muncul apabila anda memuatkan halaman pada kali berikutnya.

## Fon

Anda boleh menetapkan tiga fon di bawah **Tetapan → Penampilan**: untuk antara muka, untuk mesej dan untuk kod. **Daripada tema** ialah pilihan lalai. Fon yang anda pilih sendiri digunakan dalam setiap tema. Dua fon pertama juga ada saiznya. **Detect installed fonts** menyenaraikan fon pada komputer anda, dalam pelayar yang membenarkannya. Dalam pelayar lain, pilih **Tersuai** dan taip nama fon.

## Bahasa

pi-web boleh berbahasa English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ dan ລາວ. Terjemahannya dibuat oleh model AI. Jika ada yang kedengaran janggal, [beritahu kami](https://github.com/ygncode/pi-web/issues).

Anda boleh menambah bahasa atau membetulkan perkataan tertentu di bawah **Tetapan → Bahasa → Bahasa tersuai**. **Salin kunci Inggeris** memberi anda templat. Teks yang anda tinggalkan akan kekal dalam bahasa Inggeris.

## Kucing

**Penjaga Kucing** mengingatkan anda supaya berehat. Selepas 25 minit fokus, seekor kucing menutup halaman untuk rehat 5 minit. Pada waktu tidur, secara lalai 23:00, ia menyuruh anda pergi tidur. Anda boleh minta lima minit lagi sekali sahaja. Kucing itu pergi sendiri pada waktu bangun, secara lalai 7:00.

Tukar masanya atau matikannya di bawah **Tetapan → Penjaga Kucing**. Ia hanya menutup halaman. pi terus bekerja di belakangnya.

## Tetapan lain

| Tetapan | Di mana |
|---|---|
| Tunjukkan pemikiran dan panggilan alat dalam sembang | Session Display |
| Sembunyikan angka CPU dan memori | Session Display |
| Letakkan kursor dalam kotak mesej apabila sesi dibuka pada telefon atau tablet | Session Display |
| Animasi lain di sebelah sesi yang sedang berjalan | Sessions List |
| Bunyi apabila respons sudah sedia | Notifications. Letakkan fail `.mp3` anda sendiri dalam `~/.pi/agent/pi-web/assets` |
| Tiada ucapan pada Tahun Baharu | Penampilan |
