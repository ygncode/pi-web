# Biarkan AI memperbaiki instalasi Anda

Jika pi-web tidak berfungsi, pi atau agen coding lain di komputer tersebut sering kali dapat menemukan penyebabnya. Berikan pesan ini:

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

Agen tersebut harus bisa menjalankan perintah di komputer itu, seperti pi sendiri. Situs web obrolan hanya bisa menebak.

## Catatan untuk agen

Pengguna menginstal pi-web dengan `pi install npm:@ygncode/pi-web@beta`. Perintah itu menjalankan [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh), atau [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1) di Windows, tetapi **tidak dengan npm 12**, lihat di bawah. Beri tahu pengguna apa yang salah dan apa yang ingin Anda lakukan, lalu tunggu persetujuan mereka sebelum mengubah apa pun. Jangan pernah mencetak nilai `PI_WEB_TOKEN` atau variabel lain di file environment.

**Apa yang dimiliki instalasi yang berfungsi**

- Program: `~/.pi/agent/bin/pi-web`, atau `/usr/local/bin/pi-web` untuk instalasi tanpa pi. `pi-web -version` mencetak versinya.
- File status saat berjalan: `~/.pi/agent/pi-web/pi-web-state.json`, berisi port, ID proses, dan alamat Tailscale.
- Respons di `http://127.0.0.1:31415`. HTTP 401 tidak masalah: itu berarti token telah diatur.
- Folder `~/.pi/agent/sessions`. pi-web akan keluar dengan galat sampai pi membuatnya.
- File environment `~/.config/pi-web/env`, dengan `PI_WEB_TOKEN` dan `PATH` yang memuat `pi`.

**Dengan npm 12, program hilang atau versi lama**

Periksa `npm -v`. npm 12 tidak menjalankan pemasang paket sampai pengguna menyetujuinya, meskipun pi mengatakan "Installed". Minta pengguna mengetik `/pi-web install` di pi melalui terminal. Ini berfungsi mulai dari beta.49 ke atas, tidak melakukan apa pun di sesi browser, dan akan bertanya sebelum mengganti program versi lama.

Untuk paket beta.48 atau yang lebih lama, perintah berikut menyetujui versi tersebut dan menjalankan pemasangnya:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Perintah tersebut akan memulai ulang pi-web jika sedang berjalan. Untuk instalasi dengan `pi install -l`, gunakan folder `.pi/npm` proyek. Semua ini hanya diuji di Linux.

**Cara menjalankannya**

| Sistem | Dijalankan oleh | Log |
|---|---|---|
| macOS | launchd, [com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | layanan pengguna systemd, [pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | Kunci registri Run, `~/.config/pi-web/pi-web-start.vbs` | Tidak ada |

**Pemeriksaan, sesuai urutan ini**

1. Apakah programnya ada, dan apakah versinya sesuai dengan paket? Jika tidak, periksa npm 12.
2. Apakah prosesnya sedang berjalan, dan apa isi baris-baris terakhir log?
3. Apakah port tersebut milik pi-web, atau milik program lain?
4. Apakah layanan dapat menemukan `pi`? Bandingkan `PATH` di file environment dengan `command -v pi`.
5. Jika hanya perangkat lain yang tidak dapat terhubung: apakah `tailscale status` berfungsi, apakah `tailscale serve status` mencantumkan port tersebut, dan apakah MagicDNS serta HTTPS diaktifkan di `https://login.tailscale.com/admin/dns`? Di Linux, `tailscale serve` mungkin memerlukan `sudo tailscale set --operator=$USER`.
6. Jika ada model yang hilang: apakah kredensialnya berupa variabel yang hanya ada di file shell? Jika ya, variabel itu juga harus ada di file environment.

Memulai ulang pi-web akan menghentikan eksekusi yang dimulainya. Jika Anda adalah salah satunya, minta pengguna untuk memulainya ulang dengan `/pi-web restart` saja.

[Memperbaiki masalah umum](troubleshooting.md) berisi solusinya, dan [Opsi, variabel, dan file](configuration.md) berisi semua path.
