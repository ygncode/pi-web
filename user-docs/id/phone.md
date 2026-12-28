# Menggunakan pi di ponsel

Anda bisa membaca dan melanjutkan sesi pi dari ponsel atau tablet. pi tetap berjalan di komputer Anda. Ponsel menampilkan halaman yang disajikan pi-web melalui koneksi privat.

[![Di ponsel, sebuah sesi dibuka dari daftar, sebuah pesan dikirim, dan langkah-langkah jawabannya ditampilkan](../assets/media/phone-poster-dark.webp)](../assets/media/phone-dark.mp4)

## Menyiapkannya

1. **Instal [Tailscale](https://tailscale.com/download)** di komputer dan ponsel Anda, lalu masuk dengan akun yang sama di keduanya. Tailscale menghubungkan perangkat-perangkat Anda satu sama lain, di mana pun berada.
2. **Aktifkan HTTPS** untuk jaringan Anda, cukup sekali: buka [halaman DNS di konsol admin Tailscale](https://login.tailscale.com/admin/dns), aktifkan MagicDNS lalu HTTPS Certificates.
3. **Mulai ulang pi-web** agar ia menemukan Tailscale: ketik `/pi-web restart` di pi.
4. **Ketik `/remote` di pi** dan pindai kodenya dengan kamera ponsel.

Kode itu membuka sesi yang sedang Anda pakai. Di dalamnya ada token akses Anda, jadi jangan bagikan fotonya. Ponsel Anda akan tetap masuk selama 30 hari.

> Di Linux, Tailscale mungkin tidak mengizinkan pi-web memublikasikan alamatnya. Jalankan `sudo tailscale set --operator=$USER` sekali, lalu mulai ulang pi-web.

Ada kendala lain? Lihat [Akses jarak jauh](remote-access.md).

## Menambahkannya ke layar utama

Sebagai aplikasi, pi-web punya ikon sendiri dan memakai seluruh layar.

- **iPhone dan iPad:** buka pi-web di Safari, ketuk **Share**, lalu **Add to Home Screen**.
- **Android:** buka pi-web di Chrome, buka menu, lalu **Add to Home screen** atau **Install app**.

## Dapatkan notifikasi saat pi selesai

Aktifkan **Pengaturan → Notifikasi → Beri tahu saat respons siap**, lalu izinkan notifikasi saat ponsel memintanya. Jika pengaturan itu sudah aktif karena Anda mengaktifkannya dari perangkat lain, matikan lalu aktifkan lagi di ponsel.

- Ini memerlukan alamat HTTPS dari Tailscale. Alamat `http://` biasa tidak bisa mengirim notifikasi ke ponsel.
- Di iPhone atau iPad, tambahkan dulu pi-web ke layar utama, lalu aktifkan pengaturannya di sana. Apple hanya mengizinkan notifikasi untuk aplikasi web di layar utama, mulai iOS 16.4.

Komputer harus tetap menyala dan tidak tidur. Laptop yang masuk mode tidur akan menjeda pi, begitu juga pi-web.

## Apa yang berbeda di layar kecil

- Bilah samping berisi proyek dan sesi dibuka dengan tombol di kiri atas.
- Langkah-langkah suatu proses terbuka di panel yang muncul dari bawah.
- `Enter` di keyboard ponsel membuat baris baru. Ketuk panah untuk mengirim. Saat pi sedang bekerja, pesan masuk antrean; ketuk panah di baris pesan itu untuk mengirimnya ke proses yang sedang berjalan.

Di tablet dengan posisi lanskap, Anda mendapat tata letak desktop, dengan bilah samping di sebelah chat.

![pi-web di tablet dalam posisi lanskap: bilah samping di kiri, dan pertanyaan dari pi dengan dua pilihan jawaban](../assets/media/ipad-dark.webp)

## Selanjutnya

- [Chat dengan pi](chat.md): gambar, perintah, dan mengubah arah saat pi sedang bekerja
- [Beberapa Mesin](machines.md): semua komputer Anda dalam satu aplikasi
