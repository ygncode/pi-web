# Tukar tema, fon dan bahasa

Semua perkara di sini berada di bawah **Tetapan** (`⌘,` atau `Ctrl+,`). Ia terpakai pada setiap pelayar yang membuka pi-web ini.

![Tetapan penampilan dengan tema, fon dan saiz fon](../assets/media/settings-appearance-dark.webp)

## Tema

pi-web mempunyai Dark, Light, Nord, Dracula, dan dua tema bermusim: Christmas 2026 dan New Year 2027. `⌘⇧L` atau `Ctrl+Shift+L` bertukar ke tema seterusnya.

## Cipta tema anda sendiri

Cara terpantas adalah dengan meminta pi dalam mana-mana sesi:

> Buatkan saya tema pi-web yang kelihatan seperti Solarized Dark, dan tukar kepadanya.

Untuk menulisnya sendiri, buka **Tetapan → Penampilan → Tema anda** dan pilih **Tambah tema**. Tema ialah cebisan CSS yang menetapkan warna:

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

- Nama dalam tanda kurung mesti sama dengan nama tema tersebut.
- Warna yang anda tinggalkan akan mengekalkan nilainya daripada tema Dark. Oleh itu, tema cerah mesti menetapkan kesemuanya.
- Jangan tetapkan `--line-height`. Susun atur bergantung padanya.

Semua nama warna ada dalam [kemahiran yang digunakan oleh pi](https://github.com/ygncode/pi-web/blob/main/.pi/skills/pi-web/SKILL.md#themes). Tema ialah fail dalam `~/.pi/agent/pi-web/themes`. Anda juga boleh meletakkan fail `.css` di sana sendiri; ia akan muncul apabila anda memuatkan halaman itu semula.

## Fon

Anda boleh menetapkan tiga fon di bawah **Tetapan → Penampilan**: untuk antara muka, untuk mesej dan untuk kod. Dua yang pertama juga mempunyai saiz. **Detect installed fonts** menyenaraikan fon pada komputer anda, dalam pelayar yang membenarkannya. Dalam pelayar lain, pilih **Tersuai** dan taipkan nama fon.

## Bahasa

pi-web menyokong English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ dan ລາວ. Terjemahan ini dibuat oleh model AI. Jika ada yang kedengaran tidak kena, [beritahu kami](https://github.com/ygncode/pi-web/issues).

Anda boleh menambah bahasa atau membetulkan perkataan tertentu di bawah **Tetapan → Bahasa → Bahasa tersuai**. **Salin kunci Inggeris** memberi anda templat. Teks yang anda tinggalkan akan kekal dalam bahasa Inggeris.

## Kucing

**Penjaga Kucing** mengingatkan anda untuk berehat. Selepas 25 minit fokus, seekor kucing akan menutup halaman untuk rehat selama 5 minit. Pada waktu tidur, secara lalai 23:00, ia menyuruh anda tidur. Anda boleh meminta lima minit lagi sekali sahaja. Kucing itu akan pergi sendiri pada waktu bangun, secara lalai 7:00.

Tukar waktunya atau matikannya di bawah **Tetapan → Penjaga Kucing**. Ia hanya menutup halaman tersebut. pi terus bekerja di belakangnya.

## Tetapan lain

| Tetapan | Di mana |
|---|---|
| Tunjukkan pemikiran dan panggilan alat dalam sembang | Session Display |
| Sembunyikan angka CPU dan memori | Session Display |
| Animasi lain di sebelah sesi yang sedang berjalan | Sessions List |
| Bunyi apabila jawapan sedia | Notifications. Letakkan fail `.mp3` anda sendiri dalam `~/.pi/agent/pi-web/assets` |
| Tiada ucapan pada Tahun Baharu | Penampilan |
