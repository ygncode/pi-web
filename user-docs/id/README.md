# Selamat datang di pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · **Bahasa Indonesia** · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Berpikir untuk mencoba pi-web? Coba saja — Anda pasti jatuh cinta.**

pi-web adalah antarmuka web dan PWA yang cantik untuk [pi](https://pi.dev) — agen pemrograman AI open-source. Dengannya Anda bisa menelusuri, membaca, dan melanjutkan sesi pi dari browser mana pun, di perangkat apa pun, dengan fitur yang dirancang matang di setiap langkah.

**pi-web dibuat untuk dua jenis orang:**

- 🧑‍💻 **Untuk developer** — yang hidup di terminal tetapi ingin melanjutkan sesi dari ponsel, mengalihkannya ke server jarak jauh, atau memantau tugas yang berjalan lama dari mana saja.
- ✨ **Untuk non-developer** — yang hanya ingin aplikasi AI cantik yang langsung bisa dipakai. Buka, ketik, nikmati. Tanpa terminal, tanpa SSH, tanpa kebingungan. Seperti alat AI yang paling ramah pengguna, tetapi dengan kebebasan memilih model dan kebebasan open-source.

---

## Mengapa pi-web?

Anda sudah asyik bekerja dengan pi di terminal. pi-web menjaga momentum itu saat Anda beranjak dari meja:

- **Lanjutkan dari mana saja** — lanjutkan sesi dari ponsel, tablet, atau komputer lain. Tanpa SSH, tanpa Termius — cukup buka browser Anda.
- **Ruang kerja multi-sesi** — mulai pekerjaan di satu sesi sambil menonton sesi lain yang sedang berjalan. Telusuri per proyek, cari berdasarkan nama, temukan yang Anda perlukan dengan cepat.
- **Fondasi open-source** — pi sepenuhnya open source dan tidak bergantung pada penyedia tertentu. Anda tidak terkunci pada satu model atau vendor. pi-web juga open source.
- **Akses jarak jauh yang aman** — autentikasi token bawaan sehingga Anda bisa membukanya di LAN atau Tailscale tanpa khawatir.
- **Simpan sesi Anda** — unduh sesi apa pun sebagai JSONL.

> Penasaran dengan cerita di baliknya? [Baca mengapa kami membuatnya →](why.md)

---

## pi-web sebagai ruang kerja AI pribadi Anda 🏠

pi-web adalah PWA (Progressive Web App), jadi Anda bisa **memasangnya seperti aplikasi native** di desktop, laptop, ponsel, atau tablet — tanpa perlu toko aplikasi. Di desktop, ia terbuka di jendelanya sendiri tanpa bingkai browser, sehingga tampilan dan rasanya seperti aplikasi desktop sungguhan.

Anggap saja sebagai **Claude Cowork milik Anda sendiri** — ruang kerja AI pribadi yang berada di komputer Anda — bedanya, ini open source dan tidak terikat pada model tertentu:

- **Seluruh stack milik Anda.** Pilih model apa saja, ganti kapan pun Anda mau. Jalankan model lokal dan data Anda tidak pernah keluar dari komputer Anda.
- **Orang non-teknis bisa memakainya.** Siapkan pi-web di komputer mereka, tunjukkan cara memakainya sekali, dan mereka sudah siap. Orang tua, pasangan, teman yang bukan orang teknis — tanpa terminal, tanpa SSH, hanya antarmuka obrolan yang sudah akrab.
- **Sekali siapkan, banyak pengguna.** Pasang di desktop Anda dan bagikan layar Anda, atau buka di jaringan rumah dan biarkan anggota keluarga mengaksesnya dari perangkat mereka sendiri.

Ingin lebih dari sekadar pemrograman? Jadikan ia [asisten pribadi](personal-assistant.md) khusus yang mengenal Anda dan berada di komputer Anda — seperti OpenClaw atau Hermes versi Anda sendiri.

> 💡 **Tips pro:** Pasang pi-web sebagai PWA dari Chrome/Edge (klik ikon pasang di bilah alamat) atau Safari (Share → Add to Dock). Hasilnya tak bisa dibedakan dari aplikasi native.

---

## Apa yang bisa Anda lakukan dengan pi-web

| | |
|---|---|
| 📱 **PWA** | Pasang pi-web sebagai Progressive Web App di desktop, ponsel, atau tablet agar terasa seperti aplikasi native. |
| 🔄 **Lanjutkan sesi** | Teruskan percakapan apa pun tepat dari tempat Anda berhenti — teks, gambar, pergantian model dan tingkat thinking, semuanya dari browser. |
| 🆕 **Mulai sesi baru** | Buat sesi baru untuk path proyek mana pun, langsung dari antarmuka web. |
| 📡 **Streaming langsung** | Saksikan respons pi mengalir secara real time dengan latensi ~ms. Mode ikuti membuat Anda selalu berada di bagian terbaru. |
| 🎯 **Arahkan & antrekan** | Kirim pesan lanjutan saat pi masih bekerja untuk mengarahkan respons yang sedang berjalan, atau antrekan pesan (beserta gambar) untuk dikirim setelah selesai. Pesan dalam antrean disimpan di server, jadi tetap terkirim meskipun Anda menutup browser. |
| ⚡ **Perintah slash & @mention** | Ketik `/` untuk memilih templat prompt atau skill, atau `@` untuk melengkapi otomatis nama file atau folder dari proyek. `/compact` memadatkan konteks; tambahkan instruksi setelahnya untuk menyebutkan apa yang harus dipertahankan dalam ringkasan. |
| ❓ **Kartu pertanyaan** | Saat pi mengajukan pertanyaan pilihan ganda, jawab dengan mengklik salah satu opsi. |
| 🌲 **Tampilan pohon** | Jelajahi pohon pesan native pi di tab Outline — lihat seluruh struktur percakapan, lompat ke cabang mana pun, saring, dan beri label pada entri yang ingin Anda temukan lagi. |
| 🔀 **Fork & clone** | Fork sesi dari pesan mana pun untuk menjajaki arah lain tanpa kehilangan posisi Anda, atau clone seluruh sesi. |
| 🔍 **Telusuri & cari** | Telusuri sesi per proyek di sidebar, cari berdasarkan nama, atau lompat dengan `⌘K` — seluruh riwayat sesi Anda dalam sekali lihat. Pilih proyek mana yang tampil dari Manage Projects. |
| 🗄️ **Ganti nama, arsipkan & hapus** | Ganti nama sesi, serta arsipkan atau hapus sesi atau seluruh proyek, dari sidebar. Sesi yang diarsipkan tetap berada di bagian Archive sampai Anda memulihkannya. |
| 🏷️ **Judul otomatis** | Sesi menamai dirinya sendiri. Aktif secara default dengan heuristik bawaan gratis; pilih model di Settings untuk judul yang lebih cerdas. |
| 🌿 **Integrasi Git** | Lihat dan ganti nama branch saat ini, serta minta pi untuk commit & push, membuka draft PR, atau me-merge-nya — langsung dari penampil sesi. |
| 🧾 **Tinjauan diff** | Buka diff working tree yang belum di-commit (terpisah atau terpadu), tinggalkan komentar pada baris, dan kirim tinjauannya ke pi. |
| 📦 **Artifacts** | File yang ditulis pi dan blok kode yang lebih besar, dikumpulkan di tab sidebar untuk dibaca, disalin, atau diunduh. HTML, SVG, dan Markdown memiliki pratinjau. |
| 📝 **Scratchpad** | Catat catatan, daftar tugas, atau pikiran singkat di samping sesi Anda tanpa berpindah aplikasi. |
| 💬 **Anotasi** | Sorot dan komentari bagian mana pun dari sesi atau artifact, lalu kirim catatan Anda ke pi — cocok untuk tinjauan kode, umpan balik, atau menandai momen penting. |
| 🗨️ **Obrolan btw** | Buka obrolan samping melayang untuk pertanyaan singkat tanpa mengganggu sesi yang sedang Anda kerjakan. |
| 📊 **Penggunaan & konteks** | Lihat seberapa penuh jendela konteks dari composer, serta rincian token, biaya, dan per model untuk sesi tersebut dari menu sesi. Klik cincin konteks dan pilih **Compact context** untuk meringkas pesan lama dan melegakan ruang; pi juga melakukannya sendiri saat konteks hampir penuh. |
| 🗓️ **Jadwal** | Jalankan prompt berdasarkan pewaktu — setiap jam, harian, hari kerja, mingguan, atau ekspresi cron — dari halaman `/schedules`. Setiap eksekusi memulai sesi baru. |
| 🎨 **Tema & kustomisasi** | Dark, Light, Nord, Dracula, Christmas 2026, New Year 2027, atau tema buatan Anda sendiri: tambahkan sebanyak yang Anda suka dari Settings, dengan menaruh file CSS ke dalam folder, atau dengan meminta pi membuatkannya. Pilih font antarmuka, konten, dan kode beserta ukurannya, dan atur apakah thinking serta pemanggilan tool ditampilkan secara default — jadikan pi-web terasa *milik Anda*. |
| 🎉 **Ucapan musiman** | Ucapan singkat saat Tahun Baru, ditampilkan sekali dan hilang dalam beberapa detik. Matikan di Settings → Appearance. |
| 🌐 **Multibahasa** | 14 bahasa bawaan (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Tambahkan bahasa kustom Anda sendiri dari Settings. |
| 🔌 **Server MCP** | Tambah, ubah, nonaktifkan, atau hapus server MCP global Anda dari Settings alih-alih mengedit `mcp.json` secara manual. Sesi baru langsung memakai perubahannya; kirim `/reload` pada sesi yang sudah berjalan. |
| 🐱 **Kesejahteraan & pomodoro** | Terlalu banyak vibe coding itu tidak sehat. Pewaktu pomodoro bawaan dengan teman kucing dan pengingat tidur agar Anda tetap seimbang. |
| 📤 **Ekspor** | Unduh sesi sebagai JSONL. Salin tautan ke pesan mana pun. |
| 🔔 **Notifikasi** | Suara dan notifikasi saat respons siap, dengan pilihan nada dering — tetap terinformasi meskipun pi-web berada di tab lain. Melalui HTTPS Anda juga mendapatkan notifikasi push. |
| 🌍 **Akses jarak jauh** | Jangkau pi-web dari perangkat mana pun di tailnet Anda melalui Tailscale HTTPS, dilindungi oleh token. `/remote` di pi menampilkan kode QR untuk dipindai. |
| 🗄️ **Beberapa komputer** | Gunakan sesi pi di komputer Anda yang lain dari satu pi-web, semuanya dalam satu sidebar atau satu komputer pada satu waktu. [Siapkan →](install.md#use-your-other-machines) |
| 🖥️ **Alih ke terminal** | Salin perintah `pi --session` untuk melanjutkan sesi di terminal. pi di terminal pada sesi yang sama menampilkan jawaban pi-web yang mengalir secara langsung, dan `/refresh` menarik pesan yang ditulis dari browser. |
| ⬆️ **Pembaruan dalam aplikasi** | Periksa versi baru lalu perbarui & mulai ulang dari menu sesi (desktop), atau perbarui pi-web di [semua komputer Anda](install.md#update-pi-web-on-your-machines) sekaligus. |
| ⌨️ **Pintasan keyboard** | Navigasi bergaya Vim, aksi cepat — [referensi lengkap →](keyboard-shortcuts.md) |
| 🤖 **Asisten pribadi** | Ubah pi-web menjadi asisten AI Anda sendiri yang berada di komputer Anda — seperti OpenClaw atau Hermes. [Siapkan →](personal-assistant.md) |
| 🗣️ **Bicara dengan pi-web** | Dari sesi pi, ucapkan “tambahkan jadwal jam 2 pagi waktu Singapura untuk …”, “ganti nama sesi ini”, “mulai sesi di ~/blog dan minta untuk …”, “tulis ini di catatan” atau “beralih ke mode gelap” — `/skill:pi-web`. |

---

## Navigasi cepat

| Jika Anda mencari… | Baca |
|---|---|
| Cara memasang, mengonfigurasi, dan menggunakan pi-web | [install.md](install.md) |
| Menggunakan pi-web sebagai asisten pribadi | [personal-assistant.md](personal-assistant.md) |
| Referensi pintasan keyboard | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Mengapa pi-web ada | [why.md](why.md) |
| Apa yang akan datang | [roadmap.md](roadmap.md) |
| Kesulitan memasang? Biarkan LLM Anda memperbaikinya — tempelkan tautan llm-debug.md kepadanya | [llm-debug.md](llm-debug.md) |

---

## Tangkapan layar

| Desktop | Ponsel |
|---|---|
| ![Desktop](../assets/pi-web-desktop-screenshot.png) | ![Ponsel](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Sponsor

pi-web dibuat dengan penuh cinta dan banyak begadang. Saya membayar paket coding (Claude Code, OpenCode, dll.) dari kantong sendiri agar proyek ini terus berjalan. Jika pi-web berguna bagi Anda, dukungan Anda akan sangat berarti.

**Cara membantu:**

- 💰 **[Jadi sponsor di GitHub](https://github.com/sponsors/setkyar)** — bantu menutupi biaya alat yang memungkinkan semua ini
- ☕ **[Traktir saya kopi](https://buymeacoffee.com/setkyar)** — sekecil apa pun sangat membantu
- ⭐ **Beri bintang pada repo** — gratis dan membantu lebih banyak orang menemukan pi-web
- 📢 **Bagikan ke teman & keluarga** — jika Anda kenal seseorang yang akan menyukai pi-web, kirimkan kepadanya

Tidak bisa menjadi sponsor? Tidak masalah sama sekali — bintang dan berbagi sudah sangat membantu. Terima kasih sudah berada di sini. 🙏

---

Selamat ngoding! 🚀
