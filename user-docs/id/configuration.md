# Opsi, variabel, dan file

Sebagian besar hal diatur di halaman Settings. Halaman ini memuat hal-hal yang diatur di luar halaman tersebut.

## Baris perintah

```bash
~/.pi/agent/bin/pi-web [options]
```

| Opsi | Bawaan | Fungsinya |
|---|---|---|
| `-p PORT` | `31415` | Port yang didengarkan |
| `-host ADDRESS` | `127.0.0.1` | Alamat yang didengarkan. Alamat apa pun selain komputer ini memerlukan token |
| `-o` | | Membuka browser |
| `-headless` | | Tidak menyajikan halaman web, hanya yang dibutuhkan [pi-web lain](machines.md#turn-off-the-pages-of-a-machine) |
| `-insecure` | | Mengizinkan alamat lain tanpa token. **Berbahaya**, hanya untuk pengujian |
| `-version` | | Menampilkan versi |

Hanya satu pi-web yang bisa berjalan dalam satu waktu. Dengan `-host`, pi-web tidak menyiapkan Tailscale.

### Mengubah port

Port untuk pi-web yang berjalan saat login tercantum di file yang menjalankannya.

**Linux:** jalankan `systemctl --user edit pi-web.service`, masukkan baris-baris berikut, lalu simpan. Setelah itu ketik `/pi-web restart` di pi.

```ini
[Service]
ExecStart=
ExecStart=%h/.pi/agent/bin/pi-web -p 31500
```

**macOS:** ubah `31415` di `~/Library/LaunchAgents/com.pi-web.plist`, lalu ketik `/pi-web restart`. Instalasi baru akan mengembalikannya seperti semula.

**Windows:** belum ada pengaturan untuk ini.

## File environment

pi-web membaca `~/.config/pi-web/env` saat berjalan ketika login, dan meneruskan variabelnya ke pi. Setiap baris berbentuk `NAME=value`, tanpa `export`:

```text
PI_WEB_TOKEN=your-token
PI_WEB_HEADLESS=1
CLAUDE_CODE_OAUTH_TOKEN=your-provider-token
```

Setelah mengubahnya, ketik `/pi-web restart` di pi. pi-web yang Anda jalankan secara manual di macOS atau Linux tidak membaca file ini. Ia memakai variabel dari terminal tempat Anda menjalankannya.

| Variabel | Fungsinya |
|---|---|
| `PI_WEB_TOKEN` | Token akses. Tanpanya, pi-web hanya merespons di komputer ini |
| `PI_WEB_HEADLESS` | `1` sama dengan `-headless` |
| `PI_CODING_AGENT_DIR` | Tempat pi menyimpan datanya, jika bukan di `~/.pi/agent` |
| `PATH` | Tempat mencari `pi`, `git`, dan `gh`. Installer menyimpan nilai yang Anda miliki saat itu |

pi-web mencari sesi di folder `sessions` di dalam folder data pi. Jika Anda hanya memindahkan sesinya, dengan `PI_CODING_AGENT_SESSION_DIR` atau `--session-dir`, pi-web tidak akan menemukannya.

Untuk installer, `PI_WEB_INSTALL_DIR` menentukan folder tujuan program.

## File

| Path | Isinya |
|---|---|
| `~/.pi/agent/sessions/` | Sesi Anda. pi yang menulisnya; pi-web menambahkan nama dan label |
| `~/.pi/agent/archives/` | Sesi yang diarsipkan |
| `~/.pi/agent/pi-web.sqlite` | Pengaturan, jadwal, catatan, anotasi, dan pesan dalam antrean |
| `~/.pi/agent/pi-web/themes/` | Tema Anda |
| `~/.pi/agent/pi-web/machines.json` | Mesin Anda yang lain beserta tokennya |
| `~/.pi/agent/pi-web/pi-web-state.json` | Port dan alamat pi-web yang sedang berjalan |
| `~/.pi/agent/bin/pi-web` | Programnya |
| `~/.config/pi-web/env` | Variabel-variabel di atas |

Untuk cadangan, salin `~/.pi/agent` dan `~/.config/pi-web`. Keduanya berisi token dan data login Anda, jadi simpan salinannya dengan aman.

## Batasan

| Apa | Batas |
|---|---|
| Satu gambar | 10 MB |
| Satu pesan beserta gambarnya | 32 MB |
| Gambar yang menunggu dalam antrean sebuah sesi | Sekitar 48 MB |
| Proses pi yang menganggur untuk sebuah sesi | Berakhir setelah 10 menit, dan dimulai lagi saat ada pesan berikutnya |
