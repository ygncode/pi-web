# Selamat datang di pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · **Bahasa Indonesia** · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Berpikir untuk mencoba pi-web? Lakukan saja — Anda akan jatuh cinta.**

pi-web adalah UI web dan PWA yang indah untuk [pi](https://pi.dev) — agen pemrograman AI sumber terbuka. Aplikasi ini memungkinkan Anda menjelajahi, membaca, dan melanjutkan sesi pi dari browser apa pun, di perangkat apa pun, dengan fitur-fitur yang dipikirkan dengan matang di setiap langkahnya.

**pi-web dibangun untuk dua jenis orang:**

- 🧑‍💻 **Untuk pengembang** — yang hidup di terminal tetapi ingin melanjutkan sesi dari ponsel, menyerahkan tugas ke server jarak jauh, atau memantau tugas yang berjalan lama dari mana saja.
- ✨ **Untuk non-pengembang** — yang hanya ingin aplikasi AI yang indah dan berfungsi. Buka, ketik, nikmati. Tanpa terminal, tanpa SSH, tanpa kebingungan. Seperti alat AI paling ramah pengguna, tetapi dengan pilihan model dan kebebasan sumber terbuka.

---

## Mengapa pi-web?

Anda sudah tenggelam dalam alur kerja bersama pi di terminal. pi-web menjaga momentum itu tetap berjalan saat Anda meninggalkan meja:

- **Lanjutkan dari mana saja** — lanjutkan sesi dari ponsel, tablet, atau komputer lain. Tanpa SSH, tanpa Termius — cukup buka browser.
- **Ruang kerja multi-sesi** — mulai pekerjaan di satu sesi sambil menonton sesi lain yang sedang berjalan. Telusuri berdasarkan proyek, cari berdasarkan nama, temukan yang Anda butuhkan dengan cepat.
- **Fondasi sumber terbuka** — pi sepenuhnya sumber terbuka dan agnostik penyedia. Anda tidak terkunci pada satu model atau vendor. pi-web juga sumber terbuka.
- **Akses jarak jauh yang aman** — autentikasi token bawaan sehingga Anda dapat mengeksposnya di LAN atau Tailscale tanpa khawatir.
- **Bagikan pekerjaan Anda** — bagikan sesi sebagai cuplikan statis di GitHub Gist rahasia, atau unduh sebagai JSONL.

> Penasaran dengan cerita di baliknya? [Baca mengapa kami membangunnya →](why.md)

---

## pi-web sebagai ruang kerja AI pribadi Anda 🏠

pi-web adalah PWA (Progressive Web App), jadi Anda dapat **memasangnya seperti aplikasi native** di desktop, laptop, ponsel, atau tablet — tanpa perlu app store. Di desktop, aplikasi ini terbuka di jendelanya sendiri tanpa chrome browser, sehingga tampilan dan rasanya seperti aplikasi desktop sungguhan.

Anggap saja sebagai **Claude Cowork milik Anda sendiri** — ruang kerja AI pribadi yang hidup di mesin Anda — hanya saja sumber terbuka dan agnostik model:

- **Anda memiliki seluruh stack-nya.** Pilih model apa pun, ganti kapan pun Anda mau. Jalankan model lokal dan data Anda tidak pernah meninggalkan mesin Anda.
- **Orang non-teknis dapat menggunakannya.** Pasang pi-web di mesin mereka, tunjukkan sekali cara menggunakannya, dan mereka sudah siap. Orang tua Anda, pasangan Anda, teman-teman non-teknis Anda — tanpa terminal, tanpa SSH, hanya antarmuka obrolan yang familier.
- **Satu pemasangan, banyak pengguna.** Pasang di desktop Anda dan bagikan layar Anda, atau ekspos di jaringan rumah Anda dan biarkan anggota keluarga membukanya di perangkat mereka sendiri.

Ingin lebih dari sekadar pemrograman? Ubah menjadi [asisten pribadi](personal-assistant.md) khusus yang mengenal Anda dan hidup di mesin Anda — seperti OpenClaw atau Hermes milik Anda sendiri.

> 💡 **Tips pro:** Pasang pi-web sebagai PWA dari Chrome/Edge (klik ikon pasang di bilah alamat) atau Safari (Bagikan → Tambah ke Dock). Hasilnya tidak bisa dibedakan dari aplikasi native.

---

## Yang dapat Anda lakukan dengan pi-web

| | |
|---|---|
| 📱 **PWA** | Pasang pi-web sebagai Progressive Web App di desktop, ponsel, atau tablet untuk nuansa native. |
| 🔄 **Lanjutkan sesi** | Lanjutkan percakapan apa pun tepat dari tempat Anda berhenti — teks, gambar, pergantian model dan tingkat thinking, semuanya dari browser. |
| 🆕 **Mulai sesi baru** | Buat sesi baru untuk jalur proyek apa pun, langsung dari UI web. |
| 📡 **Streaming langsung** | Tonton respons pi mengalir secara real time dengan latensi ~ms. Mode ikuti menjaga Anda tetap terkunci pada yang terbaru. |
| 🎯 **Arahkan & antrekan** | Kirim pesan lanjutan saat pi masih bekerja untuk mengarahkan respons saat ini, atau antrekan pesan (dengan gambar) untuk dikirim setelah selesai. Pesan yang diantrekan disimpan di server, jadi tetap terkirim meskipun Anda menutup browser. |
| ⚡ **Slash commands & @mentions** | Ketik `/` untuk memilih templat prompt atau skill, atau `@` untuk melengkapi nama file atau folder dari proyek. |
| ❓ **Kartu pertanyaan** | Saat pi mengajukan pertanyaan pilihan ganda, jawab dengan mengklik salah satu opsi. |
| 🌲 **Tampilan pohon** | Jelajahi pohon pesan native pi di tab Outline — lihat struktur percakapan lengkap, lompat ke cabang mana pun, saring, dan beri label pada entri yang ingin Anda temukan lagi. |
| 🔀 **Fork & clone** | Fork sesi dari pesan mana pun untuk menjelajahi arah berbeda tanpa kehilangan posisi Anda, atau clone seluruh sesi. |
| 🔍 **Telusuri & cari** | Telusuri sesi berdasarkan proyek di sidebar, cari berdasarkan nama, atau lompat dengan `⌘K` — seluruh riwayat sesi Anda dalam sekali pandang. Pilih proyek mana yang muncul dari Kelola Proyek. |
| 🗄️ **Ganti nama, arsipkan & hapus** | Ganti nama sesi, serta arsipkan atau hapus sesi atau seluruh proyek, dari sidebar. Sesi yang diarsipkan tetap di bagian Arsip hingga Anda memulihkannya. |
| 🏷️ **Judul otomatis** | Sesi memberi nama sendiri. Aktif secara default dengan heuristik bawaan gratis; pilih model di Pengaturan untuk judul yang lebih pintar. |
| 🌿 **Integrasi Git** | Lihat dan ganti nama cabang saat ini, serta minta pi melakukan commit & push, membuka draft PR, atau menggabungkannya — langsung dari penampil sesi. |
| 🧾 **Tinjauan diff** | Buka diff working-tree yang belum di-commit (split atau unified), tinggalkan komentar pada baris, dan kirim tinjauan ke pi. |
| 📦 **Artifact** | File yang ditulis pi dan blok kode yang lebih besar, dikumpulkan di tab sidebar untuk dibaca, disalin, atau diunduh. HTML, SVG, dan Markdown memiliki pratinjau. |
| 📝 **Scratchpad** | Catat catatan, todo, atau pikiran cepat di samping sesi Anda tanpa berpindah aplikasi. |
| 💬 **Anotasi** | Sorot dan komentari bagian mana pun dari sesi atau artifact, lalu kirim catatan Anda ke pi — cocok untuk tinjauan kode, umpan balik, atau menandai momen penting. |
| 🗨️ **obrolan btw** | Buka obrolan samping mengambang untuk pertanyaan singkat tanpa mengganggu sesi yang sedang Anda ikuti. |
| 📊 **Penggunaan & konteks** | Lihat seberapa penuh jendela konteks dari composer, dan rincian token, biaya, serta per model sesi dari menu sesi. |
| 🗓️ **Jadwal** | Jalankan prompt berdasarkan timer — per jam, harian, hari kerja, mingguan, atau ekspresi cron — dari halaman `/schedules`. Setiap eksekusi memulai sesi baru. |
| 🎨 **Tema & kustomisasi** | Dark, Light, Nord, Dracula, atau tema kustom Anda sendiri. Pilih font antarmuka, konten, dan kode beserta ukurannya, dan atur apakah thinking dan pemanggilan tool ditampilkan secara default — buat pi-web terasa seperti *milik Anda*. |
| 🌐 **Multibahasa** | 14 bahasa bawaan (English, España, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Tambahkan bahasa kustom Anda sendiri dari Pengaturan. |
| 🔌 **Server MCP** | Tambahkan, edit, nonaktifkan, atau hapus server MCP global Anda dari Pengaturan daripada mengedit `mcp.json` secara manual. Sesi baru akan memakai perubahannya; kirim `/reload` di sesi yang sudah berjalan. |
| 🐱 **Kesehatan & pomodoro** | Terlalu banyak vibe coding tidak sehat. Timer pomodoro bawaan dengan kucing pendamping dan pengingat tidur untuk menjaga keseimbangan Anda. |
| 📤 **Bagikan & ekspor** | Unduh sesi sebagai JSONL, atau bagikan cuplikan statis sebagai GitHub Gist rahasia dengan tautan pratinjau `pi.dev`. Salin tautan ke pesan mana pun. |
| 🔔 **Notifikasi** | Suara dan notifikasi saat respons siap, dengan pilihan bunyi — tetap terinformasi meskipun pi-web ada di tab lain. Melalui HTTPS Anda juga mendapatkan push notification. |
| 🌍 **Akses jarak jauh** | Akses pi-web dari perangkat mana pun di tailnet Anda melalui Tailscale HTTPS, dilindungi token. `/remote` di pi menampilkan kode QR untuk dipindai. |
| 🖥️ **Serah terima terminal** | Salin perintah `pi --session` untuk melanjutkan sesi di terminal. pi di terminal pada sesi yang sama menampilkan jawaban pi-web yang mengalir langsung, dan `/refresh` menarik pesan yang ditulis dari browser. |
| ⬆️ **Pembaruan dalam aplikasi** | Periksa versi baru dan perbarui & restart dari menu sesi (desktop). |
| ⌨️ **Pintasan keyboard** | Navigasi gaya Vim, aksi cepat — [referensi lengkap →](keyboard-shortcuts.md) |
| 🤖 **Asisten pribadi** | Ubah pi-web menjadi asisten AI Anda sendiri yang hidup di komputer Anda — seperti OpenClaw atau Hermes. [Siapkan →](personal-assistant.md) |
| 🗣️ **Bicara dengan pi-web** | Dari sesi pi, katakan “tambahkan jadwal pukul 2 pagi waktu Singapura untuk …”, “ganti nama sesi ini”, “mulai sesi di ~/blog dan minta ia …”, “tulis ini di catatan” atau “pindah ke mode gelap” — `/skill:pi-web`. |

---

## Navigasi cepat

| Jika Anda mencari… | Baca |
|---|---|
| Cara memasang, mengonfigurasi, dan menggunakan pi-web | [install.md](install.md) |
| Gunakan pi-web sebagai asisten pribadi | [personal-assistant.md](personal-assistant.md) |
| Referensi pintasan keyboard | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Mengapa pi-web ada | [why.md](why.md) |
| Apa yang akan datang berikutnya | [roadmap.md](roadmap.md) |
| Mengalami masalah pemasangan? Biarkan LLM Anda memperbaikinya — tempel tautan llm-debug.md kepada mereka | [llm-debug.md](llm-debug.md) |

---

## Tangkapan layar

| Desktop | Mobile |
|---|---|
| ![Desktop](../assets/pi-web-desktop-screenshot.png) | ![Mobile](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Sponsor

pi-web dibangun dengan cinta dan banyak malam yang larut. Saya membayar paket pemrograman (Claude Code, OpenCode, dll.) dari kantong sendiri agar proyek ini terus maju. Jika pi-web bermanfaat bagi Anda, dukungan Anda akan sangat berarti.

**Cara membantu:**

- 💰 **[Sponsor di GitHub](https://github.com/sponsors/setkyar)** — bantu biayai alat yang memungkinkan semua ini
- ☕ **[Traktir saya kopi](https://buymeacoffee.com/setkyar)** — setiap kontribusi kecil sangat membantu
- ⭐ **Beri bintang pada repo** — gratis dan membantu lebih banyak orang menemukan pi-web
- 📢 **Bagikan dengan teman & keluarga** — jika Anda mengenal seseorang yang akan menyukai pi-web, kirimkan kepada mereka

Tidak bisa menjadi sponsor? Tidak masalah sama sekali — bintang dan bagikan sudah sangat berarti. Terima kasih telah hadir di sini. 🙏

---

Selamat coding! 🚀
