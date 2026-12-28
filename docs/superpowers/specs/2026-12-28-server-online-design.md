# Rancangan: Crystal Brigade online

Tanggal: 2026-12-28. Status: **ditunda**. Keputusan pemilik 2026-12-28: servernya nanti memakai VPS Contabo (Node.js dan PostgreSQL), dan sekarang fokus lokal. Bagian Supabase dan Neon di bawah tinggal catatan perbandingan.

## Tujuan
Pemain masuk dengan akun, karakternya tersimpan di server, dan bisa dimainkan dari perangkat mana pun. Gold, level, dan diamond tidak bisa diubah dari browser. Setelah itu diamond bisa dijual dengan rupiah.

Tidak termasuk: chat, clan, perang antarpemain, dan aplikasi HP.

## Pilihan database
Keduanya PostgreSQL. Data dari halaman resmi, dibaca 2026-12-28.

| | Supabase | Neon |
|---|---|---|
| Login | Ada | Ada (Managed Better Auth) |
| Fungsi server | Ada, 500 ribu panggilan per bulan (gratis) | Ada, 1 juta panggilan per bulan (gratis) |
| Database gratis | 500 MB | 1 GB |
| Pengguna aktif gratis | 50.000 per bulan | 60.000 per bulan |
| Kalau sepi | Proyek gratis berhenti setelah 1 minggu tanpa aktivitas | Tidur setelah 5 menit, bangun sendiri |
| Cadangan data gratis | Tidak ada otomatis | Riwayat 6 jam dan 1 snapshot |
| Berbayar | Mulai $25 per bulan, cadangan harian 7 hari | Bayar sesuai pakai, contoh resmi sekitar $16 per bulan |
| Singapura | Ada | Ada, termasuk login dan fungsi server |
| Bahasa fungsi server | Belum dipastikan | Node.js 24, sama dengan CI repo ini |
| Batas jam mesin gratis | Tidak ditemukan di halaman harga | 100 CU-jam per bulan, sekitar 400 jam menyala pada ukuran 0,25 CU. Kalau habis, database berhenti sampai bulan berikutnya atau naik paket |

Sumber: supabase.com/pricing, supabase.com/docs/guides/functions/limits, supabase.com/docs/guides/platform/regions, neon.com/pricing, neon.com/docs/auth/overview, neon.com/docs/introduction/regions, neon.com/docs/introduction/plans, neon.com/docs/compute/functions/overview.

**Saran: Supabase.** Login, database, dan fungsi server berada di satu tempat, biayanya tetap tiap bulan, dan versi gratisnya tidak berhenti saat ramai. Neon setara dan fungsi servernya memakai Node.js 24, tetapi versi gratisnya bisa berhenti di tengah bulan kalau pemain aktif lebih dari sekitar 13 jam per hari. Tabel dan fungsi SQL di bawah adalah PostgreSQL biasa, jadi bisa dipindah. Yang perlu ditulis ulang hanya login dan pembungkus fungsinya.

## Cara menghitung pertarungan
| Cara | Kelebihan | Kekurangan |
|---|---|---|
| A. Browser menghitung lalu mengirim hasil | Paling mudah | Gold dan level mudah dipalsukan. Ditolak |
| B. Tiap giliran dihitung server | Paling aman | Tiap tombol menunggu internet, dan sekitar 10 panggilan per pertarungan |
| **C. Server memutar ulang** (saran) | Tombol tetap cepat, 2 panggilan per pertarungan | Pemain curang bisa menebak angka acak, tetapi tidak bisa memalsukan hasil |

Cara C: server memberi angka acak awal (seed). Browser memainkan pertarungan, lalu mengirim daftar tombol yang ditekan. Server menjalankan `begin` dan `act` dengan seed yang sama dan menyimpan hasil hitungannya sendiri. `act` sudah menerima sumber angka acak dari luar, jadi aturannya tidak perlu ditulis ulang. Kalau nanti ada duel antarpemain, duel itu memakai cara B.

## Susunan
```
Browser (index.html)  --login-->  Supabase Auth
        |
        +--aksi + token-->  fungsi `aksi`  --js/engine.js-->  PostgreSQL
Midtrans --pemberitahuan-->  fungsi `bayar` ----------------->  PostgreSQL
```
- `js/engine.js` tetap satu-satunya sumber aturan, dipakai browser dan server.
- Browser hanya mengirim niat, misalnya "beli `blade`". Server memuat karakter, menjalankan fungsi engine, lalu mengirim karakter terbaru.
- Hanya aksi dalam daftar izin yang diterima. `payOrder` tidak ada di daftar itu.

## Tabel
| Tabel | Isi |
|---|---|
| `players` | `user_id` (kunci), `data` jsonb (karakter), `battle` jsonb (misi, seed), `diamond` (tidak boleh negatif), `version`, `updated_at` |
| `orders` | `id` (kunci), `user_id`, `pack`, `diamond`, `price`, `status`, `created_at`, `paid_at` |
| `diamond_log` | `id`, `user_id`, `amount`, `reason`, `order_id` (unik), `created_at` |

- Pemain hanya bisa membaca barisnya sendiri dan tidak bisa menulis langsung. Penulisan hanya dari fungsi server.
- `version` mencegah dua tab saling menimpa: kalau berbeda, server menolak dan browser memuat ulang karakter.
- Diamond dan pesanan disimpan di kolom dan tabel sendiri, bukan di dalam `data`. Tiap perubahan diamond tercatat di `diamond_log` dalam satu transaksi.

## Aturan yang berubah
- Hadiah harian, bos harian, dan kebun memakai jam server, zona waktu Jakarta.
- Skor minigame berasal dari browser dan tidak bisa dibuktikan, jadi hadiahnya dibatasi per hari.
- Koneksi putus: tampil "Koneksi terputus" dan tombol coba lagi. Hasil pertarungan dikirim ulang dengan nomor yang sama, jadi hadiah tidak masuk dua kali.
- `rules.md` bagian Teknis nomor 2 diganti: `fetch` ke server sendiri boleh, internet wajib. Tetap tanpa framework dan tanpa CDN. Perlu persetujuan kedua pengembang.
- `node test.js` tetap berjalan tanpa internet.

## Pembayaran (Midtrans)
1. Pemain memilih paket. Server membuat pesanan dengan harga dari server.
2. Pemain membayar di halaman Midtrans.
3. Midtrans mengirim pemberitahuan. Server memeriksa tanda tangannya, lalu menanyakan statusnya ke Midtrans.
4. Status dan nominal cocok: pesanan menjadi lunas dan diamond masuk, dalam satu transaksi. Pemberitahuan ganda tidak menambah diamond.

Rumus tanda tangan dan arti status dicek ulang di dokumentasi Midtrans saat dikerjakan. Dimulai dari mode uji coba.

## Keamanan
- Repo ini public. Kunci rahasia Supabase dan Midtrans hanya disimpan sebagai secret di server.
- Kata sandi ditangani layanan login, tidak pernah oleh kode game.
- Dua proyek terpisah: satu untuk uji coba, satu untuk pemain.

## Tahap
| Tahap | Isi | Selesai bila |
|---|---|---|
| S1 | Login, tabel, fungsi `aksi`, semua aksi dan pertarungan lewat server | Karakter sama di dua perangkat, dan permintaan palsu ditolak |
| S2 | Pesanan dan Midtrans mode uji coba | Bayar uji coba mengisi diamond sekali saja |
| S3 | Paket berbayar dengan cadangan harian, ketentuan, kebijakan privasi, aturan pengembalian uang, lalu `salesOpen` dibuka | Pembelian asli pertama berhasil |

## Perkiraan batas gratis
Kalau satu pemain memakai sekitar 100 panggilan per hari (3.000 per bulan), 500 ribu panggilan cukup untuk sekitar 160 pemain aktif setiap hari. Angka 100 adalah tebakan dan perlu diukur di S1.

## Keputusan pemilik
1. Supabase atau Neon. Saran: Supabase.
2. Cara masuk. Saran: Google dan email.
3. Karakter lama di browser. Saran: semua mulai dari awal, karena isi simpanan lama bisa diubah pemain.

## Dicek di awal S1
Cara memasukkan `js/engine.js` ke fungsi server tanpa menyalin aturan, dan kecepatan respons dari Indonesia.
