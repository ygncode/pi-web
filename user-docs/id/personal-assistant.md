# pi-web sebagai Asisten Pribadi Anda

pi-web bukan hanya untuk coding — Anda bisa mengubahnya menjadi **asisten AI pribadi** yang tinggal di komputer Anda, seperti memiliki OpenClaw atau Hermes sendiri.

## Cara kerjanya

Anda membuat folder khusus di mesin Anda — di situlah asisten Anda tinggal. Di dalamnya, Anda menaruh file `APPEND_SYSTEM.md` yang menentukan siapa asisten Anda, apa yang ia ketahui, dan bagaimana ia berperilaku. pi-web menyediakan antarmuka chat yang indah untuk berbicara dengannya dari perangkat apa pun.

## Langkah demi langkah

### 1. Buat folder asisten Anda

Pilih sebuah folder di komputer Anda. Misalnya:

```
~/my-assistant/
```

### 2. Tentukan asisten Anda

Buat file `APPEND_SYSTEM.md` di dalam folder tersebut. Di sinilah Anda memberi tahu pi siapa asisten Anda:

```markdown
# My Personal Assistant

You are Jarvis, my personal AI assistant. You help me with:

- Daily planning and reminders
- Research and summarization
- Drafting emails and messages
- Brainstorming ideas
- Keeping track of things I mention

## About me

- I'm a software engineer who works remotely
- I have a cat named Pixel
- I prefer short, direct answers
- My timezone is PST

## Rules

- Be concise — I value brevity
- If you don't know something, say so
- Proactively remind me of things I asked you to track
```

pi otomatis menambahkan isi file ini ke system prompt setiap percakapan, sehingga asisten Anda selalu tahu siapa Anda dan bagaimana cara membantu.

### 3. Mulai sesi di folder tersebut

Di pi-web, buat sesi baru yang diarahkan ke `~/my-assistant/` (atau nama apa pun yang Anda berikan). Selesai — Anda sudah berbicara dengan asisten pribadi Anda.

### 4. Gunakan dari mana saja

Pasang pi-web sebagai PWA di ponsel, tablet, atau laptop Anda. Asisten Anda selalu ada — tanyakan apa saja, kapan saja.

## Ide untuk asisten Anda

| Peran | Apa yang perlu ditulis di APPEND_SYSTEM.md |
|---|---|
| 🧠 **Pelatih kehidupan** | Tujuan Anda, kebiasaan yang sedang dibangun, pemantik untuk menulis jurnal |
| 🏠 **Pengelola rumah** | Format daftar belanja, preferensi anggota keluarga, perencanaan menu makan |
| 💼 **Rekan kerja** | Peran Anda, proyek saat ini, format catatan rapat, konteks perusahaan |
| 📚 **Teman belajar** | Apa yang sedang Anda pelajari, gaya penjelasan yang disukai, mode kuis |
| ✍️ **Asisten menulis** | Gaya tulisan Anda, preferensi nada, format yang biasa Anda gunakan |

## Tambahkan lebih banyak konteks

Anda bisa menaruh apa saja di folder asisten yang membantu pi menjadi lebih berguna:

- `notes/` — file referensi yang bisa dibaca asisten Anda
- `context.md` — informasi latar belakang tentang kehidupan atau pekerjaan Anda
- `projects.md` — proyek saat ini beserta statusnya

pi bisa membaca file di folder tersebut, jadi semakin banyak konteks yang Anda berikan, semakin baik hasilnya.

## Minta pi-web melakukan sesuatu

Setelah `pi install npm:@ygncode/pi-web@beta`, sesi bisa berkomunikasi dengan pi-web itu sendiri.
Coba:

- “Tambahkan jadwal pukul 2 pagi waktu Singapura untuk merangkum kotak masuk saya”
- “Tampilkan daftar jadwal pi-web saya”
- “Jeda jadwal kotak masuk”
- “Tulis ini di catatan”
- “Ubah pi-web ke mode gelap / matikan judul otomatis”
- “Buatkan saya tema pi-web yang mirip Solarized dan beralihlah ke tema itu”
- “Ganti nama sesi ini menjadi ‘triase kotak masuk’”
- “Mulai sesi di ~/blog dan minta ia membuat draf postingan minggu ini”
- “Tambahkan ~/work/api sebagai proyek”

Skill bawaan **/skill:pi-web** melakukan semua ini melalui API milik pi-web sendiri, sehingga
hasilnya sama seperti melakukannya di browser. Jadwal yang dibuatnya adalah
jadwal pi-web sungguhan (sama dengan yang Anda edit di `/schedules`). Setiap kali dijalankan, jadwal memulai sesi
**baru**, jadi instruksinya harus bisa berdiri sendiri — “rangkum email yang belum dibaca di
~/inbox” akan berhasil; “lanjutkan apa yang tadi kita kerjakan” tidak.

Jadwal hanya berjalan selama pi-web aktif.

---

> 💡 **Tips:** Mulailah dengan sederhana. Cukup beberapa baris tentang siapa Anda dan bagaimana Anda ingin asisten berperilaku. Sempurnakan seiring waktu saat Anda mengetahui apa yang efektif.
