# Gunakan pi di telefon anda

Anda boleh membaca dan menyambung sesi pi anda dari telefon atau tablet. pi terus berjalan di komputer anda. Telefon memaparkan halaman yang dihidangkan oleh pi-web, melalui sambungan peribadi.

[![Di telefon, satu sesi dibuka daripada senarai, mesej dihantar dan langkah-langkah jawapan dipaparkan](../assets/media/phone-poster-dark.webp)](../assets/media/phone-dark.mp4)

## Pasang dan sediakan

1. **Pasang [Tailscale](https://tailscale.com/download)** pada komputer dan telefon anda, dan log masuk dengan akaun yang sama pada kedua-duanya. Tailscale menyambungkan peranti anda sendiri antara satu sama lain, di mana sahaja ia berada.
2. **Hidupkan HTTPS** untuk rangkaian anda, sekali sahaja: buka [halaman DNS di konsol pentadbir Tailscale](https://login.tailscale.com/admin/dns), aktifkan MagicDNS dan kemudian HTTPS Certificates.
3. **Mulakan semula pi-web** supaya ia menemui Tailscale: taip `/pi-web restart` dalam pi.
4. **Taip `/remote` dalam pi** dan imbas kod itu dengan kamera telefon anda.

Kod itu membuka sesi yang sedang anda gunakan. Ia mengandungi token akses anda, jadi jangan kongsi gambarnya. Telefon anda kekal log masuk selama 30 hari.

> Di Linux, Tailscale mungkin tidak membenarkan pi-web menerbitkan alamatnya. Jalankan `sudo tailscale set --operator=$USER` sekali, kemudian mulakan semula pi-web.

Ada halangan lain? Lihat [Akses jauh](remote-access.md).

## Tambahkannya ke skrin utama

Sebagai aplikasi, pi-web mempunyai ikonnya sendiri dan menggunakan seluruh skrin.

- **iPhone dan iPad:** buka pi-web dalam Safari, ketik **Share**, kemudian **Add to Home Screen**.
- **Android:** buka pi-web dalam Chrome, buka menu, kemudian **Add to Home screen** atau **Install app**.

## Terima mesej apabila pi selesai

Hidupkan **Tetapan → Pemberitahuan → Beritahu apabila respons sedia**, dan benarkan pemberitahuan apabila telefon meminta. Jika tetapan itu sudah dihidupkan kerana anda menghidupkannya dari peranti lain, matikan dan hidupkan semula pada telefon.

- Ini memerlukan alamat HTTPS daripada Tailscale. Alamat `http://` biasa tidak boleh menghantar pemberitahuan ke telefon.
- Pada iPhone atau iPad, tambahkan pi-web ke skrin utama dahulu dan hidupkan tetapan itu di situ. Apple membenarkan pemberitahuan hanya untuk aplikasi web pada skrin utama, bermula iOS 16.4.

Komputer mesti kekal terjaga. Komputer riba yang tidur akan menjeda pi, dan pi-web bersamanya.

## Apa yang berbeza pada skrin kecil

- Bar sisi yang mengandungi projek dan sesi dibuka dengan butang di bahagian atas kiri.
- Langkah-langkah sesuatu larian dibuka dalam panel dari bawah.
- `Enter` pada papan kekunci telefon memulakan baris baharu. Ketik anak panah untuk menghantar. Semasa pi sedang bekerja, mesej akan dimasukkan ke baris gilir; ketik anak panah pada barisnya untuk menghantarnya ke dalam larian semasa.

Pada tablet dalam mod landskap, anda mendapat susun atur desktop, dengan bar sisi di sebelah sembang.

![pi-web pada tablet dalam mod landskap: bar sisi di sebelah kiri, dan soalan daripada pi dengan dua jawapan untuk dipilih](../assets/media/ipad-dark.webp)

## Seterusnya

- [Sembang dengan pi](chat.md): imej, arahan, dan menukar hala tuju semasa pi bekerja
- [Berbilang mesin](machines.md): semua komputer anda dalam satu aplikasi
