# Adakah pi-web selamat digunakan?

pi-web berjalan pada komputer anda dan secara lalai hanya boleh dibuka di situ. Risikonya terletak pada apa yang dikawalnya: **sesiapa yang boleh membuka pi-web anda boleh menyuruh pi menjalankan arahan dan membaca fail dengan hak anda.** Jaga alamat dan tokennya seperti kunci SSH.

## Siapa yang boleh membukanya

- pi-web mendengar pada `127.0.0.1`, yang hanya boleh dicapai oleh program pada komputer yang sama.
- Dengan Tailscale dan token, peranti dalam rangkaian Tailscale anda juga boleh membukanya melalui HTTPS. Tanpa token, pi-web tidak menerbitkan alamat di sana. Jika Tailscale masih menyimpan alamat daripada permulaan yang terdahulu, pi-web menolak semua orang yang datang dari sana.
- Di belakang proksi anda sendiri, pi-web memerlukan token.
- Pada mana-mana alamat lain, ia enggan bermula tanpa token, kecuali anda memaksanya dengan `--insecure`.

Token ialah satu-satunya kunci. Tiada pengguna yang berasingan: semua orang yang mempunyai token dapat melihat semua sesi dan boleh melakukan segala-galanya. Orang yang berkongsi pi-web bermakna berkongsi komputer itu.

Tanpa token, setiap pengguna komputer yang sama boleh membuka pi-web dan menjalankan arahan sebagai anda. Pemasang menetapkan token. Jika anda telah membuangnya dan orang lain menggunakan komputer itu, tetapkan token semula.

## Terminal dan arahan

[Terminal](browser-terminal.md) dihidupkan secara lalai, dan [`!` dalam kotak mesej](chat.md#run-a-command-yourself) menjalankan arahan. Kedua-duanya tidak memberikan akses kepada sesiapa yang sebelum ini tidak memilikinya: sesiapa yang boleh membuka pi-web anda memang sudah boleh meminta pi menjalankan sesuatu. Tetapi ada perbezaannya:

- **Had yang anda sediakan di dalam pi tidak terpakai pada terminal,** seperti sambungan yang menyekat sesetengah arahan. Untuk `!`, sambungan itu perlu menyemak arahan yang anda taip sendiri, bukan hanya alat pi.
- **Tiada sesi yang merekodkan apa yang berlaku dalam terminal.** Output `!` dan `!!` disimpan dalam fail sesi.
- pi dan model tidak melihat terminal. Model menerima output `!` bersama mesej anda yang seterusnya, tetapi tidak menerima output `!!`.

Anda boleh mematikan terminal di bawah **Tetapan → Terminal**. Sesiapa yang boleh menggunakan pi-web boleh menghidupkannya semula.

## Cara memastikan ia selamat

- Jangan dedahkan pi-web kepada internet awam: tiada pemajuan port, tiada Tailscale Funnel, tiada proksi awam. Ia tidak dibina untuk itu.
- Jangan kongsi kod atau pautan yang ditunjukkan oleh `/remote`. Kedua-duanya mengandungi token.
- Kehilangan peranti? Tukar token dengan `/pi-web set-token`, mulakan semula pi-web, dan buang peranti itu daripada Tailscale.
- Teks dan imej yang belum dihantar disimpan tanpa penyulitan dalam pelayar tempat anda menaipnya, sehingga 30 hari. Sesiapa yang boleh menggunakan profil pelayar itu boleh membacanya. Kosongkan kotak mesej pada komputer yang anda kongsi.
- Sesiapa yang boleh menggunakan akaun anda di [laman web piremotecontrol](remote-access.md#the-piremotecontrol-website) mempunyai hak anda pada setiap komputer yang anda sambungkan kepadanya, dan boleh [memulakan kemas kini pi-web](remote-access.md#update-pi-web-from-the-website) di sana. Lindungi akaun itu seperti kunci SSH.
- Tambah mesin di bawah [Beberapa mesin](machines.md) hanya jika anda memilikinya.
- Sesi boleh memulakan dan mengarahkan sesi lain, dan mesejnya kelihatan seperti mesej anda. Nyatakan perkara yang memerlukan kelulusan anda. [Satu sesi mengurus yang lain](manage-sessions.md#a-report-is-not-your-approval)
- Untuk mengehadkan apa yang boleh dicapai oleh pi, jalankannya dengan pengguna tersendiri, atau dalam kontena atau mesin maya. pi mempunyai [halaman tentang perkara itu](https://pi.dev/docs/latest/security).

## Apa yang keluar dari komputer anda

pi-web tidak mempunyai akaun, tidak mengumpul data penggunaan dan tidak mempunyai pelayan sendiri, kecuali anda menyambungkan komputer ini kepada [laman web piremotecontrol](remote-access.md#the-piremotecontrol-website). Sambungan yang wujud ialah:

| Kepada | Untuk apa |
|---|---|
| Penyedia model anda | pi menghantar mesej anda, apa yang dibacanya untuk mesej itu, dan output arahan `!`. Jika anda memilih model untuk tajuk sesi, model itu menerima mesej yang digunakannya untuk menamakan sesi. [Explain](review-changes.md#ask-for-an-explanation) dalam diff menghantar perubahan atau baris yang ditanda serta nama fail, hanya apabila anda menekannya |
| npm, dan GitHub untuk nota keluaran | pi-web menyemak versi terbaharu setiap enam jam |
| GitHub | `gh` mencari pull request bagi branch yang sedang anda gunakan |
| Perkhidmatan push pelayar anda | Hanya apabila pemberitahuan dihidupkan: teks pendek "Response ready", nama mesin atau jadual, dan sesi yang berkenaan. Semuanya disulitkan dalam perjalanan ke peranti anda |
| Mesin anda yang lain | Hanya yang anda tambah |
| Laman web piremotecontrol | Hanya jika anda menyambungkan komputer ini: semua yang anda lihat dan lakukan di sana |

Dengan model yang berjalan pada komputer anda sendiri, mesej anda tidak keluar dari komputer itu.

**Laman web piremotecontrol boleh membaca apa yang melaluinya:** sembang, jawapan, fail dan output arahan. Laman web itu menyatakan bahawa ia tidak menyimpan semua itu. pi-web tidak dapat mengesahkannya, jadi sambungkan komputer hanya jika anda mempercayai laman web itu. Apa yang memang disimpannya dinyatakan di [halaman privasinya](https://app.piremotecontrol.com/privacy).

**Explain tidak mencari rahsia di dalam fail.** Ia menolak fail dengan nama yang terkenal, seperti `.env` atau `id_rsa`. Kata laluan atau kunci dalam fail biasa dihantar bersama yang lain.

## Apa yang dilakukan oleh pi-web untuk melindungi anda

- Ia menyemak token dalam masa malar. Kuki yang mengekalkan log masuk pelayar anda tidak mengandungi token, dan skrip pada halaman tidak boleh membacanya.
- Akses terminal terhad kepada halaman pi-web sendiri, serta [laman web piremotecontrol](remote-access.md#open-a-terminal-through-the-website) bagi komputer yang anda sambungkan kepadanya. Terminal laman web itu hanya menunjukkan shell yang dimulakan melalui laman web tersebut. Ini tidak melindungi shell anda yang lain daripada seseorang yang boleh menggunakan akaun anda: sembang menjalankan arahan dengan hak pengguna anda.
- [Pratonton](preview.md) dimatikan secara lalai. pi-web membuang token dan kukinya daripada semua yang dihantar kepada aplikasi. Halaman berniat jahat dalam aplikasi masih boleh melog keluar anda daripada pi-web dalam Firefox.
- Ia menolak apa yang dihantar oleh laman web lain, walaupun tanpa token: perubahan, serta pembacaan sesi, fail dan kemas kini langsung. Pautan di laman web lain masih boleh membuka halaman pi-web.
- Tanpa token, ia hanya menerima nama yang dikenalinya, walaupun dengan `--insecure`. Jika tidak, laman web boleh menghalakan namanya sendiri ke komputer anda.
- Sembang memaparkan gambar, video, halaman web dan dokumen Markdown dari mana-mana lokasi pada komputer apabila pi membuat atau menyebutnya, kerana pi memang boleh membacanya. Fail yang mengandungi kunci dan data log masuk tidak dipaparkan. Gambar dari web tidak dimuatkan dengan sendirinya.
- Fail HTML daripada sesi dipratonton sebagai halaman berasingan. Halaman itu tidak boleh membaca pi-web atau token anda. Skripnya berjalan, boleh memuatkan kandungan dari web, dan boleh membaca fail dalam folder halaman itu dan di bawahnya, kecuali fail tersembunyi dan fail yang mengandungi data log masuk. Dalam folder home anda, halaman itu tidak mendapat sebarang fail data. Halaman sedemikian boleh menghantar apa yang dibacanya ke web. Pratonton hanya halaman yang anda percayai.
- Melihat projek tidak memulakan program yang dinamakan dalam tetapan git projek itu. pi sendiri dan terminal menggunakan git seperti biasa.
- Tab Fail dan diff tidak menunjukkan fail tempat pi dan pi-web menyimpan data log masuknya sendiri, seperti `auth.json` dan token akses. Ini bukan kunci: sesiapa yang boleh menggunakan pi-web anda masih boleh membacanya melalui pi, arahan atau terminal.
- Lognya tidak memasukkan apa yang dinyatakan oleh pi dan sambungan tentang ralat, kerana maklumat itu boleh mengandungi kunci. Pelayar menunjukkannya kepada anda. Log daripada beta.49 dan versi lebih lama mungkin masih mengandungi mesej sedemikian.
- Mesin lain boleh menghantar data kepadanya, tetapi bukan halaman atau skrip.

**Satu perkara yang perlu diketahui:** pelayar menghantar kuki itu kepada setiap program pada nama hos yang sama, tidak kira portnya. Program berniat jahat di sana boleh menggunakannya untuk masuk ke pi-web. Jadi, buka hanya program yang anda percayai di bawah nama hos pi-web. Pratonton dilindungi daripada perkara ini.

## Laporkan masalah

Tolong jangan siarkan masalah keselamatan secara terbuka. Gunakan [laporan peribadi GitHub](https://github.com/ygncode/pi-web/security/advisories/new).

Kodnya terbuka di bawah lesen MIT, jadi anda boleh menyemak semua ini [sendiri](https://github.com/ygncode/pi-web).
