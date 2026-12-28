# Perang Tiga Bangsa, Tahap 1: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Pemain memilih satu dari tiga bangsa dan satu tipe tempur, punya jurus pusaka, berduel dengan bangsa lain, dan tidak lagi melihat tema ninja.

**Architecture:** Semua aturan masuk ke `engine.js` sebagai data (`races`, `types`) dan beberapa fungsi kecil, diuji di `test.js`. `app.js` menambah satu layar (`nation`), satu tombol tempur, dan satu kartu di Markas. Bentuk tiap bangsa digambar oleh `appearance-art.js` lewat atribut `data-race`.

**Tech Stack:** HTML, CSS, dan JavaScript biasa. Tes memakai `node:assert`.

**Spec:** `docs/superpowers/specs/2026-12-28-tiga-bangsa-design.md`

## Global Constraints

- Tanpa framework, npm, build, atau `import`/`export`. Game jalan dari `file://` tanpa internet. Tanpa `fetch`, `getImageData`, atau `toDataURL`.
- Aturan game hanya di `engine.js`, tanpa kode tampilan. Layar di `app.js`, gaya di `style.css`.
- Kunci simpanan tetap `shinobi-legacy-v01`. Id item, senjata, bos, misi, dan tipe lawan tidak diganti.
- Teks memakai bahasa Indonesia. Tampilan rapi di desktop dan lebar 390px, tanpa geser ke samping.
- Tidak ada nama, gambar, data, atau kode dari RF Online di dalam game.
- Tes lama tidak dihapus atau dilonggarkan.
- Pesan commit diakhiri dengan `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`.

## Review Focus

1. Halaman dimuat ulang setelah memilih bangsa tetapi sebelum mengisi nama: pilihan bangsa tetap ada (Task 5).
2. Simpanan lama dengan pertarungan yang belum selesai: pilih bangsa dulu, lalu pertarungan berlanjut dan pusaka bisa dipakai (Task 2 dan 5).
3. Simpanan berisi pasangan tidak sah, misalnya Mekara + Pemusat: progres aman, pemain memilih ulang (Task 1).
4. Tombol ganti tipe ditekan dua kali: gold hanya terpotong sekali (Task 1).
5. "Ulangi pertarungan" setelah duel: lawan tetap dari bangsa lain, bukan kembali ke data awal (Task 3).

## Sebelum mulai

Keputusan pemilik 2026-12-28: kerjakan di komputer lokal dulu, tanpa push dan tanpa Pull Request.

1. Perubahan `app.js`, `index.html`, dan `style.css` yang belum di-commit di `animasi-tarung` di-commit dulu atas izin pemilik.
2. `git switch -c tiga-bangsa` dari `animasi-tarung`, sehingga v0.8 (`12be8e3`) ikut. Commit pertama berisi folder `docs/`. `rules.md` hanya ikut kalau pemilik memintanya.

## File yang berubah

| File | Tanggung jawab |
|---|---|
| `engine.js` | Data bangsa dan tipe, bonus, ganti tipe, pusaka, lawan duel, teks aturan |
| `test.js` | Tes semua aturan baru |
| `appearance-art.js` | Warna kulit dan tinggi badan per bangsa |
| `app.js` | Layar bangsa, draf, tombol pusaka, kartu ganti tipe, profil, teks |
| `style.css` | Gaya layar bangsa |
| `battle-fx.js`, `index.html`, `BACA-DULU.md` | Teks, versi, panduan |
| `art/peta-kota-asli.*`, `img/peta-kota.jpg` | Peta kota baru (Task 8, menunggu gambar) |

---

### Task 1: Bangsa dan tipe di aturan game

**Files:**
- Modify: `engine.js` (data di dekat `schools`; `getBonus`, `agility`, `critRate`, `act`, `migrate`, `create`, `api`)
- Test: `test.js` (sebelum baris `console.log`)

**Interfaces (Produces):**
- `G.races`: array `{id, name, desc, hp, damage, cp, tone, height, skill:{name, desc}}`
- `G.types`: array `{id, name, desc}`
- `G.typesFor(raceId) -> string[]`, kosong bila bangsa tidak dikenal
- `G.setNation(p, race, type) -> boolean`, hanya berhasil bila `p.race` masih kosong
- `G.changeType(p, type) -> boolean`, `G.typePrice = 150`
- `G.create(name, element, look, appearance, race, type)`
- `p.race` dan `p.type`: string atau `null`

Nilai `races`:

| id | name | hp | damage | cp | tone | height | skill.name |
|---|---|---|---|---|---|---|---|
| `mekara` | Mekara | 30 | 0 | 0 | `#8fa3b3` | 1 | Meriam Baja |
| `durgan` | Durgan | 0 | 3 | 0 | `null` | .78 | Zirah Raksasa |
| `elyra` | Elyra | 0 | 0 | 15 | `#c9d4ee` | 1 | Roh Fajar |

- [ ] **Step 1: Tulis tes yang gagal**

```js
// ---------- bangsa dan tipe tempur ----------
const nation=(race,type,lv=1)=>{const h=G.create('Uji','api',0,undefined,race,type);h.level=lv;h.gold=999;h.activePet=null;return h};
assert.deepEqual(G.typesFor('mekara'),['petarung','penembak']);assert.deepEqual(G.typesFor('elyra'),['petarung','penembak','pemusat']);assert.deepEqual(G.typesFor('x'),[]);
assert.equal(G.maxHP(nation('mekara','penembak')),150);assert.equal(G.maxHP(nation('durgan','petarung',2)),156);
assert.equal(G.maxCP(nation('elyra','pemusat')),110);assert.equal(G.getBonus(nation('durgan','penembak'),'damage'),3);
{const a=nation('elyra','petarung'),c=nation('elyra','penembak');assert.equal(G.agility(c)-G.agility(a),3);assert(Math.abs(G.critRate(c)-G.critRate(a)-.06)<1e-9)}
// Pukulan Beruntun +25% untuk Petarung, jurus elemen dan gulungan +15% untuk Pemusat
const deal=(h,key)=>{const b=G.begin(h,M('m2'));assert(G.act(h,b,key,mid));return b.lastTurn.damage};
assert.equal(deal(nation('elyra','penembak'),'tai'),33);assert.equal(deal(nation('elyra','petarung'),'tai'),41);
assert.equal(deal(nation('elyra','penembak'),'skill0'),38);assert.equal(deal(nation('elyra','pemusat'),'skill0'),44);
{const k=nation('elyra','pemusat');k.learned=['bara-lotus'];k.equipped=['bara-lotus'];assert.equal(deal(k,'scroll:bara-lotus'),52)}
// ganti tipe: bayar sekali, bangsa terkunci
h=nation('mekara','petarung');assert.equal(G.changeType(h,'pemusat'),false);assert(G.changeType(h,'penembak'));assert.equal(h.gold,849);assert.equal(G.changeType(h,'penembak'),false);assert.equal(h.gold,849);
h.gold=149;assert.equal(G.changeType(h,'petarung'),false);assert.equal(G.setNation(h,'elyra','petarung'),false);
assert.throws(()=>G.create('Uji','api',0,undefined,'mekara','pemusat'));
// simpanan lama dan simpanan rusak: progres aman, bangsa dipilih ulang
const kuno=G.migrate({name:'Kuno',element:'api',look:0,level:4,xp:9,gold:77,potions:1,boost:0,completed:{m1:2},race:'mekara',type:'pemusat'});
assert.deepEqual([kuno.race,kuno.type,kuno.level,kuno.gold,kuno.completed.m1],[null,null,4,77,2]);
assert.equal(G.changeType(kuno,'petarung'),false);assert(G.setNation(kuno,'durgan','pemusat'));assert.equal(kuno.gold,77);assert.equal(G.migrate(kuno).type,'pemusat');
```

- [ ] **Step 2: Pastikan gagal.** Run: `node test.js`. Expected: `TypeError: G.typesFor is not a function`.

- [ ] **Step 3: Implementasi di `engine.js`**
  - `types`: Petarung "+6 HP per level · Pukulan Beruntun +25%", Penembak "+3 kelincahan · +6% kritis", Pemusat "+15 energi · jurus elemen +15%".
  - `getBonus` menambah nilai bangsa untuk `hp`, `damage`, `cp`; Petarung `hp` +6 × level; Pemusat `cp` +15.
  - Penembak: `agility` +3 dan `critRate` +.06, tetap di bawah batas .5 yang ada.
  - Pengali dihitung `Math.round(power(...)*1.25)` untuk `tai` dan `Math.round(power(...)*1.15)` untuk `skill0`, `skill1`, `scroll:`, sebelum kritis.
  - `migrate`: bila pasangan bangsa dan tipe tidak sah, keduanya menjadi `null`.
  - `create`: tanpa bangsa dan tipe tetap boleh, supaya tes lama lolos. Pasangan tidak sah melempar `Error('Data karakter tidak valid')`.

- [ ] **Step 4: Pastikan lolos.** Run: `node --check engine.js` lalu `node test.js`. Expected: `Semua tes lolos`.

- [ ] **Step 5: Commit** `engine.js test.js`: `feat: tambah bangsa dan tipe tempur`

---

### Task 2: Jurus pusaka

**Files:** Modify `engine.js` (`act`, `api`). Test: `test.js`.

**Interfaces:**
- Consumes: `p.race`, `G.races`, helper tes `nation`.
- Produces: kunci aksi `'pusaka'` untuk `G.act`; `G.canPusaka(p, b) -> boolean`; `b.pusaka = {used:true, left:number}`, belum ada sebelum dipakai.

- [ ] **Step 1: Tulis tes yang gagal**

```js
// ---------- jurus pusaka ----------
const fight=(race,id,lv=1)=>{const h=nation(race,'penembak',lv);return [h,G.begin(h,M(id))]};
// Meriam Baja: tiga tembakan 15+4L, sekali per misi
{const [k,b]=fight('mekara','m2');const hps=[];assert(G.canPusaka(k,b));assert(G.act(k,b,'pusaka',mid));hps.push(b.enemyHP);assert.equal(G.canPusaka(k,b),false);assert.equal(G.act(k,b,'pusaka',mid),false);
for(let i=0;i<3;i++){G.act(k,b,'charge',mid);hps.push(b.enemyHP)}assert.deepEqual(hps,[131,112,93,93]);assert.equal(b.pusaka.left,0)}
// tembakan ke lawan tertidur hangus
{const [k,b]=fight('mekara','m2');b.foe.sleep=2;G.act(k,b,'pusaka',mid);assert.equal(b.enemyHP,150);assert.equal(b.pusaka.left,2)}
// Zirah Raksasa: separuh damage serangan selama 3 giliran, dikalikan dengan Bertahan
{const [k,b]=fight('durgan','m1');const lost=key=>{const x=b.hp;G.act(k,b,key,mid);return x-b.hp};assert.deepEqual([lost('pusaka'),lost('guard'),lost('charge'),lost('potion')<=0],[8,3,5,true])}
// luka tidak dikurangi zirah
{const [k,b]=fight('durgan','m1');b.self.bleed=1;const x=b.hp;G.act(k,b,'pusaka',mid);assert.equal(x-b.hp,15)}
// Roh Fajar: 55+10L tetap, tidak kritis, dan membangunkan lawan
{const [k,b]=fight('elyra','m2');b.foe.sleep=2;const cp=b.cp;G.act(k,b,'pusaka',()=>0);assert.equal(b.enemyHP,85);assert.equal(b.foe.sleep,0);assert.equal(b.cp,cp);assert.equal(b.lastTurn.critical,false)}
// terbawa ke lawan berikutnya, dan tetap bisa dipakai saat jurus terkunci
{const [k,b]=fight('mekara','exam',5);b.self.bind=2;b.enemyHP=1;assert(G.act(k,b,'pusaka',mid));assert.equal(b.stage,1);assert.equal(b.pusaka.left,2);assert.equal(G.canPusaka(k,b),false);const e=b.enemyHP;G.act(k,b,'charge',mid);assert.equal(e-b.enemyHP,35)}
// pertarungan lama tanpa data pusaka, dan pemain tanpa bangsa
{const [k,b]=fight('elyra','m2'),old=JSON.parse(JSON.stringify(b));delete old.pusaka;assert(G.act(k,old,'pusaka',mid));const n=hero('api',1);assert.equal(G.act(n,G.begin(n,M('m1')),'pusaka',mid),false)}
```

- [ ] **Step 2: Pastikan gagal.** Run: `node test.js`. Expected: `G.canPusaka is not a function`.

- [ ] **Step 3: Implementasi di `act`**
  - Durasi `left`: Mekara 3, Durgan 3, Elyra 0. Berkurang satu di fungsi `cool()` yang sudah ada, sehingga ikut berkurang saat lawan berganti.
  - Meriam memakai `strike('Meriam Baja', 15+4*p.level)` setiap giliran selama `left>0`, termasuk giliran dipakai.
  - Roh Fajar memakai `hurt(55+10*p.level)` langsung, tidak lewat variabel `damage`.
  - Zirah mengalikan hasil di fungsi `hit` dengan `.5` selama `left>0`.
  - Tiap jurus menulis satu baris catatan pertarungan dan mengisi `label` dengan nama jurusnya.

- [ ] **Step 4: Pastikan lolos.** Run: `node test.js`. Expected: `Semua tes lolos`. Bila angka Zirah pada tes berbeda karena pembulatan, hitung ulang dari rumus di spec dan catat alasannya. Jangan mengubah rumusnya.

- [ ] **Step 5: Commit** `engine.js test.js`: `feat: tambah jurus pusaka tiap bangsa`

---

### Task 3: Duel antarbangsa

**Files:** Modify `engine.js` (`duels`, `begin`, `api`). Test: `test.js`.

**Interfaces:**
- Produces: `G.duelFor(p, m) -> mission`. Untuk misi arena mengembalikan salinan dengan `race`, `enemy`, dan `desc`. Misi lain, atau pemain tanpa bangsa, dikembalikan apa adanya. `begin` memanggilnya sendiri, jadi `b.mission.race` terisi.

Aturan: dua bangsa lain diambil menurut urutan `races`. `a1` mendapat yang pertama, `a2` yang kedua. Nama lawan: Mekara "Vektor-7", Durgan "Brogan", Elyra "Selune". `type`, level, HP, serangan, dan hadiah tidak berubah.

- [ ] **Step 1: Tulis tes yang gagal**

```js
// ---------- duel antarbangsa ----------
for(const r of G.races){const k=nation(r.id,'petarung',3),foes=['a1','a2'].map(id=>G.begin(k,M(id)).mission);
 assert.equal(new Set([r.id,...foes.map(m=>m.race)]).size,3);
 foes.forEach((m,i)=>{const o=M(['a1','a2'][i]);assert.deepEqual([m.id,m.type,m.hp,m.atk,m.gold,m.xp],[o.id,o.type,o.hp,o.atk,o.gold,o.xp]);assert.notEqual(m.enemy,o.enemy)})}
assert.equal(G.duelFor(nation('mekara','petarung'),M('m1')),M('m1'));assert.equal(M('a1').race,undefined);
```

- [ ] **Step 2: Pastikan gagal.** Run: `node test.js`. Expected: tes gagal di ukuran `Set`.
- [ ] **Step 3: Implementasi `duelFor`** dan panggil di awal `begin`. `duels` sendiri tidak diubah saat game berjalan.
- [ ] **Step 4: Pastikan lolos.** Run: `node test.js`. Expected: `Semua tes lolos`.
- [ ] **Step 5: Commit** `engine.js test.js`: `feat: duel arena melawan bangsa lain`

---

### Task 4: Bentuk tiap bangsa

**Files:** Modify `appearance-art.js` (`paint`), `app.js` (`cv`).

**Interfaces:**
- Consumes: `G.races[].tone`, `G.races[].height`.
- Produces: `cv(look, element, type, cls, a, w, h, race, gear)`. Bawaan `race` adalah `p?.race||draft.race||''`. Bawaan `gear` adalah perilaku sekarang. Kanvas mendapat `data-race`.

- [ ] **Step 1: `paint`**
  - `tone` bangsa menggantikan warna kulit di kedua lapisan yang memakainya. `null` berarti warna pilihan pemain.
  - `height` memampatkan seluruh gambar secara vertikal dengan garis tanah `H*.965` sebagai titik tetap. Dipasang setelah `clearRect` dan dilepas di akhir, sehingga topi, sayap, aksesori, dan senjata ikut.
- [ ] **Step 2: `cv`** menulis `data-race` dan menerima `gear` untuk karakter selain pemain.
- [ ] **Step 3: Periksa.** Run: `node --check appearance-art.js && node --check app.js`. Lalu buka `index.html`, buat karakter, dan ubah `data-race` satu kanvas lewat DevTools diikuti `draw()`. Expected: Durgan lebih pendek dengan kaki tetap di tanah dan senjata tetap di kepalan; Mekara berkulit baja; Elyra pucat; console tanpa error.
- [ ] **Step 4: Commit** `appearance-art.js app.js`: `feat: tampilan sementara tiap bangsa`

---

### Task 5: Layar pilih bangsa, draf, Markas, dan profil

**Files:** Modify `app.js` (baris draf, `sidebar`, `creation`, `chooseElement`, `hq`, `profile`, `render`, penangan klik dan submit), `style.css`.

**Interfaces:**
- Consumes: `G.typesFor`, `G.setNation`, `G.changeType`, `G.typePrice`, `G.create` dengan 6 argumen, `cv` dengan `race`.
- Produces: fungsi layar `nation()`; `draft.race` dan `draft.type`; tahap pembuatan karakter `'nation'`, `'looks'`, `'element'`.

- [ ] **Step 1: Urutan layar di `render`**
  - Tanpa `p`: `nation` → `looks` (`creation`) → `element`. Tahap awal `nation`.
  - Ada `p` tetapi `p.race` kosong: selalu `nation()`, apa pun nilai `page`, dan panel samping disembunyikan. Setelah memilih, `page` semula dilanjutkan, termasuk pertarungan yang tersimpan.
- [ ] **Step 2: Layar `nation()`** sesuai sketsa di spec 4.4: tiga kartu bangsa (`data-race-pick`), tipe dari `typesFor` (`data-type-pick`), keterangan pusaka, peringatan bahwa bangsa tidak dapat diganti, dan tombol `data-confirmnation` yang mati sampai keduanya terpilih. Ganti bangsa mengosongkan tipe yang tidak tersedia. Kartu memakai `aria-pressed` seperti kartu elemen. Kartu tersusun ke bawah pada lebar 700px atau kurang.
- [ ] **Step 3: Draf.** `saveDraft` menyimpan `race`, `type`, dan tahap. Draf tanpa nama tetap dipulihkan. Bangsa atau tipe yang tidak sah mengembalikan pemain ke `nation`. Tahap `element` tanpa nama kembali ke `looks`. "Mulai ulang game" mengosongkan bangsa dan tipe.
- [ ] **Step 4: Layar lain**
  - Judul langkah menjadi "Langkah 1/2/3 dari 3". Penampilan dan elemen punya tombol Kembali ke langkah sebelumnya.
  - Pilihan warna kulit tidak tampil bila bangsa punya `tone`.
  - Untuk Mekara, kalimat di layar elemen: "Satu elemen menjadi modul senjata utamamu."
  - Panel samping dan profil menampilkan nama bangsa dan tipe. Profil menambah "Daya serangan": `G.getBonus(p,'damage')+p.boost`.
  - Markas mendapat kartu "Tipe tempur" berisi tipe lain yang tersedia (`data-changetype`), harga 150 gold, dan tombol mati bila gold kurang.
- [ ] **Step 5: Periksa di browser.** Run: `node --check app.js && node test.js`, lalu buka `index.html`:
  - Pilih Durgan dan Pemusat, muat ulang sebelum mengisi nama. Expected: pilihan masih ada.
  - Selesaikan pembuatan karakter untuk ketiga bangsa. Expected: Mekara tidak punya pilihan Pemusat.
  - Isi simpanan tanpa `race` yang punya pertarungan berjalan, muat ulang, pilih bangsa. Expected: pertarungan berlanjut; level dan gold tetap.
  - Ganti tipe di Markas dengan klik ganda cepat. Expected: gold berkurang tepat 150.
  - Ulangi pada lebar 390px. Expected: tidak ada geser ke samping.
- [ ] **Step 6: Commit** `app.js style.css`: `feat: layar pilih bangsa dan ganti tipe`

---

### Task 6: Pusaka dan lawan duel di layar tempur

**Files:** Modify `app.js` (`arena`, `battle`, `playTurn`).

**Interfaces:** Consumes: `G.canPusaka`, `b.pusaka`, `b.mission.race`, `G.duelFor`, `cv` dengan `race` dan `gear`.

- [ ] **Step 1: Tombol pusaka** (`data-act="pusaka"`) di deretan aksi. Keterangan: "Siap · sekali per misi", "Aktif N giliran", atau "Sudah dipakai".
- [ ] **Step 2: Lawan duel.** `arena()` menampilkan `G.duels.map(m=>G.duelFor(p,m))`. Bila `m.race` ada, lawan digambar dengan `cv` bertipe kosong, penampilan bawaan, tanpa perlengkapan pemain, dan kelas `fighter enemy`. CSS `.fighter.enemy` yang ada sudah membaliknya ke arah pemain.
- [ ] **Step 3: Animasi di `playTurn`.** Mekara: kunci `scroll:pusaka` dengan elemen `api`. Elyra: `scroll:pusaka` dengan elemen `petir` dan `ultimate` true. Durgan: `charge`. `battle-fx.js` tidak perlu diubah untuk ini.
- [ ] **Step 4: Periksa di browser** satu duel untuk tiap bangsa. Expected: angka damage dan bar HP cocok dengan catatan pertarungan, lawan menghadap pemain, "Ulangi pertarungan" tetap melawan bangsa yang sama, dan console tanpa error. Ulangi pada lebar 390px.
- [ ] **Step 5: Commit** `app.js`: `feat: pusaka dan lawan bangsa di layar tempur`

---

### Task 7: Ganti tema teks dan rilis v0.9

**Files:** Modify `app.js`, `engine.js`, `battle-fx.js`, `index.html`, `BACA-DULU.md`.

- [ ] **Step 1: Ganti teks yang tampil**

| Lama | Baru |
|---|---|
| Shinobi Legacy, SHINOBI LEGACY | Perang Tiga Bangsa, PERANG TIGA BANGSA |
| Judul tab "Shinobi Legacy — RPG Ninja" | "Perang Tiga Bangsa: RPG Bergiliran" |
| THE WAY OF THE WIND | PILIH BANGSAMU |
| 忍 | ⬡ |
| Ninja, ninjamu | Prajurit, prajuritmu |
| GILIRAN NINJA | GILIRANMU |
| Chakra, CP (angka melayang) | Energi |
| Desa, Desa Kazehara, Kembali ke desa | Kota, Kota Kazehara, Kembali ke kota |
| Kunai Kabut | Belati Kabut |
| Ninja Akira, Ninja Renga, Tebasan Renga | Prajurit Akira, Prajurit Renga, Tebasan Ganda |

Tidak diganti: `type:'ninja'`, `turn.chakra`, kelas CSS `chakra`, kunci gambar `desa` di `mini.js`, id `kunai`, dan `KEY`.

- [ ] **Step 2: Cari sisa.** Run: `grep -niE "ninja|chakra|\bdesa\b|shinobi|kunai|忍|way of the wind" app.js engine.js battle-fx.js mini.js index.html`. Expected: hanya nama kode di daftar "Tidak diganti".
- [ ] **Step 3: Versi dan panduan.** Tampilan versi `v0.9`. Naikkan `?v=` untuk setiap file JS dan CSS yang berubah di branch ini. `BACA-DULU.md`: judul baru, `races`, `types`, `typePrice`, dan angka pusaka di bagian "Angka yang sering diubah".
- [ ] **Step 4: Pemeriksaan akhir.** Run: `for f in *.js; do node --check "$f" || exit 1; done; node test.js`. Expected: `Semua tes lolos`. Di browser, pada desktop dan lebar 390px: pemain baru tiap bangsa, pemain lama, satu misi, satu duel, satu bos, kebun, satu minigame, dan ganti tipe. Expected: console tanpa error.
- [ ] **Step 5: Commit** kelima file: `feat: tema Perang Tiga Bangsa v0.9`

Push dan Pull Request dilakukan setelah pemilik memintanya. Isi PR: apa yang berubah, cara mencoba, dan apa yang belum diuji.

---

### Task 8: Peta kota baru dengan suasana hidup

Menunggu gambar dari pemilik. Task 1 sampai 7 tidak bergantung pada task ini, dan peta lama tetap dipakai sampai gambarnya ada.

**Files:** Create `art/peta-kota-asli.*` (sumber) dan `img/peta-kota.jpg` (dipakai game). Modify `app.js` (`village`, `places`), `style.css`, `index.html`, `BACA-DULU.md`.

- [ ] **Step 1: Periksa gambar.** Rasio 16:9, lebar minimal 1600px, tanpa tulisan, tanpa logo, dan 11 bangunan ada di dekat titik `places`. Simpan versi JPG di bawah 1 MB.
- [ ] **Step 2: Ganti latar** `.village-map` ke `img/peta-kota.jpg`. Geser angka x dan y di `places` hanya bila penanda menutupi bangunan yang salah. `village-map.png` tidak dihapus.
- [ ] **Step 3: Suasana hidup** dengan CSS saja, di satu lapisan `aria-hidden="true"` dengan `pointer-events:none` di bawah penanda: asap di 2 cerobong, kilau di 3 kristal, kedip di 4 lampu, dan satu pesawat melintas sekitar tiap 20 detik. Hanya `transform` dan `opacity` yang dianimasikan. Semuanya berhenti pada `prefers-reduced-motion: reduce`.
- [ ] **Step 4: Periksa di browser** pada desktop dan lebar 390px. Expected: 11 penanda tetap bisa diklik dan membuka layar yang benar, tidak ada geser ke samping, dan console tanpa error.
- [ ] **Step 5: Commit** file di atas: `feat: peta kota baru dengan suasana hidup`
