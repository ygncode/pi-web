# Cari dan urus sesi pi anda

pi-web menyenaraikan setiap sesi yang disimpan oleh pi pada komputer anda, termasuk sesi dari terminal. Sesi dikumpulkan mengikut projek, iaitu folder tempat sesi itu dimulakan.

## Cari sesi

- **Projek** dalam bar sisi menunjukkan setiap projek bersama sesi terkininya.
- **Sesi** menyenaraikan sesi bagi satu projek mengikut tarikh, dengan medan carian.
- **`⌘K` atau `Ctrl+K`** membuka carian dari mana-mana bahagian halaman.

Jika bar sisi sempit, hanya tab yang dibuka menunjukkan namanya. Tab lain menunjukkan ikon.

Carian meliputi nama, projek, model dan ID sesi. Carian tidak meliputi kandungan mesej.

Kucing yang bergerak di sebelah sesi bermaksud pi sedang bekerja di situ. Apabila pi selesai, satu tanda kekal di situ sehingga anda membuka sesi itu.

## Mulakan sesi

- **Dalam projek semasa anda:** **Baharu** di bahagian atas, atau `⌘T` / `Ctrl+T`. Sesi baharu menggunakan model sesi yang sedang dibuka. Sesetengah pelayar mengkhaskan `⌘T` untuk tab baharu.
- **Dalam projek lain:** pilih **Baharu** dalam menu di sebelah projek itu pada bar sisi.
- **Dalam folder baharu:** buka **Urus Projek**, masukkan laluan di bawah **Daftar folder** dan pilih **Tambah**. Folder itu kini ada dalam bar sisi, dan anda boleh memulakan sesi di sana.
- **Biar pi yang lakukan:** sesi boleh memulakan sesi lain dan menyerahkan kerja kepadanya. [Satu sesi mengurus yang lain](manage-sessions.md)

## Pilih projek yang dipaparkan

Buka **Urus Projek** (`⌘P` / `Ctrl+P`), hidupkan penapis dan tandakan projek yang anda mahu. Projek yang disembunyikan tidak dipadamkan.

## Nama

Sesi menamakan dirinya sendiri. Secara lalai, pi-web mengambil perkataan penting daripada mesej anda. Cara ini tidak memerlukan AI dan tidak melibatkan sebarang kos. Di bawah **Tetapan → Tajuk Sesi**, anda boleh memilih model untuk nama yang lebih baik, menamakan setiap sesi sekali sahaja, atau mematikan ciri ini.

Jika model digunakan, pi-web bertanya kepadanya sekali untuk **setiap mesej** yang anda hantar, dan setiap kali itu sedikit token digunakan. Pilih **Sekali setiap sesi** untuk bertanya sekali sahaja, serta model yang kecil dan pantas. Jika model gagal atau mengambil masa lebih daripada 25 saat, sesi itu mendapat nama ringkas.

Nama yang anda beri sendiri tidak akan diganti: gunakan **Namakan semula** dalam menu di sebelah sesi.

## Bergerak dalam sesi yang panjang

Sesi yang panjang dibuka dengan mesej terbaharunya. Mesej terdahulu dan rangka menyusul sejurus kemudian. Sementara itu, jumlah di atas sembang menunjukkan **…** dan tab **Rangka** memaparkan **Memuatkan…**.

Tab **Rangka** dalam bar sisi menunjukkan seluruh perbualan, termasuk langkah-langkah ejen dan semua cabang. Klik satu baris untuk pergi ke situ.

![Rangka sesi: mesej dan panggilan alat dalam bentuk pepohon, dengan penapis di atas](../assets/media/outline-dark.webp)

Penapis boleh menunjukkan mesej anda sendiri sahaja, atau hanya yang telah anda labelkan. Untuk melabelkan mesej, gunakan butang tag yang muncul apabila anda menghalakan penuding pada mesej itu.

Butang pautan di sebelahnya menyalin pautan yang menuju tepat ke mesej itu. Jika anda membuka pautan ke mesej yang lebih lama, sembang kekal di situ apabila jawapan baharu tiba. Untuk mengikuti mesej baharu semula, tatal ke mesej terbaharu, klik anak panah di bahagian bawah, atau hantar mesej.

## Cuba arah lain

- **Fork** membuat sesi baharu yang berakhir pada mesej yang anda pilih. Gunakannya untuk mencuba idea kedua dari titik permulaan yang sama.
- **Klon** menyalin sesi seperti yang anda lihat. Cabang lain dalam rangka tidak disalin.

Kedua-duanya ada dalam menu sesi (**⋯**), dan sesi asal kekal tidak berubah.

## Arkibkan atau padam

Menu di sebelah sesi atau projek mempunyai kedua-duanya:

- **Arkibkan** mengalihkannya supaya tidak mengganggu pandangan. Ia disimpan dalam bahagian **Arkib** di bawah bar sisi, dan anda boleh memulihkannya.
- **Padam** membuang fail untuk selama-lamanya.

## Muat turun sesi

Butang **JSONL** di bahagian atas sesi memuat turun fail sesi seperti yang ditulis oleh pi: satu objek JSON pada setiap baris. Fail pada komputer anda terletak di `~/.pi/agent/sessions`.

Sesi boleh mengandungi kandungan fail, output perintah dan rahsia yang muncul di dalamnya, termasuk output [perintah `!!`](chat.md#run-a-command-yourself). Semak dahulu sebelum anda berkongsi fail itu.

## Lihat token dan kos

**Penggunaan Model** dalam menu sesi menunjukkan token dan kos sesi itu bagi setiap model. Angka ini datang daripada apa yang direkodkan oleh pi.
