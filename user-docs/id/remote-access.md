# Membuka pi-web dari perangkat lain

pi-web hanya mendengarkan di komputer Anda sendiri. Untuk membukanya dari tempat lain, pakai salah satu cara ini:

| Cara | Cocok untuk | HTTPS | Notifikasi di ponsel |
|---|---|---|---|
| [Tailscale](#tailscale) (disarankan) | Perangkat Anda sendiri, di mana saja | Ya | Ya |
| [Jaringan rumah atau kantor](#your-local-network) | Melihat sebentar dari ruangan sebelah | Tidak | Tidak |
| [Terowongan SSH](#ssh-tunnel) | Server yang sudah bisa Anda akses lewat SSH | Tidak | Tidak |

> Siapa pun yang bisa membuka pi-web bisa membuat pi menjalankan perintah di komputer tersebut. Rahasiakan token, dan jangan taruh pi-web di internet publik. [Selengkapnya tentang keamanan](security.md)

## Tailscale

[Tailscale](https://tailscale.com) menghubungkan perangkat Anda dalam jaringan privat. pi-web memakai **Tailscale Serve** untuk mendapatkan alamat HTTPS di sana, yang hanya bisa dibuka oleh perangkat dalam jaringan Anda.

1. Pasang Tailscale di kedua perangkat, lalu masuk.
2. Di [pengaturan DNS pada konsol admin](https://login.tailscale.com/admin/dns), aktifkan MagicDNS dan HTTPS Certificates.
3. Di pi, ketik `/pi-web restart`.
4. Ketik `/remote` untuk mendapatkan kode yang bisa dipindai, atau `/pi-web status` untuk melihat alamatnya.
5. Jika alamatnya tidak bisa dibuka, jalankan `tailscale serve status` di terminal. Port 31415 harus tercantum di sana. Jika tidak, ada langkah di atas yang terlewat.

Alamatnya berbentuk seperti `https://your-computer.your-network.ts.net:31415`. pi-web menyiapkannya setiap kali dijalankan, selama Tailscale aktif dan token sudah diatur. Penginstal membuatkan token untuk Anda.

**Di macOS**, buka aplikasi Tailscale, setujui permintaannya, dan masuk sebelum Anda memulai ulang pi-web.

**Di Linux**, `tailscale serve` bisa saja memerlukan izin. Berikan izin itu ke pengguna Anda, cukup sekali:

```bash
sudo tailscale set --operator=$USER
```

**Port-nya sudah dipakai?** Jika Tailscale sudah melayani hal lain di port 31415, pi-web tidak akan mengubahnya dan mencatat hal itu di log. [Ganti port pi-web](configuration.md#change-the-port).

## Jaringan lokal Anda

Jalankan pi-web pada alamat komputer Anda di jaringan tersebut, dengan token:

```bash
TOKEN=$(openssl rand -hex 16); echo "Token: $TOKEN"
PI_WEB_TOKEN=$TOKEN ~/.pi/agent/bin/pi-web --host 192.168.1.50
```

Lalu buka `http://192.168.1.50:31415` di perangkat lain dan masukkan token.

- Tanpa token, pi-web menolak berjalan pada alamat seperti itu. `--insecure` mematikan pemeriksaan tersebut. Siapa pun di jaringan itu jadi bisa menjalankan perintah di komputer Anda, jadi pakai hanya untuk pengujian.
- Koneksinya tidak dienkripsi. Lakukan ini hanya di jaringan yang Anda percayai.
- Hentikan dulu pi-web yang berjalan di latar belakang dengan `/pi-web stop`.

## Terowongan SSH

Jika Anda bisa mengakses suatu komputer lewat SSH, Anda tidak perlu apa-apa lagi:

```bash
ssh -L 31415:127.0.0.1:31415 you@your-server
```

Selama koneksi itu terbuka, `http://127.0.0.1:31415` di komputer Anda menampilkan pi-web milik server. Jika Anda menjalankan pi-web di keduanya, pakai port pertama yang lain, misalnya `-L 31500:127.0.0.1:31415`.

## Token akses

Token ada di `~/.config/pi-web/env` sebagai `PI_WEB_TOKEN`.

| Di pi | Fungsinya |
|---|---|
| `/pi-web token` | Menampilkan token |
| `/pi-web set-token NEW` | Mengganti token. Setelah itu, jalankan `/pi-web restart` |

Browser meminta token sekali dan mengingatnya selama 30 hari. Setelah token diganti, setiap perangkat harus memasukkan token yang baru. Begitu juga cara mencabut akses ponsel yang hilang agar tidak bisa lagi membuka pi-web.

Skrip bisa mengirim token sebagai header, `Authorization: Bearer TOKEN` atau `X-Pi-Token: TOKEN`. Untuk kebanyakan skrip, [pi-web-ctl](pi-web-ctl.md) lebih mudah.
