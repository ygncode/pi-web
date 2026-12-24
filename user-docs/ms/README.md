# Selamat datang ke pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · [Bahasa Indonesia](../id/README.md) · **Bahasa Melayu** · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Tertarik untuk mencuba pi-web? Teruskan — anda akan jatuh cinta.**

pi-web ialah UI web dan PWA yang cantik untuk [pi](https://pi.dev) — ejen pengkodan AI sumber terbuka. Ia membolehkan anda menyemak imbas, membaca dan meneruskan sesi pi anda dari mana-mana pelayar, pada mana-mana peranti, dengan ciri-ciri yang teliti pada setiap langkah.

**pi-web dibina untuk dua jenis orang:**

- 🧑‍💻 **Untuk pembangun** — yang hidup di terminal tetapi mahu meneruskan sesi dari telefon, menyerahkan kepada pelayan jauh, atau memantau tugas yang berjalan lama dari mana-mana sahaja.
- ✨ **Untuk bukan pembangun** — yang hanya mahukan aplikasi AI yang cantik dan berfungsi. Buka, taip, nikmati. Tiada terminal, tiada SSH, tiada kekeliruan. Seperti alat AI paling mesra pengguna, tetapi dengan pilihan model dan kebebasan sumber terbuka.

---

## Mengapa pi-web?

Anda sudah mendalam dalam aliran kerja dengan pi di terminal anda. pi-web mengekalkan momentum itu apabila anda beralih dari meja anda:

- **Sambung semula dari mana-mana** — teruskan sesi dari telefon, tablet atau komputer lain. Tiada SSH, tiada Termius — hanya buka pelayar anda.
- **Ruang kerja berbilang sesi** — mulakan kerja dalam satu sesi sambil menonton sesi lain menstrim. Semak imbas mengikut projek, cari mengikut nama, temui apa yang anda perlukan dengan pantas.
- **Asas sumber terbuka** — pi adalah sumber terbuka sepenuhnya dan agnostik penyedia. Anda tidak terikat kepada satu model atau vendor. pi-web juga sumber terbuka.
- **Akses jauh yang selamat** — pengesahan token terbina dalam supaya anda boleh mendedahkannya pada LAN atau Tailscale anda tanpa risau.
- **Kongsi hasil kerja anda** — kongsi sesi sebagai petikan statik dalam GitHub Gist rahsia, atau muat turun sebagai JSONL.

> Ingin tahu latar belakang? [Baca mengapa kami membinanya →](why.md)

---

## pi-web sebagai ruang kerja AI peribadi anda 🏠

pi-web ialah PWA (Aplikasi Web Progresif), jadi anda boleh **memasangnya seperti aplikasi asli** pada desktop, komputer riba, telefon atau tablet anda — tanpa perlu kedai aplikasi. Pada desktop ia dibuka dalam tetingkap sendiri tanpa krom pelayar, jadi ia kelihatan dan terasa seperti aplikasi desktop sebenar.

Anggap ia sebagai **Claude Cowork anda sendiri** — ruang kerja AI peribadi yang tinggal di mesin anda — cuma ia sumber terbuka dan agnostik model:

- **Anda memiliki keseluruhan stack.** Pilih mana-mana model, tukar bila-bila masa. Jalankan model tempatan dan data anda tidak pernah meninggalkan mesin anda.
- **Orang bukan teknikal boleh menggunakannya.** Sediakan pi-web pada mesin mereka, tunjukkan cara menggunakannya sekali, dan mereka sudah boleh mula. Ibu bapa anda, pasangan anda, kawan-kawan bukan teknikal anda — tiada terminal, tiada SSH, hanya antara muka sembang yang biasa.
- **Satu persediaan, ramai pengguna.** Pasang pada desktop anda dan kongsi skrin anda, atau dedahkan pada rangkaian rumah anda dan biarkan ahli keluarga membukanya pada peranti masing-masing.

Mahukan lebih daripada pengkodan? Tukarkannya menjadi [pembantu peribadi](personal-assistant.md) khusus yang mengenali siapa anda dan tinggal di mesin anda — seperti OpenClaw atau Hermes anda sendiri.

> 💡 **Tip pro:** Pasang pi-web sebagai PWA dari Chrome/Edge (klik ikon pasang di bar alamat) atau Safari (Kongsi → Tambah ke Dock). Ia menjadi tidak dapat dibezakan daripada aplikasi asli.

---

## Apa yang boleh anda lakukan dengan pi-web

| | |
|---|---|
| 📱 **PWA** | Pasang pi-web sebagai Aplikasi Web Progresif pada desktop, telefon atau tablet untuk rasa asli. |
| 🔄 **Teruskan sesi** | Sambung semula mana-mana perbualan dari tempat anda berhenti — teks, imej, tukar model dan tahap pemikiran, semuanya dari pelayar. |
| 🆕 **Mulakan sesi baharu** | Cipta sesi baharu untuk mana-mana laluan projek, terus dari UI web. |
| 📡 **Penstriman langsung** | Tonton respons pi menstrim dalam masa nyata dengan kependaman ~ms. Mod ikut memastikan anda kekal pada yang terkini. |
| 🎯 **Pandu & baris gilir** | Hantar susulan semasa pi masih bekerja untuk memandu respons semasa, atau bariskan mesej (dengan imej) untuk dihantar apabila ia selesai. Mesej dalam baris gilir disimpan di pelayan, jadi ia tetap dihantar walaupun anda menutup pelayar. |
| ⚡ **Arahan slash & @sebutan** | Taip `/` untuk memilih templat gesaan atau kemahiran, atau `@` untuk melengkapkan fail atau folder dari projek. |
| ❓ **Kad soalan** | Apabila pi bertanya soalan pelbagai pilihan, jawab dengan mengklik pilihan. |
| 🌲 **Paparan pokok** | Navigasi pokok mesej asli pi dalam tab Garis Besar — lihat struktur perbualan penuh, lompat ke mana-mana cawangan, tapisnya, dan labelkan entri yang anda mahu cari semula. |
| 🔀 **Fork & klon** | Fork sesi dari mana-mana mesej untuk meneroka arah berbeza tanpa kehilangan tempat anda, atau klon keseluruhan sesi. |
| 🔍 **Semak imbas & cari** | Semak imbas sesi mengikut projek di bar sisi, cari mengikut nama, atau lompat dengan `⌘K` — sejarah sesi penuh anda sekilas pandang. Pilih projek yang dipaparkan dari Urus Projek. |
| 🗄️ **Namakan semula, arkib & padam** | Namakan semula sesi, dan arkibkan atau padamkan sesi atau keseluruhan projek, dari bar sisi. Sesi yang diarkibkan kekal dalam bahagian Arkib sehingga anda memulihkannya. |
| 🏷️ **Tajuk automatik** | Sesi menamakan diri sendiri. Didayakan secara lalai dengan heuristik terbina dalam percuma; pilih model dalam Tetapan untuk tajuk yang lebih bijak. |
| 🌿 **Integrasi Git** | Lihat dan namakan semula cawangan semasa, dan minta pi untuk commit & push, buka PR draf, atau gabungkannya — terus dari paparan sesi. |
| 🧾 **Semakan diff** | Buka diff pokok kerja yang belum di-commit (berpecah atau bersatu), tinggalkan komen pada baris, dan hantar semakan kepada pi. |
| 📦 **Artifak** | Fail yang ditulis oleh pi dan blok kod yang lebih besar, dikumpulkan dalam tab bar sisi untuk dibaca, disalin atau dimuat turun. HTML, SVG dan Markdown mempunyai pratonton. |
| 📝 **Papan nota** | Catat nota, senarai tugas atau fikiran pantas di samping sesi anda tanpa bertukar aplikasi. |
| 💬 **Anotasi** | Serlahkan dan komen mana-mana bahagian sesi atau artifak, kemudian hantar nota anda kepada pi — bagus untuk semakan kod, maklum balas atau menanda momen penting. |
| 🗨️ **Sembang btw** | Buka sembang sisi terapung untuk soalan pantas tanpa mengganggu sesi yang anda sedang gunakan. |
| 📊 **Penggunaan & konteks** | Lihat betapa penuhnya tetingkap konteks dari komposer, dan pecahan token, kos serta setiap model sesi dari menu sesi. |
| 🗓️ **Jadual** | Jalankan gesaan pada pemasa — setiap jam, harian, hari bekerja, mingguan atau ungkapan cron — dari halaman `/schedules`. Setiap larian memulakan sesi baharu. |
| 🎨 **Tema & penyesuaian** | Gelap, Cerah, Nord, Dracula atau tema tersuai anda sendiri. Pilih fon antara muka, kandungan dan kod serta saiznya, dan tetapkan sama ada pemikiran dan panggilan alat dipaparkan secara lalai — jadikan pi-web terasa seperti *milik anda*. |
| 🌐 **Berbilang bahasa** | 14 bahasa terbina dalam (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Tambah bahasa tersuai anda sendiri dari Tetapan. |
| 🔌 **Pelayan MCP** | Tambah, edit, lumpuhkan atau buang pelayan MCP global anda dari Tetapan dan bukannya mengedit `mcp.json` secara manual. Sesi baharu mengambil perubahan; hantar `/reload` dalam sesi yang sudah berjalan. |
| 🐱 **Kesejahteraan & pomodoro** | Terlalu banyak vibe coding tidak sihat. Pemasa pomodoro terbina dalam dengan rakan kucing dan peringatan tidur untuk memastikan anda seimbang. |
| 📤 **Kongsi & eksport** | Muat turun sesi sebagai JSONL, atau kongsi petikan statik sebagai GitHub Gist rahsia dengan pautan pratonton `pi.dev`. Salin pautan ke mana-mana mesej tunggal. |
| 🔔 **Pemberitahuan** | Bunyi dan pemberitahuan apabila respons sedia, dengan pilihan loceng — kekal dimaklumkan walaupun pi-web berada dalam tab lain. Melalui HTTPS anda juga mendapat pemberitahuan push. |
| 🌍 **Akses jauh** | Capai pi-web dari mana-mana peranti dalam tailnet anda melalui Tailscale HTTPS, dilindungi oleh token. `/remote` dalam pi menunjukkan kod QR untuk diimbas. |
| 🖥️ **Penyerahan terminal** | Salin arahan `pi --session` untuk meneruskan sesi di terminal. pi terminal pada sesi yang sama menunjukkan jawapan pi-web menstrim secara langsung, dan `/refresh` menarik masuk mesej yang ditulis dari pelayar. |
| ⬆️ **Kemas kini dalam aplikasi** | Semak versi baharu dan kemas kini & mulakan semula dari menu sesi (desktop). |
| ⌨️ **Pintasan papan kekunci** | Navigasi gaya Vim, tindakan pantas — [rujukan penuh →](keyboard-shortcuts.md) |
| 🤖 **Pembantu peribadi** | Tukarkan pi-web menjadi pembantu AI anda sendiri yang tinggal di komputer anda — seperti OpenClaw atau Hermes. [Sediakannya →](personal-assistant.md) |
| 🗣️ **Bercakap dengan pi-web** | Dari sesi pi, katakan “tambah jadual pada 2 pagi waktu Singapura untuk …”, “namakan semula sesi ini”, “mulakan sesi dalam ~/blog dan minta ia …”, “tulis ini dalam nota” atau “tukar ke mod gelap” — `/skill:pi-web`. |

---

## Navigasi pantas

| Jika anda mencari… | Baca |
|---|---|
| Cara memasang, mengkonfigurasi dan menggunakan pi-web | [install.md](install.md) |
| Gunakan pi-web sebagai pembantu peribadi | [personal-assistant.md](personal-assistant.md) |
| Rujukan pintasan papan kekunci | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Mengapa pi-web wujud | [why.md](why.md) |
| Apa yang akan datang seterusnya | [roadmap.md](roadmap.md) |
| Ada masalah pemasangan? Biar LLM anda membaikinya — tampal pautan llm-debug.md kepada mereka | [llm-debug.md](llm-debug.md) |

---

## Tangkapan skrin

| Desktop | Mudah alih |
|---|---|
| ![Desktop](../assets/pi-web-desktop-screenshot.png) | ![Mudah alih](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Penaja

pi-web dibina dengan penuh kasih sayang dan banyak malam yang lewat. Saya membayar pelan pengkodan (Claude Code, OpenCode, dll.) dari poket sendiri untuk memastikan projek ini terus maju. Jika pi-web berguna untuk anda, sokongan anda amat bermakna.

**Cara untuk membantu:**

- 💰 **[Taja di GitHub](https://github.com/sponsors/setkyar)** — bantu tampung alat yang menjadikan ini mungkin
- ☕ **[Beli saya kopi](https://buymeacoffee.com/setkyar)** — sedikit sebanyak membantu
- ⭐ **Bintangkan repo** — tiada kos dan membantu lebih ramai orang menemui pi-web
- 📢 **Kongsi dengan kawan & keluarga** — jika anda kenal seseorang yang akan menyukai pi-web, kongsikan kepada mereka

Tidak dapat menaja? Tiada masalah sama sekali — bintang dan perkongsian sangat bermakna. Terima kasih kerana berada di sini. 🙏

---

Selamat mengekod! 🚀
