# Aset yang Masih Dibutuhkan (3 Des 2026)

Aturan umum untuk SEMUA gambar: gaya sama dengan peta utama (kartun hangat, garis tepi cokelat tua tebal, warna jenuh), tanpa karakter, hewan, teks, huruf, UI, vinyet, atau kabut. Hasil PNG, lalu kirim apa adanya; kode yang menyesuaikan.

## 1. Sudah terpasang dan terpetakan
| Aset | Status |
|---|---|
| Peta utama (`peta_hub`, 1400x1000, lantai kayu diganti rumput) | dipakai di hub, tabrakan sudah dipetakan |
| Hero sheet 1 (jalan 4 arah) | dipakai penuh |
| 11 karyawan (diam + jalan) | dipakai; baris pose kerja dan reaksi BELUM dipakai |
| 4 pelanggan (diam + jalan) | dipakai; hanya 4 tampilan untuk 4 jenis pelanggan |
| Hero sheet 2 (bawa kotak, serah terima, main kucing, sorak, hitung uang) | tersimpan, BELUM dipakai |
| Tempat berlevel `tempat_*_1..3` (kolam, kebun, kandang, sangkar, terarium) | dipakai; versi terkunci dibuat kode (bayangan gelap + gembok) |
| Rak 5 kategori, kasir, telur biasa/emas/berlian (3 tahap + pecah), pet 13 jenis x 3 evolusi | sudah ada di atlas, telur TIDAK perlu dibuat lagi |
| Audio v2 (3 BGM + 15 efek) | terpasang |

## 2. Yang masih kurang (urut prioritas)
**Prioritas 1: interior 5 tempat (membuka layout "pas satu layar")**
| File | Ukuran | Isi |
|---|---|---|
| `interior_toko.png` | 1500x2000 (3:4 tegak) | lihat 4.1 |
| `interior_kebun.png` | 1500x2000 | lihat 4.2 |
| `interior_pasar.png` | 1500x2000 | lihat 4.3 |
| `interior_pet.png` | 1500x2000 | lihat 4.4 |
| `interior_balai.png` | 1500x2000 | lihat 4.5 |

Kenapa tegak 3:4: layar HP tegak sekitar 3:4, jadi interior mengisi layar tanpa geser dan tanpa ruang kosong. Peta utama tetap 7:5 karena memang digeser.

**Prioritas 2: karakter tambahan (sheet 8 kolom x 3 baris, latar putih, menghadap kanan, sama seperti sheet yang sudah dikirim)**
| File | Isi |
|---|---|
| `anim_pelanggan_vip_1/2.png` | 2 tampilan VIP (jas/gaun elegan, aksesori emas, dagu terangkat) |
| `anim_pelanggan_kolektor_1/2.png` | 2 tampilan kolektor (jaket penjelajah, kaca pembesar/buku catatan, antusias) |
| `anim_pelanggan_pelit_1/2.png` | 2 tampilan si pelit (alis berkerut, tas kecil digenggam erat) |
| `anim_pelanggan_biasa_5/6.png` | 2 tampilan biasa lagi (anak kecil dengan balon; kakek/nenek dengan tongkat) |
| `anim_npc_pak_pasar.png` | Pak Pasar/Manajer: diam, bicara, melambai, menunjuk, mengangguk, kaget, tertawa |
| `anim_tikus.png` | tikus pencuri: lari 8 frame, mengendap, menggigit karung, kabur, tertangkap |

Isi 3 baris: baris 1 = diam 4 frame (diam, kedip, bicara, kaget) + 4 frame aksi; baris 2 = jalan 8 frame; baris 3 = reaksi (senang, marah, sedih, suka).

**Prioritas 3: pelengkap (opsional, kode punya cadangan)**
| File | Isi |
|---|---|
| `peta_utama_hd.png` | 2800x2000, peta sekarang lebih tajam, tanpa lantai kayu depan toko (kalau tidak, kode tetap memakai versi sekarang) |
| `pintu_terbuka_<tempat>.png` | pintu toko/pasar/pet/balai dalam keadaan terbuka, latar transparan (opsional, pintu sekarang dibuat kode) |
| `gembok.png` | gembok besi 128x128 transparan untuk lahan dan rak terkunci |
| `rak_terkunci.png` | rak kosong berantai/tergembok 256x256 untuk kategori yang belum dibuka |

## 3. Gaya acuan (tempel di awal SEMUA prompt)
```
Cozy cartoon farm-town game art in the style of Hay Day / Stardew-like mobile games.
Thick dark-brown outlines (3-4 px at 1500 px width), flat cel shading with soft gradients,
saturated friendly colors. Palette: warm wood #b9854a and #7a4a22, cream #fff6dc, roof red #d94b3d,
roof blue #2f6fb5, grass green #72b04a, dirt path #d9a65a, stone gray #b8b1a3.
Camera: 3/4 oblique view, looking down about 35-40 degrees from horizontal (NOT pure top-down, NOT isometric diamond).
The back wall is visible at the top, the floor recedes slightly toward the wall. Light from top-left, soft shadows to bottom-right.
No characters, no animals, no text, no letters, no numbers, no UI, no watermark, no vignette, no fog.
Leave the marked areas EMPTY (flat floor only) because game objects are placed there by code.
Portrait 3:4, 1500x2000 px.
```

## 4. Prompt per tempat dan titik tempel (persen terhadap lebar x tinggi gambar)

### 4.1 Interior Toko
```
[GAYA ACUAN]
Inside a charming pet shop, single open room. Top 28% is the back wall: cream plaster with wooden beams,
two round-top windows letting in warm light, a hanging wooden shop sign blank (no text), small potted plants on the sill, a paw-print
wall decoration. Warm honey-colored wooden plank floor fills the rest, planks running left-right with gentle perspective,
a long red runner rug down the center from the bottom door up to the middle. Left and right side walls are thin wooden
edges with a small baseboard, trimmed with leafy plants in the lower corners. At the bottom center, a wooden doorway
opening with a welcome mat, seen from inside (green outside visible through the open door).
Keep EMPTY flat floor: a row across 40% of the height, the right area around x 80% y 66%, and the central aisle.
```
Titik tempel: 5 rak sejajar dasar di y 40%, x = 12, 31, 50, 69, 88%. Kasir x 80%, y 66%. Pintu x 50%, y 96%. Antrean dari pintu ke kasir di sepanjang x 50-80%. Pintu keluar (kode) menimpa pintu gambar.

### 4.2 Interior Kebun (semua tempat terpadu: 5 jenis x 2 lahan)
```
[GAYA ACUAN]
A sunny walled farm yard seen from a 3/4 oblique view, divided into FIVE horizontal terraces stacked from top to bottom,
each terrace a different habitat zone separated by low wooden fences and a short stone path:
row 1 (y 12%) a pond area with two empty water-lily ponds side by side;
row 2 (y 29%) a vegetable bed area with two empty tilled soil plots;
row 3 (y 46%) a small-animal pen area with two empty fenced hay yards;
row 4 (y 63%) a bird area with two empty wooden aviary bases;
row 5 (y 80%) a reptile area with two empty sandy terrarium pads with rocks.
Every empty spot is a flat unoccupied ground patch about 36% wide and 12% tall, centered at x 27% and x 73%.
A winding dirt path joins the rows in the middle. A big wooden gate with a small stone arch at the bottom center (y 95%).
Top edge: tree line and a sign post blank. Left/right edges: hedges and flowers. Warm grass, dirt, fences. Do not draw any buildings on the empty spots.
```
Titik tempel (tengah lahan): baris kolam y 12%, kebun 29%, kandang 46%, sangkar 63%, terarium 80%; lahan 1 di x 27%, lahan 2 di x 73%. Gerbang keluar x 50%, y 95%. Karakter berjalan di jalur tengah dan di depan tiap lahan.

### 4.3 Interior Pasar
```
[GAYA ACUAN]
A lively open-air market square enclosed by a low stone wall and a big wooden entry arch at the bottom center (blank banner, no text).
Cobblestone ground in cream and gray with a dirt lane down the middle. Three EMPTY stall pads (flat paved
rectangles, no stalls drawn): left-middle, right-middle, and a larger one at the top center under a striped
red-white awning frame without goods. Decorative only: wooden barrels, crates, flower pots, lamp posts at the corners,
hanging bunting strings across the top. A fountain-free open plaza in the center. Grass and trees beyond the walls at the top corners.
```
Titik tempel: lapak Hewan x 28%, y 46%; lapak Pakan x 72%, y 46%; lapak Lisensi (Saudagar) x 50%, y 22%; Pedagang berdiri di depan lapak Hewan. Gerbang keluar x 50%, y 95%.

### 4.4 Interior Rumah Pet
```
[GAYA ACUAN]
Inside a cozy wooden pet-house lodge with a thatched/red tile roof beam visible at the top. Back wall: wooden
paneling with a large round window, shelves with empty glass jars and woven baskets (no animals), a hanging lantern.
Floor: warm planks with a big round blue-and-cream carpet in the center-bottom (the play area) with paw pattern.
Three EMPTY round stone/wood pedestals with soft glowing cushions in a gentle arc across the middle (left, center-high, right).
A tall empty bookshelf on the left wall (for the collection book). Plants, a cat bed and a bone-shaped rug as decor, all empty of pets.
Bottom center: wooden doorway with mat.
```
Titik tempel: 3 pedestal telur: biasa x 20%, y 50%; emas x 50%, y 40%; berlian x 80%, y 50%. Karpet area pet x 50%, y 72% (pet milik berkeliaran di sini). Rak buku koleksi x 10%, y 30%. Pintu x 50%, y 96%.

### 4.5 Interior Balai (pusat Dunia)
```
[GAYA ACUAN]
Inside a grand town hall, tall back wall with a big round clock in the center top (hands at ten and two, no numbers),
two blue banners with paw emblem (no text), a large framed world map on the wall without writing.
Stone-and-wood floor with a long blue carpet down the center to a reception desk at the top center (empty, no person).
Left: an EMPTY big cork notice board (for missions). Right: an EMPTY stone pedestal with a golden stand (for prestige trophies).
Center-low: a round wooden table with a blank map spread out (for expeditions). Flags, pillars, potted plants at the sides.
Bottom center: double wooden doors with a mat.
```
Titik tempel: Pak Pasar/Manajer x 50%, y 24% di balik meja; papan misi x 14%, y 44%; meja ekspedisi x 50%, y 58%; podium prestise x 86%, y 44%. Pintu x 50%, y 96%.

## 5. Prompt sheet karakter tambahan (tempel gaya acuan + gambar sheet yang sudah ada sebagai referensi)
```
Character sprite sheet, 8 columns x 3 rows on a pure white background, one chibi character, same art style, line weight,
proportions and head-to-body ratio as the attached reference sheet. Character faces RIGHT (3/4 side view) in every frame.
Row 1: idle, blink, talking, surprised, then 4 character-specific action poses.
Row 2: 8-frame walk cycle (contact, down, passing, up; both arms swing).
Row 3: 8 reactions: happy cheer, angry, sad, love, laughing, thinking, shy, tired.
Consistent character and clothes in all 24 cells, feet on the same baseline in every cell, no cell overlap, no shadows on the ground.
Character: <ISI DI SINI>
```
Isi `<ISI DI SINI>`: (a) VIP perempuan: gaun/blazer ungu tua dengan aksesori emas, tas tangan kecil, wajah angkuh anggun; (b) VIP laki-laki: jas biru tua + dasi emas, topi fedora, tongkat; (c) kolektor: rompi penjelajah cokelat, topi, kaca pembesar dan buku catatan; (d) kolektor wanita: syal ungu, kamera tua; (e) si pelit: kacamata, alis berkerut, memeluk dompet; (f) si pelit wanita: kupon di tangan, tas jaring; (g) anak kecil: kaus kuning, balon merah; (h) kakek/nenek: tongkat, topi rajut. Tikus: ukuran 1/4 karakter, 8 kolom x 2 baris, lari, mengendap, menggigit karung, kabur.

## 6. Yang saya kerjakan tanpa aset baru (tidak perlu kamu buat)
Pose kerja dan reaksi dari sheet yang sudah ada, hero sheet 2 (bawa kotak, serah terima, hitung uang), pintu/air/daun/siang-malam lewat kode, versi terkunci lahan dan rak, pecahan telur dan hatch (sudah ada), tabrakan dan titik tempel dari tabel di atas begitu gambar interior tiba.
