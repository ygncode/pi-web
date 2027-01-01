# Biarkan AI memperbaiki instalasi Anda

Jika pi-web tidak berfungsi, pi atau agen coding lain di komputer tersebut sering kali bisa mencari tahu penyebabnya. Berikan pesan ini:

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

Agennya harus bisa menjalankan perintah di komputer itu, misalnya pi sendiri. Situs web chat hanya bisa menebak.

## Catatan untuk agen

Pengguna memasang pi-web dengan `pi install npm:@ygncode/pi-web@beta`. Perintah itu menjalankan [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh), atau [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1) di Windows, tetapi **tidak dengan npm 12**, lihat di bawah. Beri tahu pengguna apa yang salah dan apa yang ingin Anda lakukan, lalu tunggu persetujuannya sebelum Anda mengubah apa pun. Jangan pernah mencetak nilai `PI_WEB_TOKEN` atau variabel lain di file environment.

**Yang ada pada instalasi yang berfungsi**

- Programnya: `~/.pi/agent/bin/pi-web`, atau `/usr/local/bin/pi-web` jika skrip instalasi menaruhnya di sana sebelum Januari 2027. `pi-web -version` mencetak versinya.
- File status selama pi-web berjalan: `~/.pi/agent/pi-web/pi-web-state.json`, berisi port, ID proses, dan alamat Tailscale.
- Respons di `http://127.0.0.1:31415`. HTTP 401 tidak masalah: artinya token sudah diatur. HTTP 403 dengan "runs without a token" pada alamat Tailscale berarti `PI_WEB_TOKEN` tidak ada.
- Folder `~/.pi/agent/sessions`. Mulai beta.60, pi-web membuatnya jika belum ada; versi yang lebih lama keluar dengan error sampai pi membuatnya. Jika `PI_CODING_AGENT_DIR` diatur, folder tersebut harus sudah ada: pi-web tidak membuatnya dan keluar dengan error yang menyebutkan nama folder itu.
- File environment `~/.config/pi-web/env`, berisi `PI_WEB_TOKEN` dan `PATH` yang memuat `pi`.

**Dengan npm 12, programnya tidak ada atau versinya lama**

Periksa `npm -v`. npm 12 tidak menjalankan installer sebuah paket sampai pengguna menyetujuinya, walaupun pi mengatakan "Installed". Minta pengguna mengetik `/pi-web install` di pi di terminal. Perintah ini berfungsi mulai beta.49, tidak melakukan apa pun di sesi browser, dan bertanya dulu sebelum mengganti program yang lebih lama.

Untuk paket beta.48 atau yang lebih lama, perintah berikut menyetujui versi tersebut dan menjalankan installernya:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Perintah tersebut me-restart pi-web jika sedang berjalan. Untuk instalasi dengan `pi install -l`, gunakan folder `.pi/npm` milik proyek. Semua ini hanya diuji di Linux.

**Cara pi-web dijalankan**

| Sistem | Dijalankan oleh | Log |
|---|---|---|
| macOS | launchd, [com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | layanan pengguna systemd, [pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | registry key Run, `~/.config/pi-web/pi-web-start.vbs` | Tidak ada |

**Pemeriksaan, dengan urutan ini**

1. Apakah programnya ada, dan apakah versinya sama dengan versi paket? Jika tidak, periksa apakah ini karena npm 12.
2. Apakah prosesnya berjalan, dan apa isi baris-baris terakhir log?
3. Apakah port tersebut dipakai pi-web, atau program lain?
4. Bisakah layanannya menemukan `pi`? Bandingkan `PATH` di file environment dengan `command -v pi`.
5. Jika hanya perangkat lain yang tidak bisa terhubung: apakah `tailscale status` berfungsi, apakah `tailscale serve status` menampilkan port tersebut, dan apakah MagicDNS dan HTTPS sudah diaktifkan di `https://login.tailscale.com/admin/dns`? Di Linux, `tailscale serve` bisa memerlukan `sudo tailscale set --operator=$USER`.
6. Jika ada model yang tidak muncul: apakah kredensialnya berupa variabel yang hanya ada di file milik shell? Jika ya, variabel itu harus ada di file environment juga.

Restart pi-web akan menghentikan eksekusi yang dimulainya. Jika Anda berjalan dalam salah satu eksekusi tersebut, minta pengguna me-restart pi-web dengan `/pi-web restart`.

[Memperbaiki masalah umum](troubleshooting.md) berisi solusinya, dan [Opsi, variabel, dan file](configuration.md) berisi semua path.
