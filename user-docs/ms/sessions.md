# Cari dan urus sesi pi anda

pi-web menyenaraikan setiap sesi yang disimpan oleh pi pada komputer anda, termasuk sesi dari terminal. Sesi dikumpulkan mengikut projek, iaitu folder tempat sesi itu dimulakan.

## Cari sesi

- **Projek** di bar sisi menunjukkan setiap projek berserta sesi terkininya.
- **Sesi** menyenaraikan sesi bagi satu projek mengikut tarikh, dengan medan carian.
- **`⌘K` atau `Ctrl+K`** mencari dari mana-mana sahaja pada halaman.

Carian melihat pada nama, projek, model dan ID sesi. Ia tidak mencari dalam mesej.

Kucing yang bergerak di sebelah sesi bermakna pi sedang bekerja di situ. Apabila ia selesai, satu tanda kekal sehingga anda membuka sesi itu.

## Mulakan sesi

- **Dalam projek yang anda sedang buka:** **Baharu** di bahagian atas, atau `⌘T` / `Ctrl+T`. Ia menggunakan model sesi yang sedang dibuka. Sesetengah pelayar mengekalkan `⌘T` untuk tab baharu.
- **Dalam projek lain:** pilih **Baharu** dalam menu di sebelah projek di bar sisi.
- **Dalam folder baharu:** buka **Urus Projek**, masukkan laluan di bawah **Daftar folder** dan pilih **Tambah**. Folder itu kini ada di bar sisi, dan anda boleh memulakan sesi di situ.
- **Biar pi buatkan:** sesuatu sesi boleh memulakan sesi lain dan memberi kerja kepadanya. [Satu sesi urus sesi lain](manage-sessions.md)

## Pilih projek yang anda mahu lihat

Buka **Urus Projek** (`⌘P` / `Ctrl+P`), hidupkan penapis dan tandakan projek yang anda mahu. Projek yang disembunyikan tidak dipadamkan.

## Nama

Sesi menamakan dirinya sendiri. Secara lalai, pi-web mengambil perkataan penting daripada mesej anda, yang tidak memerlukan AI dan tidak dikenakan kos. Di bawah **Tetapan → Tajuk Sesi**, anda boleh memilih model untuk nama yang lebih baik, menamakan setiap sesi sekali sahaja, atau mematikan ciri ini.

Nama yang anda berikan sendiri tidak akan diganti: gunakan **Namakan semula** dalam menu di sebelah sesi.

## Bergerak dalam sesi yang panjang

Tab **Rangka** menunjukkan seluruh perbualan, termasuk langkah-langkah ejen dan semua cabang. Klik satu baris untuk pergi ke situ.

![Rangka sesuatu sesi: mesej dan panggilan alat dalam bentuk pokok, dengan penapis di atas](../assets/media/outline-dark.webp)

Penapis menunjukkan mesej anda sahaja, atau hanya yang telah anda labelkan. Untuk melabelkan mesej, gunakan butang tag yang muncul apabila anda menghalakan penuding padanya.

Butang pautan di sebelahnya menyalin pautan terus ke mesej itu.

## Cuba arah lain

- **Fork** membuat sesi baharu yang berakhir pada mesej yang anda pilih. Gunakannya untuk mencuba idea kedua dari titik permulaan yang sama.
- **Klon** menyalin sesi seperti yang anda lihat. Cabang lain dalam rangka tidak disalin.

Kedua-duanya ada dalam menu sesi (**⋯**), dan sesi asal tidak diubah.

## Arkib atau padam

Menu di sebelah sesi atau projek mempunyai kedua-duanya:

- **Arkib** mengalihkannya supaya tidak mengganggu. Ia disimpan dalam bahagian **Arkib** di bahagian bawah bar sisi, dan anda boleh memulihkannya.
- **Padam** membuang fail itu buat selama-lamanya.

## Muat turun sesi

Butang **JSONL** di bahagian atas sesi memuat turun fail sesi seperti yang ditulis oleh pi: satu objek JSON bagi setiap baris. Fail pada komputer anda berada dalam `~/.pi/agent/sessions`.

Sesi boleh mengandungi kandungan fail, output perintah dan maklumat rahsia yang muncul di dalamnya. Semak dahulu sebelum anda berkongsinya.

## Lihat token dan kos

**Penggunaan Model** dalam menu sesi menunjukkan token dan kos sesi itu bagi setiap model. Angka tersebut diambil daripada apa yang direkodkan oleh pi.
