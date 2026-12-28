# Crystal Brigade v0.9

Subjudul: Perang Tiga Bangsa. Nama lama: Shinobi Legacy. Kunci simpanan `shinobi-legacy-v01` tidak diganti supaya progres lama tetap terbuka.

Klik dua kali `index.html` untuk bermain. Tidak butuh internet.

## Isi
- `index.html`: pembuka game. `test.js`: tes aturan dan sintaks, jalankan `node test.js`.
- `css/style.css`: semua gaya tampilan.
- `js/engine.js`: aturan game (karakter, pertarungan, toko, kebun, latihan Uyo). Tanpa tampilan, jadi bisa dites.
- `js/app.js`: semua layar dan tombol. `js/mini.js`: 9 minigame dan mode berdua.
- `js/story.js`: semua teks cerita dan ucapan lawan. Ubah kalimatnya di sini, tanpa menyentuh aturan game.
- `js/appearance-art.js`: penyusun karakter dari lapisan. `js/gear-art.js`: letak topi, punggung, dan aksesori (`spots`), gambarnya `img/karakter/perlengkapan-<id>.png`, atau `perlengkapan-<bangsa>-<id>.png` untuk wujud khas bangsa.
- `js/farm-art.js`: gambar kebun, pendamping, dan ikon latihan. `js/sprite-art.js`: gambar musuh. `js/battle-fx.js`: animasi pertarungan, gambarnya `img/efek/`, dipotong dari `art/efek/`.
- `img/`: gambar yang dipakai game.
  - `karakter/`: lapisan badan, baju, rambut, dan senjata. `musuh/`: musuh dan bos. `benda/`: Uyo, pendamping, tanaman, dan benda minigame.
  - Monster: `img/musuh/monster-<nama>.png`, nama lawannya didaftarkan di `names` pada `js/sprite-art.js`.
  - `latar/`: latar pertarungan, kota, dan peta. Letak tombol peta di `places`, letak asap, lampu, dan kristal di `mapLife` (keduanya di `js/app.js`). Latar pertarungan tiap misi: `battlePlaces` di `js/app.js`.
- `art/`: gambar sumber, dengan pembagian folder yang sama. Gambar baru ditaruh langsung di `art/`, lalu dirapikan setelah dipasang.
  - `alat/buat-karakter.py`: memotong gambar di `art/karakter/` dan `art/latar/` untuk `img/`. Jalankan dari folder utama bila gambarnya diganti. `alat/hapus-latar.py`: menghapus latar gambar dan memotong lembar berisi 3, 4, atau 6 benda.
  - Belum dipasang karena barangnya belum ada di game: `senjata-umum`, `senjata-langka`, topi umum di `topi-elyra-umum`, dan sayap ungu di `punggung-baru` di `art/karakter/`, `batu-hadiah` di `art/benda/`, Jamur Raksasa di `art/musuh/lembar-monster-3-asli.jpeg`, dan `bos-naga-tambang` di `art/musuh/`.
  - `acuan/`: contoh desain. `lama/`: gambar yang sudah tidak dipakai.
- `docs/`: rancangan, rencana, dan riset (`replica/`).

## Angka yang sering diubah (di `js/engine.js`)
- `crops`: bibit, harga, waktu tumbuh (detik).
- `ripeTime`, `raidTime`, `raidGap`: lama matang, lama serangan monyet, jeda antar serangan.
- `trainReward`: hadiah latihan. `uyoDamage`: bonus serangan Uyo.
- `missions`: 20 misi cerita, dua per level, terbuka berurutan (`missionOpen`). Misi baru juga butuh teks di `js/story.js`.
- `kits`: dua jurus utama tiap bangsa. `raceJurus`, `typeJurus`: jurus gratis tiap level. `effects`: efek jurus dan penyeimbang dayanya. `fx` pada jurus adalah nama gambar di `flying` pada `js/battle-fx.js`. Game tidak memakai elemen lagi; `migrate` menukar jurus elemen di simpanan lama. `burnTick`, `flowHeal`: bara dan pemulihan.
- `hunts`, `duels`, `exam`: lawan dan hadiah. `skill` adalah jurus lawan tiap 3 giliran, `next` adalah lawan berikutnya.
- `agility`, `foeAgility`: siapa yang menyerang dulu. `allies`: teman bayaran. `dailyPrizes`: hadiah harian.
- `bosses`: bos harian. `pattern` adalah urutan serangannya. `weapons`: senjata pandai besi.
- `shopGears`: perlengkapan toko, satu aktif per `gearSlots`. Senjata toko dan senjata tempa memakai slot yang sama.
- Senjata khas bangsa: barang dengan `race` dan slot `weapon` di `shopGears`. Cara menggenggamnya di `hold` pada `js/appearance-art.js`. Aksesori hanya ikon dan bonus, tidak digambar di karakter.
- `variants`: nama khas bangsa untuk barang yang sama. `not` pada barang: disembunyikan dari bangsa yang tidak cocok. Letak gambarnya di `spots` pada `js/gear-art.js`.
- `hairstyles`, `hairColors`, `skinColors`: pilihan penampilan.
- `nationIcons`, `pusakaIcons` di `js/app.js`: ikon layar pilih bangsa. Warna tiap bangsa di `.race-<id>` pada `css/style.css`.
- `appearancePrice`: harga ganti penampilan dalam diamond. Diamond hanya untuk tampilan.
- `diamondPacks`: isi dan harga paket (masih contoh). `salesOpen`: pembuka penjualan, biarkan `false` sampai `payOrder` dijalankan server. `costumePrice`, `renamePrice`: harga kostum dan ganti nama.
- Perang Tambang: `warAttacks` (serangan per hari), `warBonusRate`, `warHours`, dan kekuatan lawan di `warFoe`.
- Zirah bangsa: barang dengan `race` di `shopGears`. Gambarnya `baju-bangsa` (Elyra pria), `wanita-baju-bangsa`, `durgan-baju-bangsa`, dan `mekara-baju-bangsa` di `art/karakter/`.
- `placeLevel`: level pembuka tiap tempat di peta. `boostMax`: batas Latihan daya per level.
- `jobs`: job lanjutan setelah ujian, dua per tipe. Jurusnya di `jurus` dengan tanda `job`.
- `races`, `types`, `typesFor`, `typePrice`: bangsa, tipe tempur, tipe yang boleh dipakai tiap bangsa, dan harga ganti tipe. `tone` mengganti warna kulit, `height` tinggi badan, `genders` wujud yang tersedia, `bare` badan utuh tanpa rambut.
- Baju baru butuh empat gambar sumber: `art/karakter/baju-<nama>-asli.jpeg`, `art/karakter/wanita-baju-<nama>-asli.jpeg`, `art/karakter/durgan-baju-<nama>-asli.jpeg`, dan `art/karakter/mekara-baju-<nama>-asli.jpeg` (robot utuh, bukan lapisan).
- Jurus pusaka: angka damage dan lamanya ada di fungsi `act`, cari `pusaka`. `duelists`: nama lawan arena tiap bangsa.
- `sealSize`, `sealTries`: panjang segel dan jumlah percobaan di Tebak Segel.

## Belum ada
Akun, server, simpanan online, dan pembayaran. Rencananya ada di `docs/superpowers/specs/2026-12-28-server-online-design.md`. Progres hanya ada di browser (`shinobi-legacy-v01`).
