# Ubah tema, font, dan bahasa

Semua pengaturan di sini ada di **Pengaturan** (`⌘,` atau `Ctrl+,`). Pengaturan ini berlaku untuk setiap browser yang membuka pi-web ini.

![Pengaturan tampilan dengan tema, font, dan ukuran font](../assets/media/settings-appearance-dark.webp)

## Tema

pi-web punya tema Dark, Light, Nord, Dracula, dan dua tema musiman: Christmas 2026 dan New Year 2027. `⌘⇧L` atau `Ctrl+Shift+L` berpindah ke tema berikutnya.

## Buat tema sendiri

Cara tercepat adalah meminta pi di sesi mana pun:

> Buatkan saya tema pi-web yang tampilannya seperti Solarized Dark, lalu ganti ke tema itu.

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

- Nama di dalam tanda kurung siku harus sama dengan nama tema.
- Warna yang tidak Anda atur akan memakai nilai dari tema Dark. Karena itu, tema terang harus mengatur semuanya.
- Jangan atur `--line-height`. Tata letak bergantung padanya.

Semua nama warna ada di [skill yang dipakai pi](https://github.com/ygncode/pi-web/blob/main/.pi/skills/pi-web/SKILL.md#themes). Tema disimpan sebagai file di `~/.pi/agent/pi-web/themes`. Anda juga bisa menaruh file `.css` di sana sendiri; file itu muncul saat Anda memuat ulang halaman.

## Font

Anda bisa mengatur tiga font di **Pengaturan → Tampilan**: untuk antarmuka, untuk pesan, dan untuk kode. Dua yang pertama juga punya ukuran. **Detect installed fonts** menampilkan daftar font di komputer Anda, di browser yang mengizinkannya. Di browser lain, pilih **Khusus** lalu ketik nama font.

## Bahasa

pi-web tersedia dalam English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, dan ລາວ. Terjemahannya dibuat oleh model AI. Jika ada yang terdengar janggal, [beri tahu kami](https://github.com/ygncode/pi-web/issues).

Anda bisa menambah bahasa atau memperbaiki kata tertentu di **Pengaturan → Bahasa → Bahasa khusus**. **Salin kunci Inggris** memberi Anda templat. Teks yang Anda lewatkan tetap dalam bahasa Inggris.

## Kucing

**Penjaga Kucing** mengingatkan Anda untuk beristirahat. Setelah 25 menit fokus, seekor kucing menutupi halaman selama istirahat 5 menit. Saat waktu tidur, pukul 23:00 secara default, kucing menyuruh Anda tidur. Anda bisa meminta tambahan lima menit satu kali. Kucing pergi sendiri pada waktu bangun, pukul 7:00 secara default.

Ubah waktunya atau matikan di **Pengaturan → Penjaga Kucing**. Kucing hanya menutupi halaman. pi tetap bekerja di belakangnya.

## Pengaturan lainnya

| Pengaturan | Lokasi |
|---|---|
| Tampilkan pikiran dan panggilan alat di chat | Session Display |
| Sembunyikan angka CPU dan memori | Session Display |
| Animasi lain di samping sesi yang sedang berjalan | Sessions List |
| Suara saat respons siap | Notifications. Taruh file `.mp3` Anda sendiri di `~/.pi/agent/pi-web/assets` |
| Tanpa ucapan selamat saat Tahun Baru | Tampilan |
