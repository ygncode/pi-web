# Jadikan pi asisten pribadi Anda

pi bisa lebih dari sekadar menulis kode. Beri pi folder sendiri dan penjelasan tentang tugasnya, maka Anda punya asisten yang berjalan di komputer Anda, memakai model pilihan Anda, dan bisa dipakai dari ponsel.

## Menyiapkannya

### 1. Buat folder

```bash
mkdir ~/assistant
```

### 2. Jelaskan asisten Anda

Buat file bernama `AGENTS.md` di folder itu. pi membacanya setiap kali memulai sesi di sana.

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

Di pi-web, buka **Kelola Proyek**, masukkan `~/assistant` di bagian **Daftarkan folder**, lalu pilih **Tambah**. Setelah itu, buka menu di samping folder tersebut di bilah samping, pilih **Baru**, dan sapa asisten Anda.

### 4. Pasang di ponsel Anda

Siapkan [pi-web di ponsel Anda](phone.md) dan tambahkan ke layar utama.

> **Apakah Anda memakai `APPEND_SYSTEM.md`?** Versi lama halaman ini menyuruh Anda menaruh file itu di folder tersebut. pi tidak membacanya di sana. Ubah namanya menjadi `AGENTS.md`. Jika Anda ingin teksnya masuk ke system prompt itu sendiri, pindahkan file itu ke `.pi/APPEND_SYSTEM.md`, buka pi sekali di folder tersebut lewat terminal, lalu ketik `/trust`: pi mengabaikan file itu di folder yang belum Anda percayai.

## Beri bahan untuk diketahui

Apa pun di folder itu bisa membantu: catatan, daftar, dokumen. pi membuka file saat membutuhkannya. Sebutkan file yang penting di `AGENTS.md`, supaya pi tahu file itu ada.

| Asisten untuk | Yang bagus ditaruh di folder |
|---|---|
| Perencanaan | Tugas, janji temu, target |
| Rumah tangga | Daftar belanja, makanan kesukaan tiap anggota keluarga, buku panduan |
| Belajar | Catatan kuliah, daftar topik, cara penjelasan yang Anda sukai |
| Menulis | Tulisan yang Anda banggakan, catatan tentang gaya menulis Anda |

Untuk menghubungkannya ke kalender atau layanan lain, tambahkan [server MCP](models-and-mcp.md#add-an-mcp-server).

## Biarkan bekerja sendiri

Gunakan [jadwal](schedules.md) untuk hal yang berulang:

> Setiap Senin sampai Jumat pukul 7.00, baca tasks.md dan calendar.md, lalu beri tahu saya apa yang penting hari ini.

Jadwal selalu memulai sesi baru setiap kali berjalan. Apa pun yang harus diingat asisten perlu ada di dalam file.

## Biarkan mengelola pi-web

Anda bisa memintanya dengan kata-kata Anda sendiri:

- "Ingatkan saya setiap Jumat pukul lima untuk menulis laporan."
- "Mulai sesi di ~/blog dan minta buatkan draf tulisan minggu ini."
- "Tulis ini di catatan."
- "Ganti pi-web ke mode gelap."

[Selengkapnya tentang apa yang bisa dilakukannya](pi-web-ctl.md)

## Yang perlu diingat

- Asisten memiliki hak akses yang sama dengan pengguna Anda di komputer itu. Aksesnya tidak terbatas pada foldernya.
- Pesan Anda dan file yang dibacanya dikirim ke penyedia model yang Anda pilih. Jika modelnya ada di komputer Anda sendiri, semuanya tetap di sana.
