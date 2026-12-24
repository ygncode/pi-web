# Selamat datang ke pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · **Bahasa Melayu** · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Terfikir untuk mencuba pi-web? Teruskan — anda akan jatuh cinta.**

pi-web ialah UI web dan PWA yang cantik untuk [pi](https://pi.dev) — ejen pengekodan AI sumber terbuka. Ia membolehkan anda menyemak imbas, membaca dan menyambung sesi pi anda dari mana-mana pelayar, pada mana-mana peranti, dengan ciri-ciri yang teliti pada setiap langkah.

**pi-web dibina untuk dua jenis pengguna:**

- 🧑‍💻 **Untuk pembangun** — yang hidup dalam terminal tetapi mahu menyambung sesi dari telefon mudah alih, menyerahkan kepada pelayan jauh, atau memantau tugas yang berjalan lama dari mana-mana sahaja.
- ✨ **Untuk bukan pembangun** — yang hanya mahu aplikasi AI yang cantik dan berfungsi. Buka, taip, nikmati. Tiada terminal, tiada SSH, tiada kekeliruan. Seperti alat AI paling mesra pengguna, tetapi dengan pilihan model dan kebebasan sumber terbuka.

---

## Mengapa pi-web?

Anda sudah tenggelam dalam aliran kerja dengan pi di terminal anda. pi-web mengekalkan momentum itu apabila anda beralih dari meja anda:

- **Sambung semula dari mana-mana** — teruskan sesi dari telefon, tablet atau komputer lain. Tiada SSH, tiada Termius — hanya buka pelayar anda.
- **Ruang kerja berbilang sesi** — mulakan kerja dalam satu sesi sambil menonton sesi lain mengalir. Semak imbas mengikut projek, cari mengikut nama, temui apa yang anda perlukan dengan pantas.
- **Asas sumber terbuka** — pi adalah sumber terbuka sepenuhnya dan bebas penyedia. Anda tidak terikat pada satu model atau vendor. pi-web juga sumber terbuka.
- **Akses jauh yang selamat** — pengesahan token terbina dalam supaya anda boleh mendedahkannya pada LAN atau Tailscale anda tanpa risau.
- **Kongsi kerja anda** — kongsi sesi sebagai snapshot statik dalam GitHub Gist rahsia, atau muat turun sebagai JSONL.

> Ingin tahu kisah di sebaliknya? [Baca mengapa kami membinanya →](why.md)

---

## pi-web sebagai ruang kerja AI peribadi anda 🏠

pi-web ialah PWA (Progressive Web App), jadi anda boleh **memasangnya seperti aplikasi asli** pada desktop, komputer riba, telefon atau tablet anda — tanpa perlu gedung aplikasi. Pada desktop, ia dibuka dalam tetingkap tersendiri tanpa krom pelayar, jadi ia kelihatan dan terasa seperti aplikasi desktop sebenar.

Anggap ia sebagai **Claude Cowork anda sendiri** — ruang kerja AI peribadi yang hidup pada mesin anda — kecuali ia sumber terbuka dan tidak bergantung pada model tertentu:

- **Anda memiliki keseluruhan susunan.** Pilih mana-mana model, tukar bila-bila masa anda suka. Jalankan model tempatan dan data anda tidak akan meninggalkan mesin anda.
- **Orang bukan teknikal boleh menggunakannya.** Sediakan pi-web pada mesin mereka, tunjukkan cara menggunakannya sekali, dan mereka sudah bersedia. Ibu bapa anda, pasangan anda, rakan bukan teknikal anda — tiada terminal, tiada SSH, hanya antara muka sembang yang biasa.
- **Satu persediaan, ramai pengguna.** Pasang pada desktop anda dan kongsi skrin anda, atau dedahkan pada rangkaian rumah anda dan biarkan ahli keluarga membukanya pada peranti masing-masing.

Mahukan lebih daripada pengekodan? Tukarkannya menjadi [pembantu peribadi](personal-assistant.md) khusus yang mengenali siapa anda dan hidup pada mesin anda — seperti OpenClaw atau Hermes anda sendiri.

> 💡 **Petua pro:** Pasang pi-web sebagai PWA dari Chrome/Edge (klik ikon pemasangan dalam bar alamat) atau Safari (Kongsi → Tambah ke Dock). Ia menjadi tidak dapat dibezakan daripada aplikasi asli.

---

## Apa yang anda boleh lakukan dengan pi-web

| | |
|---|---|
| 📱 **PWA** | Pasang pi-web sebagai Progressive Web App pada desktop, telefon atau tablet untuk rasa seperti aplikasi asli. |
| 🔄 **Sambung sesi** | Sambung semula mana-mana perbualan tepat di tempat anda berhenti — teks, imej, pertukaran model dan tahap pemikiran, semuanya dari pelayar. |
| 🆕 **Mulakan sesi baharu** | Cipta sesi baharu untuk mana-mana laluan projek, terus dari UI web. |
| 📡 **Strim langsung** | Tonton respons pi mengalir dalam masa nyata dengan kependaman ~ms. Mod ikut mengekalkan anda pada yang terkini. |
| 🎯 **Pandu & beratur** | Hantar mesej susulan semasa pi masih berfungsi untuk memandu respons semasa, atau beratur mesej (dengan imej) untuk dihantar apabila ia selesai. Mesej beratur disimpan pada pelayan, jadi ia tetap dihantar walaupun anda menutup pelayar. |
| ⚡ **Arahan garis miring & @sebutan** | Taip `/` untuk memilih templat prompt atau kemahiran, atau `@` untuk melengkapkan fail atau folder dari projek secara automatik. |
| ❓ **Kad soalan** | Apabila pi bertanya soalan pilihan berbilang, jawab dengan mengklik pilihan. |
| 🌲 **Paparan pokok** | Navigasi pokok mesej asli pi dalam tab Garis Besar — lihat struktur perbualan penuh, lompat ke mana-mana cabang, tapisnya dan labelkan entri yang anda mahu cari semula. |
| 🔀 **Cabang & klon** | Cabangkan sesi dari mana-mana mesej untuk meneroka arah lain tanpa kehilangan tempat anda, atau klon keseluruhan sesi. |
| 🔍 **Semak imbas & cari** | Semak imbas sesi mengikut projek di bar sisi, cari mengikut nama, atau lompat dengan `⌘K` — keseluruhan sejarah sesi anda sekilas pandang. Pilih projek yang dipaparkan dari Urus Projek. |
| 🗄️ **Namakan semula, arkib & padam** | Namakan semula sesi, dan arkibkan atau padamkan sesi atau keseluruhan projek, dari bar sisi. Sesi diarkibkan kekal dalam bahagian Arkib sehingga anda memulihkannya. |
| 🏷️ **Tajuk automatik** | Sesi menamakan sendiri. Didayakan secara lalai dengan heuristik terbina dalam percuma; pilih model dalam Tetapan untuk tajuk yang lebih pintar. |
| 🌿 **Integrasi Git** | Lihat dan namakan semula cabang semasa, dan minta pi untuk commit & push, buka PR draf, atau gabungkannya — terus dari penyampai sesi. |
| 🧾 **Semakan diff** | Buka diff pokok kerja yang belum di-commit (terpisah atau bersatu), tinggalkan komen pada baris, dan hantar semakan kepada pi. |
| 📦 **Artifak** | Fail yang ditulis oleh pi dan blok kod yang lebih besar, dikumpulkan dalam tab bar sisi untuk dibaca, disalin atau dimuat turun. HTML, SVG dan Markdown mempunyai pratonton. |
| 📝 **Papan conteng** | Catat nota, senarai tugasan atau fikiran pantas bersama sesi anda tanpa bertukar aplikasi. |
| 💬 **Anotasi** | Serlahkan dan komen pada mana-mana bahagian sesi atau artifak, kemudian hantar nota anda kepada pi — bagus untuk semakan kod, maklum balas atau penanda momen penting. |
| 🗨️ **Sembang btw** | Buka sembang sisi terapung untuk soalan pantas tanpa mengganggu sesi yang anda sedang ikuti. |
| 📊 **Penggunaan & konteks** | Lihat sejauh mana tetingkap konteks penuh dari penggubah, dan pecahan token, kos serta setiap model bagi sesi dari menu sesi. |
| 🗓️ **Jadual** | Jalankan prompt mengikut pemasa — setiap jam, harian, hari bekerja, mingguan, atau ungkapan cron — dari halaman `/schedules`. Setiap larian memulakan sesi baharu. |
| 🎨 **Tema & penyesuaian** | Gelap, Cerah, Nord, Dracula, atau tema tersuai anda sendiri. Pilih fon antara muka, kandungan dan kod serta saiznya, dan tetapkan sama ada pemikiran dan panggilan alat dipaparkan secara lalai — jadikan pi-web terasa *milik anda*. |
| 🌐 **Berbilang bahasa** | 14 bahasa terbina dalam (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Tambah bahasa tersuai anda sendiri dari Tetapan. |
| 🔌 **Pelayan MCP** | Tambah, edit, nyahdayakan atau buang pelayan MCP global anda dari Tetapan dan bukannya mengedit `mcp.json` secara manual. Sesi baharu mengambil perubahan itu; hantar `/reload` dalam sesi yang sedang berjalan. |
| 🐱 **Kesejahteraan & pomodoro** | Terlalu banyak pengekodan secara santai tidak sihat. Pemasa pomodoro terbina dalam dengan rakan kucing dan peringatan tidur untuk mengekalkan keseimbangan anda. |
| 📤 **Kongsi & eksport** | Muat turun sesi sebagai JSONL, atau kongsi snapshot statik sebagai GitHub Gist rahsia dengan pautan pratonton `pi.dev`. Salin pautan ke mana-mana mesej tunggal. |
| 🔔 **Pemberitahuan** | Bunyi dan pemberitahuan apabila respons sedia, dengan pilihan bunyi loceng — kekal dimaklumkan walaupun pi-web berada dalam tab lain. Melalui HTTPS anda juga mendapat pemberitahuan tolakan. |
| 🌍 **Akses jauh** | Capai pi-web dari mana-mana peranti dalam tailnet anda melalui Tailscale HTTPS, dilindungi oleh token. `/remote` dalam pi menunjukkan kod QR untuk diimbas. |
| 🖥️ **Penyerahan terminal** | Salin arahan `pi --session` untuk menyambung sesi dalam terminal. pi terminal pada sesi yang sama menunjukkan jawapan pi-web mengalir secara langsung, dan `/refresh` menarik masuk mesej yang ditulis dari pelayar. |
| ⬆️ **Kemas kini dalam aplikasi** | Semak versi baharu dan kemas kini & mulakan semula dari menu sesi (desktop). |
| ⌨️ **Pintasan papan kekunci** | Navigasi gaya Vim, tindakan pantas — [rujukan penuh →](keyboard-shortcuts.md) |
| 🤖 **Pembantu peribadi** | Tukarkan pi-web menjadi pembantu AI anda sendiri yang hidup pada komputer anda — seperti OpenClaw atau Hermes. [Sediakannya →](personal-assistant.md) |
| 🗓️ **Bercakap dengan jadual** | Dari sesi pi, sebut “tambah jadual pada 2 pagi waktu Singapura untuk …” — `/skill:pi-web-schedule`. |
| 📝 **Bercakap dengan nota & tetapan** | “Tulis ini dalam nota” (`/skill:pi-web-notes`) atau “tukar ke mod gelap” (`/skill:pi-web-settings`). |

---

## Navigasi pantas

| Jika anda mencari… | Baca |
|---|---|
| Cara memasang, mengkonfigurasi dan menggunakan pi-web | [install.md](install.md) |
| Gunakan pi-web sebagai pembantu peribadi | [personal-assistant.md](personal-assistant.md) |
| Rujukan pintasan papan kekunci | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Mengapa pi-web wujud | [why.md](why.md) |
| Apa yang akan datang seterusnya | [roadmap.md](roadmap.md) |
| Menghadapi masalah pemasangan? Biarkan LLM anda membetulkannya — tampal pautan llm-debug.md kepada mereka | [llm-debug.md](llm-debug.md) |

---

## Tangkapan skrin

| Desktop | Mudah alih |
|---|---|
| ![Desktop](../assets/pi-web-desktop-screenshot.png) | ![Mudah alih](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Penaja

pi-web dibina dengan penuh kasih sayang dan banyak malam yang larut. Saya membayar pelan pengekodan (Claude Code, OpenCode, dll.) dari poket sendiri untuk memastikan projek ini terus maju. Jika pi-web berguna untuk anda, sokongan anda amat bermakna.

**Cara untuk membantu:**

- 💰 **[Taja di GitHub](https://github.com/sponsors/setkyar)** — bantu menampung kos alat yang memungkinkan ini
- ☕ **[Belikan saya kopi](https://buymeacoffee.com/setkyar)** — setiap sedikit amat bermakna
- ⭐ **Beri bintang pada repo** — ia percuma dan membantu lebih ramai orang menemui pi-web
- 📢 **Kongsi dengan rakan & keluarga** — jika anda kenal seseorang yang akan menyukai pi-web, kongsikan kepada mereka

Tidak mampu menaja? Tidak mengapa sama sekali — bintang dan perkongsian sudah sangat bermakna. Terima kasih kerana berada di sini. 🙏

---

Selamat mengekod! 🚀
