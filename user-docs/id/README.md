# Selamat datang di pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · **Bahasa Indonesia** · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Sedang mempertimbangkan untuk mencoba pi-web? Coba saja — Anda pasti jatuh cinta.**

pi-web adalah UI web dan PWA yang indah untuk [pi](https://pi.dev) — agen AI pemrograman open-source. Dengan pi-web, Anda bisa menjelajahi, membaca, dan melanjutkan sesi pi dari browser apa pun, di perangkat apa pun, dengan fitur-fitur yang dirancang matang di setiap langkah.

**pi-web dibuat untuk dua jenis orang:**

- 🧑‍💻 **Untuk developer** — yang sehari-hari hidup di terminal tetapi ingin melanjutkan sesi dari ponsel, mengalihkan pekerjaan ke server jarak jauh, atau memantau tugas yang berjalan lama dari mana saja.
- ✨ **Untuk non-developer** — yang hanya ingin aplikasi AI indah yang langsung bisa dipakai. Buka, ketik, nikmati. Tanpa terminal, tanpa SSH, tanpa kebingungan. Seperti alat AI yang paling ramah pengguna, tetapi dengan kebebasan memilih model dan kebebasan open-source.

---

## Mengapa pi-web?

Anda sudah tenggelam dalam alur kerja bersama pi di terminal. pi-web menjaga momentum itu saat Anda beranjak dari meja:

- **Lanjutkan dari mana saja** — teruskan sesi dari ponsel, tablet, atau komputer lain. Tanpa SSH, tanpa Termius — cukup buka browser Anda.
- **Ruang kerja multi-sesi** — mulai pekerjaan di satu sesi sambil menyaksikan sesi lain mengalirkan jawabannya. Jelajahi per proyek, cari berdasarkan nama, temukan yang Anda butuhkan dengan cepat.
- **Fondasi open-source** — pi sepenuhnya open source dan tidak terikat pada penyedia tertentu. Anda tidak terkunci pada satu model atau vendor. pi-web juga open source.
- **Akses jarak jauh yang aman** — autentikasi token bawaan, sehingga Anda bisa membukanya di LAN atau Tailscale tanpa khawatir.
- **Bagikan karya Anda** — bagikan sesi sebagai snapshot statis dalam GitHub Gist rahasia, atau unduh sebagai JSONL.

> Penasaran dengan cerita di baliknya? [Baca mengapa kami membuatnya →](why.md)

---

## pi-web sebagai ruang kerja AI pribadi Anda 🏠

pi-web adalah PWA (Progressive Web App), jadi Anda bisa **memasangnya seperti aplikasi native** di desktop, laptop, ponsel, atau tablet — tanpa perlu app store. Di desktop, pi-web terbuka di jendelanya sendiri tanpa bingkai browser, sehingga tampilan dan rasanya seperti aplikasi desktop sungguhan.

Anggap saja ini **Claude Cowork milik Anda sendiri** — ruang kerja AI pribadi yang berada di mesin Anda — bedanya, ini open source dan tidak terikat pada model tertentu:

- **Seluruh stack milik Anda.** Pilih model apa pun, ganti kapan saja Anda mau. Jalankan model lokal dan data Anda tidak pernah keluar dari mesin Anda.
- **Orang non-teknis bisa menggunakannya.** Siapkan pi-web di mesin mereka, tunjukkan sekali cara memakainya, dan mereka siap. Orang tua Anda, pasangan Anda, teman yang awam teknologi — tanpa terminal, tanpa SSH, hanya antarmuka chat yang sudah akrab.
- **Satu kali penyiapan, banyak pengguna.** Pasang di desktop Anda dan bagikan layar, atau buka di jaringan rumah agar anggota keluarga bisa mengaksesnya dari perangkat mereka sendiri.

Ingin lebih dari sekadar coding? Jadikan pi-web [asisten pribadi](personal-assistant.md) khusus yang mengenal siapa Anda dan berada di mesin Anda — seperti OpenClaw atau Hermes milik Anda sendiri.

> 💡 **Tips:** Pasang pi-web sebagai PWA dari Chrome/Edge (klik ikon pasang di bilah alamat) atau Safari (Bagikan → Tambahkan ke Dock). Hasilnya tidak bisa dibedakan dari aplikasi native.

---

## Apa yang bisa Anda lakukan dengan pi-web

| | |
|---|---|
| 📱 **PWA** | Pasang pi-web sebagai Progressive Web App di desktop, ponsel, atau tablet agar terasa seperti aplikasi native. |
| 🔄 **Lanjutkan sesi** | Teruskan percakapan apa pun tepat dari tempat Anda berhenti — teks, gambar, penggantian model dan tingkat pemikiran, semuanya dari browser. |
| 🆕 **Mulai sesi baru** | Buat sesi baru untuk path proyek mana pun, langsung dari UI web. |
| 📡 **Streaming langsung** | Saksikan respons pi mengalir secara real time dengan latensi hitungan ~ms. Mode ikuti membuat Anda selalu berada di bagian terbaru. |
| 🎯 **Arahkan & antrekan** | Kirim pesan lanjutan saat pi masih bekerja untuk mengarahkan respons yang sedang berjalan, atau antrekan pesan (beserta gambar) untuk dikirim setelah selesai. Pesan dalam antrean disimpan di server, sehingga tetap terkirim meski Anda menutup browser. |
| ⚡ **Perintah slash & @mentions** | Ketik `/` untuk memilih template prompt atau skill, atau `@` untuk melengkapi otomatis nama file atau folder dari proyek. |
| ❓ **Kartu pertanyaan** | Saat pi mengajukan pertanyaan pilihan ganda, jawab dengan mengeklik salah satu opsi. |
| 🌲 **Tampilan pohon** | Telusuri pohon pesan native pi di tab Outline — lihat struktur percakapan secara utuh, lompat ke cabang mana pun, saring, dan beri label pada entri yang ingin Anda temukan lagi. |
| 🔀 **Fork & clone** | Fork sesi dari pesan mana pun untuk menjajaki arah lain tanpa kehilangan posisi Anda, atau clone seluruh sesi. |
| 🔍 **Jelajahi & cari** | Jelajahi sesi per proyek di sidebar, cari berdasarkan nama, atau lompat dengan `⌘K` — seluruh riwayat sesi Anda dalam sekali pandang. Pilih proyek yang ditampilkan lewat Manage Projects. |
| 🗄️ **Ganti nama, arsipkan & hapus** | Ganti nama sesi, serta arsipkan atau hapus sebuah sesi atau seluruh proyek, dari sidebar. Sesi yang diarsipkan tetap berada di bagian Archive sampai Anda memulihkannya. |
| 🏷️ **Judul otomatis** | Sesi memberi nama sendiri. Aktif secara bawaan dengan heuristik bawaan yang gratis; pilih model di Settings untuk judul yang lebih pintar. |
| 🌿 **Integrasi Git** | Lihat dan ganti nama branch saat ini, dan minta pi untuk commit & push, membuka draft PR, atau me-merge-nya — langsung dari penampil sesi. |
| 🧾 **Tinjauan diff** | Buka diff working tree yang belum di-commit (terpisah atau menyatu), tinggalkan komentar pada baris, dan kirim tinjauannya ke pi. |
| 📦 **Artefak** | File yang ditulis pi dan blok kode berukuran besar, terkumpul di satu tab sidebar untuk dibaca, disalin, atau diunduh. HTML, SVG, dan Markdown memiliki pratinjau. |
| 📝 **Scratchpad** | Catat catatan, daftar tugas, atau ide singkat di samping sesi Anda tanpa berpindah aplikasi. |
| 💬 **Anotasi** | Sorot dan komentari bagian mana pun dari sesi atau artefak, lalu kirim catatan Anda ke pi — cocok untuk code review, umpan balik, atau menandai momen penting. |
| 🗨️ **Chat btw** | Buka chat sampingan mengambang untuk pertanyaan singkat tanpa mengganggu sesi yang sedang Anda jalani. |
| 📊 **Penggunaan & konteks** | Lihat seberapa penuh context window dari composer, serta rincian token, biaya, dan penggunaan per model untuk sesi tersebut dari menu sesi. |
| 🗓️ **Jadwal** | Jalankan prompt berdasarkan pengatur waktu — tiap jam, tiap hari, hari kerja, tiap minggu, atau ekspresi cron — dari halaman `/schedules`. Setiap eksekusi memulai sesi baru. |
| 🎨 **Tema & kustomisasi** | Dark, Light, Nord, Dracula, Christmas 2026, New Year 2027, atau tema buatan Anda sendiri: tambahkan sebanyak yang Anda suka lewat Settings, dengan menaruh file CSS ke dalam folder, atau dengan meminta pi membuatkannya. Pilih font antarmuka, konten, dan kode beserta ukurannya, dan atur apakah proses berpikir dan pemanggilan tool ditampilkan secara bawaan — jadikan pi-web terasa *milik Anda*. |
| 🌐 **Multibahasa** | 14 bahasa bawaan (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Tambahkan bahasa kustom Anda sendiri lewat Settings. |
| 🔌 **Server MCP** | Tambah, ubah, nonaktifkan, atau hapus server MCP global Anda dari Settings alih-alih mengedit `mcp.json` secara manual. Sesi baru akan menerima perubahannya; kirim `/reload` di sesi yang sudah berjalan. |
| 🐱 **Kesehatan & pomodoro** | Terlalu banyak vibe coding itu tidak sehat. Timer pomodoro bawaan dengan teman kucing dan pengingat tidur agar hidup Anda tetap seimbang. |
| 📤 **Bagikan & ekspor** | Unduh sesi sebagai JSONL, atau bagikan snapshot statis sebagai GitHub Gist rahasia dengan tautan pratinjau `pi.dev`. Salin tautan ke pesan mana pun. |
| 🔔 **Notifikasi** | Bunyi dan notifikasi saat respons siap, dengan pilihan nada — tetap terinformasi meski pi-web ada di tab lain. Melalui HTTPS, Anda juga mendapat notifikasi push. |
| 🌍 **Akses jarak jauh** | Jangkau pi-web dari perangkat mana pun di tailnet Anda melalui HTTPS Tailscale, dilindungi oleh token. `/remote` di pi menampilkan kode QR untuk dipindai. |
| 🖥️ **Serah terima ke terminal** | Salin perintah `pi --session` untuk melanjutkan sesi di terminal. pi di terminal pada sesi yang sama menampilkan jawaban pi-web yang mengalir secara langsung, dan `/refresh` menarik pesan yang ditulis dari browser. |
| ⬆️ **Pembaruan dalam aplikasi** | Periksa versi baru, lalu perbarui & mulai ulang dari menu sesi (desktop). |
| ⌨️ **Pintasan keyboard** | Navigasi ala Vim, aksi cepat — [referensi lengkap →](keyboard-shortcuts.md) |
| 🤖 **Asisten pribadi** | Jadikan pi-web asisten AI Anda sendiri yang berada di komputer Anda — seperti OpenClaw atau Hermes. [Siapkan sekarang →](personal-assistant.md) |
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

pi-web dibuat dengan penuh cinta dan banyak begadang. Saya membayar paket langganan coding (Claude Code, OpenCode, dll.) dari kantong sendiri agar proyek ini terus berjalan. Jika pi-web bermanfaat bagi Anda, dukungan Anda akan sangat berarti.

**Cara membantu:**

- 💰 **[Jadi sponsor di GitHub](https://github.com/sponsors/setkyar)** — bantu menutup biaya alat yang membuat semua ini mungkin
- ☕ **[Traktir saya kopi](https://buymeacoffee.com/setkyar)** — sekecil apa pun sangat membantu
- ⭐ **Beri bintang pada repo** — gratis, dan membantu lebih banyak orang menemukan pi-web
- 📢 **Bagikan ke teman & keluarga** — jika Anda kenal seseorang yang akan menyukai pi-web, kirimkan kepadanya

Tidak bisa jadi sponsor? Tidak masalah sama sekali — bintang dan berbagi sudah sangat membantu. Terima kasih sudah ada di sini. 🙏

---

Selamat ngoding! 🚀
