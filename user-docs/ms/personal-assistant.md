# pi-web sebagai Pembantu Peribadi Anda

pi-web bukan sekadar untuk pengekodan — anda boleh menjadikannya **pembantu AI peribadi** yang hidup pada komputer anda, seperti mempunyai OpenClaw atau Hermes anda sendiri.

## Cara ia berfungsi

Anda mencipta folder khusus pada mesin anda — di situlah pembantu anda tinggal. Di dalamnya, anda letakkan fail `APPEND_SYSTEM.md` yang menetapkan siapa pembantu anda, apa yang ia tahu, dan bagaimana ia bertindak. pi-web memberikan anda antara muka sembang yang cantik untuk bercakap dengannya dari mana-mana peranti.

## Langkah demi langkah

### 1. Cipta folder pembantu anda

Pilih folder pada komputer anda. Sesuatu seperti:

```
~/my-assistant/
```

### 2. Tetapkan pembantu anda

Cipta fail `APPEND_SYSTEM.md` di dalam folder itu. Di sinilah anda memberitahu pi siapa pembantu anda:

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

pi secara automatik menambahkan ini pada prompt sistem setiap perbualan, jadi pembantu anda sentiasa tahu siapa anda dan cara membantu.

### 3. Mulakan sesi dalam folder itu

Dalam pi-web, cipta sesi baharu yang ditujukan kepada `~/my-assistant/` (atau apa sahaja nama yang anda berikan). Itu sahaja — anda sedang bercakap dengan pembantu peribadi anda.

### 4. Gunakan dari mana-mana

Pasang pi-web sebagai PWA pada telefon, tablet, atau komputer riba anda. Pembantu anda sentiasa ada — tanya apa sahaja, bila-bila masa.

## Idea untuk pembantu anda

| Peranan | Apa yang perlu diletakkan dalam APPEND_SYSTEM.md |
|---|---|
| 🧠 **Jurulatih hidup** | Matlamat anda, tabiat yang sedang anda usahakan, soalan jurnal |
| 🏠 **Pengurus rumah** | Format senarai barang dapur, keutamaan ahli keluarga, perancangan makan |
| 💼 **Rakan kerja** | Peranan anda, projek semasa, format nota mesyuarat, konteks syarikat |
| 📚 **Rakan belajar** | Apa yang anda sedang pelajari, gaya penerangan pilihan, mod uji saya |
| ✍️ **Pembantu penulisan** | Gaya penulisan anda, keutamaan nada, format biasa yang anda gunakan |

## Tambah lebih banyak konteks

Anda boleh meletakkan apa sahaja dalam folder pembantu anda yang membantu pi menjadi lebih berguna:

- `notes/` — fail rujukan yang boleh dibaca oleh pembantu anda
- `context.md` — maklumat latar belakang tentang kehidupan atau kerja anda
- `projects.md` — projek semasa dan statusnya

pi boleh membaca fail dalam folder itu, jadi semakin banyak konteks yang anda berikan, semakin baik hasilnya.

## Minta pi-web melakukan sesuatu

Selepas `pi install npm:@ygncode/pi-web@beta`, sesi boleh bercakap dengan pi-web sendiri.
Cuba:

- “Tambah jadual pada 2 pagi waktu Singapura untuk meringkaskan peti masuk saya”
- “Senaraikan jadual pi-web saya”
- “Jeda jadual peti masuk”
- “Tulis ini dalam nota”
- “Tukar pi-web kepada mod gelap / matikan tajuk automatik”
- “Namakan semula sesi ini kepada ‘pengasingan peti masuk’”
- “Mulakan sesi dalam ~/blog dan minta ia mendraf siaran minggu ini”
- “Tambah ~/work/api sebagai projek”

Kemahiran **/skill:pi-web** yang dibundel melakukan perkara ini melalui API pi-web sendiri, jadi
hasilnya sama seperti melakukannya dalam pelayar. Jadual yang diciptanya ialah
jadual pi-web sebenar (yang sama anda edit di `/schedules`). Setiap pencetusan memulakan sesi
**baharu**, jadi arahan mesti berdiri sendiri — “ringkaskan mel yang belum dibaca dalam
~/inbox” berkesan; “sambung apa yang kita lakukan tadi” tidak.

Jadual hanya berjalan semasa pi-web sedang berjalan.

---

> 💡 **Petua:** Mulakan dengan mudah. Hanya beberapa baris tentang siapa anda dan bagaimana anda mahu pembantu itu bertindak. Perbaiki dari semasa ke semasa apabila anda belajar apa yang berkesan.
