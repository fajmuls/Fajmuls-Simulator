// Memasang gambar kustom (atlas WebP) ke peta Phaser: karakter, NPC, karyawan, pelanggan, bangunan, rak, kasir,
// dekor, tempat berlevel, tanah, jalan, dan halaman. Semua penggantian bersifat opsional: bila atlas atau
// frame tidak ada, gambar vektor bawaan tetap dipakai. Tekstur pengganti dibuat dengan ukuran/rasio yang sama
// dengan tekstur lama (gambar dimuat "contain", rata bawah-tengah) sehingga tata letak di WorldScene tidak berubah.
import { WorldScene } from './WorldScene.js';
import { STAFF } from '../core/catalog.js';
import { HABITATS } from '../core/farm.js';
import { habKey } from '../art.habs.js';
import * as A from '../art.world.js';
import { assetUrl } from '../aset.js';

const ATLASES = ['dunia', 'orang', 'karakter', 'peta2', 'toko', 'tempat', 'lanjut'];

// kunci tekstur lama -> nama frame
const FIX = {
  player: 'karakter_jalan_kanan', npc: 'staf_manajer', exclaim: 'bubble_seru',
  toko: 'bangunan_toko', pasar: 'bangunan_pasar', pethouse: 'bangunan_rumah_pet', kantor: 'bangunan_balai',
  signpost: 'peta_papan_arah', fountain: 'peta_patung', lamp: 'lampu_taman', counter: 'toko_kasir',
  tree0: 'dekor_pohon', tree1: 'dekor_pinus', bush: 'dekor_semak', tuft: 'peta_rumput', rock: 'dekor_batu_kecil',
  pond: 'peta_kolam', bed: 'peta_kebun', cage: 'peta_kandang', rack: 'toko_rak_perlengkapan',
  flower0: 'dekor_bunga', flower1: 'dekor_bunga', flower2: 'dekor_bunga', flower3: 'dekor_bunga',
};
// karyawan -> frame (tinggi:lebar kira-kira 1.75)
const STAFF_FRAME = {
  kasir: 'hero_hitung', pramuniaga: 'staf_pramuniaga', badut: 'staf_badut', penjaga: 'staf_penjaga', satpam: 'staf_satpam',
  perawat: 'staf_perawat', petani: 'staf_tukang_kebun', promotor: 'staf_pelatih', pedagang: 'pelanggan_pelit_senang',
  saudagar: 'pelanggan_vip_senang', peramal: 'pelanggan_kolektor_senang',
};
const REG_FRAME = (look) => `pelanggan_${look.type}_${look.shirt % 2 ? 'senang' : 'normal'}`;
const HAB_FRAME = { kolam: 'tempat_kolam', kebun: 'tempat_kebun', kecil: 'tempat_kandang', burung: 'tempat_sangkar', reptil: 'tempat_terarium' };
const habVariant = (lv) => (lv <= 5 ? 1 : lv <= 10 ? 2 : 3);
export const STAFF_BOX = [34, 58];

function findFrame(data, name) {
  for (const k of ATLASES) {
    const f = data[k] && data[k].frames && data[k].frames[name];
    if (f) return { k, f };
  }
  return null;
}

function paint(scene, data, key, frameName, W, H, { exact = false, fillW = 1 } = {}) {
  const hit = findFrame(data, frameName);
  if (!hit || !scene.textures.exists(`aw_${hit.k}`)) return false;
  const src = scene.textures.get(`aw_${hit.k}`).getSourceImage();
  const [x, y, w, h] = hit.f;
  let cw = W; let ch = H;
  if (exact) { cw = w; ch = h; }
  const cv = document.createElement('canvas');
  cv.width = Math.max(1, Math.round(cw)); cv.height = Math.max(1, Math.round(ch));
  const c = cv.getContext('2d');
  c.imageSmoothingQuality = 'high';
  const s = Math.min(cv.width / w, cv.height / h) * fillW;
  const dw = w * s; const dh = h * s;
  c.drawImage(src, x, y, w, h, (cv.width - dw) / 2, cv.height - dh, dw, dh);
  if (scene.textures.exists(key)) scene.textures.remove(key);
  scene.textures.addCanvas(key, cv);
  return true;
}

function swapAll(scene) {
  try {
    const data = scene.cache.json.get('aw_atlas');
    if (!data) return;
    const sizeOf = (key) => { const im = scene.textures.exists(key) ? scene.textures.get(key).getSourceImage() : null; return im ? [im.width, im.height] : null; };
    let n = 0;
    for (const [key, frame] of Object.entries(FIX)) {
      const sz = sizeOf(key);
      if (sz && paint(scene, data, key, frame, sz[0], sz[1])) n++;
    }
    // karyawan: kotak berdiri 34x58
    for (const st of STAFF) {
      const f = STAFF_FRAME[st.id];
      if (f && paint(scene, data, `staff_${st.id}`, f, STAFF_BOX[0] * 4, STAFF_BOX[1] * 4)) { n++; scene.staffTall = true; }
    }
    // pelanggan: dua tampilan per jenis (biasa/senang)
    for (const type of A.CUSTOMER_TYPES_LOOK) {
      for (let k = 0; k < A.LOOKS_PER_TYPE; k++) {
        const key = A.lookKey(type, k);
        const sz = sizeOf(key);
        if (sz && paint(scene, data, key, `pelanggan_${type}_${k % 2 ? 'senang' : 'normal'}`, sz[0], sz[1])) n++;
      }
    }
    for (const [id, look] of Object.entries(A.REGULAR_LOOKS)) {
      const key = `reg_${id}`;
      const sz = sizeOf(key);
      if (sz && paint(scene, data, key, REG_FRAME(look), sz[0], sz[1])) n++;
    }
    // rak per kategori
    for (const cat of ['perlengkapan', 'ikan', 'burung', 'reptil', 'kecil']) {
      if (paint(scene, data, `rack_${cat}`, `toko_rak_${cat}`, 78 * 3, 88 * 3)) { n++; scene.rackCustom = true; }
    }
    // tempat berlevel (ukuran asli frame; ukuran tampil diatur di _updatePlots)
    for (const h of HABITATS) {
      for (let lv = 1; lv <= 15; lv++) {
        if (paint(scene, data, habKey(h.id, lv), `${HAB_FRAME[h.id]}_${habVariant(lv)}`, 0, 0, { exact: true })) { n++; scene.habCustom = true; }
      }
    }
    // tanah dan jalan
    for (const [key, frame] of [['aw_halaman_pasar', 'peta_karpet_pasar'], ['aw_halaman_pet', 'peta_halaman_pet']]) {
      if (paint(scene, data, key, frame, 0, 0, { exact: true })) n++;
    }
    scene.awGround = !!scene.textures.exists('aw_tanah');
    {
      // pola jalan: ambil bagian tengah jalan tanah (tanpa tepi)
      const hit = findFrame(data, 'jalant_lurus');
      if (hit && scene.textures.exists(`aw_${hit.k}`)) {
        const src = scene.textures.get(`aw_${hit.k}`).getSourceImage();
        const [x, y, w, h] = hit.f;
        const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128;
        cv.getContext('2d').drawImage(src, x + w * 0.1, y + h * 0.25, w * 0.35, h * 0.5, 0, 0, 128, 128);
        if (scene.textures.exists('aw_jalan')) scene.textures.remove('aw_jalan');
        scene.textures.addCanvas('aw_jalan', cv);
      }
    }
    scene.awSwapped = n;
  } catch (err) { console.warn('gambar peta kustom gagal dipasang', err); }
}

const preload0 = WorldScene.prototype.preload;
WorldScene.prototype.preload = function preload() {
  preload0.call(this);
  this.load.json('aw_atlas', assetUrl('atlas.json'));
  for (const k of ATLASES) this.load.image(`aw_${k}`, assetUrl(`atlas_${k}.webp`));
  this.load.image('aw_tanah', assetUrl('peta_tanah.webp'));
  this.load.once('complete', () => swapAll(this));
};

// Ukuran tampil tempat berlevel: lebar tetap, tinggi mengikuti rasio gambar.
const upd0 = WorldScene.prototype._updatePlots;
WorldScene.prototype._updatePlots = function _updatePlots(time, force) {
  if (this.habCustom) {
    for (const p of this.plots) {
      if (p.aw || !p.vis || p.slot === null || p.noBase) continue;
      const base = p.objs[0];
      if (!base || !base.texture) continue;
      const im = base.texture.getSourceImage();
      if (!im || !im.width) continue;
      const W = Math.min(158, p.w * 1.5);
      base.setDisplaySize(W, W * (im.height / im.width));
      p.aw = true;
    }
  }
  return upd0.call(this, time, force);
};
