# Pratonton aplikasi yang sedang berjalan

pi membina sebuah laman web, dan anda mahu melihatnya pada telefon. **Pratonton** membuka aplikasi yang berjalan pada komputer yang sama dengan pi-web, seperti pelayan pembangunan, dalam pelayar anda.

## Buka aplikasi

1. Hidupkan **Tetapan → Pratonton**. Secara lalai, ia dimatikan.
2. Mulakan aplikasi anda, contohnya dengan `npm run dev` dalam [terminal](browser-terminal.md), atau minta pi melakukannya.
3. Masukkan port yang digunakan oleh aplikasi itu, seperti `5173`, dan pilih **Tambah**.
4. Pilih **Buka**. Aplikasi itu dibuka dalam tab baharu.

Senarai itu menunjukkan sama ada setiap aplikasi sedang berjalan. pi-web tidak memulakan atau menghentikan aplikasi. Jika sesebuah aplikasi telah berhenti, mulakannya semula dan muat semula tabnya.

**Tutup** menamatkan satu pratonton, dan **Tutup semua** menamatkan kesemuanya. Aplikasi itu sendiri terus berjalan.

## Lihat di sebelah sembang

Selagi Pratonton dihidupkan, setiap sesi pada komputer ini juga memilikinya:

- **Pada komputer atau tablet dalam orientasi landskap,** ia ialah tab **Pratonton** di sebelah kanan. Seret tepinya untuk mengubah lebar. Jika ruang sempit, senarai projek disembunyikan selagi tab itu terbuka.
- **Pada telefon atau tablet dalam orientasi potret,** pilih **Pratonton** dalam menu sesi (**⋯**). Ia memenuhi skrin.
- **Klik pautan** seperti `http://localhost:5173` dalam sembang untuk melihat aplikasi itu dalam Pratonton. Jika aplikasi itu belum ada dalam senarai, tindakan ini menambahkannya.

Apabila aplikasi berhenti, Pratonton memaklumkannya, dan memaparkannya semula sebaik sahaja ia berjalan. **Minta pi memulakannya** menulis mesej untuk anda, tetapi tidak menghantarnya.

**pi sendiri boleh menunjukkan aplikasi kepada anda** selagi Pratonton dihidupkan. Butang dengan nama aplikasi itu akan muncul di bawah jawapannya. Pada komputer atau tablet dalam orientasi landskap, Pratonton juga terbuka sendiri jika anda sedang melihat sesi itu. Pada telefon, ketik butang itu.

Jika pi-web berhenti memaparkan aplikasi kerana aplikasi itu asyik mengambil alih papan kekunci, pi tidak boleh memaparkannya kembali; anda boleh, dengan **Papar semula** atau butang itu.

Jika anda atau pi menambah aplikasi dalam sesuatu sesi, pratontonnya ditutup apabila anda mengarkibkan atau memadamkan sesi itu.

## Siapa yang boleh membukanya

- **Dengan Tailscale dan token,** semua peranti anda boleh membuka pratonton. Peranti itu mesti berada dalam rangkaian Tailscale anda dan telah log masuk ke pi-web.
- **Tanpa kedua-duanya,** pratonton hanya dibuka pada komputer itu sendiri.

**Pratonton hanya aplikasi yang anda percayai.** Jika aplikasi di sebelah sembang asyik mengambil alih papan kekunci semasa anda menaip di tempat lain, pi-web berhenti memaparkannya dan memaklumkan anda. **Papar semula** mengembalikannya, tetapi apa-apa yang telah anda taip dalam aplikasi itu akan hilang. Satu atau dua huruf mungkin sampai kepada aplikasi itu sebelum ia dihentikan, dan aplikasi yang melakukannya secara perlahan tidak akan dikesan.

Pratonton tidak sekali-kali terbuka kepada umum. pi-web memastikan token dan log masuknya sendiri tidak sampai kepada aplikasi itu. [Lebih lanjut tentang keselamatan](security.md)

## Apa yang tidak berfungsi

- Aplikasi pada [mesin lain](machines.md) anda, dan sesi di sana. Sebaliknya, buka pi-web pada mesin itu.
- Halaman yang memuatkan sesuatu daripada pelayan kedua di `localhost`, contohnya API pada port lain.
- Perkhidmatan log masuk yang hanya kembali ke `localhost`.
- Muat semula langsung, jika aplikasi itu menetapkan port tetap untuknya. Jika tidak, ia berfungsi.

Setiap aplikasi mendapat alamatnya sendiri, dengan port antara 31420 dan 31519. Alamat itu kekal sama, jadi pelayar mengingati apa yang disimpan oleh aplikasi itu.
