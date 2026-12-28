# Jadikan pi pembantu peribadi anda

pi boleh buat lebih daripada menulis kod. Berikan pi folder sendiri dan penerangan tentang tugasnya, dan anda ada pembantu yang berjalan pada komputer anda, menggunakan model pilihan anda dan boleh digunakan dari telefon.

## Sediakan pembantu

### 1. Buat folder

```bash
mkdir ~/assistant
```

### 2. Terangkan pembantu anda

Buat fail bernama `AGENTS.md` dalam folder itu. pi membacanya pada permulaan setiap sesi di situ.

```markdown
# My assistant

You are my personal assistant. You help me plan my days, draft messages
and remember things.

## About me

- I work remotely as a designer. My time zone is Europe/Berlin.
- I like short, direct answers.

## How to work

- My tasks are in tasks.md, my appointments in calendar.md.
- When I ask you to remember something, add it to notes.md.
- If you do not know something, say so.
- Ask before you send, delete or buy anything.
```

### 3. Mulakan sesi di situ

Dalam pi-web, buka **Urus Projek**, masukkan `~/assistant` di bawah **Daftar folder** dan pilih **Tambah**. Kemudian buka menu di sebelah folder itu pada bar sisi, pilih **Baharu** dan ucapkan helo.

### 4. Letakkan pada telefon anda

Sediakan [pi-web pada telefon anda](phone.md) dan tambahkannya ke skrin utama.

> **Anda menggunakan `APPEND_SYSTEM.md`?** Versi terdahulu halaman ini menyuruh anda meletakkan fail itu dalam folder tersebut. pi tidak membacanya di situ. Namakan semula fail itu kepada `AGENTS.md`. Jika anda mahu teks itu berada dalam system prompt itu sendiri, pindahkan fail ke `.pi/APPEND_SYSTEM.md`, buka pi sekali dalam folder itu di terminal dan taip `/trust`: pi mengabaikan fail itu dalam folder yang belum anda percayai.

## Berikan maklumat kepadanya

Semua yang ada dalam folder itu boleh membantu: nota, senarai, dokumen. pi membuka fail apabila perlu. Sebut fail yang penting dalam `AGENTS.md`, supaya pi tahu fail itu ada.

| Pembantu untuk | Elok diletakkan dalam folder |
|---|---|
| Perancangan | Tugasan, janji temu, matlamat |
| Urusan rumah | Senarai beli-belah, makanan kegemaran setiap orang, manual |
| Belajar | Nota kursus, senarai topik, cara anda suka sesuatu diterangkan |
| Menulis | Teks yang anda banggakan, nota tentang gaya penulisan anda |

Untuk menyambungkannya kepada kalendar atau perkhidmatan lain, tambahkan [pelayan MCP](models-and-mcp.md#add-an-mcp-server).

## Biarkan ia bekerja sendiri

Gunakan [jadual](schedules.md) untuk perkara yang berulang:

> Setiap hari Isnin hingga Jumaat pada pukul 7:00, baca tasks.md dan calendar.md, dan beritahu saya apa yang penting hari ini.

Jadual memulakan sesi baharu setiap kali. Perkara yang perlu diingati oleh pembantu mesti ada dalam fail.

## Biarkan ia menguruskan pi-web

Anda boleh memintanya dengan ayat anda sendiri:

- "Ingatkan saya setiap Jumaat pukul lima untuk menulis laporan saya."
- "Mulakan sesi dalam ~/blog dan minta ia sediakan draf hantaran minggu ini."
- "Tulis perkara ini dalam nota."
- "Tukar pi-web kepada mod gelap."

[Lagi tentang apa yang boleh dilakukannya](pi-web-ctl.md)

## Perkara yang perlu diingat

- Pembantu ini mempunyai hak yang sama seperti pengguna anda pada komputer itu. Ia tidak terhad kepada foldernya.
- Mesej anda dan fail yang dibacanya dihantar kepada penyedia model yang anda pilih. Dengan model pada komputer anda sendiri, semuanya kekal di situ.
