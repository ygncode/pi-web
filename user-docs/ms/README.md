# Selamat datang ke pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · **Bahasa Melayu** · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Terfikir untuk mencuba pi-web? Teruskan — anda pasti akan menyukainya.**

pi-web ialah UI web dan PWA yang menarik untuk [pi](https://pi.dev) — ejen pengekodan AI sumber terbuka. Anda boleh menyemak imbas, membaca dan menyambung sesi pi anda daripada mana-mana pelayar, pada apa-apa peranti, dengan ciri-ciri berguna di setiap langkah.

**pi-web dibina untuk dua jenis pengguna:**

- 🧑‍💻 **Untuk pembangun** — yang sentiasa menggunakan terminal tetapi mahu menyambung sesi dari telefon, menyerahkan tugas kepada pelayan jauh, atau memantau tugasan yang berjalan lama dari mana-mana.
- ✨ **Untuk bukan pembangun** — yang hanya mahukan aplikasi AI yang cantik dan berfungsi. Buka, taip, teruskan. Tiada terminal, tiada SSH, tiada kekeliruan. Seperti alat AI yang paling mesra pengguna, tetapi dengan pilihan model dan kebebasan sumber terbuka.

---

## Mengapa pi-web?

Anda sudah pun asyik bekerja dengan pi di terminal. pi-web membantu anda meneruskan momentum itu apabila anda meninggalkan meja:

- **Sambung dari mana-mana** — teruskan sesi dari telefon, tablet atau komputer lain. Tiada SSH, tiada Termius — hanya buka pelayar anda.
- **Ruang kerja berbilang sesi** — mulakan kerja dalam satu sesi sambil memantau sesi lain. Semak imbas mengikut projek, cari mengikut nama dan temukan perkara yang diperlukan dengan pantas.
- **Asas sumber terbuka** — pi sepenuhnya sumber terbuka dan tidak terikat kepada penyedia tertentu. Anda tidak terkunci pada satu model atau vendor. pi-web juga sumber terbuka.
- **Akses jauh yang selamat** — pengesahan token terbina dalam membolehkan anda mendedahkannya pada LAN atau Tailscale tanpa risau.
- **Kongsi kerja anda** — kongsi sesi sebagai petikan statik dalam GitHub Gist rahsia, atau muat turunnya sebagai JSONL.

> Ingin tahu kisah di sebaliknya? [Baca sebab kami membinanya →](why.md)

---

## pi-web sebagai ruang kerja AI peribadi anda 🏠

pi-web ialah PWA (Progressive Web App), jadi anda boleh **memasangnya seperti aplikasi natif** pada desktop, komputer riba, telefon atau tablet — tanpa perlu gedung aplikasi. Pada desktop, ia dibuka dalam tetingkapnya sendiri tanpa bingkai pelayar, jadi rupa dan rasanya seperti aplikasi desktop sebenar.

Anggaplah ia sebagai **Claude Cowork milik anda sendiri** — ruang kerja AI peribadi yang berada pada mesin anda — cuma ia sumber terbuka dan tidak terikat pada model tertentu:

- **Anda memiliki keseluruhan timbunan teknologi.** Pilih mana-mana model dan tukar bila-bila masa. Jalankan model tempatan dan data anda tidak akan meninggalkan mesin anda.
- **Orang yang kurang mahir teknikal pun boleh menggunakannya.** Sediakan pi-web pada mesin mereka, tunjukkan cara menggunakannya sekali, dan mereka boleh terus menggunakannya. Ibu bapa, pasangan, rakan yang kurang mahir teknologi — tiada terminal, tiada SSH, hanya antara muka sembang yang biasa.
- **Satu persediaan, ramai pengguna.** Pasangnya pada desktop anda dan kongsi skrin, atau dedahkannya pada rangkaian rumah supaya ahli keluarga boleh membukanya pada peranti masing-masing.

Mahukan lebih daripada pengekodan? Jadikannya [pembantu peribadi](personal-assistant.md) khusus yang mengenali diri anda dan berada pada mesin anda — seperti OpenClaw atau Hermes milik anda sendiri.

> 💡 **Petua pro:** Pasang pi-web sebagai PWA daripada Chrome/Edge (klik ikon pasang pada bar alamat) atau Safari (Kongsi → Tambah ke Dock). Ia akan kelihatan sama seperti aplikasi natif.

---

## Perkara yang boleh anda lakukan dengan pi-web

| | |
|---|---|
| 📱 **PWA** | Pasang pi-web sebagai Progressive Web App pada desktop, telefon atau tablet untuk pengalaman seperti aplikasi natif. |
| 🔄 **Sambung sesi** | Sambung semula mana-mana perbualan tepat dari tempat anda berhenti — teks, imej, pertukaran model dan tahap pemikiran, semuanya daripada pelayar. |
| 🆕 **Mulakan sesi baharu** | Cipta sesi baharu untuk mana-mana laluan projek, terus daripada UI web. |
| 📡 **Penstriman langsung** | Tonton respons pi distrim dalam masa nyata dengan kependaman sekitar ~ms. Mod ikut memastikan paparan sentiasa pada bahagian terkini. |
| 🎯 **Arahkan & bariskan** | Hantar susulan semasa pi masih bekerja untuk mengarahkan respons semasa, atau bariskan mesej (berserta imej) untuk dihantar apabila ia selesai. Mesej yang dibariskan disimpan pada pelayan, jadi ia tetap dihantar jika anda menutup pelayar. |
| ⚡ **Perintah slash & @sebutan** | Taip `/` untuk memilih templat gesaan atau kemahiran, atau `@` untuk melengkapkan nama fail atau folder daripada projek secara automatik. `/compact` memadatkan konteks; tambahkan arahan selepasnya untuk menentukan perkara yang perlu dikekalkan dalam ringkasan. |
| ❓ **Kad soalan** | Apabila pi mengemukakan soalan aneka pilihan, jawab dengan mengklik pilihan. |
| 🌲 **Paparan pepohon** | Navigasi pepohon mesej natif pi dalam tab Outline — lihat struktur penuh perbualan, lompat ke mana-mana cabang, tapisnya dan labelkan entri yang mahu dicari semula. |
| 🔀 **Cabang & klon** | Cabangkan sesi daripada mana-mana mesej untuk meneroka arah berbeza tanpa kehilangan tempat anda, atau klon seluruh sesi. |
| 🔍 **Semak imbas & cari** | Semak imbas sesi mengikut projek dalam bar sisi, cari mengikut nama atau lompat dengan `⌘K` — seluruh sejarah sesi anda sepintas lalu. Pilih projek yang dipaparkan melalui Manage Projects. |
| 🗄️ **Namakan semula, arkibkan & padam** | Namakan semula sesi, serta arkibkan atau padam sesi atau seluruh projek daripada bar sisi. Sesi yang diarkibkan kekal dalam bahagian Archive sehingga dipulihkan. |
| 🏷️ **Tajuk automatik** | Sesi menamakan dirinya sendiri. Dihidupkan secara lalai dengan heuristik terbina dalam yang percuma; pilih model dalam Settings untuk tajuk yang lebih bijak. |
| 🌿 **Integrasi Git** | Lihat dan namakan semula cabang semasa, serta minta pi membuat commit & push, membuka PR draf atau menggabungkannya — terus daripada pemapar sesi. |
| 🧾 **Semakan diff** | Buka diff pepohon kerja yang belum di-commit (berpecah atau seragam), tinggalkan komen pada baris dan hantar semakan kepada pi. |
| 📦 **Artifak** | Fail yang ditulis pi dan blok kod yang lebih besar dikumpulkan dalam tab bar sisi untuk dibaca, disalin atau dimuat turun. HTML, SVG dan Markdown mempunyai pratonton. |
| 📝 **Pad contengan** | Catat nota, tugasan atau fikiran ringkas bersama sesi anda tanpa bertukar aplikasi. |
| 💬 **Anotasi** | Serlahkan dan komen pada mana-mana bahagian sesi atau artifak, kemudian hantar nota anda kepada pi — sesuai untuk semakan kod, maklum balas atau menanda detik penting. |
| 🗨️ **Sembang btw** | Buka sembang sisi terapung untuk soalan ringkas tanpa mengganggu sesi yang sedang anda gunakan. |
| 📊 **Penggunaan & konteks** | Lihat tahap kepenuhan tetingkap konteks daripada penggubah, serta token sesi, kos dan pecahan mengikut model daripada menu sesi. Klik gelang konteks dan pilih **Padatkan konteks** untuk meringkaskan mesej lama dan mengosongkan ruang; pi juga melakukannya sendiri apabila konteks hampir penuh. |
| 🗓️ **Jadual** | Jalankan gesaan mengikut pemasa — setiap jam, harian, hari bekerja, mingguan atau ungkapan cron — daripada halaman `/schedules`. Setiap larian memulakan sesi baharu. |
| 🎨 **Tema & penyesuaian** | Gelap, Cerah, Nord, Dracula, Krismas 2026, Tahun Baharu 2027 atau tema anda sendiri: tambah seberapa banyak yang anda mahu daripada Settings, dengan meletakkan fail CSS dalam folder atau meminta pi menciptanya. Pilih fon antara muka, kandungan dan kod serta saiznya, dan tetapkan sama ada pemikiran dan panggilan alat dipaparkan secara lalai — jadikan pi-web terasa seperti *milik anda*. |
| 🎉 **Ucapan bermusim** | Ucapan ringkas pada Tahun Baharu, dipaparkan sekali dan hilang selepas beberapa saat. Matikannya dalam Settings → Appearance. |
| 🌐 **Berbilang bahasa** | 14 bahasa terbina dalam (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Tambahkan bahasa tersuai anda sendiri daripada Settings. |
| 🔌 **Pelayan MCP** | Tambah, edit, nyahdayakan atau buang pelayan MCP global anda daripada Settings, tanpa perlu mengedit `mcp.json` secara manual. Sesi baharu akan menggunakan perubahan tersebut; hantar `/reload` dalam sesi yang sedang berjalan. |
| 🐱 **Kesejahteraan & pomodoro** | Terlalu banyak pengekodan ikut gerak hati tidak sihat. Pemasa pomodoro terbina dalam dengan teman kucing dan peringatan tidur membantu anda kekal seimbang. |
| 📤 **Kongsi & eksport** | Muat turun sesi sebagai JSONL, atau kongsi petikan statik sebagai GitHub Gist rahsia dengan pautan pratonton `pi.dev`. Salin pautan ke mana-mana mesej tunggal. |
| 🔔 **Pemberitahuan** | Bunyi dan pemberitahuan apabila respons sedia, dengan pilihan bunyi loceng — kekal maklum walaupun pi-web berada dalam tab lain. Melalui HTTPS, anda juga mendapat pemberitahuan push. |
| 🌍 **Akses jauh** | Akses pi-web daripada mana-mana peranti pada tailnet anda melalui Tailscale HTTPS, dilindungi token. `/remote` dalam pi memaparkan kod QR untuk diimbas. |
| 🖥️ **Serahan kepada terminal** | Salin perintah `pi --session` untuk menyambung sesi dalam terminal. Pi terminal yang menggunakan sesi sama memaparkan respons pi-web secara langsung, dan `/refresh` mengambil mesej yang ditulis daripada pelayar. |
| ⬆️ **Kemas kini dalam aplikasi** | Semak versi baharu dan kemas kini serta mulakan semula daripada menu sesi (desktop). |
| ⌨️ **Pintasan papan kekunci** | Navigasi gaya Vim, tindakan pantas — [rujukan penuh →](keyboard-shortcuts.md) |
| 🤖 **Pembantu peribadi** | Jadikan pi-web pembantu AI anda sendiri yang berada pada komputer anda — seperti OpenClaw atau Hermes. [Sediakan →](personal-assistant.md) |
| 🗣️ **Berbual dengan pi-web** | Daripada sesi pi, katakan “jadualkan pada pukul 2 pagi waktu Singapura untuk …”, “namakan semula sesi ini”, “mulakan sesi dalam ~/blog dan minta ia …”, “tulis ini dalam nota” atau “tukar kepada mod gelap” — `/skill:pi-web`. |

---

## Navigasi pantas

| Jika anda mencari… | Baca |
|---|---|
| Cara memasang, mengkonfigurasi dan menggunakan pi-web | [install.md](install.md) |
| Menggunakan pi-web sebagai pembantu peribadi | [personal-assistant.md](personal-assistant.md) |
| Rujukan pintasan papan kekunci | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Sebab pi-web diwujudkan | [why.md](why.md) |
| Perkara yang akan datang | [roadmap.md](roadmap.md) |
| Menghadapi masalah pemasangan? Minta LLM anda membaikinya — tampalkan pautan llm-debug.md kepadanya | [llm-debug.md](llm-debug.md) |

---

## Tangkapan skrin

| Desktop | Mudah alih |
|---|---|
| ![Desktop](../assets/pi-web-desktop-screenshot.png) | ![Mudah alih](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Penaja

pi-web dibina dengan penuh kasih sayang dan banyak malam yang panjang. Saya membayar sendiri pelan pengekodan (Claude Code, OpenCode dan sebagainya) untuk memastikan projek ini terus maju. Jika pi-web berguna kepada anda, sokongan anda amat bermakna.

**Cara membantu:**

- 💰 **[Taja di GitHub](https://github.com/sponsors/setkyar)** — bantu menampung kos alat yang memungkinkan semua ini
- ☕ **[Belanja saya kopi](https://buymeacoffee.com/setkyar)** — sedikit sebanyak tetap membantu
- ⭐ **Beri bintang pada repo** — percuma dan membantu lebih ramai orang menemui pi-web
- 📢 **Kongsi dengan rakan & keluarga** — jika anda kenal seseorang yang akan menyukai pi-web, kongsikannya dengan mereka

Tidak dapat menaja? Tidak mengapa — bintang dan perkongsian sangat membantu. Terima kasih kerana bersama kami. 🙏

---

Selamat mengekod! 🚀
