/* Teks cerita "Jantung Kristal". Hanya teks, tanpa aturan game. Angka misi ada di engine.js.
   Tiap baris: [pembicara, kalimat]. Pembicara '' adalah narasi. {nama} diganti nama pemain, {bangsa} nama bangsanya.
   Kalimat boleh berupa {mekara,durgan,elyra} kalau berbeda untuk tiap bangsa. */
(function(root){
const cast={
 Kamu:{},
 Sena:{race:'elyra',look:0,appearance:{gender:'wanita',hairStyle:5,hairColor:4,skinColor:0}},
 Toma:{race:'durgan',look:0,appearance:{gender:'pria',hairStyle:8,hairColor:2,skinColor:2}},
 Rui:{race:'mekara',look:0,appearance:{gender:'pria',hairStyle:0,hairColor:0,skinColor:0}}
};
const chapters=[
 {name:'Retakan Pertama',levels:[1,2]},{name:'Jejak Penyelundup',levels:[3,4]},{name:'Saling Tuduh',levels:[5,6]},
 {name:'Gunung Terbakar',levels:[7,8]},{name:'Jantung Kristal',levels:[9,10]}
];
const intro=[
 ['','Di bawah kota Astera berdetak sebuah kristal raksasa: Jantung Kristal. Cahayanya menghidupi tiga bangsa.'],
 ['','Semalam, untuk pertama kalinya, detaknya berhenti sesaat. Lalu terdengar bunyi retak.'],
 ['',{mekara:'Di kota-kota Mekara, ribuan mesin mati serentak. Para Durgan dan Elyra langsung dituduh.',durgan:'Di tambang Durgan, semua tungku padam serentak. Para Mekara dan Elyra langsung dituduh.',elyra:'Di menara Elyra, cahaya fajar meredup serentak. Para Mekara dan Durgan langsung dituduh.'}],
 ['Toma','Kamu {nama}, kan? Aku Toma. Selamat datang di Crystal Brigade, satu-satunya pasukan yang isinya tiga bangsa.'],
 ['Rui','Statistik: tiga anggota aktif. Dengan kamu, empat. Peningkatan 33 persen.'],
 ['Sena','Jangan dengarkan mereka. Kita cari tahu siapa yang meretakkan kristal itu, sebelum tiga bangsa benar-benar berperang.']
];
const scenes={
m1:{before:[
 ['Sena','Roh penjaga hutan kristal biasanya jinak. Pagi ini ia menyerang pedagang.'],
 ['Kamu','Mungkin ia cuma lapar?'],
 ['Sena','Roh tidak makan. Itulah yang membuatku khawatir.']],
 after:[
 ['','Roh itu tenang kembali. Dari dadanya jatuh serpihan kristal hitam yang masih hangat.'],
 ['Sena','Kristal tidak pernah berwarna hitam. Simpan itu.']]},
m2:{before:[
 ['Toma','Ada pengembara menghadang jalan lembah. Katanya, tidak ada yang boleh lewat.'],
 ['Kamu','Sudah coba bicara baik-baik?'],
 ['Toma','Sudah. Lihat palu ini? Penyoknya hasil bicara baik-baik.']],
 after:[
 ['Prajurit Pengembara','Cukup! Aku menutup jalan supaya orang selamat. Sesuatu bergerak di kuil tua.'],
 ['Toma','Kenapa tidak bilang dari tadi?!'],
 ['Prajurit Pengembara','Kamu langsung mengayun palu.']]},
m6:{before:[
 ['Rui','Lampu tambang utara padam. Penyebab: seribu dua ratus kelelawar. Koreksi: satu, tetapi besar.'],
 ['Kamu','Koreksinya tidak membuatku tenang.']],
 after:[
 ['Rui','Lampu menyala. Ditemukan jejak kereta tambang yang tidak terdaftar.'],
 ['Kamu','Menuju ke mana?'],
 ['Rui','Kuil tua. Kebetulan: kecil kemungkinannya.']]},
m3:{before:[
 ['Sena','Kuil ini lebih tua dari Astera. Penjaganya dibuat untuk melindungi jalan ke Jantung Kristal.'],
 ['Toma','Kalau begitu kita ini tamu, kan?'],
 ['Penjaga Kuil','PENCURI. KEMBALIKAN.'],
 ['Toma','Bukan tamu, rupanya.']],
 after:[
 ['Penjaga Kuil','Kalian... bukan mereka. Kristal... dibawa... ke bawah.'],
 ['Kamu','Jadi kristal itu tidak retak sendiri. Ada yang memotongnya.'],
 ['','Bab 1 selesai. Di balik kuil, rel tua mengarah ke dalam tanah.']]},
m7:{before:[
 ['Toma','Terowongan ini digali minggu lalu, dan bukan oleh Durgan. Lihat, miring! Memalukan.'],
 ['Rui','Getaran terdeteksi. Sumber: tepat di bawah {nama}.'],
 ['Kamu','Di bawah siap...?']],
 after:[
 ['Toma','Cacing itu digiring ke sini untuk menggali. Seseorang memakai hewan sebagai bor.'],
 ['Sena','Dan ia terluka karena kristal hitam yang sama.']]},
m4:{before:[
 ['Sena','Penjaga Topeng menguasai angin gunung. Tiga matanya melihat semua yang lewat.'],
 ['Kamu','Berarti ia melihat pencurinya.'],
 ['Sena','Kalau kita bisa membuatnya berhenti menyerang dulu.']],
 after:[
 ['Penjaga Topeng','Aku melihat tiga orang. Seorang Mekara, seorang Durgan, seorang Elyra. Berjalan bersama.'],
 ['Rui','Kerja sama tiga bangsa tercatat hanya di satu tempat: kita.'],
 ['Kamu','Kalau begitu, mereka bukan yang terlihat.']]},
m8:{before:[
 ['Penyelundup','Peti ini isinya ikan. Ikan yang menyala. Biasa itu.'],
 ['Toma','Ikan tidak berdengung, Bung.'],
 ['Penyelundup','Baiklah. Kalau begitu kalian tidak pernah melihat peti ini.']],
 after:[
 ['Penyelundup','Aku cuma kurir! Peti diantar ke sarang di kedalaman. Pembayarnya tidak punya wajah!'],
 ['Kamu','Maksudmu memakai topeng?'],
 ['Penyelundup','Maksudku tidak punya wajah.']]},
m9:{before:[
 ['Rui','Peringatan: jumlah kaki di ruangan ini tidak wajar.'],
 ['Sena','Laba-laba itu makan kristal curian. Karena itu mereka sebesar rumah.'],
 ['Kamu','Kecil dulu atau besar dulu?'],
 ['Toma','Sepertinya mereka yang memilih.']],
 after:[
 ['','Di balik sarang, ratusan peti kosong tersusun rapi. Tiap peti dicap lambang bangsa {bangsa}.'],
 ['Toma','{nama}... ini lambang bangsamu.'],
 ['Kamu','Itu tidak mungkin.'],
 ['','Bab 2 selesai. Sebelum fajar, kabar itu sudah sampai ke seluruh Astera.']]},
m10:{before:[
 ['','Alun-alun Astera penuh. Dua bangsa menuntut {bangsa} diusir dari kota.'],
 ['Kamu',{mekara:'Mekara tidak mencuri. Kami bahkan mencatat setiap baut yang kami pinjam.',durgan:'Durgan menambang, bukan mencuri. Dan peti kami tidak pernah serapi itu!',elyra:'Elyra memuja cahaya kristal. Kami tidak akan pernah mematikannya.'}],
 ['Rui','Robot penjaga kota menerima perintah menangkapmu. Perintah itu palsu, tetapi robotnya tidak tahu.']],
 after:[
 ['Rui','Perintah dilacak ke puncak gunung. Pengirim: tidak ada nama.'],
 ['Toma','Kami percaya kamu, {nama}. Ayo cari buktinya.']]},
m5:{before:[
 ['Sena','Roh Gunung mengingat segalanya. Kalau ada saksi sejati, dialah orangnya. Eh, rohnya.'],
 ['Pengawal Puncak','{bangsa} dilarang mendaki. Puncak ini sudah mendengar tuduhannya.'],
 ['Kamu','Dengar juga pembelaannya.']],
 after:[
 ['Roh Gunung','Hatimu bersih, {nama}. Pencuri itu datang tiga kali, dengan tiga wajah. Baunya sama: hampa.'],
 ['Sena','Satu orang. Tiga topeng.'],
 ['Roh Gunung','Ia membangunkan mesin tua di gurun. Hentikan, sebelum namamu dipakai lagi.']]},
m11:{before:[
 ['Penyelundup','Kalian lagi! Aku sudah berhenti menyelundup! Sekarang aku... beternak serigala.'],
 ['Kamu','Kami butuh kesaksianmu.'],
 ['Penyelundup','Bicara dulu dengan ternakku!']],
 after:[
 ['Penyelundup','Baik, baik! Aku akan bersaksi. Yang membayarku menyuruh mencap semua peti dengan lambang {bangsa}.'],
 ['Toma','Kamu dengar itu? Namamu bersih!'],
 ['Rui','Belum. Gurun bergetar. Sesuatu yang sangat besar menyala.']]},
m12:{before:[
 ['Rui','Mesin Purba. Dibuat sebelum bangsa Mekara ada. Aku... belum pernah merasa kecil sebelumnya.'],
 ['Kamu',{mekara:'Kalau ia leluhur kami, biar aku yang bicara dengannya.',durgan:'Semua mesin punya baut yang longgar. Tinggal cari.',elyra:'Di dalamnya ada cahaya kristal curian. Aku bisa merasakannya.'}],
 ['Mesin Purba','PERINTAH: HANCURKAN ASTERA.']],
 after:[
 ['','Mesin itu runtuh. Di dadanya tertanam pecahan Jantung Kristal, dan tiga topeng tanpa wajah.'],
 ['Sena','Kita bawa topeng ini ke alun-alun. Tidak ada lagi yang bisa menuduh {bangsa}.'],
 ['','Bab 3 selesai. Nama bangsamu bersih. Namun di selatan, gunung mulai menyala.']]},
m13:{before:[
 ['Toma','Gunung ini tidur sejak kakekku kecil. Kakekku tidak pernah kecil, jadi itu lama sekali.'],
 ['Sena','Kadal lahar turun ke desa. Mereka bukan menyerang. Mereka mengungsi.'],
 ['Kamu','Yang ini sepertinya menyerang.']],
 after:[
 ['Sena','Lihat, telurnya di belakang batu itu. Ia hanya melindungi sarang.'],
 ['Kamu','Kita antar mereka ke tempat dingin dulu. Lalu kita cari apa yang mereka takuti.']]},
m14:{before:[
 ['Golem Kristal','RETAK. SAKIT. PERGI.'],
 ['Rui','Ia terbuat dari bahan yang sama dengan Jantung Kristal. Kalau kristal retak, ia merasakannya.'],
 ['Kamu','Maaf, kawan. Kami harus lewat untuk menolongmu.']],
 after:[
 ['Golem Kristal','Raja Lahar... menjaga pecahan terbesar. Bukan musuh. Kalian... yang ia kira musuh.'],
 ['Toma','Jadi dari tadi kita memukuli para penjaga?'],
 ['Sena','Penjaga yang ketakutan. Itu yang diinginkan pencurinya.']]},
m15:{before:[
 ['Kumbang Tanduk','Tak ada yang melewati Gerbang Tanduk tanpa duel yang terhormat!'],
 ['Toma','Akhirnya, yang sopan!'],
 ['Rui','Di atasnya ada burung bangkai yang menunggu pihak kalah. Kurang sopan.']],
 after:[
 ['Kumbang Tanduk','Duel yang indah. Lewatlah. Katakan pada Raja bahwa Tanduk mengakui kalian.'],
 ['Kamu','Ia akan mendengarkan?'],
 ['Kumbang Tanduk','Tidak. Tetapi ia akan memukul lebih pelan. Sedikit.']]},
m16:{before:[
 ['Raja Lahar','Satu lagi pencuri berwajah {bangsa}. Kali ini aku tidak akan tertipu.'],
 ['Kamu','Wajahku asli. Silakan periksa.'],
 ['Raja Lahar','Akan kuperiksa dengan palu.']],
 after:[
 ['Raja Lahar','Topeng akan pecah oleh pukulanku. Wajahmu tidak. Maafkan aku, {nama}.'],
 ['Raja Lahar','Bawa pecahan ini. Penyihir Hampa mengumpulkan sisanya. Ia ingin mengganti jantung dunia dengan kehampaan.'],
 ['','Bab 4 selesai. Untuk pertama kalinya, dalang itu punya nama.']]},
m17:{before:[
 ['Sena','Langit di atas Astera sobek. Makhluk itu keluar dari sobekannya.'],
 ['Kamu','Ubur-ubur. Di langit. Tentu saja.'],
 ['Rui','Saran: jangan dipegang.']],
 after:[
 ['Sena','Sobekan itu menutup, tetapi masih ada yang lain. Kristal tidak akan bertahan sampai besok.'],
 ['Kamu','Kalau begitu kita selesaikan malam ini.']]},
m18:{before:[
 ['','Di gerbang kota, pasukan tiga bangsa saling berhadapan. Satu anak panah saja akan memulai perang.'],
 ['Toma','Di antara mereka ada yang tidak berkedip. Tiga orang. Tiga bendera.'],
 ['Kamu','Topeng Hampa. Kita bongkar di depan semua orang.']],
 after:[
 ['','Topeng terakhir pecah. Di baliknya tidak ada siapa-siapa. Tiga pasukan terdiam.'],
 ['Kamu',{mekara:'Aku Mekara, dan aku berdiri bersama Durgan dan Elyra. Siapa ikut?',durgan:'Aku Durgan, dan aku berdiri bersama Mekara dan Elyra. Siapa ikut?',elyra:'Aku Elyra, dan aku berdiri bersama Mekara dan Durgan. Siapa ikut?'}],
 ['','Satu per satu, senjata diturunkan. Lalu semuanya menghadap ke arah yang sama: ke bawah.']]},
m19:{before:[
 ['Rui','Pintu Jantung. Di baliknya, detak kristal tinggal sebelas per menit.'],
 ['Sena','Penjaga pintunya sudah dikuasai kehampaan.'],
 ['Toma','{nama}, kalau kita selamat, minumannya kutraktir. Kalau tidak, kamu yang bayar.']],
 after:[
 ['Golem Hampa','Terima... kasih. Pintu... terbuka.'],
 ['Kamu','Tunggu di sini kalau kalian mau.'],
 ['Sena','Crystal Brigade tidak pernah masuk sendirian.']]},
m20:{before:[
 ['Penyihir Hampa','Tiga bangsa, satu jantung, dan seribu tahun pertengkaran. Aku hanya mempercepat akhirnya.'],
 ['Kamu',{mekara:'Hitunganmu salah. Kamu lupa menghitung kami bersama-sama.',durgan:'Kristal yang retak masih bisa ditempa. Kami ahlinya.',elyra:'Fajar selalu datang setelah gelap. Termasuk malam ini.'}],
 ['Penyihir Hampa','Kalau begitu, tunjukkan. Aku sudah lama tidak merasakan apa pun.']],
 after:[
 ['Penyihir Hampa','Hangat... Jadi ini yang kalian jaga.'],
 ['','Pecahan terakhir kembali ke tempatnya. Baja Mekara menahannya, tungku Durgan menyatukannya, cahaya Elyra menyalakannya.'],
 ['','Jantung Kristal berdetak lagi.'],
 ['Rui','Statistik: anggota Crystal Brigade hari ini, tiga bangsa. Peningkatan: tidak terhingga.'],
 ['Toma','Pidato bagus, kaleng. Ayo, minumannya kutraktir!'],
 ['','Tamat. Namun di dasar tambang, urat kristal baru mulai tumbuh, dan tiga bangsa sudah meliriknya.']]}
};
// Kalimat singkat lawan sebelum diserang pertama kali, memakai nama lawan.
const say={
 'Roh Bambu':'Krrsss... pergi dari hutanku!','Prajurit Pengembara':'Jalan ini ditutup. Pulanglah.','Kelelawar Gua':'SKRIIII! Matikan lampunya!',
 'Roh Lentera':'Apiku padam... apimu akan kuambil.','Penjaga Kuil':'PENCURI. KEMBALIKAN.','Cacing Tambang':'GRRROOOOM!','Penjaga Topeng':'Tiga mataku sudah melihat kekalahanmu.',
 'Penyelundup':'Kamu tidak pernah melihatku, mengerti?','Laba-laba Kristal':'Ksss... makanan datang sendiri.','Ratu Laba Kristal':'Kau menginjak anak-anakku.',
 'Drone Penjaga':'Target dikenali. Menyerahlah.','Robot Rongsok':'PER-PERINTAH... TANG-TANGKAP...','Pengawal Puncak':'Selangkah lagi, dan kamu membeku.','Roh Gunung':'Buktikan hatimu, pendaki kecil.',
 'Serigala Debu':'Grrrr...','Mesin Purba':'PERINTAH: HANCURKAN.','Kadal Lahar':'HSSSS! Jauhi sarangku!','Golem Kristal':'RETAK. SAKIT. PERGI.',
 'Kumbang Tanduk':'Hunus senjatamu! Kita berduel dengan hormat!','Burung Bangkai':'Kaaak! Yang kalah jadi bagianku!','Raja Lahar':'Topengmu akan meleleh!',
 'Ubur-ubur Langit':'Wuuuung...','Topeng Baja':'Demi Mekara! ...Itu yang kalian katakan, kan?','Topeng Batu':'Demi Durgan! ...Meyakinkan, bukan?','Topeng Cahaya':'Demi Elyra! ...Ah, lupakan.',
 'Golem Hampa':'...tolong... hentikan... aku...','Penyihir Hampa':'Mari kita lihat apa yang tersisa darimu.',
 'Kepiting Besi':'KRAK! KRAK! Wilayahku!','Roh Daun':'Hihi! Tangkap aku kalau bisa!','Roh Batu Selatan':'Tidurku... terganggu.','Roh Badai':'Kau membawa payung?',
 'Penguji Pertama':'Tunjukkan dasar-dasarmu.','Roh Penguji':'Jaga kepalamu tetap dingin.','Batu Penguji':'Seberapa sabar kamu?','Ketua Penguji':'Sampai di sini saja kebanyakan orang.',
 'Raja Kabut':'Di dalam kabut, semua jurus terlupakan.','Raksasa Batu Merah':'KECIL. RAPUH. HANCUR.','Topeng Badai':'Kedipkan mata, dan kau kalah.','Pendekar Senja':'Matahari terbenam. Begitu juga kamu.',
 'Vektor-7':'Peluang menangmu: sedang dihitung.','Brogan':'Kalau kalah, kamu yang traktir!','Selune':'Semoga cahaya mengampunimu.'
};
const names={mekara:'Mekara',durgan:'Durgan',elyra:'Elyra'};
const fill=(rows,race,name)=>rows.map(([who,t])=>[who,(typeof t==='string'?t:t[race]).replaceAll('{bangsa}',names[race]).replaceAll('{nama}',()=>name)]);
const lines=(id,part,race,name)=>fill(id==='intro'?intro:scenes[id]?.[part]||[],race,name);
const api={cast,chapters,say,lines};if(typeof module!=='undefined')module.exports=api;else root.Story=api;
})(typeof window!=='undefined'?window:globalThis);
