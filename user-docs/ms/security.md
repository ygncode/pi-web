# Adakah pi-web selamat digunakan?

pi-web berjalan pada komputer anda dan secara lalai hanya boleh dibuka di situ. Risikonya terletak pada apa yang dikawalnya: **sesiapa yang boleh membuka pi-web anda boleh menyuruh pi menjalankan arahan dan membaca fail dengan kebenaran anda.** Layan alamat dan tokennya seperti kunci SSH.

## Siapa yang boleh membukanya

- pi-web mendengar pada `127.0.0.1`, yang hanya boleh dicapai oleh program pada komputer yang sama.
- Dengan Tailscale dan token, peranti dalam rangkaian Tailscale anda juga boleh membukanya melalui HTTPS. Tanpa token, pi-web tidak menerbitkan alamat di situ.
- Pada mana-mana alamat lain, ia enggan bermula tanpa token, kecuali anda memaksanya dengan `--insecure`.

Token ialah satu-satunya kunci. Tiada pengguna berasingan: semua orang yang mempunyai token boleh melihat semua sesi dan melakukan segala-galanya. Orang yang berkongsi pi-web berkongsi komputer yang sama.

## Cara memastikannya selamat

- Jangan dedahkan pi-web ke internet awam: tiada pemajuan port, tiada Tailscale Funnel, tiada proksi awam. Ia tidak dibina untuk itu.
- Jangan kongsi kod atau pautan yang ditunjukkan oleh `/remote`. Kedua-duanya mengandungi token.
- Kehilangan peranti? Tukar token dengan `/pi-web set-token`, mulakan semula pi-web, dan keluarkan peranti itu daripada Tailscale.
- Tambah mesin di bawah [Berbilang mesin](machines.md) hanya jika ia milik anda.
- Satu sesi boleh memulakan dan mengawal sesi lain, dan mesejnya kelihatan seperti mesej anda. Nyatakan perkara yang memerlukan kelulusan anda. [Satu sesi urus sesi lain](manage-sessions.md#a-report-is-not-your-approval)
- Untuk mengehadkan apa yang boleh dicapai oleh pi, jalankannya dengan penggunanya sendiri, atau dalam bekas atau mesin maya. pi mempunyai [halaman mengenai perkara itu](https://pi.dev/docs/latest/security).

## Apa yang keluar daripada komputer anda

pi-web tiada akaun, tiada pengumpulan data penggunaan dan tiada pelayan sendiri. Sambungan berikut wujud:

| Ke | Untuk apa |
|---|---|
| Penyedia model anda | pi menghantar mesej anda dan apa yang dibacanya untuk mesej tersebut. Jika anda memilih model untuk tajuk sesi, ia menerima teks yang digunakan untuk menamakan sesi itu |
| npm, dan GitHub untuk nota keluaran | pi-web menyemak versi terbaharu setiap enam jam |
| GitHub | `gh` mencari permintaan tarik bagi cabang yang sedang anda gunakan |
| Perkhidmatan tolak pelayar anda | Hanya apabila pemberitahuan dihidupkan: mesej ringkas "Respons sedia", disulitkan, dalam perjalanan ke peranti anda |
| Mesin anda yang lain | Hanya yang telah anda tambah |

Dengan model yang berjalan pada komputer anda sendiri, mesej anda tidak keluar daripadanya.

## Apa yang dilakukan oleh pi-web untuk melindungi anda

- Ia menyemak token dalam masa malar dan menyimpannya dalam kuki yang tidak boleh dibaca oleh skrip pada halaman.
- Ia menolak perubahan yang datang daripada laman web lain, walaupun tanpa token.
- Fail HTML daripada sesi dipratonton dalam kotak pasir. Ia tidak boleh membaca pi-web atau token anda, dan tidak boleh memuatkan apa-apa daripada rangkaian. Dalam Firefox, Safari serta versi lama Chrome dan Edge, skrip dalam fail sedemikian masih boleh menghantar keluar apa yang ada di dalam fail itu sendiri. Pratonton hanya fail yang anda percayai.
- Mesin lain boleh menghantar data kepadanya, tetapi tiada halaman atau skrip.

## Laporkan masalah

Sila jangan siarkan masalah keselamatan secara terbuka. Gunakan [laporan peribadi GitHub](https://github.com/ygncode/pi-web/security/advisories/new).

Kodnya terbuka di bawah lesen MIT, jadi anda boleh menyemak semua ini [sendiri](https://github.com/ygncode/pi-web).
