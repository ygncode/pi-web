# Mengganti tema, font, dan bahasa

Semua yang ada di sini terletak di **Pengaturan** (`⌘,` atau `Ctrl+,`). Pengaturannya berlaku untuk semua browser yang membuka pi-web ini.

![Pengaturan Tampilan dengan tema, font, dan ukuran font](../assets/media/settings-appearance-dark.webp)

## Tema

pi-web punya Dark, Light, Nord, Dracula, dan dua tema musiman: Christmas 2026 dan New Year 2027. Dark, Light, Nord, dan Dracula tampil baru di beta.64: percakapan lebih menonjol, panel samping lebih kalem, dan tiap tema membawa font sendiri. `⌘⇧L` atau `Ctrl+Shift+L` beralih ke tema berikutnya.

![Sesi yang sama dalam tema Dark, Light, Nord, dan Dracula](../assets/media/themes-dark.webp)

## Membuat tema sendiri

Cara tercepat adalah meminta pi di sesi mana saja:

> Buatkan tema pi-web yang mirip Solarized Dark, lalu pakai tema itu.

Untuk menulisnya sendiri, buka **Pengaturan → Tampilan → Tema Anda** dan pilih **Tambah tema**. Tema adalah potongan CSS yang mengatur warna:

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

- Nama di dalam kurung siku harus sama dengan nama temanya.
- Warna yang tidak Anda tulis tetap memakai nilai bawaan gelap. Jadi, tema terang harus mengatur semua warna.
- Jangan atur `--line-height`. Tata letak bergantung padanya.

Semua nama warna ada di [skill yang dipakai pi](https://github.com/ygncode/pi-web/blob/main/.pi/skills/pi-web/SKILL.md#themes). Tema berupa file di `~/.pi/agent/pi-web/themes`. Anda juga bisa menaruh sendiri file `.css` di sana; file itu akan muncul saat halaman dimuat berikutnya.

## Font

Anda bisa mengatur tiga font di **Pengaturan → Tampilan**: untuk antarmuka, untuk pesan, dan untuk kode. Bawaannya adalah **Dari tema**. Font yang Anda pilih sendiri dipakai di semua tema. Dua font pertama juga bisa diatur ukurannya. **Detect installed fonts** menampilkan daftar font di komputer Anda, di browser yang mengizinkannya. Di browser lain, pilih **Khusus** dan ketik nama fontnya.

## Bahasa

pi-web berbicara English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, dan ລາວ. Terjemahannya dibuat oleh model AI. Kalau ada yang terdengar janggal, [beri tahu kami](https://github.com/ygncode/pi-web/issues).

Anda bisa menambahkan bahasa atau memperbaiki kata tertentu di **Pengaturan → Bahasa → Bahasa khusus**. **Salin kunci Inggris** memberi Anda templat. Teks yang tidak Anda isi tetap dalam bahasa Inggris.

## Kucing

**Penjaga Kucing** mengingatkan Anda untuk istirahat. Setelah 25 menit fokus, seekor kucing menutupi halaman untuk istirahat 5 menit. Pada waktu tidur, bawaannya 23:00, ia menyuruh Anda tidur. Anda bisa minta tambahan lima menit satu kali. Kucing pergi sendiri pada waktu bangun, bawaannya 7:00.

Ubah waktunya atau matikan di **Pengaturan → Penjaga Kucing**. Kucing hanya menutupi halaman. pi tetap bekerja di belakangnya.

## Pengaturan lain

| Pengaturan | Letak |
|---|---|
| Menampilkan pemikiran dan pemanggilan alat di chat | Session Display |
| Menyembunyikan angka CPU dan memori | Session Display |
| Menaruh kursor di kotak pesan saat sesi dibuka di ponsel atau tablet | Session Display |
| Animasi lain di samping sesi yang sedang berjalan | Sessions List |
| Suara saat respons sudah siap | Notifications. Taruh file `.mp3` Anda sendiri di `~/.pi/agent/pi-web/assets` |
| Tanpa ucapan selamat saat Tahun Baru | Tampilan |
