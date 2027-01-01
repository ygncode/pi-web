# Guna pi di telefon anda

Anda boleh membaca dan meneruskan sesi pi anda dari telefon atau tablet. pi terus berjalan di komputer anda. Telefon memaparkan halaman yang dihidangkan oleh pi-web melalui sambungan peribadi.

[![Di telefon, sesi dibuka daripada senarai, mesej dihantar dan langkah-langkah jawapan dipaparkan](../assets/media/phone-poster-dark.webp)](../assets/media/phone-dark.mp4)

## Sediakannya

1. **Pasang [Tailscale](https://tailscale.com/download)** di komputer dan telefon anda, dan log masuk dengan akaun yang sama pada kedua-duanya. Ia menyambungkan peranti anda sendiri antara satu sama lain, di mana sahaja peranti itu berada.
2. **Hidupkan HTTPS** untuk rangkaian anda, sekali sahaja: buka [halaman DNS konsol pentadbir Tailscale](https://login.tailscale.com/admin/dns), aktifkan MagicDNS dan kemudian HTTPS Certificates.
3. **Mulakan semula pi-web** supaya ia menemui Tailscale: taip `/pi-web restart` dalam pi.
4. **Taip `/remote` dalam pi** dan imbas kod itu dengan kamera telefon anda.

Kod itu membuka sesi yang sedang anda gunakan. Ia mengandungi token akses anda, jadi jangan kongsi gambarnya. Telefon anda kekal log masuk selama 30 hari.

> Di Linux, Tailscale mungkin tidak membenarkan pi-web menerbitkan alamatnya. Jalankan `sudo tailscale set --operator=$USER` sekali, kemudian mulakan semula pi-web.

Ada halangan lain? Lihat [Akses jauh](remote-access.md).

## Tambahkannya ke skrin utama

Sebagai aplikasi, pi-web mempunyai ikon sendiri dan menggunakan seluruh skrin.

- **iPhone dan iPad:** buka pi-web dalam Safari, ketik **Share**, kemudian **Add to Home Screen**.
- **Android:** buka pi-web dalam Chrome, buka menu, kemudian **Add to Home screen** atau **Install app**.

## Dapatkan pemberitahuan apabila pi selesai

Hidupkan **Tetapan → Pemberitahuan → Beritahu apabila respons sedia**, dan benarkan pemberitahuan apabila telefon meminta kebenaran. Jika tetapan itu sudah dihidupkan kerana anda menghidupkannya dari peranti lain, matikan dan hidupkan semula di telefon.

- Ini memerlukan alamat HTTPS daripada Tailscale, atau [laman web piremotecontrol](remote-access.md#the-piremotecontrol-website). Alamat `http://` biasa tidak boleh menghantar pemberitahuan ke telefon.
- Di iPhone atau iPad, tambahkan pi-web atau laman web itu ke skrin utama dahulu dan hidupkan tetapan itu di sana. Apple membenarkan pemberitahuan hanya untuk aplikasi web di skrin utama, mulai iOS 16.4.
- **Dengan [beberapa mesin](machines.md#notifications)**, pemberitahuan meliputi sesi pada semua mesin itu, dan menamakan mesin yang berkenaan.
- Anda juga menerimanya semasa anda menggunakan pi-web, kecuali jika anda sedang melihat sesi yang telah selesai itu.
- Apabila beberapa sesi selesai, satu pemberitahuan bagi setiap mesin menyatakan bilangannya. Ketiknya untuk membuka sesi yang terbaharu. Pelaksanaan berjadual mempunyai pemberitahuannya sendiri.
- Sesi yang [dimulakan oleh sesi lain](manage-sessions.md#what-you-are-told) tidak memberitahu anda satu demi satu apabila selesai.
- Paling banyak satu bunyi pemberitahuan setiap 30 saat.

Komputer itu mesti kekal terjaga. Komputer riba yang tidur akan menjeda pi, dan pi-web bersamanya.

## Apa yang berbeza pada skrin kecil

- Bar sisi yang mengandungi projek dan sesi dibuka dengan butang di bahagian atas sebelah kiri.
- Langkah-langkah sesuatu pelaksanaan dibuka dalam helaian dari bawah.
- Apabila sesi dibuka, papan kekunci kekal tertutup supaya anda boleh membaca. Ketik kotak mesej untuk menulis. Jika anda mahu kursor terus berada di situ, hidupkan **Tetapan → Paparan sesi → Fokus pada kotak mesej di telefon dan tablet**.
- `Enter` pada papan kekunci telefon memulakan baris baharu. Ketik anak panah untuk menghantar. Semasa pi bekerja, mesej dimasukkan ke dalam baris gilir; ketik anak panah pada barisnya untuk menghantarnya ke dalam pelaksanaan semasa.
- [Terminal](browser-terminal.md), versi dan kemas kini ada dalam menu sesi (**⋯**).

Apabila anda membuka pi-web semula, ia memaparkan sesi yang terakhir anda gunakan pada peranti itu. Jika sesi itu sudah tiada, ia memaparkan sesi yang terbaharu. Mesej yang belum anda hantar masih ada di dalam kotak.

Pada tablet dalam mod landskap, anda mendapat susun atur desktop, dengan bar sisi di sebelah sembang.

![pi-web pada tablet dalam mod landskap: bar sisi di sebelah kiri, dan soalan daripada pi dengan dua jawapan untuk dipilih](../assets/media/ipad-dark.webp)

## Seterusnya

- [Sembang dengan pi](chat.md): imej, arahan, dan menukar hala tuju semasa pi bekerja
- [Beberapa mesin](machines.md): semua komputer anda dalam satu aplikasi
