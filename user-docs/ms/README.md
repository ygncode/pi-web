# Selamat datang ke pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · **Bahasa Melayu** · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Terfikir nak cuba pi-web? Cubalah — anda pasti jatuh cinta.**

pi-web ialah UI web dan PWA yang cantik untuk [pi](https://pi.dev) — ejen pengekodan AI sumber terbuka. Ia membolehkan anda melayari, membaca dan menyambung sesi pi anda dari mana-mana pelayar, pada mana-mana peranti, dengan ciri-ciri yang difikirkan dengan teliti di setiap sudut.

**pi-web dibina untuk dua jenis orang:**

- 🧑‍💻 **Untuk pembangun** — yang hidup dalam terminal tetapi mahu menyambung sesi dari telefon bimbit, menyerahkan kerja kepada pelayan jauh, atau memantau tugasan yang berjalan lama dari mana-mana sahaja.
- ✨ **Untuk bukan pembangun** — yang cuma mahu aplikasi AI yang cantik dan berfungsi. Buka, taip, santai. Tiada terminal, tiada SSH, tiada kekeliruan. Seperti alatan AI yang paling mesra pengguna, tetapi dengan pilihan model dan kebebasan sumber terbuka.

---

## Mengapa pi-web?

Anda sudah pun rancak bekerja dengan pi di terminal anda. pi-web mengekalkan momentum itu apabila anda meninggalkan meja:

- **Sambung dari mana-mana** — teruskan sesi dari telefon, tablet atau komputer lain. Tiada SSH, tiada Termius — buka sahaja pelayar anda.
- **Ruang kerja berbilang sesi** — mulakan kerja dalam satu sesi sambil memerhati strim sesi lain. Layari mengikut projek, cari mengikut nama, temui apa yang anda perlukan dengan pantas.
- **Asas sumber terbuka** — pi ialah sumber terbuka sepenuhnya dan tidak terikat pada mana-mana penyedia. Anda tidak terkunci pada satu model atau vendor. pi-web juga sumber terbuka.
- **Akses jauh yang selamat** — pengesahan token terbina dalam supaya anda boleh mendedahkannya pada LAN atau Tailscale tanpa risau.
- **Kongsi hasil kerja anda** — kongsi sesi sebagai petikan statik dalam GitHub Gist rahsia, atau muat turunnya sebagai JSONL.

> Ingin tahu kisah di sebaliknya? [Baca mengapa kami membinanya →](why.md)

---

## pi-web sebagai ruang kerja AI peribadi anda 🏠

pi-web ialah PWA (Progressive Web App), jadi anda boleh **memasangnya seperti aplikasi natif** pada komputer meja, komputer riba, telefon atau tablet anda — tanpa memerlukan gedung aplikasi. Pada komputer meja ia dibuka dalam tetingkapnya sendiri tanpa bingkai pelayar, jadi rupa dan rasanya seperti aplikasi desktop sebenar.

Anggaplah ia sebagai **Claude Cowork milik anda sendiri** — ruang kerja AI peribadi yang berada pada mesin anda — cuma ia sumber terbuka dan tidak terikat pada mana-mana model:

- **Anda memiliki keseluruhan tindanan.** Pilih mana-mana model, tukar bila-bila masa anda suka. Jalankan model tempatan dan data anda tidak akan keluar dari mesin anda.
- **Orang bukan teknikal boleh menggunakannya.** Sediakan pi-web pada mesin mereka, tunjukkan cara menggunakannya sekali, dan mereka sudah boleh bergerak. Ibu bapa anda, pasangan anda, rakan anda yang bukan orang teknologi — tiada terminal, tiada SSH, cuma antara muka sembang yang biasa.
- **Satu persediaan, ramai pengguna.** Pasangkannya pada komputer meja anda dan kongsi skrin anda, atau dedahkannya pada rangkaian rumah dan biarkan ahli keluarga membukanya pada peranti masing-masing.

Mahu lebih daripada pengekodan? Jadikannya [pembantu peribadi](personal-assistant.md) khusus yang tahu siapa anda dan berada pada mesin anda — seperti OpenClaw atau Hermes milik anda sendiri.

> 💡 **Petua pro:** Pasang pi-web sebagai PWA dari Chrome/Edge (klik ikon pasang dalam bar alamat) atau Safari (Share → Add to Dock). Ia tidak dapat dibezakan daripada aplikasi natif.

---

## Apa yang anda boleh buat dengan pi-web

| | |
|---|---|
| 📱 **PWA** | Pasang pi-web sebagai Progressive Web App pada komputer meja, telefon atau tablet untuk rasa seperti aplikasi natif. |
| 🔄 **Sambung sesi** | Teruskan mana-mana perbualan tepat di tempat anda berhenti — teks, imej, penukaran model dan tahap pemikiran, semuanya dari pelayar. |
| 🆕 **Mulakan sesi baharu** | Cipta sesi baharu untuk mana-mana laluan projek, terus dari UI web. |
| 📡 **Penstriman langsung** | Tonton respons pi distrim dalam masa nyata dengan kependaman sekitar beberapa ms. Mod ikut memastikan anda sentiasa berada pada yang terkini. |
| 🎯 **Pandu & beratur** | Hantar susulan semasa pi masih bekerja untuk memandu respons semasa, atau beratur mesej (beserta imej) untuk dihantar apabila ia selesai. Mesej yang beratur disimpan pada pelayan, jadi ia tetap dihantar walaupun anda menutup pelayar. |
| ⚡ **Arahan slash & @sebutan** | Taip `/` untuk memilih templat gesaan atau kemahiran, atau `@` untuk autolengkap fail atau folder daripada projek. |
| ❓ **Kad soalan** | Apabila pi bertanya soalan aneka pilihan, jawab dengan mengklik satu pilihan. |
| 🌲 **Paparan pokok** | Navigasi pokok mesej natif pi dalam tab Outline — lihat struktur perbualan penuh, lompat ke mana-mana cabang, tapisnya, dan labelkan entri yang anda mahu cari semula. |
| 🔀 **Fork & klon** | Fork sesi dari mana-mana mesej untuk meneroka arah lain tanpa kehilangan tempat anda, atau klon keseluruhan sesi. |
| 🔍 **Layari & cari** | Layari sesi mengikut projek dalam bar sisi, cari mengikut nama, atau lompat dengan `⌘K` — seluruh sejarah sesi anda dalam sekali pandang. Pilih projek yang dipaparkan daripada Manage Projects. |
| 🗄️ **Namakan semula, arkib & padam** | Namakan semula sesi, serta arkibkan atau padam sesi atau seluruh projek, dari bar sisi. Sesi yang diarkibkan kekal dalam bahagian Archive sehingga anda memulihkannya. |
| 🏷️ **Tajuk automatik** | Sesi menamakan dirinya sendiri. Dihidupkan secara lalai dengan heuristik terbina dalam yang percuma; pilih model dalam Settings untuk tajuk yang lebih bijak. |
| 🌿 **Integrasi Git** | Lihat dan namakan semula cabang semasa, dan minta pi commit & push, membuka draf PR, atau menggabungkannya — terus dari pemapar sesi. |
| 🧾 **Semakan diff** | Buka diff pepohon kerja yang belum di-commit (terpisah atau disatukan), tinggalkan komen pada baris, dan hantar semakan itu kepada pi. |
| 📦 **Artifak** | Fail yang ditulis pi dan blok kod yang lebih besar, dikumpulkan dalam tab bar sisi untuk dibaca, disalin atau dimuat turun. HTML, SVG dan Markdown mempunyai pratonton. |
| 📝 **Pad conteng** | Catat nota, senarai tugasan atau idea ringkas di sebelah sesi anda tanpa bertukar aplikasi. |
| 💬 **Anotasi** | Serlahkan dan komen pada mana-mana bahagian sesi atau artifak, kemudian hantar nota anda kepada pi — sesuai untuk semakan kod, maklum balas atau menanda detik penting. |
| 🗨️ **Sembang btw** | Buka sembang sisi terapung untuk soalan ringkas tanpa mengganggu sesi yang anda sedang gunakan. |
| 📊 **Penggunaan & konteks** | Lihat sejauh mana tetingkap konteks telah penuh daripada ruang karang, serta pecahan token, kos dan setiap model bagi sesi daripada menu sesi. |
| 🗓️ **Jadual** | Jalankan gesaan mengikut pemasa — setiap jam, setiap hari, hari bekerja, setiap minggu, atau ungkapan cron — dari halaman `/schedules`. Setiap larian memulakan sesi baharu. |
| 🎨 **Tema & penyesuaian** | Dark, Light, Nord, Dracula, Christmas 2026, New Year 2027, atau tema anda sendiri: tambah seberapa banyak yang anda suka daripada Settings, dengan meletakkan fail CSS ke dalam folder, atau dengan meminta pi membuatnya. Pilih fon antara muka, kandungan dan kod serta saiznya, dan tetapkan sama ada pemikiran dan panggilan alat dipaparkan secara lalai — jadikan pi-web terasa *milik anda*. |
| 🌐 **Berbilang bahasa** | 14 bahasa terbina dalam (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Tambah bahasa tersuai anda sendiri daripada Settings. |
| 🔌 **Pelayan MCP** | Tambah, sunting, lumpuhkan atau buang pelayan MCP global anda daripada Settings tanpa perlu menyunting `mcp.json` secara manual. Sesi baharu akan menggunakan perubahan itu; hantar `/reload` dalam sesi yang sudah berjalan. |
| 🐱 **Kesejahteraan & pomodoro** | Terlalu banyak vibe coding tidak sihat. Pemasa pomodoro terbina dalam dengan teman kucing dan peringatan tidur untuk memastikan hidup anda seimbang. |
| 📤 **Kongsi & eksport** | Muat turun sesi sebagai JSONL, atau kongsi petikan statik sebagai GitHub Gist rahsia dengan pautan pratonton `pi.dev`. Salin pautan ke mana-mana mesej tunggal. |
| 🔔 **Pemberitahuan** | Bunyi dan pemberitahuan apabila respons sudah sedia, dengan pilihan loceng — kekal mengikuti perkembangan walaupun pi-web berada dalam tab lain. Melalui HTTPS anda juga mendapat pemberitahuan tolak. |
| 🌍 **Akses jauh** | Capai pi-web dari mana-mana peranti dalam tailnet anda melalui Tailscale HTTPS, dilindungi oleh token. `/remote` dalam pi memaparkan kod QR untuk diimbas. |
| 🖥️ **Serahan ke terminal** | Salin arahan `pi --session` untuk menyambung sesi dalam terminal. pi terminal pada sesi yang sama memaparkan jawapan pi-web yang distrim secara langsung, dan `/refresh` menarik masuk mesej yang ditulis dari pelayar. |
| ⬆️ **Kemas kini dalam aplikasi** | Semak versi baharu dan kemas kini & mulakan semula daripada menu sesi (desktop). |
| ⌨️ **Pintasan papan kekunci** | Navigasi gaya Vim, tindakan pantas — [rujukan penuh →](keyboard-shortcuts.md) |
| 🤖 **Pembantu peribadi** | Jadikan pi-web pembantu AI anda sendiri yang berada pada komputer anda — seperti OpenClaw atau Hermes. [Sediakannya →](personal-assistant.md) |
| 🗣️ **Bercakap dengan pi-web** | Daripada sesi pi, katakan “add a schedule at 2am Singapore time to …”, “rename this session”, “start a session in ~/blog and ask it to …”, “write this in the notes” atau “switch to dark mode” — `/skill:pi-web`. |

---

## Navigasi pantas

| Jika anda mencari… | Baca |
|---|---|
| Cara memasang, mengkonfigurasi dan menggunakan pi-web | [install.md](install.md) |
| Menggunakan pi-web sebagai pembantu peribadi | [personal-assistant.md](personal-assistant.md) |
| Rujukan pintasan papan kekunci | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Mengapa pi-web wujud | [why.md](why.md) |
| Apa yang akan datang | [roadmap.md](roadmap.md) |
| Ada masalah pemasangan? Biar LLM anda membaikinya — tampal pautan llm-debug.md kepadanya | [llm-debug.md](llm-debug.md) |

---

## Tangkapan skrin

| Desktop | Mudah alih |
|---|---|
| ![Desktop](../assets/pi-web-desktop-screenshot.png) | ![Mudah alih](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Taja

pi-web dibina dengan kasih sayang dan banyak malam yang panjang. Saya membayar pelan pengekodan (Claude Code, OpenCode, dan sebagainya) dari poket sendiri untuk memastikan projek ini terus bergerak. Jika pi-web berguna kepada anda, sokongan anda amat bermakna.

**Cara untuk membantu:**

- 💰 **[Taja di GitHub](https://github.com/sponsors/setkyar)** — bantu menampung alatan yang membolehkan semua ini
- ☕ **[Belanja saya kopi](https://buymeacoffee.com/setkyar)** — setiap sumbangan kecil sangat membantu
- ⭐ **Beri bintang pada repo** — ia percuma dan membantu lebih ramai orang menemui pi-web
- 📢 **Kongsi dengan rakan & keluarga** — jika anda kenal seseorang yang akan sukakan pi-web, hantarkan kepada mereka

Tidak dapat menaja? Tak mengapa langsung — satu bintang dan satu perkongsian sudah sangat bermakna. Terima kasih kerana berada di sini. 🙏

---

Selamat mengekod! 🚀
