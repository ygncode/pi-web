# Memilih model dan menambahkan server MCP

pi-web memakai model dan login yang Anda miliki di pi. pi-web tidak punya akun atau kunci sendiri.

## Login ke penyedia

Login dengan pi di terminal:

```bash
pi
```

Ketik `/login` di sana dan pilih penyedia. Modelnya kemudian muncul di pi-web. Jika tidak muncul, muat ulang daftarnya dengan tombol di bagian atas menu model. pi punya [daftar penyedia](https://pi.dev/docs/latest/providers), dan menjelaskan cara memakai [model di komputer Anda sendiri](https://pi.dev/docs/latest/models).

## Memilih model untuk sesi baru

**Pengaturan → Model default** menentukan model dan tingkat berpikir yang dipakai sesi baru saat dimulai. Ini mengubah pengaturan pi sendiri, jadi berlaku juga di terminal.

Untuk mengganti model di satu sesi saja, klik namanya di bawah kotak pesan. [Selengkapnya tentang hal itu](chat.md#switch-the-model-or-the-thinking-level)

Anda bisa memilih model tersendiri untuk [nama sesi](sessions.md#names) dan untuk [menjelaskan diff](review-changes.md#ask-for-an-explanation).

## Menambahkan server MCP

Server [MCP](https://modelcontextprotocol.io) memberi pi lebih banyak alat, misalnya untuk kalender, database, atau pelacak isu.

Fitur ini memerlukan pi 0.99 atau yang lebih baru.

1. Buka **Pengaturan → Server MCP** dan pilih **Tambah server**.
2. Beri nama yang terdiri dari huruf, angka, `_`, dan `-`.
3. Pilih jenisnya:
   - **Local command** menjalankan program di komputer ini. Isi programnya di **Perintah**, dan tulis setiap argumen di barisnya sendiri.
   - **Remote URL** terhubung ke server di jaringan. Alamatnya sering berakhiran `/mcp`.
4. Tulis satu kalimat tentang apa yang disediakan server itu. Ini membantu pi menemukan alatnya.
5. Simpan.

Sesi baru langsung memiliki alat tersebut. Di sesi yang sudah terbuka, kirim `/reload`: pi dimulai ulang untuk sesi ini, dengan model dan tingkat berpikir yang sama.

Jika sesi berjalan di [mesin lain](machines.md) dengan pi-web beta.48 atau yang lebih lama, `/reload` terkirim ke model sebagai pesan biasa. Perbarui dulu pi-web di mesin itu.

Untuk kunci, gunakan `${NAME}` agar nilainya dibaca dari variabel lingkungan, sehingga kunci tidak tersimpan di dalam file. Kunci yang Anda ketik langsung akan disimpan, dan setelah itu ditampilkan sebagai `********`.

Server-server ini tersedia di semua proyek. Semuanya disimpan di `~/.pi/agent/mcp.json`, yaitu file milik pi sendiri; Anda juga bisa mengeditnya secara manual. Untuk server yang memerlukan login, lakukan login dengan pi di terminal: lihat [halaman pi tentang MCP](https://pi.dev/docs/latest/mcp).

Server di `.pi/mcp.json` milik proyek tidak ditampilkan di sini.
