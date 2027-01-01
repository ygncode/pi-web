# Biarkan AI membaiki pemasangan anda

Jika pi-web tidak berfungsi, pi atau ejen pengekodan lain pada komputer itu selalunya boleh mencari puncanya. Berikan mesej ini kepadanya:

```text
pi-web does not work on this computer. Read https://ygncode.github.io/pi-web/llm-debug.md
and find out why. Ask me before you change anything.
```

Ia mesti ejen yang boleh menjalankan arahan di situ, contohnya pi sendiri. Laman web sembang hanya boleh meneka.

## Nota untuk ejen

Pengguna memasang pi-web dengan `pi install npm:@ygncode/pi-web@beta`. Arahan itu menjalankan [install.sh](https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh), atau [install.ps1](https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1) pada Windows, tetapi **tidak dengan npm 12**, lihat di bawah. Beritahu pengguna apa masalahnya dan apa yang anda mahu buat, dan tunggu persetujuan mereka sebelum anda mengubah apa-apa. Jangan sekali-kali paparkan nilai `PI_WEB_TOKEN` atau pemboleh ubah lain dalam fail persekitaran.

**Apa yang ada pada pemasangan yang berfungsi**

- Program: `~/.pi/agent/bin/pi-web`, atau `/usr/local/bin/pi-web` jika skrip pemasangan meletakkannya di situ sebelum Januari 2027. `pi-web -version` memaparkan versinya.
- Fail keadaan semasa ia berjalan: `~/.pi/agent/pi-web/pi-web-state.json`, dengan port, ID proses dan alamat Tailscale.
- Jawapan pada `http://127.0.0.1:31415`. HTTP 401 tidak mengapa: maksudnya token telah ditetapkan. HTTP 403 dengan "runs without a token" pada alamat Tailscale bermaksud `PI_WEB_TOKEN` tiada.
- Folder `~/.pi/agent/sessions`. Mulai beta.60, pi-web menciptanya jika ia tiada; versi lebih lama keluar dengan ralat sehingga pi menciptanya. Jika `PI_CODING_AGENT_DIR` ditetapkan, folder itu mesti wujud: pi-web tidak menciptanya dan keluar dengan ralat yang menyebut nama folder itu.
- Fail persekitaran `~/.config/pi-web/env`, dengan `PI_WEB_TOKEN` dan `PATH` yang mengandungi `pi`.

**Dengan npm 12, program tiada atau lama**

Semak `npm -v`. npm 12 tidak menjalankan pemasang sesuatu pakej sehingga pengguna meluluskannya, walaupun pi menyatakan "Installed". Minta pengguna menaip `/pi-web install` dalam pi di terminal. Arahan ini berfungsi mulai beta.49, tidak melakukan apa-apa dalam sesi pelayar, dan bertanya dahulu sebelum menggantikan program yang lebih lama.

Dengan pakej beta.48 atau lebih lama, arahan berikut meluluskan versi itu dan menjalankan pemasangnya:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

Arahan ini memulakan semula pi-web jika ia sedang berjalan. Untuk pemasangan dengan `pi install -l`, gunakan folder `.pi/npm` projek itu. Semua ini hanya diuji pada Linux.

**Cara ia dimulakan**

| Sistem | Dimulakan oleh | Log |
|---|---|---|
| macOS | launchd, [com.pi-web.plist](https://raw.githubusercontent.com/ygncode/pi-web/main/init/com.pi-web.plist) | `/tmp/pi-web.error.log` |
| Linux | perkhidmatan pengguna systemd, [pi-web.service](https://raw.githubusercontent.com/ygncode/pi-web/main/init/pi-web.service) | `journalctl --user -u pi-web.service` |
| Windows | Kunci registri Run, `~/.config/pi-web/pi-web-start.vbs` | Tiada |

**Semakan, mengikut turutan ini**

1. Adakah program itu ada, dan adakah versinya sama dengan versi pakej? Jika tidak, semak sama ada npm 12 digunakan.
2. Adakah proses itu sedang berjalan, dan apakah baris-baris terakhir dalam log?
3. Adakah port itu milik pi-web, atau milik program lain?
4. Bolehkah perkhidmatan itu mencari `pi`? Bandingkan `PATH` dalam fail persekitaran dengan `command -v pi`.
5. Jika hanya peranti lain tidak boleh menyambung: adakah `tailscale status` berfungsi, adakah `tailscale serve status` menyenaraikan port itu, dan adakah MagicDNS serta HTTPS dihidupkan di `https://login.tailscale.com/admin/dns`? Pada Linux, `tailscale serve` mungkin memerlukan `sudo tailscale set --operator=$USER`.
6. Jika ada model yang tiada: adakah kelayakan log masuknya disimpan dalam pemboleh ubah yang hanya terdapat dalam fail shell sendiri? Jika ya, pemboleh ubah itu mesti ada dalam fail persekitaran juga.

Memulakan semula pi-web akan menghentikan pelaksanaan yang dimulakannya. Jika anda salah satu daripadanya, beritahu pengguna supaya memulakannya semula dengan `/pi-web restart`.

[Baiki masalah biasa](troubleshooting.md) mengandungi penyelesaiannya, dan [Pilihan, pemboleh ubah dan fail](configuration.md) mengandungi semua laluan fail.
