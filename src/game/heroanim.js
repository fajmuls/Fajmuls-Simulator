// Animasi pemain 4 arah dari atlas_anim.webp (hero: diam dan jalan depan/belakang/samping; kiri = cermin kanan).
// Bila atlas tidak ada, gambar diam lama tetap dipakai.
import { WorldScene } from './WorldScene.js';
import { assetUrl } from '../aset.js';

const WALK_FPS = 10;

const preload0 = WorldScene.prototype.preload;
WorldScene.prototype.preload = function preload() {
  preload0.call(this);
  this.load.image('aw_anim', assetUrl('atlas_anim.webp'));
  this.load.json('aw_animjson', assetUrl('anim.json'));
};

const create0 = WorldScene.prototype.create;
WorldScene.prototype.create = function create() {
  create0.call(this);
  try {
    const data = this.cache.json.get('aw_animjson');
    if (!data || !this.textures.exists('aw_anim')) return;
    const tex = this.textures.get('aw_anim');
    for (const [n, [x, y, w, h]] of Object.entries(data.frames)) tex.add(n, 0, x, y, w, h);
    const [, , fw, fh] = Object.values(data.frames)[0];
    this.heroAnim = { dir: 'down', px: this.player.x, py: this.playerY, ratio: fw / fh };
  } catch (err) { console.warn('animasi pemain gagal dipasang', err); }
};

const move0 = WorldScene.prototype._movePlayer;
WorldScene.prototype._movePlayer = function _movePlayer(time, dt) {
  const ha = this.heroAnim;
  move0.call(this, time, dt);
  if (!ha) return;
  const dx = this.player.x - ha.px;
  const dy = this.playerY - ha.py;
  ha.px = this.player.x; ha.py = this.playerY;
  const moving = Math.hypot(dx, dy) > 0.05;
  if (moving) {
    if (Math.abs(dx) > Math.abs(dy) * 0.8) { ha.dir = 'side'; this.player.setFlipX(dx < 0); } else { ha.dir = dy > 0 ? 'down' : 'up'; this.player.setFlipX(false); }
  }
  let frame;
  if (moving) {
    const n = ha.dir === 'side' ? 7 : 8;
    frame = `hero_walk_${ha.dir}_${Math.floor(time / (1000 / WALK_FPS)) % n}`;
  } else frame = `hero_idle_${ha.dir}`;
  this.player.setTexture('aw_anim', frame);
  const H = this.place === 'hub' ? 64 : 82;
  this.player.setDisplaySize(H * ha.ratio, H);
  this.player.setAngle(0);
  this.player.y = this.playerY;
};

// ---------- Karyawan dan pelanggan: diam + jalan 7 frame (menghadap kanan, kiri = cermin) ----------
const STAFF_H = 62;
const CUST_H = 72;
function hashStr(s) { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }

function animSprite(scene, sp, st, prefix, moving, time, height) {
  const tex = scene.textures.get('aw_anim');
  const idle = `${prefix}_idle`;
  if (!tex.has(idle)) return;
  if (st.n === undefined) { st.n = 0; while (st.n < 7 && tex.has(`${prefix}_w${st.n}`)) st.n++; }
  const name = moving && st.n ? `${prefix}_w${Math.floor((time + st.phase) / 95) % st.n}` : idle;
  if (!tex.has(name)) return;
  sp.setTexture('aw_anim', name);
  const f = tex.get(name);
  const s = height / 231;
  sp.setDisplaySize(f.width * s, f.height * s);
  sp.setAngle(0);
}

const update0 = WorldScene.prototype.update;
WorldScene.prototype.update = function update(time, delta) {
  update0.call(this, time, delta);
  if (!this.heroAnim) return;
  for (const [, n] of this.crewNpc) {
    const st = n.ha || (n.ha = { x: n.x, y: n.y, phase: Math.random() * 400 });
    const moving = Math.hypot(n.x - st.x, n.y - st.y) > 0.05;
    st.x = n.x; st.y = n.y;
    animSprite(this, n.sprite, st, `st_${n.m.type}`, moving, time, STAFF_H);
    n.sprite.y = n.y;
  }
  const th = this.thief;
  if (th && this.textures.get('aw_anim').has('tk_idle')) {
    const st = th.ha || (th.ha = { x: th.x, y: th.y, phase: 0 });
    const moving = Math.hypot(th.x - st.x, th.y - st.y) > 0.05;
    st.x = th.x; st.y = th.y;
    th.sprite.clearTint();
    animSprite(this, th.sprite, st, 'tk', moving, time, 64);
  }
  for (const c of this.customers) {
    if (!c.ha) {
      const SH = { vip: ['va', 'vb'], kolektor: ['ka', 'kb'], pelit: ['pa', 'pb'] }[c.data.type] || ['a', 'b', 'c', 'd', 'an', 'la', 'lb'];
      c.ha = { x: c.x, y: c.y, phase: Math.random() * 400, sheet: SH[hashStr(String(c.data.id ?? c.sprite.texture.key)) % SH.length] };
    }
    const st = c.ha;
    const moving = Math.hypot(c.x - st.x, c.y - st.y) > 0.05;
    st.x = c.x; st.y = c.y;
    animSprite(this, c.sprite, st, `cu_${st.sheet}`, moving, time, CUST_H);
  }
};
