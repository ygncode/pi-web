# Selamat datang di pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · **Bahasa Indonesia** · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Sedang mempertimbangkan untuk mencoba pi-web? Langsung saja — Anda pasti jatuh cinta.**

pi-web adalah UI web sekaligus PWA yang indah untuk [pi](https://pi.dev) — agen coding AI open source. Dengan pi-web, Anda bisa menelusuri, membaca, dan melanjutkan sesi pi dari browser apa pun, di perangkat apa pun, dengan fitur-fitur yang dirancang matang di setiap sisinya.

**pi-web dibuat untuk dua tipe orang:**

- 🧑‍💻 **Untuk developer** — yang sehari-harinya hidup di terminal, tetapi ingin melanjutkan sesi dari ponsel, mengalihkan pekerjaan ke server jarak jauh, atau memantau tugas yang berjalan lama dari mana saja.
- ✨ **Untuk non-developer** — yang hanya ingin aplikasi AI yang indah dan langsung berfungsi. Buka, ketik, nikmati. Tanpa terminal, tanpa SSH, tanpa bingung. Seperti alat AI yang paling ramah pengguna, tetapi dengan pilihan model dan kebebasan open source.

---

## Mengapa pi-web?

Anda sudah asyik bekerja dengan pi di terminal. pi-web menjaga momentum itu tetap berjalan saat Anda meninggalkan meja:

- **Lanjutkan dari mana saja** — teruskan sesi dari ponsel, tablet, atau komputer lain. Tanpa SSH, tanpa Termius — cukup buka browser.
- **Ruang kerja multi-sesi** — mulai pekerjaan di satu sesi sambil menyaksikan sesi lain mengalir. Telusuri per proyek, cari berdasarkan nama, dan temukan yang Anda butuhkan dengan cepat.
- **Fondasi open source** — pi sepenuhnya open source dan tidak terikat pada penyedia tertentu. Anda tidak terkunci pada satu model atau vendor. pi-web juga open source.
- **Akses jarak jauh yang aman** — autentikasi token bawaan, sehingga Anda bisa membukanya di LAN atau Tailscale tanpa khawatir.
- **Simpan sesi Anda** — unduh sesi mana pun sebagai JSONL.

> Penasaran dengan kisah di baliknya? [Baca alasan kami membuatnya →](why.md)

---

## pi-web sebagai ruang kerja AI pribadi Anda 🏠

pi-web adalah PWA (Progressive Web App), jadi Anda bisa **memasangnya seperti aplikasi native** di desktop, laptop, ponsel, atau tablet — tanpa perlu app store. Di desktop, pi-web terbuka di jendelanya sendiri tanpa bingkai browser, sehingga tampilan dan rasanya seperti aplikasi desktop sungguhan.

Anggap saja ini **Claude Cowork milik Anda sendiri** — ruang kerja AI pribadi yang berada di mesin Anda — hanya saja open source dan tidak terikat pada model tertentu:

- **Anda memegang kendali atas seluruh stack.** Pilih model apa pun, ganti kapan pun Anda mau. Jalankan model lokal dan data Anda tidak pernah meninggalkan mesin Anda.
- **Orang non-teknis pun bisa memakainya.** Siapkan pi-web di mesin mereka, tunjukkan cara memakainya sekali, dan mereka siap menggunakannya. Orang tua, pasangan, teman yang awam teknologi — tanpa terminal, tanpa SSH, hanya antarmuka chat yang sudah akrab.
- **Satu instalasi, banyak pengguna.** Pasang di desktop dan bagikan layar Anda, atau buka aksesnya di jaringan rumah dan biarkan anggota keluarga membukanya di perangkat masing-masing.

Ingin lebih dari sekadar coding? Jadikan pi-web [asisten pribadi](personal-assistant.md) khusus yang mengenal Anda dan berada di mesin Anda — seperti OpenClaw atau Hermes milik Anda sendiri.

> 💡 **Tips pro:** Pasang pi-web sebagai PWA dari Chrome/Edge (klik ikon instal di bilah alamat) atau Safari (Share → Add to Dock). Hasilnya tidak bisa dibedakan dari aplikasi native.

---

## Yang bisa Anda lakukan dengan pi-web

| | |
|---|---|
| 📱 **PWA** | Pasang pi-web sebagai Progressive Web App di desktop, ponsel, atau tablet untuk pengalaman seperti aplikasi native. |
| 🔄 **Lanjutkan sesi** | Teruskan percakapan apa pun tepat dari titik terakhir — teks, gambar, pergantian model dan tingkat thinking, semuanya dari browser. |
| 🆕 **Mulai sesi baru** | Buat sesi baru untuk path proyek mana pun, langsung dari UI web. |
| 📡 **Streaming langsung** | Saksikan respons pi mengalir secara real time dengan latensi ~ms. Mode ikuti menjaga tampilan tetap di bagian terbaru. |
| 🎯 **Arahkan & antrekan** | Kirim pesan lanjutan saat pi masih bekerja untuk mengarahkan respons yang sedang berjalan, atau antrekan pesan (beserta gambar) untuk dikirim setelah selesai. Pesan dalam antrean disimpan di server, jadi tetap terkirim meskipun Anda menutup browser. |
| ⚡ **Perintah slash & @mention** | Ketik `/` untuk memilih templat prompt atau skill, atau `@` untuk melengkapi otomatis nama file atau folder dari proyek. `/compact` memadatkan konteks; tambahkan instruksi setelahnya untuk menentukan apa yang harus dipertahankan dalam ringkasan. |
| ❓ **Kartu pertanyaan** | Saat pi mengajukan pertanyaan pilihan ganda, jawab dengan mengeklik salah satu opsi. |
| 🌲 **Tampilan pohon** | Jelajahi pohon pesan native pi di tab Outline — lihat struktur percakapan secara utuh, lompat ke cabang mana pun, filter, dan beri label pada entri yang ingin Anda temukan lagi. |
| 🔀 **Fork & klon** | Fork sesi dari pesan mana pun untuk menjelajahi arah lain tanpa kehilangan posisi Anda, atau klon seluruh sesi. |
| 🔍 **Telusuri & cari** | Telusuri sesi per proyek di sidebar, cari berdasarkan nama, atau lompat dengan `⌘K` — seluruh riwayat sesi Anda dalam sekali pandang. Pilih proyek yang ditampilkan dari Manage Projects. |
| 🗄️ **Ganti nama, arsipkan & hapus** | Ganti nama sesi, serta arsipkan atau hapus sesi maupun seluruh proyek, dari sidebar. Sesi yang diarsipkan tetap berada di bagian Archive sampai Anda memulihkannya. |
| 🏷️ **Judul otomatis** | Sesi memberi nama dirinya sendiri. Aktif secara default dengan heuristik bawaan gratis; pilih model di Settings untuk judul yang lebih cerdas. |
| 🌿 **Integrasi Git** | Lihat dan ganti nama branch saat ini, serta minta pi melakukan commit & push, membuka draft PR, atau melakukan merge — langsung dari penampil sesi. |
| 🧾 **Tinjauan diff** | Buka diff working tree yang belum di-commit (split atau unified), beri komentar pada baris, lalu kirim tinjauannya ke pi. |
| 📦 **Artefak** | File yang ditulis pi dan blok kode yang lebih besar, terkumpul di tab sidebar untuk dibaca, disalin, atau diunduh. HTML, SVG, dan Markdown memiliki pratinjau. |
| 📝 **Scratchpad** | Tulis catatan, todo, atau ide singkat berdampingan dengan sesi Anda tanpa berpindah aplikasi. |
| 💬 **Anotasi** | Sorot dan komentari bagian mana pun dari sesi atau artefak, lalu kirim catatan Anda ke pi — cocok untuk code review, umpan balik, atau menandai momen penting. |
| 🗨️ **Chat btw** | Buka chat samping mengambang untuk pertanyaan singkat tanpa mengganggu sesi yang sedang Anda buka. |
| 📊 **Penggunaan & konteks** | Lihat seberapa penuh jendela konteks dari composer, serta rincian token, biaya, dan per model untuk sesi tersebut dari menu sesi. Klik cincin konteks dan pilih **Compact context** untuk meringkas pesan lama dan melegakan ruang; pi juga melakukannya sendiri saat konteks hampir penuh. |
| 🗓️ **Jadwal** | Jalankan prompt secara terjadwal — setiap jam, harian, hari kerja, mingguan, atau dengan ekspresi cron — dari halaman `/schedules`. Setiap kali berjalan, sesi baru dimulai. |
| 🎨 **Tema & kustomisasi** | Dark, Light, Nord, Dracula, Christmas 2026, New Year 2027, atau tema buatan Anda sendiri: tambahkan sebanyak yang Anda mau dari Settings, dengan menaruh file CSS ke dalam folder, atau dengan meminta pi membuatkannya. Pilih font antarmuka, konten, dan kode beserta ukurannya, serta atur apakah thinking dan panggilan alat ditampilkan secara default — jadikan pi-web terasa seperti *milik Anda*. |
| 🎉 **Ucapan musiman** | Ucapan singkat saat Tahun Baru, ditampilkan sekali dan hilang dalam beberapa detik. Matikan di Settings → Appearance. |
| 🌐 **Multibahasa** | 14 bahasa bawaan (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Tambahkan bahasa kustom Anda sendiri dari Settings. |
| 🔌 **Server MCP** | Tambahkan, edit, nonaktifkan, atau hapus server MCP global Anda dari Settings, tanpa perlu mengedit `mcp.json` secara manual. Sesi baru langsung memakai perubahannya; kirim `/reload` di sesi yang sudah berjalan. |
| 🐱 **Kesehatan & pomodoro** | Terlalu banyak vibe coding itu tidak sehat. Timer pomodoro bawaan dengan kucing pendamping dan pengingat tidur membantu Anda tetap seimbang. |
| 📤 **Ekspor** | Unduh sesi sebagai JSONL. Salin tautan ke pesan mana pun. |
| 🔔 **Notifikasi** | Suara dan notifikasi saat respons siap, dengan beberapa pilihan nada — tetap terinformasi bahkan saat pi-web berada di tab lain. Melalui HTTPS, Anda juga mendapatkan notifikasi push. |
| 🌍 **Akses jarak jauh** | Akses pi-web dari perangkat mana pun di tailnet Anda melalui HTTPS Tailscale, dilindungi oleh token. `/remote` di pi menampilkan kode QR untuk dipindai. |
| 🗄️ **Beberapa mesin** | Gunakan sesi pi di mesin Anda yang lain dari satu pi-web, semuanya dalam satu sidebar atau satu mesin setiap kali. [Siapkan →](install.md#use-your-other-machines) |
| 🖥️ **Alihkan ke terminal** | Salin perintah `pi --session` untuk melanjutkan sesi di terminal. pi di terminal pada sesi yang sama menampilkan jawaban pi-web yang mengalir secara langsung, dan `/refresh` mengambil pesan yang ditulis dari browser. |
| ⬆️ **Pembaruan dalam aplikasi** | Periksa versi baru, lalu perbarui & mulai ulang dari menu sesi (desktop). |
| ⌨️ **Pintasan keyboard** | Navigasi ala Vim, aksi cepat — [referensi lengkap →](keyboard-shortcuts.md) |
| 🤖 **Asisten pribadi** | Jadikan pi-web asisten AI Anda sendiri yang berada di komputer Anda — seperti OpenClaw atau Hermes. [Siapkan →](personal-assistant.md) |
| 🗣️ **Bicara dengan pi-web** | Dari sesi pi, katakan “tambahkan jadwal pukul 2 pagi waktu Singapura untuk …”, “ganti nama sesi ini”, “mulai sesi di ~/blog dan minta untuk …”, “tulis ini di catatan”, atau “beralih ke mode gelap” — `/skill:pi-web`. |

---

## Navigasi cepat

| Jika Anda mencari… | Baca |
|---|---|
| Cara memasang, mengonfigurasi, dan menggunakan pi-web | [install.md](install.md) |
| Menggunakan pi-web sebagai asisten pribadi | [personal-assistant.md](personal-assistant.md) |
| Referensi pintasan keyboard | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Mengapa pi-web ada | [why.md](why.md) |
| Apa yang akan hadir berikutnya | [roadmap.md](roadmap.md) |
| Ada masalah saat instalasi? Biarkan LLM Anda memperbaikinya — tempelkan tautan llm-debug.md kepadanya | [llm-debug.md](llm-debug.md) |

---

## Tangkapan layar

| Desktop | Seluler |
|---|---|
| ![Desktop](../assets/pi-web-desktop-screenshot.png) | ![Seluler](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Sponsor

pi-web dibuat dengan cinta dan banyak begadang. Saya membayar paket coding (Claude Code, OpenCode, dll.) dari kantong sendiri agar proyek ini terus maju. Jika pi-web bermanfaat bagi Anda, dukungan Anda akan sangat berarti.

**Cara membantu:**

- 💰 **[Jadi sponsor di GitHub](https://github.com/sponsors/setkyar)** — bantu menanggung biaya alat yang memungkinkan semua ini
- ☕ **[Traktir saya kopi](https://buymeacoffee.com/setkyar)** — sekecil apa pun sangat membantu
- ⭐ **Beri bintang pada repo** — gratis, dan membantu lebih banyak orang menemukan pi-web
- 📢 **Bagikan ke teman & keluarga** — jika Anda mengenal seseorang yang bakal menyukai pi-web, kirimkan kepada mereka

Tidak bisa menjadi sponsor? Tidak masalah sama sekali — satu bintang dan satu kali berbagi sudah sangat berarti. Terima kasih sudah ada di sini. 🙏

---

Selamat coding! 🚀
