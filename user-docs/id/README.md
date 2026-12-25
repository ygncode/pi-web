# Selamat datang di pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · **Bahasa Indonesia** · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Lagi mikir-mikir mau coba pi-web? Coba saja — kamu bakal jatuh cinta.**

pi-web adalah antarmuka web dan PWA yang indah untuk [pi](https://pi.dev) — agen coding AI open source. Dengan pi-web, kamu bisa menjelajahi, membaca, dan melanjutkan sesi pi dari browser mana pun, di perangkat apa pun, dengan fitur-fitur yang dirancang matang di setiap sudutnya.

**pi-web dibuat untuk dua tipe orang:**

- 🧑‍💻 **Untuk developer** — yang hidup di terminal tetapi ingin melanjutkan sesi dari ponsel, mengalihkan pekerjaan ke server jarak jauh, atau memantau tugas yang berjalan lama dari mana saja.
- ✨ **Untuk non-developer** — yang hanya ingin aplikasi AI yang indah dan langsung berfungsi. Buka, ketik, nikmati. Tanpa terminal, tanpa SSH, tanpa bingung. Seperti alat AI yang paling ramah pengguna, tetapi dengan pilihan model dan kebebasan open source.

---

## Mengapa pi-web?

Kamu sudah asyik bekerja dengan pi di terminal. pi-web menjaga momentum itu tetap berjalan saat kamu beranjak dari meja:

- **Lanjutkan dari mana saja** — teruskan sesi dari ponsel, tablet, atau komputer lain. Tanpa SSH, tanpa Termius — cukup buka browser.
- **Ruang kerja multi-sesi** — mulai pekerjaan di satu sesi sambil memantau sesi lain yang sedang streaming. Jelajahi berdasarkan proyek, cari berdasarkan nama, temukan yang kamu butuhkan dengan cepat.
- **Fondasi open source** — pi sepenuhnya open source dan tidak terikat pada penyedia tertentu. Kamu tidak terkunci pada satu model atau vendor. pi-web juga open source.
- **Akses jarak jauh yang aman** — autentikasi token bawaan sehingga kamu bisa membukanya di LAN atau Tailscale tanpa khawatir.
- **Bagikan hasil kerjamu** — bagikan sesi sebagai snapshot statis di GitHub Gist rahasia, atau unduh sebagai JSONL.

> Penasaran dengan cerita di baliknya? [Baca alasan kami membuatnya →](why.md)

---

## pi-web sebagai ruang kerja AI pribadimu 🏠

pi-web adalah PWA (Progressive Web App), jadi kamu bisa **menginstalnya seperti aplikasi native** di desktop, laptop, ponsel, atau tablet — tanpa perlu app store. Di desktop, pi-web terbuka di jendelanya sendiri tanpa elemen antarmuka browser, sehingga tampilan dan rasanya seperti aplikasi desktop sungguhan.

Anggap saja ini **Claude Cowork milikmu sendiri** — ruang kerja AI pribadi yang ada di mesinmu — hanya saja open source dan tidak terikat pada model tertentu:

- **Kamu memiliki seluruh stack-nya.** Pilih model apa pun, ganti kapan pun kamu mau. Jalankan model lokal dan datamu tidak pernah keluar dari mesinmu.
- **Orang non-teknis pun bisa memakainya.** Siapkan pi-web di mesin mereka, tunjukkan cara pakainya sekali, dan mereka siap menggunakannya. Orang tuamu, pasanganmu, teman-temanmu yang non-teknis — tanpa terminal, tanpa SSH, hanya antarmuka chat yang sudah akrab.
- **Satu penyiapan, banyak pengguna.** Instal di desktop dan bagikan layarmu, atau buka aksesnya di jaringan rumah dan biarkan anggota keluarga membukanya di perangkat mereka sendiri.

Ingin lebih dari sekadar coding? Ubah menjadi [asisten pribadi](personal-assistant.md) khusus yang mengenalmu dan ada di mesinmu — seperti OpenClaw atau Hermes milikmu sendiri.

> 💡 **Tips pro:** Instal pi-web sebagai PWA dari Chrome/Edge (klik ikon instal di bilah alamat) atau Safari (Share → Add to Dock). Hasilnya tidak bisa dibedakan dari aplikasi native.

---

## Yang bisa kamu lakukan dengan pi-web

| | |
|---|---|
| 📱 **PWA** | Instal pi-web sebagai Progressive Web App di desktop, ponsel, atau tablet untuk nuansa native. |
| 🔄 **Lanjutkan sesi** | Teruskan percakapan apa pun tepat dari titik terakhir — teks, gambar, pergantian model dan tingkat thinking, semuanya dari browser. |
| 🆕 **Mulai sesi baru** | Buat sesi baru untuk path proyek mana pun, langsung dari antarmuka web. |
| 📡 **Streaming langsung** | Saksikan respons pi mengalir secara real time dengan latensi ~ms. Mode ikuti menjagamu tetap di bagian terbaru. |
| 🎯 **Arahkan & antrekan** | Kirim pesan lanjutan saat pi masih bekerja untuk mengarahkan respons yang sedang berjalan, atau antrekan pesan (dengan gambar) untuk dikirim setelah pi selesai. Pesan dalam antrean disimpan di server, jadi tetap terkirim meskipun kamu menutup browser. |
| ⚡ **Perintah slash & @mention** | Ketik `/` untuk memilih templat prompt atau skill, atau `@` untuk melengkapi otomatis nama file atau folder dari proyek. `/compact` memadatkan konteks; tambahkan instruksi setelahnya untuk menentukan apa yang harus dipertahankan dalam ringkasan. |
| ❓ **Kartu pertanyaan** | Saat pi mengajukan pertanyaan pilihan ganda, jawab dengan mengeklik salah satu opsi. |
| 🌲 **Tampilan pohon** | Telusuri pohon pesan native pi di tab Outline — lihat struktur percakapan secara lengkap, lompat ke cabang mana pun, filter, dan beri label pada entri yang ingin kamu temukan lagi. |
| 🔀 **Fork & klon** | Fork sesi dari pesan mana pun untuk menjelajahi arah lain tanpa kehilangan posisimu, atau klon seluruh sesi. |
| 🔍 **Jelajahi & cari** | Jelajahi sesi berdasarkan proyek di sidebar, cari berdasarkan nama, atau lompat dengan `⌘K` — seluruh riwayat sesimu dalam sekali lihat. Pilih proyek yang ditampilkan dari Manage Projects. |
| 🗄️ **Ganti nama, arsipkan & hapus** | Ganti nama sesi, serta arsipkan atau hapus sesi atau seluruh proyek, dari sidebar. Sesi yang diarsipkan tetap berada di bagian Archive sampai kamu memulihkannya. |
| 🏷️ **Judul otomatis** | Sesi memberi nama dirinya sendiri. Aktif secara default dengan heuristik bawaan gratis; pilih model di Settings untuk judul yang lebih cerdas. |
| 🌿 **Integrasi Git** | Lihat dan ganti nama branch saat ini, serta minta pi melakukan commit & push, membuka draft PR, atau me-merge-nya — langsung dari penampil sesi. |
| 🧾 **Review diff** | Buka diff working tree yang belum di-commit (split atau unified), beri komentar pada baris, dan kirim review ke pi. |
| 📦 **Artifacts** | File yang ditulis pi dan blok kode yang lebih besar, dikumpulkan dalam satu tab sidebar untuk dibaca, disalin, atau diunduh. HTML, SVG, dan Markdown memiliki pratinjau. |
| 📝 **Scratchpad** | Tulis catatan, todo, atau ide singkat berdampingan dengan sesimu tanpa berpindah aplikasi. |
| 💬 **Anotasi** | Sorot dan komentari bagian mana pun dari sesi atau artifact, lalu kirim catatanmu ke pi — cocok untuk review kode, masukan, atau menandai momen penting. |
| 🗨️ **Chat btw** | Buka chat samping mengambang untuk pertanyaan singkat tanpa mengganggu sesi yang sedang kamu buka. |
| 📊 **Penggunaan & konteks** | Lihat seberapa penuh jendela konteks dari composer, serta rincian token, biaya, dan per model untuk sesi tersebut dari menu sesi. Klik cincin konteks dan pilih **Compact context** untuk meringkas pesan lama dan mengosongkan ruang; pi juga melakukannya sendiri saat konteks hampir penuh. |
| 🗓️ **Jadwal** | Jalankan prompt secara terjadwal — setiap jam, harian, hari kerja, mingguan, atau dengan ekspresi cron — dari halaman `/schedules`. Setiap kali berjalan, sesi baru dimulai. |
| 🎨 **Tema & kustomisasi** | Dark, Light, Nord, Dracula, Christmas 2026, New Year 2027, atau tema buatanmu sendiri: tambahkan sebanyak yang kamu suka dari Settings, dengan menaruh file CSS ke dalam folder, atau dengan meminta pi membuatnya. Pilih font antarmuka, konten, dan kode beserta ukurannya, dan atur apakah thinking dan pemanggilan tool ditampilkan secara default — buat pi-web terasa seperti *milikmu*. |
| 🎉 **Ucapan musiman** | Ucapan singkat saat Tahun Baru, ditampilkan sekali dan hilang dalam beberapa detik. Matikan di Settings → Appearance. |
| 🌐 **Multibahasa** | 14 bahasa bawaan (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Tambahkan bahasa kustommu sendiri dari Settings. |
| 🔌 **Server MCP** | Tambahkan, edit, nonaktifkan, atau hapus server MCP globalmu dari Settings alih-alih mengedit `mcp.json` secara manual. Sesi baru langsung memakai perubahan tersebut; kirim `/reload` di sesi yang sudah berjalan. |
| 🐱 **Kesehatan & pomodoro** | Terlalu banyak vibe coding itu tidak sehat. Timer pomodoro bawaan dengan teman kucing dan pengingat tidur untuk menjaga keseimbanganmu. |
| 📤 **Bagikan & ekspor** | Unduh sesi sebagai JSONL, atau bagikan snapshot statis sebagai GitHub Gist rahasia dengan tautan pratinjau `pi.dev`. Salin tautan ke satu pesan mana pun. |
| 🔔 **Notifikasi** | Suara dan notifikasi saat respons siap, dengan pilihan nada — tetap terinformasi bahkan saat pi-web berada di tab lain. Melalui HTTPS, kamu juga mendapat notifikasi push. |
| 🌍 **Akses jarak jauh** | Akses pi-web dari perangkat mana pun di tailnet-mu melalui HTTPS Tailscale, dilindungi token. `/remote` di pi menampilkan kode QR untuk dipindai. |
| 🗄️ **Beberapa mesin** | Gunakan sesi pi di mesin-mesin lainmu dari satu pi-web, dan berpindah antarmesin dari header. [Siapkan →](install.md#use-your-other-machines) |
| 🖥️ **Beralih ke terminal** | Salin perintah `pi --session` untuk melanjutkan sesi di terminal. pi di terminal pada sesi yang sama menampilkan streaming jawaban pi-web secara langsung, dan `/refresh` menarik pesan yang ditulis dari browser. |
| ⬆️ **Pembaruan dalam aplikasi** | Periksa versi baru, lalu perbarui & mulai ulang dari menu sesi (desktop). |
| ⌨️ **Pintasan keyboard** | Navigasi ala Vim, aksi cepat — [referensi lengkap →](keyboard-shortcuts.md) |
| 🤖 **Asisten pribadi** | Ubah pi-web menjadi asisten AI milikmu sendiri yang ada di komputermu — seperti OpenClaw atau Hermes. [Siapkan →](personal-assistant.md) |
| 🗣️ **Bicara dengan pi-web** | Dari sesi pi, katakan “tambahkan jadwal jam 2 pagi waktu Singapura untuk …”, “ganti nama sesi ini”, “mulai sesi di ~/blog dan minta untuk …”, “tulis ini di catatan”, atau “beralih ke mode gelap” — `/skill:pi-web`. |

---

## Navigasi cepat

| Jika kamu mencari… | Baca |
|---|---|
| Cara menginstal, mengonfigurasi, dan menggunakan pi-web | [install.md](install.md) |
| Menggunakan pi-web sebagai asisten pribadi | [personal-assistant.md](personal-assistant.md) |
| Referensi pintasan keyboard | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Mengapa pi-web ada | [why.md](why.md) |
| Apa yang akan hadir berikutnya | [roadmap.md](roadmap.md) |
| Ada masalah saat instalasi? Biarkan LLM-mu memperbaikinya — tempelkan tautan llm-debug.md kepadanya | [llm-debug.md](llm-debug.md) |

---

## Tangkapan layar

| Desktop | Ponsel |
|---|---|
| ![Desktop](../assets/pi-web-desktop-screenshot.png) | ![Ponsel](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Sponsor

pi-web dibuat dengan cinta dan banyak begadang. Saya membayar paket coding (Claude Code, OpenCode, dll.) dari kantong sendiri agar proyek ini terus maju. Jika pi-web bermanfaat bagimu, dukunganmu akan sangat berarti.

**Cara membantu:**

- 💰 **[Jadi sponsor di GitHub](https://github.com/sponsors/setkyar)** — bantu menutup biaya alat yang memungkinkan semua ini
- ☕ **[Traktir saya kopi](https://buymeacoffee.com/setkyar)** — sekecil apa pun sangat membantu
- ⭐ **Beri bintang pada repo** — gratis dan membantu lebih banyak orang menemukan pi-web
- 📢 **Bagikan ke teman & keluarga** — jika kamu mengenal seseorang yang bakal suka pi-web, kenalkan kepada mereka

Tidak bisa menjadi sponsor? Tidak masalah sama sekali — satu bintang dan satu kali berbagi sudah sangat berarti. Terima kasih sudah ada di sini. 🙏

---

Selamat ngoding! 🚀
