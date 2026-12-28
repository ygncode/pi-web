# Biarkan AI membaiki pemasangan anda

Jika pi-web tidak berfungsi, pi atau ejen pengekodan lain pada komputer itu selalunya boleh mencari puncanya. Berikan mesej ini kepadanya:

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

Ia mestilah ejen yang boleh menjalankan arahan di komputer itu, seperti pi sendiri. Laman web sembang hanya boleh meneka.

## Nota untuk ejen

Pengguna memasang pi-web dengan `pi install npm:@ygncode/pi-web@beta`. Arahan itu menjalankan [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh), atau [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1) pada Windows. Beritahu pengguna apa masalahnya dan apa yang anda mahu lakukan untuk mengatasinya, dan tunggu persetujuan mereka sebelum anda mengubah apa-apa. Jangan sekali-kali paparkan nilai `PI_WEB_TOKEN` atau pemboleh ubah lain dalam fail persekitaran.

**Apa yang ada pada pemasangan yang berfungsi**

- Programnya: `~/.pi/agent/bin/pi-web`, atau `/usr/local/bin/pi-web` untuk pemasangan tanpa pi. `pi-web -version` memaparkan versinya.
- Fail keadaan semasa ia berjalan: `~/.pi/agent/pi-web/pi-web-state.json`, dengan port, ID proses dan alamat Tailscale.
- Jawapan pada `http://127.0.0.1:31415`. HTTP 401 tidak mengapa: maksudnya token sudah ditetapkan.
- Folder `~/.pi/agent/sessions`. pi-web akan keluar dengan ralat selagi pi belum menciptanya.
- Fail persekitaran `~/.config/pi-web/env`, dengan `PI_WEB_TOKEN` dan `PATH` yang mengandungi `pi`.

**Cara ia dimulakan**

| Sistem | Dimulakan oleh | Log |
|---|---|---|
| macOS | launchd, [com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | perkhidmatan pengguna systemd, [pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | kekunci Run, `~/.config/pi-web/pi-web-start.vbs` | Tiada |

**Semakan, mengikut urutan ini**

1. Adakah prosesnya sedang berjalan, dan apakah baris-baris terakhir dalam log?
2. Adakah port itu digunakan oleh pi-web, atau oleh program lain?
3. Bolehkah perkhidmatan itu mencari `pi`? Bandingkan `PATH` dalam fail persekitaran dengan `command -v pi`.
4. Jika hanya peranti lain tidak dapat menyambung: adakah `tailscale status` berfungsi, adakah `tailscale serve status` menyenaraikan port itu, dan adakah MagicDNS dan HTTPS didayakan di `https://login.tailscale.com/admin/dns`? Pada Linux, `tailscale serve` mungkin memerlukan `sudo tailscale set --operator=$USER`.
5. Jika ada model yang tiada: adakah log masuknya menggunakan pemboleh ubah yang hanya terdapat dalam fail shell sendiri? Jika ya, pemboleh ubah itu mesti ada dalam fail persekitaran juga.

Memulakan semula pi-web akan menghentikan larian yang dimulakannya. Jika anda salah satu daripadanya, suruh pengguna memulakannya semula dengan `/pi-web restart`.

[Selesaikan masalah biasa](troubleshooting.md) mengandungi penyelesaiannya, dan [Pilihan, pemboleh ubah dan fail](configuration.md) mengandungi semua laluan fail.
