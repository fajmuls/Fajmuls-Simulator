// Sistem tempat: Peta Utama (hub) + Toko + Kebun, dengan layar loading di antaranya.
// - Hub: satu gambar utuh (peta_hub.webp) menutupi dunia; karakter berjalan, hari TIDAK berjalan.
// - Toko: area toko dari dunia lama (sampai gambar interior baru dikirim). Hari hanya berjalan di sini dan
//   karakter terkunci selama hari berjalan.
// - Kebun: strip kolam + kandang dari dunia lama.
// Dipasang sebagai tambahan di prototipe WorldScene (pola yang sama dengan asetworld.js), jadi logika pelanggan,
// rak, lahan, dan karyawan tidak berubah. Bila gambar hub tidak ada, game berjalan seperti dunia lama.
import { WorldScene } from './WorldScene.js';
import { NavGrid } from './nav.js';
import { SPOTS, WORLD, CELL, PAD, NAV_W, IW, IH } from './worldmap.js';
import { CATEGORIES } from '../core/catalog.js';
import { INT_PLACES, INT_RECT, INT_FILE, INT_COLOR, INT_SPAWN, INT_EXIT, HOTSPOTS, addInteriorNav, interiorHomes } from './interiors.js';
import { assetUrl } from '../aset.js';

const VIEW_W = 520;
const VIEW_MIN_H = 380;

// Kotak kamera/jelajah tiap tempat (satuan dunia)
export const PLACE_RECT = {
  hub: { x: 0, y: 0, w: 1400, h: 1000 },
  ...INT_RECT,
};
const hl = (p) => p === 'hub';
const isInt = (p) => INT_PLACES.includes(p);
const PLACE_LABEL = { hub: 'Peta Utama', toko: 'Toko', kebun: 'Kebun', pasar: 'Pasar', pet: 'Rumah Pet', balai: 'Balai' };

// Titik berdiri di hub (cocok dengan gambar peta_hub.webp 1400x1000)
export const HUB_SPOTS = {
  toko: { x: 703, y: 668 }, pasar: { x: 262, y: 648 }, pet: { x: 1190, y: 692 }, kantor: { x: 703, y: 270 },
  npc: { x: 650, y: 410 }, plaza: { x: 703, y: 420 }, kolam: { x: 270, y: 400 }, kandang: { x: 1140, y: 400 },
};

// Penghalang hub: [x, y, w, h]
const HUB_RECTS = [
  [-60, -60, 1520, 70], [-60, 975, 700, 90], [770, 975, 700, 90], [-60, -60, 40, 1120], [1385, -60, 80, 1120],
  [520, 0, 360, 250], // balai
  [50, 115, 430, 272], [930, 115, 430, 272], // kolam dan kebun berpagar
  [25, 425, 325, 190], // lapak pasar
  [1060, 425, 285, 225], // rumah pet
  [520, 455, 360, 198], // toko
  [400, 690, 85, 270], [940, 680, 60, 250], [250, 840, 235, 140], [940, 840, 450, 140], [1230, 700, 160, 280], [0, 890, 250, 100],
  [0, 330, 40, 240], [0, 640, 100, 250], [1330, 400, 70, 300],
  [800, 262, 62, 80], // papan petunjuk
];
const HUB_CIRCLES = [[703, 318, 62], [515, 215, 14], [888, 215, 14], [520, 290, 24], [520, 355, 24], [905, 290, 24], [900, 360, 24]];

export function buildHubNav() {
  const nav = new NavGrid(NAV_W, WORLD.h, CELL);
  for (const [x, y, w, h] of HUB_RECTS) nav.addRect(x, y, w, h, PAD);
  for (const [x, y, r] of HUB_CIRCLES) nav.addCircle(x, y, r + PAD);
  addInteriorNav(nav, CATEGORIES.length, PAD);
  return nav;
}

// Area ketuk di hub -> tujuan
const HUB_TARGETS = [
  { id: 'toko', rect: [520, 455, 360, 198], spot: 'toko' },
  { id: 'pasar', rect: [25, 425, 325, 215], spot: 'pasar' },
  { id: 'pet', rect: [1060, 425, 285, 250], spot: 'pet' },
  { id: 'kantor', rect: [520, 0, 360, 262], spot: 'kantor' },
  { id: 'npc', rect: [610, 340, 70, 80], spot: 'npc' },
  { id: 'kolam', rect: [50, 115, 430, 280], spot: 'kolam' },
  { id: 'kandang', rect: [930, 115, 430, 280], spot: 'kandang' },
];
const inRect = (x, y, [rx, ry, rw, rh]) => x >= rx && x <= rx + rw && y >= ry && y <= ry + rh;

const destOf = (id) => (id === 'kolam' || id === 'kandang' || id === 'kebun' ? 'kebun' : id === 'toko' ? 'toko' : id === 'pasar' ? 'pasar' : id === 'pet' ? 'pet' : id === 'kantor' ? 'balai' : 'hub');

// ---------- Layar loading antar tempat ----------
let loadEl = null;
function loader() {
  if (loadEl) return loadEl;
  const bg = `url(${assetUrl('latar_loading.webp')}) center / cover no-repeat, `;
  loadEl = document.createElement('div');
  loadEl.id = 'place-load';
  loadEl.style.cssText = `position:fixed;inset:0;z-index:90;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:${bg}#fff3d6;color:#fff;font:900 22px 'Trebuchet MS','Segoe UI',system-ui,sans-serif;text-shadow:0 2px 4px #3b2a1c,0 0 8px #3b2a1c;opacity:0;pointer-events:none;transition:opacity .22s ease`;
  loadEl.innerHTML = '<div class="pl-name"></div><div style="width:min(60vw,240px);height:14px;border:3px solid #3b2a1c;border-radius:10px;background:#fffaf0;overflow:hidden;box-shadow:2px 2px 0 #3b2a1c"><div class="pl-bar" style="height:100%;width:0;background:repeating-linear-gradient(135deg,#ff9f1c 0 12px,#ffc15e 12px 24px);transition:width .7s ease-out"></div></div>';
  document.body.append(loadEl);
  return loadEl;
}

const create0 = WorldScene.prototype.create;
WorldScene.prototype.create = function create() {
  create0.call(this);
  try { initPlaces(this); } catch (err) { console.warn('sistem tempat gagal dipasang, dunia lama dipakai', err); this.place = 'world'; }
};

function initPlaces(scene) {
  scene.navWorld = scene.nav;
  scene.place = 'world';
  if (!scene.textures.exists('aw_hub')) return; // tanpa gambar hub: perilaku lama
  scene.navHub = buildHubNav();
  for (const p of INT_PLACES) {
    const k = `aw_int_${p}`;
    if (scene.textures.exists(k)) scene.add.image(INT_RECT[p].x, 0, k).setOrigin(0).setDisplaySize(IW, IH).setDepth(-10);
  }
  scene.hubImg = scene.add.image(0, 0, 'aw_hub').setOrigin(0).setDisplaySize(WORLD.w, WORLD.h).setDepth(4000);
  scene.moving = false;
  // tombol "Peta" melayang (keluar dari toko/kebun ke hub)
  const host = document.getElementById('game')?.parentElement;
  if (host) {
    const b = document.createElement('button');
    b.id = 'placebtn';
    b.className = 'btn small';
    b.style.cssText = 'position:absolute;right:8px;top:8px;z-index:6;display:none';
    b.addEventListener('click', () => scene.leavePlace());
    host.append(b);
    scene.placeBtn = b;
  }
  scene.setPlace('hub', HUB_SPOTS.toko, true);
}

WorldScene.prototype.currentPlace = function currentPlace() { return this.place; };

// Kotak dan zoom kamera mengikuti tempat
WorldScene.prototype._rect = function _rect() { return PLACE_RECT[this.place] || PLACE_RECT.hub; };

WorldScene.prototype._fitCamera = function _fitCamera() {
  const cam = this.cameras.main;
  const w = this.scale.width;
  const h = this.scale.height;
  const R = this._rect ? this._rect() : { x: 0, y: 0, w: WORLD.w, h: WORLD.h };
  const z = this.place === 'hub' || this.place === 'world' ? Math.max(Math.min(w / VIEW_W, h / VIEW_MIN_H), h / R.h, w / R.w) : Math.max(Math.min(w / VIEW_W, h / VIEW_MIN_H), w / R.w);
  if (this.place === 'hub' || this.place === 'world') cam.setBounds(R.x, R.y, R.w, R.h); else cam.setBounds(R.x - 3000, R.y - 3000, R.w + 6000, R.h + 6000);
  cam.setZoom(z);
  this.baseZoom = z;
  this.tint.setSize(w, h);
};

WorldScene.prototype._clampCam = function _clampCam() {
  const cam = this.cameras.main;
  const R = this._rect();
  const hw = cam.width / cam.zoom / 2;
  const hh = cam.height / cam.zoom / 2;
  const p = this.camPos;
  p.x = hw * 2 >= R.w ? R.x + R.w / 2 : Math.max(R.x + hw, Math.min(R.x + R.w - hw, p.x));
  p.y = hh * 2 >= R.h ? R.y + R.h / 2 : Math.max(R.y + hh, Math.min(R.y + R.h - hh, p.y));
};

WorldScene.prototype.setPlace = function setPlace(place, spawn, instant = false) {
  this.place = place;
  const hub = hl(place);
  this.nav = this.navHub;
  this.hubImg?.setVisible(hub);
  if (this.npc) { this.npc.setVisible(place === 'hub').setDepth(place === 'hub' ? 4300 : 355); }
  this.path = []; this.pathThen = null;
  if (this.dest) { this.dest.destroy(); this.dest = null; }
  if (spawn) {
    let s = spawn;
    if (!this.nav.walkable(s.x, s.y)) { const c = this.nav.nearestFree(s.x, s.y); if (c) s = this.nav.center(c[0], c[1]); }
    this.player.x = s.x; this.playerY = s.y;
  }
  this.player.setDisplaySize(hub ? 36 : 44, hub ? 56 : 68);
  this._drawInterior?.();
  this._drawMask();
  this._drawExit();
  this._fitCamera();
  this.camPos = { x: this.player.x, y: this.playerY - 40 };
  this._clampCam();
  this.cameras.main.centerOn(this.camPos.x, this.camPos.y);
  this._syncPlaceBtn();
  if (!instant) this._zoneT = 0;
};

// Di luar gambar interior diisi warna tepi gambar (bukan hitam)
WorldScene.prototype._drawMask = function _drawMask() {
  if (!this.maskG) this.maskG = this.add.graphics().setDepth(9200);
  const g = this.maskG;
  g.clear();
  const col = INT_COLOR[this.place];
  if (col === undefined) return;
  const R = this._rect();
  g.fillStyle(col, 1);
  const B = 3000;
  g.fillRect(R.x - B, R.y - B, R.w + 2 * B, B);
  g.fillRect(R.x - B, R.y + R.h, R.w + 2 * B, B);
  g.fillRect(R.x - B, R.y, B, R.h);
  g.fillRect(R.x + R.w, R.y, B, R.h);
};

// Pintu keluar: pintunya sudah ada di gambar interior; kode menambahkan panah dan tulisan "Keluar"
WorldScene.prototype._drawExit = function _drawExit() {
  if (!this.exitT) {
    this.exitT = this.add.text(0, 0, '🚪 Keluar ▼', { fontFamily: "'Trebuchet MS',system-ui,sans-serif", fontSize: '12px', fontStyle: 'bold', color: '#fff6dc', stroke: '#3b2a1c', strokeThickness: 4 }).setOrigin(0.5, 1).setDepth(9151);
    this.tweens.add({ targets: this.exitT, scaleX: 1.08, scaleY: 1.08, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }
  const e = INT_EXIT[this.place];
  this.exitT.setVisible(!!e);
  if (e) this.exitT.setPosition(e.x, e.y - 30);
};

// Hiasan kode per tempat (dibuat sekali): papan lapak pasar, telur di rumah pet
WorldScene.prototype._drawInterior = function _drawInterior() {
  if (this._intDone) return;
  this._intDone = true;
  const at = (pl, fx, fy) => ({ x: INT_RECT[pl].x + fx * IW, y: fy * IH });
  const FONT = "'Trebuchet MS',system-ui,sans-serif";
  const sign = (pl, fx, fy, text, w) => {
    const q = at(pl, fx, fy);
    const g = this.add.graphics().setDepth(q.y + 2);
    g.fillStyle(0x3b2a1c, 0.25).fillRoundedRect(q.x - w / 2 + 2, q.y - 9, w, 22, 6);
    g.fillStyle(0xc98a4b, 1).fillRoundedRect(q.x - w / 2, q.y - 12, w, 22, 6);
    g.lineStyle(2, 0x3b2a1c, 1).strokeRoundedRect(q.x - w / 2, q.y - 12, w, 22, 6);
    this.add.text(q.x, q.y - 1, text, { fontFamily: FONT, fontSize: '12px', fontStyle: 'bold', color: '#fff6dc', stroke: '#3b2a1c', strokeThickness: 3 }).setOrigin(0.5).setDepth(q.y + 3);
  };
  sign('pasar', 0.26, 0.39, '🌾 Pakan', 84);
  sign('pasar', 0.74, 0.39, '🐾 Hewan', 84);
  sign('pasar', 0.5, 0.215, '🧪 Ramuan', 92);
  // lapak pasar: meja dengan dagangan (ikon barang yang sudah ada di game)
  const stall = (fx, fy, icons, w) => {
    const q = at('pasar', fx, fy);
    const g = this.add.graphics().setDepth(q.y);
    g.fillStyle(0x3b2a1c, 0.25).fillEllipse(q.x, q.y + 6, w + 14, 14);
    g.fillStyle(0x7a4a22, 1).fillRect(q.x - w / 2 + 8, q.y - 4, 8, 14).fillRect(q.x + w / 2 - 16, q.y - 4, 8, 14);
    g.fillStyle(0xb9854a, 1).fillRoundedRect(q.x - w / 2, q.y - 18, w, 20, 5);
    g.lineStyle(2, 0x3b2a1c, 1).strokeRoundedRect(q.x - w / 2, q.y - 18, w, 20, 5);
    g.fillStyle(0xd9a566, 1).fillRect(q.x - w / 2 + 3, q.y - 16, w - 6, 4);
    icons.forEach((k, i) => {
      if (!this.textures.exists(k)) return;
      const x = q.x - ((icons.length - 1) * 30) / 2 + i * 30;
      this.add.image(x, q.y - 14, k).setOrigin(0.5, 1).setDisplaySize(28, 28).setDepth(q.y + 1);
    });
  };
  stall(0.26, 0.5, ['icon_cacing', 'icon_jangkrik', 'icon_pelet'], 112);
  stall(0.74, 0.5, ['icon_lele', 'icon_mas', 'icon_hamster'], 112);
  stall(0.5, 0.275, ['icon_voer', 'icon_pelet'], 90);
  // telur di rumah pet (tiga tingkat), melayang pelan
  const EGGS = [{ fx: 0.2, fy: 0.46, c: 0xfff3d6, e: 0xc9a66b, n: 'Biasa' }, { fx: 0.5, fy: 0.415, c: 0xffd84d, e: 0xb8860b, n: 'Emas' }, { fx: 0.805, fy: 0.465, c: 0x8fe3ff, e: 0x2b7fb8, n: 'Berlian' }];
  EGGS.forEach((o, i) => {
    const q = at('pet', o.fx, o.fy);
    const g = this.add.graphics().setDepth(q.y + 4);
    g.fillStyle(0x3b2a1c, 0.25).fillEllipse(q.x, q.y + 2, 34, 9);
    g.fillStyle(o.c, 1).fillEllipse(q.x, q.y - 14, 26, 34);
    g.fillStyle(0xffffff, 0.55).fillEllipse(q.x - 5, q.y - 22, 7, 11);
    g.lineStyle(2, o.e, 1).strokeEllipse(q.x, q.y - 14, 26, 34);
    this.tweens.add({ targets: g, y: -3, duration: 900 + i * 150, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.add.text(q.x, q.y + 12, o.n, { fontFamily: FONT, fontSize: '11px', fontStyle: 'bold', color: '#fff6dc', stroke: '#3b2a1c', strokeThickness: 3 }).setOrigin(0.5, 0).setDepth(q.y + 5);
  });
};

WorldScene.prototype._homesOf = function _homesOf(type) {
  this._homes = this._homes || interiorHomes();
  return this._homes[type] || this._homes.kasir;
};

WorldScene.prototype._syncPlaceBtn = function _syncPlaceBtn() {
  const b = this.placeBtn;
  if (!b) return;
  const show = this.place !== 'hub' && this.place !== 'world';
  b.style.display = show ? '' : 'none';
  const locked = this.dayActive && this.place === 'toko';
  b.textContent = locked ? '🔒 Hari berjalan' : '🗺️ Ke Peta';
  b.style.opacity = locked ? '0.75' : '1';
};

WorldScene.prototype.enterPlace = function enterPlace(place, spawn, then) {
  if (this.moving) return;
  this.moving = true;
  const el = loader();
  el.querySelector('.pl-name').textContent = `Menuju ${PLACE_LABEL[place] || ''}…`;
  const bar = el.querySelector('.pl-bar');
  bar.style.transition = 'none'; bar.style.width = '0';
  el.style.opacity = '1'; el.style.pointerEvents = 'auto';
  setTimeout(() => { bar.style.transition = 'width .7s ease-out'; bar.style.width = '100%'; }, 30);
  setTimeout(() => {
    this.setPlace(place, spawn);
    this.setCarry?.(this.carry);
  }, 300);
  setTimeout(() => {
    el.style.opacity = '0'; el.style.pointerEvents = 'none';
    this.moving = false;
    this._syncPlaceBtn();
    then?.();
  }, 900);
};

WorldScene.prototype.leavePlace = function leavePlace() {
  if (this.place === 'world' || this.place === 'hub') return;
  if (this.dayActive && this.place === 'toko') { this._popup(this.player.x, this.playerY - 90, 'Selesaikan hari dulu', '#ffd0d0'); return; }
  const back = this.place === 'toko' ? HUB_SPOTS.toko : this.place === 'kebun' ? HUB_SPOTS.kolam : HUB_SPOTS[this.place === 'balai' ? 'kantor' : this.place];
  this.enterPlace('hub', back);
};

const travel0 = WorldScene.prototype.travelTo;
WorldScene.prototype.travelTo = function travelTo(id, then) {
  if (this.place === 'world') return travel0.call(this, id, then);
  if (this.moving) return;
  const dest = destOf(id);
  if (this.dayActive && dest !== 'toko') { this._popup(this.player.x, this.playerY - 90, 'Selesaikan hari dulu', '#ffd0d0'); return; }
  if (dest === this.place) {
    if (dest === 'hub') {
      const s = HUB_SPOTS[id] || HUB_SPOTS.plaza;
      this._goTo(s.x, s.y, then);
    } else if (dest === 'pasar' || dest === 'pet' || dest === 'balai') then?.();
    else travel0.call(this, id, then);
    return;
  }
  const spawn = dest === 'toko' ? SPOTS.start : isInt(dest) ? INT_SPAWN[dest] : (id === 'toko' ? HUB_SPOTS.toko : (HUB_SPOTS[id] || HUB_SPOTS.plaza));
  this.enterPlace(dest, spawn, then);
};

const open0 = WorldScene.prototype.openShop;
WorldScene.prototype.openShop = function openShop() {
  if (this.place === 'world' || this.place === 'toko') { open0.call(this); this._syncPlaceBtn(); return; }
  if (this.moving) return;
  this.enterPlace('toko', SPOTS.start, () => { open0.call(this); this._syncPlaceBtn(); });
};

const finish0 = WorldScene.prototype._finishDay;
WorldScene.prototype._finishDay = function _finishDay() {
  finish0.call(this);
  this._syncPlaceBtn?.();
};

const zone0 = WorldScene.prototype.currentHub;
WorldScene.prototype.currentHub = function currentHub() {
  if (this.place === 'world') return zone0.call(this);
  return this.place === 'kebun' ? 'kebun' : this.place === 'toko' ? 'toko' : this.place === 'pasar' ? 'pasar' : this.place === 'pet' ? 'pet' : this.place === 'balai' ? 'kantor' : 'luar';
};
WorldScene.prototype._trackZone = function _trackZone(time) {
  if (time - this._zoneT < 200) return;
  this._zoneT = time;
  const z = this.currentHub();
  if (z !== this._zone) { this._zone = z; this.hooks.onHub?.(z); }
};

// Ketukan di hub
const tap0 = WorldScene.prototype._onTap;
WorldScene.prototype._onTap = function _onTap(x, y) {
  if (this.place === 'world') return tap0.call(this, x, y);
  if (this.moving) return;
  const ex = INT_EXIT[this.place];
  if (ex && Math.hypot(x - ex.x, y - (ex.y - 10)) < 46) { this._goTo(ex.x, ex.y - 10, () => this.leavePlace()); return; }
  const hs = HOTSPOTS[this.place];
  if (hs) {
    const R = this._rect();
    const hit = hs.find((h) => inRect(x, y, [R.x + h.r[0] * IW, h.r[1] * IH, (h.r[2] - h.r[0]) * IW, (h.r[3] - h.r[1]) * IH]));
    if (hit) { this._goTo(R.x + hit.go[0] * IW, hit.go[1] * IH, () => this.hooks.onTapBuilding?.(hit.act)); return; }
    if (inRect(x, y, [R.x, R.y, R.w, R.h])) this._goTo(x, y);
    return;
  }
  if (this.place !== 'hub') return tap0.call(this, x, y);
  const hit = HUB_TARGETS.find((t) => inRect(x, y, t.rect));
  if (hit) {
    const s = HUB_SPOTS[hit.spot];
    const go = () => {
      if (hit.id === 'toko') this.travelTo('toko');
      else if (hit.id === 'kolam' || hit.id === 'kandang') this.travelTo(hit.id);
      else if (hit.id === 'npc') this.hooks.onTapBuilding?.(hit.id);
      else this.travelTo(hit.id, () => this.hooks.onTapBuilding?.(hit.id));
    };
    this._goTo(s.x, s.y, go);
    return;
  }
  this._goTo(x, y);
};

// Di hub, karakter, peliharaan, dan penanda tujuan harus di atas gambar peta
const move0 = WorldScene.prototype._movePlayer;
WorldScene.prototype._movePlayer = function _movePlayer(time, dt) {
  move0.call(this, time, dt);
  if (hl(this.place)) {
    this.player.setDepth(5000 + this.playerY);
    if (this.dest) this.dest.setDepth(4001);
  }
};
const pets0 = WorldScene.prototype._updatePets;
WorldScene.prototype._updatePets = function _updatePets(time, dt) {
  pets0.call(this, time, dt);
  if (hl(this.place)) for (const s of this.petSprites) { s.img.setDepth(5001 + s.img.y); s.ring.setDepth(4999 + s.img.y); }
};

// Muat gambar hub
const preload0 = WorldScene.prototype.preload;
WorldScene.prototype.preload = function preload() {
  preload0.call(this);
  this.load.image('aw_hub', assetUrl('peta_hub.webp'));
  for (const p of INT_PLACES) this.load.image(`aw_int_${p}`, assetUrl(INT_FILE[p]));
};
