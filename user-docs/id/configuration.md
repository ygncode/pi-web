# Opsi, variabel, dan file

Sebagian besar hal diatur di halaman Settings. Halaman ini memuat apa saja yang diatur di luar halaman tersebut.

## Baris perintah

```bash
~/.pi/agent/bin/pi-web [options]
```

| Opsi | Default | Fungsinya |
|---|---|---|
| `-p PORT` | `31415` | Port yang dipakai untuk menerima koneksi |
| `-host ADDRESS` | `127.0.0.1` | Alamat yang dipakai untuk menerima koneksi. Alamat apa pun selain komputer ini memerlukan token |
| `-o` | | Membuka browser |
| `-headless` | | Tidak menyajikan halaman web, hanya yang dibutuhkan [pi-web lain](machines.md#turn-off-the-pages-of-a-machine) |
| `-insecure` | | Mengizinkan alamat lain tanpa token. **Berbahaya**, hanya untuk pengujian. Hanya berfungsi dengan alamat IP dan [nama komputer ini](remote-access.md#your-local-network) |
| `-version` | | Menampilkan versi |

Hanya satu pi-web yang bisa berjalan pada satu waktu. Dengan `-host`, pi-web tidak menyiapkan Tailscale.

[Pratinjau](preview.md) memakai port 31420 sampai 31519. Jika pi-web memakai port lain, port pratinjau dimulai 5 angka di atasnya.

### Mengganti port

Port untuk pi-web yang dimulai saat login tercantum di file yang memulainya.

**Linux:** jalankan `systemctl --user edit pi-web.service`, masukkan baris-baris ini, lalu simpan. Setelah itu, ketik `/pi-web restart` di pi.

```ini
[Service]
ExecStart=
ExecStart=%h/.pi/agent/bin/pi-web -p 31500
```

**macOS:** ubah `31415` di `~/Library/LaunchAgents/com.pi-web.plist`, lalu ketik `/pi-web restart`. Instalasi baru akan mengembalikannya ke nilai semula.

**Windows:** belum ada pengaturan untuk ini.

## File environment

pi-web membaca `~/.config/pi-web/env` saat dimulai ketika login, lalu meneruskan variabelnya ke pi. [Terminal](browser-terminal.md) juga menerimanya, kecuali token. Setiap baris berbentuk `NAME=value`, tanpa `export`:

```text
PI_WEB_TOKEN=your-token
PI_WEB_HEADLESS=1
CLAUDE_CODE_OAUTH_TOKEN=your-provider-token
```

Setelah melakukan perubahan, ketik `/pi-web restart` di pi. pi-web yang Anda mulai secara manual di macOS atau Linux tidak membaca file ini. Variabelnya berasal dari terminal tempat Anda memulainya.

| Variabel | Fungsinya |
|---|---|
| `PI_WEB_TOKEN` | Token akses. Tanpa token ini, pi-web hanya merespons di komputer ini dan menolak apa pun yang masuk lewat Tailscale atau proxy |
| `PI_WEB_HEADLESS` | `1` sama dengan `-headless` |
| `PI_CODING_AGENT_DIR` | Tempat pi menyimpan datanya, jika bukan di `~/.pi/agent` |
| `PATH` | Tempat menemukan `pi`, `git`, dan `gh`. Penginstal menyimpan nilai yang Anda pakai saat itu |

pi-web mencari sesi di folder `sessions` dalam folder data pi. Jika Anda hanya memindahkan sesi, dengan `PI_CODING_AGENT_SESSION_DIR` atau `--session-dir`, pi-web tidak akan menemukannya.

Untuk penginstal, `PI_WEB_INSTALL_DIR` menentukan folder tempat program dipasang.

## File

| Path | Isinya |
|---|---|
| `~/.pi/agent/sessions/` | Sesi Anda. pi yang menulisnya; pi-web menambahkan nama dan label |
| `~/.pi/agent/archives/` | Sesi yang diarsipkan |
| `~/.pi/agent/pi-web.sqlite` | Pengaturan, jadwal, catatan, anotasi, dan pesan dalam antrean |
| `~/.pi/agent/pi-web/themes/` | Tema Anda |
| `~/.pi/agent/pi-web/machines.json` | Mesin Anda yang lain beserta tokennya |
| `~/.pi/agent/pi-web/session-key` | Kunci yang membuat browser Anda tetap login. Tanpa kunci ini, semua browser harus login lagi |
| `~/.pi/agent/pi-web/remote.json` | Kunci untuk [situs web piremotecontrol](remote-access.md#the-piremotecontrol-website), jika Anda menghubungkan komputer ini. Jaga kerahasiaannya |
| `~/.pi/agent/pi-web/previews.json` | [Pratinjau](preview.md) Anda |
| `~/.pi/agent/pi-web/pi-web-state.json` | Port dan alamat pi-web yang sedang berjalan |
| `~/.pi/agent/bin/pi-web` | Programnya |
| `~/.config/pi-web/env` | Variabel-variabel di atas |

Untuk membuat cadangan, salin `~/.pi/agent` dan `~/.config/pi-web`. Keduanya berisi token dan kredensial login Anda, jadi simpan salinannya di tempat yang aman.

## Batasan

| Apa | Batas |
|---|---|
| Satu gambar | 10 MB |
| Satu pesan beserta gambarnya | 32 MB |
| Gambar yang menunggu dalam antrean sebuah sesi | Sekitar 48 MB |
| Pesan belum terkirim yang disimpan di browser | 50 pesan terbaru, hingga 30 hari |
| Terminal yang terbuka bersamaan | 8 |
| Satu file di [tab File](follow-work.md#look-through-the-files-of-a-project) | 1 MB teks |
| Satu permintaan untuk [menjelaskan diff](review-changes.md#ask-for-an-explanation) | Sekitar 24 KB |
| Proses pi yang menganggur dalam sebuah sesi | Berakhir setelah 10 menit, dan dimulai lagi saat ada pesan berikutnya |
