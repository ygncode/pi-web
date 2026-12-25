# Selamat datang di pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · **Bahasa Indonesia** · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Ingin mencoba pi-web? Silakan — Anda pasti menyukainya.**

pi-web adalah UI web dan PWA yang indah untuk [pi](https://pi.dev) — agen coding AI sumber terbuka. Anda dapat menelusuri, membaca, dan melanjutkan sesi pi dari browser mana pun, di perangkat apa pun, dengan fitur-fitur yang dirancang dengan cermat di setiap langkah.

**pi-web dibuat untuk dua jenis orang:**

- 🧑‍💻 **Untuk developer** — yang terbiasa bekerja di terminal, tetapi ingin melanjutkan sesi dari ponsel, menyerahkan pekerjaan ke server jarak jauh, atau memantau tugas yang berjalan lama dari mana saja.
- ✨ **Untuk non-developer** — yang hanya menginginkan aplikasi AI yang indah dan langsung berfungsi. Buka, ketik, dan mulai. Tanpa terminal, tanpa SSH, tanpa kebingungan. Semudah alat AI yang paling ramah pengguna, tetapi dengan pilihan model dan kebebasan sumber terbuka.

---

## Mengapa pi-web?

Anda sudah larut dalam alur kerja bersama pi di terminal. pi-web menjaga momentum itu saat Anda meninggalkan meja:

- **Lanjutkan dari mana saja** — teruskan sesi dari ponsel, tablet, atau komputer lain. Tanpa SSH, tanpa Termius — cukup buka browser.
- **Ruang kerja multi-sesi** — mulai pekerjaan dalam satu sesi sambil memantau sesi lain. Telusuri berdasarkan proyek, cari berdasarkan nama, dan temukan yang Anda butuhkan dengan cepat.
- **Landasan sumber terbuka** — pi sepenuhnya sumber terbuka dan tidak terikat pada penyedia tertentu. Anda tidak terkunci pada satu model atau vendor. pi-web juga sumber terbuka.
- **Akses jarak jauh yang aman** — autentikasi token bawaan agar Anda dapat mengeksposnya di LAN atau Tailscale tanpa khawatir.
- **Bagikan pekerjaan Anda** — bagikan sesi sebagai snapshot statis di GitHub Gist rahasia, atau unduh sebagai JSONL.

> Penasaran dengan kisah di baliknya? [Baca alasan kami membuatnya →](why.md)

---

## pi-web sebagai ruang kerja AI pribadi Anda 🏠

pi-web adalah PWA (Progressive Web App), jadi Anda dapat **memasangnya seperti aplikasi native** di desktop, laptop, ponsel, atau tablet — tanpa perlu app store. Di desktop, pi-web terbuka di jendelanya sendiri tanpa bilah browser, sehingga tampilan dan rasanya seperti aplikasi desktop sungguhan.

Anggap saja sebagai **Claude Cowork milik Anda sendiri** — ruang kerja AI pribadi yang berjalan di mesin Anda — tetapi bersifat sumber terbuka dan tidak terikat pada model tertentu:

- **Anda menguasai tumpukannya.** Pilih model apa pun dan ganti kapan saja. Jalankan model lokal dan data Anda tidak pernah meninggalkan mesin.
- **Orang nonteknis bisa menggunakannya.** Siapkan pi-web di mesin mereka, tunjukkan cara menggunakannya sekali, dan mereka siap. Orang tua, pasangan, teman nonteknis — tanpa terminal, tanpa SSH, cukup antarmuka chat yang familier.
- **Satu pengaturan, banyak pengguna.** Pasang di desktop dan bagikan layar, atau ekspos di jaringan rumah agar anggota keluarga dapat membukanya di perangkat masing-masing.

Ingin lebih dari sekadar coding? Ubah menjadi [asisten pribadi](personal-assistant.md) yang mengenal Anda dan berjalan di mesin Anda — seperti OpenClaw atau Hermes milik Anda sendiri.

> 💡 **Tips pro:** Pasang pi-web sebagai PWA dari Chrome/Edge (klik ikon instal di bilah alamat) atau Safari (Bagikan → Tambahkan ke Dock). Tampilannya akan sulit dibedakan dari aplikasi native.

---

## Yang dapat Anda lakukan dengan pi-web

| | |
|---|---|
| 📱 **PWA** | Pasang pi-web sebagai Progressive Web App di desktop, ponsel, atau tablet untuk pengalaman seperti aplikasi native. |
| 🔄 **Lanjutkan sesi** | Lanjutkan percakapan apa pun tepat dari bagian terakhir — teks, gambar, pergantian model dan tingkat berpikir, semuanya dari browser. |
| 🆕 **Mulai sesi baru** | Buat sesi baru untuk jalur proyek apa pun, langsung dari UI web. |
| 📡 **Streaming langsung** | Saksikan respons pi mengalir secara real-time dengan latensi sekitar ~ms. Mode ikuti membuat tampilan tetap berada di bagian terbaru. |
| 🎯 **Arahkan & antrekan** | Kirim tindak lanjut saat pi masih bekerja untuk mengarahkan respons saat ini, atau antrekan pesan (beserta gambar) untuk dikirim setelah pi selesai. Pesan antrean disimpan di server, jadi tetap terkirim meskipun browser ditutup. |
| ⚡ **Slash command & @mention** | Ketik `/` untuk memilih templat prompt atau skill, atau `@` untuk melengkapi nama file atau folder dari proyek secara otomatis. `/compact` memadatkan konteks; tambahkan instruksi setelahnya untuk menentukan hal yang perlu dipertahankan dalam ringkasan. |
| ❓ **Kartu pertanyaan** | Saat pi mengajukan pertanyaan pilihan ganda, jawab dengan mengeklik salah satu opsi. |
| 🌲 **Tampilan pohon** | Telusuri pohon pesan bawaan pi di tab Outline — lihat struktur percakapan lengkap, lompat ke cabang mana pun, filter, dan beri label pada entri yang ingin ditemukan lagi. |
| 🔀 **Fork & clone** | Fork sesi dari pesan mana pun untuk menjelajahi arah berbeda tanpa kehilangan posisi, atau clone seluruh sesi. |
| 🔍 **Telusuri & cari** | Telusuri sesi berdasarkan proyek di sidebar, cari berdasarkan nama, atau lompat menggunakan `⌘K` — seluruh riwayat sesi Anda terlihat sekilas. Pilih proyek yang ditampilkan melalui Kelola Proyek. |
| 🗄️ **Ganti nama, arsipkan & hapus** | Ganti nama sesi, serta arsipkan atau hapus sesi maupun seluruh proyek dari sidebar. Sesi yang diarsipkan tetap berada di bagian Arsip sampai dipulihkan. |
| 🏷️ **Judul otomatis** | Sesi memberi nama sendiri. Fitur ini aktif secara default dengan heuristik bawaan gratis; pilih model di Pengaturan untuk judul yang lebih cerdas. |
| 🌿 **Integrasi Git** | Lihat dan ganti nama branch saat ini, serta minta pi melakukan commit & push, membuka PR draf, atau menggabungkannya — langsung dari penampil sesi. |
| 🧾 **Tinjau diff** | Buka diff working tree yang belum di-commit (terpisah atau terpadu), tinggalkan komentar pada baris, lalu kirim tinjauan kepada pi. |
| 📦 **Artefak** | File yang ditulis pi dan blok kode berukuran besar dikumpulkan di tab sidebar untuk dibaca, disalin, atau diunduh. HTML, SVG, dan Markdown memiliki pratinjau. |
| 📝 **Catatan cepat** | Catat ide, todo, atau pemikiran singkat bersama sesi tanpa berpindah aplikasi. |
| 💬 **Anotasi** | Sorot dan komentari bagian mana pun dari sesi atau artefak, lalu kirim catatan Anda kepada pi — cocok untuk tinjauan kode, masukan, atau menandai momen penting. |
| 🗨️ **Chat btw** | Buka chat samping melayang untuk pertanyaan singkat tanpa mengganggu sesi yang sedang Anda gunakan. |
| 📊 **Penggunaan & konteks** | Lihat seberapa penuh jendela konteks dari composer, serta rincian token, biaya, dan per model sesi dari menu sesi. Klik cincin konteks lalu pilih **Padatkan konteks** untuk merangkum pesan lama dan menyediakan ruang; pi juga melakukannya sendiri saat konteks hampir penuh. |
| 🗓️ **Jadwal** | Jalankan prompt berdasarkan pengatur waktu — setiap jam, harian, hari kerja, mingguan, atau ekspresi cron — dari halaman `/schedules`. Setiap eksekusi memulai sesi baru. |
| 🎨 **Tema & kustomisasi** | Gelap, Terang, Nord, Dracula, Natal 2026, Tahun Baru 2027, atau tema buatan Anda sendiri: tambahkan sebanyak yang Anda suka dari Pengaturan, dengan memasukkan file CSS ke folder, atau dengan meminta pi membuatkannya. Pilih font antarmuka, konten, dan kode beserta ukurannya, lalu tentukan apakah proses berpikir dan pemanggilan alat ditampilkan secara default — jadikan pi-web terasa seperti *milik Anda*. |
| 🎉 **Ucapan musiman** | Ucapan singkat pada Tahun Baru, ditampilkan sekali dan hilang dalam beberapa detik. Nonaktifkan melalui Pengaturan → Tampilan. |
| 🌐 **Multi-bahasa** | 14 bahasa bawaan (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Tambahkan bahasa kustom Anda sendiri dari Pengaturan. |
| 🔌 **Server MCP** | Tambahkan, edit, nonaktifkan, atau hapus server MCP global dari Pengaturan tanpa mengedit `mcp.json` secara manual. Sesi baru akan menggunakan perubahan tersebut; kirim `/reload` pada sesi yang sudah berjalan. |
| 🐱 **Kesejahteraan & pomodoro** | Terlalu banyak vibe coding tidak baik untuk kesehatan. Timer pomodoro bawaan dengan teman kucing dan pengingat tidur membantu menjaga keseimbangan Anda. |
| 📤 **Bagikan & ekspor** | Unduh sesi sebagai JSONL, atau bagikan snapshot statis sebagai GitHub Gist rahasia dengan tautan pratinjau `pi.dev`. Salin tautan ke satu pesan mana pun. |
| 🔔 **Notifikasi** | Suara dan notifikasi saat respons siap, dengan pilihan bunyi — tetap ikuti perkembangan meski pi-web terbuka di tab lain. Melalui HTTPS, Anda juga mendapat notifikasi push. |
| 🌍 **Akses jarak jauh** | Akses pi-web dari perangkat mana pun di tailnet melalui Tailscale HTTPS, dilindungi token. `/remote` di pi menampilkan kode QR untuk dipindai. |
| 🖥️ **Pengalihan ke terminal** | Salin perintah `pi --session` untuk melanjutkan sesi di terminal. pi di terminal yang menggunakan sesi sama menampilkan jawaban pi-web secara langsung, dan `/refresh` mengambil pesan yang ditulis dari browser. |
| ⬆️ **Pembaruan dalam aplikasi** | Periksa versi baru, lalu perbarui dan mulai ulang dari menu sesi (desktop). |
| ⌨️ **Pintasan keyboard** | Navigasi bergaya Vim, tindakan cepat — [referensi lengkap →](keyboard-shortcuts.md) |
| 🤖 **Asisten pribadi** | Ubah pi-web menjadi asisten AI Anda sendiri yang berjalan di komputer — seperti OpenClaw atau Hermes. [Siapkan →](personal-assistant.md) |
| 🗣️ **Berbicara dengan pi-web** | Dari sesi pi, katakan “buat jadwal pukul 2 pagi waktu Singapura untuk …”, “ganti nama sesi ini”, “mulai sesi di ~/blog dan minta ia …”, “tulis ini di catatan” atau “beralih ke mode gelap” — `/skill:pi-web`. |

---

## Navigasi cepat

| Jika Anda mencari… | Baca |
|---|---|
| Cara memasang, mengonfigurasi, dan menggunakan pi-web | [install.md](install.md) |
| Menggunakan pi-web sebagai asisten pribadi | [personal-assistant.md](personal-assistant.md) |
| Referensi pintasan keyboard | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Alasan pi-web dibuat | [why.md](why.md) |
| Hal yang akan datang | [roadmap.md](roadmap.md) |
| Mengalami masalah saat instalasi? Minta LLM Anda memperbaikinya — tempel tautan llm-debug.md kepadanya | [llm-debug.md](llm-debug.md) |

---

## Tangkapan layar

| Desktop | Ponsel |
|---|---|
| ![Desktop](../assets/pi-web-desktop-screenshot.png) | ![Mobile](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Sponsor

pi-web dibuat dengan penuh cinta dan banyak malam yang dihabiskan untuk mengerjakannya. Saya membayar paket coding (Claude Code, OpenCode, dll.) dari kantong sendiri agar proyek ini terus berkembang. Jika pi-web bermanfaat bagi Anda, dukungan Anda akan sangat berarti.

**Cara membantu:**

- 💰 **[Jadi sponsor di GitHub](https://github.com/sponsors/setkyar)** — bantu menanggung biaya alat yang memungkinkan semua ini
- ☕ **[Belikan saya kopi](https://buymeacoffee.com/setkyar)** — bantuan sekecil apa pun sangat berarti
- ⭐ **Beri bintang pada repo** — gratis dan membantu lebih banyak orang menemukan pi-web
- 📢 **Bagikan kepada teman & keluarga** — jika Anda mengenal seseorang yang akan menyukai pi-web, kirimkan kepadanya

Tidak bisa menjadi sponsor? Tidak masalah — bintang dan berbagi sangat membantu. Terima kasih sudah hadir. 🙏

---

Selamat coding! 🚀
