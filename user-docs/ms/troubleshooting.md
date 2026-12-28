# Baiki masalah biasa

Mulakan dengan arahan ini dalam pi. Ia menunjukkan sama ada pi-web sedang berjalan, serta alamatnya:

```text
/pi-web status
```

Log selalunya menyatakan puncanya:

| Sistem | Log |
|---|---|
| macOS | `/tmp/pi-web.error.log` dan `/tmp/pi-web.log` |
| Linux | `journalctl --user -u pi-web.service -n 50` |
| Windows | Tiada. Mulakan `~/.pi/agent/bin/pi-web.exe` dalam terminal untuk melihat mesejnya |

## Halaman tidak dibuka

- **pi-web tidak berjalan:** taip `/pi-web start`.
- **"sessions directory not found":** pi belum menyimpan sebarang sesi pada komputer ini. Mulakan `pi`, hantar satu mesej, kemudian mulakan pi-web semula.
- **Program lain menggunakan port 31415:** [tukar port](configuration.md#change-the-port).

## Ia meminta token

Taip `/pi-web token` dalam pi dan masukkan apa yang dipaparkan. Pemasang mencipta token supaya peranti lain boleh bersambung.

## Seekor kucing menutup halaman

Itu ialah Penjaga Kucing, yang mengingatkan anda untuk berehat dan tidur. pi terus bekerja. Matikannya atau tukar masanya di bawah **Tetapan → Penjaga Kucing**. Kucing itu hanya menutup sesi, jadi anda boleh membuka `http://127.0.0.1:31415/settings?section=catGatekeeper` secara terus. Atau jalankan:

```bash
~/.pi/agent/bin/pi-web-ctl settings set cat off
```

## Telefon saya tidak dapat membuka alamat itu

1. Adakah Tailscale dihidupkan dan disambungkan pada kedua-dua peranti?
2. Jalankan `tailscale serve status` dalam terminal pada komputer. Adakah ia menyenaraikan port 31415? Jika tidak, taip `/pi-web restart` dalam pi dan semak semula. Alamat dalam `/pi-web status` sahaja tidak membuktikan ia berfungsi.
3. Masih tiada? Pastikan MagicDNS dan HTTPS didayakan dalam [tetapan Tailscale](https://login.tailscale.com/admin/dns).
4. Pada Linux, jalankan `sudo tailscale set --operator=$USER` sekali, kemudian mulakan semula pi-web.
5. Adakah komputer anda terjaga?

## Pemberitahuan tidak sampai

- Adakah **Tetapan → Pemberitahuan** dihidupkan, dan adakah anda membenarkan pemberitahuan dalam pelayar?
- Telefon memerlukan alamat HTTPS daripada Tailscale. Pada iPhone atau iPad, pi-web juga perlu diletakkan pada skrin utama.
- Semasa anda sedang melihat pi-web, terdapat bunyi tetapi tiada pemberitahuan.

## Model hilang

Jika ia berfungsi dalam pi di terminal tetapi tidak dalam pi-web, kredensialnya mungkin ditetapkan sebagai pemboleh ubah dalam `~/.zshrc` atau `~/.bashrc`. pi-web yang bermula semasa log masuk tidak membaca fail tersebut. Letakkan pemboleh ubah itu dalam `~/.config/pi-web/env` juga, contohnya:

```text
CLAUDE_CODE_OAUTH_TOKEN=your-token-here
```

Kemudian taip `/pi-web restart` dalam pi. Ini menghentikan pelaksanaan yang dimulakan oleh pi-web. Jika anda menukar pemboleh ubah itu kemudian, tukar di kedua-dua tempat.

## Saya boleh membaca sesi tetapi tidak boleh menulis di dalamnya

Folder bagi sesi itu tidak lagi wujud, jadi pi tidak dapat bekerja di sana. Cipta folder itu semula untuk meneruskan sesi.

## Sesi hilang

- Projeknya mungkin tersembunyi: buka **Urus Projek** dan lihat penapisnya.
- Ia mungkin berada dalam **Arkib** di bahagian bawah bar sisi.
- Jika anda menyimpan sesi di tempat lain, lihat [Fail persekitaran](configuration.md#environment-file).

## Tab ketiga tidak dimuatkan

Melalui `http://127.0.0.1`, pelayar hanya membuka beberapa sambungan pada satu masa, dan setiap tab mengekalkan sebahagian daripadanya. Tutup satu tab, atau gunakan alamat HTTPS daripada Tailscale yang tidak mempunyai had ini.

## pi-web hilang atau versi lama selepas dipasang

pi menyatakan "Installed", tetapi tiada pi-web, atau masih versi lama selepas kemas kini. npm 12 tidak menjalankan pemasang pakej sehingga anda meluluskannya. Mulakan pi dalam terminal dan taip:

```text
/pi-web install
```

Jika arahan itu tidak dikenali, pakej anda ialah beta.48 atau lebih lama. [Gunakan arahan ini sebaliknya](install.md#with-npm-12)

## Kemas kini gagal dengan "this pi-web runs from"

pi-web hanya boleh mengemas kini program yang datang bersama pakej pi. Versi anda dipasang dengan cara lain, contohnya menggunakan skrip untuk pemasangan tanpa pi. Kemas kini dengan cara yang sama: [jalankan skrip itu semula](install.md#install-without-the-pi-package).

## Pemasangan gagal dengan ENOTEMPTY

npm meninggalkan folder daripada cubaan terdahulu. Padamkannya dan pasang semula:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

## Masalah lain

Biar [AI memeriksanya](llm-debug.md), tanya dalam [kumpulan Telegram](https://t.me/+NJvFOTTa0wNjNTc9), atau [buka isu](https://github.com/ygncode/pi-web/issues) dengan menyertakan versi anda (`/pi-web version`), sistem anda dan baris daripada log.
