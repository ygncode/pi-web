# Guna pi pada telefon anda

Anda boleh membaca dan menyambung sesi pi anda dari telefon atau tablet. pi terus berjalan pada komputer anda. Telefon memaparkan halaman yang dihidangkan oleh pi-web melalui sambungan peribadi.

[![Pada telefon, satu sesi dibuka daripada senarai, mesej dihantar dan langkah-langkah jawapan dipaparkan](../assets/media/phone-poster-dark.webp)](../assets/media/phone-dark.mp4)

## Sediakannya

1. **Pasang [Tailscale](https://tailscale.com/download)** pada komputer dan telefon anda, dan log masuk dengan akaun yang sama pada kedua-duanya. Ia menghubungkan peranti anda sendiri antara satu sama lain, di mana sahaja peranti itu berada.
2. **Hidupkan HTTPS** untuk rangkaian anda, sekali sahaja: buka [halaman DNS konsol pentadbir Tailscale](https://login.tailscale.com/admin/dns), dayakan MagicDNS dan kemudian HTTPS Certificates.
3. **Mulakan semula pi-web** supaya ia menemui Tailscale: taip `/pi-web restart` dalam pi.
4. **Taip `/remote` dalam pi** dan imbas kod itu dengan kamera telefon anda.

Kod itu membuka sesi yang sedang anda gunakan. Ia mengandungi token akses anda, jadi jangan kongsi gambarnya. Telefon anda kekal log masuk selama 30 hari.

> Pada Linux, Tailscale mungkin tidak membenarkan pi-web menerbitkan alamatnya. Jalankan `sudo tailscale set --operator=$USER` sekali, kemudian mulakan semula pi-web.

Ada halangan lain? Lihat [Akses jauh](remote-access.md).

## Tambahkannya pada skrin utama

Sebagai aplikasi, pi-web mempunyai ikonnya sendiri dan menggunakan seluruh skrin.

- **iPhone dan iPad:** buka pi-web dalam Safari, ketik **Share**, kemudian **Add to Home Screen**.
- **Android:** buka pi-web dalam Chrome, buka menu, kemudian **Add to Home screen** atau **Install app**.

## Dapatkan pemberitahuan apabila pi selesai

Hidupkan **Tetapan → Pemberitahuan → Beritahu apabila respons sedia**, dan benarkan pemberitahuan apabila telefon meminta kebenaran. Jika tetapan itu sudah hidup kerana anda menghidupkannya dari peranti lain, matikan dan hidupkan semula pada telefon.

- Ini memerlukan alamat HTTPS daripada Tailscale, atau [laman web piremotecontrol](remote-access.md#the-piremotecontrol-website). Alamat `http://` biasa tidak boleh menghantar pemberitahuan ke telefon.
- Pada iPhone atau iPad, tambahkan pi-web, atau laman web itu, pada skrin utama dahulu dan hidupkan tetapan itu di sana. Apple hanya membenarkan pemberitahuan untuk aplikasi web pada skrin utama, bermula iOS 16.4.
- **Dengan [beberapa mesin](machines.md#notifications)**, ia meliputi sesi pada semua mesin, dan menamakan mesin yang berkenaan.
- Anda juga menerimanya semasa menggunakan pi-web, melainkan anda sedang melihat sesi yang baru selesai itu.
- Apabila beberapa sesi selesai, satu pemberitahuan bagi setiap mesin menyatakan bilangan sesi tersebut. Ketiknya untuk membuka sesi yang terbaharu. Larian berjadual mempunyai pemberitahuannya sendiri.
- Bunyi pemberitahuan kedengaran paling kerap sekali setiap 30 saat.

Komputer mesti kekal berjaga. Komputer riba yang tidur akan menjeda pi, dan pi-web bersamanya.

## Apa yang berbeza pada skrin kecil

- Bar sisi yang mengandungi projek dan sesi dibuka dengan butang di bahagian atas kiri.
- Langkah-langkah sesuatu larian dibuka dalam helaian dari bahagian bawah.
- Apabila sesi dibuka, papan kekunci kekal tertutup supaya anda boleh membaca. Ketik kotak mesej untuk menulis. Jika anda mahu kursor terus berada di situ, hidupkan **Tetapan → Paparan sesi → Fokus pada kotak mesej di telefon dan tablet**.
- `Enter` pada papan kekunci telefon memulakan baris baharu. Ketik anak panah untuk menghantar. Semasa pi bekerja, mesej dimasukkan ke dalam baris gilir; ketik anak panah pada barisnya untuk menghantarnya ke dalam larian semasa.
- [Terminal](browser-terminal.md), versi dan kemas kini terdapat dalam menu sesi (**⋯**).

Apabila anda membuka pi-web semula, ia memaparkan sesi yang terakhir anda gunakan pada peranti itu. Jika sesi itu sudah tiada, ia memaparkan sesi yang terbaharu. Mesej yang belum anda hantar masih ada dalam kotak.

Pada tablet dalam mod landskap, anda mendapat susun atur desktop, dengan bar sisi di sebelah sembang.

![pi-web pada tablet dalam mod landskap: bar sisi di sebelah kiri, dan soalan daripada pi dengan dua jawapan untuk dipilih](../assets/media/ipad-dark.webp)

## Seterusnya

- [Sembang dengan pi](chat.md): imej, arahan, dan menukar haluan semasa pi bekerja
- [Beberapa mesin](machines.md): semua komputer anda dalam satu aplikasi
