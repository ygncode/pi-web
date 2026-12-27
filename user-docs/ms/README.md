# Selamat datang ke pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · **Bahasa Melayu** · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Terfikir untuk mencuba pi-web? Cubalah — anda pasti akan jatuh cinta.**

pi-web ialah UI web dan PWA yang cantik untuk [pi](https://pi.dev) — ejen pengekodan AI sumber terbuka. Ia membolehkan anda melayari, membaca dan menyambung sesi pi anda dari mana-mana pelayar, pada mana-mana peranti, dengan ciri yang difikirkan dengan teliti di setiap sudut.

**pi-web dibina untuk dua jenis pengguna:**

- 🧑‍💻 **Untuk pembangun** — yang hidup dalam terminal tetapi mahu menyambung sesi dari telefon, menyerahkan kerja kepada pelayan jauh, atau memantau tugas yang berjalan lama dari mana sahaja.
- ✨ **Untuk bukan pembangun** — yang cuma mahukan aplikasi AI cantik yang berfungsi. Buka, taip, nikmati. Tiada terminal, tiada SSH, tiada kekeliruan. Seperti alat AI yang paling mesra pengguna, tetapi dengan pilihan model dan kebebasan sumber terbuka.

---

## Mengapa pi-web?

Anda sudah pun tenggelam dalam rentak kerja bersama pi di terminal anda. pi-web mengekalkan momentum itu apabila anda beredar dari meja:

- **Sambung dari mana sahaja** — teruskan sesi dari telefon, tablet atau komputer lain. Tiada SSH, tiada Termius — cuma buka pelayar anda.
- **Ruang kerja berbilang sesi** — mulakan kerja dalam satu sesi sambil memerhati sesi lain berjalan. Layari mengikut projek, cari mengikut nama, temui apa yang anda perlukan dengan pantas.
- **Asas sumber terbuka** — pi ialah sumber terbuka sepenuhnya dan tidak terikat pada mana-mana penyedia. Anda tidak terkunci pada satu model atau vendor. pi-web juga sumber terbuka.
- **Akses jauh yang selamat** — pengesahan token terbina dalam supaya anda boleh mendedahkannya pada LAN atau Tailscale anda tanpa risau.
- **Simpan sesi anda** — muat turun mana-mana sesi sebagai JSONL.

> Ingin tahu kisah di sebaliknya? [Baca sebab kami membinanya →](why.md)

---

## pi-web sebagai ruang kerja AI peribadi anda 🏠

pi-web ialah PWA (Progressive Web App), jadi anda boleh **memasangnya seperti aplikasi asli** pada desktop, komputer riba, telefon atau tablet anda — tanpa kedai aplikasi. Pada desktop, ia dibuka dalam tetingkapnya sendiri tanpa bingkai pelayar, jadi rupa dan rasanya seperti aplikasi desktop sebenar.

Anggaplah ia sebagai **Claude Cowork anda sendiri** — ruang kerja AI peribadi yang berada pada mesin anda — cuma ia sumber terbuka dan tidak terikat pada mana-mana model:

- **Anda memiliki keseluruhan sistemnya.** Pilih mana-mana model, tukar bila-bila masa anda suka. Jalankan model tempatan dan data anda tidak akan meninggalkan mesin anda.
- **Orang bukan teknikal boleh menggunakannya.** Sediakan pi-web pada mesin mereka, tunjukkan cara menggunakannya sekali, dan mereka sudah boleh bermula. Ibu bapa anda, pasangan anda, rakan bukan teknikal anda — tiada terminal, tiada SSH, cuma antara muka sembang yang biasa.
- **Satu persediaan, ramai pengguna.** Pasang pada desktop anda dan kongsi skrin, atau dedahkannya pada rangkaian rumah anda dan biarkan ahli keluarga membukanya pada peranti mereka sendiri.

Mahu lebih daripada pengekodan? Jadikannya [pembantu peribadi](personal-assistant.md) khusus yang mengenali anda dan berada pada mesin anda — seperti OpenClaw atau Hermes anda sendiri.

> 💡 **Petua pro:** Pasang pi-web sebagai PWA dari Chrome/Edge (klik ikon pasang pada bar alamat) atau Safari (Share → Add to Dock). Ia tidak dapat dibezakan daripada aplikasi asli.

---

## Apa yang anda boleh lakukan dengan pi-web

| | |
|---|---|
| 📱 **PWA** | Pasang pi-web sebagai Progressive Web App pada desktop, telefon atau tablet untuk rasa seperti aplikasi asli. |
| 🔄 **Sambung sesi** | Teruskan mana-mana perbualan tepat di tempat anda berhenti — teks, imej, penukaran model dan tahap pemikiran, semuanya dari pelayar. |
| 🆕 **Mulakan sesi baharu** | Cipta sesi baharu untuk mana-mana laluan projek, terus dari UI web. |
| 📡 **Penstriman langsung** | Tonton respons pi distrim secara masa nyata dengan kependaman sekitar milisaat. Mod ikut memastikan anda sentiasa berada pada yang terkini. |
| 🧭 **Paparan aktiviti** | Setiap rangkaian pemikiran dan panggilan alat dipaparkan sebagai satu baris dalam sembang, seperti "Ran 4 commands, read 2 files". Klik untuk melihat langkah-langkahnya dalam panel sisi, atau dalam helaian pada telefon. Tekan `A` untuk mematikannya bagi satu sesi, atau ubah tetapan lalai dalam Settings → Session Display. |
| 🎯 **Pandu & giliran** | Hantar susulan semasa pi masih bekerja untuk memandu respons semasa, atau masukkan mesej (bersama imej) ke dalam giliran untuk dihantar apabila ia selesai. Mesej dalam giliran disimpan pada pelayan, jadi ia tetap dihantar walaupun anda menutup pelayar. |
| ⚡ **Arahan slash & @mentions** | Taip `/` untuk memilih templat gesaan atau kemahiran, atau `@` untuk melengkapkan secara automatik nama fail atau folder daripada projek. `/compact` memadatkan konteks; tambah arahan selepasnya untuk menyatakan perkara yang patut dikekalkan dalam ringkasan. |
| ❓ **Kad soalan** | Apabila pi bertanya soalan aneka pilihan, jawab dengan mengklik satu pilihan. |
| 🌲 **Paparan pokok** | Navigasi pokok mesej asli pi dalam tab Outline — lihat struktur penuh perbualan, lompat ke mana-mana cabang, tapis, dan labelkan entri yang anda mahu cari semula. |
| 🔀 **Fork & klon** | Fork sesi daripada mana-mana mesej untuk meneroka arah lain tanpa kehilangan tempat anda, atau klon keseluruhan sesi. |
| 🔍 **Layari & cari** | Layari sesi mengikut projek dalam bar sisi, cari mengikut nama, atau lompat dengan `⌘K` — seluruh sejarah sesi anda dalam sekali pandang. Pilih projek yang dipaparkan melalui Manage Projects. |
| 🗄️ **Namakan semula, arkib & padam** | Namakan semula sesi, dan arkibkan atau padam sesi atau keseluruhan projek, dari bar sisi. Sesi yang diarkibkan kekal dalam bahagian Archive sehingga anda memulihkannya. |
| 🏷️ **Tajuk automatik** | Sesi menamakan dirinya sendiri. Dihidupkan secara lalai dengan heuristik terbina dalam yang percuma; pilih model dalam Settings untuk tajuk yang lebih bijak. |
| 🌿 **Integrasi Git** | Lihat dan namakan semula cabang semasa, dan minta pi commit & push, buka PR draf, atau gabungkannya — terus dari pemapar sesi. |
| 🧾 **Semakan diff** | Buka diff working tree yang belum di-commit (terpisah atau disatukan), tinggalkan komen pada baris, dan hantar semakan kepada pi. |
| 📦 **Artifak** | Fail yang ditulis oleh pi dan blok kod yang lebih besar, dikumpulkan dalam tab bar sisi untuk dibaca, disalin atau dimuat turun. HTML, SVG dan Markdown mempunyai pratonton. |
| 📝 **Pad catatan** | Catat nota, senarai tugas atau idea ringkas di sebelah sesi anda tanpa bertukar aplikasi. |
| 💬 **Anotasi** | Serlahkan dan komen pada mana-mana bahagian sesi atau artifak, kemudian hantar nota anda kepada pi — sesuai untuk semakan kod, maklum balas, atau menanda detik penting. |
| 🗨️ **Sembang btw** | Buka sembang sisi terapung untuk soalan ringkas tanpa mengganggu sesi yang sedang anda gunakan. |
| 📊 **Penggunaan & konteks** | Lihat sejauh mana tetingkap konteks telah terisi dari ruang menaip, serta pecahan token, kos dan penggunaan setiap model bagi sesi dari menu sesi. Klik gelang konteks dan pilih **Compact context** untuk meringkaskan mesej lama dan mengosongkan ruang; pi juga melakukannya sendiri apabila konteks hampir penuh. |
| 🗓️ **Jadual** | Jalankan gesaan mengikut pemasa — setiap jam, harian, hari bekerja, mingguan, atau ungkapan cron — dari halaman `/schedules`. Setiap larian memulakan sesi baharu. |
| 🎨 **Tema & penyesuaian** | Dark, Light, Nord, Dracula, Christmas 2026, New Year 2027, atau tema anda sendiri: tambah sebanyak yang anda suka dari Settings, dengan meletakkan fail CSS ke dalam folder, atau dengan meminta pi membuatnya. Pilih fon antara muka, kandungan dan kod serta saiznya, dan tetapkan sama ada pemikiran dan panggilan alat dipaparkan secara lalai — jadikan pi-web terasa milik *anda*. |
| 🎉 **Ucapan bermusim** | Ucapan ringkas pada Tahun Baharu, dipaparkan sekali dan hilang dalam beberapa saat. Matikannya dalam Settings → Appearance. |
| 🌐 **Berbilang bahasa** | 14 bahasa terbina dalam (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Tambah bahasa tersuai anda sendiri dari Settings. |
| 🔌 **Pelayan MCP** | Tambah, edit, nyahdayakan atau buang pelayan MCP global anda dari Settings tanpa perlu mengedit `mcp.json` secara manual. Sesi baharu akan menerima perubahan itu; hantar `/reload` dalam sesi yang sedang berjalan. |
| 🐱 **Kesejahteraan & pomodoro** | Terlalu banyak vibe coding tidak sihat. Pemasa pomodoro terbina dalam bersama teman kucing dan peringatan tidur untuk memastikan anda kekal seimbang. |
| 📤 **Eksport** | Muat turun sesi sebagai JSONL. Salin pautan ke mana-mana satu mesej. |
| 🔔 **Pemberitahuan** | Bunyi dan pemberitahuan apabila respons sudah siap, dengan pilihan loceng — sentiasa tahu perkembangan walaupun pi-web berada di tab lain. Melalui HTTPS, anda juga mendapat pemberitahuan tolak. |
| 🌍 **Akses jauh** | Capai pi-web dari mana-mana peranti pada tailnet anda melalui HTTPS Tailscale, dilindungi oleh token. `/remote` dalam pi memaparkan kod QR untuk diimbas. |
| 🗄️ **Beberapa mesin** | Gunakan sesi pi pada mesin lain anda daripada satu pi-web, semuanya dalam satu bar sisi atau satu mesin pada satu masa. [Sediakannya →](install.md#use-your-other-machines) |
| 🖥️ **Serahan ke terminal** | Salin arahan `pi --session` untuk menyambung sesi dalam terminal. pi di terminal pada sesi yang sama memaparkan jawapan pi-web yang distrim secara langsung, dan `/refresh` menarik masuk mesej yang ditulis dari pelayar. |
| ⬆️ **Kemas kini dalam aplikasi** | Semak versi baharu dan kemas kini & mulakan semula dari menu sesi (desktop), atau kemas kini pi-web pada [semua mesin anda](install.md#update-pi-web-on-your-machines) sekali gus. |
| ⌨️ **Pintasan papan kekunci** | Navigasi gaya Vim, tindakan pantas — [rujukan penuh →](keyboard-shortcuts.md) |
| 🤖 **Pembantu peribadi** | Jadikan pi-web pembantu AI anda sendiri yang berada pada komputer anda — seperti OpenClaw atau Hermes. [Sediakannya →](personal-assistant.md) |
| 🗣️ **Bercakap dengan pi-web** | Dari sesi pi, sebut “add a schedule at 2am Singapore time to …”, “rename this session”, “start a session in ~/blog and ask it to …”, “write this in the notes” atau “switch to dark mode” — `/skill:pi-web`. |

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

## 💛 Penaja

pi-web dibina dengan penuh kasih sayang dan banyak malam berjaga. Saya membayar pelan pengekodan (Claude Code, OpenCode, dsb.) daripada poket sendiri untuk memastikan projek ini terus maju. Jika pi-web berguna kepada anda, sokongan anda amat bermakna.

**Cara untuk membantu:**

- 💰 **[Taja di GitHub](https://github.com/sponsors/setkyar)** — bantu menampung alat yang memungkinkan semua ini
- ☕ **[Belanja saya kopi](https://buymeacoffee.com/setkyar)** — setiap sumbangan kecil amat membantu
- ⭐ **Beri bintang pada repo** — ia percuma dan membantu lebih ramai orang menemui pi-web
- 📢 **Kongsi dengan rakan & keluarga** — jika anda kenal seseorang yang akan menyukai pi-web, hantarkan kepada mereka

Tidak dapat menaja? Tidak mengapa sama sekali — satu bintang dan satu perkongsian sudah sangat membantu. Terima kasih kerana berada di sini. 🙏

---

Selamat mengekod! 🚀
