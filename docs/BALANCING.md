# Balancing ekonomi (4 Des 2026)

Alat: `node tools/balance.mjs [hari] [seed]` (satu jalan, tabel per hari) dan `node tools/balance-variants.mjs` (bandingkan varian di 4 seed, median, plus hari tuntas tiap milestone). Pemainnya `tests/farmbot.js`: bertani 3 putaran per hari lalu melayani toko; membeli lahan, spesies, dan level toko saat mampu.

## Masalah yang ditemukan
- Bot lama tidak pernah membeli lahan (selalu mencoba kolam yang sudah penuh). Itu salah bot, bukan engine; sudah diperbaiki.
- Dengan bot benar, semua konten (toko Lv5, 10 lahan, semua spesies) tuntas di hari 45-60 dan kas menembus 77 juta di hari 150 tanpa ada yang bisa dibeli. Pendapatan harian melompat 10x antara hari 40 dan 60.
- Penyebab: pengali harga rarity (Mythic x22, Secret x70) dikalikan harga dasar hewan tier atas (Arwana 52 rb, Iguana 65 rb) hingga satu hewan bisa 500 rb sampai jutaan. Bintang 5 juga tercapai hari ~33.

## Perubahan (varian V10)
| Hal | Sebelum | Sesudah |
|---|---|---|
| Pengali rarity (Common..Secret) | 1, 1.5, 2.5, 4.5, 9, 22, 70 | 1, 1.35, 1.9, 2.8, 4, 6, 10 |
| Ambang reputasi bintang 2-5 | 15, 35, 60, 85 | 18, 42, 70, 92 |
| Harga lahan ke-6..10 | 38 rb, 90 rb, 210 rb, 450 rb, 750 rb | 50 rb, 220 rb, 700 rb, 1,8 jt, 3,6 jt |
| Level toko 3 / 4 / 5 | x1 | x1,3 / x3 / x4 |
| Lisensi spesies | x1 | x2,4 bila >= 100 rb; x1,5 bila >= 30 rb |
Kekuatan buff pet per rarity tidak diubah.

## Hasil bot (rata-rata 3 seed)
- Hari 10: kas 60-100 rb, bintang 2. Hari 20: 65-120 rb, bintang 3. Hari 40: 240-550 rb, bintang 5. Hari 60: 0,7-1,2 jt.
- 10 lahan dan semua konten tuntas sekitar hari 90-110 (sebelumnya 45-60). Upgrade toko tetap belum tuntas sampai hari 150, jadi masih ada tujuan jangka panjang.
- Kas hari 150 masih 20+ juta karena hanya bot; pemain nyata punya lebih banyak pengeluaran (skill, karyawan, bank, properti).

## Belum disetel
- Pendapatan hari 100+ masih naik cepat; bila terasa mudah, naikkan harga upgrade toko atau tambah sink akhir (properti, dekorasi).
- Perilaku pemain nyata (waktu menunggu panen, lupa membeli bibit) tidak ada di bot, jadi laju sebenarnya lebih lambat.

## Hari 120 detik, antrean, karyawan, skill (v14)
- `DAY_LENGTH_SEC` 90 → 120. Jumlah pelanggan per hari tidak diubah, jadi ekonomi per hari sama; pemain punya lebih banyak waktu per pelanggan.
- Antrean: pelanggan baru ditahan di luar (tidak hilang) selama antrean toko ≥ 7 dan diberi jeda minimal 1 detik antar masuk. Sebelumnya mereka langsung pergi dan dihitung lost, sehingga reputasi turun.
- Karyawan: skill Manajemen Tim & Manajer Senior max 5 rank (+ Tim Elit 2 rank) → slot sampai 12. Batas per jenis: kasir 5, penjaga 5, pramuniaga 4, perawat 4, lainnya 3.
- Skill: 15 → 36 simpul (total biaya 457 poin; sebelumnya 166 sehingga poin menganggur). Cabang Pemain dan Kebun & Kolam yang sebelumnya kosong kini terisi. Layar Karakter dikelompokkan per cabang.
- Panen: jumlah hewan bonus dipotong sesuai sisa kapasitas gudang (sebelumnya bisa melewati batas).
- Simulasi dengan bot menghabiskan poin skill (`SKILLS=1 node tools/balance.mjs 120 2`): kas hari 120 ≈ 8,9 jt vs 9,4 jt tanpa skill, jadi skill baru tidak merusak ekonomi (selisih dalam kisaran noise antar-hari).
