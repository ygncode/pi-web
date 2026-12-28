# Selamat datang di pi-web 🖥️

<div align="center">

[English](../en/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Deutsch](../de/README.md) · [中文](../zh/README.md) · [日本語](../ja/README.md) · **Bahasa Indonesia** · [Bahasa Melayu](../ms/README.md) · [Tiếng Việt](../vi/README.md) · [ไทย](../th/README.md) · [Filipino](../fil/README.md) · [မြန်မာ](../my/README.md) · [ភាសាខ្មែរ](../km/README.md) · [ລາວ](../lo/README.md)

</div>

**Sedang berpikir untuk mencoba pi-web? Coba saja — Anda pasti jatuh cinta.**

pi-web adalah web UI dan PWA yang indah untuk [pi](https://pi.dev) — agen coding AI open source. Dengan pi-web, Anda bisa menelusuri, membaca, dan melanjutkan sesi pi dari browser apa pun, di perangkat apa pun, dengan fitur yang dirancang matang di setiap langkah.

**pi-web dibuat untuk dua tipe orang:**

- 🧑‍💻 **Untuk developer** — yang sehari-hari bekerja di terminal tetapi ingin melanjutkan sesi dari ponsel, mengalihkannya ke server jarak jauh, atau memantau tugas yang berjalan lama dari mana saja.
- ✨ **Untuk non-developer** — yang hanya ingin aplikasi AI indah yang langsung berfungsi. Buka, ketik, nikmati. Tanpa terminal, tanpa SSH, tanpa bingung. Seperti alat AI yang paling ramah pengguna, tetapi dengan pilihan model dan kebebasan open source.

---

## Mengapa pi-web?

Anda sudah asyik bekerja dengan pi di terminal. pi-web menjaga momentum itu saat Anda beranjak dari meja:

- **Lanjutkan dari mana saja** — teruskan sesi dari ponsel, tablet, atau komputer lain. Tanpa SSH, tanpa Termius — cukup buka browser Anda.
- **Ruang kerja multisesi** — mulai pekerjaan di satu sesi sambil memantau sesi lain yang sedang berjalan. Telusuri per proyek, cari berdasarkan nama, temukan yang Anda butuhkan dengan cepat.
- **Fondasi open source** — pi sepenuhnya open source dan tidak bergantung pada penyedia tertentu. Anda tidak terkunci pada satu model atau vendor. pi-web juga open source.
- **Akses jarak jauh yang aman** — autentikasi token bawaan, sehingga Anda bisa membukanya di LAN atau Tailscale tanpa khawatir.
- **Simpan sesi Anda** — unduh sesi mana pun sebagai JSONL.

> Penasaran dengan cerita di baliknya? [Baca alasan kami membuatnya →](why.md)

---

## pi-web sebagai ruang kerja AI pribadi Anda 🏠

pi-web adalah PWA (Progressive Web App), jadi Anda bisa **memasangnya seperti aplikasi native** di desktop, laptop, ponsel, atau tablet — tanpa perlu app store. Di desktop, pi-web terbuka di jendelanya sendiri tanpa elemen antarmuka browser, sehingga tampilan dan rasanya seperti aplikasi desktop sungguhan.

Anggap saja sebagai **Claude Cowork milik Anda sendiri** — ruang kerja AI pribadi yang berada di mesin Anda — bedanya, ini open source dan tidak terikat pada model tertentu:

- **Seluruh stack milik Anda.** Pilih model apa pun, ganti kapan saja. Jalankan model lokal dan data Anda tidak akan pernah keluar dari mesin Anda.
- **Orang nonteknis bisa menggunakannya.** Siapkan pi-web di mesin mereka, tunjukkan cara memakainya sekali, dan mereka sudah bisa jalan sendiri. Orang tua Anda, pasangan Anda, teman Anda yang bukan orang teknis — tanpa terminal, tanpa SSH, hanya antarmuka chat yang sudah akrab.
- **Satu kali penyiapan, banyak pengguna.** Pasang di desktop Anda dan bagikan layar, atau buka aksesnya di jaringan rumah agar anggota keluarga bisa membukanya di perangkat masing-masing.

Ingin lebih dari sekadar coding? Jadikan pi-web [asisten pribadi](personal-assistant.md) khusus yang mengenal Anda dan berada di mesin Anda — seperti OpenClaw atau Hermes milik Anda sendiri.

> 💡 **Tips pro:** Pasang pi-web sebagai PWA dari Chrome/Edge (klik ikon pasang di bilah alamat) atau Safari (Share → Add to Dock). Hasilnya tidak bisa dibedakan dari aplikasi native.

---

## Apa yang bisa Anda lakukan dengan pi-web

| | |
|---|---|
| 📱 **PWA** | Pasang pi-web sebagai Progressive Web App di desktop, ponsel, atau tablet agar terasa seperti aplikasi native. |
| 🔄 **Lanjutkan sesi** | Teruskan percakapan apa pun tepat dari tempat Anda berhenti — teks, gambar, pergantian model dan tingkat thinking, semuanya dari browser. |
| 🆕 **Mulai sesi baru** | Buat sesi baru untuk path proyek apa pun, langsung dari web UI. |
| 📡 **Streaming langsung** | Saksikan respons pi mengalir secara real time dengan latensi hitungan ~ms. Mode ikuti membuat Anda selalu berada di bagian terbaru. |
| 🧭 **Tampilan aktivitas** | Setiap rangkaian pemikiran dan pemanggilan alat menjadi satu baris di chat, misalnya "Ran 4 commands, read 2 files". Klik untuk melihat langkah-langkahnya di panel samping, atau di lembar (sheet) pada ponsel. Tekan `A` untuk mematikannya pada satu sesi, atau ubah default-nya di Settings → Session Display. |
| 🎯 **Arahkan & antrekan** | Kirim pesan lanjutan saat pi masih bekerja untuk mengarahkan respons yang sedang berjalan, atau antrekan pesan (beserta gambar) untuk dikirim setelah selesai. Pesan dalam antrean disimpan di server, jadi tetap terkirim meskipun Anda menutup browser. |
| ⚡ **Perintah slash & @mentions** | Ketik `/` untuk memilih template prompt atau skill, atau `@` untuk melengkapi otomatis nama file atau folder dari proyek. `/compact` memadatkan konteks; tambahkan instruksi setelahnya untuk menentukan apa yang harus dipertahankan dalam ringkasan. |
| ❓ **Kartu pertanyaan** | Saat pi mengajukan pertanyaan pilihan ganda, jawab dengan mengklik salah satu opsi. |
| 🌲 **Tampilan pohon** | Jelajahi pohon pesan native pi di tab Outline — lihat seluruh struktur percakapan, lompat ke cabang mana pun, filter, dan beri label pada entri yang ingin Anda temukan lagi. |
| 🔀 **Fork & clone** | Fork sesi dari pesan mana pun untuk mencoba arah lain tanpa kehilangan posisi Anda, atau clone seluruh sesi. |
| 🔍 **Telusuri & cari** | Telusuri sesi per proyek di sidebar, cari berdasarkan nama, atau lompat dengan `⌘K` — seluruh riwayat sesi Anda dalam sekali pandang. Pilih proyek mana yang ditampilkan dari Manage Projects. |
| 🗄️ **Ganti nama, arsipkan & hapus** | Ganti nama sesi, serta arsipkan atau hapus sesi maupun seluruh proyek, dari sidebar. Sesi yang diarsipkan tetap berada di bagian Archive sampai Anda memulihkannya. |
| 🏷️ **Judul otomatis** | Sesi menamai dirinya sendiri. Aktif secara default dengan heuristik bawaan yang gratis; pilih model di Settings untuk judul yang lebih cerdas. |
| 🌿 **Integrasi Git** | Lihat dan ganti nama branch saat ini, serta minta pi untuk commit & push, membuka draft PR, atau me-merge-nya — langsung dari penampil sesi. |
| 🧾 **Review diff** | Buka diff working tree yang belum di-commit (split atau unified), tinggalkan komentar pada baris, lalu kirim review tersebut ke pi. |
| 📦 **Artifacts** | File yang ditulis pi dan blok kode yang lebih besar, dikumpulkan di tab sidebar untuk dibaca, disalin, atau diunduh. HTML, SVG, dan Markdown memiliki pratinjau. |
| 📝 **Scratchpad** | Catat catatan, todo, atau ide singkat di samping sesi Anda tanpa berpindah aplikasi. |
| 💬 **Anotasi** | Sorot dan komentari bagian mana pun dari sesi atau artifact, lalu kirim catatan Anda ke pi — cocok untuk code review, umpan balik, atau menandai momen penting. |
| 🗨️ **Chat btw** | Buka chat samping mengambang untuk pertanyaan singkat tanpa mengganggu sesi yang sedang Anda buka. |
| 📊 **Penggunaan & konteks** | Lihat seberapa penuh context window dari composer, serta rincian token, biaya, dan per model untuk sesi tersebut dari menu sesi. Klik cincin konteks dan pilih **Compact context** untuk merangkum pesan lama dan melonggarkan ruang; pi juga melakukannya sendiri saat konteks hampir penuh. |
| 🗓️ **Jadwal** | Jalankan prompt berdasarkan waktu — tiap jam, harian, hari kerja, mingguan, atau ekspresi cron — dari halaman `/schedules`. Setiap eksekusi memulai sesi baru. |
| 🎨 **Tema & kustomisasi** | Dark, Light, Nord, Dracula, Christmas 2026, New Year 2027, atau tema buatan Anda sendiri: tambahkan sebanyak yang Anda mau dari Settings, dengan menaruh file CSS ke dalam folder, atau dengan meminta pi membuatkannya. Pilih font antarmuka, konten, dan kode beserta ukurannya, serta atur apakah thinking dan pemanggilan alat ditampilkan secara default — jadikan pi-web terasa seperti *milik Anda*. |
| 🎉 **Ucapan musiman** | Ucapan singkat di Tahun Baru, ditampilkan sekali dan hilang dalam beberapa detik. Matikan di Settings → Appearance. |
| 🌐 **Multibahasa** | 14 bahasa bawaan (English, Español, Français, Deutsch, 中文, 日本語, Bahasa Indonesia, Bahasa Melayu, Tiếng Việt, ไทย, Filipino, မြန်မာ, ភាសាខ្មែរ, ລາວ). Tambahkan bahasa kustom Anda sendiri dari Settings. |
| 🔌 **Server MCP** | Tambah, edit, nonaktifkan, atau hapus server MCP global Anda dari Settings, tanpa perlu mengedit `mcp.json` secara manual. Sesi baru otomatis memakai perubahannya; kirim `/reload` di sesi yang sudah berjalan. |
| 🐱 **Kesehatan & pomodoro** | Terlalu banyak vibe coding itu tidak sehat. Timer pomodoro bawaan dengan teman kucing dan pengingat tidur agar Anda tetap seimbang. |
| 📤 **Ekspor** | Unduh sesi sebagai JSONL. Salin tautan ke pesan mana pun. |
| 🔔 **Notifikasi** | Suara dan notifikasi saat respons sudah siap, dengan pilihan nada — tetap terinformasi meskipun pi-web ada di tab lain. Melalui HTTPS, Anda juga mendapatkan notifikasi push. |
| 🌍 **Akses jarak jauh** | Akses pi-web dari perangkat apa pun di tailnet Anda melalui Tailscale HTTPS, dilindungi token. `/remote` di pi menampilkan kode QR untuk dipindai. |
| 🗄️ **Beberapa mesin** | Gunakan sesi pi di mesin-mesin Anda yang lain dari satu pi-web, semuanya dalam satu sidebar atau satu mesin setiap kalinya. [Siapkan →](install.md#use-your-other-machines) |
| 🖥️ **Alih ke terminal** | Salin perintah `pi --session` untuk melanjutkan sesi di terminal. pi di terminal yang membuka sesi yang sama akan menampilkan jawaban pi-web secara streaming langsung, dan `/refresh` menarik pesan yang ditulis dari browser. |
| ⬆️ **Pembaruan dalam aplikasi** | Periksa versi baru lalu perbarui & mulai ulang dari menu sesi (desktop), atau perbarui pi-web di [semua mesin Anda](install.md#update-pi-web-on-your-machines) sekaligus. |
| ⌨️ **Pintasan keyboard** | Navigasi ala Vim, aksi cepat — [referensi lengkap →](keyboard-shortcuts.md) |
| 🤖 **Asisten pribadi** | Ubah pi-web menjadi asisten AI Anda sendiri yang berada di komputer Anda — seperti OpenClaw atau Hermes. [Siapkan →](personal-assistant.md) |
| 🗣️ **Bicara ke pi-web** | Dari sesi pi, katakan “tambahkan jadwal jam 2 pagi waktu Singapura untuk …”, “ganti nama sesi ini”, “mulai sesi di ~/blog dan minta untuk …”, “tulis ini di catatan” atau “ganti ke mode gelap” — `/skill:pi-web`. |

---

## Navigasi cepat

| Jika Anda mencari… | Baca |
|---|---|
| Cara memasang, mengonfigurasi, dan menggunakan pi-web | [install.md](install.md) |
| Menggunakan pi-web sebagai asisten pribadi | [personal-assistant.md](personal-assistant.md) |
| Referensi pintasan keyboard | [keyboard-shortcuts.md](keyboard-shortcuts.md) |
| Mengapa pi-web ada | [why.md](why.md) |
| Apa yang akan datang | [roadmap.md](roadmap.md) |
| Kesulitan saat memasang? Biarkan LLM Anda yang memperbaikinya — tempelkan tautan llm-debug.md kepadanya | [llm-debug.md](llm-debug.md) |

---

## Tangkapan layar

| Desktop | Ponsel |
|---|---|
| ![Desktop](../assets/pi-web-desktop-screenshot.png) | ![Ponsel](../assets/pi-web-mobile-screenshot.png) |

---

## 💛 Sponsor

pi-web dibuat dengan cinta dan banyak begadang. Saya membayar paket coding (Claude Code, OpenCode, dll.) dari kantong sendiri agar proyek ini terus berjalan. Jika pi-web bermanfaat bagi Anda, dukungan Anda akan sangat berarti.

**Cara membantu:**

- 💰 **[Jadi sponsor di GitHub](https://github.com/sponsors/setkyar)** — bantu menutup biaya alat yang membuat semua ini mungkin
- ☕ **[Traktir saya kopi](https://buymeacoffee.com/setkyar)** — sekecil apa pun sangat membantu
- ⭐ **Beri bintang pada repo** — gratis dan membantu lebih banyak orang menemukan pi-web
- 📢 **Bagikan ke teman & keluarga** — jika Anda kenal seseorang yang akan menyukai pi-web, kirimkan kepadanya

Belum bisa jadi sponsor? Tidak masalah sama sekali — bintang dan berbagi sudah sangat membantu. Terima kasih sudah ada di sini. 🙏

---

Selamat ngoding! 🚀
