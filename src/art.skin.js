// Lapisan kulit gambar untuk antarmuka (DOM). Dipasang lewat alias di vite.config.js: setiap file di src/ yang
// mengimpor './art.svg.js' menerima modul ini. Semua fungsi asli tetap tersedia; fungsi yang punya gambar kustom
// di /aset/ diganti memakai gambar itu. Bila atlasnya belum ada, fungsi asli (gambar vektor lama) dipakai.
import * as base from '/src/art.svg.js';
import { frameSVG } from './aset.js';

export * from '/src/art.svg.js';

// nama ikon antarmuka -> bingkai di atlas
const UI_FRAME = {
  coin: 'hud_koin',
  pasar: 'bangunan_pasar', kolam: 'dekor_pohon_apel', toko: 'bangunan_toko', pet: 'bangunan_rumah_pet', menu: 'menu_pengaturan',
  koleksi: 'menu_breeding', cerita: 'menu_cerita', misi: 'menu_misi', langganan: 'pelanggan_biasa_senang', hewan: 'kecil_hamster',
  bintang: 'hud_bintang', skill: 'menu_karakter', aturan: 'menu_rak', dunia: 'menu_kota', upgrade: 'menu_upgrade',
  ramuan: 'menu_ramuan', karyawan: 'menu_karyawan', bank: 'menu_bank', investasi: 'menu_investasi', laporan: 'inv_saham',
  pengaturan: 'menu_pengaturan', hadiah: 'hadiah_peti', peta: 'dg_gerbang', fitur: 'menu_upgrade', kandang: 'peta_kandang',
};

export function uiIconSVG(name, ...rest) {
  const f = UI_FRAME[name];
  return (f && frameSVG(f, 96)) || base.uiIconSVG(name, ...rest);
}

// Gambar hewan dagangan (24 spesies).
const ANIMAL_FRAME = {
  cacing: 'umpan_cacing', jangkrik: 'umpan_jangkrik', pelet: 'umpan_pelet', voer: 'umpan_voer',
  lele: 'ikan_lele', mas: 'ikan_mas', cupang: 'ikan_cupang', koi: 'ikan_koi', arwana: 'ikan_arwana',
  pipit: 'burung_pipit', perkutut: 'burung_perkutut', kenari: 'burung_kenari', lovebird: 'burung_lovebird', murai: 'burung_murai',
  kura: 'reptil_kura', bunglon: 'reptil_bunglon', gecko: 'reptil_gecko', ularjagung: 'reptil_ularjagung', iguana: 'reptil_iguana',
  hamster: 'kecil_hamster', kelinci: 'kecil_kelinci', marmut: 'kecil_marmut', landak: 'kecil_landak', glider: 'kecil_glider',
};
export function animalSVG(it, ...rest) {
  const f = it && ANIMAL_FRAME[it.id];
  return (f && frameSVG(f, 96)) || base.animalSVG(it, ...rest);
}

// Telur gacha (3 jenis).
const EGG_FRAME = { telur: 'telur_biasa_1', emas: 'telur_emas_1', berlian: 'telur_berlian_1' };
export function eggSVG(egg, ...rest) {
  const f = egg && EGG_FRAME[egg.id];
  return (f && frameSVG(f, 96)) || base.eggSVG(egg, ...rest);
}

// Karyawan (ikon di layar Karyawan dan lainnya).
const STAFF_FRAME = {
  kasir: 'hero_hitung', pramuniaga: 'staf_pramuniaga', badut: 'staf_badut', penjaga: 'staf_penjaga', satpam: 'staf_satpam',
  perawat: 'staf_perawat', petani: 'staf_tukang_kebun', promotor: 'staf_pelatih', pedagang: 'pelanggan_pelit_senang',
  saudagar: 'pelanggan_vip_senang', peramal: 'pelanggan_kolektor_senang',
};
export function staffSVG(id, ...rest) {
  const f = STAFF_FRAME[id];
  return (f && frameSVG(f, 96)) || base.staffSVG(id, ...rest);
}

// Karung pakan.
const FEED_FRAME = { dedak: 'karung_dedak', bagus: 'karung_bagus', premium: 'karung_premium', super: 'karung_super', dewa: 'karung_dewa', plankton: 'karung_ikan', sayur: 'karung_sayur', biji: 'karung_biji' };
export function feedSVG(feed, ...rest) {
  const f = feed && FEED_FRAME[feed.id];
  return (f && frameSVG(f, 96)) || base.feedSVG(feed, ...rest);
}
