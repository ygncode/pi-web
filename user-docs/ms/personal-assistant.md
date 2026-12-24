# pi-web sebagai Pembantu Peribadi Anda

pi-web bukan sekadar untuk pengaturcaraan — anda boleh menjadikannya **pembantu AI peribadi** yang berada dalam komputer anda, seperti memiliki OpenClaw atau Hermes anda sendiri.

## Cara ia berfungsi

Anda mencipta satu folder khas pada mesin anda — di situlah pembantu anda tinggal. Di dalamnya, anda letakkan fail `APPEND_SYSTEM.md` yang menentukan siapa pembantu anda, apa yang diketahuinya, dan bagaimana ia berkelakuan. pi-web memberi anda antara muka sembang yang cantik untuk berbual dengannya dari mana-mana peranti.

## Langkah demi langkah

### 1. Cipta folder pembantu anda

Pilih satu folder pada komputer anda. Contohnya:

```
~/my-assistant/
```

### 2. Tentukan pembantu anda

Cipta fail `APPEND_SYSTEM.md` di dalam folder tersebut. Di sinilah anda memberitahu pi siapa pembantu anda:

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

pi secara automatik menambahkan kandungan ini pada gesaan sistem setiap perbualan, jadi pembantu anda sentiasa tahu siapa anda dan cara untuk membantu.

### 3. Mulakan sesi dalam folder tersebut

Dalam pi-web, cipta sesi baharu yang menghala ke `~/my-assistant/` (atau apa sahaja nama yang anda berikan). Itu sahaja — anda sedang berbual dengan pembantu peribadi anda.

### 4. Gunakannya dari mana-mana

Pasang pi-web sebagai PWA pada telefon, tablet, atau komputer riba anda. Pembantu anda sentiasa ada — tanyalah apa sahaja, bila-bila masa.

## Idea untuk pembantu anda

| Peranan | Apa yang perlu diletakkan dalam APPEND_SYSTEM.md |
|---|---|
| 🧠 **Jurulatih kehidupan** | Matlamat anda, tabiat yang sedang anda bina, gesaan untuk menulis jurnal |
| 🏠 **Pengurus rumah** | Format senarai barang dapur, keutamaan ahli keluarga, perancangan hidangan |
| 💼 **Rakan kerja** | Peranan anda, projek semasa, format nota mesyuarat, konteks syarikat |
| 📚 **Rakan belajar** | Apa yang sedang anda pelajari, gaya penerangan pilihan, mod kuiz saya |
| ✍️ **Pembantu penulisan** | Gaya penulisan anda, nada pilihan, format biasa yang anda gunakan |

## Tambah lebih banyak konteks

Anda boleh meletakkan apa sahaja dalam folder pembantu anda yang membantu pi menjadi lebih berguna:

- `notes/` — fail rujukan yang boleh dibaca oleh pembantu anda
- `context.md` — maklumat latar belakang tentang kehidupan atau kerja anda
- `projects.md` — projek semasa dan statusnya

pi boleh membaca fail dalam folder tersebut, jadi semakin banyak konteks yang anda berikan, semakin baik hasilnya.

## Minta pi-web melakukan sesuatu

Selepas `pi install npm:@ygncode/pi-web@beta`, sesi boleh berhubung dengan pi-web itu sendiri.
Cuba:

- “Tambah jadual pada pukul 2 pagi waktu Singapura untuk meringkaskan peti masuk saya”
- “Senaraikan jadual pi-web saya”
- “Jeda jadual peti masuk”
- “Tulis perkara ini dalam nota”
- “Tukar pi-web kepada mod gelap / matikan tajuk automatik”
- “Buatkan saya tema pi-web yang kelihatan seperti Solarized dan tukar kepada tema itu”
- “Namakan semula sesi ini kepada ‘saringan peti masuk’”
- “Mulakan sesi dalam ~/blog dan minta ia mendraf hantaran minggu ini”
- “Tambah ~/work/api sebagai projek”

Kemahiran **/skill:pi-web** yang disertakan melakukan semua ini melalui API pi-web sendiri, jadi
hasilnya sama seperti anda melakukannya dalam pelayar. Jadual yang diciptanya ialah
jadual pi-web yang sebenar (sama seperti yang anda sunting di `/schedules`). Setiap kali dicetuskan, sesi **baharu**
dimulakan, jadi arahannya mesti boleh difahami dengan sendirinya — “ringkaskan mel yang belum dibaca dalam
~/inbox” akan berfungsi; “sambung apa yang kita buat tadi” tidak.

Jadual hanya berjalan semasa pi-web sedang berjalan.

---

> 💡 **Petua:** Mulakan dengan mudah. Cukup beberapa baris tentang siapa anda dan bagaimana anda mahu pembantu itu berkelakuan. Perbaiki dari semasa ke semasa sambil anda mengetahui apa yang berkesan.
