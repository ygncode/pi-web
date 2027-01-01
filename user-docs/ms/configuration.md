# Pilihan, pemboleh ubah dan fail

Kebanyakan perkara ditetapkan di halaman Settings. Halaman ini menyenaraikan perkara yang ditetapkan di luar halaman itu.

## Baris perintah

```bash
~/.pi/agent/bin/pi-web [options]
```

| Pilihan | Lalai | Fungsinya |
|---|---|---|
| `-p PORT` | `31415` | Port untuk menerima sambungan |
| `-host ADDRESS` | `127.0.0.1` | Alamat untuk menerima sambungan. Apa-apa selain komputer ini memerlukan token |
| `-o` | | Membuka pelayar |
| `-headless` | | Tidak menyediakan halaman web, hanya apa yang diperlukan oleh [pi-web lain](machines.md#turn-off-the-pages-of-a-machine) |
| `-insecure` | | Membenarkan alamat lain tanpa token. **Berbahaya**, untuk ujian sahaja. Hanya berfungsi dengan alamat IP dan [nama komputer ini](remote-access.md#your-local-network) |
| `-version` | | Memaparkan versi |

Hanya satu pi-web boleh berjalan pada satu masa. Dengan `-host`, pi-web tidak menyediakan Tailscale.

[Pratonton](preview.md) menggunakan port dari 31420 hingga 31519. Jika pi-web menggunakan port lain, port pratonton bermula 5 di atas port itu.

### Tukar port

Port bagi pi-web yang bermula semasa log masuk disimpan dalam fail yang memulakannya.

**Linux:** jalankan `systemctl --user edit pi-web.service`, masukkan baris-baris ini dan simpan. Kemudian taip `/pi-web restart` dalam pi.

```ini
[Service]
ExecStart=
ExecStart=%h/.pi/agent/bin/pi-web -p 31500
```

**macOS:** tukar `31415` dalam `~/Library/LaunchAgents/com.pi-web.plist`, kemudian taip `/pi-web restart`. Pemasangan baharu akan mengembalikannya kepada nilai asal.

**Windows:** belum ada tetapan untuk ini.

## Fail persekitaran

pi-web membaca `~/.config/pi-web/env` apabila ia bermula semasa log masuk, lalu menghantar pemboleh ubah itu kepada pi. [Terminal](browser-terminal.md) turut menerimanya, kecuali token. Setiap baris ditulis sebagai `NAME=value`, tanpa `export`:

```text
PI_WEB_TOKEN=your-token
PI_WEB_HEADLESS=1
CLAUDE_CODE_OAUTH_TOKEN=your-provider-token
```

Selepas membuat perubahan, taip `/pi-web restart` dalam pi. pi-web yang anda mulakan sendiri pada macOS atau Linux tidak membaca fail ini. Ia menggunakan pemboleh ubah daripada terminal tempat anda memulakannya.

| Pemboleh ubah | Fungsinya |
|---|---|
| `PI_WEB_TOKEN` | Token akses. Tanpanya, pi-web hanya menjawab pada komputer ini, dan menolak apa-apa yang datang melalui Tailscale atau proksi |
| `PI_WEB_HEADLESS` | `1` sama seperti `-headless` |
| `PI_CODING_AGENT_DIR` | Tempat pi menyimpan datanya, jika bukan dalam `~/.pi/agent` |
| `PATH` | Tempat untuk mencari `pi`, `git` dan `gh`. Pemasang menyimpan nilai yang anda gunakan ketika itu |

pi-web mencari sesi dalam folder `sessions` di dalam folder data pi. Jika anda memindahkan sesi sahaja, dengan `PI_CODING_AGENT_SESSION_DIR` atau `--session-dir`, pi-web tidak akan menemuinya.

Bagi pemasang, `PI_WEB_INSTALL_DIR` menetapkan folder tempat program dipasang.

## Fail

| Laluan | Kandungannya |
|---|---|
| `~/.pi/agent/sessions/` | Sesi anda. pi yang menulisnya; pi-web menambah nama dan label |
| `~/.pi/agent/archives/` | Sesi yang diarkibkan |
| `~/.pi/agent/pi-web.sqlite` | Tetapan, jadual, nota, anotasi dan mesej dalam baris gilir |
| `~/.pi/agent/pi-web/themes/` | Tema anda |
| `~/.pi/agent/pi-web/machines.json` | Mesin anda yang lain dan tokennya |
| `~/.pi/agent/pi-web/session-key` | Kunci yang memastikan pelayar anda kekal log masuk. Tanpanya, semua pelayar perlu log masuk semula |
| `~/.pi/agent/pi-web/remote.json` | Kunci untuk [laman web piremotecontrol](remote-access.md#the-piremotecontrol-website), jika anda telah menyambungkan komputer ini. Rahsiakannya |
| `~/.pi/agent/pi-web/previews.json` | [Pratonton](preview.md) anda |
| `~/.pi/agent/pi-web/pi-web-state.json` | Port dan alamat pi-web yang sedang berjalan |
| `~/.pi/agent/bin/pi-web` | Program itu sendiri |
| `~/.config/pi-web/env` | Pemboleh ubah di atas |

Untuk membuat sandaran, salin `~/.pi/agent` dan `~/.config/pi-web`. Kedua-duanya mengandungi token dan kelayakan log masuk anda, jadi simpan salinan itu di tempat yang selamat.

## Had

| Perkara | Had |
|---|---|
| Satu imej | 10 MB |
| Satu mesej bersama imejnya | 32 MB |
| Imej yang menunggu dalam baris gilir sesuatu sesi | Kira-kira 48 MB |
| Mesej belum dihantar yang disimpan dalam pelayar | 50 yang terbaharu, sehingga 30 hari |
| Terminal yang dibuka serentak | 8 |
| Satu fail dalam [tab Fail](follow-work.md#look-through-the-files-of-a-project) | 1 MB teks |
| Satu permintaan untuk [menerangkan diff](review-changes.md#ask-for-an-explanation) | Kira-kira 24 KB |
| Proses pi yang melahu bagi sesuatu sesi | Tamat selepas 10 minit, dan bermula semula dengan mesej seterusnya |
