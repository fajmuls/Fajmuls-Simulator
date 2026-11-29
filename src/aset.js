// Aset gambar kustom (hasil buatan pengguna) yang dipotong ke dalam atlas WebP.
// Daftar atlas dan bingkainya dibaca dari /aset/atlas.json (dibuat saat aset dikemas), jadi kode ini
// tidak perlu diubah saat aset bertambah. Bila berkas tidak ada, semua fungsi mengembalikan null / false.
export const ASET_BASE = '/aset/';

export const ATLAS = {}; // nama atlas -> { file, w, h, frames: { nama: [x, y, w, h] } }
const ok = {};          // nama atlas -> berkas gambarnya berhasil dimuat
let probing = null;

export const atlasOk = (k) => !!ok[k];

// Memuat atlas.json lalu memeriksa tiap atlas. Aman dipanggil berkali-kali.
export function probeAssets() {
  if (probing) return probing;
  if (typeof fetch === 'undefined' || typeof Image === 'undefined') return Promise.resolve(ok);
  probing = fetch(ASET_BASE + 'atlas.json')
    .then((r) => (r.ok && /json/.test(r.headers.get('content-type') || '') ? r.json() : null))
    .catch(() => null)
    .then((d) => {
      if (!d) return ok;
      Object.assign(ATLAS, d);
      return Promise.all(Object.entries(d).map(([k, a]) => new Promise((res) => {
        const im = new Image();
        im.onload = () => { ok[k] = true; res(); };
        im.onerror = () => { ok[k] = false; res(); };
        im.src = ASET_BASE + a.file;
      }))).then(() => ok);
    });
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
  el.style.cssText = `display:inline-block;flex:none;width:${(w * s).toFixed(1)}px;height:${(h * s).toFixed(1)}px;background:url(${ASET_BASE}${a.file}) -${(x * s).toFixed(1)}px -${(y * s).toFixed(1)}px/${(a.w * s).toFixed(1)}px ${(a.h * s).toFixed(1)}px no-repeat`;
  return el;
}

// String SVG yang menampilkan satu bingkai atlas (untuk fungsi lama yang menerima string SVG).
export function frameSVG(name, px = 48) {
  const f = frameOf(name);
  if (!f || !ok[f[0]]) return null;
  const [k, [x, y, w, h]] = f;
  const a = ATLAS[k];
  const s = px / Math.max(w, h);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${(w * s).toFixed(0)}" height="${(h * s).toFixed(0)}"><image href="${ASET_BASE}${a.file}" x="0" y="0" width="${a.w}" height="${a.h}"/></svg>`;
}

// Evolusi pet: Lv 10 = tahap 1, Lv 20 = tahap 2.
export const petStage = (p) => ((p && p.lv) >= 20 ? 2 : (p && p.lv) >= 10 ? 1 : 0);
export const petFrameName = (kind, stage = 0) => (stage ? `pet_${kind}_e${stage}` : `pet_${kind}`);
