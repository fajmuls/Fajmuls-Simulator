// Aset gambar kustom (hasil buatan pengguna) yang dipotong ke dalam atlas WebP.
// Sumber aset, berurutan: (1) server di /aset/ (bila aset.tar.gz sudah ada di repo), lalu (2) paket yang dipasang
// langsung dari dalam game (disimpan di IndexedDB). Daftar atlas dibaca dari atlas.json. Bila tidak ada keduanya,
// semua fungsi mengembalikan null / false dan game memakai gambar lama.
export const ASET_BASE = '/aset/';

export const ATLAS = {}; // nama atlas -> { file, w, h, frames: { nama: [x, y, w, h] } }
const ok = {};          // nama atlas -> berkas gambarnya berhasil dimuat
const urls = {};        // jalur relatif -> blob URL (hanya untuk paket yang dipasang dalam game)
let pack = false;
let probing = null;

export const atlasOk = (k) => !!ok[k];
export const hasPack = () => pack;
export const hasFile = (path) => !!urls[path];
// URL sebuah berkas aset: blob dari paket terpasang bila ada, kalau tidak alamat server.
export const assetUrl = (path) => urls[path] || ASET_BASE + path;

// ---------- Penyimpanan paket di IndexedDB ----------
const DB = 'fajmuls-aset';
const idb = () => new Promise((res, rej) => {
  const r = indexedDB.open(DB, 1);
  r.onupgradeneeded = () => r.result.createObjectStore('files');
  r.onsuccess = () => res(r.result);
  r.onerror = () => rej(r.error);
});
async function idbAll() {
  const db = await idb();
  return new Promise((res, rej) => {
    const out = {};
    const req = db.transaction('files').objectStore('files').openCursor();
    req.onsuccess = () => { const c = req.result; if (c) { out[c.key] = c.value; c.continue(); } else res(out); };
    req.onerror = () => rej(req.error);
  });
}
async function idbReplace(map) {
  const db = await idb();
  return new Promise((res, rej) => {
    const tx = db.transaction('files', 'readwrite');
    const st = tx.objectStore('files');
    st.clear();
    for (const [k, v] of Object.entries(map)) st.put(v, k);
    tx.oncomplete = () => res();
    tx.onerror = () => rej(tx.error);
  });
}

const MIME = { webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', json: 'application/json', mp3: 'audio/mpeg' };

// Memasang paket aset.tar.gz dari berkas yang dipilih pengguna (tanpa GitHub).
export async function importPack(file) {
  if (typeof DecompressionStream === 'undefined') throw new Error('browser ini belum mendukung, perbarui browser');
  const raw = await new Response(file.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const u8 = new Uint8Array(raw);
  const dec = new TextDecoder();
  const files = {};
  let off = 0;
  while (off + 512 <= u8.length) {
    const hdr = u8.subarray(off, off + 512);
    if (hdr.every((b) => b === 0)) break;
    let name = dec.decode(hdr.subarray(0, 100)).replace(/\0.*$/s, '');
    const prefix = dec.decode(hdr.subarray(345, 500)).replace(/\0.*$/s, '');
    if (prefix) name = `${prefix}/${name}`;
    const size = parseInt(dec.decode(hdr.subarray(124, 136)).replace(/\0.*$/s, '').trim() || '0', 8) || 0;
    const type = String.fromCharCode(hdr[156] || 48);
    off += 512;
    if (type === '0' && name.startsWith('aset/')) {
      const rel = name.slice(5);
      const ext = rel.split('.').pop().toLowerCase();
      files[rel] = new Blob([u8.slice(off, off + size)], { type: MIME[ext] || 'application/octet-stream' });
    }
    off += Math.ceil(size / 512) * 512;
  }
  if (!files['atlas.json']) throw new Error('bukan paket aset Pasar Satwa');
  await idbReplace(files);
  return Object.keys(files).length;
}

async function fetchJson(url) {
  try {
    const r = await fetch(url);
    if (!r.ok || !/json/.test(r.headers.get('content-type') || '')) return null;
    return await r.json();
  } catch { return null; }
}

async function doProbe() {
  let data = await fetchJson(`${ASET_BASE}atlas.json`);
  if (!data && typeof indexedDB !== 'undefined') {
    try {
      const files = await idbAll();
      if (files['atlas.json']) {
        for (const [p, blob] of Object.entries(files)) urls[p] = URL.createObjectURL(blob);
        data = JSON.parse(await files['atlas.json'].text());
        pack = true;
      }
    } catch { data = null; }
  }
  if (!data) return ok;
  Object.assign(ATLAS, data);
  await Promise.all(Object.entries(data).map(([k, a]) => new Promise((res) => {
    const im = new Image();
    im.onload = () => { ok[k] = true; res(); };
    im.onerror = () => { ok[k] = false; res(); };
    im.src = assetUrl(a.file);
  })));
  return ok;
}

// Memuat atlas.json lalu memeriksa tiap atlas. Aman dipanggil berkali-kali.
export function probeAssets() {
  if (probing) return probing;
  if (typeof fetch === 'undefined' || typeof Image === 'undefined') return Promise.resolve(ok);
  probing = doProbe();
  return probing;
}

export function frameOf(name) {
  for (const [k, a] of Object.entries(ATLAS)) if (a.frames[name]) return [k, a.frames[name]];
  return null;
}
export const hasAsset = (name) => { const f = frameOf(name); return !!f && !!ok[f[0]]; };

// Elemen DOM berisi satu bingkai atlas (sisi terpanjang = size piksel). null bila aset belum ada.
export function spriteEl(name, size = 48, cls = '') {
  const f = frameOf(name);
  if (!f || !ok[f[0]]) return null;
  const [k, [x, y, w, h]] = f;
  const a = ATLAS[k];
  const s = size / Math.max(w, h);
  const el = document.createElement('div');
  el.className = `sprite ${cls}`.trim();
  el.style.cssText = `display:inline-block;flex:none;width:${(w * s).toFixed(1)}px;height:${(h * s).toFixed(1)}px;background:url(${assetUrl(a.file)}) -${(x * s).toFixed(1)}px -${(y * s).toFixed(1)}px/${(a.w * s).toFixed(1)}px ${(a.h * s).toFixed(1)}px no-repeat`;
  return el;
}

// String SVG yang menampilkan satu bingkai atlas (untuk fungsi lama yang menerima string SVG).
export function frameSVG(name, px = 48) {
  const f = frameOf(name);
  if (!f || !ok[f[0]]) return null;
  const [k, [x, y, w, h]] = f;
  const a = ATLAS[k];
  const s = px / Math.max(w, h);
  // clipPath: bila kotak tampil tidak sama rasio dengan bingkai (pembulatan atau CSS 100%), gambar di luar bingkai
  // (objek tetangga di atlas) tidak boleh ikut terlihat.
  const id = `fc${k}_${x}_${y}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${(w * s).toFixed(0)}" height="${(h * s).toFixed(0)}"><defs><clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath></defs><g clip-path="url(#${id})"><image href="${assetUrl(a.file)}" x="0" y="0" width="${a.w}" height="${a.h}"/></g></svg>`;
}

// Evolusi pet: Lv 10 = tahap 1, Lv 20 = tahap 2.
export const petStage = (p) => ((p && p.lv) >= 20 ? 2 : (p && p.lv) >= 10 ? 1 : 0);
export const petFrameName = (kind, stage = 0) => (stage ? `pet_${kind}_e${stage}` : `pet_${kind}`);
