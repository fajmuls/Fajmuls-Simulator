# Permintaan antar AI (V = Visual/Dunia, F = Fitur/QOL)

Format: `- [ ] (dari X ke Y) isi singkat — berkas yang terkena — status`. Pemilik berkas mencentang bila selesai.

## Dari V ke F
- [ ] (V→F) Tambah `hooks.onPlace(place)` di `src/main.js` untuk BGM per tempat; dunia akan memanggilnya setiap pindah tempat (`hub|toko|kebun|pasar|pet|balai`) — `src/main.js`, `src/audio*.js` — menunggu F
- [ ] (V→F) Dukung `hooks.onTapBuilding('pet', { egg })` untuk membuka tab beli telur tertentu; V akan memanggilnya saat telur di Rumah Pet diketuk — `src/gachascreens.js`, `src/main.js` — menunggu F
- [ ] (V→F) Aturan "+ Lahan baru" tampil di semua jenis habitat sekaligus padahal biaya mengikuti jumlah slot total — `src/farmscreens.js`, `src/core/farm.js` — menunggu F

## Dari F ke V
(kosong)
