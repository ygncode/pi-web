# Mengubah tema, font, dan bahasa

Semua yang dibahas di sini ada di **Pengaturan** (`⌘,` atau `Ctrl+,`). Pengaturan ini berlaku untuk setiap browser yang membuka pi-web ini.

![Pengaturan tampilan dengan tema, font, dan ukuran font](../assets/media/settings-appearance-dark.webp)

## Tema

pi-web punya tema Dark, Light, Nord, Dracula, dan dua tema musiman: Christmas 2026 dan New Year 2027. Tekan `⌘⇧L` atau `Ctrl+Shift+L` untuk beralih ke tema berikutnya.

## Membuat tema sendiri

Cara tercepat adalah meminta pi di sesi mana pun:

> Buatkan saya tema pi-web yang mirip Solarized Dark, lalu aktifkan.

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

- Nama di dalam tanda kurung harus sama dengan nama tema.
- Warna yang tidak Anda tulis tetap memakai nilai dari tema Dark. Karena itu, tema terang harus mengatur semua warna.
- Jangan mengatur `--line-height`. Tata letak bergantung padanya.

Semua nama warna ada di [skill yang dipakai pi](https://github.com/ygncode/pi-web/blob/main/.pi/skills/pi-web/SKILL.md#themes). Tema disimpan sebagai file di `~/.pi/agent/pi-web/themes`. Anda juga bisa menaruh sendiri file `.css` di sana; tema itu akan muncul saat Anda memuat halaman berikutnya.

## Font

Anda bisa mengatur tiga font di **Pengaturan → Tampilan**: untuk antarmuka, untuk pesan, dan untuk kode. Ukuran dua font pertama juga bisa diatur. **Detect installed fonts** menampilkan daftar font di komputer Anda, pada browser yang mengizinkannya. Di browser lain, pilih **Khusus** dan ketik nama font.

## Bahasa

pi-web tersedia dalam English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, dan ລາວ. Terjemahannya dibuat oleh model AI. Jika ada yang terdengar janggal, [beri tahu kami](https://github.com/ygncode/pi-web/issues).

Anda bisa menambahkan bahasa atau memperbaiki kata tertentu di **Pengaturan → Bahasa → Bahasa khusus**. **Salin kunci Inggris** memberi Anda templat. Teks yang tidak Anda isi tetap dalam bahasa Inggris.

## Si kucing

**Penjaga Kucing** mengingatkan Anda untuk beristirahat. Setelah 25 menit fokus, seekor kucing menutupi halaman selama istirahat 5 menit. Pada waktu tidur, secara default pukul 23.00, kucing itu menyuruh Anda tidur. Anda bisa meminta tambahan lima menit satu kali. Kucing itu pergi sendiri pada waktu bangun, secara default pukul 7.00.

Ubah waktunya atau matikan fitur ini di **Pengaturan → Penjaga Kucing**. Kucing itu hanya menutupi halaman. Di baliknya, pi tetap bekerja.

## Pengaturan lain

| Pengaturan | Lokasi |
|---|---|
| Menampilkan pemikiran dan pemanggilan alat di chat | Session Display |
| Menyembunyikan angka CPU dan memori | Session Display |
| Menempatkan kursor di kotak pesan saat sesi dibuka di ponsel atau tablet | Session Display |
| Animasi lain di samping sesi yang sedang berjalan | Sessions List |
| Suara saat respons sudah siap | Notifications. Taruh file `.mp3` Anda sendiri di `~/.pi/agent/pi-web/assets` |
| Tanpa ucapan selamat pada Tahun Baru | Tampilan |
