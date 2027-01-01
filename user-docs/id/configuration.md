# Opsi, variabel, dan file

Sebagian besar hal diatur di halaman Settings. Halaman ini mencantumkan hal yang diatur di luar halaman tersebut.

## Baris perintah

```bash
~/.pi/agent/bin/pi-web [options]
```

| Opsi | Bawaan | Fungsinya |
|---|---|---|
| `-p PORT` | `31415` | Port yang dipakai untuk mendengarkan |
| `-host ADDRESS` | `127.0.0.1` | Alamat yang dipakai untuk mendengarkan. Alamat selain komputer ini memerlukan token |
| `-o` | | Membuka browser |
| `-headless` | | Tidak menyajikan halaman web, hanya yang dibutuhkan [pi-web lain](machines.md#turn-off-the-pages-of-a-machine) |
| `-insecure` | | Mengizinkan alamat lain tanpa token. **Berbahaya**, hanya untuk pengujian. Hanya berfungsi dengan alamat IP dan [nama komputer ini](remote-access.md#your-local-network) |
| `-version` | | Menampilkan versi |

Hanya satu pi-web yang berjalan pada satu waktu. Dengan `-host`, pi-web tidak menyiapkan Tailscale.

[Pratinjau](preview.md) memakai port 31420 sampai 31519. Jika pi-web memakai port lain, port pratinjau dimulai 5 angka di atasnya.

### Mengganti port

pi-web yang berjalan saat login menyimpan port-nya di file yang menjalankannya.

**Linux:** jalankan `systemctl --user edit pi-web.service`, masukkan baris berikut, lalu simpan. Setelah itu ketik `/pi-web restart` di pi.

```ini
[Service]
ExecStart=
ExecStart=%h/.pi/agent/bin/pi-web -p 31500
```

**macOS:** ubah `31415` di `~/Library/LaunchAgents/com.pi-web.plist`, lalu ketik `/pi-web restart`. Instalasi baru akan mengembalikannya seperti semula.

**Windows:** belum ada pengaturan untuk ini.

## File environment

pi-web membaca `~/.config/pi-web/env` saat berjalan ketika login, lalu meneruskan variabelnya ke pi. [Terminal](browser-terminal.md) juga menerimanya, kecuali token. Setiap baris berbentuk `NAME=value`, tanpa `export`:

```text
PI_WEB_TOKEN=your-token
PI_WEB_HEADLESS=1
CLAUDE_CODE_OAUTH_TOKEN=your-provider-token
```

Setelah ada perubahan, ketik `/pi-web restart` di pi. pi-web yang Anda jalankan secara manual di macOS atau Linux tidak membaca file ini. Variabelnya berasal dari terminal tempat Anda menjalankannya.

| Variabel | Fungsinya |
|---|---|
| `PI_WEB_TOKEN` | Token akses. Tanpanya pi-web hanya menjawab di komputer ini, dan menolak apa pun yang datang lewat Tailscale atau proxy |
| `PI_WEB_HEADLESS` | `1` sama dengan `-headless` |
| `PI_CODING_AGENT_DIR` | Tempat pi menyimpan datanya, jika tidak di `~/.pi/agent` |
| `PATH` | Tempat mencari `pi`, `git`, `gh`, dan program yang dibutuhkan ekstensi pi. Installer menyimpan `PATH` yang Anda punya saat itu. Mulai beta.64, pi-web juga mencari di `~/.local/bin`, dan di Windows di `%APPDATA%\npm` |

pi-web mencari sesi di folder `sessions` di dalam folder data pi. Jika Anda hanya memindahkan sesi, dengan `PI_CODING_AGENT_SESSION_DIR` atau `--session-dir`, pi-web tidak akan menemukannya.

Untuk installer, `PI_WEB_INSTALL_DIR` menentukan folder tujuan program.

## File

| Path | Isinya |
|---|---|
| `~/.pi/agent/sessions/` | Sesi Anda. pi yang menulisnya; pi-web menambahkan nama dan label |
| `~/.pi/agent/archives/` | Sesi yang diarsipkan |
| `~/.pi/agent/pi-web.sqlite` | Pengaturan, jadwal, catatan, anotasi, dan pesan dalam antrean |
| `~/.pi/agent/pi-web/themes/` | Tema Anda |
| `~/.pi/agent/pi-web/machines.json` | Mesin Anda yang lain beserta tokennya |
| `~/.pi/agent/pi-web/session-key` | Kunci yang menjaga browser Anda tetap masuk. Tanpanya, semua browser harus masuk lagi |
| `~/.pi/agent/pi-web/remote.json` | Kunci untuk [situs web piremotecontrol](remote-access.md#the-piremotecontrol-website), jika Anda sudah menghubungkan komputer ini. Rahasiakan |
| `~/.pi/agent/pi-web/previews.json` | [Pratinjau](preview.md) Anda |
| `~/.pi/agent/pi-web/pi-web-state.json` | Port dan alamat pi-web yang sedang berjalan |
| `~/.pi/agent/bin/pi-web` | Programnya |
| `~/.config/pi-web/env` | Variabel di atas |

Untuk cadangan, salin `~/.pi/agent` dan `~/.config/pi-web`. Keduanya berisi token dan kredensial login Anda, jadi simpan salinannya dengan aman.

## Batasan

| Apa | Batas |
|---|---|
| Satu gambar | 10 MB |
| Satu pesan beserta gambarnya | 32 MB |
| Gambar yang menunggu di antrean sebuah sesi | Sekitar 48 MB |
| Pesan belum terkirim yang disimpan di browser | 50 yang terbaru, paling lama 30 hari |
| Terminal yang terbuka sekaligus | 8 |
| Satu file di [tab File](follow-work.md#look-through-the-files-of-a-project) | 1 MB teks |
| Satu permintaan untuk [menjelaskan diff](review-changes.md#ask-for-an-explanation) | Sekitar 24 KB |
| Proses pi yang menganggur pada sebuah sesi | Berakhir setelah 10 menit, dan berjalan lagi saat ada pesan berikutnya |
