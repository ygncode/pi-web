# Buka pi-web dari peranti lain

pi-web hanya menerima sambungan daripada komputer anda sendiri. Untuk membukanya dari tempat lain, gunakan salah satu cara ini:

| Cara | Sesuai untuk | HTTPS | Pemberitahuan pada telefon |
|---|---|---|---|
| [Tailscale](#tailscale) (disyorkan) | Peranti anda sendiri, di mana-mana | Ya | Ya |
| [Rangkaian rumah atau pejabat anda](#your-local-network) | Tengok sekejap dari bilik sebelah | Tidak | Tidak |
| [Terowong SSH](#ssh-tunnel) | Pelayan yang sudah anda capai melalui SSH | Tidak | Tidak |

> Sesiapa yang boleh membuka pi-web boleh menyuruh pi menjalankan arahan pada komputer itu. Rahsiakan token, dan jangan letakkan pi-web di internet awam. [Lanjut tentang keselamatan](security.md)

## Tailscale

[Tailscale](https://tailscale.com) menghubungkan peranti anda dalam rangkaian peribadi. pi-web menggunakan **Tailscale Serve** untuk mendapatkan alamat HTTPS di situ, yang hanya boleh dibuka oleh peranti dalam rangkaian anda.

1. Pasang Tailscale pada kedua-dua peranti dan log masuk.
2. Dalam [tetapan DNS di konsol pentadbir](https://login.tailscale.com/admin/dns), dayakan MagicDNS dan HTTPS Certificates.
3. Dalam pi, taip `/pi-web restart`.
4. Taip `/remote` untuk mendapatkan kod yang boleh diimbas, atau `/pi-web status` untuk mendapatkan alamat.
5. Jika alamat itu tidak boleh dibuka, jalankan `tailscale serve status` dalam terminal. Port 31415 mesti tersenarai. Jika tiada, ada langkah di atas yang tertinggal.

Alamatnya kelihatan seperti `https://your-computer.your-network.ts.net:31415`. pi-web menyediakannya setiap kali ia dimulakan, asalkan Tailscale sedang berjalan dan token sudah ditetapkan. Pemasang akan mencipta token untuk anda.

**Pada macOS**, buka aplikasi Tailscale, luluskan apa yang dimintanya dan log masuk sebelum anda memulakan semula pi-web.

**Pada Linux**, `tailscale serve` mungkin memerlukan kebenaran. Berikan kebenaran itu kepada pengguna anda sekali sahaja:

```bash
sudo tailscale set --operator=$USER
```

**Port sudah digunakan?** Jika Tailscale sudah menghidangkan sesuatu yang lain pada port 31415, pi-web tidak akan mengusiknya dan akan menyatakannya dalam log. [Tukar port pi-web](configuration.md#change-the-port).

## Rangkaian setempat anda

Mulakan pi-web pada alamat komputer anda dalam rangkaian, bersama token:

```bash
TOKEN=$(openssl rand -hex 16); echo "Token: $TOKEN"
PI_WEB_TOKEN=$TOKEN ~/.pi/agent/bin/pi-web --host 192.168.1.50
```

Kemudian buka `http://192.168.1.50:31415` pada peranti lain dan masukkan token.

- Tanpa token, pi-web enggan dimulakan pada alamat seperti itu. `--insecure` mematikan semakan tersebut. Sesiapa dalam rangkaian kemudian boleh menjalankan arahan pada komputer anda, jadi gunakannya untuk ujian sahaja.
- Sambungan ini tidak disulitkan. Lakukannya hanya dalam rangkaian yang anda percayai.
- Hentikan dahulu pi-web yang berjalan di latar belakang dengan `/pi-web stop`.

## Terowong SSH

Jika anda boleh mencapai sesebuah komputer melalui SSH, anda tidak perlukan apa-apa lagi:

```bash
ssh -L 31415:127.0.0.1:31415 you@your-server
```

Selagi sambungan itu terbuka, `http://127.0.0.1:31415` pada komputer anda memaparkan pi-web di pelayan. Jika anda menjalankan pi-web pada kedua-duanya, gunakan port pertama yang lain, contohnya `-L 31500:127.0.0.1:31415`.

## Token akses

Token disimpan dalam `~/.config/pi-web/env` sebagai `PI_WEB_TOKEN`.

| Dalam pi | Fungsinya |
|---|---|
| `/pi-web token` | Memaparkan token |
| `/pi-web set-token NEW` | Menukar token. Jalankan `/pi-web restart` selepas itu |

Pelayar meminta token sekali sahaja dan mengingatinya selama 30 hari. Selepas anda menukarnya, setiap peranti perlu memasukkan token yang baharu. Begitu juga cara anda menyekat telefon yang hilang.

Skrip boleh menghantar token sebagai pengepala, iaitu `Authorization: Bearer TOKEN` atau `X-Pi-Token: TOKEN`. Bagi kebanyakan skrip, [pi-web-ctl](pi-web-ctl.md) lebih mudah.
