// Interior tiap tempat: gambar portrait 2:3 (toko, kebun, pasar, rumah pet, balai) yang diletakkan di bidang dunia
// sendiri (lihat INTERIOR di worldmap.js). Berkas ini memuat data tata letak: kotak, warna tepi, titik muncul, pintu
// keluar, area jalan/tabrakan (pecahan gambar), titik ketuk, dan posisi karyawan.
import { INTERIOR, IW, IH, ipt, rackX, RACK_Y, COUNTER } from './worldmap.js';

export const INT_PLACES = ['toko', 'kebun', 'pasar', 'pet', 'balai'];
export const INT_RECT = Object.fromEntries(INT_PLACES.map((p) => [p, { x: INTERIOR[p].x, y: 0, w: IW, h: IH }]));
export const INT_FILE = { toko: 'interior_toko.webp', kebun: 'interior_kebun.webp', pasar: 'interior_pasar.webp', pet: 'interior_pet.webp', balai: 'interior_balai.webp' };
// warna pengisi di luar gambar (layar lebih tinggi/lebar dari gambar), diambil dari tepi gambar
export const INT_COLOR = { toko: 0x8c7b49, kebun: 0x7ba954, pasar: 0x91b452, pet: 0xa66f1c, balai: 0xa8a65c };
export const INT_SPAWN = { toko: ipt('toko', 0.5, 0.8), kebun: ipt('kebun', 0.5, 0.8), pasar: ipt('pasar', 0.5, 0.62), pet: ipt('pet', 0.5, 0.77), balai: ipt('balai', 0.5, 0.74) };
export const INT_EXIT = { toko: ipt('toko', 0.5, 0.93), kebun: ipt('kebun', 0.5, 0.91), pasar: ipt('pasar', 0.5, 0.85), pet: ipt('pet', 0.5, 0.9), balai: ipt('balai', 0.5, 0.88) };

// Area yang boleh diinjak [fx0, fy0, fx1, fy1] dan penghalang di dalamnya (pecahan gambar V3)
const WALK = {
  toko: [[0.06, 0.4, 0.94, 0.87], [0.39, 0.86, 0.62, 0.99]],
  kebun: [[0.45, 0.1, 0.62, 0.86], [0.42, 0.84, 0.6, 0.97]],
  pasar: [[0.08, 0.25, 0.92, 0.66], [0.35, 0.65, 0.65, 0.97]],
  pet: [[0.05, 0.42, 0.95, 0.85], [0.39, 0.84, 0.62, 0.99]],
  balai: [[0.1, 0.43, 0.9, 0.76], [0.35, 0.75, 0.65, 0.97]],
};
const BLOCK = {
  toko: [[0, 0.38, 0.2, 0.47], [0.84, 0.38, 1, 0.47], [0, 0.8, 0.12, 0.9], [0.88, 0.8, 1, 0.9]],
  kebun: [],
  pasar: [[0.27, 0.25, 0.75, 0.35], [0.07, 0.42, 0.43, 0.57], [0.58, 0.42, 0.95, 0.57], [0.02, 0.58, 0.2, 0.68], [0.8, 0.58, 0.98, 0.68], [0.12, 0.22, 0.27, 0.31], [0.76, 0.22, 0.9, 0.31]],
  pet: [[0.06, 0.1, 0.34, 0.43], [0, 0.34, 0.12, 0.46], [0.68, 0.3, 0.8, 0.42], [0.78, 0.32, 1, 0.46], [0.08, 0.455, 0.33, 0.56], [0.38, 0.405, 0.62, 0.505], [0.68, 0.455, 0.93, 0.56]],
  balai: [[0.33, 0.385, 0.68, 0.47], [0.31, 0.56, 0.69, 0.7], [0.04, 0.27, 0.3, 0.43], [0.8, 0.37, 0.94, 0.47], [0.67, 0.3, 0.78, 0.43], [0, 0.42, 0.08, 0.5], [0.03, 0.52, 0.12, 0.72], [0.88, 0.52, 0.97, 0.72]],
};

export function addInteriorNav(nav, rackCount, pad = 6) {
  for (const p of INT_PLACES) {
    const R = INT_RECT[p];
    nav.addRect(R.x - 20, 0, R.w + 40, R.h + 20, 0);
    const f = ([a, b, c, d]) => [R.x + a * IW, b * IH, (c - a) * IW, (d - b) * IH];
    for (const w of WALK[p]) nav.clearRect(...f(w));
    for (const b of BLOCK[p]) nav.addRect(...f(b), 0);
  }
  // toko: rak dan kasir
  for (let i = 0; i < rackCount; i++) nav.addRect(rackX(i) - 38, RACK_Y - 26, 76, 28, pad / 2);
  nav.addRect(COUNTER.x - 32, COUNTER.y - 28, 64, 30, pad / 2);
}

// Titik ketuk di pasar, rumah pet, dan balai: [fx0, fy0, fx1, fy1] -> berdiri di (fx, fy), lalu buka layar
export const HOTSPOTS = {
  pasar: [
    { r: [0.25, 0.2, 0.77, 0.36], go: [0.5, 0.4], act: 'pasar' },
    { r: [0.05, 0.4, 0.45, 0.58], go: [0.28, 0.62], act: 'pasar' },
    { r: [0.55, 0.4, 0.95, 0.58], go: [0.74, 0.62], act: 'pasar' },
  ],
  pet: [
    { r: [0.08, 0.4, 0.34, 0.57], go: [0.21, 0.6], act: 'pet', egg: 'telur' },
    { r: [0.38, 0.36, 0.62, 0.52], go: [0.5, 0.56], act: 'pet', egg: 'emas' },
    { r: [0.66, 0.4, 0.94, 0.57], go: [0.8, 0.6], act: 'pet', egg: 'berlian' },
  ],
  balai: [
    { r: [0.32, 0.36, 0.7, 0.48], go: [0.5, 0.51], act: 'kantor' },
    { r: [0.3, 0.54, 0.7, 0.72], go: [0.5, 0.74], act: 'kantor' },
    { r: [0.03, 0.26, 0.3, 0.44], go: [0.2, 0.48], act: 'kantor' },
    { r: [0.78, 0.3, 0.96, 0.48], go: [0.82, 0.5], act: 'kantor' },
  ],
};

export function interiorHomes() {
  const c = COUNTER;
  const rx = rackX(0);
  const P = (pl, a) => a.map(([fx, fy]) => { const q = ipt(pl, fx, fy); return [q.x, q.y]; });
  return {
    kasir: [[c.x - 44, c.y - 16], [c.x - 94, c.y - 16], [c.x - 144, c.y - 16]],
    pramuniaga: [[rx + 28, RACK_Y + 61], [rx + 108, RACK_Y + 77], [rx + 188, RACK_Y + 61]],
    penjaga: [[rx + 68, RACK_Y + 41], [rx + 128, RACK_Y + 41], [rx + 188, RACK_Y + 41]],
    satpam: P('kebun', [[0.5, 0.2], [0.52, 0.45], [0.55, 0.68]]),
    perawat: P('kebun', [[0.5, 0.3], [0.54, 0.55], [0.5, 0.78]]),
    petani: P('kebun', [[0.5, 0.38], [0.56, 0.62], [0.5, 0.82]]),
    pedagang: P('pasar', [[0.28, 0.62], [0.5, 0.45], [0.74, 0.62]]),
    saudagar: P('pasar', [[0.5, 0.4], [0.38, 0.62]]),
    badut: P('pasar', [[0.4, 0.62], [0.62, 0.6]]),
    promotor: P('pasar', [[0.2, 0.64], [0.8, 0.64]]),
    peramal: P('balai', [[0.5, 0.74], [0.24, 0.62]]),
  };
}
