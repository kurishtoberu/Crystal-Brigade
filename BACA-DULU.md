# Crystal Brigade v0.9

Subjudul: Perang Tiga Bangsa. Nama lama: Shinobi Legacy. Nama repo dan kunci simpanan tidak ikut diganti.

Gabungan Shinobi Legacy v0.5 dan Fight Spirit Brigade. Klik dua kali `index.html` untuk bermain. Tidak butuh internet.

## Isi
- `engine.js`: aturan game (karakter, pertarungan, toko, kebun, latihan Uyo). Tanpa tampilan, jadi bisa dites.
- `app.js`: semua layar dan tombol.
- `mini.js`: 9 minigame dan mode berdua.
- `farm-art.js`: pemanggil gambar di `img/` (tanaman, pendamping, ikon latihan).
- `gear-art.js`, `appearance-art.js`, `element-art.js`: topi, sayap dan aksesori; penyusun karakter dari lapisan; lambang elemen.
- `img/latar-tempur.jpg`, `img/latar-kota.jpg`: latar pertarungan dan minigame, dari `art/latar-*-asli.jpeg`.
- `img/peta-kota.jpg`: peta kota, dari `art/peta-kota-asli.jpeg`. Letak tombolnya di `places`, letak asap, lampu, dan kristal di `mapLife` (keduanya di `app.js`).
- `art/`: gambar sumber dan `hapus-latar.py` untuk memotongnya. `buat-karakter.py` memotong badan, baju, rambut, dan senjata menjadi lapisan di `img/karakter/`; jalankan ulang bila gambarnya diganti.
- `battle-fx.js`, `sprite-art.js`: animasi pertarungan dan gambar karakter.
- `test.js`: tes aturan. Jalankan `node test.js`.

## Angka yang sering diubah (di `engine.js`)
- `crops`: bibit, harga, waktu tumbuh (detik).
- `ripeTime`, `raidTime`, `raidGap`: lama matang, lama serangan monyet, jeda antar serangan.
- `trainReward`: hadiah latihan. `uyoDamage`: bonus serangan Uyo.
- `missions`, `hunts`, `duels`, `exam`: lawan dan hadiah. `skill` adalah jurus lawan tiap 3 giliran, `next` adalah lawan berikutnya.
- `agility`, `foeAgility`: siapa yang menyerang dulu. `allies`: teman bayaran. `dailyPrizes`: hadiah harian.
- `bosses`: bos harian. `pattern` adalah urutan serangannya. `weapons`: senjata pandai besi.
- `shopGears`: perlengkapan toko, satu aktif per `gearSlots`. Senjata toko dan senjata tempa memakai slot yang sama.
- `hairstyles`, `hairColors`, `skinColors`: pilihan penampilan. `elementGuide`: teks panduan elemen.
- `nationIcons`, `pusakaIcons` di `app.js`: ikon layar pilih bangsa. Warna tiap bangsa di `.race-<id>` pada `style.css`.
- `races`, `types`, `typesFor`, `typePrice`: bangsa, tipe tempur, tipe yang boleh dipakai tiap bangsa, dan harga ganti tipe. `tone` mengganti warna kulit, `height` tinggi badan, `genders` wujud yang tersedia, `bare` badan utuh tanpa rambut.
- Baju baru butuh tiga gambar sumber: `art/baju-<nama>-asli.jpeg`, `art/wanita-baju-<nama>-asli.jpeg`, dan `art/durgan-baju-<nama>-asli.jpeg`.
- Jurus pusaka: angka damage dan lamanya ada di fungsi `act`, cari `pusaka`. `duelists`: nama lawan arena tiap bangsa.
- `sealSize`, `sealTries`: panjang segel dan jumlah percobaan di Tebak Segel.

## Versi asli
- `shinobi-v0.5-asli/`: berkas dari situs, tidak diubah. Hanya di komputer lokal, tidak ikut ke GitHub.
- `fight-spirit-brigade/`: game bertani sebelum digabung.

## Belum ada
Akun, server, dan simpanan online. Progres hanya ada di browser (`shinobi-legacy-v01`).
