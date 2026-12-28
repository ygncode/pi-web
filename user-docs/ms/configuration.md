# Pilihan, pemboleh ubah dan fail

Kebanyakan tetapan dibuat di halaman Settings. Halaman ini menyenaraikan perkara yang ditetapkan di luar halaman tersebut.

## Baris arahan

```bash
~/.pi/agent/bin/pi-web [options]
```

| Pilihan | Lalai | Fungsinya |
|---|---|---|
| `-p PORT` | `31415` | Port untuk didengari |
| `-host ADDRESS` | `127.0.0.1` | Alamat untuk didengari. Selain komputer ini, token diperlukan |
| `-o` | | Membuka pelayar |
| `-headless` | | Tidak menghidangkan halaman web, hanya apa yang diperlukan oleh [pi-web lain](machines.md#turn-off-the-pages-of-a-machine) |
| `-insecure` | | Membenarkan alamat lain tanpa token. **Berbahaya**, untuk ujian sahaja |
| `-version` | | Memaparkan versi |

Hanya satu pi-web berjalan pada satu-satu masa. Dengan `-host`, pi-web tidak menyediakan Tailscale.

### Tukar port

Port bagi pi-web yang bermula semasa log masuk ditetapkan dalam fail yang memulakannya.

**Linux:** jalankan `systemctl --user edit pi-web.service`, masukkan baris berikut dan simpan. Kemudian taip `/pi-web restart` dalam pi.

```ini
[Service]
ExecStart=
ExecStart=%h/.pi/agent/bin/pi-web -p 31500
```

**macOS:** tukar `31415` dalam `~/Library/LaunchAgents/com.pi-web.plist`, kemudian taip `/pi-web restart`. Pemasangan baharu akan mengembalikannya kepada nilai asal.

**Windows:** belum ada tetapan untuk ini.

## Fail persekitaran

pi-web membaca `~/.config/pi-web/env` apabila ia bermula semasa log masuk, dan menghantar pemboleh ubah tersebut kepada pi. Setiap baris ialah `NAME=value`, tanpa `export`:

```text
PI_WEB_TOKEN=your-token
PI_WEB_HEADLESS=1
CLAUDE_CODE_OAUTH_TOKEN=your-provider-token
```

Selepas membuat perubahan, taip `/pi-web restart` dalam pi. pi-web yang anda mulakan sendiri di macOS atau Linux tidak membaca fail ini. Ia menggunakan pemboleh ubah daripada terminal tempat anda memulakannya.

| Pemboleh ubah | Fungsinya |
|---|---|
| `PI_WEB_TOKEN` | Token akses. Tanpanya, pi-web hanya menjawab di komputer ini |
| `PI_WEB_HEADLESS` | `1` sama seperti `-headless` |
| `PI_CODING_AGENT_DIR` | Tempat pi menyimpan datanya, jika bukan di `~/.pi/agent` |
| `PATH` | Tempat untuk mencari `pi`, `git` dan `gh`. Pemasang menyimpan nilai yang anda gunakan ketika itu |

pi-web mencari sesi dalam folder `sessions` di dalam folder data pi. Jika anda memindahkan sesi sahaja, dengan `PI_CODING_AGENT_SESSION_DIR` atau `--session-dir`, pi-web tidak akan menemuinya.

Untuk pemasang, `PI_WEB_INSTALL_DIR` menetapkan folder tempat program diletakkan.

## Fail

| Laluan | Kandungannya |
|---|---|
| `~/.pi/agent/sessions/` | Sesi anda. pi menulisnya; pi-web menambah nama dan label |
| `~/.pi/agent/archives/` | Sesi yang diarkibkan |
| `~/.pi/agent/pi-web.sqlite` | Tetapan, jadual, nota, anotasi dan mesej dalam baris gilir |
| `~/.pi/agent/pi-web/themes/` | Tema anda |
| `~/.pi/agent/pi-web/machines.json` | Mesin anda yang lain dan tokennya |
| `~/.pi/agent/pi-web/pi-web-state.json` | Port dan alamat pi-web yang sedang berjalan |
| `~/.pi/agent/bin/pi-web` | Program tersebut |
| `~/.config/pi-web/env` | Pemboleh ubah di atas |

Untuk sandaran, salin `~/.pi/agent` dan `~/.config/pi-web`. Kedua-duanya mengandungi token dan maklumat log masuk anda, jadi simpan salinan itu dengan selamat.

## Had

| Perkara | Had |
|---|---|
| Satu imej | 10 MB |
| Satu mesej berserta imejnya | 32 MB |
| Imej yang menunggu dalam baris gilir sesuatu sesi | Kira-kira 48 MB |
| Proses pi yang melahu bagi sesuatu sesi | Tamat selepas 10 minit, dan bermula semula dengan mesej seterusnya |
