# Dungeon dan catatan sinkronisasi untuk AI A

Dokumen ini dari Claude (sesi analisis/fitur). Tujuannya agar AI A tahu apa yang berubah di `main` dan tidak bentrok.

## Pembagian
- **AI A:** aset, pemasangan gambar, habitat, gacha, Petualangan (`rpg.js`, `rpgscreens.js`), Perlengkapan (`gear.js`, `gearpatch.js`), pet.
- **Claude:** analisis, perbaikan bug, fitur baru (kota, ekspedisi, prestise, hadiah, dungeon), tes keseimbangan.

## File baru dari Claude (jangan ditimpa)
| File | Isi |
|---|---|
| `src/core/world2.js` | kota/cabang, ekspedisi, prestise |
| `src/core/meta.js` | login harian, tantangan mingguan, misi kota, Buku Koleksi ekspedisi (`state.meta`, dibuat lazy) |
| `src/core/dungeon.js` | Dungeon (`state.dungeon`, dibuat lazy) |
| `src/hadiahscreens.js`, `src/dungeonscreens.js`, `src/worldscreens.js` | layar Hadiah, Dungeon, Dunia |
| `tests/meta.test.js`, `tests/dungeon.test.js`, `tests/world2.test.js`, `tests/fuzz.test.js` | tes |

## Perubahan kecil di file yang dimiliki AI A
- `rpg.js` `finish()`: satu baris `if (e.noteMeta) e.noteMeta('rpg', {...})` agar tantangan mingguan terisi. **Pertahankan baris itu** bila `finish()` ditulis ulang. Dungeon memanggil hal yang sama.
- `save.js`: validasi longgar untuk `gear`, `rpg`, `dungeon`, `meta` (hanya menolak data yang jelas rusak).
- Prestise (`world2.prestigeNow`) membawa `gear`, `rpg`, `dungeon`, `meta`, pet, skill pohon, atribut. Kalau menambah state baru yang harus selamat dari prestise, tambahkan di sana.

## Dungeon (ringkas)
- 30 level berurutan, 5 level per wilayah (6 wilayah). **Bos di level 5, 10, 15, 20, 25, 30** (4 ruang, bos x1.6). Level lain 3 ruang.
- Level terbuka satu per satu (level N butuh level N-1 tamat). Setelah level 30 terbuka **Menara Abadi** (tanpa ujung, bos tiap 5 lantai, mencatat lantai terjauh).
- Memakai pet party, rumus `winChance`, `applyLoot`, `grantXp`, dan **energi yang sama dengan Petualangan** (level biasa 1 energi, bos/abadi 2). Tidak bisa jalan bersamaan dengan Petualangan (`rpg.run`).
- Bintang dari sisa HP: 70+ = 3, 40+ = 2, selain itu 1. Bonus tamat pertama kali: uang `2500 x level x bintang`; level bos juga memberi bahan `kain` + `logam` (bila `state.gear` ada).
- State: `state.dungeon = { cleared: {level: bintang}, best, run, last, runs, rolls }`.
- Angka kekuatan (`5 x 1.12^(level-1)`) adalah tebakan. Party kuat (legendary Lv20 x3) sekitar kekuatan 170 ≈ level 25 sulit; perlu diuji pemain sungguhan.

## Aset yang dibutuhkan Dungeon (UI sudah siap, emoji sebagai cadangan)
UI memanggil `spriteEl(nama, ukuran)` dan jatuh ke emoji bila bingkai tidak ada. Nama bingkai yang dipakai kode:
`dg_node_kunci`, `dg_node_buka`, `dg_node_tamat`, `dg_node_bos`, `dg_region_<wilayah>`, `dg_musuh_<wilayah>`, `dg_bos_<wilayah>`, dengan `<wilayah>` = `gua`, `hutan`, `rawa`, `gunung`, `es`, `awan`, `abadi`.
Nama lain (bintang, efek, latar peta, hadiah, kota, ekspedisi, prestise) ada di `docs/ASET_LANJUTAN_2.md`; kodenya belum memakainya, pasang bertahap sesuai urutan di dokumen itu.
Saran: letakkan di atlas baru `dungeon` di `atlas.json` (`{file, w, h, frames:{nama:[x,y,w,h]}}`).

## Aturan agar tidak bentrok
1. Sebelum mulai, `git pull --rebase`. Commit kecil dan sering.
2. Jangan menaikkan `STATE_VERSION` tanpa kabar; state baru pakai pola lazy (`state.x ||= ...`) dan tambahkan validasi longgar di `save.js`.
3. Jalankan `npx vitest run` sebelum push (saat ini 256 tes).
4. `aset.tar.gz` harus ada di repo (sekarang sudah). Kalau diganti, ganti seluruh arsip.
