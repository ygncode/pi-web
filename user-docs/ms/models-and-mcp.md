# Pilih model dan tambah pelayan MCP

pi-web menggunakan model dan kelayakan log masuk yang anda ada dalam pi. Ia tidak mempunyai akaun atau kuncinya sendiri.

## Log masuk ke pembekal

Log masuk dengan pi dalam terminal:

```bash
pi
```

Taip `/login` di situ dan pilih pembekal. Model tersebut kemudian akan muncul dalam pi-web. Jika tidak, muat semula senarai itu dengan butang di bahagian atas menu model. pi mempunyai [senarai pembekal](https://pi.dev/docs/latest/providers), dan menerangkan cara menggunakan [model pada komputer anda sendiri](https://pi.dev/docs/latest/models).

## Pilih model untuk sesi baharu

**Tetapan → Model lalai** menetapkan model dan tahap pemikiran yang digunakan apabila sesi baharu bermula. Ia mengubah tetapan pi sendiri, jadi ia juga terpakai dalam terminal.

Untuk menukar model dalam satu sesi, klik namanya di bawah kotak mesej. [Maklumat lanjut](chat.md#switch-the-model-or-the-thinking-level)

## Tambah pelayan MCP

Pelayan [MCP](https://modelcontextprotocol.io) memberikan pi lebih banyak alatan, contohnya untuk kalendar, pangkalan data atau penjejak isu.

Ini memerlukan pi 0.99 atau lebih baharu.

1. Buka **Tetapan → Pelayan MCP** dan pilih **Tambah pelayan**.
2. Berikan nama yang terdiri daripada huruf, digit, `_` dan `-`.
3. Pilih jenis:
   - **Local command** memulakan program pada komputer ini. Letakkan program di bawah **Arahan**, dan setiap argumen pada barisnya sendiri.
   - **Remote URL** menyambung ke pelayan pada rangkaian. Alamatnya selalunya berakhir dengan `/mcp`.
4. Tulis satu ayat tentang apa yang ditawarkan oleh pelayan tersebut. Ini membantu pi mencari alatan yang sesuai.
5. Simpan.

Sesi baharu terus mempunyai alatan tersebut. Dalam sesi yang sudah dibuka, hantar `/reload`: pi akan bermula semula untuk sesi ini, dengan model dan tahap pemikiran yang sama.

Jika sesi berjalan pada [mesin lain](machines.md) dengan pi-web beta.48 atau lebih lama, `/reload` akan dihantar kepada model sebagai mesej biasa. Kemas kini pi-web di sana dahulu.

Untuk kunci, gunakan `${NAME}` untuk membaca pemboleh ubah persekitaran, supaya kunci tersebut tidak berada dalam fail. Kunci yang anda taip akan disimpan, dan dipaparkan sebagai `********` selepas itu.

Pelayan ini tersedia dalam setiap projek. Ia disimpan dalam `~/.pi/agent/mcp.json`, iaitu fail milik pi sendiri; anda juga boleh menyuntingnya secara manual. Pelayan yang memerlukan log masuk dilog masuk dengan pi dalam terminal: lihat [halaman pi tentang MCP](https://pi.dev/docs/latest/mcp).

Pelayan dalam `.pi/mcp.json` projek tidak dipaparkan di sini.
