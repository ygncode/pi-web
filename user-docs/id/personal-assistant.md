# Jadikan pi asisten pribadi Anda

pi bisa lebih dari sekadar menulis kode. Beri pi folder sendiri dan penjelasan tentang tugasnya, maka Anda punya asisten yang berjalan di komputer Anda, memakai model pilihan Anda, dan bisa dipakai dari ponsel.

## Cara menyiapkannya

### 1. Buat folder

```bash
mkdir ~/assistant
```

### 2. Jelaskan asisten Anda

Buat file bernama `AGENTS.md` di folder itu. pi membacanya di awal setiap sesi di sana.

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

### 3. Mulai sesi di sana

Di pi-web, buka **Kelola Proyek**, masukkan `~/assistant` di bawah **Daftarkan folder**, lalu pilih **Tambah**. Setelah itu, buka menu di samping folder tersebut di sidebar, pilih **Baru**, dan sapa asisten Anda.

### 4. Pasang di ponsel

Siapkan [pi-web di ponsel Anda](phone.md) dan tambahkan ke layar utama.

> **Apakah Anda memakai `APPEND_SYSTEM.md`?** Versi sebelumnya dari halaman ini menyuruh Anda menaruh file itu di folder tersebut. pi tidak membacanya di sana. Ganti namanya menjadi `AGENTS.md`. Jika Anda ingin teksnya masuk ke system prompt itu sendiri, pindahkan file itu ke `.pi/APPEND_SYSTEM.md`, buka pi sekali di folder tersebut lewat terminal, lalu ketik `/trust`: pi mengabaikan file itu di folder yang belum Anda percayai.

## Beri bahan untuk diketahui

Semua isi folder bisa membantu: catatan, daftar, dokumen. pi membuka file-file itu saat membutuhkannya. Sebutkan file yang penting di `AGENTS.md`, supaya pi tahu file itu ada.

| Asisten untuk | Bagus ditaruh di folder |
|---|---|
| Perencanaan | Tugas, janji temu, target |
| Urusan rumah tangga | Daftar belanja, makanan kesukaan tiap orang, buku panduan |
| Belajar | Catatan kuliah, daftar topik, cara penjelasan yang Anda sukai |
| Menulis | Tulisan yang Anda banggakan, catatan tentang gaya Anda |

Untuk menghubungkannya ke kalender atau layanan lain, tambahkan [server MCP](models-and-mcp.md#add-an-mcp-server).

## Biarkan bekerja sendiri

Gunakan [jadwal](schedules.md) untuk hal yang berulang:

> Setiap hari kerja pukul 7.00, baca tasks.md dan calendar.md, lalu beri tahu saya apa yang penting hari ini.

Jadwal selalu memulai sesi baru. Apa pun yang harus diingat asisten perlu disimpan di file.

## Biarkan asisten mengelola pi-web

Anda bisa memintanya dengan kata-kata Anda sendiri:

- "Ingatkan saya setiap Jumat pukul lima untuk menulis laporan."
- "Mulai sesi di ~/blog dan minta buatkan draf tulisan minggu ini."
- "Tulis ini di catatan."
- "Ganti pi-web ke mode gelap."

[Selengkapnya tentang apa saja yang bisa dilakukannya](pi-web-ctl.md)

## Hal yang perlu diingat

- Asisten memiliki hak akses yang sama dengan pengguna Anda di komputer itu. Aksesnya tidak terbatas pada foldernya saja.
- Pesan Anda dan file yang dibacanya dikirim ke penyedia model yang Anda pilih. Jika modelnya ada di komputer Anda sendiri, semuanya tetap di sana.
