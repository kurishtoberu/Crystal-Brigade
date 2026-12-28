# Rancangan: Cerita "Jantung Kristal"

Disetujui pemilik 2026-12-28: satu cerita, dialog berbeda tiap bangsa, setiap level punya cerita, dan ada kalimat singkat sebelum bertempur. Kota Kazehara menjadi **Astera**.

## Inti cerita
Tiga bangsa hidup dari Jantung Kristal di bawah kota netral Astera. Kristal itu retak dan ketiganya saling menuduh. Pemain masuk Crystal Brigade, pasukan campuran bersama Sena (Elyra), Toma (Durgan), dan Rui (Mekara). Pelakunya Penyihir Hampa, yang mencuri kristal dan memakai topeng tiga bangsa supaya mereka berperang.

| Bab | Level | Isi |
|---|---|---|
| 1. Retakan Pertama | 1-2 | Roh dan penjaga kuil mengamuk |
| 2. Jejak Penyelundup | 3-4 | Kristal dicuri lewat tambang |
| 3. Saling Tuduh | 5-6 | Bangsa pemain dituduh |
| 4. Gunung Terbakar | 7-8 | Penjaga lama ternyata melindungi kristal |
| 5. Jantung Kristal | 9-10 | Dalang terungkap |

## Aturan
- 20 misi, dua per level. Terbuka berurutan: misi yang sudah selesai boleh diulang, dan satu misi berikutnya terbuka bila levelnya cukup.
- EXP dua misi di satu level cukup untuk naik ke level berikutnya.
- Kemenangan pertama memberi gold dua kali lipat dan satu ramuan. Ulangan memberi hadiah biasa.
- Id misi lama (`m1`-`m5`) tetap. Misi yang sudah selesai di simpanan lama tetap tercatat.
- Percakapan tampil sebelum dan sesudah kemenangan pertama, bisa dilewati, dan bisa dibaca ulang dari Ruang Misi.
- Setiap lawan mengucapkan satu kalimat sebelum diserang pertama kali.
- Teks cerita ada di `js/story.js`, angka misi di `js/engine.js`.
- Musuh baru memakai gambar lama sampai gambarnya tersedia.

## Pendekatan
A, satu cerita dengan dialog per bangsa (dipilih). B, tiga cerita terpisah: tiga kali isi. C, hanya angka: tidak ada cerita.

## Tambahan: elemen dan jurus tiap level
Diminta pemilik 2026-12-28.
- Masalah lama: bara (8) dan pemulihan Air (24) tetap, jadi Api dan Air tertinggal di level tinggi. Elemen lawan tidak berpengaruh.
- Roda elemen: Air > Api > Angin > Tanah > Petir > Air. Unggul +25%, lemah -15%, hanya pada jurus elemen. Pukulan biasa dan jurus tipe tidak terpengaruh.
- Bara 6 + 2 per level, pemulihan 20 + 4 per level.
- Tiap naik level ada satu jurus gratis: jurus tipe di level 2, 5, 7, 9; jurus elemen bawaan di level 3; jurus elemen baru di level 4, 6, 8, 10.
- Slot jurus tambahan naik dari 3 menjadi 4. Ganti tipe menukar jurus tipenya.
