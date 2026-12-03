# Aset V3: generate baru (peta utama + 5 interior)

Tujuan: satu kali generate semua gambar, lalu langsung dipasang, **tanpa kode penutup/akal** dan tanpa mengganti satu-satu.
Semua prompt di bawah sudah lengkap (gaya acuan sudah ada di dalam tiap prompt): tinggal salin, tempel ke generator, simpan hasilnya.
Gambar ini menggantikan `peta_utama`, `interior_toko`, `interior_kebun`, `interior_pasar`, `interior_pet`, `interior_balai` (dan dokumen `ASET_V2.md` bagian 2-3).

## Ringkas: apa yang berubah dibanding gambar sekarang
| Gambar | Ukuran | Alasan dibuat baru |
|---|---|---|
| Peta Utama | 2800x2000 (7:5) | Lantai kayu depan toko tidak ada lagi (sekarang saya tutup dengan kode), papan nama kosong, pagar luar pohon rapat, 7 pintu jelas |
| Toko | 1200x1800 (2:3) | Rasio pas layar HP (tanpa pita kosong), area rak/kasir/antrean kosong yang tepat |
| Kebun | 1200x1800 (2:3) | Tata letak tidak cermin, 10 petak jelas dan kosong, tanpa papan bertulisan |
| Pasar | 1200x1800 (2:3) | Tiga lapak LENGKAP dengan dagangan dan papan gambar (sekarang lapak dan papan saya buat dengan kode) |
| Rumah Pet | 1200x1800 (2:3) | Tiga alas telur kosong dengan papan harga (telur diambil dari aset telur yang sudah ada, bukan gambar kode) |
| Balai | 1200x1800 (2:3) | Rasio 2:3, jam tanpa angka/jarum agar jarum jam digerakkan kode |

Aturan semua gambar: tanpa karakter/hewan/teks/angka, penuh sampai ke tepi (tanpa bingkai atau pita hitam), pandangan miring 3/4.
Setelah hasilnya jadi, kirim ke saya dengan nama berkas: `peta_utama_v3`, `interior_toko_v3`, `interior_kebun_v3`, `interior_pasar_v3`, `interior_pet_v3`, `interior_balai_v3`.
Tips: jika generator tidak bisa 1200x1800 persis, boleh ukuran lain asal rasio 2:3 (peta utama rasio 7:5). Jangan di-crop setelah generate; kirim apa adanya.

## Titik penting Peta Utama (persen dari lebar x tinggi), untuk pengecekan hasil
| Tujuan | Pintu | Catatan |
|---|---|---|
| Balai | 50%, 27% | bangunan terbesar, atas tengah |
| Kebun (gerbang kiri) | 19%, 40% | gerbang kayu + pagar |
| Kandang (gerbang kanan) | 81%, 40% | lumbung merah |
| Plaza + air mancur | 50%, 42% | tengah |
| Pasar | 19%, 65% | |
| Rumah Pet | 85%, 69% | |
| Toko | 50%, 70% | pintu menghadap bawah; tanah depan pintu polos |
Cek hasil: 7 titik itu mudah dikenali, jalan menyambung ke tiap pintu, tidak ada lantai kayu/dek di tanah, tepi gambar berupa pohon rapat.


## 1. Peta Utama (2800x2000)
```
Cozy cartoon farm-town mobile game art, in the style of Hay Day / Stardew-like games.
Thick dark-brown outlines, flat cel shading with soft gradients, saturated friendly colors.
Palette: warm wood #b9854a and #7a4a22, cream #fff6dc, roof red #d94b3d, roof blue #2f6fb5, grass green #72b04a, dirt path #d9a65a, stone gray #b8b1a3.
Camera: 3/4 oblique view, looking down about 35-40 degrees (NOT pure top-down, NOT isometric diamond). Light from top-left, soft shadows to bottom-right.
Full-bleed to all four canvas edges: no frame, no border, no margins, no black bars, no letterbox, no vignette, no fog, no watermark.
No characters, no people, no animals, no text, no letters, no numbers, no UI.
Scene: a cheerful small-town square seen from above at a 3/4 angle, landscape 7:5 (2800x2000). One single complete picture; trees, bushes, flowers, fences
and lamp posts are part of the picture. Wide dirt and cobblestone paths connect every building door to the central plaza.
Layout (position of each building's DOOR as percent of width, height from the top-left of the image):
- Town Hall (Balai): top center, large two-story hall with a clock tower, blue banners, double wooden door at (50%, 27%).
- Farm gate (Kebun): top left, a big wooden farm gate with stone pillars in a fenced pasture, ponds and a barn peeking behind it, gate at (19%, 40%).
- Animal barn gate (Kandang): top right, a red barn with a fenced yard and a gate at (81%, 40%).
- Central plaza: round stone plaza with a fountain, center at (50%, 42%).
- Market (Pasar): middle left, covered market stalls under a red-and-white striped awning with crates and barrels, entrance at (19%, 65%).
- Pet House (Rumah Pet): middle right, cozy cottage with a red tiled roof and a round window, door at (85%, 69%).
- Shop (Toko): bottom center, the main shop with a blue striped awning and big shop windows, wooden door facing the viewer at (50%, 70%).
All building signs are plain blank wooden boards (no text). IMPORTANT: the ground directly in front of the shop door and the whole bottom 25% of the image
is plain dirt/cobblestone path and grass. There is NO wooden floor, NO decking, NO carpet, NO terrace anywhere on the ground.
Keep the outer 4% of the image as dense trees/hedges (dark solid edge, nothing walkable there).
Output 2800x2000.
```

## 2. Interior Toko (1200x1800)
```
Cozy cartoon farm-town mobile game art, in the style of Hay Day / Stardew-like games.
Thick dark-brown outlines, flat cel shading with soft gradients, saturated friendly colors.
Palette: warm wood #b9854a and #7a4a22, cream #fff6dc, roof red #d94b3d, roof blue #2f6fb5, grass green #72b04a, dirt path #d9a65a, stone gray #b8b1a3.
Camera: 3/4 oblique view, looking down about 35-40 degrees (NOT pure top-down, NOT isometric diamond). Light from top-left, soft shadows to bottom-right.
Full-bleed to all four canvas edges: no frame, no border, no margins, no black bars, no letterbox, no vignette, no fog, no watermark.
No characters, no people, no animals, no text, no letters, no numbers, no UI.
Scene: interior of a charming pet shop, a single open room, PORTRAIT 2:3 (1200x1800). The top 24% is the back wall: cream plaster with dark wooden beams, two round-top windows
with warm light, a blank hanging wooden sign in the middle, potted plants on the sills. Left and right side walls are thin wooden edges with leafy plants in the lower corners.
Honey-colored wooden plank floor fills the rest, planks running left to right with gentle perspective. A red runner rug runs down the center aisle from the door up to 52% height (rug about 26% wide).
Baked into the picture (decoration only, part of the walls): a low shelf with pet bowls and a toy dog house in the top-left corner (x 0-16%, y 14-33%);
a shelf with bags of pet food under a small blue striped awning in the top-right corner (x 84-100%, y 14-33%).
At the bottom center a wide wooden doorway with posts (x 38-62%, y 88-100%), seen from inside, with a paw-print welcome mat and green grass visible outside.
KEEP COMPLETELY EMPTY flat floor (no furniture, no props): the band y 34-52% across x 12-88% (five display shelves are added by code there),
the area x 70-94%, y 54-68% (checkout counter added by code), and the lane y 66-80% across the full width (customer queue). Corner plants only inside the lower 10%.
Output 1200x1800.
```

## 3. Interior Kebun (1200x1800)
```
Cozy cartoon farm-town mobile game art, in the style of Hay Day / Stardew-like games.
Thick dark-brown outlines, flat cel shading with soft gradients, saturated friendly colors.
Palette: warm wood #b9854a and #7a4a22, cream #fff6dc, roof red #d94b3d, roof blue #2f6fb5, grass green #72b04a, dirt path #d9a65a, stone gray #b8b1a3.
Camera: 3/4 oblique view, looking down about 35-40 degrees (NOT pure top-down, NOT isometric diamond). Light from top-left, soft shadows to bottom-right.
Full-bleed to all four canvas edges: no frame, no border, no margins, no black bars, no letterbox, no vignette, no fog, no watermark.
No characters, no people, no animals, no text, no letters, no numbers, no UI.
Scene: a cozy farm garden, PORTRAIT 2:3 (1200x1800). Top 14%: far green hills, big trees, blue sky with soft clouds, a small waterfall feeding the first pond.
A winding dirt path with flat stepping stones runs from the wooden double gate at the bottom center (stone arch, x 38-62%, y 88-99%, doors closed) up to the top, curving gently left and right.
Beside the path are TEN empty habitat slots, staggered and NOT mirrored, each with a clear border and a flat empty floor, about 34% wide and 9% tall (ponds 38% x 10%), centers (x%, y%):
(30,14) (72,19) = two stone-rimmed ponds with water lilies;
(70,31) (28,35) = two tilled-soil vegetable beds with wooden edging;
(29,49) (71,52) = two straw-floored animal pens with low wooden fences;
(72,64) (28,68) = two raised wooden aviary platforms with posts and fine wire mesh;
(30,81) (70,84) = two sandy reptile terrariums with a low stone wall and a few rocks.
Every slot floor is EMPTY and flat: no plants, no animals, no props, no signs inside a slot. Decoration (flowers, rocks, a windmill, trees) only OUTSIDE the slot borders.
Each slot must face the path (a clear open side toward the path). No text. Output 1200x1800.
```

## 4. Interior Pasar (1200x1800)
```
Cozy cartoon farm-town mobile game art, in the style of Hay Day / Stardew-like games.
Thick dark-brown outlines, flat cel shading with soft gradients, saturated friendly colors.
Palette: warm wood #b9854a and #7a4a22, cream #fff6dc, roof red #d94b3d, roof blue #2f6fb5, grass green #72b04a, dirt path #d9a65a, stone gray #b8b1a3.
Camera: 3/4 oblique view, looking down about 35-40 degrees (NOT pure top-down, NOT isometric diamond). Light from top-left, soft shadows to bottom-right.
Full-bleed to all four canvas edges: no frame, no border, no margins, no black bars, no letterbox, no vignette, no fog, no watermark.
No characters, no people, no animals, no text, no letters, no numbers, no UI.
Scene: an open-air market square, PORTRAIT 2:3 (1200x1800), cobblestone ground with a dirt path running from a wooden arched gate at the bottom center (x 38-62%, y 88-99%) to the top.
Top 12%: trees and sky, string flags. Low stone walls on the left and right with potted flowers, barrels and crates only in the corners (outside x 20-80%), lantern posts at the four corners.
THREE market stalls are drawn fully in the picture, each with goods on its counter and a blank wooden sign board above it (a small icon painted on the board, no letters):
1) top center (50%, 24%), large stall under a red-and-white striped awning, counter with glass potion bottles and herb jars (sign icon: flask);
2) left (26%, 47%), stall under a green awning, counter with sacks of animal feed, wooden tubs of worms and crickets, bags of pellets (sign icon: wheat);
3) right (74%, 47%), stall under a blue awning, counter with empty glass fish tanks, empty wooden cages and hay bales (sign icon: paw).
Each stall has a clear walkable standing spot in FRONT of its counter, about 30% wide and 8% tall, kept EMPTY cobblestone. The center path and the lower 35% stay empty.
No people, no animals. Output 1200x1800.
```

## 5. Interior Rumah Pet (1200x1800)
```
Cozy cartoon farm-town mobile game art, in the style of Hay Day / Stardew-like games.
Thick dark-brown outlines, flat cel shading with soft gradients, saturated friendly colors.
Palette: warm wood #b9854a and #7a4a22, cream #fff6dc, roof red #d94b3d, roof blue #2f6fb5, grass green #72b04a, dirt path #d9a65a, stone gray #b8b1a3.
Camera: 3/4 oblique view, looking down about 35-40 degrees (NOT pure top-down, NOT isometric diamond). Light from top-left, soft shadows to bottom-right.
Full-bleed to all four canvas edges: no frame, no border, no margins, no black bars, no letterbox, no vignette, no fog, no watermark.
No characters, no people, no animals, no text, no letters, no numbers, no UI.
Scene: interior of a cozy pet house, PORTRAIT 2:3 (1200x1800). Top 26% is the back wall with a slanted wooden roof with red tiles, dark beams, a large round window with a flower pot, a hanging lantern,
a tall wooden bookshelf on the left (x 4-32%, y 8-32%) with empty shelves, shelves with glass jars and woven baskets on the right, a round pet bed with a paw mark in the top-right corner. Honey wooden plank floor below.
THREE round stone-and-wood egg pedestals with a cream cushion on top, EMPTY (no egg on them), centers at (20%, 44%), (50%, 40%), (80%, 45%),
each with a small blank wooden price plaque standing in front of it (no text). A large round blue rug with a paw print at the center (50%, 66%, about 56% wide).
Bottom: a wide wooden doorway with posts (x 38-62%, y 88-100%) with a paw-print welcome mat, green grass visible outside.
Keep the area around each pedestal (about 22% wide) and the rug free of other props. Output 1200x1800.
```

## 6. Interior Balai (1200x1800)
```
Cozy cartoon farm-town mobile game art, in the style of Hay Day / Stardew-like games.
Thick dark-brown outlines, flat cel shading with soft gradients, saturated friendly colors.
Palette: warm wood #b9854a and #7a4a22, cream #fff6dc, roof red #d94b3d, roof blue #2f6fb5, grass green #72b04a, dirt path #d9a65a, stone gray #b8b1a3.
Camera: 3/4 oblique view, looking down about 35-40 degrees (NOT pure top-down, NOT isometric diamond). Light from top-left, soft shadows to bottom-right.
Full-bleed to all four canvas edges: no frame, no border, no margins, no black bars, no letterbox, no vignette, no fog, no watermark.
No characters, no people, no animals, no text, no letters, no numbers, no UI.
Scene: the town hall interior, PORTRAIT 2:3 (1200x1800). Top 30% is the back wall: cream plaster with dark wooden beams, a large round wall clock at the top center with a clean blank face (no numbers, no hands),
two blue banners with a paw emblem, two arched windows, a framed world map above a wooden wainscot. Stone-tile floor with a long blue carpet with gold trim running from the door up to the desk.
In the picture: a wooden reception desk with a blue paw banner at center (50%, 33%); a wooden cork bulletin board on the left (16%, 27%), empty; a golden globe trophy on a stone pedestal on the right (88%, 30%);
a large round wooden table with a parchment map on it at the center (50%, 56%); two blue flag stands and potted plants along the sides.
At the bottom a stone-arched wooden double door (x 36-64%, y 86-100%) with a blue paw doormat. Keep the carpet lane and the sides of the table (about 20% each side) EMPTY flat floor. Output 1200x1800.
```

## 7. Cek hasil sebelum dikirim
- Peta Utama: tidak ada tulisan; tanah depan toko polos; 7 pintu sesuai tabel.
- Toko: area rak (y 34-52%), kasir (kanan, y 54-68%), dan jalur antrean (y 66-80%) benar-benar kosong; pintu bawah tengah.
- Kebun: hitung 10 petak (5 jenis x 2), semua alasnya kosong, ada sisi terbuka menghadap jalan, gerbang di bawah.
- Pasar: 3 lapak lengkap, area depan lapak kosong, gerbang bawah tengah.
- Rumah Pet: 3 alas telur KOSONG, karpet bulat di tengah bawah.
- Balai: jam tanpa jarum dan angka, meja peta di tengah, pintu ganda bawah.
Bila ada yang tidak pas, cukup ulang generate gambar itu saja; gambar lain tidak terpengaruh.

## 8. Yang saya kerjakan begitu gambar masuk
- Peta Utama: ganti `peta_hub`, hapus penutup lantai kayu, hitung ulang titik pintu dan tabrakan dari tabel di atas.
- Interior: ganti kotak menjadi 2:3, atur ulang rak, kasir, antrean, 10 petak kebun, lapak, alas telur, dan titik ketuk dari persen di prompt. Hapus papan dan lapak buatan kode di pasar dan telur gambar kode di Rumah Pet (telur memakai aset telur yang sudah ada).
- Hasil diuji di layar HP dan di-push.
