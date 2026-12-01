# Aset terpasang (hasil potong ulang, 30 Nov)

Dibuat dari `Aset.zip` (aset lanjutan 1 dan 2) oleh Claude. Alat potong ada di `tools/aset/` (Python: numpy, scipy, Pillow).

## Yang diperbaiki
- 7 atlas lama (`ui`, `skin`, `dagang`, `orang`, `efek`, `fitur`, `tempat`) dipotong ulang per objek: bingkai tidak lagi memuat objek tetangga dan objek yang terpotong sudah utuh. Nama bingkai tidak berubah.
- Bingkai berukuran sama untuk animasi (`kucing_lari_*`, `telur_*_N`, dll.) agar tidak bergetar.

## Atlas baru
| Atlas | Berkas | Isi |
|---|---|---|
| dungeon | atlas_dungeon.webp | simpul peta, wilayah, musuh biasa, bos, efek, musuh tambahan (`mob_*`) |
| ui2 | atlas_ui2.webp | tutorial, banner akhir hari, bar HP, lencana, ikon hadiah, kategori, kualitas |
| toko | atlas_toko.webp | rak toko, kasir, pencuri, gelembung pelanggan |
| kota | atlas_kota.webp | banner dan ikon kota, koper, kunci, pin |
| peta2 | atlas_peta2.webp | jalan peta, tanah kosong, dekor halaman |

Berkas lepas baru: `dungeon_peta.webp` (latar peta dungeon vertikal, belum dipakai kode).

## Nama bingkai baru
**dungeon:** `dg_region_gua`, `dg_region_hutan`, `dg_region_rawa`, `dg_region_gunung`, `dg_region_es`, `dg_region_awan`, `dg_region_abadi`, `dg_bos_gua`, `dg_bos_hutan`, `dg_bos_rawa`, `dg_bos_gunung`, `dg_bos_es`, `dg_bos_awan`, `dg_bos_abadi`, `dg_node_kunci`, `dg_node_buka`, `dg_node_tamat`, `dg_node_bos`, `dg_bintang_penuh`, `dg_bintang_kosong`, `dg_jalur_lurus`, `dg_jalur_belok`, `dg_gerbang`, `dg_peti_hadiah`, `dg_peti_bos`, `dg_bendera`, `dg_fx_serang`, `dg_fx_hati`, `dg_fx_menang`, `dg_fx_kalah`, `dg_fx_hp`, `dg_fx_pukul`, `dg_fx_bos`, `dg_fx_selesai`, `mob_slime`, `mob_serigala`, `mob_laba`, `mob_kelelawar`, `mob_babi`, `mob_ular`, `mob_goblin`, `dg_musuh_gua`, `dg_musuh_hutan`, `dg_musuh_rawa`, `dg_musuh_gunung`, `dg_musuh_es`, `dg_musuh_awan`, `dg_musuh_abadi`

**ui2:** `tut_panah`, `tut_jari`, `tut_sorot_kuning`, `tut_sorot_biru`, `tut_balon`, `tut_bintang`, `tut_pita`, `tut_terkunci`, `tut_naik_level`, `tut_dipakai`, `hari_banner_selesai`, `hari_banner_rugi`, `hari_banner_untung`, `hari_senja`, `hari_bulan`, `hari_kalender_coret`, `bar_hp`, `bar_hp_bos`, `bar_energi`, `lencana_cakar`, `lencana_serang`, `lencana_bertahan`, `lencana_cepat`, `lencana_bintang`, `ikon_koin_tumpuk`, `ikon_permata`, `ikon_peti_harta`, `ikon_ramuan_hati`, `ikon_exp`, `ikon_gulungan`, `ikon_kunci_emas`, `ikon_mahkota`, `kat_ikan`, `kat_burung`, `kat_reptil`, `kat_kecil`, `kat_perlengkapan`, `kualitas_1`, `kualitas_2`, `kualitas_3`, `kualitas_4`, `kualitas_5`, `ikon_gudang_penuh`, `ikon_stok_habis`, `ikon_rumah_pet`, `lencana_mahkota`, `lencana_berlian`

**toko:** `curi_mengendap`, `curi_lari`, `curi_tertangkap`, `curi_karung`, `curi_jaring`, `curi_bahaya`, `curi_debu`, `curi_jejak`, `bubble_besar`, `bubble_sedang`, `bubble_kecil`, `bubble_pikir`, `bubble_pesan`, `bubble_uang`, `bubble_sabar`, `bubble_pergi`, `bubble_tanya`, `bubble_seru`, `bubble_tip`, `bubble_tawar`, `bubble_baru`, `toko_rak_ikan`, `toko_rak_burung`, `toko_rak_reptil`, `toko_rak_kecil`, `toko_rak_perlengkapan`, `toko_kasir`, `toko_pintu`, `toko_karpet`, `toko_papan_harga`, `toko_keranjang`

**kota:** `kotaikon_bandung`, `kotaikon_surabaya`, `kotaikon_bali`, `kotaikon_jakarta`, `kotaikon_pusat`, `kota_koper`, `kota_kunci`, `kota_pin`, `kota_bandung`, `kota_surabaya`, `kota_bali`, `kota_jakarta`, `kota_pusat`

**peta2:** `jalan_lurus`, `jalan_s1`, `jalan_t`, `jalan_s2`, `jalan_y`, `jalan_silang`, `jalan_l`, `peta_kolam`, `peta_kebun`, `peta_kandang`, `peta_karpet_pasar`, `peta_halaman_pet`, `peta_papan_arah`, `peta_jembatan`, `peta_batu`, `peta_rumput`, `peta_bangku`, `peta_sampah`, `peta_patung`

## Belum ada gambarnya
Bagian aset lanjutan 1 dan 2 yang belum dikirim: D7 (peti login), D8 (hadiah/tantangan), D11, D12 (ekspedisi), D13 (prestise), dan ikon `pslot/pmodal`. Lihat `ASET_LANJUTAN_2.md`.

## Catatan
- Beberapa bos/musuh berbeda dari deskripsi (mis. bos Kuil Awan dan Menara). Nama bingkai mengikuti wilayah, bukan deskripsi.
- Nama `kualitas_1..5` dan `kat_*` dipakai bila layar kategori dipasang; `bubble_*` untuk gelembung pelanggan; `toko_*` untuk rak.
## Pembaruan 1 Des: peta, karyawan, ekspedisi, prestise
- Atlas baru `lanjut` (`atlas_lanjut.webp`): `eksp_*` (4 banner tujuan + 12 ikon ekspedisi), `pres_*` (10 ikon prestise), `karung_*` (9 karung pakan), `jalant_*` (7 potongan jalan tanah), `jalanh_*` (12 potongan jalan hijau; belum dipakai).
- `src/game/asetworld.js` memasang gambar ke peta Phaser (player, NPC, bangunan, karyawan, pelanggan, rak per kategori, kasir, dekor, tempat berlevel, tanah `peta_tanah.webp`, halaman pasar/pet, pola jalan). Tekstur pengganti berukuran sama dengan tekstur lama sehingga tata letak WorldScene tidak berubah; bila atlas tidak ada, gambar vektor lama dipakai.
- Perbaikan ikon terpotong: `frameSVG` kini memakai clipPath (sebelumnya kotak 100% dari CSS memperlihatkan objek tetangga di atlas). `tools/aset/bersih.py` menghapus serpihan tetangga yang masih menempel di tepi bingkai.
- Layar DOM: karyawan, karung pakan, NPC cerita, ekspedisi, prestise, ikon menu Hadiah/Dungeon.
