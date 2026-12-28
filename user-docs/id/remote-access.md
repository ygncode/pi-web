# Membuka pi-web dari perangkat lain

pi-web hanya mendengarkan di komputer Anda sendiri. Untuk membukanya dari tempat lain, gunakan salah satu cara berikut:

| Cara | Cocok untuk | HTTPS | Notifikasi di ponsel |
|---|---|---|---|
| [Tailscale](#tailscale) (disarankan) | Perangkat Anda sendiri, di mana saja | Ya | Ya |
| [Jaringan rumah atau kantor](#your-local-network) | Melihat sebentar dari ruangan sebelah | Tidak | Tidak |
| [Tunnel SSH](#ssh-tunnel) | Server yang sudah Anda akses lewat SSH | Tidak | Tidak |

> Siapa pun yang bisa membuka pi-web bisa menyuruh pi menjalankan perintah di komputer itu. Rahasiakan token, dan jangan taruh pi-web di internet publik. [Selengkapnya tentang keamanan](security.md)

## Tailscale

[Tailscale](https://tailscale.com) menghubungkan perangkat-perangkat Anda dalam jaringan privat. pi-web memakai **Tailscale Serve** untuk mendapatkan alamat HTTPS di sana, yang hanya bisa dibuka oleh perangkat di jaringan Anda.

1. Pasang Tailscale di kedua perangkat, lalu masuk.
2. Di [pengaturan DNS pada konsol admin](https://login.tailscale.com/admin/dns), aktifkan MagicDNS dan HTTPS Certificates.
3. Di pi, ketik `/pi-web restart`.
4. Ketik `/remote` untuk mendapatkan kode yang bisa dipindai, atau `/pi-web status` untuk melihat alamatnya.
5. Kalau alamatnya tidak bisa dibuka, jalankan `tailscale serve status` di terminal. Port 31415 harus tercantum di sana. Kalau tidak ada, berarti salah satu langkah di atas terlewat.

Alamatnya berbentuk `https://your-computer.your-network.ts.net:31415`. pi-web menyiapkannya setiap kali dijalankan, selama Tailscale berjalan dan token sudah diatur. Installer membuatkan token untuk Anda.

**Di macOS**, buka aplikasi Tailscale, setujui izin yang diminta, dan masuk sebelum Anda me-restart pi-web.

**Di Linux**, `tailscale serve` bisa jadi memerlukan izin. Berikan sekali saja ke user Anda:

```bash
sudo tailscale set --operator=$USER
```

**Port sudah terpakai?** Kalau Tailscale sudah menyajikan layanan lain di port 31415, pi-web tidak mengusiknya dan mencatat hal itu di log. [Ganti port pi-web](configuration.md#change-the-port).

## Jaringan lokal Anda

Jalankan pi-web di alamat yang dimiliki komputer Anda di jaringan, dengan token:

```bash
TOKEN=$(openssl rand -hex 16); echo "Token: $TOKEN"
PI_WEB_TOKEN=$TOKEN ~/.pi/agent/bin/pi-web --host 192.168.1.50
```

Lalu buka `http://192.168.1.50:31415` di perangkat lain dan masukkan token.

- Tanpa token, pi-web menolak berjalan di alamat seperti itu. `--insecure` mematikan pemeriksaan tersebut. Akibatnya, siapa pun di jaringan bisa menjalankan perintah di komputer Anda, jadi pakai hanya untuk pengujian.
- Koneksinya tidak dienkripsi. Lakukan ini hanya di jaringan yang Anda percaya.
- Hentikan dulu pi-web yang berjalan di latar belakang dengan `/pi-web stop`.

## Tunnel SSH

Kalau Anda bisa mengakses sebuah komputer lewat SSH, Anda tidak perlu apa-apa lagi:

```bash
ssh -L 31415:127.0.0.1:31415 you@your-server
```

Selama koneksi itu terbuka, `http://127.0.0.1:31415` di komputer Anda menampilkan pi-web milik server. Kalau Anda menjalankan pi-web di keduanya, pakai port pertama yang lain, misalnya `-L 31500:127.0.0.1:31415`.

## Token akses

Token tersimpan di `~/.config/pi-web/env` sebagai `PI_WEB_TOKEN`.

| Di pi | Fungsinya |
|---|---|
| `/pi-web token` | Menampilkan token |
| `/pi-web set-token NEW` | Menggantinya. Jalankan `/pi-web restart` setelahnya |

Browser meminta token satu kali dan mengingatnya selama 30 hari. Setelah token diganti, setiap perangkat harus memasukkan token yang baru. Begitu juga cara memblokir ponsel yang hilang.

Skrip bisa mengirim token sebagai header, `Authorization: Bearer TOKEN` atau `X-Pi-Token: TOKEN`. Untuk sebagian besar skrip, [pi-web-ctl](pi-web-ctl.md) lebih mudah.
