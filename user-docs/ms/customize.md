# Tukar tema, fon dan bahasa

Semua yang diterangkan di sini terletak di bawah **Tetapan** (`⌘,` atau `Ctrl+,`). Tetapan ini digunakan pada setiap pelayar yang membuka pi-web ini.

![Tetapan penampilan dengan tema, fon dan saiz fon](../assets/media/settings-appearance-dark.webp)

## Tema

pi-web mempunyai tema Dark, Light, Nord, Dracula, dan dua tema bermusim: Christmas 2026 dan New Year 2027. `⌘⇧L` atau `Ctrl+Shift+L` menukar kepada tema seterusnya.

## Buat tema anda sendiri

Cara paling cepat ialah meminta pi dalam mana-mana sesi:

> Buatkan saya tema pi-web yang kelihatan seperti Solarized Dark, dan tukar kepada tema itu.

Untuk menulisnya sendiri, buka **Tetapan → Penampilan → Tema anda** dan pilih **Tambah tema**. Tema ialah sedikit kod CSS yang menetapkan warna:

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

- Nama dalam kurungan mestilah nama tema itu.
- Warna yang tidak anda tetapkan akan kekal dengan nilai daripada tema Dark. Oleh itu, tema cerah mesti menetapkan semua warna.
- Jangan tetapkan `--line-height`. Susun atur bergantung padanya.

Semua nama warna ada dalam [kemahiran yang digunakan oleh pi](https://github.com/ygncode/pi-web/blob/main/.pi/skills/pi-web/SKILL.md#themes). Tema ialah fail dalam `~/.pi/agent/pi-web/themes`. Anda juga boleh meletakkan sendiri fail `.css` di sana; tema itu akan muncul apabila anda memuatkan halaman selepas itu.

## Fon

Anda boleh menetapkan tiga fon di bawah **Tetapan → Penampilan**: untuk antara muka, untuk mesej dan untuk kod. Saiz bagi dua yang pertama juga boleh ditetapkan. **Detect installed fonts** menyenaraikan fon pada komputer anda, dalam pelayar yang membenarkannya. Dalam pelayar lain, pilih **Tersuai** dan taip nama fon.

## Bahasa

pi-web tersedia dalam English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ dan ລາວ. Terjemahannya dibuat oleh model AI. Jika ada yang janggal, [beritahu kami](https://github.com/ygncode/pi-web/issues).

Anda boleh menambah bahasa atau membetulkan perkataan tertentu di bawah **Tetapan → Bahasa → Bahasa tersuai**. **Salin kunci Inggeris** memberi anda templat. Teks yang tidak anda sertakan akan kekal dalam bahasa Inggeris.

## Kucing

**Penjaga Kucing** mengingatkan anda untuk berehat. Selepas 25 minit memberi tumpuan, seekor kucing menutupi halaman untuk rehat selama 5 minit. Pada waktu tidur, iaitu 23:00 secara lalai, ia menyuruh anda tidur. Anda boleh meminta lima minit lagi sekali sahaja. Kucing itu pergi sendiri pada waktu bangun, iaitu 7:00 secara lalai.

Tukar waktunya atau matikannya di bawah **Tetapan → Penjaga Kucing**. Ia hanya menutupi halaman. pi terus bekerja di belakangnya.

## Tetapan lain

| Tetapan | Tempat |
|---|---|
| Tunjukkan pemikiran dan panggilan alat dalam sembang | Session Display |
| Sembunyikan angka CPU dan memori | Session Display |
| Letakkan kursor dalam kotak mesej apabila sesi dibuka pada telefon atau tablet | Session Display |
| Animasi lain di sebelah sesi yang sedang berjalan | Sessions List |
| Bunyi apabila respons sudah sedia | Notifications. Letakkan fail `.mp3` anda sendiri dalam `~/.pi/agent/pi-web/assets` |
| Tiada ucapan pada Tahun Baharu | Penampilan |
