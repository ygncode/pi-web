# Biarkan AI memperbaiki instalasi Anda

Kalau pi-web tidak berfungsi, pi atau agen coding lain di komputer tersebut sering kali bisa mencari tahu penyebabnya. Kirimkan pesan ini kepadanya:

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

Agennya harus bisa menjalankan perintah di komputer itu, misalnya pi sendiri. Situs chat hanya bisa menebak-nebak.

## Catatan untuk agen

Pengguna memasang pi-web dengan `pi install npm:@ygncode/pi-web@beta`. Perintah itu menjalankan [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh), atau [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1) di Windows. Beri tahu pengguna apa masalahnya dan apa yang ingin Anda lakukan, lalu tunggu persetujuannya sebelum mengubah apa pun. Jangan pernah menampilkan nilai `PI_WEB_TOKEN` atau variabel lain di berkas environment.

**Yang ada pada instalasi yang berfungsi**

- Programnya: `~/.pi/agent/bin/pi-web`, atau `/usr/local/bin/pi-web` untuk instalasi tanpa pi. `pi-web -version` menampilkan versinya.
- Berkas status selama program berjalan: `~/.pi/agent/pi-web/pi-web-state.json`, berisi port, ID proses, dan alamat Tailscale.
- Respons di `http://127.0.0.1:31415`. HTTP 401 tidak masalah: artinya token sudah diatur.
- Folder `~/.pi/agent/sessions`. pi-web berhenti dengan error selama pi belum membuat folder itu.
- Berkas environment `~/.config/pi-web/env`, berisi `PI_WEB_TOKEN` dan `PATH` yang memuat `pi`.

**Cara pi-web dijalankan**

| Sistem | Dijalankan oleh | Log |
|---|---|---|
| macOS | launchd, [com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | layanan pengguna systemd, [pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | Run key, `~/.config/pi-web/pi-web-start.vbs` | Tidak ada |

**Pemeriksaan, sesuai urutan ini**

1. Apakah prosesnya berjalan, dan apa isi baris-baris terakhir log?
2. Apakah port tersebut dipakai pi-web, atau program lain?
3. Apakah layanannya bisa menemukan `pi`? Bandingkan `PATH` di berkas environment dengan `command -v pi`.
4. Kalau hanya perangkat lain yang tidak bisa terhubung: apakah `tailscale status` berfungsi, apakah `tailscale serve status` mencantumkan port tersebut, dan apakah MagicDNS dan HTTPS sudah diaktifkan di `https://login.tailscale.com/admin/dns`? Di Linux, `tailscale serve` bisa memerlukan `sudo tailscale set --operator=$USER`.
5. Kalau ada model yang tidak muncul: apakah login-nya berupa variabel yang hanya ada di berkas milik shell? Kalau begitu, variabel itu juga harus ada di berkas environment.

Memulai ulang pi-web akan menghentikan run yang dijalankannya. Kalau Anda adalah salah satunya, minta pengguna untuk memulai ulang dengan `/pi-web restart`.

[Perbaiki masalah umum](troubleshooting.md) berisi solusinya, dan [Opsi, variabel, dan berkas](configuration.md) memuat semua path.
