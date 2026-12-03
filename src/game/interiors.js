// Interior tiap tempat: gambar portrait 3:4 (toko, kebun, pasar, rumah pet, balai) yang diletakkan di bidang dunia
// sendiri (lihat INTERIOR di worldmap.js). Berkas ini memuat data tata letak: kotak, warna tepi, titik muncul, pintu
// keluar, area jalan/tabrakan (pecahan gambar), titik ketuk, dan posisi karyawan.
import { INTERIOR, IW, IH, ipt, rackX, RACK_Y, COUNTER } from './worldmap.js';

export const INT_PLACES = ['toko', 'kebun', 'pasar', 'pet', 'balai'];
export const INT_RECT = Object.fromEntries(INT_PLACES.map((p) => [p, { x: INTERIOR[p].x, y: 0, w: IW, h: IH }]));
export const INT_FILE = { toko: 'interior_toko.webp', kebun: 'interior_kebun.webp', pasar: 'interior_pasar.webp', pet: 'interior_pet.webp', balai: 'interior_balai.webp' };
// warna pengisi di luar gambar (layar lebih tinggi/lebar dari gambar), diambil dari tepi gambar
export const INT_COLOR = { toko: 0x915727, kebun: 0x61952f, pasar: 0x93aa41, pet: 0x946121, balai: 0xb69152 };
export const INT_SPAWN = { toko: ipt('toko', 0.53, 0.8), kebun: ipt('kebun', 0.5, 0.86), pasar: ipt('pasar', 0.5, 0.78), pet: ipt('pet', 0.53, 0.8), balai: ipt('balai', 0.5, 0.8) };
export const INT_EXIT = { toko: ipt('toko', 0.53, 0.93), kebun: ipt('kebun', 0.5, 0.92), pasar: ipt('pasar', 0.5, 0.88), pet: ipt('pet', 0.53, 0.93), balai: ipt('balai', 0.5, 0.9) };

// Area yang boleh diinjak [fx0, fy0, fx1, fy1] dan penghalang di dalamnya
const WALK = {
  toko: [[0.05, 0.3, 0.95, 0.89], [0.4, 0.88, 0.66, 0.99]],
  kebun: [[0.38, 0.1, 0.62, 0.96]],
  pasar: [[0.07, 0.2, 0.93, 0.9], [0.4, 0.9, 0.62, 0.99]],
  pet: [[0.04, 0.38, 0.96, 0.89], [0.4, 0.88, 0.66, 0.99]],
  balai: [[0.07, 0.34, 0.93, 0.87], [0.38, 0.86, 0.62, 0.97]],
};
const BLOCK = {
  toko: [[0, 0.14, 0.19, 0.38], [0.84, 0.14, 1, 0.38]],
  kebun: [],
  pasar: [[0.07, 0.2, 0.2, 0.34], [0.8, 0.2, 0.93, 0.34], [0.07, 0.72, 0.2, 0.9], [0.82, 0.72, 0.93, 0.9]],
  pet: [[0.04, 0.3, 0.36, 0.4], [0.76, 0.38, 0.96, 0.44], [0.1, 0.42, 0.31, 0.54], [0.4, 0.38, 0.6, 0.5], [0.7, 0.43, 0.91, 0.55]],
  balai: [[0.34, 0.3, 0.66, 0.4], [0.3, 0.49, 0.7, 0.64], [0.07, 0.3, 0.3, 0.42], [0.78, 0.34, 0.93, 0.46]],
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
    { r: [0.26, 0.2, 0.76, 0.34], go: [0.5, 0.38], act: 'pasar' },
    { r: [0.05, 0.38, 0.45, 0.58], go: [0.3, 0.62], act: 'pasar' },
    { r: [0.55, 0.38, 0.95, 0.58], go: [0.7, 0.62], act: 'pasar' },
  ],
  pet: [
    { r: [0.08, 0.4, 0.34, 0.56], go: [0.21, 0.62], act: 'pet' },
    { r: [0.38, 0.35, 0.62, 0.5], go: [0.5, 0.56], act: 'pet' },
    { r: [0.66, 0.4, 0.94, 0.56], go: [0.8, 0.62], act: 'pet' },
  ],
  balai: [
    { r: [0.3, 0.3, 0.7, 0.4], go: [0.5, 0.46], act: 'kantor' },
    { r: [0.28, 0.47, 0.72, 0.66], go: [0.5, 0.7], act: 'kantor' },
    { r: [0.05, 0.2, 0.3, 0.4], go: [0.2, 0.46], act: 'kantor' },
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
    satpam: P('kebun', [[0.5, 0.2], [0.5, 0.45], [0.5, 0.7]]),
    perawat: P('kebun', [[0.5, 0.33], [0.5, 0.55], [0.5, 0.76]]),
    petani: P('kebun', [[0.5, 0.4], [0.5, 0.62], [0.5, 0.85]]),
    pedagang: P('pasar', [[0.3, 0.64], [0.5, 0.5], [0.7, 0.64]]),
    saudagar: P('pasar', [[0.5, 0.4], [0.36, 0.62]]),
    badut: P('pasar', [[0.38, 0.76], [0.62, 0.76]]),
    promotor: P('pasar', [[0.22, 0.78], [0.78, 0.78]]),
    peramal: P('balai', [[0.5, 0.72], [0.36, 0.62]]),
  };
}
