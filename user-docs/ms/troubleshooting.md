# Selesaikan masalah biasa

Mulakan dengan arahan ini dalam pi. Ia menunjukkan sama ada pi-web sedang berjalan, dan alamat-alamatnya:

```text
/pi-web status
```

Log selalunya menyatakan punca masalah:

| Sistem | Log |
|---|---|
| macOS | `/tmp/pi-web.error.log` dan `/tmp/pi-web.log` |
| Linux | `journalctl --user -u pi-web.service -n 50` |
| Windows | Tiada. Mulakan `~/.pi/agent/bin/pi-web.exe` dalam terminal untuk melihat mesejnya |

Jika pi atau salah satu sambungannya melaporkan ralat, log hanya menyatakan apa yang gagal, bukan mesej ralat itu sendiri, kerana mesej itu boleh mengandungi kunci. Anda boleh menemui mesej itu dalam sesi di pi-web, atau mulakan pi dalam terminal di folder sesi tersebut.

## Halaman tidak dapat dibuka

- **pi-web tidak berjalan:** taip `/pi-web start`.
- **"sessions directory not found":** ini beta.59 atau lebih lama, dan pi belum pernah menyimpan sesi pada komputer ini. Kemas kini pi-web, atau mulakan `pi`, hantar satu mesej, dan mulakan pi-web sekali lagi.
- **"PI_CODING_AGENT_DIR is …, which is not a folder that pi-web can use":** folder dalam tetapan ini tidak wujud. Jika tetapan itu betul, mulakan pi sekali dengan tetapan itu, atau cipta folder tersebut. Jika tidak, betulkan tetapan itu dalam `~/.config/pi-web/env`. Kemudian mulakan pi-web sekali lagi.
- **Pemasang memaparkan "is installed, but it does not answer yet":** programnya sudah ada, tetapi pi-web tidak menjawab semasa pemasang menunggunya. Buka halaman itu sekali lagi. Jika masih tidak dapat dibuka, lihat log di atas. Pada Windows, jalankan arahan yang ditunjukkan oleh pemasang: anda akan melihat mesejnya dalam tetingkap itu.
- **Pemasang memaparkan "nothing starts it on this computer":** Linux ini tidak menjalankan systemd untuk pengguna anda. Mulakan pi-web dengan arahan yang ditunjukkan oleh pemasang. Ia tidak akan bermula semula secara automatik semasa log masuk.
- **Program lain menggunakan port 31415:** [tukar port](configuration.md#change-the-port).

## Ia meminta token

Taip `/pi-web token` dalam pi dan masukkan token yang ditunjukkan. Pemasang mencipta token supaya peranti lain boleh menyambung.

## "pi-web ini berjalan tanpa token"

Anda membuka pi-web melalui Tailscale atau proksi, tetapi ia tidak mempunyai token. Dalam pi pada komputer itu, taip `/pi-web set-token` berserta teks rawak yang panjang pilihan anda sendiri, kemudian `/pi-web restart`.

## "pi-web tidak mengenali alamat ini"

pi-web berjalan tanpa token, dan anda membukanya dengan nama yang tidak dikenalinya, seperti `mini.lan`. Dengan `--insecure`, gunakan alamat IP komputer itu. Tanpanya, buka `http://localhost:31415` pada komputer itu sendiri. Untuk menggunakan sebarang nama, tetapkan token seperti yang diterangkan di atas.

## Di belakang proksi, mesej tidak dihantar

pi-web dapat dibuka, tetapi ia menolak token yang anda masukkan, mesej, arahan `!`, sesi baharu dan tetapan yang diubah. Senarai model dan git juga boleh gagal. Proksi anda mesti meneruskan alamat yang digunakan untuk memanggilnya: pengepala `Host`, berserta port. Dalam nginx, itu ialah `proxy_set_header Host $http_host;`.

## Seekor kucing menutupi halaman

Itulah Penjaga Kucing, yang mengingatkan anda supaya berehat dan tidur. pi terus bekerja. Matikannya atau tukar waktunya di **Tetapan → Penjaga Kucing**. Kucing itu hanya menutupi sesi, jadi anda boleh membuka `http://127.0.0.1:31415/settings?section=catGatekeeper` terus. Atau jalankan:

```bash
~/.pi/agent/bin/pi-web-ctl settings set cat off
```

## Telefon saya tidak dapat membuka alamat itu

1. Adakah Tailscale dihidupkan dan disambungkan pada kedua-dua peranti?
2. Jalankan `tailscale serve status` dalam terminal pada komputer. Adakah port 31415 disenaraikan? Jika tidak, taip `/pi-web restart` dalam pi dan semak sekali lagi. Alamat dalam `/pi-web status` sahaja tidak membuktikan bahawa ia berfungsi.
3. Masih tiada? Pastikan MagicDNS dan HTTPS didayakan dalam [tetapan Tailscale](https://login.tailscale.com/admin/dns).
4. Pada Linux, jalankan `sudo tailscale set --operator=$USER` sekali, dan mulakan semula pi-web.
5. Adakah komputer itu sedang berjaga, bukan dalam mod tidur?

## Pemberitahuan tidak sampai

- Adakah **Tetapan → Pemberitahuan** dihidupkan, dan adakah anda telah membenarkan pemberitahuan dalam pelayar?
- Telefon memerlukan alamat HTTPS daripada Tailscale. Pada iPhone atau iPad, pi-web juga mesti ada pada skrin utama.
- Semasa anda sedang melihat sesi yang selesai itu, ada bunyi tetapi tiada pemberitahuan. Di tempat lain dalam pi-web, anda akan menerima pemberitahuan.
- Pemberitahuan tanpa bunyi? Paling banyak satu bunyi dimainkan setiap 30 saat.
- Tiada apa-apa daripada mesin lain? Kemas kini pi-web di sana dan pada mesin ini. Jika sambungan terputus, pemberitahuan boleh lewat sehingga 5 minit. Selepas itu, ia tidak dihantar langsung.

## "pi tidak menerima mesej terakhir"

Baris di atas kotak mesej ini menunjukkan apa yang dinyatakan oleh pi tentang masalah itu, contohnya kelayakan log masuk tiada. Selesaikan masalah itu, kemudian hantar mesej itu sekali lagi. Baris itu hilang apabila mesej seterusnya dihantar. Semak baris itu sebelum anda menyiarkannya: ia boleh mengandungi kunci.

## Ada model yang tiada

Jika model itu berfungsi dalam pi di terminal tetapi tidak dalam pi-web, kelayakan log masuknya mungkin berupa pemboleh ubah dalam `~/.zshrc` atau `~/.bashrc`. pi-web yang bermula semasa log masuk tidak membaca fail-fail itu. Letakkan pemboleh ubah itu dalam `~/.config/pi-web/env` juga, contohnya:

```text
CLAUDE_CODE_OAUTH_TOKEN=your-token-here
```

Kemudian taip `/pi-web restart` dalam pi. Ini menghentikan semua pelaksanaan yang dimulakan oleh pi-web. Jika anda mengubah pemboleh ubah itu kemudian, ubahnya di kedua-dua tempat.

## Saya boleh membaca sesi tetapi tidak boleh menulis di dalamnya

Folder sesi itu tidak lagi wujud, jadi pi tidak dapat bekerja di sana. Cipta semula folder itu untuk menyambung sesi tersebut.

## Ada sesi yang tiada

- Projeknya mungkin tersembunyi: buka **Urus Projek** dan lihat penapisnya.
- Sesi itu mungkin berada dalam **Arkib** di bahagian bawah bar sisi.
- Jika anda menyimpan sesi di tempat lain, lihat [Fail persekitaran](configuration.md#environment-file).

## Tiada butang terminal

- Ia mungkin dimatikan di **Tetapan → Terminal**.
- Sesi pada mesin lain tidak mempunyai terminal. Buka pi-web pada mesin itu.
- Pada telefon, dan pada tablet dalam kedudukan potret, ia berada dalam menu sesi (**⋯**).

## Tab ketiga tidak dimuatkan

Melalui `http://127.0.0.1`, pelayar hanya membuka beberapa sambungan serentak, dan setiap tab menggunakan sebahagian daripadanya. Tutup satu tab, atau gunakan alamat HTTPS daripada Tailscale, yang tidak mempunyai had ini.

## pi-web tiada atau masih versi lama selepas pemasangan

pi memaparkan "Installed", tetapi pi-web tiada, atau masih versi lama selepas kemas kini. npm 12 tidak menjalankan pemasang sesuatu pakej sehingga anda meluluskannya. Mulakan pi dalam terminal dan taip:

```text
/pi-web install
```

Jika arahan itu tidak dikenali, pakej anda ialah beta.48 atau lebih lama. [Gunakan arahan-arahan ini sebagai ganti](install.md#with-npm-12)

## Kemas kini gagal dengan "this pi-web runs from"

pi-web hanya boleh mengemas kini program yang disertakan dengan pakej pi. Program anda dipasang dengan cara lain, contohnya dengan skrip untuk pemasangan tanpa pi. Kemas kininya dengan cara yang sama: [jalankan skrip itu sekali lagi](install.md#install-without-the-pi-package).

## Pemasangan gagal dengan ENOTEMPTY

npm meninggalkan folder daripada percubaan terdahulu. Buang folder itu dan pasang sekali lagi:

```bash
rm -rf ~/.pi/agent/npm/node_modules/@ygncode/.pi-web-*
pi install npm:@ygncode/pi-web@beta
```

## Masalah lain

Biar [AI menelitinya](llm-debug.md), tanya dalam [kumpulan Telegram](https://t.me/+NJvFOTTa0wNjNTc9), atau [buka isu](https://github.com/ygncode/pi-web/issues) dengan menyertakan versi anda (`/pi-web version`), sistem anda dan baris-baris daripada log. Log daripada beta.49 dan lebih lama boleh mengandungi mesej ralat yang ada kunci di dalamnya, jadi semak log itu dahulu.
