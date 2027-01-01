# Gunakan pi di ponsel Anda

Anda bisa membaca dan melanjutkan sesi pi dari ponsel atau tablet. pi tetap berjalan di komputer Anda. Ponsel menampilkan halaman yang disajikan pi-web melalui koneksi privat.

[![Di ponsel, sebuah sesi dibuka dari daftar, pesan dikirim, dan langkah-langkah jawabannya ditampilkan](../assets/media/phone-poster-dark.webp)](../assets/media/phone-dark.mp4)

## Menyiapkannya

1. **Instal [Tailscale](https://tailscale.com/download)** di komputer dan ponsel Anda, lalu masuk dengan akun yang sama di keduanya. Tailscale menghubungkan perangkat-perangkat Anda sendiri satu sama lain, di mana pun perangkat itu berada.
2. **Aktifkan HTTPS** untuk jaringan Anda, cukup sekali: buka [halaman DNS di konsol admin Tailscale](https://login.tailscale.com/admin/dns), aktifkan MagicDNS lalu HTTPS Certificates.
3. **Mulai ulang pi-web** agar ia menemukan Tailscale: ketik `/pi-web restart` di pi.
4. **Ketik `/remote` di pi** dan pindai kodenya dengan kamera ponsel Anda.

Kode itu membuka sesi yang sedang Anda pakai. Kode itu berisi token akses Anda, jadi jangan bagikan gambarnya. Ponsel Anda tetap dalam keadaan masuk selama 30 hari.

> Di Linux, Tailscale mungkin tidak mengizinkan pi-web memublikasikan alamatnya. Jalankan `sudo tailscale set --operator=$USER` sekali, lalu mulai ulang pi-web.

Ada kendala lain? Lihat [Akses jarak jauh](remote-access.md).

## Tambahkan ke layar utama

Sebagai aplikasi, pi-web punya ikon sendiri dan memakai seluruh layar.

- **iPhone dan iPad:** buka pi-web di Safari, ketuk **Share**, lalu **Add to Home Screen**.
- **Android:** buka pi-web di Chrome, buka menunya, lalu **Add to Home screen** atau **Install app**.

## Dapatkan pesan saat pi selesai

Aktifkan **Pengaturan → Notifikasi → Beri tahu saat respons siap**, dan izinkan notifikasi saat ponsel memintanya. Jika pengaturan itu sudah aktif karena Anda mengaktifkannya dari perangkat lain, matikan lalu aktifkan lagi di ponsel.

- Ini memerlukan alamat HTTPS dari Tailscale, atau [situs web piremotecontrol](remote-access.md#the-piremotecontrol-website). Alamat `http://` biasa tidak bisa mengirim notifikasi ke ponsel.
- Di iPhone atau iPad, tambahkan dulu pi-web, atau situs webnya, ke layar utama, lalu aktifkan pengaturannya di sana. Apple hanya mengizinkan notifikasi untuk aplikasi web di layar utama, mulai iOS 16.4.
- **Dengan [beberapa mesin](machines.md#notifications)**, notifikasi mencakup sesi di semua mesin, dan menyebutkan nama mesinnya.
- Anda juga menerimanya saat sedang memakai pi-web, kecuali jika Anda sedang melihat sesi yang baru selesai.
- Saat beberapa sesi selesai, satu notifikasi untuk tiap mesin menghitung jumlahnya. Ketuk untuk membuka yang terbaru. Run terjadwal punya notifikasi sendiri.
- Sesi yang [dimulai oleh sesi lain](manage-sessions.md#what-you-are-told) tidak mengirim notifikasi masing-masing saat selesai.
- Bunyi notifikasi paling banyak satu kali setiap 30 detik.

Komputer harus tetap menyala dan tidak tidur. Laptop yang masuk mode tidur akan menjeda pi, beserta pi-web.

## Apa yang berbeda di layar kecil

- Bilah samping berisi proyek dan sesi dibuka dengan tombol di kiri atas.
- Langkah-langkah sebuah run terbuka di panel yang muncul dari bawah.
- Saat sesi dibuka, keyboard tetap tertutup agar Anda bisa membaca. Ketuk kotak pesan untuk menulis. Jika Anda ingin kursor langsung ada di sana, aktifkan **Pengaturan → Tampilan sesi → Fokuskan kotak pesan di ponsel dan tablet**.
- `Enter` di keyboard ponsel membuat baris baru. Ketuk tanda panah untuk mengirim. Selagi pi bekerja, pesan masuk antrean; ketuk tanda panah di baris pesan itu untuk mengirimnya ke run yang sedang berjalan.
- [Terminal](browser-terminal.md), versi, dan pembaruan ada di menu sesi (**⋯**).

Saat Anda membuka pi-web lagi, ia menampilkan sesi yang terakhir Anda pakai di perangkat itu. Jika sesi itu sudah tidak ada, yang ditampilkan adalah sesi terbaru. Pesan yang belum Anda kirim masih ada di kotaknya.

Di tablet dengan posisi lanskap, Anda mendapat tata letak desktop, dengan bilah samping di sebelah obrolan.

![pi-web di tablet dalam posisi lanskap: bilah samping di kiri, dan pertanyaan dari pi dengan dua pilihan jawaban](../assets/media/ipad-dark.webp)

## Selanjutnya

- [Mengobrol dengan pi](chat.md): gambar, perintah, dan mengubah arah selagi pi bekerja
- [Beberapa mesin](machines.md): semua komputer Anda dalam satu aplikasi
