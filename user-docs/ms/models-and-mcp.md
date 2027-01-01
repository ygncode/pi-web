# Pilih model dan tambah pelayan MCP

pi-web menggunakan model dan log masuk yang anda ada dalam pi. Ia tidak mempunyai akaun atau kunci sendiri.

## Log masuk ke penyedia

Log masuk dengan pi dalam terminal:

```bash
pi
```

Taip `/login` di sana dan pilih penyedia. Model-modelnya kemudian muncul dalam pi-web. Jika tidak, muat semula senarai dengan butang di bahagian atas menu model. pi mempunyai [senarai penyedia](https://pi.dev/docs/latest/providers), dan menerangkan cara menggunakan [model pada komputer anda sendiri](https://pi.dev/docs/latest/models).

## Pilih model untuk sesi baharu

**Tetapan → Model lalai** menetapkan model dan tahap pemikiran yang digunakan apabila sesi baharu dimulakan. Ia mengubah tetapan pi sendiri, jadi ia turut berkuat kuasa dalam terminal.

Untuk menukar model dalam satu sesi sahaja, klik namanya di bawah kotak mesej. [Lebih lanjut tentang hal ini](chat.md#switch-the-model-or-the-thinking-level)

Anda boleh memilih model tersendiri untuk [nama sesi](sessions.md#names) dan untuk [menerangkan diff](review-changes.md#ask-for-an-explanation).

## Tambah pelayan MCP

Pelayan [MCP](https://modelcontextprotocol.io) memberi pi lebih banyak alat, contohnya untuk kalendar, pangkalan data atau penjejak isu.

Ini memerlukan pi 0.99 atau lebih baharu.

1. Buka **Tetapan → Pelayan MCP** dan pilih **Tambah pelayan**.
2. Berikan nama yang terdiri daripada huruf, digit, `_` dan `-`.
3. Pilih jenisnya:
   - **Local command** memulakan program pada komputer ini. Masukkan program itu di bawah **Arahan**, dan setiap argumen pada baris yang berasingan.
   - **Remote URL** menyambung ke pelayan pada rangkaian. Alamatnya selalunya berakhir dengan `/mcp`.
4. Tulis satu ayat tentang apa yang ditawarkan oleh pelayan itu. Ayat ini membantu pi mencari alat yang berkenaan.
5. Simpan.

Sesi baharu terus mempunyai alat itu. Dalam sesi yang sudah terbuka, hantar `/reload`: pi bermula semula untuk sesi ini, dengan model dan tahap pemikiran yang sama.

Jika sesi itu berjalan pada [mesin lain](machines.md) dengan pi-web beta.48 atau lebih lama, `/reload` dihantar kepada model sebagai mesej biasa. Kemas kini pi-web di sana dahulu.

Untuk kunci, gunakan `${NAME}` untuk membaca pemboleh ubah persekitaran, supaya kunci itu tidak berada dalam fail. Kunci yang anda taip akan disimpan, dan selepas itu dipaparkan sebagai `********`.

Pelayan ini tersedia dalam setiap projek. Ia disimpan dalam `~/.pi/agent/mcp.json`, iaitu fail pi sendiri; anda juga boleh menyuntingnya secara manual. Bagi pelayan yang memerlukan log masuk, log masuk dilakukan dengan pi, dalam terminal: lihat [halaman pi tentang MCP](https://pi.dev/docs/latest/mcp).

Pelayan dalam `.pi/mcp.json` sesebuah projek tidak dipaparkan di sini.
