// Sistem tempat: Peta Utama (hub) + Toko + Kebun, dengan layar loading di antaranya.
// - Hub: satu gambar utuh (peta_hub.webp) menutupi dunia; karakter berjalan, hari TIDAK berjalan.
// - Toko: area toko dari dunia lama (sampai gambar interior baru dikirim). Hari hanya berjalan di sini dan
//   karakter terkunci selama hari berjalan.
// - Kebun: strip kolam + kandang dari dunia lama.
// Dipasang sebagai tambahan di prototipe WorldScene (pola yang sama dengan asetworld.js), jadi logika pelanggan,
// rak, lahan, dan karyawan tidak berubah. Bila gambar hub tidak ada, game berjalan seperti dunia lama.
import { WorldScene } from './WorldScene.js';
import { NavGrid } from './nav.js';
import { SPOTS, WORLD, CELL, PAD, NAV_W, IW, IH, EXTRA_PLOTS, EXTRA_SIZE } from './worldmap.js';
import { CATEGORIES } from '../core/catalog.js';
import { INT_PLACES, INT_RECT, INT_FILE, INT_COLOR, INT_SPAWN, INT_EXIT, HOTSPOTS, addInteriorNav, interiorHomes } from './interiors.js';
import { assetUrl } from '../aset.js';
import { eggSVG, svgUri } from '../art.svg.js';
import { EGGS } from '../core/farm.js';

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

// Peta Utama (peta_hub.webp, 1400x1000). Koordinat diukur dari gambar V3 dalam satuan tampilan 1000x714; V = 1,4 ke dunia.
const V = 1.4;
const vp = ([x, y]) => ({ x: Math.round(x * V), y: Math.round(y * V) });
const vr = ([x, y, w, h]) => [x, y, w, h].map((n) => Math.round(n * V));
// Titik berdiri di depan pintu/tepi tiap tempat
export const HUB_SPOTS = {
  toko: vp([500, 662]), pasar: vp([205, 495]), pet: vp([822, 495]), kantor: vp([500, 266]),
  npc: vp([385, 442]), plaza: vp([500, 418]), kolam: vp([200, 252]), kandang: vp([805, 254]),
};
// Posisi Pak Pasar di peta utama (kaki karakter)
export const HUB_NPC = vp([340, 432]);

// Penghalang hub (satuan tampilan, dikalikan V): bangunan, pagar, pohon di tepi
const HUB_RECTS = [
  [-40, -40, 1100, 165], // pegunungan dan hutan atas
  [365, 0, 270, 242], // balai
  [0, 125, 340, 112], // gerbang kebun kiri
  [690, 100, 310, 138], // gerbang kandang kanan
  [0, 235, 55, 480], // hutan kiri
  [35, 285, 265, 190], // lapak pasar
  [690, 265, 295, 215], // rumah pet
  [345, 455, 320, 180], [440, 420, 120, 40], // toko (badan dan puncak atap)
  [925, 240, 75, 474], [800, 640, 200, 74], [0, 480, 125, 234], [0, 700, 1000, 20],
].map(vr);
// Lampu taman, air mancur, semak
const HUB_CIRCLES = [[318, 330, 13], [685, 330, 13], [360, 468, 13], [655, 468, 13], [358, 228, 13], [642, 228, 13], [500, 322, 62], [230, 665, 22]].map(([x, y, r]) => [Math.round(x * V), Math.round(y * V), Math.round(r * V)]);

export function buildHubNav() {
  const nav = new NavGrid(NAV_W, WORLD.h, CELL);
  for (const [x, y, w, h] of HUB_RECTS) nav.addRect(x, y, w, h, PAD);
  for (const [x, y, r] of HUB_CIRCLES) nav.addCircle(x, y, r + PAD);
  addInteriorNav(nav, CATEGORIES.length, PAD);
  return nav;
}

// Area ketuk di hub -> tujuan
const HUB_TARGETS = [
  { id: 'npc', rect: vr([310, 385, 60, 60]), spot: 'npc' },
  { id: 'toko', rect: vr([345, 420, 320, 235]), spot: 'toko' },
  { id: 'pasar', rect: vr([35, 285, 265, 210]), spot: 'pasar' },
  { id: 'pet', rect: vr([690, 265, 295, 230]), spot: 'pet' },
  { id: 'kantor', rect: vr([365, 0, 270, 262]), spot: 'kantor' },
  { id: 'kolam', rect: vr([0, 100, 340, 150]), spot: 'kolam' },
  { id: 'kandang', rect: vr([690, 60, 310, 190]), spot: 'kandang' },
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
  // Pak Pasar berdiri di jalan dekat alun-alun; tanda seru ikut dipindah
  if (scene.npc) {
    scene.npc.setPosition(HUB_NPC.x, HUB_NPC.y);
    if (scene.npcMark) {
      scene.tweens.killTweensOf(scene.npcMark);
      scene.npcMark.setPosition(HUB_NPC.x, HUB_NPC.y - 80);
      scene.tweens.add({ targets: scene.npcMark, y: HUB_NPC.y - 88, duration: 520, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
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
  const z = this.place === 'hub' || this.place === 'world' ? Math.max(Math.min(w / VIEW_W, h / VIEW_MIN_H), h / R.h, w / R.w) : Math.max(w / R.w, Math.min(h / R.h, (w / R.w) * 1.2));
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
  this.hooks.onPlace?.(place);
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
  // tanda tiga lapak pasar: papan nama di atas tiap alas (alas dan atap sudah ada di gambar V3)
  sign('pasar', 0.25, 0.425, '🌾 Pakan', 84);
  sign('pasar', 0.77, 0.425, '🐾 Hewan', 84);
  sign('pasar', 0.51, 0.255, '🧪 Ramuan', 92);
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
  stall(0.25, 0.505, ['icon_cacing', 'icon_jangkrik', 'icon_pelet'], 112);
  stall(0.77, 0.505, ['icon_lele', 'icon_mas', 'icon_hamster'], 112);
  stall(0.51, 0.315, ['icon_voer', 'icon_pelet'], 90);
  // petak batu cadangan di kebun: belum dipakai jenis apa pun
  for (const [x, y] of EXTRA_PLOTS) {
    const [w, h] = EXTRA_SIZE;
    const g = this.add.graphics().setDepth(y + 1);
    g.fillStyle(0x1d1208, 0.5).fillRoundedRect(x - w / 2, y - h / 2, w, h, 8);
    this.add.text(x, y, '🌱 Segera', { fontFamily: FONT, fontSize: '12px', fontStyle: 'bold', color: '#fff6dc', stroke: '#3b2a1c', strokeThickness: 3 }).setOrigin(0.5).setDepth(y + 2);
  }
  // telur di rumah pet (tiga tingkat), diletakkan di bantalan alas dan melayang pelan. Sprite telur yang sudah ada di game.
  const EGGS = [{ fx: 0.21, fy: 0.483, k: 'egg_telur', n: 'Biasa' }, { fx: 0.503, fy: 0.439, k: 'egg_emas', n: 'Emas' }, { fx: 0.803, fy: 0.487, k: 'egg_berlian', n: 'Berlian' }];
  EGGS.forEach((o, i) => {
    const q = at('pet', o.fx, o.fy);
    if (this.textures.exists(o.k)) {
      const img = this.add.image(q.x, q.y + 6, o.k).setOrigin(0.5, 1).setDisplaySize(40, 50).setDepth(q.y + 4);
      this.tweens.add({ targets: img, y: img.y - 4, duration: 900 + i * 150, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
    this.add.text(q.x, q.y + 28, o.n, { fontFamily: FONT, fontSize: '11px', fontStyle: 'bold', color: '#fff6dc', stroke: '#3b2a1c', strokeThickness: 3 }).setOrigin(0.5, 0).setDepth(q.y + 5);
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
    if (hit) { this._goTo(R.x + hit.go[0] * IW, hit.go[1] * IH, () => this.hooks.onTapBuilding?.(hit.act, hit.egg ? { egg: hit.egg } : undefined)); return; }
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
  for (const e of EGGS) this.load.svg(`egg_${e.id}`, svgUri(eggSVG(e)), { scale: 2 });
};
