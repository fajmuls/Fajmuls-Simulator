# Pembagian tugas dua AI (3 Des 2026)

> **UPDATE 5 Des 2026: pembagian ini dicabut.** Pemilik proyek memutuskan AI F tidak dipakai lagi; AI V (sesi ini) mengerjakan SEMUA berkas dan semua daftar pekerjaan (V maupun F). Aturan kepemilikan berkas di bawah tidak berlaku lagi. Tetap berlaku: `git pull --rebase` sebelum kerja, tes hijau sebelum push, commit kecil diawali `[V]`.

Dua AI mengerjakan repo yang sama (`fajmuls/Fajmuls-Simulator`, cabang `main`). Supaya tidak saling timpa, pekerjaan dibagi per **berkas yang dimiliki**, bukan per topik. Dokumen ini menggantikan bagian "Pembagian" di `DUNGEON_DAN_SINKRONISASI.md` untuk pekerjaan baru.

- **AI V (Visual/Dunia)** = sesi yang membangun hub, interior, animasi, dan peta.
- **AI F (Fitur/QOL)** = sesi lain: mesin game, layar menu, keseimbangan, simpanan, suara, kenyamanan pemain.

## 1. Kepemilikan berkas
| Pemilik | Berkas (hanya pemilik yang boleh mengubah) |
|---|---|
| **AI V** | `src/game/**` (`WorldScene.js`, `hubmode.js`, `interiors.js`, `heroanim.js`, `habvisuals.js`, `asetworld.js`, `worldmap.js`, `nav.js`), `tools/aset/**`, `tools/peta/**`, `public/aset/**`, `aset.tar.gz`, `docs/ASET_*.md`, `docs/KONSEP_HUB.md`, `tests/nav.test.js` |
| **AI F** | `src/core/**`, `src/*screens.js`, `src/ui.js`, `src/main.js`, `src/audio.js`, `src/audiopatch.js`, `src/pets.js`, `src/style.css`, `src/art*.js`, `src/aset*.js`, semua `tests/*` selain `nav.test.js`, `README`/`docs/DUNGEON_*` |

Aturan keras:
1. **Jangan mengubah berkas milik AI lain**, termasuk perapian/format. Butuh perubahan di sana? Tulis permintaan di `docs/PERMINTAAN.md` (lihat 3) dan lanjutkan pekerjaan lain.
2. `aset.tar.gz` dan isi `public/aset/` hanya diubah AI V (berkas biner, bentrokannya tak bisa digabung). AI F yang butuh aset baru meminta lewat `PERMINTAAN.md`.
3. Satu-satunya "pintu" antara dunia dan menu adalah objek `hooks` (dibuat di `src/main.js`, dipakai `WorldScene.js` lewat `this.hooks.nama?.()`). AI F boleh **menambah** hook baru di `main.js`; AI V memakainya hanya setelah tercatat di `PERMINTAAN.md` sebagai "siap". Jangan mengubah tanda tangan hook yang sudah ada tanpa kabar.
4. State game baru memakai pola lazy (`state.x ||= ...`) dan validasi longgar di `save.js`. `STATE_VERSION` hanya dinaikkan AI F dan diberitakan di `PERMINTAAN.md`.
5. Sebelum mulai kerja: `git pull --rebase`. Commit kecil, awali pesan dengan `[V]` atau `[F]`. Sebelum push: `npx vitest run` harus hijau. Setelah `git pull --rebase`, bila ada bentrokan di berkas yang bukan milikmu, ambil versi mereka (`git checkout --theirs`/`--ours` sesuai konteks rebase) dan beri tahu di `PERMINTAAN.md`.
6. Jangan memindah, mengganti nama, atau menghapus berkas yang bukan milikmu.

## 2. Daftar pekerjaan
**AI V (visual):**
1. Pasang peta Kebun baru dan interior 2:3 ketika gambarnya datang (`docs/ASET_V2.md`).
2. Pose kerja/reaksi karyawan, hero sheet 2 (bawa kotak, serah terima, main dengan pet, sorak).
3. Efek kode: pintu berayun, air dan ikan bergerak, daun bergoyang, siang/sore/malam, lampu menyala.
4. Antrean toko zig-zag agar balon pesanan tidak bertumpuk; tabrakan Peta Utama diperiksa visual.
5. Pak Pasar, tikus pencuri masuk/keluar lewat gerbang kebun, dekorasi tingkat lahan.
6. Telur di Rumah Pet (letak, animasi, tap per telur).

**AI F (fitur/QOL):**
1. Hubungkan SFX yang sudah terpasang tetapi belum dipanggil: `hatch` (menetas), `notif` (notifikasi), `reward` (hadiah). Dan BGM mengikuti tempat (toko = BGM_Toko, lainnya BGM_Menu) lewat event `place` dari dunia (lihat 3).
2. Ringkasan hari: tampilkan hasil kerja karyawan kebun dan percobaan pencuri yang terjadi selama hari berjalan (keputusan: bekerja di latar, hasil lewat notifikasi dan ringkasan).
3. QOL kebun: tombol "Panen semua yang siap", "Isi ulang semua rak dari stok", "Ulangi belanja pasar terakhir".
4. Harga dan aturan lahan: tombol "+ Lahan baru" kini muncul di semua jenis sekaligus padahal biaya mengikuti jumlah slot total (`SLOT_COSTS`). Pastikan aturannya jelas (urutan beli, label harga) dan ada tes.
5. Layar Pet: bila dipanggil dengan nama telur (`onTapBuilding('pet', { egg: 'biasa' | 'emas' | 'berlian' })`), langsung buka tab beli telur itu. Catat "siap" di `PERMINTAAN.md`.
6. Pengaturan: volume musik dan efek terpisah, hemat baterai (matikan efek malam), ukuran teks.
7. Tutorial: perbarui teks sesuai sistem hub (peta utama, loading, hari mengunci di toko).
8. Notifikasi PWA saat panen/menetas siap (bila diizinkan), perhitungan progres saat aplikasi ditutup (pertumbuhan waktu nyata).
9. Tes keseimbangan ekonomi (harga, pendapatan per hari, biaya lahan) dan perapian bug yang ditemukan.

## 3. Kontrak antar dua sisi
- Dunia (V) → menu (F), hook yang sudah ada: `hooks.onTapBuilding(id)` dengan `id` ∈ `pasar | pet | kantor | npc`; hook rak, lahan, dan pelanggan seperti di `main.js` sekarang.
- Dunia (V) akan **memancarkan** `hooks.onPlace?.(place)` setiap pindah tempat (`world|hub|toko|kebun|pasar|pet|balai`). AI F menambahkan penerimanya di `main.js` untuk BGM. Sampai tersedia, V tidak memanggilnya.
- Permintaan antar AI ditulis di `docs/PERMINTAAN.md` dengan format: `- [ ] (dari V/F) isi singkat — berkas yang terkena — status`. Pemilik berkas mencentang bila selesai.

## 4. Prompt untuk AI F (tempel utuh)
```
Kamu AI F (Fitur/QOL) di repo fajmuls/Fajmuls-Simulator (cabang main), game PWA "Pasar Satwa" (Phaser 4 + Vite + vitest). AI lain bernama AI V mengerjakan visual dan dunia.
Baca dulu docs/PEMBAGIAN_TUGAS.md dan docs/PERMINTAAN.md, lalu kerjakan hanya bagian "AI F".

ATURAN TIDAK SALING TIMPA
- Kamu hanya boleh mengubah berkas milik AI F (src/core/**, src/*screens.js, src/ui.js, src/main.js, src/audio*.js, src/pets.js, src/style.css, src/art*.js, src/aset*.js, tests/* selain nav.test.js). 
- DILARANG mengubah: src/game/**, tools/**, public/aset/**, aset.tar.gz, docs/ASET_*.md, docs/KONSEP_HUB.md, tests/nav.test.js. Butuh perubahan di sana atau aset baru? Tulis di docs/PERMINTAAN.md dan lanjut kerja yang lain.
- Dunia (src/game) hanya berhubungan dengan menu lewat objek hooks di src/main.js. Boleh menambah hook baru; jangan mengubah tanda tangan yang ada. Catat hook baru di PERMINTAAN.md.
- Sebelum mulai dan sebelum push: git pull --rebase. Commit kecil, pesan diawali "[F]". Jalankan npx vitest run (harus hijau) sebelum push. Jangan menaikkan STATE_VERSION tanpa mencatatnya.
- Bahasa pengguna: Indonesia. Jangan mengubah perilaku sistem hub: hari hanya berjalan di Toko dan mengunci pemain di sana (engine menolak aksi saat fase bukan idle); tombol menu bawah tetap jadi pintasan lewat layar loading dan terkunci saat hari berjalan.

PEKERJAANMU (urut prioritas)
1. Panggil SFX hatch/notif/reward di layar yang sesuai (nama suara sudah ada di src/audiopatch.js; berkas ada di public/aset/audio). Tambah penerima hooks.onPlace(place) di main.js untuk BGM per tempat (toko = BGM_Toko, lainnya BGM_Menu, petualangan tetap).
2. Ringkasan hari + notifikasi: hasil kerja karyawan kebun dan percobaan pencuri selama hari berjalan.
3. QOL kebun/toko: "Panen semua yang siap", "Isi ulang semua rak dari stok", "Ulangi belanja pasar terakhir".
4. Aturan harga lahan: tombol "+ Lahan baru" kini muncul di semua jenis habitat sekaligus padahal biaya mengikuti jumlah slot total (SLOT_COSTS). Tentukan aturan yang jelas, ubah label/harga bila perlu, tambah tes.
5. Layar Pet: dukung openPet({egg:'biasa'|'emas'|'berlian'}) lewat hooks.onTapBuilding('pet', {egg}) lalu tulis "siap" di PERMINTAAN.md.
6. Pengaturan (volume musik/efek terpisah, hemat baterai, ukuran teks), perbarui tutorial sesuai sistem hub, notifikasi PWA saat panen/menetas siap.
7. Tes keseimbangan ekonomi dan perbaikan bug yang kamu temukan di berkas milikmu.
Selesai tiap butir: push, lalu centang di PERMINTAAN.md dan beri laporan singkat (apa berubah, tes hijau).
```
