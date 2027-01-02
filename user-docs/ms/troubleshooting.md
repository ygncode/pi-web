# Selesaikan masalah biasa

Mulakan dengan arahan ini dalam pi. Ia menunjukkan sama ada pi-web sedang berjalan, serta alamatnya:

```text
/pi-web status
```

Log selalunya menyatakan puncanya:

| Sistem | Log |
|---|---|
| macOS | `/tmp/pi-web.error.log` dan `/tmp/pi-web.log` |
| Linux | `journalctl --user -u pi-web.service -n 50` |
| Linux, disediakan dengan arahan daripada [laman web piremotecontrol](remote-access.md#the-piremotecontrol-website) | `journalctl --user -u pi-remote-control.service -n 50` |
| Windows | Tiada. Mulakan `~/.pi/agent/bin/pi-web.exe` dalam terminal untuk melihat mesejnya |

Jika pi atau salah satu sambungannya melaporkan ralat, log hanya menyatakan apa yang gagal, bukan mesej ralat itu sendiri, kerana mesej itu boleh mengandungi kunci. Anda boleh mencari mesej itu dalam sesi di pi-web, atau mulakan pi dalam terminal di folder sesi tersebut.

## Halaman tidak mahu dibuka

- **pi-web tidak berjalan:** taip `/pi-web start`.
- **"sessions directory not found":** ini versi beta.59 atau lebih lama, dan pi belum menyimpan sebarang sesi pada komputer ini. Kemas kini pi-web, atau mulakan `pi`, hantar satu mesej, dan mulakan pi-web sekali lagi.
- **"PI_CODING_AGENT_DIR is …, which is not a folder that pi-web can use":** folder dalam tetapan ini tidak wujud. Jika tetapan itu betul, mulakan pi sekali dengan tetapan itu, atau buat folder tersebut. Jika tidak, betulkannya dalam `~/.config/pi-web/env`. Tulis laluan penuh di situ, tanpa `~`. Kemudian mulakan pi-web sekali lagi.
- **Pemasang menyatakan "is installed, but it does not answer yet":** program itu sudah ada, tetapi pi-web tidak menjawab semasa pemasang menunggunya. Buka halaman itu sekali lagi. Jika masih tidak mahu dibuka, lihat log di atas. Pada Windows, jalankan arahan yang ditunjukkan oleh pemasang: selepas itu anda akan nampak mesejnya dalam tetingkap tersebut.
- **Pemasang menyatakan "nothing starts it on this computer":** Linux ini tidak menjalankan systemd untuk pengguna anda. Mulakan pi-web dengan arahan yang ditunjukkan oleh pemasang. Ia tidak akan dimulakan semula semasa log masuk.
- **Program lain menggunakan port 31415:** [tukar port](configuration.md#change-the-port).

## Ia meminta token

Taip `/pi-web token` dalam pi dan masukkan apa yang ditunjukkannya. Pemasang mencipta token supaya peranti lain boleh bersambung.

## "pi-web ini berjalan tanpa token"

Anda membuka pi-web melalui Tailscale atau proksi, tetapi ia tiada token. Dalam pi pada komputer itu, taip `/pi-web set-token` diikuti teks rawak yang panjang pilihan anda sendiri, kemudian `/pi-web restart`.

## "pi-web tidak mengenali alamat ini"

pi-web berjalan tanpa token, dan anda membukanya dengan nama yang tidak dikenalinya, seperti `mini.lan`. Dengan `--insecure`, gunakan alamat IP komputer itu. Tanpanya, buka `http://localhost:31415` pada komputer itu sendiri. Untuk menggunakan sebarang nama, tetapkan token seperti yang diterangkan di atas.

## Di belakang proksi, mesej tidak dihantar

pi-web terbuka, tetapi ia menolak token yang anda masukkan, mesej, arahan `!`, sesi baharu dan tetapan yang diubah. Senarai model dan git juga boleh gagal. Proksi anda perlu meneruskan alamat yang digunakan untuk memanggilnya: pengepala `Host`, bersama port. Dalam nginx, ia ialah `proxy_set_header Host $http_host;`.

## Seekor kucing menutupi halaman

Itu Penjaga Kucing, yang mengingatkan anda supaya berehat dan tidur. pi terus bekerja. Matikannya atau ubah masanya di **Tetapan → Penjaga Kucing**. Kucing itu hanya menutupi sesi, jadi anda boleh terus membuka `http://127.0.0.1:31415/settings?section=catGatekeeper`. Atau jalankan:

```bash
~/.pi/agent/bin/pi-web-ctl settings set cat off
```

## Telefon saya tidak boleh membuka alamat itu

1. Adakah Tailscale dihidupkan dan disambungkan pada kedua-dua peranti?
2. Jalankan `tailscale serve status` dalam terminal pada komputer. Adakah port 31415 disenaraikan? Jika tidak, taip `/pi-web restart` dalam pi dan semak semula. Alamat dalam `/pi-web status` sahaja tidak membuktikan bahawa ia berfungsi.
3. Masih tiada? Pastikan MagicDNS dan HTTPS didayakan dalam [tetapan Tailscale](https://login.tailscale.com/admin/dns).
4. Pada Linux, jalankan `sudo tailscale set --operator=$USER` sekali, dan mulakan semula pi-web.
5. Adakah komputer itu dalam keadaan jaga?

## Pemberitahuan tidak sampai

- Adakah **Tetapan → Pemberitahuan** dihidupkan, dan adakah anda membenarkan pemberitahuan dalam pelayar?
- Telefon memerlukan alamat HTTPS daripada Tailscale. Pada iPhone atau iPad, pi-web juga perlu berada pada skrin utama.
- Semasa anda sedang melihat sesi yang baru selesai, ada bunyi tetapi tiada pemberitahuan. Di tempat lain dalam pi-web, anda akan mendapat pemberitahuan.
- Pemberitahuan tanpa bunyi? Paling banyak hanya satu bunyi setiap 30 saat.
- Tiada apa-apa daripada mesin lain? Kemas kini pi-web di mesin itu dan di mesin ini. Jika sambungan terputus, pemberitahuan sampai sehingga 5 minit lewat. Selepas itu, ia diabaikan.

## "pi tidak menerima mesej terakhir"

Baris di atas kotak mesej ini menunjukkan apa yang pi katakan tentang masalah itu, contohnya kelayakan log masuk tiada. Selesaikan masalah itu, kemudian hantar mesej sekali lagi. Baris itu hilang apabila mesej seterusnya dihantar. Semak dahulu kandungannya sebelum anda menyiarkannya: ia boleh mengandungi kunci.

## Ada model yang tiada

Jika model itu berfungsi dalam pi di terminal tetapi tidak dalam pi-web, kelayakan log masuknya mungkin berupa pemboleh ubah dalam `~/.zshrc` atau `~/.bashrc`. pi-web yang dimulakan semasa log masuk tidak membaca fail tersebut. Letakkan pemboleh ubah itu dalam `~/.config/pi-web/env` juga, contohnya:

```text
CLAUDE_CODE_OAUTH_TOKEN=your-token-here
```

Kemudian taip `/pi-web restart` dalam pi. Ini menghentikan pelaksanaan yang dimulakan oleh pi-web. Jika anda mengubah pemboleh ubah itu kemudian, ubahnya di kedua-dua tempat.

**Jika sambungan pi yang menambah model itu,** ia mungkin memerlukan program, seperti `claude`. pi-web perlu menemui program tersebut:

- Mulai beta.64, pi-web turut mencari dalam `~/.local/bin`, dan pada Windows dalam `%APPDATA%\npm`. Dengan versi lebih lama pada Windows, `claude` boleh tiada atas sebab ini. Kemas kini pi-web.
- Jika program itu berada dalam folder lain, tambahkan folder itu pada `PATH` dalam `~/.config/pi-web/env`, dan taip `/pi-web restart` dalam pi.
- Pastikan anda sudah log masuk ke program itu. Kemudian muat semula senarai dengan butang di bahagian atas menu model.

## Saya boleh membaca sesi tetapi tidak boleh menulis di dalamnya

Folder sesi itu sudah tidak wujud, jadi pi tidak boleh bekerja di sana. Buat folder itu semula untuk meneruskan sesi.

## Ada sesi yang tiada

- Projeknya mungkin tersembunyi: buka **Urus Projek** dan lihat penapisnya.
- Ia mungkin berada dalam **Arkib** di bahagian bawah bar sisi.
- Jika anda menyimpan sesi di tempat lain, lihat [Fail persekitaran](configuration.md#environment-file).

## Tiada butang terminal

- Ia mungkin dimatikan di **Tetapan → Terminal**.
- Sesi pada mesin lain tiada terminal. Buka pi-web mesin tersebut.
- Pada telefon, dan pada tablet dalam mod potret, ia berada dalam menu sesi (**⋯**).

## Tab ketiga tidak dimuatkan

Melalui `http://127.0.0.1`, pelayar hanya membuka beberapa sambungan pada satu masa, dan setiap tab mengekalkan sebahagiannya. Tutup satu tab, atau gunakan alamat HTTPS daripada Tailscale, yang tiada had ini.

## pi-web tiada atau masih versi lama selepas pemasangan

pi menyatakan "Installed", tetapi pi-web tiada, atau masih versi lama selepas kemas kini. npm 12 tidak menjalankan pemasang sesuatu pakej sehingga anda meluluskannya. Mulakan pi dalam terminal dan taip:

```text
/pi-web install
```

Jika arahan itu tidak dikenali, pakej anda ialah beta.48 atau lebih lama. [Gunakan arahan ini sebaliknya](install.md#with-npm-12)

## Kemas kini gagal dengan "this pi-web runs from"

pi-web hanya boleh mengemas kini program yang datang bersama pakej pi. Program anda dipasang dengan cara lain, contohnya dengan skrip untuk pemasangan tanpa pi. Kemas kini dengan cara yang sama: [jalankan skrip itu sekali lagi](install.md#install-without-the-pi-package).

## Pemasangan gagal dengan ENOTEMPTY

npm meninggalkan folder daripada percubaan sebelumnya. Buang folder tersebut dan pasang semula:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

## Masalah lain

Biarkan [AI memeriksanya](llm-debug.md), tanya dalam [kumpulan Telegram](https://t.me/+NJvFOTTa0wNjNTc9), atau [buka isu](https://github.com/ygncode/pi-web/issues) dengan versi anda (`/pi-web version`), sistem anda dan baris daripada log. Log daripada beta.49 dan lebih lama boleh mengandungi mesej ralat yang ada kunci di dalamnya, jadi semak log itu dahulu.
