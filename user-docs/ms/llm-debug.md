# Biarkan AI membaiki pemasangan anda

Jika pi-web tidak berfungsi, pi atau ejen pengekodan lain pada komputer itu selalunya boleh mengenal pasti puncanya. Berikan mesej ini kepadanya:

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

Ia mestilah ejen yang boleh menjalankan arahan di sana, seperti pi sendiri. Laman web sembang hanya boleh meneka.

## Nota untuk ejen

Pengguna memasang pi-web dengan `pi install npm:@ygncode/pi-web@beta`. Ia menjalankan [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh), atau [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1) pada Windows, tetapi **bukan dengan npm 12**, lihat di bawah. Beritahu pengguna apa yang tidak kena dan apa yang anda mahu lakukan mengenainya, serta tunggu persetujuan mereka sebelum anda mengubah apa-apa. Jangan sekali-kali mencetak nilai `PI_WEB_TOKEN` atau pemboleh ubah lain dalam fail persekitaran.

**Apa yang ada pada pemasangan yang berfungsi**

- Program: `~/.pi/agent/bin/pi-web`, atau `/usr/local/bin/pi-web` untuk pemasangan tanpa pi. `pi-web -version` mencetak versinya.
- Fail keadaan semasa ia berjalan: `~/.pi/agent/pi-web/pi-web-state.json`, dengan port, ID proses dan alamat Tailscale.
- Jawapan pada `http://127.0.0.1:31415`. HTTP 401 tidak mengapa: ia bermaksud token telah ditetapkan.
- Folder `~/.pi/agent/sessions`. pi-web akan keluar dengan ralat sehinggalah pi menciptanya.
- Fail persekitaran `~/.config/pi-web/env`, dengan `PI_WEB_TOKEN` dan `PATH` yang mengandungi `pi`.

**Dengan npm 12, program tiada atau lama**

Semak `npm -v`. npm 12 tidak menjalankan pemasang pakej sehinggalah pengguna meluluskannya, walaupun pi memaparkan "Installed". Minta pengguna menaip `/pi-web install` dalam pi di terminal. Ia berfungsi mulai beta.49 dan seterusnya, tidak melakukan apa-apa dalam sesi pelayar, dan akan bertanya sebelum menggantikan program yang lebih lama.

Dengan pakej beta.48 atau lebih lama, arahan ini meluluskan versi tersebut dan menjalankan pemasangnya:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Arahan ini memulakan semula pi-web jika ia sedang berjalan. Untuk pemasangan dengan `pi install -l`, gunakan folder `.pi/npm` projek tersebut. Semua ini diuji pada Linux sahaja.

**Cara ia dimulakan**

| Sistem | Dimulakan oleh | Log |
|---|---|---|
| macOS | launchd, [com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | perkhidmatan pengguna systemd, [pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | Kunci registri Run, `~/.config/pi-web/pi-web-start.vbs` | Tiada |

**Semakan, mengikut urutan ini**

1. Adakah program itu ada, dan adakah ia versi pakej tersebut? Jika tidak, semak sama ada menggunakan npm 12.
2. Adakah proses sedang berjalan, dan apakah baris terakhir dalam log?
3. Adakah port itu milik pi-web, atau program lain?
4. Bolehkah perkhidmatan itu menemui `pi`? Bandingkan `PATH` dalam fail persekitaran dengan `command -v pi`.
5. Jika hanya peranti lain tidak dapat disambungkan: adakah `tailscale status` berfungsi, adakah `tailscale serve status` menyenaraikan port tersebut, dan adakah MagicDNS dan HTTPS didayakan di `https://login.tailscale.com/admin/dns`? Pada Linux, `tailscale serve` mungkin memerlukan `sudo tailscale set --operator=$USER`.
6. Jika model tiada: adakah kredensialnya merupakan pemboleh ubah yang hanya ada dalam fail shell sendiri? Jika ya, ia perlu dimasukkan ke dalam fail persekitaran juga.

Memulakan semula pi-web akan menghentikan semua pelaksanaan yang dimulakannya. Jika anda adalah salah satu daripadanya, minta pengguna memulakannya semula dengan `/pi-web restart`.

[Selesaikan masalah biasa](troubleshooting.md) mengandungi penyelesaiannya, dan [Pilihan, pemboleh ubah dan fail](configuration.md) menyenaraikan semua laluan.
