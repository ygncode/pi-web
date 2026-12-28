# Pilih model dan tambahkan server MCP

pi-web memakai model dan login yang sudah Anda miliki di pi. pi-web tidak punya akun atau kunci sendiri.

## Login ke penyedia

Login dengan pi di terminal:

```bash
pi
```

Ketik `/login` di sana lalu pilih penyedia. Setelah itu modelnya muncul di pi-web. Jika belum muncul, muat ulang daftarnya dengan tombol di bagian atas menu model. pi punya [daftar penyedia](https://pi.dev/docs/latest/providers), dan menjelaskan cara memakai [model di komputer Anda sendiri](https://pi.dev/docs/latest/models).

## Pilih model untuk sesi baru

**Pengaturan → Model default** menentukan model dan Tingkat berpikir yang dipakai saat sesi baru dimulai. Ini mengubah pengaturan pi sendiri, jadi juga berlaku di terminal.

Untuk mengganti model di satu sesi, klik namanya di bawah kotak pesan. [Selengkapnya](chat.md#switch-the-model-or-the-thinking-level)

## Tambahkan server MCP

Server [MCP](https://modelcontextprotocol.io) memberi pi lebih banyak alat, misalnya untuk kalender, basis data, atau pelacak isu.

Ini memerlukan pi 0.99 atau yang lebih baru.

1. Buka **Pengaturan → Server MCP** lalu pilih **Tambah server**.
2. Beri nama yang terdiri dari huruf, angka, `_`, dan `-`.
3. Pilih jenisnya:
   - **Local command** menjalankan program di komputer ini. Isi programnya di **Perintah**, dan tulis setiap argumen di barisnya sendiri.
   - **Remote URL** terhubung ke server di jaringan. Alamatnya sering berakhiran `/mcp`.
4. Tulis satu kalimat tentang apa yang ditawarkan server itu. Ini membantu pi menemukan alatnya.
5. Simpan.

Sesi baru langsung memiliki alat tersebut. Di sesi yang sudah terbuka, kirim `/reload`: pi dimulai ulang untuk sesi ini, dengan model dan Tingkat berpikir yang sama.

Jika sesi berjalan di [Mesin lain](machines.md) dengan pi-web beta.48 atau yang lebih lama, `/reload` dikirim ke model sebagai pesan biasa. Perbarui pi-web di sana terlebih dahulu.

Untuk kunci, pakai `${NAME}` untuk membaca variabel lingkungan, agar kunci tidak tersimpan di file. Kunci yang Anda ketik disimpan, dan setelahnya ditampilkan sebagai `********`.

Server ini tersedia di setiap proyek. Server disimpan di `~/.pi/agent/mcp.json`, yaitu file milik pi sendiri; Anda juga bisa mengeditnya secara manual. Server yang memerlukan login dimasuki lewat pi, di terminal: lihat [halaman pi tentang MCP](https://pi.dev/docs/latest/mcp).

Server di `.pi/mcp.json` milik proyek tidak ditampilkan di sini.
