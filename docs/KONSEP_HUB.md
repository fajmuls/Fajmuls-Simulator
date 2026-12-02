# Konsep Hub: Peta Utama + Interior per Tempat (2 Des 2026)

Status: KONSEP, menunggu keputusan di bagian "Keputusan yang dibutuhkan". Belum ada kode game yang diubah (kecuali paket audio v2 yang sudah terpasang).

## 1. Penilaian layout sekarang
- Layout lama (satu dunia 1400x1000 berisi toko, kolam, kandang, pasar, pet sekaligus) memang salah arah: semua hal bertumpuk di satu layar sehingga peta terasa penuh, rak/halaman saling tabrak, dan hari berjalan sambil karakter bisa pergi ke kebun.
- Gambar peta baru dari kamu (`tools/aset/anim_sumber/peta_utama_v1.webp`, 1484x1060) sudah satu lanskap utuh dengan pohon menyatu, miring ringan, dan susunannya hampir sama dengan layout lama (balai atas tengah, kolam kiri atas, kebun/kandang kanan atas, plaza air mancur, pasar kiri, rumah pet kanan, toko bawah tengah). Rasio 1.40 sama dengan dunia 1400x1000 (skala 1.06), jadi koordinat lama tinggal diskalakan.
- Usulan: gambar ini DIPAKAI sebagai Peta Utama (hub). Yang berubah hanya perannya: bukan tempat kerja, tapi tempat memilih tujuan.

## 2. Alur layar
```
            +----------------- PETA UTAMA (hub) -----------------+
            |  karakter berjalan, hari TIDAK berjalan             |
            |  tap / datangi pintu bangunan                        |
            +--+-------+--------+--------+---------+--------------+
               |       |        |        |         |
            Toko     Pasar    Kebun     Pet      Balai
               \_______\________|________/_________/
                  tiap perpindahan = LAYAR LOADING (0,8-1,2 dtk)
```
- Tiap tempat punya peta/layout sendiri (gambar interior 3/4 miring + koordinat tabrakan sendiri).
- Layar loading memakai `latar_loading`, `loading_kucing`, bar, dan tip singkat. Ada SFX klik dan BGM mengikuti tempat (toko = BGM_Toko, hub/pasar/pet = BGM_Menu, petualangan tetap).
- Tombol bawah (menu) tetap bisa jadi jalan pintas, tapi tetap lewat layar loading dan tetap tunduk pada aturan hari (lihat 3).

## 3. Aturan hari (inti permintaanmu)
1. Di luar toko, waktu hari tidak berjalan (fase `idle`). Belanja di pasar, tanam/panen di kebun, gacha pet, dan menu lain hanya bisa di fase ini.
2. Tekan bangunan Toko: loading, lalu karakter muncul di dalam toko. Di sana tombol "Buka Toko" memulai hari.
3. Selama hari berjalan karakter DIKUNCI di toko: tombol keluar/menu perjalanan nonaktif dengan keterangan "Selesaikan hari dulu". Keluar hanya setelah hari selesai (atau Tutup Toko).
4. Akibatnya stok tidak bertambah dari luar saat hari jalan. Mesin (`engine.js:352`) sudah menolak aksi non-idle, jadi aturan ini cukup ditegakkan di navigasi, bukan ditulis ulang.
5. Setelah hari selesai: ringkasan hari, lalu bebas keluar ke hub.

## 4. Tempat dan isinya
| Tempat | Isi layout | Catatan |
|---|---|---|
| Peta Utama | jalan, plaza, air mancur, 5 pintu tujuan, papan arah | karakter jalan, tabrakan pohon/bangunan |
| Toko | rak per kategori, kasir, antrean, pintu, karyawan kasir/pramuniaga/satpam/badut | satu-satunya tempat hari berjalan |
| Pasar | lapak pakan, lapak hewan, papan harga, pedagang/saudagar | tab pakan/hewan sebelum scroll (aturan lama) |
| Kebun | dua zona: Kolam (kolam 1/2/3, racikan) dan Kandang (sangkar/kandang burung, reptil, kecil) | petani, perawat bekerja di sini |
| Rumah Pet | 3 etalase telur (telur 1, 2, 3 dengan harga), inventori pet, buku koleksi, area animasi menetas | SFX_Telur_Retak lalu SFX_Hatch saat menetas |
| Balai | Dunia: ekspedisi, prestise, kota, misi, cerita | pakai banner `eksp_*`, `pres_*`, `kota_*` yang sudah terpasang |

## 5. Pembagian: dikodekan vs butuh aset
Prinsip: gambar statis dari aset, semua yang bergerak/berubah dibuat kode supaya hidup dan natural.

Dibuat dengan KODE (tidak perlu aset baru)
- Pintu: ayun buka/tutup saat karakter mendekat, bunyi lonceng, papan BUKA/TUTUP, lampu jendela menyala saat malam.
- Jam balai (jarum mengikuti jam hari), air mancur memercik, air kolam beriak dan ikan berenang (sprite ikan yang ada), daun/pohon bergoyang lembut, kunang-kunang malam, bayangan karakter, debu langkah, lampu taman menyala, tint siang/sore/malam.
- Hewan di kandang: burung loncat kecil, kepala mengangguk (dari sprite yang ada).
- Tabrakan, urutan kedalaman (karakter lewat di belakang atap/tajuk pohon lewat lapisan mask yang dibuat dari koordinat).

Butuh ASET dari kamu (tiap prompt akan saya tuliskan setelah keputusan di bagian 7)
| Aset | Ukuran | Isi |
|---|---|---|
| `interior_toko.png` | 2100x1500 (7:5) | dinding belakang + lantai kayu miring, tanpa rak/kasir/karakter, pintu di bawah tengah |
| `interior_pasar.png` | 2100x1500 | area lapak kosong, jalan tengah, tanpa lapak berisi (lapak dipasang terpisah) |
| `interior_kebun.png` | 2100x1500 | kiri kolam (3 petak kolam kosong), kanan kandang (petak/kandang kosong), pagar |
| `interior_pet.png` | 2100x1500 | ruang rumah pet, 3 meja etalase telur kosong, karpet, rak koleksi |
| `interior_balai.png` | 2100x1500 | aula balai: papan misi, meja ekspedisi, patung |
| `peta_utama_hd.png` | 2800x2000 | (opsional) versi lebih tajam dari peta sekarang, tanpa lantai kayu toko |
| telur 1/2/3 | 256x256 | tiga telur beda tier, dengan retakan bertahap (3 frame) |
| pintu terbuka (opsional) | per bangunan | hanya jika pintu hasil kode terlihat kurang natural |

Semua gambar: sudut pandang miring 3/4 (dinding belakang kelihatan, bukan murni dari atas), tanpa karakter, tanpa teks.

## 6. Animasi karakter dari sheet yang kamu kirim
Sheet (1536x1024, 8 kolom, latar putih) sudah disimpan di `tools/aset/anim_sumber/`. Hasil pembacaan:
- Hero 1: baris 1 = depan (diam, kedip, bicara) dan belakang; baris 2 = samping kanan (diam + jalan 7 frame); baris 3 = jalan belakang 8 frame; baris 4 = jalan depan 8 frame. Kiri = cermin dari kanan. Jadi jalan 4 arah lengkap.
- Hero 2: baris 1 = jalan bawa kotak (kanan); baris 2 = serah terima ke pelanggan + sorak; baris 3 = main dengan kucing; baris 4 = sorak + hitung uang.
- Karyawan (11): peramal, saudagar, pedagang, promotor, petani, perawat, satpam, penjaga (helm), badut, pramuniaga, kasir. Tiap sheet: baris 1 diam + aksi kerja, baris 2 jalan 8 frame (menghadap kanan, kiri = cermin), baris 3 reaksi.
- Pelanggan: 4 sheet (A pria jaket biru berkacamata, B pria kemeja abu, C gadis kuning berambut panjang, D gadis kaus merah): diam, jalan, senang/marah.
- Kekurangan: karyawan dan pelanggan belum ada pose depan/belakang (hanya samping), pelanggan baru 4 tampilan dari 8 jenis, Pak Pasar (NPC), tikus pencuri, dan efek peta belum ada sheet-nya.
- Latar sheet putih, bukan transparan. Pemotongan: bagi per sel, hapus putih dengan flood-fill dari tepi (garis tepi gelap melindungi bagian dalam seperti seragam putih perawat), pusatkan di garis kaki, simpan ke atlas `anim`.

## 7. Keputusan yang dibutuhkan
1. Peta Utama: pakai gambar yang kamu kirim, atau minta generate ulang tanpa lantai kayu di depan toko?
2. Pertumbuhan hewan/tanaman: tetap waktu nyata (panen hanya di luar hari), atau hanya maju saat hari game berjalan?
3. Jalan pintas menu bawah: tetap ada lewat loading, atau pindah tempat hanya lewat peta?
4. Karyawan kebun (petani, perawat, satpam kolam) dan pencuri saat hari berjalan: bekerja di latar tanpa tampilan (usulan), atau dipindah ke dalam toko?

### Keputusan (2 Des 2026)
1. Peta Utama: pakai gambar yang dikirim; lantai kayu depan toko ditutup kode.
2. Pertumbuhan: waktu nyata; panen hanya di luar hari.
3. Menu bawah: tetap ada sebagai pintasan lewat loading, terkunci saat hari berjalan.
4. Karyawan kebun dan pencuri saat hari berjalan: bekerja di latar, hasil lewat notifikasi dan ringkasan hari.

## 8. Rencana tahap (push tiap tahap)
- Tahap 1: manajer layar + loading + Peta Utama (pakai gambar sekarang) + Toko (dikunci saat hari). Karakter jalan 4 arah dari sheet hero.
- Tahap 2: Pasar, Kebun (kolam + kandang), Rumah Pet (telur 1/2/3) sebagai layar sendiri.
- Tahap 3: animasi karyawan dan pelanggan dari sheet, efek kode (pintu, air, daun, malam).
- Tahap 4: Balai (Dunia), uji menyeluruh di HP, perapian suara per tempat.

Risiko: perubahan ini menyentuh `WorldScene.js` (1196 baris) yang juga disentuh agen lain (habitat, gacha, petualangan). Sebelum Tahap 1 perlu pembagian jelas supaya tidak bentrok.
