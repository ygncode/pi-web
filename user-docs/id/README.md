# Selamat datang di pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · **Bahasa Indonesia** · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Masih berpikir untuk mencoba pi-web? Lakukan saja — Anda akan jatuh cinta.**

pi-web adalah UI web dan PWA yang indah untuk [pi](https://pi.dev) — agen coding AI sumber terbuka. pi-web memungkinkan Anda menjelajahi, membaca, dan melanjutkan sesi pi dari browser apa pun, di perangkat apa pun, dengan fitur-fitur yang dipikirkan matang di setiap langkah.

**pi-web dibuat untuk dua jenis orang:**

- 🧑‍💻 **Untuk developer** — yang hidup di terminal tetapi ingin melanjutkan sesi dari ponsel, beralih ke server jarak jauh, atau memantau tugas yang berjalan lama dari mana saja.
- ✨ **Untuk non-developer** — yang hanya ingin aplikasi AI indah yang berfungsi. Buka, ketik, nikmati. Tanpa terminal, tanpa SSH, tanpa kebingungan. Seperti alat AI paling ramah pengguna, tetapi dengan pilihan model dan kebebasan sumber terbuka.

---

## Mengapa pi-web?

Anda sudah asyik dengan pi di terminal. pi-web menjaga momentum itu saat Anda meninggalkan meja:

- **Lanjutkan dari mana saja** — teruskan sesi dari ponsel, tablet, atau komputer lain. Tanpa SSH, tanpa Termius — cukup buka browser Anda.
- **Ruang kerja multi-sesi** — mulai pekerjaan di satu sesi sambil menonton aliran sesi lain. Jelajahi berdasarkan proyek, cari berdasarkan nama, temukan yang Anda butuhkan dengan cepat.
- **Fondasi sumber terbuka** — pi sepenuhnya sumber terbuka dan tidak terikat penyedia tertentu. Anda tidak terkunci pada satu model atau vendor. pi-web juga sumber terbuka.
- **Akses jarak jauh yang aman** — autentikasi token bawaan sehingga Anda dapat mengeksposnya di LAN atau Tailscale tanpa khawatir.
- **Bagikan pekerjaan Anda** — bagikan sesi sebagai snapshot statis di GitHub Gist rahasia, atau unduh sebagai JSONL.

> Penasaran dengan kisah di baliknya? [Baca mengapa kami membangunnya →](why.md)

---

## pi-web sebagai ruang kerja AI pribadi Anda 🏠

pi-web adalah PWA (Progressive Web App), jadi Anda dapat **memasangnya seperti aplikasi native** di desktop, laptop, ponsel, atau tablet — tanpa perlu app store. Di desktop, ia terbuka di jendelanya sendiri tanpa chrome browser, sehingga tampak dan terasa seperti aplikasi desktop sungguhan.

Anggap saja sebagai **Claude Cowork milik Anda sendiri** — ruang kerja AI pribadi yang hidup di mesin Anda — hanya saja ini sumber terbuka dan tidak terikat model:

- **Anda memiliki stack-nya.** Pilih model apa pun, ganti kapan pun Anda mau. Jalankan model lokal dan data Anda tidak akan pernah meninggalkan mesin Anda.
- **Orang non-teknis dapat menggunakannya.** Pasang pi-web di mesin mereka, tunjukkan cara menggunakannya sekali, dan mereka siap. Orang tua Anda, pasangan Anda, teman non-teknis Anda — tanpa terminal, tanpa SSH, hanya antarmuka obrolan yang familier.
- **Satu pemasangan, banyak pengguna.** Pasang di desktop Anda dan bagikan layar Anda, atau ekspos di jaringan rumah dan biarkan anggota keluarga membukanya di perangkat mereka sendiri.

Ingin lebih dari sekadar coding? Ubah menjadi [asisten pribadi](personal-assistant.md) khusus yang mengenal Anda dan hidup di mesin Anda — seperti OpenClaw atau Hermes milik Anda sendiri.

> 💡 **Tips pro:** Pasang pi-web sebagai PWA dari Chrome/Edge (klik ikon pasang di bilah alamat) atau Safari (Share → Add to Dock). Ia menjadi tak bisa dibedakan dari aplikasi native.

---

## Apa yang bisa Anda lakukan dengan pi-web

| | |
|---|---|
| 📱 **PWA** | Pasang pi-web sebagai Progressive Web App di desktop, ponsel, atau tablet untuk rasa native. |
| 🔄 **Lanjutkan sesi** | Lanjutkan percakapan apa pun persis dari tempat Anda berhenti — teks, gambar, pergantian model dan tingkat thinking, semuanya dari browser. |
| 🆕 **Mulai sesi baru** | Buat sesi baru terhadap jalur proyek mana pun, langsung dari UI web. |
| 📡 **Streaming langsung** | Tonton respons pi mengalir secara real time dengan latensi ~ms. Mode ikuti menjaga Anda tetap pada yang terbaru. |
| 🎯 **Arahkan & antrekan** | Kirim pesan lanjutan saat pi masih bekerja untuk mengarahkan respons saat ini, atau antrekan pesan (dengan gambar) untuk dikirim saat selesai. Pesan yang diantrekan disimpan di server, jadi tetap terkirim meski Anda menutup browser. |
| ⚡ **Perintah slash & @mentions** | Ketik `/` untuk memilih template prompt atau skill, atau `@` untuk melengkapi otomatis file atau folder dari proyek. |
| ❓ **Kartu pertanyaan** | Saat pi mengajukan pertanyaan pilihan ganda, jawab dengan mengklik salah satu opsi. |
| 🌲 **Tampilan pohon** | Jelajahi pohon pesan native pi di tab Outline — lihat struktur percakapan lengkap, lompat ke cabang mana pun, saring, dan beri label entri yang ingin Anda temukan lagi. |
| 🔀 **Fork & kloning** | Fork sesi dari pesan mana pun untuk menjelajahi arah berbeda tanpa kehilangan posisi, atau kloning seluruh sesi. |
| 🔍 **Jelajahi & cari** | Jelajahi sesi berdasarkan proyek di sidebar, cari berdasarkan nama, atau lompat dengan `⌘K` — seluruh riwayat sesi Anda sekilas. Pilih proyek mana yang ditampilkan dari Kelola Proyek. |
| 🗄️ **Ganti nama, arsipkan & hapus** | Ganti nama sesi, serta arsipkan atau hapus sesi atau seluruh proyek, dari sidebar. Sesi yang diarsipkan tetap di bagian Archive sampai Anda memulihkannya. |
| 🏷️ **Judul otomatis** | Sesi memberi nama sendiri. Aktif secara default dengan heuristik bawaan gratis; pilih model di Setelan untuk judul yang lebih pintar. |
| 🌿 **Integrasi Git** | Lihat dan ganti nama cabang saat ini, serta minta pi untuk commit & push, membuka PR draft, atau menggabungkannya — langsung dari penampil sesi. |
| 🧾 **Tinjauan diff** | Buka diff working-tree yang belum di-commit (split atau unified), tinggalkan komentar pada baris, dan kirim tinjauan ke pi. |
| 📦 **Artefak** | File yang ditulis pi dan blok kode yang lebih besar, dikumpulkan di tab sidebar untuk dibaca, disalin, atau diunduh. HTML, SVG, dan Markdown memiliki pratinjau. |
| 📝 **Scratchpad** | Catat draf, todo, atau pikiran singkat bersama sesi Anda tanpa berpindah aplikasi. |
| 💬 **Anotasi** | Sorot dan beri komentar pada bagian mana pun dari sesi atau artefak, lalu kirim catatan Anda ke pi — cocok untuk tinjauan kode, umpan balik, atau menandai momen penting. |
| 🗨️ **Obrolan btw** | Buka obrolan samping mengambang untuk pertanyaan cepat tanpa mengganggu sesi yang sedang Anda jalani. |
| 📊 **Penggunaan & konteks** | Lihat seberapa penuh jendela konteks dari composer, serta rincian token, biaya, dan per-model sesi dari menu sesi. |
| 🗓️ **Jadwal** | Jalankan prompt sesuai timer — per jam, harian, hari kerja, mingguan, atau ekspresi cron — dari halaman `/schedules`. Setiap eksekusi memulai sesi baru. |
| 🎨 **Tema & kustomisasi** | Dark, Light, Nord, Dracula, atau tema kustom Anda sendiri. Pilih font antarmuka, konten, dan kode beserta ukurannya, dan atur apakah thinking dan pemanggilan tool ditampilkan secara default — buat pi-web terasa *milik Anda*. |
| 🌐 **Multi-bahasa** | 14 bahasa bawaan (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Tambahkan bahasa kustom Anda sendiri dari Setelan. |
| 🔌 **Server MCP** | Tambah, edit, nonaktifkan, atau hapus server MCP global Anda dari Setelan alih-alih mengedit `mcp.json` secara manual. Sesi baru otomatis menerima perubahan; kirim `/reload` di sesi yang sudah berjalan. |
| 🐱 **Kebugaran & pomodoro** | Terlalu banyak vibe coding tidak sehat. Timer pomodoro bawaan dengan teman kucing dan pengingat tidur agar Anda tetap seimbang. |
| 📤 **Bagikan & ekspor** | Unduh sesi sebagai JSONL, atau bagikan snapshot statis sebagai GitHub Gist rahasia dengan tautan pratinjau `pi.dev`. Salin tautan ke pesan tunggal mana pun. |
| 🔔 **Notifikasi** | Suara dan notifikasi saat respons siap, dengan pilihan nada — tetap tahu kabarnya meski pi-web ada di tab lain. Melalui HTTPS Anda juga mendapatkan notifikasi push. |
| 🌍 **Akses jarak jauh** | Akses pi-web dari perangkat mana pun di tailnet Anda melalui Tailscale HTTPS, dilindungi token. `/remote` di pi menampilkan kode QR untuk dipindai. |
| 🖥️ **Serah terima terminal** | Salin perintah `pi --session` untuk melanjutkan sesi di terminal. pi di terminal pada sesi yang sama menampilkan jawaban pi-web mengalir langsung, dan `/refresh` menarik pesan yang ditulis dari browser. |
| ⬆️ **Pembaruan dalam aplikasi** | Periksa versi baru lalu perbarui & mulai ulang dari menu sesi (desktop). |
| ⌨️ **Pintasan keyboard** | Navigasi gaya Vim, aksi cepat — [referensi lengkap →](keyboard-shortcuts.md) |
| 🤖 **Asisten pribadi** | Ubah pi-web menjadi asisten AI Anda sendiri yang hidup di komputer Anda — seperti OpenClaw atau Hermes. [Siapkan →](personal-assistant.md) |
| 🗓️ **Bicara ke jadwal** | Dari sesi pi, katakan “tambahkan jadwal pukul 2 pagi waktu Singapura untuk …” — `/skill:pi-web-schedule`. |
| 📝 **Bicara ke catatan & setelan** | “Tulis ini di catatan” (`/skill:pi-web-notes`) atau “ganti ke mode gelap” (`/skill:pi-web-settings`). |

---

## Navigasi cepat

| Jika Anda mencari… | Baca |
|---|---|
| Cara memasang, mengonfigurasi, dan menggunakan pi-web | [install.md](install.md) |
| Gunakan pi-web sebagai asisten pribadi | [personal-assistant.md](personal-assistant.md) |
| Referensi pintasan keyboard | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Mengapa pi-web ada | [why.md](why.md) |
| Apa yang akan datang berikutnya | [roadmap.md](roadmap.md) |
| Kesulitan memasang? Biarkan LLM Anda memperbaikinya — tempelkan tautan llm-debug.md kepada mereka | [llm-debug.md](llm-debug.md) |

---

## Tangkapan layar

| Desktop | Ponsel |
|---|---|
| ![Desktop](../assets/pi-web-desktop-screenshot.png) | ![Ponsel](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Sponsor

pi-web dibangun dengan cinta dan banyak malam yang larut. Saya membayar rencana coding (Claude Code, OpenCode, dll.) dari kantong sendiri agar proyek ini terus maju. Jika pi-web bermanfaat bagi Anda, dukungan Anda akan sangat berarti.

**Cara membantu:**

- 💰 **[Sponsor di GitHub](https://github.com/sponsors/setkyar)** — bantu menutup biaya alat yang membuat ini mungkin
- ☕ **[Traktir saya kopi](https://buymeacoffee.com/setkyar)** — setiap bantuan kecil berarti
- ⭐ **Beri bintang pada repo** — tidak ada biaya dan membantu lebih banyak orang menemukan pi-web
- 📢 **Bagikan ke teman & keluarga** — jika Anda kenal seseorang yang akan menyukai pi-web, kirimkan kepada mereka

Tidak bisa berdonasi? Tidak masalah sama sekali — bintang dan bagikan sudah sangat membantu. Terima kasih telah hadir di sini. 🙏

---

Selamat coding! 🚀
