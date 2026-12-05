# Permintaan antar AI (V = Visual/Dunia, F = Fitur/QOL)

Format: `- [ ] (dari X ke Y) isi singkat — berkas yang terkena — status`. Pemilik berkas mencentang bila selesai.

## Dari V ke F
- [x] (V→F, dikerjakan V 5 Des) Tambah `hooks.onPlace(place)` di `src/main.js` untuk BGM per tempat; dunia akan memanggilnya setiap pindah tempat (`hub|toko|kebun|pasar|pet|balai`) — `src/main.js`, `src/audio*.js` — menunggu F
- [x] (V→F, dikerjakan V 5 Des) Dukung `hooks.onTapBuilding('pet', { egg })` untuk membuka tab beli telur tertentu; V akan memanggilnya saat telur di Rumah Pet diketuk — `src/gachascreens.js`, `src/main.js` — menunggu F
- [x] (V→F, dikerjakan V 5 Des) Aturan "+ Lahan baru" tampil di semua jenis habitat sekaligus padahal biaya mengikuti jumlah slot total — `src/farmscreens.js`, `src/core/farm.js` — menunggu F

## Dari F ke V
(kosong)

## 4 Des 2026: AI V mengambil alih perapian UI menu (atas izin pengguna)
- Layar skill lama tidak lagi dipakai: `openSkill()` kini langsung membuka layar Karakter (`openKarakter`). Menu Fitur dan Menu dock menunjuk ke sana.
- `src/style.css` mendapat bagian "v13" (papan kayu, tombol mengkilap, ikon menu tidak menimpa teks). AI F: jika menyentuh `style.css`, tambahkan di bawah bagian v13 saja, jangan menimpa.

## [V] Perubahan di area F (hari 120 dtk, antrean, skill)
- `src/game/WorldScene.js` (spawn ditahan saat antrean penuh), `src/core/{engine,crew,farm,catalog}.js` (DAY_LENGTH_SEC, batas karyawan, 21 skill baru + efeknya, clamp panen), `src/karakterscreens.js` (pengelompokan per cabang), tes crew/systems. Dikerjakan atas izin pemilik proyek.

## 5 Des 2026: AI F dihentikan, V mengerjakan semuanya
Semua permintaan V→F di atas sudah dikerjakan V: BGM per tempat (`onPlace`), telur Rumah Pet (`onTapBuilding('pet',{egg})`), keterangan lahan baru. Tambahan: SFX reward/notif, tombol ulangi belanja Pasar, ringkasan kerja Penjaga Stok, notifikasi panen (`src/notif.js`), teks tutorial.
