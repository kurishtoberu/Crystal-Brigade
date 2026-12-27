# Fight Spirit Brigade: prototipe gabungan

Klik dua kali `index.html` untuk memainkannya di browser. Tidak perlu memasang apa pun. Internet hanya dipakai untuk memuat font.

## Isi
- `index.html`: tampilan, lahan, pertarungan, Uyo, teman simulasi, dan simpanan progres.
- `mini.js`: 9 minigame, musik, dan mode berdua. Dipanggil lewat `Mini.play({ids, n, sp}, skor => ...)`.

## Angka yang paling sering diubah (di `index.html`)
- `C`: bibit, harga, dan waktu tumbuh (detik).
- `RIPE`, `EMAX`, `ESEC`: lama matang sebelum layu, energi maksimal, detik per energi.
- `ST`: nyawa pemain, nyawa lawan, dan serangan lawan per babak.
- `TMAX`, `LV`, `UD`: jatah energi latihan per hari, tingkat Uyo, tambahan kerusakan.

## Belum ada
Akun, server, teman sungguhan, pembayaran, dan tes otomatis. Progres disimpan di localStorage (`fsb1`), jadi mudah dicurangi.

## Perintah untuk Claude Code
> Baca CLAUDE.md di folder utama kalau ada, lalu prototipe-gabungan/. Prototipe ini sudah memasukkan bertani dan 9 minigame, jadi berbeda dari daftar di CLAUDE.md. Tunjukkan dulu perbedaannya dan usulkan rencana memecahnya menjadi proyek Vite (data, battle, farm, minigames, screens, save). Jangan menulis kode sebelum saya setuju. Perilaku gamenya harus tetap sama.
