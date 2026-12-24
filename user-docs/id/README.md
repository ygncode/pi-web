# Selamat datang di pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · **Bahasa Indonesia** · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Berpikir untuk mencoba pi-web? Lakukan saja — kamu akan jatuh cinta.**

pi-web adalah UI web yang indah dan PWA untuk [pi](https://pi.dev) — agen coding AI sumber terbuka. Ini memungkinkan kamu menjelajahi, membaca, dan melanjutkan sesi pi dari browser apa pun, di perangkat apa pun, dengan fitur yang dipikirkan matang di setiap langkahnya.

**pi-web dibuat untuk dua jenis orang:**

- 🧑‍💻 **Untuk developer** — yang hidup di terminal tetapi ingin melanjutkan sesi dari ponsel, beralih ke server jarak jauh, atau memantau tugas berjalan lama dari mana saja.
- ✨ **Untuk non-developer** — yang hanya ingin aplikasi AI indah yang berfungsi. Buka, ketik, nikmati. Tanpa terminal, tanpa SSH, tanpa kebingungan. Seperti alat AI paling ramah pengguna, tetapi dengan pilihan model dan kebebasan sumber terbuka.

---

## Mengapa pi-web?

Kamu sudah tenggelam dalam alur kerja dengan pi di terminal. pi-web menjaga momentum itu saat kamu menjauh dari meja:

- **Lanjutkan dari mana saja** — lanjutkan sesi dari ponsel, tablet, atau komputer lain. Tanpa SSH, tanpa Termius — cukup buka browser.
- **Ruang kerja multi-sesi** — mulai pekerjaan di satu sesi sambil menonton sesi lain yang mengalir. Jelajahi berdasarkan proyek, cari berdasarkan nama, temukan yang kamu butuhkan dengan cepat.
- **Fondasi sumber terbuka** — pi sepenuhnya sumber terbuka dan agnostik terhadap penyedia. Kamu tidak terkunci pada satu model atau vendor. pi-web juga sumber terbuka.
- **Akses jarak jauh yang aman** — autentikasi token bawaan sehingga kamu bisa mengeksposnya di LAN atau Tailscale tanpa khawatir.
- **Bagikan pekerjaanmu** — bagikan sesi sebagai snapshot statis di GitHub Gist rahasia, atau unduh sebagai JSONL.

> Penasaran dengan cerita di baliknya? [Baca mengapa kami membuatnya →](why.md)

---

## pi-web sebagai ruang kerja AI pribadimu 🏠

pi-web adalah PWA (Progressive Web App), jadi kamu bisa **memasangnya seperti aplikasi native** di desktop, laptop, ponsel, atau tablet — tanpa perlu app store. Di desktop, ini terbuka di jendela sendiri tanpa chrome browser, sehingga terlihat dan terasa seperti aplikasi desktop sungguhan.

Anggap saja ini sebagai **Claude Cowork milikmu sendiri** — ruang kerja AI pribadi yang hidup di mesinmu — hanya saja ini sumber terbuka dan agnostik model:

- **Kamu memiliki stack-nya.** Pilih model apa pun, ganti kapan pun kamu mau. Jalankan model lokal dan datamu tidak pernah meninggalkan mesinmu.
- **Orang non-teknis bisa menggunakannya.** Siapkan pi-web di mesin mereka, tunjukkan cara menggunakannya sekali, dan mereka siap berangkat. Orang tuamu, pasanganmu, teman-teman non-teknis-mu — tanpa terminal, tanpa SSH, hanya antarmuka obrolan yang familier.
- **Satu pengaturan, banyak pengguna.** Pasang di desktop-mu dan bagikan layarmu, atau ekspos di jaringan rumahmu dan biarkan anggota keluarga membukanya di perangkat mereka sendiri.

Ingin lebih dari sekadar coding? Ubah menjadi [asisten pribadi](personal-assistant.md) khusus yang mengenalmu dan hidup di mesinmu — seperti OpenClaw atau Hermes milikmu sendiri.

> 💡 **Tips pro:** Pasang pi-web sebagai PWA dari Chrome/Edge (klik ikon pemasangan di bilah alamat) atau Safari (Bagikan → Tambahkan ke Dock). Ini menjadi tak bisa dibedakan dari aplikasi native.

---

## Apa yang bisa kamu lakukan dengan pi-web

| | |
|---|---|
| 📱 **PWA** | Pasang pi-web sebagai Progressive Web App di desktop, ponsel, atau tablet untuk nuansa native. |
| 🔄 **Lanjutkan sesi** | Lanjutkan percakapan apa pun tepat di tempat kamu berhenti — teks, gambar, penggantian model dan tingkat berpikir, semua dari browser. |
| 🆕 **Mulai sesi baru** | Buat sesi baru untuk jalur proyek apa pun, langsung dari UI web. |
| 📡 **Streaming langsung** | Tonton respons pi mengalir secara real time dengan latensi ~ms. Mode ikuti membuatmu tetap terkunci pada yang terbaru. |
| 🎯 **Arahkan & antrekan** | Kirim tindak lanjut saat pi masih bekerja untuk mengarahkan respons saat ini, atau antrekan pesan (dengan gambar) untuk dikirim saat selesai. Pesan yang diantrekan disimpan di server, jadi tetap terkirim meskipun kamu menutup browser. |
| ⚡ **Perintah garis miring & @sebutan** | Ketik `/` untuk memilih templat prompt atau skill, atau `@` untuk melengkapi nama file atau folder dari proyek secara otomatis. |
| ❓ **Kartu pertanyaan** | Saat pi mengajukan pertanyaan pilihan ganda, jawab dengan mengklik salah satu opsi. |
| 🌲 **Tampilan pohon** | Navigasi pohon pesan native pi di tab Outline — lihat struktur percakapan lengkap, lompat ke cabang mana pun, filter, dan beri label pada entri yang ingin kamu temukan lagi. |
| 🔀 **Fork & klon** | Fork sesi dari pesan mana pun untuk menjelajahi arah berbeda tanpa kehilangan tempatmu, atau klon seluruh sesi. |
| 🔍 **Jelajahi & cari** | Jelajahi sesi berdasarkan proyek di sidebar, cari berdasarkan nama, atau lompat dengan `⌘K` — seluruh riwayat sesimu sekilas. Pilih proyek mana yang muncul dari Kelola Proyek. |
| 🗄️ **Ubah nama, arsipkan & hapus** | Ubah nama sesi, dan arsipkan atau hapus sesi atau seluruh proyek, dari sidebar. Sesi yang diarsipkan tetap di bagian Arsip hingga kamu memulihkannya. |
| 🏷️ **Judul otomatis** | Sesi memberi nama sendiri. Aktif secara default dengan heuristik bawaan gratis; pilih model di Pengaturan untuk judul yang lebih cerdas. |
| 🌿 **Integrasi Git** | Lihat dan ubah nama cabang saat ini, dan minta pi untuk commit & push, membuka PR draf, atau menggabungkannya — langsung dari penampil sesi. |
| 🧾 **Tinjau diff** | Buka diff working-tree yang belum di-commit (terpisah atau terpadu), tinggalkan komentar pada baris, dan kirim tinjauan ke pi. |
| 📦 **Artifact** | File yang ditulis pi dan blok kode yang lebih besar, dikumpulkan di tab sidebar untuk dibaca, disalin, atau diunduh. HTML, SVG, dan Markdown memiliki pratinjau. |
| 📝 **Scratchpad** | Catat catatan, todo, atau pemikiran cepat di samping sesimu tanpa berpindah aplikasi. |
| 💬 **Anotasi** | Sorot dan komentari bagian mana pun dari sesi atau artifact, lalu kirim catatanmu ke pi — bagus untuk tinjauan kode, umpan balik, atau menandai momen penting. |
| 🗨️ **Obrolan btw** | Buka obrolan samping mengambang untuk pertanyaan cepat tanpa mengganggu sesi yang sedang kamu ikuti. |
| 📊 **Penggunaan & konteks** | Lihat seberapa penuh jendela konteks dari komposer, dan rincian token, biaya, serta per-model sesi dari menu sesi. |
| 🗓️ **Jadwal** | Jalankan prompt dengan pengatur waktu — per jam, harian, hari kerja, mingguan, atau ekspresi cron — dari halaman `/schedules`. Setiap eksekusi memulai sesi baru. |
| 🎨 **Tema & kustomisasi** | Dark, Light, Nord, Dracula, atau tema kustommu sendiri. Pilih font antarmuka, konten, dan kode beserta ukurannya, dan atur apakah berpikir dan pemanggilan alat ditampilkan secara default — buat pi-web terasa seperti *milikmu*. |
| 🌐 **Multi-bahasa** | 14 bahasa bawaan (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Tambahkan bahasa kustommu sendiri dari Pengaturan. |
| 🐱 **Kebugaran & pomodoro** | Terlalu banyak vibe coding tidak sehat. Timer pomodoro bawaan dengan teman kucing dan pengingat tidur agar kamu tetap seimbang. |
| 📤 **Bagikan & ekspor** | Unduh sesi sebagai JSONL, atau bagikan snapshot statis sebagai GitHub Gist rahasia dengan tautan pratinjau `pi.dev`. Salin tautan ke pesan mana pun. |
| 🔔 **Notifikasi** | Suara dan notifikasi saat respons siap, dengan pilihan nada — tetap terhubung meski pi-web ada di tab lain. Di HTTPS kamu juga mendapatkan notifikasi push. |
| 🌍 **Akses jarak jauh** | Jangkau pi-web dari perangkat mana pun di tailnet-mu melalui Tailscale HTTPS, dilindungi token. `/remote` di pi menampilkan kode QR untuk dipindai. |
| 🖥️ **Serah terima terminal** | Salin perintah `pi --session` untuk melanjutkan sesi di terminal. pi di terminal pada sesi yang sama menampilkan jawaban pi-web yang mengalir langsung, dan `/refresh` menarik masuk pesan yang ditulis dari browser. |
| ⬆️ **Pembaruan dalam aplikasi** | Periksa versi baru dan perbarui & mulai ulang dari menu sesi (desktop). |
| ⌨️ **Pintasan keyboard** | Navigasi gaya Vim, aksi cepat — [referensi lengkap →](keyboard-shortcuts.md) |
| 🤖 **Asisten pribadi** | Ubah pi-web menjadi asisten AI milikmu sendiri yang hidup di komputermu — seperti OpenClaw atau Hermes. [Siapkan →](personal-assistant.md) |
| 🗓️ **Bicara ke jadwal** | Dari sesi pi, katakan “tambahkan jadwal pukul 2 pagi waktu Singapura untuk …” — `/skill:pi-web-schedule`. |
| 📝 **Bicara ke catatan & pengaturan** | “Tulis ini di catatan” (`/skill:pi-web-notes`) atau “beralih ke mode gelap” (`/skill:pi-web-settings`). |

---

## Navigasi cepat

| Jika kamu mencari… | Baca |
|---|---|
| Cara memasang, mengonfigurasi, dan menggunakan pi-web | [install.md](install.md) |
| Gunakan pi-web sebagai asisten pribadi | [personal-assistant.md](personal-assistant.md) |
| Referensi pintasan keyboard | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Mengapa pi-web ada | [why.md](why.md) |
| Apa yang akan datang berikutnya | [roadmap.md](roadmap.md) |
| Kesulitan memasang? Biarkan LLM-mu memperbaikinya — tempelkan tautan llm-debug.md kepada mereka | [llm-debug.md](llm-debug.md) |

---

## Tangkapan layar

| Desktop | Mobile |
|---|---|
| ![Desktop](../assets/pi-web-desktop-screenshot.png) | ![Mobile](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Sponsor

pi-web dibuat dengan cinta dan banyak malam yang larut. Saya membayar paket coding (Claude Code, OpenCode, dll.) dari kantong sendiri agar proyek ini terus maju. Jika pi-web telah bermanfaat bagimu, dukunganmu akan sangat berarti.

**Cara membantu:**

- 💰 **[Sponsori di GitHub](https://github.com/sponsors/setkyar)** — bantu tanggung biaya alat yang memungkinkan ini
- ☕ **[Traktir saya kopi](https://buymeacoffee.com/setkyar)** — sedikit demi sedikit sangat membantu
- ⭐ **Beri bintang repo** — tidak ada biayanya dan membantu lebih banyak orang menemukan pi-web
- 📢 **Bagikan dengan teman & keluarga** — jika kamu kenal seseorang yang akan menyukai pi-web, kirimkan ke mereka

Tidak bisa mensponsori? Tidak masalah sama sekali — bintang dan berbagi sudah sangat berarti. Terima kasih telah hadir di sini. 🙏

---

Selamat coding! 🚀
