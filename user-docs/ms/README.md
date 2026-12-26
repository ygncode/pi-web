# Selamat datang ke pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · **Bahasa Melayu** · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Terfikir untuk mencuba pi-web? Cubalah — anda pasti jatuh cinta.**

pi-web ialah UI web dan PWA yang cantik untuk [pi](https://pi.dev) — ejen pengekodan AI sumber terbuka. Ia membolehkan anda menyemak imbas, membaca dan menyambung sesi pi anda dari mana-mana pelayar, pada mana-mana peranti, dengan ciri yang difikirkan rapi di setiap sudut.

**pi-web dibina untuk dua jenis orang:**

- 🧑‍💻 **Untuk pembangun** — yang hidup dalam terminal tetapi mahu menyambung sesi dari telefon mudah alih, menyerahkan kerja kepada pelayan jauh, atau memantau tugas yang berjalan lama dari mana-mana sahaja.
- ✨ **Untuk bukan pembangun** — yang hanya mahukan aplikasi AI yang cantik dan berfungsi. Buka, taip, layan. Tiada terminal, tiada SSH, tiada kekeliruan. Seperti alat AI yang paling mesra pengguna, tetapi dengan pilihan model dan kebebasan sumber terbuka.

---

## Mengapa pi-web?

Anda sudah pun hanyut dalam rentak kerja dengan pi di terminal anda. pi-web mengekalkan momentum itu apabila anda meninggalkan meja:

- **Sambung dari mana-mana** — teruskan sesi dari telefon, tablet atau komputer lain. Tiada SSH, tiada Termius — hanya buka pelayar anda.
- **Ruang kerja berbilang sesi** — mulakan kerja dalam satu sesi sambil menonton sesi lain distrim. Semak imbas mengikut projek, cari mengikut nama, temui apa yang anda perlukan dengan pantas.
- **Asas sumber terbuka** — pi ialah sumber terbuka sepenuhnya dan tidak terikat kepada mana-mana penyedia. Anda tidak terkunci pada satu model atau vendor. pi-web juga sumber terbuka.
- **Akses jauh yang selamat** — pengesahan token terbina dalam supaya anda boleh mendedahkannya pada LAN atau Tailscale anda tanpa risau.
- **Simpan sesi anda** — muat turun mana-mana sesi sebagai JSONL.

> Ingin tahu kisah di sebaliknya? [Baca sebab kami membinanya →](why.md)

---

## pi-web sebagai ruang kerja AI peribadi anda 🏠

pi-web ialah PWA (Progressive Web App), jadi anda boleh **memasangnya seperti aplikasi natif** pada desktop, komputer riba, telefon atau tablet anda — tidak perlu gedung aplikasi. Pada desktop, ia dibuka dalam tetingkapnya sendiri tanpa bingkai pelayar, jadi rupa dan rasanya seperti aplikasi desktop sebenar.

Anggaplah ia sebagai **Claude Cowork anda sendiri** — ruang kerja AI peribadi yang berada pada mesin anda — cuma ia sumber terbuka dan tidak terikat kepada mana-mana model:

- **Anda memiliki keseluruhan tindanan.** Pilih mana-mana model, tukar bila-bila masa anda suka. Jalankan model setempat dan data anda tidak akan meninggalkan mesin anda.
- **Orang bukan teknikal boleh menggunakannya.** Sediakan pi-web pada mesin mereka, tunjukkan cara menggunakannya sekali, dan mereka sudah boleh bermula. Ibu bapa anda, pasangan anda, rakan anda yang bukan teknikal — tiada terminal, tiada SSH, hanya antara muka sembang yang biasa.
- **Satu persediaan, ramai pengguna.** Pasang pada desktop anda dan kongsi skrin anda, atau dedahkannya pada rangkaian rumah anda dan biarkan ahli keluarga membukanya pada peranti mereka sendiri.

Mahu lebih daripada pengekodan? Jadikannya [pembantu peribadi](personal-assistant.md) khusus yang mengenali anda dan berada pada mesin anda — seperti OpenClaw atau Hermes anda sendiri.

> 💡 **Petua pro:** Pasang pi-web sebagai PWA dari Chrome/Edge (klik ikon pasang pada bar alamat) atau Safari (Share → Add to Dock). Ia menjadi tidak dapat dibezakan daripada aplikasi natif.

---

## Apa yang boleh anda lakukan dengan pi-web

| | |
|---|---|
| 📱 **PWA** | Pasang pi-web sebagai Progressive Web App pada desktop, telefon atau tablet untuk rasa seperti aplikasi natif. |
| 🔄 **Sambung sesi** | Sambung mana-mana perbualan tepat di tempat anda berhenti — teks, imej, penukaran model dan tahap pemikiran, semuanya dari pelayar. |
| 🆕 **Mulakan sesi baharu** | Cipta sesi baharu untuk mana-mana laluan projek, terus dari UI web. |
| 📡 **Penstriman langsung** | Tonton respons pi distrim dalam masa nyata dengan kependaman ~ms. Mod ikut memastikan anda sentiasa berada pada yang terkini. |
| 🎯 **Pandu & baris gilir** | Hantar mesej susulan semasa pi masih bekerja untuk memandu respons semasa, atau masukkan mesej (bersama imej) ke dalam baris gilir untuk dihantar apabila ia selesai. Mesej dalam baris gilir disimpan pada pelayan, jadi ia tetap dihantar walaupun anda menutup pelayar. |
| ⚡ **Perintah slash & @mention** | Taip `/` untuk memilih templat prom atau kemahiran, atau `@` untuk melengkapkan nama fail atau folder daripada projek secara automatik. `/compact` memadatkan konteks; tambah arahan selepasnya untuk menyatakan apa yang perlu dikekalkan dalam ringkasan. |
| ❓ **Kad soalan** | Apabila pi bertanya soalan aneka pilihan, jawab dengan mengklik satu pilihan. |
| 🌲 **Paparan pokok** | Navigasi pokok mesej natif pi dalam tab Outline — lihat struktur perbualan penuh, lompat ke mana-mana cabang, tapisnya, dan labelkan entri yang anda mahu cari semula. |
| 🔀 **Fork & klon** | Fork sesi dari mana-mana mesej untuk meneroka arah lain tanpa kehilangan tempat anda, atau klon keseluruhan sesi. |
| 🔍 **Semak imbas & cari** | Semak imbas sesi mengikut projek di bar sisi, cari mengikut nama, atau lompat dengan `⌘K` — sejarah sesi penuh anda sepintas lalu. Pilih projek yang dipaparkan dari Manage Projects. |
| 🗄️ **Namakan semula, arkib & padam** | Namakan semula sesi, dan arkib atau padam sesi atau keseluruhan projek, dari bar sisi. Sesi yang diarkibkan kekal dalam bahagian Archive sehingga anda memulihkannya. |
| 🏷️ **Tajuk automatik** | Sesi menamakan dirinya sendiri. Dihidupkan secara lalai dengan heuristik terbina dalam yang percuma; pilih model dalam Settings untuk tajuk yang lebih pintar. |
| 🌿 **Integrasi Git** | Lihat dan namakan semula cabang semasa, dan minta pi melakukan commit & push, membuka draf PR, atau menggabungkannya — terus dari pemapar sesi. |
| 🧾 **Semakan diff** | Buka diff pepohon kerja yang belum di-commit (terpisah atau disatukan), tinggalkan komen pada baris, dan hantar semakan kepada pi. |
| 📦 **Artifak** | Fail yang ditulis oleh pi dan blok kod yang lebih besar, dikumpulkan dalam tab bar sisi untuk dibaca, disalin atau dimuat turun. HTML, SVG dan Markdown mempunyai pratonton. |
| 📝 **Pad nota** | Catat nota, tugasan atau buah fikiran ringkas di sisi sesi anda tanpa bertukar aplikasi. |
| 💬 **Anotasi** | Serlahkan dan komen pada mana-mana bahagian sesi atau artifak, kemudian hantar nota anda kepada pi — sesuai untuk semakan kod, maklum balas atau menandai detik penting. |
| 🗨️ **Sembang btw** | Buka sembang sampingan terapung untuk soalan ringkas tanpa mengganggu sesi semasa anda. |
| 📊 **Penggunaan & konteks** | Lihat sejauh mana tetingkap konteks telah penuh dari ruang karang mesej, serta pecahan token, kos dan setiap model bagi sesi itu dari menu sesi. Klik gelang konteks dan pilih **Compact context** untuk meringkaskan mesej lama dan mengosongkan ruang; pi juga melakukannya sendiri apabila konteks hampir penuh. |
| 🗓️ **Jadual** | Jalankan prom mengikut pemasa — setiap jam, setiap hari, hari bekerja, setiap minggu atau ungkapan cron — dari halaman `/schedules`. Setiap larian memulakan sesi baharu. |
| 🎨 **Tema & penyesuaian** | Dark, Light, Nord, Dracula, Christmas 2026, New Year 2027, atau tema anda sendiri: tambah seberapa banyak yang anda suka dari Settings, dengan meletakkan fail CSS ke dalam folder, atau dengan meminta pi membuatnya. Pilih fon antara muka, kandungan dan kod serta saiznya, dan tetapkan sama ada pemikiran dan panggilan alat dipaparkan secara lalai — jadikan pi-web terasa seperti *milik anda*. |
| 🎉 **Ucapan bermusim** | Ucapan ringkas pada Tahun Baharu, dipaparkan sekali dan hilang dalam beberapa saat. Matikannya di Settings → Appearance. |
| 🌐 **Berbilang bahasa** | 14 bahasa terbina dalam (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Tambah bahasa tersuai anda sendiri dari Settings. |
| 🔌 **Pelayan MCP** | Tambah, edit, lumpuhkan atau buang pelayan MCP global anda dari Settings tanpa perlu mengedit `mcp.json` secara manual. Sesi baharu akan menggunakan perubahan itu; hantar `/reload` dalam sesi yang sudah berjalan. |
| 🐱 **Kesejahteraan & pomodoro** | Terlalu banyak vibe coding tidak sihat. Pemasa pomodoro terbina dalam dengan teman kucing dan peringatan tidur untuk memastikan anda kekal seimbang. |
| 📤 **Eksport** | Muat turun sesi sebagai JSONL. Salin pautan ke mana-mana mesej tunggal. |
| 🔔 **Pemberitahuan** | Bunyi dan pemberitahuan apabila respons sudah sedia, dengan pilihan bunyi loceng — sentiasa ikuti perkembangan walaupun pi-web berada di tab lain. Melalui HTTPS, anda juga mendapat pemberitahuan tolak. |
| 🌍 **Akses jauh** | Capai pi-web dari mana-mana peranti pada tailnet anda melalui Tailscale HTTPS, dilindungi oleh token. `/remote` dalam pi memaparkan kod QR untuk diimbas. |
| 🗄️ **Beberapa mesin** | Gunakan sesi pi pada mesin anda yang lain dari satu pi-web, semuanya dalam satu bar sisi atau satu mesin pada satu masa. [Sediakannya →](install.md#use-your-other-machines) |
| 🖥️ **Serahan terminal** | Salin perintah `pi --session` untuk menyambung sesi dalam terminal. pi di terminal pada sesi yang sama memaparkan jawapan pi-web yang distrim secara langsung, dan `/refresh` menarik masuk mesej yang ditulis dari pelayar. |
| ⬆️ **Kemas kini dalam aplikasi** | Semak versi baharu dan kemas kini & mulakan semula dari menu sesi (desktop). |
| ⌨️ **Pintasan papan kekunci** | Navigasi gaya Vim, tindakan pantas — [rujukan penuh →](keyboard-shortcuts.md) |
| 🤖 **Pembantu peribadi** | Jadikan pi-web pembantu AI anda sendiri yang berada pada komputer anda — seperti OpenClaw atau Hermes. [Sediakannya →](personal-assistant.md) |
| 🗣️ **Bercakap dengan pi-web** | Dari sesi pi, katakan “tambah jadual pada pukul 2 pagi waktu Singapura untuk …”, “namakan semula sesi ini”, “mulakan sesi dalam ~/blog dan minta ia untuk …”, “tulis ini dalam nota” atau “tukar ke mod gelap” — `/skill:pi-web`. |

---

## Navigasi pantas

| Jika anda mencari… | Baca |
|---|---|
| Cara memasang, mengkonfigurasi dan menggunakan pi-web | [install.md](install.md) |
| Menggunakan pi-web sebagai pembantu peribadi | [personal-assistant.md](personal-assistant.md) |
| Rujukan pintasan papan kekunci | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Mengapa pi-web wujud | [why.md](why.md) |
| Apa yang akan datang | [roadmap.md](roadmap.md) |
| Menghadapi masalah pemasangan? Biarkan LLM anda membaikinya — tampalkan pautan llm-debug.md kepadanya | [llm-debug.md](llm-debug.md) |

---

## Tangkapan skrin

| Desktop | Mudah alih |
|---|---|
| ![Desktop](../assets/pi-web-desktop-screenshot.png) | ![Mudah alih](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Taja

pi-web dibina dengan kasih sayang dan banyak malam yang lewat. Saya membayar pelan pengekodan (Claude Code, OpenCode, dll.) dari poket sendiri untuk memastikan projek ini terus maju. Jika pi-web berguna kepada anda, sokongan anda amat bermakna.

**Cara untuk membantu:**

- 💰 **[Taja di GitHub](https://github.com/sponsors/setkyar)** — bantu menampung kos alat yang menjadikan semua ini mungkin
- ☕ **[Belanja saya secawan kopi](https://buymeacoffee.com/setkyar)** — setiap sumbangan kecil amat membantu
- ⭐ **Beri bintang pada repo** — ia percuma dan membantu lebih ramai orang menemui pi-web
- 📢 **Kongsi dengan rakan & keluarga** — jika anda mengenali seseorang yang pasti menyukai pi-web, kongsikan dengan mereka

Tidak dapat menaja? Tidak mengapa langsung — satu bintang dan satu perkongsian sudah sangat membantu. Terima kasih kerana berada di sini. 🙏

---

Selamat mengekod! 🚀
