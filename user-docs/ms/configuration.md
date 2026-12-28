# Pilihan, pemboleh ubah dan fail

Kebanyakan perkara ditetapkan di halaman Settings. Halaman ini menyenaraikan perkara yang ditetapkan di luar halaman itu.

## Baris perintah

```bash
~/.pi/agent/bin/pi-web [options]
```

| Pilihan | Lalai | Fungsinya |
|---|---|---|
| `-p PORT` | `31415` | Port untuk didengari |
| `-host ADDRESS` | `127.0.0.1` | Alamat untuk didengari. Apa-apa selain komputer ini memerlukan Token |
| `-o` | | Membuka pelayar |
| `-headless` | | Tidak menyediakan halaman web, hanya apa yang diperlukan oleh [pi-web lain](machines.md#turn-off-the-pages-of-a-machine) |
| `-insecure` | | Membenarkan alamat lain tanpa Token. **Berbahaya**, untuk ujian sahaja |
| `-version` | | Memaparkan versi |

Hanya satu pi-web berjalan pada satu-satu masa. Dengan `-host`, pi-web tidak menyediakan Tailscale.

### Tukar port

pi-web yang bermula semasa log masuk mempunyai portnya dalam fail yang memulakannya.

**Linux:** jalankan `systemctl --user edit pi-web.service`, masukkan baris-baris ini dan simpan. Kemudian taip `/pi-web restart` dalam pi.

```ini
[Service]
ExecStart=
ExecStart=%h/.pi/agent/bin/pi-web -p 31500
```

**macOS:** tukar `31415` dalam `~/Library/LaunchAgents/com.pi-web.plist`, kemudian taip `/pi-web restart`. Pemasangan baharu akan mengembalikannya kepada asal.

**Windows:** belum ada tetapan untuk ini.

## Fail persekitaran

pi-web membaca `~/.config/pi-web/env` apabila ia bermula semasa log masuk, dan menghantar pemboleh ubah itu kepada pi. Setiap baris ialah `NAME=value`, tanpa `export`:

```text
PI_WEB_TOKEN=your-token
PI_WEB_HEADLESS=1
CLAUDE_CODE_OAUTH_TOKEN=your-provider-token
```

Selepas membuat perubahan, taip `/pi-web restart` dalam pi. pi-web yang anda mulakan sendiri pada macOS atau Linux tidak membaca fail ini. Ia menggunakan pemboleh ubah daripada terminal tempat anda memulakannya.

| Pemboleh ubah | Fungsinya |
|---|---|
| `PI_WEB_TOKEN` | Token akses. Tanpanya pi-web hanya menjawab pada komputer ini |
| `PI_WEB_HEADLESS` | `1` sama seperti `-headless` |
| `PI_CODING_AGENT_DIR` | Tempat pi menyimpan datanya, jika bukan dalam `~/.pi/agent` |
| `PATH` | Tempat mencari `pi`, `git` dan `gh`. Pemasang menyimpan nilai yang anda ada |

pi-web mencari sesi dalam folder `sessions` di dalam folder data pi. Jika anda memindahkan sesi sahaja, dengan `PI_CODING_AGENT_SESSION_DIR` atau `--session-dir`, pi-web tidak akan menemuinya.

Untuk pemasang, `PI_WEB_INSTALL_DIR` menetapkan folder tempat program diletakkan.

## Fail

| Laluan | Kandungannya |
|---|---|
| `~/.pi/agent/sessions/` | Sesi anda. pi menulisnya; pi-web menambah nama dan label |
| `~/.pi/agent/archives/` | Sesi yang diarkibkan |
| `~/.pi/agent/pi-web.sqlite` | Tetapan, Jadual, nota, Anotasi dan mesej dalam Baris gilir |
| `~/.pi/agent/pi-web/themes/` | Tema anda |
| `~/.pi/agent/pi-web/machines.json` | Mesin anda yang lain dan Tokennya |
| `~/.pi/agent/pi-web/pi-web-state.json` | Port dan alamat pi-web yang sedang berjalan |
| `~/.pi/agent/bin/pi-web` | Program itu |
| `~/.config/pi-web/env` | Pemboleh ubah di atas |

Untuk sandaran, salin `~/.pi/agent` dan `~/.config/pi-web`. Kedua-duanya mengandungi Token dan maklumat log masuk anda, jadi simpan salinan itu dengan selamat.

## Had

| Perkara | Had |
|---|---|
| Satu imej | 10 MB |
| Satu mesej bersama imejnya | 32 MB |
| Imej yang menunggu dalam Baris gilir sesuatu sesi | Kira-kira 48 MB |
| Proses pi yang melahu bagi sesuatu sesi | Tamat selepas 10 minit, dan bermula semula dengan mesej seterusnya |
