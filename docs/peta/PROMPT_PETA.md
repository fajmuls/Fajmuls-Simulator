# Prompt peta utama (satu gambar utuh, pohon sudah menyatu)

**Berkas yang harus kamu buat:** `peta_utama.png` — rasio **7:5** (1400:1000). Ukuran akhir **2800 x 2000 px**
(boleh dibuat 1792x1280 lalu di-upscale 2x). Tanpa karakter, tanpa teks, tanpa UI, tanpa hewan.

**Acuan wajib:** unggah `peta_referensi_bersih.png` sebagai gambar acuan tata letak (img2img / image reference /
ControlNet-depth atau lineart bila ada). Bila generator mengubah tata letak, kurangi "kebebasan" (strength 0,45–0,6)
dan ulangi; posisi jalan, pagar, dan bangunan HARUS sama dengan acuan karena kode tabrakan memakai koordinat yang sama.
Kalau hasilnya tetap tidak patuh, kirim apa adanya: aku bisa menggeser koordinat di kode mengikuti gambarmu
(`anchors.json` tinggal diperbarui), asal semua bagian ada.

## Prompt (English, tempel ke generator)
```
Top-down 3/4 oblique game map for a cozy cartoon pet-shop tycoon, ONE continuous seamless landscape, 7:5 landscape ratio,
bright saturated green meadow ground with soft grass patches, tiny flowers and small stones. Thick dark-brown outlines
(#3b2a1c), flat cel shading with soft highlights, chibi storybook style, same look as a polished mobile game.
No characters, no animals, no text, no UI, no logos, no watermark, no cropped objects, no empty white background.

LAYOUT (follow the reference image exactly):
- A dense forest frame all around the border: two rows of mixed round oak trees, apple trees and pine trees, plus bushes,
  already painted into the ground. Trees also fill the gaps between zones as small groves. Nothing grows on roads.
- Top-left: a fenced meadow zone (wooden fence, one gate gap in the bottom wall) with plain grass inside
  (keep the grass flat and empty where the reference shows pads: two ponds area and two garden beds area).
- Top-centre: a red-roofed town hall ("Balai Pasar") with clock tower and banners, stone steps, two lamp posts,
  a round dirt plaza with a cat statue on a fountain base and a wooden direction signpost.
- Top-right: a second fenced meadow zone, same fence style, plain grass inside (six empty pads in 3 columns x 2 rows).
- A wide horizontal sandy-dirt main road with thick brown outline and pebble texture, branching to the left yard,
  the centre shop and the right yard; roads have rounded corners and one consistent width.
- Left yard: a colourful market stall with striped awning, crates of fruit and a large red-patterned carpet.
- Right yard: a cosy wooden pet house with a red roof, bone sign, small fence, a food bowl.
- Centre: the shop facade (blue roof, orange paw-and-bone sign, striped awning, glass door) and directly below it
  a walled indoor shop room with a warm wooden plank floor, wooden walls and a red doormat (empty floor, no furniture).
- Dirt path entering the shop from the bottom-left. Bottom area: bushes, flower beds and trees.
Warm daylight, no cast shadows pointing outside the object, soft contact shadows only.
```
**Negative prompt:** `text, letters, watermark, people, characters, animals, UI, border, frame, split screen, collage, blur, photo, realistic, 3d render, grid, labels`

## Bagian yang TIDAK digambar di peta (dibuat terpisah / dinamis)
Rak per kategori, meja kasir, 10 lahan (kolam, kebun, kandang, sangkar, terarium) beserta isinya, karakter, pelanggan,
hewan, pet, efek cuaca. Ruang untuk lahan dibiarkan rumput polos.

## Lapisan depan (aku yang membuat dari `anchors.json`)
`mask_depan.png` menandai tajuk pohon dan atap bangunan supaya karakter berjalan DI BELAKANG pohon/atap.
Kamu tidak perlu membuat lapisan kedua; cukup pastikan atap dan tajuk pohon tergambar jelas (tidak tembus pandang).

## Daftar periksa hasil
- [ ] Ukuran 2800x2000 (atau 7:5), tidak ada teks/orang/hewan
- [ ] Jalan, pagar, gerbang, bangunan di tempat yang sama dengan `peta_referensi_bersih.png` (toleransi ±20 px dunia)
- [ ] Lahan rumput polos tempat 10 lahan (lihat kotak merah di `peta_blueprint.png`)
- [ ] Pohon menyatu, tidak ada pohon di tengah jalan
