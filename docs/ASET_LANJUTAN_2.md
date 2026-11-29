# Aset Lanjutan 2: Dungeon, Hadiah, Kota, Ekspedisi, Prestise

Dokumen permintaan aset dari Claude (sesi analisis). Aturannya sama dengan `ASET_LANJUTAN.md`: **tidak ada visual yang digambar dengan kode**. Game memakai emoji cadangan sampai gambarnya ada, jadi aman diunggah bertahap.

Cara pakai: tempel **Perintah umum** di bawah, lalu tempel bagian gambar yang ingin dibuat (D1, D2, dst). Setiap gambar berisi banyak objek. Daftar nama berkas (`dg_node_kunci`, dll.) adalah nama bingkai di `atlas.json`; AI A yang memotong dan menamai, jadi kamu cukup mengirim hasilnya.

## Perintah umum

**Perintah umum (tempel di awal SETIAP permintaan ke ChatGPT):**
> Gaya kartun chibi datar, garis tepi tebal cokelat tua, warna hangat cerah, sama persis dengan gambar-gambar sebelumnya (hewan, pet, dan ikon game Pasar Satwa). Satu gambar berisi banyak objek tersusun dalam kisi rapi. Tiap objek terpisah, tidak bersentuhan, jarak antar objek lebar (minimal 1/3 lebar objek), ukuran objek seragam dalam satu sel, posisi di tengah sel. Tanpa teks, tanpa angka, tanpa watermark, tanpa bayangan jatuh ke lantai. Latar TRANSPARAN (PNG dengan alfa). Jika tidak bisa transparan, pakai latar putih polos murni (#FFFFFF) tanpa gradasi supaya mudah dihapus. Resolusi 2048 x 2048 (kisi persegi) atau 2048 x 1024 (kisi lebar).

## Tabel ringkas

| Kode | Isi | Kisi | Ukuran | Jumlah objek |
|---|---|---|---|---|
| D1 | Dungeon: penanda peta level | 4 x 3 | 2048 x 1536 | 12 |
| D2 | Dungeon: banner 7 wilayah | 2 x 4 (banner lebar, 7 terisi, 1 sel dibiarkan kosong) | 2048 x 2048 (tiap banner rasio 3:1) | 7 |
| D3 | Dungeon: musuh biasa 7 wilayah | 4 x 2 (7 terisi) | 2048 x 1024 | 7 |
| D4 | Dungeon: bos 7 wilayah | 4 x 2 (7 terisi) | 2048 x 1024 | 7 |
| D5 | Dungeon: efek pertarungan | 4 x 2 | 2048 x 1024 | 8 |
| D6 | Dungeon: latar peta (1 gambar besar, bukan kisi) | 1 objek | 1024 x 3072 (vertikal, bisa di-scroll) | 1 |
| D7 | Hadiah login harian | 4 x 2 | 2048 x 1024 | 8 |
| D8 | Hadiah: tanda status & tantangan | 4 x 3 | 2048 x 1536 | 12 |
| D9 | Kota: banner 5 kota | 2 x 3 (5 terisi, rasio banner 3:1) | 2048 x 2048 | 5 |
| D10 | Kota: ikon 5 kota + tanda | 4 x 2 | 2048 x 1024 | 8 |
| D11 | Ekspedisi: banner 4 tujuan | 2 x 2 (rasio banner 3:1) | 2048 x 1365 | 4 |
| D12 | Ekspedisi: perlengkapan dan koleksi | 4 x 3 | 2048 x 1536 | 12 |
| D13 | Prestise (musim baru) | 5 x 2 | 2048 x 1024 | 10 |

Urutan prioritas: **D1, D2, D3, D4, D6** dulu (peta dungeon utama), lalu D5, D7, D8, sisanya.

## D1. Dungeon: penanda peta level

- Kisi: **4 x 3**, ukuran kanvas: **2048 x 1536**, latar transparan, gaya sama semua gambar sebelumnya.
- Catatan: Simpul dipakai ukuran sekitar 44 px di layar HP, jadi bentuk harus sederhana dan terbaca.

Prompt (tempel setelah Perintah umum):

> Buat satu gambar berisi 12 objek dalam kisi 4 x 3, urut kiri ke kanan lalu atas ke bawah:
> 1. simpul level terkunci: lingkaran batu abu-abu dengan gembok besi di tengah.
> 2. simpul level terbuka: lingkaran kayu hangat dengan panah putar (play) oranye, bersinar tipis.
> 3. simpul level selesai: lingkaran hijau dengan centang tebal.
> 4. simpul level bos: lingkaran merah tua dengan tengkorak tanduk, bingkai berduri.
> 5. satu bintang emas besar berkilau.
> 6. satu bintang abu-abu kosong (siluet).
> 7. potongan jalan setapak batu lurus (tampak atas), dua ujung menyambung.
> 8. potongan jalan setapak batu belok 90 derajat (tampak atas).
> 9. gerbang gua batu dengan obor menyala di kiri-kanan.
> 10. peti kayu bergembok emas tertutup, kecil.
> 11. peti besar emas berhias permata, terbuka sedikit dengan cahaya keluar.
> 12. bendera kecil di tiang kayu menandai posisi pemain.

Nama bingkai urut sama: `dg_node_kunci`, `dg_node_buka`, `dg_node_tamat`, `dg_node_bos`, `dg_bintang_penuh`, `dg_bintang_kosong`, `dg_jalur_lurus`, `dg_jalur_belok`, `dg_gerbang`, `dg_peti_hadiah`, `dg_peti_bos`, `dg_bendera`

## D2. Dungeon: banner 7 wilayah

- Kisi: **2 x 4 (banner lebar, 7 terisi, 1 sel dibiarkan kosong)**, ukuran kanvas: **2048 x 2048 (tiap banner rasio 3:1)**, latar transparan, gaya sama semua gambar sebelumnya.
- Catatan: Tiap banner rasio lebar 3 : 1, dipakai sebagai kepala kartu pertarungan.

Prompt (tempel setelah Perintah umum):

> Buat satu gambar berisi 7 objek dalam kisi 2 x 4 (banner lebar, 7 terisi, 1 sel dibiarkan kosong), urut kiri ke kanan lalu atas ke bawah:
> 1. banner pemandangan Gua Lembap: gua batu lembap, stalaktit, jamur menyala biru, warna abu-biru dan ungu. Tanpa teks..
> 2. banner pemandangan Hutan Gelap: hutan malam, pohon bengkok, mata bersinar di semak, hijau tua dan biru malam. Tanpa teks..
> 3. banner pemandangan Rawa Kabut: rawa berkabut, akar bakau, gelembung gas, hijau lumut dan kuning kusam. Tanpa teks..
> 4. banner pemandangan Gunung Api: gunung berapi, sungai lava, batu hitam, merah dan oranye. Tanpa teks..
> 5. banner pemandangan Istana Es: istana kristal es, salju, kristal biru, putih dan biru muda. Tanpa teks..
> 6. banner pemandangan Kuil Awan: kuil emas di atas awan, pilar, burung langit, putih, emas, biru langit. Tanpa teks..
> 7. banner pemandangan Menara Abadi: menara tinggi tanpa ujung menembus awan, spiral tangga, aura ungu dan emas. Tanpa teks..

Nama bingkai urut sama: `dg_region_gua`, `dg_region_hutan`, `dg_region_rawa`, `dg_region_gunung`, `dg_region_es`, `dg_region_awan`, `dg_region_abadi`

## D3. Dungeon: musuh biasa 7 wilayah

- Kisi: **4 x 2 (7 terisi)**, ukuran kanvas: **2048 x 1024**, latar transparan, gaya sama semua gambar sebelumnya.
- Catatan: Skala dan gaya sama dengan musuh Petualangan yang sudah ada.

Prompt (tempel setelah Perintah umum):

> Buat satu gambar berisi 7 objek dalam kisi 4 x 2 (7 terisi), urut kiri ke kanan lalu atas ke bawah:
> 1. musuh biasa Gua Lembap: tikus gua gemuk bermata merah. Tampak depan, ekspresi galak tapi lucu, tinggi sama dengan musuh lain..
> 2. musuh biasa Hutan Gelap: burung hantu kecil bermata besar menyala. Tampak depan, ekspresi galak tapi lucu, tinggi sama dengan musuh lain..
> 3. musuh biasa Rawa Kabut: katak rawa berlendir dengan gelembung. Tampak depan, ekspresi galak tapi lucu, tinggi sama dengan musuh lain..
> 4. musuh biasa Gunung Api: kadal api kecil dengan bara di punggung. Tampak depan, ekspresi galak tapi lucu, tinggi sama dengan musuh lain..
> 5. musuh biasa Istana Es: penguin es bertanduk kristal. Tampak depan, ekspresi galak tapi lucu, tinggi sama dengan musuh lain..
> 6. musuh biasa Kuil Awan: burung awan berbulu putih-emas bersayap kilat. Tampak depan, ekspresi galak tapi lucu, tinggi sama dengan musuh lain..
> 7. musuh biasa Menara Abadi: bayangan bundar ungu bermata satu melayang. Tampak depan, ekspresi galak tapi lucu, tinggi sama dengan musuh lain..

Nama bingkai urut sama: `dg_musuh_gua`, `dg_musuh_hutan`, `dg_musuh_rawa`, `dg_musuh_gunung`, `dg_musuh_es`, `dg_musuh_awan`, `dg_musuh_abadi`

## D4. Dungeon: bos 7 wilayah

- Kisi: **4 x 2 (7 terisi)**, ukuran kanvas: **2048 x 1024**, latar transparan, gaya sama semua gambar sebelumnya.
- Catatan: Boleh sedikit lebih detail dari musuh biasa.

Prompt (tempel setelah Perintah umum):

> Buat satu gambar berisi 7 objek dalam kisi 4 x 2 (7 terisi), urut kiri ke kanan lalu atas ke bawah:
> 1. Raja Tikus Gua: tikus raksasa bermahkota batu, jubah compang. Ukuran 1.5x musuh biasa, tampak depan, megah dan mengancam tapi tetap bergaya chibi..
> 2. Burung Hantu Raksasa: hantu besar bersayap lebar, mata kuning menyala. Ukuran 1.5x musuh biasa, tampak depan, megah dan mengancam tapi tetap bergaya chibi..
> 3. Naga Rawa: naga hijau lumut berkabut, tiga tanduk. Ukuran 1.5x musuh biasa, tampak depan, megah dan mengancam tapi tetap bergaya chibi..
> 4. Salamander Api: kadal raksasa berselimut lava, mata membara. Ukuran 1.5x musuh biasa, tampak depan, megah dan mengancam tapi tetap bergaya chibi..
> 5. Paus Beku: paus es melayang berhias kristal, kabut dingin. Ukuran 1.5x musuh biasa, tampak depan, megah dan mengancam tapi tetap bergaya chibi..
> 6. Phoenix Kuil: burung api emas bersayap lebar, ekor panjang. Ukuran 1.5x musuh biasa, tampak depan, megah dan mengancam tapi tetap bergaya chibi..
> 7. Penjaga Menara: ksatria baju zirah ungu bermata emas dengan tombak raksasa. Ukuran 1.5x musuh biasa, tampak depan, megah dan mengancam tapi tetap bergaya chibi..

Nama bingkai urut sama: `dg_bos_gua`, `dg_bos_hutan`, `dg_bos_rawa`, `dg_bos_gunung`, `dg_bos_es`, `dg_bos_awan`, `dg_bos_abadi`

## D5. Dungeon: efek pertarungan

- Kisi: **4 x 2**, ukuran kanvas: **2048 x 1024**, latar transparan, gaya sama semua gambar sebelumnya.

Prompt (tempel setelah Perintah umum):

> Buat satu gambar berisi 8 objek dalam kisi 4 x 2, urut kiri ke kanan lalu atas ke bawah:
> 1. kilatan serangan: tiga garis cakar putih-kuning menyilang.
> 2. perisai bulat biru dengan kilau.
> 3. ledakan bintang emas dan konfeti kecil.
> 4. awan abu-abu dengan tanda silang dan bintang berputar (pusing).
> 5. hati merah besar dengan retakan kecil.
> 6. tanda tabrakan komik: bintang ledak oranye bergerigi.
> 7. ledakan api merah-oranye besar dengan tengkorak kecil di tengah.
> 8. pintu keluar bercahaya hijau dengan panah naik.

Nama bingkai urut sama: `dg_fx_serang`, `dg_fx_hati`, `dg_fx_menang`, `dg_fx_kalah`, `dg_fx_hp`, `dg_fx_pukul`, `dg_fx_bos`, `dg_fx_selesai`

## D6. Dungeon: latar peta (1 gambar besar, bukan kisi)

- Kisi: **1 objek**, ukuran kanvas: **1024 x 3072 (vertikal, bisa di-scroll)**, latar transparan, gaya sama semua gambar sebelumnya.
- Catatan: Satu-satunya gambar yang BUKAN kisi. Latar tidak perlu transparan.

Prompt (tempel setelah Perintah umum):

> Buat satu gambar berisi 1 objek dalam kisi 1 objek, urut kiri ke kanan lalu atas ke bawah:
> 1. latar peta dungeon vertikal tanpa simpul: dari bawah ke atas berganti wilayah: gua, hutan gelap, rawa, gunung api, istana es, kuil awan, dan menara di puncak. Jalan setapak berkelok di tengah sebagai jalur simpul. Warna tiap wilayah sesuai banner. Tanpa teks, tanpa simpul/ikon (simpul dipasang oleh game)..

Nama bingkai urut sama: `dg_peta_latar`

## D7. Hadiah login harian

- Kisi: **4 x 2**, ukuran kanvas: **2048 x 1024**, latar transparan, gaya sama semua gambar sebelumnya.
- Catatan: Tujuh peti makin mewah dari hari 1 sampai 7. Dipakai di kisi 7 hari tab Login.

Prompt (tempel setelah Perintah umum):

> Buat satu gambar berisi 8 objek dalam kisi 4 x 2, urut kiri ke kanan lalu atas ke bawah:
> 1. peti kayu kecil.
> 2. peti kayu bertali.
> 3. peti perunggu.
> 4. peti perak.
> 5. peti emas kecil.
> 6. peti emas berhias permata.
> 7. peti besar emas dengan mahkota dan bintang, bersinar (hari spesial).
> 8. ikon api streak oranye bermata (maskot lucu) .

Nama bingkai urut sama: `hd_hari_1`, `hd_hari_2`, `hd_hari_3`, `hd_hari_4`, `hd_hari_5`, `hd_hari_6`, `hd_hari_7`, `hd_api`

## D8. Hadiah: tanda status & tantangan

- Kisi: **4 x 3**, ukuran kanvas: **2048 x 1536**, latar transparan, gaya sama semua gambar sebelumnya.

Prompt (tempel setelah Perintah umum):

> Buat satu gambar berisi 12 objek dalam kisi 4 x 3, urut kiri ke kanan lalu atas ke bawah:
> 1. stempel centang hijau bulat "sudah diambil".
> 2. kotak kado merah berpita kuning besar.
> 3. piala emas dengan bintang.
> 4. medali perunggu berpita.
> 5. medali perak berpita.
> 6. medali emas berpita.
> 7. gulungan misi dengan segel merah.
> 8. lencana mingguan berbentuk perisai dengan kalender kecil.
> 9. kalender dengan lingkaran penanda.
> 10. tumpukan koin emas.
> 11. ikon poin skill: daun hijau bersinar dengan plus.
> 12. titik merah notifikasi dengan tanda seru.

Nama bingkai urut sama: `hd_centang`, `hd_kado`, `hd_piala`, `hd_medali_perunggu`, `hd_medali_perak`, `hd_medali_emas`, `hd_gulungan`, `hd_lencana`, `hd_kalender`, `hd_koin_tumpuk`, `hd_poin_skill`, `hd_titik_baru`

## D9. Kota: banner 5 kota

- Kisi: **2 x 3 (5 terisi, rasio banner 3:1)**, ukuran kanvas: **2048 x 2048**, latar transparan, gaya sama semua gambar sebelumnya.

Prompt (tempel setelah Perintah umum):

> Buat satu gambar berisi 5 objek dalam kisi 2 x 3 (5 terisi, rasio banner 3:1), urut kiri ke kanan lalu atas ke bawah:
> 1. banner pemandangan Bandung: kota pegunungan sejuk, kebun teh, rumah gaya Eropa kecil, kabut tipis. Tanpa teks..
> 2. banner pemandangan Surabaya: kota pelabuhan, kapal layar, kran pelabuhan, patung ikan-buaya. Tanpa teks..
> 3. banner pemandangan Bali: pura bergerbang belah, pohon kelapa, sawah bertingkat, sesajen. Tanpa teks..
> 4. banner pemandangan Jakarta: kota metropolitan, gedung pencakar langit, monumen tugu, jalan layang. Tanpa teks..
> 5. banner pemandangan Kota Asal: kota kecil hangat dengan toko satwa dan taman. Tanpa teks..

Nama bingkai urut sama: `kota_bandung`, `kota_surabaya`, `kota_bali`, `kota_jakarta`, `kota_pusat`

## D10. Kota: ikon 5 kota + tanda

- Kisi: **4 x 2**, ukuran kanvas: **2048 x 1024**, latar transparan, gaya sama semua gambar sebelumnya.

Prompt (tempel setelah Perintah umum):

> Buat satu gambar berisi 8 objek dalam kisi 4 x 2, urut kiri ke kanan lalu atas ke bawah:
> 1. ikon bulat kecil Bandung: satu landmark sederhana di lingkaran.
> 2. ikon bulat kecil Surabaya: satu landmark sederhana di lingkaran.
> 3. ikon bulat kecil Bali: satu landmark sederhana di lingkaran.
> 4. ikon bulat kecil Jakarta: satu landmark sederhana di lingkaran.
> 5. ikon bulat kecil Kota Asal: satu landmark sederhana di lingkaran.
> 6. koper cokelat dengan stiker (ongkos pindah).
> 7. kunci emas (buka cabang).
> 8. pin lokasi merah (kamu di sini).

Nama bingkai urut sama: `kotaikon_bandung`, `kotaikon_surabaya`, `kotaikon_bali`, `kotaikon_jakarta`, `kotaikon_pusat`, `kota_koper`, `kota_kunci`, `kota_pin`

## D11. Ekspedisi: banner 4 tujuan

- Kisi: **2 x 2 (rasio banner 3:1)**, ukuran kanvas: **2048 x 1365**, latar transparan, gaya sama semua gambar sebelumnya.

Prompt (tempel setelah Perintah umum):

> Buat satu gambar berisi 4 objek dalam kisi 2 x 2 (rasio banner 3:1), urut kiri ke kanan lalu atas ke bawah:
> 1. banner Hutan Hujan: hutan hujan lebat, pohon raksasa, burung tropis. Tanpa teks..
> 2. banner Pesisir & Karang: pantai dan terumbu karang, ombak, bintang laut. Tanpa teks..
> 3. banner Pegunungan Liar: puncak batu bersalju, tebing, elang. Tanpa teks..
> 4. banner Rimba Misterius: rimba berkabut, kuil kuno, gunung berapi di kejauhan. Tanpa teks..

Nama bingkai urut sama: `exp_hutan`, `exp_laut`, `exp_gunung`, `exp_rimba`

## D12. Ekspedisi: perlengkapan dan koleksi

- Kisi: **4 x 3**, ukuran kanvas: **2048 x 1536**, latar transparan, gaya sama semua gambar sebelumnya.

Prompt (tempel setelah Perintah umum):

> Buat satu gambar berisi 12 objek dalam kisi 4 x 3, urut kiri ke kanan lalu atas ke bawah:
> 1. ransel petualang penuh perbekalan.
> 2. gulungan peta harta dengan tanda X.
> 3. kompas emas.
> 4. tenda kemah kecil.
> 5. Buku Koleksi tertutup bersampul hijau dengan jejak kaki.
> 6. Buku Koleksi terbuka dengan gambar siluet hewan.
> 7. siluet hitam hewan misterius dengan tanda tanya (spesies belum ditemukan).
> 8. awan hujan dengan ransel kosong (ekspedisi gagal).
> 9. karyawan chibi pulang membawa karung hewan, tersenyum.
> 10. karyawan chibi berjalan membawa tongkat (animasi 1).
> 11. karyawan chibi berjalan, kaki bertukar (animasi 2).
> 12. stempel "lengkap" berbentuk bintang.

Nama bingkai urut sama: `exp_ransel`, `exp_peta`, `exp_kompas`, `exp_tenda`, `exp_buku`, `exp_buku_buka`, `exp_siluet`, `exp_gagal`, `exp_pulang`, `exp_jalan1`, `exp_jalan2`, `exp_stempel`

## D13. Prestise (musim baru)

- Kisi: **5 x 2**, ukuran kanvas: **2048 x 1024**, latar transparan, gaya sama semua gambar sebelumnya.
- Catatan: lima bonus prestise memakai ikon pgold, pcust, pgudang, pslot, pmodal.

Prompt (tempel setelah Perintah umum):

> Buat satu gambar berisi 10 objek dalam kisi 5 x 2, urut kiri ke kanan lalu atas ke bawah:
> 1. mahkota emas bertatahkan permata merah.
> 2. Poin Legenda: koin emas bersayap bertanda bintang.
> 3. bintang emas besar berkilau dengan pita.
> 4. api musim baru biru-emas dengan percikan.
> 5. gerbang cahaya musim baru.
> 6. ikon lidah emas (bibir tersenyum emas).
> 7. ikon corong pengumuman.
> 8. ikon gudang berdaun emas.
> 9. ikon dua orang berdampingan (slot karyawan).
> 10. ikon kantong uang emas (modal awal).

Nama bingkai urut sama: `pr_mahkota`, `pr_poin`, `pr_bintang`, `pr_api`, `pr_gerbang`, `pr_pgold`, `pr_pcust`, `pr_pgudang`, `pr_pslot`, `pr_pmodal`
