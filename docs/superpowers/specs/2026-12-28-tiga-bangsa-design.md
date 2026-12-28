# Rancangan: Perang Tiga Bangsa (rasa RF Online, bergiliran)

Tanggal: 2026-12-28. Status: Tahap 1 disetujui 2026-12-28.

Tanda **[usul]** berarti usul perancang. Usul Tahap 1 sudah ikut disetujui, dan angkanya masih boleh disesuaikan setelah dicoba.

## 1. Tujuan dan alasan

Game ninja sudah terlalu banyak. Shinobi Legacy diubah menjadi game tiga bangsa yang terinspirasi RF Online, dengan cara main bergiliran yang sudah ada.

Satu kalimat: **pilih bangsamu, lawan dua bangsa lain, giliran demi giliran.**

Yang sudah diputuskan pemilik:
- Ada tiga bangsa sebagai faksi: robot, dwarf, dan bangsa sihir ala Cora.
- Cara main tetap seperti sekarang.
- Gambar baru dibuat pelan-pelan, jadi game harus tetap bisa dimainkan tanpa menunggu gambar.

Berhasil jika:
- Pemain baru langsung tahu ini game tiga bangsa, bukan game ninja.
- Dua pemain dari bangsa berbeda merasakan pertarungan yang berbeda.
- Pemain lama tidak kehilangan progres.

Gagal jika:
- Bangsa hanya beda warna dan nama.
- Nama, gambar, atau kode milik RF Online masuk ke repo.
- Game tidak lagi jalan dengan klik dua kali `index.html`.

## 2. RF Online menjadi game bergiliran

| Ciri RF | Versi bergiliran | Tahap |
|---|---|---|
| Tiga bangsa | Pilihan bangsa saat membuat karakter | 1 |
| Tipe tempur (melee, ranger, magic) | Pilihan tipe setelah bangsa, bisa diganti dengan gold | 1 |
| Senjata khas tiap bangsa (meriam, robot, makhluk panggilan) | Satu jurus pusaka per bangsa, sekali per misi | 1 |
| Perang antarbangsa | Duel arena melawan dua bangsa lain, dikendalikan komputer | 1 |
| Job lanjutan | 6 job, dua cabang per tipe, terbuka setelah lulus Ujian Kenaikan Pangkat | 1b |
| Penampilan khas bangsa | Lapisan gambar per bangsa | 2 |
| Perang tambang | Perang berkala melawan dua bangsa komputer, menang mendapat bonus | 3 |
| Zirah khas bangsa | Baju khusus per bangsa, satu per satu | 4 |
| Tipe Specialist (perakit), kelas lewat kostum, loot box, perang ratusan pemain, pasar antarpemain | Tidak dibuat: tidak cocok atau butuh server | - |

Job lanjutan (Tahap 1b): Petarung menjadi Pendobrak atau Perisai, Penembak menjadi Juru Bidik atau Pengintai, Pemusat menjadi Penyihir Perang atau Tabib Cahaya.

Dokumen ini merinci **Tahap 1** saja. Tahap 1b sampai 4 adalah arah, dan masing-masing mendapat rancangan sendiri.

## 3. Cara yang dipertimbangkan

| Cara | Kelebihan | Kekurangan |
|---|---|---|
| **A. Pose sama, ciri bangsa ditambah** (disarankan) | 4 sampai 6 gambar baru, semua baju dan senjata tetap terlihat | Robot masih seukuran manusia |
| B. Set gambar lengkap per bangsa | Paling mirip rasa RF | Sekitar 30 gambar |
| C. Satu gambar utuh per bangsa | Bentuk tubuh bebas | Baju, rambut, dan kulit tidak bisa dipilih |

**[usul]** Mulai dari A, lalu naik ke B bertahap di Tahap 4. Ini mengikuti keputusan bahwa gambar dibuat pelan-pelan.

## 4. Tahap 1: isi

### 4.1 Bangsa **[usul: nama dan angka]**

| id | Nama | Sosok | Bonus tetap | Jurus pusaka |
|---|---|---|---|---|
| `mekara` | Mekara | Manusia mesin, percaya pada baja | +30 HP | Meriam Baja |
| `durgan` | Durgan | Bangsa cebol, ahli tambang dan mesin | +3 daya serangan | Zirah Raksasa |
| `elyra` | Elyra | Bangsa tinggi bertelinga runcing, pemuja cahaya | +15 energi | Roh Fajar |

- Semua bangsa bisa memakai kelima elemen, semua item, dan semua misi.
- Bangsa tidak bisa diganti setelah dipilih.
- Data bangsa berada di satu daftar `races` di `engine.js`. Bonusnya masuk lewat `getBonus`. Bonus daya serangan ditambahkan ke daftar angka di Profil, karena sekarang belum tampil di sana.

### 4.2 Tipe tempur **[usul: nama, angka, dan boleh diganti]**

Pemilik game mengusulkan tipe melee, ranger, dan magic seperti di RF.

| id | Nama | Kelebihan | Mekara | Durgan | Elyra |
|---|---|---|---|---|---|
| `petarung` | Petarung (melee) | +6 HP per level, damage Pukulan Beruntun +25% | ya | ya | ya |
| `penembak` | Penembak (ranger) | +3 kelincahan, +6% peluang kritis | ya | ya | ya |
| `pemusat` | Pemusat (magic) | +15 energi, damage jurus elemen dan gulungan +15% | tidak | ya | ya |

- Mekara tidak punya sihir, jadi bonus HP bangsanya lebih besar. Elemen untuk Mekara dijelaskan sebagai modul senjata.
- Tipe bisa diganti di layar Markas seharga 150 gold. Bangsa tetap terkunci.
- Batas peluang kritis 50% yang sudah ada tetap berlaku.
- Tipe tidak membatasi senjata atau item. Gambar senjata jarak jauh menyusul di Tahap 2.

### 4.3 Jurus pusaka

Aturan umum:
- Bisa dipakai sejak level 1, **sekali per misi**. Misi dengan beberapa lawan tetap hanya memberi satu kali.
- Tidak memakai energi, tetapi memakai giliran. Lawan tetap membalas.
- Tetap bisa dipakai saat status "Jurus terkunci".
- Boleh dipakai di semua pertarungan, termasuk arena, ujian, dan bos.

| Jurus | Efek (L = level pemain) |
|---|---|
| Meriam Baja | Menembak otomatis 3 giliran, termasuk giliran dipakai: 15 + 4L damage per tembakan |
| Zirah Raksasa | Damage serangan lawan dikurangi 50% selama 3 giliran, termasuk giliran dipakai |
| Roh Fajar | Satu serangan 55 + 10L damage |

Rincian:
- Damage Meriam Baja dan Roh Fajar tetap: tidak ditambah daya serangan, tidak acak, dan tidak bisa kritis.
- Meriam mengikuti aturan teman dan pendamping: tidak menembak lawan yang tertidur, dan tembakan itu hangus.
- Roh Fajar membangunkan lawan yang tertidur, seperti serangan biasa.
- Pengurangan Zirah Raksasa dikalikan dengan pengurangan dari Bertahan. Luka bakar, luka berdarah, dan serangan pembuka tidak dikurangi.
- Sisa giliran Meriam dan Zirah terbawa ke lawan berikutnya dalam misi yang sama.
- Pertarungan yang tersimpan sebelum pembaruan tetap bisa dilanjutkan, dengan jurus pusaka yang belum terpakai.

Tombolnya ditambahkan di layar pertarungan. Tulisannya menunjukkan siap, sedang aktif (sisa giliran), atau sudah dipakai. Animasi memakai efek yang sudah ada di `battle-fx.js`.

### 4.4 Alur pemain

```
Pemain baru:  Bangsa dan Tipe (1/3) -> Penampilan (2/3) -> Elemen (3/3) -> Kota
Pemain lama:  Bangsa dan Tipe (sekali) -> lanjut ke tempat terakhir
```

```
+--------------------------------------------------+
|  Pilih Bangsamu                                  |
|  [ Mekara ]      [ Durgan ]      [ Elyra ]       |
|   karakter        karakter        karakter       |
|   +30 HP          +3 serangan     +15 energi     |
|                                                  |
|  Tipe: [ Petarung ]  [ Penembak ]                |
|                                                  |
|  Meriam Baja: menembak otomatis 3 giliran        |
|  Bangsa tidak dapat diganti.      [ Lanjut ]     |
+--------------------------------------------------+
```

- Di HP lebar 390px, kartu disusun ke bawah.
- Draf pembuatan karakter ikut menyimpan bangsa. Draf lama tanpa bangsa kembali ke langkah 1. Draf tanpa nama tidak lagi dibuang, karena bangsa dipilih sebelum nama.
- Nama bangsa dan tipe tampil di panel samping dan di profil.

### 4.5 Tampilan sementara tanpa gambar baru

- **Durgan:** badan kekar dan 9 baju bergaya dwarf sendiri. Tinggi 66%: kepala tetap ukuran penuh, badan dan kaki dipendekkan bersama baju dan senjata.
- **Mekara:** badan robot utuh, tanpa rambut dan tanpa baju bawaan. Baju yang dibeli tetap terpasang di atasnya.
- **Wujud (keputusan pemilik 2026-12-28):** hanya Elyra yang bisa pria atau wanita. Mekara dan Durgan satu wujud.
- **Elyra** punya badan pria dan wanita, masing-masing dengan 9 baju dan telinga runcing yang digambar di atas rambut.
- **Elyra:** memakai gambar karakter yang sekarang apa adanya, dengan warna kulit alami. Ini badan resmi Elyra; di Tahap 2 hanya ditambah telinga runcing. (Keputusan pemilik 2026-12-28.)
- Mekara tidak punya pilihan penampilan. Durgan dan Elyra bisa memilih rambut, warna kulit, dan pakaian awal; janggut Durgan mengikuti warna rambut.

### 4.6 Duel antarbangsa

- Dua duel yang ada (`a1`, `a2`) kini melawan dua bangsa selain bangsa pemain, satu bangsa per duel. Level, HP, serangan, dan hadiahnya tidak berubah.
- Lawan arena belum memakai jurus pusaka di Tahap 1, supaya kesulitannya tidak berubah.
- Lawan arena digambar dengan penyusun karakter yang sama seperti pemain, menghadap ke arah pemain, sesuai bangsanya.
- Lawan misi dan bos tetap memakai gambar sekarang.

### 4.7 Teks dan dunia **[usul: nama]**

| Sekarang | Menjadi |
|---|---|
| Shinobi Legacy (judul tampilan) | Crystal Brigade, subjudul Perang Tiga Bangsa |
| Ninja | Prajurit |
| Chakra | Energi |
| Desa Kazehara | Kota Kazehara (nama "Markas" sudah dipakai gedung di peta) |
| Tanda 忍 dan "The Way of the Wind" di semua layar | Lambang netral tanpa huruf Jepang |

- Nama jurus elemen, bos, dan item yang tidak menyebut ninja tetap dipakai. "Kunai Kabut" diganti menjadi "Belati Kabut".
- Uyo, kebun, dan minigame tetap ada. Hanya kata desa, ninja, dan chakra di dalamnya yang diganti.
- Judul tab browser dan tulisan "GILIRAN NINJA" di animasi pertarungan ikut diganti.
- Peta diganti menjadi satu kota tambang netral di planet lain untuk semua bangsa. Petanya diam dengan suasana hidup (asap, lampu, kristal, pesawat), dan letak 11 gedung tetap. Peta lama dipakai sampai gambarnya ada.
- Karakter yang berjalan di peta dan kota per bangsa menyusul di tahap lain.
- Gambar lawan bergaya ninja tetap dipakai sampai ada penggantinya.
- Nama repo menjadi `Crystal-Brigade`. Yang **tidak** diganti: kunci simpanan `shinobi-legacy-v01`, serta semua id item, senjata, bos, misi, dan tipe lawan.

## 5. Batasan

- Semua aturan di `rules.md` berlaku. Yang paling penting: tanpa framework, jalan dari `file://`, aturan game hanya di `engine.js`, `?v=` dinaikkan, dan rapi di lebar 390px.
- `migrate` memberi nilai kosong pada bangsa atau tipe yang tidak ada, tidak dikenal, atau tidak cocok. Pemain tanpa bangsa atau tipe tidak mendapat bonus dan diarahkan ke layar pilih bangsa.
- RF Online hanya acuan ide. Kode sumber, gambar, nama, dan datanya tidak dipakai dan tidak disimpan di repo.
- Dikerjakan lokal dulu, di branch `tiga-bangsa` yang dibuat dari `animasi-tarung`, supaya v0.8 (karakter dari lapisan gambar) ikut.

## 6. Pemeriksaan

Tes baru di `test.js`:
- Bonus tiap bangsa, dan tanpa bonus untuk simpanan lama.
- `migrate` mempertahankan progres lama dan membuang bangsa yang tidak dikenal.
- Bonus tiap tipe, Mekara tidak bisa menjadi Pemusat, dan ganti tipe memotong gold.
- Tiap jurus pusaka: angka efek, lama efek, dan hanya sekali per misi, termasuk saat lawan berganti.
- Lawan duel tidak pernah dari bangsa pemain.

Dicoba di browser: pemain baru untuk tiga bangsa, pemain lama, satu duel per bangsa, di desktop dan lebar 390px, dengan console tanpa error.

## 7. Diserahkan ke pembuat

Susunan kode, letak tombol jurus pusaka, warna aksen tiap bangsa, kalimat deskripsi, nama lawan duel, dan pilihan efek animasi yang sudah ada.

## 8. Tahap 1b: job lanjutan

Terbuka setelah lulus Ujian Kenaikan Pangkat, dipilih di Markas. Pilihan pertama gratis, ganti job 150 gold. Ganti tipe menghapus job. Angkanya masih boleh disesuaikan.

| Tipe | Job | Kelebihan tetap | Jurus job |
|---|---|---|---|
| Petarung | Pendobrak | +8 daya serangan | Palu Runtuh (berdarah) |
| Petarung | Perisai | +40 HP, damage serangan lawan -10% | Dinding Baja (bertahan) |
| Penembak | Juru Bidik | +8% kritis | Tembakan Inti (peluang lumpuh) |
| Penembak | Pengintai | +8% menghindar | Langkah Senyap (menghindar) |
| Pemusat | Penyihir Perang | semua jurus +10% lagi | Badai Hampa (membakar) |
| Pemusat | Tabib Cahaya | pulih 2,5% HP tiap giliran | Cahaya Penyembuh (memulihkan) |

Mekara tidak punya Pemusat, jadi hanya bisa memilih empat job pertama.

## 9. Tempat terbuka berdasarkan level

Keputusan pemilik 2026-12-28: tempat di peta terbuka karena level, bukan gold, supaya game tidak menjadi bayar-untuk-menang.

| Level | Tempat |
|---|---|
| 1 | Ruang Misi, Akademi, Toko, Markas |
| 2 | Kuil Bakat, Perguruan |
| 3 | Pondok Perburuan, Tempat Latihan |
| 4 | Kebun, Pusat Pendamping |
| 5 | Arena |

Latihan daya yang dibeli dengan gold juga dibatasi +3 per level.

## 10. Arah: game online dengan penjualan diamond

Keputusan pemilik 2026-12-28: game harus online. Aturan "jalan tanpa internet" di `rules.md` perlu diganti atas persetujuan kedua pengembang. Rancangan servernya belum dibuat.

- Diamond hanya bisa dibeli dengan rupiah dan hanya untuk tampilan: kostum, penampilan, dan nama. Gold tidak dijual, karena gold membeli kekuatan.
- Aturan pesanan ada di `engine.js` tanpa kode tampilan, jadi bisa dijalankan server: `createOrder`, `payOrder`, `cancelOrder`.
- `payOrder` menolak nominal yang salah dan hanya mengisi diamond sekali per pesanan.
- `salesOpen` tetap `false` sampai akun, simpanan pemain, dan `payOrder` berjalan di server.

## 11. Tahap 3: Perang Tambang

Sekali sehari di layar Arena (level 5). Tiga bangsa berebut satu tambang kristal.

- Dua bangsa lawan mulai dengan 40-55 poin, bangsa pemain mulai dari 0.
- Pemain punya 5 serangan per hari dan memilih bangsa yang diserang. Menang: +20 untuk bangsa pemain, -10 untuk lawan. Kalah atau kabur: +10 untuk lawan.
- Lawan mengikuti level pemain. Satu lawan satu, tanpa teman.
- Setelah 5 serangan, hasil diambil. Poin tertinggi menang: gold, dan gold dari semua pertarungan +20% selama 24 jam. Kalah tetap mendapat sepertiga hadiah gold.
- Bonusnya hanya gold, bukan kekuatan.
- Kekuatan lawan: HP 200 + 105 per level, serangan 26 + 4 per level. Serangan khusus Mekara memberi luka, bukan lumpuh, karena lumpuh membuat beberapa build Elyra hampir selalu kalah.

## 12. Tahap 4: zirah khas bangsa

Satu zirah per bangsa, level 9, 650 gold, hanya bisa dibeli bangsanya sendiri. Tidak dijual dengan diamond dan tidak menjadi kostum.

| Bangsa | Zirah | Serangan | HP | Energi |
|---|---|---|---|---|
| Mekara | Rangka Benteng Mekara | 6 | 100 | 0 |
| Durgan | Zirah Tungku Durgan | 9 | 82 | 0 |
| Elyra | Zirah Cahaya Elyra | 7 | 80 | 20 |

Gambarnya sementara memakai Zirah Aurora yang diwarnai. Prompt gambar aslinya ada di `prompt-gambar.html`.
