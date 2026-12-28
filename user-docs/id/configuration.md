# Opsi, variabel, dan berkas

Sebagian besar hal diatur di halaman Settings. Halaman ini berisi hal-hal yang diatur di luar halaman itu.

## Baris perintah

```bash
~/.pi/agent/bin/pi-web [options]
```

| Opsi | Default | Fungsinya |
|---|---|---|
| `-p PORT` | `31415` | Port yang didengarkan |
| `-host ADDRESS` | `127.0.0.1` | Alamat yang didengarkan. Alamat selain komputer ini memerlukan token |
| `-o` | | Membuka browser |
| `-headless` | | Tidak menyajikan halaman web, hanya yang dibutuhkan [pi-web lain](machines.md#turn-off-the-pages-of-a-machine) |
| `-insecure` | | Mengizinkan alamat lain tanpa token. **Berbahaya**, hanya untuk pengujian |
| `-version` | | Menampilkan versi |

Hanya satu pi-web yang bisa berjalan pada satu waktu. Dengan `-host`, pi-web tidak menyiapkan Tailscale.

### Mengganti port

Untuk pi-web yang berjalan saat login, port-nya ada di berkas yang menjalankannya.

**Linux:** jalankan `systemctl --user edit pi-web.service`, masukkan baris-baris ini, lalu simpan. Setelah itu ketik `/pi-web restart` di pi.

```ini
[Service]
ExecStart=
ExecStart=%h/.pi/agent/bin/pi-web -p 31500
```

**macOS:** ubah `31415` di `~/Library/LaunchAgents/com.pi-web.plist`, lalu ketik `/pi-web restart`. Instalasi baru akan mengembalikannya ke semula.

**Windows:** belum ada pengaturan untuk ini.

## Berkas environment

pi-web membaca `~/.config/pi-web/env` saat berjalan ketika login, lalu meneruskan variabelnya ke pi. Setiap baris berbentuk `NAME=value`, tanpa `export`:

```text
PI_WEB_TOKEN=your-token
PI_WEB_HEADLESS=1
CLAUDE_CODE_OAUTH_TOKEN=your-provider-token
```

Setelah ada perubahan, ketik `/pi-web restart` di pi. pi-web yang Anda jalankan secara manual di macOS atau Linux tidak membaca berkas ini. Variabelnya berasal dari terminal tempat Anda menjalankannya.

| Variabel | Fungsinya |
|---|---|
| `PI_WEB_TOKEN` | Token akses. Tanpa token ini, pi-web hanya melayani komputer ini |
| `PI_WEB_HEADLESS` | `1` sama dengan `-headless` |
| `PI_CODING_AGENT_DIR` | Tempat pi menyimpan datanya, jika bukan di `~/.pi/agent` |
| `PATH` | Tempat mencari `pi`, `git`, dan `gh`. Penginstal menyimpan nilai yang Anda miliki saat itu |

pi-web mencari sesi di folder `sessions` di dalam folder data pi. Jika Anda hanya memindahkan sesinya, dengan `PI_CODING_AGENT_SESSION_DIR` atau `--session-dir`, pi-web tidak akan menemukannya.

Untuk penginstal, `PI_WEB_INSTALL_DIR` menentukan folder tujuan program.

## Berkas

| Path | Isinya |
|---|---|
| `~/.pi/agent/sessions/` | Sesi Anda. pi yang menulisnya; pi-web menambahkan nama dan label |
| `~/.pi/agent/archives/` | Sesi yang diarsipkan |
| `~/.pi/agent/pi-web.sqlite` | Pengaturan, jadwal, catatan, anotasi, dan pesan dalam antrean |
| `~/.pi/agent/pi-web/themes/` | Tema Anda |
| `~/.pi/agent/pi-web/machines.json` | Mesin Anda yang lain beserta tokennya |
| `~/.pi/agent/pi-web/pi-web-state.json` | Port dan alamat pi-web yang sedang berjalan |
| `~/.pi/agent/bin/pi-web` | Programnya |
| `~/.config/pi-web/env` | Variabel di atas |

Untuk membuat cadangan, salin `~/.pi/agent` dan `~/.config/pi-web`. Keduanya berisi token dan data login Anda, jadi simpan salinannya di tempat yang aman.

## Batasan

| Apa | Batas |
|---|---|
| Satu gambar | 10 MB |
| Satu pesan beserta gambarnya | 32 MB |
| Gambar yang menunggu dalam antrean sebuah sesi | Sekitar 48 MB |
| Proses pi yang menganggur pada sebuah sesi | Berakhir setelah 10 menit, dan berjalan lagi saat ada pesan berikutnya |
