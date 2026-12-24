# Selamat datang ke pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · **Bahasa Melayu** · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Terfikir untuk mencuba pi-web? Cubalah — anda akan jatuh cinta.**

pi-web ialah UI web dan PWA yang cantik untuk [pi](https://pi.dev) — ejen pengekodan AI sumber terbuka. Ia membolehkan anda melayari, membaca dan menyambung sesi pi anda dari mana-mana pelayar, pada mana-mana peranti, dengan ciri-ciri yang teliti di setiap sudut.

**pi-web dibina untuk dua jenis orang:**

- 🧑‍💻 **Untuk pembangun** — yang hidup di dalam terminal tetapi mahu menyambung sesi dari telefon, menyerahkannya kepada pelayan jauh, atau memantau tugas yang berjalan lama dari mana-mana sahaja.
- ✨ **Untuk bukan pembangun** — yang hanya mahu aplikasi AI yang cantik dan boleh digunakan. Buka, taip, nikmati. Tiada terminal, tiada SSH, tiada kekeliruan. Seperti alat AI paling mesra pengguna, tetapi dengan pilihan model dan kebebasan sumber terbuka.

---

## Mengapa pi-web?

Anda sudah tenggelam dalam aliran kerja dengan pi di terminal anda. pi-web mengekalkan momentum itu apabila anda meninggalkan meja anda:

- **Sambung dari mana-mana sahaja** — teruskan sesi dari telefon, tablet atau komputer lain. Tiada SSH, tiada Termius — hanya buka pelayar anda.
- **Ruang kerja berbilang sesi** — mulakan kerja dalam satu sesi sambil menonton satu lagi strim. Layari mengikut projek, cari mengikut nama, temui apa yang anda perlukan dengan pantas.
- **Asas sumber terbuka** — pi adalah sumber terbuka sepenuhnya dan tidak terikat pada satu penyedia. Anda tidak terkunci pada satu model atau vendor. pi-web juga sumber terbuka.
- **Akses jauh yang selamat** — pengesahan token terbina dalam supaya anda boleh mendedahkannya di LAN atau Tailscale tanpa risau.
- **Kongsi hasil kerja anda** — kongsi sesi sebagai snapshot statik dalam GitHub Gist rahsia, atau muat turun sebagai JSONL.

> Ingin tahu kisah di sebaliknya? [Baca mengapa kami membinanya →](why.md)

---

## pi-web sebagai ruang kerja AI peribadi anda 🏠

pi-web ialah PWA (Progressive Web App), jadi anda boleh **memasangnya seperti aplikasi asli** pada desktop, komputer riba, telefon atau tablet — tanpa perlu gedung aplikasi. Di desktop, ia dibuka dalam tetingkap sendiri tanpa krom pelayar, jadi ia kelihatan dan terasa seperti aplikasi desktop sebenar.

Fikirkan ia sebagai **Claude Cowork anda sendiri** — ruang kerja AI peribadi yang tinggal di mesin anda — kecuali ia sumber terbuka dan tidak terikat pada model tertentu:

- **Anda memiliki keseluruhan timbunan teknologi.** Pilih mana-mana model, tukar bila-bila masa. Jalankan model tempatan dan data anda tidak pernah meninggalkan mesin anda.
- **Orang bukan teknikal boleh menggunakannya.** Pasang pi-web pada mesin mereka, tunjukkan cara menggunakannya sekali, dan mereka sudah bersedia. Ibu bapa anda, pasangan anda, kawan-kawan bukan teknikal anda — tiada terminal, tiada SSH, hanya antara muka sembang yang biasa.
- **Satu pemasangan, ramai pengguna.** Pasang di desktop anda dan kongsi skrin anda, atau dedahkannya di rangkaian rumah anda dan biarkan ahli keluarga membukanya pada peranti mereka sendiri.

Mahu lebih daripada pengekodan? Tukarkannya menjadi [pembantu peribadi](personal-assistant.md) khusus yang mengenali siapa anda dan tinggal di mesin anda — seperti OpenClaw atau Hermes anda sendiri.

> 💡 **Tip pro:** Pasang pi-web sebagai PWA dari Chrome/Edge (klik ikon pemasangan di bar alamat) atau Safari (Kongsi → Tambah ke Dock). Ia menjadi tidak dapat dibezakan daripada aplikasi asli.

---

## Apa yang boleh anda lakukan dengan pi-web

| | |
|---|---|
| 📱 **PWA** | Pasang pi-web sebagai Progressive Web App pada desktop, telefon atau tablet untuk rasa asli. |
| 🔄 **Sambung sesi** | Sambung mana-mana perbualan dari tempat anda berhenti — teks, imej, pertukaran model dan tahap pemikiran, semuanya dari pelayar. |
| 🆕 **Mulakan sesi baharu** | Cipta sesi baharu untuk mana-mana laluan projek, terus dari UI web. |
| 📡 **Strim langsung** | Lihat respons pi distrim secara masa nyata dengan kependaman ~ms. Mod ikut memastikan anda kekal pada yang terkini. |
| 🎯 **Kemudi & baris gilir** | Hantar susulan semasa pi masih bekerja untuk mengemudi respons semasa, atau bariskan mesej (dengan imej) untuk dihantar apabila ia selesai. Mesej dalam baris gilir disimpan di pelayan, jadi ia tetap dihantar walaupun anda menutup pelayar. |
| ⚡ **Arahan slash & @sebutan** | Taip `/` untuk memilih templat gesaan atau kemahiran, atau `@` untuk melengkapkan fail atau folder dari projek secara automatik. |
| ❓ **Kad soalan** | Apabila pi bertanya soalan pilihan berganda, jawab dengan mengklik satu pilihan. |
| 🌲 **Paparan pokok** | Navigasi pokok mesej asli pi dalam tab Outline — lihat keseluruhan struktur perbualan, lompat ke mana-mana cabang, tapisnya, dan labelkan entri yang anda mahu temui semula. |
| 🔀 **Fork & klon** | Fork sesi dari mana-mana mesej untuk meneroka arah berbeza tanpa kehilangan tempat anda, atau klon keseluruhan sesi. |
| 🔍 **Layari & cari** | Layari sesi mengikut projek di bar sisi, cari mengikut nama, atau lompat dengan `⌘K` — keseluruhan sejarah sesi anda dalam sekelip mata. Pilih projek mana yang dipaparkan dari Manage Projects. |
| 🗄️ **Namakan semula, arkib & padam** | Namakan semula sesi, dan arkibkan atau padamkan sesi atau keseluruhan projek, dari bar sisi. Sesi yang diarkibkan kekal dalam bahagian Archive sehingga anda memulihkannya. |
| 🏷️ **Tajuk automatik** | Sesi menamakan dirinya sendiri. Dihidupkan secara lalai dengan heuristik terbina dalam yang percuma; pilih model dalam Settings untuk tajuk yang lebih pintar. |
| 🌿 **Integrasi Git** | Lihat dan namakan semula cabang semasa, dan minta pi untuk commit & push, buka PR draf, atau gabungkannya — terus dari paparan sesi. |
| 🧾 **Semakan diff** | Buka diff pokok kerja yang belum di-commit (berpecah atau bersatu), tinggalkan komen pada baris, dan hantar semakan kepada pi. |
| 📦 **Artifak** | Fail yang ditulis oleh pi dan blok kod yang lebih besar, dikumpulkan dalam tab bar sisi untuk dibaca, disalin atau dimuat turun. HTML, SVG dan Markdown mempunyai pratonton. |
| 📝 **Papan coretan** | Catat nota, senarai tugasan atau pemikiran pantas bersama sesi anda tanpa bertukar aplikasi. |
| 💬 **Anotasi** | Serlahkan dan komen pada mana-mana bahagian sesi atau artifak, kemudian hantar nota anda kepada pi — bagus untuk semakan kod, maklum balas atau menanda detik penting. |
| 🗨️ **Sembang btw** | Buka sembang sisi terapung untuk soalan pantas tanpa mengganggu sesi yang anda sedang ikuti. |
| 📊 **Penggunaan & konteks** | Lihat sejauh mana tetingkap konteks dipenuhi dari kotak gubahan, dan pecahan token, kos serta per-model sesi dari menu sesi. |
| 🗓️ **Jadual** | Jalankan gesaan mengikut pemasa — setiap jam, harian, hari bekerja, mingguan, atau ungkapan cron — dari halaman `/schedules`. Setiap larian memulakan sesi baharu. |
| 🎨 **Tema & penyesuaian** | Gelap, Cerah, Nord, Dracula, atau tema tersuai anda sendiri. Pilih fon antara muka, kandungan dan kod serta saiznya, dan tetapkan sama ada pemikiran dan panggilan alat dipaparkan secara lalai — jadikan pi-web terasa seperti *milik anda*. |
| 🌐 **Pelbagai bahasa** | 14 bahasa terbina dalam (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Tambah bahasa tersuai anda sendiri dari Settings. |
| 🐱 **Kesihatan & pomodoro** | Terlalu banyak vibe coding tidak sihat. Pemasa pomodoro terbina dalam dengan rakan kucing dan peringatan tidur untuk memastikan anda seimbang. |
| 📤 **Kongsi & eksport** | Muat turun sesi sebagai JSONL, atau kongsi snapshot statik sebagai GitHub Gist rahsia dengan pautan pratonton `pi.dev`. Salin pautan ke mana-mana mesej tunggal. |
| 🔔 **Pemberitahuan** | Bunyi dan pemberitahuan apabila respons sedia, dengan pilihan loceng — kekal dimaklumkan walaupun pi-web berada dalam tab lain. Melalui HTTPS anda juga mendapat pemberitahuan push. |
| 🌍 **Akses jauh** | Capai pi-web dari mana-mana peranti dalam tailnet anda melalui Tailscale HTTPS, dilindungi oleh token. `/remote` dalam pi menunjukkan kod QR untuk diimbas. |
| 🖥️ **Penyerahan terminal** | Salin arahan `pi --session` untuk menyambung sesi dalam terminal. pi terminal pada sesi yang sama menunjukkan jawapan pi-web distrim secara langsung, dan `/refresh` menarik masuk mesej yang ditulis dari pelayar. |
| ⬆️ **Kemas kini dalam aplikasi** | Semak versi baharu dan kemas kini & mula semula dari menu sesi (desktop). |
| ⌨️ **Pintasan papan kekunci** | Navigasi gaya Vim, tindakan pantas — [rujukan penuh →](keyboard-shortcuts.md) |
| 🤖 **Pembantu peribadi** | Tukarkan pi-web menjadi pembantu AI anda sendiri yang tinggal di komputer anda — seperti OpenClaw atau Hermes. [Sediakannya →](personal-assistant.md) |
| 🗓️ **Bercakap dengan jadual** | Dari sesi pi, katakan "tambah jadual pada 2 pagi waktu Singapura untuk …" — `/skill:pi-web-schedule`. |
| 📝 **Bercakap dengan nota & tetapan** | "Tulis ini dalam nota" (`/skill:pi-web-notes`) atau "tukar ke mod gelap" (`/skill:pi-web-settings`). |

---

## Navigasi pantas

| Jika anda mencari… | Baca |
|---|---|
| Cara memasang, mengkonfigurasi dan menggunakan pi-web | [install.md](install.md) |
| Gunakan pi-web sebagai pembantu peribadi | [personal-assistant.md](personal-assistant.md) |
| Rujukan pintasan papan kekunci | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Mengapa pi-web wujud | [why.md](why.md) |
| Apa yang seterusnya | [roadmap.md](roadmap.md) |
| Menghadapi masalah pemasangan? Biarkan LLM anda membetulkannya — tampalkan pautan llm-debug.md kepada mereka | [llm-debug.md](llm-debug.md) |

---

## Tangkapan skrin

| Desktop | Mudah alih |
|---|---|
| ![Desktop](../assets/pi-web-desktop-screenshot.png) | ![Mudah alih](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Penaja

pi-web dibina dengan penuh kasih sayang dan banyak malam yang panjang. Saya membayar pelan pengekodan (Claude Code, OpenCode, dll.) dari poket sendiri untuk memastikan projek ini terus bergerak ke hadapan. Jika pi-web telah berguna kepada anda, sokongan anda amat bermakna.

**Cara untuk membantu:**

- 💰 **[Jadi penaja di GitHub](https://github.com/sponsors/setkyar)** — bantu menampung alat yang menjadikan ini mungkin
- ☕ **[Belikan saya kopi](https://buymeacoffee.com/setkyar)** — setiap sumbangan kecil amat bermakna
- ⭐ **Beri bintang pada repo** — ia percuma dan membantu lebih ramai orang menemui pi-web
- 📢 **Kongsi dengan rakan & keluarga** — jika anda kenal seseorang yang akan menyukai pi-web, kongsikan dengan mereka

Tidak mampu menjadi penaja? Tidak mengapa sama sekali — bintang dan perkongsian amat bermakna. Terima kasih kerana berada di sini. 🙏

---

Selamat mengekod! 🚀
