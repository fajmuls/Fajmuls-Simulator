# Aset V2: perbaikan interior dan peta kebun baru (3 Des 2026)

Status: interior sekarang sudah terpasang dari gambar yang dikirim. Dokumen ini berisi apa yang perlu dibuat ulang, bagian mana yang diperbaiki, dan prompt tiap gambar.

## 1. Masalah yang ditemukan (jujur)
1. **Rasio gambar salah dari saran saya.** Interior kemarin saya minta 3:4 (0,75). Area permainan di HP sebenarnya sekitar 2:3 (0,65: 412x670 setelah dikurangi bilah atas dan dock). Akibatnya ada pita kosong di atas dan bawah yang saya isi warna rumput/kayu. Itu "akal" saya dan memang jelek.
   - Sementara: kamera sekarang memperbesar sedikit sampai pita hilang (tepi kiri-kanan terpotong sampai 17% di layar sempit).
   - Permanen: buat ulang dengan rasio **2:3** (lihat 3).
2. **Kebun: gambar lahan ditimpa.** Sebelumnya kolam/petak/kandang PNG ditempel di atas petak yang sudah tergambar di peta. Sudah saya hapus; sekarang petak gambar peta dipakai apa adanya dan hanya diberi: nama, level, isi hewan/tanaman, bilah waktu, dan lapisan gelap + gembok untuk lahan terkunci.
3. **Kebun terasa kaku.** Dua kolom kiri-kanan yang persis cermin. Karena petak asli sudah dipakai, tampilan kebun ditentukan gambar petanya, jadi peta kebun baru layak dibuat (lihat 2).

## 2. Peta Kebun baru (prioritas 1)
Tata letak boleh berbeda total. Syarat teknis agar kode bisa memasang isi:
- Rasio **2:3**, 1200x1800 px. Pandangan miring 3/4 (bukan murni dari atas). Tanpa karakter, hewan, teks, atau papan bertulisan.
- **10 petak kosong**: 5 jenis x 2. Jenisnya harus mudah dibedakan dari bentuk: kolam air, petak tanah tanam, kandang berpagar jerami (hewan kecil), sangkar kayu berjaring (burung), terarium pasir berbatu (reptil).
- Tiap petak berbingkai jelas (tepi batu/pagar/papan), alasnya datar dan kosong, ukuran sekitar **34% lebar x 9% tinggi** (kolam boleh 38% x 10%). Isi (ikan, hewan) digambar kode di dalamnya, jadi bagian dalam tidak boleh berisi dekorasi besar.
- Satu jalan setapak yang jelas menuju **gerbang di bawah** (pintu keluar, bagian bawah 10%). Boleh berkelok, asalkan setiap petak punya sisi yang menghadap jalan (karakter berdiri di jalan, di samping petak).
- Susunan **jangan cermin**: contoh di bawah (selang-seling tinggi dan ukuran, ada bukit kecil, jembatan, kincir, pohon besar). Bagian atas boleh diganti apa saja (pegunungan, rumah kebun, air terjun) selama bagian atas 12% bebas.
- Petak boleh kiri-kanan, boleh berbeda tinggi. Setelah gambar jadi, saya hanya perlu 10 titik pusat dan 5 ukuran petak.

Usulan susunan (pusat petak dalam % gambar):
| Petak | Pusat (x, y) | Catatan |
|---|---|---|
| Kolam 1 | 30%, 14% | kolam besar di kaki pegunungan/air terjun |
| Kolam 2 | 72%, 19% | agak lebih rendah dan lebih kecil |
| Petak tanah 1 | 70%, 31% | dekat kincir/lumbung (tanpa teks) |
| Petak tanah 2 | 28%, 35% | |
| Kandang 1 | 29%, 49% | berpagar jerami |
| Kandang 2 | 71%, 52% | |
| Sangkar 1 | 72%, 64% | di bawah pohon besar |
| Sangkar 2 | 28%, 68% | |
| Terarium 1 | 30%, 81% | pasir, batu, kaktus kecil di luar bingkai |
| Terarium 2 | 70%, 84% | |
| Gerbang | 50%, 94% | pintu kayu ganda; jalan setapak menuju ke sini |

### Prompt peta kebun
```
[GAYA ACUAN dari ASET_BERIKUTNYA.md, tempel di sini]
A cozy farm garden viewed from a 3/4 oblique angle (looking down ~40 degrees), portrait 2:3 composition, full-bleed to the canvas edges
(no margins, no black bars, no letterbox). Hand-painted look, thick dark-brown outlines.
Top 14%: distant background of small green hills, a few big trees, blue sky with soft clouds, and a small waterfall flowing into the first pond.
A winding dirt path with flat stepping stones runs from the wooden double gate at the bottom center (stone arch, closed doors) up to the top,
gently curving left and right. Beside the path are TEN empty habitat slots, staggered (not mirrored), each with a clear border and a flat empty floor:
two stone-rimmed ponds with water lilies (top), two tilled-soil vegetable beds with wooden edging, two straw-floored animal pens with low wooden fences,
two raised wooden aviary platforms with fine wire mesh and posts, two sandy reptile terrariums with a low stone wall and a few rocks.
Slots about 34% wide and 9% tall, centers at approximately: (30,14) (72,19) (70,31) (28,35) (29,49) (71,52) (72,64) (28,68) (30,81) (70,84) in percent.
Every slot floor is EMPTY and flat: no plants, no animals, no props, no signs inside the slot (decoration only OUTSIDE the slot borders).
No characters, no animals, no text or letters, no numbers, no UI, no watermark.
Output 1200x1800.
```
Cek hasil: 10 petak terlihat, tepi petak tegas, gerbang jelas, tidak ada teks/papan, gambar penuh sampai tepi.

## 3. Interior lain: dibuat ulang rasio 2:3 (prioritas 2)
Untuk Toko, Pasar, Rumah Pet, dan Balai: **perluas gambar yang sudah ada** (outpaint), jangan buat ulang dari nol, supaya semua titik tempel tetap. Gambar sekarang 1086x1448. Targetnya **1086x1629 (2:3)**: tambah 90 px di atas dan 91 px di bawah. Jangan menarik/meregangkan.

Prompt (tempel gambar sendiri sebagai referensi, mode outpaint/extend atau "generative expand"):
```
Extend this exact image to a taller 2:3 portrait canvas (1086x1629). Keep every existing pixel unchanged.
Add 90 px of new content ABOVE and 91 px BELOW only, continuing the same scene seamlessly, same art style, same lighting, same outline thickness.
Top: continue the upper part of the scene (ceiling beams / roof edge / treetops / sky as appropriate). Bottom: continue the lower part
(floor planks, the door threshold and welcome mat, bushes/grass outside the door). Do not change the door position, do not add characters, text, or new furniture.
```
Per gambar, lanjutan di sisi atas dan bawah:
| Gambar | Atas (tambahan) | Bawah (tambahan) |
|---|---|---|
| Toko | balok kayu langit-langit dan tepi atap | lantai kayu, ambang pintu, keset, rumput di luar pintu |
| Pasar | dahan pohon, langit | jalan tanah, rumput, semak berbunga di luar gerbang |
| Rumah Pet | balok kayu atap miring, genteng merah | lantai, ambang pintu, keset, semak |
| Balai | balok kayu dan lengkung atap, spanduk lebih panjang | lantai batu, ambang pintu, keset biru |

Kalau hasil outpaint jelek, alternatifnya generate ulang di rasio 2:3 dengan prompt interior lama (di `ASET_BERIKUTNYA.md`) dan ubah kalimat ukuran jadi "1200x1800, portrait 2:3, full-bleed".
Nama berkas: `interior_toko_v2.png`, `interior_pasar_v2.png`, `interior_pet_v2.png`, `interior_balai_v2.png`, `interior_kebun_v2.png`.

## 4. Dekorasi tingkat petak kebun (opsional, setelah peta kebun)
Karena petak dipakai apa adanya, kenaikan level tidak lagi mengganti gambar. Supaya tetap terasa naik tingkat, kode akan menambah **dekorasi kecil** di tepi petak. Perlu satu lembar sprite transparan per jenis: 3 tingkat x 5 jenis = 15 benda, masing-masing 256x256, latar transparan atau putih polos.
| Jenis | Tingkat 1 | Tingkat 2 | Tingkat 3 |
|---|---|---|---|
| Kolam | teratai kecil | air mancur kecil | air mancur batu + lampu |
| Petak tanah | papan nama kosong | orang-orangan sawah | tong air + atap kecil |
| Kandang | tumpukan jerami | rumah kecil/kandang mini | lampu gantung + tempat makan |
| Sangkar | ayunan burung | ranting dan sarang | lonceng angin + lampu |
| Terarium | batu kecil | lampu pemanas | pohon kaktus + batu besar |

Prompt (satu lembar per jenis, 3 benda berderet):
```
[GAYA ACUAN]
A sprite sheet with 3 small decorative objects in a row on a plain white background, each about 256x256, no overlap, no shadows on the ground,
no text. Theme: <JENIS>. Object 1 is simple, object 2 is nicer, object 3 is the fanciest. Same 3/4 oblique view and outline style as the farm map.
Objects: <isi dari tabel baris JENIS: tingkat 1, 2, 3>.
```

## 5. Yang masih belum ada (karakter)
- Pak Pasar (NPC), Hero sheet 2 sudah ada tetapi belum dipasang. Sheet baru tidak diminta untuk sekarang.
- Pelanggan VIP/kolektor/pelit/anak/lansia dan tikus: sudah terpasang.

## 6. Urutan pengerjaan
1. Peta Kebun baru (2). Saya pasang dalam sekali jalan (10 titik, ukuran petak, jalan, gerbang).
2. Interior 2:3 (3). Saya sesuaikan titik tempel dengan satu rumus (tambah 90 px atas).
3. Dekorasi tingkat (4), bila diinginkan.
