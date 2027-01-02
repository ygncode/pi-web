# Cari dan urus sesi pi anda

pi-web menyenaraikan setiap sesi yang telah disimpan oleh pi pada komputer anda, termasuk sesi dari terminal. Sesi dikumpulkan mengikut projek, iaitu folder tempat sesi itu dimulakan.

## Cari sesi

- **Projek** di bar sisi menunjukkan setiap projek dengan sesi terkininya.
- **Sesi** menyenaraikan sesi bagi satu projek mengikut tarikh, dengan medan carian.
- **`⌘K` atau `Ctrl+K`** mencari dalam semua projek yang tidak [disembunyikan](#choose-which-projects-you-see), dari mana-mana bahagian halaman. Sebelum anda menaip, ia menyenaraikan projek yang sedang dibuka. Sebelum beta.65, ia hanya mencari dalam projek yang dibuka jika anda tiada mesin lain.

Jika bar sisi sempit, hanya tab yang dibuka menunjukkan namanya. Tab lain menunjukkan ikon.

Carian melihat nama, projek, model dan ID sesi. Ia tidak mencari dalam mesej.

Kucing yang bergerak di sebelah sesi bermaksud pi sedang bekerja di situ. Apabila pi sudah selesai, satu tanda kekal di situ sehingga anda membuka sesi itu.

## Mulakan sesi

- **Dalam projek semasa:** **Baharu** di bahagian atas, atau `⌘T` / `Ctrl+T`. Ia menggunakan model sesi yang sedang dibuka. Sesetengah pelayar mengekalkan `⌘T` untuk tab baharu.
- **Dalam projek lain:** pilih **Baharu** dalam menu di sebelah projek itu di bar sisi.
- **Dalam folder baharu:** buka **Urus Projek**, masukkan laluan di bawah **Daftar folder** dan pilih **Tambah**. Folder itu kini ada di bar sisi, dan anda boleh memulakan sesi di situ.
- **Biar pi buatkan:** satu sesi boleh memulakan sesi lain dan menyerahkan kerja kepada sesi itu. [Satu sesi mengurus yang lain](manage-sessions.md)

## Pilih projek yang anda lihat

Untuk menyembunyikan satu projek, pilih **Sembunyikan** (mulai beta.65) dalam menu di sebelahnya. Tiada apa-apa yang dipadam, dan apa yang sedang berjalan di dalamnya akan diteruskan. Projek yang sedang anda gunakan kekal kelihatan sehingga anda membuka projek lain. Untuk melihatnya semula, pilih **Buat asal**, atau pilih **1 projek tersembunyi** di bawah senarai dan tandakan projek itu di situ.

Untuk memilih daripada banyak projek, buka **Urus Projek** (`⌘P` / `Ctrl+P`), hidupkan penapis dan tandakan projek yang anda mahu. Jika anda sendiri yang menghidupkan penapis, projek baharu kekal tersembunyi sehingga anda menandakannya. Jika **Sembunyikan** yang menghidupkannya, projek baharu tetap dipaparkan.

## Nama

Sesi menamakan dirinya sendiri. Secara lalai, pi-web mengambil perkataan penting daripada mesej anda, jadi AI tidak diperlukan dan tiada kos. Di bawah **Tetapan → Tajuk Sesi**, anda boleh memilih model untuk nama yang lebih baik, menamakan setiap sesi sekali sahaja, atau mematikan ciri ini.

Jika model digunakan, pi-web memintanya sekali untuk **setiap mesej** yang anda hantar, dan setiap kali itu menggunakan sedikit token. Pilih **Sekali setiap sesi** supaya ia diminta sekali sahaja, dan pilih model yang kecil serta pantas. Jika model itu gagal atau mengambil masa lebih daripada 25 saat, sesi itu mendapat nama ringkas.

Nama yang anda berikan sendiri tidak akan diganti: gunakan **Namakan semula** dalam menu di sebelah sesi.

## Bergerak dalam sesi yang panjang

Sesi yang panjang dibuka dengan mesej terbaharunya dahulu. Mesej terdahulu dan rangka menyusul sebentar kemudian. Sehingga itu, jumlah di atas sembang menunjukkan **…** dan tab **Rangka** memaparkan **Memuatkan…**.

Tab **Rangka** di bar sisi menunjukkan seluruh perbualan, termasuk langkah ejen dan semua cabang. Klik satu baris untuk pergi ke situ.

![Rangka sesi: mesej dan panggilan alat dalam bentuk pokok, dengan penapis di atas](../assets/media/outline-dark.webp)

Penapis boleh menunjukkan mesej anda sahaja, atau hanya yang telah anda labelkan. Untuk melabelkan mesej, gunakan butang tag yang muncul apabila anda menghalakan penuding ke mesej itu.

Butang pautan di sebelahnya menyalin pautan terus ke mesej tersebut. Jika anda membuka pautan ke mesej lama, sembang kekal di situ apabila jawapan baharu tiba. Untuk mengikuti mesej baharu semula, tatal ke mesej terbaharu, klik anak panah di bahagian bawah, atau hantar mesej.

## Cuba arah lain

- **Fork** membuat sesi baharu yang berakhir pada mesej yang anda pilih. Gunakannya untuk mencuba idea kedua dari titik permulaan yang sama.
- **Klon** menyalin sesi seperti yang anda lihat. Cabang lain dalam rangka tidak disalin.

Kedua-duanya ada dalam menu sesi (**⋯**), dan sesi asal tidak diubah.

## Arkibkan atau padam

Menu di sebelah sesi atau projek mempunyai kedua-duanya:

- **Arkibkan** mengalihkannya ke tepi. Ia disimpan dalam bahagian **Arkib** di bahagian bawah bar sisi, dan anda boleh memulihkannya.
- **Padam** membuang fail itu buat selama-lamanya.

## Muat turun sesi

Butang **JSONL** di bahagian atas sesi memuat turun fail sesi seperti yang ditulis oleh pi: satu objek JSON pada setiap baris. Fail pada komputer anda berada dalam `~/.pi/agent/sessions`.

Sesi boleh mengandungi kandungan fail, output perintah dan rahsia yang muncul di dalamnya, termasuk output [perintah `!!`](chat.md#run-a-command-yourself). Semak sesi itu sebelum anda berkongsinya.

## Lihat token dan kos

**Penggunaan Model** dalam menu sesi menunjukkan token dan kos sesi itu bagi setiap model. Angka tersebut datang daripada apa yang direkodkan oleh pi.

**Statistik penggunaan** dalam menu yang sama, mulai beta.65, menjumlahkan semua sesi pada komputer ini, termasuk yang diarkibkan: token, anggaran kos dan masa bekerja untuk 7, 30 atau 90 hari yang lalu atau sepanjang masa, berserta model, projek dan jam di sebaliknya. Kali pertama mengambil sedikit masa jika anda mempunyai banyak sesi.

- Kos ialah harga penggunaan model mengikut harga senarai API. Dengan langganan, anda tidak membayar jumlah ini.
- Masa bekerja ialah tempoh pi menjawab dan menjalankan alat. Masa sesi yang berjalan serentak dijumlahkan.
- Sesi yang dipadam tidak dikira.
- Jika [mesin lain](machines.md) telah ditambah, **Semua mesin** menjumlahkan semuanya dan menunjukkan setiap satu. Mesin yang dimatikan atau mempunyai pi-web versi lama akan dinamakan, dan tidak dimasukkan dalam jumlah.
- Mesin anda yang lain hanya menghantar angka dan nama model, tidak sesekali sesi atau projek.
